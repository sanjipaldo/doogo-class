/* 구글 Play 결제 — 서버 쪽 (2026-12-24 · 앱 정식 출시 준비: 한국 ‘결제 선택’ = 구글의 사용자 선택 결제(User Choice Billing))
 *
 *  앱(안드로이드)에서 VOD · 전자책 · 온라인 LIVE · 1:1 코칭권 · TEA TIME 같은 디지털 상품을 살 때, 결제 버튼을 누르면
 *  구글이 ‘결제 선택’ 화면을 띄워요 → 회원이 고른 길에 따라
 *   · Google Play 결제: 구글이 결제 → 앱이 받은 구매 토큰을 서버가 구글에 다시 물어 확인(purchases.products.get) → 주문 결제 완료 → 소비(consume)
 *   · 두고클래스 결제(토스페이먼츠): 구글이 준 외부 거래 토큰을 결제 묶음(vpay:)에 남기고 토스로 결제 → 결제가 끝나면 구글에 ‘외부 거래’로 신고
 *     (externaltransactions.createexternaltransaction · 24시간 안 · 환불하면 환불도 신고)
 *  종이책 · 오프라인 클래스(실물 · 현장 서비스)는 구글 결제 대상이 아니라 예전 그대로 토스로만 결제해요 (digital()).
 *
 *  켜는 값 (Vercel 환경 변수 — 값은 기록 · 화면에 남기지 않아요)
 *   GP_SA       구글 Play 결제용 서비스 계정 JSON (JSON 그대로 또는 base64 · Sensitive) — 없으면 FIREBASE_SA
 *               (Firebase 서비스 계정을 Play Console › 사용자 및 권한에 초대해 같이 써도 돼요)
 *   GP_BILLING  "1" 이면 앱 결제 화면이 구글 결제(결제 선택)를 써요 · 비우면 꺼짐
 *               꺼져 있으면 서버는 새 구글 결제 주문을 받지 않아요 (이미 받은 구매 확인 · 신고 · 환불 신고는 열쇠만 있으면 해요)
 *   GP_PACKAGE  앱 패키지 이름 (기본 com.doogoclass.app)
 *  구글 결제 기능이 없는 앱 판(Play 내부 테스트 v14 처럼 플러그인이 없는 판)은 이 값들과 상관없이 예전 그대로예요 (화면이 플러그인을 못 찾아요).
 *
 *  구글 상품(인앱 상품): 가격마다 하나 — dc_krw_<원> (예: dc_krw_129000 = 129,000원)
 *   같은 가격이면 어떤 클래스 · 수강권이든 같은 상품을 써요. 상품 가격은 한 번 만들면 바뀌지 않아서, 마스터가 가격을 바꾸거나
 *   할인이 끝나도 구글 가격과 주문 금액이 어긋나지 않아요. 무엇을 샀는지는 우리 주문(vo:)에 있어요 — 구글 구매의 결제 묶음 id(obfuscatedProfileId)로 이어요.
 *  기록(로그)에는 구매 토큰 · 외부 거래 토큰을 남기지 않아요 (앞 6자만). */
"use strict";
const crypto = require("crypto");

const API = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/";
const OAUTH = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/androidpublisher";
const PKG_DEF = "com.doogoclass.app";
const SKU_PRE = "dc_krw_";

let SA = null, TOK = null;
/** 서비스 계정 (GP_SA → 없으면 FIREBASE_SA) → { email, key } | null — 값은 기록에 남기지 않아요 */
function sa() {
  const raw = String(process.env.GP_SA || process.env.FIREBASE_SA || "").trim();
  if (!raw) return null;
  if (SA && SA.raw === raw) return SA.v;
  let v = null;
  try {
    const j = JSON.parse(raw.charAt(0) === "{" ? raw : Buffer.from(raw, "base64").toString("utf8"));
    const key = String(j.private_key || "").replace(/\\n/g, "\n");
    if (j.client_email && /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(key)) v = { email: String(j.client_email), key };
  } catch (e) { v = null; }
  if (!v) console.error("[gplay] 서비스 계정(GP_SA · FIREBASE_SA)을 읽지 못했어요 (JSON 모양을 확인해 주세요)");
  SA = { raw, v };
  return v;
}
const pkg = () => String(process.env.GP_PACKAGE || PKG_DEF).trim() || PKG_DEF;
/** 구글에 물어볼 수 있는지 (서비스 계정이 있음) */
const ready = () => !!sa();
/** 앱 결제 화면이 구글 결제(결제 선택)를 쓰는지 — 서비스 계정 + GP_BILLING=1 */
const on = () => process.env.GP_BILLING === "1" && ready();
const status = () => ({ on: on(), ready: ready(), pkg: pkg() });

/** 구글에 묻는 시간은 8초까지 */
async function fetchT(url, opt, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 8000);
  try { return await fetch(url, Object.assign({}, opt, { signal: ac.signal })); } finally { clearTimeout(t); }
}
const b64u = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
/** 구글 OAuth 접근 토큰 (서비스 계정 JWT · RS256 · 1시간 — 끝나기 1분 전까지 다시 써요) */
async function accessToken(s) {
  if (TOK && TOK.email === s.email && TOK.exp > Date.now() + 60e3) return TOK.at;
  const now = Math.floor(Date.now() / 1000), head = b64u({ alg: "RS256", typ: "JWT" }), claim = b64u({ iss: s.email, scope: SCOPE, aud: OAUTH, iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(head + "." + claim).sign(s.key).toString("base64url");
  const r = await fetchT(OAUTH, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + claim + "." + sig }).toString() });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw Object.assign(new Error("oauth " + r.status + " " + String(j.error || "").slice(0, 40)), { status: r.status, code: "OAUTH" });
  TOK = { email: s.email, at: String(j.access_token), exp: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
  return TOK.at;
}
/** androidpublisher 호출 → JSON (실패하면 { status, code(구글 오류 이름), message } 오류) · 접근 토큰이 끝났으면(401) 한 번 다시 */
async function call(method, path, body, query) {
  const s = sa();
  if (!s) throw Object.assign(new Error("구글 Play 결제 열쇠(서비스 계정)가 없어요."), { status: 0, code: "OFF" });
  const url = API + encodeURIComponent(pkg()) + path + (query ? "?" + new URLSearchParams(query).toString() : "");
  for (let i = 0; i < 2; i++) {
    const at = await accessToken(s);
    const r = await fetchT(url, { method, headers: Object.assign({ Authorization: "Bearer " + at }, body ? { "Content-Type": "application/json" } : {}), body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401 && i === 0) { TOK = null; continue; }
    const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
    if (r.ok) return j || {};
    const er = (j && j.error) || {};
    throw Object.assign(new Error(String(er.message || "google " + r.status).slice(0, 200)), { status: r.status, code: String(er.status || "") });
  }
  throw Object.assign(new Error("google 401"), { status: 401, code: "UNAUTHENTICATED" });
}

/* ---------------- 상품 (가격마다 하나) ---------------- */
const skuOf = (won) => SKU_PRE + Math.round(Number(won) || 0);
const wonOfSku = (id) => { const m = /^dc_krw_([1-9]\d{1,8})$/.exec(String(id || "")); return m ? Number(m[1]) : 0; };

/* ---------------- 회원 · 결제 묶음을 구글 구매에 이어 두기 ---------------- */
/** 구글 구매에 붙이는 회원 표시 (obfuscatedAccountId · 64자까지) — 회원 id 를 한쪽으로만 바꾼 값 (구글에 회원 정보를 보내지 않아요) */
const accountOf = (mid) => crypto.createHash("sha256").update("dc-gplay:" + String(mid || "")).digest("base64url");
/** 결제 묶음 id(pay_…)가 구글 구매 표시(obfuscatedProfileId)로 쓸 수 있는 모양인지 */
const profileOk = (id) => /^pay_[A-Za-z0-9_]{4,59}$/.test(String(id || ""));
/** 구매 토큰 · 외부 거래 토큰 모양 (구글 토큰은 긴 글자 · 공백 없음) */
const tokenOk = (t) => /^[A-Za-z0-9._:\-]{10,1000}$/.test(String(t || ""));
/** 기록용: 토큰 앞 6자만 */
const short = (t) => String(t || "").slice(0, 6) + "…";

/* ---------------- 금액 · 세금 ---------------- */
/** 원 → 구글 금액 { priceMicros, currency } */
const money = (won) => ({ priceMicros: String(Math.round(Number(won) || 0) * 1e6), currency: "KRW" });
/** 부가세 포함 가격 → { pre(세전), tax } — 두고클래스 판매가는 부가세 10% 포함이에요 */
const taxSplit = (won) => { const w = Math.round(Number(won) || 0), pre = Math.round(w / 1.1); return { pre, tax: w - pre }; };

module.exports = { on, ready, status, pkg, call, skuOf, wonOfSku, accountOf, profileOk, tokenOk, short, money, taxSplit, SKU_PRE,
  _reset: () => { SA = null; TOK = null; } };
