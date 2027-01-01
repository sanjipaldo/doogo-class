/* 짧은 링크 /s/<코드> (2027-01-01 대표님 요청 — 부알남 링크를 짧게 · 온드미디어 RS 홍보 링크를 짧게 · 누구나 클래스를 짧은 링크로 공유)
 *
 * 저장: 문서 sl:<코드> = { code, to, kind, pid, rs, mid, at, n, last, memo, by, upd }
 *   kind  "share"(누구나 · 클래스 공유) · "rs"(온드미디어 홍보 링크 · rs 코드 · mid 계정) · "alias"(마스터가 정한 이름 · 예: bual)
 *   n · last  누른 수 · 마지막으로 누른 때 (링크 미리보기 로봇은 세지 않아요)
 *   서버만 읽고 써요 — access.js 가 모르는 접두사라 화면 동기화 · 부트스트랩으로는 나가지 않아요 (api/short.js 로만)
 * 자동 코드: 가는 곳(to)으로 늘 같은 코드 (sha256 → 헷갈리는 0 · 1 · l · o 를 뺀 32글자) · 6자리부터, 다른 곳이 쓰고 있으면 한 자리씩 늘려요
 *   → 같은 클래스 · 같은 RS 코드면 누가 몇 번 만들어도 같은 짧은 링크 · 문서 수는 (클래스 수) × (온드미디어 계정 수 + 1) 을 넘지 않아요
 * 별칭: 마스터만 · 소문자 · 숫자 · - (2~30자) · 자동 링크는 지우지 못해요(이미 퍼진 링크가 깨지지 않게)
 * 가는 곳: 이 사이트 안 주소만 (/ 로 시작 · // · /s/ · /api/ 안 돼요) — 남의 사이트로 넘기는 데 쓰이지 않게 */
"use strict";
const crypto = require("crypto");
const store = require("./store");

const ALPHA = "23456789abcdefghijkmnpqrstuvwxyz";
const AUTO_LEN = 6, MAX_LEN = 12;
const CODE_RE = /^[a-z0-9][a-z0-9-]{1,29}$/;
// 별칭으로 못 쓰는 이름 (사이트 주소 · 헷갈리는 말)
const RESERVED = ["api", "app", "admin", "center", "login", "logout", "new", "list", "help", "s", "vod", "www", "short", "link", "links", "doogo", "doogoclass", "master", "test"];
// 링크 미리보기 · 검색 로봇 · 명령줄 도구는 누른 수에 넣지 않아요 (카카오톡 · 라인 · 네이버 앱 안 브라우저 같은 진짜 사람은 세요)
const BOT_RE = /bot\b|bot\/|crawl|spider|slurp|scrap|facebookexternalhit|facebookcatalog|embedly|preview|whatsapp|yeti|daumoa|headless|curl|wget|python|node-fetch|axios|go-http-client|okhttp|java\/|libwww|httpclient/i;

/** 가는 곳 → 이 길이의 자동 코드 (늘 같은 값) */
function codeFor(to, len) {
  const h = crypto.createHash("sha256").update(String(to)).digest();
  let out = "";
  for (let i = 0; out.length < len; i++) out += ALPHA[h[i % h.length] & 31];
  return out;
}
const cleanCode = (c) => { const s = String(c == null ? "" : c).trim().toLowerCase(); return CODE_RE.test(s) ? s : ""; };
/** 가는 곳: 이 사이트 안 주소만 → "/vod/p/v4?rs=abc" 같은 깨끗한 주소 | "" */
function cleanTo(to) {
  const s = String(to == null ? "" : to).trim();
  if (!s || s.length > 300 || s[0] !== "/" || s[1] === "/" || /[\s\\\u0000-\u001f\u007f]/.test(s)) return "";
  let u;
  try { u = new URL(s, "https://in.site"); } catch (e) { return ""; }
  // "/..//남의사이트" · "/%2e%2e//…" 는 정리하면 "//남의사이트"(다른 사이트 주소)가 돼요 → 안 돼요
  if (u.origin !== "https://in.site" || u.pathname.slice(0, 2) === "//" || /^\/(s|api|_next)(\/|$)/i.test(u.pathname)) return "";
  return u.pathname + u.search + u.hash;
}
/** 짧은 링크로 들어올 때 붙어 온 값(utm_source 같은 것)은 가는 곳에 더해요 — 가는 곳에 이미 있는 값(rs 같은 것)은 그대로 */
function target(to, extra) {
  const u = new URL(cleanTo(to) || "/", "https://in.site");
  if (extra && typeof extra.forEach === "function") extra.forEach((v, k) => { if (!u.searchParams.has(k) && k.length <= 40 && String(v).length <= 200) u.searchParams.append(k, v); });
  return u.pathname + u.search + u.hash;
}
/** 사람이 누른 것만 세요 */
const counts = (ua) => { const s = String(ua || ""); return s.length > 8 && !BOT_RE.test(s); };
/** 같은 곳(접속 주소)에서 같은 짧은 링크를 1분 안에 다시 누르면 한 번만 세요 — 새로고침 · 두 번 누르기 · 한 곳에서 몰아 누르기가 누른 수 · DB 쓰기를 늘리지 않게
 *  (서버 한 대 안에서만 기억 · 최대 5000곳 · 오래된 것부터 잊어요) · now 는 시험용 */
const SEEN = new Map(), SEEN_MS = 60 * 1000, SEEN_MAX = 5000;
function fresh(code, ip, now) {
  const t = Number(now) || Date.now(), k = String(ip || "-").slice(0, 64) + "|" + String(code || "");
  const was = SEEN.get(k);
  if (was !== undefined && t - was < SEEN_MS) return false;
  SEEN.delete(k); SEEN.set(k, t);
  while (SEEN.size > SEEN_MAX) SEEN.delete(SEEN.keys().next().value);
  return true;
}
/** 요청한 곳의 접속 주소 — Vercel 이 넣어 주는 x-forwarded-for 첫 칸 (없으면 x-real-ip) · get = (헤더 이름) => 값 */
const ipOf = (get) => String((get && (get("x-forwarded-for") || get("x-real-ip"))) || "").split(",")[0].trim();

/** 코드 → 링크 | null (지운 것 · 없는 것 · 이상한 코드) */
async function get(code) {
  const c = cleanCode(code);
  if (!c) return null;
  const d = await store.getDoc("sl:" + c);
  return d && d.v && cleanTo(d.v.to) ? d.v : null;
}
/** 이미 있는 자동 링크의 코드 | "" (만들지 않아요) */
async function find(to) {
  const t = cleanTo(to);
  if (!t) return "";
  for (let len = AUTO_LEN; len <= MAX_LEN; len++) {
    const code = codeFor(t, len), d = await store.getDoc("sl:" + code);
    if (!d || !d.v) return "";
    if (d.v.to === t) return code;
  }
  return "";
}
/** 가는 곳의 자동 링크 — 없으면 만들어요 → { code, made } */
async function ensure(to, info) {
  const t = cleanTo(to);
  if (!t) throw new Error("short: bad target");
  for (let len = AUTO_LEN; len <= MAX_LEN; len++) {
    const code = codeFor(t, len), k = "sl:" + code;
    for (let tries = 0; tries < 3; tries++) {
      const d = await store.getDoc(k);
      if (d && d.v) { if (d.v.to === t) return { code, made: false }; break; } // 다른 곳이 쓰고 있어요 → 한 자리 늘려요
      const v = Object.assign({}, info || {}, { code, to: t, kind: (info && info.kind) || "share", at: Date.now(), n: 0 });
      if (await store.writeDoc(k, v, d ? d.ver : null)) return { code, made: true };
      // 같은 순간 누가 먼저 만들었어요 → 다시 읽어요
    }
  }
  throw new Error("short: no free code");
}
/** 누른 수 +1 (버전이 엇갈리면 두 번 더) — 점검 중(쓰기 멈춤)이면 조용히 건너뛰어요 */
async function hit(code) {
  const k = "sl:" + cleanCode(code);
  if (k === "sl:") return false;
  for (let i = 0; i < 3; i++) {
    const d = await store.getDoc(k);
    if (!d || !d.v) return false;
    const v = Object.assign({}, d.v, { n: (Number(d.v.n) || 0) + 1, last: Date.now() });
    try { if (await store.writeDoc(k, v, d.ver)) return true; } catch (e) { if (store.isReadonlyError && store.isReadonlyError(e)) return false; throw e; }
  }
  return false;
}
/** 마스터: 모든 짧은 링크 (많이 누른 순 · 같으면 새것 먼저 · 1000개까지) */
async function list() {
  const rows = await store.listDocs({ prefixes: ["sl:%"] });
  return rows.map((r) => r.v).filter((v) => v && v.code && v.to)
    .sort((a, b) => (Number(b.n) || 0) - (Number(a.n) || 0) || (Number(b.upd || b.at) || 0) - (Number(a.upd || a.at) || 0)).slice(0, 1000);
}
/** 마스터: 별칭 만들기 · 고치기 (누른 수는 그대로) → { ok, link } | { error } */
async function setAlias(code, to, memo) {
  const c = cleanCode(code), t = cleanTo(to);
  if (!c || RESERVED.indexOf(c) >= 0) return { error: "code" };
  if (!t) return { error: "to" };
  const k = "sl:" + c, d = await store.getDoc(k);
  if (d && d.v && d.v.kind !== "alias") return { error: "taken" }; // 자동 링크와 같은 글자 — 그 링크가 깨지지 않게
  const v = aliasDoc(c, t, memo, d && d.v, Date.now());
  return (await store.writeDoc(k, v, d ? d.ver : null)) ? { ok: true, link: v } : { error: "conflict" };
}
/** 별칭 문서 모양 (마스터 화면 · 일회성 작업이 같이 써요 — 누른 수 · 만든 때는 그대로) · c, t 는 cleanCode · cleanTo 를 거친 값 */
function aliasDoc(c, t, memo, prev, now) {
  return Object.assign({ at: now, n: 0 }, prev || {}, { code: c, to: t, kind: "alias", memo: String(memo == null ? "" : memo).replace(/[<>]/g, "").trim().slice(0, 80), upd: now });
}
/** 마스터: 별칭 지우기 (자동 링크는 못 지워요) */
async function delAlias(code) {
  const c = cleanCode(code), k = "sl:" + c, d = c ? await store.getDoc(k) : null;
  if (!d || !d.v) return { error: "notfound" };
  if (d.v.kind !== "alias") return { error: "kind" };
  return (await store.writeDoc(k, null, d.ver)) ? { ok: true } : { error: "conflict" };
}

module.exports = { ALPHA, AUTO_LEN, RESERVED, codeFor, cleanCode, cleanTo, target, counts, fresh, ipOf, get, find, ensure, hit, list, setAlias, delAlias, aliasDoc };
