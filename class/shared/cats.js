/* 스토어 분야 = ‘직업 · 기술별 클래스’ 12개 + 소분류 (2027 메뉴 개편 · 대표님 요청 2027-01-02 · DOOGOCLASS_2027_Mobile_Menu_Renewal)
 * 화면(vod.js · React ui/store)과 서버(api/_lib/pagemeta.js 검색 설명 · api/_lib/oneoff.js 일회성 작업)가 같은 목록 · 같은 옮기기 규칙을 써요.
 *  · key 는 기존 강의의 p.cat 과 주소 /vod/c/<key> 가 가리키는 값이라 바꾸지 않아요 (biz · commerce · marketing · ai · money · self · career 그대로)
 *  · 새 분야 6개 key 는 이미 있는 3D 그림(assets/vod/cat/<key>.webp) 이름과 같게: beauty · acting · music · food · craft · design
 *  · 이름만 새 이름으로: ai ‘AI · 콘텐츠’ → ‘AI · IT’ · money ‘재테크’ → ‘재테크 · 금융’ · self ‘자기개발’ → ‘자기계발 · 커리어’
 *    (지금 이름이 예전 기본 이름일 때만 — 마스터가 다른 이름으로 바꿨으면 그대로)
 *  · 소분류 subs: [{ key, label, on }] — 강의는 p.sub 로 가리켜요(고르지 않아도 돼요 · 분야 전체에는 늘 보여요)
 *  · ‘커리어 · 자기계발’(career)은 꺼진 채 그대로 · 마스터가 더한 분야도 지우지 않고 12개 뒤에 그대로 */
/* 2027-01-02 8개 대분류 (DOOGOCLASS_2027_8_Category_UI_MasterPlan · 대표님 승인)
 *  · 대분류(GROUPS) 8개는 고정 순서 · 분야(CATS)는 그 아래 ‘세부 분야’ · 소분류(subs)는 그 아래 직업 · 기술
 *  · 분야 key · 주소 /vod/c/<key> · 강의 연결(p.cat · p.sub)은 그대로 — 대분류는 분야마다 c.group 한 칸만 더해요(없으면 GROUP_OF 기본 매핑)
 *  · 대분류 주소는 /vod/c/<대분류 key> (분야 key 와 겹치지 않게 RESERVED) · 전체 직업 찾아보기는 /vod/c/jobs
 *  · 새 세부 분야 11개(건설 · 건축 · 전기 · 설비 · 자동차 · 정비 · 제조 · 가공 · 부동산 · 중개 · 학습법 · 교육 · 시험 준비 · 회계 · 법률 실무 · 관광 · 호텔 · 물류 · 고객 상담)는
 *    강의가 없으면 메뉴에 ‘클래스 준비 중’ · 검색 제외(noindex) · 사이트맵 제외 — 없는 강의가 있는 것처럼 보이지 않게 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DC_CATS = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const S = (pairs) => pairs.map((p) => ({ key: p[0], label: p[1], on: true }));
  const CATS = [
    // 문화 · 예술
    { key: "acting", label: "연기 · 방송", icon: "video", color: "#111111", subs: S([["acting", "연기"], ["camera", "카메라 연기"], ["announcer", "아나운서"], ["model", "모델"], ["voice", "성우"], ["host", "방송 진행"]]) },
    { key: "music", label: "음악 · 보컬", icon: "volume2", color: "#ff0037", subs: S([["vocal", "보컬"], ["compose", "작곡"], ["instrument", "악기"], ["produce", "프로듀싱"], ["making", "음악 제작"]]) },
    { key: "design", label: "디자인 · 사진 · 영상", icon: "palette", color: "#111111", subs: S([["graphic", "그래픽 디자인"], ["photo", "사진 촬영"], ["video", "영상 편집"], ["illust", "일러스트"], ["youtube", "유튜브 제작"]]) },
    // 뷰티 · 라이프
    { key: "beauty", label: "미용 · 뷰티", icon: "sparkles", color: "#ff5c70", subs: S([["hair", "헤어"], ["makeup", "메이크업"], ["nail", "네일"], ["skin", "피부관리"], ["lash", "속눈썹"], ["barber", "바버"]]) },
    { key: "food", label: "요리 · 외식", icon: "flame", color: "#3b3b3b", subs: S([["korean", "한식"], ["western", "양식"], ["bakery", "제과제빵"], ["barista", "바리스타"], ["restaurant", "외식업"]]) },
    // 기술 · 산업
    { key: "craft", label: "공예 · 전문기술", icon: "pen", color: "#ff5c70", subs: S([["wood", "목공"], ["leather", "가죽공예"], ["florist", "플로리스트"], ["pottery", "도예"], ["interior", "인테리어"], ["trade", "기술직"]]) },
    { key: "build", label: "건설 · 건축", icon: "layers", color: "#3b3b3b", subs: S([["site", "건축 시공"], ["interior-work", "인테리어 시공"], ["manage", "현장 관리"], ["drawing", "도면 기초"]]) },
    { key: "electric", label: "전기 · 설비", icon: "sparkles", color: "#111111", subs: S([["electric", "전기"], ["plumbing", "배관"], ["hvac", "냉난방 · 공조"], ["facility", "설비 관리"]]) },
    { key: "auto", label: "자동차 · 정비", icon: "award", color: "#ff0037", subs: S([["car", "자동차 정비"], ["bike", "바이크 정비"], ["care", "차량 관리"]]) },
    { key: "make", label: "제조 · 가공", icon: "layers", color: "#3b3b3b", subs: S([["welding", "용접"], ["cnc", "CNC · 가공"], ["print3d", "3D 프린팅"], ["production", "생산 관리"]]) },
    // IT · 디지털
    { key: "ai", label: "AI · IT", icon: "sparkles", color: "#3b3b3b", subs: S([["genai", "생성형 AI"], ["coding", "코딩"], ["web", "웹 개발"], ["automation", "AI 자동화"], ["data", "데이터 분석"]]) },
    // 비즈니스 · 창업
    { key: "biz", label: "부업 · 창업", icon: "store", color: "#ff0037", subs: S([["solo", "1인 사업"], ["plan", "사업 기획"], ["owner", "자영업"], ["franchise", "프랜차이즈"], ["ops", "사업 운영"]]) },
    { key: "commerce", label: "쇼핑몰 · 커머스", icon: "coins", color: "#111111", subs: S([["smartstore", "스마트스토어"], ["coupang", "쿠팡"], ["buying", "해외구매대행"], ["maker", "제조"], ["distribution", "유통"]]) },
    { key: "marketing", label: "마케팅 · 브랜딩", icon: "megaphone", color: "#ff5c70", subs: S([["sns", "SNS"], ["ads", "광고"], ["viral", "바이럴"], ["personal", "퍼스널 브랜딩"], ["content", "콘텐츠 마케팅"]]) },
    // 부동산 · 금융
    { key: "money", label: "재테크 · 금융", icon: "calculator", color: "#ff0037", subs: S([["basic", "금융 기초"], ["economy", "경제 공부"], ["asset", "자산관리"], ["realestate", "부동산"]]) },
    { key: "realty", label: "부동산 · 중개", icon: "store", color: "#111111", subs: S([["broker", "중개 실무"], ["lease", "임대 관리"], ["basic-re", "부동산 기초"]]) },
    // 교육 · 자기계발
    { key: "self", label: "자기계발 · 커리어", icon: "sprout", color: "#ff5c70", subs: S([["lang", "외국어"], ["job", "취업"], ["move", "이직"], ["speech", "스피치"], ["work", "업무 역량"]]) },
    { key: "study", label: "학습법 · 교육", icon: "pen", color: "#3b3b3b", subs: S([["method", "공부법"], ["teach", "교육 실무"], ["writing", "독서 · 글쓰기"], ["kids-coding", "코딩 교육"]]) },
    { key: "exam", label: "시험 준비", icon: "award", color: "#111111", subs: S([["national", "국가시험 준비"], ["lang-test", "어학 시험"], ["skill-test", "실무 시험"]]) },
    // 전문직 · 서비스
    { key: "office", label: "회계 · 법률 실무", icon: "calculator", color: "#3b3b3b", subs: S([["account", "회계 실무"], ["tax", "세무 기초"], ["legal", "법률 사무"]]) },
    { key: "travel", label: "관광 · 호텔", icon: "sparkles", color: "#ff5c70", subs: S([["hotel", "호텔리어"], ["tour", "여행 서비스"], ["air", "항공 서비스"]]) },
    { key: "logistics", label: "물류 · 유통 실무", icon: "layers", color: "#111111", subs: S([["warehouse", "물류 관리"], ["delivery", "배송 · 창고"], ["trade-work", "무역 실무"]]) },
    { key: "cs", label: "고객 상담 · 서비스", icon: "megaphone", color: "#3b3b3b", subs: S([["counsel", "고객 상담"], ["manner", "서비스 매너"], ["call", "상담 센터 실무"]]) },
    // 2026-12-13 대표님 요청으로 꺼 둔 분야 — 지우지 않고 꺼진 채 맨 뒤 (마스터 › 카테고리에서 켤 수 있어요)
    { key: "career", label: "커리어 · 자기계발", icon: "award", color: "#111111", on: false, subs: [] }
  ];
  /* 8개 대분류 — 고정 순서 · 이름 · 한 줄 설명(desc) · 대표 직업(jobs, 직업 찾아보기 화면에만) */
  const GROUPS = [
    { key: "arts-culture", label: "문화 · 예술", desc: "무대와 작품으로 나를 표현하는 직업", jobs: ["배우", "성우", "보컬", "작곡가", "디자이너", "사진작가", "영상 편집자"] },
    { key: "beauty-life", label: "뷰티 · 라이프", desc: "사람의 일상을 아름답고 맛있게 만드는 직업", jobs: ["헤어디자이너", "메이크업 아티스트", "네일아티스트", "셰프", "제빵사", "바리스타"] },
    { key: "skills-industry", label: "기술 · 산업", desc: "손끝의 기술로 짓고 고치고 만드는 직업", jobs: ["건설 현장 기술자", "전기 기술자", "배관 기술자", "용접사", "정비사", "목공 장인", "인테리어 시공자"] },
    { key: "it-digital", label: "IT · 디지털", desc: "AI와 코드로 일하는 방식을 바꾸는 직업", jobs: ["개발자", "AI 활용 전문가", "데이터 분석가", "웹 개발자"] },
    { key: "business-startup", label: "비즈니스 · 창업", desc: "내 가게와 브랜드를 키우는 직업", jobs: ["자영업자", "온라인 셀러", "마케터", "브랜드 기획자", "창업자"] },
    { key: "real-estate-finance", label: "부동산 · 금융", desc: "공간과 자산을 다루는 직업", jobs: ["공인중개사", "부동산 관리 실무", "금융 실무", "경제 공부"] },
    { key: "education-growth", label: "교육 · 자기계발", desc: "배우고 가르치며 다음 진로를 준비하는 사람", jobs: ["학습법", "교육 실무", "외국어 학습", "시험 준비", "업무 역량", "스피치"] },
    { key: "professional-service", label: "전문직 · 서비스", desc: "전문 지식과 마음으로 사람을 돕는 직업", jobs: ["회계 실무", "법률 사무", "호텔리어", "여행 서비스", "물류 실무", "상담 직무"] }
  ];
  const GKEYS = GROUPS.map((g) => g.key);
  // 분야 key → 기본 대분류 (c.group 이 없을 때만 · 마스터가 고른 값이 먼저)
  const GROUP_OF = { acting: "arts-culture", music: "arts-culture", design: "arts-culture", beauty: "beauty-life", food: "beauty-life",
    craft: "skills-industry", build: "skills-industry", electric: "skills-industry", auto: "skills-industry", make: "skills-industry", ai: "it-digital",
    biz: "business-startup", commerce: "business-startup", marketing: "business-startup", money: "real-estate-finance", realty: "real-estate-finance",
    self: "education-growth", study: "education-growth", exam: "education-growth", career: "education-growth",
    office: "professional-service", travel: "professional-service", logistics: "professional-service", cs: "professional-service" };
  const GROUP_DEF = "professional-service"; // 마스터가 새로 만든 분야에 대분류를 고르지 않았을 때
  // 분야 key 로 못 쓰는 이름 — 대분류 주소 · 직업 찾아보기 주소와 겹치지 않게
  const RESERVED = GKEYS.concat(["jobs"]);
  // 예전 기본 이름 → 새 이름 (지금 이름이 이 예전 이름일 때만 바꿔요)
  const RENAME = { ai: ["AI · 콘텐츠", "AI · IT"], money: ["재테크", "재테크 · 금융"], self: ["자기개발", "자기계발 · 커리어"] };
  const ORDER = CATS.filter((c) => c.on !== false).map((c) => c.key);
  const nm = (s) => String(s || "").replace(/\s+/g, "");
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const copy = (c) => Object.assign({}, c, { on: c.on === false ? false : true, subs: (c.subs || []).map((s) => Object.assign({}, s)) });
  const keyOk = (k) => /^[a-z0-9][a-z0-9-]{0,31}$/.test(String(k || ""));

  /** 분야 목록을 2027 구성으로 (2027-01-02: 세부 분야 23개 + 분야마다 대분류 c.group) (없는 분야 더하기 · 예전 기본 이름만 새 이름 · 소분류 없는 분야에 기본 소분류 · 12개 순서 → 나머지는 원래 순서로 뒤에)
   *  강의 · key · 켜짐 여부는 건드리지 않아요 (새로 더한 분야만 켜짐). 돌려주는 값: { list, log: [설명 …] } — 입력 배열은 바꾸지 않아요 */
  function upgrade(list) {
    const src = Array.isArray(list) ? list.filter(isObj).map((c) => Object.assign({}, c)) : [], log = [], used = new Set();
    const pick = (C) => {
      let i = src.findIndex((c, j) => !used.has(j) && c.key === C.key);
      if (i < 0) i = src.findIndex((c, j) => !used.has(j) && nm(c.label) === nm(C.label)); // 마스터가 같은 이름으로 먼저 만든 분야
      return i;
    };
    const head = [];
    CATS.forEach((C) => {
      if (C.on === false) return; // career 는 있는 그대로 (없으면 더하지 않아요)
      const i = pick(C);
      if (i < 0) { head.push(copy(C)); log.push("분야 추가: " + C.label + " (" + C.key + ")"); return; }
      used.add(i);
      const c = src[i], rn = RENAME[C.key];
      if (c.key === C.key && rn && nm(c.label) === nm(rn[0])) { log.push("이름: " + c.label + " → " + rn[1]); c.label = rn[1]; }
      else if (c.key === C.key && rn && nm(c.label) !== nm(rn[1])) log.push("이름 그대로: " + c.label + " (마스터가 정한 이름)");
      if (!Array.isArray(c.subs)) { c.subs = C.subs.map((s) => Object.assign({}, s)); log.push("소분류 " + C.subs.length + "개: " + c.label); }
      if (!c.icon) c.icon = C.icon;
      if (!c.color) c.color = C.color;
      head.push(c);
    });
    const rest = src.filter((c, j) => !used.has(j));
    rest.forEach((c) => { if (!Array.isArray(c.subs)) c.subs = []; });
    const out = head.concat(rest);
    out.forEach((c) => { if (!isGroup(c.group)) { c.group = groupKey(c); log.push("대분류: " + c.label + " → " + groupOf(c.group).label); } });
    return { list: out, log };
  }
  const isGroup = (k) => GKEYS.indexOf(k) >= 0;
  const groupOf = (k) => GROUPS.find((g) => g.key === k) || null;
  /** 분야가 속한 대분류 key — 마스터가 고른 c.group → 기본 매핑 → 전문직 · 서비스 */
  const groupKey = (c) => (c && isGroup(c.group) ? c.group : (c && GROUP_OF[c.key]) || GROUP_DEF);
  /** 첫 화면 바로가기 8개 (대분류 · 그림 assets/vod/cat/<대분류>.webp) */
  const groupTiles = () => GROUPS.map((g) => ({ id: "vt-" + g.key, key: g.key, label: g.label.replace(/ · /g, "·"), href: "#/vod/c/" + g.key, img: "assets/vod/cat/" + g.key + ".webp", badge: "", on: true }));
  /* 2027-01-02 실사 리브랜딩 (대표님: ‘카테고리가 8개보다 더 많은데 왼쪽 오른쪽에 아이콘으로 다 카테고리 직업군이 보이게 · 핸드폰은 슬라이드’)
   *  첫 화면 아이콘 줄 = 보이는 세부 분야 전부 (그림 assets/vod/cat/<분야 key>.webp · 줄임 이름) — 강의 있는 분야를 앞에 두는 건 화면이 그릴 때 해요 */
  const TILE_LABEL = { acting: "연기·방송", music: "음악·보컬", design: "디자인·영상", beauty: "미용·뷰티", food: "요리·외식", craft: "공예·기술", build: "건설·건축", electric: "전기·설비", auto: "자동차·정비", make: "제조·가공", ai: "AI·IT", biz: "부업·창업", commerce: "쇼핑몰", marketing: "마케팅", money: "재테크", realty: "부동산", self: "자기계발", study: "학습법", exam: "시험 준비", office: "회계·법률", travel: "관광·호텔", logistics: "물류·유통", cs: "고객 상담" };
  const tileLabel = (c) => TILE_LABEL[c.key] || String(c.label || c.key).replace(/ · /g, "·");
  /** 세부 분야 아이콘 줄 (꺼진 분야 · 대분류 key 빼고 · 분야 목록 순서 그대로) */
  const catTiles = (cats) => (Array.isArray(cats) ? cats : CATS).filter((c) => isObj(c) && c.key && c.on !== false && !isGroup(c.key))
    .map((c) => ({ id: "vt-" + c.key, key: c.key, label: tileLabel(c), href: "#/vod/c/" + c.key, img: "assets/vod/cat/" + c.key + ".webp", badge: "", on: true }));
  /** 바로가기가 대분류 8개 그대로(마스터가 안 바꿈)일 때만 세부 분야 전부로 — 아니면 null(그대로 · 마스터가 고친 목록은 지키기) */
  const tilesAll = (tiles, cats) => {
    const t = Array.isArray(tiles) ? tiles : null;
    const def = !t || (t.length === GKEYS.length && t.every((x, i) => isObj(x) && x.key === GKEYS[i] && x.on !== false && x.href === "#/vod/c/" + x.key));
    return def ? catTiles(cats) : null;
  };
  /** 바로가기 목록에 대분류 8개가 다 있으면 null(그대로) · 아니면 대분류 8개 (일회성 작업 · 예전 브라우저 데이터) */
  const tiles8 = (tiles) => { const ks = (Array.isArray(tiles) ? tiles : []).map((t) => t && t.key); return GKEYS.every((k) => ks.indexOf(k) >= 0) ? null : groupTiles(); };
  /** 분야의 소분류 중 보이는 것 */
  const subsOn = (c) => (c && Array.isArray(c.subs) ? c.subs.filter((s) => isObj(s) && s.on !== false && s.key && s.label) : []);
  /** 검색 설명에 넣을 소분류 이름 (보이는 것 앞에서 5개) */
  const subNames = (c, n) => subsOn(c).slice(0, n || 5).map((s) => s.label);
  return { GROUPS, GKEYS, GROUP_OF, GROUP_DEF, CATS, RENAME, ORDER, RESERVED, upgrade, subsOn, subNames, keyOk, nm, isGroup, groupOf, groupKey, groupTiles, tiles8, catTiles, tilesAll, TILE_LABEL };
});
