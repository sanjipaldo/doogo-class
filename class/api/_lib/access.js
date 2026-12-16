/* 누가 어떤 문서를 볼 수 있고 고칠 수 있는지.
 *
 * 문서 키
 *  meta                 공지(마스터→강사) · 설정 플래그 등 나머지
 *  ins:<강사>           강사 계정 (이름·뒷자리·코치·메뉴 구성)
 *  content:<강사>       강의 콘텐츠 전체
 *  cohorts:<강사>       기수 목록
 *  stu:<강사>:<학생>    수강생 계정
 *  prog:<강사>:<학생>   수강생 진행 기록 (제출·검수·문의)
 *  inq:<id>             강사 입점 문의 (마스터만)
 *  bill:<강사>:<id>     기수 이용료 신청 · 정산 (마스터 + 그 강사만. 강사는 '다음 기수 열어 주세요' 신청만,
 *                       입금 · 세금계산서 · 기수 열기는 마스터만)
 *  vm: · vo: · vr: · vpl: · vq: · vpo: · vstat   두고클래스(VOD) 회원 · 주문 · 후기 · 문의 · 정산 → vodaccess.js
 *  meta.media · meta.mdPayouts                    온드미디어(YouTube 채널 팀) RS 파트너 계정 · 지급 기록 → media.js
 */
"use strict";
const VA = require("./vodaccess");
const MD = require("./media");
const COACH = require("../../coach-perms");
const DATES = require("../../shared/dates"); // 정규교육 다시보기 볼 수 있는 마지막 날(until) — 한국 날짜
const PW = require("./inspw"); // 강사가 바꾼 강사센터 비밀번호(해시) — 누구에게도 안 보내고 화면 저장으로는 못 바꿔요 (2026-12-09)

const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const mask = (n) => { n = String(n || ""); return n ? n.slice(0, 1) + "OO" : "익명"; };

function parseKey(k) {
  const p = String(k).split(":");
  if (k === "meta") return { type: "meta" };
  if (p[0] === "ins" || p[0] === "content" || p[0] === "cohorts") return p.length === 2 && p[1] ? { type: p[0], iid: p[1] } : null;
  if ((p[0] === "stu" || p[0] === "prog") && p.length === 3 && p[1] && p[2]) return { type: p[0], iid: p[1], sid: p[2] };
  if (p[0] === "bill") return p.length === 3 && p[1] && p[2] ? { type: "bill", iid: p[1], bid: p[2] } : null;
  // 강사 입점 문의 (방문자가 남기고 마스터만 본다)
  if (p[0] === "inq") return p.length === 2 && p[1] ? { type: "inq", id: p[1] } : null;
  const v = VA.parse(p);
  return v ? Object.assign(v, { vod: true }) : null;
}

const isMaster = (ids) => !!(ids.admin && ids.admin.role === "master");
/* 강사 정산 유형(개인 3.3% · 사업자): 마스터가 정했으면(vodSettle.typeBy = "master") 강사가 저장해도 그 유형 그대로.
 * 마스터가 정하지 않았으면 강사가 고른 유형을 받고, 강사가 ‘마스터가 정함’ 표시를 스스로 붙이지는 못해요 */
function keepSettleType(o, n) {
  const ov = (o && o.vodSettle) || {};
  if (ov.typeBy === "master") {
    n.vodSettle = Object.assign({}, n.vodSettle && typeof n.vodSettle === "object" ? n.vodSettle : {}, { type: ov.type === "biz" ? "biz" : "person", typeBy: "master", typeAt: ov.typeAt || null });
  } else if (n.vodSettle && typeof n.vodSettle === "object") {
    delete n.vodSettle.typeBy; delete n.vodSettle.typeAt;
  }
  return n;
}
/* 강사 계정에서 마스터 · 서버만 정하는 칸 (2026-11): 열린 두잉고(tracks: LIVE · DOOGO CLASS) · 잠긴 영역 입점 신청 중 표시(trackReq) — 강사가 보내도 서버 값 그대로 */
const INS_MASTER = ["tracks", "trackReq", "esign"];
const keepServerKeys = (o, n, keys) => { keys.forEach((k) => { if (o && o[k] !== undefined) n[k] = clone(o[k]); else delete n[k]; }); return n; };
/* 전자 계약 (2026-12 · _lib/esign.js): ins.esign = { plan, course, req, by } 은 마스터가 보내는 계약 요청 · { signedAt, signedReq, no, n } 은 서명했을 때 서버만 써요.
 * 마스터 화면이 오래된 값으로 저장하거나 요청을 지워도 서버가 쓴 서명 기록은 그대로 (강사 · 코치는 esign 을 아예 못 고쳐요 — INS_MASTER) */
const ESIGN_SERVER = ["signedAt", "signedReq", "no", "n"];
function keepEsign(o, n) {
  if (n == null || typeof n !== "object") return n;
  const oe = o && o.esign && typeof o.esign === "object" ? o.esign : null;
  if (!oe || !oe.signedAt) { if (n.esign && typeof n.esign === "object") ESIGN_SERVER.forEach((k) => delete n.esign[k]); return n; }
  if (!n.esign || typeof n.esign !== "object") n.esign = { plan: oe.plan, course: oe.course, req: oe.signedReq, by: oe.by };
  ESIGN_SERVER.forEach((k) => { if (oe[k] !== undefined) n.esign[k] = oe[k]; });
  return n;
}
/* meta.contracts[iid].docs 의 전자 서명 칸({ esign: 1, no }) — 서버(서명할 때)만 써요. 계약 · 서류 창을 오래된 값으로 저장해도 · 강사가 서류를 다시 올려도 그대로.
 * 마스터가 그 강사 계약 기록을 통째로 지우는 건 그대로 둬요 (강사 계정 지우기 등) */
function keepEsignDocs(o, n) {
  if (n == null || typeof n !== "object") return n;
  const oc = (o && o.contracts) || {};
  Object.keys(oc).forEach((iid) => {
    const od = (oc[iid] && oc[iid].docs) || {};
    Object.keys(od).forEach((k) => {
      if (!od[k] || !od[k].esign) return;
      const c = n.contracts && n.contracts[iid];
      if (!c || typeof c !== "object") return;
      c.docs = c.docs && typeof c.docs === "object" ? c.docs : {};
      c.docs[k] = clone(od[k]);
    });
  });
  return n;
}
/* meta 에서 마스터만 보는 칸 (운영자 · 파트너 계정에는 비밀번호가 들어 있어요 · 온드미디어 계정 · RS 지급 기록) */
const MASTER_META = ["staff", "affiliates", "affPayouts", "adminLog", "media", "mdPayouts"];
const adminOf = (ids, iid) => !!(ids.admin && (ids.admin.role === "master" || ids.admin.iid === iid));
const instructorOf = (ids, iid) => !!(ids.admin && (ids.admin.role === "master" || (ids.admin.role === "instructor" && ids.admin.iid === iid)));
const coachOf = (ids, iid) => !!(ids.admin && ids.admin.role === "coach" && ids.admin.iid === iid);
const coachCan = (ids, list) => (ids.admin.perms || []).some((x) => list.indexOf(x) !== -1);
/** 코치가 이 문서 종류를 고칠 수 있는지 — 담당 두잉고(LIVE · VOD)에 맞는 메뉴만 (coach-perms.js · 화면과 같은 표) */
const coachWrites = (ids, iid, type) => coachOf(ids, iid) && COACH.canWrite(type, ids.admin.perms || []);
const ownerOf = (ids, iid) => !!(ids.admin && ids.admin.role === "instructor" && ids.admin.iid === iid);
const studentOf = (ids, iid) => !!(ids.student && ids.student.iid === iid);
const memberOf = (ids, iid) => adminOf(ids, iid) || studentOf(ids, iid);

/* ---------------- 공개용으로 줄이기 ---------------- */
const LESSON_KEEP = ["id", "title", "minutes", "durSec", "desc"];
const MISSION_KEEP = ["id", "title", "kind", "required", "type", "desc"];
const pick = (o, keys) => { const r = {}; keys.forEach((k) => { if (o && o[k] !== undefined) r[k] = o[k]; }); return r; };
function weeksSkeleton(weeks) {
  return (weeks || []).map((w) => {
    const o = {};
    Object.keys(w).forEach((k) => { if (!/^(lessons|missions|templates|attachments|files|links?|liveUrl|url|video|youtubeId)$/i.test(k)) o[k] = w[k]; });
    o.lessons = (w.lessons || []).map((l) => pick(l, LESSON_KEEP));
    o.missions = (w.missions || []).map((m) => pick(m, MISSION_KEEP));
    return o;
  });
}
/** 수강생이 받는 강의 콘텐츠 (2026-11-23): 정규교육 다시보기 중 볼 수 있는 마지막 날(until)이 지난 영상은
 *  영상 주소 · 핵심 정리 · 자료를 빼고 제목 · 주차 · 날짜 · 길이만 (locked) — 화면은 자물쇠로 잠그고 재생기를 그리지 않아요. 강사 · 코치 · 마스터는 그대로 */
function studentContent(c) {
  if (!c || !Array.isArray(c.replays) || !c.replays.some((x) => x && DATES.untilPassed(x.until))) return c;
  const o = Object.assign({}, c);
  o.replays = c.replays.map((x) => (x && DATES.untilPassed(x.until) ? Object.assign(pick(x, ["id", "title", "week", "date", "minutes", "durSec", "until"]), { locked: true }) : x));
  return o;
}
function publicContent(c) {
  const o = pick(c, ["brand", "landing", "freeClass", "freeQuestions", "faqs"]);
  o.weeks = weeksSkeleton(c.weeks);
  o.curricula = (c.curricula || []).map((cu) => Object.assign(pick(cu, ["id", "name"]), { weeks: weeksSkeleton(cu.weeks) }));
  return o;
}
/** 방문자 · 수강생이 보는 강사 계정: 뒷자리(비밀번호) · 코치 · 연락처 · 정산 정보 · 입점 신청 표시는 빼요
 *  강사센터 로그인 이름(name)도 빼고 그 자리에 수강생에게 보이는 이름(displayName)을 넣어요 — 화면은 원래 displayName 을 써요
 *  (예전에는 로그인 이름이 공개돼 비밀이 숫자 4자리뿐이었어요 · Next.js 전환 4단계 · 2026-11) */
function publicIns(v) { const o = clone(v); ["phone4", "coaches", "contact", "vodSettle", "trackReq", "esign", "pwHash", "pwAt", "hasPw"].forEach((k) => delete o[k]); o.name = String((v && v.displayName) || ""); return o; }
/** 코치가 보는 강사 계정: 뒷자리(비밀번호)는 빼고, 정산 받을 정보(계좌 · 사업자번호 · 이메일)는 정산 유형만 남겨요 — 계좌 등록은 강사님만 */
function coachIns(v) {
  const o = clone(v); delete o.phone4; delete o.contact; delete o.esign; // 전자 계약(계약 방식 · 서명 기록)은 강사 본인 · 마스터만
  delete o.pwHash; delete o.pwAt; delete o.hasPw; // 강사가 바꾼 비밀번호 — 코치에게는 바꿨는지도 안 보내요
  o.coaches = (o.coaches || []).map((c) => { const x = Object.assign({}, c); delete x.phone4; return x; });
  if (o.vodSettle && typeof o.vodSettle === "object") { const s = o.vodSettle; o.vodSettle = {}; ["type", "typeBy", "typeAt"].forEach((k) => { if (s[k] !== undefined) o.vodSettle[k] = s[k]; }); }
  return o;
}
// 입장 링크(줌 등)는 수강생 · 강사에게만 — 기수 칸(classUrl)과 주차별 강의(classOver 의 url) 둘 다 빼요
function publicCohorts(list) {
  return (list || []).map((c) => {
    const o = {}; Object.keys(c).forEach((k) => { if (!/url|link|zoom/i.test(k)) o[k] = c[k]; });
    if (o.classOver && typeof o.classOver === "object") { const lo = {}; Object.keys(o.classOver).forEach((n) => { const x = Object.assign({}, o.classOver[n]); Object.keys(x).forEach((k) => { if (/url|link|zoom/i.test(k)) delete x[k]; }); lo[n] = x; }); o.classOver = lo; }
    return o;
  });
}
function maskedStudent(s) { return { id: s.id, instructorId: s.instructorId, cohortId: s.cohortId, name: mask(s.name), status: s.status, appliedAt: s.appliedAt }; }
function questionsOnly(p) {
  return { questions: ((p && p.questions) || []).map((q) => ({ id: q.id, at: q.at, category: q.category, title: "", body: "", images: [], answer: q.answer ? "•" : "" })) };
}

/** 이 신원에게 보여 줄 모양 (못 보면 undefined) */
function view(k, v, ids) {
  const K = parseKey(k);
  if (!K) return undefined;
  if (K.vod) return VA.view(K, v, ids);
  // 마스터도 온드미디어 비밀번호 해시는 받지 않아요 (‘설정됨’만)
  // 강사가 바꾼 비밀번호도 해시는 빼고 ‘바꿨음’(hasPw · pwAt)만 (inspw.js)
  if (isMaster(ids)) return K.type === "meta" ? MD.masterMeta(v) : K.type === "ins" ? PW.view(v) : v;
  // 강사 입점 문의: 마스터만 · 파트너는 자기가 추천한 문의만 (운영 메모 · 처리 기록은 빼고)
  if (K.type === "inq") { if (!(ids.partner && v && v.affId === ids.partner.pid)) return undefined; const o = clone(v); delete o.memo; delete o.log; return o; }
  // 이용료 신청은 그 강사 본인만 (마스터 메모는 빼고) · 파트너는 연결된 강사 것만 수익 계산용으로 (연락처는 빼고)
  if (K.type === "bill") {
    const pt = ids.partner && ids.partner.iids.indexOf(K.iid) >= 0;
    if (!ownerOf(ids, K.iid) && !pt) return undefined; if (v == null) return null;
    const o = clone(v); delete o.masterMemo; if (pt && !ownerOf(ids, K.iid)) ["contactName", "phone", "email", "bizNo", "memo"].forEach((x) => delete o[x]); return o;
  }
  if (v == null) return memberOf(ids, K.iid) || K.type === "ins" || K.type === "content" || K.type === "cohorts" || K.type === "meta" ? null : undefined;
  switch (K.type) {
    case "meta": {
      const o = clone(v);
      // 운영자 · 파트너 계정(비밀번호) · 파트너 지급 기록 · 운영 기록은 마스터만 — 파트너는 자기 계정 · 자기 지급 기록만
      MASTER_META.forEach((x) => delete o[x]);
      if (ids.partner) {
        const me = (v.affiliates || []).find((x) => x && x.id === ids.partner.pid), po = {};
        o.affiliates = me ? [clone(me)] : [];
        Object.keys(v.affPayouts || {}).forEach((x) => { if (x.indexOf(ids.partner.pid + ":") === 0) po[x] = clone(v.affPayouts[x]); });
        o.affPayouts = po;
      } else { delete o.affSettings; delete o.affNotices; }
      // 온드미디어: 자기 계정(비밀번호 · 운영 메모 빼고) · 자기 RS 지급 기록만
      if (ids.media) MD.selfMeta(v, o, ids.media.id);
      if (ids.admin && ids.admin.iid && o.contracts) { const c = o.contracts[ids.admin.iid]; o.contracts = c ? { [ids.admin.iid]: c } : {}; }
      if (!ids.admin) {
        // 두고클래스 무통장 계좌를 비워 두면 기수 입금 계좌로 받아요 (마스터 설정 화면 안내 그대로) — 결제 화면에 보일 칸만 옮겨 줘요
        const bl = o.billing || {}, st = (o.vod && o.vod.settings) || null;
        if (st && !(st.bank && st.account) && bl.bank && bl.account) o.vod.settings = Object.assign({}, st, { bank: bl.bank, account: bl.account, holder: st.holder || bl.holder || "" });
        const vat = (o.billing || {}).vat;
        delete o.announcements; delete o.billing; delete o.contracts;
        if (ids.partner && vat) o.billing = { vat };
      }
      if (o.vod) o.vod = VA.publicVod(o.vod, ids);
      return o;
    }
    case "ins":
      if (instructorOf(ids, K.iid)) return PW.view(v);
      if (coachOf(ids, K.iid)) return coachIns(v);
      return publicIns(v);
    case "content": return adminOf(ids, K.iid) ? v : studentOf(ids, K.iid) ? studentContent(v) : publicContent(v);
    case "cohorts": return memberOf(ids, K.iid) ? v : publicCohorts(v);
    case "stu":
      if (adminOf(ids, K.iid) || (ids.student && ids.student.sid === K.sid)) return v;
      if (studentOf(ids, K.iid)) return maskedStudent(v);
      return undefined;
    case "prog":
      if (adminOf(ids, K.iid) || (ids.student && ids.student.sid === K.sid)) return v;
      if (studentOf(ids, K.iid)) return questionsOnly(v);
      return undefined;
  }
  return undefined;
}
/** 목록 조회 범위 (SQL 접두사) */
function prefixesFor(ids) {
  if (isMaster(ids)) return null;
  const p = ["meta", "ins:%", "content:%", "cohorts:%"];
  const iids = new Set();
  if (ids.admin && ids.admin.iid) iids.add(ids.admin.iid);
  if (ids.student) iids.add(ids.student.iid);
  iids.forEach((iid) => { p.push("stu:" + iid + ":%", "prog:" + iid + ":%"); });
  if (ids.admin && ids.admin.role === "instructor" && ids.admin.iid) p.push("bill:" + ids.admin.iid + ":%");
  if (ids.partner) { p.push("inq:%"); ids.partner.iids.forEach((iid) => p.push("bill:" + iid + ":%")); }
  return p.concat(VA.prefixes(ids));
}

/* ---------------- 쓰기 권한 ---------------- */
// 수강생은 못 고치는 답변 칸 — 답글(replies)과 첫 답변 고친 기록도 (2026-11-24 · 1:1 요청 답글) · 첫 답변에 붙인 사진(answerImages · 2026-12-16 · 답글 사진은 replies 안에)
const ANSWER_KEYS = ["answer", "answeredAt", "answeredBy", "answeredById", "answerEditedAt", "answerEditedBy", "answerImages", "replies"];
/** 쓸 수 있으면 { fix(old, next) → 저장할 값 } 를, 아니면 null */
function writer(k, ids, creating) {
  const K = parseKey(k);
  if (!K) return null;
  if (K.vod) return VA.writer(K, ids, creating);
  const same = (o, n) => n;
  // 마스터가 meta 를 저장할 때 온드미디어 새 비밀번호는 해시로 바꾸고, 화면이 모르는 해시는 서버 값을 지켜요
  // 강사 계정: 서명 기록 · 강사가 바꾼 비밀번호(pwHash · pwAt)는 서버 값 그대로 — 되돌리기는 /api/auth insPw reset 으로만
  if (isMaster(ids)) return { fix: K.type === "meta" ? (o, n) => keepEsignDocs(o, MD.fixMaster(o, n)) : K.type === "ins" ? (o, n) => PW.keep(o, keepEsign(o, n)) : same };
  switch (K.type) {
    case "meta":
      // 강사: 자기 VOD 클래스 커리큘럼 · 자기 제출 서류만 (나머지는 서버 값 그대로)
      if (!creating && ids.admin && ids.admin.role === "instructor") return { fix: (o, n) => keepEsignDocs(o, VA.fixInstructorMeta(o, n, ids.admin.iid)) };
      // VOD 강의 · 수업 자료를 맡은 코치: 그 강사 VOD 클래스의 커리큘럼(강의 영상 · 자료 · 설명)만 (서류 · 두잉고 열기 · 가격은 못 고쳐요)
      if (!creating && ids.admin && ids.admin.role === "coach" && COACH.canWrite("meta", ids.admin.perms || [])) return { fix: (o, n) => VA.fixInstructorMeta(o, n, ids.admin.iid, true) };
      if (!creating && ids.partner) return { fix: (o, n) => fixPartnerMeta(o, n, ids.partner.pid) };
      // 온드미디어: 자기 연락처 · 정산 계좌 · 비밀번호만 (나머지는 서버 값 그대로)
      if (!creating && ids.media) return { fix: (o, n) => MD.fixSelf(o, n, ids.media.id) };
      return null;
    case "inq":
      // 파트너: 강사 추천(새 문의) · 자기 추천 문의에 대화 남기기만
      if (ids.partner) return { fix: (o, n) => fixPartnerInq(o, n, ids.partner.pid, K.id) };
      return null;
    case "ins":
      if (creating) return null;
      if (instructorOf(ids, K.iid)) return { fix: (o, n) => (n == null ? clone(o) : PW.keep(o, keepSettleType(o, keepServerKeys(o, Object.assign(n, { id: K.iid, status: o.status, createdAt: o.createdAt }), isMaster(ids) ? [] : INS_MASTER)))) };
      // 코치: 메뉴 구성만 — LIVE 메뉴(menu) · VOD 강의실 메뉴(menuVod · menuVodBy)를 담당에 맞게
      if (coachWrites(ids, K.iid, "ins")) return { fix: (o, n) => COACH.fixIns(o, n, ids.admin.perms || []) };
      return null;
    case "content":
      if (creating) return null;
      if (instructorOf(ids, K.iid)) return { fix: (o, n) => (n == null ? clone(o) : n) };
      // 코치: LIVE 강의실 칸 / VOD 강의실(vod · vodBy) 중 맡은 쪽만
      if (coachWrites(ids, K.iid, "content")) return { fix: (o, n) => COACH.fixContent(o, n, ids.admin.perms || []) };
      return null;
    case "cohorts":
      // 기존 기수 고치기는 자유, 새 기수 추가 · 기수 삭제는 마스터만 (다음 기수는 이용료 입금 뒤 마스터가 열어 준다)
      if (instructorOf(ids, K.iid) || (coachOf(ids, K.iid) && coachCan(ids, ["cohorts"]))) return { fix: (o, n) => keepCohortSet(o, n, K.iid) };
      return null;
    case "bill":
      if (ownerOf(ids, K.iid)) return { fix: (o, n) => fixBill(o, n, K) };
      return null;
    case "stu":
      if (instructorOf(ids, K.iid) || (coachOf(ids, K.iid) && coachCan(ids, ["students"]))) return { fix: (o, n) => (n == null ? null : Object.assign(n, { id: K.sid, instructorId: K.iid })) };
      return null;
    case "prog":
      // 과제 검수 · 1:1 요청 · 수강생 관리 · 1:1 코칭 답변(VOD 수강생 질문도 prog 에 있어요)
      if (instructorOf(ids, K.iid) || coachWrites(ids, K.iid, "prog")) return { fix: same };
      if (ids.student && ids.student.sid === K.sid && ids.student.iid === K.iid) return { fix: (o, n) => (n == null ? clone(o) : keepStaffFields(o, n)) };
      return null;
  }
  return null;
}
/* 파트너가 고칠 수 있는 자기 계정 칸 (RS · 담당 강사 · 상태는 마스터만) */
const AFF_SELF = ["phone", "bank", "holder", "account", "noticeSeen", "lastLoginAt", "pwChangedAt"];
function fixPartnerMeta(o, n, pid) {
  const out = clone(o), mine = (out.affiliates || []).find((x) => x && x.id === pid), sent = n && Array.isArray(n.affiliates) ? n.affiliates.find((x) => x && x.id === pid) : null;
  if (!mine || !sent) return out;
  AFF_SELF.forEach((k) => { if (sent[k] !== undefined) mine[k] = typeof sent[k] === "string" ? sent[k].slice(0, 60) : sent[k]; });
  // 체험 영업 패밀리(_lib/familydemo.js)는 비밀번호를 바꿀 수 없어요
  if (mine.demo !== true && typeof sent.pw === "string" && sent.pw !== mine.pw && sent.pw.length >= 4 && sent.pw.length <= 40 && !/\s/.test(sent.pw)) { mine.pw = sent.pw; mine.pwChangedAt = Date.now(); }
  return out;
}
const INQ_IN = ["name", "phone", "email", "where", "course", "link"];
function fixPartnerInq(o, n, pid, id) {
  if (!n) return o ? clone(o) : null;
  const str = (x, m) => String(x == null ? "" : x).slice(0, m);
  if (!o) {
    const q = { id, at: Date.now(), status: "new", memo: "", message: "", ref: str(n.ref, 40), affId: pid, byPartner: true, log: [], thread: [], pSeen: Date.now() };
    INQ_IN.forEach((k) => { q[k] = str(n[k], k === "link" ? 300 : 80); });
    (Array.isArray(n.thread) ? n.thread : []).slice(0, 1).forEach((t) => q.thread.push({ by: "partner", name: str(t.name, 30), text: str(t.text, 2000), at: Date.now() }));
    return q.name && q.phone ? q : null;
  }
  if (o.affId !== pid) return clone(o);
  const out = clone(o), have = (o.thread || []).length, add = Array.isArray(n.thread) ? n.thread.slice(have, have + 5) : [];
  out.thread = (out.thread || []).concat(add.filter((t) => t && t.text).map((t) => ({ by: "partner", name: str(t.name, 30), text: str(t.text, 2000), at: Date.now() })));
  if (n.pSeen) out.pSeen = Date.now();
  return out;
}
/** 강사 · 코치가 보낸 기수 목록: 이미 있는 기수만 고치고, 새 기수는 빼고, 지운 기수는 되살린다 */
function keepCohortSet(o, n, iid) {
  const old = Array.isArray(o) ? o.filter(Boolean) : [];
  if (!Array.isArray(n)) return clone(old);
  const have = new Set(old.map((c) => c.id));
  const out = n.filter((c) => c && have.has(c.id)).map((c) => Object.assign(c, { instructorId: iid }));
  const kept = new Set(out.map((c) => c.id));
  old.forEach((c) => { if (!kept.has(c.id)) out.push(clone(c)); });
  return out;
}
/* 강사가 쓸 수 있는 이용료 신청 칸 (입금 · 계산서 · 기수 열기 · 금액 확정은 마스터만) */
const BILL_EDIT = ["cohortName", "startDate", "fee", "contactName", "phone", "email", "bizName", "bizNo", "memo"];
const billOpen = (b) => !!b && !b.paidAt && !b.invoiceAt && !b.cohortId && !b.canceledAt;
function billValue(k, v) {
  if (k === "fee") { const n = Math.round(Number(String(v == null ? "" : v).replace(/[^0-9.]/g, ""))); return isFinite(n) ? Math.max(0, Math.min(1e9, n)) : 0; }
  if (k === "startDate") return /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "";
  return String(v == null ? "" : v).slice(0, k === "memo" ? 1000 : 200);
}
function fixBill(o, n, K) {
  // 처리가 시작된(입금 · 계산서 · 기수 오픈 · 취소) 신청은 강사가 고치거나 지울 수 없다
  if (o && !billOpen(o)) return clone(o);
  if (n == null) return null;
  const b = o ? clone(o) : { id: K.bid, instructorId: K.iid, kind: "next", requestedAt: Date.now(), by: "instructor" };
  BILL_EDIT.forEach((k) => { if (n[k] !== undefined) b[k] = billValue(k, n[k]); else delete b[k]; });
  return b;
}
/** 수강생이 자기 기록을 고쳐도 강사 검수 결과 · 검수 기록(reviewLog — 승인 취소 등 · 2026-11-22)과 답변은 바꾸지 못하게 서버 값으로 되돌린다 */
function keepStaffFields(o, n) {
  o = o || {};
  const subs = (n && n.submissions) || {};
  Object.keys(subs).forEach((mid) => {
    (subs[mid] || []).forEach((s, i) => {
      // 같은 제출 = 제출 시각(at)이 같은 것 (순서가 아니라 시각으로 찾아요 — 합쳐진 기록은 순서가 달라질 수 있어서 · 2026-11-25)
      const ol = (o.submissions || {})[mid] || [], os = ol[i] && ol[i].at === s.at ? ol[i] : ol.find((x) => x && x.at === s.at), same = !!os && os.at === s.at;
      if (same && os.review) s.review = os.review; else delete s.review;
      if (same && os.reviewLog) s.reviewLog = os.reviewLog; else delete s.reviewLog;
    });
  });
  ((n && n.questions) || []).forEach((q) => {
    const oq = (o.questions || []).find((x) => x.id === q.id);
    ANSWER_KEYS.forEach((key) => { if (oq && oq[key] !== undefined) q[key] = oq[key]; else delete q[key]; });
  });
  return n;
}

/* 파일을 누가 볼 수 있는지: 공개 페이지 사진은 pub, 나머지는 문서 범위
 * (meta 의 두고클래스 사진은 공개, 유료 강의 자료는 그 클래스를 산 회원만 — doc 은 파일이 들어 있는 문서 값) */
function fileScope(k, path, doc) {
  const K = parseKey(k);
  if (K && K.type === "content" && /^(landing|freeClass|brand)$/.test(String(path[0]))) return "pub";
  if (k === "meta") return VA.metaFileScope(path, doc) || k;
  return k;
}
/** 운영자가 /api/file 로 파일 하나를 바로 올릴 수 있는 범위인지
 *  · content:<강사> — 그 콘텐츠를 저장할 수 있는 사람 (다른 강사 자료함에 몰래 올리지 못하게 · 2026-11-15)
 *  · prog:<강사>:<수강생> — 1:1 요청 · 1:1 코칭 답변 사진 (2026-12-16): 그 강사 · 1:1 요청을 맡은 코치 · 마스터만 (수강생 본인 · 다른 강사는 못 올려요)
 *    올린 사진은 그 수강생 기록 범위라 그 수강생과 그 강사 쪽 운영자 · 마스터만 볼 수 있어요 (canReadFile) */
function canUploadFile(scope, ids) {
  const K = parseKey(scope);
  if (!K || !ids || !ids.admin) return false;
  if (K.type === "content") return !!writer(scope, ids, false);
  if (K.type === "prog") return instructorOf(ids, K.iid) || coachWrites(ids, K.iid, "prog");
  return false;
}
function canReadFile(scopes, ids) {
  if (isMaster(ids)) return true;
  return scopes.some((s) => {
    if (s === "pub") return true;
    const vr = VA.canReadFile(s, ids);
    if (vr !== null) return vr;
    const K = parseKey(s);
    if (!K) return false;
    if (K.type === "content" || K.type === "cohorts" || K.type === "ins") return memberOf(ids, K.iid);
    if (K.type === "stu" || K.type === "prog") return adminOf(ids, K.iid) || (ids.student && ids.student.sid === K.sid);
    return !!ids.admin;
  });
}

module.exports = { parseKey, view, prefixesFor, writer, fileScope, canUploadFile, canReadFile, isMaster, mask, clone };
