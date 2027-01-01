/* React 로 옮긴 화면 목록 (Next.js 전환 4-4 ~ 6단계 · 2026-11)
 * 화면을 하나씩 React(Next.js)로 새로 만들고, 다 만든 화면만 켜요. 꺼져 있으면 예전 화면(index.html) 그대로예요.
 *  · 서버(proxy.js): 켜진 화면 주소를 React 화면(/n/…)으로 넘겨요 (주소창은 그대로)
 *  · 화면(main.js): 다른 화면으로 옮겨 갈 때 React 화면 ↔ 예전 화면이 바뀌면 페이지를 새로 불러요
 * 켜고 끄기 (둘 다 같은 규칙):
 *  · 모두: Vercel 환경 변수 DC_NEXT = all · 몇 개만: DC_NEXT = vod-my,vod-login (쉼표) · 하나만 끄기: DC_NEXT_OFF = vod-my
 *  · 이 브라우저만: 아무 주소 뒤에 ?dc_next=all (켜기) · ?dc_next=off (모두 끄기) · ?dc_next=vod-my — 쿠키 dc_next 로 기억해요
 * 화면 주소는 깨끗한 주소(/vod/my) 기준이에요. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DC_SCREENS = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // [키, 주소 규칙, 설명, { pub: 검색 · 공유용 공개 화면 — 서버가 미리보기 정보(제목 · 설명 · 사진 · 검색용 안내 글)를 넣어요 }]
  const LIST = [
    // 마이페이지: 메뉴 전부 (홈 · 강의장 · 구매 · 활동 · 계정)
    ["vod-my", /^\/vod\/my(\/(classes|free|vod|addons|ebooks|live|alarm|likes|pending|orders|ship|coupons|points|reviews|posts|badges|account|devices|push|help))?\/?$/, "두고클래스 마이페이지 (메뉴 전부 · push 알림 설정은 앱에서만 보여요)"],
    // 두고클래스 로그인 · 회원가입 · 두잉고 VOD 강의실 고르기
    ["vod-auth", /^\/vod\/(login|signup|dg)\/?$/, "두고클래스 로그인 · 회원가입 · 두잉고 VOD 강의실 고르기"],
    // 주문 확인 (결제 · 신청 · 입금 대기 완료)
    ["vod-order", /^\/vod\/order\/[^/]+\/?$/, "두고클래스 주문 확인"],
    // 주문 · 결제 (수강권 · 1:1 코칭권 · TEA TIME · 종이책 · 무료 신청)
    ["vod-checkout", /^\/vod\/checkout\/[^/]+\/?$/, "두고클래스 주문 · 결제"],
    // VOD 강의실 · 전자책 · LIVE · 오프라인 입장 안내
    ["vod-learn", /^\/vod\/learn\/[^/]+(\/[^/]+)?\/?$/, "두고클래스 VOD 강의실 · 전자책 · 입장 안내"],
    // 약관 · 정책 (공개 화면)
    ["vod-legal", /^\/((terms|privacy|refund|delete-account)|vod\/legal\/(terms|privacy|refund|delete-account))\/?$/, "약관 및 정책 (이용약관 · 개인정보처리방침 · 환불정책 · 계정 삭제 안내)", { pub: true }],
    // 강사진 · 강사 페이지 (공개 화면)
    ["vod-teachers", /^\/vod\/teachers(\/[^/]+)?\/?$/, "강사진 · 강사 페이지", { pub: true }],
    // 클래스 목록: 전체 클래스 · 분야 · 오픈 예정 · BEST · 새로 열린 · 무료 특강 · 검색 (공개 화면)
    ["vod-list", /^\/vod\/(c(\/[^/]+)?|search)\/?$/, "클래스 목록 · 분야 · 오픈 예정 · 검색", { pub: true }],
    // DOOGO CLASS 소개 · 두고 파트너스 (강사 모집) · 지원서 · 패밀리 (/vod/family — 주소로만 · 검색 제외는 pagemeta) (공개 화면)
    ["vod-about", /^\/vod\/about\/?$/, "DOOGO CLASS 소개", { pub: true }],
    ["vod-partners", /^\/vod\/(partners(\/apply)?|family)\/?$/, "두고 파트너스 · 지원서 · 패밀리", { pub: true }],
    // 2027 강사 공개 모집 지원서 (2026-12-28 · 첫 화면 팝업 · 배너에서 와요 — 접수는 우리 DB + 회사 메일)
    ["vod-recruit", /^\/vod\/recruit\/?$/, "2027 강사 공개 모집 지원서", { pub: true }],
    // 스토어 홈 (대표 주소 / · /vod — 공개 화면)
    ["vod-home", /^\/(vod\/?)?$/, "스토어 홈", { pub: true }],
    // 클래스 상세 (공개 화면 — 클래스마다 제목 · 설명 · 사진 미리보기)
    ["vod-product", /^\/vod\/p\/[^/]+\/?$/, "클래스 상세", { pub: true }],
    // 두잉고 강의실 (5단계 · 로그인한 수강생 · 검색 제외) — 홈
    ["dg-home", /^\/home\/?$/, "두잉고 강의실 홈 (기수 · VOD 버전)"],
    // 강의(커리큘럼 · 강의 한 편) · 과제(전체 · 종류별 · 주차 · 과제 하나 제출)
    ["dg-learn", /^\/(curriculum(\/[^/]+)?|missions(\/\d+(\/[^/]+)?)?)\/?$/, "두잉고 강의실 강의 · 과제"],
    // 일정 · 공지 · Q&A(FAQ · 1:1 요청 · 코칭 질문 · 나의 질문 — 2026-12-19)
    ["dg-board", /^\/(schedule|notices(\/[^/]+)?|qna(\/(requests|mine)(\/[^/]+)?)?)\/?$/, "두잉고 강의실 일정 · 공지 · Q&A"],
    // 서류 준비 · 자료실(분류 · 자료 · 마진 계산기) · AI 조교 전체 화면
    ["dg-lib", /^\/(docs|library(\/[^/]+(\/[^/]+)?)?|bot)\/?$/, "두잉고 강의실 서류 · 자료실 · AI 조교"],
    // 동기부여 · 소통채널 · 제휴채널 · 수료증 · 다시보기 · 모범 과제 · 학습 노트 · 용어 사전 · 추가 메뉴
    ["dg-more", /^\/(motivation|channels|partners|certificate|replays(\/[^/]+)?|showcase|notes|glossary|page\/[^/]+)\/?$/, "두잉고 강의실 동기부여 · 채널 · 수료증 · 다시보기 · 모범 과제 · 노트 · 용어 · 추가 메뉴"],
    // VOD 버전: 강의 목록 · 극장형 강의실(영상 · 내 노트 · 목차 · 자료) · 내 노트 모음
    ["dg-vod", /^\/vodclass(\/[^/]+(\/[^/]+)?)?\/?$/, "두잉고 강의실 VOD 강의 · 극장형 강의실 · 내 노트"],
    // 강의실 로그인 (강사 고르기 · 이름 + 뒷자리 · 두고클래스 VOD 회원 · 수강 신청)
    ["dg-login", /^\/login\/?$/, "두잉고 강의실 로그인"],
    // ---- 6단계: 강사센터 · 코치센터 · 마스터 (admin.js) ----
    ["ct-login", /^\/center\/login\/?$/, "강사센터 로그인 (강사 · 코치 · 마스터 · 패밀리)"],
    ["ct-dash", /^\/center\/?$/, "강사센터 · 코치센터 대시보드 (두잉고 · VOD)"],
    // 강사 운영: 수강생 · 기수 · 과제 검수 · 1:1 요청 · 다음 기수 신청
    ["ct-ops", /^\/center\/(students|cohorts|reviews|questions|billing|contract)\/?$/, "강사센터 수강생 · 기수 · 과제 검수 · 1:1 요청 · 다음 기수 신청"],
    // 수강생 화면 콘텐츠 (1): 커리큘럼 · 과제 · 수업 캘린더 · 클래스 소식 · FAQ · 시작 가이드 · 실무 체크리스트 · 1:1 상담 채널
    ["ct-content", /^\/center\/(curriculum|missions|schedule|notices|faq|guide|docs|channels|coaches|partners|library|motivation|replays|showcase|glossary|notes|brand|menus|free|landing|pages)\/?$/, "강사센터 콘텐츠 — 기본 정보 · — 커리큘럼 · 과제 · 캘린더 · 공지 · FAQ · 가이드 · 체크리스트 · 상담 채널 · 코치 · 제휴 · 자료함 · 응원 영상 · 다시보기 · 모범 과제 · 용어 · 노트 질문"],
    // VOD(DOOGO CLASS): VOD 수강생 · VOD 강의 연결 · VOD 판매 내역
    ["ct-vod", /^\/center\/(vod-students|vodlink|vod|vod-refunds|vod-live|vod-cal|vod-settle|coaching|teatime|ops-notices|vodlessons)\/?$/, "강사센터 VOD 수강생 · 강의 연결 · 판매 내역 · 무료 LIVE · 온/오프라인 판매 · 정산 달력 · 판매 정산 · 1:1 코칭 답변 · TEA TIME · 운영팀 공지"],
    // 마스터: 대시보드 · 강사 플랫폼 관리 · 전체 수강생
    ["ct-master", /^\/center\/master(\/(instructors|students|health|notices|site|data|calendar|sla|reports|dc|vod-members|vod-inquiries|vod-home|vod-display|vod-rank|vod-ads|vod-settle|vod-rates|vod-sales|vod-refund|vod-ship|vod|vod-classes|vod-crm|vod-seg|vod-msg|vod-crm-rp|vod-media|vod-media-rs|vod-media-pay|vod-short|billing|plan|menus|certs|contracts|staff|rs|partners|vod-recruit)|\/(vod-classes|vod-crm)\/[^/]+)?\/?$/, "마스터 대시보드 · 강사 플랫폼 관리 · 전체 수강생 · 플랫폼 현황 · 강사 공지 · 첫 화면 · 사업자 정보 · 데이터 관리 · 전체 기수 일정 · 과제 검수 · 응답 관리 · 강의실 1:1 문의 내역 · DOOGO CLASS 대시보드 · 후기 · 다짐 · 문의 · 고객센터 1:1 문의 · 홈 꾸미기 · 전시 · 쿠폰 · 설정 · 판매 순위 · 광고비 · ROAS · 강사 정산 · 정산 비율 · 가격 · 매출 리포트 · 환불 · 취소 관리 · 종이책 주문 · 배송 · 주문 · 결제 · VOD 클래스 관리 목록 · 회원 DB · 세그먼트 · 메시지 · 자동화 · 회원 분석 · 온드미디어 계정 · 채널 성과 · RS 정산 · 기수 신청 · 매출 · 기수 · 일정 설계 · 메뉴 · 색상 설정 · 수료 관리 · 강사 계약 · 서류 · 운영자 계정 · 영업 패밀리 관리"],
    ["ct-partner", /^\/center\/partner(\/(inquiries|refer|kit|notices|guide|instructors|earnings|payouts|settings))?\/?$/, "패밀리센터 (영업 패밀리 RS) — 홈 · 입점 문의 · 강사 추천하기 · 홍보 자료 · 공지사항 · 패밀리 가이드 · 내 강사 · 수익 내역 · 정산 · 지급 · 내 정보"],
    ["ct-media", /^\/center\/media(\/(links|calendar|orders|payouts|guide|settings))?\/?$/, "온드미디어 센터 — 홈 · 내 홍보 링크 · 판매 달력 · 판매 내역 · RS 정산 · 지급 · RS 안내 · 내 정보"]
  ];
  const KEYS = LIST.map((x) => x[0]);
  const parse = (s) => String(s || "").split(/[\s,]+/).map((x) => x.trim()).filter(Boolean);
  /** 켜진 화면 키 목록 — env: DC_NEXT · off: DC_NEXT_OFF · cookie: dc_next */
  function enabled(o) {
    const env = parse(o && o.env), off = parse(o && o.off), ck = parse(o && o.cookie);
    if (ck.indexOf("off") >= 0 || off.indexOf("all") >= 0) return [];
    const all = env.indexOf("all") >= 0 || ck.indexOf("all") >= 0;
    return KEYS.filter((k) => off.indexOf(k) < 0 && (all || env.indexOf(k) >= 0 || ck.indexOf(k) >= 0));
  }
  /** 주소(경로) → 화면 키 (React 로 옮긴 화면이 아니면 null) */
  function match(pathname) {
    const p = String(pathname || "/").split("?")[0].split("#")[0] || "/";
    const x = LIST.find((s) => s[1].test(p));
    return x ? x[0] : null;
  }
  /** 검색 · 공유용 공개 화면인지 (React 화면 틀이 noindex 대신 서버 미리보기 정보를 넣어요) */
  const isPublic = (key) => { const x = LIST.find((s) => s[0] === key); return !!(x && x[3] && x[3].pub); };
  /** ?dc_next= 값이 맞는지 (all · off · 화면 키들) */
  const validPick = (v) => { const l = parse(v); return l.length > 0 && l.every((k) => k === "all" || k === "off" || KEYS.indexOf(k) >= 0); };
  /* 화면(브라우저)에서: <html data-next · data-next-off>(빌드 때 환경 변수) + 쿠키 dc_next */
  function cookie(name) {
    if (typeof document === "undefined") return "";
    const m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
    try { return m ? decodeURIComponent(m[1]) : ""; } catch (e) { return ""; }
  }
  function here() {
    if (typeof document === "undefined") return [];
    const h = document.documentElement;
    return enabled({ env: h.getAttribute("data-next"), off: h.getAttribute("data-next-off"), cookie: cookie("dc_next") });
  }
  /** 이 브라우저에서 이 경로가 React 화면인지 → 키 또는 null */
  function onHere(pathname) { const k = match(pathname); return k && here().indexOf(k) >= 0 ? k : null; }
  /* 로딩 화면 쪽(브랜드) — 예전 화면 class/areas.js 와 같은 규칙 (2026-11-22)
   *  두잉고 강의실 · 강의실 로그인(dg-*) = 두잉고 · 강사센터(ct-*) = 머리 로고 쪽 기억(쿠키 dc_ct · 없으면 null) · 나머지(vod-* 스토어 · 회원 · 약관) = 두고클래스 */
  function brandOfKey(key, ct) {
    if (!key) return null;
    if (/^dg-/.test(key)) return "dg";
    if (/^ct-/.test(key)) return ct === "dg" || ct === "dc" ? ct : null;
    return "dc";
  }
  /** React 화면 첫 로딩 화면 → { b, m } — 떠난 페이지가 남긴 쿠키 dc_boot(‘쪽|m|주소’ · 이 주소일 때만)가 먼저 · 아니면 화면 쪽 (서버 page.js 가 써요) */
  function bootOf(pathname, bootCk, ctCk) {
    const p = String(pathname || "/").split("?")[0].split("#")[0] || "/";
    let v = [];
    try { v = decodeURIComponent(String(bootCk || "")).split("|"); } catch (e) { v = []; }
    if (v.length === 3 && (v[0] === "dg" || v[0] === "dc") && v[2] === p) return { b: v[0], m: v[1] === "m" };
    return { b: brandOfKey(match(p), ctCk) || "dc", m: false };
  }
  return { LIST, KEYS, parse, enabled, match, isPublic, validPick, here, onHere, brandOfKey, bootOf };
});
