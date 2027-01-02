/* 스토어 분야 = ‘직업 · 기술별 클래스’ 12개 + 소분류 (2027 메뉴 개편 · 대표님 요청 2027-01-02 · DOOGOCLASS_2027_Mobile_Menu_Renewal)
 * 화면(vod.js · React ui/store)과 서버(api/_lib/pagemeta.js 검색 설명 · api/_lib/oneoff.js 일회성 작업)가 같은 목록 · 같은 옮기기 규칙을 써요.
 *  · key 는 기존 강의의 p.cat 과 주소 /vod/c/<key> 가 가리키는 값이라 바꾸지 않아요 (biz · commerce · marketing · ai · money · self · career 그대로)
 *  · 새 분야 6개 key 는 이미 있는 3D 그림(assets/vod/cat/<key>.webp) 이름과 같게: beauty · acting · music · food · craft · design
 *  · 이름만 새 이름으로: ai ‘AI · 콘텐츠’ → ‘AI · IT’ · money ‘재테크’ → ‘재테크 · 금융’ · self ‘자기개발’ → ‘자기계발 · 커리어’
 *    (지금 이름이 예전 기본 이름일 때만 — 마스터가 다른 이름으로 바꿨으면 그대로)
 *  · 소분류 subs: [{ key, label, on }] — 강의는 p.sub 로 가리켜요(고르지 않아도 돼요 · 분야 전체에는 늘 보여요)
 *  · ‘커리어 · 자기계발’(career)은 꺼진 채 그대로 · 마스터가 더한 분야도 지우지 않고 12개 뒤에 그대로 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DC_CATS = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const S = (pairs) => pairs.map((p) => ({ key: p[0], label: p[1], on: true }));
  const CATS = [
    { key: "beauty", label: "미용 · 뷰티", icon: "sparkles", color: "#ff5c70", subs: S([["hair", "헤어"], ["makeup", "메이크업"], ["nail", "네일"], ["skin", "피부관리"], ["lash", "속눈썹"], ["barber", "바버"]]) },
    { key: "acting", label: "연기 · 방송", icon: "video", color: "#111111", subs: S([["acting", "연기"], ["camera", "카메라 연기"], ["announcer", "아나운서"], ["model", "모델"], ["voice", "성우"], ["host", "방송 진행"]]) },
    { key: "music", label: "음악 · 보컬", icon: "volume2", color: "#ff0037", subs: S([["vocal", "보컬"], ["compose", "작곡"], ["instrument", "악기"], ["produce", "프로듀싱"], ["making", "음악 제작"]]) },
    { key: "food", label: "요리 · 외식", icon: "flame", color: "#3b3b3b", subs: S([["korean", "한식"], ["western", "양식"], ["bakery", "제과제빵"], ["barista", "바리스타"], ["restaurant", "외식업"]]) },
    { key: "craft", label: "공예 · 전문기술", icon: "pen", color: "#ff5c70", subs: S([["wood", "목공"], ["leather", "가죽공예"], ["florist", "플로리스트"], ["pottery", "도예"], ["interior", "인테리어"], ["trade", "기술직"]]) },
    { key: "design", label: "디자인 · 사진 · 영상", icon: "palette", color: "#111111", subs: S([["graphic", "그래픽 디자인"], ["photo", "사진 촬영"], ["video", "영상 편집"], ["illust", "일러스트"], ["youtube", "유튜브 제작"]]) },
    { key: "ai", label: "AI · IT", icon: "sparkles", color: "#3b3b3b", subs: S([["genai", "생성형 AI"], ["coding", "코딩"], ["web", "웹 개발"], ["automation", "AI 자동화"], ["data", "데이터 분석"]]) },
    { key: "marketing", label: "마케팅 · 브랜딩", icon: "megaphone", color: "#ff5c70", subs: S([["sns", "SNS"], ["ads", "광고"], ["viral", "바이럴"], ["personal", "퍼스널 브랜딩"], ["content", "콘텐츠 마케팅"]]) },
    { key: "commerce", label: "쇼핑몰 · 커머스", icon: "coins", color: "#111111", subs: S([["smartstore", "스마트스토어"], ["coupang", "쿠팡"], ["buying", "해외구매대행"], ["maker", "제조"], ["distribution", "유통"]]) },
    { key: "biz", label: "부업 · 창업", icon: "store", color: "#ff0037", subs: S([["solo", "1인 사업"], ["plan", "사업 기획"], ["owner", "자영업"], ["franchise", "프랜차이즈"], ["ops", "사업 운영"]]) },
    { key: "money", label: "재테크 · 금융", icon: "calculator", color: "#ff0037", subs: S([["basic", "금융 기초"], ["economy", "경제 공부"], ["asset", "자산관리"], ["realestate", "부동산"]]) },
    { key: "self", label: "자기계발 · 커리어", icon: "sprout", color: "#ff5c70", subs: S([["lang", "외국어"], ["job", "취업"], ["move", "이직"], ["speech", "스피치"], ["work", "업무 역량"]]) },
    // 2026-12-13 대표님 요청으로 꺼 둔 분야 — 지우지 않고 꺼진 채 맨 뒤 (마스터 › 카테고리에서 켤 수 있어요)
    { key: "career", label: "커리어 · 자기계발", icon: "award", color: "#111111", on: false, subs: [] }
  ];
  // 예전 기본 이름 → 새 이름 (지금 이름이 이 예전 이름일 때만 바꿔요)
  const RENAME = { ai: ["AI · 콘텐츠", "AI · IT"], money: ["재테크", "재테크 · 금융"], self: ["자기개발", "자기계발 · 커리어"] };
  const ORDER = CATS.filter((c) => c.on !== false).map((c) => c.key);
  const nm = (s) => String(s || "").replace(/\s+/g, "");
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const copy = (c) => Object.assign({}, c, { on: c.on === false ? false : true, subs: (c.subs || []).map((s) => Object.assign({}, s)) });
  const keyOk = (k) => /^[a-z0-9][a-z0-9-]{0,31}$/.test(String(k || ""));

  /** 분야 목록을 2027 12개 구성으로 (없는 분야 더하기 · 예전 기본 이름만 새 이름 · 소분류 없는 분야에 기본 소분류 · 12개 순서 → 나머지는 원래 순서로 뒤에)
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
    return { list: head.concat(rest), log };
  }
  /** 분야의 소분류 중 보이는 것 */
  const subsOn = (c) => (c && Array.isArray(c.subs) ? c.subs.filter((s) => isObj(s) && s.on !== false && s.key && s.label) : []);
  /** 검색 설명에 넣을 소분류 이름 (보이는 것 앞에서 5개) */
  const subNames = (c, n) => subsOn(c).slice(0, n || 5).map((s) => s.label);
  return { CATS, RENAME, ORDER, upgrade, subsOn, subNames, keyOk, nm };
});
