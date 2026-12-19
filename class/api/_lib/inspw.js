/* 강사센터 비밀번호 바꾸기 (2026-12-09 · 대표님 요청)
 * 강사 계정은 처음에 아이디 = 강사 이름 · 비밀번호 = 전화번호 뒷자리 4자리(ins.phone4 — 마스터가 등록할 때 정해요).
 * 강사님이 강사센터(오른쪽 위 이름 · 왼쪽 메뉴 아래 ‘비밀번호 바꾸기’)에서 원하는 비밀번호로 바꿀 수 있어요 (띄어쓰기 없이 4~40자 · 숫자 4자리도 — 2026-12-19).
 *  - 바꾼 비밀번호는 scrypt 해시(ins.pwHash)로만 저장하고 누구에게도(마스터 포함) 보내지 않아요 — 화면에는 hasPw · pwAt(바꾼 시각)만
 *  - 바꾼 뒤에는 그 비밀번호로만 강사 로그인이 돼요 (전화번호 뒷자리로는 안 돼요 · 코치 자리 로그인은 그대로 전화번호 뒷자리)
 *  - 잊어버리면 마스터가 강사 수정 창에서 ‘처음 비밀번호로 되돌리기’ → 다시 전화번호 뒷자리로
 *  - 마스터 · 강사 화면이 계정을 저장해도 pwHash · pwAt 은 서버 값 그대로 (access.js writer)
 *
 * POST /api/auth { action: "insPw", op: "set", cur, next }   강사 본인 (강사 로그인 쿠키) — 지금 비밀번호를 확인하고 새 비밀번호로
 *                { action: "insPw", op: "reset", iid }        마스터 (최고 관리자 · 강사 관리 메뉴가 열린 운영자) — 처음 비밀번호(전화번호 뒷자리)로 되돌리기 */
"use strict";
const { send, ip } = require("./http");
const store = require("./store");
const auth = require("./auth");

const KEYS = ["pwHash", "pwAt"];
const LIMIT = 8; // 15분에 8번 틀리면 잠시 막아요 (로그인과 같은 규칙)
/** 새 비밀번호 규칙: 띄어쓰기 없이 4~40자 — 숫자 4자리도 돼요 (2026-12-19 대표님 요청 · 예전엔 6자 이상)
 *  영문 · 숫자 · 기호 · 한글 자판 상태로 친 글자도 받아요 — 영문 자판 글자로 바꿔 저장 */
const pwOk = (pw) => typeof pw === "string" && pw.length >= 4 && pw.length <= 40 && !/\s/.test(pw);
const norm = (pw) => auth.koToKeys(String(pw == null ? "" : pw).trim());
function hashOf(pw) { return require("./vod").hashPw(norm(pw)); }
function check(pw, h) { return !!h && require("./vod").checkPw(norm(pw), h); }
/** 이 강사 계정의 강사 로그인 비밀번호가 맞나 — 바꾼 비밀번호가 있으면 그것만, 없으면 전화번호 뒷자리 */
function match(ins, pw) {
  if (!ins || typeof ins !== "object") return false;
  if (ins.pwHash) return check(pw, ins.pwHash);
  return /^\d{4}$/.test(String(pw || "")) && ins.phone4 === String(pw);
}
/** 화면으로 보낼 강사 계정: 해시는 빼고 ‘바꿨음’(hasPw)만 */
function view(v) {
  if (!v || typeof v !== "object" || !("pwHash" in v || "hasPw" in v || "pwAt" in v)) return v;
  const o = Object.assign({}, v);
  delete o.pwHash; delete o.hasPw;
  if (v.pwHash) o.hasPw = true; else delete o.pwAt;
  return o;
}
/** 저장할 때: 화면이 보낸 hasPw 는 버리고 · pwHash · pwAt 은 서버 값 그대로 (화면은 해시를 모르니 지우거나 바꿀 수 없어요) */
function keep(o, n) {
  if (n == null || typeof n !== "object") return n;
  delete n.hasPw;
  KEYS.forEach((k) => { if (o && o[k] !== undefined) n[k] = o[k]; else delete n[k]; });
  return n;
}
/** 강사 계정 문서를 다시 읽어 고쳐 쓰기 (그새 다른 저장이 끼면 다시) — fn(v) 가 false 를 돌려주면 그만 */
async function update(iid, fn) {
  for (let i = 0; i < 5; i++) {
    const row = await store.getDoc("ins:" + iid);
    if (!row || !row.v) return null;
    const v = JSON.parse(JSON.stringify(row.v));
    if (fn(v) === false) return v;
    if ((await store.writeDoc("ins:" + iid, v, row.ver)) !== false) return v;
  }
  return null;
}
async function setPw(req, res, b, me) {
  const iid = me.iid, cur = String(b.cur == null ? "" : b.cur).trim(), next = String(b.next == null ? "" : b.next).trim();
  const key = "inspw:" + iid;
  if ((await store.rlCheck(["ip:" + ip(req)], 40)) || (await store.rlCheck([key], LIMIT))) return send(res, 429, { error: "locked" });
  const row = await store.getDoc("ins:" + iid), ins = row && row.v;
  if (!ins || ins.status !== "active") return send(res, 403, { error: "auth" });
  if (!match(ins, cur)) { await store.rlFail(["ip:" + ip(req), key]); return send(res, 200, { error: "cur" }); }
  if (!pwOk(next)) return send(res, 200, { error: "weak" });
  if (norm(next) === norm(cur)) return send(res, 200, { error: "same" });
  const at = Date.now(), h = hashOf(next);
  const v = await update(iid, (x) => { if (x.status !== "active") return false; x.pwHash = h; x.pwAt = at; });
  if (!v || v.pwHash !== h) return send(res, 409, { error: "busy" });
  await store.rlClear([key]);
  send(res, 200, { ok: true, at });
}
async function resetPw(req, res, b, ids) {
  const iid = String(b.iid || "").trim();
  if (!iid || iid.indexOf(":") >= 0) return send(res, 400, { error: "input" });
  const v = await update(iid, (x) => { if (!x.pwHash && !x.pwAt) return false; delete x.pwHash; delete x.pwAt; });
  if (!v) return send(res, 200, { error: "notfound" });
  send(res, 200, { ok: true, phone4: true });
}
async function run(req, res, b) {
  const ids = await auth.identify(req), a = ids.admin;
  if (b.op === "set") {
    if (!a || a.role !== "instructor" || !a.iid) return send(res, 403, { error: "auth" });
    return setPw(req, res, b, a);
  }
  if (b.op === "reset") {
    // 최고 관리자 · 강사 관리(master/instructors) 메뉴가 열린 운영자만
    if (!a || a.role !== "master") return send(res, 403, { error: "auth" });
    if (a.staffId) {
      const meta = ((await store.getDoc("meta")) || {}).v || {}, st = (meta.staff || []).find((x) => x && x.id === a.staffId);
      if (!st || st.status !== "active" || !(st.perms || []).some((p) => p === "master/instructors")) return send(res, 403, { error: "auth" });
    }
    return resetPw(req, res, b, ids);
  }
  send(res, 400, { error: "op" });
}

module.exports = { run, match, view, keep, pwOk, hashOf, check, KEYS };
