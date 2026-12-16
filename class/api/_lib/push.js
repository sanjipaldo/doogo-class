/* 앱 푸시 알림 — Firebase Cloud Messaging(FCM HTTP v1) (2026-12-16 · 앱 출시 준비)
 *
 *  vpush:<회원ID>      그 회원의 앱 기기 · 알림 설정
 *                      { list: [{ t: FCM 토큰, p: "android" | "ios", v: 앱 버전, at: 처음 등록, seen: 마지막 확인 }] (5대까지), off: [끈 알림 종류] }
 *  vpusht:<토큰 해시>  토큰 → { mid } — 같은 폰에서 다른 계정으로 로그인하면 예전 계정에서 그 기기를 빼요 (한 기기에는 한 계정 알림만)
 *  두 키 모두 access.parseKey 에 없어서 /api/bootstrap · /api/sync 로는 누구에게도 보이지 않아요 (/api/vod-auth 의 push-* 로만).
 *
 *  보내는 열쇠: 환경 변수 FIREBASE_SA (Firebase 서비스 계정 JSON 그대로 또는 base64 · Vercel 에 Sensitive 로) — 없으면 ‘꺼짐’.
 *    꺼져 있어도 기기 등록 · 알림 설정은 받아 둬요 (열쇠를 넣는 날부터 바로 보내요). 서비스 계정 파일의 token_uri 는 쓰지 않고 구글 주소로만 보내요.
 *  알림 종류 (회원이 마이 › 알림 설정에서 끌 수 있어요)
 *    answer  1:1 문의 답변          order  입금 확인 · 종이책 발송 · TEA TIME 일정 확정
 *    test    ‘시험 알림 보내기’ (본인이 누를 때만 · 끌 수 없어요)
 *  광고성 알림은 보내지 않아요 — 보내게 되면 광고성 정보 수신 동의(앱 푸시) · ‘(광고)’ 표시 · 야간(21~8시) 동의를 따로 받아요 (정보통신망법 50조).
 *  잠금 화면에 뜨는 글에는 이름 · 문의 내용 · 상품 이름을 넣지 않아요. 기록(로그)에는 토큰 앞 6자만 남기고 알림 글은 남기지 않아요. */
"use strict";
const crypto = require("crypto");
const store = require("./store");

const KINDS = ["answer", "order"];
const MAX_DEV = 5;
const TOKEN = /^[A-Za-z0-9_:\-]{20,512}$/;
const LINK = /^#\/[\w\-/?=&%.]{0,200}$/;
const OAUTH = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const fcmUrl = (pid) => "https://fcm.googleapis.com/v1/projects/" + encodeURIComponent(pid) + "/messages:send";

const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const hash = (t) => crypto.createHash("sha256").update(String(t)).digest("hex").slice(0, 40);
const mask = (t) => String(t || "").slice(0, 6) + "…";
const K = { dev: (mid) => "vpush:" + mid, tok: (t) => "vpusht:" + hash(t) };

async function get(k) { const r = await store.getDoc(k); return r && r.v != null ? r.v : null; }
/** 낙관적 잠금으로 고치기 (vod.js update 와 같은 방식 · 서로 부르지 않게 따로 둬요) — fn(지금 값 | null) → 새 값 (undefined 면 그대로 · null 이면 지움) */
async function update(k, fn) {
  for (let i = 0; i < 8; i++) {
    const r = await store.getDoc(k), cur = r && r.v != null ? clone(r.v) : null;
    const next = fn(cur);
    if (next === undefined) return cur;
    if (r == null && next === null) return null;
    if ((await store.writeDoc(k, next, r ? r.ver : null)) !== false) return next;
  }
  throw new Error("busy");
}

/* ---------------- 열쇠 (서비스 계정) ---------------- */
let SA = null;
function sa() {
  const raw = String(process.env.FIREBASE_SA || "").trim();
  if (!raw) return null;
  if (SA && SA.raw === raw) return SA.v;
  let v = null;
  try {
    const j = JSON.parse(raw.charAt(0) === "{" ? raw : Buffer.from(raw, "base64").toString("utf8"));
    const key = String(j.private_key || "").replace(/\\n/g, "\n");
    if (j.project_id && j.client_email && /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(key)) v = { pid: String(j.project_id), email: String(j.client_email), key };
  } catch (e) { v = null; }
  // 값은 남기지 않아요 — 모양이 틀렸다는 것만
  if (!v) console.error("[push] FIREBASE_SA 를 읽지 못했어요 (서비스 계정 JSON 모양을 확인해 주세요)");
  SA = { raw, v };
  return v;
}
const on = () => !!sa();
/** 상태 (비밀 값 없이): 켜짐 · Firebase 프로젝트 id */
const status = () => { const s = sa(); return { on: !!s, project: s ? s.pid : "" }; };

/** 구글에 묻는 시간은 3.5초까지 — 알림은 저장(답변 · 입금 확인) 뒤에 보내서, 늦어져도 저장 응답이 오래 걸리지 않게 */
async function fetchT(url, opt, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 3500);
  try { return await fetch(url, Object.assign({}, opt, { signal: ac.signal })); } finally { clearTimeout(t); }
}
const b64u = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
let TOK = null;
/** 구글 OAuth 접근 토큰 (서비스 계정 JWT · RS256 · 1시간 — 끝나기 1분 전까지 다시 써요) */
async function accessToken(s) {
  if (TOK && TOK.email === s.email && TOK.exp > Date.now() + 60e3) return TOK.at;
  const now = Math.floor(Date.now() / 1000), head = b64u({ alg: "RS256", typ: "JWT" }), claim = b64u({ iss: s.email, scope: SCOPE, aud: OAUTH, iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(head + "." + claim).sign(s.key).toString("base64url");
  const r = await fetchT(OAUTH, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + claim + "." + sig }).toString() });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error("oauth " + r.status + " " + String(j.error || "").slice(0, 40));
  TOK = { email: s.email, at: String(j.access_token), exp: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
  return TOK.at;
}

/* ---------------- 보내기 ---------------- */
/** FCM 메시지 하나: 알림(제목 · 본문) + data(kind · link — 앱이 누르면 그 화면으로) · 안드로이드 채널 dc_default(MainActivity) · iOS 소리
 *  tag 가 같으면 기기 알림 목록에서 하나로 합쳐져요 (한 결제에 주문이 여러 개일 때) */
function build(t, m) {
  const out = { token: t, notification: { title: m.title, body: m.body }, data: { kind: m.kind, link: m.link || "" },
    android: { priority: "HIGH", notification: { channel_id: "dc_default" } }, apns: { payload: { aps: { sound: "default" } } } };
  if (m.tag) { out.android.collapse_key = m.tag; out.android.notification.tag = m.tag; out.apns.headers = { "apns-collapse-id": m.tag }; }
  return out;
}
/** 기기 하나 → { ok } | { ok: false, dead(더는 안 쓰는 토큰), code, status } */
async function send1(s, at, t, m) {
  const r = await fetchT(fcmUrl(s.pid), { method: "POST", headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" }, body: JSON.stringify({ message: build(t, m) }) });
  if (r.ok) return { ok: true };
  const j = await r.json().catch(() => ({})), e = (j && j.error) || {};
  const code = String(((e.details || []).find((d) => d && d.errorCode) || {}).errorCode || e.status || r.status);
  const dead = code === "UNREGISTERED" || code === "SENDER_ID_MISMATCH" || (code === "INVALID_ARGUMENT" && /registration token/i.test(String(e.message || "")));
  return { ok: false, dead, code, status: r.status };
}
/** 알림 글 확인: 종류 · 제목 · 본문 · 앱 안 주소(#/…)만 */
function clean(msg) {
  const m = msg || {}, kind = String(m.kind || "");
  if (KINDS.indexOf(kind) < 0 && kind !== "test") return null;
  const title = String(m.title || "").slice(0, 60), body = String(m.body || "").slice(0, 160);
  if (!title) return null;
  return { kind, title, body, link: LINK.test(String(m.link || "")) ? String(m.link) : "", tag: m.tag ? String(m.tag).replace(/[^\w\-]/g, "").slice(0, 60) : "" };
}
/** 회원 한 명의 앱 기기 모두에 보내기 → { sent, dead, fail } (끈 알림 · 기기 없음 · 열쇠 없음이면 sent 0)
 *  더는 안 쓰는 토큰(앱 지움 · 다른 Firebase 프로젝트)은 바로 빼요. 실패해도 오류를 던지지 않아요 (저장 · 결제 흐름을 막지 않게) */
async function notify(mid, msg) {
  const s = sa(), m = clean(msg);
  if (!s) return { sent: 0, off: true };
  if (!mid || !m) return { sent: 0 };
  try {
    const doc = await get(K.dev(mid)), list = ((doc && doc.list) || []).filter((d) => d && TOKEN.test(String(d.t || "")));
    if (!list.length) return { sent: 0 };
    if (m.kind !== "test" && ((doc && doc.off) || []).indexOf(m.kind) >= 0) return { sent: 0, muted: true };
    let at = await accessToken(s);
    // before: 앞서 보낸 결과 — 401(접근 토큰 끝남)이었던 기기만 다시 보내요
    const sendAll = (before) => Promise.all(list.map((d, i) => (before && before[i].status !== 401 ? before[i] : send1(s, at, d.t, m).catch((e) => ({ ok: false, code: e && e.name === "AbortError" ? "timeout" : "net" })))));
    let rs = await sendAll(null);
    if (rs.some((r) => r.status === 401)) { TOK = null; at = await accessToken(s); rs = await sendAll(rs); }
    const dead = list.filter((d, i) => rs[i].dead).map((d) => d.t);
    rs.forEach((r, i) => { if (!r.ok) console.error("[push] fcm", m.kind, r.code, mask(list[i].t)); });
    if (dead.length) await drop(mid, dead);
    const sent = rs.filter((r) => r.ok).length;
    return { sent, dead: dead.length, fail: rs.length - sent - dead.length };
  } catch (e) {
    console.error("[push] notify", m.kind, String((e && e.message) || e).slice(0, 80));
    return { sent: 0, err: true };
  }
}

/* ---------------- 기기 등록 · 설정 ---------------- */
const tokOk = (t) => TOKEN.test(String(t || ""));
/** 앱이 받은 FCM 토큰을 이 회원 기기로 (같은 토큰을 쓰던 다른 회원에게서는 빼요) */
async function register(mid, b) {
  const t = String((b && b.token) || "");
  if (!mid || !tokOk(t)) return { ok: false, message: "알림 기기 정보가 올바르지 않아요." };
  const p = b.platform === "ios" ? "ios" : "android", v = String(b.ver || "").replace(/[^\w.\-]/g, "").slice(0, 20), now = Date.now();
  const idx = await get(K.tok(t));
  if (idx && idx.mid && idx.mid !== mid) await drop(idx.mid, [t]);
  let out = [];
  await update(K.dev(mid), (cur) => {
    const d = cur || { list: [], off: [] }, old = (d.list || []).find((x) => x && x.t === t);
    const rest = (d.list || []).filter((x) => x && x.t !== t && tokOk(x.t)).sort((a, c) => (c.seen || 0) - (a.seen || 0));
    d.list = [{ t, p, v, at: old ? old.at : now, seen: now }].concat(rest);
    out = d.list.slice(MAX_DEV).map((x) => x.t);
    d.list = d.list.slice(0, MAX_DEV);
    d.off = Array.isArray(d.off) ? d.off.filter((k) => KINDS.indexOf(k) >= 0) : [];
    return d;
  });
  await update(K.tok(t), () => ({ mid, at: now }));
  // 5대를 넘으면 가장 오래 안 쓴 기기부터 빼요
  for (const x of out) await update(K.tok(x), (cur) => (cur && cur.mid === mid ? null : undefined));
  return { ok: true };
}
/** 이 회원 기기에서 토큰들 빼기 (+ 토큰 색인도 이 회원 것이면 지움) */
async function drop(mid, toks) {
  if (!mid || !toks || !toks.length) return;
  await update(K.dev(mid), (cur) => {
    if (!cur || !(cur.list || []).some((x) => x && toks.indexOf(x.t) >= 0)) return undefined;
    cur.list = cur.list.filter((x) => x && toks.indexOf(x.t) < 0);
    return cur;
  });
  for (const t of toks) if (tokOk(t)) await update(K.tok(t), (cur) => (cur && cur.mid === mid ? null : undefined));
}
/** 이 기기 알림 끄기 (로그아웃 · ‘이 기기 알림 끄기’) */
async function unregister(mid, token) { if (tokOk(token)) await drop(mid, [String(token)]); return { ok: true }; }
/** 회원 탈퇴: 기기 · 설정 모두 지움 */
async function forget(mid) {
  if (!mid) return;
  const doc = await get(K.dev(mid));
  if (doc) await drop(mid, ((doc.list || []).map((x) => x && x.t)).filter(tokOk));
  await update(K.dev(mid), (cur) => (cur ? null : undefined));
}
/** 알림 설정 화면: 켜짐 · 기기 수 · 이 기기가 등록돼 있는지 · 끈 알림 종류 */
async function state(mid, token) {
  const doc = (mid && (await get(K.dev(mid)))) || {}, list = doc.list || [];
  return { ok: true, on: on(), n: list.length, mine: tokOk(token) ? list.some((x) => x && x.t === token) : false, off: (doc.off || []).filter((k) => KINDS.indexOf(k) >= 0), kinds: KINDS.slice() };
}
/** 알림 종류 켜고 끄기 (off: 끈 종류 목록) */
async function setOff(mid, off) {
  const want = (Array.isArray(off) ? off : []).map(String).filter((k, i, a) => KINDS.indexOf(k) >= 0 && a.indexOf(k) === i);
  await update(K.dev(mid), (cur) => Object.assign(cur || { list: [] }, { off: want, offAt: Date.now() }));
  return { ok: true, off: want };
}

/* ---------------- 언제 보내는지 (서버가 저장한 뒤 · vodaccess.after · afterOrder) ---------------- */
const ANSWER = { kind: "answer", title: "1:1 문의에 답변이 왔어요", body: "고객센터 · 1:1 문의에서 답변을 확인해 보세요.", link: "#/vod/my/help" };
/** 1:1 문의(vq:<회원>:<id>): 답변이 처음 달렸을 때 */
async function onInquiry(K0, prev, next) {
  if (!on() || !K0 || K0.type !== "vq" || !next || !next.answer || (prev && prev.answer)) return null;
  return notify(K0.mid, Object.assign({ tag: "vq-" + hash(K0.id).slice(0, 16) }, ANSWER));
}
/** 주문(vo:) 상태가 바뀌었을 때 회원에게 알릴 것 (없으면 null)
 *  입금 대기 → 결제 완료(가상계좌 · 무통장 입금 확인) · 종이책 발송 · TEA TIME 일정 확정 — 카드 결제처럼 회원이 화면에서 바로 보는 일은 알리지 않아요 */
function orderMsg(prev, next) {
  if (!prev || !next || !next.mid) return null;
  const tag = "vo-" + hash(next.paymentId || next.no || "").slice(0, 16);
  if (prev.status === "pending" && next.status === "paid") return { kind: "order", title: "입금이 확인됐어요", body: next.ship ? "주문하신 책을 곧 보내 드릴게요." : "결제가 끝났어요. 구매 내역에서 바로 확인해 보세요.", link: "#/vod/my/orders", tag };
  const ps = prev.ship && prev.ship.st, ns = next.ship && next.ship.st;
  if (next.status === "paid" && ns === "ship" && ps !== "ship") return { kind: "order", title: "주문하신 책이 출발했어요", body: "종이책 · 배송 조회에서 배송 상황을 확인해 보세요.", link: "#/vod/my/ship", tag: tag + "-s" };
  const pt = prev.tea && prev.tea.st, nt = next.tea && next.tea.st;
  if (next.status === "paid" && nt === "ok" && pt !== "ok") return { kind: "order", title: "TEA TIME 일정이 확정됐어요", body: "1:1 코칭 · TEA TIME 에서 날짜와 참여 방법을 확인해 보세요.", link: "#/vod/my/addons", tag: "vo-" + hash(next.no || "").slice(0, 16) + "-t" };
  return null;
}
async function onOrder(prev, next) {
  if (!on()) return null;
  const m = orderMsg(prev, next);
  return m ? notify(next.mid, m) : null;
}

module.exports = { on, status, notify, register, unregister, drop, forget, state, setOff, onInquiry, onOrder, orderMsg, clean, build, KINDS, K, _reset: () => { SA = null; TOK = null; } };
