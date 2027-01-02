/* 스토어 화면 검색 제목 · 설명 · 대표 주소 · ‘페이지 없음’ 규칙 (리브랜딩 P0 · 2027-01 · 마스터플랜 9.2 표)
 * 서버(api/_lib/pagemeta.js — 검색 로봇 · 카카오톡 미리보기)와 화면(vod.js · React ui/store — 브라우저 탭 제목 · 화면 안에서 옮겨 다닐 때)이 같은 규칙을 써요.
 *  · 제목 = "<검색 제목> | 두고클래스" (첫 화면 · 소개만 따로) — 주소의 경로만 보고 정해요 (서버는 ?tab= · ?q= 를 보지 않아서 화면도 같게)
 *  · 클래스 상세 = "<클래스 제목> | <강사 이름> | 두고클래스" · 설명은 productDesc (서버 · 화면 같은 식)
 *  · 약관 · 마이페이지 · 결제 · 강의실 · 로그인은 여기서 정하지 않아요 (storePage 가 null — 각자)
 *  · look(찾아보기): { cat(key) → 분야 이름 · group(key) → 대분류 { label, subs, n } · teacher(id) → { name, field, tagline } }
 *      값이 undefined 면 없는 것(→ ‘페이지 없음’) · null 이면 목록을 몰라요(→ 이름 없이, 검색 제외) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DC_SEO = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const BRAND = "두고클래스"; // 제목 끝 (마스터플랜 9.2: "… | 두고클래스")
  const SITE = "두고클래스 DOOGO CLASS"; // 사이트 이름 (og:site_name · 첫 화면 제목 앞)
  const SLOGAN = "세상의 모든 직업, 배움이 되다";
  // 첫 화면 = index.html <title> · description 과 같은 글 (vod-test 가 같은지 확인해요)
  const HOME = {
    t: SITE + " | " + SLOGAN,
    desc: "두고클래스는 현직 전문가에게 다양한 직업과 기술, 실무를 배울 수 있는 온라인 VOD 교육 플랫폼입니다. 미용, 연기, 음악, 요리, 공예, 창업, 마케팅, AI 등 관심 있는 분야를 탐색하고 새로운 배움을 시작하세요."
  };
  const NF = "페이지를 찾을 수 없어요";
  // 화면 이름 (화면 제목 h1 과 같은 말 · 분야는 ‘<분야> 클래스’ · 강사는 ‘<이름> 강사’)
  const PAGE = { all: "전체 클래스", jobs: "전체 직업 찾아보기", search: "클래스 검색", teachers: "강사진", teacher: "강사 소개", about: "두고클래스 소개", partners: "두고 파트너스", apply: "두고 파트너스 지원서", recruit: "2027 강사 공개 모집" };
  // 검색 제목 — 화면 이름과 다를 때만 (마스터플랜 9.2 표)
  const TITLE = { all: "전체 온라인 클래스", jobs: "직업별 온라인 클래스 찾아보기", teachers: "현직 전문가 강사진", partners: "현직 전문가·강사 입점 지원", apply: "강사·클래스 입점 지원서" };
  // 모아 보기 목록 (#/vod/c/<키>) — 전체 클래스를 고른 것이라 검색에는 넣지 않아요 (idx false)
  const LIST = { soon: "오픈 예정 클래스", best: "BEST 클래스", new: "새로 열린 클래스", free: "무료 특강", teacher: "강사별 클래스" };
  // 스토어(/vod/…) 안에서 화면이 아는 첫 칸 — 이 밖의 /vod/<x> 는 ‘페이지 없음’
  const KNOWN = ["c", "search", "teachers", "about", "partners", "recruit", "family", "p", "legal", "checkout", "order", "login", "signup", "my", "learn", "dg"];
  // 검색 설명 (실제 화면 내용을 줄인 글 · 수입 · 취업 약속 없이)
  const DESC = {
    all: "두고클래스에서 지금 만날 수 있는 온라인 클래스를 한곳에서 보세요. 현직 전문가에게 다양한 직업과 기술, 실무를 배워요.",
    list: "두고클래스의 온라인 클래스를 모아 보는 화면이에요.",
    jobs: "문화·예술부터 IT·디지털, 전문직·서비스까지 8개 분야의 직업과 기술을 한눈에 살펴보세요. 현직 전문가에게 배우고 싶은 분야를 골라 보세요.",
    search: "두고클래스에서 배우고 싶은 직업과 기술, 클래스를 찾아보세요.",
    teachers: "현장에서 쌓은 경험을 나누는 두고클래스 강사진을 만나 보세요. 강사님을 누르면 그 강사님이 여는 클래스만 모아 볼 수 있어요.",
    about: "모든 직업에는 배울 가치가 있고, 모든 경험에는 가르칠 가치가 있습니다. 두고클래스는 다양한 분야의 현직 전문가에게 직업과 기술, 실무를 배울 수 있는 온라인 VOD 교육 플랫폼입니다.",
    partners: "당신의 경험을, 세상의 배움으로. 현장에서 쌓아 온 경험과 기술을 두고클래스에서 온라인 클래스로 나눠 보세요. 기획 · 촬영 · 편집 · 상세페이지 · 판매 · 정산까지 두고클래스가 함께해요.",
    apply: "두고클래스에 클래스를 열고 싶은 현직 전문가의 입점 지원서예요. 가르치고 싶은 분야와 현장 경험을 알려 주세요. 강의 경험이 없어도 지원할 수 있어요.",
    recruit: "두고클래스와 함께할 2027 강사를 모집해요. 현장에서 쌓은 경험과 기술을 온라인 클래스로 나눠 주세요. 기획부터 촬영 · 편집 · 상세페이지 · 판매 · 정산까지 두고클래스가 함께해요.",
    nf: "주소가 바뀌었거나 없는 페이지예요. 두고클래스에서 다른 클래스를 찾아보세요."
  };
  const flat = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  const cut = (s, n) => { const t = flat(s); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t; };
  // 같은 말이 겹치면 한 번만 (긴 쪽을 남겨요)
  const joinUniq = (parts, sep) => parts.map(flat).filter(Boolean).reduce((a, x) => (a.some((y) => y.indexOf(x) >= 0) ? a : a.filter((y) => x.indexOf(y) < 0).concat([x])), []).join(sep);
  const full = (t) => t + " | " + BRAND;
  const dec = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };
  // 분야 설명 — 소분류(보이는 것 · 앞 5개)가 있으면 "헤어 · 메이크업 · 네일 등을 배워요"를 붙여요 (2027 메뉴 개편 · 분야마다 다른 설명)
  const catDesc = (label, subs) => { const ss = (subs || []).map(flat).filter(Boolean).slice(0, 5); return cut("현직 전문가에게 배우는 " + label + " 온라인 클래스를 두고클래스에서 만나 보세요." + (ss.length ? " " + ss.join(" · ") + " 등을 배워요." : ""), 150); };
  const teacherDesc = (name, tagline) => cut(joinUniq([tagline, name + " 강사님이 두고클래스에서 여는 클래스를 만나 보세요."], " "), 150);
  /** 클래스 상세 제목 · 설명 (서버 pagemeta vodDetail · 화면 같은 식) */
  const productTitle = (p) => { const t = flat(p && p.title), who = flat(p && p.creator); return t + (who ? " | " + who : "") + " | " + BRAND; };
  const productDesc = (p) => { const t = flat(p && p.title), who = flat(p && p.creator); return cut(joinUniq([p && p.sub, p && p.hook], " · ") || (p && p.pitch) || (p && p.intro) || t, 150) + (who ? " — " + who : ""); };
  /** 강사 ‘분야’ (강사 상세 검색 제목 "<이름> — <분야> 전문가") — 마스터가 정한 분야(카테고리)만 써요 (마스터플랜 9.2 ‘검증된 분야’):
   *  그 강사 VOD 클래스(스토어에 보이는 것 · 진열 순서)의 분야 이름(클래스 칸 catLabel · 없으면 분야 이름) 중 가장 많은 것 (같으면 앞선 것)
   *  VOD 가 없으면 "" (→ 제목 "<이름> 강사") — 종이책은 모두 ‘자기개발’ 칸에 모아 둔 것이라 전문 분야로 쓰지 않아요
   *  (자유 글인 ‘강사 분야’ field 칸은 직함이 섞일 수 있어 검색 제목에 쓰지 않아요) */
  const teacherField = (ps, catLabel) => {
    const lbOf = (p) => flat(p.catLabel) || (typeof catLabel === "function" ? flat(catLabel(p.cat) || "") : "");
    const n = {}, order = [];
    (ps || []).filter((p) => p && ["ebook", "book", "live", "offline"].indexOf(p.type) < 0 && lbOf(p)).forEach((p) => { const lb = lbOf(p); if (!n[lb]) { n[lb] = 0; order.push(lb); } n[lb]++; });
    return order.reduce((best, lb) => (!best || n[lb] > n[best] ? lb : best), "");
  };
  const RECRUIT_T = full(PAGE.recruit);
  /** 스토어 경로("/vod/c/ai" · 끝 빗금 · ?뒤는 빼요) → { key, t: 제목, name: 화면 이름, desc, idx: 검색에 넣을지, nf: 없는 주소, canon: 대표 경로 } · 여기서 정하지 않는 화면은 null */
  function storePage(path, look) {
    look = look || {};
    const parts = String(path || "").split(/[?#]/)[0].split("/").filter(Boolean);
    if (parts[0] !== "vod" || parts.length < 2) return null;
    const a = parts[1], b = parts[2] ? dec(parts[2]) : "";
    const page = (key, name, t, desc, canon, idx) => ({ key, t, name, desc, idx: idx !== false, nf: false, canon });
    const nf = () => ({ key: "nf", t: full(NF), name: NF, desc: DESC.nf, idx: false, nf: true, canon: "" });
    if (KNOWN.indexOf(a) < 0) return nf();
    if (a === "c") {
      if (!b || b === "all") return page("all", PAGE.all, full(TITLE.all), DESC.all, "/vod/c/all");
      if (LIST[b]) return page("list", LIST[b], full(LIST[b]), DESC.list, "/vod/c/" + b, false);
      // 전체 직업 찾아보기 (2027-01-02 · 8개 대분류) — 8개 분야 안내 화면이라 검색에 넣어요
      if (b === "jobs") return page("jobs", PAGE.jobs, full(TITLE.jobs), DESC.jobs, "/vod/c/jobs");
      // 대분류 (문화 · 예술 … 전문직 · 서비스 — shared/cats.js GROUPS): 분야마다 다른 제목 · 설명(세부 분야 이름) · 판매 중 클래스가 없으면 검색 제외
      const gr = typeof look.group === "function" ? look.group(b) : null;
      if (gr && gr.label) return page("group", gr.label + " 클래스", full(gr.label + " 온라인 강의·클래스"), catDesc(gr.label, gr.subs), "/vod/c/" + encodeURIComponent(b), gr.n > 0);
      const lb = typeof look.cat === "function" ? look.cat(b) : null;
      if (lb === undefined) return nf();
      if (!lb) return page("all", PAGE.all, full(TITLE.all), DESC.all, "/vod/c/all", false);
      // 분야 검색 정보 (2027 메뉴 개편): 마스터가 적은 검색 제목 · 설명이 먼저 · 없으면 분야 이름 · 소분류로 만들어요
      //  · 판매 중인 클래스가 없는 분야(n 0)는 ‘클래스 준비 중’ 화면이라 검색 제외 · 소분류 주소(?sub=)는 대표 주소가 분야 주소예요
      const m = (typeof look.catMeta === "function" && look.catMeta(b)) || {}, st = flat(m.seoTitle);
      const ct = st ? (st.indexOf(BRAND) >= 0 ? st : full(st)) : full(lb + " 온라인 강의·클래스");
      return page("cat", lb + " 클래스", ct, flat(m.seoDesc) ? cut(m.seoDesc, 160) : catDesc(lb, m.subs), "/vod/c/" + encodeURIComponent(b), m.n !== 0);
    }
    if (a === "search") return page("search", PAGE.search, full(PAGE.search), DESC.search, "/vod/search", false);
    if (a === "teachers") {
      if (!b) return page("teachers", PAGE.teachers, full(TITLE.teachers), DESC.teachers, "/vod/teachers");
      const tc = typeof look.teacher === "function" ? look.teacher(b) : null;
      if (tc === undefined) return nf();
      const canon = "/vod/teachers/" + encodeURIComponent(b);
      if (!tc || !tc.name) return page("teacher", PAGE.teacher, full(PAGE.teacher), DESC.teachers, canon, false);
      return page("teacher", tc.name + " 강사", full(tc.field ? tc.name + " — " + tc.field + " 전문가" : tc.name + " 강사"), teacherDesc(tc.name, tc.tagline), canon);
    }
    if (a === "about") return page("about", PAGE.about, PAGE.about + " | " + SLOGAN, DESC.about, "/vod/about");
    if (a === "partners") return b === "apply" ? page("apply", PAGE.apply, full(TITLE.apply), DESC.apply, "/vod/partners/apply") : page("partners", PAGE.partners, full(TITLE.partners), DESC.partners, "/vod/partners");
    if (a === "recruit") return page("recruit", PAGE.recruit, RECRUIT_T, DESC.recruit, "/vod/recruit");
    return null;
  }
  return { BRAND, SITE, SLOGAN, HOME, NF, PAGE, TITLE, LIST, KNOWN, DESC, RECRUIT_T, flat, cut, joinUniq, full, catDesc, teacherDesc, teacherField, productTitle, productDesc, storePage };
});
