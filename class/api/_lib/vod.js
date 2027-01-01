/* 두고클래스(VOD 스토어) 서버 저장소 — 회원 · 주문 · 결제 · 진도 · 카탈로그
 *
 *  vm:<회원ID>        회원 (비밀번호는 scrypt 로 바꿔 저장 · 쿠폰 · 포인트는 서버가 기준)
 *  vme:<이메일>       이메일 → 회원ID          vmk:<카카오 회원번호> → 회원ID
 *  vo:<주문번호>      주문 (ready 결제 대기 → paid → refunded · failed)
 *  vpay:<paymentId>   결제 묶음 → 주문번호들 (paymentId = 토스 orderId · paymentKey · 가상계좌 웹훅 검증 값 secret 은 여기에만)
 *  vp:<회원ID>        진도 { 상품ID: { seen: {강의: 시각}, done: {강의: true}, mat: 자료 내려받은 횟수 } } — 환불 판단에 써요
 *  vcat               카탈로그 (마스터가 올린 클래스 가격 · 쿠폰 · 설정 · 환불 규정)
 *
 * 이 키들은 access.parseKey 에 없어서 /api/bootstrap · /api/sync 로는 누구에게도 보이거나 바뀌지 않아요 (이 API 로만). */
"use strict";
const crypto = require("crypto");
const store = require("./store");
const auth = require("./auth");
const { pricer, kstDay, addDays, BOOK_MAX, planLabel, rbPrice } = require("./vodprice");
const PR = require("../../shared/price"); // 다짐 쿠폰 정의 (2026-11-08)

const K = { member: (id) => "vm:" + id, email: (e) => "vme:" + String(e).toLowerCase(), kakao: (k) => "vmk:" + k, order: (no) => "vo:" + no, pay: (p) => "vpay:" + p, prog: (mid) => "vp:" + mid, cat: "vcat" };
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = (p) => p + Date.now().toString(36) + crypto.randomBytes(4).toString("hex");

async function get(k) { const r = await store.getDoc(k); return r && r.v != null ? r.v : null; }
/** 낙관적 잠금으로 고치기: fn(지금 값 | null) → 새 값 (undefined 면 그대로) */
async function update(k, fn) {
  for (let i = 0; i < 8; i++) {
    const r = await store.getDoc(k), cur = r && r.v != null ? clone(r.v) : null;
    const next = fn(cur);
    if (next === undefined) return cur;
    const ver = await store.writeDoc(k, next, r ? r.ver : null);
    if (ver !== false) return next;
  }
  throw new Error("busy");
}
// 새로 만들기 — 이미 값이 있으면 false. 지운 자리(값이 빈 줄 · 탈퇴 · 카카오 연결 끊기로 지운 이메일 · 카카오 색인)는 다시 써요
//  (2026-11-24 고침: 예전에는 빈 줄이 남아 있어 탈퇴한 이메일 · 카카오로 다시 가입하면 ‘이미 가입한 이메일’로 막혔어요)
async function create(k, v) {
  if ((await store.writeDoc(k, v, null)) !== false) return true;
  const r = await store.getDoc(k);
  return !!(r && r.v == null && (await store.writeDoc(k, v, r.ver)) !== false);
}

/* ---------------- 로그인 쿠키 (dc_v) ---------------- */
const COOKIE = "dc_v", MAX_AGE = 30 * 24 * 3600;
function cookies(req) { const out = {}; String(req.headers.cookie || "").split(";").forEach((c) => { const i = c.indexOf("="); if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); }); return out; }
const secure = (req) => !/^(localhost|127\.0\.0\.1)(:|$)/.test(String(req.headers.host || ""));
function setCookie(req, res, name, value, maxAge) {
  const parts = [name + "=" + (value ? encodeURIComponent(value) : ""), "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=" + (value ? maxAge || MAX_AGE : 0)];
  if (secure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", [].concat(res.getHeader("Set-Cookie") || [], parts.join("; ")));
}
const login = (req, res, mid) => setCookie(req, res, COOKIE, auth.sign({ r: "vod", mid }));
const logout = (req, res) => setCookie(req, res, COOKIE, "");
/** 지금 로그인한 VOD 회원 (이용 중지 · 탈퇴면 null) */
async function current(req) {
  const p = auth.verify(cookies(req)[COOKIE]);
  if (!p || p.r !== "vod" || !p.mid) return null;
  const m = await get(K.member(p.mid));
  return m && !m.blocked && !m.withdrawnAt ? m : null;
}

/* ---------------- 비밀번호 (scrypt) ---------------- */
function hashPw(pw) { const salt = crypto.randomBytes(16); return "s1$" + salt.toString("base64") + "$" + crypto.scryptSync(String(pw), salt, 32).toString("base64"); }
function checkPw(pw, h) { const t = String(h || "").split("$"); if (t[0] !== "s1" || t.length !== 3) return false; const want = Buffer.from(t[2], "base64"), got = crypto.scryptSync(String(pw), Buffer.from(t[1], "base64"), 32); return got.length === want.length && crypto.timingSafeEqual(got, want); }

/* ---------------- 회원 ---------------- */
const consentOf = (on, at, how) => ({ mkt: !!on, ch: on ? ["sms", "email", "kakao"] : [], night: false, at, log: [{ at, on: !!on, how }] });
/** 화면으로 보낼 회원 모양 (비밀번호 · 내부 칸 빼고) */
/** 회원 본인에게 보내는 정보 — 비밀번호 · 운영 메모 · 태그(CRM)는 빼요 */
//   테스트 계정 표시(tester)는 켠 시각만 보내요 — 켠 직원 이름은 마스터 화면에만 (2027-01-01 · vodaccess.js selfOut 과 같게)
function pub(m) { const o = clone(m); o.hasPw = !!(m && m.pwHash); ["pwHash", "withdrawnAt", "notes", "tags", "paidPays", "kakaoUnlinkWhy"].forEach((k) => delete o[k]); if (o.tester && typeof o.tester === "object") o.tester = { at: o.tester.at }; return o; }
async function newMember(fields, how) {
  const at = Date.now(), cat = await catalog(), id = uid("vm");
  const m = Object.assign({ id, via: "email", email: "", name: "", phone: "", marketing: false, consent: consentOf(false, at, how), src: { s: "direct", at }, kakaoCh: false, tags: [], notes: [], createdAt: at, points: 0, pointLog: [], coupons: [] }, fields);
  m.consent = consentOf(m.marketing, at, how);
  // 신규 가입 쿠폰 (카탈로그의 auto: signup)
  ((cat && cat.coupons) || []).filter((c) => c.auto === "signup" && c.on !== false).forEach((c) => m.coupons.push({ id: uid("mc"), cid: c.id, at, exp: c.days ? addDays(kstDay(at), c.days) : c.endAt || "", usedAt: null, orderNo: "" }));
  await create(K.member(id), m);
  return m;
}

/* ---------------- 카탈로그 ---------------- */
const catalog = () => get(K.cat);
// 환불 규칙은 공용 모듈 하나 (화면과 같은 규칙 · shared/refund.js)
const RF = require("../../shared/refund");
const rfSet = (cat) => RF.rfSet(cat && cat.settings);

/* ---------------- 결제 금액 (서버가 정함) ---------------- */
/** req: { pid, kind, plan, coach, mcid, points, expect } → { ok, items[], total, off(이 상품에서 받지 않는 결제수단), orderName } | { ok:false, message } */
async function quote(m, req, orders) {
  const cat = await catalog();
  if (!cat) return { ok: false, message: "판매 정보가 아직 서버에 없어요. 운영팀에 알려 주세요." };
  let X = pricer(cat), p = X.product(String(req.pid || ""));
  if (!p || p.status !== "on") return { ok: false, message: "지금 살 수 없는 클래스예요." };
  // 얼리버드 선착순 수량 (2027-01-01 · 와디즈식): 단계마다 잡힌 주문(결제 완료 · 입금 대기 · 15분 안의 결제 대기 · 내 결제 대기는 빼고)을 세어 지금 단계 · 가격을 정해요
  if (PR.tierQty(p)) { X = pricer(cat, 0, { [p.id]: await tierSold(p.id, m && m.id) }); p = X.product(p.id); }
  const kind = ["course", "extend", "coach", "tea"].indexOf(req.kind) >= 0 ? req.kind : "course";
  const mine = (orders || []).filter((o) => o.pid === p.id && o.status === "paid");
  const hasCourse = mine.some((o) => (o.kind || "course") === "course");
  // 종이책: 수량 · 배송지 · 재고 (배송비는 주문마다 한 번)
  const book = X.typeOf(p) === "book";
  let qty = 1, ship = null;
  if (book) {
    if (kind !== "course") return { ok: false, message: "종이책은 따로 살 추가 상품이 없어요." };
    qty = Math.floor(Number(req.qty) || 1);
    if (!(qty >= 1 && qty <= BOOK_MAX)) return { ok: false, message: "수량은 1~" + BOOK_MAX + "권까지 고를 수 있어요." };
    ship = shipAddr(req.ship);
    if (!ship) return { ok: false, message: "받는 분 · 휴대폰 번호 · 주소를 확인해 주세요." };
    if (p.stock != null && p.stock !== "") { const left = Math.max(0, Number(p.stock) - (await soldQty(p.id))); if (left < qty) return { ok: false, message: left ? "남은 재고가 " + left + "권이에요. 수량을 줄여 주세요." : "품절됐어요. 재입고되면 다시 열려요." }; }
  }
  // 예전 1년 연장권은 2026-11부터 팔지 않아요 → 기간이 끝난 강의는 수강권을 재수강 할인가로 다시 사요
  if (kind === "extend") return { ok: false, message: "1년 연장권은 재수강 할인으로 바뀌었어요. 강의 페이지에서 수강권을 다시 골라 주세요." };
  let pr = 0, list = 0, days = null, coach = 0, c = null, rb = null, tier = null;
  if (book) { pr = X.priceOf(p) * qty; list = Math.max(Number(p.price) || 0, X.priceOf(p)) * qty; }
  else if (kind === "course") {
    if (X.isEvent(p) && p.seats) { const sold = await soldCount(p.id); if (sold >= Number(p.seats)) return { ok: false, message: "자리가 모두 찼어요." }; }
    const plan = X.plansOf(p).length ? X.planOf(p, req.plan) : null;
    pr = plan ? plan.sale : X.priceOf(p); list = plan ? plan.list : Number(p.price) || pr; days = plan ? plan.d : null;
    // 얼리버드 단계 (2026-12-29): 주문에 단계 이름 · 얼리버드가 아닐 때 가격(reg)을 같이 남겨요 — 금액은 위 공용 규칙(오늘 한국 날짜)이 이미 정했어요
    //  + 단계 키(tk · 2027-01-01): 선착순 수량을 셀 때 써요 — 무료 LIVE 얼리버드 가격(ebOf)으로 산 주문은 단계 자리를 쓰지 않아요
    const tr = X.tierOf(p); if (tr) tier = Object.assign({ tier: tr.name, reg: plan ? plan.reg : X.basePrice(p) }, X.ebOf(p) ? {} : { tk: tr.k });
    // 재수강 할인: 이 회원의 결제 완료 주문으로 ‘예전에 수강했고 지금은 기간이 끝났는지’ 서버가 다시 확인 → 할인가가 그대로 정산 기준액(sale)
    const rp = plan ? X.rebuyFor(p, mine) : 0;
    if (rp) { rb = { pct: rp, was: plan.sale }; pr = rbPrice(plan.sale, rp); }
    c = X.coachOf(p); coach = req.coach && c ? c.price : 0;
  } else {
    if (!hasCourse) return { ok: false, message: "먼저 강의를 구매해야 살 수 있어요." };
    pr = kind === "extend" ? ((X.extendOf(p) || {}).sale || 0) : kind === "coach" ? ((X.coachOf(p) || {}).price || 0) : ((X.teaOf(p) || {}).price || 0);
    list = pr; if (kind === "extend") days = 365; if (kind === "coach") c = X.coachOf(p);
  }
  // 쿠폰: 수강권에만 · 이 회원이 가진 쓸 수 있는 쿠폰
  let cp = 0, mc = null;
  if (kind === "course" && req.mcid && !rb) { // 재수강 할인은 쿠폰과 함께 쓰지 않아요
    mc = (m.coupons || []).find((x) => x.id === req.mcid && !x.usedAt && (!x.exp || x.exp >= X.today));
    // 다짐 쿠폰(2026-11-08)은 마스터 쿠폰 목록에 없어요 — 공용 규칙으로 만든 정의(그 강의 전용)로 계산해요
    const def = mc && (mc.cid === PR.PLEDGE.id ? PR.pledgeDef(mc) : (cat.coupons || []).find((y) => y.id === mc.cid && y.on !== false));
    cp = def ? X.couponOff(def, p, pr) : 0;
    if (!cp) mc = null;
  }
  const fee = book ? X.shipOf(p) : 0;
  const sum = pr + coach + fee, pt = Math.max(0, Math.min(Math.floor(Number(req.points) || 0), Number(m.points) || 0, sum - cp)), ptMain = Math.min(pt, pr + fee - cp), ptC = pt - ptMain;
  const total = Math.max(0, sum - cp - pt);
  if (req.expect != null && Number(req.expect) !== total) {
    // 화면이 보던 단계(tk)가 선착순 수량이 다 차서 닫혔으면 그렇게 알려 줘요 (날짜가 지나 바뀐 건 예전 안내 그대로)
    const was = kind === "course" && req.tk ? X.tiersOf(p).find((x) => x.k === String(req.tk)) : null, full = !!was && was.qty > 0 && was.used >= was.qty && !(tier && tier.tk === was.k);
    return { ok: false, message: full ? tierFullMsg(was.name) : "가격이 방금 바뀌었어요. 새로고침한 뒤 다시 결제해 주세요.", total };
  }
  const items = [Object.assign({ kind, pid: p.id, title: p.title, list, sale: pr, amount: pr + fee - cp - ptMain, days, couponOff: cp || 0, mcid: mc ? mc.id : "", pointOff: ptMain || 0, iid: p.iid || "", share: p.share }, rb ? { rebuy: rb } : {}, tier || {}, book ? { qty, unit: X.priceOf(p), shipFee: fee, ship: Object.assign(ship, { st: "ready" }) } : {})];
  if (coach) items.push({ kind: "coach", pid: p.id, title: p.title, list: coach, sale: coach, amount: coach - ptC, days: null, couponOff: 0, mcid: "", pointOff: ptC || 0, coach: { n: c.n, days: c.days, price: c.price, used: 0 }, iid: p.iid || "" });
  if (kind === "coach" && c) items[0].coach = { n: c.n, days: c.days, price: c.price, used: 0 };
  return { ok: true, items, total, points: pt, off: X.payOff(p), orderName: (p.title.length > 40 ? p.title.slice(0, 40) + "…" : p.title) + (book && qty > 1 ? " " + qty + "권" : "") + (days && kind === "course" ? " · " + planLabel(days) + " 수강권" + (rb ? " (재수강 " + rb.pct + "%)" : "") : "") + (coach ? " + 1:1 코칭권" : "") };
}
/** 배송지 (받는 분 · 휴대폰 · 우편번호 · 주소 · 상세 주소 · 배송 요청) → 깨끗한 값 | null */
function shipAddr(x) {
  if (!x || typeof x !== "object") return null;
  const s = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
  const out = { name: s(x.name, 20), phone: s(x.phone, 14).replace(/[^0-9-]/g, ""), zip: String(x.zip == null ? "" : x.zip).replace(/\D/g, "").slice(0, 6), addr1: s(x.addr1, 120), addr2: s(x.addr2, 80), memo: s(x.memo, 100) };
  if (!out.name || !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(out.phone) || out.addr1.length < 5 || (out.zip && out.zip.length !== 5)) return null;
  return out;
}
/** 종이책 팔린 권수 (결제 완료 · 입금 대기 · 15분 안의 결제 대기) — 재고 확인 */
async function soldQty(pid) {
  const rows = await store.listDocs({ prefixes: ["vo:%"] });
  return rows.filter((r) => r.v && r.v.pid === pid && (r.v.kind || "course") === "course" && (r.v.status === "paid" || r.v.status === "pending" || (r.v.status === "ready" && Date.now() - r.v.createdAt < 15 * 6e4))).reduce((a, r) => a + (Number(r.v.qty) || 1), 0);
}
async function soldCount(pid) {
  const rows = await store.listDocs({ prefixes: ["vo:%"] });
  return rows.filter((r) => r.v && r.v.pid === pid && (r.v.kind || "course") === "course" && (r.v.status === "paid" || r.v.status === "pending" || (r.v.status === "ready" && Date.now() - r.v.createdAt < 15 * 6e4))).length;
}
/* ---------------- 얼리버드 선착순 수량 (2027-01-01 · 와디즈식 ‘선착순 N명’) ----------------
 *  단계 자리를 잡은 주문 = 단계 키(tk)가 있는 수강권 주문 중 결제 완료 · 입금 대기 · 15분 안의 결제 대기
 *  mid(지금 결제하는 회원)의 결제 대기 주문은 빼요 — 결제창을 닫고 다시 누른 회원이 자기 주문 때문에 막히지 않게 */
const tierHeld = (o, pid, mid, keep) => !!o && o.pid === pid && !!PR.tierKey(o) && (o.kind || "course") === "course" &&
  (o.status === "paid" || o.status === "pending" || (o.status === "ready" && Date.now() - o.createdAt < 15 * 6e4 && (!mid || o.mid !== mid || o.no === keep)));
/** 단계마다 잡힌 주문 수 { super: n, early: n } — 예전 하이퍼 얼리버드 주문은 키 그대로 { hyper: n } (그 자리를 이어받은 단계가 was 로 같이 세요 · 2027-01-02) */
async function tierSold(pid, mid) {
  const rows = await store.listDocs({ prefixes: ["vo:%"] }), out = {};
  rows.forEach((r) => { if (tierHeld(r.v, pid, mid)) out[r.v.tk] = (out[r.v.tk] || 0) + 1; });
  return out;
}
const tierFullMsg = (name) => "‘" + name + "’ 선착순 자리가 방금 모두 찼어요. 새로고침하면 바뀐 가격으로 결제할 수 있어요.";
/** 방금 만든 주문(no)이 남은 자리 안에 드는지 — 같은 순간 두 사람이 마지막 자리를 잡으면 먼저 만든 주문만(같은 시각이면 주문 번호 순)
 *  → 자리가 없으면 안내 글 · 있으면 "" (결제 화면 prepare 가 주문을 만든 바로 뒤에 한 번 더 확인해요) */
async function tierFull(pid, tk, no, mid) {
  const cat = await catalog(), p = ((cat && cat.products) || []).find((x) => x && x.id === pid), v = p && p.tiers && p.tiers[tk], qty = PR.qtyN(v && v.qty);
  if (!qty) return "";
  const rows = await store.listDocs({ prefixes: ["vo:%"] }), seats = Math.max(0, qty - PR.qtyN(v.ext));
  const os = rows.map((r) => r.v).filter((o) => tierHeld(o, pid, mid, no) && o.tk === tk).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0) || (String(a.no) < String(b.no) ? -1 : String(a.no) > String(b.no) ? 1 : 0));
  const i = os.findIndex((o) => o.no === no);
  return i < 0 || i < seats ? "" : tierFullMsg((PR.TIERS.find((x) => x[0] === tk) || [tk, tk])[1]);
}
/** 회원의 주문 — 회원 문서의 orderNos(서버가 주문을 만들 때 적어 둠)로 찾아요 */
async function ordersOf(mid) {
  const m = await get(K.member(mid)), nos = (m && m.orderNos) || [];
  if (!nos.length) return [];
  const d = await store.getDocs(nos.map((n) => K.order(n)));
  return nos.map((n) => (d[K.order(n)] || {}).v).filter((o) => o && o.mid === mid).sort((a, b) => b.createdAt - a.createdAt);
}
async function addOrderNos(mid, nos) {
  await update(K.member(mid), (m) => { if (!m) return undefined; m.orderNos = (m.orderNos || []).concat(nos.filter((n) => (m.orderNos || []).indexOf(n) < 0)).slice(-500); return m; });
}
const newNo = () => "DC" + kstDay(Date.now()).replace(/-/g, "").slice(2) + String(crypto.randomInt(100000, 999999));

/* ---------------- 바로 취소 (환불 규정 · 공용 모듈 shared/refund.js) ---------------- */
/** 들은 강의 수 — 서버 기록(vp:)과 회원 화면이 저장한 기록(vm: prog)을 합쳐 세요.
 *  어느 쪽에든 남아 있으면 들은 강의 · 서버 기록은 회원이 지울 수 없어서, 화면 기록을 지워도 수가 줄지 않아요 */
async function usedOf(mid, pid, rf) {
  const [sp, m] = await Promise.all([get(K.prog(mid)), get(K.member(mid))]);
  return RF.usedOf([(sp || {})[pid], ((m && m.prog) || {})[pid]], rf);
}
/** 회원이 바로 100% 취소할 수 있는지 (화면과 같은 규칙 · 서버 기록 기준) → { ok, why, left, used, way(pg · vbank · bank), acct(환불 계좌 필요) } */
async function instantOf(o) {
  const cat = await catalog(), rf = rfSet(cat), X = pricer(cat || {}), p = o && X.product(o.pid);
  if (!o || !p) return { ok: false, why: "바로 취소할 수 없는 주문이에요.", way: "none", acct: false };
  const ev = X.isEvent(p);
  return RF.instant({ o, type: X.typeOf(p), event: ev, eventAt: ev ? X.kst(p.eventAt) : 0, shipSt: o.ship ? (o.ship.st || "ready") : "", used: await usedOf(o.mid, o.pid, rf), now: Date.now(), srv: true }, rf);
}

module.exports = { K, get, update, create, uid, clone, current, login, logout, setCookie, cookies, hashPw, checkPw, pub, newMember, consentOf, catalog, rfSet, quote, shipAddr, soldQty, tierSold, tierFull, ordersOf, addOrderNos, newNo, instantOf, usedOf };
