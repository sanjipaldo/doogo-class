/* 두고클래스(VOD) 문서 — 누가 보고 고칠 수 있는지 (access.js 가 이어 받아요)
 *
 *  meta 의 vod           공개 정보: 클래스 · 카테고리 · 배너 · 쿠폰 · 설정 (마스터만 고침)
 *                        유료 강의 영상 · 수업 자료 · 전자책 파일 · LIVE 입장 링크는 산 회원(과 운영자)에게만 보내요
 *  vm:<회원>             회원 (+ 받은 쿠폰 · 찜 · 진도 · 학습 기록) — 본인 · 마스터
 *  vo:<주문번호>         주문 — 본인 · 마스터 · 그 클래스 강사(이름 가림) · 그 주문을 데려온 온드미디어(판매 · RS 칸만). 만들기 · 결제 · 환불은 /api/vod-pay 로만
 *  vr:<id> · vpl:<id>    수강 후기 · 다짐 한마디 — 누구나 보기, 본인만 쓰기 (후기 포인트는 서버가 줘요)
 *  vq:<회원>:<id>        1:1 문의 — 본인 · 마스터 (답변은 마스터만)
 *  vpo:<강사>            VOD 정산 내역 — 그 강사 · 마스터 (강사는 세금계산서 알림 칸만)
 *  vstat                 찜 수 · 수강생 수 · 관심 부업 표 (서버가 세요 · 누구나 보기)
 * vme · vmk · vpay · vp · vcat 은 여기 없어서 /api/vod-* 로만 다뤄요. */
"use strict";
const crypto = require("crypto");
const store = require("./store");
const COACH = require("../../coach-perms");
const PR = require("../../shared/price"); // 다짐 쿠폰 규칙 (화면과 같은 공용 모듈 · 2026-11-08)
const RF = require("../../shared/refund"); // 환불 계좌 은행 코드 (토스페이먼츠 · 2026-11)
const PUSH = require("./push"); // 앱 푸시 알림 (2026-12-16 · 1:1 답변 · 입금 확인 · 발송 · TEA TIME 확정)

const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const mask = (n) => { n = String(n || ""); return n ? n.slice(0, 1) + "OO" : "회원"; };
const isMaster = (ids) => !!(ids.admin && ids.admin.role === "master");
/** 강사센터 계정이 그 강사 클래스의 주문을 볼 수 있는지 — 강사 본인 · VOD 매출 · 운영 메뉴(VOD 수강생 · 1:1 코칭 · TEA TIME · 판매 내역 · 정산)를 맡은 코치 (LIVE 코치는 안 봐요) */
const staffOrders = (ids) => !!(ids.admin && ids.admin.iid && (ids.admin.role !== "coach" || COACH.has(ids.admin.perms, COACH.VOD_ORDERS)));
/** VOD 정산 내역(vpo)을 볼 수 있는지 — 그 강사 · 판매 정산 · 정산 달력을 맡은 코치 (코치는 보기만) */
const staffPayouts = (ids, iid) => !!(ids.admin && ids.admin.iid === iid && (ids.admin.role === "instructor" || (ids.admin.role === "coach" && COACH.has(ids.admin.perms, ["vod-settle", "vod-cal"]))));
const vodMid = (ids) => (ids.vod && ids.vod.mid) || "";

function parse(p) {
  if (p[0] === "vm" || p[0] === "vo" || p[0] === "vr" || p[0] === "vpl" || p[0] === "vpo") return p.length === 2 && p[1] ? { type: p[0], id: p[1] } : null;
  if (p[0] === "vq") return p.length === 3 && p[1] && p[2] ? { type: "vq", mid: p[1], id: p[2] } : null;
  if (p[0] === "vstat") return p.length === 1 ? { type: "vstat" } : null;
  return null;
}

/* ---------------- 지금 로그인한 VOD 회원 · 가진 클래스 ---------------- */
const DAY = 864e5;
function ownsOf(orders, cat, now) {
  const ps = {}; ((cat && cat.products) || []).forEach((p) => { ps[p.id] = p; });
  const by = {};
  orders.forEach((o) => { const k = o.kind || "course"; if (o.status === "paid" && (k === "course" || k === "extend")) (by[o.pid] = by[o.pid] || []).push(o); });
  const out = [];
  Object.keys(by).forEach((pid) => {
    const p = ps[pid], os = by[pid].sort((a, b) => (a.paidAt || 0) - (b.paidAt || 0));
    if (!p || (p.type || "vod") !== "vod") { out.push(pid); return; }
    let end = 0;
    for (const o of os) { const d = Number(o.days) || ((o.kind || "course") === "extend" ? 365 : Number(p.accessDays) || 0); if (!d) { end = Infinity; break; } end = Math.max(end, o.paidAt || 0) + d * DAY; }
    if (end > now) out.push(pid);
  });
  return out;
}
/** 테스트 계정이 결제 없이 보는 강의 (shared/price.js testerCan — VOD 강의 · 전자책 중 판매 중 · 오픈 예정) */
const testerPids = (cat) => ((cat && cat.products) || []).filter(PR.testerCan).map((p) => String(p.id));
/** 회원ID → { mid, nos, owns, paid, tester? } (없거나 이용 중지 · 탈퇴면 null)
 *  owns = 지금 볼 수 있는 강의 (영상 · 자료 잠금 해제) · paid = 실제로 결제해서 가진 강의 (후기 · 다짐 · 두잉고 강의실은 이것만)
 *  테스트 계정 (2027-01-01): 마스터가 켠 회원(tester)은 owns 에 testerPids 를 더해요 — 주문은 만들지 않아요 */
async function identity(mid) {
  const d = await store.getDocs(["vm:" + mid, "vcat"]);
  const m = (d["vm:" + mid] || {}).v;
  if (!m || m.blocked || m.withdrawnAt) return null;
  const nos = (m.orderNos || []).slice(-300);
  const od = nos.length ? await store.getDocs(nos.map((n) => "vo:" + n)) : {};
  const orders = nos.map((n) => (od["vo:" + n] || {}).v).filter(Boolean);
  const cat = (d.vcat || {}).v, paid = ownsOf(orders, cat, Date.now());
  if (!PR.testerOn(m)) return { mid, nos, owns: paid, paid };
  return { mid, nos, owns: paid.concat(testerPids(cat).filter((id) => paid.indexOf(id) < 0)), paid, tester: true };
}
/** 실제로 결제해서 가진 강의 (예전 ids 모양 · 시험은 paid 가 없으면 owns) */
const paidOf = (ids) => (ids && ids.vod && (ids.vod.paid || ids.vod.owns)) || [];
/** 테스트 계정으로만 연 강의인지 — 볼 수는 있지만 산 강의는 아니에요 (후기 · 다짐 · 두잉고 막기) */
const testOnly = (ids, pid) => !!(ids && ids.vod && ids.vod.tester) && (ids.vod.owns || []).indexOf(String(pid)) >= 0 && paidOf(ids).indexOf(String(pid)) < 0;

/* ---------------- 공개용으로 줄이기 ---------------- */
const PRIV = ["members", "orders", "memberCoupons", "likes", "progress", "studyLog", "reviews", "pledges", "inquiries", "payouts", "stat"];
const STAFF = ["crm", "adSpend", "insRates"];
const P_SECRET = ["kakao", "ytLive", "replayUrl", "link", "zoom", "pdf", "file"];
function lockedProduct(p) {
  const q = clone(p);
  P_SECRET.forEach((k) => { if (q[k]) q[k] = ""; });
  if (Array.isArray(q.gifts)) q.gifts = q.gifts.map((g) => Object.assign({}, g, { file: "" }));
  (q.curriculum || []).forEach((c) => (c.lessons || []).forEach((l) => {
    if (l.preview) return;
    if (l.video) l.video = "";
    // 영상 키(durKey = "yt:영상ID" · "vm:숫자:해시")도 영상 주소와 같아서 빼요 (2027-01-01) — 길이(durSec)는 상세에 보여야 해서 그대로
    delete l.durKey;
    if (Array.isArray(l.files)) l.files = l.files.map((f) => ({ name: f && f.name, size: f && f.size, locked: true }));
  }));
  q.locked = true;
  return q;
}
/** meta.vod 를 이 사람에게 맞게 — 운영자는 전부, 회원은 산 클래스만 잠금 해제 */
function publicVod(v, ids) {
  if (!v || typeof v !== "object") return v;
  const o = Object.assign({}, v);
  PRIV.forEach((k) => delete o[k]);
  if (ids.admin) return o;
  STAFF.forEach((k) => delete o[k]);
  const owns = new Set((ids.vod && ids.vod.owns) || []);
  // 최신성 업데이트 기록은 보여 주되, 알림을 몇 명에게 보냈는지(notify)는 관리자만
  const noNotify = (p) => (p && Array.isArray(p.upds) && p.upds.some((u) => u && u.notify) ? Object.assign({}, p, { upds: p.upds.map((u) => { const x = Object.assign({}, u); delete x.notify; return x; }) }) : p);
  // 얼리버드 ‘다른 곳에서 실제로 판 수량’(2027-01-01)의 메모(어디서 팔았는지 · extWhy)는 운영자만 — 수량(ext)은 남은 자리 계산에 필요해서 그대로
  const noExtWhy = (p) => (p && p.tiers && typeof p.tiers === "object" && Object.keys(p.tiers).some((k) => p.tiers[k] && p.tiers[k].extWhy != null)
    ? Object.assign({}, p, { tiers: Object.keys(p.tiers).reduce((a, k) => { const t = Object.assign({}, p.tiers[k]); delete t.extWhy; a[k] = t; return a; }, {}) }) : p);
  o.products = (v.products || []).map((p) => noExtWhy(noNotify(p && owns.has(p.id) ? p : lockedProduct(p))));
  return o;
}
const M_HIDE = ["pwHash", "paidPays"];
const M_HIDE_SELF = M_HIDE.concat(["notes", "tags", "kakaoUnlinkWhy", "withdrawnAt"]);
const omit = (v, keys) => { const o = clone(v); keys.forEach((k) => delete o[k]); return o; };
/** 회원 문서: 비밀번호는 빼고 ‘비밀번호가 있는지’만 (카카오 연결 끊기 · 비밀번호 바꾸기 버튼에 써요) */
const memberOut = (v, keys) => Object.assign(omit(v, keys), { hasPw: !!v.pwHash });
/** 회원 본인에게 가는 회원 문서: 마스터 전용 칸(상담 메모 · 태그 …)은 빼고, 테스트 계정 표시는 켠 시각만 (켠 직원 이름은 마스터 화면에만 · 2027-01-01) */
const selfOut = (v) => { const o = memberOut(v, M_HIDE_SELF); if (o.tester && typeof o.tester === "object") o.tester = { at: o.tester.at }; return o; };
function maskOrder(o) {
  const x = clone(o);
  if (x.buyer) x.buyer = { name: mask(x.buyer.name) };
  delete x.paymentId; if (x.pg) x.pg = { st: x.pg.st };
  return x;
}

function view(K, v, ids) {
  const me = vodMid(ids), master = isMaster(ids);
  switch (K.type) {
    case "vm":
      if (master) return v == null ? null : memberOut(v, M_HIDE);
      if (me && me === K.id) return v == null ? null : selfOut(v);
      return undefined;
    case "vo":
      if (v == null) return master ? null : undefined;
      if (master || (me && v.mid === me)) return v;
      if (staffOrders(ids) && v.iid === ids.admin.iid) return maskOrder(v);
      // 온드미디어: 자기 홍보 링크로 들어온 주문만 (회원 · 결제 정보 없이 판매 · RS 계산 칸만)
      if (ids.media && v.rs && v.rs.mid === ids.media.id) return require("./media").orderView(v);
      return undefined;
    case "vr": case "vpl": case "vstat":
      return v == null ? null : v;
    case "vq":
      if (master || (me && me === K.mid)) return v == null ? null : v;
      return undefined;
    case "vpo":
      if (master || staffPayouts(ids, K.id)) return v == null ? null : v;
      return undefined;
  }
  return undefined;
}
/** 목록 조회 범위 (마스터는 전부라 여기 안 와요) */
function prefixes(ids) {
  const p = ["vr:%", "vpl:%", "vstat"];
  if (ids.vod) {
    p.push("vm:" + ids.vod.mid, "vq:" + ids.vod.mid + ":%");
    (ids.vod.nos || []).forEach((n) => p.push("vo:" + n));
  }
  if (staffOrders(ids)) p.push("vo:%");
  if (ids.admin && ids.admin.iid && staffPayouts(ids, ids.admin.iid)) p.push("vpo:" + ids.admin.iid);
  if (ids.media) p.push("vo:%");
  return p;
}

/* ---------------- 쓰기 ---------------- */
const str = (x, n) => String(x == null ? "" : x).slice(0, n);
const M_SELF = { name: (x) => str(x, 20).trim(), phone: (x) => str(x, 14).replace(/\s/g, ""), marketing: (x) => !!x, consent: (x) => (x && typeof x === "object" ? clone(x) : undefined), devices: (x) => (Array.isArray(x) ? clone(x).slice(0, 10) : []), seenAt: (x) => Math.min(Date.now() + 6e4, Number(x) || 0), topics: (x) => (Array.isArray(x) ? x.map((t) => str(t, 40)).slice(0, 30) : []), likes: (x) => (Array.isArray(x) ? x.map((t) => str(t, 40)).slice(0, 300) : []), prog: (x) => (x && typeof x === "object" ? clone(x) : {}), study: (x) => (x && typeof x === "object" ? clone(x) : {}), addr: (x) => require("./vod").shipAddr(x) || undefined };
function fixSelfMember(o, n) {
  if (!o) return null;
  const out = clone(o);
  if (n == null) return out;
  Object.keys(M_SELF).forEach((k) => { if (n[k] !== undefined) { const v = M_SELF[k](n[k]); if (v === undefined) delete out[k]; else out[k] = v; } });
  return out;
}
const keepServer = (o, n, keys) => { if (n == null || !o) return n; keys.forEach((k) => { if (o[k] !== undefined) n[k] = o[k]; else delete n[k]; }); return n; };
/** 회원이 자기 주문에서 고칠 수 있는 칸: 코칭 질문 목록 · TEA TIME 신청(확정 전) · 환불 요청 · 전자책 내려받은 때 · 종이책 배송지(보내기 전) */
function fixSelfOrder(o, n) {
  const out = clone(o);
  if (!n) return out;
  if (out.coach && n.coach && Array.isArray(n.coach.qs)) {
    const cap = Number(out.coach.n) || 0;
    out.coach.qs = n.coach.qs.map((q) => str(q, 60)).slice(0, cap || 0);
    out.coach.used = out.coach.qs.length;
  }
  if (out.tea && n.tea && out.tea.st === "req") {
    ["d1", "d2", "slot", "mode", "topic"].forEach((k) => { if (n.tea[k] !== undefined) out.tea[k] = str(n.tea[k], k === "topic" ? 500 : 30); });
    if (n.tea.st === "cancel") out.tea.st = "cancel";
  }
  // 종이책: 보내기 전(결제 완료 · 상품 준비 중)은 취소 요청, 보낸 뒤는 반품 · 교환 — 마스터가 승인해 수거 중이면 새 요청을 받지 않아요
  if (out.status === "paid" && n.refundReq && !out.refundReq && !(out.claim && out.claim.st === "pick")) {
    out.refundReq = { at: Date.now(), why: str(n.refundReq.why, 40), text: str(n.refundReq.text, 1000) };
    if (out.ship) { const st = out.ship.st || "ready", pre = st === "ready" || st === "prep"; out.refundReq.kind = pre ? "cancel" : n.refundReq.kind === "exchange" ? "exchange" : "return"; }
    // 환불 받을 계좌: 은행은 토스페이먼츠 은행 코드(두 자리)로 — 예전(포트원 시절) 영문 · 금융결제원 세 자리 코드도 토스 코드로 바꿔 저장 (2026-11)
    const a = n.refundReq.acct, bk = a && typeof a === "object" ? RF.bankCode(a.bank) : "";
    if ((out.method === "bank" || out.method === "vbank") && bk) out.refundReq.acct = { bank: bk, number: str(a.number, 30).replace(/[^0-9]/g, ""), holder: str(a.holder, 20).trim() };
  }
  if (out.status === "paid" && out.refundReq && n.refundReq === undefined) delete out.refundReq;
  // 종이책 배송지: 보내기 전(결제 완료 · 입금 대기 · 상품 준비 전)이면 회원이 바꿀 수 있어요 — 배송 상태 · 송장은 마스터만
  if (out.ship && n.ship && (out.ship.st || "ready") === "ready" && (out.status === "paid" || out.status === "pending")) { const a = require("./vod").shipAddr(n.ship); if (a) Object.assign(out.ship, a, { editAt: Date.now() }); }
  if (n.dlAt && !out.dlAt) out.dlAt = Date.now();
  return out;
}
/** 강사 · TEA TIME 코치가 자기 클래스 주문에서 고칠 수 있는 칸: TEA TIME 일정 확정(날짜 · Zoom 링크) · 진행 완료 · 다시 잡기
 *  취소 · 환불 요청은 강사만 (canCancel). 결제 · 금액 · 회원 칸은 그대로 */
const TEA_WHEN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
function fixStaffTea(o, n, canCancel) {
  const out = clone(o);
  if (!o || !o.tea || !n || !n.tea || o.status !== "paid") return out;
  const st = o.tea.st || "req", to = n.tea.st;
  if (st === "req" && to === "ok") {
    const when = str(n.tea.when, 16);
    if (!TEA_WHEN.test(when)) return out;
    Object.assign(out.tea, { st: "ok", when, where: str(n.tea.where, 120).trim(), okAt: Date.now() });
  } else if (st === "ok" && to === "done") Object.assign(out.tea, { st: "done", doneAt: Date.now() });
  else if (st === "ok" && to === "req") out.tea.st = "req";
  else if (canCancel && (st === "req" || st === "ok") && to === "cancel") { out.tea.st = "cancel"; if (!out.refundReq) out.refundReq = Date.now(); }
  return out;
}
const REVIEW_STAFF = ["reply", "replyAt", "replyBy", "hidden", "best", "pin"];
/* 마스터의 후기 저장 (2027-01-01 · 후기 옮겨 오기)
 *  · 회원이 쓴 후기: 숨기기 · 베스트 · 답변(REVIEW_STAFF)만 바뀌어요 — 글 · 별점 · 이름 · 날짜는 마스터도 못 고쳐요
 *  · 새 후기 · 옮겨 온 후기 고치기: ‘다른 곳에서 실제로 받은 후기’ 모양만 (받은 곳 · 실제로 받음 확인 · 이름 · 아이디 가리기 — shared/price.js impReview)
 *    모양이 틀리면 새 후기는 만들지 않고 · 고치기는 예전 그대로 · 지우기(n 없음)는 그대로 돼요 */
function fixMasterReview(K, o, n) {
  if (n == null) return null;
  if (o && !o.imp) {
    const out = clone(o);
    REVIEW_STAFF.forEach((k) => { if (n[k] === undefined) delete out[k]; else out[k] = clone(n[k]); });
    return out;
  }
  const r = PR.impReview(n, Date.now());
  if (!r.v) return o ? clone(o) : null;
  const out = Object.assign(r.v, { id: K.id, impAt: (o && Number(o.impAt)) || Date.now() });
  REVIEW_STAFF.forEach((k) => { if (n[k] !== undefined) out[k] = clone(n[k]); });
  return out;
}
/* PG(토스페이먼츠 · 예전 포트원 시절 시험 결제 포함)로 결제한 주문(카드 · 계좌이체 · 가상계좌): 결제 · 환불 상태는 토스를 거치는 /api/vod-pay(환불 · 바로 취소 · 입금 전 취소)로만 바뀌어요.
 * 화면 저장(sync)으로는 상태 · 결제수단 · 금액 · 환불 금액 · 결제 정보가 바뀌지 않아요 — 메모 · 배송 · 클레임 같은 다른 칸은 그대로 저장돼요.
 * (2026-11-04 시험 결제에서 찾음: 결제 설정을 아직 못 받은 마스터 화면이 카드 결제를 PG 취소 없이 ‘환불’로 저장했어요 · 4단계) */
const PG_LOCK = ["paymentId", "status", "method", "amount", "paidAt", "refundedAt", "refundAmount", "refundKind", "pg", "vbank", "dueAt", "canceledAt", "rfLock", "rfBy"];
//  · 서버가 결제창을 연 주문(결제 안 끝남 · 결제 안 됨 · 결제 완료 · 가상계좌 발급)이 모두 해당 — 시안 화면이 만든 ‘시험 결제’(pg.st mock)는 빼요
const isPgOrder = (o) => !!(o && o.paymentId && require("./toss").PG_METHOD_KEYS.indexOf(o.method) >= 0 && !(o.pg && (o.pg.st === "mock" || o.pg.st === "free")));
function writer(K, ids, creating, ctx) {
  const me = vodMid(ids), master = isMaster(ids);
  if (master) {
    if (K.type === "vstat") return null;
    if (K.type === "vm") return { fix: (o, n) => keepServer(o, n, ["pwHash", "paidPays", "orderNos", "kakaoId", "tossCk"]) };
    if (K.type === "vo") return { fix: (o, n) => keepServer(o, n, isPgOrder(o) ? PG_LOCK : ["paymentId"]) };
    if (K.type === "vr") return { fix: (o, n) => fixMasterReview(K, o, n) };
    return { fix: (o, n) => n };
  }
  switch (K.type) {
    case "vm":
      if (!creating && me && me === K.id) return { fix: fixSelfMember };
      return null;
    case "vo": {
      // 강사 · TEA TIME 코치: 자기 클래스 TEA TIME 일정만 (2026-11 — 전에는 강사가 확정해도 서버에 저장되지 않았어요)
      const ins = ids.admin && ids.admin.iid && (ids.admin.role === "instructor" || (ids.admin.role === "coach" && COACH.canWrite("vo", ids.admin.perms || [])));
      if (creating || (!me && !ins)) return null;
      return { fix: (o, n) => {
        if (o && me && o.mid === me) return fixSelfOrder(o, n);
        if (o && ins && o.iid === ids.admin.iid) return fixStaffTea(o, n, ids.admin.role === "instructor");
        return clone(o);
      } };
    }
    case "vr":
      if (!me) return null;
      return { fix: (o, n) => {
        if (o && o.mid !== me) return clone(o);
        if (n == null) return null;
        // 후기는 실제로 산 강의만 (테스트 계정으로 연 강의는 안 돼요 · 2027-01-01)
        const owns = paidOf(ids).indexOf(String(n.pid)) >= 0 || (o && o.pid === n.pid);
        if (!o && !owns) return null;
        const out = { id: K.id, pid: str(o ? o.pid : n.pid, 40), mid: me, name: str(n.name, 20), rating: Math.max(1, Math.min(5, Math.round(Number(n.rating) || 5))), text: str(n.text, 2000), at: o ? o.at : Number(n.at) || Date.now() };
        ["tags", "photos", "plan", "editedAt"].forEach((k) => { if (n[k] !== undefined) out[k] = clone(n[k]); });
        if (o) REVIEW_STAFF.forEach((k) => { if (o[k] !== undefined) out[k] = o[k]; });
        return out;
      } };
    case "vpl":
      if (!me) return null;
      return { fix: (o, n) => {
        // 다짐은 20자 이상만 (2026-11-08 · 다짐 쿠폰) — 짧으면 새로 쓰기는 받지 않고, 고칠 때는 예전 글 그대로
        //   테스트 계정으로 연 강의에는 새 다짐을 남기지 않아요 (2027-01-01)
        if (!o) return n == null || PR.pledgeLen(n.text) < PR.PLEDGE.min || testOnly(ids, n.pid) ? null : { id: K.id, pid: str(n.pid, 40), mid: me, nick: str(n.nick, 20), text: str(n.text, 500), at: Date.now(), up: 0, upBy: [] };
        if (o.mid === me) { if (n == null) return null; const out = clone(o); if (PR.pledgeLen(n.text) >= PR.PLEDGE.min) out.text = str(n.text, 500); return out; }
        // 남의 다짐: 공감(나 한 명)만 넣거나 빼요
        const out = clone(o), had = (o.upBy || []).indexOf(me) >= 0, want = !!(n && (n.upBy || []).indexOf(me) >= 0);
        const base = (Number(o.up) || 0) - (o.upBy || []).length;
        out.upBy = (o.upBy || []).filter((x) => x !== me).concat(want ? [me] : []);
        out.up = Math.max(0, base) + out.upBy.length;
        return had === want ? clone(o) : out;
      } };
    case "vq":
      if (!me || me !== K.mid) return null;
      return { fix: (o, n) => {
        if (n == null) return o && !o.answer ? null : clone(o);
        const out = { id: K.id, mid: me, cat: str(n.cat, 20), order: str(n.order, 30), title: str(n.title, 100), text: str(n.text, 1000), at: o ? o.at : Date.now() };
        if (o) ["answer", "answeredAt", "answeredBy"].forEach((k) => { if (o[k] !== undefined) out[k] = o[k]; });
        else out.answer = "";
        return out;
      } };
    case "vpo":
      if (ids.admin && ids.admin.role === "instructor" && ids.admin.iid === K.id && !creating) return { fix: (o, n) => {
        const out = clone(o) || [];
        (Array.isArray(n) ? n : []).forEach((x) => { const t = out.find((y) => y && x && y.id === x.id); if (t && !t.paidAt) { if (x.invReqAt) t.invReqAt = Number(x.invReqAt) || Date.now(); if (x.invNo) t.invNo = str(x.invNo, 40); } });
        return out;
      } };
  }
  return null;
}

/* ---------------- 파일 범위 ---------------- */
/** meta 안의 파일: 클래스 썸네일 · 배너 등은 공개, 강의 수업 자료 · 전자책은 그 클래스를 산 회원만 */
function metaFileScope(path, doc) {
  if (path[0] !== "vod") return null;
  if (path[1] === "products" && typeof path[2] === "number") {
    const p = doc && doc.vod && doc.vod.products && doc.vod.products[path[2]];
    const secret = path.indexOf("files") >= 0 || path[3] === "gifts" || P_SECRET.indexOf(String(path[3])) >= 0;
    if (secret && p && p.id) return "vodp:" + p.id;
  }
  return "pub";
}
/** 강사가 meta 에서 고칠 수 있는 것: 자기 VOD 클래스의 커리큘럼(강의 영상 · 수업 자료 · 설명)과 자기 제출 서류만 */
/** 강사가 저장한 최신성 업데이트 기록을 정해진 모양 · 길이로만 받아요 (20개까지) */
function cleanUpds(list) {
  const str = (v, n) => String(v == null ? "" : v).slice(0, n);
  const num = (v) => Math.max(0, Math.min(999, Math.floor(Number(v) || 0)));
  const ids = (a) => (Array.isArray(a) ? a.map((x) => str(x, 60)).filter(Boolean).slice(0, 200) : []);
  return list.filter((u) => u && typeof u === "object" && /^\d{4}-\d{2}-\d{2}$/.test(String(u.at || ""))).slice(0, 20).map((u) => {
    const out = { id: str(u.id, 60), at: String(u.at), title: str(u.title, 60), n: { new: num(u.n && u.n.new), upd: num(u.n && u.n.upd) }, lids: { new: ids(u.lids && u.lids.new), upd: ids(u.lids && u.lids.upd) }, by: u.by === "master" ? "master" : "ins", byName: str(u.byName, 30), createdAt: Number(u.createdAt) || 0 };
    if (u.notify && typeof u.notify === "object") out.notify = JSON.parse(JSON.stringify(u.notify, (k, v) => (typeof v === "string" ? v.slice(0, 200) : v)));
    return out;
  });
}
/** lessonsOnly: VOD 강의 · 수업 자료를 맡은 코치 — 커리큘럼 · 업데이트 기록만 (제출 서류는 강사만) */
function fixInstructorMeta(o, n, iid, lessonsOnly) {
  const out = clone(o) || {};
  if (!n || !iid) return out;
  const mine = ((n.vod && n.vod.products) || []).filter((p) => p && p.iid === iid);
  ((out.vod && out.vod.products) || []).forEach((p, i) => {
    if (!p || p.iid !== iid) return;
    const np = mine.find((x) => x.id === p.id);
    if (np && Array.isArray(np.curriculum)) out.vod.products[i].curriculum = clone(np.curriculum);
    // 최신성 업데이트 (2026-11): 업데이트 기록 · 마지막 업데이트 날만 (모양을 확인해서 — 가격 · 상태 · 소개는 마스터만)
    if (np && Array.isArray(np.upds)) out.vod.products[i].upds = cleanUpds(np.upds);
    if (np && np.updatedAt !== undefined && (np.updatedAt === "" || /^\d{4}-\d{2}-\d{2}$/.test(String(np.updatedAt)))) out.vod.products[i].updatedAt = np.updatedAt;
  });
  if (lessonsOnly) return out;
  const nc = n.contracts && n.contracts[iid];
  if (nc && nc.docs && typeof nc.docs === "object") { out.contracts = out.contracts || {}; out.contracts[iid] = Object.assign({}, out.contracts[iid] || {}, { docs: clone(nc.docs) }); }
  return out;
}
function canReadFile(s, ids) {
  if (s === "adm") return !!ids.admin;
  if (String(s).indexOf("vodp:") !== 0) return null;
  if (ids.admin) return true;
  return !!(ids.vod && (ids.vod.owns || []).indexOf(String(s).slice(5)) >= 0);
}

/** 전자책 파일을 서버에서 받아 가면 그 주문에 ‘내려받은 때’(dlAt)를 남겨요 — 화면 버튼을 거치지 않고 파일 주소로 받아도 바로 취소 판단에 써요 */
async function markEbookDl(ids, pid) {
  if (!ids || !ids.vod || ids.admin || !pid) return;
  const cat = ((await store.getDoc("vcat")) || {}).v, p = ((cat && cat.products) || []).find((x) => x && x.id === pid);
  if (!p || p.type !== "ebook") return;
  const nos = ids.vod.nos || [], d = nos.length ? await store.getDocs(nos.map((n) => "vo:" + n)) : {};
  for (const n of nos) {
    const o = (d["vo:" + n] || {}).v;
    if (o && o.mid === ids.vod.mid && o.pid === pid && o.status === "paid" && (o.kind || "course") === "course" && !o.dlAt) await updateDoc("vo:" + n, (x) => (x && !x.dlAt ? Object.assign(x, { dlAt: Date.now(), dlBy: "file" }) : undefined));
  }
}

/* ---------------- 저장 뒤에 서버가 하는 일 ---------------- */
async function updateDoc(k, fn) {
  for (let i = 0; i < 8; i++) {
    const r = await store.getDoc(k), cur = r && r.v != null ? clone(r.v) : null;
    const next = fn(cur);
    if (next === undefined) return cur;
    if ((await store.writeDoc(k, next, r ? r.ver : null)) !== false) return next;
  }
  return null;
}
const isCourse = (o) => !!o && (o.kind || "course") === "course";
/** 수강생 수 · 찜 수 · 관심 부업 표를 바뀐 만큼만 */
//  tier: { 상품ID: { 단계 키: 결제 완료 수 } } — 얼리버드 선착순 수량 단계의 ‘남은 자리’ (2027-01-01 · 화면 shared/price.js ctx.sold)
async function bumpStat(fn) { return updateDoc("vstat", (s) => { const v = s || { likes: {}, topics: {}, sold: {}, tier: {} }; ["likes", "topics", "sold", "tier"].forEach((k) => { v[k] = v[k] || {}; }); return fn(v) === false ? undefined : v; }); }
const inc = (map, k, d) => { map[k] = Math.max(0, (Number(map[k]) || 0) + d); };
function soldDelta(prev, next) {
  const was = isCourse(prev) && prev.status === "paid", now = isCourse(next) && next.status === "paid";
  // 종이책은 권수만큼 (재고 · ‘N권 판매’ 표시) · 얼리버드 단계로 산 주문은 그 단계 키(tk)도
  return was === now ? null : { pid: (next || prev).pid, d: (now ? 1 : -1) * Math.max(1, Number((next || prev).qty) || 1), tk: PR.tierKey(next) || PR.tierKey(prev) };
}
async function afterOrder(prev, next) {
  const s = soldDelta(prev, next);
  if (s) await bumpStat((v) => { inc(v.sold, s.pid, s.d); if (s.tk) inc(v.tier[s.pid] = v.tier[s.pid] || {}, s.tk, s.d > 0 ? 1 : -1); });
  // 앱 푸시 (2026-12-16 · push.js): 입금 확인(가상계좌 · 무통장) · 종이책 발송 · TEA TIME 일정 확정 — 열쇠(FIREBASE_SA)가 없으면 아무것도 안 해요
  await PUSH.onOrder(prev, next).catch((e) => console.error("[push] order", e && e.message));
}
async function after(K, prev, next, ids) {
  if (K.type === "vm" && prev && next) {
    const diffList = (a, b) => ({ add: (b || []).filter((x) => (a || []).indexOf(x) < 0), del: (a || []).filter((x) => (b || []).indexOf(x) < 0) });
    const l = diffList(prev.likes, next.likes), t = diffList(prev.topics, next.topics);
    if (l.add.length || l.del.length || t.add.length || t.del.length) await bumpStat((v) => { l.add.forEach((x) => inc(v.likes, x, 1)); l.del.forEach((x) => inc(v.likes, x, -1)); t.add.forEach((x) => inc(v.topics, x, 1)); t.del.forEach((x) => inc(v.topics, x, -1)); });
  }
  if (K.type === "vo") await afterOrder(prev, next);
  // 1:1 문의에 답변이 처음 달리면 앱 푸시 (2026-12-16 · push.js — 잠금 화면에는 문의 내용 없이 ‘답변이 왔어요’만)
  if (K.type === "vq") await PUSH.onInquiry(K, prev, next).catch((e) => console.error("[push] answer", e && e.message));
  // 후기 포인트: 클래스마다 한 번 (마스터 설정 reviewPoint)
  if (K.type === "vr" && !prev && next && ids.vod && next.mid === ids.vod.mid) {
    const d = await store.getDocs(["meta", "vcat"]), rp = Number(((((d.meta || {}).v || {}).vod || {}).settings || {}).reviewPoint) || 0;
    const p = ((((d.vcat || {}).v || {}).products) || []).find((x) => x.id === next.pid), paid = !!p && (Number(p.sale != null && p.sale !== "" ? p.sale : p.price) || 0) > 0;
    if (rp > 0 && paid) await updateDoc("vm:" + next.mid, (m) => {
      if (!m || (m.rvPts || []).indexOf(next.pid) >= 0) return undefined;
      m.rvPts = (m.rvPts || []).concat(next.pid);
      m.points = (Number(m.points) || 0) + rp;
      (m.pointLog = m.pointLog || []).push({ at: Date.now(), amt: rp, why: "후기 작성 적립" });
      return m;
    });
  }
  // 다짐 쿠폰 (2026-11-08): 20자 이상 다짐을 처음 남기면 그 강의에만 쓰는 5,000원 할인 쿠폰 — 클래스마다 한 번 (지우고 다시 써도 한 번)
  //   판매 중인 유료 강의만 · 이미 산 강의 · 종이책은 빼요 · 받은 날부터 30일
  if (K.type === "vpl" && !prev && next && ids.vod && next.mid === ids.vod.mid && PR.pledgeLen(next.text) >= PR.PLEDGE.min && (ids.vod.owns || []).indexOf(String(next.pid)) < 0) {
    const cat = ((await store.getDoc("vcat")) || {}).v, p = ((cat && cat.products) || []).find((x) => x && x.id === next.pid);
    if (PR.pledgeable(p)) await updateDoc("vm:" + next.mid, (m) => {
      if (!m || (m.plCps || []).indexOf(next.pid) >= 0) return undefined;
      const now = Date.now();
      m.plCps = (m.plCps || []).concat(next.pid);
      (m.coupons = m.coupons || []).push({ id: "mc" + now.toString(36) + crypto.randomBytes(4).toString("hex"), cid: PR.PLEDGE.id, pid: next.pid, value: PR.PLEDGE.value, at: now, exp: PR.KST.addDays(PR.KST.day(now), PR.PLEDGE.days), usedAt: null, orderNo: "" });
      return m;
    });
  }
}

module.exports = { parse, identity, ownsOf, paidOf, testOnly, testerPids, publicVod, lockedProduct, view, prefixes, writer, metaFileScope, canReadFile, fixInstructorMeta, cleanUpds, after, afterOrder, bumpStat, markEbookDl, PRIV };
