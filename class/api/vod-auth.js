/* /api/vod-auth — 두고클래스 회원 로그인
 *  GET  ?action=kakao&next=#/vod…(&link=1)   카카오 동의 화면으로 (link=1: 로그인한 이메일 회원에 카카오 연결)
 *  POST { action: "signup", email, pw, pw2, name, phone, agree, mkt, src, ts }
 *  POST { action: "login", email, pw, ts }
 *  POST { action: "me" } · { action: "logout" } · { action: "withdraw", pw? } · { action: "pw", pw0, pw1 } (비밀번호 바꾸기)
 *  POST { action: "push-reg", token, platform, ver } · "push-off" { token } · "push-state" { token? } · "push-set" { off } · "push-test"
 *       앱 푸시 알림 (2026-12-16 · _lib/push.js): 앱 기기 등록 · 이 기기 끄기 · 설정 보기 · 알림 종류 켜고 끄기 · 시험 알림 (로그인한 회원만)
 *       logout 에 push(이 기기 토큰)를 주면 로그아웃하면서 이 기기 알림도 꺼요 · 탈퇴하면 기기 · 설정을 모두 지워요
 *  withdraw: 회원 정보와 진도 · 찜 · 후기 · 수강 다짐 · 두잉고 강의실 기록을 지우고, 주문 · 결제(5년) · 1:1 문의(3년)만 남겨요 (2026-12-16 · 공개 안내 /delete-account)
 * 15분 안에 여러 번 틀리면 잠시 막아요 (IP · 이메일). Turnstile 비밀 키가 있으면 사람 확인 토큰(ts)도 확인해요. */
"use strict";
const crypto = require("crypto");
const { send, body, query, handler } = require("./_lib/http");
const store = require("./_lib/store");
const auth = require("./_lib/auth");
const edge = require("./_lib/edge");
const kakao = require("./_lib/kakao");
const V = require("./_lib/vod");
const DEMO = require("./_lib/demoorders");
const PUSH = require("./_lib/push");
const ACC = require("./_lib/vodaccess");

const on = () => process.env.VOD_SERVER_AUTH === "1";
const pwOk = (s) => typeof s === "string" && s.length >= 8 && s.length <= 64 && /[A-Za-z]/.test(s) && /\d/.test(s);
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const PHONE = /^01[016789]-?\d{3,4}-?\d{4}$/;

async function signup(req, res, b, ip) {
  const email = String(b.email || "").trim().toLowerCase(), name = String(b.name || "").trim().slice(0, 20), phone = String(b.phone || "").replace(/\s/g, "");
  if (await store.rlCheck(["vip:" + ip], 20)) return send(res, 429, { ok: false, message: "잠시 후 다시 시도해 주세요." });
  if (!(await edge.turnstileOk(b.ts, ip))) return send(res, 400, { ok: false, message: "사람 확인을 다시 해 주세요." });
  if (!EMAIL.test(email)) return send(res, 400, { ok: false, message: "이메일 형식이 올바르지 않아요. 다시 확인해 주세요." });
  if (!name) return send(res, 400, { ok: false, message: "이름을 적어 주세요." });
  if (!PHONE.test(phone)) return send(res, 400, { ok: false, message: "휴대폰 번호를 010-0000-0000 형식으로 적어 주세요." });
  if (!pwOk(b.pw)) return send(res, 400, { ok: false, message: "비밀번호는 영문과 숫자를 섞어 8자 이상으로 정해 주세요." });
  if (b.pw2 != null && b.pw !== b.pw2) return send(res, 400, { ok: false, message: "비밀번호 확인이 맞지 않아요." });
  if (!b.agree) return send(res, 400, { ok: false, message: "필수 약관에 동의해 주세요." });
  if (await V.get(V.K.email(email))) { await store.rlFail(["vip:" + ip]); return send(res, 409, { ok: false, message: "이미 가입한 이메일이에요. 로그인해 주세요." }); }
  const src = b.src && typeof b.src === "object" ? { s: String(b.src.s || "direct").slice(0, 30), c: String(b.src.c || "").slice(0, 40), by: String(b.src.by || "").slice(0, 40), at: Number(b.src.at) || Date.now() } : { s: "direct", at: Date.now() };
  const m = await V.newMember({ via: "email", email, name, phone, pwHash: V.hashPw(b.pw), marketing: !!b.mkt, src, loginN: 1, lastLoginAt: Date.now() }, "가입");
  if (!(await V.create(V.K.email(email), { id: m.id }))) { await V.update(V.K.member(m.id), () => null); return send(res, 409, { ok: false, message: "이미 가입한 이메일이에요. 로그인해 주세요." }); }
  V.login(req, res, m.id);
  send(res, 200, { ok: true, member: V.pub(m) });
}
/** 체험 계정(vod@gmail.com): 마스터가 VOD 설정에서 끄면 로그인 막기 */
async function demoOff() { const r = await store.getDoc("meta"); return ((((r && r.v) || {}).vod || {}).settings || {}).demoLogin === false; }
async function login(req, res, b, ip) {
  const email = String(b.email || "").trim().toLowerCase(), keys = ["vip:" + ip, "vem:" + email];
  if ((await store.rlCheck(["vip:" + ip], 40)) || (await store.rlCheck(["vem:" + email], 8))) return send(res, 429, { ok: false, message: "여러 번 틀려서 15분 동안 잠시 막았어요. 잠시 후 다시 시도해 주세요." });
  if (!(await edge.turnstileOk(b.ts, ip))) return send(res, 400, { ok: false, message: "사람 확인을 다시 해 주세요." });
  const idx = EMAIL.test(email) ? await V.get(V.K.email(email)) : null, m = idx ? await V.get(V.K.member(idx.id)) : null;
  if (!m || !m.pwHash || !V.checkPw(String(b.pw || ""), m.pwHash)) { await store.rlFail(keys); return send(res, 401, { ok: false, message: m && !m.pwHash && m.via === "kakao" ? "카카오로 가입한 계정이에요. ‘카카오로 1초 만에 시작하기’로 로그인해 주세요." : "이메일 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요." }); }
  if (m.blocked || m.withdrawnAt) return send(res, 403, { ok: false, message: "이용이 중지된 계정이에요. 고객센터로 문의해 주세요." });
  if (m.demo && (await demoOff())) return send(res, 403, { ok: false, message: "체험 계정은 지금 쉬고 있어요. 이메일로 회원가입해 주세요." });
  // 체험 계정이 로그인할 때 1시간 지난 체험 주문을 먼저 정리 (2026-11-15 · _lib/demoorders.js)
  if (m.demo) await DEMO.sweep({ force: true }).catch((e) => console.error("[demo-orders]", e && e.message));
  await store.rlClear(["vem:" + email]);
  const next = await V.update(V.K.member(m.id), (cur) => cur && Object.assign(cur, { lastLoginAt: Date.now(), loginN: (cur.loginN || 0) + 1 }));
  V.login(req, res, m.id);
  send(res, 200, { ok: true, member: V.pub(next || m) });
}
async function changePw(req, res, b) {
  const m = await V.current(req); if (!m) return send(res, 401, { ok: false, message: "로그인이 필요해요." });
  if (!m.pwHash) return send(res, 400, { ok: false, message: "카카오로 가입한 계정은 비밀번호가 없어요." });
  if (m.demo) return send(res, 403, { ok: false, message: "체험 계정은 비밀번호를 바꿀 수 없어요." });
  if (await store.rlCheck(["vpw:" + m.id], 8)) return send(res, 429, { ok: false, message: "여러 번 틀려서 15분 동안 잠시 막았어요." });
  if (!V.checkPw(String(b.pw0 || ""), m.pwHash)) { await store.rlFail(["vpw:" + m.id]); return send(res, 401, { ok: false, message: "지금 비밀번호가 맞지 않아요." }); }
  if (!pwOk(b.pw1)) return send(res, 400, { ok: false, message: "새 비밀번호는 영문과 숫자를 섞어 8자 이상으로 정해 주세요." });
  await V.update(V.K.member(m.id), (cur) => cur && Object.assign(cur, { pwHash: V.hashPw(b.pw1), pwAt: Date.now() }));
  await store.rlClear(["vpw:" + m.id]);
  send(res, 200, { ok: true });
}
/** 카카오 연결 끊기 (이메일로 가입한 뒤 카카오를 붙인 회원만 — 카카오로 가입한 회원은 끊으면 로그인할 방법이 없어요) */
async function kakaoOff(req, res) {
  const m = await V.current(req); if (!m) return send(res, 401, { ok: false, message: "로그인이 필요해요." });
  if (m.demo) return send(res, 403, { ok: false, message: "체험 계정은 바꿀 수 없어요." });
  if (!m.kakaoId) return send(res, 400, { ok: false, message: "연결된 카카오 계정이 없어요." });
  if (!m.pwHash) return send(res, 400, { ok: false, message: "카카오로 가입한 계정은 연결을 끊으면 로그인할 수 없어요." });
  if (process.env.KAKAO_ADMIN_KEY) { try { await kakao.unlink(m.kakaoId); } catch (e) { console.error("[vod-auth] kakao unlink", e.message); } }
  await V.update(V.K.kakao(m.kakaoId), () => null);
  const next = await V.update(V.K.member(m.id), (cur) => cur && Object.assign(cur, { kakaoId: "", kakaoUnlinkedAt: Date.now(), kakaoUnlinkWhy: "member", kakaoPic: "", kakaoPicAsk: false }));
  send(res, 200, { ok: true, member: V.pub(next || m) });
}
/** 카카오 프로필 사진 빼기 — 다시 ‘사진 불러오기’를 누를 때까지 카카오로 로그인해도 사진을 받지 않아요 (vod-kakao.js picPatch) */
async function kakaoPicOff(req, res) {
  const m = await V.current(req); if (!m) return send(res, 401, { ok: false, message: "로그인이 필요해요." });
  if (m.demo) return send(res, 403, { ok: false, message: "체험 계정은 바꿀 수 없어요." });
  const next = await V.update(V.K.member(m.id), (cur) => cur && Object.assign(cur, { kakaoPic: "", kakaoPicOff: true }));
  send(res, 200, { ok: true, member: V.pub(next || m) });
}
// 떠나는 이유: 정해 둔 보기 중 하나만 남겨요 (자유 글 · 개인정보 없이 — 화면 vod.js WD_WHY 와 같은 목록 · 2026-11-24)
const WD_WHY = ["원하는 강의가 없어요", "가격이 부담돼요", "강의 · 사이트 이용이 불편해요", "다른 서비스를 이용할게요", "개인정보가 걱정돼요", "기타"];
/** 탈퇴하면 이 회원이 남긴 기록도 지워요 (2026-12-16 · 앱 출시 ‘계정 삭제’ 안내 /delete-account · 탈퇴 화면 안내와 같게)
 *  진도(vp:) · 후기(vr:) · 수강 다짐(vpl:) · VOD 를 사고 들어간 두잉고 강의실의 수강생 기록(stu: · prog: — 1:1 코칭 질문과 붙인 사진 · 실습 체크 · 학습 노트 · AI 조교 대화)
 *  남기는 것: 주문 · 결제(vo: · vpay: 전자상거래법 5년) · 1:1 문의(vq: 소비자 불만 · 분쟁 처리 기록 3년) → 지울 문서 열쇠 목록 */
async function forgetKeys(mid) {
  const keys = [V.K.prog(mid)];
  (await store.listDocs({ prefixes: ["vr:%", "vpl:%", "stu:%"] })).forEach((r) => {
    const v = r.v || {};
    if (r.k.indexOf("stu:") !== 0) { if (v.mid === mid) keys.push(r.k); return; }
    const p = r.k.split(":"); // stu:<강사>:<수강생> — VOD 를 산 회원이 강의실에 들어갈 때 만든 계정만 (vodMid · api/vod-pay.js enterDg)
    if (v.vodMid === mid && p.length === 3) keys.push(r.k, "prog:" + p[1] + ":" + p[2]);
  });
  return keys;
}
async function withdraw(req, res, b) {
  const m = await V.current(req); if (!m) return send(res, 401, { ok: false, message: "로그인이 필요해요." });
  if (m.demo) return send(res, 403, { ok: false, message: "체험 계정은 탈퇴할 수 없어요." });
  if (m.pwHash && !V.checkPw(String(b.pw || ""), m.pwHash)) return send(res, 401, { ok: false, message: "비밀번호가 맞지 않아요." });
  // 기록부터 지워요 — 다 못 지우면 탈퇴도 멈춰서, 다시 눌렀을 때 마저 지워요 (없는 문서는 건너뛰어요)
  try { for (const k of await forgetKeys(m.id)) await V.update(k, (cur) => (cur == null ? undefined : null)); }
  catch (e) { console.error("[vod-auth] withdraw forget", e && e.message); return send(res, 503, { ok: false, message: "탈퇴하지 못했어요. 잠시 뒤 다시 해 주세요." }); }
  if (m.kakaoId && process.env.KAKAO_ADMIN_KEY) { try { await kakao.unlink(m.kakaoId); } catch (e) { console.error("[vod-auth] kakao unlink", e.message); } }
  // 결제 · 환불 기록은 전자상거래법에 따라 5년 보관 — 회원 정보만 지우고 주문의 회원번호는 남겨요
  const why = WD_WHY.indexOf(String(b.why || "")) >= 0 ? String(b.why) : "";
  await V.update(V.K.member(m.id), (cur) => cur && { id: cur.id, via: cur.via, name: "탈퇴 회원", email: "", phone: "", withdrawnAt: Date.now(), withdrawWhy: why, createdAt: cur.createdAt, points: 0, coupons: [] });
  if (m.email) await V.update(V.K.email(m.email), () => null);
  if (m.kakaoId) await V.update(V.K.kakao(m.kakaoId), () => null);
  // 찜 수 · 관심 부업 표(vstat)에서도 빼요 — 회원 정보를 지운 뒤에 한 번만 (다시 눌러도 두 번 빼지 않게)
  const likes = Array.isArray(m.likes) ? m.likes : [], topics = Array.isArray(m.topics) ? m.topics : [];
  const dec = (map, k) => { map[k] = Math.max(0, (Number(map[k]) || 0) - 1); };
  if (likes.length || topics.length) await ACC.bumpStat((s) => { likes.forEach((x) => dec(s.likes, x)); topics.forEach((x) => dec(s.topics, x)); }).catch((e) => console.error("[vod-auth] withdraw stat", e && e.message));
  // 앱 푸시 기기 · 알림 설정도 지워요 (2026-12-16)
  await PUSH.forget(m.id).catch((e) => console.error("[vod-auth] push forget", e && e.message));
  V.logout(req, res);
  send(res, 200, { ok: true });
}
/* 앱 푸시 알림 (2026-12-16 · _lib/push.js) — 앱이 받은 기기 토큰(FCM)을 이 회원 기기로 · 알림 설정 · 시험 알림
 *  기기 등록은 잘못된 요청만 세요(15분에 30번 틀리면 잠시 막음) · 시험 알림은 15분에 5번까지 */
async function push(req, res, a, b) {
  const m = await V.current(req); if (!m) return send(res, 401, { ok: false, message: "로그인이 필요해요." });
  if (a === "push-reg") {
    if (await store.rlCheck(["vpr:" + m.id], 30)) return send(res, 429, { ok: false, message: "잠시 후 다시 시도해 주세요." });
    const r = await PUSH.register(m.id, b);
    if (!r.ok) { await store.rlFail(["vpr:" + m.id]); return send(res, 400, r); }
    return send(res, 200, { ok: true, on: PUSH.on() });
  }
  if (a === "push-off") return send(res, 200, await PUSH.unregister(m.id, b.token));
  if (a === "push-state") return send(res, 200, await PUSH.state(m.id, b.token));
  if (a === "push-set") return send(res, 200, await PUSH.setOff(m.id, b.off));
  // push-test
  if (await store.rlCheck(["vpt:" + m.id], 5)) return send(res, 429, { ok: false, message: "시험 알림은 15분에 5번까지 보낼 수 있어요. 잠시 후 다시 눌러 주세요." });
  if (!PUSH.on()) return send(res, 200, { ok: false, off: true, message: "알림을 보내는 서버를 준비하고 있어요. 준비되면 바로 알려 드릴게요." });
  await store.rlFail(["vpt:" + m.id]);
  const r = await PUSH.notify(m.id, { kind: "test", title: "두고클래스 알림이 잘 와요", body: "이 알림이 보이면 알림 받을 준비가 끝났어요.", link: "#/vod/my/push" });
  send(res, 200, { ok: r.sent > 0, sent: r.sent || 0, message: r.sent ? "" : "이 계정에 등록된 앱 기기가 없거나 보내지 못했어요. 앱을 다시 열어 주세요." });
}
const PUSH_ACTIONS = ["push-reg", "push-off", "push-state", "push-set", "push-test"];

module.exports = handler(["GET", "POST"], async (req, res) => {
  if (!edge.originOk(req)) return send(res, 403, { ok: false, message: "forbidden" });
  if (!on()) return send(res, 404, { ok: false, message: "서버 로그인이 아직 꺼져 있어요." });
  const ip = edge.clientIp(req);
  if (req.method === "GET") {
    const q = query(req);
    if (q.action !== "kakao" || !kakao.on()) { res.statusCode = 302; res.setHeader("Location", "/?vodlogin=fail#/vod/login"); return res.end(); }
    // state 쿠키는 누른 주소에만 붙어요 — 카카오가 돌아오는 주소(www)가 아닌 곳(doinggo. · vercel.app · www 없는 주소)에서 눌렀으면 그 주소로 먼저 옮겨요
    const home = kakao.home(), here = String(req.headers.host || "").toLowerCase();
    if (home && here && here !== home && !/^(localhost|127\.0\.0\.1)(:|$)/.test(here)) { res.statusCode = 302; res.setHeader("Location", "https://" + home + "/api/vod-auth?" + new URLSearchParams(q).toString()); return res.end(); }
    const st = crypto.randomBytes(16).toString("hex"), cur = q.link === "1" ? await V.current(req) : null;
    // 마이페이지 ‘카카오 프로필 사진 불러오기’: 로그인한 카카오 연결 회원만 · 처리방침 5차 개정 시행일부터 (vod-kakao.js 0번 · _lib/kakao.js)
    const pm = q.pic === "1" ? await V.current(req) : null;
    if (q.pic === "1" && !(pm && pm.kakaoId && kakao.picOn())) { res.statusCode = 302; res.setHeader("Location", pm ? "/?vodlogin=nopic#/vod/my/account" : "/?vodlogin=fail#/vod/login"); return res.end(); }
    const next = /^#\/vod[\w\-/?=&%.]*$/.test(String(q.next || "")) ? String(q.next) : "#/vod";
    // 카카오 다녀오기는 10분 안에 (쿠키도 토큰도 10분)
    V.setCookie(req, res, "dc_ks", auth.sign({ r: "kakao-state", st, next, link: cur ? cur.id : "", pic: pm ? pm.id : "", until: Date.now() + 600e3 }), 600);
    res.statusCode = 302; res.setHeader("Location", kakao.authorizeUrl(st)); return res.end();
  }
  const b = await body(req), a = String(b.action || "");
  if (a === "signup") return signup(req, res, b, ip);
  if (a === "login") return login(req, res, b, ip);
  if (a === "logout") {
    // 앱에서 로그아웃: 이 기기 알림도 꺼요 (다음 사람이 이 폰에서 내 알림을 받지 않게)
    if (b.push) { const m = await V.current(req); if (m) await PUSH.unregister(m.id, b.push).catch((e) => console.error("[vod-auth] push off", e && e.message)); }
    V.logout(req, res); return send(res, 200, { ok: true });
  }
  if (PUSH_ACTIONS.indexOf(a) >= 0) return push(req, res, a, b);
  if (a === "withdraw") return withdraw(req, res, b);
  if (a === "pw") return changePw(req, res, b);
  if (a === "kakao-off") return kakaoOff(req, res);
  if (a === "kakao-pic-off") return kakaoPicOff(req, res);
  if (a === "me") { const m = await V.current(req); return send(res, 200, { ok: !!m, member: m ? V.pub(m) : null }); }
  send(res, 400, { ok: false, message: "action" });
});
