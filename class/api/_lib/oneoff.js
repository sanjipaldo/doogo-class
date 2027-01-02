/* 일회성 데이터 작업 — 사용자가 직접 요청한 데이터 수정만 여기에 둔다.
 * 운영 배포 때 아직 안 한 작업만 한 번 실행하고 oplog 에 기록한다 (같은 작업은 다시 돌지 않음).
 * 실행 전에 배포 백업이 먼저 만들어지므로, 잘못되면 마스터 → 데이터 관리에서 그 백업으로 되돌릴 수 있다.
 * 각 작업은 run(get, keys) → { writes: { 문서키: 새 값 | null(삭제) }, result, retry? } 를 돌려준다.
 * retry: true 면 기록하지 않아 다음 배포 때 다시 돈다 (예: 아직 넣지 않은 환경 변수가 필요한 작업).
 * when(): false 면 아직 대기 목록에 넣지 않는다 (환경 변수가 생긴 배포 때 처음 돈다).
 * 이미 사람이 고친 내용은 건드리지 않도록 조건을 좁게 잡는다. */
"use strict";

const isObj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const clone = (x) => JSON.parse(JSON.stringify(x));
const DAY = 86400000;

/* ---------- 서류 준비 가이드 6단계 (문대표) ---------- */
const DOCS_NEW = {
  health: { id: "d6", title: "건강기능식품 일반 판매업 신고", where: "정부24 · 관할 시·군·구청 위생과", url: "https://www.gov.kr", time: "1 ~ 3일", cost: "신고 수수료 (지역별 상이)",
    docs: ["사업자등록증", "건강기능식품 위생교육 수료증", "신분증"],
    tips: ["신고 전에 한국건강기능식품협회의 신규 영업자 위생교육(온라인)을 먼저 들어 두세요", "영업신고증이 나오면 판매 채널에 함께 등록해요"] },
  safe: { id: "d7", title: "구매안전서비스 이용확인증", where: "스마트스토어 판매자센터 · 쿠팡 윙", url: "https://sell.smartstore.naver.com", time: "즉시", cost: "무료",
    docs: ["사업자등록증", "판매 채널 가입 (스마트스토어 등)"],
    tips: ["통신판매업 신고 때 함께 내는 서류예요", "판매자센터의 판매자 정보 메뉴에서 바로 발급할 수 있어요"] },
  bank: { id: "d8", title: "사업자 통장 및 신용카드", where: "홈택스 · 거래 은행", url: "https://www.hometax.go.kr", time: "당일 ~ 1주", cost: "무료",
    docs: ["사업자등록증", "신분증"],
    tips: ["판매 채널 정산 계좌는 사업자 통장으로 등록해요", "사업용 카드를 홈택스에 등록해 두면 경비 처리와 부가세 신고가 쉬워져요"] }
};
const DOC_ORDER = [
  { key: "biz", re: /사업자\s*등록/ },
  { key: "health", re: /건강기능식품|건기식/ },
  { key: "mail", re: /통신\s*판매/ },
  { key: "agent", re: /구매\s*대행/ },
  { key: "safe", re: /구매\s*안전/ },
  { key: "bank", re: /통장|신용\s*카드/ }
];
function docsGuideSix(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !Array.isArray(c.docsGuide)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const list = clone(c.docsGuide);
  // 6단계에 없는 예전 기본 단계: 수입식품 위생교육(구매대행업 등록 안내로 합침) · 판매 채널 가입
  const edu = list.find((g) => g.id === "d3" && /위생\s*교육/.test(g.title || ""));
  const drop = list.filter((g) => (g.id === "d3" && /위생\s*교육/.test(g.title || "")) || (g.id === "d5" && /판매\s*채널/.test(g.title || "")));
  const rest = list.filter((g) => drop.indexOf(g) === -1);
  const used = new Set();
  const out = [];
  DOC_ORDER.forEach(({ key, re }) => {
    const have = rest.find((g) => !used.has(g) && re.test(g.title || ""));
    if (have) { used.add(have); out.push(have); }
    else if (DOCS_NEW[key]) out.push(clone(DOCS_NEW[key]));
  });
  rest.forEach((g) => { if (!used.has(g)) out.push(g); });
  if (edu) {
    const agent = out.find((g) => /구매\s*대행/.test(g.title || ""));
    const tip = "영업등록 전에 한국식품산업협회 ‘수입식품 위생교육’(온라인 약 8시간)을 먼저 이수해요";
    if (agent && !(agent.tips || []).some((t) => /위생\s*교육/.test(t))) agent.tips = (agent.tips || []).concat(tip);
  }
  return { writes: { [k]: Object.assign({}, c, { docsGuide: out }) }, result: { steps: out.map((g) => g.title), removed: drop.map((g) => g.title) } };
}

/* ---------- 동기부여 영상 (문대표) ---------- */
const VIDEOS = [
  { id: "mv-yt1", title: "이 영상을 보는 0.3%는 인생이 바뀔 겁니다 (스터디언)", youtubeId: "uMYLbqRGF2c", minutes: "", date: "2026-10-08" },
  { id: "mv-yt2", title: "하루에 하나만 잘해도 얻게 되는 효과 4가지 (스터디언)", youtubeId: "_dRXf6W63XI", minutes: "", date: "2026-10-07" },
  { id: "mv-yt3", title: "진짜 실패는 시도조차 하지 않는 것 (짧은명언 AWAKE)", youtubeId: "xSBV_7DdPw8", minutes: "", date: "2026-10-06" },
  { id: "mv-yt4", title: "나의 노력이 하찮게 느껴질 때 (짧은명언 AWAKE)", youtubeId: "LTR2dknCmnc", minutes: "", date: "2026-10-05" },
  { id: "mv-yt5", title: "넘어지거나, 넘어서거나 (스터디언)", youtubeId: "hcC8lMniCyA", minutes: "", date: "2026-10-04" },
  { id: "mv-yt6", title: "당장의 쾌락을 죽여라 (멘탈훈련소)", youtubeId: "pQea9wWPFsM", minutes: "", date: "2026-10-03" }
];
const PLACEHOLDER = /^mv[1-6]$/;
function motivationVideos(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !Array.isArray(c.motivation)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  // 영상 주소가 없는 처음 예시(mv1~mv6)만 빼고, 강사님이 올린 항목은 그대로 둔다
  const keep = c.motivation.filter((m) => !(PLACEHOLDER.test(m.id) && !m.youtubeId));
  const add = VIDEOS.filter((v) => !keep.some((m) => m.youtubeId === v.youtubeId)).map(clone);
  return { writes: { [k]: Object.assign({}, c, { motivation: add.concat(keep) }) }, result: { added: add.map((v) => v.youtubeId), removed: c.motivation.length - keep.length } };
}

/* ---------- 문대표 체험 계정 ---------- */
const weeksFor = (c, co) => {
  const cu = co && co.curriculumId && co.curriculumId !== "main" && (c.curricula || []).find((x) => x.id === co.curriculumId);
  return (cu ? cu.weeks : c.weeks) || [];
};
/** 모든 과제 승인 · 모든 강의 시청 · 서류 준비 완료 → 수료증까지 열린 진행 기록 */
function fullProgress(c, co, reviewer) {
  const p = { submissions: {}, watched: {}, docs: {}, questions: [], chat: [], notes: {}, readNotices: {}, guide: {}, guideV: 2 };
  const start = Date.parse((co && co.startDate ? co.startDate : "2026-08-01") + "T10:00:00+09:00");
  weeksFor(c, co).forEach((w, wi) => {
    const base = start + wi * 7 * DAY + DAY;
    (w.lessons || []).forEach((l, i) => { p.watched[l.id] = base + i * 600000; });
    (w.missions || []).forEach((m, i) => {
      const at = base + DAY + i * 3600000;
      p.submissions[m.id] = [{
        at,
        text: m.type === "text" ? m.title + " 과제를 마쳤습니다. 강의 내용대로 정리했어요." : "",
        link: m.type === "link" ? "https://" + ((m.check && m.check.linkHint) || "example.com") + "/sample-store" : "",
        files: m.type === "image" ? [{ type: "pdf", name: m.title + ".pdf" }] : [],
        result: { pass: true, reasons: [], ok: ["체험 계정"] },
        review: Object.assign({ status: "approved", comment: "", at: at + 7200000 }, reviewer)
      }];
    });
  });
  (c.docsGuide || []).forEach((g, i) => { p.docs[g.id] = start + i * 3600000; });
  (c.notices || []).forEach((n) => { p.readNotices[n.id] = start; });
  (c.guide || []).forEach((g) => { p.guide[g.id] = start; });
  return p;
}
function moonDemoAccounts(get, keys) {
  const c = get("content:moon"), ins = get("ins:moon"), cohorts = get("cohorts:moon");
  if (!isObj(c) || !isObj(ins) || !Array.isArray(cohorts)) return { writes: {}, result: { skipped: "문대표 데이터 없음" } };
  const writes = {}, removed = [];
  const isSujin = (s) => s.id === "s1" || (s.name === "이수진" && s.phone4 === "2186");
  const keep = new Set(["demo1", "demo2"]);
  keys("stu:moon:").forEach((k) => {
    const s = get(k);
    if (!isObj(s)) return;
    if (isSujin(s)) { keep.add(s.id); if (!s.demo || s.status !== "approved") writes[k] = Object.assign({}, s, { demo: true, status: "approved" }); return; }
    if (keep.has(s.id)) return;
    writes[k] = null;
    removed.push(s.name + " (" + s.id + ")");
  });
  keys("prog:moon:").forEach((k) => { const sid = k.split(":")[2]; if (!keep.has(sid) && get(k) != null) writes[k] = null; });
  const reviewer = { by: (ins.name || "문대표") + " 강사", byId: "moon", role: "instructor" };
  const findCo = (name, id) => cohorts.find((x) => x.name === name) || cohorts.find((x) => x.id === id);
  const created = [];
  [["demo1", "1기", "c1", "1기 체험단", "1111", "2026-07-28"], ["demo2", "2기", "c2", "2기 체험단", "2222", "2026-08-25"]].forEach(([sid, coName, coId, name, phone4, appliedAt]) => {
    const co = findCo(coName, coId);
    if (!co) return;
    const sk = "stu:moon:" + sid, pk = "prog:moon:" + sid;
    if (get(sk) == null) { writes[sk] = { id: sid, instructorId: "moon", cohortId: co.id, name, phone4, status: "approved", appliedAt, demo: true }; created.push(name); }
    if (get(pk) == null) writes[pk] = fullProgress(c, co, reviewer);
  });
  return { writes, result: { removed, created, kept: Array.from(keep) } };
}

/* ---------- 문대표 강사 프로필 사진 · 강의 분야 (첫 화면 강사 소개 카드) ---------- */
function moonProfile(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !isObj(c.brand)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  // 이미 사진 · 분야를 넣었다면 그대로 둔다
  const add = {};
  if (!c.brand.photo) add.photo = "assets/home/moon-profile.webp";
  if (!c.brand.field) add.field = "뉴질랜드 건기식 브랜딩";
  if (!Object.keys(add).length) return { writes: {}, result: { skipped: "이미 있음" } };
  return { writes: { [k]: Object.assign({}, c, { brand: Object.assign({}, c.brand, add) }) }, result: { added: Object.keys(add) } };
}

/* ---------- 로직메이커(김신용 대표) · 황금농부 프로필 사진 (대표님 요청) ----------
 * 사진이 비어 있을 때만 넣는다 (강사님이 이미 올린 사진은 그대로) */
function logicFarmerPhotos(get) {
  const want = { logic: "assets/home/logic-profile.webp", farmer: "assets/home/farmer-profile.webp" };
  const writes = {}, added = [];
  Object.keys(want).forEach((iid) => {
    const k = "content:" + iid, c = get(k);
    if (!isObj(c) || !isObj(c.brand) || c.brand.photo) return;
    writes[k] = Object.assign({}, c, { brand: Object.assign({}, c.brand, { photo: want[iid] }) });
    added.push(iid);
  });
  return { writes, result: added.length ? { added } : { skipped: "이미 있음" } };
}

/* ---------- 기수 이용료: 부가세 포함으로 (대표님 요청) ----------
 * 마스터 설정(meta.billing)이 이미 저장돼 있으면 부가세 방식만 '포함'으로, 아직 입금 확인 전인 신청도 '포함'으로.
 * 입금 확인을 마친 기록은 그때 방식 그대로 둔다 */
function billingVatIncluded(get, keys) {
  const writes = {}, result = { meta: false, bills: [] };
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.billing) && meta.billing.vat !== "included") {
    writes.meta = Object.assign({}, meta, { billing: Object.assign({}, meta.billing, { vat: "included" }) });
    result.meta = true;
  }
  keys("bill:").forEach((k) => {
    const b = get(k);
    if (isObj(b) && b.vat && b.vat !== "included" && !b.paidAt && !b.canceledAt) { writes[k] = Object.assign({}, b, { vat: "included" }); result.bills.push(k); }
  });
  return { writes, result };
}

/* ---------- 수강생 메뉴 이름을 두고 클래스 표현으로 (대표님 요청) ----------
 * 1) 강사 메뉴 구성에 예전 기본 이름이 그대로 저장돼 있으면 지워서 새 기본 이름이 보이게 (강사가 직접 바꾼 이름은 그대로)
 * 2) AI봇 이름이 예전 기본값('24시 OOO AI봇')이면 'OOO AI 조교'로
 * 3) 공지 · FAQ · 시작 가이드 · 강의 소개 페이지의 예전 기본 문구 가운데 메뉴 이름이 들어간 문장만 새 이름으로 (문장이 그대로 남아 있을 때만)
 * 4) 홈 ‘빠른 이동’ 기본 4칸 이름 (예전 기본 이름일 때만)
 * (shared/data-rules.js 의 RENAME_PHRASES · QL_RENAME · OLD_MENU_LABELS 와 같은 목록 — 예전 db.js) */
const OLD_MENU_LABELS = { home: "홈", curriculum: "커리큘럼", missions: "과제 제출하기", schedule: "강의 일정", notices: "공지사항", qna: "Q&A", docs: "서류 준비 가이드", bot: "AI봇", library: "유료강의 자료실", motivation: "동기부여", channels: "1:1 소통채널", partners: "제휴채널", certificate: "수료증" };
const RENAME_PHRASES = [
  [/다시보기는 커리큘럼 메뉴에 올라갑니다/g, "다시보기는 ‘라이브 다시보기’ 메뉴에 올라갑니다"],
  [/‘과제 제출하기’에서 주차별로/g, "‘과제 · 미션’에서 주차별로"],
  [/Q&A 메뉴나 24시 (\S+) AI봇에 먼저/g, "‘질문 · 요청’ 메뉴나 $1 AI 조교에게 먼저"],
  [/^유료강의 자료실 이용 시 주의사항$/, "강의 자료함 이용 시 주의사항"],
  [/다시보기가 커리큘럼 1주차에 올라갔습니다/g, "다시보기가 ‘주차별 강의’ 1주차에 올라갔습니다"],
  [/‘서류 준비 가이드’ 메뉴/g, "‘실무 체크리스트’ 메뉴"],
  [/라이브 다음 날까지 커리큘럼 메뉴에 다시보기가 올라갑니다\. 강의 일정 메뉴에서/g, "라이브 다음 날까지 ‘라이브 다시보기’ 메뉴에 영상이 올라갑니다. ‘수업 캘린더’ 메뉴에서"],
  [/강의 일정 메뉴의 파란 점/g, "‘수업 캘린더’ 메뉴의 파란 점"],
  [/Q&A의 ‘요청사항’ 탭에서 ‘문의하기’를 눌러/g, "‘질문 · 요청’ 메뉴의 ‘1:1 요청’ 탭에서 ‘요청 남기기’를 눌러"],
  [/^다시보기가 커리큘럼 메뉴에 올라갑니다\.$/, "다시보기가 ‘라이브 다시보기’ 메뉴에 올라갑니다."],
  [/AI봇에 밤에 물어봐도/g, "AI 조교한테 밤에 물어봐도"],
  [/^서류 준비 가이드 · 마진 계산기$/, "실무 체크리스트 · 마진 계산기"],
  [/^24시 (\S+) AI봇$/, "$1 AI 조교 (24시간 답변)"],
  [/일정, 자료실, 24시 AI봇까지 한 곳에서/g, "일정, 자료함, AI 조교까지 한 곳에서"],
  [/^AI봇에게 궁금한 점 물어보기$/, "AI 조교에게 궁금한 점 물어보기"],
  [/^강의 일정 확인하기$/, "수업 캘린더 확인하기"]
];
const QL_RENAME = { ql1: ["공지사항", "클래스 소식"], ql2: ["자주 묻는 질문", "FAQ 검색"], ql3: ["서류 준비 가이드", "실무 체크리스트"], ql4: ["요청사항", "1:1 요청"] };
function renamePhrases(c) {
  let n = 0;
  const fix = (v) => RENAME_PHRASES.reduce((t, p) => t.replace(p[0], p[1]), v);
  const walk = (o) => {
    if (Array.isArray(o)) { o.forEach((v, i) => { if (typeof v === "string") { const r = fix(v); if (r !== v) { o[i] = r; n++; } } else if (v && typeof v === "object") walk(v); }); return; }
    Object.keys(o).forEach((k) => { const v = o[k]; if (typeof v === "string") { if (k === "data" || k === "photo") return; const r = fix(v); if (r !== v) { o[k] = r; n++; } } else if (v && typeof v === "object") walk(v); });
  };
  ["notices", "faqs", "guide", "landing"].forEach((k) => { if (c[k] && typeof c[k] === "object") walk(c[k]); });
  const b = c.brand;
  if (isObj(b) && b.botName === "24시 " + (b.instructor || "강사") + " AI봇") { b.botName = (b.instructor || "강사") + " AI 조교"; n++; }
  (Array.isArray(c.quickLinks) ? c.quickLinks : []).forEach((l) => { const r = isObj(l) && QL_RENAME[l.id]; if (r && l.title === r[0]) { l.title = r[1]; n++; } });
  return n;
}
function menuNamesV15(get, keys) {
  const writes = {}, result = { menus: [], content: [] };
  keys("ins:").forEach((k) => {
    const ins = get(k);
    if (!isObj(ins) || !isObj(ins.menu) || !Array.isArray(ins.menu.items)) return;
    let n = 0;
    ins.menu.items.forEach((x) => { if (isObj(x) && x.label && OLD_MENU_LABELS[x.key] === x.label) { delete x.label; n++; } });
    if (n) { writes[k] = ins; result.menus.push(k + " · " + n); }
  });
  keys("content:").forEach((k) => {
    const c = get(k);
    if (!isObj(c)) return;
    const n = renamePhrases(c);
    if (n) { writes[k] = c; result.content.push(k + " · " + n); }
  });
  return { writes, result };
}

/* ---------- 로직메이커 → 부알남 (대표님 요청) ----------
 * 강사 표시 이름이 아직 ‘로직메이커’이면 ‘부알남’으로, 그 강사 콘텐츠(브랜드 · 강의 소개 · 무료강의 · 공지 등)의 ‘로직메이커’ 글자도 ‘부알남’으로.
 * 강사센터 로그인 이름(name)은 그대로 둔다 (로그인이 막히지 않게). 사진 · 파일 데이터 칸은 건너뜀 */
function renameWordDeep(o, re, to) {
  let n = 0;
  const walk = (x) => {
    if (Array.isArray(x)) { x.forEach((v, i) => { if (typeof v === "string") { const r = v.replace(re, to); if (r !== v) { x[i] = r; n++; } } else if (v && typeof v === "object") walk(v); }); return; }
    Object.keys(x).forEach((k) => { const v = x[k]; if (typeof v === "string") { if (k === "data" || k === "photo") return; const r = v.replace(re, to); if (r !== v) { x[k] = r; n++; } } else if (v && typeof v === "object") walk(v); });
  };
  walk(o);
  return n;
}
function logicToBualnam(get) {
  const writes = {}, result = {};
  const ins = get("ins:logic");
  if (isObj(ins)) {
    let n = 0;
    if (ins.displayName === "로직메이커") { ins.displayName = "부알남"; n++; }
    if (isObj(ins.brand)) n += renameWordDeep(ins.brand, /로직메이커/g, "부알남");
    if (n) { writes["ins:logic"] = ins; result.ins = n; }
  }
  const c = get("content:logic");
  if (isObj(c)) { const n = renameWordDeep(c, /로직메이커/g, "부알남"); if (n) { writes["content:logic"] = c; result.content = n; } }
  return { writes, result: Object.keys(result).length ? result : { skipped: "이미 바뀜" } };
}

/* ---------- 빠른 이동 ‘두고푸드’ 설명 (대표님 요청) ----------
 * 예전 기본 문구 그대로인 칸만 ‘전문 식품 도매몰 · 사업자 전용가’로 (강사가 고친 설명은 그대로) */
function foodQuickLinkDesc(get, keys) {
  const writes = {}, changed = [];
  keys("content:").forEach((k) => {
    const c = get(k);
    if (!isObj(c) || !Array.isArray(c.quickLinks)) return;
    let n = 0;
    c.quickLinks.forEach((l) => { if (isObj(l) && l.id === "ql10" && l.desc === "식품 도매몰 · 사업자 전용가") { l.desc = "전문 식품 도매몰 · 사업자 전용가"; n++; } });
    if (n) { writes[k] = c; changed.push(k); }
  });
  return { writes, result: changed.length ? { changed } : { skipped: "바꿀 칸 없음" } };
}

/* ---------- 황금농부 → 갓농부 (대표님 요청) ----------
 * 강사 표시 이름이 아직 ‘황금농부’이면 ‘갓농부’로, 그 강사 콘텐츠의 ‘황금농부’ 글자도 ‘갓농부’로 (사진 · 파일 데이터 칸은 건너뜀).
 * 첫 화면 강사 카드 · 수강생 로그인에 보이는 강의 분야가 비어 있으면 ‘귤 단 하나 팔아 월매출 10억’. 강사센터 로그인 이름(name)은 그대로 */
function farmerToGodFarmer(get) {
  const writes = {}, result = {};
  const ins = get("ins:farmer");
  if (isObj(ins)) {
    let n = 0;
    if (ins.displayName === "황금농부") { ins.displayName = "갓농부"; n++; }
    if (isObj(ins.brand)) n += renameWordDeep(ins.brand, /황금농부/g, "갓농부");
    if (n) { writes["ins:farmer"] = ins; result.ins = n; }
  }
  const c = get("content:farmer");
  if (isObj(c)) {
    let n = renameWordDeep(c, /황금농부/g, "갓농부");
    if (isObj(c.brand) && !c.brand.field) { c.brand.field = "귤 단 하나 팔아 월매출 2억"; n++; }
    if (n) { writes["content:farmer"] = c; result.content = n; }
  }
  return { writes, result: Object.keys(result).length ? result : { skipped: "이미 바뀜" } };
}

/* ---------- 두고클래스 체험 계정 vod@gmail.com / vod (서버 회원 + 산 강의 몇 개) ----------
 * 마스터가 VOD · 결제 · 강의실 흐름을 직접 확인하려고 만든 계정이에요. 주문은 0원 · demo 표시라 매출 · 수강생 수에는 안 잡혀요.
 * 문대표 강의는 스토어에서 미노출이라 넣지 않아요. 마스터 › VOD 전시 · 쿠폰 · 설정에서 ‘체험 계정’을 끄면 로그인이 막혀요. */
const DEMO_EMAIL = "vod@gmail.com";
const DEMO_BUYS = [["v5", "챗GPT로 블로그 수익화, 하루 1시간 루틴"], ["v2", "AI로 그림 그리고 굿즈로 파는 법"], ["v3", "귤 하나로 월매출 2억, 농산물 온라인 판매 실전"], ["v4", "스마트스토어 상세페이지, 전환율 2배 만드는 구조"], ["v14", "중국 구매대행, 상품 찾기부터 첫 판매까지"], ["v11", "농산물 상세페이지 문장 템플릿 100"]];
function vodDemoMember(get) {
  if (get("vme:" + DEMO_EMAIL)) return { writes: {}, result: { skipped: "이미 있는 계정" } };
  const V = require("./vod"), at = Date.now(), mid = "vm-demo-srv", writes = {}, nos = [];
  const titles = {}; ((((get("meta") || {}).vod || {}).products) || []).forEach((p) => { if (p && p.id) titles[p.id] = p.title; });
  DEMO_BUYS.forEach((b, i) => {
    const no = "DC261029" + String(900 + i), ebook = b[0] === "v11";
    nos.push(no);
    writes["vo:" + no] = { id: "vo-" + no, no, kind: "course", days: ebook ? null : 365, mid, pid: b[0], title: titles[b[0]] || b[1], list: 0, sale: 0, amount: 0, method: "free", ch: "web", share: null, status: "paid", createdAt: at, at: at - (i + 1) * 36e5, paidAt: at - (i + 1) * 36e5, pg: { st: "free" }, demo: true, buyer: { name: "체험회원", phone: "" } };
  });
  writes["vm:" + mid] = { id: mid, via: "email", email: DEMO_EMAIL, name: "체험회원", phone: "010-0000-0000", pwHash: V.hashPw("vod"), demo: true, marketing: false, consent: { mkt: false, ch: [], night: false, at, log: [{ at, on: false, how: "체험 계정" }] }, src: { s: "direct", at }, kakaoCh: false, tags: ["체험 계정"], notes: [], createdAt: at, points: 5000, pointLog: [{ at, amt: 5000, why: "체험 계정 포인트" }], coupons: [], orderNos: nos, loginN: 0 };
  writes["vme:" + DEMO_EMAIL] = { id: mid };
  return { writes, result: { member: mid, orders: nos.length } };
}

/* ---------- 테스트 코치 김하나: 초이 강의 코치도 맡기 (대표님 요청 · 여러 강의 코치 로그인 확인용) ----------
 * 문대표 강의에 김하나(1004) 코치가 있고, 초이 강의에 같은 이름의 코치가 아직 없을 때만 더해요. 강사센터 › 코치 관리에서 지우면 끝이에요 */
function hanaSecondCourse(get) {
  const m = get("ins:moon"), c = get("ins:choi");
  if (!isObj(m) || !isObj(c)) return { writes: {}, result: { skipped: "강사 없음" } };
  const hana = (m.coaches || []).find((x) => x && String(x.name || "").replace(/\s+/g, "") === "김하나" && x.phone4 === "1004");
  if (!hana) return { writes: {}, result: { skipped: "문대표 강의에 김하나 코치 없음" } };
  if ((c.coaches || []).some((x) => x && String(x.name || "").replace(/\s+/g, "") === "김하나")) return { writes: {}, result: { skipped: "이미 있음" } };
  const add = { id: "coach-hana", name: "김하나", phone4: "1004", status: "active", perms: ["reviews", "questions"], memo: "테스트 코치 · 여러 강의 코치 확인용", createdAt: "2026-10-30" };
  return { writes: { "ins:choi": Object.assign({}, c, { coaches: (Array.isArray(c.coaches) ? c.coaches : []).concat([add]) }) }, result: { added: "ins:choi coach-hana" } };
}

/* ---------- 문대표 종이책 『내 인생의 추월차선은 내가 만든다』 — 두고클래스 전자책 메뉴 (택배 배송) ----------
 * 스토어 상품(meta.vod.products)과 결제 가격표(vcat)에 없을 때만 넣어요. 문대표 강의는 스토어에서 숨겨 두었지만(insOff) 이 책은 보여요(showOff).
 * 배송 설정 기본값(settings.ship)도 비어 있을 때만 채워요. v21 표시를 남겨 화면이 같은 책을 또 넣지 않게 해요 */
function moonBook(get) {
  const { MOON_BOOK, SHIP_DEF } = require("./books");
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 상품 없음" } };
  const writes = {}, v = clone(meta.vod), has = v.products.some((p) => p && p.id === MOON_BOOK.id);
  if (!has) v.products.push(clone(MOON_BOOK));
  v.settings = isObj(v.settings) ? v.settings : {};
  if (!isObj(v.settings.ship)) v.settings.ship = clone(SHIP_DEF);
  v.v21 = 1;
  writes.meta = Object.assign({}, meta, { vod: v });
  const cat = get("vcat"), P_KEYS = ["id", "title", "type", "status", "price", "sale", "saleEnd", "plans", "tiers", "accessDays", "eventAt", "eventMin", "seats", "next", "ebPrice", "ebDays", "coach", "tea", "dg", "iid", "share", "shipFee", "stock"];
  if (isObj(cat) && Array.isArray(cat.products) && !cat.products.some((p) => p && p.id === MOON_BOOK.id)) {
    const row = {}; P_KEYS.forEach((k) => { if (MOON_BOOK[k] !== undefined) row[k] = MOON_BOOK[k]; }); row.dg = false;
    writes.vcat = Object.assign({}, cat, { products: cat.products.concat([row]) });
  }
  return { writes, result: { book: has ? "이미 있음" : "추가", vcat: writes.vcat ? "추가" : "그대로" } };
}

/* 두고클래스 무통장 입금 계좌 — 통장 사본 기준 (IBK기업은행 · 주식회사 두고홀딩스). 계좌가 비어 있을 때만 넣어요 (마스터가 넣은 계좌는 그대로) */
const STORE_BANK = { bank: "IBK기업은행", account: "940-057282-04-017", holder: "(주)두고홀딩스" };
function storeBank(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const s = isObj(meta.vod.settings) ? meta.vod.settings : {};
  if (s.bank && s.account) return { writes: {}, result: { bank: "이미 있음" } };
  const v = clone(meta.vod);
  v.settings = Object.assign({}, s, { bank: STORE_BANK.bank, account: STORE_BANK.account, holder: s.holder || STORE_BANK.holder });
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { bank: "넣음" } };
}

/* ---------- 실제 운영 시작: ‘기수 신청 · 매출’ 예시 기록 정리 (대표님 요청 2026-10-31) ----------
 * 파트너센터를 처음 열 때 만들어진 예시 이용료 기록(부알남 · 초이 1기 · 2기, demo)처럼 문대표 것이 아닌 이용료 기록은 모두 지워 매출을 0원에서 시작.
 * 문대표 기록은 예시(demo)만 지워요. 지운 기록으로 새로 열린 기수가 수강생 없이 남아 있으면 그 기수도 지워요.
 * 처음부터 있던 기수 · 수강생 · 강사 · 파트너 계정(예시 파트너 · 김나영)은 그대로. 지운 기록으로만 계산된 파트너 지급 기록(예시)도 지워요 */
const SEED_COHORTS = ["c1", "c2", "c3", "c4", "lc1", "fc1", "cc1"];
function launchReset(get, keys) {
  const writes = {}, result = { bills: [], cohorts: [], payouts: [] }, opened = {}, gone = new Set();
  keys("bill:").forEach((k) => {
    const b = get(k), iid = k.split(":")[1];
    if (!isObj(b) || (iid === "moon" && b.demo !== true)) return;
    writes[k] = null; result.bills.push(iid + " " + (b.cohortName || "") + (b.demo ? " (예시)" : ""));
    gone.add(b.id || k.split(":")[2]);
    if (b.cohortId && iid !== "moon" && SEED_COHORTS.indexOf(b.cohortId) < 0) (opened[iid] = opened[iid] || []).push(b.cohortId);
  });
  Object.keys(opened).forEach((iid) => {
    const ck = "cohorts:" + iid, list = get(ck);
    if (!Array.isArray(list)) return;
    const used = new Set(keys("stu:" + iid + ":").map((k) => (get(k) || {}).cohortId));
    const keep = list.filter((co) => !(isObj(co) && opened[iid].indexOf(co.id) >= 0 && !used.has(co.id)));
    if (keep.length === list.length) return;
    writes[ck] = keep;
    list.filter((co) => keep.indexOf(co) < 0).forEach((co) => result.cohorts.push(iid + " " + co.name));
  });
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.affPayouts)) {
    const po = clone(meta.affPayouts);
    Object.keys(po).forEach((k) => {
      const r = isObj(po[k]) ? po[k] : {}, rows = Array.isArray(r.rows) ? r.rows : [];
      const demo = k.indexOf("aff-demo:") === 0 && !rows.length && !r.amount;
      if (demo || (rows.length && rows.every((x) => gone.has(x.bid)))) { delete po[k]; result.payouts.push(k); }
    });
    if (result.payouts.length) writes.meta = Object.assign({}, meta, { affPayouts: po });
  }
  return { writes, result };
}

/* ---------- 문대표 4기: 11월 21일(토)부터 4주 (대표님 요청 2026-10-31) ---------- */
function moon4th(get) {
  const k = "cohorts:moon", list = get(k);
  if (!Array.isArray(list)) return { writes: {}, result: { skipped: "문대표 기수 없음" } };
  const co = list.find((x) => isObj(x) && x.id === "c4") || list.find((x) => isObj(x) && x.name === "4기");
  if (!co) return { writes: {}, result: { skipped: "4기 없음" } };
  const before = { startDate: co.startDate, weeks: co.weeks || "", classDow: co.classDow };
  const next = Object.assign({}, co, { startDate: "2026-11-21", weeks: 4, classDow: 6, recruiting: true });
  return { writes: { [k]: list.map((x) => (x === co ? next : x)) }, result: { cohort: co.name, before, after: { startDate: next.startDate, weeks: 4, classDow: 6 } } };
}

/* ---------- 문대표 강사 소개 페이지: 신청하기 링크 (새 창) · 마지막 안내 ‘5주’ → ‘4주’ (대표님 요청 2026-10-31) ---------- */
const MOON_APPLY = "https://m.site.naver.com/2iZFQ";
function moonApplyLink(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const L = isObj(c.landing) ? clone(c.landing) : {}, result = {};
  if (!L.applyUrl) { L.applyUrl = MOON_APPLY; result.applyUrl = "넣음"; } else result.applyUrl = "이미 있음";
  if (isObj(L.cta) && L.cta.title === "5주 뒤, 내 이름의 브랜드 사장님이 되어 있을 거예요") { L.cta = Object.assign({}, L.cta, { title: "4주 뒤, 내 이름의 브랜드 사장님이 되어 있을 거예요" }); result.cta = "4주로"; }
  return { writes: { [k]: Object.assign({}, c, { landing: L }) }, result };
}

/* 문대표 무료강의 11/17(화) 저녁 7시 30분 — 대표 영상 · 오픈채팅(네이버 링크) · 선물 전자책 1편 지금 · 2편 11/9 · 3편 11/17 저녁 7시 · 포스터 날짜 · 자주 묻는 질문
 * 날짜 · 링크는 요청받은 값으로 바꾸고, 강사가 직접 넣은 대표 영상 · 썸네일 · 질문은 그대로 둬요 */
const MOON_FREE = {
  liveAt: "2026-11-17T19:30", intro: "https://www.youtube.com/watch?v=mPFHz1JQj3U", kakao: "https://m.site.naver.com/2iZFQ",
  gifts: [{ forceOpen: true, url: "https://book01.notion.site/VOD-28ed6f9dec6780f3901ad401c88019da?source=copy_link" }, { openAt: "2026-11-09T19:00", forceOpen: false, url: "https://book01.notion.site/VOD-28ed6f9dec6780f3901ad401c88019da?pvs=74" }, { openAt: "2026-11-17T19:00", forceOpen: false, url: "https://book01.notion.site/VOD-2c5d6f9dec6781caa41bf90cdab36f96" }],
  oldImage: "assets/landing/moon-thumb.jpg", image: "assets/landing/moon-thumb-1117.jpg",
  faq: { q: "무료강의는 언제 시작되나요?", a: "11월 17일(화) 저녁 7시 30분에 시작해요. 아시아 최초로 뉴질랜드 공장 승인을 받은 해외 건강식품 소량 제조 비법을, 이날 처음부터 끝까지 모두 공개해요. 저녁 7시에는 마지막 선물 전자책(3편)도 함께 열려요." }
};
function moonFree1117(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !isObj(c.freeClass)) return { writes: {}, result: { skipped: "문대표 무료강의 페이지 없음" } };
  const F = clone(c.freeClass), M = MOON_FREE, result = {};
  F.liveAt = M.liveAt; result.liveAt = M.liveAt;
  const it = isObj(F.intro) ? F.intro : {};
  if (!it.youtube) { F.intro = Object.assign({ title: "영상으로 먼저 만나보세요", desc: "무료강의 전에, 문대표가 직접 들려주는 이야기를 먼저 확인해 보세요." }, it, { youtube: M.intro }); result.intro = "대표 영상 넣음"; } else result.intro = "이미 있음";
  F.kakao = Object.assign({}, isObj(F.kakao) ? F.kakao : {}, { url: M.kakao }); result.kakao = M.kakao;
  const g = isObj(F.gifts) ? F.gifts : {}, items = Array.isArray(g.items) ? g.items.map((x) => (isObj(x) ? x : {})) : [];
  M.gifts.forEach((x, i) => { items[i] = Object.assign({}, items[i] || { title: (i + 1) + "번 선물", color: ["blue", "cyan", "ice"][i] }, x); });
  F.gifts = Object.assign({}, g, { items }); result.gifts = items.map((x) => (x.forceOpen ? "지금" : x.openAt));
  const L = isObj(F.live) ? Object.assign({}, F.live) : {};
  if (!L.image || L.image === M.oldImage) { L.image = M.image; result.image = "11/17 포스터"; } else result.image = "강사 썸네일 그대로";
  F.live = L;
  const fq = isObj(F.faq) ? Object.assign({}, F.faq) : {}, qs = (Array.isArray(fq.items) ? fq.items : []).map((x) => (isObj(x) ? Object.assign({}, x, { a: String(x.a || "").replace("5주 실전 클래스", "4주 실전 클래스") }) : x));
  if (!qs.some((x) => isObj(x) && /언제\s*시작/.test(String(x.q || "")))) { qs.unshift(Object.assign({}, M.faq)); result.faq = "‘언제 시작되나요?’ 맨 위에"; } else result.faq = "이미 있음";
  F.faq = Object.assign(fq, { items: qs });
  if (isObj(F.apply) && Array.isArray(F.apply.includes)) F.apply = Object.assign({}, F.apply, { includes: F.apply.includes.map((x) => String(x).replace("10/27(화) 오후 7시 30분", "11/17(화) 오후 7시 30분")) });
  return { writes: { [k]: Object.assign({}, c, { freeClass: F }) }, result };
}

/* 문대표 무료강의 2차 (2026-11-01): 좌우 영상 3개 끄기(대표 영상만) · ‘사전 미션’(새 구글폼) · 참여자 전원 증정 혜택 01~08
 * 사전 미션 문구 · 링크와 좌우 영상 끄기는 요청받은 대로 바꾸고, 증정 혜택은 비어 있을 때만 넣어요 (강사가 넣은 항목은 그대로) */
const MOON_MISSION = {
  question: { badge: "강의 전 필수 · 1분 소요", title: "문대표의 *사전 미션*", desc: "강의 전에 딱 1분만 내주세요.\n사전 미션을 완료하면 강의가 나에게 맞는 이야기로 바뀝니다.", promise: "", label: "사전 미션 하러 가기", url: "https://docs.google.com/forms/d/e/1FAIpQLSfMZBEB9Z5_RjKYqeeldP2vYBxW5fC-krFqzhxxGiHQz7F5Xg/viewform?usp=send_form", note: "구글폼으로 연결됩니다 · 약 1분 소요" },
  bonus: { kicker: "FOR EVERYONE", title: "무료강의 참여자 *전원 증정* 혜택", desc: "뉴질랜드 해외 건강식품의 모든 것, 강의에 참여하시면 아래 자료를 전부 받아 가실 수 있어요.", badge: "🎁 톡방 참여자 전원 공개 예정 🎁", note: "위 자료는 무료강의 당일, 톡방 참여자 전원에게 공개됩니다.",
    items: [
      { title: "1편_해외 건기식 브랜드, 왜 지금인가", desc: "국내 경쟁을 벗어나 뉴질랜드 건강식품 브랜드를 시작해야 하는 이유" },
      { title: "2편_사업자 준비부터 쇼핑몰 입점까지 (전자책 & VOD)", desc: "사업자 · 통신판매업 신고부터 스마트스토어 · 쿠팡 입점 순서" },
      { title: "3편_CAFE24 자사몰 구축 · 해외건강식품 CS (전자책 & VOD)", desc: "내 쇼핑몰 만들기부터 고객 응대까지 실전 운영" },
      { title: "수입식품 영업등록 · 통관 서류 체크리스트", desc: "위생교육 · 영업등록 · 통관에 필요한 서류를 한 장으로" },
      { title: "뉴질랜드 건강식품 마진 계산기", desc: "현지가 · 환율 · 배송비 · 수수료를 넣으면 순이익이 바로" },
      { title: "소량 제조로 시작하는 내 브랜드 제품 만들기", desc: "아시아 최초 공장 승인 · 적은 수량으로 시작하는 방법" },
      { title: "상세페이지 · 광고 표현 주의 문구 정리", desc: "건강식품 표시 · 광고에서 쓰면 안 되는 표현" },
      { title: "첫 판매부터 재구매까지 운영 로드맵", desc: "첫 주문 · 후기 · 재구매로 이어지는 브랜드 운영 루틴" }
    ] }
};
function moonFreeMission(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !isObj(c.freeClass)) return { writes: {}, result: { skipped: "문대표 무료강의 페이지 없음" } };
  const F = clone(c.freeClass), M = MOON_MISSION, result = {};
  F.off = Object.assign({}, isObj(F.off) ? F.off : {}, { videos: true }); result.videos = "좌우 영상 끔";
  if (F.off.intro) { delete F.off.intro; result.intro = "대표 영상 다시 켬"; }
  F.question = Object.assign({}, isObj(F.question) ? F.question : {}, M.question); result.question = "사전 미션 · 새 구글폼";
  const b = isObj(F.bonus) ? F.bonus : {};
  if (!(Array.isArray(b.items) && b.items.some((x) => isObj(x) && x.title))) { F.bonus = Object.assign({}, M.bonus, { items: M.bonus.items.map((x) => Object.assign({}, x)) }); result.bonus = "증정 혜택 8개 넣음"; } else result.bonus = "이미 있음";
  return { writes: { [k]: Object.assign({}, c, { freeClass: F }) }, result };
}

/* ---------- (2026-10-31 · 끝난 작업) DOOGO CLASS 스토어에서만 강사 choi 를 가상 강사 이름 · AI 사진으로 보이던 작업 ----------
 * 2027-01-01 대표님 요청으로 가상 강사를 DOOGO CLASS 에서 모두 지우면서 이 작업은 아무것도 바꾸지 않아요 (작업 번호는 기록용으로 남겨요).
 * 운영 · 시험용 DB 에서는 2026-11 에 이미 돌았고, 남은 데이터는 2027-01-01-choi-store-clean(choiStoreClean)이 정리해요.
 * 새로 만드는 시험 DB 에서는 이 작업이 아무것도 안 해서 처음부터 가상 강사 이름이 생기지 않아요 */
function storeChoiAlias() {
  return { writes: {}, result: { skipped: "가상 강사 정리(2027-01-01) 뒤로는 아무것도 바꾸지 않아요" } };
}

/* ---------- 패밀리 체험 계정 (2026-11-12 · 대표님 요청) ----------
 * 영업 패밀리 partner / partner · 온드미디어 owned / owned 를 만들어요 (_lib/familydemo.js — 로그인 · 로그아웃 때 처음 상태로).
 * 이미 있으면 그대로 · 같은 아이디(partner · owned)를 운영자 · 패밀리 · 온드미디어 다른 계정이 쓰고 있으면 그 계정은 만들지 않고 결과에 적어요 */
function familyDemo(get) {
  const meta = get("meta");
  if (!isObj(meta)) return { writes: {}, result: { skipped: "meta 없음" }, retry: true };
  const A = require("./auth"), FD = require("./familydemo"), n = (v) => A.koToKeys(String(v || "").replace(/\s+/g, "")).toLowerCase();
  const staff = Array.isArray(meta.staff) ? meta.staff : [], aff = Array.isArray(meta.affiliates) ? meta.affiliates : [], md = Array.isArray(meta.media) ? meta.media : [];
  const taken = (login, id) => staff.concat(aff, md).some((x) => isObj(x) && x.id !== id && (n(x.loginId) === login || (aff.indexOf(x) >= 0 && n(x.name) === login)));
  const result = {}, at = Date.now();
  let affOut = aff, mdOut = md;
  if (aff.some((x) => isObj(x) && x.id === FD.AFF_ID)) result.partner = "이미 있어요";
  else if (taken(FD.AFF_LOGIN, FD.AFF_ID)) result.partner = "아이디 partner 를 다른 계정이 써서 만들지 않았어요";
  else { affOut = aff.concat([FD.affAccount(at)]); result.partner = "만듦 (partner)"; }
  if (md.some((x) => isObj(x) && x.id === FD.MD_ID)) result.media = "이미 있어요";
  else if (taken(FD.MD_LOGIN, FD.MD_ID) || md.some((x) => isObj(x) && String(x.code || "").toLowerCase() === "owndemo")) result.media = "아이디 owned 또는 링크 코드 owndemo 를 다른 계정이 써서 만들지 않았어요";
  else { mdOut = md.concat([FD.mdAccount(at)]); result.media = "만듦 (owned)"; }
  if (affOut === aff && mdOut === md) return { writes: {}, result };
  return { writes: { meta: Object.assign({}, meta, { affiliates: affOut, media: mdOut }) }, result };
}

/* 위에서부터 차례로 (앞 작업 결과를 뒤 작업이 본다) */
/* ---------- 온드미디어 첫 계정 doogomd ----------
 * 비밀번호는 공개 저장소라 코드에 두지 않고, Vercel 환경 변수 MEDIA_INIT_PW 에서 읽어 해시로만 저장해요.
 * 환경 변수가 없으면 기록하지 않고 건너뛰어 다음 배포 때 다시 시도해요(retry). 이미 doogomd 가 있으면 건드리지 않아요. */
function mediaDoogomd(get) {
  const meta = get("meta");
  if (!isObj(meta)) return { writes: {}, result: { skipped: "meta 없음" }, retry: true };
  const A = require("./auth"), MD = require("./media"), list = Array.isArray(meta.media) ? meta.media : [];
  if (list.some((x) => x && A.koToKeys(String(x.loginId || "").replace(/\s+/g, "")).toLowerCase() === "doogomd")) return { writes: {}, result: { skipped: "doogomd 계정이 이미 있어요" } };
  const pw = String(process.env.MEDIA_INIT_PW || "").trim();
  if (!MD.pwOk(pw)) return { writes: {}, result: { skipped: "MEDIA_INIT_PW 환경 변수가 없어 다음 배포 때 다시 시도해요" }, retry: true };
  const used = new Set(list.map((x) => x && MD.codeOf(x.code)));
  const code = used.has("dgmd26") ? "dgmd" + Date.now().toString(36).slice(-4) : "dgmd26", at = Date.now();
  const acc = { id: "md-doogomd", loginId: "doogomd", pwHash: MD.hashOf(pw), pwAt: at, code, name: "두고미디어", channel: DOOGOMD_YT.channel, url: DOOGOMD_YT.url, subs: "", rate: "", email: "", phone: "", type: "biz", bizName: "주식회사 두고미디어", bizNo: "", bank: "", account: "", holder: "", memo: "첫 온드미디어 계정 (일회성 작업으로 만들었어요 · 구독자 수 · 정산 계좌를 채워 주세요)", status: "active", createdAt: at };
  return { writes: { meta: Object.assign({}, meta, { media: list.concat([acc]) }) }, result: { created: "doogomd", code } };
}

/* ---------- 예시 운영자 계정 중지 ----------
 * 예전 마스터 화면은 운영자 목록이 비어 있으면 예시 계정(김매니저 manager · 박정산 finance, 비밀번호 = 아이디)을 만들어 서버에도 저장했어요.
 * 운영자는 서버에서 마스터와 같은 권한이라, 비밀번호가 아직 예시 그대로인 예시 계정만 중지해요 (지우지 않아요 · 마스터 › 운영자 계정에서 다시 켤 수 있어요). */
function demoStaffStop(get) {
  const meta = get("meta");
  if (!isObj(meta) || !Array.isArray(meta.staff)) return { writes: {}, result: { skipped: "운영자 목록 없음" } };
  const DEF = { "st-demo1": "manager", "st-demo2": "finance" }, stopped = [];
  const staff = meta.staff.map((x) => {
    if (!x || !DEF[x.id] || x.status !== "active" || String(x.pw == null ? "" : x.pw).trim() !== DEF[x.id]) return x;
    stopped.push(x.loginId || x.id);
    return Object.assign({}, x, { status: "stopped" });
  });
  if (!stopped.length) return { writes: {}, result: { skipped: "중지할 예시 운영자 계정이 없어요" } };
  return { writes: { meta: Object.assign({}, meta, { staff }) }, result: { stopped } };
}

/* ---------- 온드미디어 doogomd 채널 (사용자 요청 2026-11-02) ----------
 * doogomd 계정의 YouTube 채널은 ‘돈맛스토리’예요. 채널 주소가 비어 있으면 채우고, 채널 이름이 첫 계정을 만들 때 넣은 기본값(두고미디어 YouTube) 그대로면
 * ‘돈맛스토리’로 바꿔요. 마스터가 이미 고친 값은 건드리지 않아요 (팀 이름 ‘두고미디어’는 그대로). */
const DOOGOMD_YT = { url: "https://www.youtube.com/@돈맛스토리", channel: "돈맛스토리" };
function mediaDoogomdChannel(get) {
  const meta = get("meta");
  if (!isObj(meta) || !Array.isArray(meta.media)) return { writes: {}, result: { skipped: "온드미디어 계정 없음" } };
  const i = meta.media.findIndex((x) => x && (x.id === "md-doogomd" || String(x.loginId || "").toLowerCase() === "doogomd"));
  if (i < 0) return { writes: {}, result: { skipped: "doogomd 계정 없음" } };
  const a = Object.assign({}, meta.media[i]), done = [];
  if (!String(a.url || "").trim()) { a.url = DOOGOMD_YT.url; done.push("url"); }
  const ch = String(a.channel || "").trim();
  if (!ch || ch === "두고미디어 YouTube") { a.channel = DOOGOMD_YT.channel; done.push("channel"); }
  if (!done.length) return { writes: {}, result: { skipped: "채널 정보가 이미 있어요" } };
  const media = meta.media.slice(); media[i] = a;
  return { writes: { meta: Object.assign({}, meta, { media }) }, result: { updated: done, channel: a.channel, url: a.url } };
}

/* 2026-11 수강권 6개월 · 12개월 · 재수강 할인: 클래스 FAQ · 고객센터 FAQ 의 예전 문구(180일 · 365일 · 3년 / 1년 연장권)만 새 문구로 + 재수강 할인 기본값(켜짐 · 40%)
 * 화면(vod.js seedV23)과 같은 바꾸기 — 강사 · 마스터가 직접 고친 다른 문장은 그대로 */
const PLAN_TXT = [[/\(180일 · 365일 · 3년(?:, 연장권은 365일)?\)/g, "(6개월 · 12개월)"], [/기간이 끝나면 1년 연장권으로 진도 그대로 이어서 들을 수 있어요\./g, "기간이 끝나면 재수강 할인가로 진도 그대로 다시 들을 수 있어요."]];
const planTxt = (t) => PLAN_TXT.reduce((a, r) => a.replace(r[0], r[1]), t);
function plans612(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const vod = Object.assign({}, meta.vod); let n = 0, h = 0;
  vod.products = (Array.isArray(vod.products) ? vod.products : []).map((p) => {
    if (!isObj(p) || !Array.isArray(p.faq)) return p;
    let ch = false;
    const faq = p.faq.map((f) => {
      if (Array.isArray(f) && typeof f[1] === "string") { const t = planTxt(f[1]); if (t !== f[1]) { ch = true; n++; return [f[0], t].concat(f.slice(2)); } }
      else if (isObj(f) && typeof f.a === "string") { const t = planTxt(f.a); if (t !== f.a) { ch = true; n++; return Object.assign({}, f, { a: t }); } }
      return f;
    });
    return ch ? Object.assign({}, p, { faq }) : p;
  });
  if (Array.isArray(vod.helpFaq)) vod.helpFaq = vod.helpFaq.map((f) => { if (Array.isArray(f) && typeof f[2] === "string") { const t = planTxt(f[2]); if (t !== f[2]) { h++; return f.slice(0, 2).concat([t], f.slice(3)); } } return f; });
  const st = Object.assign({}, isObj(vod.settings) ? vod.settings : {}), rb = !isObj(st.rebuy);
  if (rb) st.rebuy = { on: true, pct: 40 };
  vod.settings = st; vod.v23 = 1;
  return { writes: { meta: Object.assign({}, meta, { vod }) }, result: { faq: n, helpFaq: h, rebuyDefault: rb } };
}

/* ---------- 문대표 코치: 담당 두잉고를 LIVE 로 (2026-11) ----------
 * 코치 메뉴를 LIVE 두잉고 / VOD 두잉고로 나누면서, 문대표가 만든 코치들은 LIVE 두잉고 코치로 (사용자 요청 · 담당 칸이 비어 있을 때만).
 * 메뉴 체크는 그대로 둬요 — VOD 메뉴가 체크돼 있어도 LIVE 담당이면 열리지 않고, 나중에 ‘둘 다’로 바꾸면 다시 보여요 */
function moonCoachesLive(get) {
  const ins = get("ins:moon");
  if (!isObj(ins) || !Array.isArray(ins.coaches) || !ins.coaches.length) return { writes: {}, result: { skipped: "문대표 코치 없음" } };
  let n = 0;
  const coaches = ins.coaches.map((c) => { if (!isObj(c) || c.track) return c; n++; return Object.assign({}, c, { track: "live" }); });
  if (!n) return { writes: {}, result: { skipped: "이미 담당이 정해져 있음" } };
  return { writes: { "ins:moon": Object.assign({}, ins, { coaches }) }, result: { live: n, total: coaches.length } };
}

/* ---------- 강사 입점 문의: 예시(테스트) 문의 지우기 (2026-11) ----------
 * 마스터 › 강사 입점 문의에 남아 있던 예시 3건(하지원 파트너 추천 예시 · 이메일 @example.com)만 지우고,
 * 실제로 들어온 문의(두고 파트너스 지원서 등)는 그대로 둬요 (사용자 요청). 예시인지는 id(inq-demo-…) 또는 예시 파트너 추천 코드 + 예시 이메일로만 골라요 */
const isDemoInq = (id, q) => isObj(q) && /@example\.com$/i.test(String(q.email || "").trim()) && (/^inq-demo-\d+$/.test(String(q.id || id)) || q.ref === "HAJIWON");
function demoInqClear(get, keys) {
  const writes = {}, result = { removed: [], kept: [] };
  keys("inq:").forEach((k) => {
    const q = get(k), id = k.slice(4);
    if (q == null) return;
    const tag = id + " · " + (q.status || "new") + (q.source ? " · " + q.source : "");
    if (isDemoInq(id, q)) { writes[k] = null; result.removed.push(tag); } else result.kept.push(tag);
  });
  return { writes, result };
}

/* ---------- 두고 파트너스 지원: 이미 VOD 강사인 문대표의 지원서 지우기 (대표님 요청 2026-11-26) ----------
 * 문대표(ins:moon)는 두고클래스 VOD 강사로 이미 등록돼 있어요 (DOOGO CLASS 영역 열림 · 두고클래스 클래스에 강사로 연결).
 * 그런데 11/16 에 들어온 두고 파트너스 지원서(활동명 ‘문대표’)가 마스터 › DOOGO CLASS › 두고 파트너스 지원에 ‘열람’으로 남아 있어,
 * 누가 ‘계약 완료 → VOD 강사로 등록’을 누르면 같은 사람의 강사 계정이 하나 더 생겨 로그인 · 정산이 엉킬 수 있어요. 그래서 그 지원서만 지워요.
 * 고르는 법: 두고 파트너스 지원(지원 페이지 · 강사센터 자물쇠 신청)이면서 아직 처리 중(새 접수 · 열람 · 상담 중)이고,
 *   활동명이 ‘문대표’ · 이름이 문대표 계정 이름과 같음 · 문대표 계정의 DOOGO CLASS 열기 신청(addTo moon · want vod) 중 하나인 것.
 *   계약 완료 · 계약 안 됨 · 보류와 다른 사람 지원서는 그대로. 그 지원서로 따로 만든 강사 계정(iid)이 있으면 지우지 않고 결과에만 적어요.
 * 문대표가 VOD 강사가 아니면(계정 없음 · 로그인 중지 · DOOGO CLASS 잠김 · 연결된 클래스 없음) 아무것도 안 해요. 고른 게 3건을 넘으면 이상하니 지우지 않아요.
 * 문대표 계정에 남은 ‘DOOGO CLASS 열기 신청 중’(trackReq.vod) 표시도 지워요. 지운 지원서는 배포 전 자동 백업에 그대로 있어요 */
const PT_TODO = ["new", "seen", "contact"];
// 마스터 화면 inqIsVod 와 같게: 두고 파트너스 지원 · 예전 DOOGO CLASS 강사 모집 · 강사센터 DOOGO CLASS 열기 신청
const isPtInq = (q) => isObj(q) && (q.source === "partners" || q.source === "doogoclass" || /^\[(두고 파트너스|DOOGO CLASS)/.test(String(q.where || "")) || q.want === "vod");
const nameKey = (s) => String(s == null ? "" : s).replace(/\s+/g, "");
function moonPtInqClear(get, keys) {
  const K = "moon", ins = get("ins:" + K), meta = get("meta");
  const prods = isObj(meta) && isObj(meta.vod) && Array.isArray(meta.vod.products) ? meta.vod.products.filter((p) => isObj(p) && p.iid === K) : [];
  const vodOn = isObj(ins) && ins.status === "active" && !(isObj(ins.tracks) && ins.tracks.vod === false);
  if (!vodOn || !prods.length) return { writes: {}, result: { skipped: "문대표가 VOD 강사로 등록돼 있지 않아요 (그대로)", account: isObj(ins) ? String(ins.status || "") : "없음", vodOpen: vodOn, products: prods.length } };
  const nm = nameKey(ins.name), mask = (s) => (String(s || "?").slice(0, 1) + "OO");
  const writes = {}, result = { vodInstructor: "맞음 (DOOGO CLASS 열림 · 클래스 " + prods.length + "개)", removed: [], kept: [] };
  const hits = [];
  keys("inq:").forEach((k) => {
    const q = get(k);
    if (!isPtInq(q)) return;
    const F = isObj(q.form) ? q.form : {}, mine = (q.addTo === K && q.want === "vod") || nameKey(F.nick) === "문대표" || (!!nm && nameKey(q.name) === nm);
    if (!mine) return;
    const tag = k.slice(4) + " · " + mask(q.name) + (F.nick ? " (" + F.nick + ")" : "") + " · " + (q.status || "new") + " · " + kstDay(q.at || 0) + (q.addTo ? " · 강사센터 신청" : "") + (q.affId || q.ref ? " · 추천 " + (q.ref || q.affId) : "");
    if (PT_TODO.indexOf(q.status || "new") < 0) result.kept.push(tag + " — 처리 끝난 지원이라 그대로");
    else if (q.iid && q.iid !== K) result.kept.push(tag + " — 이 지원서로 만든 계정(" + q.iid + ")이 있어 그대로");
    else hits.push([k, tag]);
  });
  if (hits.length > 3) return { writes: {}, result: Object.assign(result, { skipped: "고른 지원서가 " + hits.length + "건이라 지우지 않았어요 (확인 필요)", removed: [] }) };
  hits.forEach((h) => { writes[h[0]] = null; result.removed.push(h[1]); });
  if (isObj(ins.trackReq) && ins.trackReq.vod) {
    const tr = Object.assign({}, ins.trackReq); delete tr.vod;
    const n = Object.assign({}, ins); if (Object.keys(tr).length) n.trackReq = tr; else delete n.trackReq;
    writes["ins:" + K] = n; result.trackReq = "DOOGO CLASS 열기 신청 중 표시 지움";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign(result, { skipped: "지울 지원서 없음 (그대로)" }) };
  return { writes, result };
}

/* ---------- 예시(테스트) 파트너 계정 지우기 (2026-11) ----------
 * 두고 파트너스(추천 파트너)에 남아 있던 예시 계정(id aff-demo · 추천 코드 HAJIWON 또는 아이디 partner)과 그 계정의 RS 지급 기록(aff-demo:…)만 지워요 (사용자 요청).
 * 실제 파트너 계정은 그대로. 그 예시 파트너가 소개한 것으로 남은 입점 문의가 있으면 지우지 않고 결과에만 적어요 */
const isDemoAff = (p) => isObj(p) && p.id === "aff-demo" && (p.code === "HAJIWON" || p.loginId === "partner");
function demoPartnerClear(get, keys) {
  const meta = get("meta");
  if (!isObj(meta) || !Array.isArray(meta.affiliates)) return { writes: {}, result: { skipped: "파트너 목록 없음" } };
  const gone = meta.affiliates.filter(isDemoAff), keep = meta.affiliates.filter((p) => !isDemoAff(p));
  const po = isObj(meta.affPayouts) ? Object.assign({}, meta.affPayouts) : null, poGone = po ? Object.keys(po).filter((k) => k.indexOf("aff-demo:") === 0) : [];
  poGone.forEach((k) => delete po[k]);
  const result = { removed: gone.map((p) => p.id), payouts: poGone, keptPartners: keep.length, inqLinked: keys("inq:").filter((k) => isObj(get(k)) && get(k).affId === "aff-demo") };
  if (!gone.length && !poGone.length) return { writes: {}, result: Object.assign(result, { skipped: "예시 파트너 없음" }) };
  return { writes: { meta: Object.assign({}, meta, { affiliates: keep }, po ? { affPayouts: po } : {}) }, result };
}

/* ---------- 문대표 기수 일정 다시 맞추기 (대표님 요청 2026-11-03) ----------
 * 실제 일정대로 기수 3개로: 1기 1/24(토)~2/21(토) 5주 · 2기 8/29(토)~9/19(토) + 5주차 9/23(수) · 3기 11/21(토)~12/12(토) 4주 압축 과정
 *   + 3기 특별 일정: 5주차 보너스 강의 12/15(화) · 챌린지 1~4회차 11/25 · 12/2 · 12/9 · 12/16(수)
 * 지금 ‘4기’(11/21 모집 중 · c4)를 ‘3기’로 이름만 바꾸고(신청 · 이용료 기록이 그대로 이어져요), 예전 예시 일정이던 ‘3기’(10/1 · c3)는 지워요.
 * 예전 3기에 있던 체험 수강생(demo)은 새 3기로 옮겨요. 체험이 아닌 수강생이나 이용료 기록이 있으면 지우지 않고 ‘예전 3기’로 이름만 바꿔 결과에 적어요.
 * 강의 시간은 기수에 정해 둔 그대로(1 · 2기 20:00 · 3기 12:00), 특별 일정 시간은 비워 둬요(설계 · 수정에서 넣어요).
 * 챌린지 · 보너스 강의는 이 기수 날짜로만: 처음 예시로 들어간 ‘모든 기수 반복’ 챌린지 · 보너스 강의 4개(e5 · b1 · b2 · b3, 예시 문구 그대로일 때만)는 지워요.
 * 강사 소개 페이지의 ‘4기 수강 신청하기’ 버튼 문구는 ‘3기 수강 신청하기’로 (그 문구 그대로일 때만). 다른 곳에 남은 ‘4기’ 글자는 바꾸지 않고 위치만 결과에 적어요 */
const MOON_PLAN = {
  c1: { name: "1기", startDate: "2026-01-24", classDow: 6, recruiting: false },
  c2: { name: "2기", startDate: "2026-08-29", classDow: 6, recruiting: false, classDates: { 5: "2026-09-23" } },
  c4: { name: "3기", startDate: "2026-11-21", classDow: 6, recruiting: true, curriculumId: "cur-4w", weeks: 4 },
  evs: [["e-m3-bonus", "bonus", "5주차 보너스 강의", "2026-12-15"], ["e-m3-ch1", "challenge", "챌린지 1회차", "2026-11-25"], ["e-m3-ch2", "challenge", "챌린지 2회차", "2026-12-02"], ["e-m3-ch3", "challenge", "챌린지 3회차", "2026-12-09"], ["e-m3-ch4", "challenge", "챌린지 4회차", "2026-12-16"]]
};
function moonCohortDates(get, keys) {
  const ck = "cohorts:moon", list = get(ck), c = get("content:moon");
  if (!Array.isArray(list) || !isObj(c)) return { writes: {}, result: { skipped: "문대표 기수 · 콘텐츠 없음" } };
  const find = (id, name) => list.find((x) => isObj(x) && x.id === id) || list.find((x) => isObj(x) && x.name === name);
  const c1 = find("c1", "1기"), c2 = find("c2", "2기"), c4 = find("c4", "4기") || list.find((x) => isObj(x) && x.startDate === "2026-11-21");
  const c3 = list.find((x) => isObj(x) && x !== c4 && (x.id === "c3" || x.name === "3기"));
  if (!c1 || !c2 || !c4) return { writes: {}, result: { skipped: "1기 · 2기 · 11/21 기수를 찾지 못했어요", ids: list.map((x) => x && x.id) } };
  const writes = {}, result = { cohorts: [], moved: [], removed: "", events: [], seedAll: [], bills: [], cta: [], left4: [] };
  const fix = (co, p) => { const n = Object.assign({}, co, p); if (!p.classDates) delete n.classDates; result.cohorts.push((co.name || co.id) + " → " + n.name + " " + n.startDate); return n; };
  const n1 = fix(c1, MOON_PLAN.c1), n2 = fix(c2, MOON_PLAN.c2), n4 = fix(c4, MOON_PLAN.c4);
  // 예전 3기: 체험 수강생은 새 3기로, 다른 수강생 · 이용료 기록이 있으면 남기고 이름만
  let keep3 = null;
  if (c3) {
    const stus = keys("stu:moon:").map((k) => [k, get(k)]).filter((x) => isObj(x[1]) && x[1].cohortId === c3.id);
    const real = stus.filter((x) => !x[1].demo), bills = keys("bill:moon:").filter((k) => isObj(get(k)) && get(k).cohortId === c3.id && !get(k).demo);
    stus.filter((x) => x[1].demo).forEach((x) => { writes[x[0]] = Object.assign({}, x[1], { cohortId: c4.id }); result.moved.push(x[1].id + " → " + n4.name); });
    if (real.length || bills.length) { keep3 = Object.assign({}, c3, { name: "예전 3기", recruiting: false }); result.removed = "남김 (수강생 " + real.length + "명 · 이용료 " + bills.length + "건) · 이름만 ‘예전 3기’"; }
    else result.removed = c3.name + " (" + c3.id + " · " + c3.startDate + ") 지움";
  }
  writes[ck] = list.map((x) => (x === c1 ? n1 : x === c2 ? n2 : x === c4 ? n4 : x === c3 ? keep3 : x)).filter(Boolean);
  // 특별 일정: 예전 3기(지울 때) 것은 빼고, 새 3기에 보너스 강의 · 챌린지 (같은 id가 있으면 그대로)
  const SEED_ALL = { e5: "첫 상품 등록 7일 챌린지 강의", b1: "보너스 강의 · 해외 도매몰 실전 발주 따라하기", b2: "광고 ROAS 3일 챌린지 강의", b3: "보너스 강의 · 상세페이지 첨삭 모음" };
  const sched = (Array.isArray(c.schedule) ? c.schedule : []).filter((e) => {
    if (!isObj(e)) return true;
    if (c3 && !keep3 && e.scope === "cohort" && e.cohortId === c3.id) return false;
    if (e.scope !== "cohort" && SEED_ALL[e.id] && SEED_ALL[e.id] === e.title) { result.seedAll.push(e.title); return false; }
    return true;
  });
  MOON_PLAN.evs.forEach(([id, type, title, date]) => {
    if (sched.some((e) => isObj(e) && (e.id === id || (e.scope === "cohort" && e.cohortId === c4.id && e.type === type && e.date === date)))) return;
    sched.push({ id, type, title, time: "", scope: "cohort", cohortId: c4.id, date }); result.events.push(date + " " + title);
  });
  const nc = Object.assign({}, c, { schedule: sched });
  // 강사 소개 페이지 신청 버튼 문구
  if (isObj(c.landing)) {
    const L = clone(c.landing);
    ["hero", "pricing"].forEach((k) => { if (isObj(L[k]) && L[k].ctaLabel === "4기 수강 신청하기") { L[k].ctaLabel = "3기 수강 신청하기"; result.cta.push(k); } });
    nc.landing = L;
  }
  // 바꾸지 않은 ‘4기’ 글자 위치 (대표님이 확인)
  (function walk(v, path) { if (typeof v === "string") { if (v.indexOf("4기") >= 0 && result.left4.length < 12) result.left4.push(path); } else if (v && typeof v === "object") Object.keys(v).forEach((k) => walk(v[k], path ? path + "." + k : k)); })(nc, "");
  writes["content:moon"] = nc;
  // 기수 이용료 기록: 11/21 기수 이름 4기 → 3기
  keys("bill:moon:").forEach((k) => { const b = get(k); if (isObj(b) && b.cohortId === c4.id && b.cohortName === "4기") { writes[k] = Object.assign({}, b, { cohortName: "3기" }); result.bills.push(k.split(":")[2]); } });
  return { writes, result };
}

/* ---------- 문대표 수업 캘린더 정리 (대표님 요청 2026-11-04) ----------
 * ① 강의 녹화본 업로드: 오프라인 강의(촬영) 다음 날 → 이틀 뒤로 자동 계산 (지금 ‘다음 날(1)’일 때만)
 * ② 일정 종류에 ‘온라인 강의’ (문대표 종류 목록의 오프라인 강의 바로 다음 · 달력 색 · 강의 날 표시는 오프라인 강의와 같아요)
 * ③ 3기 12/15(화) ‘5주차 보너스 강의’ → 문대표 ‘5주차 온라인 강의’: 종류와 이름 속 ‘보너스 강의’만 ‘온라인 강의’로 (날짜 · 시간 · 앞 글자는 그대로)
 * ④ 다른 강사님을 모신 특강(종류 ‘행사’ · 이름에 특강 · 특별강의 · 초청)은 종류만 ‘초청강사’로 — 수료식 같은 다른 행사는 그대로
 *  이미 바꾼 일정(종류가 다른 것)은 건드리지 않아요 · 결과에는 날짜만 적어요 */
function moonCalV2(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !isObj(c.brand)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const result = { replayAfter: "", types: "", online: [], guest: [], events: 0 };
  const brand = clone(c.brand), cal = isObj(brand.cal) ? brand.cal : null;
  let changed = false;
  if (cal) {
    if (Number(cal.replayAfter) === 1) { cal.replayAfter = 2; result.replayAfter = "1 → 2"; changed = true; } else result.replayAfter = "그대로 (" + cal.replayAfter + ")";
    if (Array.isArray(cal.types) && cal.types.indexOf("online") < 0) { const i = cal.types.indexOf("open"); cal.types.splice(i < 0 ? 0 : i + 1, 0, "online"); result.types = cal.types.join(" · "); changed = true; }
  } else result.replayAfter = "캘린더 설정 없음";
  const schedule = (Array.isArray(c.schedule) ? c.schedule : []).map((e) => {
    if (!isObj(e)) return e;
    const t = String(e.title || "");
    if (e.type === "bonus" && (e.id === "e-m3-bonus" || (e.date === "2026-12-15" && /5\s*주차/.test(t)))) {
      const title = /보너스\s*강의/.test(t) ? t.replace(/보너스\s*강의/, "온라인 강의") : t || "5주차 온라인 강의";
      result.online.push((e.date || "") + " " + title);
      return Object.assign({}, e, { type: "online", title });
    }
    if (e.type === "event" && /특강|특별\s*강의|초청/.test(t)) { result.guest.push(e.scope === "cohort" ? e.date || "" : (e.week || "") + "주차"); return Object.assign({}, e, { type: "guest" }); }
    if (e.type === "event") result.events++;
    return e;
  });
  if (!changed && !result.online.length && !result.guest.length) return { writes: {}, result: Object.assign(result, { skipped: "바꿀 것 없음" }) };
  return { writes: { [k]: Object.assign({}, c, { brand, schedule }) }, result };
}

/* ---------- 정식 운영: 테스트 데이터 정리 (사용자 요청 2026-11-03) ----------
 * 정식 오픈 전에 만들어 둔 테스트용 계정 · 기록을 지우고, 대표님이 직접 확인할 체험 계정은 하나씩만 남겨요.
 *  남겨요: 강사(실제 강사 그대로) · 수강생 체험 계정 이수진(s1 · 2186) · 코치 체험 계정(문대표 강의 김하나 1004) ·
 *         DOOGO CLASS 체험 계정(vod@gmail.com · demo 표시 · 0원 체험 주문) · 마스터(환경 변수 로그인)
 *  지워요: ① 두잉고 수강생 중 비밀번호(전화 뒷자리)가 0000인 테스트 수강생 + 진도 기록
 *         ② 처음 예시 VOD 회원(vm-demo · vm-2 · vm-3)에 딸린 두잉고 기록 (예: 박OO 님 예시 코칭 질문)
 *         ③ 중복 체험 계정 1기 체험단 · 2기 체험단 (demo 표시) + 진도 기록
 *         ④ DOOGO CLASS 회원 중 전화번호가 010-0000-0000인 테스트 회원(체험 계정 빼고) — 실제 결제(0원 넘는 결제 완료 · 환불) 주문이 있으면 지우지 않고 결과에만 적어요.
 *            그 회원의 이메일 · 카카오 연결, 진도, 0원 · 결제 전 주문, 후기 · 문의 · 다짐 기록도 같이 지워요
 *         ⑤ 테스트 코치(초이 강의 김하나 coach-hana · 메모에 ‘테스트’) ⑥ 예시 운영자 계정(manager · finance — 비밀번호가 예시 그대로일 때만)
 *  지운 항목은 이름을 가려 결과에 남겨요. 배포 직전 자동 백업이 있어 마스터 › 데이터 백업에서 되돌릴 수 있어요 */
const SEED_VM = ["vm-demo", "vm-2", "vm-3"];
const maskNm = (n) => { const s = String(n || "").trim(); return !s ? "이름 없음" : /체험/.test(s) ? s : s[0] + "OO"; };
const zeroPhone = (p) => String(p || "").replace(/\D/g, "") === "01000000000";
const realPaid = (o) => isObj(o) && Number(o.amount) > 0 && (o.status === "paid" || o.status === "refunded") && !o.demo;
function launchTestClean(get, keys) {
  const writes = {}, result = { students: [], members: [], membersKept: [], coaches: [], staff: [], kept: [] };
  // ④ DOOGO CLASS 테스트 회원
  const orders = keys("vo:").map((k) => [k, get(k)]).filter((x) => isObj(x[1]));
  const goneM = new Set();
  let demoMid = "";
  keys("vm:").forEach((k) => {
    const m = get(k); if (!isObj(m)) return;
    const id = m.id || k.slice(3);
    if (m.demo) { demoMid = demoMid || id; return; }
    if (!zeroPhone(m.phone)) return;
    const mine = orders.filter((x) => x[1].mid === id);
    const tag = maskNm(m.name) + " (" + id + ")";
    if (mine.some((x) => realPaid(x[1]))) { result.membersKept.push(tag + " · 실제 결제 주문이 있어 남김"); return; }
    goneM.add(id); writes[k] = null;
    if (m.email) { const ek = "vme:" + String(m.email).toLowerCase(); if (get(ek) != null) writes[ek] = null; }
    if (m.kakaoId && get("vmk:" + m.kakaoId) != null) writes["vmk:" + m.kakaoId] = null;
    if (get("vp:" + id) != null) writes["vp:" + id] = null;
    mine.forEach((x) => { writes[x[0]] = null; });
    result.members.push(tag + (mine.length ? " · 주문 " + mine.length + "건" : ""));
  });
  ["vr:", "vq:", "vpl:"].forEach((pre) => keys(pre).forEach((k) => { const x = get(k); if (isObj(x) && (goneM.has(x.mid) || (pre === "vq:" && goneM.has(k.split(":")[1])))) writes[k] = null; }));
  // ①②③ 두잉고 테스트 수강생
  keys("stu:").forEach((k) => {
    const s = get(k); if (!isObj(s)) return;
    const p = k.split(":"), iid = p[1], sid = p[2];
    const why = s.id === "s1" || sid === "s1" ? "" : s.vodMid && s.vodMid === demoMid ? "" :
      s.vodMid && SEED_VM.indexOf(s.vodMid) >= 0 ? "예시 VOD 회원" : s.vodMid && goneM.has(s.vodMid) ? "테스트 회원(010-0000-0000)" :
      String(s.phone4 || "") === "0000" ? "비밀번호 0000" : s.demo === true ? "중복 체험 계정" : "";
    if (!why) return;
    if (s.vodMid && !goneM.has(s.vodMid) && SEED_VM.indexOf(s.vodMid) < 0 && s.vodMid !== demoMid && get("vm:" + s.vodMid) != null) { result.membersKept.push(iid + " " + maskNm(s.name) + " (" + sid + ") · DOOGO CLASS 회원 기록이라 남김"); return; }
    writes[k] = null;
    if (get("prog:" + iid + ":" + sid) != null) writes["prog:" + iid + ":" + sid] = null;
    result.students.push(iid + " " + maskNm(s.name) + " (" + sid + ") · " + why);
  });
  // ⑤ 테스트 코치
  keys("ins:").forEach((k) => {
    const ins = get(k); if (!isObj(ins) || !Array.isArray(ins.coaches)) return;
    const gone = ins.coaches.filter((c) => isObj(c) && c.id === "coach-hana" && /테스트/.test(String(c.memo || "")));
    if (!gone.length) return;
    writes[k] = Object.assign({}, ins, { coaches: ins.coaches.filter((c) => gone.indexOf(c) < 0) });
    gone.forEach((c) => result.coaches.push(k.slice(4) + " " + maskNm(c.name) + " (" + c.id + ")"));
  });
  // ⑥ 예시 운영자 계정
  const meta = get("meta");
  if (isObj(meta) && Array.isArray(meta.staff)) {
    const DEF = { "st-demo1": "manager", "st-demo2": "finance" };
    const isDemo = (x) => isObj(x) && DEF[x.id] && String(x.pw == null ? "" : x.pw).trim() === DEF[x.id];
    const gone = meta.staff.filter(isDemo);
    if (gone.length) { writes.meta = Object.assign({}, meta, { staff: meta.staff.filter((x) => !isDemo(x)) }); gone.forEach((x) => result.staff.push(x.loginId || x.id)); }
  }
  // 남는 체험 계정 확인
  const s1 = keys("stu:").map((k) => get(k)).find((s) => isObj(s) && s.id === "s1");
  if (s1) result.kept.push("수강생 체험 계정 " + maskNm(s1.name) + " (s1)");
  const mc = (get("ins:moon") || {}).coaches || [];
  if (mc.some((c) => isObj(c) && c.id === "coach1")) result.kept.push("코치 체험 계정 문대표 강의 coach1");
  if (demoMid) result.kept.push("DOOGO CLASS 체험 계정 (" + demoMid + ")");
  return { writes, result };
}

/* ---------- 두잉고 LIVE 기수 정리 + 문대표 3기 메인 강사 강의 일정 (대표님 요청 2026-11-05) ----------
 * ① 문대표 말고는 아직 LIVE 기수가 없어요 → 다른 강사 기수(그 기수만의 특별 일정도)를 지워요. VOD 수강생은 기수가 따로(vod:<강사>)라 그대로예요.
 *    수강생(체험 계정 포함)이나 취소하지 않은 이용료 기록이 붙은 기수는 지우지 않고 결과에 적어요 (대표님이 확인)
 * ② 문대표는 1기 · 2기 · 3기만 — 다른 기수가 있으면 같은 규칙으로 지우거나 남겨요
 * ③ 3기 메인 강사 강의를 주차마다 (날짜 classDates · 시간 · 끝나는 시간 · 장소 · 주제 classOver)
 *    1주차 11/21(토) 13:30~18:30 3층 해외 건기식 OT · 2주차 11/22(일) 09:00~13:30 3층 브랜딩 · 3주차 12/5(토) 09:00~13:00 3층 자사몰 · 4주차 12/12(토) 09:00~13:30 2층 자동화
 *    5주차 12/15(화) 줌 19:00~22:00 광고의 모든것 — 커리큘럼(4주) 밖이라 이 기수 특별 일정(온라인 강의)으로 · 1주차 강의일이 11/21이 아니면 날짜는 건드리지 않고 적어요 */
const MOON3_LEC = {
  dates: { 2: "2026-11-22", 3: "2026-12-05", 4: "2026-12-12" },
  over: {
    1: { time: "13:30", end: "18:30", place: "3층", topic: "해외 건기식 OT" },
    2: { time: "09:00", end: "13:30", place: "3층", topic: "브랜딩" },
    3: { time: "09:00", end: "13:00", place: "3층", topic: "자사몰" },
    4: { time: "09:00", end: "13:30", place: "2층", topic: "자동화" }
  },
  zoom: { id: "e-m3-zoom5", date: "2026-12-15", time: "19:00", end: "22:00", place: "ZOOM 라이브", title: "5주차 온라인 강의 — 광고의 모든것" }
};
const MOON_KEEP = ["1기", "2기", "3기"];
function liveLectures(get, keys) {
  const SCH = require("../../shared/schedule");
  const writes = {}, result = { removed: [], kept: [], moon: [], zoom: "" };
  keys("cohorts:").forEach((k) => {
    const iid = k.slice(8), list = get(k);
    if (!iid || !Array.isArray(list)) return;
    const stus = keys("stu:" + iid + ":").map((x) => get(x)).filter(isObj), bills = keys("bill:" + iid + ":").map((x) => get(x)).filter((b) => isObj(b) && !b.canceledAt);
    const out = [], gone = [];
    list.forEach((co) => {
      if (!isObj(co)) return;
      if (iid === "moon" && MOON_KEEP.indexOf(co.name) >= 0) { out.push(co); return; }
      const ns = stus.filter((x) => x.cohortId === co.id).length, nb = bills.filter((b) => b.cohortId === co.id).length;
      if (ns || nb) { out.push(co); result.kept.push(iid + " " + (co.name || co.id) + " — 수강생 " + ns + "명 · 이용료 " + nb + "건이라 남김"); return; }
      gone.push(co.id); result.removed.push(iid + " " + (co.name || co.id) + " (" + co.id + ")");
    });
    if (!gone.length) return;
    writes[k] = out;
    const ck = "content:" + iid, c = get(ck);
    if (isObj(c) && Array.isArray(c.schedule)) {
      const sched = c.schedule.filter((e) => !(isObj(e) && e.scope === "cohort" && gone.indexOf(e.cohortId) >= 0));
      if (sched.length !== c.schedule.length) writes[ck] = Object.assign({}, c, { schedule: sched });
    }
  });
  // ③ 문대표 3기
  const mk = "cohorts:moon", ml = writes[mk] || get(mk);
  const c3 = Array.isArray(ml) ? ml.find((x) => isObj(x) && x.id === "c4" && x.name === "3기") || ml.find((x) => isObj(x) && x.name === "3기") : null;
  if (!c3) { result.moon.push("문대표 3기를 찾지 못했어요"); return { writes, result }; }
  const n3 = Object.assign({}, c3), ov = Object.assign({}, isObj(c3.classOver) ? c3.classOver : {});
  Object.keys(MOON3_LEC.over).forEach((n) => { ov[n] = Object.assign({}, isObj(ov[n]) ? ov[n] : {}, MOON3_LEC.over[n]); });
  n3.classOver = ov;
  if (c3.startDate === "2026-11-21") {
    const cd = Object.assign({}, isObj(c3.classDates) ? c3.classDates : {});
    Object.keys(MOON3_LEC.dates).forEach((n) => { const v = MOON3_LEC.dates[n]; if (v === SCH.baseClassDate(c3, Number(n))) delete cd[n]; else cd[n] = v; });
    if (Object.keys(cd).length) n3.classDates = cd; else delete n3.classDates;
    result.moon.push("3기 강의일 11/21 · 11/22 · 12/5 · 12/12 · 시간 · 장소 · 주제");
  } else result.moon.push("3기 1주차 강의일이 " + c3.startDate + " 이라 날짜는 그대로 · 시간 · 장소 · 주제만");
  writes[mk] = ml.map((x) => (x === c3 ? n3 : x));
  // 5주차 줌 강의: 12/15 이 기수 온라인(예전 보너스) 강의를 찾아 시간 · 끝나는 시간 · 장소 · 이름을 (입장 링크는 그대로) — 없으면 새로
  const ck = "content:moon", c = writes[ck] || get(ck), z = MOON3_LEC.zoom;
  if (isObj(c) && Array.isArray(c.schedule)) {
    let hit = false;
    const sched = c.schedule.map((e) => {
      if (hit || !isObj(e) || e.scope !== "cohort" || e.cohortId !== c3.id || e.date !== z.date || !(e.id === z.id || e.type === "online" || e.type === "bonus")) return e;
      hit = true;
      return Object.assign({}, e, { type: "online", time: z.time, end: z.end, place: z.place, title: z.title });
    });
    if (!hit) sched.push({ id: z.id, type: "online", title: z.title, time: z.time, end: z.end, place: z.place, scope: "cohort", cohortId: c3.id, date: z.date });
    writes[ck] = Object.assign({}, c, { schedule: sched });
    result.zoom = (hit ? "바꿈" : "새로 넣음") + " · 12/15 19:00~22:00 ZOOM 라이브";
  }
  return { writes, result };
}

/* ---------- AI 굿즈 클래스 상세 맨 위 영상 (대표님 요청 2026-11-08 · 탈잉처럼 저절로 도는 영상) ----------
 * ‘AI로 그림 그리고 굿즈로 파는 법’(v2) 상세 맨 위에 대표님이 준 유튜브 주소 그대로 (주소의 25분 58초부터 재생)
 * 영상 칸이 비어 있을 때만 넣고(마스터가 이미 다른 영상을 넣었으면 그대로), ‘영상 잠깐 끄기’가 켜져 있으면 끕니다 — 클래스가 없거나 이름이 다르면 건너뛰어요 */
const V2_TEASER = "https://www.youtube.com/watch?v=j7TDQ-D1M1s&t=1558s";
function v2Teaser(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const i = meta.vod.products.findIndex((p) => isObj(p) && p.id === "v2" && /굿즈/.test(String(p.title || "")));
  if (i < 0) return { writes: {}, result: { skipped: "AI 굿즈 클래스(v2) 없음" } };
  if (String(meta.vod.products[i].teaser || "").trim()) return { writes: {}, result: { teaser: "이미 있음 (그대로)" } };
  const v = clone(meta.vod), p = Object.assign({}, v.products[i], { teaser: V2_TEASER });
  delete p.teaserOff;
  v.products[i] = p;
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { teaser: "넣음", start: "25:58" } };
}

/* ---------- 문대표 3기 커리큘럼 → ‘5주 기본 과정’(기본 커리큘럼) (대표님 요청 2026-11-09) ----------
 * 3기(11/21)가 ‘4주 압축 과정’(cur-4w)을 써서, 대표님이 고친 ‘5주 기본 과정’이 3기 수강생 화면에 안 보였어요 → 3기도 기본 커리큘럼으로.
 * 진행 주차(weeks)는 그대로 — 3기 일정(11/21~12/12 4주 · 12/15 5주차 보너스 강의)대로 5주 과정의 1~4주차가 보여요(5주 다 보이게 하려면 기수 설계 › 진행 주차).
 * ‘4주 압축 과정’ 커리큘럼 자체는 지우지 않아요 */
function moon3CurMain(get) {
  const ck = "cohorts:moon", list = get(ck), c = get("content:moon");
  if (!Array.isArray(list) || !isObj(c)) return { writes: {}, result: { skipped: "문대표 기수 · 콘텐츠 없음" } };
  const all = list.map((x, i) => [x, i]).filter((v) => isObj(v[0]) && v[0].name === "3기"), hit = all.find((v) => v[0].curriculumId) || all[0];
  if (!hit) return { writes: {}, result: { skipped: "3기를 찾지 못했어요", ids: list.map((x) => x && x.id) } };
  const co = hit[0], from = co.curriculumId || "main", wk = Number(co.weeks) || "전체";
  if (from === "main") return { writes: {}, result: { already: "3기는 이미 기본 커리큘럼(" + (c.curriculumName || "기본 커리큘럼") + ")", weeks: wk } };
  const cu = (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === from), n = Object.assign({}, co), next = list.slice();
  delete n.curriculumId; next[hit[1]] = n;
  return { writes: { [ck]: next }, result: { cohort: co.name + " (" + co.id + ")", from: (cu && cu.name) || from, to: c.curriculumName || "기본 커리큘럼", mainWeeks: (Array.isArray(c.weeks) ? c.weeks : []).length, weeks: wk } };
}

/* ---------- 메뉴 순서: 주차별 강의 → 과제 · 미션 → 실무 체크리스트 → 라이브 다시보기 (2026-11-09 · 대표님 요청) ----------
 * 강사마다 저장된 수강생 메뉴 순서(ins.menu.items · 두잉고 LIVE)에서 과제 · 미션 · 실무 체크리스트 · 라이브 다시보기를 주차별 강의 바로 뒤로 모아요.
 * 켜기 · 끄기 · 바꾼 이름 · 다른 메뉴 · 추가 메뉴 순서는 그대로. VOD 버전 메뉴(menuVod)는 건드리지 않아요. 이미 그 순서면 그대로 */
const MENU_SEQ = ["curriculum", "missions", "docs", "replays"];
function menuSeq(items) {
  const at = items.findIndex((x) => isObj(x) && x.key === MENU_SEQ[0]);
  if (at < 0) return null;
  const pick = MENU_SEQ.slice(1).map((k) => items.find((x) => isObj(x) && x.key === k)).filter(Boolean);
  const rest = items.filter((x) => pick.indexOf(x) < 0), i = rest.indexOf(items[at]);
  const next = rest.slice(0, i + 1).concat(pick, rest.slice(i + 1));
  return next.every((x, j) => x === items[j]) ? null : next;
}
function menuOrder(get, keys) {
  const writes = {}, result = { changed: [], same: 0 };
  keys("ins:").forEach((k) => {
    const ins = get(k);
    if (!isObj(ins) || !isObj(ins.menu) || !Array.isArray(ins.menu.items)) return;
    const next = menuSeq(ins.menu.items);
    if (!next) { result.same++; return; }
    writes[k] = Object.assign({}, ins, { menu: Object.assign({}, ins.menu, { items: next }) });
    result.changed.push(k + ": " + next.filter((x) => isObj(x) && x.key !== "home").slice(0, 5).map((x) => x.key).join(" → "));
  });
  return { writes, result };
}

/* ---------- 문대표 1:1 상담 ACI EXPRESS · 제휴 혜택 13곳 (2026-11-09 · 대표님 요청) ----------
 * 1:1 상담: ACI EXPRESS(뉴질랜드 배송대행지 · 카카오톡 채널) 카드 하나 더 (두고푸드 다음).
 * 제휴 혜택: 두고그룹에 ACI EXPRESS, 제휴사에 12곳 (네이버 카페 글 링크). 카페 글은 자동으로 읽을 수 없어 서비스 소개는 짧게 · 혜택 · 할인 코드는 ‘카페 글에서 확인’.
 * 같은 id(또는 같은 링크)가 이미 있으면 건너뛰어요 — 강사가 고치거나 지운 건 그대로 */
const CAFE = "https://cafe.naver.com/doogomarket", TAIL = " 수강생 혜택 · 할인 코드는 카페 글에서 확인하세요.";
const MOON_ACI_CH = { id: "ch-aci", type: "kakao", icon: "truck", color: "#0891b2", tag: "입고 · 재고 관리", title: "ACI EXPRESS · 뉴질랜드 배송대행지",
  desc: "두고바이오에서 제품이 제조되면 ACI에 여러분의 제품이 입고돼요. 개인 계정 아이디를 받아 재고와 유통기한을 실시간으로 확인할 수 있어요.",
  url: "https://pf.kakao.com/_DnnxlX", hours: "", label: "ACI EXPRESS 문의하기" };
const pt = (id, icon, color, tag, title, desc, url) => ({ id, group: "partner", icon, color, tag, title, desc: desc + TAIL, url, label: "제휴 혜택 보기" });
const MOON_PARTNERS_1109 = [
  { id: "pt-aci", group: "doogo", icon: "truck", color: "#0891b2", tag: "뉴질랜드 배송대행지", title: "ACI EXPRESS",
    desc: "두고바이오에서 제조된 제품이 ACI에 입고돼요. 개인 계정 아이디로 내 재고와 유통기한을 실시간으로 확인할 수 있어요.", url: "https://naver.me/GCJxvUEn", label: "ACI EXPRESS 바로가기" },
  pt("pt-allo", "layers", "#6d28d9", "프로젝트 정리보드", "Allo", "아이디어 · 할 일 · 상품 기획을 한 보드에 정리하는 협업 툴이에요.", CAFE + "/15"),
  pt("pt-moai", "sparkles", "#db2777", "제휴 혜택", "모아이스튜디오", "수강생 전용 제휴 혜택이 있는 곳이에요.", CAFE + "/290"),
  pt("pt-postpixo", "image", "#0ea5e9", "CAFE24", "포스트픽소", "카페24 쇼핑몰에서 쓰는 앱이에요.", CAFE + "/29"),
  pt("pt-upright", "activity", "#f97316", "마케팅", "업라이트", "쇼핑몰 · 상품 마케팅을 도와주는 제휴사예요.", CAFE + "/188"),
  pt("pt-reviewhub", "message", "#16a34a", "마케팅", "리뷰허브", "상품 리뷰를 모으는 리뷰 마케팅 서비스예요.", CAFE + "/46"),
  pt("pt-sellerlife", "search", "#2563eb", "키워드 분석", "셀러라이프", "상품명 · 상세페이지에 쓸 키워드와 검색량을 분석하는 셀러용 툴이에요.", CAFE + "/151"),
  pt("pt-dal", "settings", "#475569", "CAFE24", "DAL 자동화", "카페24 쇼핑몰 운영 작업을 자동화해 주는 서비스예요.", CAFE + "/181"),
  pt("pt-chatbotnow", "bot", "#7c3aed", "CAFE24", "챗봇나우", "카페24 쇼핑몰에 상담 챗봇을 붙여 자주 묻는 질문에 자동으로 답해요.", CAFE + "/21"),
  pt("pt-reviewaid", "star", "#ca8a04", "CAFE24", "리뷰에이드", "카페24 쇼핑몰의 상품 리뷰를 모으고 관리하는 리뷰 앱이에요.", CAFE),
  pt("pt-keepgrow", "userPlus", "#0d9488", "CAFE24", "킵그로우 1초 회원가입", "카페24 쇼핑몰에 간편 회원가입을 붙여 가입 단계를 줄여 주는 앱이에요.", CAFE + "/183"),
  pt("pt-hwarang", "calculator", "#1e3a8a", "세무 · 기장", "화랑세무회계", "사업자 세무 신고와 기장을 맡길 수 있는 세무회계 사무소예요.", CAFE + "/23"),
  pt("pt-catchsell", "megaphone", "#e11d48", "인플루언서", "캐치셀", "상품을 알릴 인플루언서를 찾고 연결해 주는 서비스예요.", CAFE + "/45")
];
function moonAciPartners(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const ch = Array.isArray(c.channels) ? c.channels.slice() : null, ps = Array.isArray(c.partners) ? c.partners.slice() : [];
  const has = (list, x) => list.some((y) => isObj(y) && (y.id === x.id || (x.url && x.url !== CAFE && y.url === x.url) || (y.title === x.title && y.group === x.group)));
  const res = { channel: "그대로", partners: [] };
  if (ch && !has(ch, MOON_ACI_CH)) { ch.push(Object.assign({}, MOON_ACI_CH)); res.channel = "ACI EXPRESS 더함"; }
  MOON_PARTNERS_1109.forEach((x) => { if (!has(ps, x)) { const at = x.group === "doogo" ? ps.reduce((a, y, i) => (isObj(y) && y.group === "doogo" ? i + 1 : a), 0) : ps.length; ps.splice(at, 0, Object.assign({}, x)); res.partners.push(x.title); } });
  if (res.channel === "그대로" && !res.partners.length) return { writes: {}, result: { already: "이미 있어요" } };
  return { writes: { [k]: Object.assign({}, c, ch ? { channels: ch } : {}, { partners: ps }) }, result: res };
}

/* ---------- 문대표 1:1 상담 두바디자인 (2026-11-30 · 대표님 요청) ----------
 * 순서: STEP 1 두고바이오(제조 상담) → STEP 2 두바디자인(로고 · 패키지 · 상세페이지 · 수강생 특가 · 카카오톡 채널) → STEP 3 제조 입금 후 개별 카톡방 → 두고푸드 · ACI EXPRESS.
 * 두바디자인 카드는 두고바이오 바로 다음에 (같은 id · 같은 링크가 이미 있으면 건너뜀) · 개별 카톡방 머리말 ‘STEP 2 · 제조 입금 후’ → ‘STEP 3 · 제조 입금 후’(강사가 고친 머리말은 그대로) */
const MOON_DESIGN_CH = { id: "ch-design", type: "kakao", icon: "palette", color: "#e1306c", tag: "STEP 2 · 디자인 제작", title: "두바디자인 · 패키지 로고 제작",
  desc: "로고 · 패키지 · 상세페이지 제작을 수강생 특가로 진행해요. 뉴질랜드 두바디자인에 직접 맡기시면 패키지 제작을 특가로 받아보세요.",
  url: "https://pf.kakao.com/_xjxbuxeX", hours: "", label: "두바디자인 상담하기" };
function moonDesignChannel(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !Array.isArray(c.channels)) return { writes: {}, result: { skipped: "문대표 1:1 상담 카드 없음" } };
  const ch = c.channels.map((x) => (isObj(x) ? Object.assign({}, x) : x)), res = { design: "그대로", oem: "그대로" };
  if (!ch.some((x) => isObj(x) && (x.id === MOON_DESIGN_CH.id || x.url === MOON_DESIGN_CH.url))) {
    const bi = ch.findIndex((x) => isObj(x) && x.id === "ch-bio");
    ch.splice(bi + 1, 0, Object.assign({}, MOON_DESIGN_CH));
    res.design = "두바디자인 더함 (" + (bi + 2) + "번째)";
  }
  const oem = ch.find((x) => isObj(x) && x.id === "ch-oem");
  if (oem && oem.tag === "STEP 2 · 제조 입금 후") { oem.tag = "STEP 3 · 제조 입금 후"; res.oem = "STEP 3 으로"; }
  if (res.design === "그대로" && res.oem === "그대로") return { writes: {}, result: { already: "이미 있어요" } };
  return { writes: { [k]: Object.assign({}, c, { channels: ch }) }, result: res };
}

/* ---------- 문대표 2주차 시장조사 → 벤치마킹 과제 (2026-11-09 · 대표님 요청) ----------
 * 한국 마켓에 팔 상품이라 NZD 는 필요 없어요: 벤치마킹하고 싶은 브랜드를 찾고, 공식몰 판매가와 국내 최저 판매가를 찾는 과제.
 * 문대표 모든 커리큘럼(기본 + 다른 커리큘럼)의 2주차 ‘시장조사’ 과제(id m2-1 이거나 자동검수 단어에 NZD 가 있는 시장조사 과제)에서
 *  - 자동검수 ‘꼭 들어갈 단어’에서 NZD 빼기 (‘원’ 등 다른 단어는 그대로)
 *  - 설명 · 진행 방법을 벤치마킹 과제로 (마지막 단계는 제출 방식에 맞게)
 *  - 과제 양식: 머리글을 벤치마킹으로 바꾼 엑셀(forms/moon-w2-benchmark.xlsx · 배포 때 파일 저장소로)
 * 제목 · 과제 종류 · 제출 방식 · 최소 글자 수는 그대로. 이미 바뀌어 있으면 그대로.
 * 이미 낸 제출(prog:moon:*)의 자동검수 결과에 남은 ‘NZD’ 문구도 지워요 — 그것 하나 때문에 보완이었으면 통과로 (강사 검수 결과는 그대로) */
const W2B_DESC = "벤치마킹하고 싶은 브랜드를 정하고, 그 브랜드 상품의 공식몰 판매가와 국내 최저 판매가를 찾아보세요. 같은 용량과 구성의 상품을 기준으로 비교하고, 최저가를 확인한 판매처를 첨부 엑셀에 정리해 주세요. 한국 마켓에서 팔 상품이라 가격은 모두 원화로 적어요.";
const w2bSteps = (type) => [
  "자료실의 ‘뉴질랜드 건강식품 리스트’를 참고해 벤치마킹하고 싶은 브랜드와 상품 3개를 고르세요.",
  "첨부된 시장조사 엑셀을 내려받아 품목 · 브랜드 · 용량을 적으세요.",
  "브랜드 공식몰(공식 스토어)에서 일반 판매가를 찾아 원화로 적으세요.",
  "국내 쇼핑몰에서 같은 용량 · 구성의 최저 판매가와 판매처를 찾아 적고, 링크나 배송비 조건은 메모 칸에 남기세요.",
  type === "image" ? "작성한 엑셀을 캡처하거나 PDF로 저장해 올려 주세요." : type === "link" ? "작성한 시트(구글 시트 등) 링크를 제출하세요." : "브랜드 · 공식몰 판매가 · 최저 판매가 · 판매처를 아래 칸에 정리해 제출하세요."
];
const W2B_FILE = "2주차_벤치마킹_시장조사_양식.xlsx";
function w2bTemplate(old) {
  const fs = require("fs"), path = require("path"), buf = fs.readFileSync(path.join(__dirname, "forms", "moon-w2-benchmark.xlsx"));
  return { id: (old && old.id) || "t-m2-1", name: W2B_FILE, data: "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64," + buf.toString("base64"), size: buf.length };
}
const isW2Research = (m) => isObj(m) && /시장조사/.test(String(m.title || "")) && (m.id === "m2-1" || (isObj(m.check) && Array.isArray(m.check.keywords) && m.check.keywords.indexOf("NZD") >= 0));
function moonW2Benchmark(get, keys) {
  const k = "content:moon", c = get(k);
  if (!isObj(c)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const mids = new Set();
  const lists = [["기본", c.weeks]].concat((Array.isArray(c.curricula) ? c.curricula : []).filter(isObj).map((cu) => [cu.name || cu.id, cu.weeks]));
  const done = [];
  lists.forEach(([name, weeks]) => (Array.isArray(weeks) ? weeks : []).forEach((w) => {
    if (!isObj(w) || Number(w.no) !== 2 || !Array.isArray(w.missions)) return;
    w.missions.forEach((m) => {
      if (!isW2Research(m)) return;
      if (m.id) mids.add(m.id);
      const kw = isObj(m.check) && Array.isArray(m.check.keywords) ? m.check.keywords : [];
      const tpl = Array.isArray(m.templates) ? m.templates : [];
      if (m.desc === W2B_DESC && kw.indexOf("NZD") < 0 && tpl.length === 1 && tpl[0].name === W2B_FILE) return;
      m.check = Object.assign({}, m.check);
      const left = kw.filter((x) => x !== "NZD");
      if (left.length) m.check.keywords = left; else delete m.check.keywords;
      m.desc = W2B_DESC; m.steps = w2bSteps(m.type); m.templates = [w2bTemplate(tpl[0])];
      done.push(name + " · " + m.title);
    });
  }));
  // 이미 낸 제출의 자동검수 결과에서 ‘NZD’ 문구 지우기
  const writes = done.length ? { [k]: c } : {}, fixed = { subs: 0, nowPass: 0 };
  (typeof keys === "function" ? keys("prog:moon:") : []).forEach((pk) => {
    const p = get(pk);
    if (!isObj(p) || !isObj(p.submissions)) return;
    let n = 0;
    mids.forEach((mid) => (Array.isArray(p.submissions[mid]) ? p.submissions[mid] : []).forEach((s) => {
      const r = isObj(s) && isObj(s.result) ? s.result : null;
      if (!r || !Array.isArray(r.reasons) || !r.reasons.some((t) => /^‘NZD’/.test(String(t)))) return;
      r.reasons = r.reasons.filter((t) => !/^‘NZD’/.test(String(t))); n++;
      if (!r.reasons.length && !r.pass) { r.pass = true; fixed.nowPass++; }
    }));
    if (n) { writes[pk] = p; fixed.subs += n; }
  });
  if (!Object.keys(writes).length) return { writes: {}, result: { already: "바꿀 과제가 없거나 이미 바뀌어 있어요" } };
  return { writes, result: { missions: done, submissions: fixed } };
}

/* ---------- 체험(테스트) 수강생 계정 지금 한 번 처음으로 (2026-11-09 · 대표님 요청) ----------
 * 앞으로는 로그인 · 로그아웃할 때마다 처음으로 돌아가요(api/_lib/demoreset.js). 배포 때 한 번: 모든 강사의 체험 계정(demo: true ·
 * 끝난 기수의 수료 체험 계정은 빼고) 진도 기록 — 과제 제출 · 강사 검수(체크 완료) · 시청 · 체크리스트 · 노트 · 가이드 — 을 처음으로 */
function demoResetNow(get, keys) {
  const DRS = require("./demoreset"), writes = {}, result = { reset: [], kept: [] };
  keys("stu:").forEach((k) => {
    const s = get(k), iid = k.split(":")[1];
    if (!isObj(s) || s.demo !== true) return;
    if (!DRS.resettable(s, get("cohorts:" + iid), get("content:" + iid))) { result.kept.push(iid + ":" + s.id + " (끝난 기수)"); return; }
    const pk = "prog:" + iid + ":" + s.id, p = get(pk);
    if (p != null && DRS.isFresh(p)) return;
    writes[pk] = DRS.fresh(); result.reset.push(iid + ":" + s.id);
  });
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ already: "처음으로 돌릴 체험 계정 기록이 없어요" }, result) };
  return { writes, result };
}

/* ---------- 수강생 진도 되살리기 (2026-11-25 · 대표님 요청 — 문대표 3기 수강생 한 분의 과제 · 대화 · 공지 읽음이 통째로 사라짐) ----------
 * 배포 전 자동 백업(최근 7일)에 있던 제출이 지금 진행 기록(prog)에 없는 수강생만 골라, 지금 기록은 그대로 두고 빠진 것만 더해요(DR.progUnion —
 * 과제 제출 · 질문 · 대화 · 공지 읽음 · 강의 시청 · 노트 등). 아무것도 지우지 않아요. 지금 수강생 기록(stu)이 없는(지운) 수강생은 건너뛰어요.
 * 체험 계정(demo: true)으로 표시된 수강생이 백업에 서로 다른 날의 제출이 있으면 실제 수강생이 잘못 표시된 것으로 보고 표시를 풀어요
 * (체험 계정은 로그인 · 로그아웃마다 처음으로 돌아가서 며칠에 걸친 제출이 쌓일 수 없어요) — 그대로 두면 다음 로그인 때 또 지워져요.
 * 원인을 알 수 있게 기록에 남겨요(이름은 가림): 지금 기록을 마지막으로 바꾼 시각 · 지금 남은 것 · 되살린 것 · 쓴 백업 · 체험 표시 · 같은 이름 수강생 */
const DEMO_SIDS = ["demo1", "demo2", "s1"]; // 체험 계정으로 만든 계정 (moonDemoAccounts)
const kstTxt = (t) => (t ? new Date(Number(t) + 9 * 36e5).toISOString().slice(5, 16).replace("T", " ") : "-");
const kstDay = (t) => new Date(Number(t) + 9 * 36e5).toISOString().slice(0, 10);
function progSum(p) {
  const o = isObj(p) ? p : {}, subs = isObj(o.submissions) ? o.submissions : {};
  const n = Object.keys(subs).reduce((a, m) => a + (Array.isArray(subs[m]) ? subs[m].length : 0), 0);
  const cnt = (x) => (isObj(x) ? Object.keys(x).length : Array.isArray(x) ? x.length : 0);
  return "제출 " + n + "(과제 " + Object.keys(subs).filter((m) => Array.isArray(subs[m]) && subs[m].length).length + ") · 질문 " + cnt(o.questions) + " · 공지 읽음 " + cnt(o.readNotices) + " · 시청 " + cnt(o.watched) + " · 노트 " + cnt(o.notes) + " · 대화 " + cnt(o.chat);
}
/** 과제 이름 찾기 (기본 커리큘럼 · 다른 커리큘럼 모두) — 복구 기록에 제목만 남겨요 (제출 내용은 안 남김) */
function missionTitle(c, mid) {
  const lists = isObj(c) ? [c.weeks].concat((Array.isArray(c.curricula) ? c.curricula : []).map((cu) => isObj(cu) && cu.weeks)) : [];
  for (const ws of lists) for (const w of Array.isArray(ws) ? ws : []) for (const m of isObj(w) && Array.isArray(w.missions) ? w.missions : []) if (isObj(m) && m.id === mid) return (w.no ? w.no + "주차 " : "") + String(m.title || mid).slice(0, 40);
  return mid;
}
/** 복구한 과제 목록: 과제 이름 · 마지막 제출 시각 · 검수 상태 (되살린 제출이 있는 과제는 ★) */
function subList(c, p, lost) {
  const subs = isObj(p) && isObj(p.submissions) ? p.submissions : {}, lostM = new Set(lost.map((x) => x.split("@")[0]));
  const RV = { approved: "승인", fix: "보완 요청" };
  return Object.keys(subs).filter((m) => Array.isArray(subs[m]) && subs[m].length).map((m) => {
    const l = subs[m][subs[m].length - 1] || {};
    return (lostM.has(m) ? "★ " : "") + missionTitle(c, m) + " · " + kstTxt(l.at) + " · " + (l.review && l.review.status ? RV[l.review.status] || l.review.status : "검수 대기") + (subs[m].length > 1 ? " · 제출 " + subs[m].length + "번" : "");
  });
}
const subAts = (p) => { const out = []; const subs = isObj(p) && isObj(p.submissions) ? p.submissions : {}; Object.keys(subs).forEach((m) => (Array.isArray(subs[m]) ? subs[m] : []).forEach((x) => { if (x && x.at) out.push(m + "@" + x.at); })); return out; };
async function progRestore(get, keys, ctx) {
  const DR = require("../../shared/data-rules");
  const since = Date.now() - 7 * DAY;
  const bks = ctx && ctx.backups ? await ctx.backups(since, ["prog:", "stu:"]) : [];
  const writes = {}, result = { backups: bks.map((b) => "#" + b.id + " " + kstTxt(b.at)), checked: 0, restored: [], demoFlag: [], sameName: [] };
  const pks = new Set(keys("prog:"));
  bks.forEach((b) => Object.keys(b.docs).forEach((k) => { if (k.indexOf("prog:") === 0) pks.add(k); }));
  Array.from(pks).sort().forEach((pk) => {
    const parts = pk.split(":"), iid = parts[1], sid = parts[2], sk = "stu:" + iid + ":" + sid, s = get(sk);
    if (!isObj(s)) return; // 지운 수강생은 건너뛰어요
    result.checked++;
    const cur = get(pk), have = new Set(subAts(cur));
    let uni = null; const used = [];
    bks.forEach((b) => { const v = b.docs[pk]; if (!isObj(v)) return; const before = uni ? subAts(uni).length : 0; uni = DR.progUnion(uni || {}, v); if (subAts(uni).length > before) used.push("#" + b.id); });
    const lost = uni ? subAts(uni).filter((x) => !have.has(x)) : [];
    if (!lost.length) return;
    const days = new Set(subAts(uni).map((x) => kstDay(Number(x.split("@")[1])))).size;
    const merged = DR.progUnion(isObj(cur) ? cur : DR.emptyProgress(), uni);
    writes[pk] = merged;
    const row = { who: maskNm(s.name) + " (" + iid + " · " + sid + " · 기수 " + (s.cohortId || "-") + ")", 마지막_저장: kstTxt(ctx && ctx.updated ? ctx.updated(pk) : 0), 지금: progSum(cur), 지금_칸: isObj(cur) ? Object.keys(cur).join(",") : "없음", 되살린_제출: lost.length, 되살린_뒤: progSum(merged), 쓴_백업: used.join(" "), 제출한_날: days, 과제: subList(get("content:" + iid), merged, lost) };
    if (s.demo === true) {
      row.체험표시 = "있음";
      if (DEMO_SIDS.indexOf(sid) < 0 && days >= 2) { writes[sk] = Object.assign({}, s, { demo: false }); row.체험표시 = "있었음 → 풀었어요 (며칠에 걸친 실제 제출)"; }
    }
    result.restored.push(row);
  });
  keys("stu:").forEach((k) => {
    const s = get(k);
    if (isObj(s) && s.demo === true) result.demoFlag.push(maskNm(s.name) + " (" + k.split(":")[1] + " · " + s.id + " · 기수 " + (s.cohortId || "-") + (writes[k] ? " · 표시 풀었어요" : "") + ")");
  });
  const byName = {};
  keys("stu:").forEach((k) => { const s = get(k); if (!isObj(s) || !s.name) return; const key = k.split(":")[1] + "|" + String(s.name).replace(/\s+/g, ""); (byName[key] = byName[key] || []).push(s.id + "(" + (s.status || "-") + " · " + (s.cohortId || "-") + " · " + progSum(get("prog:" + k.split(":")[1] + ":" + s.id)).split(" · ")[0] + ")"); });
  Object.keys(byName).forEach((key) => { if (byName[key].length > 1) result.sameName.push(maskNm(key.split("|")[1]) + " (" + key.split("|")[0] + "): " + byName[key].join(" / ")); });
  if (!Object.keys(writes).length) result.none = "백업보다 제출이 줄어든 수강생이 없어요";
  return { writes, result };
}

/* ---------- 진도 사라짐 경위 기록 (2026-11-25 · 읽기만 · 아무것도 안 바꿈) ----------
 * 배포 전 자동 백업마다 수강생 기록(stu)이 있었는지 · 상태 · 진행 기록 제출 수 · 판 번호를 시간순으로 — 제출이 줄어든 적이 있는 수강생만 (이름 가림).
 * 지금 수강생 · 진행 기록 문서가 언제 만들어지고 마지막으로 바뀌었는지도 같이 — 수강생 기록이 지워졌다 다시 생겼는지, 진행 기록만 지워졌는지 가려내요 */
async function progDiag(get, keys, ctx) {
  const bks = ctx && ctx.backups ? await ctx.backups(Date.now() - 8 * DAY, ["prog:", "stu:"]) : [], out = [];
  const pks = new Set(keys("prog:"));
  bks.forEach((b) => Object.keys(b.docs).forEach((k) => { if (k.indexOf("prog:") === 0) pks.add(k); }));
  const cnt = (p) => subAts(p).length;
  Array.from(pks).sort().forEach((pk) => {
    const sk = "stu:" + pk.slice(5), line = [];
    let prev = -1, dropped = false;
    bks.forEach((b) => {
      const s = b.docs[sk], p = b.docs[pk], n = p ? cnt(p) : -1;
      if (prev > 0 && n < prev) dropped = true;
      if (n !== prev) line.push("#" + b.id + " " + kstTxt(b.at) + ": " + (s ? "수강생 " + (s.status || "-") : "수강생 없음") + " · " + (p ? "제출 " + n : p === null ? "진행 기록 지워짐" : "진행 기록 없음"));
      prev = n;
    });
    if (!dropped) return;
    const s = get(sk), r = ctx && ctx.row ? ctx.row : () => ({});
    out.push({ who: maskNm(s && s.name) + " (" + pk.slice(5) + ")", 지금_수강생: s ? (s.status || "-") + " · 만든 " + kstTxt(r(sk).created) + " · 바뀐 " + kstTxt(r(sk).updated) + " · 판 " + r(sk).ver : "없음", 지금_진행기록: "제출 " + cnt(get(pk)) + " · 만든 " + kstTxt(r(pk).created) + " · 바뀐 " + kstTxt(r(pk).updated) + " · 판 " + r(pk).ver, 백업별: line });
  });
  return { writes: {}, result: { backups: bks.length, 제출이_줄어든_적: out.length, list: out } };
}

/* ---------- 진도 점검 2 (2026-11-26 · 읽기만 · 아무것도 안 바꿈) ----------
 * 3기 수강생 한 분이 ‘어제 과제 8개 완료 → 오늘 4개만 완료’ (서버 진행 기록 지키기를 넣은 11/25 뒤에도). Vercel 런타임 로그는 꺼내 볼 수 없어서
 * 배포 때 빌드 기록에 한 줄씩 적어요 (이름은 가림 · 제출 내용은 안 남김):
 *  ① 백업 목록과 이유 — 마스터 ‘백업 되돌리기’ · ‘백업 파일 불러오기’가 있었는지
 *  ② 백업마다 + 지금, 제출 하나하나(과제 · 시각)를 앞 시점과 비교해 빠진 적이 있는 수강생 — 그 시점 · 빠진 과제 · 수강생 기록(상태 · 기수 · 커리큘럼 · 체험 표시) 변화 ·
 *     지금 문서를 만든 · 바꾼 시각(진행 기록이 지워졌다 다시 생겼는지) · 지금 과제 상태(완료 · 보완 · 미제출)
 *  ③ 같은 이름 + 뒷자리 수강생(로그인이 다른 계정으로 들어갈 수 있어요) · 체험 표시 수강생 · 서버 사건 기록(새로 남기기 시작) */
async function progDiag2(get, keys, ctx) {
  const say = ctx && ctx.log ? ctx.log : (t) => console.log("[db] 진도 점검 · " + t);
  const bks = ctx && ctx.backups ? await ctx.backups(Date.now() - 8 * DAY, ["prog:", "stu:"]) : [];
  const r = ctx && ctx.row ? ctx.row : () => ({});
  say("① 백업 " + bks.length + "개 (최근 8일): " + bks.map((b) => "#" + b.id + " " + kstTxt(b.at) + " " + String(b.reason || "").replace("배포 전 자동 백업", "배포").slice(0, 40)).join(" · "));
  const odd = bks.filter((b) => /되돌리기|불러오기|처음 상태|직접/.test(b.reason || ""));
  say("① 마스터 백업 되돌리기 · 불러오기 · 직접 백업: " + (odd.length ? odd.map((b) => "#" + b.id + " " + kstTxt(b.at) + " " + b.reason).join(" · ") : "없음"));
  const stuTxt = (x) => (isObj(x) ? [x.status || "-", "기수 " + (x.cohortId || "-"), x.curriculumId ? "커리큘럼 " + x.curriculumId : "", x.demo === true ? "체험" : ""].filter(Boolean).join("/") : "수강생 없음");
  const mids = (p) => { const subs = isObj(p) && isObj(p.submissions) ? p.submissions : {}; return Object.keys(subs).filter((m) => Array.isArray(subs[m]) && subs[m].length).sort().map((m) => m + (subs[m].length > 1 ? "×" + subs[m].length : "")).join(","); };
  const state = (p) => {
    const subs = isObj(p) && isObj(p.submissions) ? p.submissions : {}, n = { 완료: 0, 보완: 0 };
    Object.keys(subs).forEach((m) => { const l = Array.isArray(subs[m]) ? subs[m] : [], x = l[l.length - 1]; if (!x) return; const ok = x.review ? x.review.status === "approved" : !!(x.result && x.result.pass); n[ok ? "완료" : "보완"]++; });
    return "완료 " + n.완료 + " · 보완 " + n.보완;
  };
  const pks = new Set(keys("prog:"));
  bks.forEach((b) => Object.keys(b.docs).forEach((k) => { if (k.indexOf("prog:") === 0) pks.add(k); }));
  let flagged = 0;
  Array.from(pks).sort().forEach((pk) => {
    const sk = "stu:" + pk.slice(5), now = get(sk);
    const pts = bks.map((b) => ({ tag: "#" + b.id + " " + kstTxt(b.at), p: b.docs[pk], s: b.docs[sk] })).concat([{ tag: "지금", p: get(pk), s: now }]);
    let prev = null, prevS = "", lostAny = false;
    const lines = [];
    pts.forEach((pt, i) => {
      const ids = new Set(subAts(pt.p)), st = stuTxt(pt.s);
      const lost = prev ? Array.from(prev).filter((x) => !ids.has(x)) : [];
      if (lost.length) lostAny = true;
      if (i === 0 || lost.length || st !== prevS || (prev && ids.size !== prev.size) || i === pts.length - 1)
        lines.push(pt.tag + ": " + (pt.p === undefined ? "진행 기록 없음" : pt.p === null ? "진행 기록 지워짐" : "제출 " + ids.size + " [" + mids(pt.p) + "]") + " · " + st +
          (lost.length ? " · ▼빠짐 " + lost.length + ": " + lost.slice(0, 12).map((x) => x.split("@")[0] + " " + kstTxt(Number(x.split("@")[1]))).join(", ") : ""));
      if (pt.p !== undefined) prev = ids; // 진행 기록이 아직 없던 백업은 비교에서 건너뛰어요
      prevS = st;
    });
    if (!lostAny) return;
    flagged++;
    say("② " + maskNm(now && now.name) + " (" + pk.slice(5) + ") · 지금 " + state(get(pk)) + " · 진행 기록 만든 " + kstTxt(r(pk).created) + " 바뀐 " + kstTxt(r(pk).updated) + " 판 " + r(pk).ver +
      " · 수강생 만든 " + kstTxt(r(sk).created) + " 바뀐 " + kstTxt(r(sk).updated) + " 판 " + r(sk).ver);
    lines.forEach((l) => say("    " + l));
  });
  say("② 제출이 빠진 적이 있는 수강생: " + flagged + "명");
  const groups = {};
  keys("stu:").forEach((k) => { const x = get(k); if (!isObj(x) || !x.name) return; const g = k.split(":")[1] + "|" + String(x.name).replace(/\s+/g, "") + "|" + String(x.phone4 || ""); (groups[g] = groups[g] || []).push([k, x]); });
  let dup = 0;
  Object.keys(groups).forEach((g) => {
    if (groups[g].length < 2) return; dup++;
    say("③ 같은 이름 + 뒷자리: " + maskNm(groups[g][0][1].name) + " (" + g.split("|")[0] + ") — " + groups[g].map(([k, x]) => x.id + "(" + stuTxt(x) + " · 만든 " + kstTxt(r(k).created) + " · " + progSum(get("prog:" + k.slice(4))).split(" · ")[0] + ")").join(" / "));
  });
  const demos = keys("stu:").filter((k) => isObj(get(k)) && get(k).demo === true);
  say("③ 같은 이름 + 뒷자리 묶음 " + dup + "개 · 체험 표시 수강생 " + demos.length + "명: " + demos.map((k) => maskNm(get(k).name) + "(" + k.slice(4) + " · " + progSum(get("prog:" + k.slice(4))).split(" · ")[0] + ")").join(", "));
  const evs = ctx && ctx.events ? await ctx.events(Date.now() - 8 * DAY) : [];
  say("③ 서버 사건 기록 " + evs.length + "개" + (evs.length ? ": " + evs.slice(-30).map((e) => kstTxt(e.at) + " " + e.kind + " " + e.note + " " + JSON.stringify(e.data).slice(0, 160)).join(" | ") : ""));
  return { writes: {}, result: { backups: bks.length, masterRestore: odd.length, flagged, sameName: dup, demo: demos.length, events: evs.length } };
}

/* ---------- 문대표 2주차 시장조사 제목 ‘10개’ → ‘3개’ (2026-11-10 · 대표님 요청) ----------
 * 4주 압축 과정 등 다른 커리큘럼에 예전 제목(‘… 시장조사 10개’)이 남아 있으면 ‘시장조사 3개’로 (기본 커리큘럼과 같게). 제목 말고는 그대로 */
function moonW2Title3(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const lists = [["기본", c.weeks]].concat((Array.isArray(c.curricula) ? c.curricula : []).filter(isObj).map((cu) => [cu.name || cu.id, cu.weeks])), done = [];
  lists.forEach(([name, weeks]) => (Array.isArray(weeks) ? weeks : []).forEach((w) => {
    if (!isObj(w) || Number(w.no) !== 2 || !Array.isArray(w.missions)) return;
    w.missions.forEach((m) => {
      if (!isObj(m) || !/시장조사\s*10개/.test(String(m.title || ""))) return;
      const was = m.title; m.title = String(m.title).replace(/시장조사\s*10개/, "시장조사 3개"); done.push(name + ": " + was + " → " + m.title);
    });
  }));
  if (!done.length) return { writes: {}, result: { already: "‘시장조사 10개’ 제목이 없어요" } };
  return { writes: { [k]: c }, result: { titles: done } };
}

/* ---------- 문대표 종이책 최종 표지 · 가격 (2026-11-10 · 대표님 요청) ----------
 * 최종 표지(흰 표지 + 검정 띠지) · 3D 목업 · 펼침면으로 바꾸고, 정가 15,900원 → 판매가 14,900원(도서정가제 10% 안) + 배송비 3,500원(주문마다 한 번).
 * 쪽수 168쪽 · 판형 152 × 225 mm · 목차(5장 25꼭지)는 비어 있을 때만 넣어요.
 * 책 소개 글(부제 · 소개 · POINT · 추천 대상 · 본문)은 처음 넣은 글 그대로일 때만 새 글로 (마스터가 고친 글은 그대로).
 * 결제 가격표(vcat)의 가격 · 배송비도 같이 맞춰요 (서버가 이 표로 금액을 다시 계산해요) */
const BOOK_OLD_TXT = { sub: "b41157acc4ec", pitch: "753e372bc7e8", learn: "5dd13bd898e5", who: "4b096f65dfbe", intro: "01638ecd6421" };
const BOOK_OLD_IMG = /assets\/vod\/book\/moon-(?:cover|mock|spread)\.webp$/;
function moonBookFinal(get) {
  const { MOON_BOOK } = require("./books");
  const hash = (v) => require("crypto").createHash("sha1").update(JSON.stringify(v === undefined ? null : v)).digest("hex").slice(0, 12);
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 상품 없음" } };
  const v = clone(meta.vod), i = v.products.findIndex((p) => isObj(p) && p.id === MOON_BOOK.id), set = [], kept = [];
  if (i < 0) { v.products.push(clone(MOON_BOOK)); set.push("상품 추가"); }
  else {
    const p = v.products[i], B = MOON_BOOK;
    p.cover = B.cover; set.push("cover");
    const mine = (Array.isArray(p.detailImgs) ? p.detailImgs : []).filter((x) => isObj(x) && x.url && !BOOK_OLD_IMG.test(String(x.url)) && !B.detailImgs.some((y) => y.url === x.url));
    p.detailImgs = clone(B.detailImgs).concat(mine); set.push("detailImgs");
    p.color = clone(B.color);
    if (!(Number(p.price) > 0)) p.price = B.price;
    p.sale = B.sale; p.saleEnd = ""; p.shipFee = B.shipFee; set.push("sale " + B.sale, "shipFee " + B.shipFee);
    if (!(Number(p.pages) > 0)) { p.pages = B.pages; set.push("pages"); }
    if (!p.size) { p.size = B.size; set.push("size"); }
    if (!(Array.isArray(p.curriculum) && p.curriculum.length)) { p.curriculum = clone(B.curriculum); set.push("목차"); }
    Object.keys(BOOK_OLD_TXT).forEach((k) => { if (hash(p[k]) === BOOK_OLD_TXT[k] || p[k] == null || p[k] === "" || (Array.isArray(p[k]) && !p[k].length)) { p[k] = clone(B[k]); set.push(k); } else kept.push(k); });
  }
  const writes = { meta: Object.assign({}, meta, { vod: v }) };
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    const b = v.products.find((p) => isObj(p) && p.id === MOON_BOOK.id), j = cat.products.findIndex((p) => isObj(p) && p.id === MOON_BOOK.id);
    const P_KEYS = ["id", "title", "type", "status", "price", "sale", "saleEnd", "iid", "share", "shipFee", "stock"], row = j < 0 ? { dg: false } : Object.assign({}, cat.products[j]);
    if (j < 0) P_KEYS.forEach((k) => { if (b[k] !== undefined) row[k] = b[k]; });
    Object.assign(row, { price: b.price, sale: b.sale, saleEnd: b.saleEnd || "", shipFee: b.shipFee });
    const list = cat.products.slice(); if (j < 0) list.push(row); else list[j] = row;
    writes.vcat = Object.assign({}, cat, { products: list });
  }
  return { writes, result: { set, kept, vcat: writes.vcat ? "맞춤" : "가격표 없음" } };
}

/* ---------- 문대표 3기 5주차: 12/15(화) 평일 온라인 강의 (2026-11-10 · 대표님 요청) ----------
 * 원래 5주차 메인 강의는 토요일(12/19)이지만 3기만 12/15(화) 19:00~22:00 줌으로 해요.
 *  ① 3기 5주차 강의일 → 12/15 · 온라인 · 19:00~22:00 · ZOOM 라이브 · 광고의 모든것 (12/19 ‘5주차 오프라인 강의’는 달력에서 사라져요)
 *  ② 5주차 강의 녹화본 업로드 12/16 · 5주차 과제 마감 12/18 (4주차 과제 마감과 같은 날)
 *  ③ 따로 넣어 둔 12/15 ‘5주차 온라인 강의’ 특별 일정은 주차 강의와 겹치니 지워요 (시간 · 장소 · 입장 링크는 5주차 강의로 옮겨요)
 *  다른 기수 · 챌린지 · 초청강사 일정은 그대로 · 3기가 11/21 시작 5주 과정이 아니면 건드리지 않고 적어요 */
const MOON3_W5 = { no: 5, date: "2026-12-15", time: "19:00", end: "22:00", place: "ZOOM 라이브", topic: "광고의 모든것", replay: "2026-12-16", due: "2026-12-18" };
function moon3W5Online(get) {
  const SCH = require("../../shared/schedule");
  const ck = "cohorts:moon", list = get(ck), c = get("content:moon");
  if (!Array.isArray(list) || !isObj(c)) return { writes: {}, result: { skipped: "문대표 기수 · 콘텐츠 없음" } };
  let i = list.findIndex((x) => isObj(x) && x.id === "c4" && x.name === "3기"); if (i < 0) i = list.findIndex((x) => isObj(x) && x.name === "3기");
  if (i < 0) return { writes: {}, result: { skipped: "3기를 찾지 못했어요" } };
  const co = list[i], Z = MOON3_W5;
  if (co.startDate !== "2026-11-21") return { writes: {}, result: { skipped: "3기 1주차 강의일이 " + co.startDate + " 이라 그대로" } };
  const cu = co.curriculumId && co.curriculumId !== "main" ? (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === co.curriculumId) : null;
  const all = ((cu ? cu.weeks : c.weeks) || []).length, wk = Number(co.weeks) > 0 ? Math.min(Number(co.weeks), all) : all;
  if (wk < Z.no) return { writes: {}, result: { skipped: "3기는 " + wk + "주 과정이라 5주차가 없어요" } };
  const sched = Array.isArray(c.schedule) ? c.schedule : [];
  const dup = sched.filter((e) => isObj(e) && e.scope === "cohort" && e.cohortId === co.id && e.date === Z.date && (e.type === "online" || e.type === "bonus") && /5\s*주차/.test(String(e.title || "")));
  const ev = dup[0] || {}, cd = Object.assign({}, isObj(co.classDates) ? co.classDates : {}), ov = Object.assign({}, isObj(co.classOver) ? co.classOver : {});
  if (Z.date === SCH.baseClassDate(co, Z.no)) delete cd[Z.no]; else cd[Z.no] = Z.date;
  const tp = (String(ev.title || "").match(/—\s*(.+)$/) || [])[1];
  const o5 = Object.assign({}, isObj(ov[Z.no]) ? ov[Z.no] : {}, { time: ev.time || Z.time, end: ev.end || Z.end, mode: "online", place: ev.place && !/^https?:/i.test(ev.place) ? ev.place : Z.place, topic: (tp || Z.topic).trim().slice(0, 80), replay: Z.replay, due: Z.due });
  if (ev.url && /^https?:\/\//i.test(ev.url)) o5.url = ev.url;
  ov[Z.no] = o5;
  const n = Object.assign({}, co, { classOver: ov }); if (Object.keys(cd).length) n.classDates = cd; else delete n.classDates;
  const writes = { [ck]: list.map((x, j) => (j === i ? n : x)) };
  if (dup.length) writes["content:moon"] = Object.assign({}, c, { schedule: sched.filter((e) => dup.indexOf(e) < 0) });
  return { writes, result: { cohort: co.name + " (" + co.id + ")", week5: "12/15(화) " + o5.time + "~" + o5.end + " 온라인 · " + o5.topic + " · 녹화본 12/16 · 과제 마감 12/18", removed: dup.map((e) => e.date + " " + (e.title || e.type)), url: o5.url ? "입장 링크 옮김" : "입장 링크 없음" } };
}

/* ---------- 첫 책 1,000원 할인 쿠폰 (2026-11-10 · 대표님 요청) ----------
 * 책 값을 판매가(-1,000원)로 깎지 않고, 두고클래스 회원이면 누구나 한 장 받는 쿠폰으로 깎아요 (정가 15,900원 − 쿠폰 1,000원 + 배송비 3,500원 = 18,400원).
 *  ① 쿠폰 ‘첫 책 1,000원 할인’(기한 없음 · 전자책 · 종이책 · 가입하면 자동)을 마스터 쿠폰 목록(meta.vod.coupons)과 결제 가격표(vcat.coupons)에 — 없을 때만
 *  ② 문대표 종이책(b1) 판매가 14,900원 → 없음(정가 그대로) — 마스터가 다른 값으로 바꿨으면 그대로
 *  ③ 이미 가입한 회원(탈퇴 빼고)에게 한 장씩 — 이미 가진 회원은 그대로 (회원마다 한 장)
 *  종이책은 도서정가제로 ‘종이책’을 고른 책 전용 쿠폰만 · 판매가 할인과 합쳐 정가의 10%까지 (shared/price.js couponOff) */
function bookCoupon(get, keys) {
  const PR = require("../../shared/price"), B = PR.BOOK_CP, { MOON_BOOK } = require("./books");
  const writes = {}, result = { coupon: [], book: "", members: 0, had: 0 };
  const C_KEYS = ["id", "code", "name", "kind", "value", "max", "min", "days", "endAt", "types", "auto", "dl", "on"], cp = () => JSON.parse(JSON.stringify(B));
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.vod)) {
    const v = clone(meta.vod);
    v.coupons = Array.isArray(v.coupons) ? v.coupons : [];
    if (!v.coupons.some((c) => isObj(c) && c.id === B.id)) { v.coupons.push(cp()); result.coupon.push("마스터 쿠폰 목록에 추가"); } else result.coupon.push("마스터 쿠폰 목록에 이미 있음");
    (Array.isArray(v.products) ? v.products : []).forEach((p) => { if (isObj(p) && p.id === MOON_BOOK.id) { if (Number(p.sale) === 14900) { p.sale = null; p.saleEnd = ""; result.book = "판매가 14,900원 → 없음 (정가 " + p.price + "원)"; } else result.book = "판매가 " + (p.sale == null ? "없음" : p.sale) + " 그대로"; } });
    v.v24 = 1;
    writes.meta = Object.assign({}, meta, { vod: v });
  }
  const cat = get("vcat");
  if (isObj(cat)) {
    const c2 = Object.assign({}, cat, { coupons: (Array.isArray(cat.coupons) ? cat.coupons : []).slice(), products: (Array.isArray(cat.products) ? cat.products : []).map((p) => (isObj(p) && p.id === MOON_BOOK.id && Number(p.sale) === 14900 ? Object.assign({}, p, { sale: null, saleEnd: "" }) : p)) });
    if (!c2.coupons.some((c) => isObj(c) && c.id === B.id)) { const r = {}; C_KEYS.forEach((k) => { if (B[k] !== undefined) r[k] = cp()[k]; }); c2.coupons.push(r); result.coupon.push("결제 가격표에 추가"); }
    writes.vcat = c2;
  }
  const now = Date.now();
  keys("vm:").forEach((k, i) => {
    const m = get(k); if (!isObj(m) || m.withdrawnAt) return;
    const list = Array.isArray(m.coupons) ? m.coupons : [];
    if (list.some((x) => isObj(x) && x.cid === B.id)) { result.had++; return; }
    writes[k] = Object.assign({}, m, { coupons: list.concat([{ id: "mc" + now.toString(36) + i.toString(36) + require("crypto").randomBytes(3).toString("hex"), cid: B.id, at: now, exp: "", usedAt: null, orderNo: "" }]) });
    result.members++;
  });
  return { writes, result };
}

/* ---------- PG 결제 수수료 7.5% 확정 (대표님 2026-11-14 · 회사소개서와 같게) ----------
 * 강사 정산에서 빼는 결제 수수료는 코드 기본값(shared/settle.js SETTLE_FEE_DEF 7.5% · 2026-11-15 결제분부터)이라 따로 저장할 것이 없어요.
 * 온드미디어 RS 기준(meta.vod.settings.rs)에 예전 기본값 PG 공제 5% 가 저장돼 있으면 7.5% 로 (마스터가 다른 값으로 정했으면 그대로).
 * 이미 RS 가 붙은 주문은 그때 비율(o.rs.pg)이 주문에 남아 있어 그대로예요 */
function pgFee75(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const s = isObj(meta.vod.settings) ? meta.vod.settings : {}, rs = isObj(s.rs) ? s.rs : null;
  if (!rs || rs.pg == null || rs.pg === "" || Number(rs.pg) !== 5) return { writes: {}, result: { rsPg: rs && rs.pg != null && rs.pg !== "" ? "그대로 (" + rs.pg + "%)" : "기본값 7.5% (저장된 값 없음)" } };
  const v = clone(meta.vod);
  v.settings = Object.assign({}, s, { rs: Object.assign({}, rs, { pg: 7.5 }) });
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { rsPg: "5% → 7.5%" } };
}

/** 패밀리 · 파트너스 한 화면 (2026-11-14): /vod/partners 가 ‘패밀리’ 탭(기본)이 되면서, 저장된 첫 화면 배너 중 링크가 예전 주소(#/vod/partners)인 것은
 *  파트너스(강사) 탭 #/vod/partners?tab=partners 로 — 그 링크를 넣을 때 /vod/partners 는 강사 지원 소개뿐이었어요 (‘강사 모집’ 배너 vb3 등).
 *  다른 링크 · 다른 칸 · 이미 ?tab= 이 붙은 링크는 그대로 · 다시 돌려도 그대로 */
const PT_OLD_LINK = /^(#|https?:\/\/(www\.)?doogoclass\.com)?\/vod\/partners\/?$/;
function partnersTabLinks(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod);
  let n = 0;
  (Array.isArray(v.banners) ? v.banners : []).forEach((b) => { if (isObj(b) && typeof b.href === "string" && PT_OLD_LINK.test(b.href.trim())) { b.href = "#/vod/partners?tab=partners"; n++; } });
  if (!n) return { writes: {}, result: { banners: "바꿀 링크 없음" } };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { banners: n + "개 → 파트너스 탭(?tab=partners)" } };
}

/* ---------- 문대표 자료 파일 (2026-11-15 · 대표님 요청 · 노션 ‘E셀러 필수 자료실 - 문서’와 같게) ----------
 * 1) 글: 마진 계산기는 그대로 두고 나머지(예전 예시 4개 등)는 지운 뒤, 실전 문서 5개(처음 데이터 data.js 와 같은 글)를 넣어요 — 늘 돌아요
 * 2) 파일: 잠근 묶음(packs/moon-lib-2026-11-15.enc)을 Vercel 환경 변수 DC_FILES_KEY 로 열어 1)의 자료에 첨부해요
 *    → 저장할 때 서버가 비공개 파일(범위 content:moon · 문대표 수강생 · 운영자만)로 바꿔요. 열쇠가 생긴 배포 때 처음 돌아요.
 *    이미 강사센터에서 파일을 올린 자료는 건드리지 않아요. */
const LIB_PACK = "moon-lib-2026-11-15.enc";
const LIB_FILES = { mf1: ["proposal", "dm"], mf2: ["channels"], mf3: ["bep"], mf4: ["calendar"] };
const libSeed = () => clone(require("./seed").loadSeed().content.moon.resources.file);
/* 문대표 시니어 기초 가이드 카테고리 (2026-11-15 대표님 요청 — 보내 준 화면의 카테고리로 1차 셋팅 · 강사센터 강의 자료함에서 지우고 만들 수 있어요)
 * content:moon(LIVE) libCats.senior 가 없을 때만 넣고 · 카테고리 없는 글은 제목으로 골라 넣어요(쿠팡 → 배송 → 상품등록 → 컴퓨터 → 네이버 순서로 먼저 맞는 것)
 * 수강생 화면에는 글이 있는 카테고리만 칩으로 보여요 */
// 2026-11-16: ‘빽형 건기식 AI 마스터툴 VOD’는 대표님 요청으로 뺐어요 (운영은 아래 moonSeniorDropBb 가 지워요)
const SENIOR_CATS = [["lc-ship", "배송"], ["lc-coupang", "쿠팡"], ["lc-reg", "상품등록"], ["lc-pc", "컴퓨터"], ["lc-etc", "기타"], ["lc-naver", "네이버"]];
const SENIOR_RULES = [["lc-coupang", /쿠팡/], ["lc-ship", /배송|택배|송장/], ["lc-reg", /누끼|remove\.?bg|상품\s*(이미지|등록|사진)|상세\s*페이지/i], ["lc-pc", /챗\s*GPT|ChatGPT|크롬|Chrome|웨일|Whale|캡처|설치|컴퓨터|엑셀|한글|윈도우/i], ["lc-naver", /네이버|스마트스토어/]];
function moonSeniorCats(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !isObj(c.resources) || !Array.isArray(c.resources.senior)) return { writes: {}, result: { skipped: "문대표 시니어 기초 가이드 없음" } };
  if (isObj(c.libCats) && Array.isArray(c.libCats.senior) && c.libCats.senior.length) return { writes: {}, result: { skipped: "이미 카테고리가 있어요", cats: c.libCats.senior.map((x) => x && x.name) } };
  const nc = clone(c), set = [];
  nc.libCats = isObj(nc.libCats) ? nc.libCats : {};
  nc.libCats.senior = SENIOR_CATS.map((x) => ({ id: x[0], name: x[1] }));
  nc.resources.senior.forEach((it) => {
    if (!isObj(it) || it.cat) return;
    const t = String(it.title || "") + " " + String(it.desc || ""), hit = SENIOR_RULES.find((r) => r[1].test(t));
    if (hit) { it.cat = hit[0]; set.push(String(it.title || "").slice(0, 40) + " → " + SENIOR_CATS.find((x) => x[0] === hit[0])[1]); }
  });
  return { writes: { [k]: nc }, result: { cats: nc.libCats.senior.map((x) => x.name), set, none: nc.resources.senior.filter((it) => isObj(it) && !it.cat).length } };
}
/* 빽형 카테고리 지우기 (2026-11-16 대표님 요청): 문대표 시니어 기초 가이드 카테고리에서 ‘빽형 건기식 AI 마스터툴 VOD’ 삭제
 * 그 카테고리를 고른 글은 지우지 않고 카테고리 없이(‘전체’에만) · 강사센터에서 이미 지웠으면 건너뜀 */
function moonSeniorDropBb(get) {
  const k = "content:moon", c = get(k);
  const list = isObj(c) && isObj(c.libCats) && Array.isArray(c.libCats.senior) ? c.libCats.senior : null;
  const hit = list ? list.filter((x) => isObj(x) && (x.id === "lc-bb" || /빽형/.test(String(x.name || "")))) : [];
  if (!hit.length) return { writes: {}, result: { skipped: "빽형 카테고리 없음" } };
  const ids = hit.map((x) => x.id), nc = clone(c), cleared = [];
  nc.libCats.senior = nc.libCats.senior.filter((x) => !(isObj(x) && ids.indexOf(x.id) >= 0));
  (isObj(nc.resources) && Array.isArray(nc.resources.senior) ? nc.resources.senior : []).forEach((it) => { if (isObj(it) && ids.indexOf(it.cat) >= 0) { delete it.cat; cleared.push(String(it.title || "").slice(0, 40)); } });
  return { writes: { [k]: nc }, result: { removed: hit.map((x) => x.name), cats: nc.libCats.senior.map((x) => isObj(x) ? x.name : x), cleared } };
}
function moonLibItems(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !isObj(c.resources) || !Array.isArray(c.resources.file)) return { writes: {}, result: { skipped: "문대표 자료 파일 없음" } };
  const seed = libSeed(), cur = c.resources.file;
  const calc = cur.find((x) => isObj(x) && x.tool === "calculator") || seed.find((x) => x.tool === "calculator");
  const fresh = seed.filter((x) => x.tool !== "calculator").map((x) => { const was = cur.find((y) => isObj(y) && y.id === x.id); return was && (was.attachments || []).length ? Object.assign(x, { attachments: was.attachments }) : x; });
  const removed = cur.filter((x) => isObj(x) && x !== calc && !fresh.some((y) => y.id === x.id)).map((x) => x.title);
  const nc = clone(c);
  nc.resources.file = [calc].concat(fresh);
  return { writes: { [k]: nc }, result: { items: nc.resources.file.map((x) => x.title), removed } };
}
function moonLibFiles(get, opt) {
  const k = "content:moon", c = get(k), key = (opt && opt.key) || process.env.DC_FILES_KEY;
  if (!isObj(c) || !isObj(c.resources) || !Array.isArray(c.resources.file)) return { writes: {}, result: { skipped: "문대표 자료 파일 없음" } };
  const FP = require("./filepack");
  let pack;
  try { pack = FP.openFile((opt && opt.file) || require("path").join(__dirname, "packs", LIB_PACK), key); }
  catch (e) { return { writes: {}, result: { error: "파일 묶음을 열지 못했어요: " + (e && e.message) }, retry: true }; }
  const nc = clone(c), done = [], kept = [];
  nc.resources.file.forEach((it) => {
    const tags = isObj(it) && LIB_FILES[it.id];
    if (!tags) return;
    if ((it.attachments || []).length) { kept.push(it.title); return; } // 강사센터에서 이미 올렸으면 그대로
    it.attachments = tags.filter((t) => pack.files[t]).map((t) => FP.asAttachment(pack.files[t], "a-" + it.id + "-" + t));
    done.push(it.title + " · " + it.attachments.length + "개");
  });
  if (!done.length) return { writes: {}, result: { skipped: "넣을 자료 없음", kept } };
  return { writes: { [k]: nc }, result: { attached: done, kept } };
}

/* ---------- 정식 운영 전 테스트 주문 정리 (2026-11-15 대표님 요청) ----------
 * ① 대표님이 알려 준 테스트 주문 3건(TEST_NOS)을 낸 회원들의 주문을 모두 지워요 — 운영팀이 테스트로 낸 주문 (2026-11-16 0시 전에 만든 주문만)
 * ② 체험 계정(회원 demo: true) 주문 전부 — 대시보드에 보이던 체험회원 0원 주문들 (앞으로는 1시간 뒤 저절로 · _lib/demoorders.js)
 *    ①② 같이: 결제 묶음(vpay:) · 회원 주문 목록(orderNos · paidPays) · 그 주문에 쓴 쿠폰 · 포인트는 회원에게 돌려놓아요 (회원 계정 · 후기 · 다짐은 그대로)
 * ③ 무통장 입금 받기 설정(settings.bankMode)을 지워요 — 이제 무통장 · 퀵계좌이체는 받지 않아요 (네이버페이 · 카카오페이 · 카드/간편결제 · 가상계좌만)
 * 회원 이름 · 이메일은 저장소에 쓰지 않아요 (주문 번호로만 찾고 결과엔 이름을 가려 남겨요). 배포 직전 자동 백업(마스터 › 데이터 백업)으로 되돌릴 수 있어요 */
const TEST_NOS = ["DC261103733435", "DC261031897485", "DC261030835011"];
const TEST_BEFORE = Date.parse("2026-11-16T00:00:00+09:00");
function launchOrdersClean(get, keys) {
  const writes = {}, result = { orders: [], members: [], demo: 0, bankMode: "" };
  const orders = keys("vo:").map((k) => [k, get(k)]).filter((x) => isObj(x[1]));
  const noOf = (x) => x[1].no || x[0].slice(3);
  const testMids = new Set(orders.filter((x) => TEST_NOS.indexOf(noOf(x)) >= 0).map((x) => x[1].mid).filter(Boolean));
  const demoMids = new Set();
  keys("vm:").forEach((k) => { const m = get(k); if (isObj(m) && m.demo === true) demoMids.add(m.id || k.slice(3)); });
  const gone = [];
  orders.forEach((x) => {
    const o = x[1], t = Number(o.createdAt) || Number(o.at) || 0;
    if (o.demo === true || demoMids.has(o.mid)) gone.push([x[0], o, "demo"]);
    else if (testMids.has(o.mid) && t < TEST_BEFORE) gone.push([x[0], o, "test"]);
  });
  const goneNos = new Set(gone.map(noOf)), pays = new Set(gone.map((x) => x[1].paymentId).filter(Boolean));
  gone.forEach((x) => { writes[x[0]] = null; if (x[2] === "demo") result.demo++; else result.orders.push(noOf(x) + " · " + (x[1].status || "") + " · " + (Number(x[1].amount) || 0) + "원"); });
  pays.forEach((p) => { const v = get("vpay:" + p); if (isObj(v) && (v.nos || []).every((n) => goneNos.has(n) || !isObj(get("vo:" + n)))) writes["vpay:" + p] = null; });
  const byMid = {};
  gone.forEach((x) => { (byMid[x[1].mid] = byMid[x[1].mid] || []).push(x[1]); });
  Object.keys(byMid).forEach((mid) => {
    const m = get("vm:" + mid); if (!isObj(m)) return;
    const mine = byMid[mid], nm = clone(m), used = mine.filter((o) => o.status === "paid" || o.status === "pending");
    nm.orderNos = (nm.orderNos || []).filter((n) => !goneNos.has(n));
    if (Array.isArray(nm.paidPays)) nm.paidPays = nm.paidPays.filter((p) => !pays.has(p));
    let cp = 0;
    (nm.coupons || []).forEach((c) => { if (isObj(c) && c.orderNo && goneNos.has(c.orderNo)) { c.usedAt = null; c.orderNo = ""; cp++; } });
    const pt = used.reduce((a, o) => a + (Number(o.pointOff) || 0), 0);
    if (pt > 0) { nm.points = (Number(nm.points) || 0) + pt; (nm.pointLog = nm.pointLog || []).push({ at: Date.now(), amt: pt, why: "테스트 주문 정리 · 포인트 돌려받음" }); }
    writes["vm:" + mid] = nm;
    result.members.push(maskNm(m.name) + " (" + mid + ") · 주문 " + mine.length + "건" + (cp ? " · 쿠폰 " + cp + "장 돌려줌" : "") + (pt ? " · 포인트 " + pt + "P 돌려줌" : ""));
  });
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.vod) && isObj(meta.vod.settings) && meta.vod.settings.bankMode != null) {
    const nm = clone(meta); result.bankMode = String(nm.vod.settings.bankMode) + " → 지움(받지 않기)"; delete nm.vod.settings.bankMode; writes.meta = nm;
  }
  if (!gone.length && !writes.meta) return { writes: {}, result: { skipped: "지울 주문 없음" } };
  return { writes, result };
}

/* ---------- 강사 choi: 두잉고 소개 강사 목록에서 빼기 — OFF (대표님 요청 2026-11-23) ----------
 * 강사 계정에 homeOff: true (마스터 › 강사 플랫폼 관리 › 수정의 ‘두잉고 소개 · 수강생 로그인 강사 목록에 보이기’ 체크를 뺀 것과 같아요).
 * 두잉고 소개(/doinggo) ‘지금 두잉고로 강의하는 강사님’ 카드 · 수강생 로그인 강사 고르기에서만 빠져요.
 * 계정 상태(운영 중) · 콘텐츠 · 기수 · 스토어 클래스 · 이미 산 회원의 두잉고 VOD 강의실은 그대로예요 — 운영 중지(paused)로 하면 그 회원들까지 막혀서 쓰지 않아요.
 * 마스터에서 다시 체크하면 돌아와요. 이미 homeOff 면 그대로 */
function choiHomeOff(get) {
  const k = "ins:choi", ins = get(k);
  if (!isObj(ins)) return { writes: {}, result: { skipped: "강사 계정 없음" } };
  if (ins.homeOff === true) return { writes: {}, result: { skipped: "이미 숨김 (그대로)" } };
  return { writes: { [k]: Object.assign({}, ins, { homeOff: true }) }, result: { homeOff: true, status: String(ins.status || "") } };
}

/* ---------- 강사 choi: 두고클래스 스토어에서 숨기기 (대표님 요청 2026-11-23) ----------
 * 아직 두잉고를 쓸지 정하는 중이라 미리 만들어 둔 클래스를 지우지 않고 스토어에서만 숨겨요 (다음 달에 쓰면 다시 켜요).
 * meta.vod.insOff 에 "choi" — 마스터 › DOOGO CLASS › 강사 관리의 ‘스토어에서 숨기기’와 같은 스위치예요.
 * 그 강사의 클래스 · 배너 · 강사진 카드가 스토어(홈 · 목록 · 검색 · 강사진 · 소개 · 파트너스)에서 빠지고 상세 · 결제는 막혀요.
 * 클래스 · 판매 상태는 그대로 두고, 이미 산 회원은 내 강의실에서 계속 들어요. showOff(이 상품만 보이기)를 켠 상품은 그대로 보여요.
 * 결제 가격표(vcat)에서도 그 상품을 status "hidden" 으로 바꿔 서버가 결제를 받지 않게 해요 (마스터 화면이 저장할 때 올리는 가격표와 같은 모양).
 * 되돌리기: 마스터 › DOOGO CLASS › 강사 관리 › 그 강사 카드의 ‘스토어에 다시 보이기’ (저장하면 가격표도 다시 올라가요). 이미 숨김이면 그대로 */
function choiStoreOff(get) {
  const K = "choi", meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const writes = {}, off = Array.isArray(meta.vod.insOff) ? meta.vod.insOff : [];
  const mine = (Array.isArray(meta.vod.products) ? meta.vod.products : []).filter((p) => isObj(p) && p.iid === K);
  const keep = mine.filter((p) => p.showOff).map((p) => p.id);
  const result = { insOff: off.indexOf(K) < 0 ? "추가" : "이미 숨김 (그대로)", products: mine.filter((p) => !p.showOff).map((p) => p.id) };
  if (off.indexOf(K) < 0) writes.meta = Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { insOff: off.concat([K]) }) });
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    let n = 0;
    const list = cat.products.map((p) => (isObj(p) && p.iid === K && keep.indexOf(p.id) < 0 && p.status !== "hidden" ? (n++, Object.assign({}, p, { status: "hidden" })) : p));
    if (n) writes.vcat = Object.assign({}, cat, { products: list });
    result.vcat = n ? n + "개 결제 막음" : "그대로";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 숨김 (그대로)" }, result) };
  return { writes, result };
}

/* ---------- 강사 choi 두고클래스 스토어 다시 보이기 — 스토어 이름(가상 강사) ON (대표님 요청 2026-11-23 · 같은 날 숨김을 되돌림) ----------
 * (2027-01-01 가상 강사는 지웠어요 — 2027-01-01-choi-store-clean 이 choi 를 스토어 숨김 목록에 다시 넣어요)
 * 스토어 쪽(가상 강사 이름의 클래스 · 배너 · 강사진 카드)은 그대로 팔아도 된다고 하셔서 스토어 숨김 목록(meta.vod.insOff)에서 choi 를 빼요.
 * 결제 가격표(vcat)에서 숨김 작업이 hidden 으로 바꾼 그 강사 상품은 스토어 데이터의 판매 상태(on · soon 등)로 되돌려요
 * (마스터가 그 상품 자체를 숨김으로 둔 것이면 hidden 그대로). 두잉고 쪽(소개 강사 목록 · 로그인 강사 고르기 homeOff)은 OFF 그대로.
 * 마스터 › DOOGO CLASS › VOD 클래스 관리 › ‘강사 스토어 노출’ 스위치를 켠 것과 같아요. 이미 보이면 그대로 */
function choiStoreOn(get) {
  const K = "choi", meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const writes = {}, off = Array.isArray(meta.vod.insOff) ? meta.vod.insOff : [], st = {};
  (Array.isArray(meta.vod.products) ? meta.vod.products : []).forEach((p) => { if (isObj(p) && p.id) st[p.id] = p.status; });
  const result = { insOff: off.indexOf(K) >= 0 ? "뺌" : "이미 보임 (그대로)" };
  if (off.indexOf(K) >= 0) writes.meta = Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { insOff: off.filter((k) => k !== K) }) });
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    const back = [];
    const list = cat.products.map((p) => (isObj(p) && p.iid === K && p.status === "hidden" && st[p.id] && st[p.id] !== "hidden" ? (back.push(p.id + ":" + st[p.id]), Object.assign({}, p, { status: st[p.id] })) : p));
    if (back.length) writes.vcat = Object.assign({}, cat, { products: list });
    result.vcat = back.length ? back.join(" · ") : "그대로";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 보임 (그대로)" }, result) };
  return { writes, result };
}

/* ---------- 두고클래스 첫 화면 배너 · 클래스 순서 (대표님 요청 2026-11-23) ----------
 * 1) 첫 화면 배너: 중국 구매대행 클래스(v14) 배너 vb-seller 는 끄고(지우지 않음 · 마스터 › 전시 › 배너에서 다시 켤 수 있어요)
 *    그 자리에 ‘귤 하나로 월매출 10억’ 클래스(v3) 배너 vb-v3 를 넣어요 (이름표는 그 클래스의 강사 이름으로 ‘BEST · 이름’).
 * 2) 홈 섹션 강의 순서 — 마스터 › 홈 꾸미기와 같은 저장 모양(meta.vod.homeRails · ‘고정한 강의 먼저 + 나머지 자동’):
 *    - 새로 올라온 클래스: v4(logic) → v8 · v11 · v3(farmer) → b1(moon) → v2 · v5(choi) 고정 · 나머지는 자동(최근 올라온 순)
 *      → v14 는 고정하지 않아 맨 뒤로 가요 (나중에 새 클래스가 올라오면 그 클래스는 v14 앞에 붙어요)
 *    - 지금 가장 많이 듣는 클래스: v3 · v4 · v8 고정 — 지금 보이는 순서 그대로 (판매 기록이 아직 거의 없어 등록 순서로 줄을 서서,
 *      다시 보이는 choi 클래스가 맨 앞에 끼지 않게) · 나머지 자동 (v14 는 맨 뒤)
 *    저장된 섹션 설정이 없으면 기본 섹션 순서(vod.js RAIL_DEF) 그대로 모두 저장해요 — 저장된 섹션이 먼저 보이는 규칙이라 두 섹션만 저장하면 자리가 바뀌어요.
 *    마스터가 이미 고친 섹션(자동이 아님)은 그대로 둬요. 없는 클래스 id 는 넣지 않아요. 이미 이렇게 돼 있으면 그대로 */
const STORE_RAIL_KEYS = ["best", "why", "ebook", "cat", "new", "flive", "eb", "prem", "free", "soon", "topics", "teach"];
const STORE_PINS = { new: ["v4", "v8", "v11", "v3", "b1", "v2", "v5"], best: ["v3", "v4", "v8"] };
const STORE_V3_BANNER = { id: "vb-v3", sub: "산지직송 브랜드 · 스마트스토어 판매", pid: "v3", color: ["#2b1a06", "#ff9f1a"], on: true }; // 설명은 휴대폰에서도 한 줄로
function storeHomeOrder(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), result = {}, prods = Array.isArray(v.products) ? v.products.filter(isObj) : [];
  const has = (id) => prods.some((p) => p.id === id);
  let changed = false;
  // 1) 배너
  if (!Array.isArray(v.banners)) v.banners = [];
  const bs = v.banners, si = bs.findIndex((b) => isObj(b) && b.id === "vb-seller"), p3 = prods.find((p) => p.id === "v3");
  if (si >= 0 && bs[si].on !== false) { bs[si].on = false; changed = true; result.seller = "끔 (지우지 않음)"; } else result.seller = si >= 0 ? "이미 꺼짐" : "없음";
  if (!p3) result.v3 = "클래스 없음 (배너 안 넣음)";
  else if (bs.some((b) => isObj(b) && b.id === STORE_V3_BANNER.id)) result.v3 = "이미 있음";
  else {
    const at = si >= 0 ? si : Math.min(2, bs.length);
    bs.splice(at, 0, Object.assign(clone(STORE_V3_BANNER), { eyebrow: "BEST" + (p3.creator ? " · " + p3.creator : ""), title: String(p3.title || "").replace(/,\s*/, ",\n") }));
    changed = true; result.v3 = "넣음 (배너 목록 " + (at + 1) + "번째)";
  }
  // 2) 홈 섹션 강의 순서
  const saved = Array.isArray(v.homeRails) ? v.homeRails.filter((r) => isObj(r) && r.k) : [];
  const rails = saved.length ? saved : STORE_RAIL_KEYS.map((k) => ({ k, on: true }));
  Object.keys(STORE_PINS).forEach((k) => {
    let r = rails.find((x) => x.k === k);
    if (!r) { r = { k, on: true }; rails.push(r); }
    const hid = Array.isArray(r.hide) ? r.hide : [], want = STORE_PINS[k].filter((id) => has(id) && hid.indexOf(id) < 0); // 마스터가 뺀 강의는 고정하지 않아요
    const same = r.mode === "pin" && JSON.stringify(r.picks || []) === JSON.stringify(want);
    if (!want.length) { result[k] = "고정할 클래스 없음 (그대로)"; return; }
    if (same) { result[k] = "이미 이렇게 (그대로)"; return; }
    if (r.mode && r.mode !== "auto") { result[k] = "마스터가 고친 섹션 (그대로)"; return; }
    r.mode = "pin"; r.picks = want; if (!Array.isArray(r.hide)) r.hide = [];
    changed = true; result[k] = "고정 " + want.join(" → ");
  });
  if (!changed) return { writes: {}, result: Object.assign({ skipped: "이미 이렇게 돼 있어요" }, result) };
  v.homeRails = rails;
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/** 2026-11-24 두고클래스 스토어 팝업 켜기 (정식 런칭 12월 중순 · 토스페이먼츠 PG 심사 중) — 문구는 화면 기본값(vod.js POP_DEF)
 *  · 마스터가 이미 팝업을 만졌으면(켜짐 · 꺼짐 어느 쪽이든) 그대로 둬요 */
function storePopOn(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  if (isObj(meta.vod.popup)) return { writes: {}, result: { skipped: "마스터가 정한 팝업 그대로", on: !!meta.vod.popup.on } };
  const v = Object.assign({}, meta.vod, { popup: { on: true } });
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { popup: "켬 (기본 문구)" } };
}

/* ---------- 셀러훈 → 시바 강사 데뷔 (대표님 요청 2026-11-30) ----------
 * 중국 구매대행 셀러 · 월매출 1억 · 최소 마진 30% — 새 사진(시바 가면 · 검정 후드) · 이름 ‘시바’ · 강사가 보낸 배너 문구(돈벌어 시바! · 늦긴 뭐가 늦어, 시바!)
 * 1) 두고클래스: 셀러훈 클래스(크리에이터 이름 셀러훈 · 또는 그 강사 계정) — 크리에이터 이름 · 사진 · 한 줄 소개 · 강사 소개 · 설명의 ‘셀러훈’ → ‘시바’
 *    · 첫 화면 배너 vb-seller 를 새 문구로 다시 켜요(자리 그대로) · 스토어 곳곳 남은 ‘셀러훈’ 글자(회원 태그 등)도 ‘시바’ · 예전 강사 키 ext:셀러훈 → ext:시바
 * 2) 두잉고: 그 강사 계정의 보이는 이름(displayName) · 브랜드 이름 · AI 조교 이름 · 로그인 화면 문구. 강사센터 로그인 아이디(name)는 그대로
 *    (사진은 같은 자리 파일 assets/home/sellerhoon-profile.webp 도 새 사진으로 바꿔서, 예전 주소가 남은 곳도 새 사진이에요) */
const SHIBA = { name: "시바", photo: "assets/home/shiba-profile.webp", tagline: "중국 구매대행 셀러 · 월매출 1억", field: "중국 구매대행 · 월매출 1억 · 마진 30%",
  hook: "늦긴 뭐가 늦어, 시바!",
  bio: "시바는 월매출 1억, 최소 마진 30%로 중국 구매대행을 하고 있는 현역 셀러예요. 타오바오 · 1688에서 팔릴 상품을 고르는 기준부터 스마트스토어 등록 · 배송 · CS까지, 매일 실제로 쓰는 방법을 강의로 정리했어요. 늦긴 뭐가 늦어요 — 당신의 새로운 시작을 응원합니다.",
  banner: { eyebrow: "NEW · 돈벌어 시바!", title: "늦긴 뭐가 늦어, 시바!\n중국 구매대행 월매출 1억", sub: "최소 마진 30% · 상품 찾기부터 첫 판매까지", color: ["#1d1500", "#f5b300"], on: true },
  login: "늦긴 뭐가 늦어,\n시바와 함께 시작해요" };
// 셀러훈(받침 있음) → 시바(받침 없음): 뒤에 붙은 조사도 같이 바꿔요 — 셀러훈과 → 시바와 · 셀러훈이 → 시바가 · 셀러훈은 → 시바는 …
const SELLER_RE = /셀러훈(이에요|이라는|이라고|이지만|으로|이랑|이나|이며|이고|이죠|이다|이야|은|이|과|을|아)?/g;
const SELLER_J = { "이에요": "예요", "이라는": "라는", "이라고": "라고", "이지만": "지만", "으로": "로", "이랑": "랑", "이나": "나", "이며": "며", "이고": "고", "이죠": "죠", "이다": "다", "이야": "야", "은": "는", "이": "가", "과": "와", "을": "를", "아": "야" };
const toShiba = (m, j) => "시바" + (j ? SELLER_J[j] : "");
function sellerToShiba(get, keys) {
  const writes = {}, result = {}, iids = new Set();
  keys("ins:").forEach((k) => { const x = get(k); if (isObj(x) && (x.displayName === "셀러훈" || x.name === "셀러훈")) iids.add(x.id || k.slice(4)); });
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.vod)) {
    const v = clone(meta.vod); let n = 0, pn = 0;
    (Array.isArray(v.products) ? v.products : []).forEach((p) => {
      if (!isObj(p) || !(/^셀러훈$/.test(String(p.creator || "").trim()) || (p.iid && iids.has(p.iid)))) return;
      pn++; if (p.iid) iids.add(p.iid);
      if (p.creator && p.creator !== SHIBA.name) { p.creator = SHIBA.name; n++; }
      if (!p.creatorPhoto || /sellerhoon-profile/.test(String(p.creatorPhoto))) { p.creatorPhoto = SHIBA.photo; n++; }
      if (p.tagline === "중국 구매대행 셀러") { p.tagline = SHIBA.tagline; n++; }
      if (p.hook === "재고 없이 시작하는 구매대행") { p.hook = SHIBA.hook; n++; }
      if (typeof p.creatorBio === "string" && /셀러훈은 중국 구매대행으로 직접 상품을 찾고 팔아 온 셀러예요/.test(p.creatorBio)) { p.creatorBio = SHIBA.bio; n++; }
      if (typeof p.pitch === "string" && /직접 판매해 온 셀러훈이/.test(p.pitch)) { p.pitch = p.pitch.replace("직접 판매해 온 셀러훈이", "월매출 1억 · 최소 마진 30%로 지금도 직접 판매하고 있는 시바가"); n++; }
    });
    // 예전 강사 키(두잉고 계정 없이 올린 클래스) ext:셀러훈 → ext:시바 — 스토어 노출 · 정산 비율 · 강사진 순서 (값은 그대로)
    const OK = "ext:셀러훈", NK = "ext:" + SHIBA.name;
    if (Array.isArray(v.insOff) && v.insOff.indexOf(OK) >= 0) { v.insOff = v.insOff.map((x) => (x === OK ? NK : x)); n++; }
    if (isObj(v.insRates) && v.insRates[OK] && !v.insRates[NK]) { v.insRates[NK] = v.insRates[OK]; delete v.insRates[OK]; n++; }
    (Array.isArray(v.homeRails) ? v.homeRails : []).forEach((r) => { if (isObj(r) && Array.isArray(r.picks) && r.picks.indexOf(OK) >= 0) { r.picks = r.picks.map((x) => (x === OK ? NK : x)); n++; } });
    // 첫 화면 배너: 새 문구로 다시 켜기 (자리 그대로 · 마스터가 이미 시바 문구로 고쳤으면 그대로)
    const b = (Array.isArray(v.banners) ? v.banners : []).find((x) => isObj(x) && x.id === "vb-seller");
    const bp = b && (Array.isArray(v.products) ? v.products : []).find((p) => isObj(p) && p.id === b.pid); // 배너 클래스가 있고 판매 중일 때만 켜요
    if (b && bp && bp.status === "on" && (b.eyebrow !== SHIBA.banner.eyebrow || b.on === false)) { Object.assign(b, clone(SHIBA.banner)); n++; result.banner = "새 문구로 켬"; }
    else result.banner = !b ? "배너 없음" : !bp || bp.status !== "on" ? "배너 클래스가 없거나 판매 중이 아님 (그대로)" : "이미 시바 문구 · 켜짐";
    n += renameWordDeep(v, SELLER_RE, toShiba);
    if (n) { writes.meta = Object.assign({}, meta, { vod: v }); }
    result.products = pn; result.vod = n;
  } else result.vod = "두고클래스 데이터 없음";
  let mn = 0;
  keys("vm:").forEach((k) => {
    const m = get(k); if (!isObj(m) || !Array.isArray(m.tags)) return;
    const tags = m.tags.map((t) => (typeof t === "string" ? t.replace(SELLER_RE, toShiba) : t)).filter((t, i, a) => a.indexOf(t) === i);
    if (tags.length !== m.tags.length || tags.some((t, i) => t !== m.tags[i])) { writes[k] = Object.assign({}, m, { tags }); mn++; }
  });
  result.members = mn;
  // 두잉고 강사 계정 · 콘텐츠 (로그인 아이디 name 은 그대로)
  iids.forEach((iid) => {
    const ik = "ins:" + iid, ins = get(ik);
    if (isObj(ins)) { let n = 0; if (ins.displayName !== SHIBA.name) { ins.displayName = SHIBA.name; n++; } if (isObj(ins.brand)) n += renameWordDeep(ins.brand, SELLER_RE, toShiba); if (n) writes[ik] = ins; }
    const ck = "content:" + iid, c = get(ck);
    if (isObj(c)) {
      let n = 0;
      if (isObj(c.brand)) {
        if (c.brand.loginHeadline === "셀러훈\n함께 시작해요") { c.brand.loginHeadline = SHIBA.login; n++; }
        if (!c.brand.field) { c.brand.field = SHIBA.field; n++; }
        if (!c.brand.photo || /sellerhoon-profile/.test(String(c.brand.photo))) { c.brand.photo = SHIBA.photo; n++; }
      }
      n += renameWordDeep(c, SELLER_RE, toShiba);
      if (n) writes[ck] = c;
    }
  });
  result.instructors = iids.size;
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 시바" }, result) };
  return { writes, result };
}

/* ---------- 시바 → 시바쌤 · 강사진 순서 (대표님 요청 2026-11-30) ----------
 * 1) 이름 ‘시바’ → ‘시바쌤’: 클래스 크리에이터 이름 · 강사 소개 · 상세 글 · 강사 계정 보이는 이름 · 브랜드 이름 · AI 조교 이름 · 로그인 화면 문구 · 회원 태그 · 예전 키 ext:시바
 *    조사도 같이 (시바가 → 시바쌤이 · 시바는 → 시바쌤은 · 시바와 → 시바쌤과 …). 구호 ‘돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바!’(뒤에 ! 가 붙은 시바)는 그대로.
 *    강사센터 로그인 아이디(name)는 그대로.
 * 2) 두고클래스 강사진(첫 화면 줄 · 강사진 메뉴): 시바쌤을 부알남 바로 앞으로 — 문대표 → choi → 갓농부 → 시바쌤 → 부알남
 *    (마스터 › 홈 꾸미기 강사진 순서와 같은 저장 homeRails teach.picks · 마스터가 이미 순서를 정했으면 시바쌤만 부알남 앞으로 옮겨요)
 * 3) 두잉고 소개 강사 카드: 문대표 → 초이 → 시바쌤 → 갓농부 → 부알남 (meta.vod.dgOrder · home.js · 목록에 없는 강사는 그 뒤에 원래 순서) */
const SSAM = "시바쌤";
const SHIBA_RE = /시바(?!쌤|!|견)(예요|지만|라는|라고|가|는|를|와|야|랑|로|나|며|고|죠|다)?/g;
const SHIBA_J = { "예요": "이에요", "지만": "이지만", "라는": "이라는", "라고": "이라고", "가": "이", "는": "은", "를": "을", "와": "과", "야": "", "랑": "이랑", "로": "으로", "나": "이나", "며": "이며", "고": "이고", "죠": "이죠", "다": "이다" };
const toSsam = (m, j) => SSAM + (j ? SHIBA_J[j] : "");
function shibaSsam(get, keys) {
  const writes = {}, result = {}, iids = new Set(), byName = {};
  keys("ins:").forEach((k) => {
    const x = get(k); if (!isObj(x)) return;
    const id = x.id || k.slice(4);
    if (x.displayName === "시바" || x.displayName === SSAM) iids.add(id);
    if (x.displayName && !byName[x.displayName]) byName[x.displayName] = id;
  });
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.vod)) {
    const v = clone(meta.vod), ps = Array.isArray(v.products) ? v.products : [];
    let n = 0, pn = 0;
    const mine = (p) => isObj(p) && ((p.iid && iids.has(p.iid)) || /^시바(쌤)?$/.test(String(p.creator || "").trim()));
    const pids = new Set();
    ps.forEach((p) => {
      if (!mine(p)) return;
      pn++; pids.add(p.id); if (p.iid) iids.add(p.iid);
      if (p.creator && p.creator !== SSAM) { p.creator = SSAM; n++; }
      n += renameWordDeep(p, SHIBA_RE, toSsam);
    });
    (Array.isArray(v.banners) ? v.banners : []).forEach((b) => { if (isObj(b) && pids.has(b.pid)) n += renameWordDeep(b, SHIBA_RE, toSsam); });
    if (isObj(v.crm)) n += renameWordDeep(v.crm, SHIBA_RE, toSsam); // 회원 태그 목록(‘시바 팬’ → ‘시바쌤 팬’ · 회원마다 붙은 태그와 같게)
    // 예전 강사 키 ext:시바 → ext:시바쌤 (두잉고 계정 없이 올린 클래스 — 스토어 노출 · 정산 비율 · 강사진 순서 · 값은 그대로)
    const OK = "ext:시바", NK = "ext:" + SSAM, swap = (a) => a.map((x) => (x === OK ? NK : x));
    if (Array.isArray(v.insOff) && v.insOff.indexOf(OK) >= 0) { v.insOff = swap(v.insOff); n++; }
    if (isObj(v.insRates) && v.insRates[OK] && !v.insRates[NK]) { v.insRates[NK] = v.insRates[OK]; delete v.insRates[OK]; n++; }
    (Array.isArray(v.homeRails) ? v.homeRails : []).forEach((r) => {
      if (!isObj(r)) return;
      if (Array.isArray(r.picks) && r.picks.indexOf(OK) >= 0) { r.picks = swap(r.picks); n++; }
      if (Array.isArray(r.hide) && r.hide.indexOf(OK) >= 0) { r.hide = swap(r.hide); n++; }
    });
    result.products = pn; result.rename = n;
    // 강사 키(스토어 vod.js tkey 와 같게: 강사 계정이 있으면 그 id, 없으면 ext:크리에이터 이름)
    const tkey = (p) => (p ? p.iid || (p.creator ? "ext:" + p.creator : "") : "");
    const sp = ps.find((p) => pids.has(p.id) && p.status === "on") || ps.find((p) => pids.has(p.id));
    const sk = tkey(sp), fk = byName["갓농부"] || "", lk = byName["부알남"] || "";
    const pkeys = new Set(ps.map(tkey).filter(Boolean));
    let ord = 0;
    if (sk) {
      // 2) 두고클래스 강사진 — 저장된 홈 섹션이 없으면 예전 기본 섹션을 그대로 펼쳐 저장(마스터 › 홈 꾸미기와 같게)
      const saved = Array.isArray(v.homeRails) ? v.homeRails.filter((r) => isObj(r) && r.k) : [];
      const rails = saved.length ? saved : STORE_RAIL_KEYS.map((k) => ({ k, on: true }));
      let r = rails.find((x) => x.k === "teach");
      if (!r) { r = { k: "teach", on: true }; rails.push(r); }
      const old = Array.isArray(r.picks) ? r.picks.slice() : [];
      let pk;
      if (!old.length) pk = ["moon", "choi", fk, sk, lk].filter((k) => k && pkeys.has(k));
      else { pk = old.filter((k) => k !== sk); const li = lk ? pk.indexOf(lk) : -1; if (li >= 0) pk.splice(li, 0, sk); else pk.push(sk); }
      if (JSON.stringify(pk) !== JSON.stringify(old)) { r.picks = pk; v.homeRails = rails; ord++; result.store = pk.join(" → "); } else result.store = "이미 이렇게 (그대로)";
      // 3) 두잉고 소개 강사 카드
      const dg = ["moon", "choi", sk, fk, lk].filter(Boolean);
      if (JSON.stringify(v.dgOrder || null) !== JSON.stringify(dg)) { v.dgOrder = dg; ord++; result.doinggo = dg.join(" → "); } else result.doinggo = "이미 이렇게 (그대로)";
    } else result.order = "시바쌤 클래스 없음 (순서 그대로)";
    if (n || ord) writes.meta = Object.assign({}, meta, { vod: v });
  } else result.vod = "두고클래스 데이터 없음";
  let mn = 0;
  keys("vm:").forEach((k) => {
    const m = get(k); if (!isObj(m) || !Array.isArray(m.tags)) return;
    const tags = m.tags.map((t) => (typeof t === "string" ? t.replace(SHIBA_RE, toSsam) : t)).filter((t, i, a) => a.indexOf(t) === i);
    if (tags.length !== m.tags.length || tags.some((t, i) => t !== m.tags[i])) { writes[k] = Object.assign({}, m, { tags }); mn++; }
  });
  result.members = mn;
  // 두잉고 강사 계정 · 콘텐츠 (로그인 아이디 name 은 그대로)
  iids.forEach((iid) => {
    const ik = "ins:" + iid, ins = get(ik);
    if (isObj(ins)) { let n = 0; if (ins.displayName !== SSAM) { ins.displayName = SSAM; n++; } if (isObj(ins.brand)) n += renameWordDeep(ins.brand, SHIBA_RE, toSsam); if (n) writes[ik] = ins; }
    const ck = "content:" + iid, c = get(ck);
    if (isObj(c) && renameWordDeep(c, SHIBA_RE, toSsam)) writes[ck] = c;
  });
  result.instructors = iids.size;
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 시바쌤 · 이 순서" }, result) };
  return { writes, result };
}

/* ---------- 시바쌤 소개 문구: ‘월매출 1억’ 빼기 (대표님 요청 2026-11-30) ----------
 * ‘월매출 1억’ 이야기는 지우고 → 마진 40% 이상 제품을 빠르게 소싱하는 방법 · 아무도 모르는 소싱 비법 · 중국 구매대행 초보 입문 코스는 무조건 시바쌤
 * (최소 마진 30% → 마진 40% 이상으로 맞춤) · 바꾸는 곳: 클래스 한 줄 소개(강사진 카드 · 두잉고 카드) · 강사 소개 · 상세 글 · 첫 화면 배너 제목 · 아래 글 · 두잉고 브랜드 분야
 * 예전 문구(월매출 1억 · 마진 30%)가 남아 있을 때만 바꿔요 — 마스터가 직접 고친 글은 그대로 · 구호 ‘돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바!’도 그대로 */
const SSAM_COPY = {
  tagline: "중국 구매대행 셀러 · 마진 40% 이상 소싱",
  field: "중국 구매대행 · 마진 40% 이상 소싱 · 초보 입문",
  bio: "시바쌤은 마진 40% 이상 나는 제품을 빠르게 찾아내는 현역 중국 구매대행 셀러예요. 아무도 모르는 소싱 비법부터 타오바오 · 1688에서 팔릴 상품을 고르는 기준, 스마트스토어 등록 · 배송 · CS까지 매일 실제로 쓰는 방법을 강의로 정리했어요. 중국 구매대행 초보 입문 코스는 무조건 시바쌤! 늦긴 뭐가 늦어요 — 당신의 새로운 시작을 응원합니다.",
  pitchFrom: /중국 구매대행으로 월매출 1억 · 최소 마진 30%로 지금도 직접 판매하고 있는 시바(쌤이|가), 상품 찾기부터/,
  pitchTo: "지금도 중국 구매대행으로 직접 판매하고 있는 시바쌤이, 마진 40% 이상 제품을 빠르게 소싱하는 방법과 아무도 모르는 소싱 비법, 상품 찾기부터",
  title: "늦긴 뭐가 늦어, 시바!\n초보 입문은 무조건 시바쌤",
  sub: "마진 40% 이상 빠른 소싱법 · 아무도 모르는 소싱 비법"
};
const OLD_COPY = /월매출 ?1억|마진 ?30 ?%/;
function shibaCopy(get, keys) {
  const writes = {}, result = {}, iids = new Set();
  keys("ins:").forEach((k) => { const x = get(k); if (isObj(x) && (x.displayName === SSAM || x.displayName === "시바")) iids.add(x.id || k.slice(4)); });
  const meta = get("meta");
  const left = []; // 바꾼 뒤에도 남은 예전 문구 (마스터가 고친 글 등 — 결과에 어디인지만)
  const scan = (o, path) => { if (typeof o === "string") { if (OLD_COPY.test(o)) left.push(path); return; } if (o && typeof o === "object") Object.keys(o).forEach((k) => scan(o[k], path + "." + k)); };
  if (isObj(meta) && isObj(meta.vod)) {
    const v = clone(meta.vod), ps = Array.isArray(v.products) ? v.products : [], pids = new Set(), ch = [];
    ps.forEach((p) => {
      if (!isObj(p) || !((p.iid && iids.has(p.iid)) || /^시바(쌤)?$/.test(String(p.creator || "").trim()))) return;
      pids.add(p.id);
      if (typeof p.tagline === "string" && OLD_COPY.test(p.tagline)) { p.tagline = SSAM_COPY.tagline; ch.push(p.id + " 한 줄 소개"); }
      if (typeof p.creatorBio === "string" && OLD_COPY.test(p.creatorBio)) { p.creatorBio = SSAM_COPY.bio; ch.push(p.id + " 강사 소개"); }
      if (typeof p.pitch === "string" && SSAM_COPY.pitchFrom.test(p.pitch)) { p.pitch = p.pitch.replace(SSAM_COPY.pitchFrom, SSAM_COPY.pitchTo); ch.push(p.id + " 상세 글"); }
      scan(p, p.id);
    });
    (Array.isArray(v.banners) ? v.banners : []).forEach((b) => {
      if (!isObj(b) || !pids.has(b.pid)) return;
      if (typeof b.title === "string" && OLD_COPY.test(b.title)) { b.title = SSAM_COPY.title; ch.push("배너 제목"); }
      if (typeof b.sub === "string" && OLD_COPY.test(b.sub)) { b.sub = SSAM_COPY.sub; ch.push("배너 아래 글"); }
      scan(b, "배너 " + b.id);
    });
    if (ch.length) writes.meta = Object.assign({}, meta, { vod: v });
    result.vod = ch.length ? ch.join(" · ") : "바꿀 것 없음";
  } else result.vod = "두고클래스 데이터 없음";
  iids.forEach((iid) => {
    const ck = "content:" + iid, c = get(ck);
    if (!isObj(c) || !isObj(c.brand)) return;
    if (typeof c.brand.field === "string" && OLD_COPY.test(c.brand.field)) { c.brand.field = SSAM_COPY.field; writes[ck] = c; result.brand = "분야 바꿈"; }
    scan(c.brand, "브랜드");
  });
  result.instructors = iids.size;
  if (left.length) result.left = left;
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 새 문구" }, result) };
  return { writes, result };
}

/* ---------- 갓농부 ‘월매출 10억’ → ‘월매출 2억’ (대표님 요청 2026-11-30 · 허위 · 과장 광고가 되지 않게) ----------
 * 갓농부 클래스(강사 계정 farmer · 또는 크리에이터 이름 갓농부)의 모든 글(제목 · 썸네일 글 · 한 줄 소개 · 상세 글 · 강사 소개 · 무료 LIVE)
 * · 그 클래스 첫 화면 배너 · 두잉고 브랜드(강의 분야 등) · 강사 계정 브랜드 · 결제 가격표 상품 이름 · 주문에 남은 상품 이름(그 클래스 것만)
 * ‘월매출 10억’(띄어쓰기가 달라도) → ‘월매출 2억’. 다른 강사 글은 건드리지 않아요 · 바꾼 뒤에도 ‘10억’이 남은 곳은 결과에 어디인지만 */
const FARM_RE = /(월\s?매출\s?)10\s?억/g;
const toFarm2 = (m, a) => a + "2억";
function farmer2eok(get, keys) {
  const writes = {}, result = {}, iids = new Set(["farmer"]), pids = new Set(), left = [];
  keys("ins:").forEach((k) => { const x = get(k); if (isObj(x) && x.displayName === "갓농부") iids.add(x.id || k.slice(4)); });
  const scan = (o, path) => { if (typeof o === "string") { if (/10\s?억/.test(o)) left.push(path); return; } if (o && typeof o === "object") Object.keys(o).forEach((k) => { if (k !== "data" && k !== "photo") scan(o[k], path + "." + k); }); };
  const meta = get("meta");
  if (isObj(meta) && isObj(meta.vod)) {
    const v = clone(meta.vod); let n = 0;
    (Array.isArray(v.products) ? v.products : []).forEach((p) => {
      if (!isObj(p) || !((p.iid && iids.has(p.iid)) || String(p.creator || "").trim() === "갓농부")) return;
      pids.add(p.id); n += renameWordDeep(p, FARM_RE, toFarm2); scan(p, p.id);
    });
    (Array.isArray(v.banners) ? v.banners : []).forEach((b) => { if (isObj(b) && pids.has(b.pid)) { n += renameWordDeep(b, FARM_RE, toFarm2); scan(b, "배너 " + b.id); } });
    if (n) writes.meta = Object.assign({}, meta, { vod: v });
    result.vod = n; result.products = pids.size;
  } else result.vod = "두고클래스 데이터 없음";
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    let n = 0;
    const list = cat.products.map((p) => { if (!isObj(p) || !pids.has(p.id) || typeof p.title !== "string") return p; const t = p.title.replace(FARM_RE, toFarm2); if (t === p.title) return p; n++; return Object.assign({}, p, { title: t }); });
    if (n) { writes.vcat = Object.assign({}, cat, { products: list }); result.vcat = n; }
  }
  let on = 0;
  keys("vo:").forEach((k) => {
    const o = get(k);
    if (!isObj(o) || !pids.has(o.pid) || typeof o.title !== "string") return;
    const t = o.title.replace(FARM_RE, toFarm2);
    if (t !== o.title) { writes[k] = Object.assign({}, o, { title: t }); on++; }
  });
  result.orders = on;
  iids.forEach((iid) => {
    const ik = "ins:" + iid, ins = get(ik);
    if (isObj(ins) && isObj(ins.brand) && renameWordDeep(ins.brand, FARM_RE, toFarm2)) { writes[ik] = ins; result.ins = (result.ins || 0) + 1; }
    const ck = "content:" + iid, c = get(ck);
    if (isObj(c)) { if (renameWordDeep(c, FARM_RE, toFarm2)) { writes[ck] = c; result.content = (result.content || 0) + 1; } scan(c.brand, "브랜드 " + iid); }
  });
  if (left.length) result.left = left;
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 2억 (바꿀 것 없음)" }, result) };
  return { writes, result };
}

/* ---------- 두고클래스 첫 화면 BEST(가장 많이 듣는 클래스) 1번 자리 → 시바쌤 클래스 (대표님 요청 2026-11-30) ----------
 * 지금 고정 순서(v3 → v4 → v8) 앞에 시바쌤 클래스(v14)를 넣어요 — v14 → v3 → v4 → v8. 마스터가 BEST 에서 뺀(hide) 목록에 있으면 빼고 넣어요.
 * 시바쌤 클래스가 없거나 판매 중이 아니면 그대로 (마스터 › 홈 꾸미기와 같은 저장 homeRails best) */
function bestShiba(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), ps = Array.isArray(v.products) ? v.products.filter(isObj) : [];
  const sp = ps.find((p) => p.id === "v14" && /^시바(쌤)?$/.test(String(p.creator || "").trim())) || ps.find((p) => /^시바(쌤)?$/.test(String(p.creator || "").trim()) && p.status === "on");
  if (!sp || sp.status !== "on") return { writes: {}, result: { skipped: "시바쌤 클래스가 없거나 판매 중이 아님 (그대로)" } };
  const has = (id) => ps.some((p) => p.id === id);
  const saved = Array.isArray(v.homeRails) ? v.homeRails.filter((r) => isObj(r) && r.k) : [];
  const rails = saved.length ? saved : STORE_RAIL_KEYS.map((k) => ({ k, on: true }));
  let r = rails.find((x) => x.k === "best");
  if (!r) { r = { k: "best", on: true }; rails.push(r); }
  const cur = r.mode === "pin" && Array.isArray(r.picks) && r.picks.length ? r.picks.slice() : STORE_PINS.best.filter(has);
  const want = [sp.id].concat(cur.filter((x) => x !== sp.id));
  const hid = Array.isArray(r.hide) ? r.hide : [];
  if (r.mode === "pin" && JSON.stringify(r.picks || []) === JSON.stringify(want) && hid.indexOf(sp.id) < 0) return { writes: {}, result: { skipped: "이미 " + want.join(" → ") } };
  r.mode = "pin"; r.picks = want; r.hide = hid.filter((x) => x !== sp.id);
  v.homeRails = rails;
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { best: want.join(" → "), unhid: hid.indexOf(sp.id) >= 0 } };
}

/* ---------- 부알남 클래스(v4) → ‘블로그 수익화 입문’ (대표님 요청 2026-11-30 · 강사님 강의 자료 그대로) ----------
 * 상세 페이지 문구 · 커리큘럼(오프닝 · 정규 41강 · 클로징 = 43강 · 영상은 강사센터에서 올려요) · 자주 묻는 질문 · 강사 소개 · 코멘트
 * · 수강권 6개월 590,000원 · 12개월 790,000원(할인 없음) — 결제 가격표(vcat)의 이름 · 가격 · 수강권도 같이 맞춰요 (서버가 이 표로 결제 금액을 다시 계산해요)
 * · v4 로 이어지는 무료 LIVE(fl-logic)가 예전 ‘상세페이지’ 제목 그대로면 블로그 주제로 · 두잉고 브랜드 강의 분야가 비어 있으면 채워요
 * 이미 블로그 커리큘럼(v4b-)이면 그대로 (마스터가 고친 글을 덮지 않아요) */
const BUAL_KEYS = ["title", "sub", "thumbText", "hook", "tagline", "headline", "level", "cat", "badges", "pains", "pitch", "tags", "before", "after", "who", "learn", "intro", "comment", "creatorBio", "faq", "price", "sale", "saleEnd", "plans", "curriculum"];
function bualBlog(get) {
  const { BUAL_BLOG: B, BUAL_FREE: F, BUAL_FIELD } = require("./bualblog");
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), ps = Array.isArray(v.products) ? v.products : [], result = {}, writes = {};
  const p = ps.find((x) => isObj(x) && x.id === "v4");
  if (!p) return { writes: {}, result: { skipped: "v4 클래스 없음" } };
  if (p.iid !== "logic" && String(p.creator || "").trim() !== "부알남") return { writes: {}, result: { skipped: "v4 가 부알남 클래스가 아님 (그대로)" } };
  const done = (p.curriculum || []).some((c) => isObj(c) && /^v4b-/.test(String(c.id || "")));
  if (done) result.v4 = "이미 블로그 수익화 입문 (그대로)";
  else { BUAL_KEYS.forEach((k) => { p[k] = clone(B[k]); }); result.v4 = "블로그 수익화 입문 · " + B.curriculum.reduce((a, c) => a + c.lessons.length, 0) + "강 · 6개월 " + B.plans[180].price + " · 12개월 " + B.plans[365].price; }
  const f = ps.find((x) => isObj(x) && x.id === "fl-logic"), freeCh = !!f && f.title === F.oldTitle;
  if (freeCh) { ["title", "sub", "thumbText", "tagline", "headline", "learn", "who"].forEach((k) => { f[k] = clone(F[k]); }); result.free = "무료 LIVE 블로그 주제로"; }
  else result.free = f ? "그대로 (이미 바뀌었거나 마스터가 고침)" : "없음";
  if (!done || freeCh) writes.meta = Object.assign({}, meta, { vod: v });
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    let n = 0;
    const list = cat.products.map((x) => {
      if (!isObj(x)) return x;
      if (x.id === "v4" && !done) { n++; return Object.assign({}, x, { title: B.title, price: B.price, sale: B.sale, saleEnd: B.saleEnd, plans: clone(B.plans) }); }
      if (x.id === "fl-logic" && f && x.title !== f.title) { n++; return Object.assign({}, x, { title: f.title }); }
      return x;
    });
    if (n) { writes.vcat = Object.assign({}, cat, { products: list }); result.vcat = n; }
  }
  const ck = "content:" + (p.iid || "logic"), c = get(ck);
  if (isObj(c) && isObj(c.brand) && !c.brand.field) { c.brand.field = BUAL_FIELD; writes[ck] = c; result.field = BUAL_FIELD; }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "이미 블로그 수익화 입문" }, result) };
  return { writes, result };
}

/* ---------- 첫 화면 배너 3D 꾸밈 켜기 (대표님 요청 2026-11-30 · 패스트캠퍼스 배너처럼 3D 화면 느낌) ----------
 * 강사 모집 배너(vb3 · 파트너스 링크) → recruit (어두운 무대 + 3D 크롬 DOOGO CLASS 로고 · 강사 모집)
 * 강사 배너 → 갓농부 farm(귤) · 시바쌤 parcel(택배 · 구매대행) · choi goods(AI 굿즈) — 배너의 클래스 강사로 골라요
 * 마스터가 이미 3D 꾸밈을 정한 배너는 그대로 (마스터 › 첫 화면 배너 › ‘3D 꾸밈’에서 끄거나 바꿔요 · 화면 그림은 vod.js HERO_ART) */
const HERO_ART_BY = { farmer: "farm", "갓농부": "farm", "시바쌤": "parcel", "시바": "parcel", choi: "goods" }; // (2027-01-01) 가상 강사 이름 칸은 뺐어요 — 강사 계정 choi 로 골라요
function heroArt3d(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.banners)) return { writes: {}, result: { skipped: "첫 화면 배너 없음" } };
  const v = clone(meta.vod), ps = Array.isArray(v.products) ? v.products.filter(isObj) : [], set = [];
  v.banners.forEach((b) => {
    if (!isObj(b) || b.kind === "img" || b.art != null && b.art !== "") return;
    let art = "";
    if (b.id === "vb3" || /#\/vod\/(partners|recruit)/.test(String(b.href || ""))) art = "recruit";
    else if (b.pid) { const p = ps.find((x) => x.id === b.pid); if (p) art = HERO_ART_BY[String(p.creator || "").trim()] || HERO_ART_BY[p.iid] || ""; }
    if (art) { b.art = art; set.push(b.id + " → " + art); }
  });
  if (!set.length) return { writes: {}, result: { skipped: "바꿀 배너 없음 (이미 정했거나 해당 배너 없음)" } };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { set } };
}

/* ---------- 갓농부 전자책 『농산물 상세페이지 문장 템플릿 100』(v11) 판매 중지 · 숨김 (대표님 요청 2026-12-01) ----------
 * 스토어 데이터(meta.vod.products)의 판매 상태를 숨김(hidden)으로 — 마스터 › DOOGO CLASS › VOD 클래스 관리 › 판매 상태 ‘숨김’과 같아요.
 * 홈(전자책 · 새로 올라온 · 분야별) · 목록 · 검색 · 강사 페이지에서 빠지고, 상세 주소는 ‘판매 중인 클래스가 아니에요’ ·
 * 결제 가격표(vcat)도 hidden 으로 바꿔 서버가 결제를 받지 않아요. 지우지 않아요: 이미 산 회원은 마이페이지 › 전자책에서 그대로 내려받아요.
 * 갓농부(farmer) 전자책일 때만 · 이미 숨김이면 그대로. 되돌리기: 같은 메뉴에서 판매 상태를 ‘판매 중’으로 (저장하면 가격표도 다시 올라가요) */
function farmerEbookOff(get) {
  const ID = "v11", meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const mine = (x) => isObj(x) && x.id === ID && x.iid === "farmer" && x.type === "ebook";
  const p = meta.vod.products.find(mine), writes = {}, result = {};
  if (!p) result.store = "갓농부 전자책 없음 (그대로)";
  else if (p.status === "hidden") result.store = "이미 숨김 (그대로)";
  else {
    result.store = (p.status || "on") + " → hidden";
    writes.meta = Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { products: meta.vod.products.map((x) => (mine(x) ? Object.assign({}, x, { status: "hidden" }) : x)) }) });
  }
  const cat = get("vcat");
  if (p && isObj(cat) && Array.isArray(cat.products)) {
    const c = cat.products.find((x) => isObj(x) && x.id === ID);
    if (c && c.status !== "hidden") { writes.vcat = Object.assign({}, cat, { products: cat.products.map((x) => (isObj(x) && x.id === ID ? Object.assign({}, x, { status: "hidden" }) : x)) }); result.vcat = "결제 막음"; }
    else result.vcat = c ? "이미 막힘 (그대로)" : "가격표에 없음";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* ---------- 가상계좌는 전자책 · 종이책만 (대표님 요청 2026-12-03) ----------
 * 토스 가상계좌 심사가 VOD · 웨비나(LIVE) · 무료 강의 같은 강의 판매에는 나오지 않아요 → 결제수단 설정(settings.payOff · 끈 수단 목록)에서
 * VOD · LIVE · 오프라인은 가상계좌(vbank) 끄기 · 전자책 · 종이책은 켜기. 다른 수단(카드 · 간편결제 등)에 해 둔 설정은 그대로.
 * (처음엔 종이책만이었다가 같은 날 ‘전자책 · 종이책은 무조건 가상계좌’로 바뀜 — 지금은 shared/price.js VBANK_ON 이 저장값과 상관없이 고정해요.
 *  이 작업은 저장값도 같게 맞춰 두는 정리용 · 설정이 없으면 코드 기본값이 이미 같아요.)
 * 스토어 데이터(meta.vod.settings)와 결제 가격표(vcat.settings · 서버가 결제 준비 때 읽어요) 둘 다 */
const VB_OFF = ["vod", "live", "offline"], VB_ON = ["ebook", "book"];
function vbankFix(po) {
  if (!isObj(po)) return null;
  const out = Object.assign({}, po); let ch = false;
  VB_OFF.forEach((t) => { const a = Array.isArray(po[t]) ? po[t].slice() : []; if (a.indexOf("vbank") < 0) { a.push("vbank"); ch = true; } out[t] = a; });
  VB_ON.forEach((t) => { const b = Array.isArray(po[t]) ? po[t] : []; if (b.indexOf("vbank") >= 0) { out[t] = b.filter((k) => k !== "vbank"); ch = true; } else if (!Array.isArray(po[t])) out[t] = []; });
  return ch ? out : null;
}
function vbankBookOnly(get) {
  const meta = get("meta"), cat = get("vcat"), writes = {}, result = {};
  const ms = isObj(meta) && isObj(meta.vod) && isObj(meta.vod.settings) ? meta.vod.settings : null;
  const m2 = ms ? vbankFix(ms.payOff) : null;
  if (m2) { writes.meta = Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { settings: Object.assign({}, ms, { payOff: m2 }) }) }); result.store = "결제수단 설정 → 가상계좌는 전자책 · 종이책만"; }
  else result.store = ms && isObj(ms.payOff) ? "이미 전자책 · 종이책만 (그대로)" : "저장된 설정 없음 (기본값이 전자책 · 종이책만)";
  const cs = isObj(cat) && isObj(cat.settings) ? cat.settings : null;
  const c2 = cs ? vbankFix(cs.payOff) : null;
  if (c2) { writes.vcat = Object.assign({}, cat, { settings: Object.assign({}, cs, { payOff: c2 }) }); result.vcat = "결제 가격표 설정 → 가상계좌는 전자책 · 종이책만"; }
  else result.vcat = cs && isObj(cs.payOff) ? "이미 전자책 · 종이책만 (그대로)" : "저장된 설정 없음 (기본값이 전자책 · 종이책만)";
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* 라이브 커머스 클래스 사진 (처음 사진 · 2026-12-03 바꾼 사진) — 새 클래스인지 알아보는 데 써요 */
const LIVE_PH = /^assets\/home\/live-(profile|hero)\.webp$/;
/* ---------- 라이브 커머스 강사 사진 바꾸기 · 두잉고 카드 순서 (대표님 요청 2026-12-03) ----------
 * 1) 썸네일 · 상세 · 공유 그림(creatorPhoto): 흑백 앉은 사진을 컬러로 바꾼 assets/home/live-hero.webp — 처음 사진(live-profile.webp)일 때만 (마스터가 새로 올렸으면 그대로)
 * 2) 강사진 · 두잉고 소개 카드(teachPhoto · 새 칸): 흰 니트 사진 assets/home/live-teach.webp — 비어 있을 때만
 * 3) 두잉고 소개 강사 카드 순서(meta.vod.dgOrder): 이 강사(ext:크리에이터 이름)를 문대표 바로 오른쪽 — 저장된 순서가 없으면 [문대표, 이 강사] (나머지는 원래 순서)
 * 강사 이름은 저장소에 적지 않아요: 스토어 데이터의 클래스 크리에이터 이름을 그대로 써요 */
function livePhotos(get) {
  const ID = "v15", meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const mine = (x) => isObj(x) && x.id === ID && (LIVE_PH.test(String(x.creatorPhoto || "")) || x.teachPhoto === "assets/home/live-teach.webp");
  const p = meta.vod.products.find(mine);
  if (!p) return { writes: {}, result: { skipped: "라이브 커머스 클래스 없음" } };
  const result = {}, patch = {};
  if (p.creatorPhoto === "assets/home/live-profile.webp") { patch.creatorPhoto = "assets/home/live-hero.webp"; result.thumb = "썸네일 · 상세 사진 → live-hero.webp"; }
  else result.thumb = "그대로 (" + (p.creatorPhoto === "assets/home/live-hero.webp" ? "이미 바뀜" : "마스터가 바꾼 사진") + ")";
  if (!p.teachPhoto) { patch.teachPhoto = "assets/home/live-teach.webp"; result.teach = "강사진 · 두잉고 카드 사진 → live-teach.webp"; }
  else result.teach = "그대로 (이미 있음)";
  const key = p.iid || (p.creator ? "ext:" + p.creator : "");
  let ord = Array.isArray(meta.vod.dgOrder) ? meta.vod.dgOrder.filter((k) => typeof k === "string") : [];
  const before = ord.join(",");
  if (key) {
    ord = ord.filter((k) => k !== key);
    if (!ord.length) ord = ["moon", key];
    else { const i = ord.indexOf("moon"); ord.splice(i < 0 ? 0 : i + 1, 0, key); }
  }
  const ordChanged = !!key && ord.join(",") !== before;
  result.dgOrder = ordChanged ? "문대표 바로 오른쪽 (" + ord.indexOf(key) + "번째 자리 · 0부터)" : "그대로";
  if (!Object.keys(patch).length && !ordChanged) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  const vod = Object.assign({}, meta.vod, { products: meta.vod.products.map((x) => (mine(x) ? Object.assign({}, x, patch) : x)) });
  if (ordChanged) vod.dgOrder = ord;
  return { writes: { meta: Object.assign({}, meta, { vod }) }, result };
}

/* ---------- 라이브 커머스 클래스(v15) ‘오픈 예정’으로 (대표님 요청 2026-12-02) ----------
 * 영상을 올리기 전이라 판매 상태를 판매 중(on) → 오픈 예정(soon) — 마스터 › DOOGO CLASS › VOD 클래스 관리 › 판매 상태 ‘오픈 예정’과 같아요.
 * 스토어(홈 · 목록 · 상세 · 강사진)에는 그대로 보이고 ‘오픈 예정’ 표시 · 오픈 알림 신청만 · 결제 가격표(vcat)도 soon 이라 서버가 결제를 받지 않아요.
 * 판매 중일 때만 바꿔요 (마스터가 이미 숨김 · 오픈 예정으로 바꿨으면 그대로) · 새 클래스(사진 assets/home/live-profile.webp)일 때만.
 * 되돌리기(영상을 다 올린 뒤): 같은 메뉴에서 판매 상태를 ‘판매 중’으로 — 저장하면 가격표도 다시 올라가요 */
function liveSoon(get) {
  const ID = "v15", meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const mine = (x) => isObj(x) && x.id === ID && LIVE_PH.test(String(x.creatorPhoto || ""));
  const p = meta.vod.products.find(mine), writes = {}, result = {};
  if (!p) return { writes: {}, result: { skipped: "라이브 커머스 클래스 없음" } };
  const st = p.status || "on";
  if (st !== "on") result.store = "판매 중이 아니에요 (" + st + " · 그대로)";
  else {
    result.store = "on → soon (오픈 예정)";
    writes.meta = Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { products: meta.vod.products.map((x) => (mine(x) ? Object.assign({}, x, { status: "soon" }) : x)) }) });
  }
  const cat = get("vcat");
  if (st === "on" && isObj(cat) && Array.isArray(cat.products)) {
    const c = cat.products.find((x) => isObj(x) && x.id === ID);
    if (c && (c.status || "on") === "on") { writes.vcat = Object.assign({}, cat, { products: cat.products.map((x) => (isObj(x) && x.id === ID ? Object.assign({}, x, { status: "soon" }) : x)) }); result.vcat = "결제 막음 (오픈 예정)"; }
    else result.vcat = c ? "이미 막힘 (그대로)" : "가격표에 없음";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/** 제휴 혜택 ‘링크모음’ (2026-12-02 대표님 요청): 강의 중 일반 사이트로 빠르게 이동하는 링크 탭 — 문대표 저장 목록에 예시 2개(네이버 · 구글 뉴질랜드)
 *  링크모음(group links)이 하나라도 있으면 그대로 · 저장 목록이 없으면(기본 구성) 처음 데이터에 이미 들어 있어요 */
const MOON_LINKS = [
  { id: "pt-l-naver", group: "links", icon: "globe", color: "#03c75a", title: "네이버", url: "https://www.naver.com" },
  { id: "pt-l-google", group: "links", icon: "globe", color: "#0a5de2", title: "구글 뉴질랜드", url: "https://www.google.co.nz" }
];
function moonLinks(get) {
  const k = "content:moon", c = get(k);
  if (!isObj(c)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  if (!Array.isArray(c.partners)) return { writes: {}, result: { skipped: "기본 구성 사용 중 (처음 데이터에 링크모음이 들어 있어요)" } };
  if (c.partners.some((x) => isObj(x) && x.group === "links")) return { writes: {}, result: { skipped: "링크모음이 이미 있어요" } };
  const ids = new Set(c.partners.map((x) => isObj(x) && x.id));
  const add = MOON_LINKS.filter((x) => !ids.has(x.id)).map((x) => Object.assign({}, x));
  if (!add.length) return { writes: {}, result: { skipped: "같은 id 가 이미 있어요" } };
  return { writes: { [k]: Object.assign({}, c, { partners: c.partners.concat(add) }) }, result: { added: add.map((x) => x.title + " " + x.url) } };
}
/* ---------- 새 강사(라이브 커머스) · 새 클래스 v15 ‘생초보도 가능한 라이브 커머스 수익화’ (대표님 요청 2026-12-01) ----------
 * 강사 이름은 저장소에 적지 않아요 — Vercel 환경 변수 DC_LC_CREATOR 가 있어야 돌아요 (없으면 ‘아직 차례 아님’ · 넣고 다시 배포하면 그때 한 번)
 * 1) 스토어 데이터: 클래스 v15 추가 (api/_lib/livecls.js · 크리에이터 이름 · 강사 소개 속 이름 · 사진 assets/home/live-profile.webp · NEW · 쇼핑몰 · 커머스)
 *    같은 id 가 이미 있으면 그대로 (마스터가 고친 글을 덮지 않아요)
 * 2) 강사진 순서(마스터 › 홈 꾸미기 강사진 · homeRails teach.picks): 문대표 바로 오른쪽 — 순서 저장이 없으면 [문대표, 새 강사]
 * 3) 새로 올라온 클래스(new): 고정 순서(pin)가 있으면 맨 앞에 v15 (자동 순서면 올린 날짜가 가장 최근이라 저절로 맨 앞)
 * 4) 결제 가격표(vcat): v15 줄 — 6개월 690,000 · 12개월 990,000 · 코칭권 5회 150,000 (코칭권은 강사센터 계정을 연결하면 팔려요: 마스터 › VOD 강사 등록에서 이 크리에이터 체크)
 * 강사 스토어 숨김 목록(insOff)에 같은 키가 있으면 빼요 */
function liveCommerce(get, keys, ctx, env) {
  // 세 번째 칸은 배포 작업 도구(ctx)예요 — 이름은 환경 변수(process.env)에서만 읽어요 (네 번째 칸은 시험용)
  // 첫 배포(2026-12-01)는 ctx 를 환경 변수로 잘못 읽어 건너뛰고 기록돼서 → 작업 id 를 새로 (2026-12-02)
  const LC = require("./livecls"), nm = LC.lcName(env);
  if (!nm) return { writes: {}, result: { skipped: "DC_LC_CREATOR 없음" }, retry: true };
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), result = {}, writes = {}, ID = LC.LIVE_CLASS.id;
  let n = 0, p = v.products.find((x) => isObj(x) && x.id === ID);
  if (p) result.product = p.title === LC.LIVE_CLASS.title ? "이미 있음 (그대로)" : ID + " 자리를 다른 클래스가 써요 (그대로)";
  else { p = LC.liveClass(nm); v.products.push(p); n++; result.product = "추가 · " + p.curriculum.reduce((a, c) => a + c.lessons.length, 0) + "강 · 6개월 " + p.plans[180].price + " · 12개월 " + p.plans[365].price; }
  if (p.title === LC.LIVE_CLASS.title) {
    const key = p.iid || "ext:" + String(p.creator || "").trim(); // 나중에 강사센터 계정으로 옮겼으면 계정 id
    const saved = Array.isArray(v.homeRails) ? v.homeRails.filter((r) => isObj(r) && r.k) : [];
    const rails = saved.length ? saved : STORE_RAIL_KEYS.map((k) => ({ k, on: true }));
    let t = rails.find((r) => r.k === "teach");
    if (!t) { t = { k: "teach", on: true }; rails.push(t); }
    const pk = (Array.isArray(t.picks) ? t.picks : []).filter((x) => typeof x === "string" && x && x !== key), mi = pk.indexOf("moon");
    const want = mi >= 0 ? pk.slice(0, mi + 1).concat([key], pk.slice(mi + 1)) : ["moon", key].concat(pk);
    if (JSON.stringify(want) !== JSON.stringify(t.picks || [])) { t.picks = want; n++; }
    result.teach = want.join(" → ");
    const r = rails.find((x) => x.k === "new");
    if (r && r.mode && r.mode !== "auto" && Array.isArray(r.picks) && r.picks[0] !== ID && (r.hide || []).indexOf(ID) < 0) { r.picks = [ID].concat(r.picks.filter((x) => x !== ID)); n++; result.fresh = "새로 올라온 맨 앞 (고정 순서)"; }
    else result.fresh = r && r.mode && r.mode !== "auto" ? "이미 맨 앞 (그대로)" : "자동 순서 · 가장 최근이라 맨 앞";
    v.homeRails = rails;
    if (Array.isArray(v.insOff) && v.insOff.indexOf(key) >= 0) { v.insOff = v.insOff.filter((x) => x !== key); n++; result.insOff = "숨김 목록에서 뺌"; }
  }
  if (n) writes.meta = Object.assign({}, meta, { vod: v });
  const cat = get("vcat"), P_KEYS = ["id", "title", "type", "status", "price", "sale", "saleEnd", "plans", "tiers", "accessDays", "eventAt", "eventMin", "seats", "next", "ebPrice", "ebDays", "coach", "tea", "dg", "iid", "share", "shipFee", "stock"];
  if (isObj(cat) && Array.isArray(cat.products) && !cat.products.some((x) => isObj(x) && x.id === ID) && p.title === LC.LIVE_CLASS.title) {
    const row = {}; P_KEYS.forEach((k) => { if (p[k] !== undefined) row[k] = clone(p[k]); }); row.dg = false;
    writes.vcat = Object.assign({}, cat, { products: cat.products.concat([row]) }); result.vcat = "결제 가격표에 추가";
  } else result.vcat = isObj(cat) ? "이미 있음 (그대로)" : "가격표 없음";
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* ---------- 문대표 강사진 카드 문구 (대표님 요청 2026-12-09) ----------
 * 스토어 강사진 카드(홈 강사진 줄 · 강사진 페이지 · 강사 페이지 · 검색 — vod.js teacherList) 윗줄 = 클래스 ‘강사 한 줄 소개’(tagline) · 아랫줄 = 클래스 칸 field(없으면 분야 이름)
 * 지금 스토어에 보이는 문대표 상품은 종이책 b1 하나(강의는 숨김 · 책만 showOff)라 카드가 ‘두고홀딩스 대표 · 청춘미디어’ / ‘부업 · 창업’(분야 이름)
 * → 윗줄: 한 줄 소개가 예전 글 그대로인 문대표 상품만 ‘두고홀딩스 총괄 대표이사’ (마스터가 고친 한 줄은 그대로 · 다른 클래스의 ‘뉴질랜드 건기식 브랜드 대표’도 그대로)
 * → 아랫줄: field 가 비어 있는 문대표 상품 모두 ‘브랜딩 · 해외 건기식’ (나중에 강의를 다시 보여도 아랫줄은 같게 · field 는 강사진 카드 · 검색에만 써요) */
const MOON_CARD = { from: "두고홀딩스 대표 · 청춘미디어", tagline: "두고홀딩스 총괄 대표이사", field: "브랜딩 · 해외 건기식" };
function moonCard(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), tag = [], fld = [];
  v.products.forEach((p) => {
    if (!isObj(p) || p.iid !== "moon") return;
    if (p.tagline === MOON_CARD.from) { p.tagline = MOON_CARD.tagline; tag.push(p.id); }
    if (!String(p.field || "").trim()) { p.field = MOON_CARD.field; fld.push(p.id); }
  });
  if (!tag.length && !fld.length) return { writes: {}, result: { skipped: "바꿀 것 없음" } };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { tagline: tag.join(", ") || "그대로", field: fld.join(", ") || "그대로" } };
}

/* ---------- 문대표 강사 페이지: 강사 경력 · 출연 영상 · 수강생 인터뷰 (대표님 요청 2026-12-10) ----------
 * 마스터 › 두고클래스 › ‘강사 소개’ 값(meta.vod.tprof.moon — 공개 데이터 · vod.js teacherView)을 처음 한 번 채워요
 * 경력 10줄(대표님이 준 글 그대로) · 출연 영상 3개 · 수강생 인터뷰 2개(영상만 — 수강생 이름 · 한마디는 마스터가 넣어요)
 * 주소의 시작 시각(&t=78s 등)은 그대로 두면 팝업에서 그때부터 재생돼요 (vod.js tpVid → tStart)
 * 영상 아래 글은 채널 이름(‘○○’ 채널 출연) — 유튜브 제목 속 매출 숫자는 우리 광고 문구로 옮기지 않아요(허위 · 과장 광고 조심) · 마스터에서 바로 고칠 수 있어요
 * 마스터가 이미 채운 칸(경력 · 출연 영상 · 수강생 인터뷰 — 칸마다)은 그대로 · 사진 · 태그 · 소개 글 등 다른 칸도 그대로 */
const MOON_TPROF = {
  career: [
    "뉴질랜드 NSIA 호텔경영학 전문대학 졸업",
    "뉴질랜드 AUT 오클랜드 대학교 비즈니스 마케팅 졸업",
    "前 주식회사 키위몬 대표이사",
    "現 주식회사 두고홀딩스 대표이사",
    "現 뉴질랜드 오클랜드 DOOGBIO Ltd 현 제조사 대표이사 (공동대표)",
    "現 NORA STAY 숙박 브랜드 (공동대표)",
    "해외 / 국내 건강식품 관련 사업 누적 매출 50억 이상 달성",
    "건강기능식품 전문 B2B/B2C 플랫폼 및 브랜딩 10개이상 운영 경험",
    "대한민국 최초, 글로벌 건강기능식품 무인 매장 프렌차이즈 등록 및 영업 [키위몬플레이스]",
    "해외직구 영양제 브랜드 런칭 및 운영 (키위몬 앱 - 연매출 15억 이상 달성 경험)"
  ],
  videos: [
    { url: "https://www.youtube.com/watch?v=j7TDQ-D1M1s", title: "‘초월스토리 - 돈버는 사장님들’ 채널 출연" },
    { url: "https://www.youtube.com/watch?v=xbrJs-xtp38&t=78s", title: "‘이웃집사장’ 채널 출연" },
    { url: "https://www.youtube.com/watch?v=igyBH4l8wRU", title: "‘돈맛’ 채널 출연" }
  ],
  interviews: [
    { url: "https://www.youtube.com/watch?v=I9yZnq0uzI0&t=1107s" },
    { url: "https://www.youtube.com/watch?v=mPFHz1JQj3U&t=1028s" }
  ]
};
function moonTprof(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), all = isObj(v.tprof) ? v.tprof : {}, p = isObj(all.moon) ? all.moon : {}, set = [];
  const filled = (k) => (Array.isArray(p[k]) ? p[k] : String(p[k] || "").split("\n")).some((x) => (isObj(x) ? !!String(x.url || x.title || x.text || x.quote || x.head || "").trim() : !!String(x == null ? "" : x).trim()));
  ["career", "videos", "interviews"].forEach((k) => { if (!filled(k)) { p[k] = clone(MOON_TPROF[k]); set.push(k); } });
  if (!set.length) return { writes: {}, result: { skipped: "마스터가 이미 채움 (경력 · 출연 영상 · 수강생 인터뷰 그대로)" } };
  all.moon = p; v.tprof = all;
  const n = (k) => (set.indexOf(k) >= 0 ? MOON_TPROF[k].length + "개 넣음" : "마스터 값 그대로");
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { career: n("career"), videos: n("videos"), interviews: n("interviews") } };
}

/* ---------- 썸네일 · 상세 배너를 모두 예전 모양으로 (대표님 요청 2026-12-10) ----------
 * 2026-12-09 에 넣은 3D 테마 그림은 이제 기본이 아니에요 (vod.js tmKey — 마스터가 ‘썸네일 그림’에서 고른 강의만 그림)
 * 그 사이 운영에서 마스터가 그림을 고른 강의가 있어도 ‘전체 예전 모양으로’ 하셨으니 한 번 비워요 (p.thArt 지움 · 결과에 강의 번호와 지운 값)
 * 비어 있는 값은 그대로 · 이 작업이 돈 다음에 마스터가 다시 고른 그림은 그대로 보여요 */
function thArtOld(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), done = [];
  v.products.forEach((p) => { if (isObj(p) && String(p.thArt == null ? "" : p.thArt).trim()) { done.push(p.id + " (" + p.thArt + ")"); delete p.thArt; } });
  if (!done.length) return { writes: {}, result: { skipped: "고른 그림 없음 (모두 예전 모양)" } };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { cleared: done.join(", ") } };
}

/* ---------- 전자 계약 방식(A · B) 정산 비율은 모든 상품 종류에 (대표님 확인 2026-12-09) ----------
 * B(0원 시작)는 강사 3 : 두고 7 — VOD 강의 · 전자책 · 종이책 · LIVE · 1:1 코칭권 · TEA TIME 모두 강사 30% (A 런칭 패키지는 모두 50%) · 추가 광고비 강사 몫 50% 는 그대로
 * 예전엔 계약 방식을 고르면 VOD 강의 · 코칭 · TEA TIME 만 그 비율이고 전자책 · 종이책 · LIVE 는 원래 비율(보통 기본 50) 그대로였어요 → 이제 admin.js esignApplyRate 가 모든 종류를 바꿔요
 * 이미 계약 방식으로 정한 강사(insRates[키].plan A · B — 마스터가 비율을 손으로 고치면 plan 이 빠져요)의 전자책 · 종이책 · LIVE 가 계약 비율과 다르면 계약 비율로
 * 지금 비율은 기록(hist)으로 남아 오늘 전에 결제한 주문은 그때 비율로 정산해요 (vod.js rateAt) */
const PLAN_RATE = { A: 50, B: 30 };
const RATE_KEEP = ["vod", "ebook", "book", "live", "coach", "tea", "addon", "ad", "at", "from", "by"];
const rateHist = (prev) => { const o = {}; RATE_KEEP.forEach((k) => { if (prev[k] != null) o[k] = prev[k]; }); return (Array.isArray(prev.hist) ? prev.hist : []).concat(Object.keys(o).length ? [o] : []).slice(-50); };
// 한 확정의 그 종류 비율 — vod.js entryRate 와 같은 대체 규칙 (비어 있으면 종이책 → 전자책 → VOD · 코칭 · TEA TIME → addon)
const pct01 = (x) => (x != null && x !== "" && Number(x) >= 0 && Number(x) <= 100 ? Number(x) : null);
function effRate(e, k) {
  let v = pct01(e[k]);
  if (v == null && k === "book") v = pct01(e.ebook);
  if (v == null && (k === "ebook" || k === "book" || k === "live")) v = pct01(e.vod);
  if (v == null && (k === "coach" || k === "tea")) v = pct01(e.addon);
  return v;
}
const maskKey = (k) => (String(k).indexOf("ext:") === 0 ? "계정 없는 크리에이터" : String(k));
function planRateAll(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !isObj(meta.vod.insRates)) return { writes: {}, result: { skipped: "정산 비율 기록 없음" } };
  const R = clone(meta.vod.insRates), now = Date.now(), changed = [];
  Object.keys(R).forEach((key) => {
    const r = R[key], ins = isObj(r) ? PLAN_RATE[r.plan] : undefined;
    if (ins == null) return;
    const diff = ["ebook", "book", "live"].filter((k) => effRate(r, k) !== ins);
    if (!diff.length) return;
    const n = Object.assign({}, r, { at: now, from: now, by: "마스터", hist: rateHist(r) });
    diff.forEach((k) => { n[k] = ins; });
    R[key] = n;
    changed.push(maskKey(key) + " · " + r.plan + " 방식 · " + diff.map((k) => k + " " + effRate(r, k) + " → " + ins).join(" · "));
  });
  if (!changed.length) return { writes: {}, result: { skipped: "바꿀 것 없음 (계약 방식 강사의 전자책 · 종이책 · LIVE 가 이미 계약 비율)" } };
  return { writes: { meta: Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { insRates: R }) }) }, result: { changed } };
}

/* ---------- 라이브 커머스 강사: B 방식(강사 3 : 두고 7) 정산 비율 · 입점 지원서 위치 (대표님 요청 2026-12-09) ----------
 * 1) 정산 비율: 클래스 v15 의 강사 키(강사센터 계정이 있으면 계정 id · 없으면 ext:크리에이터 이름)를 VOD · 전자책 · 종이책 · LIVE · 코칭 · TEA TIME 모두 30 · 추가 광고비 강사 몫 50 · plan B
 *    지금 비율은 기록(hist)으로 · 이미 모두 30 · plan B 면 그대로 — 나중에 마스터가 ‘VOD 강사 등록’(계정 만들기 · B)을 하면 이 비율이 새 계정으로 옮겨지고 B 가 한 번 더 같은 값으로 들어가요
 * 2) 입점 지원서: 지원서 이름 · 활동명이 크리에이터 이름과 같은(성 + 이름이면 이름 부분이 같은) 지원서를 찾아요 — 이름은 저장소에 적지 않고 클래스의 크리에이터 칸에서 읽어요
 *    두잉고 ‘강사 입점 문의’(LIVE 지원)에 하나만 있으면 ‘두고 파트너스 지원’(source partners)으로 옮겨요 — 상태 · 메모 · 연락처는 그대로 (이미 계정을 만든 문의 · 강사센터 신청은 그대로)
 *    이미 두고 파트너스 지원에 있거나 · 못 찾거나 · 둘 이상이면 결과에만 적어요 (이름은 가려서) */
const LC_PLAN_B = { vod: 30, ebook: 30, book: 30, live: 30, coach: 30, tea: 30, addon: 30, ad: 50 };
function lcPlanB(get, keys) {
  const LC = require("./livecls"), meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const p = meta.vod.products.find((x) => isObj(x) && x.id === LC.LIVE_CLASS.id && (x.title === LC.LIVE_CLASS.title || LIVE_PH.test(String(x.creatorPhoto || ""))));
  const nm = p ? String(p.creator || "").trim() : "";
  if (!p || (!p.iid && !nm)) return { writes: {}, result: { skipped: "라이브 커머스 클래스 없음" } };
  const key = p.iid || "ext:" + nm, writes = {}, result = { key: maskKey(key) };
  const R = isObj(meta.vod.insRates) ? meta.vod.insRates : {}, prev = isObj(R[key]) ? R[key] : {};
  if (prev.plan === "B" && Object.keys(LC_PLAN_B).every((k) => (k === "ad" ? pct01(prev.ad) : effRate(prev, k)) === LC_PLAN_B[k])) result.rate = "이미 B 방식 · 모두 30% (그대로)";
  else {
    const now = Date.now(), was = ["vod", "ebook", "coach"].map((k) => k + " " + (effRate(prev, k) == null ? "기본" : effRate(prev, k))).join(" · ");
    const n = Object.assign({}, prev, LC_PLAN_B, { memo: "B 방식 · 0원 시작 · 강사 3 : 두고 7 (VOD · 전자책 모두 30%)", at: now, from: now, by: "마스터", hist: rateHist(prev), plan: "B" });
    writes.meta = Object.assign({}, meta, { vod: Object.assign({}, meta.vod, { insRates: Object.assign({}, R, { [key]: n }) }) });
    result.rate = "B 방식 · VOD · 전자책 · 종이책 · LIVE · 코칭 · TEA TIME 모두 30% · 광고비 50% (예전 " + was + " → 기록으로)";
  }
  // 지원서 찾기 — 크리에이터 이름(성 없이 이름만일 수 있어요) · 강사센터 계정이 있으면 그 계정 이름 · 활동명도
  const ins = p.iid ? get("ins:" + p.iid) : null;
  const names = [nm, isObj(ins) ? ins.name : "", isObj(ins) ? ins.displayName : ""].map(nameKey).filter((s) => s.length >= 2);
  const same = (s) => { const k = nameKey(s); return !!k && names.some((n) => k === n || (k.length > n.length && k.length <= n.length + 2 && k.slice(-n.length) === n)); };
  const mask = (s) => String(s || "?").slice(0, 1) + "OO";
  const pt = [], dg = [];
  keys("inq:").forEach((k) => {
    const q = get(k);
    if (!isObj(q)) return;
    const F = isObj(q.form) ? q.form : {};
    if (!same(q.name) && !same(F.nick)) return;
    const tag = k.slice(4) + " · " + mask(q.name) + " · " + (q.status || "new") + " · " + kstDay(q.at || 0);
    (isPtInq(q) ? pt : dg).push([k, q, tag]);
  });
  if (pt.length) result.inquiry = "이미 두고 파트너스 지원에 있어요: " + pt.map((x) => x[2]).join(" / ") + (dg.length ? " (두잉고 입점 문의에도 " + dg.length + "건 · 그대로)" : "");
  else if (!dg.length) result.inquiry = "지원서를 못 찾았어요 — 마스터 › DOOGO CLASS › 강사 관리 › 크리에이터 카드의 ‘VOD 강사 등록 (계정 만들기)’로 등록해요";
  else if (dg.length > 1) result.inquiry = "두잉고 입점 문의에 같은 이름 지원서가 " + dg.length + "건이라 그대로 (확인 필요): " + dg.map((x) => x[2]).join(" / ");
  else if (dg[0][1].iid || dg[0][1].addTo) result.inquiry = "두잉고 입점 문의에 있지만 이미 계정을 만든 문의 · 강사센터 신청이라 그대로: " + dg[0][2];
  else { writes[dg[0][0]] = Object.assign({}, dg[0][1], { source: "partners", movedAt: Date.now() }); result.inquiry = "두잉고 입점 문의 → 두고 파트너스 지원으로 옮김: " + dg[0][2]; }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* ---------- 새 강사 루덴스 · VOD 클래스 v16 ‘나혼자 AI 직원 30명 쓰는 시스템 구축, 자동화 성과 시스템!!’ (대표님 요청 2026-12-09) ----------
 * 강사 계정: 마스터가 ‘VOD 강사 등록’으로 만든 DOOGO CLASS 계정 — 보이는 이름 · 로그인 이름 ‘루덴스’로 찾아요 (실명 · 연락처는 저장소에 없어요)
 *   보이는 이름을 실명으로 바꿔 둬도: 활동명(또는 이름) ‘루덴스’인 두고 파트너스 지원서에서 만든 계정(지원서 iid)이면 같이 찾아요
 *   사용 중인 계정이 딱 하나일 때만 · 없거나 둘 이상이면 결과에만 적고 그대로 (운영에는 2026-12-09 만든 계정이 있어요 — 배포 결과에서 확인)
 *   다음 배포 때 다시 돌게(retry) 하지 않아요 — 배포마다 도는 작업이 남지 않게 (scripts/vod-test.js ‘다음 배포 때는 다시 돌지 않아요’)
 * 1) 스토어 데이터: 클래스 v16 추가 (api/_lib/ludens.js · 오픈 예정 · 가격은 아직 없음 → 마스터가 정해요)
 *    같은 id 가 이미 있거나 · 이 계정에 같은 제목 클래스가 이미 있으면 그대로 (마스터 · 강사가 고친 글을 덮지 않아요)
 * 2) 강사진 순서(마스터 › 홈 꾸미기 강사진 · homeRails teach.picks): 갓농부 자리에 루덴스 — 갓농부 바로 앞(갓농부는 한 칸 뒤로) · 갓농부가 없으면 맨 뒤
 *    순서 저장이 없으면 그대로 (자동 순서) · 두잉고 소개 강사 카드 순서(dgOrder)는 그대로 — 저장 순서에 없는 강사라 맨 뒤에 붙어요
 * 3) 강사 브랜드(content:계정.brand): 사진 · 분야가 비어 있을 때만 (두잉고 · 강사센터 카드 사진)
 * 4) 결제 가격표(vcat): v16 줄 (오픈 예정 → 결제 막힘 · 마스터가 가격을 정해 저장하면 가격표도 같이 바뀌어요)
 * 강사 스토어 숨김 목록(insOff)에 이 계정이 있으면 빼요 (강사진에 보여 달라는 요청) */
function ludensVod(get, keys) {
  const LD = require("./ludens"), want = nameKey(LD.LUDENS.name), found = [];
  const add = (id) => { if (id && found.indexOf(id) < 0) found.push(id); };
  keys("ins:").forEach((k) => {
    const x = get(k);
    if (isObj(x) && x.status === "active" && (nameKey(x.displayName) === want || nameKey(x.name) === want)) add(String(x.id || k.slice(4)));
  });
  // 보이는 이름을 실명으로 바꿔 둔 계정도: 두고 파트너스 지원서(활동명 · 이름 ‘루덴스’)에서 만든 계정(지원서 iid · 마스터 ‘VOD 강사로 등록’)이면 찾아요
  keys("inq:").forEach((k) => {
    const q = get(k), F = isObj(q) && isObj(q.form) ? q.form : {};
    if (!isObj(q) || !q.iid || (nameKey(F.nick) !== want && nameKey(q.name) !== want)) return;
    const x = get("ins:" + q.iid);
    if (isObj(x) && x.status === "active") add(String(x.id || q.iid));
  });
  if (!found.length) return { writes: {}, result: { skipped: "보이는 이름(또는 지원서 활동명)이 루덴스인 사용 중 강사 계정을 못 찾았어요 (그대로)" } };
  if (found.length > 1) return { writes: {}, result: { skipped: "보이는 이름이 루덴스인 사용 중 계정이 " + found.length + "개라 그대로 (확인 필요): " + found.join(", ") } };
  const iid = found[0], meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), result = { iid }, writes = {}, ID = LD.LUDENS_CLASS.id, T = LD.LUDENS_CLASS.title;
  let n = 0, p = v.products.find((x) => isObj(x) && x.id === ID);
  const twin = v.products.find((x) => isObj(x) && x.iid === iid && x.title === T);
  if (p) result.product = p.title === T && p.iid === iid ? "이미 있음 (그대로)" : ID + " 자리를 다른 클래스가 써요 (그대로)";
  else if (twin) result.product = "이 계정에 같은 제목 클래스가 이미 있어요 (" + twin.id + " · 그대로)";
  else { p = LD.ludensClass(iid); v.products.push(p); n++; result.product = "추가 · " + p.curriculum.reduce((a, c) => a + c.lessons.length, 0) + "강 · 오픈 예정 · 가격은 마스터가 정해요"; }
  const mine = p && p.title === T && p.iid === iid;
  if (mine) {
    const saved = Array.isArray(v.homeRails) ? v.homeRails.filter((r) => isObj(r) && r.k) : [];
    const t = saved.find((r) => r.k === "teach"), old = t && Array.isArray(t.picks) ? t.picks.filter((x) => typeof x === "string" && x) : [];
    if (!old.length) result.teach = "강사진 순서 저장 없음 — 자동 순서 (그대로)";
    else {
      const pk = old.filter((x) => x !== iid), fi = pk.indexOf("farmer");
      if (fi >= 0) pk.splice(fi, 0, iid); else pk.push(iid);
      if (JSON.stringify(pk) !== JSON.stringify(t.picks)) { t.picks = pk; v.homeRails = saved; n++; result.teach = pk.join(" → "); } else result.teach = "이미 이 순서 (그대로)";
    }
    if (Array.isArray(v.insOff) && v.insOff.indexOf(iid) >= 0) { v.insOff = v.insOff.filter((x) => x !== iid); n++; result.insOff = "숨김 목록에서 뺌"; }
  }
  if (n) writes.meta = Object.assign({}, meta, { vod: v });
  const ck = "content:" + iid, c = get(ck);
  if (mine && isObj(c)) {
    const b = isObj(c.brand) ? Object.assign({}, c.brand) : {}, did = [];
    if (!String(b.photo || "").trim()) { b.photo = LD.LUDENS.photo; did.push("사진"); }
    if (!String(b.field || "").trim()) { b.field = LD.LUDENS.field; did.push("분야"); }
    if (did.length) { writes[ck] = Object.assign({}, c, { brand: b }); result.brand = did.join(" · ") + " 넣음"; } else result.brand = "이미 있음 (그대로)";
  } else result.brand = isObj(c) ? "그대로" : "강사 콘텐츠 없음";
  const cat = get("vcat"), P_KEYS = ["id", "title", "type", "status", "price", "sale", "saleEnd", "plans", "tiers", "accessDays", "eventAt", "eventMin", "seats", "next", "ebPrice", "ebDays", "coach", "tea", "dg", "iid", "share", "shipFee", "stock"];
  if (mine && isObj(cat) && Array.isArray(cat.products) && !cat.products.some((x) => isObj(x) && x.id === ID)) {
    const row = {}; P_KEYS.forEach((k) => { if (p[k] !== undefined) row[k] = clone(p[k]); }); row.dg = true; // 사용 중인 VOD 강사 계정 클래스 — 마스터 저장 때와 같게 (vod.js dgOpen)
    writes.vcat = Object.assign({}, cat, { products: cat.products.concat([row]) }); result.vcat = "결제 가격표에 추가 (오픈 예정 · 결제 막힘)";
  } else result.vcat = !isObj(cat) ? "가격표 없음" : mine ? "이미 있음 (그대로)" : "그대로";
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* ---------- 루덴스 사진 고화질 (대표님 요청 2026-12-09 · 두 번째) ----------
 * 사진 파일: 대표님이 준 정장 전신 사진 두 장을 고화질로 키우고 배경을 지워 다른 강사와 같은 4:5 틀로 만들었어요
 *  · assets/home/ludens-profile.webp (브랜드 사진 · 썸네일 · 상세 상단 · 강사 소개 · 공유 사진) — 같은 파일 이름에 새 사진이라 데이터는 그대로
 *  · assets/home/ludens-teach.webp (강사진 · 두잉고 소개 카드 — 머리 높이 · 얼굴 크기를 다른 강사 카드와 맞춤) — 이 작업이 v16 teachPhoto 를 바꿔요
 * v16 의 teachPhoto 가 처음 넣은 값(ludens-profile.webp)일 때만 바꿔요 — 마스터가 다른 사진을 올렸거나 지웠으면 그대로
 * 화면은 두잉고 강사도 클래스 teachPhoto 가 브랜드 사진보다 먼저예요 (vod.js teachPh · 2026-12-09)
 * 예전 화면(배포 중 잠깐 남은 예전 서버)은 브랜드 사진이 먼저라 새 파일이 없어도 사진이 깨지지 않아요 · 다음 배포 때는 할 일 없음 */
function ludensTeachPhoto(get) {
  const LD = require("./ludens"), meta = get("meta"), ID = LD.LUDENS_CLASS.id, OLD = LD.LUDENS.photo, NEW = LD.LUDENS.teach;
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const p = meta.vod.products.find((x) => isObj(x) && x.id === ID);
  if (!p) return { writes: {}, result: { skipped: ID + " 클래스 없음 (그대로)" } };
  if (p.teachPhoto === NEW) return { writes: {}, result: { skipped: "이미 새 강사진 사진 (그대로)" } };
  if (p.teachPhoto !== OLD) return { writes: {}, result: { skipped: "강사진 사진을 마스터가 바꿨거나 지웠어요 (그대로)" } };
  const v = clone(meta.vod), i = meta.vod.products.indexOf(p);
  v.products[i] = Object.assign({}, v.products[i], { teachPhoto: NEW });
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { teach: ID + " 강사진 · 두잉고 카드 사진 → " + NEW.replace(/^.*\//, "") } };
}

/* ---------- 루덴스 클래스: 제목 · 짙은 파랑 · AI 코딩 꾸밈 · 상세 이미지 4장 (대표님 요청 2026-12-10) ----------
 * v16 칸마다 처음 넣은 값(ludens.js LUDENS_V1)일 때만 두 번째 값(LUDENS_V2 · 이 작업이 운영에서 돈 2026-12-10 의 새 값)으로 — 마스터 · 강사가 고친 칸은 그대로 두고 결과에 적어요
 *  · 제목 · 카드 큰 글씨(thumbText) · 배지(hook) · 상세 큰 제목(headline) · 색(color 보라 → 짙은 파랑)
 *  · 꾸밈 fx "ai"(카드 · 상세 배너 코드 배경 + 배너 3D 로봇 · 연말 트리 대신): 비어 있을 때만 — 지금은 화면 코드가 없어요 (다음 작업 ludensCopy 가 지워요)
 *  · 상세 이미지 4장 + 보기 방식 ‘이미지만’(detailMode "img"): 마스터가 올린 상세 이미지가 없을 때만 (글 상세 칸은 지우지 않아요)
 *  · 결제 가격표(vcat) v16 줄 제목: 예전 제목 그대로일 때만 (오픈 예정이라 주문은 없어요)
 * 새 DB(클래스를 지금 값으로 막 넣은 경우 · 제목이 이미 지금 값)는 할 일 없음 — 두 번째 값으로 되돌리지 않아요 */
function ludensAi(get) {
  const LD = require("./ludens"), meta = get("meta"), ID = LD.LUDENS_CLASS.id, V1 = LD.LUDENS_V1, N = LD.LUDENS_V2;
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const p = meta.vod.products.find((x) => isObj(x) && x.id === ID);
  if (!p) return { writes: {}, result: { skipped: ID + " 클래스 없음 (그대로)" } };
  if (p.title === LD.LUDENS_CLASS.title) return { writes: {}, result: { skipped: "이미 지금 값 (강사님 문구 · 그대로)" } };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), set = {}, kept = [];
  ["title", "thumbText", "hook", "headline", "color"].forEach((k) => {
    if (same(p[k], N[k])) return;
    if (same(p[k], V1[k])) set[k] = clone(N[k]); else kept.push(k);
  });
  if (!p.fx) set.fx = N.fx; else if (p.fx !== N.fx) kept.push("fx");
  const hasImg = (Array.isArray(p.detailImgs) && p.detailImgs.some((x) => isObj(x) && x.url)) || !!p.introImg;
  if (!hasImg) { set.detailImgs = clone(N.detailImgs); set.detailMode = N.detailMode; } else if (!same(p.detailImgs, N.detailImgs)) kept.push("상세 이미지(마스터가 올린 이미지)");
  const result = {}, writes = {};
  if (Object.keys(set).length) {
    const v = clone(meta.vod), i = meta.vod.products.indexOf(p);
    v.products[i] = Object.assign({}, v.products[i], set);
    writes.meta = Object.assign({}, meta, { vod: v });
    result.changed = Object.keys(set).join(" · ");
  }
  if (kept.length) result.kept = "마스터 · 강사가 고친 칸이라 그대로: " + kept.join(" · ");
  const cat = get("vcat"), row = isObj(cat) && Array.isArray(cat.products) ? cat.products.find((x) => isObj(x) && x.id === ID) : null;
  if (row && set.title && row.title === V1.title) {
    writes.vcat = Object.assign({}, cat, { products: cat.products.map((x) => (x === row ? Object.assign({}, x, { title: N.title }) : x)) });
    result.vcat = "결제 가격표 제목도 새 제목으로";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* ---------- 루덴스 클래스: 강사님 문구 · 다른 강사 배너와 같은 톤 (2026-12-10 세 번째 · 강사님 요청을 대표님이 전달) ----------
 * v16 칸마다 두 번째 값(ludens.js LUDENS_V2 · 운영 배포 7c70f26)일 때만 지금 값(LUDENS_CLASS)으로 — 마스터 · 강사가 고친 칸은 그대로 두고 결과에 적어요
 *  · 제목 ‘AI에게 묻지 말고 일을 맡기세요 — …’ · 부제(sub) · 카드 큰 글씨(thumbText 두 줄) · 배지(hook) · 상세 큰 제목(headline)
 *  · 색: 거의 검정 바탕 + 파랑 (다른 강사 배너와 같은 톤 · 색만 파랑)
 *  · 꾸밈 fx "ai"(코드 배경 · 3D 로봇)는 지워요 — 화면 코드도 뺐어요 (대표님: 특별하게가 아니라 다른 강사와 똑같이)
 *  · 카테고리 이름 catLabel ‘AI 업무자동화’: 비어 있을 때만 (카테고리 묶음 · 목록은 cat "ai" 그대로 · vod.js catLb)
 *  · 상세 이미지 4장: 두 번째 이미지(detail-1~4) 그대로일 때만 새 문구 이미지(detail-v3-1~4)로 — 마스터가 바꿨으면 그대로
 *  · 강사 소개(creatorBio): 두 번째 글 그대로면 새 글 · 앞뒤를 고쳤어도 예전 이력 문장이 그대로 있으면 그 문장만 새 문장으로
 *  · 결제 가격표(vcat) v16 줄 제목: 두 번째 제목 그대로일 때만 (오픈 예정이라 주문은 없어요)
 * 예전 상세 이미지 파일(detail-1~4.webp)은 저장소에서 지웠어요 — 배포 중 잠깐 남은 예전 서버는 새 이미지 파일이 없어 상세 그림이 잠깐 안 보일 수 있어요 (오픈 예정 · 결제 없음)
 * 새 DB(클래스를 지금 값으로 막 넣은 경우)는 할 일 없음 · 다음 배포 때는 다시 돌지 않아요 */
function ludensCopy(get) {
  const LD = require("./ludens"), meta = get("meta"), ID = LD.LUDENS_CLASS.id, V2 = LD.LUDENS_V2, N = LD.LUDENS_CLASS;
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const p = meta.vod.products.find((x) => isObj(x) && x.id === ID);
  if (!p) return { writes: {}, result: { skipped: ID + " 클래스 없음 (그대로)" } };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), set = {}, kept = [];
  ["title", "sub", "thumbText", "hook", "headline", "color"].forEach((k) => {
    if (same(p[k], N[k])) return;
    if (same(p[k], V2[k])) set[k] = clone(N[k]); else kept.push(k);
  });
  const dropFx = p.fx === V2.fx;
  if (p.fx && !dropFx) kept.push("fx");
  if (!String(p.catLabel || "").trim()) set.catLabel = N.catLabel; else if (p.catLabel !== N.catLabel) kept.push("카테고리 이름");
  if (!same(p.detailImgs, N.detailImgs)) { if (same(p.detailImgs, V2.detailImgs)) set.detailImgs = clone(N.detailImgs); else kept.push("상세 이미지(마스터가 바꾼 이미지)"); }
  const bio = String(p.creatorBio || "");
  if (bio !== N.creatorBio) {
    if (bio === V2.creatorBio) set.creatorBio = N.creatorBio;
    else if (bio.indexOf(LD.BIO_CAREER_V2) >= 0) set.creatorBio = bio.replace(LD.BIO_CAREER_V2, LD.BIO_CAREER); // 앞뒤 문장은 고친 그대로 · 이력 문장만
    else kept.push("강사 소개");
  }
  const result = {}, writes = {};
  if (Object.keys(set).length || dropFx) {
    const v = clone(meta.vod), i = meta.vod.products.indexOf(p), np = Object.assign({}, v.products[i], set);
    if (dropFx) delete np.fx;
    v.products[i] = np;
    writes.meta = Object.assign({}, meta, { vod: v });
    result.changed = Object.keys(set).concat(dropFx ? ["fx 지움"] : []).join(" · ");
  }
  if (kept.length) result.kept = "마스터 · 강사가 고친 칸이라 그대로: " + kept.join(" · ");
  const cat = get("vcat"), row = isObj(cat) && Array.isArray(cat.products) ? cat.products.find((x) => isObj(x) && x.id === ID) : null;
  if (row && set.title && row.title === V2.title) {
    writes.vcat = Object.assign({}, cat, { products: cat.products.map((x) => (x === row ? Object.assign({}, x, { title: N.title }) : x)) });
    result.vcat = "결제 가격표 제목도 새 제목으로";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

/* ---------- 새 분야 ‘자기개발’ + 문대표 종이책(b1)을 자기개발로 (대표님 요청 2026-12-13) ----------
 * 스토어 분야 목록(meta.vod.cats)에 ‘자기개발’(key self · 아이콘 sprout)이 없을 때만 맨 뒤에 넣어요 — 같은 key 나 띄어쓰기 빼고 같은 이름이 이미 있으면 그대로.
 * 종이책 b1 은 분야가 처음 값(biz · 부업 · 창업)일 때만 자기개발로 옮겨요 (마스터가 다른 분야로 바꿨으면 그대로). 화면(vod.js seedV25)과 같은 규칙 · v25 표시를 남겨요.
 * 결제 가격표(vcat)에는 분야 칸이 없어 그대로 · 홈 ‘분야별’의 부업 · 창업 탭은 판매 중인 강의가 없으면 저절로 숨어요(생기면 다시 보여요) */
const SELF_CAT = { key: "self", label: "자기개발", icon: "sprout", color: "#ff5c70" };
function selfCat(get) {
  const meta = get("meta"), BOOK_ID = require("./books").MOON_BOOK.id;
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  // 분야 목록이 없으면(화면이 아직 기본 분야를 저장하기 전) 새 분야만 넣으면 기본 분야가 사라지므로 아무것도 안 바꿔요
  if (!Array.isArray(meta.vod.cats)) return { writes: {}, result: { skipped: "분야 목록 없음 (그대로)" } };
  const v = clone(meta.vod), nm = (s) => String(s || "").replace(/\s+/g, ""), result = {};
  const has = v.cats.find((c) => isObj(c) && (c.key === SELF_CAT.key || nm(c.label) === nm(SELF_CAT.label))), key = has ? has.key : SELF_CAT.key;
  if (has) result.cat = "이미 있음 (" + has.label + " · 그대로)";
  else { v.cats.push(Object.assign({}, SELF_CAT, { on: true })); result.cat = "자기개발 분야 추가 (맨 뒤 · 켜짐)"; }
  const b = Array.isArray(v.products) ? v.products.find((p) => isObj(p) && p.id === BOOK_ID) : null;
  if (!b) result.book = "종이책 " + BOOK_ID + " 없음 (그대로)";
  else if (b.cat === "biz") { b.cat = key; result.book = "종이책 " + BOOK_ID + " 분야 biz → " + key; }
  else result.book = "종이책 " + BOOK_ID + " 분야 " + (b.cat || "(없음)") + (b.cat === key ? " (이미 자기개발)" : " (마스터가 정한 분야라 그대로)");
  v.v25 = 1;
  if (JSON.stringify(v) === JSON.stringify(meta.vod)) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/* ---------- ‘커리어 · 자기계발’ 분야 끄기 + 첫 화면 바로가기 그 자리에 ‘자기개발’ (대표님 요청 2026-12-13) ----------
 * 분야 목록(meta.vod.cats)의 career 를 끄기만 해요(on: false · 지우지 않음 — 마스터 › 두고클래스 › 카테고리에서 다시 켜요) → 메가 메뉴 · 휴대폰 전체 메뉴 · 분야 칸 · 홈 분야별 탭에서 빠져요.
 * 첫 화면 ‘카테고리 바로가기’(meta.vod.tiles)의 커리어 아이콘(key career 또는 주소 #/vod/c/career)은 꺼진 분야로 가지 않게 끄고,
 *   자기개발 아이콘이 없으면(자기개발 분야가 켜져 있을 때만) 바로 그 뒤에 넣어요 — 보이는 아이콘 수 · 자리 그대로
 * 아이콘이 이미 꺼져 있거나(마스터가 정함) 없으면 그대로 · 화면(vod.js seedV26)과 같은 규칙 · v26 표시를 남겨요 */
const CAREER_KEY = "career";
const SELF_TILE = { id: "vt-self", key: "self", label: "자기개발", href: "#/vod/c/self", img: "assets/vod/cat/self.webp", badge: "", on: true };
function careerOff(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), result = {}, cs = Array.isArray(v.cats) ? v.cats : null;
  const c = cs ? cs.find((x) => isObj(x) && x.key === CAREER_KEY) : null;
  if (!cs) result.cat = "분야 목록 없음 (그대로)";
  else if (!c) result.cat = "커리어 분야 없음 (그대로)";
  else if (c.on === false) result.cat = "이미 꺼짐 (그대로)";
  else { c.on = false; result.cat = "‘" + (c.label || CAREER_KEY) + "’ 분야 끔 (지우지 않음)"; }
  const ts = Array.isArray(v.tiles) ? v.tiles : null, go = (t) => String((t && t.href) || "").replace(/\?.*$/, "");
  const isCareer = (t) => isObj(t) && (t.key === CAREER_KEY || go(t) === "#/vod/c/" + CAREER_KEY);
  const isSelf = (t) => isObj(t) && (t.id === SELF_TILE.id || t.key === SELF_TILE.key || go(t) === SELF_TILE.href);
  const i = ts ? ts.findIndex(isCareer) : -1;
  if (!ts) result.tile = "바로가기 아이콘 목록 없음 (그대로)";
  else if (i < 0) result.tile = "커리어 아이콘 없음 (그대로)";
  else if (ts[i].on === false) result.tile = "커리어 아이콘 이미 꺼짐 (그대로)";
  else {
    ts[i].on = false; result.tile = "커리어 아이콘 끔";
    const self = cs ? cs.find((x) => isObj(x) && x.key === SELF_TILE.key) : null;
    if (ts.some(isSelf)) result.self = "자기개발 아이콘 이미 있음 (그대로)";
    else if (!self || self.on === false) result.self = "자기개발 분야가 없거나 꺼져 있어 아이콘은 안 넣음";
    else { ts.splice(i + 1, 0, Object.assign({}, SELF_TILE)); result.self = "자기개발 아이콘을 커리어 아이콘 자리에 넣음"; }
  }
  v.v26 = 1;
  if (JSON.stringify(v) === JSON.stringify(meta.vod)) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/* ---------- 부알남 계정 하나로 — 두고 파트너스 지원서로 새로 만든 계정을 기존 부알남(logic)에 합치기 (대표님 요청 2026-12-14) ----------
 * 부알남은 예전부터 있던 강사 계정 logic 이에요 (클래스 v4 · 무료 LIVE fl-logic · 강사 페이지 · 강사진 · 두잉고 소개 카드).
 * 강사님이 이번에 두고 파트너스 지원부터 다시 하셔서 마스터가 ‘VOD 강사로 등록’으로 계정을 하나 더 만들었어요 (같은 사람 · 겹쳐 보여서 보이는 이름만 다르게)
 * → 새 계정의 강사센터 로그인 · 전자 계약 · 정산 비율 · 계약 서류 · 지원서 연결을 logic 으로 옮기고 새 계정은 지워요 (같은 강사가 DB 에 둘 남지 않게)
 * 새 계정 찾기 (실명은 저장소에 적지 않고 logic 계정에서 읽어요):
 *   logic 이 아닌 사용 중 계정 가운데 강사센터 로그인 이름(띄어쓰기 빼고)이 logic 과 같은 계정 · 또는 활동명(또는 이름) ‘부알남’ 지원서에서 만든 계정(지원서 iid)
 *   딱 하나일 때만 · 없거나 둘 이상이면 결과에만 적고 그대로 (배포마다 다시 돌지 않아요)
 *   새 계정에 클래스 · LIVE 수강생 · 진도 · 이용료 · 기수 · VOD 정산 지급 기록이 있거나 · 합친 로그인(이름 + 뒷자리)이 다른 계정과 겹치면 그대로 (확인 필요)
 * logic 으로 옮기는 것:
 *  1) 강사센터 로그인 = 새 계정 그대로: 로그인 이름 · 전화번호 뒷자리 · 강사님이 바꾼 비밀번호(해시 — 새 계정에 없으면 logic 에 있던 것도 지워요)
 *     → 강사님이 지금 쓰는 아이디 · 비밀번호로 부알남 계정에 들어와요 (예전 부알남 계정 비밀번호는 더는 안 써요)
 *  2) 전자 계약 요청(ins.esign — 더 나중에 보낸 요청): 아직 서명 전이면 대상 강의 이름 속 새 계정 보이는 이름을 logic 보이는 이름으로 · 요청 시각을 새로
 *     서명한 계약서 보관함(esign:새 계정)은 logic 보관함으로 합쳐요 — 주민등록번호 암호문만 logic 보관함 열쇠로 다시 잠가요 (계약서 글 · 서명 · 해시는 그대로)
 *     열쇠가 없어 못 열면 아무것도 안 바꾸고 다음 배포 때 다시 (retry · 환경 변수를 기다리는 작업과 같게)
 *  3) 정산 비율(meta.vod.insRates): 새 계정에 건 계약 비율이 logic 비율로 — 적용 시작(from)은 계약을 보낸 때 그대로 · logic 예전 비율은 기록(hist)으로 남아
 *     그 전에 결제한 부알남 주문은 그때 비율로 정산해요 (vod.js rateAt · 확정 시각 at 은 지금이라 같은 때 비율 중 계약 비율이 먼저)
 *  4) 계약 · 서류(meta.contracts): logic 칸이 없으면 그대로 옮기고 · 있으면 빈 칸과 전자 서명 서류만
 *  5) 연락처(contact): 이번 지원서로 받은 새 계정 값이 먼저 · 정산 받을 정보(vodSettle): 더 나중에 저장한 쪽 하나 그대로
 *     코치 · 열린 영역: logic 에 없는(잠긴) 것만 더해요
 *  6) 새 계정 id → logic: 지원서(inq: iid · addTo) · 파트너 ‘내 강사’ 연결(meta.affiliates — logic 이 이미 있으면 빼요) · 강사진 순서(homeRails picks)
 *     · 두잉고 카드 순서(dgOrder) · 지급 기록 key · 강사 소개(tprof — logic 에 없을 때만) / 스토어 숨김(insOff) · 강사진 숨김(hide)에서는 빼기만
 * 그대로: logic 보이는 이름(부알남) · 브랜드 · 강사 페이지 · 메뉴 · 클래스 · 주문
 * 지우는 것: 새 계정 문서(ins:) · 콘텐츠(content:) · 빈 기수 문서(cohorts:) · 옮긴 계약서 보관함 — 배포 전 백업에 남아요 */
const BUAL = { iid: "logic", name: "부알남" };
function bualMerge(get, keys) {
  const L = BUAL.iid, lo = get("ins:" + L);
  if (!isObj(lo)) return { writes: {}, result: { skipped: "부알남 계정(logic) 없음" } };
  const idOf = (k, x) => String(x.id || k.slice(4)), want = nameKey(lo.name), nick = nameKey(BUAL.name), found = [];
  const add = (id) => { if (id && id !== L && found.indexOf(id) < 0) found.push(id); };
  keys("ins:").forEach((k) => { const x = get(k); if (isObj(x) && x.status === "active" && want && nameKey(x.name) === want) add(idOf(k, x)); });
  keys("inq:").forEach((k) => {
    const q = get(k), F = isObj(q) && isObj(q.form) ? q.form : {};
    if (!isObj(q) || !q.iid || q.addTo || (nameKey(F.nick) !== nick && nameKey(q.name) !== nick)) return;
    const x = get("ins:" + q.iid);
    if (isObj(x) && x.status === "active") add(String(x.id || q.iid));
  });
  if (!found.length) return { writes: {}, result: { skipped: "합칠 새 계정을 못 찾았어요 (부알남 계정과 로그인 이름이 같거나 활동명 부알남 지원서에서 만든 사용 중 계정 없음 · 그대로)" } };
  if (found.length > 1) return { writes: {}, result: { skipped: "합칠 후보 계정이 " + found.length + "개라 그대로 (확인 필요): " + found.join(", ") } };
  const N = found[0], no = get("ins:" + N), meta = get("meta");
  // 새 계정에 쌓인 기록이 있으면 손대지 않아요 (클래스 · LIVE 수강생 · 진도 · 이용료 · 기수 · VOD 정산 지급)
  const co = get("cohorts:" + N), coN = Array.isArray(co) ? co.length : isObj(co) ? Object.keys(co).length : 0;
  const ps = isObj(meta) && isObj(meta.vod) && Array.isArray(meta.vod.products) ? meta.vod.products.filter((p) => isObj(p) && p.iid === N).length : 0;
  const busy = ["stu:", "prog:", "bill:"].reduce((a, p) => a + keys(p + N + ":").filter((k) => get(k) != null).length, 0) + coN + ps + (get("vpo:" + N) != null ? 1 : 0);
  if (busy) return { writes: {}, result: { skipped: "새 계정에 클래스 · 수강생 · 기수 · 이용료 · 정산 기록이 있어 그대로 (확인 필요)", iid: N, classes: ps } };
  const name = String(no.name || "").trim(), ph = String(no.phone4 || "");
  if (!name || !/^\d{4}$/.test(ph)) return { writes: {}, result: { skipped: "새 계정 로그인 이름 · 전화번호 뒷자리가 비어 있어 그대로 (확인 필요)", iid: N } };
  const clash = keys("ins:").some((k) => { const x = get(k); return isObj(x) && idOf(k, x) !== L && idOf(k, x) !== N && nameKey(x.name) === nameKey(name) && String(x.phone4) === ph; });
  if (clash) return { writes: {}, result: { skipped: "합친 로그인(이름 + 뒷자리)이 다른 계정과 겹쳐 그대로 (확인 필요)", iid: N } };
  const ins = clone(lo), writes = {}, result = { iid: N };
  // 1) 강사센터 로그인 = 새 계정 그대로
  ins.name = name; ins.phone4 = ph;
  if (no.pwHash) { ins.pwHash = no.pwHash; if (no.pwAt) ins.pwAt = no.pwAt; else delete ins.pwAt; } else { delete ins.pwHash; delete ins.pwAt; }
  result.login = "새 계정 아이디 · " + (no.pwHash ? "강사님이 바꾼 비밀번호" : "전화번호 뒷자리") + " 그대로" + (lo.pwHash && !no.pwHash ? " · 부알남 계정에 있던 바꾼 비밀번호는 지움" : "") + (nameKey(lo.name) !== nameKey(name) ? " · 로그인 이름 바뀜" : "");
  // 2) 전자 계약 요청 — 더 나중에 보낸 요청
  const eL = isObj(lo.esign) ? lo.esign : null, eN = isObj(no.esign) ? no.esign : null, reqOf = (e) => Number(e && e.req) || 0;
  // 부알남 요청이 새 계정 요청과 같으면 이미 옮긴 것 (겹친 변경으로 지우기를 못 해 다음 배포에 다시 도는 때) — 서명 횟수를 두 번 더하지 않게 그대로
  if (eN && eL && reqOf(eN) > 0 && reqOf(eL) === reqOf(eN)) result.esign = (eL.plan || "?") + " 방식 · 이미 부알남에 옮긴 요청 그대로";
  else if (eN && (!eL || reqOf(eN) >= reqOf(eL))) {
    const e = clone(eN), wait = reqOf(e) > 0 && reqOf(e) !== Number(e.signedReq);
    const nd = String(no.displayName || "").trim(), ld = String(lo.displayName || BUAL.name).trim();
    if (wait && nd && nd !== ld && String(e.course || "").indexOf(nd) >= 0) { e.course = String(e.course).split(nd).join(ld).slice(0, 80); e.req = Date.now(); result.course = "대상 강의 이름의 새 계정 보이는 이름 → " + ld; }
    if (eL && eL.n) e.n = (Number(e.n) || 0) + (Number(eL.n) || 0);
    ins.esign = e;
    result.esign = (e.plan || "?") + " 방식 · " + (wait ? "서명 대기" : "서명 완료");
  } else if (eN) result.esign = "부알남 계정 요청이 더 나중이라 그대로";
  // 서명한 계약서 보관함 — 주민등록번호 암호문은 logic 보관함 열쇠로 다시 잠가요 (api/_lib/esign.js · 보관함 열쇠 이름이 암호문에 묶여 있어요)
  const bN = get("esign:" + N), listN = isObj(bN) && Array.isArray(bN.list) ? bN.list.filter(isObj) : [];
  if (listN.length) {
    let moved;
    try {
      const E = require("./esign");
      moved = listN.map((r0) => {
        const r = clone(r0);
        if (isObj(r.signer) && r.signer.rrnBox) { const plain = E.open(r.signer.rrnBox, N); if (!plain) throw new Error("rrn-open"); r.signer.rrnBox = E.seal(plain, L); }
        return r;
      });
    } catch (err) {
      return { writes: {}, result: { skipped: "서명한 계약서의 주민등록번호를 열거나 다시 잠글 열쇠가 없어요 — 아무것도 안 바꾸고 다음 배포 때 다시", iid: N }, retry: true };
    }
    const bL = get("esign:" + L), listL = isObj(bL) && Array.isArray(bL.list) ? bL.list.filter(isObj) : [], had = new Set(listL.map((r) => r.no));
    const list = listL.concat(moved.filter((r) => !had.has(r.no))).sort((a, b) => (Number(a.signedAt) || 0) - (Number(b.signedAt) || 0)).slice(-20);
    writes["esign:" + L] = Object.assign({}, isObj(bL) ? bL : {}, { list });
    result.signed = moved.length;
  }
  if (bN != null) writes["esign:" + N] = null;
  // 5) 연락처 = 이번 지원서로 받은 새 계정 값이 먼저 (새 계정에 빈 칸은 부알남 값 그대로)
  //    정산 받을 정보(vodSettle) = 더 나중에 저장한 쪽 하나 그대로 (은행 · 계좌 · 예금주가 섞이지 않게 칸별로 섞지 않아요)
  //    코치 · 열린 영역 = 부알남에 없는 것만 더해요
  const ct = Object.assign({}, isObj(lo.contact) ? lo.contact : {});
  let ctn = 0;
  if (isObj(no.contact)) Object.keys(no.contact).forEach((k) => { const b = no.contact[k]; if (b != null && b !== "" && JSON.stringify(ct[k]) !== JSON.stringify(b)) { ct[k] = clone(b); ctn++; } });
  if (ctn) { ins.contact = ct; result.contact = ctn + "칸 새 계정 값으로"; }
  const sL = isObj(lo.vodSettle) ? lo.vodSettle : null, sN = isObj(no.vodSettle) ? no.vodSettle : null;
  if (sN && (!sL || (Number(sN.at) || 0) >= (Number(sL.at) || 0))) { if (JSON.stringify(sN) !== JSON.stringify(sL)) { ins.vodSettle = clone(sN); result.settle = "새 계정에 저장한 정산 받을 정보로"; } }
  else if (sN) result.settle = "부알남 계정 정산 받을 정보가 더 나중이라 그대로";
  const cl = Array.isArray(lo.coaches) ? lo.coaches : [];
  const cAdd = (Array.isArray(no.coaches) ? no.coaches : []).filter((c) => isObj(c) && !cl.some((x) => isObj(x) && (x.id === c.id || (nameKey(x.name) === nameKey(c.name) && x.phone4 === c.phone4))));
  if (cAdd.length) { ins.coaches = cl.concat(clone(cAdd)); result.coaches = cAdd.length; }
  const trOf = (x) => { const t = x.tracks; return { live: !t || t.live !== false, vod: !t || t.vod !== false }; };
  const tN = trOf(no), tL = trOf(lo), opened = ["live", "vod"].filter((k) => tN[k] && !tL[k]);
  if (opened.length) {
    ins.tracks = Object.assign({}, isObj(lo.tracks) ? lo.tracks : {});
    opened.forEach((k) => { ins.tracks[k] = true; if (isObj(ins.trackReq)) delete ins.trackReq[k]; });
    if (isObj(ins.trackReq) && !Object.keys(ins.trackReq).length) delete ins.trackReq;
    result.tracks = opened.join(" · ") + " 열림";
  }
  writes["ins:" + L] = ins;
  // 3) 정산 비율 · 6) 스토어 목록의 새 계정 id · 4) 계약 · 서류 · 파트너 연결 (meta)
  if (isObj(meta)) {
    const m = clone(meta), v = isObj(m.vod) ? m.vod : null;
    if (v) {
      const R = isObj(v.insRates) ? v.insRates : null;
      if (R && isObj(R[N])) {
        const rN = R[N], rL = isObj(R[L]) ? R[L] : null, r = Object.assign({}, rN, { at: Date.now(), hist: rL ? rateHist(rL) : [] });
        if (!r.from) r.from = Number(rN.at) || Date.now();
        R[L] = r; delete R[N];
        result.rate = (rN.plan ? rN.plan + " 방식 " : "") + "계약 비율을 부알남에 (계약 보낸 때부터 · " + (rL ? "예전 부알남 비율은 기록으로" : "그 전 주문은 기본 비율 그대로") + ")";
      } else if (R && R[N] !== undefined) delete R[N];
      const swap = (a) => { const out = []; a.forEach((k) => { const y = k === N ? L : k; if (out.indexOf(y) < 0) out.push(y); }); return out; };
      let idn = 0;
      if (Array.isArray(v.insOff) && v.insOff.indexOf(N) >= 0) { v.insOff = v.insOff.filter((k) => k !== N); idn++; }
      (Array.isArray(v.homeRails) ? v.homeRails : []).forEach((rl) => {
        if (!isObj(rl)) return;
        if (Array.isArray(rl.picks) && rl.picks.indexOf(N) >= 0) { rl.picks = swap(rl.picks); idn++; }
        if (Array.isArray(rl.hide) && rl.hide.indexOf(N) >= 0) { rl.hide = rl.hide.filter((k) => k !== N); idn++; }
      });
      if (Array.isArray(v.dgOrder) && v.dgOrder.indexOf(N) >= 0) { v.dgOrder = swap(v.dgOrder); idn++; }
      (Array.isArray(v.payouts) ? v.payouts : []).forEach((x) => { if (isObj(x) && x.key === N) { x.key = L; idn++; } });
      if (isObj(v.tprof) && v.tprof[N] !== undefined) { if (!isObj(v.tprof[L]) && isObj(v.tprof[N])) v.tprof[L] = v.tprof[N]; delete v.tprof[N]; idn++; }
      if (idn) result.store = idn;
    }
    if (isObj(m.contracts) && m.contracts[N] !== undefined) {
      const cN = m.contracts[N], cL = m.contracts[L];
      if (isObj(cN) && !isObj(cL)) { m.contracts[L] = cN; result.contract = "부알남 칸으로 옮김"; }
      else if (isObj(cN)) {
        const c = Object.assign({}, cL), d = Object.assign({}, isObj(cL.docs) ? cL.docs : {}), dN = isObj(cN.docs) ? cN.docs : {};
        ["start", "end", "feeNote", "contact", "phone", "email", "memo"].forEach((k) => { if (!c[k] && cN[k]) c[k] = cN[k]; });
        Object.keys(dN).forEach((k) => { if (isObj(dN[k]) && (!d[k] || dN[k].esign)) d[k] = dN[k]; });
        c.docs = d; m.contracts[L] = c; result.contract = "부알남 칸에 합침 (빈 칸 · 전자 서명 서류)";
      }
      delete m.contracts[N];
    }
    if (Array.isArray(m.affiliates)) {
      let an = 0;
      m.affiliates.forEach((p) => {
        if (!isObj(p) || !Array.isArray(p.instructors) || !p.instructors.some((x) => isObj(x) && x.iid === N)) return;
        const hasL = p.instructors.some((x) => isObj(x) && x.iid === L);
        p.instructors = hasL ? p.instructors.filter((x) => !(isObj(x) && x.iid === N)) : p.instructors.map((x) => (isObj(x) && x.iid === N ? Object.assign({}, x, { iid: L }) : x));
        an++;
      });
      if (an) result.partner = an;
    }
    if (JSON.stringify(m) !== JSON.stringify(meta)) writes.meta = m;
  }
  // 6) 지원서: 이 계정으로 등록한 지원(iid) · 이 계정이 낸 영역 열기 신청(addTo) → logic
  let qn = 0;
  keys("inq:").forEach((k) => {
    const q = get(k);
    if (!isObj(q) || (q.iid !== N && q.addTo !== N)) return;
    if (q.iid === N) q.iid = L;
    if (q.addTo === N) q.addTo = L;
    writes[k] = q; qn++;
  });
  result.inquiry = qn;
  // 새 계정 지우기 (강사 삭제 · 플랫폼 삭제와 같게 계정 · 콘텐츠 · 빈 기수 문서)
  writes["ins:" + N] = null;
  if (get("content:" + N) != null) writes["content:" + N] = null;
  if (co != null) writes["cohorts:" + N] = null;
  result.removed = Object.keys(writes).filter((k) => writes[k] === null);
  return { writes, result };
}

/* ---------- 문대표 4기 오픈 (대표님 요청 2026-12-24 · 3기가 끝나서) ----------
 * 강의 · 과제 · 자료는 강사 커리큘럼에 있어서, 4기가 3기와 같은 커리큘럼 · 진행 주차를 쓰면 그대로 똑같아요. 바뀌는 건 일정(수업 캘린더)만:
 *  · 1/27(수) 무료강의 · 1~4주차 오프라인 강의 1/30 · 2/6 · 2/13 · 2/20(토) 10:00~14:00 · 메타버스 2/3 · 2/10 · 2/17(수) 19:00
 *  · 5주차(보너스) 줌 강의 2/24(수): 3기 5주차처럼 주차 온라인 강의 — 시간 · 장소 · 주제는 3기 5주차 그대로 · 녹화본 2/25(강의 다음 날) · 과제 마감 2/26(4주차 마감과 같은 날 · 3기와 같은 규칙)
 *  · 초청강사 특강 2/23(화) 오대표 - 네이버 광고 · 2/25(목) 김대표 - 쿠팡 광고 · 2/26(금) 이대표 - 네이버 바이럴 광고 (3기처럼 ‘성 + 대표’ · 시간은 3기 초청강사 특강 → 없으면 19:00)
 *  · 녹화본 업로드(강의 이틀 뒤 월요일) · 과제 마감(그 주 금요일)은 3기와 같은 규칙으로 저절로 — 그래서 1주차 강의일은 3기처럼 첫 오프라인 강의일(1/30)
 *  · 주차 강의 장소 · 주제 · 입장 링크는 3기 같은 주차 그대로 · 특별 일정의 입장 링크 · 장소 · 끝나는 시간은 3기 같은 종류 일정 그대로(있을 때만)
 * 이미 만든 4기(이름 4기 · 1주차 강의일 2027년 1~2월)가 있으면 그 기수를 고쳐요(신청한 수강생 · 이용료 기록이 그대로 이어져요) — 없으면 새로 만들어요.
 * 4기에 이미 넣어 둔 같은 날 · 같은 종류 일정은 그대로 두고 새로 넣지 않아요 · 3기 수강생 · 3기 일정은 그대로.
 * 3기는 신청 받기 끄기(이미 꺼져 있으면 그대로) · 체험(테스트) 계정 s1 은 3기 → 4기 (진도는 처음 상태로 — 원래 로그인 · 로그아웃할 때마다 처음으로 돌아가는 계정)
 * 강사 소개 페이지 신청 버튼 ‘3기 수강 신청하기’ → ‘4기 수강 신청하기’ (그 문구 그대로일 때만) */
const MOON4 = {
  name: "4기", start: "2027-01-30", dow: 6, time: "10:00", end: "14:00",
  w5: { no: 5, date: "2027-02-24", time: "19:00", end: "22:00", place: "ZOOM 라이브", replay: "2027-02-25", due: "2027-02-26" },
  // [id, 종류, 이름, 날짜, 시간(null 이면 3기 같은 일정의 시간 → 없으면 마지막 칸)]
  evs: [
    ["e-m4-free", "free", "무료강의", "2027-01-27", null, ""],
    ["e-m4-mv1", "challenge", "메타버스 1회차", "2027-02-03", "19:00"],
    ["e-m4-mv2", "challenge", "메타버스 2회차", "2027-02-10", "19:00"],
    ["e-m4-mv3", "challenge", "메타버스 3회차", "2027-02-17", "19:00"],
    ["e-m4-g1", "guest", "오대표 - 네이버 광고", "2027-02-23", null, "19:00"],
    ["e-m4-g2", "guest", "김대표 - 쿠팡 광고", "2027-02-25", null, "19:00"],
    ["e-m4-g3", "guest", "이대표 - 네이버 바이럴 광고", "2027-02-26", null, "19:00"]
  ],
  // 3기가 5주차 없는 과정일 때만: 2/24 줌 강의를 이 기수 특별 일정(보너스 강의)으로
  bonus: ["e-m4-bonus", "bonus", "5주차 보너스 강의", "2027-02-24", null, "19:00"],
  cta: ["3기 수강 신청하기", "4기 수강 신청하기"]
};
function moon4Open(get, keys) {
  const SCH = require("../../shared/schedule"), DRS = require("./demoreset"), M = MOON4;
  const ck = "cohorts:moon", list = get(ck), c = get("content:moon");
  if (!Array.isArray(list) || !isObj(c)) return { writes: {}, result: { skipped: "문대표 기수 · 콘텐츠 없음" } };
  const c3 = list.find((x) => isObj(x) && x.id === "c4" && x.name === "3기") || list.find((x) => isObj(x) && x.name === "3기");
  if (!c3) return { writes: {}, result: { skipped: "3기를 찾지 못했어요", names: list.map((x) => x && x.name) } };
  const f4 = list.filter((x) => isObj(x) && x.name === M.name);
  if (f4.length > 1) return { writes: {}, result: { skipped: "4기가 " + f4.length + "개예요 (대표님 확인)", ids: f4.map((x) => x.id) } };
  const o4 = f4[0] || null, s0 = o4 ? String(o4.startDate || "") : "";
  if (o4 && !(s0 >= "2027-01-01" && s0 <= "2027-02-28")) return { writes: {}, result: { skipped: "4기 1주차 강의일이 " + s0 + " 이라 그대로 (대표님 확인)" } };
  const used = new Set(list.map((x) => isObj(x) && x.id)), id = o4 ? o4.id : !used.has("c5") ? "c5" : "c5" + Date.now().toString(36);
  const result = { cohort: "", before: o4 ? { startDate: o4.startDate || "", classTime: o4.classTime || "", classEnd: o4.classEnd || "" } : null, weeks: [], events: [], kept: [], links: 0, recruit3: "", test: "", cta: [] };
  // 진행 주차 · 커리큘럼은 3기와 같게 (강의 · 과제 · 자료가 그대로)
  const cu = c3.curriculumId && c3.curriculumId !== "main" ? (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === c3.curriculumId) : null;
  const all = ((cu ? cu.weeks : c.weeks) || []).length, wk = Number(c3.weeks) > 0 ? Math.min(Number(c3.weeks), all) : all, w5 = wk >= M.w5.no;
  const n4 = Object.assign({}, o4 || {}, { id, instructorId: "moon", name: M.name, startDate: M.start, recruiting: true, classDow: M.dow, classTime: M.time, classEnd: M.end });
  ["curriculumId", "weeks", "classPlace", "classUrl"].forEach((k) => { if (c3[k] != null && c3[k] !== "") n4[k] = c3[k]; else delete n4[k]; });
  delete n4.classDates; delete n4.classOver;
  // 주차 강의: 장소 · 입장 링크 · 주제는 3기 같은 주차 그대로 · 날짜 · 시간 · 녹화본 · 마감은 4기 일정 (1~4주차 오프라인 · 5주차 줌)
  const ov3 = isObj(c3.classOver) ? c3.classOver : {}, ov = {}, cd = {};
  for (let n = 1; n <= wk; n++) {
    const a = isObj(ov3[n]) ? ov3[n] : {}, o = {};
    ["place", "url", "topic"].forEach((k) => { if (a[k]) o[k] = a[k]; });
    if (n === M.w5.no) {
      Object.assign(o, { mode: "online", time: a.time || M.w5.time, replay: M.w5.replay, due: M.w5.due });
      const e = a.time ? a.end : M.w5.end; if (e) o.end = e;
      if (!o.place && !o.url) o.place = M.w5.place;
      if (M.w5.date !== SCH.baseClassDate(n4, n)) cd[n] = M.w5.date;
    }
    if (o.url) result.links++;
    if (Object.keys(o).length) ov[n] = o;
  }
  if (Object.keys(cd).length) n4.classDates = cd;
  if (Object.keys(ov).length) n4.classOver = ov;
  for (let n = 1; n <= wk; n++) {
    const o = ov[n] || {}, t = o.time ? o.time + (o.end ? "~" + o.end : "") : M.time + "~" + M.end;
    result.weeks.push(n + "주차 " + SCH.classDate(n4, n) + " " + t + (o.mode === "online" ? " 온라인" : " 오프라인") + (o.place ? " · " + o.place : "") + (o.topic ? " · " + o.topic : "") + " · 마감 " + SCH.weekDeadline(n4, n));
  }
  result.cohort = M.name + " (" + id + ") " + (o4 ? "고침" : "새로 만듦") + " · 1주차 " + M.start + " · " + wk + "주 · " + (n4.curriculumId || "기본 커리큘럼");
  const n3 = c3.recruiting ? Object.assign({}, c3, { recruiting: false }) : c3;
  result.recruit3 = c3.recruiting ? "끔" : "이미 꺼져 있음";
  const next = list.map((x) => (x === c3 ? n3 : x === o4 ? n4 : x));
  if (!o4) next.push(n4);
  const writes = { [ck]: next };
  // 이 기수 특별 일정 (3기 같은 종류 일정의 입장 링크 · 장소 · 끝나는 시간을 그대로 — 초청강사는 같은 ‘성 + 대표’ 특강에서)
  const sched = Array.isArray(c.schedule) ? c.schedule.slice() : [];
  const ref3 = (t) => sched.filter((e) => isObj(e) && e.scope === "cohort" && e.cohortId === c3.id && e.type === t).sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  const seen = {}, fct = isObj(c.freeClass) && /T(\d\d:\d\d)/.exec(String(c.freeClass.liveAt || "")); // 3기 무료강의 시간(무료강의 페이지) — 3기 일정에 무료강의가 없을 때
  M.evs.concat(w5 ? [] : [M.bonus]).forEach(([eid, type, title, date, t, dflt]) => {
    const k = seen[type] = (seen[type] || 0) + 1;
    if (sched.some((e) => isObj(e) && (e.id === eid || (e.scope === "cohort" && e.cohortId === id && e.type === type && e.date === date)))) { result.kept.push(date + " " + title); return; }
    const L = ref3(type), ref = type === "guest" ? L.find((e) => String(e.title || "").trim().slice(0, 3) === title.slice(0, 3)) : L[k - 1] || L[0];
    const time = t != null ? t : (ref && ref.time) || (L[0] && L[0].time) || (type === "free" && fct ? fct[1] : "") || dflt || "";
    const ev = { id: eid, type, title, time, scope: "cohort", cohortId: id, date };
    if (ref && time && ref.time === time && ref.end && ref.end > time) ev.end = ref.end;
    if (ref && /^https?:\/\//i.test(String(ref.url || ""))) { ev.url = ref.url; result.links++; }
    if (ref && ref.place && !/^https?:/i.test(String(ref.place))) ev.place = ref.place;
    sched.push(ev); result.events.push(date + (time ? " " + time : "") + " " + title);
  });
  const nc = Object.assign({}, c, { schedule: sched });
  if (isObj(c.landing)) {
    const L = clone(c.landing);
    ["hero", "pricing"].forEach((k) => { if (isObj(L[k]) && L[k].ctaLabel === M.cta[0]) { L[k].ctaLabel = M.cta[1]; result.cta.push(k); } });
    if (result.cta.length) nc.landing = L;
  }
  writes["content:moon"] = nc;
  // 체험(테스트) 계정: s1 → 4기 (없으면 3기에 하나뿐인 체험 계정)
  const s1 = get("stu:moon:s1");
  let pick = isObj(s1) && s1.demo === true ? ["stu:moon:s1", s1] : null;
  if (!pick) { const d3 = keys("stu:moon:").map((k) => [k, get(k)]).filter((x) => isObj(x[1]) && x[1].demo === true && x[1].cohortId === c3.id); if (d3.length === 1) pick = d3[0]; }
  if (!pick) result.test = "체험 계정을 찾지 못했어요";
  else if (pick[1].cohortId === id) result.test = pick[1].id + " 이미 " + M.name;
  else {
    const s = pick[1], from = (list.find((x) => isObj(x) && x.id === s.cohortId) || {}).name || s.cohortId, pk = "prog:moon:" + s.id, p = get(pk);
    writes[pick[0]] = Object.assign({}, s, { cohortId: id, status: "approved" });
    const reset = p != null && !DRS.isFresh(p);
    if (reset) writes[pk] = DRS.fresh();
    result.test = s.id + " " + from + " → " + M.name + (reset ? " · 진도 처음으로" : "");
  }
  return { writes, result };
}

/* ---------- 문대표 무료강의 1/27(수) 저녁 7시 30분 (대표님 요청 2026-12-24 · 4기 앞 무료강의) ----------
 * 11/17 무료강의 페이지를 그대로 다시 써요 — 바뀌는 건 날짜뿐 (카운트다운 · ‘N월 N일 무료강의에서 공개’ 글 · 공유 미리보기 날짜는 일정에서 저절로):
 *  · 일정 1/27(수) 19:30 · 선물 전자책: 첫 선물은 지금처럼 · 둘째 1/19(화) 저녁 7시 · 셋째 1/27(수) 저녁 7시 (11/17 때와 같은 간격 — 8일 전 · 강의 30분 전)
 *    공개일이 비었거나 지난해(1/1 전)인 선물만 고쳐요 — 강사가 이미 1월 날짜로 바꿔 둔 선물은 그대로
 *  · 포스터: 날짜만 고친 moon-thumb-0127.jpg (지금 11/17 포스터 · 예전 기본 포스터 · 빈 칸일 때만 — 강사가 바꾼 썸네일은 그대로)
 *  · 페이지 글의 날짜 ‘11월 17일(화)’ · ‘11/17(화)’ → ‘1월 27일(수)’ · ‘1/27(수)’ (‘언제 시작되나요?’ 답 · 신청 안내 — 주소 칸은 빼고)
 *  · 제목 · 전자책 링크 · 대표 영상 · 오픈채팅 · 사전 미션 · 아이비클래스 신청 링크는 그대로 (새 링크는 강사센터 › 무료강의 페이지에서 바꿔요)
 * AI 조교 · FAQ 검색 질문 3개 — 처음 넣은 기본 문구 그대로일 때만 (강사가 고친 답은 그대로):
 *  · 다음 주차 ‘매주 목요일’ → 1주차는 처음부터 · 2주차부터 그 주 강의 전 수요일 0시 (shared/schedule.js weekUnlock · 모든 강사 같은 규칙)
 *  · 과제 마감 ‘6일 뒤(수요일)’ → 수업 캘린더의 ‘N주차 과제 마감’ (보통 6일 뒤 — weekDeadline · 4기는 금요일)
 *  · 다시보기 ‘라이브 다음 날까지 · 예전 메뉴 이름’ → 지금 메뉴 이름 · 캘린더 ‘강의 녹화본 업로드’ 일정 (문대표는 강의 이틀 뒤 · 5주차 줌은 다음 날)
 * 읽기만 (고치지 않아요 · 결과에 제목만): 공지는 기수 구분 없이 4기 수강생에게도 보여요 — ‘3기’ · 지난 날짜가 들어간 공지 · 모든 기수에 들어가는 일정 목록 */
const MOON_FREE0127 = {
  liveAt: "2027-01-27T19:30", from: "2027-01-01",
  gifts: { 1: "2027-01-19T19:00", 2: "2027-01-27T19:00" },
  image: "assets/landing/moon-thumb-0127.jpg", oldImages: ["assets/landing/moon-thumb-1117.jpg", "assets/landing/moon-thumb.jpg"],
  words: [["11월 17일(화)", "1월 27일(수)"], ["11/17(화)", "1/27(수)"]],
  faq: {
    open: ["매주 목요일에 다음 주차 강의와 과제가 열립니다. ‘수업 캘린더’ 메뉴의 파란 점(강의 오픈)으로 날짜를 확인하세요.",
      "1주차는 처음부터 열려 있고, 2주차부터는 그 주 강의 전 수요일 0시(강의가 수요일이면 그날 0시)에 강의와 과제가 열려요. 주차별 강의 날짜는 ‘수업 캘린더’ 메뉴에서 확인할 수 있어요."],
    due: ["주차가 열리고 6일 뒤(수요일)가 과제 마감일입니다. 마감이 지나도 제출은 가능하지만, 수료식 전까지 필수 과제를 모두 통과해야 수료증이 나와요.",
      (dl) => "‘수업 캘린더’ 메뉴에 주차마다 ‘1주차 " + dl + "’처럼 마감일이 보여요. 보통 주차가 시작되고 6일 뒤예요. 마감이 지나도 제출은 가능하지만, 수료식 전까지 필수 과제를 모두 통과해야 수료증이 나와요."], // 12-24 운영에 들어간 글 그대로 — ‘수료식’ → ‘졸업식’은 2026-12-25-moon-grad-ceremony 가 따로 (체험 데이터 data.js 는 졸업식)
    replay: [/^라이브 다음 날까지 ‘(?:라이브 다시보기|정규교육 다시보기)’ 메뉴에 영상이 올라갑니다\. ‘수업 캘린더’ 메뉴에서 다음 라이브 시간도 확인할 수 있어요\.$/,
      (menu, rp) => "강의 녹화본은 ‘" + menu + "’ 메뉴에 올라가요. " + (rp ? "올라가는 날은 ‘수업 캘린더’의 ‘" + rp + "’ 일정에서 확인할 수 있어요." : "다음 강의 시간은 ‘수업 캘린더’ 메뉴에서 확인할 수 있어요.")]
  }
};
function moonFree0127(get) {
  const k = "content:moon", c = get(k), M = MOON_FREE0127;
  if (!isObj(c) || !isObj(c.freeClass)) return { writes: {}, result: { skipped: "문대표 무료강의 페이지 없음" } };
  const result = { liveAt: (c.freeClass.liveAt || "-") + " → " + M.liveAt, gifts: [], image: "", text: [], faqs: [], c4: "", noticeN: 0, notices: [], allCohorts: [] };
  const F = clone(c.freeClass);
  F.liveAt = M.liveAt;
  // 선물 전자책: 둘째 · 셋째만 (첫 선물은 지금처럼)
  const g = isObj(F.gifts) ? F.gifts : {}, items = Array.isArray(g.items) ? g.items : [];
  items.forEach((x, i) => {
    if (!isObj(x)) return;
    const to = M.gifts[i];
    if (to && (!x.openAt || String(x.openAt) < M.from)) { result.gifts.push((i + 1) + "번 " + (x.openAt || "-") + " → " + to); x.openAt = to; x.forceOpen = false; }
    else result.gifts.push((i + 1) + "번 그대로 (" + (x.forceOpen ? "지금 공개" : x.openAt || "-") + ")");
  });
  // 포스터 (진행 예정 강의 썸네일 = 첫 화면 그림 · 공유 미리보기 그림)
  const L = isObj(F.live) ? F.live : (F.live = {});
  if (L.image === M.image) result.image = "이미 1/27 포스터";
  else if (!L.image || M.oldImages.indexOf(L.image) >= 0) { result.image = (L.image || "빈 칸") + " → " + M.image; L.image = M.image; }
  else result.image = "강사 썸네일 그대로";
  // 페이지 글의 날짜 (주소 칸은 빼고)
  const fix = (v, path) => {
    if (typeof v === "string") {
      if (/^https?:\/\//i.test(v)) return v;
      let s = v; M.words.forEach((w) => { s = s.split(w[0]).join(w[1]); });
      if (s !== v) result.text.push(path);
      return s;
    }
    if (Array.isArray(v)) return v.map((x, i) => fix(x, path + "[" + i + "]"));
    if (isObj(v)) { const o = {}; Object.keys(v).forEach((kk) => { o[kk] = fix(v[kk], path ? path + "." + kk : kk); }); return o; }
    return v;
  };
  const nc = Object.assign({}, c, { freeClass: fix(F, "") });
  // AI 조교 · FAQ 검색 (처음 넣은 기본 문구일 때만)
  const cal = isObj(c.brand) && isObj(c.brand.cal) ? c.brand.cal : null, lab = (t, d) => (cal && isObj(cal.labels) && cal.labels[t]) || d;
  const autoReplay = !!(cal && Array.isArray(cal.types) && cal.types.indexOf("replay") >= 0 && cal.replayAfter != null);
  const ins = get("ins:moon"), mi = isObj(ins) && isObj(ins.menu) && Array.isArray(ins.menu.items) ? ins.menu.items.find((x) => isObj(x) && x.key === "replays") : null;
  const menu = (mi && mi.label) || "정규교육 다시보기";
  if (Array.isArray(c.faqs)) {
    const faqs = c.faqs.map((f) => {
      if (!isObj(f) || typeof f.a !== "string") return f;
      let a = null;
      if (f.a === M.faq.open[0]) { a = M.faq.open[1]; result.faqs.push("다음 주차 열리는 날"); }
      else if (f.a === M.faq.due[0]) { a = M.faq.due[1](lab("deadline", "과제 마감")); result.faqs.push("과제 마감"); }
      else if (M.faq.replay[0].test(f.a)) { a = M.faq.replay[1](menu, autoReplay ? lab("replay", "강의 녹화본 업로드") : ""); result.faqs.push("다시보기"); }
      return a == null ? f : Object.assign({}, f, { a });
    });
    if (result.faqs.length) nc.faqs = faqs;
  }
  // 읽기만: 4기 일정 수 · 4기 수강생에게도 보이는 공지 · 모든 기수 일정
  const cos = get("cohorts:moon"), co4 = Array.isArray(cos) ? cos.find((x) => isObj(x) && x.name === "4기") : null, sched = Array.isArray(c.schedule) ? c.schedule : [];
  result.c4 = co4 ? co4.id + " · 1주차 " + co4.startDate + " · 4기 일정 " + sched.filter((e) => isObj(e) && e.scope === "cohort" && e.cohortId === co4.id).length + "개" : "4기 없음";
  const notices = Array.isArray(c.notices) ? c.notices : [];
  result.noticeN = notices.length;
  notices.forEach((n) => {
    if (!isObj(n)) return;
    const t = String(n.title || ""), s = t + "\n" + String(n.body || ""), hit = [];
    if (/3기/.test(s)) hit.push("3기");
    if (/(1[0-2]|[1-9])월\s*\d{1,2}일|(?:^|[^\d])(1[0-2]|[1-9])\/\d{1,2}(?!\d)|20\d\d-\d\d-\d\d/.test(s)) hit.push("날짜");
    if (/매주\s*[월화수목금토일]요일/.test(s)) hit.push("매주 요일");
    if (hit.length) result.notices.push((n.pinned ? "고정 · " : "") + (n.date || "-") + " " + t.slice(0, 40) + " (" + hit.join(" · ") + ")");
  });
  sched.forEach((e) => {
    if (!isObj(e) || e.scope === "cohort") return;
    result.allCohorts.push((Number(e.week) || 1) + "주차 " + (["일", "월", "화", "수", "목", "금", "토"][Number(e.dow)] || "-") + "요일" + (e.time ? " " + e.time : "") + " " + (e.type || "") + " " + String(e.title || "").slice(0, 30));
  });
  return { writes: { [k]: nc }, result };
}

/* 문대표 3기 · 4기 함께 운영 (2026-12-24 대표님 요청) — ‘3기는 종료, 4기가 시작’
 *  ① 3기를 오늘부터 ‘종료’로 (co.closedOn · 끝나는 날 · 수료증 교육 기간 · 수강생 기록은 그대로 · 이미 종료면 그대로)
 *     3기 수강생은 지금처럼 평생 강의실 · 녹화 · 과제 · 1:1 요청을 써요 — 강사센터는 상단 기수 칩에서 3기 ↔ 4기를 골라 검수 · 답변
 *  ② 제목에 ‘3기’가 들어간 공지(보이는 기수를 안 정한 것만)는 3기 수강생에게만 — 4기 수강생 화면에는 안 보여요
 *  ③ 읽기만: 코치 수(코치는 기수와 상관없이 모든 기수를 맡아서 4기도 같은 코치 · 이름은 안 적어요) · 기수별 수강생 · 대기 수 */
const MOON3_CLOSE = { name3: "3기", name4: "4기", notice: /3기/ };
function moon3Close(get, keys) {
  const SCH = require("../../shared/schedule"), M = MOON3_CLOSE;
  const ck = "cohorts:moon", list = get(ck), c = get("content:moon");
  if (!Array.isArray(list) || !isObj(c)) return { writes: {}, result: { skipped: "문대표 기수 · 콘텐츠 없음" } };
  const c3 = list.find((x) => isObj(x) && x.id === "c4" && x.name === M.name3) || list.find((x) => isObj(x) && x.name === M.name3);
  const c4 = list.find((x) => isObj(x) && x.name === M.name4);
  if (!c3 || !c4) return { writes: {}, result: { skipped: (c3 ? "" : "3기 ") + (c4 ? "" : "4기 ") + "없음", names: list.map((x) => x && x.name) } };
  const today = kstDay(Date.now()), writes = {}, result = { today, c3: "", c4: "", notices: [], coaches: "", students: "" };
  // ① 3기 종료 — 진행 주차는 3기 커리큘럼 그대로 계산 (강사센터 DB.cohortWeeks 와 같게)
  const cu = c3.curriculumId && c3.curriculumId !== "main" ? (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === c3.curriculumId) : null;
  const all = ((cu ? cu.weeks : c.weeks) || []).length, wk = Number(c3.weeks) > 0 && Number(c3.weeks) < all ? Number(c3.weeks) : all;
  const st = SCH.cohortStatus(c3, wk, today), end = SCH.cohortEnd(c3, wk);
  if (st === "running") {
    writes[ck] = list.map((x) => (x === c3 ? Object.assign({}, x, { closedOn: today, recruiting: false }) : x));
    result.c3 = c3.id + " · " + c3.startDate + " ~ " + end + " · 진행 중 → 오늘(" + today + ")부터 종료";
  } else result.c3 = c3.id + " · " + c3.startDate + " ~ " + end + " · 이미 " + ({ ended: "종료", upcoming: "시작 전" }[st] || st) + "라 그대로";
  result.c4 = c4.id + " · 1주차 " + c4.startDate + " · " + SCH.cohortStatus(c4, wk, today);
  // ② ‘3기’ 공지는 3기만 (보이는 기수를 이미 정한 공지는 그대로)
  const notices = Array.isArray(c.notices) ? c.notices : [];
  let changed = 0;
  const nn = notices.map((n) => {
    if (!isObj(n) || !M.notice.test(String(n.title || ""))) return n;
    if (Array.isArray(n.cohortIds) && n.cohortIds.length) { result.notices.push("그대로(이미 정함) · " + String(n.title).slice(0, 40)); return n; }
    changed++; result.notices.push((n.pinned ? "고정 · " : "") + String(n.title).slice(0, 40) + " → 3기만");
    return Object.assign({}, n, { cohortIds: [c3.id] });
  });
  if (changed) writes["content:moon"] = Object.assign({}, c, { notices: nn });
  // ③ 읽기만
  const ins = get("ins:moon"), co = isObj(ins) && Array.isArray(ins.coaches) ? ins.coaches.filter(isObj) : [];
  result.coaches = "코치 " + co.length + "명 (사용 중 " + co.filter((x) => x.status === "active").length + "명) — 기수와 상관없이 3기 · 4기 모두 같은 권한";
  if (typeof keys === "function") {
    const ss = keys("stu:moon:").map((k) => get(k)).filter(isObj), on = (id) => ss.filter((s) => s.cohortId === id && s.status === "approved").length;
    result.students = "3기 수강 중 " + on(c3.id) + "명 · 4기 수강 중 " + on(c4.id) + "명";
  }
  return { writes, result };
}

/* 문대표 ‘수료식’ → ‘졸업식’ (2026-12-25 대표님 요청 ‘졸업식으로 진행하자’ — 기수가 끝나면 모두 ‘N기 졸업생’ · 학번처럼)
 *  ① 수업 캘린더 일정 이름의 ‘수료식’ → ‘졸업식’ (운영: 모든 기수 · 6주차 목요일 20:00 ‘수료식 · 성과 발표’ — 처음 만들 때 들어간 예시 일정 e6)
 *  ② AI 조교 · FAQ 검색 질문 · 답 · 태그의 ‘수료식’ → ‘졸업식’ (운영: ‘과제는 언제까지 내야 하나요?’ 답 — 12-24 무료강의 작업이 넣은 글)
 *     ‘수료증’ · ‘수료’는 그대로 — 필수 과제를 마치면 받는 증서라 졸업(기수가 끝나면 모두)과 뜻이 달라요
 *  ③ 읽기만: 바꾼 ‘모든 기수’ 일정이 기수마다 수강생 화면에 보이는지 (db.js events 와 같게 — 그 기수 진행 주차 안일 때만 날짜가 생겨요 · 5주 과정엔 6주차가 없어요)
 *     · 공지 · 커리큘럼 같은 다른 곳에 남은 ‘수료식’ 개수(강사가 쓴 글이라 고치지 않아요)
 *  다시 돌려도 그대로 (‘수료식’이 없으면 바뀐 것 없음) */
const MOON_GRAD = { from: "수료식", to: "졸업식" };
function moonGradCeremony(get) {
  const SCH = require("../../shared/schedule"), M = MOON_GRAD;
  const k = "content:moon", c = get(k);
  if (!isObj(c)) return { writes: {}, result: { skipped: "문대표 콘텐츠 없음" } };
  const has = (s) => typeof s === "string" && s.indexOf(M.from) >= 0, rep = (s) => String(s).split(M.from).join(M.to);
  const faqHas = (f) => isObj(f) && (has(f.q) || has(f.a) || (Array.isArray(f.tags) && f.tags.some(has)));
  const DOWS = ["일", "월", "화", "수", "목", "금", "토"];
  const rule = (e) => (e.scope === "cohort" ? "기수 일정 " + (e.cohortId || "-") + " · " + (e.date || "-") : "모든 기수 · " + (Number(e.week) || 1) + "주차 " + (DOWS[Number(e.dow)] || "-") + "요일") + (e.time ? " " + e.time : "");
  const result = { schedule: [], faqs: [], shows: [], others: [] }, nc = Object.assign({}, c), renamed = [];
  // ① 일정 이름
  if (Array.isArray(c.schedule) && c.schedule.some((e) => isObj(e) && has(e.title))) {
    nc.schedule = c.schedule.map((e) => {
      if (!isObj(e) || !has(e.title)) return e;
      const ne = Object.assign({}, e, { title: rep(e.title) });
      renamed.push(ne); result.schedule.push(rule(e) + " · " + String(e.title).slice(0, 30) + " → " + ne.title.slice(0, 30));
      return ne;
    });
  }
  // ② AI 조교 · FAQ
  if (Array.isArray(c.faqs) && c.faqs.some(faqHas)) {
    nc.faqs = c.faqs.map((f) => {
      if (!faqHas(f)) return f;
      const nf = Object.assign({}, f);
      if (has(f.q)) nf.q = rep(f.q);
      if (has(f.a)) nf.a = rep(f.a);
      if (Array.isArray(f.tags)) nf.tags = f.tags.map((t) => (has(t) ? rep(t) : t));
      result.faqs.push(String(nf.q || nf.id || "-").slice(0, 30));
      return nf;
    });
  }
  // ③ 읽기만: 바꾼 ‘모든 기수’ 일정이 기수마다 보이는지 (진행 주차 = 강사센터 DB.cohortWeeks 와 같게)
  const cos = get("cohorts:moon"), list = Array.isArray(cos) ? cos.filter((x) => isObj(x) && x.kind !== "vod") : [];
  const weeksN = (co) => { const cu = co.curriculumId && co.curriculumId !== "main" ? (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === co.curriculumId) : null; const all = ((cu ? cu.weeks : c.weeks) || []).length, n = Number(co.weeks) || 0; return n > 0 && n < all ? n : all; };
  renamed.filter((e) => e.scope !== "cohort").forEach((e) => {
    result.shows.push(e.title.slice(0, 30) + ": " + (list.length ? list.map((co) => { const n = weeksN(co); return co.name + " " + ((Number(e.week) || 1) <= n ? SCH.weekDow(co, e.week, e.dow) : "안 보임(" + n + "주 과정)"); }).join(" · ") : "기수 없음"));
  });
  const count = (v) => (typeof v === "string" ? v.split(M.from).length - 1 : Array.isArray(v) ? v.reduce((n, x) => n + count(x), 0) : isObj(v) ? Object.keys(v).reduce((n, kk) => n + count(v[kk]), 0) : 0);
  Object.keys(nc).forEach((kk) => { const n = count(nc[kk]); if (n) result.others.push(kk + " " + n + "곳"); });
  if (!result.schedule.length && !result.faqs.length) return { writes: {}, result: Object.assign(result, { none: "바뀐 것 없음 (‘수료식’ 일정 · FAQ 없음)" }) };
  return { writes: { [k]: nc }, result };
}

/** 문대표 졸업식 = 졸업 다음 주 목요일 저녁 8시 (2026-12-25 대표님 ‘졸업 다음주 목요일로’ · 2026-12-25-moon-grad-ceremony 다음)
 *  ① 이름에 ‘졸업식’이 든 ‘모든 기수’ 일정(운영: 6주차 목요일 20:00 ‘졸업식 · 성과 발표’ — 3기 · 4기는 5주 과정이라 어느 기수에도 안 보였어요)을
 *     ‘졸업 다음 주’ 일정(scope: "grad" · db.js gradEventDate)으로: 기수마다 졸업일이 있는 주(월~일) 다음 주 목요일 · 시간 그대로(없으면 20:00)
 *     · since 2026-12-25 = 그보다 앞선 졸업식은 만들지 않아요(예전에 졸업한 1기 · 2기에 없던 졸업식이 생기지 않게)
 *     · week 99 = 배포 전에 열어 둔 옛 화면은 scope 를 몰라 ‘N주차’로 계산해서, 99주차면 어느 기수에도 안 보여요(admin.js GRAD_OLD_WEEK 와 같게)
 *  ② 읽기만: 기수마다 졸업일 → 졸업식 날짜(db.js 와 같게 — 졸업일 = 마지막 주차가 끝나는 날 · 강사가 ‘졸업 처리’를 먼저 누르면 그날)
 *  다시 돌려도 그대로 (이미 ‘졸업 다음 주’면 바뀐 것 없음 · ‘졸업식’ 모든 기수 일정이 없으면 만들지 않아요) */
const MOON_GRAD_THU = { name: "졸업식", dow: 4, time: "20:00", since: "2026-12-25", oldWeek: 99 };
function moonGradThu(get) {
  const SCH = require("../../shared/schedule"), M = MOON_GRAD_THU;
  const k = "content:moon", c = get(k);
  if (!isObj(c) || !Array.isArray(c.schedule)) return { writes: {}, result: { skipped: "문대표 콘텐츠 · 일정 없음" } };
  const DOWS = ["일", "월", "화", "수", "목", "금", "토"];
  const hit = (e) => isObj(e) && e.scope !== "cohort" && typeof e.title === "string" && e.title.indexOf(M.name) >= 0;
  const result = { changed: [], kept: [], shows: [] };
  let n = 0;
  const sched = c.schedule.map((e) => {
    if (!hit(e)) return e;
    if (e.scope === "grad") { result.kept.push("졸업 다음 주 " + (DOWS[Number(e.dow)] || "-") + "요일" + (e.time ? " " + e.time : "") + " · " + e.title.slice(0, 30)); return e; }
    const ne = Object.assign({}, e, { scope: "grad", dow: M.dow, time: e.time || M.time, week: M.oldWeek, since: M.since });
    delete ne.cohortId; delete ne.date;
    n++;
    result.changed.push("모든 기수 · " + (Number(e.week) || 1) + "주차 " + (DOWS[Number(e.dow)] || "-") + "요일" + (e.time ? " " + e.time : "") + " → 졸업 다음 주 " + DOWS[M.dow] + "요일 " + ne.time + " · " + e.title.slice(0, 30));
    return ne;
  });
  // ② 읽기만: 기수마다 졸업식 날짜 (진행 주차 = 강사센터 DB.cohortWeeks 와 같게)
  const cos = get("cohorts:moon"), list = Array.isArray(cos) ? cos.filter((x) => isObj(x) && x.kind !== "vod" && typeof x.startDate === "string") : [];
  const weeksN = (co) => { const cu = co.curriculumId && co.curriculumId !== "main" ? (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === co.curriculumId) : null; const all = ((cu ? cu.weeks : c.weeks) || []).length, w = Number(co.weeks) || 0; return w > 0 && w < all ? w : all; };
  const gradOf = (co) => { const end = SCH.cohortEnd(co, weeksN(co)), cl = SCH.closedOn(co); return cl && cl < end ? cl : end; };
  sched.filter((e) => isObj(e) && e.scope === "grad").forEach((e) => {
    result.shows.push(String(e.title).slice(0, 30) + ": " + (list.length ? list.map((co) => { const g = gradOf(co), d = SCH.nextWeekDow(g, Number(e.dow) || 0); return co.name + " " + (!e.since || d >= e.since ? d + "(" + g + " 졸업)" : "안 보임(" + g + " 졸업 · 예전 기수)"); }).join(" · ") : "기수 없음"));
  });
  if (!n) return { writes: {}, result: Object.assign(result, { none: result.kept.length ? "바뀐 것 없음 (이미 ‘졸업 다음 주’)" : "바뀐 것 없음 (‘졸업식’ 모든 기수 일정 없음)" }) };
  return { writes: { [k]: Object.assign({}, c, { schedule: sched }) }, result };
}

/* ---------- 문대표 4기 안내 공지 (2026-12-26 대표님 ‘좋아 이렇게 최종 배포 진행해줘’ — 12-26 보여 드린 초안 그대로) ----------
 * 강사센터 ‘클래스 소식 (공지)’ › ‘공지 쓰기’로 올리는 것과 같은 공지 하나: 보이는 기수 4기만 · 상단 고정(필독) · 게시일 오늘(한국 날짜) · 목록 맨 앞
 *  · 초안의 빈칸 둘은 대괄호가 그대로 보이지 않게: 강의장 주소 → ‘3층 강의장’(수업 캘린더 장소와 같게) · ‘이용 기간’ 줄은 빼요
 *    (학생증에 강사센터 · 마스터에서 정한 수강 기간이 그대로 나와요 — 정하기 전에는 ‘평생’) · 대표님이 강사센터 공지 ‘수정’으로 언제든 고쳐요
 *  · 넣기 전에 글이 지금 데이터와 같은지 봐요 — 하나라도 다르면 넣지 않고 다른 곳을 적어요(대표님 확인 · 글을 고쳐 다시):
 *    4기(이름 4기 · 하나) 1주차 강의일 · 진행 주차 수 · 주차마다 날짜 · 시간 · 장소 · 주제 · 과제 마감(db.js lectureOf · weekDeadline 과 같게)
 *    · 4기 특별 일정(메타버스 3회 · 초청강사 3회 — 날짜 · 시간 · 이름) · 졸업식(졸업 다음 주 목요일 20:00 — db.js gradEventDate 와 같게)
 *    · 글에 나오는 수강생 메뉴가 켜져 있고 이름이 같은지 (AI 조교는 이름에 ‘AI 조교’)
 *  · 제목이 ‘4기 입학 안내’로 시작하는 공지가 이미 있으면(대표님이 먼저 직접 올렸을 때도) 넣지 않아요 · 다시 돌려도 그대로 */
const MOON4_NOTICE = {
  id: "n-m4-guide", title: "4기 입학 안내 · 1/30(토) 개강 일정과 강의실 이용 방법", same: /^\s*4기 입학 안내/,
  cohort: "4기", start: "2027-01-30", weeks: 5,
  // 주차 강의 [날짜, 시작, 끝, 장소, 주제(띄어쓰기 빼고 비교), 과제 마감]
  lec: [
    ["2027-01-30", "10:00", "14:00", "3층", "해외 건기식 OT", "2027-02-05"],
    ["2027-02-06", "10:00", "14:00", "3층", "브랜딩", "2027-02-12"],
    ["2027-02-13", "10:00", "14:00", "3층", "자사몰", "2027-02-19"],
    ["2027-02-20", "10:00", "14:00", "2층", "자동화", "2027-02-26"],
    ["2027-02-24", "19:00", "22:00", "ZOOM 라이브", "광고의 모든 것", "2027-02-26"]
  ],
  // 4기 특별 일정 [날짜, 시작, 이름(띄어쓰기 빼고 비교)]
  evs: [["2027-02-03", "19:00", "메타버스 1회차"], ["2027-02-10", "19:00", "메타버스 2회차"], ["2027-02-17", "19:00", "메타버스 3회차"],
    ["2027-02-23", "19:00", "오대표 - 네이버 광고"], ["2027-02-25", "19:00", "김대표 - 쿠팡 광고"], ["2027-02-26", "19:00", "이대표 - 네이버 바이럴 광고"]],
  grad: ["2027-03-11", "20:00"],
  // 글에 나오는 수강생 메뉴 [key, 이름]
  menus: [["curriculum", "주차별 강의"], ["missions", "과제 · 미션"], ["replays", "정규교육 다시보기"], ["schedule", "수업 캘린더"], ["qna", "질문 · 요청"], ["library", "강의 자료함"], ["certificate", "수료증 발급"], ["bot", "AI 조교"]],
  body: [
    "4기 여러분, 두잉고 입학을 진심으로 환영합니다!",
    "5주 동안 함께할 수업 일정과 강의실 이용 방법을 정리했어요. 개강 전에 꼭 한 번 읽어 주세요.",
    "",
    "## 개강",
    "- 첫 수업: **1월 30일 (토) 오전 10시 ~ 오후 2시** · 1주차 오프라인 강의",
    "- 장소: 3층 강의장",
    "",
    "## 주차별 수업 (1~4주차 오프라인 · 5주차 ZOOM)",
    "1. 1주차 · 1/30 (토) 10:00~14:00 · 해외 건기식 OT · 3층",
    "2. 2주차 · 2/6 (토) 10:00~14:00 · 브랜딩 · 3층",
    "3. 3주차 · 2/13 (토) 10:00~14:00 · 자사몰 · 3층",
    "4. 4주차 · 2/20 (토) 10:00~14:00 · 자동화 · 2층",
    "5. 5주차 · 2/24 (수) 19:00~22:00 · 광고의 모든 것 · ZOOM 라이브",
    "",
    "> 과제 마감은 매주 금요일이에요. 1주차 2/5 · 2주차 2/12 · 3주차 2/19 · 4주차와 5주차 2/26",
    "",
    "## 특별 일정",
    "- 챌린지 강의 (메타버스) 1~3회차: 2/3 · 2/10 · 2/17 (수) 저녁 7시",
    "- 초청강사 특강 (저녁 7시): 2/23 (화) 오대표 - 네이버 광고 · 2/25 (목) 김대표 - 쿠팡 광고 · 2/26 (금) 이대표 - 네이버 바이럴 광고",
    "- 졸업식 · 성과 발표: **3월 11일 (목) 저녁 8시**",
    "",
    "입장 링크와 장소는 ‘수업 캘린더’ 메뉴에 올려 드려요. 링크가 있는 일정은 ‘입장하기’ 버튼으로 바로 들어갈 수 있어요.",
    "",
    "## 강의실 이용 방법",
    "- 로그인: 휴대폰 · PC 어디서든 **이름 + 휴대폰 번호 뒷자리 4자리**",
    "- 학생증: 처음 로그인하면 4기 학생증이 떠요. 이용 기간도 학생증에 적혀 있어요.",
    "- 강의 · 과제: ‘주차별 강의’에서 강의를 보고, ‘과제 · 미션’에서 주차별로 과제를 내요.",
    "- 녹화본: ‘정규교육 다시보기’ 메뉴에 올라가요. 올라가는 날은 ‘수업 캘린더’에서 볼 수 있어요.",
    "- 질문: ‘질문 · 요청’ 메뉴에서 FAQ를 먼저 찾아보고, 해결이 안 되면 1:1 요청을 남겨 주세요. 문대표 AI 조교에게 먼저 물어봐도 좋아요.",
    "- 강의 자료함: 4기 수강생 전용 자료예요. 무단 복사 · 캡처 · 외부 공유는 금지입니다.",
    "",
    "## 졸업과 수료증",
    "졸업식 전까지 필수 과제를 모두 통과하면 ‘수료증 발급’ 메뉴에서 이름이 들어간 수료증을 받을 수 있어요.",
    "",
    "궁금한 점은 언제든 ‘질문 · 요청’ 메뉴로 남겨 주세요. 5주 동안 끝까지 함께 달려 봐요!"
  ].join("\n")
};
/** 글과 지금 데이터 비교 (읽기만) — 운영 공개 데이터(일정 · 공지 없음)로 미리 돌려 볼 때도 써요 */
function moon4NoticeCheck(get) {
  const SCH = require("../../shared/schedule"), DR = require("../../shared/data-rules"), M = MOON4_NOTICE;
  const list = get("cohorts:moon"), c = get("content:moon"), ins = get("ins:moon");
  if (!Array.isArray(list) || !isObj(c)) return { skipped: "문대표 기수 · 콘텐츠 없음" };
  const f4 = list.filter((x) => isObj(x) && x.name === M.cohort);
  if (f4.length !== 1) return { skipped: "4기가 " + f4.length + "개예요 (대표님 확인)" };
  const c4 = f4[0], nz = (s) => String(s == null ? "" : s).replace(/\s+/g, ""), diff = [];
  const cu = c4.curriculumId && c4.curriculumId !== "main" ? (Array.isArray(c.curricula) ? c.curricula : []).find((x) => isObj(x) && x.id === c4.curriculumId) : null;
  const wl = (cu ? cu.weeks : c.weeks) || [], all = wl.length, w = Number(c4.weeks) || 0, wk = w > 0 && w < all ? w : all;
  const md = (d) => Number(String(d).slice(5, 7)) + "/" + Number(String(d).slice(8, 10));
  const res = { cohort: c4.id + " · 1주차 " + (c4.startDate || "-") + " · " + wk + "주", lectures: [], events: [], grad: "", menus: [] };
  if (c4.startDate !== M.start) diff.push("1주차 강의일 " + (c4.startDate || "-") + " (글: " + M.start + ")");
  if (wk !== M.weeks) diff.push("진행 주차 " + wk + "주 (글: " + M.weeks + "주)");
  // 주차 강의 (db.js lectureOf 와 같게 — 비운 칸은 기수 기본값 · 온라인 주차는 기본 장소를 안 붙여요)
  const b = isObj(c.brand) ? c.brand : {};
  M.lec.forEach((L, i) => {
    const n = i + 1, ov = isObj(c4.classOver) && isObj(c4.classOver[String(n)]) ? c4.classOver[String(n)] : {}, on = ov.mode === "online", wt = isObj(wl[i]) ? wl[i].title : "";
    const got = n <= wk ? [SCH.classDate(c4, n), ov.time || c4.classTime || b.liveTime || "", ov.end || (ov.time ? "" : c4.classEnd || ""), ov.place || (on ? "" : c4.classPlace || ""), ov.topic || wt || "", SCH.weekDeadline(c4, n)] : null;
    const line = n + "주차 " + (got ? md(got[0]) + " " + got[1] + "~" + got[2] + " · " + got[3] + " · " + got[4] + " · 마감 " + md(got[5]) : "없음");
    const same = got && got[0] === L[0] && got[1] === L[1] && got[2] === L[2] && nz(got[3]) === nz(L[3]) && nz(got[4]) === nz(L[4]) && got[5] === L[5];
    res.lectures.push(line + (same ? "" : " ← 글: " + md(L[0]) + " " + L[1] + "~" + L[2] + " · " + L[3] + " · " + L[4] + " · 마감 " + md(L[5])));
    if (!same) diff.push(line);
  });
  // 4기 특별 일정 (scope cohort · 날짜 · 시작 · 이름)
  const sc = Array.isArray(c.schedule) ? c.schedule.filter(isObj) : [];
  M.evs.forEach((E) => {
    const hit = sc.find((e) => e.scope === "cohort" && e.cohortId === c4.id && e.date === E[0] && (e.time || "") === E[1] && nz(e.title) === nz(E[2]));
    res.events.push(md(E[0]) + " " + E[1] + " " + E[2] + (hit ? "" : " ← 없음"));
    if (!hit) diff.push("특별 일정 " + md(E[0]) + " " + E[1] + " " + E[2] + " 없음");
  });
  // 졸업식: 졸업 다음 주 일정(scope grad) — 졸업일 = 마지막 주차가 끝나는 날(강사가 ‘졸업 처리’를 먼저 누르면 그날)
  const end = SCH.cohortEnd(c4, wk), cl = SCH.closedOn(c4), gd = cl && cl < end ? cl : end;
  const gs = sc.filter((e) => e.scope === "grad" && typeof e.title === "string" && e.title.indexOf("졸업식") >= 0).map((e) => ({ d: SCH.nextWeekDow(gd, Number(e.dow) || 0), t: e.time || "", since: e.since || "" }));
  const g = gs.find((x) => x.d === M.grad[0] && x.t === M.grad[1] && (!x.since || x.d >= x.since));
  res.grad = gs.length ? gs.map((x) => md(x.d) + " " + x.t).join(" · ") + (g ? "" : " ← 글: " + md(M.grad[0]) + " " + M.grad[1]) : "졸업식 일정 없음";
  if (!g) diff.push(gs.length ? "졸업식 " + res.grad : res.grad);
  // 수강생 메뉴 (강사별 메뉴 구성 — shared/data-rules menuConfig 와 같게 · 예전 이름은 기본 이름으로)
  if (isObj(ins)) {
    const X = DR.make({ db: () => ({ instructors: [Object.assign({}, JSON.parse(JSON.stringify(ins)), { id: "moon" })] }), setDb: () => {}, seed: () => ({}), save: () => true, remote: () => true, storeGet: (k, fb) => fb, storeSet: () => true });
    const items = X.menuConfig("moon").items, def = {};
    X.STUDENT_MENUS.forEach((d) => { def[d.key] = d.label; });
    M.menus.forEach((m) => {
      const it = items.find((x) => isObj(x) && x.key === m[0]), on = !!(it && it.on);
      const name = m[0] === "bot" ? String(b.botName || X.botNameOf((isObj(b) && b.instructor) || ins.displayName || "")) : (it && it.label) || def[m[0]] || "";
      const ok = on && (m[0] === "bot" ? name.indexOf(m[1]) >= 0 : nz(name) === nz(m[1]));
      res.menus.push(name + (on ? "" : " (꺼짐)") + (ok ? "" : " ← 글: " + m[1]));
      if (!ok) diff.push("메뉴 " + name + (on ? "" : " (꺼짐)") + " (글: " + m[1] + ")");
    });
  } else diff.push("강사 계정 없음");
  return { c4, c, diff, res };
}
function moon4Notice(get) {
  const M = MOON4_NOTICE, k = "content:moon", chk = moon4NoticeCheck(get);
  if (chk.skipped) return { writes: {}, result: { skipped: chk.skipped } };
  const { c4, c, diff, res } = chk, notices = Array.isArray(c.notices) ? c.notices : [];
  const dup = notices.find((n) => isObj(n) && M.same.test(String(n.title || "")));
  if (dup) return { writes: {}, result: Object.assign(res, { none: "바뀐 것 없음 (이미 있는 공지: " + (dup.date || "-") + " " + String(dup.title).slice(0, 40) + ")" }) };
  if (diff.length) return { writes: {}, result: Object.assign(res, { skipped: "글과 다른 곳이 있어 넣지 않았어요 (대표님 확인): " + diff.join(" / ") }) };
  const id = notices.some((n) => isObj(n) && n.id === M.id) ? M.id + "-" + Date.now().toString(36) : M.id;
  const n = { id, title: M.title, body: M.body, images: [], videos: [], date: kstDay(Date.now()), pinned: true, cohortIds: [c4.id] };
  res.notice = "넣음 · " + c4.id + "(4기)만 · 상단 고정 · 게시일 " + n.date + " · " + M.title + " · 공지 " + notices.length + " → " + (notices.length + 1) + "개";
  return { writes: { [k]: Object.assign({}, c, { notices: [n].concat(notices) }) }, result: res };
}

/* ---------- 첫 화면 ‘강사 모집’ 배너 → ‘2027 강사 공개 모집’ (대표님 요청 2026-12-28) ----------
 * 3D 강사 모집 배너(art recruit · 없으면 vb3 · 없으면 파트너스로 가는 배너) 한 장의 문구 · 링크만 바꿔요:
 *   작은 글씨 TEACHER · 제목 ‘2027 / 강사 공개 모집’(화면에서 2027 을 크게) · 아래 ‘지금 바로 지원하기’(빨간 버튼 모양) · 링크 #/vod/recruit (지원서 화면)
 * 자리 · 색 · 3D 꾸밈 · 켜고 끔 · 노출 기간은 그대로 · 이미 바꿨으면 그대로 · 그런 배너가 없으면 맨 뒤에 새로 넣어요 (마스터 › 첫 화면 배너에서 고치거나 꺼요) */
const RC27 = { eyebrow: "TEACHER", title: "2027\n강사 공개 모집", sub: "지금 바로 지원하기", href: "#/vod/recruit" };
function recruit2027Banner(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod);
  if (!Array.isArray(v.banners)) v.banners = [];
  const bs = v.banners, txt = (b) => isObj(b) && b.kind !== "img";
  const b = bs.find((x) => txt(x) && x.art === "recruit") || bs.find((x) => txt(x) && x.id === "vb3") || bs.find((x) => txt(x) && /^#\/vod\/partners(?:[?/]|$)/.test(String(x.href || "")));
  if (b && b.href === RC27.href && b.title === RC27.title) return { writes: {}, result: { none: "바뀐 것 없음 (이미 2027 강사 공개 모집 배너: " + b.id + ")" } };
  const note = (x) => (x.on === false ? " · 지금 꺼져 있어요(마스터 › 첫 화면 배너에서 켜요)" : "") + (x.to && x.to < kstDay(Date.now()) ? " · 노출 기간(" + x.to + "까지)이 지났어요" : "");
  if (b) {
    const was = String(b.title || "").replace(/\n/g, " ").slice(0, 30);
    Object.assign(b, RC27); if (!b.art) b.art = "recruit";
    return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { banner: b.id + " · ‘" + was + "’ → ‘2027 강사 공개 모집’ · 링크 " + RC27.href + " · " + (bs.indexOf(b) + 1) + "/" + bs.length + "번째 그대로" + note(b) } };
  }
  const nb = Object.assign({ id: "vb-rc27" + (bs.some((x) => isObj(x) && x.id === "vb-rc27") ? "-" + Date.now().toString(36) : "") }, RC27, { art: "recruit", color: ["#0b0b10", "#2a0a14"], dark: true, on: true });
  bs.push(nb);
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { banner: "새로 넣음 · " + nb.id + " · 맨 뒤(" + bs.length + "번째) · 링크 " + RC27.href } };
}

/* ---------- 부알남 ‘블로그 수익화 공식’ 정식 오픈 (대표님 요청 2027-01-01) ----------
 * v4 에 상세 이미지 16장(이미지만 · 비어 있을 때만) · 상세 맨 위 영상(공개 홍보 영상) · 수강권 6개월 390,000원(정가 590,000원) · 12개월 490,000원(정가 790,000원)
 * · 커리큘럼 21강(1강 · 2강 무료 미리보기 · 강의 영상 링크는 강사센터/마스터 클래스 편집에서) · 제목 · 부제 · 카드 글씨 · 한 줄 · 자주 묻는 질문 8개 · 강사 소개 · 코멘트
 * 글은 2026-11-30 값(bualblog.js) 그대로일 때만 바꿔요 (마스터가 고친 글은 그대로) · 가격 · 수강권 · 영상은 대표님이 정한 값으로
 * 커리큘럼은 예전 43강(v4b-)이고 영상이 하나도 없을 때만 21강으로 (영상이 붙어 있으면 그대로 두고 결과에 남겨요)
 * 결제 가격표(vcat)의 v4 줄(제목 · 가격 · 수강권)도 같이 맞춰요 — 서버가 이 표로 결제 금액을 다시 계산해요 (줄이 없으면 새로 넣어요) */
// 칸 목록은 마스터 저장(vod-pay.js P_KEYS)과 같아요 — 2027-01-01 얼리버드 단계(tiers)를 다시 넣으면서 여기도 같이 (이미 돈 일회성 작업은 다시 돌지 않아요)
const VCAT_KEYS = ["id", "title", "type", "status", "price", "sale", "saleEnd", "plans", "tiers", "accessDays", "eventAt", "eventMin", "seats", "next", "ebPrice", "ebDays", "coach", "tea", "dg", "iid", "share", "shipFee", "stock"];
function bualFormula(get) {
  const { BUAL_FORMULA: N, BUAL_FORMULA_TEXT } = require("./bualformula"), { BUAL_BLOG: O } = require("./bualblog");
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), i = v.products.findIndex((x) => isObj(x) && x.id === "v4");
  if (i < 0) return { writes: {}, result: { skipped: "v4 클래스 없음" } };
  const p = v.products[i];
  if (p.iid !== "logic" && String(p.creator || "").trim() !== "부알남") return { writes: {}, result: { skipped: "v4 가 부알남 클래스가 아님 (그대로)" } };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), result = {};
  const txt = BUAL_FORMULA_TEXT.filter((k) => same(p[k], O[k]) && !same(p[k], N[k]));
  txt.forEach((k) => { p[k] = clone(N[k]); });
  const kept = BUAL_FORMULA_TEXT.filter((k) => !same(p[k], N[k]));
  result.text = (txt.length ? "바꿈 " + txt.join(" · ") : "바꾼 글 없음") + (kept.length ? " (마스터가 고쳐서 그대로: " + kept.join(" · ") + ")" : "");
  const was = (p.sale != null && p.sale !== "" ? p.sale : p.price) + " · 수강권 " + JSON.stringify(p.plans || {});
  ["price", "sale", "saleEnd", "plans"].forEach((k) => { p[k] = clone(N[k]); });
  result.price = "6개월 390,000원(정가 590,000원) · 12개월 490,000원(정가 790,000원) — 예전 " + was;
  const tz = String(p.teaser || "").trim();
  p.teaser = N.teaser; delete p.teaserOff;
  result.teaser = tz ? (tz === N.teaser ? "이미 같은 영상" : "다른 영상 → 대표님 홍보 영상으로 바꿈") : "넣음 (상세 맨 위 영상)";
  if (!(p.detailImgs || []).length && !p.introImg) { p.detailImgs = clone(N.detailImgs); p.detailMode = N.detailMode; result.detail = "상세 이미지 " + N.detailImgs.length + "장 · 이미지만"; }
  else result.detail = "그대로 (이미 상세 이미지 " + ((p.detailImgs || []).length || 1) + "장 — 마스터 › 클래스 편집 › 상세페이지에서 확인)";
  const ls = (p.curriculum || []).reduce((a, c) => a.concat(isObj(c) && Array.isArray(c.lessons) ? c.lessons.filter(isObj) : []), []);
  const vids = ls.filter((l) => String(l.video || "").trim()).length;
  if (ls.some((l) => /^v4f-/.test(String(l.id || "")))) result.curriculum = "이미 21강 (그대로)";
  else if (!ls.length || (ls.every((l) => /^v4b-/.test(String(l.id || ""))) && !vids)) { p.curriculum = clone(N.curriculum); result.curriculum = "예전 " + ls.length + "강 → 21강 · 무료 미리보기 1강 · 2강 (영상 링크는 강사센터에서)"; }
  else result.curriculum = "그대로 (영상이 붙은 강의 " + vids + "개 · 마스터가 고친 커리큘럼 " + ls.length + "강 — 21강 · 미리보기는 클래스 편집에서)";
  const writes = { meta: Object.assign({}, meta, { vod: v }) };
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    const j = cat.products.findIndex((x) => isObj(x) && x.id === "v4"), list = cat.products.slice();
    if (j >= 0) list[j] = Object.assign({}, list[j], { title: p.title, price: p.price, sale: p.sale, saleEnd: p.saleEnd, plans: clone(p.plans) });
    else { const row = {}; VCAT_KEYS.forEach((k) => { if (p[k] !== undefined) row[k] = clone(p[k]); }); list.push(row); }
    writes.vcat = Object.assign({}, cat, { products: list });
    result.vcat = j >= 0 ? "v4 가격표 맞춤" : "v4 가격표 줄 새로 넣음";
  } else result.vcat = "가격표 없음 (마스터가 저장하면 만들어져요)";
  return { writes, result };
}

/* ---------- 부알남 커리큘럼 4개 파트 · 줄인 강 제목 · 1~10강 길이 · 1강 · 2강 미리보기 영상 (대표님 요청 2027-01-01 ‘신대표처럼 Part 1 · 1-1 / 1-2’) ----------
 * 운영 v4 는 2027-01-01-bual-formula 로 한 파트 21강(v4f-01 ~ 21 · ‘부알남의 블로그 수익화 공식 NN강’)이 됐어요. 같은 21강을 4개 파트로 나눠요 (bualformula.js PARTS):
 *  · 강마다 지금 값(영상 · 길이 · 설명 · 자료 · 미리보기 표시 · 분)은 그대로 옮기고, 제목은 처음 자동 제목 그대로(또는 빈 칸)일 때만 줄인 제목으로
 *  · 1강 · 2강 영상 칸이 비어 있을 때만 공개 미리보기 영상 · 길이를 모르는 강(1~10강)만 재생목록에서 본 길이를 넣어요
 *  · v4f-01 ~ 21 이 아닌 강의가 섞여 있으면(마스터가 바꾼 커리큘럼) 그대로 두고 알려 줘요 · 이미 4개 파트면 그대로 */
function bualParts(get) {
  const BF = require("./bualformula");
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), p = v.products.find((x) => isObj(x) && x.id === "v4");
  if (!p) return { writes: {}, result: { skipped: "v4 클래스 없음" } };
  if (p.iid !== "logic" && String(p.creator || "").trim() !== "부알남") return { writes: {}, result: { skipped: "v4 가 부알남 클래스가 아님 (그대로)" } };
  const chs = (Array.isArray(p.curriculum) ? p.curriculum : []).filter(isObj), ls = chs.reduce((a, c) => a.concat(Array.isArray(c.lessons) ? c.lessons.filter(isObj) : []), []);
  if (chs.map((c) => c.id).join() === BF.PARTS.map((c) => c.id).join()) return { writes: {}, result: { skipped: "이미 4개 파트 (그대로)" } };
  const ids = Array.from({ length: 21 }, (_, i) => "v4f-" + String(i + 1).padStart(2, "0")), byId = {};
  ls.forEach((l) => { byId[String(l.id || "")] = l; });
  if (ls.length !== 21 || !ids.every((id) => byId[id])) return { writes: {}, result: { skipped: "v4f-01 ~ 21 21강 커리큘럼이 아님 (지금 " + ls.length + "강 · 마스터가 바꾼 커리큘럼 그대로 — 파트는 마스터 › 클래스 편집에서)" } };
  const cnt = { title: 0, kept: 0, video: 0, dur: 0 };
  const lessonOf = (n) => {
    const l = clone(byId[ids[n - 1]]), t = String(l.title || "").trim(), url = BF.PREVIEW_URL(n), sec = BF.DUR[n - 1] || 0;
    if (!t || t === BF.AUTO_TITLE(n)) { l.title = BF.TITLES[n - 1]; cnt.title++; } else cnt.kept++;
    if (url && !String(l.video || "").trim()) { l.video = url; delete l.durSec; delete l.durKey; cnt.video++; }
    if (sec && !(Number(l.durSec) > 0)) {
      l.durSec = sec; cnt.dur++;
      if (!(Number(l.min) > 0)) l.min = Math.max(1, Math.round(sec / 60));
      if (url && l.video === url) l.durKey = "yt:" + BF.PREVIEW_IDS[n];
    }
    return l;
  };
  p.curriculum = BF.PARTS.map((c) => ({ id: c.id, title: c.title, lessons: Array.from({ length: c.to - c.from + 1 }, (_, i) => lessonOf(c.from + i)) }));
  const all = p.curriculum.reduce((a, c) => a.concat(c.lessons), []);
  const result = {
    parts: BF.PARTS.map((c, i) => "Part " + (i + 1) + ". " + c.title + " (" + c.from + "~" + c.to + "강)").join(" · "),
    titles: "줄인 제목 " + cnt.title + "강" + (cnt.kept ? " · 마스터가 고친 제목 " + cnt.kept + "강 그대로" : ""),
    preview: cnt.video ? "미리보기 영상 " + cnt.video + "개 넣음 (1강 · 2강 · 공개 영상)" : "1강 · 2강 영상 이미 있음 (그대로)",
    length: "길이 넣은 강 " + cnt.dur + "개 (1~10강 중 길이를 모르던 강) · 길이를 아는 강 " + all.filter((l) => Number(l.durSec) > 0).length + " / 21",
    videos: "영상이 붙은 강 " + all.filter((l) => String(l.video || "").trim()).length + " / 21 (나머지는 강사센터 › 클래스 편집 › 영상 링크 한꺼번에 넣기)",
    preview_flags: all.filter((l) => l.preview).map((l) => l.id).join(", ") || "없음"
  };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/* ---------- 첫 화면 기본 배너(vb1) 문구 → 방향성 문서 (대표님 요청 2027-01-01 · ‘세상의 모든 직업, 배움이 되다’) ----------
 * 처음 넣은 문구 ‘돈 되는 노하우, / 먼저 들어 보고 시작해요’ 그대로일 때만 ‘배우고 싶은 직업, / 먼저 들어 보고 시작해요’로 (마스터가 고친 문구 · 다른 배너는 그대로)
 * 첫 화면 섹션 제목 · ‘추천’ 표시는 운영에 따로 저장된 값이 없어 새 코드 기본값이 바로 보여요 (저장된 값이 있으면 그대로 · 결과에 남겨요) */
const VB1_OLD = "돈 되는 노하우,\n먼저 들어 보고 시작해요", VB1_NEW = "배우고 싶은 직업,\n먼저 들어 보고 시작해요";
function storeCopy2027(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), b = (Array.isArray(v.banners) ? v.banners : []).find((x) => isObj(x) && x.id === "vb1"), result = {};
  const kept = (Array.isArray(v.homeRails) ? v.homeRails : []).filter((r) => isObj(r) && (r.tag != null || (Array.isArray(r.t) && r.t.length))).map((r) => r.k);
  result.rails = kept.length ? "저장된 섹션 제목 · 표시 그대로: " + kept.join(" · ") + " (마스터 › 홈 첫 화면에서 고쳐요)" : "저장된 섹션 제목 없음 (새 기본 문구가 바로 보여요)";
  if (!b) return { writes: {}, result: Object.assign({ vb1: "없음" }, result) };
  if (b.title !== VB1_OLD) return { writes: {}, result: Object.assign({ vb1: b.title === VB1_NEW ? "이미 새 문구" : "마스터가 고친 문구 (그대로)" }, result) };
  b.title = VB1_NEW;
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: Object.assign({ vb1: "‘돈 되는 노하우,’ → ‘배우고 싶은 직업,’" + (b.on === false ? " · 지금 꺼져 있어요" : "") }, result) };
}

/* ---------- 첫 화면 ‘배우고 싶은 직업과 기술’ 칩에 직업 · 기술 9개 (2027-01 · 2차 점검 지시서 §3 ‘기존 관심 주제 찜을 유지하고 검수된 관심 항목을 추가’) ----------
 * 지시서 예시 9개를 저장된 칩 목록 맨 앞에 넣어요 — 이미 있는 칩은 건너뛰고, 지금 있는 칩 · 찜 수 · 회원이 찜한 분야는 하나도 지우거나 바꾸지 않아요
 * 저장된 칩 목록이 없으면 그대로 (화면 기본 칩 vod.js TOPICS 맨 앞이 같은 9개라 바로 보여요) · 합쳐서 90개가 넘으면 그대로 (마스터 저장 한도 90개)
 * 순서 바꾸기 · 빼기는 마스터 › 두고클래스 › 홈 꾸미기 › 칩 칸에서 · 칩은 관심 표시일 뿐 클래스 개설 · 가격은 약속하지 않아요 */
const TOPICS_JOBS = ["헤어커트", "네일", "피부미용", "카메라 연기", "보컬", "요리", "바리스타", "목공", "영상 촬영"];
function topicsJobs(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  if (!Array.isArray(meta.vod.topics)) return { writes: {}, result: { topics: "저장된 칩 목록 없음 (새 기본 칩이 바로 보여요)" } };
  const cur = meta.vod.topics, add = TOPICS_JOBS.filter((t) => cur.indexOf(t) < 0);
  if (!add.length) return { writes: {}, result: { topics: "9개 모두 이미 있어요 (" + cur.length + "개 그대로)" } };
  if (cur.length + add.length > 90) return { writes: {}, result: { topics: "칩이 " + cur.length + "개라 그대로 (90개 한도 · 마스터가 정리한 뒤 넣어요)" } };
  const v = clone(meta.vod);
  v.topics = add.concat(cur);
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result: { topics: cur.length + "개 → " + v.topics.length + "개 (맨 앞에 " + add.length + "개: " + add.join(" · ") + ")" } };
}

/* ---------- 부알남 ‘블로그 수익화 공식’ 오늘 정식 오픈 (대표님 요청 2027-01-01 · ‘오늘 정식 오픈했다고 아이콘 · 결제 · 메인 배너’) ----------
 * 1) 오픈 아이콘: v4 오픈일(openAt) = 2027-01-01 — 판매 중 · 부알남 클래스 · 오픈일이 비어 있을 때만
 *    → 카드 · 상세 ‘오늘 오픈’(1/1) · ‘NEW OPEN’(1/2~1/14) · 1/15부터 저절로 사라져요 (vod.js openTag · 마스터 › 클래스 편집 ‘오픈일’)
 * 2) 결제: 서버 가격표(vcat)의 v4 줄을 클래스 값(어제 세팅한 6개월 390,000원 · 12개월 490,000원 · 1:1 코칭권)과 똑같이 — 마스터가 저장할 때와 같은 칸(VCAT_KEYS · dg 칸만 그대로)
 *    이미 같으면 그대로 · 다르면 바뀐 칸 이름만 결과에 (서버는 이 표에서 ‘판매 중’이어야 결제를 받아요 · api/_lib/vod.js quote)
 * 3) 첫 화면 배너 vb-v4open 새로 — 맨 앞(새해 인사 · 정식 오픈 배너 다음) · 1/1~1/31 · 사진은 부알남(pid v4) · 별 스티커는 코드가 오픈 아이콘 기간에만
 *    v4 로 가는 ‘오픈’ 배너가 이미 있으면 그대로 (마스터 › 첫 화면 배너에서 문구 · 기간 · 켜고 끔) */
const BUAL_OPEN = {
  day: "2027-01-01",
  banner: { id: "vb-v4open", pid: "v4", eyebrow: "NEW · 부알남", title: "블로그 수익화 공식,\n새롭게 오픈했어요", sub: "개설부터 첫 수익까지 21강 · 1·2강 무료", color: ["#111614", "#0f5a42"], on: true, from: "2027-01-01", to: "2027-01-31" }
};
function bualOpen(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), p = v.products.find((x) => isObj(x) && x.id === "v4");
  if (!p) return { writes: {}, result: { skipped: "v4 클래스 없음" } };
  if (p.iid !== "logic" && String(p.creator || "").trim() !== "부알남") return { writes: {}, result: { skipped: "v4 가 부알남 클래스가 아님 (그대로)" } };
  if (p.status !== "on") return { writes: {}, result: { skipped: "v4 가 판매 중이 아님 (상태 " + (p.status || "-") + " · 마스터 › 클래스 편집에서 ‘판매 중’으로 바꾸면 결제돼요 · 아이콘 · 배너는 그대로)" } };
  const result = {}, writes = {};
  let metaChanged = false;
  const oa = String(p.openAt || "").trim();
  if (!oa) { p.openAt = BUAL_OPEN.day; metaChanged = true; result.icon = "오픈일 " + BUAL_OPEN.day + " (카드 · 상세 ‘오늘 오픈’ → 1/2~1/14 ‘NEW OPEN’)"; }
  else result.icon = oa.slice(0, 10) === BUAL_OPEN.day ? "이미 오픈일 " + BUAL_OPEN.day : "오픈일이 이미 " + oa.slice(0, 10) + " (그대로 · 마스터 › 클래스 편집 ‘오픈일’에서 바꿔요)";
  if (!Array.isArray(v.banners)) v.banners = [];
  const bs = v.banners, has = bs.find((b) => isObj(b) && (b.id === BUAL_OPEN.banner.id || (b.pid === "v4" && b.kind !== "img" && /오픈/.test(String(b.title || "")))));
  if (has) result.banner = "이미 있음 (" + has.id + " · 그대로)";
  else { bs.unshift(clone(BUAL_OPEN.banner)); metaChanged = true; result.banner = "새로 넣음 · " + BUAL_OPEN.banner.id + " · 맨 앞(새해 인사 · 정식 오픈 배너 다음) · " + BUAL_OPEN.banner.from + "~" + BUAL_OPEN.banner.to + " · 배너 " + (bs.length - 1) + " → " + bs.length + "개"; }
  if (metaChanged) writes.meta = Object.assign({}, meta, { vod: v });
  // dg(두잉고 강의실 열림)는 마스터 화면이 강사 정보로 계산해 넣는 칸(vod.js 가격표 · 클래스 데이터에는 없어요) — 그대로 둬요
  //  (서버는 이 칸으로 1:1 코칭권 · TEA TIME 을 팔고 두잉고 강의실에 들여보내요 · 지우면 코칭권이 빠져요 — 시험 DB 에서 확인)
  const cat = get("vcat"), KEYS = VCAT_KEYS.filter((k) => k !== "dg"), want = {};
  KEYS.forEach((k) => { if (p[k] !== undefined) want[k] = clone(p[k]); });
  const pl = (x) => { const o = isObj(x) && isObj(x.plans) ? x.plans : {}; return ["180", "365"].map((d) => (isObj(o[d]) && o[d].on !== false ? d + "일 " + o[d].price : "")).filter(Boolean).join(" · "); };
  const dgTxt = (x) => " · 두잉고 강의실 · 1:1 코칭권 " + (x && x.dg ? "열림" : "닫힘 (마스터 › 클래스 편집에서 한 번 저장하면 강사 정보로 다시 맞춰요)");
  if (isObj(cat) && Array.isArray(cat.products)) {
    const j = cat.products.findIndex((x) => isObj(x) && x.id === "v4"), row = j >= 0 ? cat.products[j] : null;
    // 상태 ‘hidden’도 화면이 넣는 값(마스터 › VOD 클래스 관리 ‘강사 스토어 노출’을 끈 강사) — 일회성 작업이 몰래 열지 않고 알려만 줘요
    const hid = !!row && row.status === "hidden";
    if (hid) want.status = "hidden";
    const diff = KEYS.filter((k) => JSON.stringify(row ? row[k] : undefined) !== JSON.stringify(want[k]));
    const sell = (x) => (hid ? " · 결제 안 됨: 강사 스토어 노출이 꺼져 있어요 (마스터 › VOD 클래스 관리 ‘강사 스토어 노출’에서 켜요)" : " · 판매 중 · " + pl(x) + dgTxt(x));
    if (row && !diff.length) result.pay = "가격표 v4 이미 같음" + sell(row);
    else {
      const list = cat.products.slice(), nr = Object.assign({}, row || {});
      KEYS.forEach((k) => { if (want[k] === undefined) delete nr[k]; else nr[k] = want[k]; });
      if (j >= 0) list[j] = nr; else list.push(nr);
      writes.vcat = Object.assign({}, cat, { products: list });
      result.pay = (row ? "가격표 v4 맞춤 (바뀐 칸: " + diff.join(" · ") + ")" : "가격표 v4 줄 새로 넣음") + sell(nr);
    }
  } else result.pay = "가격표 없음 (마스터가 저장하면 만들어져요)";
  return { writes, result };
}

/* ---------- 부알남 짧은 링크 (2027-01-01 · 대표님 ‘최종 부알남 URL 링크를 축소해서 줄 수 있게’) ----------
 *  별칭 bual → 부알남 상세 페이지(/vod/p/v4) = doogoclass.com/s/bual (이동 · 누른 수는 app/s/[code]/route.js · 저장 모양은 _lib/shortlink.js aliasDoc)
 *  · 같은 이름이 이미 있으면 그대로 (마스터가 가는 곳을 바꿨을 수 있어요) · 한 번 돌면 기록돼 다시 돌지 않아요 (나중에 마스터가 지워도 다시 만들지 않아요)
 *  · 마스터 › 온드미디어 RS › 짧은 링크에서 고치기 · 지우기 */
const BUAL_SHORT = { code: "bual", pid: "v4", memo: "부알남 블로그 수익화 공식 상세 페이지" };
function bualShort(get) {
  const SL = require("./shortlink");
  const meta = get("meta"), vod = isObj(meta) && isObj(meta.vod) ? meta.vod : null;
  const p = vod && Array.isArray(vod.products) ? vod.products.find((x) => isObj(x) && x.id === BUAL_SHORT.pid) : null;
  if (!p) return { writes: {}, result: { skipped: BUAL_SHORT.pid + " 클래스 없음" } };
  if (p.iid !== "logic" && String(p.creator || "").trim() !== "부알남") return { writes: {}, result: { skipped: "v4 가 부알남 클래스가 아님 (그대로)" } };
  const code = SL.cleanCode(BUAL_SHORT.code), to = SL.cleanTo("/vod/p/" + encodeURIComponent(p.id)), k = "sl:" + code, cur = get(k);
  if (isObj(cur) && cur.to) return { writes: {}, result: { link: "이미 있음 (" + (cur.kind === "alias" ? "별칭" : cur.kind || "-") + " · /s/" + code + " → " + cur.to + " · 그대로)" } };
  const st = p.status === "on" || p.status === "soon" ? "" : " · v4 상태 " + (p.status || "-") + " (숨긴 클래스라 지금은 상세 페이지가 안 보여요 — 판매 중으로 바꾸면 이 링크로 바로 열려요)";
  return { writes: { [k]: SL.aliasDoc(code, to, BUAL_SHORT.memo, null, Date.now()) }, result: { link: "새로 만듦 · doogoclass.com/s/" + code + " → " + to + st } };
}

/* ---------- DOOGO CLASS 가상 강사 정리 (대표님 요청 2027-01-01) ----------
 * 스토어 시안 때 두잉고 강사 choi 를 DOOGO CLASS 에서만 AI로 만든 가상 인물(다른 이름 · 사진 — 2026-11-01 일회성 작업)로 보여 줬어요.
 * 이제 그 가상 강사를 DOOGO CLASS 에서 모두 지워요 (두잉고 쪽은 그대로):
 *  · 스토어 상품(iid choi — 시안 VOD · LIVE · 무료 LIVE)을 지워요. 지금 수강 권리가 있는 주문(결제 완료 — 0원 쿠폰 · 무료 신청 포함 · 입금 대기)이
 *    있는 상품만 지우지 않고 숨김(hidden)으로 둬요 — 산 회원은 내 강의실에서 그대로 들어요 (결과에 개수를 남겨요).
 *    체험 계정(vod@gmail.com)의 0원 체험 주문(demo)은 진짜 수강생이 아니라 세지 않아요 (체험 계정 강의실에서는 그 강의가 빠져요).
 *    숨긴 상품의 글 · 강사 이름에 남은 가상 강사 이름은 두잉고 강사 이름(초이)으로, AI 사진 칸은 비워요
 *  · 주문(vo:*)은 전자상거래법에 따라 5년 보관하는 거래 기록이라 지우지도 고치지도 않아요 — 주문 안 상품 이름에 가상 강사 이름이 남은 건수만 결과에 적어요
 *  · 결제 가격표(vcat)의 같은 줄(숨긴 상품은 hidden) · 그 상품을 가리키는 ‘다음 추천(next)’ 칸
 *  · 첫 화면 배너(그 상품 · 가상 강사 이름표) · 홈 진열(homeRails 의 picks · hide — 상품과 강사진 카드 choi)
 *  · 회원 태그(crm.tags · vm:*)의 가상 강사 이름 태그 · 후기(vr:) · 수강 다짐(vpl:) · 좋아요 · 판매 수(vstat) · 강사 소개 꾸미기(tprof)
 *  · 그 상품 · 가상 강사 페이지로 가는 짧은 링크(sl:)
 *  · 스토어 강사 노출 끄기(insOff 에 choi) — 강사진 카드 · 강사 페이지 · 클래스가 스토어에 다시 나오지 않아요
 * 그대로: 두잉고 강사 계정(ins:choi) · 두잉고 콘텐츠 · 기수 · 코치 · 계약서(meta.contracts) · 정산 비율(insRates) · 주문(vo:*) ·
 *   정산 기록 · 두잉고 소개 카드 순서(dgOrder). 가상 강사 이름은 코드에 글자로 남기지 않아요(유니코드로만) */
const V_NAME = "\uc720\ub098", V_SLUGS = ["choi", "yuna"];
function choiStoreClean(get, keys) {
  const K = "choi", meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), writes = {}, result = {}, cat = get("vcat");
  const hasName = (s) => typeof s === "string" && s.indexOf(V_NAME) >= 0;
  const ids = new Set();
  (Array.isArray(v.products) ? v.products : []).forEach((p) => { if (isObj(p) && p.id && p.iid === K) ids.add(p.id); });
  (isObj(cat) && Array.isArray(cat.products) ? cat.products : []).forEach((p) => { if (isObj(p) && p.id && p.iid === K) ids.add(p.id); });
  // 지금 수강 권리가 있는 주문(결제 완료 — 0원 쿠폰 · 무료 신청 포함 · 입금 대기)이 있는 상품은 숨김만 —
  // 환불 · 철회 · 결제창만 열고 끝난 주문(ready · failed)과 체험 계정의 0원 체험 주문(demo)은 진짜 수강생이 아니라 세지 않아요 (그 주문 기록은 그대로 남아요)
  const owns = (o) => isObj(o) && !o.demo && (o.status === "paid" || o.status === "pending");
  const held = {};
  let named = 0;
  keys("vo:").forEach((k) => {
    const o = get(k);
    if (!isObj(o)) return;
    const its = Array.isArray(o.items) ? o.items.filter(isObj) : [];
    const pids = [o.pid].concat(its.map((x) => x.pid)).filter((pid, i, a) => pid && ids.has(pid) && a.indexOf(pid) === i);
    if (pids.length && (hasName(o.title) || its.some((x) => hasName(x.title)))) named++;
    if (owns(o)) pids.forEach((pid) => { held[pid] = (held[pid] || 0) + 1; });
  });
  const gone = new Set(Array.from(ids).filter((id) => !held[id])), hid = Array.from(ids).filter((id) => held[id]);
  const dropNext = (p) => { if (isObj(p) && p.next && gone.has(p.next)) delete p.next; };
  // 숨긴 상품에 남은 가상 강사 이름 → 두잉고 강사 이름(초이) · AI 사진 칸 비우기
  const NAME_RE = new RegExp(V_NAME, "g");
  const scrub = (p) => {
    let n = renameWordDeep(p, NAME_RE, "초이");
    Object.keys(p).forEach((f) => { if (typeof p[f] === "string" && /yuna-profile/.test(p[f])) { p[f] = ""; n++; } });
    return n;
  };
  let fixed = 0;
  // 스토어 상품
  const p0 = Array.isArray(v.products) ? v.products.length : 0;
  if (Array.isArray(v.products)) {
    v.products = v.products.filter((p) => !(isObj(p) && gone.has(p.id)));
    v.products.forEach((p) => {
      if (isObj(p) && hid.indexOf(p.id) >= 0) { if (p.status !== "hidden") p.status = "hidden"; fixed += scrub(p); }
      dropNext(p);
    });
  }
  result.products = gone.size ? Array.from(gone).join(" · ") + " 지움 (" + p0 + " → " + (Array.isArray(v.products) ? v.products.length : 0) + "개)" : "지울 상품 없음";
  if (hid.length) result.kept = hid.map((id) => id + " 주문 " + held[id] + "건").join(" · ") + " — 지우지 않고 숨김 (산 회원은 계속 수강 · 글에 남은 이름 " + fixed + "곳 고침)";
  result.orders = named ? "주문 " + named + "건 안 상품 이름에 예전 이름이 남아 있어요 (거래 기록이라 그대로 · 마스터 주문 목록에서만 보여요)" : "주문 안 상품 이름에 예전 이름 없음";
  // 첫 화면 배너
  if (Array.isArray(v.banners)) {
    const b0 = v.banners.length;
    v.banners = v.banners.filter((b) => !(isObj(b) && (ids.has(b.pid) || hasName(b.eyebrow) || hasName(b.title) || hasName(b.sub))));
    result.banners = b0 - v.banners.length;
  }
  // 홈 진열 (고정 강의 · 숨긴 강의 · 강사진 카드)
  let rails = 0;
  (Array.isArray(v.homeRails) ? v.homeRails : []).forEach((r) => {
    if (!isObj(r)) return;
    ["picks", "hide"].forEach((f) => { if (!Array.isArray(r[f])) return; const a = r[f].filter((x) => !(ids.has(x) || V_SLUGS.indexOf(x) >= 0)); rails += r[f].length - a.length; r[f] = a; });
  });
  result.rails = rails;
  // 회원 태그 목록 · 강사 소개 꾸미기 · 스토어 강사 노출
  let tags = 0;
  if (isObj(v.crm) && Array.isArray(v.crm.tags)) { const t = v.crm.tags.filter((x) => !hasName(x)); tags = v.crm.tags.length - t.length; v.crm.tags = t; }
  result.tags = tags;
  if (isObj(v.tprof)) V_SLUGS.forEach((s) => { if (Object.prototype.hasOwnProperty.call(v.tprof, s)) { delete v.tprof[s]; result.tprof = (result.tprof || 0) + 1; } });
  v.insOff = Array.isArray(v.insOff) ? v.insOff : [];
  result.insOff = v.insOff.indexOf(K) < 0 ? (v.insOff.push(K), "choi 추가 (스토어 강사 노출 끔)") : "이미 꺼짐";
  if (JSON.stringify(v) !== JSON.stringify(meta.vod)) writes.meta = Object.assign({}, meta, { vod: v });
  // 결제 가격표
  if (isObj(cat) && Array.isArray(cat.products)) {
    const c2 = clone(cat), n0 = c2.products.length;
    c2.products = c2.products.filter((p) => !(isObj(p) && gone.has(p.id)));
    let h = 0;
    c2.products.forEach((p) => {
      if (isObj(p) && hid.indexOf(p.id) >= 0) { if (p.status !== "hidden") { p.status = "hidden"; h++; } renameWordDeep(p, NAME_RE, "초이"); }
      dropNext(p);
    });
    if (JSON.stringify(c2) !== JSON.stringify(cat)) writes.vcat = c2;
    result.vcat = (n0 - c2.products.length) + "줄 지움" + (h ? " · " + h + "줄 결제 막음" : "");
  }
  // 좋아요 · 판매 수 (지운 상품만)
  const st = get("vstat");
  if (isObj(st)) {
    const s2 = clone(st);
    let n = 0;
    Object.keys(s2).forEach((f) => { if (isObj(s2[f])) gone.forEach((id) => { if (Object.prototype.hasOwnProperty.call(s2[f], id)) { delete s2[f][id]; n++; } }); });
    if (n) writes.vstat = s2;
    result.vstat = n;
  }
  // 후기 · 수강 다짐 (지운 상품만 — 숨긴 상품은 산 회원의 기록이라 그대로)
  let rv = 0, pl = 0;
  keys("vr:").forEach((k) => { const x = get(k); if (isObj(x) && gone.has(x.pid)) { writes[k] = null; rv++; } });
  keys("vpl:").forEach((k) => { const x = get(k); if (isObj(x) && gone.has(x.pid)) { writes[k] = null; pl++; } });
  result.reviews = rv; result.pledges = pl;
  // 회원 태그 (vm:*)
  let mn = 0;
  keys("vm:").forEach((k) => {
    const m = get(k);
    if (!isObj(m) || !Array.isArray(m.tags)) return;
    const t = m.tags.filter((x) => !hasName(x));
    if (t.length !== m.tags.length) { writes[k] = Object.assign({}, m, { tags: t }); mn++; }
  });
  result.members = mn;
  // 짧은 링크: 그 상품 상세 · 가상 강사 페이지로 가는 것
  const pidOf = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };
  const slHit = (to) => {
    const s = String(to || ""), m = s.match(/^\/vod\/p\/([^/?#]+)/);
    if (m && ids.has(pidOf(m[1]))) return true;
    return /^\/vod\/teachers\/(?:choi|yuna)(?:[/?#]|$)/.test(s) || /^\/vod\/c\/teacher\?(?:[^#]*&)?t=(?:choi|yuna)(?:[&#]|$)/.test(s);
  };
  let sl = 0;
  keys("sl:").forEach((k) => { const d = get(k); if (isObj(d) && slHit(d.to)) { writes[k] = null; sl++; } });
  result.links = sl;
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "정리할 것 없음 (그대로)" }, result) };
  return { writes, result };
}

/* ---------- VOD 얼리버드 2단계 · 수강권 실제 가격 (대표님 요청 2027-01-02) ----------
 * ‘우리는 슈퍼얼리버드 / 얼리버드 2가지만’ · ‘진짜 가격이 6개월 짜리 가격이 나오게 … 월로 기준으로 했을 때 저 가격’
 * 가격 규칙(shared/price.js)이 바뀌었어요 — 예전: 클래스 판매가 자리(정가 · 할인가)에 얼리버드 단계 가격을 적고, 수강권은 같은 비율로 내려 계산
 *   → 이제: 6개월 수강권 = 클래스 정가(줄긋기) · 판매가 · 12개월 = 수강권 칸 · 단계 = 6개월 가격(price) + 12개월 가격(pp.365) 그대로
 * 얼리버드 단계가 있는 클래스만 새 규칙으로 옮겨요 — 옮긴 값을 새 규칙으로 다시 계산해, 예전에 보이던 금액(수강권마다 · 단계마다) · 남은 자리가 모두 같을 때만 써요
 *  · VOD: 클래스 정가 · 판매가 = 예전 6개월 수강권 정가 · 판매가 (할인 마감일 없음) · 6개월 칸은 켜짐만 · 12개월 칸 = 예전에 보이던 판매가 · 정가
 *         단계 가격 = 예전에 보이던 수강권별 단계 가격 (6개월 price · 12개월 pp.365) · 다른 종류(전자책 등)는 단계 가격 그대로
 *  · 하이퍼 얼리버드를 빼고 슈퍼 얼리버드 · 얼리버드 2단계만: 지금 하이퍼가 열려 있으면 한 칸씩 당겨요
 *    (하이퍼 → 슈퍼 얼리버드 · 슈퍼 → 얼리버드 · 예전 얼리버드 단계는 빠짐) = 지금 보이는 가격 · 남은 자리 · 마지막 날 그대로
 *    하이퍼로 팔린 주문(tk hyper)은 새 슈퍼 얼리버드가 was 로 같이 세요 · 하이퍼가 이미 끝났으면(날짜 · 매진) 하이퍼만 빼요
 *  · 빠진 단계는 가격 · 마지막 날 · 수량 · 다른 곳 판매 수를 결과에 그대로 적어요 (배포 전 백업에도 있어요)
 *  · 주문(vo:*)은 단계 판매 수를 세려고 읽기만 해요 · 결제 가격표(vcat)의 같은 줄도 가격 칸(price · sale · saleEnd · plans · tiers)만 같이 (dg · hidden 그대로)
 *  · 이미 새 모양(단계에 pp · was)이면 그대로 · nowMs 는 시험용 (운영은 지금 시각) */
const TIER2_OLD = [["hyper", "하이퍼 얼리버드"], ["super", "슈퍼 얼리버드"], ["early", "얼리버드"]];
const TIER2_KEYS = ["price", "sale", "saleEnd", "plans", "tiers"];
function vodTier2(get, keys, ctx, nowMs) {
  const PR = require("../../shared/price"), K = PR.KST, meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod) || !Array.isArray(meta.vod.products)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const now = Number(nowMs) || Date.now(), today = K.day(now), W = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const mk = (p, sold) => PR.make({ products: () => [p], settings: () => meta.vod.settings || {}, biz: () => meta.vod.biz || {}, now: () => now, today: () => today,
    time: K.time, dayOf: K.day, addDays: K.addDays, endOfDay: K.endOfDay, dgOpen: (x) => !!x.dg, sold: (x, k) => Number((sold || {})[k]) || 0 });
  // 단계 자리를 잡은 주문 수 (서버 vod.js tierHeld 와 같은 기준: 결제 완료 · 입금 대기 · 15분 안의 결제 대기) — 읽기만
  const held = {};
  keys("vo:").forEach((k) => {
    const o = get(k);
    if (!isObj(o) || !o.pid || !PR.tierKey(o) || (o.kind || "course") !== "course") return;
    if (!(o.status === "paid" || o.status === "pending" || (o.status === "ready" && now - (Number(o.createdAt) || 0) < 15 * 6e4))) return;
    const h = held[o.pid] || (held[o.pid] = {}); h[o.tk] = (h[o.tk] || 0) + 1;
  });
  const v = clone(meta.vod), done = [], lines = [], skip = [];
  v.products.forEach((p, i) => {
    if (!isObj(p) || !isObj(p.tiers) || PR.isBook(p)) return;
    const t0 = p.tiers, ks = Object.keys(t0).filter((k) => isObj(t0[k])), who = p.id + (p.creator ? "(" + p.creator + ")" : "");
    if (!ks.length) return;
    if (ks.some((k) => isObj(t0[k].pp) || t0[k].was)) { skip.push(who + " 이미 새 모양 (그대로)"); return; }
    const sold = held[p.id] || {}, X = mk(p, sold), vod = PR.typeOf(p) === "vod", reg0 = Number(X.basePrice(p)) || 0;
    if (!(reg0 > 0)) { skip.push(who + " 판매가 0원 (단계 안 씀 · 그대로)"); return; }
    // 예전 규칙(2027-01-01 tiersOf)으로 본 단계 — 판매가보다 싼 단계만 · 마지막 날이나 수량 · 순서가 어긋난 앞 단계는 빼요
    const rs0 = TIER2_OLD.map((x) => {
      const o = t0[x[0]]; if (!isObj(o)) return null;
      const price = Math.round(Number(o.price)) || 0, end = String(o.end || ""), qty = PR.qtyN(o.qty);
      if (!(price > 0 && price < reg0) || (end && !/^\d{4}-\d\d-\d\d$/.test(end)) || (!end && !qty)) return null;
      return { k: x[0], name: x[1], price, end, qty, used: qty ? (sold[x[0]] || 0) + PR.qtyN(o.ext) : 0, o };
    }).filter(Boolean);
    const rs = rs0.filter((r, j) => !rs0.slice(j + 1).some((n) => n.price <= r.price || (!!r.end && !!n.end && n.end <= r.end) || (!r.end && !!n.end)));
    const open = (r) => (!r.end || today <= r.end) && (!r.qty || r.used < r.qty), cur = rs.find(open) || null;
    const hy = rs.find((r) => r.k === "hyper") || null, shift = !!hy && cur === hy;
    const src = shift ? rs.slice(0, 2) : rs.filter((r) => r.k !== "hyper"), nk = (r, j) => (shift ? ["super", "early"][j] : r.k);
    const gone = rs.filter((r) => src.indexOf(r) < 0), unseen = ks.filter((k) => !rs.some((r) => r.k === k));
    // 예전 규칙(2027-01-01 plansAt)의 수강권 가격 — 단계 가격 b 를 같은 비율로 내려요 (수강권을 꺼 둔 것도 계산은 켠 것처럼)
    const pl = p.plans || {}, all = {};
    PR.PLAN_DAYS.forEach((x) => { all[x[0]] = Object.assign({}, pl[x[0]], { on: true }); });
    const oldAt = (b) => {
      const list0 = Number(p.price) || reg0, er = b / reg0;
      return PR.PLAN_DAYS.map((x) => {
        const c = all[x[0]], own = c.price != null && c.price !== "", reg = own ? Number(c.price) : PR.r1k(reg0 * x[2]);
        const sale = b === reg0 ? reg : own ? PR.r1k(Number(c.price) * er) : PR.r1k(b * x[2]), lc = Number(c.list) > 0 ? Number(c.list) : 0;
        return { d: x[0], label: x[1], sale, reg, list: Math.max(reg, lc || PR.r1k(list0 * x[2])) };
      });
    };
    const p2 = Object.assign({}, p), tr = {}, y0 = vod ? oldAt(reg0) : null;
    if (vod) {
      const y6 = y0[0], y12 = y0[1], c12 = Object.assign({}, pl[365], { on: (pl[365] || {}).on !== false, price: y12.reg });
      if (y12.list > y12.reg) c12.list = y12.list; else delete c12.list;
      Object.assign(p2, y6.list > y6.reg ? { price: y6.list, sale: y6.reg } : { price: y6.reg, sale: null }, { saleEnd: "", plans: Object.assign({}, pl, { 180: { on: (pl[180] || {}).on !== false }, 365: c12 }) });
    }
    src.forEach((r, j) => {
      const o = Object.assign({}, r.o); delete o.was; delete o.pp;
      if (vod) { const a = oldAt(r.price); o.price = a[0].sale; o.pp = { 365: a[1].sale }; }
      if (shift && r.k === "hyper") o.was = "hyper";
      tr[nk(r, j)] = o;
    });
    if (Object.keys(tr).length) p2.tiers = tr; else delete p2.tiers;
    // 새 규칙으로 다시 계산해 봐요 — 수강권 정상가 · 정가 · 단계마다 수강권 가격 · 남은 자리 · 지금 단계가 예전과 같아야 써요
    const X2 = mk(p2, sold), rows2 = X2.tiersOf(p2), bad = [], want = src.map(nk);
    if (rows2.map((r) => r.k).join() !== want.join()) bad.push("단계 " + (rows2.map((r) => r.k).join("·") || "없음") + " ≠ " + (want.join("·") || "없음"));
    const all2 = {}; PR.PLAN_DAYS.forEach((x) => { all2[x[0]] = Object.assign({}, p2.plans && p2.plans[x[0]], { on: true }); });
    const pA = vod ? Object.assign({}, p2, { plans: all2 }) : null, b2 = Number(X2.basePrice(p2)) || 0;
    if (vod) {
      const yN = X2.plansAt(pA, b2, null);
      y0.forEach((y, j) => { const n = yN[j] || {}; if (n.sale !== y.reg || n.reg !== y.reg || n.list !== y.list) bad.push(y.label + " 정상가 " + y.reg + "/" + y.list + " → " + n.reg + "/" + n.list); });
    } else if (b2 !== reg0) bad.push("판매가 " + reg0 + " → " + b2);
    rows2.forEach((r2, j) => {
      const s = src[j]; if (!s || r2.k !== want[j]) return;
      if ((s.qty ? Math.max(0, s.qty - s.used) : null) !== r2.left) bad.push(r2.name + " 남은 자리 " + (s.qty - s.used) + " → " + r2.left);
      if (!vod) { if (r2.price !== s.price) bad.push(r2.name + " " + s.price + " → " + r2.price); return; }
      const a = oldAt(s.price), n = X2.plansAt(pA, r2.price, r2);
      a.forEach((y, m) => { if (!n[m] || n[m].sale !== y.sale) bad.push(r2.name + " " + y.label + " " + y.sale + " → " + (n[m] ? n[m].sale : "-")); });
    });
    const c2 = X2.tierOf(p2), ci = cur ? src.indexOf(cur) : -1;
    if ((ci >= 0 ? want[ci] : "") !== (c2 ? c2.k : "")) bad.push("지금 단계 " + (cur ? cur.k : "없음") + " → " + (c2 ? c2.k : "없음"));
    if (bad.length) { skip.push(who + " 못 옮김 — 금액이 달라져요 (" + bad.slice(0, 4).join(" · ") + ") · 마스터 › VOD 강의 관리 › 편집에서 직접 확인"); return; }
    v.products[i] = p2; done.push(p2);
    const pr = (r, j) => {
      const n = rows2[j], money = vod ? X2.plansAt(pA, n.price, n).map((y) => y.label + " " + W(y.sale)).join(" / ") : W(n.price);
      return n.name + (shift ? " ← 예전 " + r.name : "") + ": " + money + (r.end ? " · ~" + r.end : "") + (r.qty ? " · 선착순 " + r.qty + (PR.qtyN(r.o.ext) ? " · 다른 곳 " + PR.qtyN(r.o.ext) : "") + " · 남은 " + n.left : "") + (c2 && c2.k === n.k ? " · 지금" : "");
    };
    const lastEnd = (xs) => { const l = xs[xs.length - 1]; return l && l.end && !l.qty ? K.addDays(l.end, 1) : l && l.end ? K.addDays(l.end, 1) + "(선착순이 먼저 차면 더 일찍)" : ""; };
    lines.push(who + " | " + (vod ? y0.map((y) => y.label + " " + W(y.reg) + "원" + (y.list > y.reg ? "(정가 " + W(y.list) + ")" : "")).join(" · ") : "판매가 " + W(reg0) + "원") +
      " | " + (src.map(pr).join(" | ") || "단계 없음") +
      (gone.length ? " | 빠진 단계: " + gone.map((r) => "예전 " + r.name + " " + W(r.price) + (vod ? "(" + oldAt(r.price).map((y) => y.label + " " + W(y.sale)).join(" · ") + ")" : "") + (r.end ? " · ~" + r.end : "") + (r.qty ? " · 선착순 " + r.qty : "") + (PR.qtyN(r.o.ext) ? " · 다른 곳 " + PR.qtyN(r.o.ext) + (r.o.extWhy ? "(" + r.o.extWhy + ")" : "") : "") + (sold[r.k] ? " · 여기서 팔린 " + sold[r.k] : "")).join(" · ") : "") +
      (unseen.length ? " | 예전에도 안 보이던 단계 값 빠짐: " + unseen.map((k) => k + " " + JSON.stringify(t0[k])).join(" · ") : "") +
      (lastEnd(src) !== lastEnd(rs) ? " | 정상가 시작 " + (lastEnd(src) || "단계 없음 · 지금부터") + " (예전 " + (lastEnd(rs) || "-") + ")" : ""));
  });
  const result = { classes: done.length, list: lines };
  if (skip.length) result.skip = skip;
  if (!done.length) return { writes: {}, result: Object.assign({ skipped: skip.length ? "옮길 클래스 없음" : "얼리버드 단계가 있는 클래스 없음 (그대로)" }, result) };
  const writes = { meta: Object.assign({}, meta, { vod: v }) }, cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    const list = cat.products.slice(), miss = [];
    done.forEach((p2) => {
      const j = list.findIndex((x) => isObj(x) && x.id === p2.id); if (j < 0) { miss.push(p2.id); return; }
      const nr = Object.assign({}, list[j]); TIER2_KEYS.forEach((k) => { if (p2[k] === undefined) delete nr[k]; else nr[k] = clone(p2[k]); }); list[j] = nr;
    });
    if (miss.length < done.length) writes.vcat = Object.assign({}, cat, { products: list });
    result.pay = "가격표 " + (done.length - miss.length) + "줄 맞춤 (가격 칸만 · dg · 숨김 그대로)" + (miss.length ? " · 가격표에 줄 없음: " + miss.join(", ") + " (마스터가 저장하면 만들어져요)" : "");
  } else result.pay = "가격표 없음 (마스터가 저장하면 만들어져요)";
  return { writes, result };
}

/* ---------- 2027 메뉴 개편: 분야 = ‘직업 · 기술별 클래스’ 12개 + 소분류 (대표님 요청 2027-01-02) ----------
 * 스토어 분야 목록(meta.vod.cats)을 shared/cats.js 의 같은 규칙(upgrade)으로 — 화면(vod.js seedV27)과 같은 결과 · v27 표시를 남겨요.
 *  · 없는 분야만 더해요: 미용 · 뷰티(beauty) · 연기 · 방송(acting) · 음악 · 보컬(music) · 요리 · 외식(food) · 공예 · 전문기술(craft) · 디자인 · 사진 · 영상(design) — 켜짐
 *  · 이름은 예전 기본 이름일 때만: AI · 콘텐츠 → AI · IT / 재테크 → 재테크 · 금융 / 자기개발 → 자기계발 · 커리어 (마스터가 바꾼 이름은 그대로)
 *  · 소분류(subs)가 없는 분야에만 기본 소분류 · 순서는 12개 먼저, 나머지(꺼진 커리어 · 마스터가 더한 분야)는 원래 순서로 뒤에
 *  · key · 켜짐 여부 · 강의(products)의 분야(p.cat) · 주문 · 수강 권한 · 결제 가격표 · 회원 · 정산은 건드리지 않아요
 * 분야 목록이 없으면(화면이 아직 기본 분야를 저장하기 전) 아무것도 안 바꿔요 (selfCat 과 같은 이유) */
function cats2027(get) {
  const meta = get("meta"), CATS = require("../../shared/cats.js");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  if (!Array.isArray(meta.vod.cats)) return { writes: {}, result: { skipped: "분야 목록 없음 (그대로)" } };
  const v = clone(meta.vod), before = v.cats.filter(isObj).map((c) => c.key), up = CATS.upgrade(v.cats);
  v.cats = up.list; v.v27 = 1;
  const pc = Array.isArray(v.products) ? JSON.stringify(v.products) === JSON.stringify(meta.vod.products) : true;
  const result = { before: before.join(","), after: v.cats.map((c) => c.key + (c.on === false ? "(꺼짐)" : "")).join(","), changes: up.log, productsSame: pc };
  if (JSON.stringify(v) === JSON.stringify(meta.vod)) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/* 2027-01-02 8개 대분류 (DOOGOCLASS_2027_8_Category_UI_MasterPlan · 대표님 승인)
 *  · 분야 목록: 새 세부 분야 11개 더하기(강의 없음 · 메뉴엔 ‘클래스 준비 중’) · 분야마다 대분류 c.group (없을 때만 · 기본 매핑) · 대분류 순서로 줄 세우기
 *  · 첫 화면 바로가기: 대분류 8개로 (예전 목록은 tilesOld 에 그대로 남겨 되돌릴 수 있게)
 *  · 분야 key · 주소 · 강의 분야(p.cat · p.sub) · 주문 · 결제 · 회원 · 정산은 건드리지 않아요 · 화면 v28 표시 · 두 번째는 할 일 없음 */
function cats8g(get) {
  const meta = get("meta"), C = require("../../shared/cats.js");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  if (!Array.isArray(meta.vod.cats)) return { writes: {}, result: { skipped: "분야 목록 없음 (그대로)" } };
  const v = clone(meta.vod), before = v.cats.filter(isObj).map((c) => c.key), up = C.upgrade(v.cats), t8 = C.tiles8(v.tiles);
  v.cats = up.list; v.v28 = 1;
  if (t8) { if (Array.isArray(v.tiles) && !Array.isArray(v.tilesOld)) v.tilesOld = v.tiles; v.tiles = t8; }
  const pc = JSON.stringify(v.products) === JSON.stringify(meta.vod.products);
  const result = { before: before.length + "개 " + before.join(","), after: v.cats.length + "개 " + v.cats.map((c) => c.key + ">" + c.group + (c.on === false ? "(꺼짐)" : "")).join(","), changes: up.log,
    tiles: t8 ? "바로가기 " + ((meta.vod.tiles || []).length) + "개 → 대분류 8개 (예전 목록 tilesOld 에 보관)" : "바로가기 그대로 (대분류 8개 있음)", productsSame: pc };
  if (JSON.stringify(v) === JSON.stringify(meta.vod)) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/* ---------- 첫 화면 아이콘 줄 = 세부 분야 전부 (대표님 요청 2027-01-02 실사 리브랜딩) ----------
 * ‘카테고리가 8개보다 더 많이 되는데 왼쪽 오른쪽에 아이콘으로 다 카테고리 직업군이 보이게 · 핸드폰으로 슬라이드’
 * 바로가기(meta.vod.tiles)가 대분류 8개 그대로일 때만 보이는 세부 분야 전부로 바꿔요 (예전 8개는 tiles8Old 에 보관 · 마스터가 고친 목록은 그대로)
 * 분야 · 강의 · 주문 · 결제는 건드리지 않아요 · 화면 v29 표시 · 두 번째는 할 일 없음 */
function tilesAll(get) {
  const meta = get("meta"), C = require("../../shared/cats.js");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), all = C.tilesAll(v.tiles, v.cats), before = (Array.isArray(v.tiles) ? v.tiles : []).map((t) => (t && t.key) || "?");
  v.v29 = 1;
  if (all) { if (Array.isArray(v.tiles) && !Array.isArray(v.tiles8Old)) v.tiles8Old = v.tiles; v.tiles = all; }
  const result = { before: before.length + "개 " + before.join(","), after: all ? all.length + "개 " + all.map((t) => t.key).join(",") : "그대로 (마스터가 바꾼 바로가기)", productsSame: JSON.stringify(v.products) === JSON.stringify(meta.vod.products) };
  if (JSON.stringify(v) === JSON.stringify(meta.vod)) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes: { meta: Object.assign({}, meta, { vod: v }) }, result };
}

/* ---------- 시바쌤 클래스(v14) · 배너 미노출 + ‘지금 시작할 수 있는 클래스’ 순서 (대표님 요청 2027-01-02 실사 리브랜딩) ----------
 * ‘강사진은 그대로 놔두는데 시바쌤이 하는 강의 그리고 메인 배너는 전부 다 일단은 미노출 · 지금 시작할 수 있는 클래스 첫 번째 화면이 부알남 → 임찬재 → 루덴스’
 * 1) v14 판매 상태 숨김(hidden) + teachKeep(강사진 카드 · 강사 페이지는 그대로 · 클래스 0개) · 예전 상태는 statusBefore 에 남겨요 — 지우지 않아요: 산 회원은 계속 들어요
 * 2) 결제 가격표(vcat) v14 도 hidden → 서버가 새 결제를 받지 않아요
 * 3) v14 를 가리키는 첫 화면 배너(vb-seller 등) 끔 (지우지 않음)
 * 4) 홈 섹션 ‘지금 시작할 수 있는 클래스’(best) 맨 앞 = v4(부알남) → v15(라이브 커머스) → v16(루덴스) · 마스터가 고른 다른 강의는 그 뒤에 그대로 · v14 는 고정에서 빼요
 * 되돌리기: 마스터 › VOD 강의 관리에서 판매 상태 ‘판매 중’ · 배너 켜기 · 홈 꾸미기에서 순서 */
const SHIBA_HIDE = { id: "v14", best: ["v4", "v15", "v16"] };
function shibaHide(get) {
  const meta = get("meta");
  if (!isObj(meta) || !isObj(meta.vod)) return { writes: {}, result: { skipped: "두고클래스 데이터 없음" } };
  const v = clone(meta.vod), result = {}, writes = {}, ID = SHIBA_HIDE.id;
  const prods = Array.isArray(v.products) ? v.products : [], p = prods.find((x) => isObj(x) && x.id === ID);
  if (!p) result.store = "클래스 없음 (그대로)";
  else {
    const was = p.status || "on";
    if (was !== "hidden") { p.statusBefore = was; p.status = "hidden"; }
    if (!p.teachKeep) p.teachKeep = true;
    result.store = was === "hidden" ? "이미 숨김 · 강사진 그대로 표시" : was + " → hidden · 강사진 그대로 표시";
  }
  const bs = Array.isArray(v.banners) ? v.banners : [], off = [];
  bs.forEach((b) => { if (isObj(b) && (b.pid === ID || b.id === "vb-seller") && b.on !== false) { b.on = false; off.push(b.id); } });
  result.banners = off.length ? "끔 " + off.join(",") : "켜진 배너 없음";
  const has = (id) => prods.some((x) => isObj(x) && x.id === id && x.status !== "hidden");
  const saved = Array.isArray(v.homeRails) ? v.homeRails.filter((r) => isObj(r) && r.k) : [];
  const rails = saved.length ? saved : STORE_RAIL_KEYS.map((k) => ({ k, on: true }));
  let r = rails.find((x) => x.k === "best");
  if (!r) { r = { k: "best", on: true }; rails.unshift(r); }
  const hid = Array.isArray(r.hide) ? r.hide.filter((id) => SHIBA_HIDE.best.indexOf(id) < 0) : [];
  const want = SHIBA_HIDE.best.filter(has), old = Array.isArray(r.picks) ? r.picks : [];
  const picks = want.concat(old.filter((id) => typeof id === "string" && want.indexOf(id) < 0 && id !== ID));
  r.picks = picks; r.hide = hid; if (!r.mode || r.mode === "auto") r.mode = "pin";
  v.homeRails = rails;
  result.best = "맨 앞 " + want.join(" → ") + (picks.length > want.length ? " · 뒤에 " + picks.slice(want.length).join(",") : "") + " (" + r.mode + ")";
  if (JSON.stringify(v) !== JSON.stringify(meta.vod)) writes.meta = Object.assign({}, meta, { vod: v });
  const cat = get("vcat");
  if (isObj(cat) && Array.isArray(cat.products)) {
    const c = cat.products.find((x) => isObj(x) && x.id === ID);
    if (c && c.status !== "hidden") { writes.vcat = Object.assign({}, cat, { products: cat.products.map((x) => (isObj(x) && x.id === ID ? Object.assign({}, x, { status: "hidden" }) : x)) }); result.vcat = "결제 막음"; }
    else result.vcat = c ? "이미 막힘 (그대로)" : "가격표에 없음";
  }
  if (!Object.keys(writes).length) return { writes: {}, result: Object.assign({ skipped: "바꿀 것 없음" }, result) };
  return { writes, result };
}

const OPS = [
  { id: "2026-10-08-docs-guide-6", note: "문대표 서류 준비 가이드를 6단계로", run: docsGuideSix },
  { id: "2026-10-08-motivation-videos", note: "문대표 동기부여 채널에 유튜브 영상 6개", run: motivationVideos },
  { id: "2026-10-08-moon-demo-accounts", note: "문대표 체험 계정(3기 이수진 · 1기 체험단 · 2기 체험단)만 남기기", run: moonDemoAccounts },
  { id: "2026-10-09-moon-profile-photo", note: "문대표 강사 프로필 사진 · 강의 분야 (첫 화면 강사 카드)", run: moonProfile },
  { id: "2026-10-09-billing-vat-included", note: "기수 이용료 부가세 방식을 '부가세 포함'으로", run: billingVatIncluded },
  { id: "2026-10-12-logic-farmer-photos", note: "로직메이커 · 황금농부 강사 프로필 사진 (사진이 비어 있을 때만)", run: logicFarmerPhotos },
  { id: "2026-10-13-menu-names-v15", note: "수강생 메뉴 이름 · AI 조교 이름 · 예전 메뉴 이름이 들어간 기본 문구를 새 이름으로 (기본값 그대로일 때만)", run: menuNamesV15 },
  { id: "2026-10-15-logic-to-bualnam", note: "강사 표시 이름 로직메이커 → 부알남 (로그인 이름은 그대로)", run: logicToBualnam },
  { id: "2026-10-16-food-quicklink-desc", note: "빠른 이동 두고푸드 설명 → 전문 식품 도매몰 · 사업자 전용가 (기본 문구일 때만)", run: foodQuickLinkDesc },
  { id: "2026-10-17-farmer-to-godfarmer", note: "강사 표시 이름 황금농부 → 갓농부 + 강의 분야 ‘귤 단 하나 팔아 월매출 10억’ (로그인 이름은 그대로)", run: farmerToGodFarmer },
  { id: "2026-10-29-vod-demo-member", note: "두고클래스 체험 계정 vod@gmail.com / vod + 산 강의 6개 (0원 체험 주문)", run: vodDemoMember },
  { id: "2026-10-30-hana-second-course", note: "테스트 코치 김하나(1004)가 초이 강의 코치도 맡기 (여러 강의 코치 로그인 확인용)", run: hanaSecondCourse },
  { id: "2026-10-30-moon-paper-book", note: "문대표 종이책 『내 인생의 추월차선은 내가 만든다』를 두고클래스 전자책 메뉴에 (택배 배송 · 15,900원)", run: moonBook },
  { id: "2026-10-30-store-bank-account", note: "두고클래스 무통장 입금 계좌 IBK기업은행 (주)두고홀딩스 (비어 있을 때만)", run: storeBank },
  { id: "2026-10-31-launch-reset-bills", note: "실제 운영 시작: 문대표 것을 뺀 기수 신청 · 매출 예시 기록 지우기 (계정은 그대로)", run: launchReset },
  { id: "2026-10-31-moon-4th-cohort", note: "문대표 4기를 11월 21일(토)부터 4주로", run: moon4th },
  { id: "2026-10-31-moon-apply-link", note: "문대표 강사 소개 페이지 신청하기 링크(네이버) · 마지막 안내 4주", run: moonApplyLink },
  { id: "2026-11-01-moon-free-1117", note: "문대표 무료강의 11/17(화) 19:30 · 대표 영상 · 오픈채팅(네이버) · 선물 전자책 공개일(1편 지금 · 2편 11/9 · 3편 11/17 저녁 7시) · 포스터 날짜 · 자주 묻는 질문", run: moonFree1117 },
  { id: "2026-11-01-moon-free-mission", note: "문대표 무료강의: 좌우 영상 3개 끄기(대표 영상만) · ‘문대표의 사전 미션’(새 구글폼 링크) · 참여자 전원 증정 혜택 01~08", run: moonFreeMission },
  { id: "2026-11-01-store-choi-to-yuna", note: "(끝난 작업 · 2027-01-01 부터 아무것도 바꾸지 않음) DOOGO CLASS 스토어에서만 강사 choi 를 가상 강사 이름으로 보이던 작업 — 정리는 2027-01-01-choi-store-clean", run: storeChoiAlias },
  { id: "2026-11-01-demo-staff-stop", note: "예시 운영자 계정(manager · finance — 비밀번호가 아직 예시 그대로일 때만) 중지", run: demoStaffStop },
  { id: "2026-11-01-media-doogomd", note: "온드미디어 첫 계정 doogomd (비밀번호는 Vercel 환경 변수 MEDIA_INIT_PW · 해시로만 저장)", run: mediaDoogomd, when: () => !!String(process.env.MEDIA_INIT_PW || "").trim() },
  { id: "2026-11-02-media-doogomd-channel", note: "온드미디어 doogomd 채널: YouTube 돈맛스토리 주소 · 채널 이름 (비어 있거나 기본값일 때만)", run: mediaDoogomdChannel },
  { id: "2026-11-03-plans-6-12-rebuy", note: "수강권 6개월 · 12개월 · 재수강 40% 할인: 클래스 FAQ · 고객센터 FAQ 예전 문구(180일 · 365일 · 3년 / 1년 연장권)만 새 문구로 + 재수강 할인 기본값", run: plans612 },
  { id: "2026-11-03-moon-coaches-live", note: "문대표 코치들을 LIVE 두잉고 담당으로 — 코치 메뉴를 LIVE · VOD로 나누기 (담당 칸이 비어 있을 때만 · 메뉴 체크는 그대로)", run: moonCoachesLive },
  { id: "2026-11-03-demo-inquiries-clear", note: "강사 입점 문의: 예시(테스트) 문의 3건 지우기 — 예시 id · 예시 파트너 추천 · @example.com 이메일만 (실제 문의는 그대로)", run: demoInqClear },
  { id: "2026-11-03-demo-partner-clear", note: "두고 파트너스: 예시(테스트) 파트너 계정과 그 RS 지급 기록만 지우기 (실제 파트너는 그대로)", run: demoPartnerClear },
  { id: "2026-11-03-launch-test-clean", note: "정식 운영: 테스트 데이터 정리 — 0000 테스트 수강생 · 예시 VOD 회원 기록 · 중복 체험단 · 010-0000-0000 테스트 회원 · 테스트 코치 · 예시 운영자 지우기 (체험 계정은 하나씩 남김)", run: launchTestClean },
  { id: "2026-11-03-moon-cohort-dates", note: "문대표 기수 일정: 1기 1/24~2/21 · 2기 8/29~9/23(5주차 수) · 지금 4기(11/21)를 3기로 + 5주차 보너스 강의 12/15(화) · 챌린지 4회(11/25 · 12/2 · 12/9 · 12/16) · 예시였던 예전 3기(10/1) 지우기", run: moonCohortDates },
  { id: "2026-11-04-moon-cal-v2", note: "문대표 수업 캘린더: 강의 녹화본 업로드를 오프라인 강의 이틀 뒤로 · 일정 종류 ‘온라인 강의’ · 3기 12/15 5주차 보너스 강의 → 5주차 온라인 강의 · 특강(행사) → 초청강사", run: moonCalV2 },
  { id: "2026-11-05-live-lectures", note: "두잉고 LIVE 기수 정리: 문대표 말고 다른 강사 기수 지우기(수강생 · 이용료 기록이 있으면 남김) · 문대표 1~3기만 · 3기 메인 강사 강의(주차마다 날짜 · 시간 · 끝나는 시간 · 장소 · 주제) · 5주차 줌 강의 12/15 19:00~22:00", run: liveLectures },
  { id: "2026-11-08-v2-teaser", note: "AI 굿즈 클래스(v2) 상세 맨 위 영상: 유튜브 주소(25분 58초부터) — 영상 칸이 비어 있을 때만", run: v2Teaser },
  { id: "2026-11-09-moon3-cur-main", note: "문대표 3기 커리큘럼: 4주 압축 과정 → 5주 기본 과정(기본 커리큘럼) — 진행 주차는 그대로", run: moon3CurMain },
  { id: "2026-11-09-moon-aci-partners", note: "문대표 1:1 상담에 ACI EXPRESS(뉴질랜드 배송대행지 · 카카오톡 채널) · 제휴 혜택에 두고그룹 ACI EXPRESS + 제휴사 12곳(네이버 카페 글) — 이미 있으면 그대로", run: moonAciPartners },
  { id: "2026-11-09-moon-w2-benchmark", note: "문대표 2주차 시장조사 과제 → 벤치마킹(브랜드 · 공식몰 판매가 · 국내 최저 판매가): 자동검수 단어에서 NZD 빼기 · 설명 · 진행 방법 · 엑셀 양식 머리글 (제목 · 제출 방식 · 최소 글자 수는 그대로)", run: moonW2Benchmark },
  { id: "2026-11-09-demo-reset", note: "체험(테스트) 수강생 계정 진도 기록을 지금 한 번 처음으로 (모든 강사 · 끝난 기수의 수료 체험 계정은 그대로) — 앞으로는 로그인 · 로그아웃할 때마다", run: demoResetNow },
  { id: "2026-11-10-moon-w2-title-3", note: "문대표 2주차 과제 제목 ‘시장조사 10개’ → ‘시장조사 3개’ (4주 압축 과정 등 · 기본 커리큘럼과 같게 · 제목만)", run: moonW2Title3 },
  { id: "2026-11-10-moon-book-final", note: "문대표 종이책 최종 표지(흰 표지 + 검정 띠지) · 목업 · 펼침면 · 판매가 14,900원(정가 15,900원) + 배송비 3,500원 · 168쪽 · 목차", run: moonBookFinal },
  { id: "2026-11-10-moon3-w5-online", note: "문대표 3기 5주차: 12/15(화) 19:00~22:00 온라인 강의로 (12/19 토요일 강의 없음) · 녹화본 업로드 12/16 · 과제 마감 12/18 · 겹치는 12/15 특별 일정 지우기", run: moon3W5Online },
  { id: "2026-11-10-book-coupon", note: "첫 책 1,000원 할인 쿠폰(회원마다 한 장 · 기한 없음 · 전자책 · 종이책) 만들기 · 이미 가입한 회원에게 한 장씩 · 문대표 종이책은 정가 15,900원 그대로(쿠폰으로 18,400원)", run: bookCoupon },
  { id: "2026-11-09-menu-order", note: "수강생 메뉴 순서: 주차별 강의 → 과제 · 미션 → 실무 체크리스트 → 라이브 다시보기 (강사마다 저장된 순서 · 켜기 · 이름은 그대로 · VOD 메뉴는 그대로)", run: menuOrder },
  { id: "2026-11-12-family-demo", note: "패밀리 체험 계정 만들기: 영업 패밀리 partner / partner · 온드미디어 owned / owned (로그인 · 로그아웃할 때 처음 상태로 · 비밀번호는 못 바꿈 · 체험 링크 주문엔 RS 없음) — 이미 있거나 아이디가 겹치면 건너뜀", run: familyDemo },
  { id: "2026-11-15-pg-fee-75", note: "PG 결제 수수료 7.5% 확정: 온드미디어 RS 기준의 PG 공제가 예전 기본값 5%로 저장돼 있으면 7.5%로 (강사 정산 공제 7.5%는 코드 기본값 · 2026-11-15 결제분부터)", run: pgFee75 },
  { id: "2026-11-15-moon-lib-items", note: "문대표 자료 파일: 마진 계산기는 그대로 · 예전 예시 4개(건강식품 리스트 150 · 키워드 리스트 · 상세페이지 템플릿 · CS 답변 템플릿) 지우고 실전 문서 5개(공동구매 제안서 · DM 템플릿 · 판매 플랫폼 정리 · 손익분기점 계산표 · 월별 이벤트 캘린더 · 프리랜서 계약서) 글 넣기", run: moonLibItems },
  { id: "2026-11-15-moon-lib-files", note: "문대표 자료 파일 첨부: 잠근 묶음을 DC_FILES_KEY 로 열어 엑셀 · PDF 5개를 비공개 파일로 (문대표 수강생 · 운영자만 · 강사센터에서 이미 올린 자료는 그대로)", run: moonLibFiles, when: () => !!String(process.env.DC_FILES_KEY || "").trim() },
  { id: "2026-11-14-partners-tab-links", note: "패밀리 · 파트너스 한 화면: 저장된 첫 화면 배너 링크가 예전 주소(#/vod/partners · 강사 모집)면 파트너스(강사) 탭 #/vod/partners?tab=partners 로 — /vod/partners 는 이제 패밀리 탭이 기본", run: partnersTabLinks },
  { id: "2026-11-15-moon-senior-cats", note: "문대표 시니어 기초 가이드 카테고리 1차 셋팅: 배송 · 쿠팡 · 상품등록 · 컴퓨터 · 빽형 건기식 AI 마스터툴 VOD · 기타 · 네이버 (없을 때만) · 카테고리 없는 글은 제목으로 골라 넣기", run: moonSeniorCats },
  { id: "2026-11-16-moon-senior-drop-bb", note: "문대표 시니어 기초 가이드 카테고리에서 ‘빽형 건기식 AI 마스터툴 VOD’ 지우기 (그 카테고리 글은 카테고리 없이 ‘전체’에만 · 이미 지웠으면 건너뜀)", run: moonSeniorDropBb },
  { id: "2026-11-15-launch-orders-clean", note: "정식 운영 전 주문 정리: 운영팀 테스트 주문(알려 준 주문 3건을 낸 회원들의 11/16 전 주문 전부) · 체험 계정 주문 전부 지우기(쓴 쿠폰 · 포인트는 돌려줌 · 회원 계정은 그대로) · 무통장 입금 받기 설정 지우기 (Vercel 배포 때만 — 로컬 화면 테스트 DB 의 체험 계정 강의는 그대로)", run: launchOrdersClean, when: () => !!process.env.VERCEL },
  { id: "2026-11-23-choi-home-off", note: "강사 choi 두잉고 소개 강사 목록 OFF: homeOff — 두잉고 소개 카드 · 수강생 로그인 강사 고르기에서만 빠져요 (계정 · 콘텐츠 · 스토어 클래스 · 산 회원의 두잉고 VOD 강의실은 그대로 · 마스터 체크로 되돌림 · 이미 숨김이면 그대로)", run: choiHomeOff },
  { id: "2026-11-23-choi-store-off", note: "강사 choi 두고클래스 스토어 숨김: insOff — 클래스 · 배너 · 강사진 카드가 스토어에서 빠지고 상세 · 결제 막힘 · 결제 가격표도 hidden (클래스는 지우지 않음 · 산 회원은 계속 수강 · 마스터 › DOOGO CLASS › 강사 관리에서 다시 켜요 · 이미 숨김이면 그대로)", run: choiStoreOff },
  { id: "2026-11-23-choi-store-on", note: "강사 choi 두고클래스 스토어 다시 보이기(스토어 이름 ON · 같은 날 숨김 되돌림): insOff 에서 choi 빼기 · 결제 가격표의 그 강사 상품을 원래 판매 상태로 (두잉고 소개 목록 OFF 는 그대로 · 이미 보이면 그대로)", run: choiStoreOn },
  { id: "2026-11-23-store-home-order", note: "두고클래스 첫 화면: 중국 구매대행(v14) 배너 끄기(지우지 않음) → 그 자리에 ‘귤 하나로 월매출 10억’(v3) 배너 · 홈 섹션 순서 고정(새로 올라온: v4 → v8 · v11 · v3 → b1 → v2 · v5 → 나머지 자동, v14 맨 뒤 / 가장 많이 듣는: v3 · v4 · v8 → 나머지 자동) — 마스터 › 홈 꾸미기와 같은 저장 · 마스터가 고친 섹션은 그대로", run: storeHomeOrder },
  { id: "2026-11-25-prog-restore", note: "수강생 진도 되살리기: 배포 전 자동 백업(최근 7일)에 있던 과제 제출이 지금 진행 기록에 없는 수강생만 — 지금 기록은 그대로 두고 빠진 제출 · 질문 · 대화 · 공지 읽음 · 시청 · 노트를 더해요(지우지 않음) · 며칠에 걸쳐 제출한 수강생에게 잘못 붙은 체험 계정 표시는 풀어요 · 원인 기록(이름 가림)", run: progRestore },
  { id: "2026-11-25-prog-restore-2", note: "수강생 진도 되살리기 한 번 더 (같은 작업 · 첫 복구 뒤 서버 지키기를 더 넣기 전까지 사이에 또 빠진 것이 있으면): 백업에 있던 제출이 지금 없는 수강생만 · 지우지 않음 · 이름 가림", run: progRestore },
  { id: "2026-11-25-prog-diag", note: "진도 사라짐 경위 기록(읽기만 · 바꾸지 않음): 백업마다 수강생 · 진행 기록 제출 수 — 제출이 줄어든 적이 있는 수강생만 · 이름 가림", run: progDiag },
  { id: "2026-11-24-store-pop-on", note: "두고클래스 스토어 팝업 켜기: 정식 런칭 12월 중순 · 토스페이먼츠 PG 심사 중 (닫기 · 오늘 그만 보기) — 마스터 › VOD 전시 · 쿠폰 · 설정 › 스토어 팝업에서 끄기 · 문구 수정 · 마스터가 이미 정했으면 그대로", run: storePopOn },
  { id: "2026-11-26-prog-diag-2", note: "진도 점검 2(읽기만 · 바꾸지 않음): 백업 이유(마스터 되돌리기 · 불러오기) · 백업마다 + 지금 제출 하나하나 비교해 빠진 적 있는 수강생 시간순 · 수강생 기록 변화 · 문서 만든/바뀐 시각 · 같은 이름+뒷자리 · 체험 표시 · 서버 사건 기록 — 빌드 기록에 한 줄씩", run: progDiag2 },
  { id: "2026-11-26-prog-restore-3", note: "수강생 진도 되살리기 3번째 (같은 작업 · 3기 수강생 ‘어제 8개 → 오늘 4개’): 배포 전 자동 백업(최근 7일)에 있던 제출이 지금 없으면 더해요 · 아무것도 안 지움 · 며칠에 걸친 제출이 있는 체험 표시는 풀어요", run: progRestore },
  { id: "2026-11-26-moon-pt-inq-clear", note: "두고 파트너스 지원: 이미 두고클래스 VOD 강사인 문대표의 지원서(처리 중 · 활동명 문대표 · 같은 이름 · 강사센터 DOOGO CLASS 열기 신청)만 지우기 + 문대표 계정의 ‘열기 신청 중’ 표시 지우기 (문대표가 VOD 강사가 아니면 · 처리 끝난 지원 · 따로 만든 계정이 있는 지원은 그대로 · 3건 넘으면 안 지움)", run: moonPtInqClear },
  { id: "2026-11-30-moon-design-channel", note: "문대표 1:1 상담: 두고바이오(STEP 1) 다음에 두바디자인 · 패키지 로고 제작(STEP 2 · 수강생 특가 · 카카오톡 채널) 카드 · 개별 카톡방은 STEP 3 — 이미 있으면 · 강사가 고친 머리말은 그대로", run: moonDesignChannel },
  { id: "2026-11-30-seller-to-shiba", note: "셀러훈 → 시바 강사 데뷔: 두고클래스 클래스 크리에이터 이름 · 새 사진 · 한 줄 소개(중국 구매대행 셀러 · 월매출 1억) · 강사 소개(최소 마진 30%) · 첫 화면 배너 새 문구로 다시 켜기(돈벌어 시바! · 늦긴 뭐가 늦어, 시바!) · 두잉고 강사 보이는 이름 · 브랜드 · AI 조교 이름 (로그인 아이디는 그대로)", run: sellerToShiba },
  { id: "2026-11-30-shiba-ssam-order", note: "시바 → 시바쌤(클래스 · 강사 소개 · 강사 보이는 이름 · 브랜드 · AI 조교 · 로그인 문구 — 구호 ‘돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바!’는 그대로 · 로그인 아이디 그대로) · 두고클래스 강사진 시바쌤을 부알남 앞으로(문대표 → choi → 갓농부 → 시바쌤 → 부알남) · 두잉고 소개 강사 카드 순서 문대표 → 초이 → 시바쌤 → 갓농부 → 부알남", run: shibaSsam },
  { id: "2026-11-30-shiba-copy", note: "시바쌤 소개 문구에서 ‘월매출 1억’ 빼기 → 마진 40% 이상 제품 빠르게 소싱하는 방법 · 아무도 모르는 소싱 비법 · 중국 구매대행 초보 입문 코스는 무조건 시바쌤 (한 줄 소개 · 강사 소개 · 상세 글 · 첫 화면 배너 · 두잉고 브랜드 분야 — 예전 문구일 때만 · 구호는 그대로)", run: shibaCopy },
  { id: "2026-11-30-farmer-2eok", note: "갓농부 ‘월매출 10억’ → ‘월매출 2억’ (허위 · 과장 광고가 되지 않게): 갓농부 클래스 글 · 첫 화면 배너 · 두잉고 브랜드 · 결제 가격표 이름 · 주문에 남은 상품 이름 — 다른 강사 글은 그대로", run: farmer2eok },
  { id: "2026-11-30-best-shiba", note: "두고클래스 첫 화면 BEST(가장 많이 듣는 클래스) 1번 자리에 시바쌤 클래스: v14 → v3 → v4 → v8 (시바쌤 클래스가 판매 중일 때만)", run: bestShiba },
  { id: "2026-11-30-bual-blog", note: "부알남 클래스(v4) → ‘부알남의 블로그 수익화 입문’: 상세 문구 · 커리큘럼 43강(영상은 강사센터에서) · 자주 묻는 질문 · 수강권 6개월 590,000원 · 12개월 790,000원 · 결제 가격표 · 무료 LIVE(fl-logic) 주제 · 두잉고 강의 분야(비어 있을 때)", run: bualBlog },
  { id: "2026-11-30-hero-art-3d", note: "첫 화면 배너 3D 꾸밈: 강사 모집 배너 → 어두운 무대 + 3D 크롬 DOOGO CLASS 로고(강사 모집) · 갓농부 귤 · 시바쌤 택배 · choi AI 굿즈 3D 그림 (마스터가 이미 정한 배너는 그대로)", run: heroArt3d },
  { id: "2026-12-01-farmer-ebook-off", note: "갓농부 전자책 『농산물 상세페이지 문장 템플릿 100』(v11) 판매 중지 · 숨김: 스토어 판매 상태 hidden + 결제 가격표 막기 (지우지 않음 · 이미 산 회원은 그대로 내려받기 · 갓농부 전자책일 때만 · 이미 숨김이면 그대로)", run: farmerEbookOff },
  { id: "2026-12-02-moon-links", note: "문대표 제휴 혜택에 ‘링크모음’ 탭 예시 2개 (네이버 www.naver.com · 구글 뉴질랜드 www.google.co.nz) — 링크모음이 이미 있으면 그대로", run: moonLinks },
  { id: "2026-12-02-live-commerce", note: "새 강사(라이브 커머스 · 이름은 Vercel 환경 변수 DC_LC_CREATOR) · 새 클래스 v15 ‘생초보도 가능한 라이브 커머스 수익화’(수강권 6개월 690,000 · 12개월 990,000 · 코칭권 5회 150,000 · NEW · 쇼핑몰 · 커머스) · 강사진 문대표 바로 오른쪽 · 새로 올라온 맨 앞 · 결제 가격표", run: liveCommerce, when: () => !!require("./livecls").lcName() },
  { id: "2026-12-02-live-soon", note: "라이브 커머스 클래스 ‘생초보도 가능한 라이브 커머스 수익화’(v15) 판매 상태 → 오픈 예정: 스토어에는 그대로 보이고 결제는 막힘(가격표도 soon) · 판매 중일 때만 바꿈", run: liveSoon },
  { id: "2026-12-03-live-photos", note: "라이브 커머스 강사 사진: 썸네일 · 상세 = 컬러로 바꾼 앉은 사진(live-hero.webp) · 강사진 · 두잉고 카드 = 흰 니트 사진(live-teach.webp · 새 칸 teachPhoto) · 두잉고 소개 강사 카드 순서 문대표 바로 오른쪽 — 처음 사진일 때만 · 이미 있으면 그대로", run: livePhotos },
  { id: "2026-12-03-vbank-book-only", note: "가상계좌는 전자책 · 종이책만: 저장된 결제수단 설정에서 VOD · LIVE · 오프라인 가상계좌 끄기 · 전자책 · 종이책 켜기 (다른 수단 설정은 그대로 · 설정이 없으면 코드 기본값이 이미 같음 · 지금은 shared/price.js VBANK_ON 이 고정)", run: vbankBookOnly },
  { id: "2026-12-09-moon-card", note: "문대표 강사진 카드: 윗줄(클래스 한 줄 소개) ‘두고홀딩스 대표 · 청춘미디어’ → ‘두고홀딩스 총괄 대표이사’(예전 글 그대로일 때만 — 지금은 종이책) · 아랫줄 분야 이름 ‘부업 · 창업’ → 클래스 칸 field ‘브랜딩 · 해외 건기식’(비어 있는 문대표 상품 모두) · 다른 클래스 한 줄 소개 · 마스터가 고친 글은 그대로", run: moonCard },
  { id: "2026-12-09-plan-rate-all", note: "전자 계약 방식(A · B) 정산 비율은 모든 상품 종류에: 계약 방식으로 정한 강사(plan A · B)의 전자책 · 종이책 · LIVE 비율을 계약 비율로(B 30 · A 50) — 지금 비율은 기록으로(오늘 전 주문은 그때 비율) · 마스터가 손으로 고친 비율(plan 없음)은 그대로", run: planRateAll },
  { id: "2026-12-09-lc-plan-b", note: "라이브 커머스 강사(클래스 v15) 정산 비율 B 방식: VOD · 전자책 · 종이책 · LIVE · 코칭 · TEA TIME 모두 강사 30% · 광고비 50%(지금 비율은 기록으로) + 입점 지원서가 두잉고 ‘강사 입점 문의’에 하나 있으면 ‘두고 파트너스 지원’으로 옮기기(이름은 크리에이터 칸에서 · 결과엔 가려서)", run: lcPlanB },
  { id: "2026-12-09-ludens-class", note: "새 강사 루덴스(보이는 이름으로 찾은 DOOGO CLASS 강사 계정) · 새 클래스 v16 ‘나혼자 AI 직원 30명 쓰는 시스템 구축, 자동화 성과 시스템!!’(오픈 예정 · 가격은 마스터가 정해요 · VOD 12회 · AI · 콘텐츠) · 강사진 갓농부 자리(갓농부 바로 앞) · 강사 브랜드 사진 · 분야(비어 있을 때만) · 결제 가격표 — 사용 중인 계정이 딱 하나일 때만", run: ludensVod },
  { id: "2026-12-09-ludens-photo", note: "루덴스 사진 고화질: 강사진 · 두잉고 소개 카드 사진을 다른 강사와 키를 맞춘 새 사진(ludens-teach.webp)으로 — v16 강사진 사진이 처음 값일 때만 (썸네일 · 상세 · 강사 소개 · 공유 사진은 같은 파일 이름에 새 사진이라 데이터 그대로)", run: ludensTeachPhoto },
  { id: "2026-12-10-ludens-ai", note: "루덴스 클래스(v16): 제목 ‘나혼자 AI 직원 30명 쓰는 자동화 성과 시스템! AI 에이전트 자동화’ · 카드 큰 글씨 · 배지 · 상세 큰 제목 · 색 보라 → 짙은 파랑 · AI 코딩 꾸밈(fx ai — 상세 배너 연말 트리 대신 3D 로봇) · 상세 이미지 4장(이미지만 보기) · 결제 가격표 제목 — 처음 넣은 값 그대로인 칸만 · 상세 이미지는 마스터가 올린 것이 없을 때만", run: ludensAi },
  { id: "2026-12-10-ludens-copy", note: "루덴스 클래스(v16) 강사님 요청 문구: 제목 ‘AI에게 묻지 말고 일을 맡기세요 — 메일·회의록·엑셀·문서, 코딩 없이 오늘부터’ · 부제 · 카드 큰 글씨 두 줄 · 배지 · 상세 큰 제목 · 카테고리 이름 ‘AI 업무자동화’ · 강사 소개 이력 문장 · 상세 이미지 4장(새 문구) · 결제 가격표 제목 + 색은 다른 강사 배너와 같은 톤(거의 검정 + 파랑) · AI 코딩 꾸밈(fx) 지움 — 두 번째 값 그대로인 칸만", run: ludensCopy },
  { id: "2026-12-10-moon-tprof", note: "문대표 강사 페이지(마스터 › 강사 소개 값): 강사 경력 10줄 · 출연 영상 3개(채널 이름 글 · 시작 시각 그대로) · 수강생 인터뷰 2개(영상만) — 비어 있는 칸만 채움 · 마스터가 이미 넣은 칸 · 사진 · 태그 · 소개 글은 그대로", run: moonTprof },
  { id: "2026-12-10-thumb-old", note: "썸네일 · 상세 배너를 모두 예전 모양(바탕색 + 강사 사진)으로: 마스터 › 클래스 세팅 › ‘썸네일 그림’에 고른 3D 테마 값(p.thArt)이 있는 강의만 비움 · 결과에 강의 번호와 지운 값 · 비어 있으면 그대로 · 이 작업 뒤에 마스터가 다시 고른 그림은 그대로 보여요", run: thArtOld },
  { id: "2026-12-13-self-cat", note: "새 분야 ‘자기개발’(key self · 아이콘 sprout · 맨 뒤 · 없을 때만 — 같은 key 나 같은 이름이 있으면 그대로) + 문대표 종이책(b1) 분야 부업 · 창업 → 자기개발 (처음 분야 biz 일 때만 · 마스터가 바꿨으면 그대로) · 화면 v25 표시", run: selfCat },
  { id: "2026-12-13-career-off", note: "‘커리어 · 자기계발’ 분야 끄기(지우지 않음 · 메가 메뉴 · 전체 메뉴 · 분야 칸 · 홈 분야별에서 빠짐 · 마스터가 다시 켤 수 있어요) + 첫 화면 카테고리 바로가기의 커리어 아이콘 끄고 그 자리에 ‘자기개발’ 아이콘(없을 때만 · 아이콘이 이미 꺼져 있으면 그대로) · 화면 v26 표시", run: careerOff },
  { id: "2026-12-14-bual-merge", note: "부알남 계정 하나로: 두고 파트너스 지원서로 새로 만든 같은 강사 계정(부알남 계정과 로그인 이름이 같거나 활동명 부알남 지원서에서 만든 사용 중 계정 · 딱 하나일 때만)의 강사센터 로그인(이름 · 뒷자리 · 바꾼 비밀번호) · 전자 계약 요청과 서명한 계약서(주민번호 암호문은 다시 잠금) · 정산 비율(계약 보낸 때부터 · 예전 비율은 기록) · 계약 서류 · 연락처 · 지원서 · 파트너 연결을 부알남(logic)으로 옮기고 새 계정 지우기 — 부알남 보이는 이름 · 강사 페이지 · 클래스 · 열린 영역은 그대로 · 새 계정에 클래스 · 수강생 · 정산 기록이 있으면 그대로(확인 필요)", run: bualMerge },
  { id: "2026-12-24-moon-4th-open", note: "문대표 4기 오픈: 3기와 같은 커리큘럼 · 진행 주차(강의 · 과제 · 자료 그대로) · 4기 일정 — 1주차 강의일 1/30(토) · 1~4주차 오프라인 1/30 · 2/6 · 2/13 · 2/20(토) 10:00~14:00(장소 · 주제는 3기 그대로) · 5주차 줌 2/24(수 · 3기 5주차 시간 · 주제 · 녹화본 2/25 · 마감 2/26) · 무료강의 1/27 · 메타버스 2/3 · 2/10 · 2/17(수) 19:00 · 초청강사 2/23 오대표 · 2/25 김대표 · 2/26 이대표 · 3기 신청 받기 끄기 · 체험 계정 s1 3기 → 4기 · 신청 버튼 ‘4기 수강 신청하기’ (이미 만든 4기를 고쳐요 · 없으면 새로)", run: moon4Open },
  { id: "2026-12-24-moon-free-0127", note: "문대표 무료강의 1/27(수) 19:30: 일정 · 선물 전자책 공개일(첫 선물은 지금처럼 · 둘째 1/19(화) · 셋째 1/27(수) 저녁 7시 — 지난해 날짜일 때만) · 포스터 날짜(11/17 포스터일 때만) · 페이지 글의 11월 17일(화) → 1월 27일(수) · AI 조교 FAQ 3개(다음 주차 열리는 날 · 과제 마감 · 다시보기 — 처음 기본 문구일 때만 실제 규칙으로) · 읽기만: 3기 · 지난 날짜가 들어간 공지 · 모든 기수 일정 목록 (링크 · 제목 · 대표 영상은 그대로)", run: moonFree0127 },
  { id: "2026-12-24-moon-3-close", note: "문대표 3기 · 4기 함께 운영: 3기를 오늘부터 ‘종료’로(끝나는 날 · 수료증 교육 기간 · 수강생 기록 · 평생 강의실은 그대로 · 이미 종료면 그대로) · 제목에 ‘3기’가 들어간 공지는 3기 수강생에게만(보이는 기수를 이미 정한 공지는 그대로) · 읽기만: 코치 수(모든 기수 같은 코치) · 기수별 수강 중 수강생 수", run: moon3Close },
  { id: "2026-12-25-moon-grad-ceremony", note: "문대표 ‘수료식’ → ‘졸업식’ (대표님 ‘졸업식으로 진행하자’): 수업 캘린더 일정 이름(운영: 모든 기수 · 6주차 목요일 20:00 ‘수료식 · 성과 발표’) · AI 조교 FAQ 질문 · 답 · 태그 — ‘수료증’ · ‘수료’는 그대로 · 읽기만: 바꾼 모든 기수 일정이 기수마다 수강생 화면에 보이는지(진행 주차 안일 때만) · 공지 등 다른 곳의 ‘수료식’ 개수 · 다시 돌려도 그대로", run: moonGradCeremony },
  { id: "2026-12-25-moon-grad-thu", note: "문대표 졸업식 = 졸업 다음 주 목요일 저녁 8시 (대표님 ‘졸업 다음주 목요일로’): ‘졸업식’ 모든 기수 일정(운영: 6주차 목요일 20:00 — 5주 과정이라 안 보였어요)을 ‘졸업 다음 주 목요일’로(기수마다 졸업일이 있는 주의 다음 주 · 2026-12-25 전 졸업식은 안 만듦 · 옛 화면 대비 99주차) · 읽기만: 기수마다 졸업식 날짜 · 다시 돌려도 그대로", run: moonGradThu },
  { id: "2026-12-26-moon-4th-notice", note: "문대표 4기 안내 공지 (대표님 ‘좋아 이렇게 최종 배포 진행해줘’ · 12-26 초안 그대로 — 강의장 주소 · 이용 기간 빈칸 대신 ‘3층 강의장’ · 학생증 안내): 4기 수강생에게만 · 상단 고정(필독) · 게시일 오늘 · 목록 맨 앞 · 넣기 전에 4기 주차 일정 · 특별 일정 · 졸업식 · 수강생 메뉴 이름이 글과 같은지 확인(다르면 넣지 않고 다른 곳을 적어요) · ‘4기 입학 안내’ 공지가 이미 있으면 그대로", run: moon4Notice },
  { id: "2026-12-29-recruit-2027-banner", note: "첫 화면 ‘강사 모집’ 배너 → ‘2027 강사 공개 모집’ (대표님 요청 12-28): 3D 강사 모집 배너 한 장의 문구(TEACHER · 2027 / 강사 공개 모집 · 지금 바로 지원하기) · 링크 #/vod/recruit(지원서) — 자리 · 색 · 3D 꾸밈 · 켜고 끔 그대로 · 이미 바꿨으면 그대로 · 없으면 맨 뒤에 새로", run: recruit2027Banner },
  { id: "2027-01-01-bual-formula", note: "부알남 클래스(v4) → ‘부알남의 블로그 수익화 공식’ 정식 오픈 (대표님 요청 2027-01-01): 상세 이미지 16장(이미지만 · 비어 있을 때만) · 상세 맨 위 영상(공개 홍보 영상) · 수강권 6개월 390,000원(정가 590,000원) · 12개월 490,000원(정가 790,000원) · 커리큘럼 21강(1강 · 2강 무료 미리보기 · 예전 43강에 영상이 없을 때만) · 제목 · 부제 · 카드 글씨 · 자주 묻는 질문 8개 · 강사 소개(예전 값 그대로일 때만) · 결제 가격표 v4 줄", run: bualFormula },
  { id: "2027-01-01-store-copy", note: "첫 화면 기본 배너(vb1) 문구 → ‘배우고 싶은 직업, / 먼저 들어 보고 시작해요’ (처음 문구 그대로일 때만 · 대표님 방향성 문서 ‘세상의 모든 직업, 배움이 되다’) · 저장된 섹션 제목이 있으면 결과에 남겨요", run: storeCopy2027 },
  { id: "2027-01-01-bual-open", note: "부알남 ‘블로그 수익화 공식’ 오늘 정식 오픈 (대표님 요청 2027-01-01): v4 오픈일 1/1(카드 · 상세 ‘오늘 오픈’ · 13일 동안 ‘NEW OPEN’) · 결제 가격표 v4 줄을 클래스 값(6개월 390,000 · 12개월 490,000 · 1:1 코칭권)과 같게 · 첫 화면 배너 vb-v4open 맨 앞(1/1~1/31)", run: bualOpen },
  { id: "2027-01-01-bual-short", note: "부알남 짧은 링크 doogoclass.com/s/bual → 부알남 상세 페이지(/vod/p/v4) (대표님 요청 2027-01-01 ‘링크를 축소해서 줄 수 있게’) · 같은 이름이 이미 있으면 그대로 · 마스터 › 온드미디어 RS › 짧은 링크에서 고치기 · 지우기", run: bualShort },
  { id: "2027-01-01-choi-store-clean", note: "DOOGO CLASS 가상 강사(두잉고 강사 choi 의 스토어 전용 이름 · AI 사진) 정리 (대표님 요청 2027-01-01): 스토어 상품(주문 기록이 있으면 숨김) · 결제 가격표 · 첫 화면 배너 · 홈 진열 · 회원 태그 · 후기 · 다짐 · 좋아요 · 짧은 링크 지움 · 스토어 강사 노출 끔 / 두잉고 강사 계정 · 콘텐츠 · 계약 · 정산 · 주문은 그대로", run: choiStoreClean },
  { id: "2027-01-01-bual-parts", note: "부알남 ‘블로그 수익화 공식’ 커리큘럼 4개 파트 (대표님 요청 2027-01-01 ‘신대표처럼 Part 1 · 1-1 / 1-2’): 같은 21강을 Part 1 블로그 수익화의 기초(1~4강) · Part 2 돈이 되는 키워드(5~8강) · Part 3 상위노출 글쓰기(9~18강) · Part 4 발행 이후와 첫 수익(19~21강)으로 · 강 제목은 처음 자동 제목 그대로일 때만 줄인 제목으로 · 1강 · 2강 영상 칸이 비어 있을 때만 공개 미리보기 영상 · 길이를 모르는 1~10강만 재생목록 길이 · 강마다 영상 · 설명 · 자료 · 미리보기 표시는 그대로 (v4f-01 ~ 21 이 아니면 그대로)", run: bualParts },
  { id: "2027-01-01-topics-jobs", note: "첫 화면 ‘배우고 싶은 직업과 기술’ 칩 맨 앞에 직업 · 기술 9개(헤어커트 · 네일 · 피부미용 · 카메라 연기 · 보컬 · 요리 · 바리스타 · 목공 · 영상 촬영) — 리브랜딩 2차 점검 지시서 §3 · 이미 있는 칩은 건너뛰고 지금 칩 · 찜 수는 그대로 · 저장된 칩 목록이 없으면 그대로(새 기본 칩)", run: topicsJobs },
  { id: "2027-01-02-vod-tier2", note: "VOD 얼리버드 2단계 · 수강권 실제 가격 (대표님 요청 2027-01-02 ‘슈퍼얼리버드 / 얼리버드 2가지만’ · ‘진짜 가격이 6개월 짜리 가격이 나오게’): 얼리버드 단계가 있는 클래스를 새 가격 규칙으로 — 클래스 정가 · 판매가 = 6개월 수강권 정가 · 판매가 · 12개월 수강권 칸 = 예전에 보이던 가격 · 단계마다 6개월 · 12개월 가격을 그대로 적기 · 하이퍼 얼리버드가 지금 열려 있으면 한 칸씩 당김(하이퍼 → 슈퍼 얼리버드 · 슈퍼 → 얼리버드 · 예전 얼리버드 단계는 빠짐 · 하이퍼 주문은 새 슈퍼가 같이 세요) · 지금 보이는 금액 · 남은 자리 그대로일 때만 씀 · 결제 가격표 같은 줄(가격 칸만) · 주문은 읽기만", run: vodTier2 },
  { id: "2027-01-02-cats-2027", note: "2027 메뉴 개편 (대표님 요청 2027-01-02): 스토어 분야를 ‘직업 · 기술별 클래스’ 12개로 — 없는 분야 6개 추가(미용 · 뷰티 · 연기 · 방송 · 음악 · 보컬 · 요리 · 외식 · 공예 · 전문기술 · 디자인 · 사진 · 영상) · 예전 기본 이름만 새 이름(AI · IT · 재테크 · 금융 · 자기계발 · 커리어) · 분야마다 소분류 · 12개 순서(나머지는 뒤에 그대로) · key · 켜짐 · 강의 분야 · 주문 · 결제 · 회원 · 정산 그대로 · 화면 v27 표시", run: cats2027 },
  { id: "2027-01-02-cats-8g", note: "8개 대분류 개편 (대표님 승인 2027-01-02 · DOOGOCLASS_2027_8_Category_UI_MasterPlan): 분야마다 대분류(문화 · 예술 · 뷰티 · 라이프 · 기술 · 산업 · IT · 디지털 · 비즈니스 · 창업 · 부동산 · 금융 · 교육 · 자기계발 · 전문직 · 서비스) · 새 세부 분야 11개(강의 없음 · ‘클래스 준비 중’) · 첫 화면 바로가기 = 대분류 8개(예전 목록 tilesOld 보관) · 분야 key · 주소 · 강의 분야 · 주문 · 결제 · 회원 · 정산 그대로 · 화면 v28 표시", run: cats8g },
  { id: "2027-01-02-shiba-hide", note: "시바쌤 클래스(v14) · 첫 화면 배너 미노출 (대표님 요청 2027-01-02 · 개인 사정 · 강사진 카드는 그대로): 판매 상태 숨김 + teachKeep(강사진 · 강사 페이지 그대로 · 클래스 0개) · 결제 가격표 막음 · v14 배너 끔 · 산 회원은 계속 수강 · 홈 ‘지금 시작할 수 있는 클래스’ 맨 앞 부알남(v4) → 라이브 커머스(v15) → 루덴스(v16)", run: shibaHide },
  { id: "2027-01-02-tiles-all", note: "첫 화면 아이콘 줄 = 세부 분야 전부 (대표님 요청 2027-01-02 실사 리브랜딩 · ‘카테고리 직업군이 다 보이게 · 좌우로 슬라이드’): 바로가기가 대분류 8개 그대로일 때만 보이는 세부 분야 23개로(예전 8개 tiles8Old 보관 · 마스터가 고친 목록은 그대로) · 강의 있는 분야가 앞 · 분야 · 강의 · 결제 그대로 · 화면 v29 표시", run: tilesAll },
];

module.exports = { OPS, tilesAll, shibaHide, SHIBA_HIDE, cats8g, cats2027, vodTier2, TIER2_OLD, TIER2_KEYS, topicsJobs, TOPICS_JOBS, choiStoreClean, bualParts, V_NAME, bualShort, BUAL_SHORT, bualFormula, bualOpen, BUAL_OPEN, VCAT_KEYS, storeCopy2027, VB1_OLD, VB1_NEW, recruit2027Banner, RC27, moon4Notice, moon4NoticeCheck, MOON4_NOTICE, moonGradThu, MOON_GRAD_THU, moonGradCeremony, MOON_GRAD, moon3Close, MOON3_CLOSE, moonFree0127, MOON_FREE0127,moon4Open, MOON4, bualMerge, BUAL, careerOff, SELF_TILE, selfCat, SELF_CAT, thArtOld, moonTprof, MOON_TPROF, ludensVod, ludensTeachPhoto, ludensAi, ludensCopy, planRateAll, PLAN_RATE, lcPlanB, LC_PLAN_B, moonCard, MOON_CARD, vbankBookOnly, vbankFix, livePhotos, LIVE_PH, liveSoon, moonLinks, MOON_LINKS, liveCommerce, farmerEbookOff, heroArt3d, HERO_ART_BY, farmer2eok, FARM_RE, bestShiba, bualBlog, BUAL_KEYS, shibaCopy, SSAM_COPY, shibaSsam, SHIBA_RE, sellerToShiba, SHIBA, moonDesignChannel, MOON_DESIGN_CH, moonPtInqClear, progRestore, progDiag, progDiag2, storePopOn, storeHomeOrder, STORE_PINS, choiHomeOff, choiStoreOff, choiStoreOn,moonSeniorCats, moonSeniorDropBb, SENIOR_CATS, launchOrdersClean, TEST_NOS, moonLibItems, moonLibFiles, LIB_FILES, pgFee75, partnersTabLinks, familyDemo, bookCoupon, moon3W5Online, MOON3_W5, moonBookFinal, BOOK_OLD_TXT, moonW2Title3, demoResetNow, moonW2Benchmark, W2B_DESC, W2B_FILE, moonAciPartners, MOON_ACI_CH, MOON_PARTNERS_1109, menuOrder, menuSeq, moon3CurMain, v2Teaser, V2_TEASER, liveLectures, MOON3_LEC, moonCalV2, moonCohortDates, launchTestClean, demoPartnerClear, demoInqClear, moonCoachesLive, plans612, demoStaffStop, mediaDoogomd, mediaDoogomdChannel, storeChoiAlias, fullProgress, docsGuideSix, motivationVideos, moonDemoAccounts, moonProfile, billingVatIncluded, menuNamesV15, logicToBualnam, foodQuickLinkDesc, farmerToGodFarmer, vodDemoMember, hanaSecondCourse, moonBook, storeBank, STORE_BANK, launchReset, moon4th, moonApplyLink, MOON_APPLY, moonFree1117, MOON_FREE, moonFreeMission, MOON_MISSION };
