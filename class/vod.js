/* 두고클래스 DOOGO CLASS — 세상의 모든 직업, 배움이 되다 · VOD · 전자책 · LIVE 클래스 스토어 (v4 · 2027-01-01 방향성 문서)
 * 디자인: 패스트캠퍼스 디자인 문서(커머스 레드 #fc1c49 · Pretendard Variable · 4px 모서리 · 글자 #171b1f/#747678 · 면 #f5f5f6)를 따른다.
 *         카드 = 썸네일(순위 · 마감 · 찜 수) → 분야 > → 굵은 제목 2줄 → 강사 · 별점 → 수강 기간 | 시간 | 난이도 → 할인율 + 가격 → 배지
 *         상세 = 패스트캠퍼스 강의 상세 구성(오른쪽 결제 상자 · 할인 마감 시계 · 요약 칸 · POINT · 파트별 커리큘럼 · 환불 규정) + 우리 것(맛보기 · 다짐 한마디 · 기수 강의 연결)
 * 상품: VOD 강의 · 전자책 위주(CLASS101처럼) + LIVE · 오프라인 프리미엄 강의(일시 · 장소 · 잔여석)
 * 계정: VOD 수강생만 따로 가입. 시안에서는 늘 체험 계정으로 로그인된 상태(로그아웃하면 이 탭에서만 풀린다)
 * 주소: #/vod · #/vod/c/all(?tab=free|vod|ebook|premium) · #/vod/c/soon · #/vod/c/<분야> · #/vod/search?q= · #/vod/p/<id> · #/vod/about
 *       #/vod/checkout/<id> · #/vod/order/<번호> · #/vod/login · #/vod/signup · #/vod/learn/<id>/<강의>
 *       #/vod/my(/classes|free|vod|ebooks|live|alarm|likes|pending|orders|coupons|points|reviews|posts|badges|account|help)
 * 데이터: DB.data.vod — 지금은 이 브라우저 저장(시안) */
(function () {
  "use strict";
  const esc = (s) => DB.esc(s), won = (n) => DB.won(n), icon = (n, c) => window.icon(n, c);
  // ‘오늘’은 한국 날짜 (2026-11-05) — 할인 마감 · 쿠폰 기간 · 얼리버드를 서버(한국 시간)와 같은 날짜로 봐요 (뉴질랜드 등 다른 시간대에서도 결제 금액이 서버와 같게)
  const KSTD = () => window.DCS.price.KST;
  const now = () => Date.now(), today = () => KSTD().today();
  const KEY_ME = "doinggo:vod-me", KEY_OUT = "doinggo:vod-out", KEY_TOPIC = "doinggo:vod-topics";
  // 정식 서버(/api)에 붙어 있으면 회원 · 주문 · 후기 · 문의는 서버 문서로 오고 가요 (db.js · api/_lib/vodaccess.js)
  const SRV = () => !!(window.DB && DB.remote && DB.remote.on);
  const stat = () => (SRV() && V().stat) || {};
  const KEY_KK = "doinggo:vod-kk", SRC_KEY = "doinggo:vod-src";
  const ACC = ["#d4f53c", "#19e3a1", "#ff2d87", "#ff9f1a", "#3fb6ff", "#ff3b3b"];
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} } };
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  // 연말 시즌 테마 (2026-11-30 · 대표님 요청): 11/25 ~ 12/31(한국 날짜) 스토어에 눈 · 크리스마스 꾸밈 — <html class="dc-xmas"> + vod.css 맨 아래 ‘연말 시즌’.
  //  주소에 ?season=xmas 를 붙이면 미리 보기 · ?season=off 면 끄기 (이 창에서만 기억). 화면 구조(#root)는 그대로라 예전 화면 = React 모양 그대로예요
  const SEASON = (() => {
    try {
      const q = new URLSearchParams(location.search).get("season");
      if (q === "xmas" || q === "off" || q === "auto") ss.set("dc-season", q === "auto" ? null : q);
      const pick = ss.get("dc-season");
      if (pick === "off") return "";
      if (pick === "xmas") return "xmas";
      // 처음엔 12/1부터였는데 같은 날 "배포했는데 안 보인다"는 요청으로 11/25부터(블랙프라이데이 무렵부터 연말 분위기)
      const kst = new Date(Date.now() + 9 * 3600e3), m = kst.getUTCMonth(), d = kst.getUTCDate();
      return m === 11 || (m === 10 && d >= 25) ? "xmas" : "";
    } catch (e) { return ""; }
  })();
  try { if (SEASON) document.documentElement.classList.add("dc-" + SEASON); } catch (e) {}
  // 연말 눈 내리기 (2026-11-30 v2 · 대표님 요청): 배너 위 전구 · 흰 눈 띠 대신 화면 전체에 눈이 내려요. 왼쪽 아래 ‘눈 내리기 ON/OFF’ 단추로 멈추고,
  //  2026-12-10 대표님 요청: 처음 들어오면 무조건 OFF (예전엔 무조건 ON). 단추로 ON 을 누르면 이번 방문(이 탭)에서만 켜져 있고(sessionStorage dc-snow = "on"),
  //  새로 들어오면 다시 OFF. 캔버스 · 단추는 #root 밖(body 끝)에 붙여서 예전 화면 = React 화면 구조는 그대로예요.
  //  스토어 화면(.vd-top)일 때만 보이고, 창이 숨겨지면 멈춰요. 페이지 그림 · 영상이 다 받아질 때까지 기다리지 않고 화면 틀이 서면 바로 내려요.
  //  2026-12-01 대표님 요청: 단추가 계속 따라다니는 게 불편 → OFF 를 누르면 단추 위에 ‘오늘 하루 전체 애니메이션 끄기’ 말풍선.
  //   누르면 오늘(한국 날짜) 하루 눈 · 단추가 아예 안 붙고(localStorage dc-anim-off = 오늘 날짜) 화면 안 꾸밈 움직임도 멈춰요(html.dc-calm · vod.css) — 다음 날 다시 ON
  const CALM_KEY = "dc-anim-off", calmDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const calmToday = () => ls.get(CALM_KEY) === calmDay();
  try { if (calmToday()) document.documentElement.classList.add("dc-calm"); } catch (e) {}
  if (SEASON === "xmas" && !calmToday()) (function snow() {
    const KEY = "dc-snow";
    let cv = null, btn = null, calm = null, calmT = 0, iv = 0, ctx = null, raf = 0, last = 0, W = 0, H = 0, dpr = 1, flakes = [], sprites = [];
    ls.set(KEY, null); // 예전(v2 첫 배포)에 이 브라우저에 기억해 둔 값은 지워요 — 방문마다 OFF 로 시작
    const isOn = () => ss.get(KEY) === "on"; // 이 탭에서 ON 을 누른 때만 (예전에 남은 "off" · 빈 값은 모두 OFF)
    // 스토어 화면(.vd-top) + 두잉고 소개 화면(.hm-top · 2026-11-30 같은 날 ‘두잉고도 두고클래스처럼’)에서만 — 강의실 · 센터에는 안 내려요
    const store = () => !!document.querySelector(".vd-top, .hm-top");
    // 눈송이 그림(동그란 눈 · 육각 결정)을 미리 그려 두고 찍어요 — 흰 바탕에서도 보이게 옅은 파란 그림자
    const sprite = (kind, size) => {
      const pad = 4, s = Math.ceil((size + pad * 2) * dpr), c = document.createElement("canvas");
      c.width = c.height = s;
      const x = c.getContext("2d");
      x.scale(dpr, dpr);
      const h = s / dpr / 2;
      x.shadowColor = "rgba(92, 122, 168, .5)"; x.shadowBlur = 3;
      if (kind === "dot") {
        const gr = x.createRadialGradient(h, h, 0, h, h, size / 2);
        gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.7, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,.55)");
        x.fillStyle = gr; x.beginPath(); x.arc(h, h, size / 2, 0, Math.PI * 2); x.fill();
      } else {
        const r = size / 2;
        x.strokeStyle = "#fff"; x.lineCap = "round"; x.lineWidth = Math.max(1.2, size / 11);
        x.translate(h, h);
        for (let i = 0; i < 6; i++) {
          x.rotate(Math.PI / 3);
          x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r);
          x.moveTo(0, -r * .55); x.lineTo(-r * .28, -r * .78); x.moveTo(0, -r * .55); x.lineTo(r * .28, -r * .78);
          x.stroke();
        }
        x.beginPath(); x.arc(0, 0, Math.max(1, size / 12), 0, Math.PI * 2); x.fillStyle = "#fff"; x.fill();
      }
      return { c, s: s / dpr };
    };
    const make = (redraw) => {
      if (redraw) sprites = [2.2, 3.2, 4.4, 5.8].map((z) => sprite("dot", z)).concat([11, 14, 18].map((z) => sprite("star", z)));
      const n = Math.max(40, Math.min(90, Math.round((W * H) / 14000)));
      while (flakes.length < n) flakes.push(seed(true));
      flakes.length = n;
    };
    const seed = (any) => {
      const star = Math.random() < .28, k = star ? 4 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 4);
      const big = star ? 0 : k * 9;
      return { k, x: Math.random() * W, y: any ? Math.random() * H : -20 - Math.random() * 40, vy: star ? 30 + Math.random() * 22 : 34 + big + Math.random() * 16,
        amp: 10 + Math.random() * 22, w: .5 + Math.random() * .9, ph: Math.random() * 6.3, rot: Math.random() * 6.3, vr: (Math.random() - .5) * (star ? 1.2 : 0), a: .7 + Math.random() * .3 };
    };
    const resize = () => {
      if (!cv) return;
      const d = Math.min(1.5, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
      if (d === dpr && w === W && h === H && sprites.length) return; // 휴대폰 주소창이 들어갔다 나올 때 같은 크기면 그대로
      const redraw = d !== dpr || !sprites.length;
      dpr = d; W = w; H = h;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      flakes.forEach((f) => { if (f.x > W) f.x = Math.random() * W; if (f.y > H) f.y = Math.random() * H; });
      make(redraw);
    };
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, last ? (t - last) / 1000 : 0); last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      const tt = t / 1000;
      for (const f of flakes) {
        f.y += f.vy * dt; f.x += (Math.sin(tt * f.w + f.ph) * f.amp + 6) * dt; f.rot += f.vr * dt;
        if (f.y > H + 24) Object.assign(f, seed(false));
        if (f.x > W + 24) f.x = -20; else if (f.x < -24) f.x = W + 20;
        const sp = sprites[f.k];
        if (!sp) continue;
        ctx.globalAlpha = f.a;
        if (f.vr) { ctx.setTransform(dpr * Math.cos(f.rot), dpr * Math.sin(f.rot), -dpr * Math.sin(f.rot), dpr * Math.cos(f.rot), f.x * dpr, f.y * dpr); ctx.drawImage(sp.c, -sp.s / 2, -sp.s / 2, sp.s, sp.s); }
        else { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.drawImage(sp.c, f.x - sp.s / 2, f.y - sp.s / 2, sp.s, sp.s); }
      }
      ctx.globalAlpha = 1;
    };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); } };
    let shown = "";
    const check = () => {
      if (!cv) return;
      const here = store(), on = isOn(), key = (here ? 1 : 0) + "" + (on ? 1 : 0);
      if (key !== shown) { // 바뀐 때만 단추 · 캔버스를 고쳐요 (1초마다 같은 값을 다시 쓰지 않게)
        shown = key;
        btn.hidden = !here; cv.hidden = !(here && on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.title = on ? "눈 내리는 애니메이션 끄기" : "눈 내리는 애니메이션 켜기";
        btn.lastChild.textContent = on ? "ON" : "OFF";
      }
      if (here && on && !document.hidden) { if (!raf) raf = requestAnimationFrame(tick); } else stop();
    };
    const mount = () => {
      if (cv || !document.body) return;
      cv = document.createElement("canvas"); cv.className = "xm-snow"; cv.setAttribute("aria-hidden", "true");
      ctx = cv.getContext("2d");
      btn = document.createElement("button"); btn.type = "button"; btn.className = "xm-snowbtn";
      // 눈송이 아이콘 (lucide snowflake 모양)
      const flake = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20M12 2v20m8-6-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4m0 16 4-4 4 4"/></svg>';
      btn.innerHTML = '<i aria-hidden="true">' + flake + "</i><span>눈 내리기</span><b aria-hidden=\"true\">OFF</b>";
      btn.addEventListener("click", () => { const off = isOn(); ss.set(KEY, off ? null : "on"); check(); if (off) calmShow(); else calmHide(); });
      document.body.appendChild(cv); document.body.appendChild(btn);
      resize(); check();
      window.addEventListener("resize", () => { resize(); calmHide(); }, { passive: true });
      document.addEventListener("visibilitychange", check);
      setTimeout(check, 250);
      iv = setInterval(() => { check(); if (calm && !calm.hidden && btn.hidden) calmHide(); }, 1000); // 화면이 바뀌어 스토어가 아니면(강의실 · 센터 등) 숨겨요
    };
    // OFF 를 누르면 단추 위 말풍선: ‘오늘 하루 전체 애니메이션 끄기’ (8초 뒤 · ✕ · 다시 ON 이면 닫혀요)
    function calmHide() { clearTimeout(calmT); if (calm) calm.hidden = true; }
    function calmShow() {
      if (!btn || btn.hidden) return;
      if (!calm) {
        calm = document.createElement("div"); calm.className = "xm-calm"; calm.setAttribute("role", "group"); calm.setAttribute("aria-label", "애니메이션 끄기");
        calm.innerHTML = '<button type="button" class="xm-calm-go">오늘 하루 전체 애니메이션 끄기</button><button type="button" class="xm-calm-x" aria-label="닫기">✕</button>';
        calm.querySelector(".xm-calm-x").addEventListener("click", calmHide);
        calm.querySelector(".xm-calm-go").addEventListener("click", calmAll);
        document.body.appendChild(calm);
      }
      const r = btn.getBoundingClientRect();
      calm.style.left = Math.max(8, Math.round(r.left)) + "px";
      calm.style.bottom = Math.round(window.innerHeight - r.top + 12) + "px";
      calm.hidden = false;
      clearTimeout(calmT); calmT = setTimeout(calmHide, 8000);
    }
    // 오늘 하루: 눈 · 단추 · 말풍선을 치우고 꾸밈 움직임도 멈춰요 (다음 날 · 다른 브라우저는 그대로)
    function calmAll() {
      ls.set(CALM_KEY, calmDay());
      stop(); clearInterval(iv); clearTimeout(calmT);
      [cv, btn, calm].forEach((x) => { if (x && x.parentNode) x.parentNode.removeChild(x); });
      cv = btn = calm = null;
      document.documentElement.classList.add("dc-calm");
      try { toast("오늘 하루 애니메이션을 껐어요."); } catch (e) { /* 알림이 없어도 괜찮아요 */ }
    }
    // 화면 틀(DOM)이 서면 조금 뒤(React 화면이 붙을 시간) 붙여요 — 그림 · 영상이 다 받아질 때(load)까지 기다리지 않아요. 둘 중 먼저 오는 쪽 한 번만
    const go = (ms) => setTimeout(mount, ms);
    if (document.readyState === "complete") go(300);
    else {
      if (document.readyState === "interactive") go(700); else document.addEventListener("DOMContentLoaded", () => go(700), { once: true });
      window.addEventListener("load", () => go(300), { once: true });
    }
  })();

  /* ================= 데이터 ================= */
  // 분야 = ‘직업 · 기술별 클래스’ 12개 + 소분류 (2027 메뉴 개편 · 대표님 요청 2027-01-02) — 목록 · 옮기기 규칙은 shared/cats.js (서버 pagemeta · 일회성 작업과 같이 써요)
  //  · 기존 key(biz · commerce · marketing · ai · money · self · career)는 그대로 · 새 분야 6개(beauty · acting · music · food · craft · design)
  //  · ‘커리어 · 자기계발’(career)은 2026-12-13 부터 꺼진 채 그대로(일회성 작업 career-off · seedV26) · 자기개발(self, seedV25)은 ‘자기계발 · 커리어’로 이름만
  //  · 예전 브라우저 데이터는 seedV27 · 운영 데이터는 일회성 작업 2027-01-02-cats-2027
  const CATS = ((window.DC_CATS && window.DC_CATS.CATS) || []).map((c) => Object.assign({}, c, { subs: (c.subs || []).map((x) => Object.assign({}, x)) }));
  // 첫 화면 ‘배우고 싶은 직업과 기술’ 기본 칩 (마스터 › 홈 꾸미기에서 고쳐요) — 2027-01 리브랜딩 2차 점검 지시서 §3: 맨 앞에 직업 · 기술 9개 (운영 저장 목록은 일회성 작업 2027-01-01-topics-jobs · 기존 칩 · 찜 수는 그대로)
  const TOPICS = ["헤어커트", "네일", "피부미용", "카메라 연기", "보컬", "요리", "바리스타", "목공", "영상 촬영", "해외 건기식 브랜드", "스마트스토어 위탁판매", "쿠팡 로켓그로스", "해외구매대행", "산지직송 농산물", "1인 무역", "뉴질랜드 직구 소싱", "상세페이지 제작", "AI 그림 굿즈", "챗GPT 블로그", "유튜브 쇼츠 수익화", "인스타 카드뉴스",
    "PDF 전자책", "공동구매 · 공구", "라이브커머스", "와디즈 펀딩", "아마존 셀링", "틱톡샵 판매", "쿠팡파트너스", "네이버 블로그 애드포스트", "디지털 굿즈 판매", "온라인 클래스 만들기", "퍼스널 브랜딩", "유료 커뮤니티 운영",
    "카카오 이모티콘", "노션 템플릿 판매", "Etsy 디지털 파일", "스톡 사진 · 영상", "영상 편집 외주", "썸네일 디자인", "번역 · 로컬라이징", "AI 자동화 외주", "중고 리셀", "핸드메이드 판매", "체험단 · 리뷰", "1:1 컨설팅"];
  // 상품 종류: [짧은 이름, 카드 배지, 상세 안내]
  const TYPE = { vod: ["VOD 강의", "온라인", "온라인 녹화 영상"], ebook: ["전자책", "전자책", "PDF 전자책"], book: ["종이책", "종이책", "택배로 받는 종이책"], live: ["LIVE 강의", "LIVE", "실시간 온라인 강의"], offline: ["오프라인 강의", "오프라인", "현장 강의"] };
  const L = (t, min, o) => Object.assign({ id: "", title: t, min, video: "", preview: false, desc: "", files: [] }, o || {});
  const CH = (title, lessons) => ({ id: "", title, lessons });
  // 상품 v2 필드: color = [썸네일 바탕색, 포인트 색], hook(강조 띠) · tagline(강사 한 줄) · headline(소개 큰 제목 2줄) · likeBase(기존 찜 수) · openAt(오픈 예정일)
  const V2 = {
    v1: { color: ["#1c1c1e", "#d4f53c"], hook: "재고 0원 · 사업자 없이 시작", tagline: "뉴질랜드 건기식 브랜드 대표", headline: "해외 건기식 브랜드,\n0원으로 여는 법 알려드릴게요.", likeBase: 24, badges: ["HOT", "BEST"] },
    v2: { color: ["#1c1c1e", "#ff2d87"], hook: "그림 실력 0이어도 OK", tagline: "AI 굿즈 크리에이터", headline: "AI 그림으로 굿즈 만들어\n파는 법 알려드릴게요.", likeBase: 15, badges: ["NEW", "NICE"] },
    v3: { color: ["#1c1c1e", "#ff9f1a"], hook: "귤 하나로 월매출 2억", tagline: "산지직송 브랜드 대표", headline: "농산물도 브랜드가 되면\n두 배로 팔려요.", likeBase: 31, badges: ["HOT", "BEST"] },
    v4: { color: ["#1c1c1e", "#19e3a1"], hook: "구매 전환율 2배", tagline: "상세페이지 구조 전문가", headline: "팔리는 상세페이지는\n순서가 정해져 있어요.", likeBase: 12, badges: ["NICE"] },
    v5: { color: ["#1c1c1e", "#3fb6ff"], hook: "하루 1시간 루틴", tagline: "AI 콘텐츠 크리에이터", headline: "챗GPT로 쓰고\n블로그로 버는 루틴.", likeBase: 9, badges: [] },
    v6: { color: ["#1c1c1e", "#d4f53c"], hook: "뉴질랜드 현지 소싱", tagline: "뉴질랜드 건기식 브랜드 대표", headline: "현지에서 직접 고르는\n직구 상품 소싱법.", likeBase: 7, badges: ["NEW"] },
    v7: { color: ["#1c1c1e", "#ff3b3b"], hook: "40분 무료 특강", tagline: "뉴질랜드 건기식 브랜드 대표", headline: "1인 무역,\n처음이라면 여기서부터.", likeBase: 42, badges: ["HOT"] },
    v8: { color: ["#1c1c1e", "#ff9f1a"], hook: "이름 · 로고 · 패키지", tagline: "산지직송 브랜드 대표", headline: "같은 귤도 브랜드가 있으면\n더 비싸게 팔려요.", likeBase: 5, badges: [] }
  };
  // v3(이번 시안)에 더한 값: 업데이트 날짜 · 강의 노트 · 첨부 자료 · 비메오 영상 · 무료 특강 선물 자료
  const V3 = { v1: { updatedAt: "2026-10-20", badges: ["HOT", "BEST", "UPDATE"] }, v7: { gifts: [{ title: "1인 무역 시작 체크리스트", pages: 12, file: "assets/files/v7-gift.pdf" }] } };
  const V3L = {
    "v1-l2-1": { preview: true, desc: "뉴질랜드 제조사를 어디서 찾고, 어떤 기준으로 추려야 하는지 실제 리스트를 보며 설명해요." },
    "v2-l1-3": { preview: true }, "v3-l2-1": { preview: true }, "v4-l2-1": { preview: true }, "v5-l2-1": { preview: true }, "v6-l2-1": { preview: true },
    "v1-l1-1": { desc: "이 클래스를 끝까지 들으면 무엇이 남는지, 한 달 동안 어떤 순서로 따라가면 되는지 먼저 정리해요.", files: [{ name: "4주 실행 계획표.pdf", url: "" }] },
    "v1-l2-2": { desc: "첫 연락 메일은 짧고 구체적일수록 답장이 와요. 그대로 복사해 쓸 수 있는 템플릿 3가지를 드려요.", files: [{ name: "공급처 연락 메일 템플릿.docx", url: "" }] },
    "v1-l3-1": { preview: true, video: "https://vimeo.com/76979871", desc: "아이비클래스처럼 비메오(Vimeo) 링크로 올린 강의 예시예요. 통관 · 인증 · 표시사항을 한 장으로 정리해요.", files: [{ name: "통관 · 표시사항 정리표.xlsx", url: "" }] }
  };
  function seedNew() {
    const P = (o) => ids(Object.assign({ status: "on", share: null, accessDays: null, level: "입문", faq: [], createdAt: now(), type: "vod" }, o));
    return [
      P({ id: "v10", type: "ebook", title: "해외 건기식 브랜드 런칭 체크리스트 전자책", sub: "공급처 연락 메일 · 통관 서류 · 첫 광고 세팅까지 86쪽에 담았어요", cat: "commerce", iid: "moon", creator: "문대표", price: 39000, sale: 29000, saleEnd: "2026-11-20", pages: 86, format: "PDF", base: 860, createdAt: Date.parse("2026-10-16"),
        color: ["#1c1c1e", "#ffd23f"], hook: "PDF 86쪽 · 바로 다운로드", tagline: "뉴질랜드 건기식 브랜드 대표", thumbText: "건기식 런칭\n체크리스트", headline: "막막한 첫 런칭,\n체크리스트 한 권으로 정리해요.", likeBase: 18, badges: ["NEW", "BEST"],
        who: ["강의를 듣기 전에 전체 흐름부터 보고 싶은 분", "할 일을 빠뜨리지 않고 순서대로 챙기고 싶은 분"], learn: ["시장 조사 · 예산 계획표", "공급처 연락 메일 템플릿 5종", "통관 · 표시사항 서류 목록", "광고 3만 원 세팅표"],
        intro: "VOD 클래스에서 다룬 내용을 바로 쓰는 양식과 체크리스트로 정리한 전자책이에요.\n\n결제하면 마이페이지 › 전자책에서 바로 내려받을 수 있어요.",
        curriculum: [CH("1장 시작 전 준비", [L("시장 조사 체크리스트", 12, { preview: true }), L("예산 · 일정 계획표", 8)]), CH("2장 공급처 찾기", [L("제조사 리스트 양식", 10), L("첫 연락 메일 템플릿 5종", 14)]), CH("3장 판매 준비", [L("통관 · 표시사항 서류", 18), L("상세페이지 구성안", 12)]), CH("4장 첫 광고", [L("광고 3만 원 세팅표", 12)])] }),
      // v11: 판매 중지 · 숨김 (2026-12-01 대표님 요청 · 지우지 않음 — 이미 산 회원은 그대로 내려받아요 · 운영 데이터는 일회성 farmer-ebook-off)
      P({ id: "v11", status: "hidden", type: "ebook", title: "농산물 상세페이지 문장 템플릿 100", sub: "제철 · 산지 · 맛 표현까지, 그대로 붙여 쓰는 판매 문장 100개", cat: "marketing", iid: "farmer", creator: "갓농부", price: 19000, sale: null, saleEnd: "", pages: 64, format: "PDF", base: 420, createdAt: Date.parse("2026-09-30"), updatedAt: "2026-10-22",
        color: ["#1c1c1e", "#19e3a1"], hook: "바로 쓰는 문장 100개", tagline: "산지직송 브랜드 대표", thumbText: "상세페이지\n문장 100", headline: "쓸 말이 막힐 때,\n펼쳐 보는 문장집.", likeBase: 11, badges: ["UPDATE"],
        who: ["상세페이지 문장이 늘 막히는 분"], learn: ["첫 화면 한 줄 문장 20개", "맛 · 식감 표현 30개", "산지 · 생산자 이야기 문장 30개", "후기 유도 문장 20개"], intro: "갓농부가 실제로 팔면서 반응이 좋았던 문장만 모았어요. 10월에 제철 문장 20개를 더했어요.",
        curriculum: [CH("PART 1 첫 화면", [L("한 줄로 사게 만드는 문장", 14, { preview: true })]), CH("PART 2 맛 · 식감", [L("맛 표현 문장", 18)]), CH("PART 3 산지 이야기", [L("생산자 · 산지 문장", 18)]), CH("PART 4 후기", [L("후기 유도 문장", 14)])] }),
      P({ id: "v12", type: "live", title: "AI 굿즈 LIVE 클래스: 2시간 만에 스티커 10종 완성", sub: "Zoom으로 화면을 같이 보며 캐릭터부터 인쇄용 파일까지 만들어요", cat: "ai", iid: "choi", creator: "초이", price: 59000, sale: 49000, saleEnd: "2026-11-10", eventAt: "2026-11-14T20:00", eventMin: 120, seats: 30, link: "https://zoom.us/j/0000000000", replayDays: 7, base: 0, createdAt: Date.parse("2026-10-21"),
        color: ["#1c1c1e", "#ff2d87"], hook: "실시간 Zoom 실습", tagline: "AI 굿즈 크리에이터", thumbText: "AI 굿즈\nLIVE 실습", headline: "혼자 하면 막히는 부분,\nLIVE로 같이 끝내요.", likeBase: 14, badges: ["NEW"],
        who: ["VOD로는 자꾸 미루게 되는 분", "질문하면서 바로 따라 하고 싶은 분"], learn: ["AI로 일관된 캐릭터 만들기", "스티커 10종 인쇄용 파일", "제작 업체에 바로 보내는 법"], intro: "2시간 동안 강사와 화면을 같이 보며 실습해요. 끝난 뒤 7일 동안 다시보기를 드려요.",
        curriculum: [CH("LIVE 진행 순서", [L("오프닝 · 오늘 만들 것", 10), L("AI로 캐릭터 만들기 실습", 50), L("인쇄용 파일 만들기", 40), L("Q&A", 20)])] }),
      P({ id: "v13", type: "offline", title: "1인 무역 오프라인 워크숍 · 서울 강남", sub: "20명이 한자리에 모여 내 상품 찾기부터 공급처 연락까지 같이 해요", cat: "biz", iid: "moon", creator: "문대표", price: 150000, sale: 120000, saleEnd: "2026-11-15", eventAt: "2026-11-22T14:00", eventMin: 240, seats: 20, place: "서울 강남구 테헤란로 (자세한 주소는 신청 후 안내)", base: 0, createdAt: Date.parse("2026-10-19"),
        color: ["#1c1c1e", "#3fb6ff"], hook: "20명 한정 · 현장 실습", tagline: "뉴질랜드 건기식 브랜드 대표", thumbText: "1인 무역\n오프라인 워크숍", headline: "온라인으로 듣고 끝내지 말고,\n현장에서 같이 시작해요.", likeBase: 22, badges: ["HOT"],
        who: ["직접 만나 질문하고 싶은 분", "같이 시작할 동료가 필요한 분"], learn: ["1인 무역 구조 한눈에 보기", "내 상품 찾기 실습", "공급처 연락 메일 함께 쓰기"], intro: "문대표와 4시간 동안 실습하는 현장 워크숍이에요. 노트북을 꼭 챙겨 오세요.",
        curriculum: [CH("워크숍 진행", [L("1인 무역 구조 한눈에 보기", 40), L("내 상품 찾기 실습", 80), L("공급처 연락 메일 함께 쓰기", 60), L("네트워킹 · Q&A", 60)])] })
    ];
  }
  function seedCoupons() {
    return [
      { id: "cp-welcome", code: "WELCOME", name: "신규 가입 5,000원 할인", kind: "won", value: 5000, max: 0, min: 0, days: 30, endAt: "", types: [], auto: "signup", on: true },
      { id: "cp-10000", code: "DOOGO10000", name: "1만 원 할인 쿠폰", kind: "won", value: 10000, max: 0, min: 50000, days: 0, endAt: "2026-12-31", types: [], auto: "", on: true },
      { id: "cp-ebook", code: "EBOOK20", name: "전자책 20% 할인", kind: "pct", value: 20, max: 0, min: 0, days: 0, endAt: "", types: ["ebook"], auto: "", on: true },
      Object.assign({}, window.DCS.price.BOOK_CP, { types: window.DCS.price.BOOK_CP.types.slice() })
    ];
  }
  // 마이페이지 쿠폰 칸 ‘시안 체험 코드: EBOOK20’ 안내 — 그 쿠폰이 지금 쓸 수 있을 때만 (2026-12-01: 마감일이 지난 코드를 안내하지 않게)
  function demoCp() {
    const c = (V().coupons || []).find((x) => x && String(x.code || "").toUpperCase() === "EBOOK20");
    return c && c.on !== false && !(c.endAt && c.endAt < today()) ? c : null;
  }
  // 체험 계정 학습 기록 · 쿠폰 · 포인트 (오늘 날짜 기준으로 만든다)
  function seedDemo(v) {
    const t = today(), D = (n) => DB.date.addDays(t, n);
    v.coupons = v.coupons && v.coupons.length ? v.coupons : seedCoupons();
    v.memberCoupons = v.memberCoupons || {};
    if (!v.memberCoupons["vm-demo"]) v.memberCoupons["vm-demo"] = [{ id: "mc-1", cid: "cp-welcome", at: Date.parse(D(-5)), exp: D(25), usedAt: null, orderNo: "" }, { id: "mc-2", cid: "cp-10000", at: Date.parse(D(-2)), exp: "2026-12-31", usedAt: null, orderNo: "" }];
    v.studyLog = v.studyLog || {};
    if (!v.studyLog["vm-demo"]) { const s = {}; [[-1, 2], [-2, 1], [-3, 3], [-6, 1], [-9, 2], [-12, 1]].forEach((x) => { s[D(x[0])] = x[1]; }); v.studyLog["vm-demo"] = s; }
    const dm = v.members.find((m) => m.id === "vm-demo");
    if (dm && dm.points == null) { dm.points = 3000; dm.pointLog = [{ at: Date.parse(D(-25)), amt: 2000, why: "가입 축하 포인트" }, { at: Date.parse(D(-24)), amt: 1000, why: "첫 구매 적립" }]; }
    const O = (no, mid, pid, at, status, method) => { const p = v.products.find((x) => x.id === pid); if (!p || v.orders.some((o) => o.no === "DC" + no)) return; const amt = p.sale != null && p.sale !== "" ? Number(p.sale) : Number(p.price); v.orders.push({ id: "vo-" + no, no: "DC" + no, mid, pid, title: p.title, list: p.price, amount: amt, method: method || "card", status: status || "paid", at: Date.parse(at), paidAt: status === "pending" ? null : Date.parse(at) }); };
    O("261017008", "vm-demo", "v10", "2026-10-17T21:04:00"); O("261022009", "vm-demo", "v12", "2026-10-22T12:30:00", "paid", "kakao"); O("261023010", "vm-2", "v13", "2026-10-23T10:00:00"); O("261024011", "vm-3", "v12", "2026-10-24T18:20:00"); O("261025012", "vm-3", "v13", "2026-10-25T09:40:00", "pending", "bank");
    v.progress["vm-demo"] = v.progress["vm-demo"] || {};
    if (!v.progress["vm-demo"].v7) v.progress["vm-demo"].v7 = { done: { "v7-l1-1": true }, last: "v7-l1-2" };
  }
  function seed() {
    const P = (o) => Object.assign({ status: "on", share: null, accessDays: 365, level: "입문", faq: [], createdAt: now(), type: "vod" }, o, V2[o.id] || {}, V3[o.id] || {});
    const products = [
      P({ id: "v1", title: "해외 건기식 브랜드, 재고 없이 0원으로 런칭하는 법", sub: "뉴질랜드 현지 공급처 찾기부터 국내 판매 · 통관 · 광고까지", cat: "commerce", iid: "moon", creator: "문대표", price: 390000, sale: 290000, saleEnd: "2026-11-15", thumbText: "건기식 브랜드\n0원 런칭", base: 1240, level: "입문 · 초급", createdAt: Date.parse("2026-08-10"),
        who: ["회사 다니면서 내 브랜드를 갖고 싶은 분", "해외 소싱이 막막해서 시작을 못 한 분", "재고 부담 없이 시작하고 싶은 분"],
        learn: ["해외 공급처를 찾고 첫 연락을 보내는 법", "통관 · 인증 · 표시사항을 한 번에 정리하는 법", "상세페이지와 첫 광고로 첫 주문을 받는 법", "재구매가 일어나는 브랜드 운영 루틴"],
        intro: "두고보는 문대표가 뉴질랜드에서 건강식품 브랜드를 직접 키우며 겪은 시행착오를 강의로 정리했어요.\n\n이 클래스는 ‘무엇을 팔지’보다 ‘어떻게 시작할지’에 집중해요. 강의를 따라 하면 첫 공급처 연락, 첫 상세페이지, 첫 광고까지 한 달 안에 끝낼 수 있게 설계했어요.",
        curriculum: [CH("시작하기 전에", [L("이 클래스로 얻게 될 것", 6, { preview: true, video: "S43tftq_ZT4" }), L("건기식 시장, 지금 들어가도 될까?", 14)]), CH("공급처 찾기", [L("뉴질랜드 제조사 리스트 만드는 법", 18), L("첫 연락 메일 템플릿", 12), L("샘플 받고 비교하는 법", 16)]), CH("판매 준비", [L("통관 · 인증 · 표시사항 정리", 22), L("상세페이지 구조 그대로 따라 하기", 25)]), CH("첫 주문 받기", [L("광고 3만 원으로 반응 보기", 19), L("재구매를 만드는 후기 관리", 15)])],
        faq: [["완전 초보도 들을 수 있나요?", "네. 사업자 등록 전 단계부터 차근차근 설명해요."], ["강의는 언제까지 볼 수 있나요?", "결제할 때 고른 수강권 기간(6개월 · 12개월) 동안 횟수 제한 없이 볼 수 있어요. 기간이 끝나면 재수강 할인가로 진도 그대로 다시 들을 수 있어요."], ["클래스를 들으면 수입이 보장되나요?", "수입은 보장하지 않아요. 시작에 필요한 방법과 준비 과정을 다루며, 실제 결과는 실행과 시장 조건에 따라 달라져요."]] }),
      P({ id: "v2", title: "AI로 그림 그리고 굿즈로 파는 법", sub: "그림 실력 없이도 AI로 캐릭터를 만들고 스티커 · 키링으로 판매해요", cat: "ai", iid: "choi", creator: "초이", price: 199000, sale: 139000, saleEnd: "2026-11-05", thumbText: "AI 그림으로\n굿즈 만들기", base: 680, createdAt: Date.parse("2026-10-18"),
        who: ["그림은 못 그리지만 굿즈를 만들어 보고 싶은 분", "인스타 · 아이디어스에서 부업을 시작하고 싶은 분"], learn: ["AI 그림 도구로 일관된 캐릭터 만들기", "인쇄용 파일 만들기 (스티커 · 키링)", "제작 업체 고르고 발주하는 법", "SNS로 첫 판매 만들기"],
        intro: "AI로 만든 캐릭터를 실제 상품으로 만들어 파는 전 과정을 VOD로 보여 드려요.",
        curriculum: [CH("AI 그림 기초", [L("오리엔테이션", 5, { preview: true, video: "UBuXWFtgavE" }), L("프롬프트 기본기", 17), L("캐릭터를 일관되게 만드는 법", 21)]), CH("굿즈 만들기", [L("인쇄용 파일 만들기", 19), L("제작 업체 비교 · 발주", 14)]), CH("판매하기", [L("상세페이지와 사진", 16), L("인스타로 첫 판매", 18)])] }),
      P({ id: "v3", title: "귤 하나로 월매출 2억, 농산물 온라인 판매 실전", sub: "산지직송 브랜드를 만들고 스마트스토어 · 자사몰로 파는 법", cat: "commerce", iid: "farmer", creator: "갓농부", price: 249000, sale: 179000, saleEnd: "2026-11-30", thumbText: "귤 하나로\n월매출 2억", base: 2105, createdAt: Date.parse("2026-07-20"),
        who: ["농산물 · 식품을 온라인으로 팔고 싶은 분", "스마트스토어 매출이 정체된 분"], learn: ["산지와 직접 계약하는 법", "제철 상품 기획 캘린더", "리뷰가 쌓이는 포장 · 배송", "자사몰로 재구매 만들기"],
        intro: "귤 단 하나로 월매출 2억을 만든 갓농부의 판매 노하우를 그대로 담았어요.",
        curriculum: [CH("시작", [L("제가 귤을 팔게 된 이유", 9, { preview: true, video: "2HwP51YQtpI" }), L("농산물 온라인 시장 구조", 15)]), CH("상품 만들기", [L("산지 계약 · 단가 협상", 20), L("제철 캘린더 만들기", 13)]), CH("판매 · 운영", [L("스마트스토어 세팅", 24), L("포장 · 배송 · CS", 18), L("자사몰로 재구매 만들기", 22)])] }),
      P({ id: "v4", title: "스마트스토어 상세페이지, 전환율 2배 만드는 구조", sub: "잘 팔리는 상세페이지의 순서와 문장을 그대로 따라 해요", cat: "marketing", iid: "logic", creator: "부알남", price: 179000, sale: 129000, saleEnd: "2026-11-10", thumbText: "상세페이지\n전환율 2배", base: 930, createdAt: Date.parse("2026-09-05"),
        who: ["유입은 있는데 구매가 안 일어나는 분", "상세페이지를 처음 만드는 분"], learn: ["구매 이유를 만드는 첫 화면", "리뷰 · 증거를 배치하는 순서", "모바일에서 읽히는 문장 쓰기"],
        intro: "부알남이 수백 개의 상세페이지를 고치며 찾은 ‘팔리는 순서’를 알려 드려요.",
        curriculum: [CH("구조 이해", [L("팔리는 상세페이지의 7단계", 12, { preview: true }), L("첫 화면 3초 법칙", 14)]), CH("실전 작성", [L("문장 템플릿 20개", 26), L("사진 · 영상 배치", 18)]), CH("개선", [L("데이터로 고치는 법", 16)])] }),
      P({ id: "v5", title: "챗GPT로 블로그 수익화, 하루 1시간 루틴", sub: "주제 잡기부터 글쓰기 · 애드센스 · 체험단까지", cat: "ai", iid: "choi", creator: "초이", price: 89000, sale: 59000, saleEnd: "", thumbText: "챗GPT로\n블로그 수익화", base: 1510, createdAt: Date.parse("2026-09-28"),
        who: ["블로그를 시작했지만 꾸준히 못 쓰는 분"], learn: ["돈이 되는 주제 고르기", "챗GPT로 초안 쓰고 다듬기", "애드센스 · 체험단 연결"], intro: "하루 1시간으로 블로그를 꾸준히 운영하는 루틴을 알려 드려요.",
        curriculum: [CH("준비", [L("수익 구조 이해하기", 10, { preview: true }), L("주제 고르기", 14)]), CH("글쓰기", [L("챗GPT 초안 프롬프트", 18), L("사람 냄새 나게 다듬기", 15)])] }),
      P({ id: "v6", title: "뉴질랜드 직구 소싱 A to Z", sub: "직구 상품 고르기 · 가격 정하기 · 배송 루트까지", cat: "biz", iid: "moon", creator: "문대표", price: 149000, sale: 99000, saleEnd: "", thumbText: "직구 소싱\nA to Z", base: 540, createdAt: Date.parse("2026-10-01"),
        who: ["해외 직구 판매를 시작하고 싶은 분"], learn: ["팔리는 직구 상품 찾기", "마진 계산표 만들기", "배송 · 관세 정리"], intro: "현지에서 직접 소싱하는 문대표의 루트를 공개해요.",
        curriculum: [CH("소싱", [L("상품 고르는 기준", 13, { preview: true }), L("현지 매장 · 도매처", 17)]), CH("판매", [L("마진 계산표", 12), L("배송 · 관세", 16)])] }),
      P({ id: "v7", title: "1인 무역, 처음 시작하는 분을 위한 무료 특강", sub: "무역이 처음인 분을 위한 40분 무료 특강", cat: "biz", iid: "moon", creator: "문대표", price: 0, sale: null, saleEnd: "", thumbText: "1인 무역\n무료 특강", base: 3820, accessDays: null, createdAt: Date.parse("2026-10-20"),
        who: ["무역이 처음인 분", "부업을 찾고 있는 분"], learn: ["1인 무역의 구조", "시작 전에 꼭 알아야 할 것 3가지"], intro: "가볍게 들어 보세요. 무료로 평생 볼 수 있어요. 수강하면 ‘1인 무역 시작 체크리스트’ 전자책을 선물로 드려요.",
        curriculum: [CH("무료 특강", [L("1인 무역이란", 18, { preview: true, video: "https://vimeo.com/1222272497" }), L("시작 전 체크리스트", 22, { video: "https://vimeo.com/1217038359?share=copy&fl=sv&fe=ci" })])] }),
      P({ id: "v8", title: "산지직송 브랜드 만들기: 이름 · 로고 · 패키지", sub: "농산물에 브랜드를 입혀 가격을 올리는 법", cat: "marketing", iid: "farmer", creator: "갓농부", price: 99000, sale: null, saleEnd: "", thumbText: "산지직송\n브랜드 만들기", base: 410, createdAt: Date.parse("2026-10-12"),
        who: ["농산물을 브랜드로 팔고 싶은 분"], learn: ["브랜드 이름 짓기", "패키지 디자인 의뢰하는 법"], intro: "같은 귤도 브랜드가 있으면 더 비싸게 팔려요.",
        curriculum: [CH("브랜드", [L("이름 짓기", 11, { preview: true }), L("로고 · 패키지", 19)])] }),
      seedSoon()
    ].concat(seedNew());
    products.forEach(ids); products.forEach(addLessonNotes);
    const members = [
      { id: "vm-demo", email: "vod@gmail.com", pw: "vod", name: "김OO", phone: "010-0000-1234", createdAt: Date.parse("2026-10-02T10:00:00"), marketing: true },
      { id: "vm-2", email: "lee@example.com", pw: "test1234", name: "이OO", phone: "010-0000-2222", createdAt: Date.parse("2026-10-08T11:00:00") },
      { id: "vm-3", email: "park@example.com", pw: "test1234", name: "박OO", phone: "010-0000-3333", createdAt: Date.parse("2026-10-15T09:00:00") }
    ];
    const O = (no, mid, pid, at, status, method) => { const p = products.find((x) => x.id === pid); const amt = p.sale != null ? p.sale : p.price; return { id: "vo-" + no, no: "DC" + no, mid, pid, title: p.title, list: p.price, amount: amt, method: method || "card", status: status || "paid", at: Date.parse(at), paidAt: status === "pending" ? null : Date.parse(at) }; };
    const orders = [O("261003001", "vm-demo", "v1", "2026-10-03T10:12:00"), O("261009002", "vm-2", "v3", "2026-10-09T21:30:00"), O("261012003", "vm-3", "v1", "2026-10-12T13:05:00"), O("261018004", "vm-2", "v2", "2026-10-18T19:40:00"), O("261021005", "vm-demo", "v7", "2026-10-21T08:00:00", "paid", "free"), O("261024006", "vm-3", "v4", "2026-10-24T15:22:00"), O("261026007", "vm-2", "v5", "2026-10-26T22:10:00", "pending", "bank")];
    const reviews = [
      { id: "vr1", pid: "v1", mid: "vm-2", name: "이OO", rating: 5, text: "공급처 연락 메일 템플릿 하나로 본전 뽑았어요. 실제로 답장 받았습니다!", at: Date.parse("2026-10-14T20:00:00") },
      { id: "vr2", pid: "v1", mid: "vm-3", name: "박OO", rating: 5, text: "통관 · 표시사항 정리 파트가 제일 좋았어요. 막막했던 부분이 한 번에 정리됐어요.", at: Date.parse("2026-10-20T09:30:00") },
      { id: "vr3", pid: "v3", mid: "vm-2", name: "이OO", rating: 5, text: "제철 캘린더 그대로 따라 하는 중이에요. 포장 팁도 바로 써먹었어요.", at: Date.parse("2026-10-16T18:00:00") },
      { id: "vr4", pid: "v2", mid: "vm-2", name: "이OO", rating: 4, text: "AI로 캐릭터 일관되게 만드는 법이 신기했어요. 발주 파트가 조금 더 길었으면!", at: Date.parse("2026-10-22T12:00:00") },
      { id: "vr5", pid: "v4", mid: "vm-3", name: "박OO", rating: 5, text: "첫 화면만 바꿨는데 구매가 늘었어요.", at: Date.parse("2026-10-26T10:00:00") }
    ];
    const v = { ver: 4, products, orders, members, reviews, banners: seedBanners(), pledges: seedPledges(), topics: TOPICS.slice(), topicVotes: { "해외 건기식 브랜드": 18, "쿠팡 로켓그로스": 14, "AI 그림 굿즈": 11, "틱톡샵 판매": 9, "산지직송 농산물": 8 },
      cats: CATS.map((c) => Object.assign({ on: true }, c, { subs: c.subs.map((x) => Object.assign({}, x)) })), likes: { "vm-demo": ["v3", "v9"] }, progress: { "vm-demo": { v1: { done: { "v1-l1-1": true, "v1-l1-2": true, "v1-l2-1": true }, last: "v1-l2-2" } } }, payouts: [], settings: { share: 70, bank: "", account: "", holder: "", payDays: 3, reviewPoint: 500 } };
    seedDemo(v);
    return v;
  }
  function ids(p) { (p.curriculum || []).forEach((c, ci) => { c.id = c.id || p.id + "-c" + (ci + 1); (c.lessons || []).forEach((l, li) => { l.id = l.id || p.id + "-l" + (ci + 1) + "-" + (li + 1); }); }); return p; }
  function addLessonNotes(p) { (p.curriculum || []).forEach((c) => (c.lessons || []).forEach((l) => { const x = V3L[l.id]; if (!x) return; Object.keys(x).forEach((k) => { if (!l[k] || (Array.isArray(l[k]) && !l[k].length)) l[k] = Array.isArray(x[k]) ? x[k].map((f) => Object.assign({}, f)) : x[k]; }); if (!Array.isArray(l.files)) l.files = []; })); return p; }
  function seedSoon() {
    return ids({ id: "v9", status: "soon", type: "vod", openAt: "2026-11-20", title: "틱톡샵으로 해외 판매 시작하기", sub: "계정 만들기부터 첫 주문 · 배송까지", cat: "commerce", iid: "choi", creator: "초이", price: 199000, sale: 149000, saleEnd: "2026-11-30", accessDays: 365, level: "입문", thumbText: "틱톡샵으로\n해외 판매", base: 0, likeBase: 27, createdAt: Date.parse("2026-10-25"),
      color: ["#1c1c1e", "#ff2d87"], hook: "11월 20일 오픈", tagline: "AI 굿즈 크리에이터", headline: "틱톡샵, 지금 시작하면\n먼저 자리 잡아요.", badges: ["NEW"], share: null, faq: [],
      who: ["해외 판매를 처음 시작하는 분"], learn: ["틱톡샵 계정 세팅", "첫 상품 올리기", "숏폼으로 첫 주문 받기"], intro: "오픈 알림을 받아 두면 할인가로 가장 먼저 들을 수 있어요.",
      curriculum: [CH("준비", [L("틱톡샵 구조", 10, { preview: true }), L("계정 세팅", 14)]), CH("판매", [L("상품 등록", 16), L("숏폼으로 판매하기", 20)])] });
  }
  function seedBanners() {
    return [
      { id: "vb1", eyebrow: "DOOGO CLASS", title: "배우고 싶은 직업,\n먼저 들어 보고 시작해요", sub: "무료 특강부터 VOD · 전자책 · LIVE까지 한곳에서", href: "#/vod/c/all", color: ["#fc1c49", "#fc1c49"], sticker: "따라 하면\n바로 쓰는\n실전 클래스", on: true },
      { id: "vb2", eyebrow: "BEST · 문대표", title: "재고 없이 0원으로\n해외 건기식 브랜드 런칭", sub: "지금 26% 할인 · 12개월 시청", pid: "v1", color: ["#232326", "#3a0f18"], on: true },
      { id: "vb6", eyebrow: "오프라인 · 20명 한정", title: "1인 무역 워크숍,\n현장에서 같이 시작해요", sub: "11월 22일(일) 서울 강남 · 얼리버드 20% 할인", pid: "v13", color: ["#0f2a4a", "#1c4f86"], on: true },
      // 2026-12-28 ‘2027 강사 공개 모집’ (운영은 일회성 작업 2026-12-29-recruit-2027-banner) — 누르면 지원서 화면 #/vod/recruit
      { id: "vb3", eyebrow: "TEACHER", title: "2027\n강사 공개 모집", sub: "지금 바로 지원하기", href: "#/vod/recruit", color: ["#c9f7b0", "#c9f7b0"], dark: true, sticker: "강사\n모집 중", art: "recruit", on: true },
      { id: "vb5", eyebrow: "무료 특강", title: "1인 무역,\n처음이라면 여기서", sub: "40분이면 구조가 보여요 · 평생 무료", pid: "v7", color: ["#7a7a80", "#5f5f66"], on: true }
    ];
  }
  function seedPledges() {
    const P = (id, pid, nick, text, at, up) => ({ id, pid, mid: "", nick, text, at: Date.parse(at), up: up || 0 });
    return [P("vp1", "v1", "부지런한 토리", "처음인데 저도 할 수 있을까요? 일단 첫 메일부터 보내 볼게요.", "2026-10-21T21:00:00", 3), P("vp2", "v1", "궁금한 호두", "퇴근하고 하루 30분씩, 한 달 안에 첫 공급처 연락까지 해 볼게요.", "2026-10-23T22:10:00", 5),
      P("vp3", "v3", "웃는 만두", "제철 캘린더 만들어서 다음 달에 첫 판매 도전!", "2026-10-22T08:30:00", 2), P("vp4", "v2", "설레는 밤", "AI 캐릭터로 스티커 10종 만들어서 올려 볼게요.", "2026-10-24T23:00:00", 4), P("vp5", "v7", "느긋한 귤", "무역이 뭔지 감 잡는 게 목표예요.", "2026-10-25T12:00:00", 1)];
  }
  // 예전 시안 데이터가 있으면 주문 · 회원은 그대로 두고 새 필드 · 새 상품만 채운다 (v1 → v2 → v3)
  function migrate(v) {
    if (v.ver !== 2 && v.ver !== 3) {
      v.products.forEach((p) => { const x = V2[p.id]; if (x) Object.keys(x).forEach((k) => { if (k === "color" || k === "badges" || p[k] == null || p[k] === "") p[k] = Array.isArray(x[k]) ? x[k].slice() : x[k]; }); });
      if (!v.products.some((p) => p.id === "v9")) v.products.push(seedSoon());
      if (!Array.isArray(v.pledges)) v.pledges = seedPledges();
      if (!Array.isArray(v.topics)) v.topics = TOPICS.slice();
      if (!v.topicVotes) v.topicVotes = {};
      if (!Array.isArray(v.payouts)) v.payouts = [];
    }
    v.products.forEach((p) => { p.type = p.type || "vod"; const x = V3[p.id]; if (x) Object.keys(x).forEach((k) => { if (p[k] == null || k === "badges") p[k] = Array.isArray(x[k]) ? x[k].map((y) => (typeof y === "object" ? Object.assign({}, y) : y)) : x[k]; }); addLessonNotes(p); });
    seedNew().forEach((p) => { if (!v.products.some((x) => x.id === p.id)) v.products.push(addLessonNotes(p)); });
    if (!v.likes["vm-demo"]) v.likes["vm-demo"] = [];
    v.settings.reviewPoint = v.settings.reviewPoint == null ? 500 : v.settings.reviewPoint;
    v.banners = seedBanners();
    seedDemo(v);
    v.ver = 4;
  }
  /* v8: 수강권 · 부가 상품 기본값 + 체험 데이터 (한 번만) */
  function seedV8(v) {
    const s = v.settings, P = (id) => v.products.find((x) => x.id === id), T = (at) => Date.parse(at), D = (n) => DB.date.addDays(today(), n);
    if (s.extendPct == null) s.extendPct = 50;
    if (s.addonShare == null) s.addonShare = 80;
    s.coach = s.coach || { n: 5, days: 180, price: 150000 };
    s.tea = s.tea || { min: 60, price: 99000, mode: "online" };
    const OLD = "구매일로부터 12개월 동안 횟수 제한 없이 볼 수 있어요.", NEW = "결제할 때 고른 수강권 기간(6개월 · 12개월) 동안 횟수 제한 없이 볼 수 있어요. 기간이 끝나면 재수강 할인가로 진도 그대로 다시 들을 수 있어요.";
    v.products.forEach((p) => (p.faq || []).forEach((f) => { if (Array.isArray(f) && f[1] === OLD) f[1] = NEW; else if (f && f.a === OLD) f.a = NEW; }));
    const has = (no) => v.orders.some((o) => o.no === no), push = (o) => { if (!has(o.no)) v.orders.push(o); };
    const o1 = v.orders.find((o) => o.no === "DC261003001"); if (o1 && !o1.days) { o1.kind = "course"; o1.days = 365; }
    // 체험 계정: 문대표 VOD에 1:1 코칭권 5회 (1회 사용)
    if (P("v1")) push({ id: "vo-261003101", no: "DC261003101", grp: "DC261003001", kind: "coach", mid: "vm-demo", pid: "v1", title: P("v1").title, coach: { n: 5, days: 180, price: 150000, used: 1, qs: [] }, list: 150000, sale: 150000, amount: 150000, method: "card", share: 80, status: "paid", at: T("2026-10-03T10:12:00"), paidAt: T("2026-10-03T10:12:00") });
    // 체험 계정: 6개월(180일) 수강권이 끝난 강의 1개 → 재수강 할인 체험 (예전엔 1년 연장권 체험)
    if (P("v6") && !has("DC260320013")) {
      push({ id: "vo-260320013", no: "DC260320013", kind: "course", days: 180, mid: "vm-demo", pid: "v6", title: P("v6").title, list: Number(P("v6").price) || 0, sale: Number(P("v6").sale) || Number(P("v6").price) || 0, amount: Number(P("v6").sale) || Number(P("v6").price) || 0, method: "card", share: 70, status: "paid", at: T("2026-03-20T20:10:00"), paidAt: T("2026-03-20T20:10:00") });
      const lz = lessons(P("v6")), done = {}; lz.slice(0, Math.max(1, Math.floor(lz.length / 2))).forEach((l) => { done[l.id] = true; });
      v.progress["vm-demo"] = v.progress["vm-demo"] || {}; v.progress["vm-demo"].v6 = { done, last: (lz[Math.floor(lz.length / 2)] || lz[0] || {}).id || "" };
    }
    // TEA TIME: 체험 계정은 일정 확정 · 박OO 님은 확정 대기 (문대표 강사센터 ‘TEA TIME 신청’에 보여요)
    if (P("v1")) {
      push({ id: "vo-261020102", no: "DC261020102", kind: "tea", mid: "vm-demo", pid: "v1", title: P("v1").title, tea: { min: 60, d1: D(4), d2: D(6), slot: "오후 (14~17시)", mode: "online", topic: "스마트스토어에 해외 소싱 상품을 추가해도 될지, 첫 발주 수량을 상담받고 싶어요.", st: "ok", when: D(5) + "T15:00", where: "Zoom (링크는 하루 전 문자로)" }, list: 99000, sale: 99000, amount: 99000, method: "kakao", share: 80, status: "paid", at: T("2026-10-20T13:00:00"), paidAt: T("2026-10-20T13:00:00") });
      push({ id: "vo-261026103", no: "DC261026103", kind: "tea", mid: "vm-3", pid: "v1", title: P("v1").title, tea: { min: 60, d1: D(3), d2: D(8), slot: "저녁 (19~21시)", mode: "online", topic: "첫 수입 통관에서 막혀서, 서류를 직접 보여 드리고 상담받고 싶어요.", st: "req" }, list: 99000, sale: 99000, amount: 99000, method: "card", share: 80, status: "paid", at: T("2026-10-26T21:40:00"), paidAt: T("2026-10-26T21:40:00") });
      // 박OO 님: 코칭권 5회 + 답변을 기다리는 코칭 질문 1개 (두잉고 VOD 수강생 기록에 남겨요)
      if (!has("DC261013104")) {
        const qid = "q-coach-demo";
        push({ id: "vo-261013104", no: "DC261013104", kind: "coach", mid: "vm-3", pid: "v1", title: P("v1").title, coach: { n: 5, days: 180, price: 150000, used: 1, qs: [qid] }, list: 150000, sale: 150000, amount: 150000, method: "card", share: 80, status: "paid", at: T("2026-10-13T09:00:00"), paidAt: T("2026-10-13T09:00:00") });
        try {
          const m3 = v.members.find((x) => x.id === "vm-3"), st = m3 && DB.data && Array.isArray(DB.data.students) ? dgStudent(m3, "moon") : null;
          if (st) { const pg = DB.progress(st.id); if (!pg.questions.some((q) => q.id === qid)) { pg.questions.push({ id: qid, coach: true, category: "강의 내용 질문", title: "공급처에 첫 샘플을 요청할 때 단가도 같이 물어봐도 될까요?", body: "3강에서 알려 주신 메일 템플릿으로 공급처 두 곳에 연락하려고 해요. 샘플 요청 메일에 대량 구매 단가까지 같이 물어보면 실례일까요? 아니면 샘플을 받고 나서 따로 물어보는 게 좋을까요?", images: [], at: T("2026-10-27T22:15:00"), answer: "", answeredAt: 0 }); DB.saveProgress(st.id, pg); } }
        } catch (e) { /* 두잉고 데이터가 아직 없으면 건너뛰어요 */ }
      }
    }
  }
  const WHO_ADD = {
    v1: ["[초급자] 월 100~300만 원 부업 매출을 만들고 싶은 분", "[중급자] 스마트스토어를 건기식 브랜드로 키우고 싶은 분"],
    v2: ["[입문] 그림 실력 없이 내 캐릭터를 만들고 싶은 분", "작은 금액으로 굿즈 판매를 테스트해 보고 싶은 분"],
    v3: ["[중급자] 월 300~2,000만 원 이상 매출을 노리는 분", "제철 상품으로 재구매 손님을 만들고 싶은 분"],
    v4: ["[초급자] 상세페이지를 처음 직접 만드는 분", "광고비를 써도 전환이 안 나와서 답답한 분"],
    v5: ["[하루 1시간] 퇴근 후 짧게 부업을 시작하고 싶은 분", "[초급자] 애드센스 · 체험단으로 첫 수익을 내 보고 싶은 분", "글쓰기가 막막해서 챗GPT 활용법이 궁금한 분"],
    v6: ["[입문] 해외 직구 판매가 처음인 분", "마진이 남는 상품을 숫자로 고르고 싶은 분"],
    v8: ["[입문] 내 농산물에 이름과 로고를 붙이고 싶은 분", "포장 하나로 단가를 올리고 싶은 분"]
  };
  const MAT = {
    "v1-l1-1": [["[1주차] 건기식 브랜드 수익 구조와 전체 로드맵.pdf", "v1-roadmap.pdf", 318], ["4주 실행 계획표.pdf", "v1-plan.pdf", 184]],
    "v1-l2-2": [["공급처 첫 연락 메일 템플릿.pdf", "v1-mail.pdf", 238]],
    "v1-l3-1": [["통관 · 표시사항 정리표.pdf", "v1-customs.pdf", 240]],
    "v2-l1-3": [["AI 캐릭터 일관성 프롬프트 시트.pdf", "v2-prompt.pdf", 249]],
    "v3-l2-2": [["제철 판매 캘린더 (12개월).pdf", "v3-calendar.pdf", 190]],
    "v4-l1-1": [["팔리는 상세페이지 7단계 체크리스트.pdf", "v4-checklist.pdf", 217]],
    "v5-l1-2": [["블로그 주제 고르기 워크시트.pdf", "v5-topic.pdf", 208]],
    "v5-l2-1": [["챗GPT 초안 프롬프트 10선.pdf", "v5-prompts.pdf", 213]],
    "v6-l2-1": [["직구 마진 계산표.pdf", "v6-margin.pdf", 198]],
    "v7-l1-2": [["1인 무역 시작 전 체크리스트.pdf", "v7-check.pdf", 163]],
    "v8-l1-1": [["브랜드 네이밍 워크시트.pdf", "v8-naming.pdf", 172]]
  };
  function seedMat(v) { v.products.forEach((p) => (p.curriculum || []).forEach((c) => (c.lessons || []).forEach((l) => { const add = MAT[l.id]; if (!add) return; l.files = (l.files || []).filter((f) => f.url); add.forEach((x) => { const url = "assets/files/" + x[1]; if (!l.files.some((f) => f.url === url)) l.files.push({ name: x[0], url, size: x[2] }); }); }))); }
  function seedV9(v) { seedMat(v); v.products.forEach((p) => { const add = WHO_ADD[p.id]; if (!add) return; p.who = Array.isArray(p.who) ? p.who : []; if (p.who.length >= 4) return; add.forEach((x) => { if (p.who.indexOf(x) < 0) p.who.push(x); }); }); }
  /* v10: 이미지 배너 견본 한 장 (PC · 모바일 이미지를 따로) — 마스터 › VOD 전시 · 쿠폰 · 설정 › 첫 화면 배너에서 끄거나 바꿔요 */
  const TILES = [["all", "전체", "#/vod/c/all"], ["vod", "VOD 강의", "#/vod/c/all?tab=vod"], ["biz", "부업·창업", "#/vod/c/biz"], ["commerce", "쇼핑몰·커머스", "#/vod/c/commerce"], ["marketing", "마케팅·브랜딩", "#/vod/c/marketing"], ["ai", "AI·콘텐츠", "#/vod/c/ai"],
    ["money", "재테크", "#/vod/c/money"], ["self", "자기개발", "#/vod/c/self"], ["ebook", "전자책", "#/vod/c/all?tab=ebook"], ["live", "LIVE·오프라인", "#/vod/c/all?tab=premium"], ["free", "무료 강의", "#/vod/c/all?tab=free"], ["soon", "오픈 예정", "#/vod/c/soon", "NEW"]];
  // (2026-12-13) 커리어 · 자기계발(career) 아이콘 자리는 자기개발(self) — 분야를 꺼서 꺼진 분야로 가는 아이콘을 두지 않아요 (seedV26 · 일회성 작업 career-off 와 같은 자리)
  const tileImg = (k) => "assets/vod/cat/" + k + ".webp";
  const tileRow = (t) => ({ id: "vt-" + t[0], key: t[0], label: t[1], href: t[2], img: tileImg(t[0]), badge: t[3] || "", on: true });
  // 2027-01-02 8개 대분류: 첫 화면 바로가기 = 대분류 8개(shared/cats.js groupTiles) — 없으면(예전 시험 화면) 예전 12개
  //  2027-01-02 실사 리브랜딩: 세부 분야 전부(shared/cats.js catTiles) — 강의 있는 분야가 앞(homeTiles)
  const seedTiles = () => (window.DC_CATS && window.DC_CATS.catTiles ? window.DC_CATS.catTiles() : window.DC_CATS && window.DC_CATS.groupTiles ? window.DC_CATS.groupTiles() : TILES.map(tileRow));
  function seedV10(v) { if (!Array.isArray(v.tiles)) v.tiles = seedTiles(); if (!Array.isArray(v.banners) || v.banners.some((b) => b.id === "vb-img1")) return; v.banners.splice(Math.min(1, v.banners.length), 0, { id: "vb-img1", kind: "img", pc: "assets/vod/banner-class-pc.jpg", m: "assets/vod/banner-class-m.jpg", alt: "두잉고 VOD 강의실 — 영상 보면서 적고, 자료는 바로 받기", href: "#/vod/about", pid: "", newTab: false, fit: "cover", bg: "#141418", from: "", to: "", on: true }); }
  /* v11: 전자책 · 수강 선물 PDF (비어 있던 파일만 채워요 — 마스터가 올린 파일은 그대로) */
  function seedV11(v) {
    const F = { v10: "assets/files/v10-ebook.pdf", v11: "assets/files/v11-ebook.pdf" };
    v.products.forEach((p) => { if (F[p.id] && !p.file) p.file = F[p.id]; if (p.id === "v7") (p.gifts || []).forEach((g, i) => { if (!g.file && i === 0) g.file = "assets/files/v7-gift.pdf"; }); });
  }

  /* v12: 가입 쿠폰 5,000원(30일) · 상세페이지에서 받는 쿠폰 · 두잉고 무료 LIVE를 스토어 상품으로 · 강의 소개 글(고민 → 해결) */
  const PITCH = {
    v1: { pains: ["해외 건기식, 팔고는 싶은데 공급처는 어디서 찾지?", "통관 · 인증 서류만 보면 머리가 하얘진다.", "재고를 쌓아 두고 시작했다가 망하면 어떡하지?"],
      pitch: "그런 분들을 위해 뉴질랜드 현지에서 건기식 브랜드를 직접 운영하는 문대표가, 재고 없이 0원으로 첫 브랜드를 런칭하는 전 과정을 공개합니다! 현지 제조사 리스트 만들기 · 첫 연락 메일 · 샘플 요청부터 수입식품 영업등록 · 통관 · 표시사항, 상세페이지와 광고 3만 원 테스트까지. 감으로 하는 소싱이 아니라, 숫자로 마진을 계산하고 서류는 체크리스트로 끝내는 실전 순서를 그대로 따라 하게 됩니다. 여기에 공급처 연락 메일 템플릿 · 통관 서류 체크리스트 · 마진 계산표까지 BONUS 자료로 싹 다 드려요! 이제 혼자 검색하며 헤매지 말고, 첫 공급처 연락부터 첫 주문까지 한 번에 끝내 보세요 :)",
      tags: ["해외소싱", "건기식브랜드", "재고없이", "통관", "스마트스토어"] },
    v2: { pains: ["그림을 못 그리는데 굿즈를 만들 수 있을까?", "AI로 그리면 캐릭터가 매번 달라져서 못 쓰겠다.", "만들어도 어디서 어떻게 팔아야 할지 모르겠다."],
      pitch: "그런 분들을 위해 그림 실력 없이 AI로 나만의 캐릭터를 만들고 스티커 · 키링으로 실제 판매까지 가는 과정을 공개합니다! 캐릭터를 매번 똑같이 뽑는 프롬프트, 인쇄 업체에 바로 보내는 파일 만들기, 소량 제작 단가 비교, 스마트스토어 · 아이디어스 · 플리마켓 판매까지. 예쁜 그림을 만드는 수업이 아니라 팔리는 굿즈를 만드는 수업이에요. 캐릭터 프롬프트 모음 · 인쇄용 템플릿까지 BONUS로 드려요! 작게 만들어 보고 반응을 확인하는 가장 빠른 방법, 지금 시작해 보세요 :)",
      tags: ["AI굿즈", "캐릭터", "스티커", "부업"] },
    v3: { pains: ["농산물은 어디서 사 와야 남는 장사가 될까?", "제철이 지나면 매출이 뚝 떨어진다.", "배송 클레임 하나에 하루 매출이 날아간다."],
      pitch: "그런 분들을 위해 귤 하나로 시작해 월매출 2억을 만든 갓농부가, 산지 계약부터 스마트스토어 · 자사몰 판매까지 실제로 쓰는 방법을 전부 공개합니다! 좋은 산지를 고르는 기준과 계약 방법, 1년 매출을 이어 가는 제철 캘린더, 가격 정하기와 마진 계산, 포장 · 배송 클레임을 줄이는 체크리스트까지. 감으로 파는 농산물이 아니라 숫자와 계절로 파는 시스템을 직접 만들게 됩니다. 산지 계약서 양식 · 제철 캘린더 · 클레임 응대 문장까지 BONUS로 싹 다 드려요! 한 철 장사가 아니라 1년 내내 팔리는 산지직송 브랜드를 만들어 보세요 :)",
      tags: ["산지직송", "농산물판매", "스마트스토어", "자사몰"] },
    v4: { pains: ["광고비는 쓰는데 상세페이지에서 다 나가 버린다.", "뭘 고쳐야 전환율이 오르는지 모르겠다.", "디자인을 맡겨도 팔리는 페이지는 안 나온다."],
      pitch: "그런 분들을 위해 상세페이지를 직접 고쳐 전환율을 올려 온 부알남이, 잘 팔리는 상세페이지의 7단계 순서와 문장을 그대로 공개합니다! 첫 화면 3초 안에 사는 이유를 보여 주는 법, 고민 → 해결 → 증거 → 혜택으로 이어지는 구성, 후기 · 비교표 배치, 휴대폰에서 읽히는 문장 길이까지. 예쁜 페이지가 아니라 팔리는 페이지를 만드는 기준을 실제로 고친 전후 사례로 보여 드려요. 상세페이지 구성안 템플릿 · 첫 화면 문장 공식까지 BONUS로 드려요! 이제 감으로 고치지 말고, 순서대로 고쳐서 전환율을 확인해 보세요 :)",
      tags: ["상세페이지", "전환율", "스마트스토어", "카피라이팅"] },
    v5: { pains: ["블로그를 해야 한다는데 무슨 글을 써야 할지 모르겠다.", "챗GPT로 쓰면 티가 나서 오히려 노출이 안 된다.", "꾸준히 썼는데 돈이 되는 건 하나도 없다."],
      pitch: "그런 분들을 위해 챗GPT로 하루 1시간 블로그를 운영하는 루틴을, 주제 고르기부터 수익화까지 매일 쓰는 방법 그대로 공개합니다! 돈이 되는 주제를 고르는 기준, 챗GPT로 초안을 뽑고 사람 냄새 나게 다듬는 법, 검색에 걸리는 제목과 구성, 애드센스 · 체험단 · 제휴 링크 연결까지. 글을 많이 쓰는 수업이 아니라 1시간 안에 한 편을 끝내는 루틴을 만드는 수업이에요. 프롬프트 모음 · 주제 캘린더까지 BONUS로 드려요! 오늘부터 하루 1시간, 쌓이는 블로그를 만들어 보세요 :)",
      tags: ["챗GPT", "블로그수익화", "애드센스", "부업"] },
    v6: { pains: ["직구 판매, 어떤 상품을 골라야 할까?", "가격을 얼마로 정해야 남는지 계산이 안 된다.", "배송이 오래 걸려서 클레임이 걱정된다."],
      pitch: "그런 분들을 위해 뉴질랜드 현지에서 직접 상품을 고르는 문대표가, 직구 소싱의 A부터 Z까지 숫자로 보여 드립니다! 잘 팔리는 현지 상품 고르는 기준, 환율 · 배송비 · 수수료까지 넣은 가격 계산, 배송 루트별 장단점과 클레임을 줄이는 안내 문구까지. 감으로 고르는 직구가 아니라 남는 상품만 고르는 방법을 배우게 됩니다. 마진 계산표 · 배송 안내 문구 템플릿까지 BONUS로 드려요! 첫 직구 상품, 이 강의로 정해 보세요 :)",
      tags: ["직구", "해외소싱", "마진계산"] },
    v7: { pains: ["무역은 큰 회사만 하는 거 아닌가?", "영어도 못하는데 해외 공급처랑 연락할 수 있을까?", "시작하려면 돈이 얼마나 필요한지 모르겠다."],
      pitch: "그런 분들을 위해 혼자서 해외 브랜드를 들여와 팔고 있는 문대표가, 1인 무역의 전체 흐름을 40분 안에 정리해 드립니다! 상품 찾기 → 공급처 연락 → 통관 → 판매까지 한 장의 지도로 보고, 처음 시작할 때 꼭 피해야 할 실수 3가지도 알려 드려요. 무료지만 끝까지 들으면 내가 무엇부터 해야 하는지 분명해집니다 :)",
      tags: ["1인무역", "무료특강", "해외소싱"] },
    v8: { pains: ["농산물은 결국 가격 싸움 아닌가?", "브랜드를 만들려면 돈이 많이 들 것 같다.", "이름 · 로고 · 포장, 무엇부터 해야 할지 모르겠다."],
      pitch: "그런 분들을 위해 산지직송 브랜드로 가격을 올려 온 갓농부가, 큰돈 들이지 않고 이름 · 로고 · 패키지를 만드는 방법을 공개합니다! 기억에 남는 브랜드 이름 짓기, 무료 툴로 로고 만들기, 상자 하나로 달라지는 언박싱, 생산자 이야기를 상세페이지에 녹이는 법까지. 같은 귤도 ‘누가 보내는지’가 보이면 더 비싸게 팔려요. 네이밍 워크시트 · 패키지 업체 리스트까지 BONUS로 드려요 :)",
      tags: ["브랜딩", "산지직송", "패키지"] },
    "fl-logic": { pains: ["상세페이지 첫 화면에 뭘 넣어야 할지 모르겠다.", "광고는 나가는데 구매 버튼까지 안 내려온다."],
      pitch: "부알남이 Zoom으로 상세페이지 첫 화면을 같이 보며, 3초 안에 사는 이유를 보여 주는 공식을 알려 드립니다. 끝까지 남아 질문하면 내 상세페이지 첫 화면도 바로 봐 드려요. 신청자 전용 선물 자료와 사전 질문은 무료강의 안내 페이지에서 받을 수 있어요 :)",
      tags: ["무료LIVE", "상세페이지"] },
    "fl-farmer": { pains: ["농산물 온라인 판매, 첫 박스는 어떻게 팔지?", "산지에서 바로 보내도 괜찮을까?"],
      pitch: "갓농부가 Zoom으로 귤 한 박스를 온라인에서 처음 팔기까지의 순서를 실시간으로 알려 드립니다. 산지 고르기, 첫 판매 채널, 배송 클레임 줄이는 법까지 질문도 바로 받아요. 신청자 전용 선물 자료는 무료강의 안내 페이지에서 받을 수 있어요 :)",
      tags: ["무료LIVE", "농산물판매"] }
  };
  const FREE_LIVE = [
    { id: "fl-logic", iid: "logic", creator: "부알남", title: "부알남 무료 LIVE: 상세페이지 첫 화면 3초 공식", sub: "Zoom으로 같이 보며 첫 화면부터 고쳐요 · 누구나 무료", thumbText: "상세페이지\n첫 화면 3초", tagline: "상세페이지 전환율 코치", acc: "#ff9f1a", cat: "marketing",
      learn: ["첫 화면 3초 안에 사는 이유 보여 주기", "구매 버튼까지 내려오게 만드는 순서", "내 상세페이지 바로 점검"], who: ["상세페이지를 처음 만드는 분", "광고는 나가는데 구매가 안 되는 분"] },
    { id: "fl-farmer", iid: "farmer", creator: "갓농부", title: "갓농부 무료 LIVE: 귤 한 박스로 시작하는 농산물 판매", sub: "산지 고르기부터 첫 판매 채널까지 · 누구나 무료", thumbText: "농산물 판매\n첫 박스 팔기", tagline: "산지직송 브랜드 대표", acc: "#3fb6ff", cat: "commerce",
      learn: ["좋은 산지 고르는 기준", "첫 판매 채널 정하기", "배송 클레임 줄이는 법"], who: ["농산물 온라인 판매가 처음인 분", "산지직송 브랜드를 꿈꾸는 분"] }
    // 2027-01-01 가상 강사(스토어 전용 이름) 무료 LIVE 는 뺐어요 — 운영 데이터는 일회성 작업 2027-01-01-choi-store-clean 이 지워요
  ];
  function seedV12(v) {
    const w = (v.coupons = v.coupons || []).find((c) => c.id === "cp-welcome");
    if (w) Object.assign(w, { name: "신규 가입 5,000원 할인", kind: "won", value: 5000, max: 0, min: 0, days: 30, endAt: "", types: [], auto: "signup" });
    if (!v.coupons.some((c) => c.id === "cp-dl-vod")) v.coupons.push({ id: "cp-dl-vod", code: "", name: "VOD 클래스 1만 원 할인", kind: "won", value: 10000, max: 0, min: 100000, days: 14, endAt: "", types: ["vod"], auto: "", dl: true, on: true });
    if (!v.coupons.some((c) => c.id === "cp-dl-first")) v.coupons.push({ id: "cp-dl-first", code: "", name: "두고클래스 첫 구매 3,000원 할인", kind: "won", value: 3000, max: 0, min: 30000, days: 30, endAt: "", types: [], auto: "", dl: true, on: true });
    FREE_LIVE.forEach((x, i) => {
      if (v.products.some((p) => p.id === x.id)) return;
      v.products.push({ id: x.id, type: "live", status: "on", title: x.title, sub: x.sub, cat: x.cat, iid: x.iid, creator: x.creator, price: 0, sale: null, saleEnd: "", eventAt: "", eventMin: 90, seats: "", link: "", replayDays: "", base: 0, createdAt: now(), share: null, accessDays: null, level: "입문", faq: [], fromFree: x.iid,
        color: ["#1c1c1e", x.acc], hook: "LIVE 무료 특강", tagline: x.tagline, thumbText: x.thumbText, headline: x.sub, likeBase: 12 + i * 5, badges: ["NEW"], learn: x.learn, who: x.who,
        intro: x.creator + " 강사님과 Zoom에서 실시간으로 만나는 무료 LIVE예요. 신청하면 마이페이지 › LIVE · 오프라인에서 입장 안내를 볼 수 있어요.",
        curriculum: [{ id: x.id + "-c1", title: "LIVE 진행 순서", lessons: [{ id: x.id + "-l1", title: "오프닝 · 오늘 배울 것", min: 10 }, { id: x.id + "-l2", title: "핵심 강의", min: 50 }, { id: x.id + "-l3", title: "실시간 Q&A", min: 30 }] }] });
    });
    v.products.forEach((p) => { const x = PITCH[p.id]; if (!x) return; if (!(p.pains || []).length) p.pains = x.pains.slice(); if (!p.pitch) p.pitch = x.pitch; if (!(p.tags || []).length) p.tags = x.tags.slice(); });
  }
  function seedV13(v) {
    const p = v.products.find((x) => x.id === "v7"); if (!p) return;
    const lz = []; (p.curriculum || []).forEach((c) => (c.lessons || []).forEach((l) => lz.push(l)));
    const set = (l, url) => { if (l && (!l.video || l.video === "S43tftq_ZT4" || /youtu/.test(l.video))) l.video = url; };
    set(lz[0], "https://vimeo.com/1222272497"); set(lz[1], "https://vimeo.com/1217038359?share=copy&fl=sv&fe=ci");
  }
  /* v14: LIVE · 오프라인 = 카카오톡 오픈채팅방으로 모으고, 강의 날 오픈채팅방에 유튜브 라이브 링크를 올려 진행 (Zoom 은 고를 때만) */
  function seedV14(v) {
    v.products.forEach((p) => {
      if (p.type !== "live" && p.type !== "offline") return;
      if (p.type === "live" && !p.via) p.via = "youtube";
      if (p.kakao == null) p.kakao = "https://open.kakao.com/";
      if (p.type === "live" && p.ytLive == null) p.ytLive = "https://www.youtube.com/";
      ["hook", "intro", "pitch", "sub"].forEach((k) => { if (typeof p[k] === "string" && /Zoom/.test(p[k]) && p.via !== "zoom") p[k] = p[k].replace(/실시간 Zoom 실습/g, "유튜브 LIVE 실습").replace(/Zoom에서 실시간으로/g, "유튜브 라이브로 실시간").replace(/Zoom으로/g, "유튜브 라이브로"); });
    });
  }
  /* v15: 판매 영역 기본값(VOD · 전자책만) + 저장된 홈 섹션 순서에 새 섹션(학습 시스템 · 분야별 · 새로 올라온) 자리 잡기 */
  function seedV15(v) {
    if (!v.biz) v.biz = { ebook: true, live: false, free: false };
    if (Array.isArray(v.homeRails) && v.homeRails.length) {
      const has = (k) => v.homeRails.some((x) => x.k === k), at = (k) => v.homeRails.findIndex((x) => x.k === k);
      if (!has("why")) v.homeRails.splice(at("best") + 1, 0, { k: "why", on: true });
      if (!has("cat")) v.homeRails.splice(Math.max(at("ebook"), at("why")) + 1, 0, { k: "cat", on: true });
      if (!has("new")) v.homeRails.splice(at("cat") + 1, 0, { k: "new", on: true });
    }
  }
  /* v16: 시안 체험 계정 vod@gmail.com / vod · 정산 기본 강사 5 : 플랫폼 5 (광고비도 5 : 5) · 강사별 정산 비율 */
  function seedV16(v) {
    const dm = v.members.find((x) => x.id === "vm-demo");
    if (dm && dm.email === "vod@doinggo.kr") { dm.email = "vod@gmail.com"; dm.pw = "vod"; }
    Object.assign(v.settings, { share: 50, addonShare: 50, adSplit: 50 });
    v.insRates = v.insRates || {};
    const ids = {}; v.products.forEach((p) => { if (p.iid) ids[p.iid] = 1; });
    Object.keys(ids).forEach((iid) => { if (!v.insRates[iid]) v.insRates[iid] = { vod: 50, addon: 50, ad: 50, memo: "기본 계약 · 강사 5 : 플랫폼 5 (촬영 · 편집 · 스튜디오 · 장비 · 운영은 플랫폼이 맡아요)", at: now(), by: "마스터", hist: [] }; });
    // 아직 정산 확정 전인 주문은 새 기본 비율로 다시 계산 (확정된 명세서는 그대로)
    const frozen = {}; (v.payouts || []).forEach((x) => ((x.snap && x.snap.ids) || []).forEach((id) => { frozen[id] = 1; }));
    v.orders.forEach((o) => { if (!frozen[o.id] && o.share != null) o.share = 50; });
    v.adSpend = v.adSpend || [];
    if (!v.adSpend.length) { const d0 = new Date(); d0.setDate(1); d0.setMonth(d0.getMonth() - 1); v.adSpend.push({ id: "ad-demo1", iid: "moon", pid: "v1", ym: d0.getFullYear() + "-" + String(d0.getMonth() + 1).padStart(2, "0"), amount: 400000, memo: "메타(인스타그램) 광고 · 해외 건기식 브랜드", at: now() }); }
  }
  /* v17: 무료 LIVE → 얼리버드 (상품은 둘 · 운영은 하나) · 판매 영역 ‘무료 LIVE’(기본 꺼짐 → 스토어는 지금 그대로) · 홈 섹션 ‘무료 LIVE’ · ‘얼리버드 할인중’
   * 시안 데이터: 문대표 11/17 무료 LIVE → VOD, 갓농부 어제 끝난 무료 LIVE → 얼리버드 진행 중, 부알남 · 갓농부 다음 회차 → 각자 VOD */
  function seedV17(v) {
    v.biz = Object.assign({ ebook: true, live: false, free: false }, v.biz || {}); if (v.biz.flive == null) v.biz.flive = false;
    if (Array.isArray(v.homeRails) && v.homeRails.length) {
      const at = (k) => v.homeRails.findIndex((x) => x.k === k);
      ["eb", "flive"].forEach((k) => { if (at(k) < 0) v.homeRails.splice(at("new") >= 0 ? at("new") + 1 : v.homeRails.length, 0, { k, on: true }); });
    }
    const P = (id) => v.products.find((p) => p.id === id), D = (n) => DB.date.addDays(today(), n), T = (x) => Date.parse(x);
    const link = (id, next, ebPrice, ebDays) => { const p = P(id); if (p && p.next == null) Object.assign(p, { next, ebPrice, ebDays, gate: false }); };
    link("fl-logic", "v4", 99000, 3); link("fl-farmer", "v3", 149000, 3);
    const mk = (o) => { if (P(o.id)) return; v.products.push(Object.assign({ type: "live", status: "on", price: 0, sale: null, saleEnd: "", eventMin: 90, seats: "", link: "", replayDays: "", base: 0, createdAt: now(), share: null, accessDays: null, level: "입문", faq: [], badges: ["NEW"], likeBase: 20, via: "youtube", kakao: "https://open.kakao.com/", ytLive: "https://www.youtube.com/", hook: "LIVE 무료 특강", gate: false,
      curriculum: [{ id: o.id + "-c1", title: "LIVE 진행 순서", lessons: [{ id: o.id + "-l1", title: "오프닝 · 오늘 배울 것", min: 10 }, { id: o.id + "-l2", title: "핵심 강의", min: 60 }, { id: o.id + "-l3", title: "실시간 Q&A · LIVE 참여자 혜택 안내", min: 20 }] }] }, o)); };
    mk({ id: "fl-moon", cat: "commerce", iid: "moon", creator: "문대표", title: "문대표 무료 LIVE: 마진 50%, 경쟁 X 내 해외 건기식 브랜드 만들기", sub: "11월 17일(화) 저녁 7시 30분 · 유튜브 LIVE · 누구나 무료", eventAt: "2026-11-17T19:30",
      color: ["#0b2a5b", "#3fb6ff"], thumbText: "해외 건기식\n브랜드 만들기", tagline: "뉴질랜드 건기식 브랜드 대표", headline: "마진 50%, 경쟁 없이\n내 건기식 브랜드 시작하기", likeBase: 31,
      next: "v1", ebPrice: 249000, ebDays: 3,
      learn: ["경쟁 없는 해외 건기식 상품 고르는 기준", "재고 없이 첫 브랜드를 시작하는 순서", "LIVE 참여자만 받는 얼리버드 혜택"], who: ["회사 다니면서 내 브랜드를 갖고 싶은 분", "해외 소싱이 처음인 분"],
      pains: ["건기식은 경쟁이 너무 세지 않을까?", "재고 쌓일까 봐 시작을 못 하겠다."], tags: ["무료LIVE", "해외건기식", "1인브랜드"],
      pitch: "문대표가 유튜브 LIVE로 뉴질랜드 건기식 브랜드를 직접 키운 순서를 그대로 보여 드려요. 신청하면 오픈채팅방이 열리고, 강의 날 오픈채팅방에 LIVE 링크를 올려 드려요. 끝까지 함께한 분께는 LIVE가 끝난 뒤 얼리버드 혜택이 열려요 :)",
      intro: "문대표 강사님과 유튜브 LIVE로 실시간으로 만나는 무료 특강이에요. 신청하면 카카오톡 오픈채팅방 입장 버튼이 열리고, 강의 날 오픈채팅방에 LIVE 링크를 올려 드려요." });
    mk({ id: "fl-farmer-0", cat: "commerce", iid: "farmer", creator: "갓농부", title: "갓농부 무료 LIVE: 제철 귤, 산지에서 바로 파는 첫걸음", sub: "지난 회차 · 유튜브 LIVE · 누구나 무료", eventAt: D(-1) + "T19:30", badges: [],
      color: ["#1c1c1e", "#ff9f1a"], thumbText: "제철 귤\n산지에서 팔기", tagline: "산지직송 브랜드 대표", headline: "귤 한 박스로 시작하는\n산지직송 판매",
      next: "v3", ebPrice: 149000, ebDays: 7,
      learn: ["산지와 처음 이야기하는 법", "첫 판매 채널 고르기", "LIVE 참여자 얼리버드"], who: ["농산물 온라인 판매가 처음인 분"], tags: ["무료LIVE", "농산물판매"],
      intro: "갓농부 강사님과 유튜브 LIVE로 만난 무료 특강이에요. LIVE가 끝나서 지금은 이어지는 VOD를 얼리버드 가격으로 들을 수 있어요." });
    // 체험 계정 · 다른 회원 신청 기록 (끝난 회차 → 얼리버드 결제 1건까지)
    const has = (no) => v.orders.some((o) => o.no === no), apply = (no, mid, pid, at) => { const p = P(pid); if (!p || has(no)) return; v.orders.push({ id: "vo-" + no.slice(2), no, kind: "course", mid, pid, title: p.title, list: 0, sale: 0, amount: 0, method: "free", share: 50, status: "paid", at: T(at), paidAt: T(at), buyer: { name: (v.members.find((m) => m.id === mid) || {}).name || "", phone: "010-0000-0000" } }); };
    apply("DC261028201", "vm-demo", "fl-moon", D(-1) + "T12:20:00"); apply("DC261028202", "vm-demo", "fl-farmer-0", D(-4) + "T21:05:00"); apply("DC261028203", "vm-2", "fl-farmer-0", D(-3) + "T09:40:00"); apply("DC261028204", "vm-3", "fl-farmer-0", D(-3) + "T13:15:00"); apply("DC261028205", "vm-2", "fl-moon", D(-2) + "T20:30:00");
    if (P("v3") && !has("DC261028206")) v.orders.push({ id: "vo-261028206", no: "DC261028206", kind: "course", days: 365, mid: "vm-3", pid: "v3", title: P("v3").title, list: 274000, sale: 164000, amount: 164000, method: "card", share: 50, status: "paid", at: T(D(-1) + "T22:10:00"), paidAt: T(D(-1) + "T22:10:00"), eb: "fl-farmer-0" });
  }
  /* v18: 회원 DB · CRM — 가입 방식(이메일 · 카카오) · 광고성 정보 수신 동의 기록 · 처음 들어온 경로 · 태그 · 상담 메모
   * 체험 회원 21명: 열성팬 · 재구매 · 첫 구매 · 무료 체험 · 구매 전 · 이탈 위험 · 휴면 · 이용 중지가 고루 보이게 (주문 · 진도 · 쿠폰 · 포인트 · 찜 · 후기까지) */
  function seedV18(v) {
    const T = (d, h) => Date.parse(DB.date.addDays(today(), d) + "T" + (h || "10:00") + ":00"), P = (id) => v.products.find((p) => p.id === id), ds = (ms) => DB.date.toStr(new Date(ms));
    const base = { "vm-demo": ["email", { s: "instagram", c: "fall_launch" }, true, ["얼리어답터"], true], "vm-2": ["kakao", { s: "youtube" }, true, ["후기 작성러"], true], "vm-3": ["email", { s: "naver" }, false, [], false] };
    v.members.forEach((m) => {
      const b = base[m.id] || ["email", { s: "direct" }, false, [], false];
      if (!m.via) m.via = b[0];
      if (m.via === "kakao" && !m.kakaoId) m.kakaoId = "4" + String(m.createdAt).slice(-9);
      if (m.marketing == null) m.marketing = b[4];
      if (!m.consent) m.consent = consentOf(m.marketing, m.createdAt);
      if (!m.src) m.src = Object.assign({ at: m.createdAt }, b[1]);
      if (m.kakaoCh == null) m.kakaoCh = b[2];
      if (!Array.isArray(m.tags)) m.tags = b[3].slice();
      if (!Array.isArray(m.notes)) m.notes = [];
      if (!m.lastLoginAt) m.lastLoginAt = m.id === "vm-demo" ? T(0, "09:10") : m.id === "vm-2" ? T(-2, "21:40") : T(-1, "13:20");
    });
    v.crm = v.crm || {};
    v.crm.rules = Object.assign({ fanN: 3, fanAmt: 500000, fanDays: 60, riskDays: 45, sleepDays: 365, newDays: 7 }, v.crm.rules || {});
    if (!Array.isArray(v.crm.tags)) v.crm.tags = ["얼리어답터", "후기 작성러", "문대표 팬", "갓농부 팬", "AI 관심", "오프라인 참석", "기존 사이트 회원", "VIP 상담"];
    ["segs", "camps", "msgs", "views", "dl"].forEach((k) => { if (!Array.isArray(v.crm[k])) v.crm[k] = []; });
    if (!v.crm.auto) v.crm.auto = { welcome: true, nobuy: true, live: true, like: false, start: true, cpexp: true, expire: true, winback: false, birth: false, reconsent: true };
    if (v.members.some((m) => m.id === "vm-c01")) return;
    let seq = 300;
    const ord = (mid, name, pid, d, o) => {
      const p = P(pid); if (!p) return null; o = o || {};
      const t = typeOf(p), b0 = basePrice(p), sale = t === "vod" && b0 > 0 ? r1k(b0 * 1.1) : b0, list = t === "vod" && b0 > 0 ? Math.max(sale, r1k((Number(p.price) || b0) * 1.1)) : Number(p.price) || sale;
      const at = T(d, o.h || "20:10"), no = "DC" + ds(at).replace(/-/g, "").slice(2) + String(seq++), cp = o.cp || 0;
      const x = { id: "vo-" + no.slice(2), no, kind: "course", mid, pid, title: p.title, list, sale, amount: Math.max(0, sale - cp), method: sale === 0 ? "free" : o.m || "card", ch: o.ch || "web", share: 50, status: "paid", at, paidAt: at, seed: "crm" };
      if (t === "vod" && sale > 0) x.days = 365;
      if (cp) Object.assign(x, { couponName: "신규 가입 5,000원 할인", couponOff: cp });
      if (o.st === "refunded") Object.assign(x, { status: "refunded", refundedAt: at + 864e5, refundAmount: x.amount, refundWhy: "결제 도용 의심 · 카드사 확인" });
      if (/^(live|offline)$/.test(t)) x.buyer = { name, phone: "010-0000-0000" };
      v.orders.push(x); return x;
    };
    const study = (mid, pid, frac) => { const p = P(pid); if (!p || !frac) return; const ids0 = []; (p.curriculum || []).forEach((c) => (c.lessons || []).forEach((l) => ids0.push(l.id))); if (!ids0.length) return; const k = Math.max(1, Math.min(ids0.length, Math.round(ids0.length * frac))), done = {}; ids0.slice(0, k).forEach((id) => { done[id] = true; }); (v.progress[mid] = v.progress[mid] || {})[pid] = { done, last: ids0[Math.min(k, ids0.length - 1)] }; };
    // [id, 이름, 가입 방식, 가입(며칠 전 · 또는 날짜), 소식 동의, 카톡 채널, 유입, 태그, 주문 [상품, 며칠 전, 옵션, 진도], 마지막 로그인(며칠 전 · 또는 날짜), 추가]
    const S = [
      ["vm-c01", "정OO", "kakao", -96, true, true, { s: "instagram", c: "summer_farm" }, ["갓농부 팬", "오프라인 참석", "VIP 상담"], [["v3", -94, 0, 1], ["v11", -27], ["v1", -20, 0, 0.7], ["v8", -15, 0, 0.9], ["v13", -6]], -1, { pts: 3500, birth: "11-03", gender: "female", age: "30~39", rv: [["v3", 5, "제철 캘린더 그대로 따라 해서 첫 주문 받았어요. 포장 팁까지 바로 써먹었어요!", -60], ["v8", 5, "브랜드 이름 짓는 파트 덕분에 패키지를 새로 맞췄어요.", -8]], note: "오프라인 강의 때 다음 기수 · 1:1 코칭권 문의함. 평일 저녁 연락 선호." }],
      ["vm-c02", "최OO", "email", -78, true, false, { s: "youtube", c: "moon_live" }, ["문대표 팬"], [["v1", -76, 0, 0.9], ["v6", -25, 0, 0.6], ["v10", -12], ["v4", -9, 0, 0.3]], -2, { pts: 1500, rv: [["v1", 5, "공급처 연락 메일 템플릿이 제일 좋았어요. 실제로 답장 받았습니다.", -50]] }],
      ["vm-c03", "한OO", "kakao", -36, true, true, { s: "kakao", c: "channel" }, ["AI 관심"], [["v5", -30, 0, 1], ["v2", -10, 0, 0.5], ["v12", -7], ["v4", -3, 0, 0.1]], 0, { pts: 2000, birth: "02-17", gender: "male", age: "20~29", rv: [["v5", 4, "하루 1시간 루틴이 현실적이에요. 애드센스 파트가 조금 더 길면 좋겠어요.", -20]] }],
      ["vm-c04", "윤OO", "email", -50, true, false, { s: "naver" }, [], [["v4", -47, { cp: 5000 }, 0.8], ["v5", -20, 0, 0.4]], -5, {}],
      ["vm-c05", "장OO", "kakao", -40, false, true, { s: "instagram" }, [], [["v11", -28], ["v6", -26, 0, 0.7]], -8, {}],
      ["vm-c06", "임OO", "kakao", -33, true, false, { s: "meta", c: "ai_goods", m: "paid_social" }, ["AI 관심"], [["v5", -30, { ch: "ad" }, 0.6], ["v2", -9, { ch: "ad" }, 0.2]], -4, {}],
      ["vm-c07", "오OO", "email", -26, true, false, { s: "google" }, [], [["v1", -25, { cp: 5000 }, 0.15]], -3, {}],
      ["vm-c08", "서OO", "kakao", -18, true, true, { s: "youtube" }, [], [["v5", -16, { cp: 5000, m: "kakao" }, 0.5]], -6, {}],
      ["vm-c09", "신OO", "kakao", -12, false, false, { s: "direct" }, [], [["v3", -5, { m: "toss" }]], -5, { note: "결제 후 강의실에 아직 안 들어옴 · 입장 방법 안내 필요" }],
      ["vm-c10", "권OO", "email", -9, true, false, { s: "ins", by: "moon" }, ["문대표 팬"], [["v6", -8, { cp: 5000, ch: "ins" }, 0.3]], -1, {}],
      ["vm-c11", "황OO", "kakao", -7, true, true, { s: "instagram", c: "free_live" }, [], [["fl-moon", -6], ["v7", -6, 0, 0.5]], -2, { likes: ["v1"] }],
      ["vm-c12", "안OO", "email", -15, true, false, { s: "youtube" }, [], [["fl-farmer-0", -5]], -1, { likes: ["v3"] }],
      ["vm-c13", "송OO", "kakao", -20, false, false, { s: "direct" }, [], [["v7", -8, 0, 0.5]], -8, {}],
      ["vm-c14", "전OO", "kakao", -2, true, true, { s: "instagram", c: "fall_launch" }, [], [], -2, { likes: ["v1", "v9"] }],
      ["vm-c15", "홍OO", "email", -1, false, false, { s: "naver" }, [], [], -1, {}],
      ["vm-c16", "유OO", "email", -22, true, false, { s: "google" }, [], [], -21, { likes: ["v4"] }],
      ["vm-c17", "고OO", "email", -98, true, false, { s: "naver" }, [], [["v3", -96, 0, 0.4]], -61, {}],
      ["vm-c18", "문OO", "kakao", -82, true, true, { s: "youtube" }, [], [["v1", -79, 0, 0.6], ["v3", -75, 0, 0.2]], -52, {}],
      ["vm-c19", "양OO", "email", -70, false, false, { s: "direct" }, [], [["v3", -66, 0, 0.2]], -48, {}],
      ["vm-c20", "손OO", "email", "2024-09-01", true, false, { s: "migrate" }, ["기존 사이트 회원"], [], "2025-08-20", { note: "기존 doogoclass.com 회원을 옮겨 왔어요 · 소식 받기 동의 2년이 지나 다시 확인이 필요해요." }],
      ["vm-c21", "배OO", "email", -30, false, false, { s: "direct" }, [], [["v5", -29, { st: "refunded" }]], -28, { blocked: true, note: "결제 도용 의심 · 카드사 확인 중 (운영팀) — 확인될 때까지 이용 중지" }]
    ];
    const mc = (v.memberCoupons = v.memberCoupons || {}), welcome = (v.coupons || []).find((c) => c.id === "cp-welcome");
    S.forEach((x, i) => {
      const [id, name, via, c0, mkt, kch, src, tags, os, lg, ex] = x, at = typeof c0 === "string" ? Date.parse(c0 + "T10:00:00") : T(c0, "11:" + String(10 + i).padStart(2, "0")), n2 = String(i + 1).padStart(2, "0");
      const m = { id, via, email: (via === "kakao" ? "kakao" : "member") + n2 + "@example.com", name, phone: "010-0000-" + String(4100 + i * 37).slice(-4), marketing: mkt, consent: consentOf(mkt, at, via === "kakao" ? "카카오 가입" : typeof c0 === "string" ? "기존 사이트 가입" : "가입"), src: Object.assign({ at }, src), kakaoCh: kch, tags: tags.slice(), notes: ex.note ? [{ id: "nt-" + id, at: at + 864e5 * 2, by: "ADMIN", text: ex.note }] : [], createdAt: at, points: 0, pointLog: [], loginN: 3 + (i % 7) };
      if (via === "kakao") m.kakaoId = "4" + String(at).slice(-9);
      if (ex.birth) Object.assign(m, { birth: ex.birth, gender: ex.gender, age: ex.age });
      if (ex.blocked) m.blocked = true;
      const la = typeof lg === "string" ? Date.parse(lg + "T20:00:00") : T(lg, "21:" + String(10 + i).padStart(2, "0"));
      m.lastLoginAt = la; m.seenAt = la;
      v.members.push(m);
      // 신규 가입 쿠폰: 가입 30일 안에 첫 결제에 썼으면 사용 완료
      if (welcome) { const w = { id: "mc-" + id + "-w", cid: welcome.id, at, exp: ds(at + 30 * 864e5), usedAt: null, orderNo: "" }; (mc[id] = mc[id] || []).push(w); x.w = w; }
      os.forEach((o) => { const r = ord(id, name, o[0], o[1], o[2] || null); if (!r) return; if (o[2] && o[2].cp && x.w) { x.w.usedAt = r.at; x.w.orderNo = r.no; r.mcid = x.w.id; } if (o[3]) study(id, o[0], o[3]); });
      if (os.length >= 2) { const c10 = (v.coupons || []).find((c) => c.id === "cp-10000"); if (c10) mc[id].push({ id: "mc-" + id + "-10k", cid: c10.id, at: T(Math.max(-60, os[os.length - 1][1]) + 1), exp: c10.endAt || "", usedAt: null, orderNo: "" }); }
      (ex.rv || []).forEach((r) => { v.reviews.push({ id: "vr-" + id + "-" + r[0], pid: r[0], mid: id, name, rating: r[1], text: r[2], at: T(r[3], "22:00") }); m.points += 500; m.pointLog.push({ at: T(r[3], "22:00"), amt: 500, why: "후기 작성 적립" }); });
      if (ex.pts) { m.points += ex.pts; m.pointLog.push({ at: T(-14), amt: ex.pts, why: "구매 적립 · 이벤트" }); }
      if (ex.likes) v.likes[id] = ex.likes.slice();
      if (os.length && !ex.blocked) { const sl = (v.studyLog[id] = v.studyLog[id] || {}); [0, 2, 5, 9].forEach((k, j) => { const d0 = ds(la - k * 864e5); if (d0 >= ds(at)) sl[d0] = 1 + ((i + j) % 3); }); }
    });
    // 지난 캠페인 1건 (보낸 사람 · 7일 안 구매는 실제 주문으로 계산해요)
    if (!v.crm.camps.length) {
      const at = T(-12, "10:00"), to = v.members.filter((m) => m.marketing && !m.blocked && m.createdAt < at).map((m) => m.id);
      v.crm.camps.push({ id: "cm-seed1", name: "10월 새 클래스 오픈 · 1만 원 쿠폰", ch: "brand", ad: true, seg: "sub", text: "(광고) {이름}님, 가을 새 클래스가 열렸어요. 1만 원 할인 쿠폰으로 먼저 들어 보세요.", coupon: "", at, by: "ADMIN", to, skip: v.members.filter((m) => !m.marketing && m.createdAt < at).length });
    }
    if (!v.crm.segs.length) v.crm.segs.push({ id: "sg-seed1", name: "찜만 하고 아직 안 산 회원", rules: [["likes", "gte", "1"], ["paid", "lte", "0"]], at: T(-3) }, { id: "sg-seed2", name: "문대표 강의를 산 회원", rules: [["ins", "is", "moon"]], at: T(-3) });
  }
  /* v19: 환불 규정 기본값 (7일 · 하나도 안 들었으면 회원이 바로 100% 취소) · 예전 FAQ 문구 고치기 · 바로 취소 내역 1건 (시안) */
  function seedV19(v) {
    v.settings = v.settings || {}; v.settings.refund = Object.assign({ instant: true, days: 7, maxUsed: 0, matCounts: true, addons: true, restore: true, ebookDays: 7, eventDays: 3 }, v.settings.refund || {});
    (v.helpFaq || []).forEach((f) => { if (f && /2개 이하 수강이면 전액/.test(f[2] || "")) f[2] = "VOD는 결제 후 7일 이내 · 강의를 하나도 듣지 않았다면 마이페이지 › 주문 · 결제 내역에서 ‘결제 취소 · 100% 환불’로 바로 취소돼요. 전자책은 내려받기 전 7일 이내, LIVE · 오프라인은 3일 전까지 전액 환불이에요. 그 밖에는 ‘환불 요청’을 남겨 주시면 규정에 따라 처리해 드려요."; });
    const P = (id) => v.products.find((p) => p.id === id), T = (d, h) => Date.parse(DB.date.addDays(today(), d) + "T" + (h || "10:00") + ":00");
    if (P("v4") && v.members.some((m) => m.id === "vm-c16") && !v.orders.some((o) => o.no === "DC261017390")) { const p = P("v4"), b0 = basePrice(p), sale = r1k(b0 * 1.1); v.orders.push({ id: "vo-261017390", no: "DC261017390", kind: "course", days: 365, mid: "vm-c16", pid: "v4", title: p.title, list: Math.max(sale, r1k(Number(p.price) * 1.1)), sale, amount: sale, method: "card", ch: "web", share: 50, status: "refunded", at: T(-12, "21:30"), paidAt: T(-12, "21:30"), refundedAt: T(-11, "09:05"), refundAmount: sale, refundKind: "instant", refundWhy: "회원 바로 취소 (1일째 · 들은 강의 0개)", refundBy: "회원", pg: { st: "mock", at: T(-11, "09:05") }, seed: "crm" }); }
  }
  /* v20: 문대표 강의는 스토어에서 미노출 (다른 플랫폼 계약 · 지우지 않음, 마스터 › VOD 클래스 관리 › 강사 노출에서 다시 켤 수 있어요)
   * + 셀러훈(중국 구매대행) VOD 클래스 · 첫 화면 배너. 셀러훈은 두잉고 계정이 없는 강사라 사진은 클래스의 ‘강사 사진’ 칸에 올려요 */
  function seedV20(v) {
    v.insOff = Array.isArray(v.insOff) ? v.insOff : [];
    if (v.insOff.indexOf("moon") < 0) v.insOff.push("moon");
    if (!v.products.some((p) => p.id === "v14")) v.products.push(sellerHoon());
    if (Array.isArray(v.banners) && !v.banners.some((b) => b.id === "vb-seller")) {
      const at = v.banners.findIndex((b) => b.pid === "v1");
      // 2026-11-30 셀러훈 → 시바 (강사가 보낸 배너 문구 · 운영 데이터는 서버 일회성 작업 2026-11-30-seller-to-shiba 가 같은 문구로)
      v.banners.splice(at >= 0 ? at : Math.min(1, v.banners.length), 0, { id: "vb-seller", eyebrow: "NEW · 돈벌어 시바!", title: "늦긴 뭐가 늦어, 시바!\n초보 입문은 무조건 시바쌤", sub: "마진 40% 이상 빠른 소싱법 · 아무도 모르는 소싱 비법", pid: "v14", color: ["#1d1500", "#f5b300"], on: false }); // 2027-01-02 미노출 (운영은 일회성 작업 2027-01-02-shiba-hide)
    }
  }
  /* v21: 문대표 종이책 (전자책 메뉴 · 택배 배송) + 배송 설정 기본값 — 정식 서버는 배포 때 일회성 작업(api/_lib/books.js · oneoff.js)이 같은 책을 넣어요 */
  const MOON_BOOK = {"id": "b1", "type": "book", "status": "on", "showOff": true, "title": "내 인생의 추월차선은 내가 만든다", "sub": "0원에서 시작하는 나만의 차선 변경법 · 문대표 첫 책", "cat": "self", "iid": "moon", "creator": "문대표", "author": "문원오", "publisher": "청춘미디어", "price": 15900, "sale": null, "saleEnd": "", "pages": 168, "size": "152 × 225 mm", "isbn": "", "pubDate": "", "shipFee": 3500, "stock": "", "share": null, "level": "입문", "base": 0, "likeBase": 0, "cover": "assets/vod/book/moon-cover2.webp", "detailImgs": [{"url": "assets/vod/book/moon-mock2.webp", "name": "앞표지 · 띠지"}, {"url": "assets/vod/book/moon-spread2.webp", "name": "표지 펼침면 · 저자 소개"}], "detailMode": "img-text", "color": ["#1d1d1d", "#a87b12"], "hook": "문대표 첫 책", "tagline": "두고홀딩스 총괄 대표이사", "field": "브랜딩 · 해외 건기식", "thumbText": "내 인생의 추월차선은\n내가 만든다", "headline": "열심히 사는데\n왜 통장은 늘 제자리일까?", "badges": ["NEW"], "pains": ["열심히 사는데 왜 통장은 늘 제자리일까?", "부자를 부러워만 하고, 무엇부터 해야 할지 모르겠다.", "한 번 크게 실패하고 나니 다시 시작할 엄두가 안 난다."], "pitch": "스무 개의 직업 끝에 통장 잔고 0원. 그의 차선을 바꾼 건 블로그 글 하나로 번 첫 5,000원이었어요. 그 첫 돈은 7년 뒤 월 매출 4억 원의 사업이 됐고, 10개의 유통 브랜드사와 제조부터 IT 개발까지 아우르는 두고홀딩스, 뉴질랜드 아시아 최초의 건강식품 제조 인허가, 500명이 넘는 수강생으로 이어졌습니다. 이 책은 성공담이 아니라, 아무것도 없이 시작한 사람이 차선을 바꾼 순서에 관한 기록이에요. 읽고 끝나는 책이 아니라 꼭지마다 저자의 실제 답을 보고 내 답을 쓰는 90일 차선 변경 워크북이에요.", "tags": ["문대표", "첫5000원", "MOON공식", "90일워크북", "부업", "창업"], "learn": ["M · 모르는 사람에게서 첫 돈을 받아라 — 정답 말고 최소 단위, 1억짜리 계획보다 5,000원짜리 첫 판매", "O · 한 번 더 팔리게 만들어라 — 실패는 시장의 답장, 가격은 내가 정하고 숫자를 믿는다", "O · 내 손을 떠나도 돌아가게 하라 — 70%면 넘기고, 일을 문서로 만들면 시스템이 된다", "N · 다음 층으로 올라가라 — 유통 → 브랜드 → 제조 → 교육, 천장을 알아채는 감각"], "who": ["열심히 사는데 통장은 늘 제자리인 분", "부자를 부러워만 하다 이제는 직접 시작하고 싶은 분", "첫 5,000원을 벌어 보고 싶은 부업 · 창업 준비생", "지금 하는 일을 더 잘하고 싶은 사장님 · 직장인", "한 번 실패하고 다시 일어설 방법을 찾는 분"], "comment": "“하나의 시도가 실패한 것이지, 당신이라는 사람이 실패한 게 아니다.” 7억을 잃고 다시 일어서며 붙든 문장이에요. 꼭지마다 제 실제 답을 먼저 적어 두었으니, 그 아래에 여러분의 답을 써 보세요. 90일 뒤에는 나만의 차선 변경 계획이 완성돼 있을 거예요.", "intro": "내일은 당연히 오는 것이 아니다. 그래서 나는 ‘언젠가’라는 말을 버렸다.\n\n모르는 사람에게서 첫 돈을 받고(M), 한 번 더 팔리게 만들고(O), 내 손을 떠나도 돌아가게 하고(O), 다음 층으로 올라가라(N). 아무것도 없이 시작한 사람이 실제로 밟은 순서, MOON 공식이에요.\n\n이 책의 사용법 — 5장 25꼭지마다 ‘나에게 묻기’가 있어요. 저자의 실제 답(EX)을 먼저 보고, 그 아래에 당신의 답을 쓰세요. 마지막 꼭지 ‘나의 90일 차선 변경 계획’에 오늘 날짜와 서명을 적으면, 당신만의 차선 변경 계획이 완성됩니다.\n\n· 월급은 안전벨트가 아니라 브레이크다 — 노동차선에서 내리는 법\n· 7억을 잃고 다시 일어선 실패 읽는 법\n· 2,000개 말고 50개부터, 내 브랜드 시작법\n· 저자가 먼저 답한 질문 25개 · 90일 실천 계획", "creatorBio": "두고홀딩스 창업자이자 그룹 총괄 대표. 제조 · 유통 · 브랜딩 · 마케팅 · 교육 · 호텔 F&B · IT 개발을 아우르는 계열사와 10개의 유통 브랜드사를 이끌고 있어요. 농장 · 호텔 · 이삿짐 등 스무 개가 넘는 일을 거쳐 2019년 마누카꿀 하나로 이커머스를 독학해 첫 이익 5,000원을 남겼고, 2025년 뉴질랜드에서 아시아 최초로 건강식품 제조 인허가를 받았어요. 500명이 넘는 수강생에게 ‘모르는 사람에게서 첫 돈을 받는 법’을 가르치고 있어요.", "faq": [], "curriculum": [{"id": "b1-c1", "title": "노동차선에서 내려라", "lessons": [{"id": "b1-l1-1", "title": "스무 개의 직업, 0원의 자산", "min": 6}, {"id": "b1-l1-2", "title": "월급은 안전벨트가 아니라 브레이크다", "min": 6}, {"id": "b1-l1-3", "title": "‘언젠가’라는 이름의 정체 구간", "min": 6}, {"id": "b1-l1-4", "title": "나를 묶어둔 세 가지 거짓말", "min": 6}, {"id": "b1-l1-5", "title": "부자는 시간을 팔지 않는다, 산다", "min": 9}]}, {"id": "b1-c2", "title": "M — 모르는 사람에게서 첫 돈을 받아라", "lessons": [{"id": "b1-l2-1", "title": "5,000원이 증명한 것", "min": 5}, {"id": "b1-l2-2", "title": "나는 무엇을 팔 수 있는가", "min": 7}, {"id": "b1-l2-3", "title": "정답 말고 최소 단위", "min": 6}, {"id": "b1-l2-4", "title": "“학교 밖에서 팔아봐라”", "min": 6}, {"id": "b1-l2-5", "title": "첫 고객을 부르는 나만의 마케팅", "min": 7}]}, {"id": "b1-c3", "title": "O — 한 번 더 팔리게 만들어라", "lessons": [{"id": "b1-l3-1", "title": "실패는 시장의 답장이다", "min": 7}, {"id": "b1-l3-2", "title": "가격은 내가 정한다", "min": 6}, {"id": "b1-l3-3", "title": "웃는 병사의 법칙", "min": 5}, {"id": "b1-l3-4", "title": "사람의 말보다 숫자를 믿어라", "min": 5}, {"id": "b1-l3-5", "title": "재구매를 만드는 습관", "min": 6}]}, {"id": "b1-c4", "title": "O — 내 손을 떠나도 돌아가게 하라", "lessons": [{"id": "b1-l4-1", "title": "혼자 하는 사장은 가장 비싼 직원이다", "min": 5}, {"id": "b1-l4-2", "title": "70%면 넘겨라", "min": 5}, {"id": "b1-l4-3", "title": "일을 문서로 만드는 순간 시스템이 된다", "min": 5}, {"id": "b1-l4-4", "title": "멀리 가려면 함께 가라", "min": 5}, {"id": "b1-l4-5", "title": "월 매출 4억의 구조도", "min": 7}]}, {"id": "b1-c5", "title": "N — 다음 층으로 올라가라", "lessons": [{"id": "b1-l5-1", "title": "유통에서 브랜드로, 브랜드에서 제조로", "min": 5}, {"id": "b1-l5-2", "title": "‘한인 최초’는 어떻게 만들어지는가", "min": 5}, {"id": "b1-l5-3", "title": "500명에게 가르치며 배운 것", "min": 6}, {"id": "b1-l5-4", "title": "부는 숫자가 아니라 선택권이다", "min": 5}, {"id": "b1-l5-5", "title": "당신의 차선을 그어라", "min": 6}]}], "createdAt": 1793318400000};
  /* v22: (2026-11) 스토어에서만 쓰던 가상 강사 이름으로 바꾸던 단계 — 2027-01-01 대표님 요청으로 가상 강사를 DOOGO CLASS 에서 모두 지우면서
   * 아무것도 바꾸지 않아요 (번호 표시만 남아 다시 돌지 않아요 · 운영 데이터 정리는 일회성 작업 2027-01-01-choi-store-clean) */
  function seedV22() {}
  /* v23 (2026-11): 수강권 6개월 · 12개월 · 재수강 할인 — 클래스 FAQ · 고객센터 FAQ 문구를 새 규칙으로 (운영 데이터는 서버 일회성 작업이 같은 일을 해요) */
  const PLAN_TXT = [[/\(180일 · 365일 · 3년(?:, 연장권은 365일)?\)/g, "(6개월 · 12개월)"], [/기간이 끝나면 1년 연장권으로 진도 그대로 이어서 들을 수 있어요\./g, "기간이 끝나면 재수강 할인가로 진도 그대로 다시 들을 수 있어요."]];
  const planTxt = (s) => PLAN_TXT.reduce((a, r) => a.replace(r[0], r[1]), s);
  function seedV23(v) {
    (v.products || []).forEach((p) => (p.faq || []).forEach((f) => { if (Array.isArray(f) && typeof f[1] === "string") f[1] = planTxt(f[1]); else if (f && typeof f.a === "string") f.a = planTxt(f.a); }));
    (v.helpFaq || []).forEach((f) => { if (Array.isArray(f) && typeof f[2] === "string") f[2] = planTxt(f[2]); });
    v.settings = v.settings || {}; if (!v.settings.rebuy) v.settings.rebuy = { on: true, pct: 40 };
  }
  /* v24 (2026-11-10): 첫 책 1,000원 할인 쿠폰(회원마다 한 장 · 기한 없음) · 문대표 종이책은 정가 15,900원 그대로(할인은 쿠폰으로)
   *  (운영 데이터는 서버 일회성 작업 2026-11-10-book-coupon 이 같은 일을 하고 v24 표시를 남겨요) */
  function seedV24(v) {
    const B = window.DCS.price.BOOK_CP; v.coupons = v.coupons || [];
    if (!v.coupons.some((c) => c && c.id === B.id)) v.coupons.push(Object.assign({}, B, { types: B.types.slice() }));
    (v.products || []).forEach((p) => { if (p && p.id === MOON_BOOK.id && Number(p.sale) === 14900) p.sale = null; });
    const mc = (v.memberCoupons = v.memberCoupons || {});
    (v.members || []).forEach((m) => { if (!m || !m.id || m.withdrawnAt) return; const l = (mc[m.id] = mc[m.id] || []); if (!l.some((x) => x && x.cid === B.id)) l.push({ id: DB.uid("mc"), cid: B.id, at: Date.now(), exp: "", usedAt: null, orderNo: "" }); });
  }
  function seedV21(v) {
    if (!v.products.some((p) => p.id === MOON_BOOK.id)) v.products.push(JSON.parse(JSON.stringify(MOON_BOOK)));
    v.settings = v.settings || {}; if (!v.settings.ship) v.settings.ship = Object.assign({}, SHIP_DEF);
  }
  /* v25 (2026-12-13 · 대표님 요청): 새 분야 ‘자기개발’ + 문대표 종이책(b1)을 자기개발로 — 예전 브라우저 데이터
   *  (운영 데이터는 서버 일회성 작업 2026-12-13-self-cat(api/_lib/oneoff.js selfCat)이 같은 규칙으로 같은 일을 하고 v25 표시를 남겨요)
   *  분야가 이미 있으면(같은 key 또는 띄어쓰기 빼고 같은 이름) 그대로 · 책은 처음 분야(biz)일 때만 옮겨요 (마스터가 다른 분야로 바꿨으면 그대로) */
  function seedV25(v) {
    const C = CATS.find((c) => c.key === "self"), nm = (s) => String(s || "").replace(/\s+/g, "");
    if (!Array.isArray(v.cats)) return;
    const has = v.cats.find((c) => c && (c.key === C.key || nm(c.label) === nm(C.label)));
    if (!has) v.cats.push(Object.assign({}, C, { on: true }));
    (v.products || []).forEach((p) => { if (p && p.id === MOON_BOOK.id && p.cat === "biz") p.cat = has ? has.key : C.key; });
  }
  /* v26 (2026-12-13 · 대표님 요청): ‘커리어 · 자기계발’ 분야 끄기 + 첫 화면 바로가기의 커리어 아이콘 자리에 ‘자기개발’ — 예전 브라우저 데이터
   *  (운영 데이터는 서버 일회성 작업 2026-12-13-career-off(api/_lib/oneoff.js careerOff)가 같은 규칙으로 같은 일을 하고 v26 표시를 남겨요)
   *  끄기만 해요(지우지 않음 · 마스터가 다시 켜요) · 아이콘이 이미 꺼져 있으면 그대로 · 자기개발 아이콘은 없을 때만(자기개발 분야가 켜져 있을 때) */
  function seedV26(v) {
    const c = Array.isArray(v.cats) ? v.cats.find((x) => x && x.key === "career") : null;
    if (c) c.on = false;
    const ts = Array.isArray(v.tiles) ? v.tiles : null, go = (t) => String((t && t.href) || "").replace(/\?.*$/, "");
    const i = ts ? ts.findIndex((t) => t && (t.key === "career" || go(t) === "#/vod/c/career")) : -1;
    if (i < 0 || ts[i].on === false) return;
    ts[i].on = false;
    const s = (v.cats || []).find((x) => x && x.key === "self");
    if (s && s.on !== false && !ts.some((t) => t && (t.id === "vt-self" || t.key === "self" || go(t) === "#/vod/c/self"))) ts.splice(i + 1, 0, tileRow(TILES.find((t) => t[0] === "self")));
  }
  /* v27 (2027-01-02 · 대표님 요청 · 2027 메뉴 개편): 분야를 ‘직업 · 기술별 클래스’ 12개로 — 예전 브라우저 데이터
   *  (운영 데이터는 서버 일회성 작업 2027-01-02-cats-2027(api/_lib/oneoff.js cats2027)이 같은 규칙(shared/cats.js upgrade)으로 같은 일을 하고 v27 표시를 남겨요)
   *  없는 분야만 더하고 · 예전 기본 이름만 새 이름 · 소분류 없는 분야에 기본 소분류 · 12개 순서 뒤에 나머지(꺼진 커리어 · 마스터가 더한 분야) — 강의 분야(p.cat)는 그대로 */
  function seedV27(v) {
    if (!Array.isArray(v.cats) || !window.DC_CATS) return;
    v.cats = window.DC_CATS.upgrade(v.cats).list;
  }
  /* v28 (2027-01-02 · 8개 대분류 MasterPlan · 대표님 승인): 분야마다 대분류(c.group) · 새 세부 분야 11개 · 첫 화면 바로가기 = 대분류 8개 — 예전 브라우저 데이터
   *  (운영 데이터는 서버 일회성 작업 2027-01-02-cats-8g(api/_lib/oneoff.js cats8g)가 같은 규칙으로 같은 일을 하고 v28 표시를 남겨요)
   *  분야 key · 강의 분야(p.cat · p.sub) 그대로 · 예전 바로가기 목록은 tilesOld 에 남겨요 */
  function seedV28(v) {
    const C = window.DC_CATS; if (!C) return;
    if (Array.isArray(v.cats)) v.cats = C.upgrade(v.cats).list;
    const t8 = C.tiles8(v.tiles);
    if (t8) { if (Array.isArray(v.tiles) && !Array.isArray(v.tilesOld)) v.tilesOld = v.tiles; v.tiles = t8; }
  }
  /* v29 (2027-01-02 실사 리브랜딩 · 대표님: ‘카테고리 직업군이 아이콘으로 다 보이게 · 좌우로 슬라이드’): 바로가기가 대분류 8개 그대로면 세부 분야 전부로 — 예전 브라우저 데이터
   *  (운영 데이터는 서버 일회성 작업 2027-01-02-tiles-all(api/_lib/oneoff.js tilesAll)이 같은 규칙 · 마스터가 고친 목록은 그대로) */
  function seedV29(v) {
    const C = window.DC_CATS; if (!C || !C.tilesAll) return;
    const all = C.tilesAll(v.tiles, v.cats);
    if (all) { if (Array.isArray(v.tiles) && !Array.isArray(v.tiles8Old)) v.tiles8Old = v.tiles; v.tiles = all; }
  }
  function sellerHoon() {
    // 2026-11-30 셀러훈 → 시바쌤 (중국 구매대행 셀러 · 마진 40% 이상 소싱 · 아무도 모르는 소싱 비법 · 초보 입문 코스 — 서버 일회성 작업 seller-to-shiba · shiba-ssam · shiba-copy 와 같은 값 · 구호 ‘늦긴 뭐가 늦어, 시바!’는 그대로 · 매출 숫자 문구는 쓰지 않아요)
    // 2027-01-02 대표님 요청(개인 사정): 클래스 · 배너 미노출 — 숨김(hidden) + 강사진 카드는 그대로(teachKeep) · 산 회원은 계속 들어요 (운영은 일회성 작업 2027-01-02-shiba-hide)
    return ids({ id: "v14", status: "hidden", teachKeep: true, type: "vod", title: "중국 구매대행, 상품 찾기부터 첫 판매까지", sub: "타오바오 · 1688 소싱 · 스마트스토어 등록 · 배송 · CS까지 한 번에", cat: "commerce", iid: "", creator: "시바쌤", creatorPhoto: "assets/home/shiba-profile.webp",
      price: 249000, sale: 179000, saleEnd: "", accessDays: 365, level: "입문 · 초급", thumbText: "중국 구매대행\n첫 판매까지", base: 0, likeBase: 0, createdAt: now(), share: null,
      color: ["#1c1c1e", "#ff4d2e"], hook: "늦긴 뭐가 늦어, 시바!", tagline: "중국 구매대행 셀러 · 마진 40% 이상 소싱", headline: "중국 구매대행,\n상품 찾기부터 첫 판매까지.", badges: ["NEW"],
      creatorBio: "시바쌤은 마진 40% 이상 나는 제품을 빠르게 찾아내는 현역 중국 구매대행 셀러예요. 아무도 모르는 소싱 비법부터 타오바오 · 1688에서 팔릴 상품을 고르는 기준, 스마트스토어 등록 · 배송 · CS까지 매일 실제로 쓰는 방법을 강의로 정리했어요. 중국 구매대행 초보 입문 코스는 무조건 시바쌤! 늦긴 뭐가 늦어요 — 당신의 새로운 시작을 응원합니다.",
      who: ["재고 부담 없이 온라인 판매를 시작하고 싶은 분", "중국 구매대행이 궁금하지만 어디서부터 해야 할지 모르는 분", "스마트스토어를 열었는데 올릴 상품이 없는 분"],
      learn: ["타오바오 · 1688에서 팔릴 상품을 고르는 기준", "원가 · 배송비 · 관부가세를 넣은 판매가 계산", "스마트스토어 상품 등록과 상세페이지 만들기", "배송 대행지 · 통관 · 반품 · CS 처리"],
      intro: "중국 구매대행은 주문이 들어온 뒤에 상품을 사서 보내는 방식이라, 재고 없이 시작할 수 있어요.\n\n이 클래스는 ‘무엇을 팔지’부터 ‘주문이 들어온 뒤 무엇을 할지’까지 순서대로 따라 할 수 있게 만들었어요. 수입은 보장하지 않으며, 결과는 실행과 시장 상황에 따라 달라져요.",
      pains: ["구매대행, 무슨 상품을 올려야 팔릴까?", "판매가를 얼마로 해야 남는지 계산이 안 된다.", "주문이 들어오면 배송 · 통관 · 반품은 어떻게 하지?"],
      pitch: "그런 분들을 위해 지금도 중국 구매대행으로 직접 판매하고 있는 시바쌤이, 마진 40% 이상 제품을 빠르게 소싱하는 방법과 아무도 모르는 소싱 비법, 상품 찾기부터 스마트스토어 등록 · 배송 · CS까지 실제로 쓰는 방법을 순서대로 알려 드립니다! 타오바오 · 1688에서 상품을 고르는 기준, 원가 · 배송비 · 관부가세까지 넣은 가격 계산, 배송 대행지 고르기와 통관, 반품 · 교환 응대까지. 재고 없이 시작해서 첫 주문을 받는 데 필요한 것만 담았어요.",
      tags: ["구매대행", "중국소싱", "타오바오", "1688", "스마트스토어"],
      faq: [["완전 초보도 들을 수 있나요?", "네. 사업자 등록 · 통신판매업 신고 같은 시작 준비부터 설명해요."], ["강의는 언제까지 볼 수 있나요?", "결제할 때 고른 수강권 기간(6개월 · 12개월) 동안 횟수 제한 없이 볼 수 있어요. 기간이 끝나면 재수강 할인가로 진도 그대로 다시 들을 수 있어요."], ["클래스를 들으면 수입이 보장되나요?", "수입은 보장하지 않아요. 시작에 필요한 방법과 준비 과정을 다루며, 실제 결과는 실행과 시장 조건에 따라 달라져요."]],
      curriculum: [CH("시작하기 전에", [L("중국 구매대행은 어떻게 돈이 남을까", 12, { preview: true }), L("사업자 · 통신판매업 · 판매 채널 준비", 15)]),
        CH("상품 찾기", [L("타오바오 · 1688에서 팔릴 상품 고르는 기준", 20), L("판매 금지 · 인증이 필요한 상품 거르기", 14), L("원가 · 배송비 · 관부가세 넣은 가격 계산", 18)]),
        CH("판매 시작", [L("스마트스토어 상품 등록 · 상세페이지", 22), L("배송 대행지 고르기와 통관", 16)]),
        CH("주문 이후", [L("주문 처리 · 배송 조회 루틴", 14), L("반품 · 교환 · CS 응대 문구", 15)])] });
  }
  // 두잉고 무료강의 날짜가 바뀌면 스토어 무료 LIVE 날짜도 따라가요
  function syncFreeLive() {
    if (!DB.freeOf) return;
    V().products.forEach((p) => { if (!p.fromFree) return; const f = DB.freeOf(p.fromFree); if (f && f.liveAt && p.eventAt !== f.liveAt) { p.eventAt = f.liveAt; save(); } });
  }
  function V() { const d = DB.data, fresh = !d.vod || !Array.isArray(d.vod.products), keep = fresh && d.vod && typeof d.vod === "object" ? d.vod : null; if (fresh) { d.vod = seed(); DB.save(); } else if (d.vod.ver !== 4) { migrate(d.vod); DB.save(); } if (!d.vod.v8) { d.vod.v8 = 1; seedV8(d.vod); DB.save(); } if (!d.vod.v9) { d.vod.v9 = 1; seedV9(d.vod); DB.save(); } if (!d.vod.v10) { d.vod.v10 = 1; seedV10(d.vod); DB.save(); } if (!d.vod.v11) { d.vod.v11 = 1; seedV11(d.vod); DB.save(); } if (!d.vod.v12) { d.vod.v12 = 1; seedV12(d.vod); DB.save(); } if (!d.vod.v13) { d.vod.v13 = 1; seedV13(d.vod); DB.save(); } if (!d.vod.v14) { d.vod.v14 = 1; seedV14(d.vod); DB.save(); } if (!d.vod.v15) { d.vod.v15 = 1; seedV15(d.vod); DB.save(); } if (!d.vod.v16) { d.vod.v16 = 1; seedV16(d.vod); DB.save(); } if (!d.vod.v17) { d.vod.v17 = 1; seedV17(d.vod); DB.save(); } if (!d.vod.v18) { d.vod.v18 = 1; seedV18(d.vod); DB.save(); } if (!d.vod.v19) { d.vod.v19 = 1; seedV19(d.vod); DB.save(); } if (!d.vod.v20) { d.vod.v20 = 1; seedV20(d.vod); DB.save(); } if (!d.vod.v21) { d.vod.v21 = 1; seedV21(d.vod); DB.save(); } if (!d.vod.v22) { d.vod.v22 = 1; seedV22(d.vod); DB.save(); } if (!d.vod.v23) { d.vod.v23 = 1; seedV23(d.vod); DB.save(); } if (!d.vod.v24 && !SRV()) { d.vod.v24 = 1; seedV24(d.vod); DB.save(); } if (!d.vod.v25 && !SRV()) { d.vod.v25 = 1; seedV25(d.vod); DB.save(); } if (!d.vod.v26 && !SRV()) { d.vod.v26 = 1; seedV26(d.vod); DB.save(); } if (!d.vod.v27 && !SRV()) { d.vod.v27 = 1; seedV27(d.vod); DB.save(); } if (!d.vod.v28 && !SRV()) { d.vod.v28 = 1; seedV28(d.vod); DB.save(); } if (!d.vod.v29 && !SRV()) { d.vod.v29 = 1; seedV29(d.vod); DB.save(); } if (fresh && SRV()) srvClean(d.vod, keep); if (SRV()) srvShape(d.vod); return d.vod; }
  /** 정식 서버: 회원 · 주문 · 후기 등은 따로 와서(볼 수 있는 것만) 비어 있을 수 있어요 → 빈 목록으로 */
  function srvShape(v) {
    if (!Array.isArray(v.members)) v.members = []; if (!Array.isArray(v.orders)) v.orders = []; if (!Array.isArray(v.reviews)) v.reviews = []; if (!Array.isArray(v.pledges)) v.pledges = []; if (!Array.isArray(v.inquiries)) v.inquiries = []; if (!Array.isArray(v.payouts)) v.payouts = [];
    if (!v.memberCoupons || typeof v.memberCoupons !== "object") v.memberCoupons = {}; if (!v.likes || typeof v.likes !== "object") v.likes = {}; if (!v.progress || typeof v.progress !== "object") v.progress = {}; if (!v.studyLog || typeof v.studyLog !== "object") v.studyLog = {};
  }
  /** 정식 서버: 시안용 체험 데이터(회원 · 주문 · 후기 · 다짐 · 진도 · 정산 · 광고비 · 발송 기록 · 수강생 수 · 찜 수)는 빼고 서버에서 받은 것만 */
  function srvClean(v, keep) {
    ["members", "orders", "reviews", "pledges", "inquiries", "payouts"].forEach((k) => { v[k] = keep && Array.isArray(keep[k]) ? keep[k] : []; });
    ["memberCoupons", "likes", "progress", "studyLog"].forEach((k) => { v[k] = keep && keep[k] && typeof keep[k] === "object" ? keep[k] : {}; });
    v.stat = (keep && keep.stat) || null;
    v.adSpend = []; v.topicVotes = {};
    if (v.crm) { v.crm.camps = []; v.crm.msgs = []; v.crm.dl = []; }
    (v.products || []).forEach((p) => { p.base = 0; p.likeBase = 0; });
    DB.save();
  }
  const save = () => DB.save();
  const cats = () => V().cats.filter((c) => c.on !== false);
  const catOf = (k) => V().cats.find((c) => c.key === k) || { key: k, label: k, icon: "layers" };
  /* 8개 대분류 (2027-01-02 · shared/cats.js GROUPS) — 대분류 › 세부 분야(cats) › 소분류(subs)
   *  대분류 주소 #/vod/c/<대분류 key> · 세부 분야는 c.group(마스터가 고른 값) → 기본 매핑 순서로 대분류를 찾아요 · 강의는 p.cat 그대로 */
  const DCG = () => window.DC_CATS || null;
  const isGrp = (k) => !!(DCG() && DCG().isGroup && DCG().isGroup(k));
  const grpOf = (k) => (DCG() && DCG().groupOf ? DCG().groupOf(k) : null);
  const grpKey = (c) => (DCG() && DCG().groupKey ? DCG().groupKey(c) : "");
  /** 그 대분류에 든 켜진 세부 분야 (마스터가 정한 분야 순서) */
  const grpCats = (g) => cats().filter((c) => grpKey(c) === g);
  /** 대분류 사진 (첫 화면 사진 카드 · PC 메가 메뉴) — assets/vod/job/<대분류>.webp 800×604 */
  const grpPhoto = (g) => "assets/vod/job/" + g + ".webp";
  /** 클래스에 보이는 카테고리 이름 — catLabel(이 클래스에만 쓰는 이름 · 2026-12-10 강사님 요청 v16 ‘AI 업무자동화’)이 있으면 그 이름
   *  카테고리 묶음 · 필터 · 목록 주소 · 추천은 cat 그대로예요 (같은 ‘AI · 콘텐츠’ 묶음에 그대로 보여요) */
  const catLb = (p) => String((p && p.catLabel) || "").trim() || catOf(p && p.cat).label;
  const typeOf = (p) => (p && TYPE[p.type] ? p.type : "vod");
  const isEvent = (p) => typeOf(p) === "live" || typeOf(p) === "offline";
  /* ---------- 종이책 (택배 배송) ----------
   * 전자책 메뉴에서 함께 팔아요. 주문마다 수량(1~10권) · 배송지 · 배송비(주문마다 한 번)를 남기고, 마스터가 종이책 주문 · 배송에서
   * 입금 대기(wait · 무통장) → 결제 완료(ready · 신규 주문) → 상품 준비 중(prep) → 배송 중(ship · 택배사 + 송장 번호) → 배송 완료(done)로 바꿔요.
   * 배송 중이 된 뒤 정한 날(기본 3일)이 지나면 자동으로 배송 완료로 봐요. 결제 완료면 회원이 바로 취소, 준비 중이면 취소 요청,
   * 보낸 뒤에는 반품 · 교환 요청(교보문고 규칙: 변심 7일 · 왕복 배송비 차감, 파손 · 오배송 30일 · 전액 또는 교환) — claimOf 참고.
   * 도서정가제: 쿠폰은 쓰지 않고, 할인가는 정가의 90% 이상으로만 정해요 (포인트는 결제 수단이라 써요) */
  const isBook = (p) => typeOf(p) === "book";
  const BOOK_MAX = 10;
  const shipFeeOf = (p) => PRC().shipOf(p);
  const shipFeeTxt = (p) => (shipFeeOf(p) ? "배송비 " + won(shipFeeOf(p)) : "무료배송");
  const SHIP_DEF = { autoDays: 3, outDays: 2, carrier: "CJ대한통운", returnFee: 6000, returnAddr: "" };
  const shipSet = () => Object.assign({}, SHIP_DEF, (V().settings || {}).ship || {});
  // 택배사 · 배송 조회 주소 (송장 번호를 붙여요)
  const CARRIERS = [["CJ대한통운", "https://trace.cjlogistics.com/next/tracking.html?wblNo="], ["우체국택배", "https://service.epost.go.kr/trace.RetrieveDomRigiTraceList.comm?sid1="], ["한진택배", "https://www.hanjin.com/kor/CMS/DeliveryMgr/WaybillResult.do?mCode=MN038&schLang=KR&wblnumText2="], ["롯데택배", "https://www.lotteglogis.com/home/reservation/tracking/linkView?InvNo="], ["로젠택배", "https://www.ilogen.com/web/personal/trace/"], ["경동택배", "https://kdexp.com/service/delivery/etc/delivery.do?barcode="], ["CU 편의점택배", "https://www.cupost.co.kr/postbox/delivery/localResult.cupost?invoice_no="], ["GS25 편의점택배", "https://www.cvsnet.co.kr/invoice/tracking.do?invoice_no="]];
  const trackUrl = (o) => { const s = (o && o.ship) || {}, c = CARRIERS.find((x) => x[0] === s.carrier), no = String(s.inv || "").replace(/[^0-9A-Za-z]/g, ""); return c && no ? c[1] + encodeURIComponent(no) : ""; };
  const SHIP_ST = { wait: ["입금 대기", "wait"], ready: ["결제 완료", "ok"], prep: ["상품 준비 중", "prep"], ship: ["배송 중", "ship"], done: ["배송 완료", "done"], cancel: ["주문 취소", "off"] };
  /** 주문의 지금 배송 상태 (배송 중으로 바꾼 뒤 정한 날이 지나면 배송 완료로 봐요) */
  function shipStOf(o) {
    if (!o || !o.ship) return "";
    if (o.status === "refunded" || o.status === "canceled" || o.status === "failed") return "cancel";
    if (o.status === "pending" || o.status === "ready") return "wait";
    const st = o.ship.st || "ready";
    if (st === "ship" && o.ship.shipAt && now() >= o.ship.shipAt + (Number(shipSet().autoDays) || 3) * 864e5) return "done";
    return SHIP_ST[st] ? st : "ready";
  }
  /** 배송 완료 시각 (직접 바꿨으면 그때, 자동이면 보낸 날 + 정한 날) */
  const shipDoneAt = (o) => (!o || !o.ship ? 0 : o.ship.doneAt || (shipStOf(o) === "done" && o.ship.shipAt ? o.ship.shipAt + (Number(shipSet().autoDays) || 3) * 864e5 : 0));
  /* 취소 · 반품 · 교환 — 회원 요청(refundReq.kind: cancel · return · exchange) → 마스터가 승인하면 요청이 claim 으로 옮겨가요
   * claim.st: pick(수거 중) · done(교환 상품 다시 보냄) · no(반려) · 환불하면 주문이 refunded (반품 · 취소 완료) */
  const CLAIM_K = { cancel: "취소", return: "반품", exchange: "교환" };
  function claimOf(o) {
    if (!o || !o.ship) return null;
    const rq = o.refundReq && typeof o.refundReq === "object" ? o.refundReq : null, c = o.claim && typeof o.claim === "object" ? o.claim : null;
    if (rq && o.status === "paid") return { k: CLAIM_K[rq.kind] ? rq.kind : shipStOf(o) === "prep" ? "cancel" : "return", st: "req", why: rq.why || "", text: rq.text || "", at: rq.at, acct: rq.acct || null };
    if (!c) return null;
    return Object.assign({}, c, { k: CLAIM_K[c.k] ? c.k : "return" }, o.status === "refunded" ? { st: "refunded" } : {});
  }
  const claimTxt = (c) => (!c ? "" : CLAIM_K[c.k] + " " + ({ req: "요청", pick: "수거 중", done: c.k === "exchange" ? "상품 발송" : "완료", refunded: "완료", no: "요청 반려" }[c.st] || ""));
  /** 단순 변심 반품이면 왕복 배송비를 빼요 (파손 · 파본 · 잘못 보낸 책 · 배송 사고 · 교환은 0원) */
  const claimFee = (o, c) => (c && c.k === "return" && /변심/.test(c.why || "") ? Math.min(Number(o.amount) || 0, Number(shipSet().returnFee) || 0) : 0);
  /** 남은 재고 (재고를 안 적었으면 null = 제한 없음) */
  function stockLeft(p) {
    if (!isBook(p) || p.stock == null || p.stock === "") return null;
    const sold = SRV() ? Number((stat().sold || {})[p.id]) || 0 : V().orders.filter((o) => o.pid === p.id && kindOf(o) === "course" && (o.status === "paid" || o.status === "pending")).reduce((a, o) => a + (Number(o.qty) || 1), 0);
    return Math.max(0, Number(p.stock) - sold);
  }
  const viaOf = (p) => (p && p.via === "zoom" ? "Zoom" : "유튜브 LIVE");
  const eventTime = (p) => { const t = p && p.eventAt ? new Date(p.eventAt).getTime() : NaN; return isNaN(t) ? 0 : t; };
  const eventPast = (p) => isEvent(p) && eventTime(p) > 0 && now() > eventTime(p) + (Number(p.eventMin) || 60) * 6e4;
  const products = (all) => V().products.filter((p) => all || p.status === "on" || p.status === "soon");
  const onSale = () => V().products.filter((p) => p.status === "on" && !eventPast(p));
  /* 판매 영역 (마스터 › VOD 전시 · 설정 › 판매 영역): 지금은 VOD · 전자책 중심. 꺼 둔 영역(LIVE · 오프라인 / 무료 강의)은
   * 메뉴 · 홈 · 카테고리 아이콘 · 전체 클래스 · 검색 · 강사 페이지에서 숨겨요. 이미 산 강의는 마이페이지에서 그대로 들어요 */
  const BIZ_DEF = window.DCS.price.BIZ_DEF;
  const bizOn = (k) => PRC().bizOn(k);
  /* 무료 LIVE → 얼리버드 (타이탄 클래스처럼 상품은 둘, 운영은 하나로 이어요)
   * 무료 LIVE(0원 LIVE · 설명회)에 ‘이어지는 유료 강의(next)’ · 얼리버드 가격(ebPrice) · 기간(ebDays) · 끝날 때까지 숨기기(gate)를 적어 두면,
   * LIVE가 끝나는 순간 무료 LIVE 카드는 빠지고 연결한 유료 강의가 얼리버드 가격 · 마감 시계와 함께 ‘얼리버드 할인중’ 섹션에 떠요.
   * 같은 유료 강의에 무료 LIVE를 회차마다 계속 이어 붙일 수 있어요. 판매 영역 ‘무료 LIVE’가 꺼져 있으면 아무것도 바뀌지 않아요 */
  const isFreeEv = window.DCS.price.isFreeEv;
  const evEnd = (p) => PRC().evEnd(p);
  // 가격 계산 규칙은 화면 · 서버 공용 모듈(shared/price.js — Next.js 전환 2단계)에 있어요. 여기서는 이 화면의 ‘지금 값’을 넘겨요
  //  (시각 · 날짜는 서버와 같은 한국 시간 — 2026-11-05 · 결제 금액은 늘 서버가 같은 규칙으로 다시 계산해요)
  function PRC() {
    return PRC.x || (PRC.x = window.DCS.price.make({
      products: () => V().products, settings: () => STG(), biz: () => V().biz, now: () => now(), today: () => today(),
      time: (s) => KSTD().time(s), dayOf: (ms) => KSTD().day(ms), addDays: (d, n) => KSTD().addDays(d, n), endOfDay: (d) => KSTD().endOfDay(d),
      dgOpen: (p) => dgOpen(p),
      sold: (p, k) => tierSold(p, k)
    }));
  }
  /** 얼리버드 선착순 수량 (2027-01-01 · 와디즈식): 이 단계(k)의 이 사이트 결제 완료 수 — 서버가 세는 공개 판매 수(vstat.tier) · 시안(서버 없음)은 이 기기 주문.
   *  마스터 편집 화면(‘이 사이트 결제 완료 N명’)도 같은 값을 써요. 남은 자리 = 수량 − (이 값 + 다른 곳에서 실제로 판 수량) */
  function tierSold(p, k) {
    if (!p || !k) return 0;
    return SRV() ? Number(((stat().tier || {})[p.id] || {})[k]) || 0 : V().orders.filter((o) => o.pid === p.id && o.status === "paid" && kindOf(o) === "course" && o.tk === k).length;
  }
  function funnelOf(f) { return PRC().funnelOf(f); }
  // 이 유료 강의로 이어지는 무료 LIVE: 얼리버드 중인 회차 → 다가오는 회차 순
  function funnelTo(p) { return PRC().funnelTo(p); }
  const basePrice = (p) => PRC().basePrice(p);
  function ebOf(p) { return PRC().ebOf(p); }
  /* 얼리버드 단계 (상품 tiers · 2026-12-29 대표님 요청 · 2027-01-01 다시 · 격차 상세처럼 · 2027-01-02 두 단계만): 슈퍼 얼리버드 → 얼리버드 → 정상가 — 규칙은 shared/price.js */
  const tierOf = (p) => PRC().tierOf(p);
  const tierRows = (p) => PRC().tierRows(p);
  const tierSum = (p) => PRC().tierSum(p);
  /** 단계 마지막 날 밤 12시 (한국 시간) — 마감 시계 · 카운트다운 */
  const tierEnd = (day) => day + "T23:59:59+09:00";
  const tiersOf = (p) => PRC().tiersOf(p); // 마스터 편집 미리보기 (날짜와 상관없이 맞는 단계 모두)
  const plansAt = (p, base, t) => PRC().plansAt(p, base, t); // 이 판매가(· 이 단계)일 때 수강권 가격 (마스터 편집 미리보기 · 단계의 12개월 가격 pp 포함)
  /** 얼리버드 이름: 무료 LIVE 얼리버드 → "얼리버드" · 단계 → "슈퍼 얼리버드" | "얼리버드" · 아니면 "" (뱃지 · 카드 D-day · 마감 시계 · 수강권 상자) */
  const ebName = (p) => (ebOf(p) ? "얼리버드" : (tierOf(p) || {}).name || "");
  /** 선착순 수량 단계의 ‘N자리 남음’ (2027-01-01) — 날짜 없는 단계의 카드 뱃지 (수량 단계가 아니면 "") */
  const tierSeatTxt = (p) => { const t = !ebOf(p) && tierOf(p); return t && t.qty ? t.left + "자리 남음" : ""; };
  // ‘무료 LIVE가 끝날 때까지 숨기기’를 켠 유료 강의는 LIVE가 끝나야 목록에 보여요
  const gatedBy = (p) => { const fn = funnelTo(p); return fn && fn.phase === "before" && fn.f.gate ? fn : null; };
  const bizKey = (p) => (isFreeEv(p) ? "flive" : isEvent(p) ? "live" : typeOf(p) === "ebook" || isBook(p) ? "ebook" : p.status !== "soon" && basePrice(p) === 0 ? "free" : "");
  const bizShow = (p) => !!p && (!bizKey(p) || bizOn(bizKey(p))) && !gatedBy(p) && insShown(p);
  const listed = () => onSale().filter(bizShow);
  const product = (id) => V().products.find((p) => p.id === id) || null;
  const priceOf = (p) => PRC().priceOf(p);
  // 할인 · 얼리버드 마감 시각 (카드 D-day · 상세 마감 시계)
  //  선착순 수량으로만 끝나는 단계(2027-01-01)는 마감 시각이 없어요 — 카드 · 상세는 ‘N자리 남음’(seatsTxt)
  const saleEndOf = (p) => { const e = ebOf(p), t = !e && tierOf(p); return e ? e.ebDay + "T23:59:59" : t ? (t.end ? tierEnd(t.end) : "") : p.saleEnd && pctOf(p) ? p.saleEnd + "T23:59:59" : ""; };
  const pctOf = (p) => { const a = priceOf(p), b = Number(p.price) || 0; return b > 0 && a < b ? Math.round((1 - a / b) * 100) : 0; };
  const monthsOf = (p) => (p.accessDays ? Math.round(p.accessDays / 30.4) : 0);
  const monthOf = (p) => (priceOf(p) >= 50000 ? Math.floor(priceOf(p) / 12) : 0);
  const lessons = (p) => (p.curriculum || []).reduce((a, c) => a.concat(c.lessons || []), []);
  /* 강의 길이: 영상의 실제 길이(비메오 · 유튜브, DB.vdur) → 아직 모르면 적어 둔 분 */
  const lSec = (l) => DB.vdur.sec(l.video, l.durSec, l.min);
  // 길이를 아직 모르는 강의(영상 · 분 둘 다 없음 — 예: 영상 올리기 전인 새 커리큘럼)는 ‘0분’ 대신 비워 둬요 (2026-11-30)
  const lLen = (l) => DB.vdur.label(l.video, l.durSec, Number(l.min) > 0 ? Number(l.min) + "분" : "");
  /* 강 길이 ‘6분 48초’ (2027-01-01 대표님 요청 · 탈잉처럼 분 · 초까지) — 상세 커리큘럼 · 미리보기 목록 (강의장 · 썸네일 모서리는 6:48 그대로) */
  const lLenKo = (l) => DB.vdur.label(l.video, l.durSec, Number(l.min) > 0 ? Number(l.min) + "분" : "", "", true);
  /* 합계는 강 길이를 모두 알 때만 (2027-01-01 · 부알남 21강 중 10강만 길이를 알 때 ‘총 1시간 31분’처럼 짧게 보이지 않게 — 하나라도 모르면 0 = 안 보여요) */
  const fullSec = (ls) => { let s = 0; for (const l of ls || []) { const x = lSec(l); if (!(x > 0)) return 0; s += x; } return s; };
  const totalMin = (p) => Math.round(fullSec(lessons(p)) / 60);
  /** 파트 머리 ‘ · 26분 31초’ — 그 파트 강 길이를 모두 알 때만 */
  const partLen = (ls) => { const s = fullSec(ls); return s > 0 ? " · " + DB.vdur.fmtKo(s) : ""; };
  const durTxt = (m) => (m >= 60 ? Math.floor(m / 60) + "시간 " + (m % 60 ? (m % 60) + "분" : "") : m + "분").trim();
  /** ‘ · 총 길이’ 꼬리 — 길이를 모르면(0분) 빈 글자 */
  const durSuf = (m, pre) => (m > 0 ? " · " + (pre || "") + durTxt(m) : "");
  /** 첫 화면 배너 자동 넘김 간격 — 10초 (2026-11-30 · 대표님 요청으로 예전 5초의 2배 · React 화면 ui/store/HomePage.jsx 도 VOD.HERO_MS) */
  const HERO_MS = 10000;
  const aboutTxt = (m) => (m >= 90 ? "약 " + Math.round(m / 60) + "시간" : m >= 60 ? "약 1시간" : "약 " + m + "분");
  const reviewsOf = (pid) => V().reviews.filter((r) => r.pid === pid && !r.hidden).sort((a, b) => b.at - a.at);
  /* 옮겨 온 후기 (2027-01-01 · 마스터 › 후기 · 다짐 · 문의 › 후기 옮겨 오기): 다른 곳에서 실제로 받은 후기 — 목록에 ‘○○에서 받은 후기’ · 요약에 ‘다른 곳에서 받은 후기 N개 포함’ (규칙 shared/price.js impReview) */
  const impSrcTxt = window.DCS.price.impSrcTxt;
  const impN = (rs) => (rs || []).filter((r) => r && r.imp).length;
  const ratingOf = (pid) => { const rs = reviewsOf(pid); return rs.length ? { avg: Math.round(rs.reduce((a, r) => a + r.rating, 0) / rs.length * 10) / 10, n: rs.length } : { avg: 0, n: 0 }; };
  const paidOrders = (pid) => V().orders.filter((o) => o.pid === pid && o.status === "paid" && kindOf(o) === "course");
  const soldOf = (p) => (Number(p.base) || 0) + (SRV() ? Number((stat().sold || {})[p.id]) || 0 : paidOrders(p.id).length);
  const seatsLeft = (p) => (isEvent(p) && Number(p.seats) > 0 ? Math.max(0, Number(p.seats) - (SRV() ? Number((stat().sold || {})[p.id]) || 0 : V().orders.filter((o) => o.pid === p.id && (o.status === "paid" || o.status === "pending")).length)) : null);
  /* DOOGO CLASS 전용 강사 이름 · 사진: 두잉고 강사 계정(iid)은 그대로 두고 스토어에서만 다른 이름 · 사진으로 보여 줄 때 써요
   * ({ iid: { name, slug, photo, field } } — 스토어에서는 두잉고 쪽 이름 · 사진 · SNS · 경력 · 두잉고 페이지 링크를 쓰지 않아요).
   * 2027-01-01 대표님 요청으로 가상 강사(AI로 만든 가상 인물)를 지워 지금은 비어 있어요 */
  const STORE_AS = {};
  const storeAs = (iid) => (iid && Object.prototype.hasOwnProperty.call(STORE_AS, iid) ? STORE_AS[iid] : null);
  /** 스토어에서 쓰는 강사 브랜드 정보 (STORE_AS 강사는 두잉고 정보 대신 빈 값 + 스토어 분야) */
  const insBrand = (iid) => { const a = storeAs(iid); if (a) return { instructor: a.name, field: a.field, photo: a.photo }; return ((DB.content && iid ? DB.content(iid) : null) || {}).brand || {}; };
  const insLanding = (iid) => (storeAs(iid) ? null : DB.landingOf && iid ? DB.landingOf(iid) : null);
  /** 상세 ‘두잉고 기수 강의’ 링크 (예전 화면 · React 같이): 두잉고 LIVE 기수를 여는 강사만 보여요 — VOD 만 하는 강사(강사 계정 LIVE 칸이 잠김)는 기수 강의가 없어요 (2026-12-09)
   *  STORE_AS 강사 · 강사 홈 OFF 강사는 예전처럼 빼요 · 칸이 없는 예전 강사는 LIVE 열림 (DB.tracksOf) */
  function crossIns(p, ins) { const D = window.DB; return !!(ins && p && p.iid && !storeAs(p.iid) && !ins.homeOff && (!D || !D.tracksOf || D.tracksOf(ins).live)); }
  const insPhoto = (iid) => insBrand(iid).photo || "";
  /** 강사 키: 두잉고 강사는 iid, 두잉고 계정이 없는 강사(예: 셀러훈)는 "ext:이름" — 강사진 · 스토어 노출 스위치가 이 키를 써요 */
  const tkey = (p) => (p ? p.iid || (p.creator ? "ext:" + p.creator : "") : "");
  /** 강사 사진: 두잉고 강사 브랜드 사진 → 클래스에 넣은 강사 사진(두잉고 계정 없는 강사) */
  // 두잉고 계정이 없는 강사의 기본 사진 (클래스에 사진을 따로 올리면 그 사진, ‘사진 지우기’를 하면 "none" 으로 안 보여요)
  const EXT_PH = { "시바쌤": "assets/home/shiba-profile.webp", "시바": "assets/home/shiba-profile.webp", "셀러훈": "assets/home/shiba-profile.webp" }; // 2026-11-30 셀러훈 → 시바 → 시바쌤 (예전 이름이 남은 데이터도 새 사진)
  const extPh = (name) => EXT_PH[String(name || "").trim()] || "";
  const phOf = (p) => (p ? insPhoto(p.iid) || (p.creatorPhoto === "none" ? "" : p.creatorPhoto || extPh(p.creator)) : "");
  /** 강사진 · 두잉고 카드용 프로필 사진 (2026-12-03 대표님 요청): 클래스 칸 teachPhoto 가 있으면 그 사진, 없으면 위 강사 사진(썸네일 · 상세와 같은 사진)
   *  — 2026-12-09: 두잉고 강사(브랜드 사진이 있는 강사)도 클래스에 강사진 사진(teachPhoto)을 따로 넣었으면 그 사진이 먼저예요
   *    (예: 루덴스 — 강사진 카드는 다른 강사와 키를 맞춘 사진 · 썸네일 · 상세 · 강사 소개는 브랜드 사진) · 없으면 예전처럼 브랜드 사진
   *  · STORE_AS 강사는 늘 스토어 사진 · 썸네일 · 상세 · 공유 그림은 그대로 phOf(브랜드 사진 → creatorPhoto) */
  const teachPh = (p) => (p ? (storeAs(p.iid) ? insPhoto(p.iid) : p.teachPhoto && p.teachPhoto !== "none" ? p.teachPhoto : phOf(p)) : "");
  /* 강사 스토어 노출 (마스터 › VOD 클래스 관리 › 강사 노출): 끈 강사의 클래스 · 배너 · 강사진 카드는 스토어에서 빠지고 새로 살 수 없어요.
   * 클래스는 지우지 않고 판매 상태도 그대로라 다시 켜면 돌아와요. 이미 산 회원은 내 강의실에서 그대로 들어요 */
  const insOff = () => (Array.isArray(V().insOff) ? V().insOff : []);
  // showOff: 강사 노출을 꺼 둔 강사라도 이 상품만은 스토어에 보여요 (예: 강의는 다른 플랫폼 계약이라 숨기고, 종이책은 팔 때)
  const insShown = (p) => !p || !!p.showOff || insOff().indexOf(tkey(p)) < 0;
  /** 두잉고 소개(/doinggo) 강사 카드 줄 (2026-11-30) — home.js 카드와 마스터 › 강사 플랫폼 관리 ‘두잉고 소개 강사 카드 순서’가 같이 써요
   *  · 두잉고 LIVE 강사(마스터가 ‘두잉고 소개 · 수강생 로그인 강사 목록에 보이기’를 끈 강사 homeOff 빼고)
   *  · VOD 만 하는 강사(두잉고 계정 없이 크리에이터 이름만 올린 클래스 · LIVE 가 잠긴 VOD 강사 계정) — 스토어 판매 중 · 오픈 예정 클래스가 있고 스토어 숨김이 아닐 때 · 강사마다 카드 하나
   *  · 순서: 저장된 V().dgOrder(강사 키 — LIVE 강사는 id, VOD 카드는 tkey)가 있으면 그 순서, 목록에 없는 강사(새로 들어온 강사)는 그 뒤에 원래 순서
   *    (저장이 없으면 문대표 → 초이 → 나머지 LIVE → VOD 카드) · 돌려주는 값 { k, live, ins(LIVE 강사) | p(VOD 클래스) · name } */
  const DG_FIRST = ["moon", "choi"];
  function dgLineup() {
    const D = window.DB;
    if (!D || !D.liveInstructors) return [];
    const rank = (id) => { const i = DG_FIRST.indexOf(id); return i < 0 ? 99 : i; };
    const out = D.liveInstructors().filter((x) => !x.homeOff).slice().sort((a, b) => rank(a.id) - rank(b.id)).map((x) => ({ k: x.id, live: true, ins: x, name: ((((D.content ? D.content(x.id) : null) || {}).brand || {}).instructor || x.displayName || "") })); // 두잉고 카드 제목과 같은 강사 이름 (STORE_AS 스토어 전용 이름 아님)
    const off = insOff(), seen = {};
    const vodAcc = (iid) => { const ins = D.instructor ? D.instructor(iid) : null; return !!ins && ins.status === "active" && !ins.homeOff && !!D.tracksOf && !D.tracksOf(ins).live; };
    (V().products || []).filter((p) => (p.iid ? vodAcc(p.iid) && (p.creator || D.instructor(p.iid).displayName) : !!p.creator) && (p.status === "on" || p.status === "soon" || (p.status === "hidden" && p.teachKeep)) && off.indexOf(tkey(p)) < 0).forEach((p) => { // teachKeep: 클래스는 숨겨도 강사진엔 그대로 (2027-01-02)
      const k = tkey(p);
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ k, live: false, p, name: p.creator || D.instructor(p.iid).displayName });
    });
    const ord = Array.isArray(V().dgOrder) ? V().dgOrder : [];
    if (!ord.length) return out;
    const at = (c) => { const i = ord.indexOf(c.k); return i < 0 ? ord.length : i; };
    return out.map((c, i) => [c, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map((x) => x[0]);
  }
  /** 강사별 정산 비율 (마스터 › 주문 · 매출 · 정산 › 강사별 비율 · 가격에서 강사와 조율해 확정) — 키는 두잉고 강사 iid, 두잉고 계정이 없으면 "ext:이름" */
  const insRate = (key) => (key && V().insRates && V().insRates[key]) || null;
  const rateNum = (r, k) => (r && r[k] != null && r[k] !== "" && Number(r[k]) >= 0 ? Number(r[k]) : null);
  /* 정산 비율 종류: 강사별 · 종류별로 마스터가 정해요 (기본 강사 5 : 플랫폼 5). 재수강(재결제) · 예전 1년 연장권도 VOD 강의 비율 */
  const RATE_KEYS = [["vod", "VOD 강의", "수강권 · 재수강(재결제)"], ["ebook", "전자책", "PDF 전자책"], ["book", "종이책", "택배로 보내는 종이책 (배송비 제외)"], ["live", "LIVE · 오프라인", "유료 LIVE · 오프라인 강의"], ["coach", "1:1 코칭권", "강사님이 직접 답하는 코칭권"], ["tea", "TEA TIME", "강사님과 Zoom 만남"]];
  const pct01 = (v) => (v != null && v !== "" && Number(v) >= 0 && Number(v) <= 100 ? Number(v) : null);
  /** 기본 비율 (마스터 설정 · 비우면 VOD 50 · 코칭 · TEA TIME 은 예전 ‘부가 상품’ 칸) */
  function rateDef(k) {
    const st = STG(), d = st.rates || {};
    let n = pct01(d[k]);
    if (n == null && k !== "coach" && k !== "tea") n = pct01(st.share);
    if (n == null && (k === "coach" || k === "tea")) n = pct01(st.addonShare);
    return n == null ? 50 : n;
  }
  // 한 번의 확정에서 그 종류 비율 (예전 확정은 vod · addon 두 칸뿐이라 그 값으로)
  function entryRate(e, k) {
    if (!e) return null;
    let n = pct01(e[k]);
    if (n == null && k === "book") n = pct01(e.ebook);
    if (n == null && (k === "ebook" || k === "live" || k === "book")) n = pct01(e.vod);
    if (n == null && (k === "coach" || k === "tea")) n = pct01(e.addon);
    return n;
  }
  // 적용 시작일 (예전 확정 · 처음 기본 계약은 시작일이 없어 처음부터)
  const entryFrom = (e) => Number(e && e.from) || 0;
  /** 그 시각에 효력이 있던 비율 — 비율을 바꿔도 그 전에 결제한 주문은 그때 비율로 정산해요 (at 없으면 지금 · 적용 시작일이 아직 안 온 비율은 그날부터)
   * 시작일이 지난 확정 가운데 가장 나중에 확정한 것: 새로 확정하면 그 시작일부터 앞 확정을 덮어요 */
  function rateAt(key, k, at) {
    const r = insRate(key);
    if (!r) return rateDef(k);
    const t = at || Date.now();
    let use = null;
    (r.hist || []).concat([r]).forEach((e) => { if (e && entryFrom(e) <= t && (!use || (Number(e.at) || 0) >= (Number(use.at) || 0))) use = e; });
    const n = use ? entryRate(use, k) : null;
    return n == null ? rateDef(k) : n;
  }
  /** 적용 시작일이 아직 안 온 확정 (예정 비율 · 그날부터 이 숫자로 정산해요) */
  function rateNext(key) {
    const r = insRate(key);
    if (!r || !(entryFrom(r) > Date.now())) return null;
    const o = { from: entryFrom(r) };
    RATE_KEYS.forEach((x) => { const n = entryRate(r, x[0]); o[x[0]] = n == null ? rateDef(x[0]) : n; });
    return o;
  }
  /** 클래스 종류 → 비율 종류 */
  const rateKeyOfP = (p) => (typeOf(p) === "ebook" ? "ebook" : isBook(p) ? "book" : isEvent(p) ? "live" : "vod");
  /** 강의 판매 비율: 강의별 계약 → 강사 · 종류별 비율 → 기본(강사 50%) */
  const shareOf = (p) => { if (p.share != null && p.share !== "") return Number(p.share); return rateAt(tkey(p), rateKeyOfP(p), 0); };
  const monthsTxt = (d) => (d % 365 === 0 ? (d / 365 * 12) + "개월" : d % 30 === 0 ? (d / 30) + "개월" : d + "일");
  /** 가격 · 수강권을 아직 정하지 않은 오픈 예정 VOD (클래스 칸 priceTbd · 2026-12-09 루덴스 v16): 가격 자리 · 수강 기간을 ‘오픈 때 공개’로 (‘무료’ · ‘평생 소장’이 아니에요)
   *  마스터가 가격을 넣거나 판매 중으로 바꾸면 저절로 꺼져요 */
  const tbdOf = (p) => !!(p && p.priceTbd && p.status === "soon" && typeOf(p) === "vod" && !(priceOf(p) > 0));
  const accessTxt = (p) => (typeOf(p) === "ebook" ? "평생 소장" : isBook(p) ? "택배 배송 · " + shipFeeTxt(p) : isEvent(p) ? (p.replayDays ? "다시보기 " + p.replayDays + "일" : "1회 진행") : tbdOf(p) ? "수강권 오픈 때 공개" : plansOf(p).length ? plansOf(p).map((x) => x.label).join(" · ") + " 수강권" : p.accessDays ? monthsTxt(p.accessDays) + " 시청" : "평생 소장");
  const accOf = (p) => (p.color && p.color[1]) || ACC[0];
  const pledgesOf = (pid) => V().pledges.filter((x) => x.pid === pid && !x.hidden).sort((a, b) => b.at - a.at);
  const isNewP = (p) => now() - (p.createdAt || 0) < 21 * 864e5;
  const isUpd = (p) => !!p.updatedAt && DB.date.diffDays(today(), p.updatedAt) <= 30;
  /* ---------- 최신성 업데이트 (2026-11) ----------
   * 강사 · 마스터가 강의 일부를 다시 찍거나 새 강의를 더하면 ‘최신성 업데이트’로 남겨요 (강사센터 · 마스터 › 클래스 목록 › 최신성 업데이트)
   *  - 클래스 p.upds [{ id, at(YYYY-MM-DD), title, n:{ new, upd }, by, byName, notify }] — 최근 것이 앞, 20개까지 · p.updatedAt = 마지막 업데이트 날 (카드 ‘UPDATE’ 배지 30일)
   *  - 강의마다 l.fresh { k: "new" | "upd", at } → 상세 커리큘럼 · 강의실 목록에 NEW · UPDATE 배지 (FRESH_DAYS 동안)
   *  - 상세 위쪽(해시태그 아래)에 “YYYY년 M월 최신 내용으로 업데이트된 강의예요” 띠 → 누르면 커리큘럼으로 */
  const FRESH_DAYS = 365;
  const updsOf = (p) => (p && Array.isArray(p.upds) ? p.upds : []);
  const lastUpd = (p) => updsOf(p)[0] || (p && p.updatedAt ? { at: p.updatedAt, title: "" } : null);
  const freshOf = (l) => { const f = l && l.fresh; return f && (f.k === "new" || f.k === "upd") && /^\d{4}-\d{2}-\d{2}$/.test(f.at || "") && DB.date.diffDays(today(), f.at) <= FRESH_DAYS ? f : null; };
  const freshTag = (l) => { const f = freshOf(l); return f ? '<span class="vd-fresh vd-fresh-' + f.k + '" title="' + f.at.slice(0, 4) + "년 " + Number(f.at.slice(5, 7)) + "월 " + (f.k === "new" ? "새로 추가된" : "다시 찍은") + ' 강의">' + (f.k === "new" ? "NEW" : "UPDATE") + "<small>" + f.at.slice(2, 7).replace("-", ".") + "</small></span>" : ""; };
  const ymTxt = (d) => { const x = DB.date.parseDate(d); return x.getFullYear() + "년 " + (x.getMonth() + 1) + "월"; };
  const freshCnt = (ls) => ({ n: ls.filter((l) => (freshOf(l) || {}).k === "new").length, u: ls.filter((l) => (freshOf(l) || {}).k === "upd").length });
  function freshBand(p) {
    const u = lastUpd(p); if (!u || typeOf(p) !== "vod" || !/^\d{4}-\d{2}-\d{2}/.test(u.at || "")) return "";
    const c = freshCnt(lessons(p));
    return '<button type="button" class="vd-fresh-band" data-v="jump" data-to="vd-s-curri"><span class="vd-fresh-ic">' + icon("refresh", "sm") + '</span><span class="vd-fresh-t"><b>' + ymTxt(u.at) + "에 최신 내용으로 업데이트된 강의예요</b><small>" + esc(u.title || p.updNote || "새로운 방법이 나오면 강의와 자료를 계속 업데이트해 드려요") + "</small></span>" +
      (c.n || c.u ? '<span class="vd-fresh-n">' + (c.n ? "<em class=\"n\">NEW " + c.n + "</em>" : "") + (c.u ? "<em>UPDATE " + c.u + "</em>" : "") + "</span>" : "") + '<i class="vd-fresh-go">' + icon("chevRight", "xs") + "</i></button>";
  }
  // 회원 · 세션 — 시안은 늘 체험 계정으로 로그인 (로그아웃하면 이 탭에서만 풀림)
  function me() {
    if (SRV()) { const r = DB.remote.me, sid = r && r.vod && r.vod.mid, sm = sid ? V().members.find((x) => x.id === sid) || null : null; return sm && !sm.blocked ? sm : null; }
    let id = ls.get(KEY_ME);
    if (!id && !ss.get(KEY_OUT) && V().members.some((m) => m.id === "vm-demo")) { id = "vm-demo"; ls.set(KEY_ME, id); }
    const m = id ? V().members.find((x) => x.id === id) || null : null;
    return m && !m.blocked ? m : null;
  }
  const setMe = (id) => { ls.set(KEY_ME, id || null); ss.set(KEY_OUT, id ? null : "1"); try { const s = DB.session.student(); if (s && s.vodMid && s.vodMid !== id) DB.session.setStudent(null); } catch (e) {} };
  function ownOrder(mid, pid) { return V().orders.find((o) => o.mid === mid && o.pid === pid && o.status === "paid" && isAccess(o)) || null; }
  const pendOrder = (mid, pid) => (mid ? V().orders.find((o) => o.mid === mid && o.pid === pid && o.status === "pending" && isAccess(o)) || null : null);
  function owns(mid, pid) { return accessEnd(mid, pid) > now(); }
  /* ---------- 수강권 · 부가 상품 ----------
   * VOD 유료 강의는 수강권 기간을 골라서 사요: 6개월(180일) · 12개월(365일 · 추천) — 탈잉처럼 두 가지만 (2026-11, 예전 3년 수강권은 팔지 않아요)
   * 클래스마다 가격을 정하고, 비우면 6개월 = 판매가 · 12개월 = × 1.1 (천 원 단위). 화면에는 ‘월 가격’(총액 ÷ 개월 수, 100원 올림)을 크게 + 총액을 함께 보여요
   * 부가 상품: 1:1 코칭권 (횟수 · 사용 기간 · 가격) · 강사님과 TEA TIME (시간 · 가격)
   * 주문 kind: course(수강권) · extend(예전 1년 연장권 — 이제 팔지 않고 재수강 할인으로 바뀜) · coach(1:1 코칭권) · tea(TEA TIME). 예전 주문은 kind 없이 course로 봐요 */
  const PLAN_DAYS = window.DCS.price.PLAN_DAYS;
  const PLAN_OLD = { 1095: "3년" }; // 예전에 판 수강권 이름 (주문 · 정산 화면에서만)
  const r1k = window.DCS.price.r1k;
  const planLabel = (d) => { const x = PLAN_DAYS.find((y) => y[0] === Number(d)); return x ? x[1] : PLAN_OLD[Number(d)] || monthsTxt(Number(d) || 0); };
  const perMonth = window.DCS.price.perMonth;
  function plansOf(p) { return PRC().plansOf(p); }
  const defPlan = (p) => PRC().defPlan(p);
  const planOf = (p, d) => PRC().planOf(p, d);
  /* ---------- 재수강 할인 (2026-11) ----------
   * 수강 기간이 끝난 강의를 다시 사면 수강권(6개월 · 12개월) 가격에서 자동으로 40% 할인 (마스터 › VOD 설정에서 % · 켜고 끄기 — settings.rebuy)
   * 할인된 금액이 그대로 정산 기준액(o.sale)이라, 할인은 강사 : 플랫폼이 정산 비율(기본 5 : 5)대로 함께 나눠요. 쿠폰과는 함께 쓰지 않아요 (포인트는 써요)
   * 서버(_lib/vod.js quote)가 회원 주문으로 다시 확인해요. 주문에는 rebuy { pct, was(할인 전 판매가) } 가 남고, 관리 화면에는 ‘재결제’로 보여요 */
  const rebuySet = () => PRC().rebuySet();
  const rbPrice = window.DCS.price.rbPrice;
  /** 이 회원이 지금 재수강 할인을 받는지 → 할인 % (아니면 0): 예전에 이 강의를 수강했고(결제 완료) 지금은 수강 기간이 끝났을 때 */
  const rebuyOf = (mid, p) => { const r = rebuySet(); return r.on && !!mid && !!p && plansOf(p).length > 0 && hadCourse(mid, p.id) && !owns(mid, p.id) ? r.pct : 0; };
  /** 이 회원 기준 수강권 목록 — 재수강이면 할인가(sale) · 할인 전(was) */
  function plansFor(p, mid) {
    const pct = mid ? rebuyOf(mid, p) : 0, ps = plansOf(p);
    return pct ? ps.map((y) => { const sale = rbPrice(y.sale, pct); return Object.assign({}, y, { was: y.sale, rb: pct, sale, day: Math.round(sale / y.d), month: perMonth(sale, y.mo) }); }) : ps;
  }
  const planFor = (p, d, mid) => { const ps = plansFor(p, mid); return ps.find((x) => x.d === Number(d)) || ps.find((x) => x.d === 365) || ps[0] || null; };
  const y365 = (p) => PRC().y365(p);
  const STG = () => V().settings;
  function coachOf(p) { return PRC().coachOf(p); }
  const TEA_MODE = { online: "온라인 화상 (Zoom)", offline: "오프라인 만남", both: "온라인 · 오프라인 중 선택" };
  // TEA TIME 은 Zoom(온라인 화상)으로만 진행해요 — 예전 오프라인 · 선택 설정도 Zoom 으로
  function teaOf(p) { return PRC().teaOf(p); }
  const extendPct = () => PRC().extendPct();
  function extendOf(p) { return PRC().extendOf(p); }
  const addonShare = (iid) => rateAt(iid, "coach", 0);
  /** 광고비 강사 분담 비율 (기본 50% · 강사 5 : 플랫폼 5) */
  const adSplitOf = (iid) => { const r = rateNum(insRate(iid), "ad"); if (r != null) return r; const v = STG().adSplit, n = Number(v); return v != null && v !== "" && n >= 0 && n <= 100 ? n : 50; };
  /** 그 달 이 강사 VOD에 쓴 광고비 (마스터가 실제 집행액을 적어요) */
  const adOf = (iid, ym) => (V().adSpend || []).filter((x) => x.iid === iid && x.ym === ym);
  /** 강사 화면에 보여 줄 지금 비율 (빈 칸은 기본값으로 채워서) */
  const rateOf = (key) => { const r = insRate(key) || {}, o = { addon: rateAt(key, "coach", 0), ad: adSplitOf(key), memo: r.memo || "", at: r.at || 0, from: r.from || r.at || 0, by: r.by || "", hist: r.hist || [], next: rateNext(key) }; RATE_KEYS.forEach((x) => { o[x[0]] = rateAt(key, x[0], 0); }); return o; };
  const KIND = { course: "수강권", extend: "1년 연장권", coach: "1:1 코칭권", tea: "TEA TIME" };
  const kindOf = (o) => (o && KIND[o.kind] ? o.kind : "course");
  const isAccess = (o) => kindOf(o) === "course" || kindOf(o) === "extend";
  /* ---------- 정산 비율 (v16) ----------
   * 기본: VOD 판매 강사 50% : 플랫폼 50% (촬영 · 편집 · 스튜디오 · 장비 · 운영은 플랫폼이 맡고, 강사는 강의 자료(PPT)를 준비)
   * 광고비: 마스터가 달마다 실제 집행액을 적고, 강사 50% : 플랫폼 50%로 나눠 강사 몫은 그 달 정산에서 빼요
   * 강사와 따로 조율한 비율은 마스터가 강사별로 확정 → 강사센터 › 판매 정산에 그대로 보여요. 강의별 계약 비율이 있으면 그게 먼저
   * 정산 기준액 (2026-11 확정) = 할인 전 판매가 − 온드미디어 RS − PG 결제 수수료 → × 강사 비율 = 정산액(부가세 포함). 쿠폰 · 포인트 할인은 플랫폼 부담
   * 유입 경로(강사 링크 · 광고 · 플랫폼)는 판매 분석용으로 주문에 남지만, 비율은 바꾸지 않아요 */
  const SH_DEF = { share: 50, shareIns: 50, shareAd: 50, launchShare: 50, launchDays: 0 };
  const shSet = (k) => { const v = STG()[k], n = Number(v); return v != null && v !== "" && n >= 0 ? n : SH_DEF[k]; };
  const ATTR = "dc:attr", ATTR_DAYS = 7;
  function catchAttr() {
    const qs = new URLSearchParams(ROUTE.hash.split("?")[1] || ""), by = qs.get("by"), um = String(qs.get("utm_medium") || "").toLowerCase();
    try {
      if (by && /^[\w-]{1,40}$/.test(by)) localStorage.setItem(ATTR, JSON.stringify({ ch: "ins", iid: by, at: now() }));
      else if (/^(ad|ads|paid|cpc|cpm|display|paid_social)$/.test(um)) localStorage.setItem(ATTR, JSON.stringify({ ch: "ad", at: now() }));
      // 온드미디어 홍보 링크: /vod/p/<상품>?rs=<코드> — 주소의 rs 는 그대로 둬요(유튜브 앱 안 브라우저에서 ‘다른 브라우저로 열기’를 해도 이어지게)
      const rc = rsCode(qs.get("rs")), pm = /^#\/vod\/p\/([\w-]{1,40})/.exec(ROUTE.hash || "");
      if (rc.length >= 3 && pm) rsKeep(pm[1], rc);
      const us = String(qs.get("utm_source") || "").toLowerCase().replace(/[^\w.-]/g, "").slice(0, 30);
      if ((us || by) && !localStorage.getItem(SRC_KEY)) localStorage.setItem(SRC_KEY, JSON.stringify({ s: us || "ins", c: String(qs.get("utm_campaign") || "").slice(0, 40), m: um.slice(0, 20), by: by && /^[\w-]{1,40}$/.test(by) ? by : "", at: now() }));
    } catch (e) {}
  }
  // 회원 DB: 가입할 때 처음 들어온 경로를 남기고 지워요 · 광고성 정보 수신 동의는 언제 · 어디서 · 무엇을 동의했는지 기록해요
  function takeSrc() { let x = null; try { x = JSON.parse(localStorage.getItem(SRC_KEY) || "null"); localStorage.removeItem(SRC_KEY); } catch (e) {} return x && x.s ? x : { s: "direct", at: now() }; }
  function consentOf(on, at, how) { const t = at || now(); return { mkt: !!on, ch: on ? ["sms", "email", "kakao"] : [], night: false, at: t, log: [{ at: t, on: !!on, how: how || "가입" }] }; }
  const CH3 = [["sms", "문자"], ["email", "이메일"], ["kakao", "카카오톡"]];
  const chOn = (m, k) => (m.consent ? !!m.consent.mkt && (m.consent.ch || []).indexOf(k) >= 0 : !!m.marketing);
  function setConsent(m, f) {
    const c = m.consent || consentOf(m.marketing, m.createdAt), on = !!f.mkt.checked, pick = CH3.map((x) => x[0]).filter((k) => f["ch_" + k] && f["ch_" + k].checked), ch = on ? (pick.length ? pick : CH3.map((x) => x[0])) : [], night = on && !!(f.night && f.night.checked);
    if (c.mkt !== on || String(c.ch || []) !== String(ch) || !!c.night !== night) { if (on && !c.mkt) c.at = now(); if (!on && c.mkt) c.offAt = now(); c.log = (c.log || []).concat([{ at: now(), on, ch, night, how: "마이페이지" }]).slice(-20); Object.assign(c, { mkt: on, ch, night }); }
    m.consent = c; m.marketing = on;
  }
  // 로그인한 회원이 스토어를 쓰는 동안 마지막 방문 시각을 남겨요 (1시간에 한 번) — 회원 DB ‘최근 활동’ · 이탈 위험 계산에 써요
  function touchSeen() { const id = ls.get(KEY_ME); if (!id) return; const m = V().members.find((x) => x.id === id); if (m && (!m.seenAt || now() - m.seenAt > 36e5)) { m.seenAt = now(); save(); } }
  function chOf(p) {
    let a = null; try { a = JSON.parse(localStorage.getItem(ATTR) || "null"); } catch (e) {}
    if (!a || !(now() - a.at < ATTR_DAYS * 864e5)) return "web";
    return a.ch === "ins" ? (p && p.iid && a.iid === p.iid ? "ins" : "web") : a.ch === "ad" ? "ad" : "web";
  }
  // 새 클래스 오픈 프로모션: 처음 ‘판매 중’이 된 날(openedAt)부터 정해진 날 동안
  const launchOn = (p, at) => { const d = shSet("launchDays"); return d > 0 && !!p && !!p.openedAt && (at || now()) - p.openedAt < d * 864e5; };
  function shareFor(p, ch, addon) {
    return addon ? addonShare(p && p.iid) : shareOf(p);
  }
  const CH_TXT = { web: "플랫폼 유입", ins: "강사 링크", ad: "플랫폼 광고", addon: "1:1 코칭 · TEA TIME" };
  // 정산 계산 규칙은 화면 · 서버 공용 모듈(shared/settle.js — Next.js 전환 2단계)에 있어요. 여기서는 이 화면의 설정(수수료율 · RS 규칙 · 정산 비율)만 넘겨요
  const ST = window.DCS.settle;
  const baseOf = ST.baseOf;
  const supplyOf = ST.supplyOf;
  /** 주문 → 비율 종류 · 강사 키 */
  const rateKeyOf = (o) => { const k = kindOf(o); return k === "coach" ? "coach" : k === "tea" ? "tea" : rateKeyOfP(product(o.pid) || {}); };
  const keyOfOrder = (o) => { const p = product(o.pid) || {}; return o.iid || p.iid || (p.creator ? "ext:" + p.creator : ""); };
  /** 주문 정산 비율: 주문에 남은 비율 → 강의별 계약(수강권) → 결제한 때의 강사 · 종류별 비율 */
  const shareVal = (o) => {
    if (o.share != null && o.share !== "") return Number(o.share);
    const p = product(o.pid) || {};
    if (isAccess(o) && p.share != null && p.share !== "") return Number(p.share);
    return rateAt(keyOfOrder(o), rateKeyOf(o), o.paidAt || o.at || 0);
  };
  /* 정산 · 세금계산서 기준 — 2026-11 하나로 고정 (std)
   *  정산액 = (할인 전 판매가 − 온드미디어 RS − PG 결제 수수료) × 강사 비율(기본 50%) — 부가세가 들어 있는 금액
   *  사업자 강사: 정산액 그대로 지급 · 강사님이 (주)두고홀딩스에 정산액(부가세 포함)으로 세금계산서
   *  개인 강사(프리랜서 3.3%): 정산액 ÷ 1.1(부가세 전 금액)에서 사업소득 3.3% 원천징수 후 지급
   *  예) 판매 1,000만 원 → RS · PG 수수료 빼고 500만 원 → 강사 250만 원 · 플랫폼 250만 원
   *      사업자: 250만 원 지급(세금계산서 250만 원) · 개인: 250만 ÷ 1.1 = 227만 2,727원 − 3.3% → 219만 7,737원 지급
   *  예전 기준(gross · net · supply)은 이미 확정한 명세서를 그때 기준 그대로 보여 줄 때만 써요 */
  const TAX_MODES = { std: "판매가 − RS − PG 수수료 기준 (사업자 세금계산서 · 개인 3.3%)", gross: "판매 총액 세금계산서 (예전)", net: "정산액 세금계산서 (예전)", supply: "공급가액 기준 (예전)" };
  /* 환불 받을 계좌의 은행 — 토스페이먼츠 은행 코드(두 자리 · 가상계좌 환불에 그대로 보내요) · 화면 이름 (shared/refund.js 공용 · 2026-11 포트원에서 바꿈)
   * 예전 영문 코드로 저장된 계좌도 이름이 나와요 (bankName · acctFields 가 토스 코드로 맞춰요) */
  const BANKS = window.DCS.refund.BANKS, bankName = window.DCS.refund.bankName, bankCodeOf = window.DCS.refund.bankCode;
  /** 환불 계좌 칸 (회원 환불 요청 · 마스터 환불 창 같이) */
  const acctFields = (a, pre) => { a = a || {}; pre = pre || "ra"; return '<div class="ra-f"><select name="' + pre + 'Bank" aria-label="은행"><option value="">은행 고르기</option>' + BANKS.map((x) => '<option value="' + x[0] + '"' + (bankCodeOf(a.bank) === x[0] ? " selected" : "") + ">" + x[1] + "</option>").join("") + '</select><input name="' + pre + 'No" inputmode="numeric" maxlength="30" placeholder="계좌번호 (- 없이)" value="' + esc(a.number || "") + '" aria-label="계좌번호"><input name="' + pre + 'Holder" maxlength="20" placeholder="예금주" value="' + esc(a.holder || "") + '" aria-label="예금주"></div>'; };
  /** 환불 계좌 읽기 → { bank, number, holder } 또는 오류 문구 */
  const acctRead = (f, pre) => { pre = pre || "ra"; const g = (n) => String((f.elements.namedItem(pre + n) || {}).value || "").trim(); const a = { bank: g("Bank"), number: g("No").replace(/[^0-9]/g, ""), holder: g("Holder").replace(/\s+/g, " ") };
    if (!a.bank || !BANKS.some((x) => x[0] === a.bank)) return { err: "환불 받을 은행을 골라 주세요." };
    if (a.number.length < 8 || a.number.length > 20) return { err: "계좌번호를 숫자로 정확히 적어 주세요." };
    if (!a.holder) return { err: "예금주 이름을 적어 주세요." };
    return { acct: a }; };
  const taxMode = () => "std";
  /* PG 결제 수수료 — 결제수단별 [%, 건당 원] (마스터 › 매출 리포트 › 수수료율에서 PG 계약대로) · 강사 정산 기준액에서 빼요 (2026-11) */
  const PG_FEE_DEF = ST.PG_FEE_DEF;
  const PG_KEYS = ST.PG_KEYS;
  const payKeyOf = ST.payKeyOf;
  const pgRate = (k) => ST.pgRate((STG() || {}).pgFee, k);
  /** 이 주문의 PG 결제 수수료 (고객 결제액 × 수수료율 + 건당) — 무료 · 쿠폰 · 포인트 결제는 0원 */
  const pgFeeOf = (o) => ST.pgFeeOf((STG() || {}).pgFee, o);
  /** 정산 공제 결제 수수료 (2026-11-15 결제분부터 고정 7.5% · 마스터 설정 settleFee) — 강사 정산 · 명세서에 쓰는 수수료.
   *  실제 PG 수수료(pgFeeOf)는 매출 리포트의 플랫폼 이익에만 써요 */
  const settleFeePct = () => ST.settleFeePct(STG() || {});
  const settleFeeOf = (o) => ST.settleFeeOf(STG() || {}, o);
  /* ---------- 온드미디어(YouTube 채널 팀) RS ----------
   * 홍보 링크 /vod/p/<상품>?rs=<코드> 로 들어오면 이 브라우저에 { 코드, 누른 때 } 를 상품마다 기억해요 (같은 상품은 마지막 링크가 이겨요).
   * 그 상품을 기간(기본 30일) 안에 사면 결제할 때 서버로 보내고, 서버가 코드 · 기간 · 상품을 다시 확인해 주문에 rs 를 남겨요 (api/_lib/media.js).
   * RS = (판매가 − 환불) × (1 − PG 공제 %) × RS % — 강사 정산은 판매가에서 RS 를 먼저 뺀 금액 × 강사 비율이에요 (회사소개서 정산 구조).
   * RS % 는 주문에 남은 값(그때 비율) 그대로라, 나중에 구독자 수 · 비율을 바꿔도 지난 주문은 그대로예요. 종이책 · 코칭권 · TEA TIME · 연장권은 RS 가 없어요. */
  const RS_KEY = "dc:rs", RS_DEF = ST.RS_DEF;
  function rsRules() { return ST.rsRules(STG() && STG().rs); }
  /** 계정의 RS %: 마스터가 직접 정했으면 그 값, 아니면 구독자 수가 기준 이상이면 높은 %(20), 미만이면 낮은 %(10) */
  const rsRateOf = (acc, R) => ST.rsRateOf(acc, R || rsRules());
  const rsCode = ST.rsCode;
  const rsProduct = ST.rsProduct;
  /** 이 주문의 온드미디어 RS (환불 전 전체 · 부가세 포함 · 10원 아래 버림) — 부분 환불은 화면이 남은 비율만큼 줄여요 */
  const rsOf = ST.rsOf;
  /** 강사 정산액 = (할인 전 판매가 − 온드미디어 RS − 결제 수수료(정산 공제)) × 강사 비율 · 10원 아래 버림 (부가세가 들어 있는 금액) */
  const insBase = (o) => ST.insBase(STG() || {}, o);
  const insAmt = (o) => ST.insAmt(STG() || {}, o, shareVal(o));
  function rsMap() { try { const m = JSON.parse(localStorage.getItem(RS_KEY) || "{}"); return m && typeof m === "object" && !Array.isArray(m) ? m : {}; } catch (e) { return {}; } }
  function rsKeep(pid, c) {
    try {
      const m = rsMap(), t = now(); m[pid] = { c, at: t };
      // 1년 지난 기록은 지우고 40개까지만
      Object.keys(m).forEach((k) => { if (!m[k] || !(t - m[k].at < 365 * 864e5)) delete m[k]; });
      Object.keys(m).sort((a, b) => m[b].at - m[a].at).slice(40).forEach((k) => delete m[k]);
      localStorage.setItem(RS_KEY, JSON.stringify(m));
    } catch (e) {}
  }
  /** 이 상품을 지금 사면 서버로 보낼 링크 기록 (기간 안일 때만) */
  function rsFor(pid) { const x = pid ? rsMap()[pid] : null; return x && x.c && now() - x.at >= 0 && now() - x.at < rsRules().days * 864e5 ? { c: rsCode(x.c), p: pid, at: x.at } : null; }
  /** 시안(서버 없음)에서 주문을 만들 때: 서버와 같은 확인으로 rs */
  function rsLocal(p, k, sale) {
    const x = rsFor(p && p.id);
    if (!x || k !== "course" || !(sale > 0) || !rsProduct(p)) return null;
    const acc = ((window.DB && DB.data && DB.data.media) || []).find((a) => a && a.status === "active" && rsCode(a.code) === x.c);
    if (!acc) return null;
    const R = rsRules();
    return { mid: acc.id, code: rsCode(acc.code), ch: String(acc.channel || acc.name || "").slice(0, 60), rate: rsRateOf(acc, R), pg: R.pg, at: x.at };
  }
  /** 홍보 링크 주소 — 정식 주소에서는 언제나 https://www.doogoclass.com 으로 (다른 주소로 들어와 복사해도 같은 링크) */
  const rsUrl = (pid, code) => { const h = "#/vod/p/" + encodeURIComponent(pid) + "?rs=" + encodeURIComponent(rsCode(code)); return /(^|\.)doogoclass\.com$|^doogo-class\.vercel\.app$/.test(location.hostname) ? "https://www.doogoclass.com" + h.slice(1) : ROUTE.abs(h); };
  function optTxt(o) {
    const k = kindOf(o);
    if (k === "coach") return "1:1 코칭권 " + ((o.coach || {}).n || 0) + "회 · " + ((o.coach || {}).days || 0) + "일";
    if (k === "tea") return "강사님과 TEA TIME " + ((o.tea || {}).min || 60) + "분";
    if (k === "extend") return "1년 연장권 · 365일";
    if (o.ship) return "종이책 " + (Number(o.qty) || 1) + "권" + (o.shipFee ? " · 배송비 " + won(o.shipFee) : " · 무료배송");
    return o.days ? planLabel(o.days) + " 수강권" + (o.rebuy ? " · 재결제 (재수강 " + (Number(o.rebuy.pct) || 0) + "% 할인)" : "") : "";
  }
  /** 이 회원이 이 강의를 볼 수 있는 마지막 시각: 수강권 + 연장권을 이어 붙여 계산 (기간 없는 강의 Infinity · 산 적 없으면 0)
   *  테스트 계정 (2027-01-01): 산 기간이 없거나 끝났어도 테스트로 여는 강의면 기간 제한 없음(Infinity) */
  function accessEnd(mid, pid) { const e = paidEnd(mid, pid); return e > now() || !testerHas(mid, product(pid)) ? e : Infinity; }
  /* 테스트 계정 (2027-01-01 대표님 요청 · 운영 확인용 수강생 계정 · 규칙은 shared/price.js testerOn · testerCan)
   *  마스터가 회원 DB › 회원 상세에서 켜면 결제 없이 VOD 강의 · 전자책(판매 중 · 오픈 예정)을 봐요. 주문을 만들지 않아서 매출 · 정산 · 수강생 수에
   *  안 잡히고, 테스트로 연 강의에는 후기 · 다짐을 남기지 않으며, 두잉고 강의실(강사님 수강생 목록에 보여요) 대신 스토어 강의 화면에서 열려요 */
  // PLG 보다 위에 있어서 window.DCS.price 를 바로 써요 (처음 그릴 때 불려도 안전하게)
  const isTester = (mid) => { const m = mid ? V().members.find((x) => x.id === mid) : null; return !!m && window.DCS.price.testerOn(m); };
  // 서버가 잠근 강의(locked — 결제 가격표에서 숨긴 강의 · 스토어에서 숨긴 강사의 강의)는 테스트 계정이어도 열지 않아요 (서버 vodaccess.testerPids 와 같게)
  const testerHas = (mid, p) => !!p && !p.locked && window.DCS.price.testerCan(p) && isTester(mid);
  /** 테스트 계정으로만 연 강의 — 볼 수는 있지만 산 강의는 아니에요 (후기 · 두잉고 · 코칭권 · TEA TIME 막기) */
  const testOnly = (mid, pid) => { const p = product(pid); return !!p && testerHas(mid, p) && !(paidEnd(mid, pid) > now()); };
  /** 강의를 열 때 두잉고 강의실로 갈지 (테스트로만 연 강의는 스토어 강의 화면) */
  const dgGo = (mid, p) => dgOpen(p) && !testOnly(mid, p.id);
  /** 실제로 결제해서 볼 수 있는 마지막 시각 (수강권 + 연장권 · 테스트 계정 빼고) */
  function paidEnd(mid, pid) {
    const p = product(pid); if (!mid || !p) return 0;
    const os = V().orders.filter((o) => o.mid === mid && o.pid === pid && o.status === "paid" && isAccess(o)).sort((a, b) => a.paidAt - b.paidAt);
    if (!os.length) return 0;
    if (typeOf(p) !== "vod") return Infinity;
    let end = 0;
    for (const o of os) { const d = Number(o.days) || (kindOf(o) === "extend" ? 365 : Number(p.accessDays) || 0); if (!d) return Infinity; end = Math.max(end, o.paidAt) + d * 864e5; }
    return end;
  }
  const hadCourse = (mid, pid) => !!mid && V().orders.some((o) => o.mid === mid && o.pid === pid && o.status === "paid" && isAccess(o));
  const daysLeft = (mid, pid) => { const e = accessEnd(mid, pid); return e === Infinity ? Infinity : Math.ceil((e - now()) / 864e5); };
  /** 1년 연장권은 2026-11부터 팔지 않아요 → 기간이 끝나면 재수강 할인(rebuyOf)으로 다시 사요. 예전 연장권 주문은 그대로 수강 기간에 들어가요 */
  const canExtend = () => false;
  /** 재수강 할인으로 다시 살 수 있는 강의인지 (기간이 끝났을 때만) */
  const canRebuy = (mid, pid) => { const p = product(pid); return !!p && p.status === "on" && rebuyOf(mid, p) > 0; };
  /** 1:1 코칭권: 이 회원이 이 강사에게 쓸 수 있는 코칭권들 (사용 기간 안 · 끝나는 순) */
  function coachPasses(mid, iid) {
    return V().orders.filter((o) => o.mid === mid && o.status === "paid" && kindOf(o) === "coach" && o.coach && (product(o.pid) || {}).iid === iid)
      .map((o) => ({ o, end: o.paidAt + (Number(o.coach.days) || 180) * 864e5, left: Math.max(0, (Number(o.coach.n) || 0) - (Number(o.coach.used) || 0)) }))
      .filter((x) => x.end > now()).sort((a, b) => a.end - b.end);
  }
  const coachLeft = (mid, iid) => (mid ? coachPasses(mid, iid).reduce((a, x) => a + x.left, 0) : 0);
  /** 1:1 코칭 질문을 남기면 가장 먼저 끝나는 코칭권에서 1회 차감 */
  function useCoach(mid, iid, qid) { const x = coachPasses(mid, iid).find((y) => y.left > 0); if (!x) return false; x.o.coach.used = (Number(x.o.coach.used) || 0) + 1; (x.o.coach.qs = x.o.coach.qs || []).push(qid); save(); return true; }
  /** 코칭 질문 취소(답변 전 삭제) 시 돌려주기 */
  function giveBackCoach(mid, qid) { const o = V().orders.find((x) => x.mid === mid && kindOf(x) === "coach" && x.coach && (x.coach.qs || []).indexOf(qid) >= 0); if (!o) return; o.coach.qs.splice(o.coach.qs.indexOf(qid), 1); o.coach.used = Math.max(0, (Number(o.coach.used) || 0) - 1); save(); }
  /** TEA TIME: 회원(또는 강사)별 신청 내역. tea.st: req(확정 대기) · ok(일정 확정) · done(진행 완료) · cancel(취소) */
  const teasOf = (mid, iid) => V().orders.filter((o) => (!mid || o.mid === mid) && kindOf(o) === "tea" && o.tea && (o.status === "paid" || o.status === "pending") && (!iid || (product(o.pid) || {}).iid === iid)).sort((a, b) => b.at - a.at);
  const teaWhen = (t) => { if (!t || !t.when) return ""; const d = new Date(t.when); return isNaN(d) ? t.when : DB.date.fmtFull(DB.date.toStr(d)) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  function teaStTxt(o) {
    const t = o.tea || {};
    if (o.status === "pending") return "입금이 확인되면 강사님께 전달돼요";
    if (t.st === "ok") return "일정 확정 · " + teaWhen(t) + (t.where ? " · " + t.where : "");
    if (t.st === "done") return "진행 완료 · " + (teaWhen(t) || "");
    if (t.st === "cancel") return "취소됐어요";
    return "강사님 확인 중 · 희망 " + [t.d1, t.d2].filter(Boolean).map((d) => DB.date.fmtMD ? DB.date.fmtMD(d) : d).join(" / ") + (t.slot ? " " + t.slot : "");
  }
  const TEA_ST = { req: ["확정 대기", "warn"], ok: ["일정 확정", "ok"], done: ["진행 완료", "mute"], cancel: ["취소", "mute"] };
  // 커피잔 · 수강권 아이콘 (icons.js에 없는 것만 여기서)
  const ICX = { coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>', ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>' };
  const icx = (n, cls) => '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICX[n] || "") + "</svg>";
  const prog = (mid, pid) => { const v = V(); v.progress[mid] = v.progress[mid] || {}; return (v.progress[mid][pid] = v.progress[mid][pid] || { done: {}, last: "" }); };
  const pctDone = (mid, pid) => { const p = product(pid), lz = p ? lessons(p) : []; if (!lz.length) return 0; const d = prog(mid, pid).done; return Math.round(lz.filter((l) => d[l.id]).length / lz.length * 100); };
  /* ---------- 두잉고 VOD 버전 연결 ----------
   * DOOGO CLASS에서 강사의 VOD(type vod)를 산 회원은 그 강사의 두잉고 ‘VOD 버전’을 써요 (교재 · 업데이트 소식 · 질문 · 체크리스트).
   * 처음 들어올 때 두잉고 수강생 기록(track: "vod", 가상 기수 vod:강사ID)을 만들고, 수강 기간이 끝나거나 환불하면 VOD 버전도 닫혀요 */
  const dgIns = (p) => { const ins = p && p.iid && DB.instructor ? DB.instructor(p.iid) : null; return ins && ins.status === "active" ? ins : null; };
  const dgOpen = (p) => !!p && typeOf(p) === "vod" && p.dg !== false && !!dgIns(p);
  const last4 = (ph) => String(ph || "").replace(/\D/g, "").slice(-4);
  /** 이 회원이 지금 볼 수 있는 이 강사의 VOD 주문들 ({ o, p }) */
  function vodOrdersOf(mid, iid) {
    const seen = {};
    return V().orders.filter((o) => o.mid === mid && o.status === "paid").sort((a, b) => b.paidAt - a.paidAt).map((o) => ({ o, p: product(o.pid) }))
      .filter((x) => x.p && x.p.iid === iid && dgOpen(x.p) && owns(mid, x.p.id) && !seen[x.p.id] && (seen[x.p.id] = 1));
  }
  const vodAccess = (mid, iid) => !!mid && vodOrdersOf(mid, iid).length > 0;
  /** 강사별 VOD 구매자: 두잉고 입장 여부 · 진도 · 최근 공부한 날 */
  function buyersOf(iid) {
    const v = V(), by = {};
    v.orders.forEach((o) => { if ((o.status !== "paid" && o.status !== "refunded") || !isAccess(o)) return; const p = product(o.pid); if (!p || p.iid !== iid || typeOf(p) !== "vod") return; (by[o.mid] = by[o.mid] || []).push({ o, p }); });
    const sts = DB.vodStudentsOf ? DB.vodStudentsOf(iid) : [];
    return Object.keys(by).map((mid) => {
      const m = v.members.find((x) => x.id === mid); if (!m) return null;
      const list = by[mid], paid = list.filter((x) => x.o.status === "paid").filter((x, i, arr) => arr.findIndex((y) => y.p.id === x.p.id) === i), live = paid.filter((x) => owns(mid, x.p.id));
      const study = (v.studyLog || {})[mid] || {};
      return { m, list, paid, live, st: sts.find((s) => s.vodMid === mid) || null, active: live.length > 0, refunded: !paid.length,
        pct: paid.length ? Math.round(paid.reduce((a, x) => a + pctDone(mid, x.p.id), 0) / paid.length) : 0,
        paidAt: Math.max.apply(null, list.map((x) => x.o.paidAt || x.o.at || 0)), lastStudy: Object.keys(study).sort().pop() || "" };
    }).filter(Boolean).sort((a, b) => b.paidAt - a.paidAt);
  }
  /** 두잉고 수강생 기록 (없으면 만들고, 있으면 이름 · 뒷자리를 스토어 회원 정보에 맞춘다) */
  function dgStudent(m, iid) {
    const list = DB.data.students;
    let s = list.find((x) => x.instructorId === iid && x.vodMid === m.id);
    if (!s) { s = { id: DB.uid("vs"), instructorId: iid, cohortId: DB.vodCohortId(iid), track: "vod", name: m.name, phone4: last4(m.phone), status: "approved", appliedAt: today(), vodMid: m.id, source: "doogoclass", joinedAt: now() }; list.push(s); }
    else { s.name = m.name; s.phone4 = last4(m.phone) || s.phone4; if (s.status === "pending") s.status = "approved"; }
    DB.save();
    return s;
  }
  /** 두잉고 로그인 화면: 이름 + 뒷자리로 이 강사의 VOD 구매자 찾기 → { s } · { expired } · null */
  function findBuyer(iid, name, phone4) {
    const n = (x) => String(x || "").replace(/\s+/g, "");
    const hits = V().members.filter((x) => !x.blocked && n(x.name) === n(name) && last4(x.phone) === phone4);
    const ok = hits.find((x) => vodAccess(x.id, iid));
    if (ok) return { s: dgStudent(ok, iid) };
    if (hits.some((x) => V().orders.some((o) => o.mid === x.id && (o.status === "paid" || o.status === "refunded") && (product(o.pid) || {}).iid === iid && typeOf(product(o.pid)) === "vod"))) return { expired: true };
    return null;
  }
  /** 스토어 → ‘강사 두잉고 열기’: 두잉고 수강생으로 로그인해서 그 강사의 VOD 버전 홈으로 */
  function enterDg(pid, lid, to) {
    const m = me(), p = product(pid);
    // 테스트 계정으로만 연 강의: 두잉고 수강생 계정을 만들지 않고 스토어 강의 화면으로 (강사님 수강생 목록에 안 보이게 · 2027-01-01)
    if (m && p && testOnly(m.id, pid)) { ROUTE.hash = "#/vod/learn/" + encodeURIComponent(pid) + (lid ? "/" + encodeURIComponent(lid) : ""); return; }
    if (!m || !p || !dgOpen(p) || !owns(m.id, pid)) { toast("이 VOD를 구매한 회원만 들어갈 수 있어요.", "warn"); return; }
    if (SRV()) {
      payApi("dg", { iid: p.iid }).then((r) => {
        if (!r || !r.ok) { toast((r && r.message) || "강의실에 들어가지 못했어요. 다시 시도해 주세요.", "warn"); return; }
        return DB.remote.refresh().then(() => { DB.session.setInstructorPick(p.iid); DB.session.setStudent({ id: r.sid, at: now(), vpid: p.id }); ROUTE.hash = to && /^#\/(qna|home|vodclass)/.test(to) ? to : "#/vodclass/" + encodeURIComponent(pid) + (lid ? "/" + encodeURIComponent(lid) : ""); });
      });
      return;
    }
    const s = dgStudent(m, p.iid);
    if (s.status === "withdrawn") { toast("두잉고 이용이 멈춘 계정이에요.", "warn"); return; }
    DB.session.setInstructorPick(p.iid); DB.session.setStudent({ id: s.id, at: now(), vpid: p.id });
    ROUTE.hash = to && /^#\/(qna|home|vodclass)/.test(to) ? to : "#/vodclass/" + encodeURIComponent(pid) + (lid ? "/" + encodeURIComponent(lid) : "");
  }
  /** 스토어 화면에 넣는 ‘강사 두잉고’ 안내 카드 */
  function dgCard(p, cls) {
    if (!dgOpen(p)) return "";
    const ins = dgIns(p), nm = insBrand(ins.id).instructor || p.creator;
    return '<div class="vd-dg ' + (cls || "") + '"><span class="vd-dg-ic">' + (window.doinggoB ? window.doinggoB("black", "vd-dg-logo") : "두잉고") + '</span><div class="vd-dg-t"><b>' + esc(nm) + ' 강사 두잉고 강의실 <em>VOD</em></b><small>강의 영상 · 교재 · 업데이트 소식 · 실습 체크리스트를 한 곳에서 봐요</small></div>' +
      '<button type="button" class="vd-btn vd-btn-dark vd-btn-sm" data-v="dg" data-p="' + esc(p.id) + '">강의실 입장' + icon("arrowRight", "xs") + "</button></div>";
  }
  const liked = (mid, pid) => !!mid && (V().likes[mid] || []).indexOf(pid) >= 0;
  // 찜 수: 서버 모드에서는 서버가 세어 둔 수(stat)에 내가 방금 누른 것을 바로 더해 보여 줘요 — 서버 수가 바뀌면(내 찜이 반영되면) 서버 수 그대로
  const likeAdj = {};
  const likeSrv = (id) => Number((stat().likes || {})[id]) || 0;
  const likeCount = (p) => {
    const base = Number(p.likeBase) || 0;
    if (!SRV()) return base + Object.keys(V().likes).filter((k) => (V().likes[k] || []).indexOf(p.id) >= 0).length;
    const s = likeSrv(p.id), a = likeAdj[p.id];
    if (a && a.s !== s) delete likeAdj[p.id];
    return base + Math.max(0, s + (likeAdj[p.id] ? likeAdj[p.id].d : 0));
  };
  function likeBump(id, on) {
    if (!SRV()) return;
    const s = likeSrv(id), a = likeAdj[id], d = (a && a.s === s ? a.d : 0) + (on ? 1 : -1);
    if (d) likeAdj[id] = { s, d }; else delete likeAdj[id];
  }
  const likeTxt = (n) => (n >= 10 ? Math.floor(n / 10) * 10 + "+" : String(n));
  const nextNo = () => { const d = new Date(), ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); return "DC" + ymd + String(V().orders.length + 1).padStart(3, "0") + String(Math.floor(Math.random() * 90 + 10)); };
  /** 결제 수단 [값, 배지(tsp 토스페이 · np 네이버페이 · kp 카카오페이), 이름, 막힌 이유] — 세로 목록 · 순서는 탈잉처럼:
   *  퀵계좌이체 · 토스페이 · 네이버페이 · 카카오페이 · 카드/간편결제 · 가상계좌 입금 — 처음엔 카드를 골라 둬요 (payFirst)
   *  2026-11-15 대표님 요청: 무통장 입금은 받지 않아요 (서버 bank.js open 도 같게)
   *  2026-11-24 토스 계약(신용카드 · 계좌이체 · 토스페이): 퀵계좌이체 다시 열고 토스페이 버튼 — 운영 TOSS_METHODS=transfer,toss,card
   *  정식 서버: 토스페이먼츠 키가 있을 때 서버가 연 것만 (TOSS_METHODS · 결제창형 키면 토스 창에서 고르는 한 칸) — 키가 없으면 모든 칸을 ‘결제 준비 중’으로 잠가요
   *  간편결제 버튼(토스페이 · 네이버페이 · 카카오페이)을 열면 카드 칸 이름이 ‘카드/간편결제’(페이코 같은 다른 간편결제도 그 창에서)
   *  p(상품)를 주면: 종이책처럼 배송하는 상품은 퀵계좌이체를 빼요 — 현금 결제엔 구매안전서비스(에스크로)가 필요해서 (서버 vod-pay prepare 도 같게) */
  const PAY_OPT = { transfer: ["transfer", "", "퀵계좌이체"], toss: ["toss", "tsp", "토스페이"], naver: ["naver", "np", "네이버페이"], kakao: ["kakao", "kp", "카카오페이"], card: ["card", "", "신용 · 체크카드"], vbank: ["vbank", "", "가상계좌 입금"], tp: ["tp", "", "카드 · 간편결제 · 가상계좌"] };
  const PAY_ORD = ["transfer", "toss", "naver", "kakao", "card", "vbank", "tp"], PAY_ALL = ["transfer", "toss", "naver", "kakao", "card", "vbank"];
  // 토스에 추가 신청해 둔 간편결제 (2026-11-24 대표님 신청) — 서버 TOSS_METHODS 에 들어 있을 때만 보여요 (제자리 = 토스페이 다음)
  // 2026-12-28 대표님 요청: 아직 쓸 수 없는 네이버페이 · 카카오페이는 결제 화면에서 아예 빼요 (예전 ‘준비 중’ 회색 칸도 없이 · 처음 키가 없을 때 잠근 목록에서도)
  //   토스 연동이 끝나 scripts/toss-pay-check.js 로 열리는 걸 본 뒤 TOSS_METHODS 에 naver,kakao 를 넣으면 제자리에서 바로 골라요 · 코드는 그대로
  const PAY_SOON = ["naver", "kakao"];
  function payOpts(p) {
    // 종이책(배송 상품)을 퀵계좌이체로 받으려면 구매안전서비스(에스크로)가 있어야 해요 — 서버 TOSS_ESCROW 가 켜져 있을 때만(toss.escrow) 열어요 (서버 prepare 도 같게)
    const T = SRV() ? CFG && CFG.toss : null, ship = !!(p && isBook(p)) && !(T && T.escrow);
    // 상품 종류별로 끈 결제수단 (마스터 ‘결제수단’ 설정 · 가상계좌는 전자책 · 종이책만 고정(VBANK_ON) · 2026-12-01 · 12-03) — 상품을 안 주면(마스터 안내) 빼지 않아요 · 서버 prepare 도 같게
    const off = p ? PRC().payOff(p) : [], no = (k) => (ship && k === "transfer") || off.indexOf(k) >= 0;
    const ms = SRV() ? (T && T.methods) || [] : PAY_ALL, ks = PAY_ORD.filter((k) => ms.indexOf(k) >= 0 && !no(k));
    const lab = (k, easy) => (k === "card" && easy ? ["card", "", "카드/간편결제"] : PAY_OPT[k]);
    const easy = ks.indexOf("toss") >= 0 || ks.indexOf("naver") >= 0 || ks.indexOf("kakao") >= 0, o = ks.map((k) => lab(k, easy));
    const bankO = bankOpen() ? [SRV() && !bankInfo().real ? ["bank", "", "무통장 입금", "준비 중"] : ["bank", "", "무통장 입금"]] : [];
    return (o.length ? o : PAY_ALL.filter((k) => !no(k) && PAY_SOON.indexOf(k) < 0).map((k) => lab(k, true).concat("결제 준비 중"))).concat(bankO);
  }
  /** 무통장 입금은 받지 않아요 (2026-11-15 대표님 요청 — 마스터 설정 ‘무통장 입금 받기’도 없앴어요 · 예전 ‘자동’도 이제 닫힘)
   *  settings.bankMode === "on" 일 때만 열려요(화면에 켜는 곳은 없어요 · 서버 api/_lib/bank.js openOf 와 같은 규칙) · 이미 들어온 무통장 주문(입금 대기 · 환불 송금)은 그대로 처리돼요 */
  function bankOpen() { return (V().settings || {}).bankMode === "on"; }
  /** 처음 골라 둘 결제 수단 — 카드(탈잉처럼) · 카드가 없으면 열린 첫 수단 */
  const payFirst = (opts) => { const ok = (opts || payOpts()).filter((y) => !y[3]); return ((ok.find((y) => y[0] === "card") || ok[0]) || [])[0] || ""; };
  /** 간편결제 배지 — 토스페이 · 네이버페이 · 카카오페이 모두 공식 그림 (assets/vod/pay-*.png · 2026-11-24 대표님이 준 그림) */
  //  탈잉처럼 글자 옆 작은 배지 — 그림 파일 · 화면 크기(가로 · 세로 px) · 2026-11-24 대표님이 준 네이버페이 · 카카오페이 그림 (React 결제 화면도 이 표)
  const PAY_BD = { tsp: ["pay-tosspay.png", 78, 15], np: ["pay-npay.png", 44, 17], kp: ["pay-kakaopay.png", 49, 20] };
  const payBadge = (b) => { const x = PAY_BD[b]; return x ? '<i class="vd-pay-bd vd-pay-' + b + '" aria-hidden="true"><img src="assets/vod/' + x[0] + '" alt="" width="' + x[1] + '" height="' + x[2] + '" decoding="async"></i>' : ""; };
  /** 고른 결제 수단 바로 아래 안내 (카드 할부 · 가상계좌 입금 기한) — 그 수단을 고르면 펼쳐져요 (formChange) */
  function paySub(k, on) {
    const h = Number(SRV() && CFG && CFG.toss && CFG.toss.vbankHours) || 72, due = h % 24 ? h + "시간" : h / 24 + "일";
    const t = k === "card" ? [icon("creditCard", "xs") + "할부 개월 수는 다음 결제창에서 고를 수 있어요.", "고르지 않으면 일시불로 결제돼요. (할부는 5만 원 이상 결제부터)", "카드사별 무이자 혜택은 결제창의 ‘(무)’ 표시를 확인해 주세요."]
      : k === "transfer" ? [icon("building", "xs") + "다음 결제창에서 은행을 고르고 바로 이체해요.", "공인인증서 없이 계좌 비밀번호로 간편하게 결제해요.", SRV() && CFG && CFG.toss && CFG.toss.escrow ? "현금영수증 · 에스크로(구매안전서비스)는 결제창에서 고를 수 있어요." : "현금영수증은 결제창에서 바로 신청할 수 있어요."]
      : k === "vbank" ? [icon("building", "xs") + "결제하기를 누르면 내 입금 계좌가 바로 만들어져요.", due + " 안에 입금하면 확인되는 대로 바로 이용할 수 있어요.", "입금 계좌는 주문 · 결제 내역에서도 다시 볼 수 있어요."] : null;
    return t ? '<div class="vd-pay-sub' + (on ? " on" : "") + '" data-pay-note="' + k + '"><b>' + t[0] + "</b><ul><li>" + t[1] + "</li><li>" + t[2] + "</li></ul></div>" : "";
  }
  /** 결제 수단 아래 안내 — 운영 사이트에 토스 시험 키(심사 중)면 ‘실제로 결제되지 않아요’ (예전 화면 · React 같이) */
  const payNote = () => (SRV() && CFG && CFG.toss && CFG.toss.live ? '<p class="vd-co-bank vd-co-wait vd-co-tptest">' + icon("alert", "xs") + "<span>지금은 토스페이먼츠 시험 키라 결제창이 <b>시험 결제창</b>으로만 열리고 실제로 결제되지 않아요." + (bankOpen() ? " 바로 구매하려면 무통장 입금을 골라 주세요." : "") + "</span></p>" : "");
  /** 무통장 계좌: VOD 설정 → 비어 있으면 기수 입금 계좌. real = 실제로 넣은 계좌 (정식 서버는 이때만 무통장을 열어요) */
  const bankInfo = () => {
    const s = V().settings || {}, b = DB.billingInfo ? DB.billingInfo() : {}, x = s.bank && s.account ? s : b.bank && b.account ? b : null;
    if (x) return { bank: x.bank, account: x.account, holder: x.holder || s.holder || b.holder || "(주)두고홀딩스", real: true };
    return SRV() ? { bank: "", account: "", holder: "", real: false } : { bank: "국민은행", account: "000000-00-000000", holder: "(주)두고홀딩스", real: false };
  };
  /** 주문에 남긴 계좌(주문할 때 안내한 그대로) → 없으면 지금 계좌 · 입금 기한 */
  const bankOf = (o) => (o && o.vbank && o.vbank.account ? { real: true, vbank: true, bank: bankName(o.vbank.bank), account: o.vbank.account, holder: o.vbank.holder || "" } : o && o.bankTo && o.bankTo.account ? Object.assign({ real: true }, o.bankTo) : bankInfo());
  const dueOf = (o) => (o && o.dueAt) || (o ? o.at + (Number(V().settings.payDays) || 3) * 864e5 : 0);
  const bankAuto = () => !!(CFG && CFG.bankAuto);
  const fmtDue = (t) => { const d = new Date(t); return DB.date.fmtFull(DB.date.toStr(d)) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  // 쿠폰: 회원이 가진 쿠폰(memberCoupons) → 원본(coupons). 상태는 쓸 수 있음 · 사용 완료 · 기간 만료
  /* ---------- 수업 자료 파일 저장 ----------
   * 시안: 강사 · 마스터가 올린 파일을 이 브라우저(IndexedDB)에 저장하고 lesson.files 에 { name, url: "idb:아이디", size(KB) } 로 남겨요.
   * 정식 서버: 같은 자리에 파일 저장소 주소(https://…)가 들어가요. 수강생 화면은 url 만 보고 내려받기를 처리해요 */
  const MAT_MAX = 20 * 1024 * 1024;
  let idbP = null;
  const idb = () => idbP || (idbP = new Promise((ok, no) => { if (!window.indexedDB) { no(new Error("no-idb")); return; } const r = indexedDB.open("doinggo-files", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const SRV_MAT_MAX = 3 * 1024 * 1024;
  const asDataUrl = (file) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result || "")); r.onerror = () => no(r.error); r.readAsDataURL(file); });
  /** 파일 올리기 — 시안: 이 브라우저(IndexedDB) · 정식 서버: 서버 파일 저장소(/api/file). scope: pub(사진) · vodp:<클래스>(수업 자료 · 산 회원만) · adm(서류 · 운영자만) */
  async function matPut(file, scope) {
    if (SRV()) {
      if (file.size > SRV_MAT_MAX) throw new Error("big");
      const r = await fetch("/api/file", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: await asDataUrl(file), scope: scope || "pub" }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || !j.url) throw new Error((j && j.error) || "upload");
      return { name: file.name, url: j.url, size: Math.max(1, Math.round(file.size / 1024)), at: Date.now() };
    }
    if (file.size > MAT_MAX) throw new Error("big");
    const db = await idb(), id = DB.uid("mf");
    await new Promise((ok, no) => { const tx = db.transaction("f", "readwrite"); tx.objectStore("f").put(file, id); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); });
    return { name: file.name, url: "idb:" + id, size: Math.max(1, Math.round(file.size / 1024)), at: Date.now() };
  }
  async function matGet(id) { const db = await idb(); return new Promise((ok, no) => { const r = db.transaction("f").objectStore("f").get(id); r.onsuccess = () => ok(r.result || null); r.onerror = () => no(r.error); }); }
  /** mode: "dl" 내려받기 · "view" 새 창에서 열기 */
  async function matOpen(f, mode) {
    if (!f || !f.url) return false;
    let href = f.url, tmp = null;
    if (/^idb:/.test(f.url)) { const b = await matGet(f.url.slice(4)).catch(() => null); if (!b) return false; href = tmp = URL.createObjectURL(b); }
    const a = document.createElement("a"); a.href = href;
    if (mode === "dl") a.download = f.name || "수업자료"; else { a.target = "_blank"; a.rel = "noopener"; }
    document.body.appendChild(a); a.click(); a.remove();
    if (tmp) setTimeout(() => URL.revokeObjectURL(tmp), 60000);
    return true;
  }
  const PX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==", IMGC = {};
  const imgAttr = (u, at) => (/^idb:/.test(u || "") ? at + '="' + (IMGC[u] || PX + '" data-idb="' + esc(u)) + '"' : at + '="' + esc(u || "") + '"');
  function hydrate(scope) {
    (scope || document).querySelectorAll("[data-idb]").forEach((el) => {
      const u = el.dataset.idb, put = (src) => { if (el.tagName === "SOURCE") el.srcset = src; else el.src = src; };
      el.removeAttribute("data-idb");
      if (IMGC[u]) { put(IMGC[u]); return; }
      matGet(u.slice(4)).then((b) => { if (!b) return; IMGC[u] = IMGC[u] || URL.createObjectURL(b); put(IMGC[u]); }).catch(() => {});
    });
  }
  /* 첫 화면 배너: 켜져 있고 노출 기간 안에 있는 것만 (이미지 배너는 이미지가 있어야) */
  const banLive = (b) => b.on !== false && (!b.from || today() >= b.from) && (!b.to || today() <= b.to) && (b.kind !== "img" || !!(b.pc || b.m));
  // 첫 화면 배너: 꺼진 판매 영역(LIVE · 오프라인 / 무료 강의)으로 이어지는 배너는 쉬어요
  const hrefPid = (h) => { const m = String(h || "").match(/^#\/vod\/(?:p|checkout)\/([^/?#]+)/); return m ? decodeURIComponent(m[1]) : ""; };
  const liveBanners = () => V().banners.filter((b) => banLive(b) && (!b.pid || bizShow(product(b.pid))) && (!hrefPid(b.href) || bizShow(product(hrefPid(b.href)))) && tileBiz({ href: b.href }));
  /* 정식 오픈 배너 (2026-12-28 카운트다운 · 2027-01-01 대표님 요청 ‘1월 1일 27년, 두고클래스가 오픈 되었다’) — 첫 화면 배너에 저절로 붙어요
   *  · 오픈 시각 = 스토어 팝업 ‘런칭 날짜’(popup.launch · 기본 2027-01-01) 0시 (한국 시간) — 팝업 런칭 티켓과 같은 날
   *  · 그 전: ‘정식 오픈까지’ 일 · 시간 · 분 · 초가 1초마다 줄어요 (어두운 배너) → 0이 되면 그 자리에서
   *    ‘2027년 1월 1일, 두고클래스가 정식 오픈했어요’(밝은 분홍 배너 · 빨간 OPEN 도장 · 색종이)로 바뀌어요 → 오픈 CD_KEEP 일 뒤에는 저절로 빠져요
   *  · 마스터 › 스토어 팝업 › ‘정식 오픈 배너’ 스위치(popup.cd · 처음엔 켜짐)로 꺼요 · 저장된 배너가 아니라 마스터 배너 목록(liveBanners)에는 없어요
   *  · React 화면은 ui/store/HomePage.jsx CdSlide 가 같은 모양으로 그려요 */
  const CD_KEEP = 14, CD_UNITS = ["일", "시간", "분", "초"];
  function cdBanner() {
    const raw = V().popup, s = raw && typeof raw === "object" ? raw : {};
    if (s.cd === false) return null;
    const day = popCfg("store").launch; if (!isDay(day)) return null;
    const at = Date.parse(day + "T00:00:00+09:00");
    if (!(at > 0) || now() >= at + CD_KEEP * 864e5) return null;
    return { id: "vb-cd", kind: "cd", day, at, href: "#/vod/c/all" };
  }
  /* 새해 인사 배너 (2027-01-01 · 대표님 요청 ‘27년 1월 1일이야. 새해 인사 드려’) — 1월 한 달(한국 날짜 1월 1일 ~ 31일) 첫 화면 배너 맨 앞
   *  · 2027-01-02 실사 리브랜딩: 실제 해돋이 사진(NY_PH) · 누르는 곳 없음(아래 nySlide) · 글은 HTML 글자 (검색 · 화면 읽기 프로그램이 읽어요)
   *  · 연도는 한국 날짜의 해 — 내년 1월에도 그 해 숫자로 · href 는 남겨 두지만(예전 데이터 모양) 배너는 누르지 않아요
   *  · 마스터 › 스토어 팝업 › ‘새해 인사 배너’ 스위치(popup.ny · 처음엔 켜짐)로 꺼요
   *  · React 화면은 ui/store/HomePage.jsx 가 같은 글 · 그림(nyInner)을 그려요 */
  function nyBanner() {
    const raw = V().popup, s = raw && typeof raw === "object" ? raw : {};
    if (s.ny === false) return null;
    const d = today(); if (!isDay(d) || d.slice(5, 7) !== "01") return null;
    return { id: "vb-ny", kind: "ny", year: d.slice(0, 4), href: "#/vod/c/all" };
  }
  /* 브랜드 배너 (2027-01-02 · 8개 대분류 개편 MasterPlan §홈 1 · 대표님 승인) — 첫 화면 배너 맨 앞
   *  · 어두운 바탕(#08090c) + 여러 직업 현장 사진(건설 · 미용 · 개발 · 그림 — 직접 만든 사진 · 빨간 빛) · 글은 HTML 글자(그림에 글자를 넣지 않아요 — 검색 · 화면 읽기 프로그램이 읽어요)
   *  · PC · 휴대폰 사진을 따로(brand-hero-pc 1600×711 · brand-hero-m 900×514 · <picture>) · 누르면 ‘전체 직업 찾아보기’(#/vod/c/jobs)
   *  · 마스터 › 스토어 팝업 › ‘브랜드 배너’ 스위치(popup.brand · 처음엔 켜짐)로 꺼요 · React 는 HomePage.jsx 가 같은 글 · 그림(brandInner) */
  function brandBanner() {
    const raw = V().popup, s = raw && typeof raw === "object" ? raw : {};
    return s.brand === false ? null : { id: "vb-brand", kind: "brand", href: "#/vod/c/jobs" };
  }
  const BRAND_HERO = { k: "DOOGO CLASS", h: ["세상의 모든 직업,", "배움", "이 되다."], p: ["직업에는 귀천이 없습니다.", "현직 전문가에게 배우고, 나만의 미래를 선택하세요."], cta: "직업 탐색하기", pc: "assets/vod/brand-hero-pc.webp", m: "assets/vod/brand-hero-m.webp" };
  /** 브랜드 배너 안쪽 (예전 화면 · React 같이 써요) */
  function brandInner() {
    const B = BRAND_HERO;
    return '<picture class="vd-bd-bg" aria-hidden="true"><source media="(max-width: 639px)" srcset="' + B.m + '" width="900" height="514"><img src="' + B.pc + '" alt="" width="1600" height="711" draggable="false" decoding="async" fetchpriority="high"></picture>' +
      '<div class="vd-slide-t"><small>' + B.k + "</small><b>" + esc(B.h[0]) + "<br><em>" + esc(B.h[1]) + "</em>" + esc(B.h[2]) + "</b><p>" + esc(B.p[0]) + "<br>" + esc(B.p[1]) + '</p><span class="vd-bd-more">' + esc(B.cta) + " " + icon("arrowRight", "xs") + "</span></div>";
  }
  function brandSlide(b, i, clone) {
    const on = i === ui.slide;
    return '<a class="vd-slide vd-bdsl' + (on ? " on" : "") + '" href="' + esc(b.href) + '" data-i="' + (clone ? "" : i) + '" tabindex="' + (on ? 0 : -1) + '"' + (clone ? ' aria-hidden="true"' : "") + ">" + brandInner() + "</a>";
  }
  // 배너 순서: 브랜드(세상의 모든 직업, 배움이 되다 — 늘 맨 앞) → 새해 인사 → 정식 오픈 → 마스터가 정한 배너
  const heroBanners = () => [brandBanner(), nyBanner(), cdBanner()].filter(Boolean).concat(liveBanners());
  /* 2027-01-02 실사 리브랜딩 (대표님 요청 ‘새해 메인 배너 클릭이 없게 · 디자인이 너무 약해 · 글씨도 너무 조그맣고 · 고 퀄리티로 · 글씨도 더 추가해서 임팩트 있게’)
   *  · SVG 그림 대신 실제 해돋이 사진(산 위 구름 바다 · 직접 만든 사진 · 글자 없음) — PC(1600×704, 해가 오른쪽) · 휴대폰(900×514, 해가 오른쪽 위) 따로 <picture>
   *  · 누르는 곳 없음: <a> 대신 <div>(is-static · 탭 키로 멈추지 않음) — 다른 배너는 그대로 눌러요
   *  · 글은 HTML 글자(검색 · 읽어 주기) · 크게: 큰 연도 · 새해 인사 · 세 가지 다짐 · 감사 두 줄 · 서명 */
  const NY_PH = { pc: "assets/vod/real/ny-sunrise-pc.webp", m: "assets/vod/real/ny-sunrise-m.webp", kw: ["새로운 배움", "새로운 도전", "새로운 시작"] };
  /** 새해 인사 배너 안쪽 (예전 화면 · React 같이 써요) */
  function nyInner(b) {
    const y = esc(b.year || today().slice(0, 4));
    return '<picture class="vd-ny-bg" aria-hidden="true"><source media="(max-width: 639px)" srcset="' + NY_PH.m + '" width="900" height="514"><img src="' + NY_PH.pc + '" alt="" width="1600" height="704" draggable="false" decoding="async"></picture>' +
      '<div class="vd-ny-t"><small>HAPPY NEW YEAR</small><b>' + y + "</b><strong>새해 복 많이 받으세요</strong>" +
      '<span class="vd-ny-kw">' + NY_PH.kw.map((k) => "<i>" + k + "</i>").join("") + "</span>" +
      "<p>지난 한 해 두고클래스와 함께해 주셔서 진심으로 감사합니다.<br>" + y + "년에도 누군가의 경험이 당신의 새로운 시작이 되도록 곁에서 함께하겠습니다.</p><em>두고클래스 구성원 일동 드림</em></div>";
  }
  function nySlide(b, i, clone) {
    const on = i === ui.slide;
    return '<div class="vd-slide vd-nysl is-static' + (on ? " on" : "") + '" data-i="' + (clone ? "" : i) + '" role="group" aria-roledescription="배너" aria-label="' + esc((b.year || today().slice(0, 4)) + " 새해 인사") + '"' + (clone ? ' aria-hidden="true"' : "") + ">" + nyInner(b) + "</div>";
  }
  const cdLeft = (at) => { const d = Math.max(0, at - now()); return [Math.floor(d / 864e5), Math.floor(d % 864e5 / 36e5), Math.floor(d % 36e5 / 6e4), Math.floor(d % 6e4 / 1e3)]; };
  const cdDayLabel = (day) => +day.slice(5, 7) + "월 " + +day.slice(8, 10) + "일 (" + DOWK[new Date(day + "T12:00:00Z").getUTCDay()] + ")";
  const cdOpenDay = (day) => +day.slice(0, 4) + "년 " + +day.slice(5, 7) + "월 " + +day.slice(8, 10) + "일";
  const cdCellsHtml = (at) => cdLeft(at).map((n, k) => '<span class="vd-cd-u"><b>' + String(n).padStart(2, "0") + "</b><small>" + CD_UNITS[k] + "</small></span>").join('<i aria-hidden="true">:</i>');
  // 정식 오픈 배너 색종이 (자리 % · 기울기 · 색 · 모양) — 도장 둘레에 흩어져요
  const CD_CONF = [[50, 16, -24, "#ff0037"], [57, 70, 32, "#ffb400"], [63, 28, 12, "#101114", 1], [70, 84, -40, "#ff7a99"], [73, 10, 48, "#ffb400", 1], [86, 18, -12, "#101114"], [92, 64, 26, "#ff0037", 1], [95, 36, -58, "#ffb400"], [83, 88, 18, "#ff0037"], [66, 52, -30, "#ff7a99", 1], [98, 86, 40, "#101114"], [54, 90, 8, "#ffb400"]];
  const CD_CONF_HTML = CD_CONF.map((c) => '<i class="' + (c[4] ? "o" : "") + '" style="--x:' + c[0] + "%;--y:" + c[1] + "%;--r:" + c[2] + "deg;--c:" + c[3] + '"></i>').join("");
  function cdInner(at, day, open) {
    if (open) return '<span class="vd-cd-conf" aria-hidden="true">' + CD_CONF_HTML + '</span><div class="vd-slide-t"><small>GRAND OPEN · ' + esc(day.replace(/-/g, ".")) + "</small><b>" + esc(cdOpenDay(day)) + ",<br>두고클래스가 <em>정식 오픈</em>했어요</b><p>세상의 모든 직업, 배움이 되다. <span class=\"vd-cd-more\">지금 둘러보세요 " + icon("arrowRight", "xs") + "</span></p></div>" +
      '<span class="vd-cd-open" aria-hidden="true"><b>OPEN</b><small>' + esc(cdDayLabel(day)) + "</small></span>";
    return '<div class="vd-slide-t"><small>OPEN COUNTDOWN</small><b>두고클래스<br>정식 오픈까지</b><p>' + esc(cdDayLabel(day)) + " 0시 정식 오픈 " + icon("arrowRight", "xs") + "</p></div>" +
      '<span class="vd-cd-cells">' + cdCellsHtml(at) + "</span>";
  }
  function cdSlide(b, i, clone) {
    const on = i === ui.slide, open = now() >= b.at;
    return '<a class="vd-slide vd-cdsl' + (open ? " open" : "") + (on ? " on" : "") + '" href="' + esc(b.href) + '" data-i="' + (clone ? "" : i) + '" data-cdat="' + b.at + '" data-cdday="' + esc(b.day) + '" tabindex="' + (on ? 0 : -1) + '"' + (clone ? ' aria-hidden="true"' : "") + ">" + cdInner(b.at, b.day, open) + "</a>";
  }
  // 1초마다: 남은 시간 칸만 고치고, 0이 되는 순간 그 배너(복제 포함)만 ‘정식 오픈했어요’로 다시 그려요 (화면 전체는 그대로)
  function cdTick() {
    document.querySelectorAll("[data-cdat]").forEach((x) => {
      const at = Number(x.dataset.cdat), open = now() >= at;
      if (open !== x.classList.contains("open")) { x.classList.toggle("open", open); x.innerHTML = cdInner(at, x.dataset.cdday, open); return; }
      const c = x.querySelector(".vd-cd-cells"); if (c) c.innerHTML = cdCellsHtml(at);
    });
  }
  // 3D 강사 모집 배너: 제목 첫 줄이 연도(예: 2027)면 크게 (2026-12-28 · 2027 강사 공개 모집 — React 는 HomePage.jsx 가 같은 규칙)
  const heroYear = (b) => { const m = b && b.art === "recruit" && String(b.title || "").match(/^(\d{4})\n([\s\S]+)$/); return m ? [m[1], m[2]] : null; };
  const heroTitle = (b) => { const y = heroYear(b); return y ? '<i class="vd-yr">' + y[0] + "</i><br>" + esc(y[1]).replace(/\n/g, "<br>") : esc(b.title || "").replace(/\n/g, "<br>"); };
  /* ---------- 스토어 팝업 (2026-11-24 · 와디즈처럼 들어오면 한 번) ----------
   * 마스터 › DOOGO CLASS › VOD 전시 · 쿠폰 · 설정 › ‘스토어 팝업’에서 켜고 끄고 · 문구 · 끝나는 날을 정해요 (저장: meta.vod.popup — 비운 칸은 아래 기본 문구).
   * 둘러보는 화면(첫 화면 · 목록 · 검색 · 클래스 상세 · 강사진 · 소개)에만 떠요 — 결제 · 주문 · 마이페이지 · 로그인 · 강의실 · 파트너스에는 안 떠요.
   * 닫기 · 바깥 = 이번 방문 동안 안 뜸(sessionStorage) · ‘오늘 하루 보지 않기’ = 오늘(한국 날짜)까지 안 뜸(localStorage) · 주소 ?pop=1 = 미리보기(늘 떠요)
   * 2026-12-28 대표님 요청: 좌우로 넘기는 슬라이드 팝업 — 1장 ‘2027 강사 공개 모집’(POP_RC · popup.rc) + 2장 런칭 티켓(popup.on) · 카드 바로 밑 띠 ‘오늘 하루 보지 않기 | 닫기’
   * 2026-12-29 대표님 요청: ‹ › 는 카드 왼쪽 · 오른쪽 가운데로 · 아래 화살표 · 점 줄은 없애고 띠를 카드에 틈 없이 붙여요 (장 번호는 카드 오른쪽 위 ‘1 / 2’)
   * 예전 화면 · React 화면이 같이 써요 — 본문(#root) 바깥 #vd-pop-root 에 그리고 버튼은 여기서 바로 받아요 */
  /* 2026-12-17 대표님 요청: ‘12월 31일 (목) 정식 런칭’ · 토스페이먼츠 심사가 끝나서 심사 안내 · 토스 그림은 빼고 ‘런칭 티켓’ 모양(달력 카드 · D-day)으로.
   *  launch = 런칭 날(한국 날짜) — 달력 카드 · D-day 가 이 날로 그려져요 (마스터가 바꿀 수 있어요). 그날부터 마스터가 비워 둔 제목 · 설명은 POP_AFTER 문구로
   *  2027-01-01 대표님 요청 ‘1월 1일 27년, 두고클래스가 오픈 되었다’: 런칭 날 2026-12-31 → 2027-01-01 (금) · 런칭 날 0시부터 바로 ‘런칭했어요’ 문구 (예전엔 다음 날부터) */
  const POP_DEF = { on: false, eyebrow: "두고클래스 정식 런칭", title: "1월 1일 (금)\n정식 런칭합니다", body: "정식 오픈 준비를 모두 마쳤어요.\n새해에는 두고클래스에서 함께 배워요!", btn: "클래스 둘러보기", img: "", imgAlt: "", launch: "2027-01-01", to: "" };
  const POP_AFTER = { title: "두고클래스가\n정식 런칭했어요", body: "새해에도 두고클래스에서\n함께 배워요!" };
  const POP_PAGES = ["", "c", "search", "p", "teachers", "about", "dg"];
  /* 두잉고 팝업 (2026-11-30 · 대표님 요청 ‘두잉고 첫 런칭’) — 두잉고 소개 화면(/doinggo · home.js render 가 불러요)에서만.
   *  두고클래스 팝업과 같은 모양 · 같은 버튼(닫기 = 이번 방문 · ‘오늘 하루 안보기’ = 오늘 하루) — 색만 두잉고(검정 · 빨강).
   *  마스터 › DOOGO CLASS › VOD 전시 · 쿠폰 · 설정 › ‘두잉고 팝업’에서 켜고 끄고 · 문구 · 끝나는 날 (저장: meta.vod.dgPopup).
   *  처음엔 켜져 있어요 — 마스터가 끄기 전까지(dgPopup.on === false 면 꺼짐). 주소 ?pop=1 = 미리보기 */
  const DG_POP_DEF = { on: true, eyebrow: "두잉고 첫 런칭 안내", title: "두잉고가\n첫 런칭했습니다!", body: "강사님 이름으로 운영하는\n강의 플랫폼, 지금 만나 보세요.", btn: "두잉고 둘러보기", img: "assets/brand/dg-icon-512.png", imgAlt: "두잉고", to: "" };
  const POPS = {
    store: { key: "popup", def: POP_DEF, after: POP_AFTER, today: "dc_pop_until", session: "dc_pop_x", onDef: false },
    dg: { key: "dgPopup", def: DG_POP_DEF, today: "dg_pop_until", session: "dg_pop_x", onDef: true }
  };
  let popKind = "store"; // 지금 떠 있는 팝업 (닫을 때 어느 쪽에 기억할지)
  const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
  function popCfg(kind) {
    const P = POPS[kind] || POPS.store, raw = V()[P.key], s = raw && typeof raw === "object" ? raw : {}, o = Object.assign({}, P.def);
    const ln = isDay(s.launch) ? s.launch : o.launch || "";
    if (P.after && isDay(ln) && today() >= ln) Object.assign(o, P.after); // 런칭 날(0시)부터 비워 둔 칸은 ‘런칭했어요’ 문구로
    Object.keys(s).forEach((k) => { if (s[k] !== "" && s[k] != null) o[k] = s[k]; });
    o.launch = ln; o.on = P.onDef ? s.on !== false : !!s.on; o.to = s.to || ""; if (s.noImg) o.img = ""; return o;
  }
  const popLive = (c) => !!c.on && (!c.to || today() <= c.to);
  function popHidden(kind) { const P = POPS[kind] || POPS.store; try { if (sessionStorage.getItem(P.session) === "1") return true; const u = localStorage.getItem(P.today) || ""; return !!u && today() <= u; } catch (e) { return false; } }
  function popClose(today1) {
    const P = POPS[popKind] || POPS.store;
    try { sessionStorage.setItem(P.session, "1"); if (today1) localStorage.setItem(P.today, today()); } catch (e) { /* 저장 못 해도 닫기는 해요 */ }
    popCarStop(); popCar = null;
    const r = document.getElementById("vd-pop-root"); if (r) r.innerHTML = "";
    document.documentElement.classList.remove("vd-pop-open");
  }
  /* 두고클래스 팝업 = ‘런칭 티켓’ (2026-12-17): 위 남색 쪽(머리말 · 제목 · 설명 · 오른쪽 위 달력 카드) / 절취선 / 아래 흰 쪽(D-day · 버튼)
   *  달력 · D-day 는 런칭 날(c.launch · 한국 날짜)로 그려요 — 마스터가 ‘달력 · D-day 보이기’를 끄면(noImg) 버튼만 */
  const WDAY = ["일", "월", "화", "수", "목", "금", "토"];
  const dayGap = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
  /** 런칭 티켓 한 장 — 슬라이드 팝업 안에 들어가요 (닫기 · 오늘 하루 보지 않기는 팝업 아래 띠) */
  function popLnCard(c) {
    const lines = (s) => esc(s || "").replace(/\n/g, "<br>"), ln = c.launch, show = !c.noImg && isDay(ln);
    let cal = "", dd = "";
    if (show) {
      const t = new Date(ln + "T00:00:00Z"), n = dayGap(today(), ln);
      cal = '<div class="vd-pln-cal" aria-hidden="true"><b>' + (t.getUTCMonth() + 1) + "월</b><strong>" + t.getUTCDate() + "</strong><span>" + WDAY[t.getUTCDay()] + "요일</span></div>";
      dd = '<p class="vd-pln-dd"><small>' + (n > 0 ? "정식 런칭까지" : n === 0 ? "바로 오늘이에요" : esc(ln.replace(/-/g, ". ")) + " 런칭") + "</small><strong>" + (n > 0 ? "D-" + n : n === 0 ? "D-DAY" : "OPEN") + "</strong></p>";
    }
    return '<div class="vd-pln-sh"><div class="vd-pop vd-pop-ln' + (show ? "" : " vd-pln-nocal") + '">' +
      '<div class="vd-pln-top">' + (c.eyebrow ? '<p class="vd-pop-ey">' + lines(c.eyebrow) + "</p>" : "") + '<h2 class="vd-pop-t" id="vd-pop-t-ln">' + lines(c.title) + "</h2>" + (c.body ? '<p class="vd-pop-b">' + lines(c.body) + "</p>" : "") + cal + "</div>" +
      '<div class="vd-pln-stub">' + dd + '<button type="button" class="vd-pop-cta" data-pop="x">' + esc(c.btn || "확인") + "</button></div></div></div>";
  }
  /* 2027 강사 공개 모집 장 (2026-12-28 대표님 요청 · 긱스쿨 팝업은 참고만 하고 두고클래스 모양으로 — 수상 · 인증 · 다른 회사 로고 문구 없음)
   *  짙은 검정 → 두고 빨강 무대(첫 화면 강사 모집 배너와 같은 빛 · 바닥 격자) · 큰 ‘2027 / 강사 공개 모집’ · 빨간 알약 ‘지금 바로 지원하기 ▶’ → 지원서 화면(RC_URL)
   *  마스터 › VOD 전시 › 스토어 팝업에서 끄고(popup.rc = false) · 마지막 날(popup.rcTo)을 정해요 — 처음엔 켜져 있어요 */
  const POP_RC = { eyebrow: "DOOGO CLASS · TEACHER", year: "2027", title: "강사 공개 모집", body: "내 노하우가 클래스가 되는 곳\n지금 지원서를 보내 주세요", btn: "지금 바로 지원하기" };
  function popRcCard() {
    const R = POP_RC;
    return '<div class="vd-pop vd-pop-rc"><p class="vd-pop-ey vd-prc-ey">' + esc(R.eyebrow) + "</p>" +
      '<h2 class="vd-pop-t vd-prc-t" id="vd-pop-t-rc"><b>' + esc(R.year) + "</b><span>" + esc(R.title) + "</span></h2>" +
      '<p class="vd-pop-b vd-prc-b">' + esc(R.body).replace(/\n/g, "<br>") + "</p>" +
      '<button type="button" class="vd-prc-cta" data-pop="go" data-href="' + RC_URL + '">' + esc(R.btn) + '<i aria-hidden="true">▶</i></button>' +
      '<img class="vd-prc-mic" src="' + RC_ART + 'mic.webp" alt="" width="403" height="560" draggable="false"><img class="vd-prc-cam" src="' + RC_ART + 'cam.webp" alt="" width="560" height="500" draggable="false"></div>';
  }
  /* 스토어 팝업 = 좌우로 넘기는 슬라이드 (2026-12-28 대표님 요청) — 1장 강사 공개 모집 · 2장 런칭 티켓 (켜진 장만 · 한 장이면 화살표 · 장 번호 없이)
   *  ‹ › 화살표(카드 왼쪽 · 오른쪽 세로 가운데) · 장 번호(카드 오른쪽 위 ‘1 / 2’) · 손가락 · 마우스로 밀기 · ← → 키 · 5초마다 다음 장 (마우스를 올리거나 한 번 넘기면 멈춤 · ‘움직임 줄이기’ 설정이면 안 넘어가요)
   *  카드 바로 밑 띠(틈 없음): ‘오늘 하루 보지 않기’ = 오늘(한국 날짜)까지 모든 장이 안 떠요 · ‘닫기’ = 이번 방문 동안 · 미리보기(?pop=1)는 꺼 둔 런칭 장도 보여요 */
  function popSlides(c, force) {
    const raw = V().popup, s = raw && typeof raw === "object" ? raw : {}, out = [];
    if (s.rc !== false && (force || !s.rcTo || today() <= s.rcTo)) out.push("rc");
    if (force || popLive(c)) out.push("ln");
    return out;
  }
  function popCarHtml(c, sl) {
    const n = sl.length, many = n > 1;
    const slide = (k, i) => '<div class="vd-pcar-sl' + (i ? "" : " on") + '" data-k="' + k + '" role="group" aria-roledescription="슬라이드" aria-label="' + (i + 1) + " / " + n + '"' + (i ? ' inert aria-hidden="true"' : "") + ">" + (k === "rc" ? popRcCard() : popLnCard(c)) + "</div>";
    return '<div class="vd-pop-bg vd-pop-bg-car" data-pop="bg"><div class="vd-pop-wrap vd-pop-car' + (many ? " many" : "") + '" role="dialog" aria-modal="true" aria-label="두고클래스 안내" tabindex="-1">' +
      '<div class="vd-pcar"' + (many ? ' aria-roledescription="캐러셀" aria-label="두고클래스 안내 ' + n + '장"' : "") + '><div class="vd-pcar-st">' + sl.map(slide).join("") + "</div>" +
      (many ? '<button type="button" class="vd-pcar-nav prev" data-pcar="prev" aria-label="이전 안내">' + icon("arrowLeft", "sm") + '</button><button type="button" class="vd-pcar-nav next" data-pcar="next" aria-label="다음 안내">' + icon("arrowRight", "sm") + "</button>" +
        '<span class="vd-pcar-cnt" aria-hidden="true"><b>1</b> / ' + n + "</span>" : "") + "</div>" +
      '<div class="vd-pop-bar"><button type="button" class="vd-pop-today" data-pop="today">오늘 하루 보지 않기</button><button type="button" class="vd-pop-close" data-pop="x">닫기</button></div></div></div>';
  }
  let popCar = null; // 떠 있는 슬라이드 팝업 { i: 지금 장, n, sl: 장들, cnt: 장 번호 숫자, timer, stopped: 사람이 넘겨서 자동 넘김을 멈춤, drag, moved }
  const POP_AUTO_MS = 5000;
  function popCarStop() { if (popCar && popCar.timer) { clearInterval(popCar.timer); popCar.timer = 0; } }
  function popCarPlay() {
    const C = popCar;
    if (!C || C.n < 2 || C.stopped || C.timer) return;
    try { if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) { /* 설정을 못 읽으면 그냥 넘겨요 */ }
    C.timer = setInterval(() => popGo(C.i + 1, false, 1), POP_AUTO_MS);
  }
  /** to 번째 장으로 (dir 1 = 오른쪽에서 들어옴 · -1 = 왼쪽에서) — user = 사람이 넘김 (자동 넘김 멈춤) */
  function popGo(to, user, dir) {
    const C = popCar;
    if (!C || C.n < 2) return;
    if (user) { C.stopped = true; popCarStop(); }
    to = ((to % C.n) + C.n) % C.n;
    const a = C.sl[C.i];
    if (to === C.i) { a.style.transform = ""; return; }
    dir = dir || (to > C.i ? 1 : -1);
    const b = C.sl[to];
    b.style.transition = "none"; b.style.setProperty("--off", dir * 48 + "px"); void b.offsetWidth; b.style.transition = "";
    a.style.setProperty("--off", -dir * 48 + "px"); a.style.transform = "";
    a.classList.remove("on"); a.setAttribute("inert", ""); a.setAttribute("aria-hidden", "true");
    b.classList.add("on"); b.removeAttribute("inert"); b.removeAttribute("aria-hidden");
    if (C.cnt) C.cnt.textContent = String(to + 1);
    C.i = to;
  }
  function popCarWire(root) {
    const st = root.querySelector(".vd-pcar-st");
    if (!st) return;
    const C = popCar = { i: 0, n: st.children.length, sl: Array.prototype.slice.call(st.children), cnt: root.querySelector(".vd-pcar-cnt b"), timer: 0, stopped: false, drag: null, moved: false };
    if (C.n < 2) return;
    root.querySelectorAll("[data-pcar]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault();
      const k = b.dataset.pcar;
      if (k === "prev") popGo(C.i - 1, true, -1); else if (k === "next") popGo(C.i + 1, true, 1);
    }));
    const car = root.querySelector(".vd-pcar");
    car.addEventListener("mouseenter", popCarStop);
    car.addEventListener("mouseleave", popCarPlay);
    // 밀어서 넘기기: 가로로 8px 넘게 움직여야 밀기로 봐요 (그 전엔 버튼 누르기 그대로) · 카드 너비의 18%(최대 70px)를 넘기면 다음 · 이전 장
    st.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button !== 0) return; C.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0 }; C.moved = false; });
    st.addEventListener("pointermove", (e) => {
      const D = C.drag;
      if (!D || e.pointerId !== D.id) return;
      D.dx = e.clientX - D.x;
      if (!C.moved) {
        if (Math.abs(D.dx) < 8 || Math.abs(D.dx) < Math.abs(e.clientY - D.y)) return;
        C.moved = true; C.stopped = true; popCarStop();
        try { st.setPointerCapture(D.id); } catch (er) { /* 잡지 못해도 밀기는 돼요 */ }
      }
      const a = C.sl[C.i]; a.style.transition = "none"; a.style.transform = "translateX(" + D.dx + "px)";
    });
    const end = (e) => {
      const D = C.drag;
      if (!D || (e && e.pointerId !== D.id)) return;
      C.drag = null;
      if (!C.moved) return;
      const a = C.sl[C.i]; a.style.transition = "";
      if (Math.abs(D.dx) > Math.min(70, st.clientWidth * 0.18)) popGo(C.i + (D.dx < 0 ? 1 : -1), true, D.dx < 0 ? 1 : -1); else a.style.transform = "";
      setTimeout(() => { C.moved = false; }, 0); // 밀기 끝에 따라오는 click 은 무시 (popCheck 의 data-pop 처리)
    };
    st.addEventListener("pointerup", end);
    st.addEventListener("pointercancel", end);
    popCarPlay();
  }
  function popHtml(c, kind) {
    if (kind !== "dg") return popCarHtml(c, popSlides(c, true));
    const lines = (s) => esc(s || "").replace(/\n/g, "<br>");
    return '<div class="vd-pop-bg" data-pop="bg"><div class="vd-pop-wrap" role="dialog" aria-modal="true" aria-labelledby="vd-pop-t" tabindex="-1"><div class="vd-pop' + (kind === "dg" ? " vd-pop-dg" : "") + '">' +
      '<button type="button" class="vd-pop-x" data-pop="x" aria-label="닫기">' + icon("x", "sm") + "</button>" +
      (c.eyebrow ? '<p class="vd-pop-ey">' + lines(c.eyebrow) + "</p>" : "") + '<h2 class="vd-pop-t" id="vd-pop-t">' + lines(c.title) + "</h2>" + (c.body ? '<p class="vd-pop-b">' + lines(c.body) + "</p>" : "") +
      '<button type="button" class="vd-pop-cta" data-pop="x">' + esc(c.btn || "확인") + "</button>" +
      (c.img ? '<img class="vd-pop-img" src="' + esc(c.img) + '" alt="' + esc(c.imgAlt || "") + '" draggable="false">' : "") + "</div>" +
      '<button type="button" class="vd-pop-today" data-pop="today">오늘 하루 안보기</button></div></div>';
  }
  /** 화면을 그린 뒤마다 불러요 (예전 render · React 스토어 틀 · 두잉고 home.js render("dg")) — 떠야 하면 한 번 띄워요 */
  function popCheck(kind) {
    kind = kind === "dg" ? "dg" : "store";
    const r = route(), force = r.qs.get("pop") === "1";
    if (kind === "store") {
      if (document.body.dataset.mode !== "vod") return; // 스토어 쪽만 (예전 화면 · React 화면 둘 다 body[data-mode="vod"])
      if (!force && POP_PAGES.indexOf(r.path[0] || "") < 0) return;
    } else {
      // 두잉고 소개 첫 화면만 (사용법 영상 · 입점 문의 팝업이 열린 주소는 빼요)
      if (document.body.dataset.mode !== "home") return;
      const h = window.ROUTE ? ROUTE.hash : location.hash;
      if (/^#\/(doinggo\/guide|partner)/.test(h)) return;
    }
    const c = popCfg(kind);
    let root = document.getElementById("vd-pop-root");
    if (root && root.firstChild) return; // 이미 떠 있어요
    const sl = kind === "store" ? popSlides(c, force) : null; // 스토어 = 켜진 장들 (강사 공개 모집 · 런칭 티켓)
    if (kind === "store" ? !sl.length || (!force && popHidden(kind)) : !force && (!popLive(c) || popHidden(kind))) return;
    if (!root) { root = document.createElement("div"); root.id = "vd-pop-root"; document.body.appendChild(root); }
    popKind = kind;
    root.innerHTML = kind === "store" ? popCarHtml(c, sl) : popHtml(c, kind);
    document.documentElement.classList.add("vd-pop-open");
    root.querySelectorAll("[data-pop]").forEach((b) => b.addEventListener("click", (e) => {
      const k = b.dataset.pop;
      if (k === "bg" && e.target !== b) return;
      e.preventDefault();
      if (popCar && popCar.moved) return; // 밀어서 넘긴 끝에 눌린 것
      if (k === "go") { popClose(false); ROUTE.hash = b.dataset.href; return; } // 강사 공개 모집 → 지원서 (이번 방문 동안은 다시 안 떠요)
      popClose(k === "today");
    }));
    if (kind === "store") popCarWire(root);
    const wrap = root.querySelector(".vd-pop-wrap"); if (wrap) try { wrap.focus({ preventScroll: true }); } catch (e) { /* 초점은 없어도 돼요 */ } // 대화창 자체에 초점 (버튼에 주면 처음부터 파란 테두리가 보여요)
  }
  document.addEventListener("keydown", (e) => {
    if (!document.querySelector("#vd-pop-root .vd-pop-bg")) return;
    if (e.key === "Escape") popClose(false);
    else if (popCar && popCar.n > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); const d = e.key === "ArrowRight" ? 1 : -1; popGo(popCar.i + d, true, d); }
  });
  // 다짐 쿠폰(2026-11-08)은 마스터 쿠폰 목록에 없어요 — 받은 쿠폰(x)으로 공용 규칙(shared/price.js pledgeDef)에서 정의를 만들어요 (그 강의 전용)
  const PLG = () => window.DCS.price;
  const couponOf = (cid, x) => (cid === PLG().PLEDGE.id ? PLG().pledgeDef(x) : (V().coupons || []).find((c) => c.id === cid) || null);
  function myCoupons(mid) {
    return ((V().memberCoupons || {})[mid] || []).map((x) => { const c = couponOf(x.cid, x); if (!c) return null; const st = x.usedAt ? "used" : x.exp && x.exp < today() ? "exp" : c.on === false ? "off" : "ok"; return { x, c, st }; }).filter(Boolean).sort((a, b) => (a.st === "ok" ? 0 : 1) - (b.st === "ok" ? 0 : 1) || b.x.at - a.x.at);
  }
  const couponTxt = (c) => (c.kind === "pct" ? c.value + "% 할인" + (c.max ? " (최대 " + won(c.max) + ")" : "") : won(c.value) + " 할인");
  const couponCond = (c) => (c.pid ? "‘" + ((product(c.pid) || {}).title || "이 강의") + "’ 전용" : [c.min ? won(c.min) + " 이상 결제 시" : "금액 제한 없음", (c.types || []).length ? c.types.map((t) => TYPE[t] ? TYPE[t][0] : t).join(" · ") + "만" : "모든 클래스"].join(" · "));
  function couponOff(c, p, amount) { return PRC().couponOff(c, p, amount); }
  const couponsFor = (mid, p, amt) => myCoupons(mid).filter((y) => y.st === "ok").map((y) => Object.assign(y, { off: couponOff(y.c, p, amt) })).filter((y) => y.off > 0).sort((a, b) => b.off - a.off);
  const usableCoupons = (mid, p) => couponsFor(mid, p, (defPlan(p) || {}).sale || priceOf(p));
  function issueCoupon(mid, c) {
    const mc = (V().memberCoupons = V().memberCoupons || {}), list = (mc[mid] = mc[mid] || []);
    if (list.some((x) => x.cid === c.id)) return null;
    const exp = c.days ? DB.date.addDays(today(), c.days) : c.endAt || "";
    const x = { id: DB.uid("mc"), cid: c.id, at: now(), exp: c.endAt && exp > c.endAt ? c.endAt : exp, usedAt: null, orderNo: "" };
    list.push(x); return x;
  }
  const addPoint = (m, amt, why) => { m.points = (Number(m.points) || 0) + amt; (m.pointLog = m.pointLog || []).push({ at: now(), amt, why }); };
  // 학습 기록: 날짜별로 공부한 날 · 연속 수강일
  const logStudy = (mid) => { const v = V(), s = ((v.studyLog = v.studyLog || {})[mid] = v.studyLog[mid] || {}); s[today()] = (s[today()] || 0) + 1; };
  function streakOf(mid) { const s = (V().studyLog || {})[mid] || {}; let d = s[today()] ? today() : DB.date.addDays(today(), -1), n = 0; while (s[d]) { n++; d = DB.date.addDays(d, -1); } return n; }
  // 익명 별명 (찜 · 다짐 한마디): 같은 사람은 늘 같은 별명
  const ADJ = ["반가운", "웃는", "신나는", "설레는", "궁금한", "느긋한", "부지런한", "행복한", "용감한", "다정한"], NOUN = ["호두", "만두", "밤", "복숭아", "망고", "귤", "푸딩", "토리", "모찌", "자두"];
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const nickOf = (seedStr) => { const h = hash(String(seedStr)); return ADJ[h % ADJ.length] + " " + NOUN[(h >>> 4) % NOUN.length]; };
  const AV_C = ["#ffe1e6", "#e4f3ff", "#e7f8ec", "#fff2d9", "#efe8ff", "#f2f2f2"];
  const av = (nick, cls) => { const h = hash(String(nick)); return '<i class="vd-av ' + (cls || "") + '" style="--c:' + AV_C[h % AV_C.length] + '">' + esc(String(nick).split(" ").pop().slice(0, 1)) + "</i>"; };
  function likersOf(p) {
    const real = Object.keys(V().likes).filter((k) => (V().likes[k] || []).indexOf(p.id) >= 0).map((k) => nickOf(k));
    const fake = Array.from({ length: Math.min(3, Number(p.likeBase) || 0) }, (_, i) => nickOf(p.id + ":" + i));
    return real.concat(fake).slice(0, 3);
  }
  // 두 줄로 나누기 (썸네일 큰 글씨)
  function twoLines(s) {
    s = String(s || "").trim(); if (/\n/.test(s)) return s.split(/\n/).slice(0, 2).join("\n");
    if (s.length <= 9) return s; const w = s.split(" "); let a = "", b = "";
    w.forEach((x) => { if (!b && (a + " " + x).trim().length <= Math.ceil(s.length / 2) + 2) a = (a + " " + x).trim(); else b = (b + " " + x).trim(); });
    return a + (b ? "\n" + b : "");
  }
  const DOWK = ["일", "월", "화", "수", "목", "금", "토"];
  // 오픈 예정일이 지났는데 아직 ‘오픈 예정’이면 지난 날짜(예: 1월 1일에 ‘12월 31일 오픈’) 대신 ‘오픈 준비 중’ — 판매는 자동으로 시작하지 않아요
  //   (2027-01 · 2차 점검 지시서: 상태 · 날짜는 운영자가 확인해서 마스터에서 바꿔요 · 한국 날짜 기준 · 예전 화면 · React 모두 이 글을 써요)
  function fmtOpen(d) { const s = String(d || "").slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(s) && s < today()) return "오픈 준비 중"; const x = DB.date.parseDate(d); return (x.getMonth() + 1) + "월 " + x.getDate() + "일(" + DOWK[x.getDay()] + ") 오픈"; }
  function fmtLive(v) { const d = new Date(v); if (isNaN(d)) return ""; return (d.getMonth() + 1) + "월" + d.getDate() + "일(" + DOWK[d.getDay()] + ") " + (d.getHours() < 12 ? "AM " : "PM ") + ((d.getHours() % 12) || 12) + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function fmtEvent(v, long) { const d = new Date(v); if (isNaN(d)) return ""; const hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); return long ? d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일(" + DOWK[d.getDay()] + ") " + hm : (d.getMonth() + 1) + "." + d.getDate() + "(" + DOWK[d.getDay()] + ") " + hm; }
  const placeShort = (s) => String(s || "").replace(/\s*\(.*\)\s*/g, "").split(" ").slice(0, 2).join(" ");
  // 카드 · 상세에 쓰는 한 줄 정보: 수강 기간 | 시간 | 난이도 (종류마다 다르게)
  // 강의 길이: 영상을 아직 안 올려 길이가 0분이면 ‘약 0분’ 대신 강의 수 (2026-12-01 · 새 클래스처럼 커리큘럼만 먼저 올린 경우)
  const lenTxt = (p) => { const m = totalMin(p), n = lessons(p).length; return m > 0 ? aboutTxt(m) : n ? "총 " + n + "강" : "강의 준비 중"; };
  function metaOf(p) {
    const t = typeOf(p), left = seatsLeft(p);
    if (p.status === "soon") return [p.openAt ? fmtOpen(p.openAt) : "오픈 예정", lenTxt(p), "알림 신청 시 오픈 할인"];
    if (t === "ebook") return [(p.format || "PDF") + " 전자책", (Number(p.pages) || lessons(p).reduce((a, l) => a + (Number(l.min) || 0), 0)) + "쪽", "평생 소장"];
    if (t === "book") { const sl = stockLeft(p); return ["종이책" + (Number(p.pages) ? " · " + Number(p.pages) + "쪽" : ""), shipFeeTxt(p), sl === 0 ? "품절" : sl != null && sl <= 10 ? sl + "권 남음" : (Number(shipSet().outDays) || 2) + "일 안에 출고"]; }
    if (t === "live") return [fmtEvent(p.eventAt), viaOf(p) + " " + durTxt(Number(p.eventMin) || totalMin(p)), left == null ? "인원 제한 없음" : left ? "잔여 " + left + "석" : "마감"];
    if (t === "offline") return [fmtEvent(p.eventAt), placeShort(p.place) || "오프라인", left == null ? "현장 강의" : left ? "잔여 " + left + "석" : "마감"];
    return [accessTxt(p).replace(" 시청", ""), lenTxt(p), String(p.level || "입문").split(/\s*·\s*/)[0]];
  }

  /* 썸네일: 업로드한 사진이 있으면 사진. 없으면 종류마다 다른 그림
   * VOD = 어두운 바탕 + 라벨 + 강조 띠 + 큰 제목(마지막 줄 포인트 색) + 강사 누끼 + 포인트 색 곡선
   * 전자책 = 밝은 종이색 바탕 + 형광펜 제목 + 오른쪽에 책 표지(책등 · 종이 단면)
   * LIVE = 짙은 밤색 바탕 + 깜빡이는 LIVE 표시 + 날짜 + 강사 뒤로 퍼지는 동심원
   * 오프라인 = 포인트 색 바탕 + 모눈 + 입장권(날짜 | 정원) + OFFLINE 도장 */
  const artLines = (p) => esc(p.thumbText || twoLines(p.title)).split("\n");
  const artTitle = (lines) => lines.map((l, i) => (i === lines.length - 1 && lines.length > 1 ? "<em>" + l + "</em>" : l)).join("<br>");
  const artSize = (lines) => { const mx = Math.max.apply(null, lines.map((l) => l.replace(/&[a-z#0-9]+;/g, "x").length)); return mx > 11 ? " sm" : mx > 8 ? " md" : ""; };
  const artPh = (p, cls) => { const ph = phOf(p); return ph ? '<img class="' + cls + '" src="' + esc(ph) + '" alt="" loading="lazy">' : '<i class="vd-art-ini">' + esc((p.creator || "D").slice(0, 1)) + "</i>"; };
  const EN_DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const evParts = (v) => { const d = new Date(v); return isNaN(d) ? null : { md: (d.getMonth() + 1) + "." + String(d.getDate()).padStart(2, "0"), dow: EN_DOW[d.getDay()], hm: String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") }; };
  /* ---------- 썸네일 테마 그림 (2026-12-09 · 대표님 요청 · 사이클 해커스 썸네일처럼 강의 내용에 맞는 그림) ----------
   *  짙은 테마 바탕 + 대각선 밝은 띠 + 강사 사진 둘레 3D 그림(사진 뒤 · 오른쪽 위 · 앞 · 흐린 그림) + 날짜 알약 + 강조 띠 + 큰 제목(강조색)
   *  + 작은 안내 문구(개인의 성과는 …) + 신청 알약 + 사진 아래 강사 이름 — 글자는 모두 HTML (그림 파일에 글자를 넣지 않아요)
   *  · 2026-12-10 대표님 요청: 썸네일은 예전 모양(바탕색 + 강사 사진)이 기본 — 자동으로 고르던 것은 뺐어요
   *    마스터 › 클래스 세팅 › 3. 썸네일 › ‘썸네일 그림’(p.thArt)에서 3D 테마를 직접 고른 강의만 이 그림으로 보여요 (비우면 예전 모양)
   *  · VOD · LIVE · 온/오프라인 강의 카드 썸네일 + 상세 맨 위 배너 (전자책 · 종이책 · 직접 올린 썸네일 사진은 그대로) · 크리스마스 그림은 테마 그림 강의에만 빼요
   *  · 그림은 모두 새로 만든 3D (assets/vod/hero3d — 첫 화면 배너 3D 꾸밈과 같이 써요) · c = [바탕, 밝은 띠, 제목 강조색, 신청 알약] */
  const TM_ART = {
    health: { label: "건강식품 · 건기식 (영양제 병 · 잎 · 캡슐)", c: ["#0c3b2b", "#1f7d57", "#ffe15c", "#fff2ad"], items: [["back", "bottle"], ["a", "leaf"], ["front", "capsules"], ["blur", "capsules"]] },
    farm: { label: "농산물 · 산지직송 (귤 상자 · 귤 · 귤 조각)", c: ["#3c1a05", "#a54d0e", "#ffc23d", "#ffe4b8"], items: [["back", "tangerine-box"], ["a", "tangerine"], ["front", "tangerine-peel"], ["blur", "tangerine"]] },
    goods: { label: "AI 굿즈 · 캐릭터 (스티커 · 붓 · 키링)", c: ["#2a0c3d", "#7a2ea6", "#ff8ce0", "#ffd9f4"], items: [["back", "stickers"], ["a", "brush"], ["front", "keyring"], ["blur", "keyring"]] },
    blog: { label: "블로그 · 마케팅 (노트북 · 그래프 · 금화)", c: ["#05303b", "#0e737c", "#4ff2c6", "#cbfaea"], items: [["back", "laptop"], ["a", "chart"], ["front", "coins"], ["blur", "coins"]] },
    parcel: { label: "구매대행 · 위탁판매 (택배 상자 · 금화 · 장바구니)", c: ["#3b0c0c", "#b0261b", "#ffd84d", "#ffe9a6"], items: [["back", "parcel"], ["a", "coins"], ["front", "cart"], ["blur", "coins"]] },
    trade: { label: "무역 · 해외 판매 (지구본 · 택배 상자 · 컨테이너)", c: ["#06284a", "#0d6fbd", "#ffe15c", "#d2ecff"], items: [["back", "globe"], ["a", "parcel"], ["front", "container"], ["blur", "coins"]] },
    live: { label: "라이브 커머스 · SNS (폰 링라이트 · 하트 · 쇼핑백)", c: ["#36081f", "#a8124f", "#ff6fa5", "#ffd5e5"], items: [["back", "phone"], ["a", "heart"], ["front", "bag"], ["blur", "heart"]] },
    office: { label: "AI 업무자동화 (스프레드시트 · 메일 · 체크리스트)", c: ["#0a1233", "#2747b8", "#7cc0ff", "#dbe9ff"], items: [["back", "sheet"], ["a", "mail"], ["front", "doc"], ["blur", "mail"]] }
  };
  // 마스터가 직접 고른 테마만 (2026-12-10 · 비었거나 예전 값 'none' · 모르는 값은 예전 모양)
  function tmKey(p) {
    if (!p || p.thumb) return "";
    const t = typeOf(p), a = String(p.thArt || "");
    if (t === "ebook" || t === "book") return "";
    return Object.prototype.hasOwnProperty.call(TM_ART, a) ? a : "";
  }
  const tmSty = (T) => "--bg:" + T.c[0] + ";--sw:" + T.c[1] + ";--hl:" + T.c[2] + ";--acc:" + T.c[2] + ";--cta:" + T.c[3];
  const tmImgs = (T, ks) => T.items.filter((x) => ks.indexOf(x[0]) >= 0).map((x) => '<img class="vd-tm-p vd-tm-' + x[0] + '" src="assets/vod/hero3d/' + x[1] + '.webp" alt="" loading="lazy" decoding="async" draggable="false">').join("");
  // 날짜 알약: 12.14(월) 저녁 7시 30분 (사이클 해커스처럼 · 18시부터 저녁)
  const tmWhen = (v) => { const d = new Date(v); if (isNaN(d)) return ""; const h = d.getHours(), m = d.getMinutes(); return (d.getMonth() + 1) + "." + String(d.getDate()).padStart(2, "0") + "(" + DOWK[d.getDay()] + ") " + (h < 12 ? "오전 " : h < 18 ? "오후 " : "저녁 ") + ((h % 12) || 12) + "시" + (m ? " " + m + "분" : ""); };
  function tmPill(p) {
    const t = typeOf(p);
    if (p.status === "soon") return esc(p.openAt ? fmtOpen(p.openAt) : "오픈 예정");
    if (t === "live") return '<i class="vd-tm-on" aria-hidden="true"></i>LIVE ' + esc(tmWhen(p.eventAt));
    if (t === "offline") return esc(["OFFLINE", tmWhen(p.eventAt), placeShort(p.place)].filter(Boolean).join(" · "));
    const free = !(Number(priceOf(p)) > 0), lb = p.label || (free ? "무료특강" : "VOD클래스");
    const lbs = p.labelSub != null ? p.labelSub : plansOf(p).length || tbdOf(p) ? "" : accessTxt(p);
    return esc(lb + " · " + (lbs || "지금 바로 수강"));
  }
  function tmCta(p) {
    const t = typeOf(p), free = !(Number(priceOf(p)) > 0), ev = t === "live" || t === "offline";
    if (p.status === "soon") return "오픈 알림 신청하기";
    if (ev && seatsLeft(p) === 0) return "신청 마감";
    if (ev && new Date(p.eventAt).getTime() < now()) return "강의 자세히 보기";
    return t === "live" ? (free ? "0원 특강 신청하기" : "LIVE 신청하기") : t === "offline" ? "현장 강의 신청하기" : free ? "무료로 수강하기" : "수강 신청하기";
  }
  const TM_NOTE = "개인의 성과는 노력에 따라 달라질 수 있어요.";
  function tmArt(p, k, cls) {
    const T = TM_ART[k], lines = artLines(p);
    return '<span class="vd-art vd-art-tm vd-tm-' + k + " " + (cls || "") + '" style="' + tmSty(T) + '">' +
      '<i class="vd-tm-sw" aria-hidden="true"></i>' + tmImgs(T, ["blur", "back", "a"]) + artPh(p, "vd-tm-ph") + tmImgs(T, ["front"]) +
      '<span class="vd-tm-tx"><span class="vd-tm-dt">' + tmPill(p) + "</span>" +
        (p.hook ? '<span class="vd-tm-hk">' + esc(p.hook) + "</span>" : "") +
        '<b class="vd-tm-t' + artSize(lines) + '">' + artTitle(lines) + "</b>" +
        '<small class="vd-tm-ds">' + TM_NOTE + "</small>" +
        '<span class="vd-tm-go">' + esc(tmCta(p)) + icon("chevRight", "xs") + "</span></span>" +
      (p.creator ? '<small class="vd-tm-nm">' + esc(p.creator) + "</small>" : "") + "</span>";
  }
  function thumbArt(p, cls) {
    if (p.thumb) return '<span class="vd-art ' + (cls || "") + '"><img class="vd-art-img" ' + imgAttr(p.thumb, "src") + ' alt="" loading="lazy"></span>';
    const tk = tmKey(p); if (tk) return tmArt(p, tk, cls);
    const c = p.color || ["#1c1c1e", ACC[0]], acc = c[1] || ACC[0], t = typeOf(p), lines = artLines(p), sty = ' style="--bg:' + esc(c[0] || "#1c1c1e") + ";--acc:" + esc(acc) + '"';
    if (t === "book" && !p.label) {
      const pages = Number(p.pages) || 0;
      return '<span class="vd-art vd-art-eb vd-art-bk ' + (cls || "") + '"' + sty + '><i class="vd-eb-glow" aria-hidden="true"></i>' +
        '<span class="vd-eb-lb"><b>BOOK</b>' + esc("종이책 · " + (pages ? pages + "쪽 · " : "") + shipFeeTxt(p)) + "</span>" +
        (p.hook ? '<span class="vd-eb-hk">' + esc(p.hook) + "</span>" : "") +
        '<b class="vd-eb-t' + artSize(lines) + '">' + artTitle(lines) + "</b>" +
        '<small class="vd-eb-c"><em>' + esc(p.author || p.creator || "") + "</em> 지음" + (p.publisher ? " · " + esc(p.publisher) : "") + "</small>" +
        '<span class="vd-eb-book" aria-hidden="true"><i class="vd-eb-pages"></i><span class="vd-eb-cover' + (p.cover ? " has-img" : "") + '">' + (p.cover ? "<img " + imgAttr(p.cover, "src") + ' alt="" loading="lazy">' : "<small>DOOGO CLASS<br>BOOK</small><b>" + lines.join("<br>") + "</b><i>" + esc(p.author || p.creator || "") + "</i>") + "</span></span></span>";
    }
    if (t === "ebook" && !p.label) {
      const pages = Number(p.pages) || lessons(p).reduce((a, l) => a + (Number(l.min) || 0), 0);
      return '<span class="vd-art vd-art-eb ' + (cls || "") + '"' + sty + '><i class="vd-eb-glow" aria-hidden="true"></i>' +
        '<span class="vd-eb-lb"><b>E-BOOK</b>' + esc((p.format || "PDF") + " · " + pages + "쪽") + "</span>" +
        (p.hook ? '<span class="vd-eb-hk">' + esc(p.hook) + "</span>" : "") +
        '<b class="vd-eb-t' + artSize(lines) + '">' + artTitle(lines) + "</b>" +
        '<small class="vd-eb-c"><em>' + esc(p.creator || "") + "</em> 지음 · 평생 소장</small>" +
        '<span class="vd-eb-book" aria-hidden="true"><i class="vd-eb-pages"></i><span class="vd-eb-cover"><small>DOOGO CLASS<br>E-BOOK</small><b>' + lines.join("<br>") + "</b><i>" + esc(p.creator || "") + "</i></span></span></span>";
    }
    if ((t === "live" || t === "offline") && !p.label) {
      const e = evParts(p.eventAt), left = seatsLeft(p);
      if (t === "live") return '<span class="vd-art vd-art-lv ' + (cls || "") + '"' + sty + '><i class="vd-lv-ring r1" aria-hidden="true"></i><i class="vd-lv-ring r2" aria-hidden="true"></i><i class="vd-lv-ring r3" aria-hidden="true"></i>' + artPh(p, "vd-lv-ph") +
        '<span class="vd-lv-top"><span class="vd-lv-on"><i></i>LIVE</span>' + (e ? "<b>" + e.md + "</b><small>" + e.dow + " " + e.hm + "</small>" : "") + "</span>" +
        (p.hook ? '<span class="vd-lv-hk">' + esc(p.hook) + "</span>" : "") +
        '<b class="vd-lv-t' + artSize(lines) + '">' + artTitle(lines) + "</b>" +
        '<small class="vd-lv-c">' + (p.via === "zoom" ? "Zoom" : "유튜브") + ' 실시간 · ' + esc(durTxt(Number(p.eventMin) || totalMin(p) || 60)) + " · <em>" + esc(p.creator || "") + "</em></small></span>";
      return '<span class="vd-art vd-art-of ' + (cls || "") + '"' + sty + '><i class="vd-of-grid" aria-hidden="true"></i><i class="vd-of-sun" aria-hidden="true"></i>' + artPh(p, "vd-of-ph") +
        '<span class="vd-of-lb"><b>OFFLINE</b>' + esc(placeShort(p.place) || "현장 강의") + "</span>" +
        '<b class="vd-of-t' + artSize(lines) + '">' + artTitle(lines) + "</b>" +
        '<span class="vd-of-tk">' + (e ? '<span><b>' + e.md + "</b><small>" + e.dow + " " + e.hm + "</small></span>" : "") + "<span><b>" + (p.seats ? Number(p.seats) : "∞") + "</b><small>" + (p.seats ? "명 한정" + (left != null ? " · 잔여 " + left : "") : "인원 제한 없음") + "</small></span></span>" +
        '<span class="vd-of-stamp" aria-hidden="true">SEAT<br>LIMITED</span></span>';
    }
    const lb = p.label || (p.status === "soon" ? "오픈 예정" : priceOf(p) === 0 ? "무료특강" : "VOD클래스");
    const lbs = p.labelSub != null ? p.labelSub : p.status === "soon" && p.openAt ? fmtOpen(p.openAt) : plansOf(p).length || tbdOf(p) ? "" : accessTxt(p);
    return '<span class="vd-art vd-art-gen ' + (cls || "") + '"' + sty + '>' +
      '<i class="vd-art-sw" aria-hidden="true"></i>' + artPh(p, "vd-art-ph") +
      '<span class="vd-art-lb' + (lbs ? "" : " solo") + '"><b>' + esc(lb) + "</b>" + esc(lbs || "") + "</span>" +
      (p.hook ? '<span class="vd-art-hk">' + esc(p.hook) + "</span>" : "") +
      '<b class="vd-art-t' + artSize(lines) + '">' + artTitle(lines) + "</b>" +
      '<small class="vd-art-c">' + esc(p.tagline || "") + (p.creator ? " <em>" + esc(p.creator) + "</em>" : "") + "</small>" +
      '<i class="vd-art-go" aria-hidden="true">' + icon("arrowUpRight", "xs") + "</i></span>";
  }

  window.VOD = { popCheck, popCfg, POP_DEF, POP_RC, popSlides, cdBanner, heroBanners, cdLeft, cdDayLabel, cdOpenDay, CD_CONF_HTML, CD_UNITS, CD_KEEP, nyBanner, nyInner, authVisInner, brandBanner, brandInner, BRAND_HERO, heroYear, DG_POP_DEF,storeAs, STORE_AS, crossIns, BANKS, bankName, acctFields, acctRead, extPh, phOf, RATE_KEYS, rateAt, rateDef, rateKeyOf, rateKeyOfP, keyOfOrder, shareVal, TAX_MODES, taxMode, PG_FEE_DEF, payKeyOf, pgRate, pgFeeOf, settleFeePct, settleFeeOf, insBase, RS_DEF, rsRules, rsRateOf, rsCode, rsProduct, rsOf, rsUrl, rsFor, buyersOf, vodOrdersOf, vodAccess, findBuyer, enterDg, dgOpen, dgCard, pctDone, prog, last4, V, save, CATS, TYPE, cats, catOf, catLb, typeOf, isEvent, products, product, priceOf, pctOf, monthOf, lessons, totalMin, durTxt, reviewsOf, ratingOf, paidOrders, soldOf, seatsLeft, shareOf, accessTxt, metaOf, fmtEvent, thumbArt, insPhoto, owns, bankInfo, seed, nickOf, likeCount, pledgesOf, couponOf, couponTxt, couponCond, demoCp, shareBody, shareKakao, shareCopy, shareShort, shortMake, shortHave, shortUrl, shortErr, shortOn, ACC, TOPICS };

  /* ================= 두잉고 강의 묶음 (전체 클래스) ================= */
  // 무료강의 = 무료 VOD + 두잉고 강사 무료 LIVE(#/free) · 프리미엄강의 = LIVE · 오프라인 상품 + 두잉고 기수 강의(#/p) · VOD강의 = 유료 VOD · 전자책
  function liveItems() {
    const out = [];
    (DB.liveInstructors ? DB.liveInstructors() : []).forEach((x, i) => {
      if (storeAs(x.id) || x.homeOff || V().products.some((p) => p.fromFree === x.id && p.status !== "hidden")) return; // STORE_AS 강사 · 두잉고 소개 목록 OFF(homeOff) 강사의 두잉고 무료 LIVE 페이지는 스토어에 걸지 않아요
      const f = DB.freeOf && DB.freeOf(x.id), c = DB.content(x.id); if (!f || !f.published || !c) return;
      const t = new Date(f.liveAt).getTime(); if (!(t > now() - 3 * 36e5)) return;
      const b = c.brand || {};
      out.push({ ext: true, href: "#/free/" + x.id, sort: t, p: { id: "free-" + x.id, iid: x.id, creator: b.instructor || x.displayName, title: String(f.hero.title || b.courseTitle || "").replace(/\n/g, " "), thumbText: twoLines(f.hero.title || b.courseTitle), type: "live", eventAt: f.liveAt, eventMin: 90, color: ["#1c1c1e", ACC[(i + 2) % ACC.length]], hook: "LIVE 무료 특강", tagline: b.field || "", catLabel: "두잉고 무료 LIVE", priceTxt: "무료",
        meta: [fmtLive(f.liveAt), "두잉고 LIVE", "누구나 무료"], priceHtml: '<span class="vd-p-free">무료</span>', bd: [["무료", "free"], ["LIVE", "type"]] } });
    });
    return out.sort((a, b) => a.sort - b.sort);
  }
  function premiumItems() {
    return (DB.liveInstructors ? DB.liveInstructors() : []).map((x, i) => {
      if (storeAs(x.id) || x.homeOff) return null; // STORE_AS 강사 · 두잉고 소개 목록 OFF(homeOff) 강사의 두잉고 기수 페이지는 스토어에 걸지 않아요
      const c = DB.content(x.id), lp = DB.landingOf && DB.landingOf(x.id), b = (c && c.brand) || {}; if (!lp || lp.published === false) return null;
      const nx = DB.nextCohortName ? DB.nextCohortName(x.id) : "";
      return { ext: true, href: "#/p/" + x.id, p: { id: "pre-" + x.id, iid: x.id, creator: b.instructor || x.displayName, title: (b.courseTitle || "") + (nx ? " " + nx : ""), thumbText: twoLines(lp.hero.title || b.courseTitle), label: "프리미엄강의", labelSub: "한정인원 모집 중", color: ["#1c1c1e", ACC[(i + 5) % ACC.length]], hook: nx ? nx + " 모집" : "기수 모집", tagline: b.field || "", catLabel: "두잉고 기수 강의", priceTxt: "모집 중",
        meta: [nx || "기수 모집", "매주 과제 · 피드백", "한정 인원"], priceHtml: '<span class="vd-p-soon">모집 중</span>', bd: (i === 0 ? [BADGE.BEST] : [BADGE.NICE]).concat([["기수 강의", "type"]]) } };
    }).filter(Boolean);
  }
  const freeLives = () => listed().filter((p) => isFreeEv(p) && !eventPast(p)).sort((a, b) => eventTime(a) - eventTime(b)).map((p) => ({ href: "#/vod/p/" + p.id, p }));
  // 얼리버드 할인중: 무료 LIVE가 끝나고 얼리버드 기간인 유료 강의 · 마감 가까운 순
  const ebItems = () => listed().filter((p) => ebOf(p)).sort((a, b) => ebOf(a).ebEnd - ebOf(b).ebEnd).map((p) => ({ href: "#/vod/p/" + p.id, p }));
  const vodItems = (free) => listed().filter((p) => typeOf(p) === "vod" && (priceOf(p) === 0) === !!free).sort((a, b) => soldOf(b) - soldOf(a)).map((p) => ({ href: "#/vod/p/" + p.id, p }));
  // 전자책 묶음(메뉴 · 홈 줄)에는 종이책도 함께 — 종이책을 먼저 보여요
  const typeItems = (t) => listed().filter((p) => (t === "event" ? isEvent(p) && !isFreeEv(p) : t === "ebook" ? typeOf(p) === "ebook" || isBook(p) : typeOf(p) === t)).sort((a, b) => (t === "event" ? eventTime(a) - eventTime(b) : t === "ebook" && isBook(a) !== isBook(b) ? isBook(b) - isBook(a) : soldOf(b) - soldOf(a))).map((p) => ({ href: "#/vod/p/" + p.id, p }));

  /* ================= 화면 ================= */
  const root = document.getElementById("root");
  const ui = { slide: 0, timer: null, paused: false };
  // 약관 주소(/terms · /privacy · /refund · /delete-account)는 스토어 안 legal 화면으로
  const route = () => { const h = ROUTE.hash.replace(/^#\/(?=(terms|privacy|refund|delete-account)(\/|\?|$))/, "#/vod/legal/").replace(/^#\/vod\/?/, ""), q = h.indexOf("?"); const path = (q >= 0 ? h.slice(0, q) : h).split("/").filter(Boolean), qs = new URLSearchParams(q >= 0 ? h.slice(q + 1) : ""); return { path, qs }; };
  const toast = (msg, kind) => { const t = document.createElement("div"); t.className = "toast" + (kind === "warn" ? " warn" : ""); t.innerHTML = icon(kind === "warn" ? "alert" : "check", "sm") + "<span>" + esc(msg) + "</span>"; const box = document.getElementById("toast-root"); box.appendChild(t); const all = box.querySelectorAll(".toast"); for (let i = 0; i < all.length - 1; i++) all[i].remove(); setTimeout(() => t.remove(), 2600); };
  // 맨 위(머리글) 로고는 어느 화면에서나 처음 보이는 그림이라 먼저 받아요 (fetchpriority) — 바닥 · 다른 곳은 그대로
  const logoImg = '<img class="vd-logo-img" src="assets/brand/doogo-class-word.svg" alt="DOOGO CLASS">';
  const logoTop = logoImg.replace("<img ", '<img fetchpriority="high" ');
  /* 스토어 첫 화면 검색 제목 (브라우저 탭 · 검색 결과 제목) — index.html <title> 과 같게. 전체 메뉴 맨 위 로고 아래 문구(STORE_TAG)도 여기서 가져가요 */
  //  2026-12-28 대표님 요청: 탈잉(‘바뀔 수 있어, 탈잉!’)처럼 짧고 힘 있게 — 과장 · 수익 약속 없이
  // 2027-01-01 대표님 방향성 문서: 제목 ‘두고클래스 DOOGO CLASS | 세상의 모든 직업, 배움이 되다’ (index.html <title> 과 같게) · 전체 메뉴 로고 아래 문구는 슬로건
  const STORE_TITLE = "두고클래스 DOOGO CLASS | 세상의 모든 직업, 배움이 되다", STORE_TAG = "세상의 모든 직업, 배움이 되다.", SITE_NAME = "두고클래스 DOOGO CLASS";
  /* 머리 로고 아래 한 줄 (2027-01-02 대표님 요청 ‘DOOGOCLASS 하단에 세상의 모든 직업, 배움이 되다’) — 마침표 없이 작게
   *  PC 11px · 휴대폰 9.5px (vod.css .vd-logo-tag) · 전체 메뉴 위에도 같은 줄(STORE_TAG) · React 는 Shell.jsx 가 같은 값(LOGO_TAG) */
  const LOGO_TAG = "세상의 모든 직업, 배움이 되다";
  /* 2027-01-02 실사 리브랜딩 (대표님: ‘로고랑 밑 글씨 간격 · 대칭이 안 맞아’) — 글씨 줄을 로고 폭과 똑같이:
   *  SVG 글자 길이(textLength · lengthAdjust=spacing)로 로고 잉크 폭(가로 0.5% ~ 99.4%)에 딱 맞춰요 — 글꼴이 달라도 폭이 같아요.
   *  크기는 CSS --lh(로고 높이)로 한 번에 (vod.css .vd-logo-tag) · 머리 로고 · 전체 메뉴 로고 같은 모양 · React 는 Shell.jsx LogoTag 가 같은 값(LOGO_TAG_BOX) */
  const LOGO_TAG_BOX = { vb: "0 0 1000 80", x: 5, y: 64, len: 989 };
  const logoTag = () => '<svg class="vd-logo-tag" viewBox="' + LOGO_TAG_BOX.vb + '" aria-hidden="true" focusable="false"><text x="' + LOGO_TAG_BOX.x + '" y="' + LOGO_TAG_BOX.y + '" textLength="' + LOGO_TAG_BOX.len + '" lengthAdjust="spacing">' + esc(LOGO_TAG) + "</text></svg>";
  const logoHead = () => logoTop + logoTag();
  // 두잉고 | DOOGO CLASS 바꾸기: 둥근 알약 + 미끄러지는 손잡이 (지난번에 있던 쪽에서 지금 쪽으로 움직여요)
  const SW_KEY = "doinggo:site-sw";
  const SW_DG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.6 14.2c2.4.2 4.2 1.8 4.7 4.8"/></svg>';
  const SW_VOD = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10.2 9.4v5.2l4.4-2.6z" fill="currentColor" stroke="none"/></svg>';
  const siteSw = (on) => {
    const prev = ss.get(SW_KEY) === "vod" ? "vod" : ss.get(SW_KEY) === "dg" ? "dg" : on; ss.set(SW_KEY, on);
    setTimeout(swWire, 30);
    return '<nav class="site-sw at-' + prev + '" data-from="' + prev + '" data-to="' + on + '" aria-label="서비스 바꾸기"><i class="site-sw-k" aria-hidden="true"></i>' +
      '<a href="#/doinggo" class="' + (on === "dg" ? "on" : "") + '"' + (on === "dg" ? ' aria-current="page"' : "") + '><span class="site-sw-ic">' + SW_DG + "</span>두잉고</a>" +
      '<a href="#/vod" class="' + (on === "vod" ? "on" : "") + '"' + (on === "vod" ? ' aria-current="page"' : "") + '><span class="site-sw-ic">' + SW_VOD + "</span>두고클래스</a></nav>";
  };
  // 손잡이를 글자 폭에 맞춰 놓고, 지난번 쪽 → 지금 쪽으로 미끄러뜨려요
  const swPlace = (n, w) => { const a = n.querySelectorAll("a")[w === "vod" ? 1 : 0]; if (!a) return; n.style.setProperty("--kx", a.offsetLeft + "px"); n.style.setProperty("--kw", a.offsetWidth + "px"); };
  function swWire() {
    document.querySelectorAll(".site-sw[data-to]").forEach((n) => {
      if (n.__sw || !n.offsetWidth) return; n.__sw = 1;
      n.classList.add("no-anim"); swPlace(n, n.dataset.from); n.classList.add("ready"); void n.offsetWidth; n.classList.remove("no-anim");
      requestAnimationFrame(() => requestAnimationFrame(() => { swPlace(n, n.dataset.to); n.classList.remove("at-dg", "at-vod"); n.classList.add("at-" + n.dataset.to); }));
    });
  }
  window.addEventListener("resize", () => document.querySelectorAll(".site-sw.ready").forEach((n) => { n.classList.add("no-anim"); swPlace(n, n.dataset.to); void n.offsetWidth; n.classList.remove("no-anim"); }));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.querySelectorAll(".site-sw.ready").forEach((n) => swPlace(n, n.dataset.to)));
  window.siteSwitch = siteSw;
  const BOOK = '<svg class="icon sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';
  const PAUSE = '<svg class="icon xs" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const opsKk = () => (DB.opsKakao ? DB.opsKakao() : { home: "https://pf.kakao.com/_xgxkiWX", chat: "https://pf.kakao.com/_xgxkiWX/chat" });
  const kkBtn = (cls, label) => '<a class="' + cls + '" href="' + esc(opsKk().chat) + '" target="_blank" rel="noopener" data-kk-ops>' + KAKAO + "<span>" + (label || "문의하기") + "</span></a>";
  const KAKAO = '<svg viewBox="0 0 24 24" aria-hidden="true" class="vd-kk-ic"><path fill="currentColor" d="M12 3.6c-5.1 0-9.2 3.2-9.2 7.2 0 2.6 1.7 4.8 4.3 6.1l-.9 3.3c-.1.3.3.6.6.4l3.9-2.6c.4 0 .9.1 1.3.1 5.1 0 9.2-3.2 9.2-7.2S17.1 3.6 12 3.6z"/></svg>';
  // [키, 주소, 이름, 판매 영역] — 판매 영역이 꺼져 있으면 메뉴에서 빠져요
  const NAV = [["home", "#/vod", "홈"], ["all", "#/vod/c/all", "전체 클래스"], ["vod", "#/vod/c/all?tab=vod", "VOD 강의"], ["ebook", "#/vod/c/all?tab=ebook", "전자책", "ebook"], ["flive", "#/vod/c/all?tab=flive", "무료 LIVE", "flive"], ["premium", "#/vod/c/all?tab=premium", "LIVE · 오프라인 강의", "live"], ["teachers", "#/vod/teachers", "강사진"], ["soon", "#/vod/c/soon", "오픈 예정"]];

  // 머리: 패스트캠퍼스 GNB — [로고] [검색] [내 강의실 · 찜 · 프로필] / [전체 카테고리] [주 메뉴 16px] … [보조 메뉴 12px 굵게]
  function header(nav) {
    const m = me(), r = route();
    return '<header class="vd-top"><div class="vd-wrap vd-top-in">' +
      '<a class="vd-logo" href="#/vod" aria-label="DOOGO CLASS 홈 — 세상의 모든 직업, 배움이 되다">' + logoHead() + "</a>" + siteSw("vod") +
      '<form class="vd-search" data-vd-search role="search"><input name="q" type="search" placeholder="어떤 직업이나 기술이 궁금하세요?" value="' + esc(r.path[0] === "search" ? r.qs.get("q") || "" : "") + '" aria-label="클래스 검색" autocomplete="off"><button type="submit" aria-label="검색">' + icon("search", "sm") + "</button></form>" +
      '<div class="vd-top-r">' +
        // 파트너스 지원 (탈잉 ‘튜터 지원’처럼 · 2026-11-15): 링크 아래 작은 말풍선 ‘파트너 강사로 지원하기’ — 그 화면에서는 말풍선 없이
        // 패밀리(온드미디어 · 두잉고 세일즈)는 수강생도 보는 스토어에서 숨겨요 — #/vod/family 주소로만 (메뉴 · 바닥 · 사이트맵에 없음)
        '<a class="vd-ptl vd-ic-pc' + (nav === "partners" ? " on" : "") + '" href="#/vod/partners">파트너스 지원' + (nav === "partners" ? "" : '<span class="vd-ptl-tip" aria-hidden="true">파트너 강사로 지원하기</span>') + "</a>" +
        '<a class="vd-tl vd-ic-pc" href="#/vod/my/classes" aria-label="내 강의실" title="내 강의실">' + BOOK + "<span>내 강의실</span></a>" +
        '<a class="vd-ic vd-ic-pc" href="#/vod/my/likes" aria-label="찜한 강의" title="찜한 강의">' + icon("heart", "sm") + "</a>" +
        // 로그인하면 오른쪽 위에 ‘OOO님’ — 누르면 내 계정 메뉴 · 로그아웃 (휴대폰의 검색 · 전체 메뉴는 아래 메뉴 버튼 안으로 옮김)
        (m ? '<button type="button" class="vd-acct" data-v="acct" aria-haspopup="dialog" aria-label="' + esc(m.name) + '님 내 계정 메뉴">' + avHtml(m) + '<span class="vd-acct-n"><small>안녕하세요</small><b>' + esc(m.name) + "님</b></span>" + icon("chevDown", "xs") + "</button>"
          : '<a class="vd-login" href="#/vod/login"><span class="vd-ic-pc">로그인 · 회원가입</span><span class="vd-m-only">로그인</span></a>') +
      "</div></div>" +
      '<nav class="vd-nav" aria-label="메뉴"><div class="vd-wrap vd-nav-in"><div class="vd-nav-l"><button type="button" class="vd-allcat" data-v="mega" aria-haspopup="true" aria-expanded="false" aria-controls="vd-mega">' + icon("menu", "sm") + "<span>전체 카테고리</span></button>" +
        NAV.filter((x) => !x[3] || bizOn(x[3])).map((x) => '<a href="' + x[1] + '" class="' + (nav === x[0] ? "on" : "") + '">' + x[2] + "</a>").join("") +
      '</div><div class="vd-nav-r"><a href="#/vod/about" class="' + (nav === "about" ? "on" : "") + '">DOOGO CLASS 소개</a><a href="#/doinggo">두잉고</a><a href="#/center" class="vd-nav-ct">강사센터</a>' + kkBtn("vd-nav-kk", "문의하기") + "</div></div></nav></header>";
  }
  // 바닥: 긱스쿨 푸터 틀(큰 흐르는 글씨 · 바로가기 칸 · ‘도움이 필요하신가요?’ 상자 · 오른쪽 약관 줄 · 사업자 정보) + DOOGO CLASS 색
  function footer() {
    const S = DB.siteInfo ? DB.siteInfo() : { company: "(주)두고홀딩스" };
    const ext = (href, label) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + label + "</a>";
    const bizDigits = String(S.bizNo || "").replace(/[^0-9]/g, "");
    const tel = (v) => '<a href="tel:' + esc(String(v).replace(/[^0-9+]/g, "")) + '">' + esc(v) + "</a>";
    const biz = [S.ceo && ["대표", esc(S.ceo)], S.bizNo && ["사업자등록번호", esc(S.bizNo)], S.mailOrderNo && ["통신판매업신고", esc(S.mailOrderNo)], S.address && ["주소", esc(S.address)], S.phone && ["고객센터", tel(S.phone)], S.email && ["이메일", '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>"], S.privacyOfficer && ["개인정보 보호책임자", esc(S.privacyOfficer)], ["호스팅 제공자", esc(S.hosting || "Vercel Inc.")]].filter(Boolean);
    const lg = (k, label) => '<button type="button" data-v="legal" data-k="' + k + '">' + label + "</button>";
    const col = (t, items) => '<div class="vd-gf-col"><b>' + t + "</b>" + items.map((x) => (x[0] === "recruit" ? '<button type="button" data-v="recruit">' + x[1] + "</button>" : '<a href="' + x[0] + '">' + x[1] + "</a>")).join("") + "</div>";
    // 2027-01-01 대표님 방향성 문서: 바닥 브랜드 문구 = 슬로건 + ‘현직 전문가에게 배우는 온라인 클래스’
    const mq = '<span>YOUR SUCCESS</span><i>✳</i><span class="o">DOOGO CLASS</span><i>✳</i>';
    return '<footer class="vd-gf"><div class="vd-gf-mq" aria-hidden="true"><div class="vd-gf-mq-t">' + mq + mq + mq + mq + mq + mq + "</div></div>" +
      '<div class="vd-wrap"><div class="vd-gf-top"><div class="vd-gf-brand">' + logoImg + "<p>세상의 모든 직업, 배움이 되다.<br>현직 전문가에게 배우는 온라인 클래스</p>" +
        // 로그인 바로가기: 강사센터(강사 · 코치) · 두잉고 수강생 강의실
        '<div class="vd-gf-login" aria-label="로그인 바로가기"><small>로그인 바로가기</small>' + [["#/center/login", "monitorPlay", "강사센터 로그인", "강사 · 코치 · 패밀리"], ["#/login", "users", "수강생 로그인", "두잉고 기수 강의실"]].map((x) => '<a class="vd-gf-lg" href="' + x[0] + '"><span class="vd-gf-lg-ic">' + icon(x[1], "sm") + "</span><span><b>" + x[2] + "</b><em>" + x[3] + "</em></span>" + icon("arrowUpRight", "xs") + "</a>").join("") + "</div></div>" +
        '<nav class="vd-gf-grid" aria-label="바로가기">' +
          col("클래스", [["#/vod", "홈"], ["#/vod/c/all?tab=vod", "VOD 강의"], bizOn("ebook") && ["#/vod/c/all?tab=ebook", "전자책"], bizOn("flive") && ["#/vod/c/all?tab=flive", "무료 LIVE"], bizOn("live") && ["#/vod/c/all?tab=premium", "LIVE · 오프라인 강의"], bizOn("free") && ["#/vod/c/all?tab=free", "무료강의"], ["#/vod/teachers", "강사진"], ["#/vod/c/soon", "오픈 예정"]].filter(Boolean)) +
          col("마이페이지", [["#/vod/my/classes", "내 강의실"], ["#/vod/my/coupons", "쿠폰"], ["#/vod/my/orders", "주문 · 결제 내역"], ["#/vod/my/account", "회원 정보 수정"]]) +
          col("DOOGO CLASS", [["#/vod/about", "두고클래스 소개"], ["#/vod/partners", "두고 파트너스"], ["#/doinggo", "두잉고"], ["#/center", "강사센터"]]) +
        "</nav>" +
        '<div class="vd-gf-help"><b>도움이 필요하신가요?</b><p>수강 · 결제 · 환불 문의를 남겨 주시면<br>영업일 기준 하루 안에 답해 드려요.</p><div class="vd-gf-hbtn"><a class="vd-btn vd-btn-p" href="#/vod/my/help">1:1 문의하기 ' + icon("arrowRight", "xs") + "</a>" + kkBtn("vd-btn vd-btn-kakao", "카카오톡 상담") + "</div>" +
          (S.phone || S.hours ? '<p class="vd-gf-cs">' + (S.phone ? "<b>" + tel(S.phone) + "</b>" : "") + (S.hours ? "<small>" + esc(S.hours) + "</small>" : "") + "</p>" : "") + "</div></div>" +
      '<div class="vd-gf-bot"><div class="vd-gf-biz"><strong>' + esc(S.company || "(주)두고홀딩스") + "</strong><dl>" + biz.map((x) => "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>").join("") + "</dl>" + (S.notice ? "<p>" + esc(S.notice) + "</p>" : "") +
        // 약관 개정 공지 (약관 제3조 · 개인정보처리방침 13번: 시행 7일 전부터 화면에 공지) — 눈에 띄는 빨간 배지 대신 조용한 한 줄. 시행일(legal.js NEW_FROM)이 되면 저절로 사라져요
        (window.CLASS_LEGAL_NOTICE ? '<p class="vd-gf-lnote">' + esc(window.CLASS_LEGAL_NOTICE.date) + '부터 <a href="#/terms">이용약관</a> · <a href="#/privacy">개인정보처리방침</a>이 일부 바뀌어요. 바뀌는 내용은 각 페이지 맨 위 개정 안내에서 볼 수 있어요.</p>' : "") +
        '<p class="vd-gf-copy">© 2026 ' + esc(S.company || "(주)두고홀딩스") + ". All rights reserved.</p></div>" +
        '<nav class="vd-gf-links" aria-label="약관"><a href="#/terms">이용약관</a><a href="#/privacy"><strong>개인정보처리방침</strong></a>' + '<a href="#/refund">환불정책</a><a href="#/delete-account">계정 삭제</a>' + lg("oss", "오픈소스 라이선스") + (bizDigits.length === 10 ? ext("https://www.ftc.go.kr/bizCommPop.do?wrkr_no=" + bizDigits, "사업자정보확인") : "") + '<a href="#/vod/partners">두고 파트너스 · 입점 문의</a></nav></div></div></footer>';
  }
  // 휴대폰 아래 메뉴 (2027 메뉴 개편 · 대표님 요청 2027-01-02): 홈 · 카테고리(전체 메뉴를 ‘직업 · 기술별 클래스’ 자리로 열어요) · 검색 · 내 강의실 · 마이 — 지금 화면은 빨강
  //  · 앱(2026-11-24 · 결정 2 ‘앱 1개 + 두잉고 탭’): ‘검색’ 자리에 ‘두잉고’(두잉고 수강생 강의실 · 로그인 전이면 로그인) — 검색은 전체 메뉴 맨 위 검색 칸에 그대로 있어요 (React Shell.jsx 도 이 목록)
  const VD_TABS = () => [["home", "#/vod", "home", "홈"], ["cat", "", "grid", "카테고리"], window.DC_APP ? ["dg", "#/login", "users", "두잉고"] : ["search", "#/vod/search", "search", "검색"], ["cls", "#/vod/my/classes", "monitorPlay", "내 강의실"], ["my", "#/vod/my", "user", "마이"]];
  const tabbar = (on) => '<nav class="vd-tabbar" aria-label="아래 메뉴">' + VD_TABS().map((t) => t[0] === "cat"
    ? '<button type="button" data-v="drawer" data-at="cat" aria-label="카테고리 · 전체 메뉴">' + icon(t[2], "sm") + "<span>" + t[3] + "</span></button>"
    : '<a href="' + t[1] + '"' + (on === t[0] ? ' class="on" aria-current="page"' : "") + ">" + icon(t[2], "sm") + "<span>" + t[3] + "</span></a>").join("") + "</nav>";
  const shell = (nav, body, tab, cls) => '<div class="vd' + (cls ? " " + cls : "") + '">' + header(nav) + '<main class="vd-main">' + body + "</main>" + footer() + tabbar(tab || "") + "</div>";

  /* ---------- 카드 (스낵클형 · 둥근 썸네일) ---------- */
  // 강사 이름은 사진 + 진한 글씨로 (회색이면 안 보여서)
  const crName = (p) => { const ph = phOf(p); return '<span class="vd-crn">' + (ph ? '<img src="' + esc(ph) + '" alt="" loading="lazy">' : '<i>' + esc((p.creator || "D").slice(0, 1)) + "</i>") + "<b>" + esc(p.creator || "") + "</b></span>"; };
  const BADGE = { BEST: ["BEST", "best"], NEW: ["NEW", "new"], UPDATE: ["업데이트", "upd"], HOT: ["HOT", "hot"], NICE: ["추천", "nice"] };
  /* 오픈 아이콘 (2027-01-01 · 대표님 요청 ‘부알남 강의 오늘 정식 오픈했다고 아이콘 하나’)
   *  판매 중(status on) 클래스의 오픈일(openAt — 마스터 › 클래스 편집 ‘오픈일’ 칸 · 오픈 예정일 때 쓰던 칸과 같아요) 기준
   *  · 오픈 당일(한국 날짜) ‘오늘 오픈’ · 다음 날부터 13일 동안 ‘NEW OPEN’ · 그 뒤에는 저절로 사라져요 (오픈일이 비었거나 앞날이면 없음)
   *  · 보이는 곳: 카드 썸네일 왼쪽 위(예전 card · React Card) · 클래스 상세 배지 줄(badgesOf) · 그 클래스로 가는 첫 화면 배너의 별 스티커 */
  const OPEN_DAYS = 14;
  function openTag(p) {
    if (!p || p.status !== "on" || !/^\d{4}-\d{2}-\d{2}/.test(String(p.openAt || ""))) return null;
    const d = DB.date.diffDays(today(), String(p.openAt).slice(0, 10));
    return d === 0 ? { t: "오늘 오픈", k: "today", d, lines: ["오늘", "오픈!"] } : d > 0 && d < OPEN_DAYS ? { t: "NEW OPEN", k: "new", d, lines: ["NEW", "OPEN"] } : null;
  }
  const openOv = (o) => '<span class="vd-ov vd-ov-open vd-ov-open-' + o.k + '">' + esc(o.t) + "</span>";
  function badgesOf(p) {
    const list = ["BEST", "NEW", "UPDATE", "HOT", "NICE"].filter((b) => (p.badges || []).indexOf(b) >= 0 || (b === "UPDATE" && isUpd(p))).map((b) => BADGE[b]), op = openTag(p);
    return (op ? [[op.t, "open"]] : []).concat(ebName(p) ? [[ebName(p), "eb"]] : [], list, [priceOf(p) === 0 && p.status !== "soon" ? ["무료", "free"] : [TYPE[typeOf(p)][1], "type"]]);
  }
  const badgeHtml = (list) => (list.length ? '<div class="vd-badges">' + list.map((b) => '<span class="vd-badge vd-b-' + b[1] + '">' + esc(b[0]) + "</span>").join("") + "</div>" : "");
  const priceHtml = (p) => { const pr = priceOf(p), pct = pctOf(p); return p.status === "soon" ? '<span class="vd-p-soon">오픈 예정</span>' + (pr ? "<s>" + won(pr) + "</s>" : "") : pr === 0 ? '<span class="vd-p-free">무료</span>' : (pct ? "<em>" + pct + "%</em>" : "") + "<strong>" + won(pr) + "</strong>"; };
  // 종류 이름 (내 강의실 카드 칩 · React MyTabs 도 X.CHIP 으로 같이 써요)
  const CHIP = { vod: "VOD 클래스", ebook: "전자책", book: "종이책", live: "LIVE 클래스", offline: "오프라인 클래스" };
  /* 카드 썸네일 아래 정보 (2026-11-19 · 탈잉 · Class101 처럼 — 휴대폰에서 아래가 비어 보이지 않게)
   *  종류 칩(탈잉 [VOD] 처럼 테두리 · VOD 는 ▶) + 배지(NEW · UPDATE …) + 보조 칩(난이도 · 강의 수 · 길이 / 쪽수 / 날짜 · 장소)
   *  → 제목 → 강사 | 분야 → 할인율 + 가격(수강권 강의는 6개월 수강권 실제 가격 · 2027-01-02) + 작은 안내(‘6개월 수강권 · 월 OO원’)
   *  → 혜택 칩(다짐 쿠폰 · 두잉고 강의실 — 해당될 때만) → ‘OO님이 찜했어요’. 별점 · 후기 수 · 수강생 수는 예전처럼 카드에 넣지 않아요
   *  React 카드(ui/store/Card.jsx)도 이 값을 그대로 써요 */
  const KTAG = { vod: "VOD", ebook: "전자책", book: "종이책", live: "LIVE", offline: "오프라인" };
  function cardInfo(p) {
    const t = typeOf(p), pr = priceOf(p), y = plansOf(p)[0] || null, soon = p.status === "soon", free = !soon && pr === 0, left = seatsLeft(p), lz = lessons(p), mins = totalMin(p);
    const kind = soon ? { t: "오픈 예정", k: "soon", ic: "" } : free ? { t: t === "live" ? "무료 LIVE" : "무료 특강", k: "free", ic: t === "vod" ? "play" : "" } : { t: KTAG[t] || "클래스", k: t, ic: t === "vod" ? "play" : "" };
    const bk = ["NEW", "UPDATE", "HOT", "NICE"].find((b) => (p.badges || []).indexOf(b) >= 0 || (b === "UPDATE" && isUpd(p)));
    const badge = bk ? { t: BADGE[bk][0], k: BADGE[bk][1] } : null;
    const subs = (soon ? [p.openAt ? fmtOpen(p.openAt) : ""]
      : t === "ebook" ? [(p.format || "PDF") + " " + (Number(p.pages) || 0) + "쪽", "평생 소장"]
      : t === "book" ? [Number(p.pages) ? Number(p.pages) + "쪽" : "", shipFeeTxt(p), stockLeft(p) === 0 ? "품절" : ""]
      : t === "live" ? [fmtLive(p.eventAt), viaOf(p)].concat(left != null ? ["잔여 " + left + "석"] : [])
      : t === "offline" ? [placeShort(p.place) || "현장", fmtLive(p.eventAt)].concat(left != null ? ["잔여 " + left + "석"] : [])
      : [String(p.level || "입문").split(/\s*·\s*/)[0], lz.length ? "총 " + lz.length + "강" : "", mins ? aboutTxt(mins) : ""]).filter(Boolean).slice(0, 3);
    let price;
    if (soon) price = { k: "soon", pct: 0, main: "오픈 예정", was: pr ? won(pr) : "", note: "알림 받으면 오픈 할인" };
    else if (free) price = { k: "free", pct: pctOf(p), main: "무료", was: "", note: "" };
    // 수강권 강의 (2027-01-02 대표님 요청 · 패스트캠퍼스 목록처럼): 첫 수강권(6개월)의 실제 가격을 크게 + 정가 줄긋기 · 작은 안내 ‘6개월 수강권 · 월 OO원’
    else if (y) price = { k: "", pct: y.list > y.sale ? Math.round((1 - y.sale / y.list) * 100) : 0, main: won(y.sale), was: y.list > y.sale ? won(y.list) : "", note: y.label + " 수강권 · 월 " + won(y.month) };
    else { const pct = pctOf(p); price = { k: "", pct, main: won(pr), was: pct ? won(p.price) : "", note: t === "vod" && p.accessDays ? accessTxt(p) : "" }; }
    const g = plgView(p), perks = [];
    if (g.give) perks.push({ t: "다짐 쿠폰 " + won(g.amt), k: "cp", ic: "gift" });
    if (dgOpen(p)) perks.push({ t: "두잉고 강의실 포함", k: "dg", ic: "sparkles" });
    return { kind, badge, subs, cat: catLb(p) || "", price, perks };
  }
  const ctagsHtml = (x) => '<span class="vd-ctags"><span class="vd-ctag vd-ctag-k vd-ctag-' + x.kind.k + '">' + (x.kind.ic ? icon(x.kind.ic, "xs") : "") + esc(x.kind.t) + "</span>" +
    (x.badge ? '<span class="vd-ctag vd-ctag-b vd-ctag-b-' + x.badge.k + '">' + esc(x.badge.t) + "</span>" : "") + x.subs.map((s) => '<span class="vd-ctag">' + esc(s) + "</span>").join("") + "</span>";
  const cpriceHtml = (pc) => '<div class="vd-cprice' + (pc.k ? " vd-cprice-" + pc.k : "") + '"><span class="vd-cpr">' + (pc.pct ? "<em>" + pc.pct + "%</em>" : "") + "<strong>" + esc(pc.main) + "</strong>" + (pc.was ? "<s>" + esc(pc.was) + "</s>" : "") + "</span>" + (pc.note ? "<small>" + esc(pc.note) + "</small>" : "") + "</div>";
  const perksHtml = (ps) => (ps.length ? '<span class="vd-perks">' + ps.map((x) => '<span class="vd-perk vd-perk-' + x.k + '">' + icon(x.ic, "xs") + esc(x.t) + "</span>").join("") + "</span>" : "");
  /** 썸네일 위 찜 수 글자: 0이면 비워요(하트만) · 10 이상은 10단위 + (패스트캠퍼스 ‘250+’ 처럼) */
  const likeNum = (n) => (n > 0 ? likeTxt(n) : "");
  // 썸네일 오른쪽 위 찜 버튼 = 패스트캠퍼스처럼 ‘찜 수 ♡’ 알약 (2026-11-08) — 누르면 찜 · 찜하면 빨간 하트
  const likeBtn = (p, m) => '<button type="button" class="vd-like' + (liked(m && m.id, p.id) ? " on" : "") + '" data-v="like" data-id="' + esc(p.id) + '" aria-label="' + (p.status === "soon" ? "오픈 알림 받기" : "찜하기") + '"><small>' + likeNum(likeCount(p)) + "</small>" + icon("heart", "sm") + "</button>";
  // 둥근 썸네일(찜 수 ♡ 알약) → 종류 칩 · 보조 칩 → 제목 → 강사 | 분야 → 할인율 + 가격 · 안내 → 혜택 칩 → ‘OO님이 찜했어요’ (cardInfo)
  //  2026-11-08: 찜 수는 패스트캠퍼스처럼 썸네일 위로 · 별점 · 후기 수는 카드에서 뺐어요 (막 시작한 스토어라 ‘후기 0’ 이 오히려 망설이게 해서 — 후기 · 다짐은 클래스 상세에서)
  function card(p, o) {
    o = o || {}; const m = me(), lk = likersOf(p), left = seatsLeft(p), x = cardInfo(p);
    const se = saleEndOf(p), eb = ebName(p), dleft = se ? DB.date.diffDays(se.slice(0, 10), today()) : null, op = openTag(p);
    const ov = o.rank ? '<span class="vd-rank">BEST ' + o.rank + "</span>" : left === 0 ? '<span class="vd-ov">마감</span>' : stockLeft(p) === 0 ? '<span class="vd-ov">품절</span>' : op ? openOv(op) : eb ? '<span class="vd-ov vd-ov-eb">' + eb + " " + (se ? (dleft ? "D-" + dleft : "오늘 마감") : tierSeatTxt(p)) + "</span>" : dleft != null && dleft >= 0 && dleft <= 7 ? '<span class="vd-ov vd-ov-dd">할인 ' + (dleft ? "D-" + dleft : "오늘 마감") + "</span>" : "";
    const cnt = o.rank && soldOf(p) >= 100 ? '<span class="vd-cnt">' + icon("users", "xs") + '<b><i data-count="' + soldOf(p) + '" data-cid="' + esc(p.id) + '">' + soldOf(p).toLocaleString() + "</i>+</b></span>" : "";
    return '<a class="vd-card" href="#/vod/p/' + esc(p.id) + '"><div class="vd-thumb vd-th-' + typeOf(p) + (ov ? " has-ov" : "") + '">' + thumbArt(p) + (ov || cnt ? '<span class="vd-ovs">' + ov + cnt + "</span>" : "") + likeBtn(p, m) + "</div>" +
      '<div class="vd-card-b">' + ctagsHtml(x) + '<b class="vd-title">' + esc(p.title) + "</b>" +
        '<span class="vd-cr">' + crName(p) + (x.cat ? '<i></i><span class="vd-xcat">' + esc(x.cat) + "</span>" : "") + "</span>" +
        cpriceHtml(x.price) + perksHtml(x.perks) +
        (lk.length ? '<span class="vd-social"><span class="vd-avs">' + lk.map((n) => av(n)).join("") + "</span><span><b>" + esc(lk[0]) + "</b>님이 " + (p.status === "soon" ? "알림 신청했어요" : "찜했어요") + "</span></span>" : "") +
      "</div></a>";
  }
  // 두잉고 쪽 강의(무료 LIVE · 기수 강의)도 같은 카드 모양으로
  function xcard(it) {
    const p = it.p;
    return '<a class="vd-card" href="' + esc(it.href) + '"><div class="vd-thumb vd-th-' + typeOf(p) + '">' + thumbArt(p) + "</div>" +
      '<div class="vd-card-b">' + ctagsHtml(xcardInfo(it)) + '<b class="vd-title">' + esc(p.title) + '</b><span class="vd-cr">' + crName(p) + "</span>" +
        (p.priceTxt ? cpriceHtml({ k: "", pct: 0, main: p.priceTxt, was: "", note: "" }) : "") + "</div></a>";
  }
  /** 두잉고 카드 칩: [두잉고 분야] + 일정 · 분량 조각 (React XCard 도 같이) */
  const xcardInfo = (it) => ({ kind: { t: it.p.catLabel || "두잉고", k: "cohort", ic: "" }, badge: null, subs: (it.p.meta || []).filter(Boolean).slice(0, 3) });
  const anyCard = (it, o) => (it.ext ? xcard(it) : card(it.p || it, o));
  const pager = (id) => '<div class="vd-pager" data-pager="' + id + '"><span class="vd-pager-n"><b>1</b> / 1</span><button type="button" data-v="rail" data-r="' + id + '" data-d="-1" aria-label="이전">' + icon("chevLeft", "sm") + '</button><button type="button" data-v="rail" data-r="' + id + '" data-d="1" aria-label="다음">' + icon("chevRight", "sm") + "</button></div>";
  const emptyBox = (ic, t, p, btn) => '<div class="vd-empty">' + icon(ic) + "<b>" + t + "</b>" + (p ? "<p>" + p + "</p>" : "") + (btn || "") + "</div>";
  // 제목 강조: [앞, 강조] → 글자 새김 뒤 강조 부분이 레드 + 밑줄
  const egTitle = (t) => (Array.isArray(t) ? esc(t[0]) + '<span data-accent>' + esc(t[1]) + "</span>" + esc(t[2] || "") : esc(t));

  /* ---------- 홈 (브랜드 줄 → 스낵클 배너 → 분야 알약 → 추천 · 전자책 · LIVE·오프라인 · 무료 · 오픈 예정 줄 → 배우고 싶은 직업과 기술 → 강사진) ---------- */
  const devTopics = () => { try { const a = JSON.parse(ls.get(KEY_TOPIC) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  // 부업 찜: 로그인하면 회원 정보에 저장해 마이페이지 · 다른 기기에서도 보여요 (로그인 전에 찜한 것도 합쳐요)
  const myTopics = () => { const m = me(); if (!m) return devTopics(); if (!Array.isArray(m.topics)) m.topics = devTopics().slice(); return m.topics; };
  const setTopics = (a) => { const m = me(); if (m) m.topics = a; ls.set(KEY_TOPIC, JSON.stringify(a)); save(); };
  const topicChip = (t, dup) => { const on = myTopics().indexOf(t) >= 0; return '<button type="button" class="vd-tchip' + (on ? " on" : "") + '" data-v="topic" data-t="' + esc(t) + '" aria-pressed="' + on + '"' + (dup ? ' tabindex="-1" aria-hidden="true"' : "") + ">" + esc(t) + icon("heart", "xs") + "</button>"; };
  // 관심 부업 탭: 찜한 부업 칩 + 이름이 겹치는 판매 중 클래스
  function myTopicsBody(tps) {
    if (!tps.length) return '<div class="vd-wempty">' + icon("heart") + '<b>찜한 분야가 아직 없어요</b><p>홈 › ‘배우고 싶은 직업과 기술’에서 ♡를 누르면 여기에 모여요.<br>찜이 많은 분야부터 강사님을 먼저 찾아요.</p><a class="vd-btn vd-btn-o" href="#/vod">분야 고르러 가기</a></div>';
    const words = tps.join(" ").split(/[\s·,]+/).filter((w) => w.length >= 2), hit = listed().filter((p) => { const t = (p.title + " " + (p.sub || "") + " " + (p.hook || "") + " " + (p.tags || []).join(" ")).toLowerCase(); return words.some((w) => t.indexOf(w.toLowerCase()) >= 0); });
    return '<div class="vd-mytp"><p class="vd-mytp-lead">' + icon("heart", "xs") + " 찜한 분야 <b>" + tps.length + "개</b> · 칩을 다시 누르면 찜이 풀려요. 찜이 많은 분야부터 강사님을 먼저 찾아요.</p>" +
      '<div class="vd-mytp-chips">' + tps.map((k) => topicChip(k)).join("") + "</div>" +
      (hit.length ? '<h3 class="vd-my-sub">관심 분야와 이어지는 클래스</h3><div class="vd-grid vd-grid-3">' + hit.slice(0, 6).map((p) => card(p)).join("") + "</div>" : '<p class="vd-muted vd-my-note">아직 찜한 분야와 딱 맞는 클래스는 없어요. 찜이 모이면 그 분야부터 강사님을 먼저 찾아요.</p>') + "</div>";
  }
  const TAGC = { red: "red", blue: "blue", pink: "pink", yellow: "yellow", orange: "orange", green: "green" };
  function rail(id, tag, color, title, more, items, o) {
    if (!items.length) return "";
    return '<section class="vd-sec"><div class="vd-sec-h"><div class="vd-sec-t">' + (tag ? '<span class="vd-tag vd-tag-' + TAGC[color] + '" data-rv="fade">' + esc(tag) + "</span>" : "") + '<h2 data-eg>' + egTitle(title) + "</h2></div>" +
      '<div class="vd-sec-r">' + (more ? '<a class="vd-more" href="' + more + '">전체보기' + icon("chevRight", "xs") + "</a>" : "") + pager(id) + "</div></div>" +
      '<div class="vd-row" id="' + id + '" data-rv-kids>' + items.map((it, i) => anyCard(it, o && o.rank && i < 3 ? { rank: i + 1 } : null)).join("") + "</div></section>";
  }
  // 이미지 배너: 마스터가 올린 PC · 모바일 이미지를 그대로 보여요 (모바일 이미지가 없으면 PC 이미지를 가운데 맞춰 잘라요)
  function imgSlide(b, i, clone, href) {
    const pc = b.pc || b.m, m = b.m || "";
    return '<a class="vd-slide img' + (b.fit === "contain" ? " fit" : "") + (i === ui.slide ? " on" : "") + '" href="' + esc(href) + '"' + (b.newTab ? ' target="_blank" rel="noopener"' : "") + ' style="--a:' + esc(b.bg || (b.color || [])[0] || "#111") + '" data-i="' + (clone ? "" : i) + '" tabindex="' + (i === ui.slide ? 0 : -1) + '"' + (clone ? ' aria-hidden="true"' : "") + "><picture>" +
      (m && m !== pc ? '<source media="(max-width: 639px)" ' + imgAttr(m, "srcset") + ">" : "") + "<img " + imgAttr(pc, "src") + (!clone && i === ui.slide ? ' fetchpriority="high"' : "") + ' alt="' + (clone ? "" : esc(b.alt || String(b.title || "").replace(/\n/g, " "))) + '" draggable="false"></picture></a>';
  }
  /* 홈 화면 섹션 (마스터 › VOD 전시 · 쿠폰 · 설정 › 홈 화면 섹션에서 고쳐요)
   * mode: auto = 기본 규칙(판매순 · 날짜순) · pin = 고른 강의를 맨 앞에 + 나머지 자동 · only = 고른 강의만 */
  /* 2027-01-01 대표님 방향성 문서(세상의 모든 직업, 배움이 되다): 섹션 제목을 ‘지금 시작할 수 있는 클래스 · 관심 있는 분야를 찾아보세요 · 새로 열린 클래스 · 무료로 먼저 배워보기 ·
   *  배우고 싶은 직업과 기술’로 · 판매 데이터로 확인되지 않은 ‘가장 많이 듣는 · BEST · 순위 숫자’는 쓰지 않고 ‘추천’ (마스터가 저장한 제목 · 꼬리표가 있으면 그게 먼저) */
  const RAIL_DEF = [
    { k: "best", tag: "추천", color: "red", t: ["지금 시작할 수 있는 ", "클래스", ""], more: "#/vod/c/all?tab=vod", rule: "유료 VOD · 많이 팔린 순 (마스터가 고른 강의가 먼저)" },
    { k: "why", tag: "DOOGO CLASS VOD", color: "red", t: ["배움이 이어지는 ", "나만의 강의실", ""], more: "#/vod/about", rule: "고정 소개 · 두잉고 강의실 · 수업 자료 · AI 조교 · 강사님 1:1 코칭", fixed: true },
    { k: "ebook", tag: "전자책", color: "blue", t: ["바로 내려받아 따라 하는 ", "전자책", ""], more: "#/vod/c/all?tab=ebook", rule: "전자책 · 많이 팔린 순", biz: "ebook" },
    { k: "cat", tag: "분야별", color: "blue", t: ["관심 있는 ", "분야", "를 찾아보세요"], more: "#/vod/c/all", rule: "분야 탭 · 판매 중인 VOD · 전자책 · 많이 팔린 순", fixed: true },
    // 2027-01-02 실사 리브랜딩 (대표님: ‘새로 열린 클래스랑 곧 열리는 클래스를 새로 열린 클래스 하나로 · 오픈 예정을 써서 · 알림받고 할인 칸은 없어도’) — 오픈 예정 클래스도 이 칸에 (카드에 ‘오픈 예정’)
    { k: "new", tag: "NEW", color: "green", t: ["새로 열린 ", "클래스", ""], more: "#/vod/c/new", rule: "VOD · 전자책 · 최근 올라온 순 · 오픈 예정 클래스도 함께(카드에 ‘오픈 예정’)" },
    { k: "flive", tag: "무료 LIVE", color: "yellow", t: ["무료 LIVE로 ", "먼저 배워보기", ""], more: "#/vod/c/all?tab=flive", rule: "무료 LIVE · 날짜 가까운 순 · LIVE가 끝나면 자동으로 빠져요", biz: "flive" },
    { k: "eb", tag: "얼리버드", color: "red", t: ["지금만 이 가격, ", "얼리버드 할인중", ""], more: "#/vod/c/all?tab=eb", rule: "무료 LIVE가 끝난 뒤 얼리버드 기간인 강의 · 마감 가까운 순", biz: "flive" },
    { k: "prem", tag: "LIVE · 오프라인", color: "pink", t: ["직접 만나 배우는 ", "프리미엄 강의", ""], more: "#/vod/c/all?tab=premium", rule: "유료 LIVE · 오프라인 · 날짜 가까운 순 + 두잉고 기수 강의", biz: "live" },
    { k: "free", tag: "", color: "yellow", t: ["무료로 ", "먼저 배워보기", ""], more: "#/vod/c/all?tab=free", rule: "무료 VOD 특강 · 많이 들은 순", biz: "free" },
    // ‘곧 열리는 클래스, 알림 받고 할인’(soon) 칸은 2027-01-02 ‘새로 열린 클래스’로 합쳤어요 — 예전에 저장된 섹션 설정에 soon 이 있어도 그리지 않아요 (오픈 예정 화면 #/vod/c/soon 은 그대로)
    { k: "topics", tag: "", color: "red", t: ["배우고 싶은 ", "직업과 기술", ""], rule: "‘배우고 싶은 직업과 기술’ 칩 · 찜이 많은 분야부터 강사님을 먼저 찾아요", fixed: true },
    { k: "teach", tag: "", color: "red", t: ["강사진", "", ""], rule: "판매 중인 강의가 있는 강사 · 첫 화면에는 8명까지", fixed: true },
    // 강사 참여 (2027-01-02 · 방향성 문서 §5.2-12 ‘전문가 · 강사 참여 CTA’ · §5.3 ‘당신의 경험이 누군가의 새로운 시작이 됩니다.’) — 저장된 섹션 설정에 없으면 맨 끝(강사진 뒤)
    { k: "join", tag: "강사 참여", color: "red", t: ["당신의 경험이 ", "누군가의 새로운 시작", "이 됩니다."], more: "#/vod/recruit", rule: "고정 안내 · 강사 지원하기(2027 공개 모집 지원서) · 두고 파트너스 알아보기", fixed: true }
  ];
  // 저장 모양: { k, on, tag, t, mode, picks: 앞에 고정할 id, hide: 뺀 id, cats: [{ k: 분야, on, picks, hide }] } (마스터 › 홈 꾸미기)
  const railIds = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === "string" && x) : []);
  function homeRails() {
    const saved = Array.isArray(V().homeRails) ? V().homeRails : [], out = [];
    const one = (d, x) => Object.assign({}, d, { on: x.on !== false, tag: x.tag != null ? x.tag : d.tag, t: Array.isArray(x.t) && x.t.length ? x.t : d.t, mode: x.mode || "auto", picks: railIds(x.picks), hide: railIds(x.hide),
      cats: Array.isArray(x.cats) ? x.cats.filter((c) => c && c.k).map((c) => ({ k: String(c.k), on: c.on !== false, picks: railIds(c.picks), hide: railIds(c.hide) })) : [] });
    saved.forEach((x) => { const d = x && RAIL_DEF.find((r) => r.k === x.k); if (d && !out.some((y) => y.k === x.k)) out.push(one(d, x)); });
    RAIL_DEF.forEach((d) => { if (!out.some((y) => y.k === d.k)) out.push(one(d, {})); });
    return out;
  }
  /* 첫 화면에 그릴 칸 순서 = 켜진 섹션 + 브랜드 줄(k: "brand") (2027-01-01 대표님 요청 — ‘세상의 모든 직업, 배움이 되다’ 줄을
   *  맨 위에서 ‘배우고 싶은 직업과 기술’ 바로 아래 · 강사진 바로 위로). 찜 칩 칸이 보이면 그 바로 뒤 · 없으면 강사진 바로 앞 · 둘 다 없으면 맨 끝
   *  마스터가 섹션 순서를 바꿔도 찜 칩 칸을 따라가요 — 예전 화면 pageHome · React HomePage 둘 다 이 순서로 그려요 */
  function homeBlocks() {
    const rs = homeRails().filter((r) => r.on && (!r.biz || bizOn(r.biz)));
    let at = rs.findIndex((r) => r.k === "topics" && (V().topics || []).length);
    at = at >= 0 ? at + 1 : rs.findIndex((r) => r.k === "teach");
    // 2027-01-02 8개 대분류 MasterPlan §5: 키워드 칸 바로 뒤에 ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개(jobs) → 브랜드 줄 → 강사진 …
    rs.splice(at >= 0 ? at : rs.length, 0, { k: "jobs", on: true }, { k: "brand", on: true });
    return rs;
  }
  /* 첫 화면 탐색 카드 3개 (2027-01-02 MasterPlan §5 · 아이콘 바로가기 바로 아래 · 작은 카드) — React 는 HomePage.jsx Explore 가 같은 EXPLORE
   *  2027-01-02 실사 리브랜딩: 3D 아이콘 대신 실제 사람 사진(ph · 빵집 주인 · 미용 실습 · 저녁 공부 — 직접 만든 사진 · 글자 없음) · img 는 사진이 없을 때 */
  const EXPLORE = [
    { k: "jobs", t: "직업 알아보기", d: "다양한 직업의 현장을 만나보세요.", h: "#/vod/c/jobs", img: "teachers", ph: "assets/vod/real/exp-jobs.webp" },
    { k: "skill", t: "실전 기술 배우기", d: "현직 전문가에게 실무를 배웁니다.", h: "#/vod/c/all?tab=vod", img: "vod", ph: "assets/vod/real/exp-skill.webp" },
    { k: "career", t: "새로운 커리어 준비하기", d: "새로운 배움으로 다음 진로를 준비하세요.", h: "#/vod/c/education-growth", img: "self", ph: "assets/vod/real/exp-career.webp" }
  ];
  const exploreSec = () => '<nav class="vd-exp" aria-label="직업 탐색">' + EXPLORE.map((x) => '<a class="vd-exp-c' + (x.ph ? " is-ph" : "") + '" href="' + esc(x.h) + '"><span class="vd-exp-ic"><img src="' + (x.ph || tileImg(x.img)) + '" alt="" width="' + (x.ph ? 96 : 44) + '" height="' + (x.ph ? 96 : 44) + '" loading="lazy" decoding="async" draggable="false"></span><span class="vd-exp-t"><b>' + esc(x.t) + "</b><small>" + esc(x.d) + "</small></span>" + icon("chevRight", "xs") + "</a>").join("") + "</nav>";
  /* ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개 (PC 4×2 · 휴대폰 2×4) — 클래스가 없는 대분류는 ‘클래스 준비 중’(흐리게 · 있는 것처럼 보이지 않게)
   *  React 는 HomePage.jsx Jobs8 이 같은 groupTree · JOBS8 글 */
  //  2027-01-02 실사 리브랜딩 (대표님: ‘네 개만 나오고 그 밑에 더보기로 … 눌렀을 때 펼쳐지면서’) — 클래스 있는 분야 먼저 4장 · ‘더보기’를 누르면 나머지(준비 중은 맨 뒤)가 펼쳐져요
  const JOBS8 = { t: "어떤 직업을 배우고 싶으세요?", more: "전체 직업 찾아보기", show: 4, open: "더보기", close: "접기" };
  const jobsCard = (g) => '<a class="vd-j8-c' + (g.n ? "" : " is-soon") + '" href="' + esc(g.h) + '"><img src="' + esc(g.photo) + '" alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false"><span class="vd-j8-t"><b>' + esc(g.label) + "</b><small>" + (g.n ? g.n + "개 클래스" : "클래스 준비 중") + "</small></span></a>";
  function jobsSec() {
    const gt = groupTree(); if (!gt.length) return "";
    const more = gt.length > JOBS8.show;
    return '<section class="vd-sec vd-j8s" aria-labelledby="vd-j8-h"><div class="vd-sec-h"><div class="vd-sec-t"><h2 id="vd-j8-h">' + esc(JOBS8.t) + '</h2></div><div class="vd-sec-r"><a class="vd-more" href="#/vod/c/jobs">' + esc(JOBS8.more) + icon("arrowRight", "xs") + "</a></div></div>" +
      '<div class="vd-j8" id="vd-j8-list">' + gt.map(jobsCard).join("") + "</div>" +
      (more ? '<button type="button" class="vd-j8-more" data-v="j8more" aria-expanded="false" aria-controls="vd-j8-list"><span>' + esc(JOBS8.open) + "</span><em>+" + (gt.length - JOBS8.show) + "</em>" + icon("chevDown", "xs") + "</button>" : "") + "</section>";
  }
  /** 사진 카드 ‘더보기 · 접기’ (예전 화면 — React 는 HomePage.jsx Jobs8 이 useState) */
  function j8Flip(btn) {
    const sec = btn.closest(".vd-j8s"), box = sec && sec.querySelector(".vd-j8"); if (!box) return;
    const open = !box.classList.contains("is-open"); box.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open)); const s = btn.querySelector("span"); if (s) s.textContent = open ? JOBS8.close : JOBS8.open;
  }
  /* 전체 직업 찾아보기 (#/vod/c/jobs · 2027-01-02) — 8개 대분류마다 사진 · 한 줄 설명 · 대표 직업 · 세부 분야(실제 클래스 수 · 없으면 ‘준비 중’) · ‘분야 전체 보기’
   *  검색 제목 · 설명은 shared/seo.js PAGE.jobs · React 는 ListPage.jsx Jobs */
  const JOBS_LEAD = { k: "JOBS", h: "전체 직업 찾아보기", p: "8개 분야의 직업과 기술을 한눈에 살펴보고, 배우고 싶은 분야를 골라 보세요." };
  function pageJobs() {
    const gt = groupTree();
    const sub = (c) => '<a href="' + esc(c.h) + '"' + (c.n ? "" : ' class="is-soon"') + ">" + esc(c.label) + (c.n ? "<i>" + c.n + "</i>" : "<small>준비 중</small>") + "</a>";
    const row = (g) => (g.soonFirst ? '<h2 class="vd-jb-soonh">' + SOON_CAP + "<small>현직 전문가와 함께 클래스를 준비하고 있어요</small></h2>" : "") + '<section class="vd-jb-g' + (g.n ? "" : " is-soon") + '" id="jb-' + esc(g.key) + '" aria-labelledby="jb-h-' + esc(g.key) + '"><a class="vd-jb-ph" href="' + esc(g.h) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(g.photo) + '" alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false"></a>' +
      '<div class="vd-jb-tx"><h2 id="jb-h-' + esc(g.key) + '"><a href="' + esc(g.h) + '">' + esc(g.label) + "</a></h2><p>" + esc(g.desc) + "</p>" + (g.jobs.length ? '<p class="vd-jb-jobs">' + g.jobs.map(esc).join(" · ") + "</p>" : "") +
      (g.cats.length ? '<nav class="vd-jb-subs" aria-label="' + esc(g.label) + ' 세부 분야">' + g.cats.map(sub).join("") + "</nav>" : "") +
      '<a class="vd-jb-all" href="' + esc(g.h) + '">분야 전체 보기' + (g.n ? " <b>" + g.n + "</b>" : " <small>클래스 준비 중</small>") + icon("arrowRight", "xs") + "</a></div></section>";
    return shell("all", '<div class="vd-wrap vd-jobs"><nav class="vd-tp-bc vd-all-bc" aria-label="위치"><a href="#/vod/c/all">전체 클래스</a>' + icon("chevRight", "xs") + "<span>" + esc(JOBS_LEAD.h) + "</span></nav>" +
      '<header class="vd-jb-h"><small>' + esc(JOBS_LEAD.k) + '</small><h1 class="vd-h1">' + esc(JOBS_LEAD.h) + "</h1><p>" + esc(JOBS_LEAD.p) + "</p></header>" +
      '<nav class="vd-jb-nav" aria-label="대분류 바로가기">' + gt.map((g) => '<a href="#jb-' + esc(g.key) + '" data-jb="' + esc(g.key) + '">' + esc(g.label) + "</a>").join("") + "</nav>" +
      gt.map(row).join("") + "</div>", "all");
  }
  function railAuto(k) {
    if (k === "best") return listed().filter((p) => typeOf(p) === "vod" && priceOf(p) > 0).sort((a, b) => soldOf(b) - soldOf(a)).map((p) => ({ href: "#/vod/p/" + p.id, p }));
    if (k === "ebook") return typeItems("ebook");
    if (k === "new") return newItems().map((p) => ({ href: "#/vod/p/" + p.id, p }));
    if (k === "prem") return bizOn("live") ? typeItems("event").concat(premiumItems()) : [];
    if (k === "free") return bizOn("free") ? vodItems(true) : [];
    if (k === "flive") return bizOn("flive") ? freeLives().concat(liveItems()) : [];
    if (k === "eb") return bizOn("flive") ? ebItems() : [];
    if (k === "soon") return V().products.filter((p) => p.status === "soon" && bizShow(p)).map((p) => ({ href: "#/vod/p/" + p.id, p }));
    return [];
  }
  // ‘새로 열린 클래스’ = 판매 중 + 오픈 예정(2027-01-02 합침) · VOD · 전자책 · 종이책 · 최근 올라온 순 — 홈 칸 · #/vod/c/new 화면 같이
  const newKind = (p) => typeOf(p) === "vod" || typeOf(p) === "ebook" || isBook(p);
  function newItems() {
    const ls = listed().filter(newKind), soon = V().products.filter((p) => p.status === "soon" && bizShow(p) && newKind(p) && ls.indexOf(p) < 0);
    return ls.concat(soon).sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
  }
  const railShowable = (p) => p && p.status !== "hidden" && (p.status === "soon" || (p.status === "on" && !eventPast(p))) && bizShow(p);
  function railItems(r) {
    const hide = r.hide || [], auto = railAuto(r.k), byId = {}, seen = {};
    auto.forEach((x) => { if (x.p) byId[x.p.id] = x; });
    const fresh = (x) => { if (!x || !x.p || seen[x.p.id] || hide.indexOf(x.p.id) >= 0) return false; seen[x.p.id] = true; return true; };
    const picks = r.mode === "auto" ? [] : (r.picks || []).map((id) => byId[id] || (railShowable(product(id)) ? { href: "#/vod/p/" + id, p: product(id) } : null)).filter(fresh);
    return r.mode === "only" ? picks : picks.concat(auto.filter(fresh));
  }
  /* 분야별 맨 앞 ‘전체’ 탭 (2026-12-13 · 대표님 요청): 모든 분야의 판매 중인 VOD 강의 + 오픈 예정 VOD 강의
   *  첫 줄은 정한 강사 순서 — 라이브 커머스 강사(v15) → 루덴스(v16) → 부알남(v4) → 갓농부(v3 · v8) → 시바쌤(v14), 강사마다 강의 하나씩
   *  (그 강사의 판매 중인 강의 중 가장 많이 팔린 것 · 판매 중인 강의가 없으면 오픈 예정 강의) → 나머지 강의(많이 팔린 순) → 오픈 예정
   *  강사는 그 강사의 클래스 번호로 적어요(강사 계정 이름은 코드에 적지 않아요). 마스터 › 홈 꾸미기 › 분야별 › ‘전체’ 탭에서 순서를 바꾸거나 뺄 수 있어요
   *  분야별 칸(‘전체’ · 분야 탭 모두)에는 VOD 강의만 (2026-12-13 대표님 요청 — 전자책 · 종이책 · LIVE · 오프라인은 빼요 · 전자책 메뉴 · 전체 클래스 화면에는 그대로) */
  const CAT_ALL = { key: "all", label: "전체", icon: "layers" };
  const ALL_LEAD = ["v15", "v16", "v4", "v3"]; // 2027-01-02 시바쌤(v14) 클래스 미노출 — 대표님 요청으로 뺐어요
  const hcatVod = (p) => typeOf(p) === "vod";
  function allTabItems() {
    const ls = listed(), on = ls.filter(hcatVod), soon = V().products.filter((p) => p.status === "soon" && bizShow(p) && hcatVod(p) && ls.indexOf(p) < 0);
    const bySold = (a, b) => soldOf(b) - soldOf(a), used = {};
    const pool = on.sort(bySold).concat(soon.sort(bySold));
    const lead = [];
    ALL_LEAD.forEach((id) => {
      const k = tkey(product(id)), p = k && pool.find((x) => !used[x.id] && tkey(x) === k);
      if (p) { used[p.id] = true; lead.push(p); }
    });
    return lead.concat(pool.filter((p) => !used[p.id]));
  }
  // 분야별 탭: 탭 순서 · 켜기와 탭마다 고정 순서 · 뺀 강의 (설정이 없으면 ‘전체’ → 분야 순서 · 많이 팔린 순)
  //  ‘전체’(all)는 저장된 탭 순서에 없으면(예전 설정) 맨 앞이에요
  function catTabs(r) {
    const conf = (r && r.cats) || [], keys = [CAT_ALL.key].concat(cats().map((c) => c.key).filter((k) => k !== CAT_ALL.key));
    const ck = conf.map((c) => c.k).filter((k, n, a) => keys.indexOf(k) >= 0 && a.indexOf(k) === n);
    const order = (ck.indexOf(CAT_ALL.key) < 0 ? [CAT_ALL.key] : []).concat(ck, keys.filter((k) => k !== CAT_ALL.key && ck.indexOf(k) < 0));
    return order.map((k) => {
      const cf = conf.find((c) => c.k === k) || { k, on: true, picks: [], hide: [] }, hide = cf.hide || [], seen = {};
      const all = k === CAT_ALL.key ? allTabItems() : listed().filter((p) => p.cat === k && hcatVod(p)).sort((a, b) => soldOf(b) - soldOf(a));
      const fresh = (p) => { if (!p || seen[p.id] || hide.indexOf(p.id) >= 0) return false; seen[p.id] = true; return true; };
      const items = (cf.picks || []).map((id) => all.find((p) => p.id === id)).filter(fresh).concat(all.filter(fresh));
      return { k, c: k === CAT_ALL.key ? CAT_ALL : catOf(k), on: cf.on !== false, items, all, picks: cf.picks || [], hide };
    });
  }
  /* 첫 화면 배너 3D 꾸밈 (2026-11-30 · 대표님 요청 · 패스트캠퍼스 배너처럼 3D 화면 느낌) — 마스터 › 첫 화면 배너 › 디자인 배너 › ‘3D 꾸밈’에서 골라요
   *  · recruit: 어두운 배경 + 3D 크롬 DOOGO CLASS 로고 · ‘강사 모집’ (실제 로고 모양을 three.js 로 렌더링) + 마이크 · 카메라
   *  · farm · parcel · goods: 강사 사진 둘레에 3D 그림 (뒤 · 옆 · 앞) — 그림은 모두 새로 만든 것 (assets/vod/hero3d) */
  const HERO_ART = {
    recruit: { label: "강사 모집 · 3D 크롬 DOOGO CLASS 로고 (어두운 배경)", items: [["logo", "recruit-3d"], ["a", "mic"], ["b", "cam"]] },
    farm: { label: "귤 · 농산물 (상자 · 귤 · 귤 조각)", items: [["back", "tangerine-box"], ["a", "tangerine"], ["front", "tangerine-peel"]] },
    parcel: { label: "택배 · 구매대행 (상자 · 금화 · 장바구니)", items: [["back", "parcel"], ["a", "coins"], ["front", "cart"]] },
    goods: { label: "AI 굿즈 (스티커 · 키링 · 붓)", items: [["back", "stickers"], ["a", "keyring"], ["front", "brush"]] }
  };
  const heroArtOf = (b) => (b && b.art && HERO_ART[b.art]) || null;
  /* 배너 오픈 스티커 (2027-01-01 부알남 정식 오픈) — 배너가 가리키는 클래스(pid)에 오픈 아이콘(openTag)이 있을 때 사진 옆에 별 스티커
   *  ‘오늘 / 오픈!’(오픈 당일) · ‘NEW / OPEN’(13일 동안) — 사진 배너만 (3D 꾸밈 · 별 문구 배너는 자리가 겹쳐서 안 붙여요) · React HomePage 도 같게 */
  const slideOpen = (b, p) => (p && !b.sticker && !heroArtOf(b) && b.kind !== "img" ? openTag(p) : null);
  const openStk = (o) => '<span class="vd-slide-open vd-slide-open-' + o.k + '" aria-hidden="true"><b>' + o.lines.map((l) => "<span>" + esc(l) + "</span>").join("") + "</b></span>";
  const heroArt = (b) => { const a = heroArtOf(b); return a ? '<span class="vd-art" aria-hidden="true">' + a.items.map((x) => '<img class="vd-art-' + x[0] + '" src="assets/vod/hero3d/' + x[1] + '.webp" alt="" draggable="false" decoding="async">').join("") + "</span>" : ""; };
  /* 첫 화면 브랜드 줄 (2027-01-01 · 대표님 방향성 문서 ‘세상의 모든 직업, 배움이 되다.’) — 돌아가는 배너와 따로 늘 보여요
   *  큰 제목(H1) · 한 줄 소개 · ‘클래스 둘러보기’ · ‘강사진 보기’ — React 는 ui/store/HomePage.jsx Brand 가 같은 글
   *  자리: 처음엔 배너 위 → 2027-01-01 대표님 요청으로 ‘배우고 싶은 직업과 기술’ 아래 · 강사진 위 (homeBlocks 의 k: "brand") */
  const BRAND = { k: "DOOGO CLASS", h: ["세상의 모든 직업, ", "배움", "이 되다."], p: "현직 전문가에게 배우는 온라인 클래스. 새로운 직업을 발견하고, 원하는 기술을 내 속도로 배워보세요." };
  const brandBand = () => '<section class="vd-brand vd-brand-mid" aria-labelledby="vd-brand-h"><div class="vd-brand-in"><div class="vd-brand-t"><small>' + BRAND.k + '</small><h1 id="vd-brand-h">' + esc(BRAND.h[0]) + "<em>" + esc(BRAND.h[1]) + "</em>" + esc(BRAND.h[2]) + "</h1><p>" + esc(BRAND.p) + "</p></div>" +
    '<div class="vd-brand-cta"><a class="vd-btn vd-btn-p" href="#/vod/c/all">클래스 둘러보기' + icon("arrowRight", "xs") + '</a><a class="vd-btn vd-btn-o" href="#/vod/teachers">강사진 보기</a></div></div></section>';
  /* 강사 참여 칸 (2027-01-02 · RAIL_DEF k: "join" · 강사진 바로 뒤) — 어두운 카드 · 빨간 빛 · 3D 마이크 · 카메라(강사 모집 배너와 같은 그림)
   *  제목은 마스터 › 홈 꾸미기에서 바꿀 수 있어요 · 버튼: 강사 지원하기(2027 공개 모집 지원서) · 두고 파트너스 알아보기 — React 는 HomePage.jsx Join 이 같은 글(JOIN) */
  const JOIN = { p: "현장에서 쌓은 기술과 경험을 클래스로 나눠 보세요. 강의 경험이 없는 현직자도 지원할 수 있어요.", a: ["강사 지원하기", "#/vod/recruit"], b: ["두고 파트너스 알아보기", "#/vod/partners"] };
  const joinBand = (r) => '<section class="vd-sec vd-join" aria-labelledby="vd-join-h"><div class="vd-join-in"><div class="vd-join-t">' + (r.tag ? '<span class="vd-join-k">' + esc(r.tag) + "</span>" : "") + '<h2 id="vd-join-h" data-eg>' + egTitle(r.t) + '</h2><p data-rv="fade">' + esc(JOIN.p) + "</p>" +
    '<div class="vd-join-cta"><a class="vd-btn vd-btn-p" href="' + esc(r.more || JOIN.a[1]) + '">' + JOIN.a[0] + icon("arrowRight", "xs") + '</a><a class="vd-btn vd-btn-o" href="' + JOIN.b[1] + '">' + JOIN.b[0] + "</a></div></div>" +
    '<span class="vd-join-art" aria-hidden="true"><img class="vd-join-mic" src="assets/vod/hero3d/mic.webp" alt="" width="403" height="560" loading="lazy" decoding="async"><img class="vd-join-cam" src="assets/vod/hero3d/cam.webp" alt="" width="560" height="500" loading="lazy" decoding="async"></span></div></section>';
  function pageHome() {
    const bs = heroBanners(); // 맨 앞 = 새해 인사 · 정식 오픈(있으면) · 그다음 마스터가 정한 배너
    ui.slide = Math.min(ui.slide, Math.max(0, bs.length - 1));
    const loop = bs.length > 1 ? [bs[bs.length - 1]].concat(bs, [bs[0]]) : bs, off = bs.length > 1 ? 1 : 0;
    const hero = bs.length ? '<section class="vd-hero"><div class="vd-hero-vp"><div class="vd-hero-track" id="vd-hero" style="--i:' + (ui.slide + off) + '">' +
      loop.map((b, j) => { const i = j - off, clone = i < 0 || i >= bs.length; const p = b.pid ? product(b.pid) : null, ph = b.img || (p ? phOf(p) : ""), href = b.href || (p ? "#/vod/p/" + p.id : "#/vod/c/all");
        if (b.kind === "ny") return nySlide(b, i, clone);
        if (b.kind === "cd") return cdSlide(b, i, clone);
        if (b.kind === "brand") return brandSlide(b, i, clone);
        if (b.kind === "img") return imgSlide(b, i, clone, href);
        const st = String(b.sticker || "").split("\n"), art = heroArtOf(b), op = slideOpen(b, p);
        return '<a class="vd-slide' + (b.dark && b.art !== "recruit" ? " dark" : "") + (art ? " art art-" + b.art : "") + (op ? " has-open" : "") + (i === ui.slide ? " on" : "") + '" href="' + esc(href) + '" style="--a:' + esc((b.color || [])[0] || "#111") + ";--b:" + esc((b.color || [])[1] || (b.color || [])[0] || "#333") + '" data-i="' + (clone ? "" : i) + '" tabindex="' + (i === ui.slide ? 0 : -1) + '"' + (clone ? ' aria-hidden="true"' : "") + '><div class="vd-slide-t">' + (b.eyebrow ? "<small>" + esc(b.eyebrow) + "</small>" : "") + "<b>" + heroTitle(b) + "</b>" + (b.sub ? "<p>" + esc(b.sub) + " " + icon("arrowRight", "xs") + "</p>" : "") + "</div>" +
          (art ? heroArt(b) + (b.art !== "recruit" && ph ? '<img class="vd-slide-ph" src="' + esc(ph) + '"' + (!clone && i === ui.slide ? ' fetchpriority="high"' : "") + ' alt="">' : "") : b.sticker ? '<span class="vd-burst"><b>' + st.map((l, k) => '<span style="--k:' + k + '">' + esc(l) + "</span>").join("") + "</b></span>" : ph ? '<img class="vd-slide-ph" src="' + esc(ph) + '"' + (!clone && i === ui.slide ? ' fetchpriority="high"' : "") + ' alt="">' : "") + (op ? openStk(op) : "") + "</a>"; }).join("") +
      '</div></div><div class="vd-wrap vd-hero-ctl"><div class="vd-dots">' + bs.map((b, i) => '<button type="button" class="' + (i === ui.slide ? "on" : "") + '" data-v="slide-to" data-i="' + i + '" aria-label="' + (i + 1) + '번째 배너"></button>').join("") + '</div><button type="button" class="vd-ctl" data-v="pause" aria-label="' + (ui.paused ? "자동 넘김 켜기" : "자동 넘김 멈추기") + '">' + (ui.paused ? icon("play", "xs") : PAUSE) + '</button><span class="vd-hero-cnt"><b>' + (ui.slide + 1) + "</b> / " + bs.length + '</span><button type="button" class="vd-ctl" data-v="slide" data-d="-1" aria-label="이전 배너">' + icon("chevLeft", "sm") + '</button><button type="button" class="vd-ctl" data-v="slide" data-d="1" aria-label="다음 배너">' + icon("chevRight", "sm") + "</button></div></section>" : "";
    const tl = homeTiles();
    const tiles = tilesNav(tl);
    const pills = tl.length ? tiles : '<nav class="vd-pills" aria-label="분야" data-rv-kids><a class="vd-pill on" href="#/vod/c/all">전체</a>' + cats().map((c) => '<a class="vd-pill" href="#/vod/c/' + esc(c.key) + '">' + esc(c.label) + "</a>").join("") + '' + (bizOn("ebook") ? '<a class="vd-pill" href="#/vod/c/all?tab=ebook">전자책</a>' : "") + (bizOn("live") ? '<a class="vd-pill" href="#/vod/c/all?tab=premium">LIVE · 오프라인 강의</a>' : "") + "</nav>";
    return shell("home", hero + '<div class="vd-wrap">' + pills + exploreSec() +
      homeBlocks().map((r) => (r.k === "brand" ? brandBand() : r.k === "jobs" ? jobsSec() : r.k === "join" ? joinBand(r) : r.k === "why" ? whyBand(r) : r.k === "cat" ? catSec(r) : r.k === "topics" ? topicsSec(r) : r.k === "teach" ? teachers(r) : rail("vd-r-" + (r.k === "best" ? "now" : r.k), r.tag, r.color, r.t, r.more, railItems(r), r.rank ? { rank: true } : null))).join("") +
      "</div>", "home");
  }
  function topicsSec(r) {
    const tp = V().topics || [], rows = [0, 1, 2].map((i) => tp.filter((_, j) => j % 3 === i));
    if (!tp.length) return "";
    return '<section class="vd-sec vd-topics"><div class="vd-topics-h"><h2 data-eg>' + egTitle(r.t) + '</h2><p data-rv>배우고 싶은 직업 · 기술을 찜해 주세요. <b>찜이 많은 분야부터 강사님을 먼저 찾아요.</b><small>마우스를 올리면 멈춰요 · <a href="#/vod/my/likes?t=topics">내가 찜한 분야 보기 ›</a></small></p></div>' +
      rows.map((x, ri) => '<div class="vd-chiprow' + (ri % 2 ? " rev" : "") + '" data-rv="fade" style="--d:' + (ri * 0.12) + 's"><div class="vd-chipmq" style="--dur:' + (48 + ri * 8) + 's">' + x.map((t) => topicChip(t)).join("") + x.map((t) => topicChip(t, true)).join("") + "</div></div>").join("") + "</section>";
  }
  // 카테고리 아이콘: 꺼진 판매 영역으로 가는 아이콘은 숨겨요
  const tileBiz = (t) => { const h = String(t.href || ""); return !(/tab=premium/.test(h) && !bizOn("live")) && !(/tab=free|\/c\/free/.test(h) && !bizOn("free")) && !(/tab=ebook/.test(h) && !bizOn("ebook")) && !(/tab=(flive|eb)\b/.test(h) && !bizOn("flive")); };
  /* 2027-01-02 실사 리브랜딩 (대표님: ‘카테고리 직업군이 아이콘으로 다 보이게 · PC는 좌우 화살표 · 핸드폰은 슬라이드 · 있는 강의 먼저, 준비 중은 뒤로’)
   *  첫 화면 아이콘 줄 — 마스터 바로가기 목록(보이는 것) 중 강의 없는 분야(클래스 준비 중)는 뒤로 모아요 (각 묶음 안 순서는 마스터가 정한 그대로)
   *  예전 화면 · React 같은 목록 (React 는 VOD.homeTiles · TILE_SOON) */
  const TILE_SOON = "준비 중";
  function homeTiles() {
    const tl = (V().tiles || []).filter((t) => t.on !== false && t.label && tileBiz(t)), n = {};
    catTree().forEach((c) => { n[c.key] = c.n; }); groupTree().forEach((g) => { n[g.key] = g.n; });
    const ls = tl.map((t) => { const m = /^#\/vod\/c\/([\w-]+)$/.exec(String(t.href || "")); return Object.assign({}, t, { soon: !!m && n[m[1]] === 0 }); });
    return ls.filter((t) => !t.soon).concat(ls.filter((t) => t.soon));
  }
  /** 아이콘 줄 — 한 줄로 옆으로 밀어요 (PC 좌우 화살표 · 마우스로 끌기 · 휴대폰 손가락으로 밀기 2줄) · 준비 중 분야는 흐리게 + ‘준비 중’ */
  function tilesNav(tl) {
    const arr = (d) => '<button type="button" class="vd-tnav ' + (d < 0 ? "prev" : "next") + '" data-v="rail" data-r="vd-tiles" data-d="' + d + '" data-arr="vd-tiles" aria-label="' + (d < 0 ? "이전" : "다음") + ' 분야 보기">' + icon(d < 0 ? "chevLeft" : "chevRight", "sm") + "</button>";
    return '<div class="vd-tbar">' + arr(-1) + '<nav class="vd-tiles is-strip" id="vd-tiles" data-drag aria-label="직업 분야 바로가기" style="--c:' + Math.max(4, Math.ceil(tl.length / 2)) + '">' + tl.map((t, i) => '<a class="vd-tile' + (t.soon ? " is-soon" : "") + '" href="' + esc(t.href || "#/vod/c/all") + '" style="--d:' + (Math.min(i, 12) * 0.035).toFixed(3) + 's"' + (t.soon ? ' title="클래스 준비 중"' : "") + '><span class="vd-tile-ic">' + (t.img ? "<img " + imgAttr(t.img, "src") + ' alt="" width="56" height="56" draggable="false"' + (i > 9 ? ' loading="lazy"' : "") + ">" : icon("grid")) + (t.badge ? "<em>" + esc(t.badge) + "</em>" : "") + "</span><b>" + esc(t.label) + "</b>" + (t.soon ? "<small>" + TILE_SOON + "</small>" : "") + "</a>").join("") + "</nav>" + arr(1) + "</div>";
  }

  /* 홈 · 소개 공통: DOOGO CLASS VOD 학습 시스템 그림 (사진 대신 CSS로 그린 작은 화면 · 흑백 + 레드 포인트) */
  const SYS = [
    ["room", "두잉고 강의실", "결제하면 바로 열리는 나만의 강의실. 진도 · 이어 보기 · 완료 표시까지 한 곳에서."],
    ["files", "실제로 쓰는 수업 자료", "교재 · 템플릿 · 계산기 · 체크리스트. 강사님이 실제로 쓰는 자료를 그대로 받아요."],
    ["ai", "24시간 AI 조교", "막히는 순간 바로 물어봐요. 강의 내용을 아는 AI 조교가 밤에도 답해요."],
    ["coach", "강사님 1:1 코칭 · TEA TIME", "AI로도 안 풀리면 강사님께 직접. 1:1 코칭으로 내 실무 · 학습 질문을 묻고, TEA TIME으로 직접 만나요."]
  ];
  const mkBar = (t) => '<div class="mk-bar"><i></i><i></i><i></i><span>' + t + "</span></div>";
  function sysMock(k) {
    if (k === "room") return '<div class="mk-win">' + mkBar("두잉고 강의실") + '<div class="mk-room"><div class="mk-video"><span class="mk-play"></span><span class="mk-wm">김OO · VOD 수강생</span><span class="mk-seek"><u></u></span></div><div class="mk-list"><p class="done"><i></i>1-1 시작 전 체크리스트</p><p class="done"><i></i>1-2 기본기 익히기</p><p class="cur"><i></i>2-1 실습 따라 하기</p><p><i></i>2-2 실전에 적용하기</p></div></div><div class="mk-prog"><span>전체 진도</span><b>67%</b><span class="mk-pbar"><u></u></span></div></div>';
    if (k === "files") return '<div class="mk-win">' + mkBar("수업 자료") + '<div class="mk-files">' + [["PDF", "실전 교재", "42쪽"], ["XLSX", "실습 워크시트", "엑셀"], ["PDF", "단계별 체크리스트", "12항목"], ["ZIP", "실습 템플릿", "5종"]].map((x, i) => '<p style="--k:' + i + '"><em class="t-' + x[0].toLowerCase() + '">' + x[0] + "</em><b>" + x[1] + "</b><small>" + x[2] + '</small><span class="mk-dl"></span></p>').join("") + "</div></div>";
    if (k === "note") return '<div class="mk-win">' + mkBar("강의 노트") + '<div class="mk-notes">' + [["03:12", "기본 동작부터 천천히 → 속도는 나중에"], ["12:40", "자주 하는 실수 3가지 꼭 확인"], ["21:05", "오늘 실습은 10분씩 세 번 반복"]].map((x, i) => '<p style="--k:' + i + '"><time>' + x[0] + "</time><span>" + x[1] + "</span></p>").join("") + '<span class="mk-pen">+ 메모하기</span></div></div>';
    if (k === "ai") return '<div class="mk-win">' + mkBar("AI 조교 · 24시간") + '<div class="mk-chat"><p class="me">처음엔 무엇부터 연습해야 해요?</p><p class="bot">강의에서 말한 순서 세 가지를 먼저 보세요. ① 기본기 ② 자주 쓰는 도구 ③ 짧은 실습 반복이에요.</p><p class="me">실습 자료는 어디서 받아요?</p><p class="bot typing"><i></i><i></i><i></i></p></div></div>';
    if (k === "coach") return '<div class="mk-win">' + mkBar("1:1 코칭 · TEA TIME") + '<div class="mk-coach"><p class="q"><small>내 코칭 질문 · 남은 코칭 2회</small>실습 과제를 해 봤는데, 이 순서가 맞을까요?</p><p class="a"><i class="mk-av">강</i><span><b>강사님 답변</b>2단계를 먼저 충분히 연습해 보세요. 익숙해지면 그때 3단계로 넘어가요.</span></p><p class="tea"><em>TEA TIME</em><span>11/12 (수) 19:00 · 강남</span><u>확정</u></p></div></div>';
    if (k === "cert") return '<div class="mk-cert"><small>CERTIFICATE OF COMPLETION</small><b>수료증</b><span class="mk-cert-n">김OO</span><p>위 사람은 DOOGO CLASS 클래스를<br>끝까지 수료했기에 이 증서를 드려요.</p><span class="mk-seal">DOOGO<br>CLASS</span></div><div class="mk-badges"><span>첫 수강</span><span>3일 연속</span><span class="on">첫 완강</span></div>';
    return "";
  }
  function whyBand(r) {
    return '<section class="vd-sec vd-why"><div class="vd-why-in"><div class="vd-why-h">' + (r.tag ? '<span class="vd-why-k" data-rv="fade">' + esc(r.tag) + "</span>" : "") + "<h2 data-eg>" + egTitle(r.t) + '</h2><p data-rv="fade">강의만 팔지 않아요. 결제한 날부터 실제로 해 보는 날까지, 강의실 · 자료 · AI 조교 · 강사님 코칭이 함께 움직여요.</p><a class="vd-why-more" href="' + esc(r.more || "#/vod/about") + '">DOOGO CLASS가 다른 이유 ' + icon("arrowRight", "xs") + "</a></div>" +
      '<div class="vd-why-g" data-rv-kids>' + SYS.map((x, i) => '<div class="vd-why-c"><div class="vd-mk vd-mk-' + x[0] + '" aria-hidden="true">' + sysMock(x[0]) + "</div><small>0" + (i + 1) + "</small><b>" + x[1] + "</b><p>" + x[2] + "</p></div>").join("") + "</div></div></section>";
  }
  // 분야별: 분야 탭을 누르면 그 분야의 판매 중인 클래스만 (판매 영역을 따라요)
  function catSecBody(r) {
    const cs = catTabs(r || homeRails().find((x) => x.k === "cat")).filter((t) => t.on && t.items.length).map((t) => [t.c, t.items]);
    if (!cs.length) return "";
    const cur = cs.find((x) => x[0].key === ui.hcat) || cs[0]; ui.hcat = cur[0].key;
    return '<div class="vd-hcat-tabs" role="tablist" aria-label="분야">' + cs.map((x) => '<button type="button" role="tab" aria-selected="' + (x === cur) + '" class="' + (x === cur ? "on" : "") + '" data-v="hcat" data-k="' + esc(x[0].key) + '">' + esc(x[0].label) + "<small>" + x[1].length + "</small></button>").join("") + "</div>" +
      '<div class="vd-row" id="vd-r-cat">' + hcatRow(cur[0], cur[1]).map((p) => card(p)).join("") + "</div>" +
      '<div class="vd-hcat-f"><a class="vd-hcat-all" href="#/vod/c/' + esc(cur[0].key) + '">' + esc(hcatMore(cur[0])) + " <b>" + hcatNum(cur[0]) + "</b>" + icon("chevRight", "xs") + "</a>" + pager("vd-r-cat") + "</div>";
  }
  // 탭 아래 ‘전체보기’ 글자 — ‘전체’ 탭은 ‘전체 클래스 보기’ (주소는 둘 다 #/vod/c/<탭> · 전체 = #/vod/c/all) · React 화면 ui/store/HomePage.jsx 도 같이 씀
  const hcatMore = (c) => (c.key === CAT_ALL.key ? "전체 클래스 보기" : c.label + " 클래스 전체보기");
  // 그 옆 숫자 = 누르면 가는 화면의 클래스 수 (2026-12-13 대표님 요청 — ‘전체’ 탭 줄에는 오픈 예정도 있지만 전체 클래스 화면에는 없어서 화면에 맞춰요 · 탭 글자 옆 숫자는 줄에 보이는 개수 그대로)
  const hcatNum = (c) => allPageN(c.key === CAT_ALL.key ? "" : c.key);
  // 탭 줄에 그리는 강의 — 분야 탭은 앞 6개(나머지는 ‘전체보기’에서) · ‘전체’ 탭은 모든 강의를 다 (0 = 자르지 않음) · React 화면 · 마스터 홈 꾸미기도 같이 씀
  const hcatCut = (k) => (k === CAT_ALL.key ? 0 : 6);
  const hcatRow = (c, items) => (hcatCut(c.key) ? items.slice(0, hcatCut(c.key)) : items);
  function catSec(r) {
    const b = catSecBody(r); if (!b) return "";
    return '<section class="vd-sec vd-hcat"><div class="vd-sec-h"><div class="vd-sec-t">' + (r.tag ? '<span class="vd-tag vd-tag-' + TAGC[r.color] + '" data-rv="fade">' + esc(r.tag) + "</span>" : "") + "<h2 data-eg>" + egTitle(r.t) + '</h2></div><div class="vd-sec-r"><a class="vd-more" href="' + esc(r.more || "#/vod/c/all") + '">전체 클래스' + icon("chevRight", "xs") + '</a></div></div><div id="vd-hcat">' + b + "</div></section>";
  }

  /* ---------- 강사진: 홈 줄 · 강사진 페이지(#/vod/teachers) · 강사 페이지(#/vod/teachers/<강사>) ---------- */
  // 지금 DOOGO CLASS에서 판매 중(또는 오픈 예정)인 강의가 있는 강사만
  function teacherList() {
    const map = {};
    V().products.filter((p) => tkey(p) && (p.status === "soon" || (p.status === "on" && !eventPast(p))) && bizShow(p)).forEach((p) => {
      const k = tkey(p), t = (map[k] = map[k] || { iid: k, name: (storeAs(p.iid) || {}).name || p.creator, tag: p.tagline || "", cats: [], ps: [], sold: 0, ph: "", field: "" });
      if (!t.ph) t.ph = teachPh(p);
      // 강사 분야(클래스 칸 field · 2026-12-01): 강사진 카드 아래 줄에 분야 이름 대신 (예: ‘쇼핑몰 · 라이브커머스’) — 비우면 분야(카테고리) 이름
      if (!t.field && p.field) t.field = String(p.field);
      const cl = catLb(p); if (t.cats.indexOf(cl) < 0) t.cats.push(cl); t.ps.push(p); t.sold += soldOf(p);
      if (!t.tag && p.tagline) t.tag = p.tagline;
    });
    // 2027-01-02 실사 리브랜딩 (대표님: ‘강사진은 그대로 놔두는데 시바쌤 강의 · 메인 배너는 미노출’): 숨긴 클래스(status hidden)에 teachKeep 이 있으면
    //  강사 카드 · 강사 페이지는 남기고 클래스는 빼요 (클래스 0개 · ‘클래스 보기’ 버튼 없음) — 예전 화면 · React(TeachersPage.jsx) 같이
    V().products.filter((p) => tkey(p) && p.status === "hidden" && p.teachKeep && bizShow(p) && !map[tkey(p)]).forEach((p) => {
      const k = tkey(p); map[k] = { iid: k, name: (storeAs(p.iid) || {}).name || p.creator, tag: p.tagline || "", cats: [catLb(p)], ps: [], sold: 0, ph: teachPh(p), field: p.field ? String(p.field) : "", keep: true };
    });
    // 순서: 첫 화면 강사진과 같게 문대표 → 두잉고 choi → 나머지(강의 많은 순 → 수강생 많은 순) · 강사 노출을 끈 강사(insOff)는 목록에 없어요
    const pri = (t) => { const i = ["moon", "choi"].indexOf(t.iid); return i < 0 ? 9 : i; };
    const list = Object.keys(map).map((k) => map[k]).sort((a, b) => pri(a) - pri(b) || b.ps.length - a.ps.length || b.sold - a.sold);
    const pk = (homeRails().find((r) => r.k === "teach") || {}).picks || [];
    return pk.map((k) => list.find((t) => t.iid === k)).filter(Boolean).concat(list.filter((t) => pk.indexOf(t.iid) < 0));
  }
  const teachHome = (r) => { const h = (r && r.hide) || []; return teacherList().filter((t) => h.indexOf(t.iid) < 0); };
  const snsOf = (iid) => { const b = insBrand(iid), url = (v, base) => (!v ? "" : /^https?:\/\//.test(v) ? v : base + String(v).replace(/^@/, "")); return [[url(b.instagram, "https://instagram.com/"), "camera", "인스타그램"], [url(b.youtubeChannel, "https://youtube.com/"), "video", "유튜브"], [url(b.kakaoChannel, "https://pf.kakao.com/"), "message", "카카오톡 채널"]].filter((x) => x[0]); };
  // 강사 페이지 주소: STORE_AS 강사는 스토어 이름(slug)으로 (#/vod/teachers/<slug>) · 예전 주소(iid)도 그대로 열려요
  const tHref = (iid) => "#/vod/teachers/" + encodeURIComponent((storeAs(iid) || {}).slug || iid);
  // 예전 ‘두잉고 계정 없는 강사’ 주소(#/vod/teachers/ext:셀러훈)는 그 클래스를 강사 계정으로 옮긴 뒤에도 그 강사 페이지로 열려요 (2026-11-06)
  const tFromSlug = (s) => {
    const k = Object.keys(STORE_AS).find((x) => STORE_AS[x].slug === s); if (k) return k;
    if (/^ext:/.test(s || "") && !V().products.some((p) => tkey(p) === s)) { const nm = String(s).slice(4), p = V().products.find((x) => x.iid && x.creator === nm); if (p) return p.iid; }
    return s;
  };
  /* 강사진 검색: 이름 · 소개 · 분야로 찾고, 초성(ㅁㄷㅍ → 문대표)도 맞춰요. 고른 분야 · 검색어는 다시 그려도 남아요 */
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const choOf = (s) => String(s || "").replace(/[가-힣]/g, (c) => CHO[Math.floor((c.charCodeAt(0) - 0xac00) / 588)]);
  const tqNorm = (s) => String(s || "").toLowerCase().replace(/\s+/g, "");
  const tqHay = (t) => tqNorm([t.name, t.tag, t.cats.join(" "), t.field || ""].join(" ")) + "|" + choOf(tqNorm(t.name));
  let tpgQ = "", tpgC = "";
  const tpgOn = () => route().path[0] === "teachers" && !route().path[1];
  const tpgHit = (t) => !tpgOn() || ((!tpgC || t.cats.indexOf(tpgC) >= 0) && (!tpgQ || tqHay(t).indexOf(tqNorm(tpgQ)) >= 0));
  // 검색어 · 분야가 바뀌면 카드만 숨기고 보여요 (입력 중인 글자 · 커서를 그대로 두려고 다시 그리지 않아요)
  function tpgApply() {
    const g = document.querySelector("[data-tpg-g]"); if (!g) return;
    const q = tqNorm(tpgQ); let n = 0;
    g.querySelectorAll(".vd-tc").forEach((el) => { const hit = (!tpgC || ("|" + el.dataset.tc + "|").indexOf("|" + tpgC + "|") >= 0) && (!q || el.dataset.tq.indexOf(q) >= 0); el.hidden = !hit; if (hit) n++; });
    document.querySelectorAll("[data-tpg-cat]").forEach((b) => { const on = b.dataset.tpgCat === tpgC; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    const x = document.querySelector(".vd-tpg-x"); if (x) x.hidden = !tpgQ;
    const none = document.querySelector("[data-tpg-none]"); if (none) none.hidden = n > 0;
    const c = document.querySelector("[data-tpg-cnt]"); if (c) { c.hidden = !q && !tpgC; c.innerHTML = tpgCntTxt(n); }
  }
  const tpgCntTxt = (n) => (tpgC ? "<em>" + esc(tpgC) + "</em> " : "") + (tpgQ ? "‘" + esc(tpgQ.trim()) + "’ " : "") + "강사님 <b>" + n + "명</b>";
  // 강사 카드에 쓰는 값 (예전 화면 · React 화면 ui/store/TeachersPage.jsx 같이 씀)
  const tcView = (t, i) => ({ ph: t.ph || insPhoto(t.iid), sns: snsOf(t.iid), href: tHref(t.iid), c: ACC[(i + 1) % ACC.length], hay: tqHay(t), hit: tpgHit(t) });
  function tcCard(t, i) {
    const v = tcView(t, i), ph = v.ph, sns = v.sns;
    return '<div class="vd-tc" style="--c:' + ACC[(i + 1) % ACC.length] + '" data-tq="' + esc(tqHay(t)) + '" data-tc="' + esc(t.cats.join("|")) + '"' + (tpgHit(t) ? "" : " hidden") + '><a class="vd-tc-main" href="' + tHref(t.iid) + '"><span class="vd-tc-ph vd-tc-s' + (i % 4) + '"><i class="vd-tc-bg" aria-hidden="true"></i>' + (ph ? '<img src="' + esc(ph) + '" alt="" loading="lazy">' : "<em>" + esc((t.name || "D").slice(0, 1)) + "</em>") + (t.ps.length ? '<span class="vd-tc-n">클래스 ' + t.ps.length + "</span>" : "") + "</span>" +
      "<b>" + esc(t.name || "") + "</b><small>" + esc(t.tag || t.cats.join(" · ")) + '</small><span class="vd-tc-cat">' + esc(t.field || t.cats.slice(0, 2).join(" · ")) + "</span></a>" +
      '<span class="vd-tc-sns">' + sns.map((x) => '<a href="' + esc(x[0]) + '" target="_blank" rel="noopener" aria-label="' + esc(t.name) + " " + x[2] + '">' + icon(x[1], "xs") + "</a>").join("") + '<a href="' + tHref(t.iid) + '" aria-label="' + esc(t.name) + ' 강사 페이지">' + icon("arrowUpRight", "xs") + "</a></span></div>";
  }
  // 홈 강사진 좌우 화살표 (한 줄 슬라이드) — 누를 때만 한 화면씩 넘겨요 (자동으로 넘어가지 않아요) · 처음 · 끝에서는 그쪽 화살표가 꺼져요
  const teachArr = (id) => '<button type="button" class="vd-teach-arr prev" data-v="rail" data-r="' + id + '" data-d="-1" data-arr="' + id + '" aria-label="이전 강사">' + icon("chevLeft", "sm") + '</button><button type="button" class="vd-teach-arr next" data-v="rail" data-r="' + id + '" data-d="1" data-arr="' + id + '" aria-label="다음 강사">' + icon("chevRight", "sm") + "</button>";
  // 홈 강사진: ‘강사진’ 글씨를 누르면 강사진 페이지로
  function teachers(r) {
    const list = teachHome(r || homeRails().find((x) => x.k === "teach")).slice(0, 8);
    if (!list.length) return "";
    return '<section class="vd-sec vd-teach"><div class="vd-teach-h"><a class="vd-teach-link" href="#/vod/teachers"><h2 data-eg>강사진</h2><span data-rv="fade">Teachers</span>' + icon("chevRight", "sm") + '</a><p data-rv="fade">현장에서 쌓은 경험을 나누는 전문가</p><a class="vd-more vd-teach-more" href="#/vod/teachers">강사진 전체보기' + icon("chevRight", "xs") + '</a></div><div class="vd-teach-box"><div class="vd-teach-g vd-teach-rail" id="vd-r-teach" data-rv-kids data-drag>' + list.map(tcCard).join("") + "</div>" + teachArr("vd-r-teach") + '</div><div class="vd-teach-prog" data-prog="vd-r-teach" aria-hidden="true"><i></i></div></section>';
  }
  // 강사진 페이지에 쓰는 값 (예전 화면 · React 화면 같이 씀) — 고른 분야가 지금 없는 분야면 풀어요
  function teachersView() {
    const list = teacherList(), n = list.reduce((a, t) => a + t.ps.length, 0), cats = [];
    list.forEach((t) => t.cats.forEach((c) => { if (cats.indexOf(c) < 0) cats.push(c); }));
    if (tpgC && cats.indexOf(tpgC) < 0) tpgC = "";
    return { list, n, cats };
  }
  function pageTeachers() {
    const { list, n, cats } = teachersView();
    const hits = list.filter(tpgHit).length, filtered = !!(tpgC || tqNorm(tpgQ));
    const bar = '<div class="vd-tpg-bar"><label class="vd-search vd-tpg-q">' + icon("search", "sm") + '<input type="search" data-tpg-q value="' + esc(tpgQ) + '" placeholder="강사 이름 · 분야로 찾기 (초성도 돼요)" aria-label="강사 검색" autocomplete="off" enterkeyhint="search"><button type="button" class="vd-tpg-x" data-v="tpg-clear" aria-label="검색어 지우기"' + (tpgQ ? "" : " hidden") + ">" + icon("x", "xs") + "</button></label>" +
      (cats.length > 1 ? '<nav class="vd-pills vd-tpg-cats" aria-label="분야">' + [["", "전체"]].concat(cats.map((c) => [c, c])).map((c) => '<button type="button" class="vd-pill' + (c[0] === tpgC ? " on" : "") + '" data-v="tpg-cat" data-tpg-cat="' + esc(c[0]) + '" aria-pressed="' + (c[0] === tpgC) + '">' + esc(c[1]) + "</button>").join("") + "</nav>" : "") + "</div>";
    return shell("teachers", '<div class="vd-wrap vd-tpg"><div class="vd-tpg-h"><p class="vd-tpg-k" data-rv="fade">DOOGO CLASS TEACHERS</p><h1 class="vd-h1">강사진 <small>' + list.length + "명 · 클래스 " + n + "개</small></h1><p data-rv=\"fade\">현장에서 쌓은 경험을 나누는 전문가에게 배워요. 강사님을 누르면 그 강사님이 DOOGO CLASS에서 여는 강의만 모아 볼 수 있어요.</p></div>" +
      (list.length ? bar + '<p class="vd-tpg-cnt" data-tpg-cnt aria-live="polite"' + (filtered ? "" : " hidden") + ">" + tpgCntTxt(hits) + "</p>" +
        '<div class="vd-teach-g vd-tpg-g" data-tpg-g data-rv-kids>' + list.map(tcCard).join("") + "</div>" +
        '<div data-tpg-none' + (hits ? " hidden" : "") + ">" + emptyBox("search", "찾는 강사님이 없어요", "이름이나 분야를 다시 확인해 보세요.", '<button type="button" class="vd-btn vd-btn-line" data-v="tpg-reset">강사진 전체 보기</button>') + "</div>"
        : emptyBox("users", "강사진을 준비하고 있어요", "곧 새로운 강사님이 찾아와요.", "")) + "</div>", "");
  }
  /* 강사 페이지 (2026-12-09 · 대표님 요청 — 사이클 해커스 강사 페이지처럼 · 2026-12-10 색 · 바탕은 그 전 모양: 짙은 위칸 + 강사 색 동그라미 위 사진 · 아래는 흰 바탕)
   *  위칸: 사진 | DOOGO CLASS 강사 · 이름 · 한 줄 소개 · #분야 태그 · 링크 공유 · 숫자(클래스 · 출연 영상 · 수강생 인터뷰 수) · 강사 소개 · 강사 경력
   *  → 지금 진행 중인 강의 → 지금 판매 중인 전자책(종이책) → 곧 열리는 강의 → 강사 출연 영상 → 수강생 인터뷰 (비면 그 칸은 없어요 · 영상은 누르면 크게 팝업)
   *  강사마다 마스터 › 두고클래스 › ‘강사 소개’(admin.js vod-teach)에서 고쳐요: V().tprof[강사 키(tkey)] =
   *    { photo, tags: ["브랜딩", …], lead: 한 줄 소개, intro: 강사 소개 글, career: ["…"], videos: [{ url, title }], interviews: [{ url, name, tag, quote, head }] }
   *  비운 칸은 지금 정보로 채워요: 사진 = 강사진 사진 · 태그 = 강사 분야(클래스 field) → 분야 이름 · 한 줄 소개 = 클래스 한 줄 소개(tagline) · 강사 소개 = 강사 소개 글(creatorBio) · 경력 = 두잉고 소개 페이지 경력
   *  수강생 이름은 저장할 때도 · 보여 줄 때도 가운데를 가려요 (홍*동) — tprof 는 공개 데이터(meta.vod)라서 */
  const TP_MAX = { tags: 6, career: 12, videos: 30, interviews: 40, motto: 2 };
  const TP_SHOW = { vid: 6, int: 6 }; // 처음 보이는 수 — 나머지는 ‘더 보기’
  /* 강사 모토 (2026-12-10 · 대표님 요청): 강사 카드 숫자 아래 큰 두 줄 + ‘○○의 클래스 보기 →’ (누르면 그 강사 클래스만 — #/vod/c/teacher?t=<강사>)
   *  마스터 › 두고클래스 › ‘강사 소개’ 모토 칸(tprof.motto · 두 줄)에서 고쳐요 — 비우면 아래 기본 문구
   *  기본 문구는 강사 키(moon …)로 찾고, 계정 id 가 운영에서 만들어진 강사는 그 강사 클래스 id(p:v16 …)로 찾아요 · 둘 다 없으면 TP_MOTTO0
   *  강의에서 실제로 배우는 것만 써요 — 수익 · 성과 숫자는 약속하지 않아요 */
  const TP_MOTTO = {
    moon: ["남의 상품을 파는 셀러에서,", "내 브랜드를 만드는 대표로."],
    choi: ["그림 실력이 없어도,", "AI 굿즈를 파는 크리에이터로."],
    farmer: ["농산물을 파는 농부에서,", "브랜드를 파는 대표로."],
    logic: ["쓰기만 하던 블로그에서,", "검색에 보이는 블로그로."],
    "p:v14": ["소싱이 막막한 초보에서,", "첫 판매를 내는 셀러로."],
    "p:v15": ["카메라 앞이 낯선 초보에서,", "첫 라이브를 켜는 셀러로."],
    "p:v16": ["AI에게 묻던 사람에서,", "일을 맡기는 사람으로."]
  };
  const TP_MOTTO0 = ["직접 해 본 사람에게,", "처음부터 제대로 배워요."];
  const tpRd = (p) => typeOf(p) === "ebook" || isBook(p); // 읽는 상품(전자책 · 종이책) — 나머지는 강의
  // 그 강사 클래스만 모아 보기 주소 (강사 페이지 ‘○○의 클래스 보기’) — 강사 페이지 주소와 같은 이름(slug)으로
  const tClsHref = (iid) => "#/vod/c/teacher?t=" + encodeURIComponent((storeAs(iid) || {}).slug || iid);
  const tprofOf = (k) => { const m = V().tprof, x = m && typeof m === "object" ? m[k] : null; return x && typeof x === "object" ? x : {}; };
  const tpLines = (a) => (Array.isArray(a) ? a : String(a || "").split("\n")).map((x) => String(x == null ? "" : typeof x === "object" ? x.text || x.title || "" : x).trim()).filter(Boolean);
  const tpTags = (s) => String(s || "").split(/\s*[·,|/#]\s*/).map((x) => x.trim()).filter(Boolean);
  /** 수강생 이름 가리기 — 홍길동 → 홍*동 · 홍동 → 홍* · 이미 * 가 있으면 그대로 */
  const maskName = (s) => { s = String(s || "").trim(); if (!s || s.indexOf("*") >= 0) return s; const a = Array.from(s); return a.length < 3 ? a[0] + "*" : a[0] + "*".repeat(a.length - 2) + a[a.length - 1]; };
  /** 영상 주소 → 유튜브 · 비메오(눌러서 크게 팝업 재생) · 그 밖의 링크(새 창)
   *  주소에 시작 시각(…&t=78s · t=1m18s · start=78)이 있으면 그때부터 재생해요 (2026-12-10 · tStart 는 상세 대표 영상과 같이 써요) */
  function tpVid(x) {
    const u = String((x && x.url) || "").trim(), yid = u ? DB.youtubeId(u) : "", vm = u && !yid ? DB.vimeoSrc(u) : "", ext = u && !yid && !vm ? DB.extUrl(u) : "", st = yid || vm ? tStart(u) : 0;
    return { url: u, yid, ext, th: yid ? DB.ytThumb(yid, "hqdefault") : "", src: yid ? "https://www.youtube-nocookie.com/embed/" + yid + "?autoplay=1&rel=0&playsinline=1" + (st ? "&start=" + st : "") : vm ? vm + "&autoplay=1" + (st ? "#t=" + st + "s" : "") : "" };
  }
  const TP_SRC = /^https:\/\/(www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)/;
  const tShareUrl = (iid) => location.origin + "/vod/teachers/" + encodeURIComponent((storeAs(iid) || {}).slug || iid);
  /** 강사 소개 칸을 비웠을 때 쓰는 기본값 (강사 페이지 · 마스터 ‘강사 소개’ 편집 칸 안내 글 같이 씀)
   *  지금 판매 중이 아닌 강사도 그 강사 클래스로 채워요 (마스터가 미리 세팅) — t 는 강사진 줄(teacherList)의 값 */
  function tpDef(k, t) {
    t = t || teacherList().find((x) => x.iid === k) || null;
    const ps = t ? t.ps : V().products.filter((p) => tkey(p) === k), b = insBrand(k), lp = insLanding(k);
    const cats = t ? t.cats : ps.map(catLb).filter((x, n, a) => a.indexOf(x) === n);
    const fd = tpTags((t && t.field) || (ps.find((p) => p.field) || {}).field || b.field);
    const mt = TP_MOTTO[k] || ps.map((p) => TP_MOTTO["p:" + p.id]).find(Boolean) || TP_MOTTO0;
    return { ph: (t && t.ph) || (ps[0] ? teachPh(ps[0]) : "") || insPhoto(k), tags: (fd.length ? fd : cats).slice(0, TP_MAX.tags),
      lead: (t && t.tag) || (ps.find((p) => p.tagline) || {}).tagline || b.field || "", bio: (ps.find((p) => p.creatorBio) || {}).creatorBio || "",
      career: lp && lp.about && Array.isArray(lp.about.career) ? tpLines(lp.about.career).slice(0, 5) : [], motto: mt.slice(0, TP_MAX.motto) };
  }
  // 강사 페이지에 쓰는 값 (예전 화면 · React 화면 ui/store/TeachersPage.jsx 같이 씀) — 없는 강사면 null
  function teacherView(iid) {
    iid = tFromSlug(iid);
    const list = teacherList(), i = list.findIndex((x) => x.iid === iid), t = list[i];
    if (!t) return null;
    const b = insBrand(iid), pf = tprofOf(iid), d = tpDef(iid, t);
    const bio0 = d.bio || (t.name + "님은 현장에서 쌓은 경험을 DOOGO CLASS 강의로 나누고 있어요. 강의를 누르면 커리큘럼 · 미리보기 · 수강 후기를 볼 수 있어요.");
    const own = tpLines(pf.tags).map((x) => x.replace(/^#+/, "").trim()).filter(Boolean);
    const tags = (own.length ? own : d.tags).slice(0, TP_MAX.tags);
    const career = tpLines(pf.career).length ? tpLines(pf.career).slice(0, TP_MAX.career) : d.career;
    const vids = (Array.isArray(pf.videos) ? pf.videos : []).slice(0, TP_MAX.videos).map((x) => Object.assign(tpVid(x), { title: String((x && x.title) || "").trim() })).filter((x) => x.src || x.ext);
    const ints = (Array.isArray(pf.interviews) ? pf.interviews : []).slice(0, TP_MAX.interviews).map((x) => Object.assign(tpVid(x), { name: maskName(x && x.name), tag: String((x && x.tag) || "").replace(/^#+/, "").trim(), quote: String((x && x.quote) || "").trim(), head: String((x && x.head) || "").trim() })).filter((x) => x.quote || x.head || x.src);
    const on = (p) => p.status === "on", rd = tpRd, by = (a) => a.sort((x, y) => soldOf(y) - soldOf(x));
    const isEb = (p) => typeOf(p) === "ebook", isCls = (p) => !rd(p);
    const eb = t.ps.some((p) => on(p) && isEb(p)), bk = t.ps.some((p) => on(p) && isBook(p));
    const secs = [["cls", "지금 진행 중인 강의", by(t.ps.filter((p) => on(p) && !rd(p)))], ["book", "지금 판매 중인 " + (eb && bk ? "전자책 · 종이책" : bk ? "종이책" : "전자책"), by(t.ps.filter((p) => on(p) && rd(p)))], ["soon", "곧 열리는 강의", by(t.ps.filter((p) => p.status === "soon"))]].filter((x) => x[2].length);
    // 강사 카드 아래 숫자 (2026-12-10 대표님 요청 — 클래스 · 전자책 · 종이책 몇 개인지 · 누르면 그 칸으로, 판매 중인 게 없으면 ‘곧 열리는 강의’ 칸으로) — 0 은 빼요
    const to = (f, k) => (t.ps.some((p) => on(p) && f(p)) ? k : "soon");
    const stats = [[to(isCls, "cls"), "클래스", t.ps.filter(isCls).length], [to(isEb, "book"), "전자책", t.ps.filter(isEb).length], [to(isBook, "book"), "종이책", t.ps.filter(isBook).length], ["vid", "출연 영상", vids.length], ["int", "수강생 인터뷰", ints.length]].filter((x) => x[2] > 0);
    // 모토 두 줄 (마스터 칸 → 비우면 기본 문구 · tpDef)
    const own2 = tpLines(pf.motto).slice(0, TP_MAX.motto), motto = own2.length ? own2 : d.motto;
    return { iid, i, t, b, ph: String(pf.photo || "") || d.ph, sns: snsOf(iid), tags, lead: String(pf.lead || "").trim() || d.lead, bio: String(pf.intro || "").trim() || bio0, career, vids, ints, secs, stats, motto, cls: t.ps.length ? tClsHref(iid) : "", url: tShareUrl(iid), c: ACC[(i + 1) % ACC.length] };
  }
  /** 강사 페이지 링크 공유 — 휴대폰은 기기 공유 창 · PC 는 주소 복사 (예전 화면 · React 같이) */
  function tpShare(u, name) {
    const touch = (() => { try { return matchMedia("(pointer: coarse)").matches; } catch (e) { return false; } })();
    if (touch && navigator.share) { navigator.share({ title: (name ? name + " 강사 | " : "") + "DOOGO CLASS", url: u }).catch(() => {}); return; }
    shareCopyText(u, "강사 페이지 링크를 복사했어요.");
  }
  // 영상 칸: 유튜브 · 비메오는 누르면 크게 팝업으로 재생(tpPop · data-t = 팝업 아래 글) · 그 밖의 링크는 새 창 (출연 영상 · 수강생 인터뷰 같이)
  const tpTh = (x, label, cap) => (x.src ? '<button type="button" class="vd-tpv-th" data-v="tp-play" data-src="' + esc(x.src) + '" data-t="' + esc(cap || label) + '" aria-label="' + esc(label) + ' 영상 보기" aria-haspopup="dialog">'
    : '<a class="vd-tpv-th" href="' + esc(x.ext) + '" target="_blank" rel="noopener" aria-label="' + esc(label) + ' 영상 보기 (새 창)">') +
    (x.th ? '<img src="' + esc(x.th) + '" alt="" loading="lazy">' : "") + '<i class="vd-tpv-play" aria-hidden="true">' + icon(x.src ? "play" : "arrowUpRight", "sm") + "</i>" + (x.src ? "</button>" : "</a>");
  const tpVidHtml = (x, k) => '<div class="vd-tpv"' + (k >= TP_SHOW.vid ? " data-tp-more hidden" : "") + ">" + tpTh(x, x.title || "강사 출연", x.title || "강사 출연 영상") + (x.title ? '<p class="vd-tpv-t">' + esc(x.title) + "</p>" : "") + "</div>";
  // 수강생 인터뷰 카드: 영상 + 이름(가림) · #태그 · 한마디 · 큰 글 — 글이 하나도 없으면 영상 칸만(only-v)
  const tpIntHtml = (x, k) => { const v = !!(x.src || x.ext), tx = !!(x.name || x.tag || x.quote || x.head);
    return '<article class="vd-tpi' + (v ? (tx ? "" : " only-v") : " no-v") + '"' + (k >= TP_SHOW.int ? " data-tp-more hidden" : "") + ">" + (v ? tpTh(x, (x.name ? x.name + " 수강생" : "수강생") + " 인터뷰") : "") +
    (x.name || x.tag || x.quote ? '<div class="vd-tpi-b"><p class="vd-tpi-who">' + (x.name ? "<b>" + esc(x.name) + " 수강생</b>" : "<b>수강생</b>") + (x.tag ? "<span>#" + esc(x.tag) + "</span>" : "") + "</p>" + (x.quote ? '<p class="vd-tpi-q">' + esc(x.quote) + "</p>" : "") + "</div>" : "") +
    (x.head ? '<p class="vd-tpi-h">' + esc(x.head) + "</p>" : "") + "</article>"; };
  const tpSec = (k, title, n, body, more, note) => '<section class="vd-tp-sec" id="tp-' + k + '"><div class="vd-tp-sh"><h2>' + esc(title) + "</h2><span>" + n + "</span></div>" + body + (more ? '<button type="button" class="vd-tp-more" data-v="tp-more">더 보기</button>' : "") + (note ? '<p class="vd-tp-note">' + note + "</p>" : "") + "</section>";
  const TP_NOTE = "수강생 개인의 경험이에요. 결과는 개인의 노력과 상황에 따라 달라질 수 있어요.";
  function pageTeacher(iid) {
    const tv = teacherView(iid);
    if (!tv) return shell("teachers", '<div class="vd-wrap vd-tpg">' + emptyBox("users", "찾는 강사님이 없어요", "지금 DOOGO CLASS에서 강의하는 강사님을 확인해 보세요.", '<a class="vd-btn vd-btn-p" href="#/vod/teachers">강사진 보기</a>') + "</div>", "");
    const { t, ph, sns, tags, lead, bio, career, vids, ints, secs, stats, motto } = tv;
    // 2026-12-10 대표님 요청: 흰 바탕 위 살짝 둥근 짙은 카드 — 강사 색 동그라미 위 큰 사진 | DOOGO CLASS 강사 · 이름 · 한 줄 소개 · #태그 · 링크 공유 · SNS · 숫자
    //  → 숫자 아래 모토 두 줄(큰 글씨 · 둘째 줄은 강사 색) + ‘○○의 클래스 보기 →’ (그 강사 클래스만 모아 보기)
    //  → 강사 소개 · 강사 경력부터 아래는 모두 흰 바탕 (강사 색은 카드 · 제목 형광펜 밑줄 · 경력 점에)
    return shell("teachers", '<div class="vd-tp" style="--c:' + tv.c + '"><div class="vd-wrap vd-tp-hw"><nav class="vd-tp-bc" aria-label="위치"><a href="#/vod/teachers">강사진</a>' + icon("chevRight", "xs") + "<span>" + esc(t.name) + "</span></nav>" +
      '<section class="vd-tp-hero"><div class="vd-tp-in">' +
        '<div class="vd-tp-ph" data-rv><i class="vd-tp-bg" aria-hidden="true"></i>' + (ph ? "<img " + imgAttr(ph, "src") + ' alt="' + esc(t.name) + ' 강사">' : "<em>" + esc((t.name || "D").slice(0, 1)) + "</em>") + "</div>" +
        '<div class="vd-tp-info"><small class="vd-tp-k" data-rv="fade">DOOGO CLASS 강사</small><h1 data-eg>' + esc(t.name) + "</h1>" + (lead ? '<p class="vd-tp-tag" data-rv>' + esc(lead) + "</p>" : "") +
          '<div class="vd-tp-tags" data-rv>' + tags.map((x) => "<span>#" + esc(x) + "</span>").join("") +
            '<button type="button" class="vd-tp-ib" data-v="tp-share" data-u="' + esc(tv.url) + '" data-n="' + esc(t.name) + '" aria-label="강사 페이지 링크 공유" title="링크 공유">' + icon("share", "sm") + "</button>" +
            sns.map((x) => '<a class="vd-tp-ib" href="' + esc(x[0]) + '" target="_blank" rel="noopener" aria-label="' + esc(t.name) + " " + x[2] + '" title="' + x[2] + '">' + icon(x[1], "sm") + "</a>").join("") + "</div>" +
          (stats.length ? '<div class="vd-tp-st" data-rv>' + stats.map((x) => '<button type="button" data-v="tp-go" data-to="' + x[0] + '"><b>' + x[2] + "</b><small>" + x[1] + "</small></button>").join("") + "</div>" : "") +
          '<div class="vd-tp-mt" data-rv><p class="vd-tp-mq">' + motto.map((x) => "<span>" + esc(x) + "</span>").join("") + "</p>" +
            (tv.cls ? '<a class="vd-tp-cta" href="' + esc(tv.cls) + '">' + esc(t.name) + "의 클래스 보기" + icon("arrowRight", "sm") + "</a>" : "") + "</div>" +
        "</div></div></section></div>" +
      '<div class="vd-wrap vd-tp-body">' +
        '<section class="vd-tp-sec vd-tp-about" id="tp-about"><div class="vd-tp-ab"><h2 class="vd-tp-h">강사 소개</h2>' + (bio ? '<p class="vd-tp-bio">' + esc(bio) + "</p>" : "") + "</div>" +
          (career.length ? '<div class="vd-tp-ab"><h2 class="vd-tp-h">강사 경력</h2><ul class="vd-tp-car">' + career.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul></div>" : "") + "</section>" +
        secs.map((s) => tpSec(s[0], s[1], s[2].length, '<div class="vd-grid">' + s[2].map((p) => card(p)).join("") + "</div>")).join("") +
        (vids.length ? tpSec("vid", "강사 출연 영상", vids.length, '<div class="vd-tpv-g">' + vids.map(tpVidHtml).join("") + "</div>", vids.length > TP_SHOW.vid) : "") +
        (ints.length ? tpSec("int", "수강생 인터뷰", ints.length, '<div class="vd-tpi-g">' + ints.map(tpIntHtml).join("") + "</div>", ints.length > TP_SHOW.int, TP_NOTE) : "") +
      "</div></div>", "");
  }
  /** 영상 칸을 누르면 크게 팝업으로 재생 (2026-12-10 대표님 요청 · 유튜브 nocookie · 비메오 재생기 주소만) — 예전 화면(tpPlay) · React(TeachersPage.jsx) 같이
   *  body 끝(#root 밖)에 붙여요 · X · ESC · 뒤로 가기로 닫혀요 — 바깥 어두운 곳은 눌러도 안 닫혀요(2026-12-10 대표님 요청 · 휴대폰에서 영상 위아래 검은 곳을 잘못 눌러 꺼지지 않게)
   *  열려 있는 동안 뒤 화면은 누를 수 없고(inert) 스크롤도 멈춰요 · 닫으면 창을 지워 영상이 멈추고 누른 칸으로 돌아가요 */
  let tpmClose = null;
  function tpPop(src, title, from) {
    if (!src || !TP_SRC.test(src)) return;
    if (tpmClose) tpmClose();
    const t = String(title || "").trim(), w = document.createElement("div"), f = document.createElement("iframe");
    w.className = "vd-tpm"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", t || "영상");
    w.innerHTML = '<div class="vd-tpm-in"><button type="button" class="vd-tpm-x" aria-label="영상 닫기">' + icon("x", "sm") + '닫기</button><div class="vd-tpm-v"></div>' + (t ? '<p class="vd-tpm-t">' + esc(t) + "</p>" : "") + "</div>";
    f.src = src; f.title = t || "영상"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    w.querySelector(".vd-tpm-v").appendChild(f);
    const bg = Array.from(document.body.children).filter((el) => !el.inert), html = document.documentElement;
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    const close = () => {
      if (tpmClose !== close) return;
      tpmClose = null;
      document.removeEventListener("keydown", key, true); window.removeEventListener("popstate", close); window.removeEventListener("hashchange", close);
      w.remove(); bg.forEach((el) => { el.inert = false; }); html.classList.remove("vd-tpm-open");
      try { if (from && from.isConnected) from.focus({ preventScroll: true }); } catch (e) {}
    };
    w.addEventListener("click", (e) => { if (e.target.closest(".vd-tpm-x")) close(); });
    document.addEventListener("keydown", key, true); window.addEventListener("popstate", close); window.addEventListener("hashchange", close);
    document.body.appendChild(w); bg.forEach((el) => { el.inert = true; }); html.classList.add("vd-tpm-open");
    tpmClose = close;
    w.querySelector(".vd-tpm-x").focus();
  }
  const tpPlay = (b) => { if (b) tpPop(b.dataset.src, b.dataset.t || "", b); };

  /* ---------- 전체 클래스 (무료 · VOD · 전자책 · 프리미엄) ---------- */
  const GSEC = { flive: ["무료 LIVE", "FREE LIVE", "video", "yellow"], eb: ["얼리버드 할인", "EARLY BIRD", "clock", "red"], free: ["무료강의", "FREE", "sparkles", "yellow"], vod: ["VOD 강의", "VOD", "monitorPlay", "red"], ebook: ["전자책", "E-BOOK", "book", "blue"], premium: ["프리미엄 강의", "LIVE · OFFLINE", "award", "pink"] };
  const GBIZ = { ebook: "ebook", premium: "live", free: "free", flive: "flive", eb: "flive" };
  const gItems = (k) => (k === "flive" ? freeLives().concat(liveItems()) : k === "eb" ? ebItems() : k === "free" ? vodItems(true) : k === "premium" ? typeItems("event").concat(premiumItems()) : k === "ebook" ? typeItems("ebook") : vodItems(false));
  const sortItems = (it, s) => sortList(it.filter((x) => !x.ext).map((x) => x.p), s).map((p) => ({ href: "#/vod/p/" + p.id, p })).concat(it.filter((x) => x.ext));
  /** 전체 클래스 (#/vod/c/all) · 분야 (#/vod/c/<분야>) — 분야를 골라도 ‘전체 클래스’ 안에서 VOD · 전자책 … 종류별로 묶어 보여요 */
  const ALL_TABN = { vod: "VOD 강의", ebook: "전자책", flive: "무료 LIVE", eb: "얼리버드", premium: "LIVE · 오프라인", free: "무료강의" };
  // sb: 분야 안 소분류 (2027 메뉴 개편 · ?sub=<소분류> — 대표 주소(canonical)는 분야 주소 그대로)
  const allUrl = (t, c, srt, sb) => { const q = [t && t !== "all" ? "tab=" + t : "", c && sb ? "sub=" + encodeURIComponent(sb) : "", srt ? "sort=" + srt : ""].filter(Boolean).join("&"); return "#/vod/c/" + (c || "all") + (q ? "?" + q : ""); };
  const SORTS = [["pop", "인기순"], ["like", "찜 많은 순"], ["new", "최신순"], ["sale", "할인율순"], ["low", "낮은 가격순"]];
  // 전체 클래스 화면의 종류 탭 (꺼진 판매 영역은 빼요 · 얼리버드는 강의가 있거나 그 탭을 열었을 때만) — want: 주소의 ?tab=
  const allAvail = (want) => ["vod", "ebook", "flive", "eb", "premium", "free"].filter((k) => (!GBIZ[k] || bizOn(GBIZ[k])) && (k !== "eb" || want === "eb" || ebItems().length));
  /** 전체 클래스 화면(#/vod/c/all · 분야는 #/vod/c/<분야> · 종류 탭 없이)에 보이는 클래스 수 — allView 의 total 과 같은 셈 (2026-12-13 대표님 요청)
   *  홈 ‘분야별’ 탭 아래 ‘전체보기’ 숫자가 누르면 가는 화면의 개수와 같게 (오픈 예정은 그 화면에 없어 세지 않아요) */
  //  2027-01-02: 대분류 key 면 그 대분류에 든 세부 분야 강의를 모두 세요
  const allPageN = (ck) => { const cat = ck && cats().some((c) => c.key === ck) ? ck : "", gk = !cat && isGrp(ck) ? grpCats(ck).map((c) => c.key) : null; return allAvail(null).reduce((n, k) => n + gItems(k).filter((x) => (gk ? !x.ext && gk.indexOf(x.p.cat) >= 0 : !cat || (!x.ext && x.p.cat === cat))).length, 0); };
  // 전체 클래스 · 대분류 · 분야 화면에 쓰는 값 (예전 화면 · React 화면 ui/store/ListPage.jsx 같이 씀) — secs: 종류별 [키, 카드 목록]
  //  2027-01-02 8개 대분류: ck 가 대분류 key 면 gk(대분류 화면) · 분야면 cat · 둘 다 grp(속한 대분류) · gcats(그 대분류의 세부 분야) · lb(화면 제목)
  function allView(ck) {
    const qs = route().qs, cat = ck && cats().some((c) => c.key === ck) ? ck : "", want = qs.get("tab");
    const gk = !cat && isGrp(ck) ? ck : "", grp = gk || (cat ? grpKey(catOf(cat)) : ""), G = grp ? grpOf(grp) : null, gl = G ? G.label : "", gcats = grp ? grpCats(grp).map((c) => ({ key: c.key, label: c.label })) : [], gset = gcats.map((c) => c.key);
    const avail = allAvail(want);
    const tab = avail.indexOf(want) >= 0 ? want : "all", keys = tab === "all" ? avail : [tab], s = qs.get("sort") || "pop";
    const off = !!(want && GSEC[want] && avail.indexOf(want) < 0);
    // 소분류 (2027 메뉴 개편): 분야를 골랐을 때만 · 마스터가 숨긴 소분류 · 없는 소분류 주소는 분야 전체로
    const C = window.DC_CATS, subs = cat && C ? C.subsOn(catOf(cat)).map((x) => ({ key: x.key, label: x.label })) : [];
    const sub = subs.some((x) => x.key === qs.get("sub")) ? qs.get("sub") : "", subL = sub ? subs.find((x) => x.key === sub).label : "";
    let total = 0;
    const secs = keys.map((k) => { let it = gItems(k); if (cat) it = it.filter((x) => !x.ext && x.p.cat === cat && (!sub || x.p.subCat === sub)); else if (gk) it = it.filter((x) => !x.ext && gset.indexOf(x.p.cat) >= 0); if (tab !== "all") it = sortItems(it, s); total += it.length; return [k, it]; });
    const lb = subL || (cat ? catOf(cat).label : gl), pk = cat || gk;
    return { cat, grp, gk, gl, gdesc: G ? G.desc : "", gcats, lb, pk, want, avail, tab, keys, s, off, secs, total, subs, sub, subL };
  }
  /** 대분류 알약 줄 (8개 고정 · 예전 화면) — 전체 · 문화 · 예술 … */
  const grpPills = (v) => { const C = DCG(); if (!C || !C.GROUPS) return ""; return '<nav class="vd-pills vd-gpills" aria-label="대분류"><a class="vd-pill' + (v.grp ? "" : " on") + '" href="' + allUrl(v.tab, "") + '">전체</a>' + C.GROUPS.map((g) => '<a class="vd-pill' + (g.key === v.grp ? " on" : "") + '" href="' + allUrl(v.tab, g.key) + '"' + (g.key === v.grp ? ' aria-current="true"' : "") + ">" + esc(g.label) + "</a>").join("") + "</nav>"; };
  /** 대분류 안 세부 분야 알약 줄 — 대분류를 골랐고 세부 분야가 있을 때만 */
  const catPills = (v) => (v.grp && v.gcats.length ? '<nav class="vd-pills vd-cpills" aria-label="세부 분야"><a class="vd-pill' + (v.cat ? "" : " on") + '" href="' + allUrl(v.tab, v.grp) + '">' + esc(v.gl) + " 전체</a>" + v.gcats.map((c) => '<a class="vd-pill' + (c.key === v.cat ? " on" : "") + '" href="' + allUrl(v.tab, c.key) + '">' + esc(c.label) + "</a>").join("") + "</nav>" : "");
  /** 분야 안 소분류 알약 줄 (예전 화면) — 분야를 골랐고 보이는 소분류가 있을 때만 */
  const subPills = (v) => (v.cat && v.subs.length ? '<nav class="vd-pills vd-subpills" aria-label="소분류"><a class="vd-pill' + (v.sub ? "" : " on") + '" href="' + allUrl(v.tab, v.cat) + '">' + esc(catOf(v.cat).label) + " 전체</a>" + v.subs.map((x) => '<a class="vd-pill' + (x.key === v.sub ? " on" : "") + '" href="' + allUrl(v.tab, v.cat, "", x.key) + '">' + esc(x.label) + "</a>").join("") + "</nav>" : "");
  function pageAll(ck) {
    const v = allView(ck), { cat, gk, grp, gl, lb, pk, want, avail, tab, s, off, secs, total, sub, subL } = v, TABN = ALL_TABN, url = (t, c, srt) => allUrl(t, c, srt, c && cat ? sub : "");
    const offNote = off ? '<div class="vd-biz-off">' + icon("bell", "sm") + "<div><b>" + GSEC[want][0] + "는 지금 준비 중이에요</b><p>지금 DOOGO CLASS는 VOD" + (bizOn("ebook") ? " · 전자책" : "") + " 클래스로 만나요. 열리면 가장 먼저 알려 드릴게요.</p></div></div>" : "";
    const body = secs.map(([k, it]) => {
      const sid = "vd-g-" + k;
      if (!it.length) return tab === "all" ? "" : emptyBox(GSEC[k][2], (pk ? lb + " 분야에는 아직 " + GSEC[k][0] + "가 없어요" : "지금 열린 강의가 없어요"), "다른 분야를 보거나 오픈 예정 클래스에서 알림을 받아 보세요.", '<a class="vd-btn vd-btn-o" href="' + url(tab, "") + '">전체 분야 보기</a><a class="vd-btn vd-btn-o" href="#/vod/c/soon">오픈 예정 보기</a>');
      return '<section class="vd-gsec"><div class="vd-gsec-h"><span class="vd-tag vd-tag-' + GSEC[k][3] + '">' + GSEC[k][1] + "</span><h2>" + (pk ? esc(lb) + " · " : "") + GSEC[k][0] + '</h2><span class="vd-gsec-n">' + it.length + "개</span>" + (tab === "all" ? '<a class="vd-more" href="' + url(k, pk) + '">전체보기' + icon("chevRight", "xs") + "</a>" : "") + "</div>" +
        '<div class="' + (tab === "all" ? "vd-row" : "vd-grid") + '" id="' + sid + '">' + it.map((x) => anyCard(x)).join("") + "</div>" + (tab === "all" && it.length > 3 ? pager(sid) : "") + "</section>"; }).join("");
    // 클래스가 없는 대분류 · 분야 · 소분류 = ‘클래스 준비 중’ (2027 메뉴 개편 — 가짜 클래스 · 숫자 · ‘알려 드릴게요’ 없이)
    const empty = !total && tab === "all" ? emptyBox("sparkles", (pk ? esc(lb) + " 클래스 준비 중" : "지금 열린 강의가 없어요"), pk ? "현직 전문가와 함께 클래스를 준비하고 있어요. 곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요." : "곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요.", '<a class="vd-btn vd-btn-p" href="#/vod/c/soon">오픈 예정 보기</a><a class="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a>') : "";
    const title = pk ? esc(lb) + " <small>" + total + "개</small>" : tab === "all" ? "전체 클래스" : GSEC[tab][0];
    // 위치: 전체 클래스 › 대분류 › 세부 분야 › 소분류
    const bc = pk ? '<nav class="vd-tp-bc vd-all-bc" aria-label="위치"><a href="' + url(tab, "") + '">전체 클래스</a>' + icon("chevRight", "xs") +
      (gk ? "<span>" + esc(gl) + "</span>" : (grp ? '<a href="' + allUrl(tab, grp) + '">' + esc(gl) + "</a>" + icon("chevRight", "xs") : "") + (sub ? '<a href="' + allUrl(tab, cat) + '">' + esc(catOf(cat).label) + "</a>" + icon("chevRight", "xs") + "<span>" + esc(subL) + "</span>" : "<span>" + esc(catOf(cat).label) + "</span>")) + "</nav>" : "";
    return shell(tab === "all" || pk ? "all" : tab, '<div class="vd-wrap vd-all">' + bc + '<h1 class="vd-h1">' + title + "</h1>" + (gk && v.gdesc ? '<p class="vd-all-desc">' + esc(v.gdesc) + "</p>" : "") + offNote +
      '<nav class="vd-gtabs" aria-label="강의 종류"><a href="' + url("all", pk) + '" class="' + (tab === "all" ? "on" : "") + '">전체</a>' + avail.map((k) => '<a href="' + url(k, pk) + '" class="' + (tab === k ? "on" : "") + '">' + TABN[k] + "</a>").join("") + "</nav>" +
      grpPills(v) + catPills(v) + subPills(v) +
      (tab !== "all" ? '<div class="vd-sorts">' + SORTS.map((x) => '<a class="' + (s === x[0] ? "on" : "") + '" href="' + url(tab, pk, x[0]) + '">' + x[1] + "</a>").join("") + "</div>" : "") +
      body + empty + "</div>", "all");
  }
  /* ---------- 오픈 예정 · 분야 · 검색 ---------- */
  function sortList(list, s) {
    const by = { pop: (a, b) => soldOf(b) - soldOf(a), new: (a, b) => b.createdAt - a.createdAt, low: (a, b) => priceOf(a) - priceOf(b), sale: (a, b) => pctOf(b) - pctOf(a), like: (a, b) => likeCount(b) - likeCount(a) };
    return list.slice().sort(by[s] || by.pop);
  }
  // 오픈 예정 · BEST · 새로 열린 · 무료 특강 · 검색 화면에 쓰는 값 (예전 화면 · React 화면 같이 씀)
  function listView(key, q) {
    let list = listed(), title = "", nav = "all", sub = "", tch = null, kinds = [], kd = "";
    if (q != null) { const k = q.trim().toLowerCase(); title = k ? "‘" + q.trim() + "’ 검색 결과" : "클래스 검색"; list = k ? products().filter(bizShow).filter((p) => (p.title + " " + p.sub + " " + p.creator + " " + catOf(p.cat).label + " " + (p.catLabel || "") + " " + (p.hook || "") + " " + TYPE[typeOf(p)][0]).toLowerCase().indexOf(k) >= 0) : list; nav = ""; }
    else if (key === "soon") { title = "오픈 예정"; sub = "알림을 신청하면 오픈할 때 할인가로 가장 먼저 알려 드려요."; list = V().products.filter((p) => p.status === "soon" && bizShow(p)); nav = "soon"; }
    else if (key === "best") title = "BEST 클래스";
    else if (key === "new") { title = "새로 열린 클래스"; sub = "최근 열린 클래스와 곧 열릴 클래스(오픈 예정)를 함께 보여 드려요."; list = newItems(); }
    else if (key === "free") { title = "무료 특강"; list = list.filter((p) => priceOf(p) === 0); }
    else if (key === "teacher") {
      // 강사 클래스 모아 보기 (2026-12-10 대표님 요청 · 강사 페이지 ‘○○의 클래스 보기 →’ · #/vod/c/teacher?t=<강사>&k=<종류>)
      //  그 강사가 여는 클래스만 — 강사 페이지와 같은 목록(판매 중 · 오픈 예정 · 강의 · 전자책 · 종이책) · 종류가 둘 이상이면 종류 알약
      const qs = route().qs, ts = qs.get("t") || "", iid = tFromSlug(ts), t = ts ? teacherList().find((x) => x.iid === iid) : null;
      nav = "teachers";
      if (!t) { title = "찾는 강사님이 없어요"; list = []; }
      else {
        const kf = { cls: (p) => !tpRd(p), ebook: (p) => typeOf(p) === "ebook", book: isBook }, tq = "#/vod/c/teacher?t=" + encodeURIComponent(ts);
        kinds = [["", "전체", t.ps.length]].concat([["cls", "강의"], ["ebook", "전자책"], ["book", "종이책"]].map((x) => [x[0], x[1], t.ps.filter(kf[x[0]]).length]).filter((x) => x[2] > 0)).map((x) => x.concat(tq + (x[0] ? "&k=" + x[0] : "")));
        kd = kinds.some((x) => x[0] && x[0] === qs.get("k")) ? qs.get("k") : "";
        title = t.name + "의 클래스"; sub = t.name + " 강사님이 DOOGO CLASS에서 여는 클래스만 모았어요.";
        list = kd ? t.ps.filter(kf[kd]) : t.ps.slice();
        tch = { name: t.name, href: tHref(t.iid), base: tq + (kd ? "&k=" + kd : "") + "&" };
      }
    }
    else if (!cats().some((c) => c.key === key)) { title = "찾는 분야가 없어요"; list = []; }
    else { title = catOf(key).label; list = list.filter((p) => p.cat === key); }
    const known = q == null && cats().some((c) => c.key === key);
    const s = route().qs.get("sort") || (key === "new" ? "new" : "pop"); list = sortList(list, s);
    const base = q != null ? "#/vod/search?q=" + encodeURIComponent(q) + "&" : tch ? tch.base : "#/vod/c/" + key + "?";
    return { list, title, nav, sub, known, s, base, tch, kinds, kd };
  }
  function listPage(key, q) {
    const { list, title, nav, sub, known, s, base, tch, kinds, kd } = listView(key, q), sorts = SORTS, tk = key === "teacher";
    return shell(nav, '<div class="vd-wrap vd-list">' +
      (q != null ? '<form class="vd-search vd-search-lg" data-vd-search><input name="q" type="search" value="' + esc(q) + '" placeholder="어떤 직업이나 기술이 궁금하세요?" aria-label="클래스 검색"><button type="submit" aria-label="검색">' + icon("search", "sm") + "</button></form>" : "") +
      // 강사 클래스 모아 보기: 위치 줄(강사진 › 강사 › 클래스)
      (tch ? '<nav class="vd-tp-bc vd-all-bc" aria-label="위치"><a href="#/vod/teachers">강사진</a>' + icon("chevRight", "xs") + '<a href="' + esc(tch.href) + '">' + esc(tch.name) + "</a>" + icon("chevRight", "xs") + "<span>클래스</span></nav>" : "") +
      '<div class="vd-list-h"><div><h1 class="vd-h1">' + esc(title) + " <small>" + list.length + "개</small></h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div></div>" +
      // 2027-01-02: 분야 알약 줄은 8개 대분류 (빈 세부 분야가 줄줄이 보이지 않게 · React ListPage 와 같음)
      (q == null && key !== "soon" && !tk ? '<nav class="vd-pills" aria-label="대분류"><a class="vd-pill" href="#/vod/c/all">전체</a>' + ((DCG() && DCG().GROUPS) || []).map((g) => '<a class="vd-pill" href="#/vod/c/' + esc(g.key) + '">' + esc(g.label) + "</a>").join("") + "</nav>" : "") +
      (kinds.length > 2 ? '<nav class="vd-pills" aria-label="종류">' + kinds.map((x) => '<a class="vd-pill' + (x[0] === kd ? " on" : "") + '" href="' + esc(x[3]) + '">' + x[1] + " " + x[2] + "</a>").join("") + "</nav>" : "") +
      (key !== "soon" && (!tk || tch) ? '<div class="vd-sorts">' + sorts.map((x) => '<a class="' + (s === x[0] ? "on" : "") + '" href="' + base + "sort=" + x[0] + '">' + x[1] + "</a>").join("") + "</div>" : "") +
      (list.length ? '<div class="vd-grid">' + list.map((p) => card(p)).join("") + "</div>" : tk ? emptyBox("users", "찾는 강사님이 없어요", "지금 DOOGO CLASS에서 강의하는 강사님을 확인해 보세요.", '<a class="vd-btn vd-btn-p" href="#/vod/teachers">강사진 보기</a>') : known ? emptyBox("sparkles", esc(title) + " 클래스를 준비하고 있어요", "곧 열릴 클래스는 ‘오픈 예정’에서 알림을 받아 볼 수 있어요.", '<a class="vd-btn vd-btn-p" href="#/vod/c/soon">오픈 예정 보기</a><a class="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a>') : emptyBox("search", q != null && q.trim() ? "‘" + esc(q.trim()) + "’에 대한 결과가 없어요." : "찾는 클래스가 없어요", "다른 단어로 찾아보거나 분야부터 골라 보세요.", '<a class="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a>')) +
      "</div>", nav === "all" ? "all" : "");
  }
  /* ---------- DOOGO CLASS 소개: 세상의 모든 직업, 배움이 되다 (현직 전문가 · 단계별 커리큘럼 · 끝까지 가는 학습 시스템) ----------
   * 특정 강의 이야기 대신, 어떤 분야의 클래스가 올라와도 통하는 ‘여기서 배울 이유’를 보여 줘요. 그림은 CSS로 그린 예시 화면 (분야를 가리지 않는 예시 문구) */
  // 슬라이드 카드 (2026-11-24 · 사진 카드로 크게): [작은 글씨, 큰 글씨, 설명, 사진, 사진 설명(AI 예시), 휴대폰에서 사진 가운데 위치]
  const AB_SLIDES = [
    ["더", "체계적으로.", "기초부터 실전 적용까지,\n단계별로 짠 커리큘럼으로 배워요.", "assets/vod/about-slide-1.webp", "노트에 순서대로 체크하며 강의를 듣는 모습 (AI 예시 이미지)", "74% 50%"],
    ["더", "실전으로.", "이론을 길게 듣기 전에,\n내일 바로 해볼 것부터 배워요.", "assets/vod/about-slide-2.webp", "주문받은 상품을 직접 포장하는 모습 (AI 예시 이미지)", "52% 50%"],
    ["더", "끝까지.", "진도 · AI 조교 · 강사님 코칭으로,\n혼자 멈추지 않게 이어가요.", "assets/vod/about-slide-3.webp", "강사님과 화상으로 코칭을 받는 모습 (AI 예시 이미지)", "30% 50%"]
  ];
  // 슬라이드 카드 안쪽 (처음 그릴 때 · 화살표를 눌렀을 때 같이 씀 · React AboutPage.jsx 도 같은 모양)
  //  · 사진 3장을 다 깔아 두고 지금 것만 보여요(on) — 넘길 때 사진을 새로 받느라 빈 화면이 보이지 않게
  const abCard = (sl) => AB_SLIDES.map((x, i) => '<img src="' + x[3] + '" alt="' + (i === sl ? x[4] : "") + '"' + (i === sl ? ' class="on"' : ' aria-hidden="true"') + ' loading="lazy" style="object-position:' + x[5] + '">').join("") +
    "<small>" + String(sl + 1).padStart(2, "0") + ' / 03</small><div class="ab-card-t"><b>' + AB_SLIDES[sl][0] + "<br>" + AB_SLIDES[sl][1] + "</b><p>" + AB_SLIDES[sl][2].replace(/\n/g, "<br>") + "</p></div>";
  // ‘강의를 듣고 나면’ 오른쪽 사진 · 소개 화면 맨 위 숫자 ‘회원’ (2026-11-24)
  const AB_LEARN =["assets/vod/about-learn.webp", "귤과 상품을 놓고 마진을 계산하는 책상 (AI 예시 이미지)"];
  const AB_SYS = [
    ["room", "두잉고 강의실", "결제하면 바로 열리는 나만의 강의실", "영상 · 진도 · 이어 보기 · 완료 표시를 한 곳에서. 어디까지 들었는지 기억하지 않아도, 들어가면 멈춘 곳부터 이어져요."],
    ["files", "수업 자료 · 템플릿", "강사님이 실제로 쓰는 자료를 그대로", "교재 PDF · 체크리스트 · 템플릿 · 실습 파일까지. 보고 끝나는 게 아니라, 받은 자료로 바로 따라 해요."],
    ["note", "강의 노트", "중요한 장면은 시간과 함께 메모", "영상 속 그 장면으로 바로 돌아가는 타임라인 메모. 다 듣고 나면 나만의 실행 노트가 남아요."],
    ["ai", "24시간 AI 조교", "막히는 순간, 밤 12시에도 바로 질문", "강의 내용을 아는 AI 조교가 바로 답해요. 더 깊은 고민은 1:1 코칭권으로 강사님께 직접 물어볼 수 있어요."],
    ["coach", "강사님 1:1 코칭 · TEA TIME", "강의를 만든 전문가에게, 내 학습·실무 질문을 남겨요", "1:1 코칭권으로 내 상황에 맞는 답을 받고, TEA TIME으로 강사님을 직접 만나요. 영상만 보고 혼자 헤매지 않게, 막히는 지점에서 사람이 답해요."]
  ];
  // 소개 화면 숫자 (예전 화면 · React 화면 ui/store/AboutPage.jsx 같이 씀)
  //  · members: 회원 수 — 서버가 있으면 서버가 센 공개 숫자(api/bootstrap.js pub · 회원 문서는 비공개라 화면이 못 세요) · 없으면 이 기기 데이터로 (탈퇴 · 이용 중지 · 체험 계정 빼고)
  const memberCount = () => {
    if (SRV()) return Math.max(0, Number((DB.remote.pub || {}).members) || 0);
    return (V().members || []).filter((m) => m && !m.withdrawnAt && !m.blocked && !m.demo && m.id !== "vm-demo").length;
  };
  function aboutView() {
    const ps = listed(), tl = teacherList();
    const learners = V().products.reduce((a, p) => a + soldOf(p), 0), rv = (V().reviews || []).filter((r) => Number(r.rating) > 0), avg = rv.length ? rv.reduce((x, r) => x + Number(r.rating), 0) / rv.length : 0;
    return { ps, tl, learners, members: memberCount(), avg };
  }
  function pageAbout() {
    const sl = ui.abSlide || 0, { ps, tl, members, avg } = aboutView();
    const mq = '<span>세상의 모든 직업</span><i>✳</i><span>현장의 경험</span><i>✳</i><span>배움이 되다</span><i>✳</i><span class="en">DOOGO CLASS</span><i>✳</i>';
    const dot = (t) => '<p class="ab-dot"><i></i>' + t + "</p>";
    // 숫자: 실제로 센 값이 있을 때만 · 0부터 올라가는 움직임 없이 바로 최종 숫자 (2027-01 점검 — 들어올 때 0이 잠깐 보이지 않게)
    const stat = (n, unit, label) => (Number(n) > 0 ? "<div><b><i>" + Number(n).toLocaleString() + "</i>" + unit + "</b><span>" + label + "</span></div>" : "");
    const mark = (v) => (v === "y" ? icon("check", "sm") + '<span class="vd-sr">있어요</span>' : v === "n" ? '<i class="ab2-x" aria-hidden="true"></i><span class="vd-sr">없어요</span>' : '<i class="ab2-tri" aria-hidden="true">△</i><span class="vd-sr">일부</span>');
    // 비교표 (2027-01 점검): 다른 플랫폼을 한꺼번에 단정하던 ‘일반 VOD 플랫폼’ 칸 · 첫 매출 줄은 뺐어요 — [항목, 무료 영상, DOOGO CLASS]
    const CMP = [["기초부터 실전 적용까지, 단계별로 짠 커리큘럼", "m", "y"], ["현장에서 경험을 쌓은 전문가의 실제 화면 · 사례", "m", "y"], ["실제로 쓰는 자료 · 템플릿", "m", "y"], ["막힐 때 물어볼 곳 (AI 조교 · 1:1 코칭)", "n", "y"], ["진도 · 강의 노트", "n", "y"]];
    const sts = stat(members, "명+", "회원") + stat(tl.length, "명", "강의 중인 강사") + stat(ps.length, "개", "지금 열린 클래스") + (avg > 0 ? "<div><b>" + avg.toFixed(1) + "<small> / 5</small></b><span>수강 후기 평균</span></div>" : "");
    // 2027-01 리브랜딩: 공통 소개 문구를 ‘세상의 모든 직업, 배움이 되다’ 방향으로 (2차 점검 지시서 권장 문구 · 실제 클래스 제목 · 사례는 각 상세 페이지 그대로)
    return shell("about", '<div class="ab">' +
      // 1) 첫 화면 + 숫자
      '<section class="ab-hero"><div class="vd-wrap"><div class="ab-hero-in"><div>' + dot("현장의 경험을, 누구에게나 배움으로") + '<h1 data-eg>세상의 모든 직업,<br>배움이 되다.</h1></div>' +
        '<div class="ab-hero-r" data-rv><b>궁금했던 직업, 배우고 싶었던 기술.<br>어디서부터 시작할지 고민이라면.</b><p>미용 · 연기 · 음악 · 요리 · 공예부터 비즈니스 · 마케팅 · AI까지.<br>현장에서 쌓은 경험을 가진 전문가에게,<br><strong>끝까지 가는 학습 시스템</strong>으로 배워요.</p><div class="ab2-cta"><a class="vd-btn vd-btn-dark" href="#/vod/c/all">클래스 둘러보기 ' + icon("arrowRight", "xs") + '</a><a class="ab2-ghost" href="#/vod/teachers">강사진 보기</a></div></div></div>' +
        (sts ? '<div class="ab2-stats" data-rv-kids>' + sts + "</div>" : "") + "</div></section>" +
      // 2) 흐르는 슬로건 (멈춤 버튼 · 움직임 줄이기 설정에서도 천천히 흘러요)
      '<section class="ab-mq' + (ui.abPaused ? " paused" : "") + '" aria-label="DOOGO CLASS 슬로건"><div class="ab-mq-track" aria-hidden="true">' + mq + mq + mq + mq + '</div><button type="button" data-v="ab-mq" aria-pressed="' + !!ui.abPaused + '">' + (ui.abPaused ? "움직임 다시 켜기" : "움직임 멈추기") + "</button></section>" +
      // 3) 문제 → 줄 긋기
      '<section class="ab-sec"><div class="vd-wrap ab-why"><p class="ab-k" data-rv="fade">DOOGO CLASS를 만든 이유</p><h2 data-eg>모든 직업에는<br><span data-accent>배울 가치가 있습니다.</span></h2>' +
        "<p data-rv>그리고 모든 경험에는 가르칠 가치가 있어요.<br>그런데 현장의 노하우는, 그 일을 해 본 사람 곁에 있어야만 배울 수 있었죠.</p>" +
        '<ul class="ab2-pain" data-rv><li style="--sd:.15s"><span>듣고 나면 끝나는 강의</span></li><li style="--sd:.45s"><span>막혀도 물어볼 곳이 없는 강의</span></li><li style="--sd:.75s"><span>자료는 알아서 찾아야 하는 강의</span></li></ul>' +
        "<p data-rv>DOOGO CLASS는 이 세 가지를 <b>시스템으로</b> 풀었어요.<br>현장에서 쌓은 경험을 가진 전문가가 가르치고, 끝까지 가도록 강의실이 함께 움직여요.</p></div></section>" +
      // 3-1) 만드는 팀 · 현장 사진 (세미나 · 수강생 · 귤밭 산지 · 실습) — 이전 소개 페이지에서 다시 가져왔어요
      '<section class="ab-sec ab-gray ab-field"><div class="vd-wrap"><div class="ab-team-h"><div><p class="ab-team-k"><b>DOOGO</b><span>DOOGO CLASS를 만드는 팀</span></p><h2 data-eg>혼자 공부하면 멈추지만,<br>함께 하면 끝까지 가니까.</h2></div>' +
          "<p data-rv>(주)두고홀딩스는 두잉고를 운영하며<br>강사님과 수강생이 기수로 함께 달리는<br>과제 · 피드백 · 라이브 Q&A를 이어왔어요.<br>온라인에서 시작한 배움이 실제 현장으로 이어지는 순간에도 함께 갔어요.</p></div>" +
        '<div class="ab-feat" data-rv><div class="ab-feat-t"><small>DOOGO CLASS의 원칙</small><b>“배움은 결국<br>실행으로 증명된다.”</b><p>강의를 듣는 데서 끝나지 않도록, 강의실에 자료 · AI 조교 · 1:1 코칭을 붙인 이유예요.</p><a href="#/doinggo">두잉고 기수 강의 알아보기 ↗</a></div><div class="ab-feat-ph"><img src="assets/vod/intro-speaker.webp" alt="오프라인 세미나에서 강의하는 모습 (AI 예시 이미지)" loading="lazy"><span>DOOGO CLASS 오프라인 세미나</span></div></div>' +
        '<figure class="ab-wide" data-rv><img src="assets/vod/intro-audience.webp" alt="강의를 듣는 수강생들 (AI 예시 이미지)" loading="lazy"><figcaption><span>함께 듣고, 서로의 실행을 응원하는 자리</span><span>DOOGO CLASS Alumni</span></figcaption></figure>' +
        '<div class="ab-trio" data-rv-kids>' + [["panel", "경험을 나누는 대화", "현장에서 직접 묻고, 바로 답을 들었어요."], ["field", "직접 찾아간 산지", "귤밭에서 생산부터 출고까지 함께 봤어요."], ["workshop", "같이 하는 실습", "상세페이지를 그 자리에서 함께 고쳐 봤어요."]].map((x) => '<figure><img src="assets/vod/intro-' + x[0] + '.webp" alt="' + x[1] + ' (AI 예시 이미지)" loading="lazy"><b>' + x[1] + "</b><span>" + x[2] + "</span></figure>").join("") + "</div>" +
        '<div class="ab-story" data-rv><p>처음 일을 배울 때의 설렘도, 해 보고 나서야 알게 된 실수도.<br>누군가의 경험이 다른 사람의 새로운 시작이 되길 바랐어요.</p><h3>이제 그 경험을,<br>누구나 언제든 배울 수 있게.</h3><p>기수 강의를 기다리지 않아도, 큰 결심을 하지 않아도.<br>궁금한 분야 하나부터 원하는 기간 동안 몇 번이든 볼 수 있는 곳.</p><b>그래서, DOOGO CLASS를 만들었어요.</b><small>사진은 서비스 이해를 돕기 위한 AI 예시 이미지예요.</small></div>' +
      "</div></section>" +
      // 4) 세 가지 원칙 (검정)
      '<section class="ab2-pr"><div class="vd-wrap"><p class="ab2-k" data-rv="fade">WHY DOOGO CLASS</p><h2 data-eg>DOOGO CLASS에서 배울 이유,<br><span data-accent>세 가지</span>예요.</h2>' +
        '<div class="ab2-pr-g" data-rv-kids>' + [["01", "현직 전문가", "현장에서 쌓은 경험을 나누는 전문가.", "이론만 아는 사람이 아니라, 지금도 그 일을 하고 있는 현직 전문가예요. 강의를 열기 전에 실제 경험을 함께 확인해요."], ["02", "단계별 커리큘럼", "기초부터 실전 적용까지, 단계별로.", "기초 → 실습 → 실전 적용 → 심화. 무엇부터 해야 할지 고민하지 않도록, 현장에서 해 본 순서 그대로 Part를 나눴어요."], ["03", "끝까지 가는 시스템", "듣고 끝나지 않게, 끝까지.", "진도 · 강의 노트 · 수업 자료 · AI 조교 · 강사님 1:1 코칭까지. 혼자 멈추지 않도록 강의실이 같이 움직여요."]].map((x) => '<article class="ab2-pc"><span class="ab2-pc-n">' + x[0] + "</span><small>" + x[1] + "</small><b>" + x[2] + "</b><p>" + x[3] + "</p></article>").join("") + "</div></div></section>" +
      // 5) 학습 시스템 (지그재그 · 그림이 움직여요)
      '<section class="ab-sec ab2-sys"><div class="vd-wrap">' + dot("수강을 시작한 순간부터 끝까지") + '<h2 data-eg>DOOGO CLASS VOD는<br><span data-accent>이렇게</span> 배워요.</h2><p class="ab-sub" data-rv>영상만 보고 끝나는 VOD가 아니에요. 결제하면 강사님의 <b>두잉고 강의실</b>이 열리고,<br>끝까지 가는 데 필요한 도구가 함께 열려요.</p>' +
        '<div class="ab2-rows">' + AB_SYS.map((x, i) => '<div class="ab2-row' + (i % 2 ? " rev" : "") + '" data-rv><div class="ab2-row-t"><small>' + String(i + 1).padStart(2, "0") + " · " + x[1] + "</small><b>" + x[2] + "</b><p>" + x[3] + '</p></div><div class="ab2-row-m"><div class="vd-mk vd-mk-' + x[0] + ' vd-mk-lg" aria-hidden="true">' + sysMock(x[0]) + "</div></div></div>").join("") + '</div><p class="ab-cmp-note" data-rv="fade">화면은 이해를 돕기 위한 예시예요. 자료 · 노트 · 코칭 구성은 클래스마다 달라요.</p></div></section>' +
      // 6) 수강 여정 (선이 그어지며 단계가 켜져요)
      '<section class="ab-sec ab-gray"><div class="vd-wrap">' + dot("수강 여정") + '<h2 data-eg>발견하는 순간부터<br><span data-accent>내 기술</span>이 될 때까지.</h2>' +
        '<ol class="ab2-road" data-rv>' + [["미리보기로 맛보기", "미리보기 영상이 있는 클래스는 나에게 맞는지 먼저 확인해요."], ["과정 고르고 시작", "수강 기간을 고르고 결제하면, 두잉고 강의실이 열려요."], ["Part별로 따라 하기", "순서대로 듣고, 자료로 실습하고, 노트에 남겨요."], ["막히면 바로 질문", "AI 조교에게 묻고, 필요하면 1:1 코칭으로 강사님께."], ["배운 기술을 실전에", "피드백을 받으며 배운 기술을 실전에 적용해요. 코칭 · TEA TIME 구성은 클래스마다 달라요."]].map((x, i) => '<li style="--k:' + i + '"><span>' + String(i + 1).padStart(2, "0") + "</span><b>" + x[0] + "</b><p>" + x[1] + "</p></li>").join("") + "</ol></div></section>" +
      // 7) 무료 영상 · 일반 VOD와 비교
      '<section class="ab-sec"><div class="vd-wrap">' + dot("무료 영상과 무엇이 다른가요") + '<h2 data-eg>혼자 1년 헤맬 길을,<br><span data-accent>해 본 사람의 지도</span>로.</h2><p class="ab-sub" data-rv>무료 영상은 ‘무엇을’ 알려 주지만, ‘어떤 순서로 · 무엇을 가지고 · 막히면 어떻게’까지는 알려 주지 않아요.<br>DOOGO CLASS에서 사는 건 영상이 아니라, <b>헤매는 시간을 줄여 주는 시스템</b>이에요.</p>' +
        '<div class="ab2-cmp" data-rv><table><thead><tr><th scope="col"><span class="vd-sr">비교 항목</span></th><th scope="col">유튜브<br>무료 영상</th><th scope="col" class="us">DOOGO<br>CLASS</th></tr></thead><tbody>' +
          CMP.map((r, ri) => '<tr style="--k:' + ri + '"><th scope="row">' + r[0] + "</th>" + r.slice(1).map((v, k) => '<td class="' + (k === 1 ? "us " : "") + v + '">' + mark(v) + "</td>").join("") + "</tr>").join("") +
        '</tbody></table></div><p class="ab-cmp-note" data-rv="fade">유튜브 무료 영상: 보통의 경우를 뜻해요. 채널마다 제공 범위는 다를 수 있어요. 자료 · 코칭 구성은 클래스마다 달라요.</p></div></section>' +
      // 8) 슬라이드 카드
      '<section class="ab-sec ab-beige"><div class="vd-wrap"><div class="ab-car ab2-car"><div class="ab-car-l"><h2 data-eg>필요한 것만,<br>필요한 만큼.</h2><p data-rv>실제로 어떻게 하는지, 무엇부터 시작할지.<br>현장 전문가의 화면과 사례로 배우고, 바로 따라 해요.</p></div><div class="ab-car-r" data-rv><div class="ab-card ab-card-ph" aria-live="polite">' + abCard(sl) + '</div><div class="ab-car-ctl"><small>' + String(sl + 1).padStart(2, "0") + ' / 03</small><button type="button" data-v="ab-slide" data-d="-1" aria-label="이전">←</button><button type="button" data-v="ab-slide" data-d="1" aria-label="다음">→</button></div></div></div></div></section>' +
      // 9) 배우고 나면
      '<section class="ab-sec ab-learn"><div class="vd-wrap"><div class="ab-learn-top"><div class="ab-learn-l">' + dot("강의를 듣고 나면") + '<h2 data-eg>무엇을 배우고,<br>어떻게 시작할지.</h2><p class="ab-sub" data-rv>어떤 기술부터 익히고, 어떻게 연습하고, 어떻게 실전에 적용하는지.<br>현장에서 경험을 쌓은 전문가에게 배웁니다.</p></div>' +
        '<figure class="ab-learn-ph" data-rv><img src="' + AB_LEARN[0] + '" alt="' + AB_LEARN[1] + '" loading="lazy"></figure></div><h3 class="ab-h3" data-rv>배우고 나면, 이런 것들이 보이도록.</h3>' +
        '<div class="ab-three" data-rv-kids>' + [["무엇부터 배울까?", "그 일에 필요한 기술과 지식,\n먼저 익힐 순서를 알아봐요."], ["실제로 어떻게 할까?", "현장에서 쓰는 방법과 도구를,\n전문가의 실제 화면으로 봐요."], ["나는 무엇부터?", "필요한 시간과 준비물을 확인하고,\n이번 주에 할 첫 연습을 정해요."]].map((x, i) => "<div><small>0" + (i + 1) + "</small><b>" + x[0] + "</b><p>" + x[1].replace(/\n/g, "<br>") + "</p></div>").join("") + '</div><p class="ab-note">클래스별 내용 · 수강 기간 · 준비물은 상세 페이지에서 확인해 주세요.</p></div></section>' +
      // 10) 약속
      '<section class="ab-sec ab-beige"><div class="vd-wrap ab-split"><div>' + dot("가볍게 배우되, 알아야 할 것은 충분히") + '<h2 data-eg>환상만 키우는 강의보다,<br><span data-accent>실행에 도움이 되는</span> 강의.</h2></div><ul data-rv-kids>' +
        [["수강료 밖의 비용까지", "시작에 드는 도구 · 재료 · 비용과 들여야 할 시간도 함께 알려줘요."], ["잘된 결과 뒤의 과정까지", "실패했던 경험, 막혔던 순간까지 솔직하게 보여줘요."], ["7일 안, 듣기 전이면 전액 환불", "결제 후 7일 이내 · 강의를 재생하지 않았다면 전액 돌려드려요. 환불 기준은 상세 페이지에 그대로 적어 둬요."], ["수입은 약속하지 않아요", "결과는 실행과 시장에 따라 달라져요. 대신 시작하는 방법은 분명하게 담아요."]].map((x) => "<li><b>" + x[0] + "</b><p>" + x[1] + "</p></li>").join("") + "</ul></div></section>" +
      // 11) 강사진
      (tl.length ? '<section class="ab-sec ab2-tch"><div class="vd-wrap"><div class="ab2-tch-h"><div>' + dot("이 사람들에게 배워요") + '<h2 data-eg>현장에서 쌓은 경험을<br><span data-accent>나누는 전문가</span></h2></div><a class="ab2-more" href="#/vod/teachers">강사진 전체보기 ' + icon("arrowRight", "xs") + '</a></div>' +
        // 강사진 한 줄 슬라이드 (2026-11-24 · 홈 강사진과 같은 장치: 좌우 화살표 · 끌기 · 밀기 · 아래 막대) — 4명만이 아니라 모두
        '<div class="vd-teach-box"><div class="vd-teach-g vd-teach-rail" id="ab-r-teach" data-rv-kids data-drag>' + tl.map(tcCard).join("") + "</div>" + teachArr("ab-r-teach") + '</div><div class="vd-teach-prog" data-prog="ab-r-teach" aria-hidden="true"><i></i></div></div></section>' : "") +
      // 12) 크리에이터
      '<section class="ab-sec ab-gray"><div class="vd-wrap"><h2 data-eg>경험이 강의가 되고,<br>누군가의 새로운 시작으로 이어져요.</h2><p class="ab-sub" data-rv>DOOGO CLASS 크리에이터는 현장에서 쌓은 경험과 노하우를 강의로 나누는 전문가예요.</p><div class="ab-flow" data-rv-kids>' +
        [["크리에이터", "노하우를 강의로 만들어요.", "강의 자료를 준비하고,\n촬영과 질문 답변에 참여해요."], ["DOOGO CLASS", "강의를 알리고,\n판매 · 운영을 맡아요.", "상세페이지와 광고를 만들고,\n결제 · 수강 관리 · 정산까지 맡아요."], ["수강생", "배운 기술을 실전에 적용해요.", "수강 기간 동안 보고 따라 하며,\n강의실 도구로 끝까지 가요."]].map((x, i) => (i ? '<i class="ab-arrow">→</i>' : "") + '<div class="ab-fc' + (i === 1 ? " hl" : "") + '"><small>0' + (i + 1) + "</small><b>" + x[0] + "</b><strong>" + x[1].replace(/\n/g, "<br>") + "</strong><p>" + x[2].replace(/\n/g, "<br>") + "</p></div>").join("") + "</div>" +
        // 마지막 설득: 배우는 사람이 DOOGO CLASS를 고르는 이유 (강사 정산 비율은 대외비라 공개 화면에 쓰지 않아요)
        '<div class="ab-reward ab-why3" data-rv><b>그래서, 배우는 사람은 <span data-accent>DOOGO CLASS</span>를 골라요.</b><div>' +
          [["현장에서 경험을 쌓은 전문가", "지금도 그 일을 하는 사람에게 배워요.", "이론만 아는 사람이 아니라, 실제 화면과 사례로 보여 주는 전문가와 함께해요."], ["보고 끝나지 않는 강의실", "자료 · AI 조교 · 1:1 코칭까지.", "듣다 막히면 바로 묻고, 받은 자료로 그 자리에서 따라 해요."], ["부담 없이 시작", "미리보기로 먼저 확인해요.", "결제 후 7일 이내 · 재생 전이면 전액 환불. 나에게 맞는지 보고 시작해요."]].map((x) => "<div><small>" + x[0] + "</small><strong>" + x[1] + "</strong><p>" + x[2] + "</p></div>").join("") +
        '</div><a href="#/vod/c/all">지금 클래스 둘러보기 ↗</a></div></div></section>' +
      // 13) 마무리
      '<section class="ab-dark"><div class="vd-wrap"><p data-rv="fade">새로운 일을 해 보고 싶은 마음을,<br>다음으로 미루지 않도록.</p><b data-rv>“배워 보고 싶은 일이 있는데, 뭐부터 하지?”</b><b class="lime" data-rv style="--d:.25s">“DOOGO CLASS에서 찾아봐.”</b><small data-rv="fade">누군가의 경험이 당신의 새로운 시작이 되는 곳을 만들고 있어요.</small><a class="ab2-final" href="#/vod/c/all" data-rv style="--d:.4s">지금 클래스 둘러보기 ' + icon("arrowRight", "xs") + "</a></div></section>" +
      '<section class="ab-join"><div class="vd-wrap"><div><b>당신의 경험을, 세상의 배움으로.</b><p>현장에서 쌓아 온 경험을 온라인 클래스로 나눠 보세요.<br>강의 경험이 없는 현직자도 지원할 수 있어요.</p></div><a class="vd-btn vd-btn-p" href="#/vod/partners">강사·클래스 입점 지원하기 ↗</a></div></section>' +
      "</div>", "");
  }
  /* ---------- 상세 (패스트캠퍼스 강의 상세 구성 + 맛보기 · 다짐 한마디 · 기수 강의 연결) ---------- */
  const stars = (v) => [1, 2, 3, 4, 5].map((i) => '<i class="' + (v >= i - 0.25 ? "on" : v >= i - 0.75 ? "half" : "") + '">' + icon("star", "xs") + "</i>").join("");
  const REFUND = {
    vod: [["결제 후 7일 이내 · 강의를 재생하지 않았을 때", "전액 환불"], ["결제 후 7일 이내 · 강의를 재생했을 때", "들은 강의 수만큼 빼고 환불 (자료 내려받기 · 실습도 1강으로 계산)"], ["7일이 지난 뒤 · 정상 수강기간의 1/3이 지나기 전", "실 결제 금액의 2/3 환불"], ["정상 수강기간의 1/2이 지나기 전", "실 결제 금액의 1/2 환불"], ["정상 수강기간의 1/2이 지난 뒤", "환불 불가"]],
    ebook: [["결제 후 7일 이내 · 내려받기 전", "전액 환불"], ["한 번이라도 내려받은 뒤", "디지털 콘텐츠 특성상 환불 불가"]],
    book: [["보내기 전 (결제 완료)", "전액 환불 · 마이페이지에서 바로 취소"], ["상품 준비 중", "취소 요청 → 보내기 전이면 전액 환불"], ["받은 날부터 7일 이내 · 단순 변심", "반품 후 환불 (왕복 배송비는 구매자 부담)"], ["파손 · 파본 · 잘못 보낸 책", "받은 날부터 3개월 이내 교환 또는 전액 환불 (배송비는 판매자 부담)"], ["책에 낙서 · 훼손 · 비닐 포장을 뜯은 경우", "단순 변심 반품 불가"]],
    event: [["강의 3일 전까지 취소", "전액 환불"], ["강의 1~2일 전 취소", "결제 금액의 50% 환불"], ["강의 당일 · 불참", "환불 불가"]],
    free: [["무료 강의", "결제 금액이 없어 환불 대상이 아니에요"]],
    coach: [["결제 후 7일 이내 · 코칭권을 쓰지 않았을 때", "전액 환불"], ["한 번이라도 질문을 남긴 뒤", "남은 횟수 × 1회 가격만큼 환불"], ["사용 기간이 끝난 뒤", "환불 불가 (남은 횟수는 사라져요)"]],
    tea: [["강사님이 일정을 확정하기 전", "전액 환불"], ["확정된 일정 3일 전까지 취소", "전액 환불"], ["확정된 일정 1~2일 전 취소", "결제 금액의 50% 환불"], ["당일 취소 · 불참", "환불 불가"]]
  };
  /* v19 환불 규정 (마스터 › 환불 · 취소 관리에서 바꿔요)
   * instant: 회원이 마이페이지에서 바로 100% 취소 · days: 결제 후 며칠 이내 · maxUsed: 들은 강의 몇 개까지 (0 = 하나도 안 들었을 때)
   * matCounts: 자료 내려받기도 1강으로 · addons: 함께 결제한 안 쓴 코칭권도 같이 · restore: 쓴 쿠폰 · 포인트 돌려주기
   * ebookDays: 전자책 내려받기 전 · eventDays: LIVE · 오프라인 강의 며칠 전까지 */
  // 규칙은 서버와 같은 공용 모듈 하나 (shared/refund.js)
  const RFX = window.DCS.refund, RF_DEF = RFX.RF_DEF;
  const rfSet = () => RFX.rfSet(V().settings);
  /** 이 강의를 얼마나 썼는지: 연 강의 · 완료한 강의 (+ 자료를 내려받았으면 1강) */
  const usedOf = (mid, pid) => RFX.usedOf(((V().progress || {})[mid] || {})[pid], rfSet());
  function markMat(mid, pid) { if (!mid || !pid) return; const pr = prog(mid, pid); pr.mat = (Number(pr.mat) || 0) + 1; pr.matAt = now(); save(); srvTrack(pid, "", "mat"); }
  /** 회원이 내 강의실 · 마이페이지에서 바로 100% 취소할 수 있는 주문인지 → { ok, why, left(남은 날), used, way, acct(환불 계좌 필요) } (서버와 같은 공용 규칙) */
  const payOn = () => SRV() || !!(window.VOD.payServer && window.VOD.payServer());
  function instantOf(o) {
    const p = o && product(o.pid);
    if (!p) return { ok: false, why: "", way: "none", acct: false };
    const ev = isEvent(p);
    return RFX.instant({ o, type: typeOf(p), event: ev, eventAt: ev && p.eventAt ? Date.parse(p.eventAt) : 0, shipSt: o.ship ? shipStOf(o) : "", used: usedOf(o.mid, o.pid), now: now(), srv: payOn() }, rfSet());
  }
  /** 이 강의를 처음 열면 바로 취소(100% 환불)가 끝나는지 → 강의 시작 안내 { o, q, end } | null */
  function startGate(mid, pid, lid) {
    const o = mid && V().orders.filter((x) => x.mid === mid && x.pid === pid && x.status === "paid" && kindOf(x) === "course").sort((a, b) => (b.paidAt || 0) - (a.paidAt || 0))[0];
    if (!o) return null;
    const q = instantOf(o), pr = ((V().progress || {})[mid] || {})[pid] || {}, seen = !!((pr.seen || {})[lid] || (pr.done || {})[lid]);
    return RFX.startEnds(q, rfSet(), seen) ? { o, q, end: RFX.endAt(o, rfSet(), typeOf(product(pid))) } : null;
  }
  /** 즉시 취소: 주문(+ 함께 결제한 안 쓴 코칭권) 전액 환불 · 쿠폰 · 포인트 돌려주기 · PG 취소 결과(pg) 기록 */
  function rfApply(o, pg, acct) {
    const r = rfSet(), at = now(), list = [o].concat(r.addons ? V().orders.filter((x) => x.grp === o.no && x.status === "paid" && (!x.coach || !(Number(x.coach.used) > 0))) : []);
    // 무통장 입금: 주문은 바로 취소 · 환불 계좌로 마스터가 송금 (환불 · 취소 관리 ‘계좌 송금 대기’)
    if (acct && o.method === "bank") o.refundPay = Object.assign({}, acct, { amount: list.reduce((a, x) => a + x.amount, 0), st: "wait", at });
    list.forEach((x) => { if (x.tea) x.tea.st = "cancel"; Object.assign(x, { status: "refunded", refundedAt: at, refundAmount: x.amount, refundKind: "instant", refundWhy: x === o ? "회원 바로 취소 (" + (x.paidAt ? Math.max(1, Math.ceil((at - x.paidAt) / 864e5)) : 1) + "일째 · 들은 강의 " + usedOf(x.mid, x.pid) + "개)" : "함께 결제한 상품 같이 취소", refundBy: "회원", pg: pg || { st: "mock", at } }); if (r.restore) restoreOrder(x); delete x.refundReq; });
    save(); return list.reduce((a, x) => a + x.amount, 0);
  }
  /** 정식 서버 + 토스페이먼츠가 연결돼 있으면 서버가 결제를 취소하고(가상계좌 · 무통장은 acct 환불 계좌로), 시안에서는 이 브라우저에만 기록해요 */
  function rfCancel(o, acct) {
    const body = Object.assign({ no: o.no }, acct ? { refundAccount: acct } : {});
    if (SRV()) return window.VOD.payApi("cancel", body).then((r) => { if (!r || !r.ok) throw new Error((r && r.message) || "취소하지 못했어요."); return DB.remote.refresh().then(() => r.amount); });
    if (window.VOD.payServer && window.VOD.payServer()) return window.VOD.payApi("cancel", body).then((r) => { if (!r || !r.ok) throw new Error((r && r.message) || "취소하지 못했어요."); return rfApply(o, { st: "done", at: now(), id: r.cancelId || "" }, acct); });
    return Promise.resolve(rfApply(o, { st: "mock", at: now() }, acct));
  }
  /** 바로 취소 팝업의 돌려받는 길 안내 (카드 · 가상계좌 · 무통장) */
  const rfNowNote = (o, q) => ((q || instantOf(o)).way === "bank" ? "적어 주신 계좌로 영업일 3일 안에 보내 드려요." : (q || instantOf(o)).way === "vbank" ? "적어 주신 계좌로 토스페이먼츠가 돌려드려요 (영업일 2일)." : "카드 승인 취소는 카드사에 따라 3~5영업일 걸려요.");
  /** 바로 취소한 뒤 알림 문구 (결제 방법마다 돌려받는 길이 달라요) */
  const rfDoneMsg = (o, amt) => won(amt) + (o.method === "bank" ? " 환불을 접수했어요. 적어 주신 계좌로 영업일 3일 안에 보내 드려요." : o.method === "vbank" ? "을 환불했어요. 적어 주신 계좌로 돌아가요." : "을 환불했어요. 카드사에 따라 3~5영업일 안에 돌아와요.") + (o.pg && o.pg.st === "mock" ? " (시안 · 실제 취소 없음)" : "");
  function refundTbl() {
    const r = rfSet(), t = Object.assign({}, REFUND);
    t.vod = [["결제 후 " + r.days + "일 이내 · " + (r.maxUsed ? "강의를 " + r.maxUsed + "개 이하로 들었을 때" : "강의를 한 번도 재생하지 않았을 때"), "100% 전액 환불" + (r.instant ? " · 내 강의실에서 바로 취소" : "")], ["결제 후 " + r.days + "일 이내 · 그보다 많이 들었을 때", REFUND.vod[1][1]]].concat(REFUND.vod.slice(2));
    t.ebook = [["결제 후 " + r.ebookDays + "일 이내 · 내려받기 전", "전액 환불" + (r.instant ? " · 마이페이지에서 바로 취소" : "")]].concat(REFUND.ebook.slice(1));
    t.event = [["강의 " + r.eventDays + "일 전까지 취소", "전액 환불" + (r.instant ? " · 마이페이지에서 바로 취소" : "")]].concat(REFUND.event.slice(1));
    const sh = shipSet(); t.book = REFUND.book.map((x, i) => (i === 2 ? [x[0], "반품 후 환불 (왕복 배송비 " + won(Number(sh.returnFee) || 0) + " 구매자 부담)"] : x));
    return t;
  }
  /** 환불 계산 기준이 되는 ‘정상 수강기간’: 기간제는 그 기간, 평생 소장은 최초 30일 (31일차부터는 무료 수강기간 · 패스트캠퍼스와 같은 방식) */
  const normalDays = (p, o) => (o && o.days ? Number(o.days) : p && p.accessDays ? Number(p.accessDays) : Number((p && p.refundDays) || V().settings.normalDays) || 30);
  const isLifetime = (p) => typeOf(p) === "vod" && !plansOf(p).length && !(p && p.accessDays) && !tbdOf(p);
  const periodTxt = (p) => (tbdOf(p) ? "오픈 때 수강권과 함께 공개해요" : plansOf(p).length ?"결제할 때 고른 수강권 기간 (" + plansOf(p).map((x) => x.label + " " + x.d + "일").join(" · ") + ") · 결제일부터 시작" + (rebuySet().on ? " · 끝나면 재수강 " + rebuySet().pct + "% 할인으로 진도 그대로 다시 수강" : "") : isLifetime(p) ? "평생 소장 · 정상 수강기간 최초 " + normalDays(p) + "일, " + (normalDays(p) + 1) + "일차부터 무료 수강기간 (기간 제한 없음)" : "결제일로부터 " + monthsTxt(normalDays(p)) + " (" + normalDays(p) + "일)");
  /** 콘텐츠 이용 안내 (패스트캠퍼스 강의 페이지 하단 고지와 같은 항목) */
  function useNotes(p) {
    const t = typeOf(p), ev = isEvent(p);
    if (ev) return ["강의 일정 · 장소 · 입장 방법은 마이페이지 › LIVE · 오프라인과 문자로 안내해요.", "강의 내용은 녹화 · 촬영 · 녹음하거나 다른 곳에 올릴 수 없어요.", "강사 사정으로 일정이 바뀌면 미리 알려 드리고, 참석이 어려우면 전액 환불해 드려요.", "천재지변 등 불가피한 사유로 진행이 어려우면 일정을 옮기거나 전액 환불해 드려요."];
    if (t === "book") return ["종이책은 택배로 보내 드려요. 결제 후 " + (Number(shipSet().outDays) || 2) + "일 안에(주말 · 공휴일 빼고) 출고하고, 보낸 날 송장 번호를 마이페이지 › 종이책 · 배송 조회에 올려 드려요.", "배송지는 책을 보내기 전까지 마이페이지에서 바꿀 수 있어요. 보낸 뒤에는 택배사로 바로 연락해 주세요.", "도서정가제에 따라 종이책에는 책 전용 쿠폰(예: 첫 책 1,000원 할인)만 쓸 수 있고, 할인은 정가의 10%까지예요. 포인트는 쓸 수 있어요.", "교환 · 반품은 마이페이지 › 주문 · 결제 내역에서 요청하거나 고객센터로 알려 주세요." + (shipSet().returnAddr ? " 반품 주소: " + esc(shipSet().returnAddr) : "")];
    if (t === "ebook") return ["전자책은 결제 후 마이페이지 › 전자책에서 내려받아요. 한 번 내려받으면 디지털 콘텐츠 특성상 청약철회가 제한돼요 (전자상거래법 제17조 제2항 제5호).", "전자책은 구매한 본인만 볼 수 있어요. 무단 복제 · 배포 · 판매 · 공유는 저작권법에 따라 처벌될 수 있어요.", "내용은 더 좋은 자료로 업데이트될 수 있고, 업데이트된 파일도 다시 내려받을 수 있어요."];
    return [
      "수강 기간: " + periodTxt(p) + ". 수강 시작일은 결제일 기준이며, 회사 사정으로 시작이 늦어지면 그만큼 연장돼요.",
      "강의 영상은 내려받기 없이 스트리밍으로만 볼 수 있어요. PC · 모바일 · 태블릿에서 볼 수 있고, 한 계정에서 기기 4대까지 등록할 수 있어요 (넘으면 등록 해제 후 이용).",
      "한 아이디를 여러 사람이 함께 쓸 수 없어요. 동시 접속 기록이 쌓이면 이용이 제한될 수 있어요.",
      "강의 영상 · 자료를 무단으로 녹화 · 캡처 · 배포 · 가공 · 판매하면 저작권법에 따라 처벌될 수 있어요.",
      "디지털 콘텐츠 특성상 강의를 재생하거나 자료를 내려받으면 그 부분은 청약철회가 제한돼요 (전자상거래법 제17조 제2항 제5호). 결제 전에 무료 미리보기로 먼저 확인해 보세요.",
      "강의 내용은 강사 일정에 따라 추가 · 업데이트될 수 있어요. 천재지변 · 폐업 등 서비스를 이어 가기 어려운 경우에는 평생 소장 강의도 서비스가 종료될 수 있어요."
    ].concat(dgOpen(p) ? ["강의는 " + esc(p.creator || "강사") + " 강사 두잉고 강의실에서 봐요. 강의 영상 · 교재 · 업데이트 소식 · 실습 체크리스트를 수강 기간 동안 한 곳에서 쓸 수 있어요."] : [])
      .concat(coachOf(p) ? ["강사에게 직접 묻는 1:1 질문은 1:1 코칭권(" + coachOf(p).n + "회 · " + coachOf(p).days + "일 · " + won(coachOf(p).price) + ")으로 해요. 수강 중인 회원만 살 수 있고, 두잉고 강의실 ‘1:1 코칭 질문’에서 쓰면 1회씩 차감돼요. 그 밖의 궁금증은 자주 묻는 질문 · AI 조교로 도와드려요."] : [])
      .concat(teaOf(p) ? ["강사님과 TEA TIME(" + teaOf(p).min + "분 · " + won(teaOf(p).price) + ")은 수강 중인 회원만 신청할 수 있어요. 희망 날짜를 남기면 강사님이 일정을 확정하고, 확정 전에는 언제든 전액 환불돼요."] : []);
  }
  const refundKey = (p) => (priceOf(p) === 0 && !tbdOf(p) ? "free" :isEvent(p) ? "event" : typeOf(p) === "ebook" ? "ebook" : isBook(p) ? "book" : "vod");
  const refundTable = (p) => '<table class="vd-rf"><thead><tr><th>신청 시점</th><th>환불 금액</th></tr></thead><tbody>' + refundTbl()[refundKey(p)].map((r) => "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>").join("") + "</tbody></table>";
  const refundHtml = () => '<div class="vd-rf-all">' + [["VOD 강의 (수강권 · 재수강)", "vod"], ["1:1 코칭권", "coach"], ["강사님과 TEA TIME", "tea"], ["전자책", "ebook"], ["종이책 (택배 배송)", "book"], ["LIVE · 오프라인 강의", "event"]].map((x) => "<h4>" + x[0] + '</h4><table class="vd-rf"><tbody>' + refundTbl()[x[1]].map((r) => "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>").join("") + "</tbody></table>").join("") + '<p class="vd-muted">VOD ‘정상 수강기간’은 결제할 때 고른 수강권 기간(6개월 180일 · 12개월 365일)이에요. 환불 금액은 정가가 아닌 실제 결제 금액 기준이고, 결제에 쓴 쿠폰은 다시 돌려드리지 않아요. 환불 문의: 마이페이지 › 주문 · 결제 내역 또는 고객센터 1:1 문의.</p></div>';
  /* 약관 및 정책 — 이용약관 /terms · 개인정보처리방침 /privacy · 환불정책 /refund (PG 심사 · 공유용으로 탭마다 따로 주소)
   * 글은 legal.js, 환불정책의 상품별 표 · 쿠폰 문구는 마스터 › 환불 · 취소 관리 설정을 그대로 보여 줘요 */
  // 계정 삭제 안내(2026-12-16 · 앱 출시 — Google Play ‘계정 삭제 URL’ www.doogoclass.com/delete-account)도 같은 화면의 탭이에요
  const LEGAL_TABS = [["terms", "이용약관", "file"], ["privacy", "개인정보처리방침", "shieldCheck"], ["refund", "환불정책", "refresh"], ["delete-account", "계정 삭제", "userX"]];
  const LG_WD_GO = () => '<p class="vd-lg-go"><a class="vd-btn vd-btn-p" href="#/vod/my/withdraw">' + icon("userX", "sm") + "<span>회원 탈퇴 화면으로 가기</span></a><small>로그인하지 않았다면 로그인부터 해요.</small></p>";
  function legalBody(k, text) {
    const H = window.CLASS_LEGAL_HTML || ((x) => "<p>" + esc(x) + "</p>");
    // 계정 삭제 안내: 글의 [[탈퇴하기]] 자리에 회원 탈퇴 화면 버튼
    if (k === "delete-account") return text.split(/^[ \t]*\[\[탈퇴하기\]\][ \t]*$/m).map((x, i) => (i ? LG_WD_GO() : "") + (x.trim() ? H(x) : "")).join("");
    if (k !== "refund") return H(text);
    const r = rfSet(), T = refundTbl();
    const tables = '<div class="vd-rf-all vd-lg-rf">' + [["VOD 강의 (수강권 · 재수강)", "vod"], ["1:1 코칭권", "coach"], ["강사님과 TEA TIME", "tea"], ["전자책", "ebook"], ["종이책 (택배 배송)", "book"], ["LIVE · 오프라인 강의", "event"]].filter((x) => T[x[1]]).map((x) => "<h5>" + x[0] + '</h5><table class="vd-rf"><thead><tr><th>신청 시점</th><th>환불 금액</th></tr></thead><tbody>' + T[x[1]].map((row) => "<tr><td>" + row[0] + "</td><td>" + row[1] + "</td></tr>").join("") + "</tbody></table>").join("") +
      '<p class="vd-muted">VOD ‘정상 수강기간’은 결제할 때 고른 수강권 기간(6개월 180일 · 12개월 365일)이에요. 무료 클래스는 결제 금액이 없어 환불 대상이 아니며, 신청은 언제든 취소할 수 있어요.</p></div>';
    const cp = '<div class="legal-doc"><ul><li>입금 전에 취소한 주문: 쓴 쿠폰 · 포인트를 모두 돌려드려요.</li><li>' + (r.restore ? "전액 환불(바로 취소 포함): 주문에 쓴 쿠폰 · 포인트를 돌려드려요. 사용 기한이 지난 쿠폰은 돌려드리지 않아요." : "전액 환불(바로 취소 포함): 주문에 쓴 쿠폰 · 포인트는 돌려드리지 않아요.") + "</li><li>일부 환불: 실제 결제 금액을 기준으로 계산하며, 쓴 쿠폰 · 포인트는 돌려드리지 않아요.</li><li>쿠폰 · 포인트는 현금으로 바꾸거나 다른 사람에게 넘길 수 없어요.</li></ul></div>";
    return text.split(/\[\[(환불표|쿠폰)\]\]/).map((x, i) => (i % 2 ? (x === "환불표" ? tables : cp) : x.trim() ? H(x) : "")).join("");
  }
  function pageLegal(k) {
    if (!LEGAL_TABS.some((x) => x[0] === k)) k = "terms";
    const L = (window.CLASS_LEGAL || {})[k] || ["", ""], tab = LEGAL_TABS.find((x) => x[0] === k);
    const lines = String(L[1] || "").split("\n"), m = /^시행일:\s*(.+)$/.exec(lines[0] || ""), text = m ? lines.slice(1).join("\n") : L[1] || "";
    let n = 0; const doc = legalBody(k, text).replace(/<h4>/g, () => '<h4 id="lg-s' + (++n) + '">');
    const heads = text.split("\n").filter((x) => x.indexOf("## ") === 0).map((x) => x.slice(3).trim());
    const S = DB.siteInfo ? DB.siteInfo() : {}, url = "www.doogoclass.com/" + k;
    const biz = [["상호", S.company || "(주)두고홀딩스"], S.ceo && ["대표", S.ceo], S.bizNo && ["사업자등록번호", S.bizNo], S.mailOrderNo && ["통신판매업신고", S.mailOrderNo], S.address && ["주소", S.address], S.phone && ["고객센터", S.phone], ["이메일", S.email || "doogobiz@gmail.com"], S.privacyOfficer && ["개인정보 보호책임자", S.privacyOfficer]].filter(Boolean);
    return shell("legal", '<div class="vd-wrap vd-lg">' +
      '<header class="vd-lg-h"><p class="vd-tpg-k">DOOGO CLASS POLICY</p><h1 class="vd-h1">약관 및 정책</h1><p>두고클래스를 이용하기 전에 꼭 확인해 주세요. 탭마다 주소가 따로 있어 그대로 공유할 수 있어요.</p></header>' +
      '<nav class="vd-lg-tabs" aria-label="약관 및 정책">' + LEGAL_TABS.map((x) => '<a href="#/' + x[0] + '" class="' + (x[0] === k ? "on" : "") + '"' + (x[0] === k ? ' aria-current="page"' : "") + ">" + icon(x[2], "sm") + "<span>" + x[1] + "</span></a>").join("") + "</nav>" +
      '<div class="vd-lg-grid"><article class="vd-lg-doc" aria-labelledby="vd-lg-t"><div class="vd-lg-top"><h2 id="vd-lg-t">' + esc(tab[1]) + '</h2><div class="vd-lg-meta">' + (m ? "<span>" + icon("calendar", "xs") + "시행일 " + esc(m[1]) + "</span>" : "") + "<span>" + icon("link", "xs") + esc(url) + '</span><button type="button" class="vd-lg-print" data-v="print">' + icon("printer", "xs") + "인쇄</button></div></div>" + doc + "</article>" +
        '<aside class="vd-lg-side">' + (heads.length > 2 ? '<div class="vd-lg-toc"><b>목차</b>' + heads.map((h, i) => '<button type="button" data-v="jump" data-to="lg-s' + (i + 1) + '">' + esc(h) + "</button>").join("") + "</div>" : "") +
          '<div class="vd-lg-biz"><b>사업자 정보</b><dl>' + biz.map((x) => "<dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd>").join("") + "</dl></div></aside></div></div>", "");
  }
  const cdTxt = (end) => { const d = new Date(end).getTime() - now(); if (!(d > 0)) return "마감"; const dd = Math.floor(d / 864e5), h = Math.floor(d % 864e5 / 36e5), mi = Math.floor(d % 36e5 / 6e4), s = Math.floor(d % 6e4 / 1e3), p2 = (n) => String(n).padStart(2, "0"); return (dd ? dd + "일 " : "") + p2(h) + ":" + p2(mi) + ":" + p2(s); };
  function infoRows(p) {
    const t = typeOf(p), lz = lessons(p), left = seatsLeft(p);
    if (t === "ebook") return [["분량", (Number(p.pages) || 0) + "쪽 · " + (p.curriculum || []).length + "장"], ["형식", (p.format || "PDF") + " 파일"], ["이용", "결제 후 바로 내려받기 · 평생 소장"], ["난이도", p.level || "입문"]];
    if (t === "book") return bookRows(p);
    if (t === "live") return [["일시", fmtEvent(p.eventAt, true)], ["진행", viaOf(p) + " · " + durTxt(Number(p.eventMin) || totalMin(p))], ["정원", p.seats ? p.seats + "명 · 잔여 " + left + "석" : "제한 없음"], ["다시보기", p.replayDays ? "끝난 뒤 " + p.replayDays + "일" : "없음"]];
    if (t === "offline") return [["일시", fmtEvent(p.eventAt, true)], ["장소", p.place || "신청 후 안내"], ["정원", p.seats ? p.seats + "명 · 잔여 " + left + "석" : "제한 없음"], ["진행", durTxt(Number(p.eventMin) || totalMin(p))]];
    return [["수강 기간", accessTxt(p)], ["강의 구성", "강의 " + lz.length + "개" + durSuf(totalMin(p), "총 ")], ["난이도", p.level || "입문"], ["수강 방법", "PC · 모바일 스트리밍 · 기기 4대"]];
  }
  /** 종이책 정보: 저자 · 출판사 · 쪽수 · 판형 · 출간일 · ISBN · 배송 (적은 것만) */
  function bookRows(p) {
    const sl = stockLeft(p), pg = Number(p.pages);
    return [["저자", p.author || p.creator || "-"], ["출판사", p.publisher || "-"]].concat(pg || p.size ? [["쪽수 · 판형", [pg ? pg + "쪽" : "", p.size || ""].filter(Boolean).join(" · ")]] : []).concat(p.pubDate ? [["출간일", DB.date.fmtFull(p.pubDate)]] : []).concat(p.isbn ? [["ISBN", p.isbn]] : [])
      .concat([["배송", "결제 후 " + (Number(shipSet().outDays) || 2) + "일 안에 출고 (주말 · 공휴일 빼고) · " + shipFeeTxt(p)]]).concat(sl != null ? [["재고", sl ? sl + "권" : "품절"]] : []);
  }
  function ctaOf(p, m) {
    const own = m && owns(m.id, p.id), pend = !own && pendOrder(m && m.id, p.id), pr = priceOf(p), left = seatsLeft(p), t = typeOf(p), isLiked = liked(m && m.id, p.id);
    // 끝난 무료 LIVE: 신청자도 · 처음 온 사람도 이어지는 유료 강의(얼리버드)로 보내요
    const fn = isFreeEv(p) && eventPast(p) && bizOn("flive") ? funnelOf(p) : null, nx = fn && product(fn.next);
    if (nx && nx.status === "on" && !(m && owns(m.id, nx.id))) return { href: "#/vod/p/" + nx.id, txt: ebOf(nx) ? "얼리버드로 이어 듣기" : "이어지는 강의 보기", ic: "arrowRight" };
    if (t === "book" && p.status !== "soon") return stockLeft(p) === 0 ? { off: true, txt: "품절됐어요" } : { href: "#/vod/checkout/" + p.id, txt: own ? "한 권 더 사기" : "구매하기", ic: "truck" };
    if (own) return { href: "#/vod/learn/" + p.id, txt: t === "ebook" ? "전자책 열기" : isEvent(p) ? "신청 내역 · 입장 안내" : "강의실에서 이어 보기", ic: t === "ebook" ? "book" : isEvent(p) ? "calendar" : "play" };
    if (pend) return { href: "#/vod/order/" + pend.no, txt: "입금 대기 중 · 주문 보기", ic: "clock", dark: true };
    if (p.status === "soon") return { v: "like", txt: isLiked ? "알림 신청 완료" : "오픈 알림 받기", ic: "bell", on: isLiked };
    if (eventPast(p)) return { off: true, txt: "끝난 강의예요" };
    const gt = gatedBy(p); if (gt) return { href: "#/vod/p/" + gt.f.id, txt: "먼저 무료 LIVE 신청하기", ic: "video" };
    if (left === 0) return { off: true, txt: "마감됐어요" };
    const dp = defPlan(p), s = PSEL[p.id] || {}, sp = dp ? planOf(p, s.d) : null;
    // 수강 기간이 끝난 강의: 같은 수강권 결제 흐름으로 재수강 할인가 (끝난 강의 1년 연장권 대신)
    const rb = m && sp ? rebuyOf(m.id, p) : 0;
    return { href: "#/vod/checkout/" + p.id + (sp ? "?plan=" + sp.d + (s.coach && coachOf(p) ? "&coach=1" : "") : ""), co: !!sp, txt: rb ? "재수강 " + rb + "% 할인으로 다시 듣기" : pr === 0 ? (isEvent(p) ? "무료 LIVE 신청하기" : "무료로 수강신청") : t === "ebook" ? "구매하기" : isEvent(p) ? "신청하기" : "수강신청 하기" };
  }
  const ebDayTxt = (s) => { const d = DB.date.parseDate(s); return (d.getMonth() + 1) + "월 " + d.getDate() + "일(" + DOWK[d.getDay()] + ")"; };
  const shownPrice = (p) => (y365(p) ? y365(p).sale : priceOf(p));
  /* 상세 가격 상자 맨 위: 무료 LIVE ↔ 이어지는 유료 강의 안내 (판매 영역 ‘무료 LIVE’가 켜져 있을 때만) */
  function flNote(p) {
    if (!bizOn("flive")) return "";
    if (isFreeEv(p)) {
      const fn = funnelOf(p), nx = fn && product(fn.next); if (!nx || nx.status === "hidden") return "";
      if (fn.phase === "before") return '<div class="vd-fln"><span class="vd-fln-k">' + icon("gift", "xs") + "LIVE 끝나고 열리는 혜택</span><b>" + esc(nx.title) + "</b><p>LIVE가 끝나면 " + (fn.ebPrice ? "<em>얼리버드 가격</em>으로 " : "") + esc(ebDayTxt(fn.ebDay)) + "까지 열려요. 끝까지 함께하고 혜택 받아 가세요.</p></div>";
      const e = ebOf(nx);
      return '<a class="vd-fln is-after" href="#/vod/p/' + esc(nx.id) + '"><span class="vd-fln-k">' + icon(e ? "clock" : "check", "xs") + (e ? "LIVE 끝 · 얼리버드 진행 중" : "LIVE 끝 · 이어지는 강의") + "</span><b>" + esc(nx.title) + "</b>" +
        (e ? '<p class="vd-fln-p"><em>' + pctOf(nx) + "%</em><strong>" + won(shownPrice(nx)) + '</strong><small>얼리버드 마감까지 <b data-cd="' + esc(e.ebDay + "T23:59:59") + '">' + cdTxt(e.ebDay + "T23:59:59") + "</b></small></p>" : "<p>지금 정가로 들을 수 있어요 " + icon("arrowRight", "xs") + "</p>") + "</a>";
    }
    const gt = gatedBy(p); if (gt) return '<a class="vd-fln" href="#/vod/p/' + esc(gt.f.id) + '"><span class="vd-fln-k">' + icon("video", "xs") + "무료 LIVE 먼저</span><b>" + esc(gt.f.title) + "</b><p>" + esc(fmtLive(gt.f.eventAt)) + " LIVE가 끝나면 이 강의가 " + (gt.ebPrice ? "얼리버드 가격으로 " : "") + "열려요 " + icon("arrowRight", "xs") + "</p></a>";
    const e = ebOf(p); if (e) return '<div class="vd-fln is-eb"><span class="vd-fln-k">' + icon("sparkles", "xs") + "무료 LIVE 끝나고 열린 얼리버드</span><p><b>" + esc(ebDayTxt(e.ebDay)) + " 밤 12시</b>까지만 이 가격이에요. 그 뒤엔 " + (y365(p) ? "365일 수강권 " + won(r1k(y365(p).sale / (e.price / basePrice(p)))) : won(basePrice(p))) + "으로 돌아가요.</p></div>";
    return "";
  }
  const ctaHtml = (p, c, cls) => (c.off ? '<button type="button" class="vd-btn vd-btn-off ' + cls + '" disabled>' + c.txt + "</button>" : c.v ? '<button type="button" class="vd-btn vd-btn-p ' + cls + (c.on ? " is-on" : "") + '" data-v="like" data-id="' + esc(p.id) + '">' + (c.ic ? icon(c.ic, "sm") : "") + c.txt + "</button>" : '<a class="vd-btn ' + (c.dark ? "vd-btn-dark" : "vd-btn-p") + " " + cls + '" href="' + c.href + '"' + (c.co ? ' data-co-link="' + esc(p.id) + '"' : "") + ">" + (c.ic ? icon(c.ic, "sm") : "") + c.txt + "</a>");
  // 상세 본문 글: 고민 · 강의 전/후 (상품에 없으면 상품별 기본값 → 공통 기본값)
  const V5 = {
    v1: { pains: ["해외 소싱, 어디부터 연락해야 할지 모르겠어요", "통관 · 인증 서류만 보면 머리가 하얘져요", "재고가 쌓일까 봐 시작을 못 하겠어요"], before: ["연락할 공급처 0곳", "통관 · 표시사항이 뭔지 모름", "광고비만 쓰고 주문 0건"], after: ["연락할 공급처 리스트 20곳", "서류 체크리스트로 한 번에 정리", "광고 3만 원으로 첫 반응 확인"] },
    v2: { pains: ["그림을 못 그려서 굿즈는 남 얘기 같아요", "AI 그림은 매번 캐릭터가 달라져요", "만들어도 어디서 팔지 모르겠어요"], before: ["캐릭터 아이디어만 머릿속에", "매번 다른 그림이 나옴", "제작 업체 고르는 법을 모름"], after: ["일관된 내 캐릭터 1종", "스티커 · 키링 인쇄용 파일", "인스타로 첫 판매 시작"] },
    v3: { pains: ["농산물을 온라인으로 팔면 남는 게 없대요", "스마트스토어 매출이 몇 달째 그대로예요", "포장 · 배송에서 늘 클레임이 나요"], before: ["시세 따라 흔들리는 매출", "리뷰가 안 쌓이는 상세페이지", "한 번 사고 끝나는 손님"], after: ["산지 직계약으로 안정적인 마진", "제철 캘린더로 미리 준비하는 판매", "자사몰로 이어지는 재구매"] },
    v4: { pains: ["유입은 있는데 구매가 안 일어나요", "상세페이지를 뭐부터 써야 할지 모르겠어요", "디자이너에게 맡겨도 전환율이 그대로예요"], before: ["예쁘기만 한 상세페이지", "3초 만에 나가는 손님", "감으로 고치는 문장"], after: ["팔리는 7단계 순서", "첫 화면에서 사는 이유 전달", "데이터로 고치는 루틴"] }
  };
  const PD_FALLBACK = { pains: ["혼자 시작하려니 어디서부터 해야 할지 막막해요", "강의는 많은데 내 상황에 맞는 걸 모르겠어요", "해 봤는데 어디서 막히는지 모르겠어요"], before: ["무엇부터 할지 막막", "혼자 하는 시행착오", "시간만 흘러감"] };
  const pdText = (p, k) => ((p[k] || []).length ? p[k] : (V5[p.id] || {})[k] || (k === "after" ? (p.learn || []).slice(0, 3) : PD_FALLBACK[k] || []));
  const previewsOf = (p) => lessons(p).filter((l) => l.preview);
  const chapOf = (p, l) => { let r = { ci: 0, li: 0, ch: null }; (p.curriculum || []).forEach((c, ci) => (c.lessons || []).forEach((x, li) => { if (x === l) r = { ci, li, ch: c }; })); return r; };
  // 위: 왼쪽 커버(가운데 미리보기) · 오른쪽 정보 상자 (패스트캠퍼스 강의 상세 첫 화면)
  // 아래로 내리면 따라오는 결제 막대 + 누르면 위로 열리는 옵션 창 (패스트캠퍼스 하단 구매 박스)
  // 아래 결제 막대에 쓰는 값 (예전 화면 · React 화면 같이 씀)
  function fbarView(p) {
    const m = me(), c = ctaOf(p, m), pr = priceOf(p), pct = pctOf(p), pvs = previewsOf(p), own = m && owns(m.id, p.id), end = own ? "" : saleEndOf(p);
    const rbB = m && !own && p.status === "on" ? rebuyOf(m.id, p) : 0, best = m && pr > 0 && p.status === "on" && !rbB ? usableCoupons(m.id, p)[0] : null, toCheckout = !!c.co || (!!c.href && /checkout\/[^?]*$/.test(c.href));
    // 가격 자리 (2027-01-02): 고른 수강권(처음엔 12개월 추천)의 실제 가격 크게 + ‘12개월 수강권 · 월 OO원’ 작게 — 수강권을 바꾸면 planSync 가 다시 그려요
    const fy = plansOf(p).length ? (() => { const ps = plansFor(p, m && !own ? m.id : ""), s = PSEL[p.id] || {}; return ps.find((x) => x.d === Number(s.d)) || ps.find((x) => x.d === 365) || ps[0]; })() : null;
    // 얼리버드 단계 (2027-01-01 격차식 · 휴대폰): 막대 위 ‘얼리버드 마감까지 27일 06:47:48 ›’(누르면 단계 상자로) + 가격 자리에 ‘얼리버드 적용 중 · 1월 28일까지’
    //  선착순 수량 단계(2027-01-01): 날짜가 없으면 위 줄 ‘슈퍼 얼리버드 남은 자리 2자리 ›’ · 가격 자리 ‘선착순 20명’ / 날짜 + 수량이면 위 줄에 ‘· 2자리 남음’
    const t = tierLive(p, m, own, rbB) ? tierOf(p) : null, eb = t ? { name: t.name, end: t.end ? tierEnd(t.end) : "", day: t.end ? ebDayTxt(t.end).replace(/\(.\)$/, "") : "", qty: t.qty, left: t.left } : null;
    return { m, c, pr, pct, pvs, own, end, rbB, best, toCheckout, fy, eb };
  }
  /** 휴대폰 아래 막대 가격 자리 안쪽 (fbarHtml · planSync 가 같이 써요 — React Fbar 와 같은 모양) */
  function fbarPIn(p, v) {
    const { pr, pct, end, fy } = v, off = fy && !fy.rb && fy.list > fy.sale ? Math.round((1 - fy.sale / fy.list) * 100) : 0;
    return (p.status === "soon" ? "<strong>오픈 예정</strong>" : pr === 0 ? '<strong class="free">무료</strong>' : fy ? '<small class="vd-fbar-from">' + (fy.rb ? "재수강 " + fy.rb + "% · " : "") + fy.label + " 수강권 · 월 " + won(fy.month) + "</small>" + (off ? "<em>" + off + "%</em>" : "") + "<strong>" + won(fy.sale) + "</strong>" : (pct ? "<em>" + pct + "%</em>" : "") + "<strong>" + won(pr) + "</strong>") + (end ? '<small>' + icon("clock", "xs") + '<b data-cd="' + esc(end) + '">' + cdTxt(end) + "</b> 남음</small>" : "");
  }
  function fbarHtml(p) {
    const v = fbarView(p), { m, c, pr, pct, pvs, own, best, toCheckout, eb } = v;
    return '<div class="vd-fbar' + (eb ? " has-eb" : "") + '" id="vd-fbar">' +
      (toCheckout ? '<div class="vd-fbar-panel" id="vd-fbar-panel"><div class="vd-wrap vd-fbp"><div class="vd-fbp-h"><b>수강 옵션 선택</b><button type="button" data-v="fbar" aria-label="옵션 창 닫기">' + icon("x", "sm") + "</button></div>" +
        (plansOf(p).length ? planBox(p, "b") : '<label class="vd-fbp-opt"><input type="radio" checked><span><b>' + esc(TYPE[typeOf(p)][0]) + " · " + esc(accessTxt(p)) + "</b><small>" + esc(metaOf(p).join(" · ")) + "</small></span><strong>" + won(pr) + "</strong></label>") +
        (best ? '<p class="vd-fbp-cp"><span class="vd-tag vd-tag-red">쿠폰</span>‘' + esc(best.c.name) + (plansOf(p).length ? "’ 쿠폰은 수강권 금액에 적용돼요" : "’ 쓰면 <b>" + won(pr - best.off) + "</b>") + " <small>결제 화면에서 쿠폰 · 포인트를 고를 수 있어요</small></p>" : "") +
        (plansOf(p).length ? "" : '<div class="vd-fbp-tot"><span>총 상품 금액</span>' + (pct ? "<em>" + pct + "%</em>" : "") + "<strong>" + won(pr) + "</strong></div>") + '<div class="vd-fbp-btns"><button type="button" class="vd-btn vd-btn-o vd-btn-xl" data-v="fbar">닫기</button><a class="vd-btn vd-btn-p vd-btn-xl" href="' + c.href + '"' + (c.co ? ' data-co-link="' + esc(p.id) + '"' : "") + ">" + (pr === 0 ? (isEvent(p) ? "무료 LIVE 신청하기" : "무료로 수강 시작") : "결제하기") + "</a></div></div></div>" : "") +
      (eb ? '<button type="button" class="vd-fbar-eb" data-v="jump" data-to="vd-tier"><span>' + esc(eb.name) + (eb.end ? " 마감까지" + (eb.qty ? " · " + eb.left + "자리 남음" : "") + '</span><b data-cd="' + esc(eb.end) + '">' + cdTxt(eb.end) + "</b>" : " 남은 자리</span><b>" + eb.left + "자리</b>") + icon("chevRight", "xs") + "</button>" : "") +
      '<div class="vd-wrap vd-fbar-in"><span class="vd-fbar-th">' + thumbArt(p) + '</span><div class="vd-fbar-t"><b>' + esc(p.title) + "</b><small>" + esc(TYPE[typeOf(p)][0] + " · " + accessTxt(p)) + "</small></div>" +
        (eb ? '<span class="vd-fbar-ebt"><small>' + esc(eb.name) + " 적용 중</small><b>" + esc(eb.day ? eb.day + "까지" : "선착순 " + eb.qty + "명") + "</b></span>" : "") +
        '<div class="vd-fbar-p" data-fbp="' + esc(p.id) + '">' + fbarPIn(p, v) + "</div>" +
        '<button type="button" class="vd-likebtn' + (liked(m && m.id, p.id) ? " on" : "") + '" data-v="like" data-id="' + esc(p.id) + '" aria-label="찜하기">' + icon("heart", "sm") + "<small>" + likeNum(likeCount(p)) + "</small></button>" +
        (pvs.length && !own ? '<button type="button" class="vd-btn vd-btn-o vd-fbar-pv" data-v="pv-open" data-p="' + esc(p.id) + '" data-l="' + esc(pvs[0].id) + '">' + icon("play", "sm") + "<span>미리보기</span></button>" : "") +
        (toCheckout ? '<button type="button" class="vd-btn vd-btn-p vd-fbar-cta" data-v="fbar">' + c.txt + icon("chevDown", "xs") + "</button>" : ctaHtml(p, c, "vd-fbar-cta")) + "</div></div>";
  }
  function pvThumb(p, l) {
    const yid = DB.youtubeId ? DB.youtubeId(l.video || "") : "", r = chapOf(p, l);
    return '<span class="vd-pv-th" style="--acc:' + esc(accOf(p)) + '">' + '<i class="vd-pv-bg" aria-hidden="true"><b>' + esc(l.title) + "</b></i>" + (yid ? '<img src="' + esc(DB.ytThumb ? DB.ytThumb(yid, "hqdefault") : "https://i.ytimg.com/vi/" + yid + "/hqdefault.jpg") + '" alt="" loading="lazy" onerror="this.remove()">' : "") + '<i class="vd-pv-play" aria-hidden="true">' + icon("play") + "</i><small>Part " + (r.ci + 1) + " · " + String(r.li + 1).padStart(2, "0") + "</small><em>" + (typeOf(p) === "ebook" ? (Number(l.min) || 0) + "쪽" : lLen(l)) + "</em></span>";
  }
  /* 상세페이지 이미지 (마스터가 JPG 여러 장 업로드 · 타이탄 클래스처럼 위에서 아래로 이어 붙여 보여요)
   * detailMode: "img-text" 이미지 → 기본 상세 · "img" 이미지만 · "text-img" 기본 상세 → 이미지 · "text" 기본 상세만 */
  const detailImgsOf = (p) => ((p.detailImgs || []).length ? p.detailImgs : p.introImg ? [{ url: p.introImg, name: "상세 이미지" }] : []).filter((x) => x && x.url);
  const detailModeOf = (p) => (detailImgsOf(p).length ? p.detailMode || "img-text" : "text");
  // 크기(w · h)를 아는 이미지는 width · height 를 적어요 (2027-01-01 부알남 긴 GIF 16장) — 내려받기 전에도 자리를 잡아 아래 이미지들이 한꺼번에 내려받아지지 않고(lazy) 화면이 덜컹이지 않아요
  const dimgWH = (x) => (Number(x.w) > 0 && Number(x.h) > 0 ? ' width="' + Math.round(Number(x.w)) + '" height="' + Math.round(Number(x.h)) + '"' : "");
  const detailImgsHtml = (p) => { const im = detailImgsOf(p); return im.length ? '<div class="vd-dimgs">' + im.map((x, i) => '<img class="vd-dimg' + (x.part > 1 ? " is-cont" : "") + '" ' + imgAttr(x.url, "src") + ' alt="' + esc(p.title) + " 상세 이미지 " + (i + 1) + '"' + dimgWH(x) + ' loading="' + (i < 2 ? "eager" : "lazy") + '" decoding="async">').join("") + "</div>" : ""; };
  // 강사 숫자: 판매 중인 클래스 수 · 누적 수강생 · 평균 평점 (있는 것만)
  /** 강사 소개 카드 숫자: 이 강사의 클래스 수만 (2026-11 — 수강생 수 · 평점은 보여 주지 않아요) */
  function crdStats(p) {
    if (!p.iid) return "";
    const mine = listed().filter((x) => x.iid === p.iid);
    // 2026-11-02: 숫자 상자 대신 이름 오른쪽 알약 — 누르면 강사 페이지(다른 클래스)로
    return mine.length ? '<a class="vd-crd-cnt" href="' + tHref(p.iid) + '" aria-label="' + esc(p.creator || "") + ' 강사 클래스 ' + mine.length + '개 보기">' + icon("monitorPlay", "xs") + "<span>클래스</span><b>" + mine.length + "</b></a>" : "";
  }
  // 클래스 상세에 쓰는 값 (예전 화면 · React 화면 ui/store/ProductPage.jsx 같이 씀)
  function productView(p) {
    const m = me(), own = m && owns(m.id, p.id), rt = ratingOf(p.id), rs = reviewsOf(p.id), lz = lessons(p), cat = Object.assign({}, catOf(p.cat), { label: catLb(p) }), pls = pledgesOf(p.id), t = typeOf(p), ev = isEvent(p), pvs = previewsOf(p);
    const ins = p.iid && DB.instructor ? DB.instructor(p.iid) : null, insB = p.iid ? insBrand(p.iid) : {}, lp = insLanding(p.iid);
    const career = lp && lp.about && Array.isArray(lp.about.career) ? lp.about.career.slice(0, 5).map((x) => (typeof x === "string" ? x : x.text || x.title || "")).filter(Boolean) : [];
    // 함께 많이 보는 클래스: 같은 강사 강의만 모이지 않게 — 다른 강사 강의(같은 분야 먼저 · 강사 한 명당 1개) 사이에 같은 강사 강의 1개를 섞어요
    const pool = listed().filter((x) => x.id !== p.id && !isEvent(x)).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat) || soldOf(b) - soldOf(a));
    const related = [], usedIns = {}, mine = pool.find((x) => x.iid === p.iid);
    pool.forEach((x) => { if (x.iid !== p.iid && !usedIns[x.iid] && related.length < (mine ? 2 : 3)) { usedIns[x.iid] = 1; related.push(x); } });
    pool.forEach((x) => { if (x.iid !== p.iid && related.length < (mine ? 2 : 3) && related.indexOf(x) < 0) related.push(x); });
    if (mine) related.splice(Math.min(1, related.length), 0, mine);
    const dist = [5, 4, 3, 2, 1].map((s) => rs.filter((r) => r.rating === s).length), canReview = own && !testOnly(m.id, p.id) && !(V().reviews || []).some((r) => r.pid === p.id && r.mid === m.id);
    const hl = String(p.headline || p.sub || p.title).split("\n"), myNick = m ? nickOf(m.id) : "익명";
    const sec = (k, ttl, body, cls) => '<section class="vd-pd-sec' + (cls ? " " + cls : "") + '" id="vd-s-' + k + '"><h2 data-eg>' + ttl + "</h2>" + body + "</section>";
    const bk = t === "book", noCur = bk && !(p.curriculum || []).length;
    const curName = t === "ebook" || bk ? "목차" : ev ? "진행 순서" : "커리큘럼", unit = (l) => (t === "ebook" || bk ? (Number(l.min) || 0) + "쪽" : lLenKo(l));
    const faq = ((p.faq || []).length ? p.faq : bk ? [["언제 받을 수 있나요?", "결제 후 " + (Number(shipSet().outDays) || 2) + "일 안에(주말 · 공휴일 빼고) 보내 드리고, 보통 보낸 다음 날 도착해요. 송장 번호는 마이페이지 › 종이책 · 배송 조회에 올라가요."], ["배송지를 바꿀 수 있나요?", "책을 보내기 전(결제 완료)이면 마이페이지에서 바로 바꿀 수 있어요."], ["여러 권을 살 수 있나요?", "한 번에 " + BOOK_MAX + "권까지 살 수 있어요. 배송비는 주문마다 한 번만 내요."], ["쿠폰을 쓸 수 있나요?", "두고클래스에 가입하면 받는 ‘첫 책 1,000원 할인’ 쿠폰처럼 책 전용 쿠폰을 쓸 수 있어요. 도서정가제에 따라 할인은 정가의 10%까지예요. 포인트도 쓸 수 있어요."]] : t === "ebook" ? [["전자책은 어떻게 받나요?", "결제하면 마이페이지 › 전자책에서 바로 내려받을 수 있어요."], ["휴대폰에서도 볼 수 있나요?", "PDF라서 휴대폰 · 태블릿 · PC 어디서든 볼 수 있어요."]] : ev ? [["입장 링크 · 주소는 언제 오나요?", "신청하면 마이페이지 › LIVE · 오프라인에서 바로 확인할 수 있고, 강의 하루 전에 문자로도 보내 드려요."], ["못 가게 되면 어떻게 하나요?", "강의 3일 전까지 취소하면 전액 환불해 드려요."]] : [["처음 시작하는 사람도 들을 수 있나요?", "처음 접하는 분이 전체 흐름을 이해하도록 구성했어요."], ["수업은 어떻게 듣나요?", "구매하면 바로 ‘내 강의실’에서 볼 수 있어요. " + accessTxt(p) + "이에요."]]);
    // 탭 5개 (2026-11-07 · 탈잉 · 프레스런처럼): 클래스 소개 · 커리큘럼(미리보기 포함) · 다짐 · 후기 · 강사 소개 · 이용 안내(강의 정보 · 수강권 · FAQ · 환불) — 화면 순서도 탭 순서 그대로
    //  [키, 이름, 숫자] — 2026-11-08: ‘다짐 · 후기’ 탭은 후기 + 다짐 한마디를 한 숫자로 (탈잉 ‘리뷰 613’처럼 숫자는 빨간 글씨 · 0이면 숫자 없음)
    const tabs = [["intro", bk ? "책 소개" : "클래스 소개"]].concat(noCur ? [] : [["curri", curName]]).concat([["reviews", bk ? "다짐 · 독자 후기" : "다짐 · 후기", rs.length + pls.length], ["creator", bk ? "저자 소개" : "강사 소개"], ["info", bk ? "도서 · 배송 안내" : "이용 안내"]]);
    const pains = pdText(p, "pains"), before = pdText(p, "before"), after = pdText(p, "after"), dm = detailModeOf(p), dimg = detailImgsHtml(p);
    const info = bk ? [["도서명", p.title], ["종류", "종이책 (택배 배송)"]].concat(bookRows(p)).concat([["교환 · 반품", "받은 날부터 7일 이내 (파손 · 파본은 3개월 이내)"]]) : [["강의명", p.title], ["크리에이터", p.creator + (p.tagline ? " · " + p.tagline : "")], ["강의 종류", TYPE[t][0] + " (" + TYPE[t][2] + ")"]].concat(infoRows(p)).concat([["강의 자료", lz.some((l) => (l.files || []).length) ? "강의 노트 · 첨부 자료 제공" : t === "ebook" ? "PDF 파일" : "강의 노트 제공"], ["수강 기기", "PC · 모바일 · 태블릿 (스트리밍 · 기기 4대)"]].concat(t === "vod" ? [["수강 기간", periodTxt(p)]] : []).concat(dgOpen(p) ? [["강의실", p.creator + " 강사 두잉고 강의실 (강의 영상 · 교재 · 업데이트 소식)"]] : []).concat([["환불", refundTbl()[refundKey(p)][0][0] + " " + refundTbl()[refundKey(p)][0][1]]]));
    return { m, own, rt, rs, lz, cat, pls, t, ev, pvs, ins, insB, lp, career, pool, related, usedIns, mine, dist, canReview, hl, myNick, sec, bk, noCur, curName, unit, faq, tabs, pains, before, after, dm, dimg, info };
  }
  function pageProduct(id) {
    const p = product(id); if (!p || p.status === "hidden" || !insShown(p)) return shell("", '<div class="vd-wrap">' + emptyBox("alert", "판매 중인 클래스가 아니에요", "", '<a class="vd-btn vd-btn-o" href="#/vod">홈으로</a>') + "</div>");
    const { m, own, rt, rs, lz, cat, pls, t, ev, pvs, ins, insB, lp, career, related, dist, canReview, hl, myNick, sec, bk, noCur, curName, unit, faq, tabs, pains, before, after, dm, dimg, info } = productView(p);
    // 대표 영상이 있으면(2026-11-08 · 탈잉 배치) [PC] 왼쪽 위 16:9 영상 → 베스트 후기 → 탭 · 본문 | 오른쪽 따라오는 카드  [휴대폰] 영상(화면 끝까지) → 카드 → 베스트 후기 → 탭 → 본문
    // 영상이 없으면 예전 v7 그대로 [PC] 맨 위 넓은 썸네일 → 아래 왼쪽 베스트 후기 → 탭 · 본문 | 오른쪽 따라오는 카드  [휴대폰] 썸네일(화면 끝까지) → 카드 → 베스트 후기 → 탭 → 본문
    const hv = heroOf(p);
    return shell("", '<div class="vd-pd5 vd-pd8"><div class="vd-wrap"><nav class="vd-crumbs"><a href="#/vod">홈</a>' + icon("chevRight", "xs") + '<a href="#/vod/c/' + esc(p.cat) + '">' + esc(cat.label) + "</a>" + icon("chevRight", "xs") + '<a href="#/vod/c/all?tab=' + (ev ? "premium" : bk ? "ebook" : t) + '">' + esc(TYPE[t][0]) + "</a></nav>" +
      (hv ? "" : heroHtml(p)) + '<div class="vd-pd8-g' + (hv ? " has-vid" : "") + '">' + (hv ? heroVid(p, hv) : "") + '<aside class="vd-pd8-side">' + buyCard(p) + "</aside>" +
      '<div class="vd-pd8-body">' + bestHtml(p) + '<nav class="vd-pd-tabs"><div class="vd-pd-tabs-in">' + tabs.map((x, i) => '<button type="button" data-v="jump" data-to="vd-s-' + x[0] + '" class="' + (i === 0 ? "on" : "") + '">' + x[1] + (x[2] ? " <em>" + x[2] + "</em>" : "") + "</button>").join("") + "</div></nav>" +
        '<section class="vd-pd-sec vd-pd-intro" id="vd-s-intro">' + (dm === "img-text" || dm === "img" ? dimg : "") + (dm === "img" ? "" : ('<div class="vd-hl" style="--acc:' + esc(accOf(p)) + '" data-rv><small>' + esc(cat.label) + " · " + esc(TYPE[t][0]) + "</small><h2>" + esc(hl[0]) + (hl[1] ? "<br><em>" + esc(hl[1]) + "</em>" : "") + "</h2>" + (p.sub ? "<p>" + esc(p.sub) + "</p>" : "") + "</div>" +
          '<div class="vd-pain"><p class="vd-k" data-rv="fade">이런 고민, 있으셨죠?</p><ul data-rv-kids>' + pains.map((x, i) => '<li class="' + (i % 2 ? "r" : "") + '"><i>' + icon("message", "sm") + "</i><span>" + esc(x) + "</span></li>").join("") + '</ul>' + (p.pitch ? '<div class="vd-pain-a vd-pain-pitch" data-rv><small>그런 여러분을 위해</small><p>' + esc(p.pitch) + "</p></div></div>" : '<div class="vd-pain-a" data-rv><b>그래서 ' + esc(p.creator || "크리에이터") + "님이 직접 해 본 방법을<br><em>처음부터 순서대로</em> 정리했어요.</b></div></div>") +
          ((p.learn || []).length ? '<div class="vd-points" data-rv-kids>' + p.learn.slice(0, 4).map((x, i) => '<div class="vd-point"><small>POINT ' + String(i + 1).padStart(2, "0") + "</small><b>" + esc(x) + "</b></div>").join("") + "</div>" : "") +
          (before.length && after.length ? '<div class="vd-ba"><h3 data-eg>' + (bk ? "읽기" : "강의") + ' 전과 후, <span data-accent>이렇게 달라져요</span></h3><div class="vd-ba-g" data-rv-kids><div class="vd-ba-b"><small>BEFORE</small><ul>' + before.map((x) => "<li>" + icon("x", "xs") + esc(x) + "</li>").join("") + '</ul></div><i class="vd-ba-ar" aria-hidden="true">' + icon("arrowRight") + '</i><div class="vd-ba-a"><small>AFTER</small><ul>' + after.map((x) => "<li>" + icon("check", "xs") + esc(x) + "</li>").join("") + "</ul></div></div></div>" : "") +
          ((p.who || []).length ? '<div class="vd-who"><h3 data-eg>이런 분들께 <span data-accent>추천해요</span></h3><ul data-rv-kids>' + p.who.map((x) => "<li>" + icon("check", "xs") + "<span>" + esc(x) + "</span></li>").join("") + "</ul></div>" : "") +
          (ev ? '<div class="vd-evbox" data-rv><h3>' + icon("calendar", "sm") + (t === "live" ? "LIVE 강의 안내" : "오프라인 강의 안내") + "</h3><dl>" + infoRows(p).map((r) => "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>").join("") + "<div><dt>" + (t === "live" ? "입장" : "준비물") + "</dt><dd>" + (t === "live" ? (p.via === "zoom" ? "신청하면 마이페이지에 Zoom 입장 링크가 열려요. 시작 10분 전부터 들어올 수 있어요." : "신청하면 마이페이지 › LIVE · 오프라인에 카카오톡 오픈채팅방 입장 버튼이 열려요. 강의 날 오픈채팅방에 유튜브 라이브 링크를 올려 드려요.") : "노트북 · 충전기 · 신분증 (자세한 주소는 신청 후 문자로 보내 드려요)") + "</dd></div></dl></div>" : "") +
          (p.intro ? '<div class="vd-pd-body" data-rv>' + esc(p.intro).split(/\n\n+/).map((x) => "<p>" + x.replace(/\n/g, "<br>") + "</p>").join("") + "</div>" : ""))) + (dm === "text-img" ? dimg : "") +
          ((p.gifts || []).length ? '<div class="vd-gift" data-rv>' + icon("download", "sm") + "<div><b>수강 선물</b><span>" + p.gifts.map((g) => esc(g.title) + (g.pages ? " (" + g.pages + "쪽)" : "")).join(" · ") + "</span></div></div>" : "") +
          (crossIns(p, ins) ? '<a class="vd-cross" href="#/p/' + esc(p.iid) + '" data-rv><span><small>프리미엄강의 · 한정인원 모집 중</small><b>' + esc(p.creator) + "님과 함께하는 두잉고 기수 강의</b><em>매주 과제 · 피드백 · 라이브 Q&A로 끝까지 함께해요</em></span>" + icon("arrowRight", "sm") + "</a>" : "") + "</section>" +
        (noCur ? "" : sec("curri", curName, (pvs.length ? '<div class="vd-pvs-h"><b>' + icon("play", "xs") + "무료 미리보기 " + pvs.length + "개</b><small>강의 " + lz.length + "개 중 " + pvs.length + "개를 결제 전에 먼저 볼 수 있어요</small></div>" +
          '<div class="vd-pvs" data-rv-kids>' + pvs.map((l) => '<button type="button" class="vd-pv-card" data-v="pv-open" data-p="' + esc(p.id) + '" data-l="' + esc(l.id) + '">' + pvThumb(p, l) + "<b>" + esc(l.title) + "</b><span>" + esc(l.desc || (chapOf(p, l).ch || {}).title || "") + "</span></button>").join("") + "</div>" : "") + '<p class="vd-curri-sum">' + (t === "ebook" || bk ? (p.curriculum || []).length + "장 · 총 " + (Number(p.pages) || 0) + "쪽" : ev ? "총 " + durTxt(Number(p.eventMin) || totalMin(p)) + " 진행" : "파트 " + (p.curriculum || []).length + "개 · 클립 " + lz.length + "개" + durSuf(totalMin(p), "총 ")) + "</p>" +
          (p.curriculum || []).map((ch, ci) => { const fc = freshCnt(ch.lessons || []); return '<details class="vd-ch' + (fc.n || fc.u ? " has-fresh" : "") + '"' + (ci === 0 || fc.n || fc.u ? " open" : "") + '><summary><b class="vd-ch-no">' + (t === "ebook" ? "" : "Part " + (ci + 1) + ".") + "</b><span>" + esc(ch.title) + (fc.n || fc.u ? '<i class="vd-ch-fresh">' + (fc.n ? "NEW " + fc.n : "") + (fc.n && fc.u ? " · " : "") + (fc.u ? "UPDATE " + fc.u : "") + "</i>" : "") + "</span><small>" + (t === "ebook" || bk ? (ch.lessons || []).reduce((a, l) => a + (Number(l.min) || 0), 0) + "쪽" : (ch.lessons || []).length + "개" + partLen(ch.lessons)) + "</small>" + icon("chevDown", "sm") + "</summary><ul>" +
            (ch.lessons || []).map((l, li) => "<li" + (freshOf(l) ? ' class="is-fresh"' : "") + ">" + icon(bk ? "book" : own || l.preview ? (t === "ebook" ? "file" : "play") : "lock", "xs") + "<span>" + (ci + 1) + "-" + (li + 1) + ". " + esc(l.title) + freshTag(l) + "</span>" + (l.preview && !own && !ev ? '<button type="button" class="vd-pv" data-v="pv-open" data-p="' + esc(p.id) + '" data-l="' + esc(l.id) + '">미리보기</button>' : "") + "<small>" + unit(l) + "</small></li>").join("") + "</ul></details>"; }).join(""))) +
        sec("reviews", bk ? "독자 후기" : "수강 후기", (rs.length ? '<div class="vd-rv-sum"><div class="vd-rv-big"><b>' + rt.avg.toFixed(1) + '</b><span class="vd-stars">' + stars(rt.avg) + "</span><small>후기 " + rs.length + "개</small>" + (impN(rs) ? '<small class="vd-rv-impn">다른 곳에서 받은 후기 ' + impN(rs) + "개 포함</small>" : "") + "</div><ul>" + dist.map((n, i) => "<li><span>" + (5 - i) + "점</span><i><u style=\"width:" + Math.round(n / rs.length * 100) + '%"></u></i><small>' + n + "</small></li>").join("") + "</ul></div>" : "") +
          (canReview ? '<form class="vd-rv-form" data-vd-review="' + esc(p.id) + '"><b>후기를 남겨 주세요 <small>후기를 쓰면 ' + (Number(V().settings.reviewPoint) || 0).toLocaleString() + "P를 드려요</small></b><div class=\"vd-rate\" role=\"radiogroup\" aria-label=\"별점\">" + [5, 4, 3, 2, 1].map((s) => '<label><input type="radio" name="rating" value="' + s + '"' + (s === 5 ? " checked" : "") + ">" + icon("star", "sm") + "</label>").join("") + '</div><textarea name="text" rows="3" maxlength="500" placeholder="강의를 듣고 좋았던 점을 적어 주세요 (10자 이상)"></textarea><button class="vd-btn vd-btn-p" type="submit">후기 등록</button></form>' : "") +
          (rs.length ? '<ul class="vd-rv-list">' + rs.map((r) => '<li><div class="vd-rv-h">' + av(r.name) + "<b>" + esc(r.name) + "</b>" + (r.imp && r.handle ? '<small class="vd-rv-id">' + esc(r.handle) + "</small>" : "") + '<span class="vd-stars sm">' + stars(r.rating) + "</span><time>" + DB.date.fmtFull(DB.date.toStr(new Date(r.at))) + "</time>" + repLink("rv", r, m) + "</div>" + (r.imp ? '<em class="vd-rv-src">' + esc(impSrcTxt(r)) + "</em>" : "") + "<p>" + esc(r.text) + "</p></li>").join("") + "</ul>" : '<p class="vd-muted">아직 후기가 없어요. ' + (bk ? "구매한" : "수강한") + ' 분만 남길 수 있어요.</p>')) +
        sec("pledge", "나의 다짐 한마디", plSecBody(p, myNick, pls, m)) +
        sec("creator", bk ? "저자 소개" : "강사 소개", '<div class="vd-crd vd-crd2" data-rv><div class="vd-crd-ph' + (phOf(p) ? "" : " no") + '">' + (phOf(p) ? '<img src="' + esc(phOf(p)) + '" alt="' + esc(p.creator) + ' 강사">' : "<i>" + esc((p.creator || "?").slice(0, 1)) + "</i>") + '<span class="vd-crd-cap"><small>CREATOR</small><b>' + esc(p.creator) + "</b></span></div><div class=\"vd-crd-body\"><small>" + esc(p.tagline || insB.field || "크리에이터") + "</small><div class=\"vd-crd-nm\"><b>" + esc(p.creator) + " <em>강사</em></b>" + crdStats(p) + "</div><p>" + esc(p.creatorBio || (p.creator + "님은 두잉고에서 기수를 운영하며 수강생과 함께 결과를 만들고 있어요. 이 클래스는 기수 강의의 핵심만 골라 언제든 볼 수 있게 만든 " + TYPE[t][0] + "예요.")) + "</p>" +
          (career.length ? '<ul class="vd-crd-car">' + career.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "") + '<a class="vd-tl-btn" href="' + (p.iid ? tHref(p.iid) : "#/vod/search?q=" + encodeURIComponent(p.creator || "")) + '">' + esc(p.creator) + " 강사 페이지 · 다른 클래스" + icon("chevRight", "xs") + "</a></div></div>" + cmtHtml(p)) +
        sec("info", bk ? "도서 정보" : "강의 정보", '<table class="vd-info-t"><tbody>' + info.map((r) => "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>").join("") + "</tbody></table>") +
        plansSec(p, sec) +
        sec("faq", "자주 묻는 질문", faq.map((f) => '<details class="vd-faq"><summary><b>Q</b><span>' + esc(f[0]) + "</span>" + icon("chevDown", "sm") + "</summary><p>" + esc(f[1]) + "</p></details>").join("")) +
        sec("refund", bk ? "교환 · 반품 규정" : "환불 규정", (t === "vod" && priceOf(p) > 0 ? '<p class="vd-rf-base">' + icon("calendar", "xs") + "<span>이 강의의 정상 수강기간: <b>" + (plansOf(p).length ? plansOf(p).map((x) => x.label).join(" · ") + " 중 고른 수강권 기간" : normalDays(p) + "일") + "</b>" + (isLifetime(p) ? " (평생 소장 · 31일차부터 무료 수강기간)" : "") + "</span></p>" : "") + refundTable(p) +
          (coachOf(p) ? '<h4 class="vd-rf-h4">1:1 코칭권</h4><table class="vd-rf"><tbody>' + refundTbl().coach.map((r) => "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>").join("") + "</tbody></table>" : "") +
          (teaOf(p) ? '<h4 class="vd-rf-h4">강사님과 TEA TIME</h4><table class="vd-rf"><tbody>' + refundTbl().tea.map((r) => "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>").join("") + "</tbody></table>" : "") +
          '<ul class="vd-notes"><li>환불 금액은 정가가 아닌 실제 결제 금액 기준이에요. 결제에 쓴 쿠폰은 다시 돌려드리지 않고, 쓴 포인트는 다시 넣어 드려요.</li><li>환불 신청은 마이페이지 › 주문 · 결제 내역 또는 고객센터 1:1 문의로 해 주세요. 영업일 기준 3일 안에 처리해요.</li><li>강의 내용 · 일정은 강사 사정에 따라 바뀔 수 있고, 바뀌면 미리 알려 드려요.</li></ul>' +
          '<h3 class="vd-use-h">' + (bk ? "배송 · 이용 안내" : "수강 기간 · 콘텐츠 이용 안내") + '</h3><ul class="vd-notes vd-use">' + useNotes(p).map((x) => "<li>" + x + "</li>").join("") + "</ul>") +
      "</div></div>" +
      (related.length ? '<section class="vd-pd-sec vd-pd-rel"><h2 data-eg>함께 많이 보는 <span data-accent>클래스</span></h2><div class="vd-grid vd-grid-3" data-rv-kids>' + related.map((x) => card(x)).join("") + "</div></section>" : "") +
      "</div></div>" + fbarHtml(p), "", "vd-has-mbuy");
  }
  /* ---------- 상세 맨 위: 대표 영상이 있으면 영상 · 없으면 넓은 썸네일 (2026-11-08 · 탈잉처럼) ----------
   *  · 영상: 마스터 › 클래스 편집 › 썸네일의 ‘상세 맨 위 영상’(p.teaser — 유튜브 · 비메오 · mp4 주소)
   *      [PC] 탈잉 배치 — 왼쪽 위 16:9 영상 → 베스트 후기 → 탭 · 본문 | 오른쪽 따라오는 카드  [휴대폰] 화면 끝까지 16:9 영상 → 카드 → 베스트 후기 → 탭
   *      소리 끈 채로 저절로 반복 재생 · 오른쪽 위 ‘소리 켜기’ · 미리보기 창이 열려 있거나 화면 밖으로 지나가면 잠깐 멈춰요
   *      주소에 시작 시각(…&t=1558s · start=)이 있으면 그때부터 재생하고, 끝나면 그 시각으로 돌아가 다시 돌아요
   *      재생이 시작되기 전(불러오는 중)에는 영상 대표 그림 · 자동 재생이 막힌 휴대폰(저전력 모드) · 데이터 절약이면 눌러서 재생 · ‘소리 켜기’는 실제로 돌 때만
   *  · 영상이 없거나 ‘영상 끄기’(p.teaserOff): 예전 v7 넓은 썸네일(대표 배너) 그대로 — 2026-11-07 처럼 미리보기 강의 영상을 대신 틀지 않아요
   *  · ‘미리보기 N개’ 버튼은 썸네일 · 영상 위가 아니라 카드 뱃지 줄 오른쪽(pcTag) — 미리보기 창은 그대로
   *  화면에 붙이기(heroWire) · 소리(heroSnd) · 멈춤(heroPause)은 예전 화면 · React 화면(ui/store/ProductPage.jsx)이 같이 써요 */
  /** 주소의 시작 시각 → 초 (t=1558s · t=1558 · t=25m58s · start=1558) */
  function tStart(u) {
    const m = /[?&#](?:t|start)=([0-9hms]+)/i.exec(String(u || "")); if (!m) return 0;
    const v = m[1].toLowerCase(); if (/^\d+s?$/.test(v)) return Math.min(359999, parseInt(v, 10));
    let s = 0; v.replace(/(\d+)([hms])/g, (x, n, k) => { s += Number(n) * (k === "h" ? 3600 : k === "m" ? 60 : 1); return x; });
    return Math.min(359999, s);
  }
  /** 대표 영상 { k: yt · vm · mp4, id(유튜브), st(시작 초), src } · 없으면 null */
  function heroOf(p) {
    if (!p || p.teaserOff) return null;
    const u = String(p.teaser || "").trim(); if (!u) return null;
    const yid = DB.youtubeId ? DB.youtubeId(u) : "", vm = vimeoSrc(u), st = tStart(u);
    if (yid) return { k: "yt", id: yid, st, src: "https://www.youtube-nocookie.com/embed/" + yid + "?autoplay=1&mute=1&loop=1&playlist=" + yid + (st ? "&start=" + st : "") + "&playsinline=1&controls=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1" };
    if (vm) return { k: "vm", id: "", st, src: vm + "&autoplay=1&muted=1&loop=1&controls=0&autopause=0&playsinline=1" + (st ? "#t=" + st + "s" : "") };
    if (/\.(mp4|webm)(\?|#|$)/i.test(u) && /^(https?:\/\/|\/|assets\/)/i.test(u)) return { k: "mp4", id: "", st, src: u.replace(/#.*$/, "") };
    return null;
  }
  /** 넓은 썸네일 (예전 v7 그대로 · 영상이 없을 때) */
  function heroHtml(p) {
    return '<div class="vd-pdt-banner vd-th-' + typeOf(p) + '">' + bannerArt(p) + "</div>";
  }
  /** 재생 전에 보이는 영상 대표 그림 (유튜브 큰 썸네일 1280×720 · 못 불러오면 스스로 지워요 — 재생이 시작되면 걷혀요) */
  const heroPh = (h) => (h.id ? '<span class="vd-pdv-ph"><img src="https://img.youtube.com/vi/' + esc(h.id) + '/maxresdefault.jpg" alt="" onerror="this.remove()"></span>' : "");
  /** 대표 영상 칸 (영상이 있을 때 · 탈잉 배치의 왼쪽 위) — 영상(iframe · video)은 그린 뒤 heroWire 가 붙여요 */
  function heroVid(p, h) {
    return '<div class="vd-pd8-media"><div class="vd-pdv" data-v="pdv-tog" data-hero="' + h.k + '" data-src="' + esc(h.src) + '"' + (h.st ? ' data-st="' + h.st + '"' : "") + ">" +
      heroPh(h) +
      '<div class="vd-pdv-slot"></div><i class="vd-pdv-big" aria-hidden="true">' + icon("play") + "</i>" +
      '<div class="vd-pdv-ctl"><button type="button" class="vd-pdv-pp" data-v="pdv-tog" aria-label="영상 멈추기 · 다시 재생"><span class="off">' + icon("pause", "sm") + '</span><span class="on">' + icon("play", "sm") + "</span></button>" +
      '<button type="button" class="vd-pdv-snd" data-v="pdv-snd" aria-label="소리 켜기 · 끄기"><span class="off">' + icon("volumeX", "sm") + '소리 켜기</span><span class="on">' + icon("volume2", "sm") + "소리 끄기</span></button></div></div></div>";
  }
  let heroLis = false;
  const HERO_ORIGIN = /^https:\/\/(www\.)?(youtube(-nocookie)?\.com|player\.vimeo\.com)$/;
  const heroPost = (f, o) => { try { f.contentWindow.postMessage(JSON.stringify(o), "*"); } catch (e) { /* 아직 못 받으면 다음에 */ } };
  const ytCmd = (f, func, args) => heroPost(f, { event: "command", func, args: args || [], id: 1, channel: "widget" });
  /** 재생 · 멈춤 명령 (유튜브 · 비메오 · mp4) */
  function heroCmd(box, on) {
    const k = box.dataset.hero, f = box.querySelector(".vd-pdv-slot iframe"), v = box.querySelector(".vd-pdv-slot video");
    if (f && k === "yt") ytCmd(f, on ? "playVideo" : "pauseVideo");
    if (f && k === "vm") heroPost(f, { method: on ? "play" : "pause" });
    if (v) { if (on) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause(); }
  }
  /** 멈출 까닭(미리보기 창 pv · 화면 밖 view)이 하나라도 있으면 멈추고, 다 없어지면 — 우리가 멈춘 것만 — 다시 틀어요 */
  function heroApply(box) {
    const w = box.__why || {}, off = Object.keys(w).some((x) => w[x]);
    if (off && !box.__held && box.classList.contains("is-play") && box.__st === 1) { box.__held = true; heroCmd(box, false); }
    else if (!off && box.__held) { box.__held = false; heroCmd(box, true); }
  }
  function heroPause(on, why) { const box = document.querySelector(".vd-pdv"); if (!box) return; (box.__why = box.__why || {})[why || "pv"] = !!on; heroApply(box); }
  function heroWire(root) {
    const box = (root || document).querySelector(".vd-pdv"), slot = box && box.querySelector(".vd-pdv-slot");
    if (!slot || slot.firstChild || !box.dataset.src) return;
    // 데이터 절약만 저절로 틀지 않고 눌러서 재생 (소리 켠 채) — 2026-11-08: 윈도우 ‘애니메이션 효과’를 끈 PC(동작 줄이기)에서도 탈잉처럼 소리 없이 저절로 재생해요
    const calm = !!(navigator.connection && navigator.connection.saveData);
    const k = box.dataset.hero, st = Number(box.dataset.st) || 0, src = calm ? box.dataset.src.replace("autoplay=1&mute=1", "autoplay=0&mute=0").replace("autoplay=1&muted=1", "autoplay=0&muted=0") : box.dataset.src;
    const playing = () => { box.__st = 1; box.classList.remove("is-pause"); box.classList.add("is-play", "is-run"); heroApply(box); };
    if (calm) box.classList.add("is-play", "is-tap", "is-snd", "is-calm");
    if ("IntersectionObserver" in window && !box.__io) {
      box.__io = new IntersectionObserver((es) => { if (!box.isConnected) { box.__io.disconnect(); return; } heroPause(!es[es.length - 1].isIntersecting, "view"); }, { threshold: 0.15 });
      box.__io.observe(box);
    }
    if (k === "mp4") {
      const v = document.createElement("video");
      v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = calm ? "metadata" : "auto";
      if (calm) v.controls = true; else { v.muted = true; v.defaultMuted = true; v.autoplay = true; ["muted", "autoplay"].forEach((a) => v.setAttribute(a, "")); }
      if (st) { v.addEventListener("loadedmetadata", () => { try { v.currentTime = st; } catch (e) { /* 처음부터 */ } }, { once: true }); v.addEventListener("ended", () => { v.currentTime = st; const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }); } else { v.loop = true; v.setAttribute("loop", ""); }
      v.addEventListener("playing", playing); v.addEventListener("pause", () => { box.__st = 2; if (!v.ended) box.classList.add("is-pause"); });
      v.src = src; slot.appendChild(v);
      if (!calm) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => { box.classList.add("is-play", "is-tap"); v.controls = true; }); }
      return;
    }
    if (!heroLis) {
      heroLis = true;
      window.addEventListener("message", (e) => {
        if (!HERO_ORIGIN.test(e.origin)) return;
        let d = e.data; if (typeof d === "string") { try { d = JSON.parse(d); } catch (x) { return; } }
        const bx = document.querySelector(".vd-pdv"), f = bx && bx.querySelector(".vd-pdv-slot iframe");
        if (!d || !f || e.source !== f.contentWindow) return;
        f.__heard = true;
        // 비메오: 준비됐다는 신호가 오면 그때 재생 · 멈춤 소식을 받겠다고 알려요
        if (d.event === "ready" && /vimeo/.test(e.origin)) { ["play", "playProgress", "pause"].forEach((x) => heroPost(f, { method: "addEventListener", value: x })); return; }
        // 유튜브: 준비되면(첫 소식) 상태 · 오류 소식을 받겠다고 알리고, 소리 끈 채로 재생을 한 번 더 눌러요 (휴대폰에서 autoplay 칸만으로는 안 도는 경우)
        if ((d.event === "onReady" || d.event === "initialDelivery") && !f.__ready) {
          f.__ready = true;
          ["onStateChange", "onError"].forEach((ev) => heroPost(f, { event: "addEventListener", args: [ev], id: 1, channel: "widget" }));
          if (!bx.classList.contains("is-calm")) ["mute", "playVideo"].forEach((fn) => ytCmd(f, fn));
        }
        // 오류(퍼가기 막힌 영상 · 지운 영상): 영상 대표 그림만 남겨요
        if (d.event === "onError") { f.__err = true; bx.classList.remove("is-play", "is-tap", "is-run"); return; }
        const s = d.event === "onStateChange" ? d.info : d.event === "infoDelivery" && d.info ? d.info.playerState : d.event === "play" || d.event === "playProgress" ? 1 : d.event === "pause" ? 2 : null;
        if (s === 1) { bx.classList.remove("is-pause"); if (bx.__st !== 1) { bx.__st = 1; bx.classList.add("is-play", "is-run"); heroApply(bx); } } else if (s === 2) { bx.__st = 2; bx.classList.add("is-pause"); }
        // 끝나면 시작 시각으로 (유튜브 반복은 0초부터라서)
        if (s === 0) { bx.__st = 0; const s0 = Number(bx.dataset.st) || 0; if (s0) { ytCmd(f, "seekTo", [s0, true]); ytCmd(f, "playVideo"); } }
      });
    }
    const f = document.createElement("iframe");
    f.title = "클래스 소개 영상"; f.setAttribute("frameborder", "0");
    if (!calm) { f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); }
    f.allow = "autoplay; encrypted-media; picture-in-picture"; f.referrerPolicy = "strict-origin-when-cross-origin";
    f.addEventListener("load", () => {
      if (k === "vm") ["play", "playProgress", "pause"].forEach((x) => heroPost(f, { method: "addEventListener", value: x }));
      // 유튜브: 듣기 시작 신호를 플레이어가 대답할 때까지 보내요 (휴대폰은 플레이어가 늦게 떠요 — 30초까지)
      let n = 0; const hi = () => { if (k !== "yt" || f.__heard || n++ > 60 || !f.isConnected) return; heroPost(f, { event: "listening", id: 1, channel: "widget" }); setTimeout(hi, 500); };
      hi();
      // ‘재생 중’ 소식을 못 받아도 오류가 아니면 영상을 보여 줘요 — 눌러서 재생할 수 있게(is-tap): 플레이어가 대답했으면 7초 뒤(소리 없는 자동 재생이 막힌 휴대폰 · 느린 망), 대답이 없어도 12초 뒤
      const fb = (ms, needHeard) => setTimeout(() => { if (f.isConnected && !f.__err && !box.classList.contains("is-play") && (!needHeard || f.__heard)) box.classList.add("is-play", "is-tap"); }, ms);
      if (!calm) { fb(7000, true); fb(12000, false); }
    });
    f.src = src + (k === "yt" ? "&origin=" + encodeURIComponent(location.origin) : ""); slot.appendChild(f);
  }
  /** 영상 소리 켜기 · 끄기 (버튼 글자는 CSS 가 is-snd 를 보고 바꿔요) */
  function heroSnd(btn) {
    const box = btn && btn.closest(".vd-pdv"); if (!box) return;
    const on = !box.classList.contains("is-snd"), k = box.dataset.hero, f = box.querySelector(".vd-pdv-slot iframe"), v = box.querySelector(".vd-pdv-slot video");
    if (f && k === "yt") { if (on) { ytCmd(f, "unMute"); ytCmd(f, "setVolume", [100]); ytCmd(f, "playVideo"); } else ytCmd(f, "mute"); }
    if (f && k === "vm") { heroPost(f, { method: "setVolume", value: on ? 1 : 0 }); heroPost(f, { method: "setMuted", value: !on }); if (on) heroPost(f, { method: "play" }); }
    if (v) { v.muted = !on; if (on) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } }
    box.classList.toggle("is-snd", on);
  }
  /** 영상 멈추기 · 다시 재생 (영상을 누르거나 ⏸ 버튼 · 2026-11-08) — 사람이 멈춘 영상은 화면 밖 · 미리보기 창에서 돌아와도 저절로 다시 틀지 않아요
   *  멈추면 가운데 큰 ▶ (유튜브는 대표 그림을 다시 덮어서 멈춘 화면의 유튜브 제목 · 다른 영상 안내가 안 보이게) */
  function heroToggle(box) {
    if (!box || !box.classList.contains("is-run")) return;
    const play = box.classList.contains("is-pause");
    box.__held = false; box.__st = play ? 1 : 2;
    box.classList.toggle("is-pause", !play);
    heroCmd(box, play);
  }
  /** 카드 맨 위 줄: 뱃지(NEW · 추천 · 온라인 …) + 오른쪽 ‘미리보기 N개’ 버튼 (2026-11-08 — 썸네일 · 영상 위에서 이 자리로)
   *  + 맨 오른쪽 공유 버튼 (2026-12-01 · 카카오톡 · 링크 복사 창 — shareBody) */
  function pcTag(p, bs) {
    const pvs = previewsOf(p);
    return '<div class="vd-pc-tag">' + badgeHtml(bs) + (pvs.length ? '<button type="button" class="vd-pc-pv" data-v="pv-open" data-p="' + esc(p.id) + '" data-l="' + esc(pvs[0].id) + '"><i>' + icon("play") + "</i><span>미리보기 <b>" + pvs.length + "개</b></span></button>" : "") +
      '<button type="button" class="vd-pc-share' + (pvs.length ? "" : " solo") + '" data-v="share" data-id="' + esc(p.id) + '" aria-label="이 클래스 공유하기" title="공유하기">' + icon("share", "sm") + "</button></div>";
  }
  /* ---------- 클래스 공유하기 (2026-12-01 · 대표님 요청 — 카카오톡 · 링크 복사) ----------
   *  탈잉은 찜 옆 공유 아이콘을 누르면 주소만 복사돼요. 여기선 창을 열어 카카오톡 · 링크 복사 두 가지.
   *  · 카카오톡: 마스터 › 분석 · 마케팅 도구에 카카오 JavaScript 키가 있으면(tags.js 가 카카오 SDK 를 불러요) 카카오톡 공유 창(sendScrap —
   *    클래스 공유 그림 · 제목 · 설명이 담긴 카드) · 키가 없으면 휴대폰은 기기 공유 창(카카오톡 고르기) · PC 는 주소 복사 + 안내
   *  · 주소는 늘 /vod/p/<클래스> (공유 미리보기 그림이 그 클래스 첫 화면 배너로 나가요 — 서버 pagemeta.js · /og/vod/<클래스>) */
  const shareUrl = (p) => location.origin + "/vod/p/" + encodeURIComponent(p.id);
  function shareBody(p) {
    const u = shareUrl(p);
    return '<div class="vd-modal-b vd-share"><p class="vd-share-t"><b>' + esc(p.title) + "</b>" + (p.creator ? "<small>" + esc(p.creator) + "</small>" : "") + "</p>" +
      '<div class="vd-share-btns"><button type="button" class="vd-share-kk" data-v="share-kakao" data-id="' + esc(p.id) + '"><i>' + KAKAO + "</i><span>카카오톡</span></button>" +
      '<button type="button" class="vd-share-ln" data-v="share-copy" data-id="' + esc(p.id) + '"><i>' + icon("link") + "</i><span>링크 복사</span></button></div>" +
      '<div class="vd-share-url"><input type="text" readonly value="' + esc(u) + '" aria-label="클래스 주소" data-share-url><button type="button" data-v="share-copy" data-id="' + esc(p.id) + '">복사</button></div>' +
      shareShortRow(p) + "</div>";
  }
  /* ---------- 짧은 링크 (2027-01-01 · 대표님 요청 — 클래스 주소 · 온드미디어 홍보 링크를 doogoclass.com/s/<코드> 로 줄여서 공유) ----------
   *  · 서버 /api/short make (class/api/short.js) — 같은 클래스(같은 RS 코드)는 누가 몇 번 만들어도 늘 같은 짧은 링크 · 누른 수는 마스터 › 짧은 링크
   *  · 운영 주소에서는 www 를 뺀 https://doogoclass.com/s/<코드> (doogoclass.com 은 www 로 넘어가요) · 미리보기 · 로컬은 지금 주소 그대로
   *  · 서버 없이 도는 화면(이 브라우저 저장 모드)에서는 버튼을 보이지 않아요 · 만든 링크는 이 창에서 기억해요(다시 열면 바로 보여요) */
  //  (내보내는 것은 함수 선언으로 — 위쪽 window.VOD 내보내기가 이 줄보다 먼저 돌아요)
  const SHORT = {};
  function shortOn() { return !!(window.DB && DB.remote && DB.remote.on); }
  function shortUrl(path) { return (/(^|\.)doogoclass\.com$|^doogo-class\.vercel\.app$/.test(location.hostname) ? "https://doogoclass.com" : location.origin) + path; }
  const shortKey = (pid, rs) => pid + "|" + (rs ? rsCode(rs) : "");
  function shortHave(pid, rs) { return SHORT[shortKey(pid, rs)] || ""; }
  /** 짧은 링크 만들기 → Promise<주소> (이미 만든 건 서버에 다시 묻지 않아요) · 실패하면 error.code = notfound · rs · locked · server */
  function shortMake(pid, rs) {
    const k = shortKey(pid, rs);
    if (SHORT[k]) return Promise.resolve(SHORT[k]);
    if (!shortOn()) return Promise.reject(Object.assign(new Error("offline"), { code: "offline" }));
    return DB.remote.call("short", rs ? { action: "make", pid: pid, rs: rsCode(rs) } : { action: "make", pid: pid }).then((r) => {
      if (!r || !r.ok || !r.path) throw Object.assign(new Error((r && r.error) || "short"), { code: (r && r.error) || "server" });
      return (SHORT[k] = shortUrl(r.path));
    }, (e) => { throw Object.assign(e || new Error("server"), { code: (e && e.readonly) ? "readonly" : "server" }); });
  }
  function shortErr(e) { return ({ locked: "짧은 링크를 너무 많이 만들었어요. 15분 뒤에 다시 해 주세요.", notfound: "지금 판매하지 않는 클래스는 짧은 링크를 만들 수 없어요.", rs: "이 홍보 링크는 짧은 링크로 만들 수 없어요.", readonly: "서버 점검 중이에요. 잠시 뒤에 다시 해 주세요." })[e && e.code] || "짧은 링크를 만들지 못했어요. 잠시 뒤에 다시 해 주세요."; }
  /** 공유 창의 짧은 링크 줄 — 만들기 전엔 버튼, 만든 뒤엔 주소 칸 + 복사 */
  function shareShortRow(p) {
    if (!shortOn()) return "";
    const s = shortHave(p.id);
    return '<div class="vd-share-short" data-share-short="' + esc(p.id) + '">' + (s
      ? '<span class="vd-share-sl">' + icon("link", "sm") + '짧은 링크</span><div class="vd-share-url is-short"><input type="text" readonly value="' + esc(s) + '" aria-label="짧은 링크" data-share-short-url><button type="button" data-v="share-short" data-id="' + esc(p.id) + '">복사</button></div>'
      : '<button type="button" class="vd-share-mk" data-v="share-short" data-id="' + esc(p.id) + '"><i>' + icon("link", "sm") + "</i><span><b>짧은 링크 만들기</b><small>doogoclass.com/s/… 처럼 짧게 줄여서 복사해요</small></span></button>") + "</div>";
  }
  /** 짧은 링크 버튼 (공유 창): 만들고(처음 한 번) → 줄을 주소 칸으로 바꾸고 → 복사 */
  function shareShort(p, btn) {
    if (btn && btn.disabled) return;
    const row = btn && btn.closest ? btn.closest("[data-share-short]") : null;
    const had = shortHave(p.id);
    if (btn) btn.disabled = true;
    shortMake(p.id).then((u) => {
      if (row && !had) { const tmp = document.createElement("div"); tmp.innerHTML = shareShortRow(p); const nw = tmp.firstElementChild; if (nw) row.replaceWith(nw); }
      shareCopyText(u, had ? "짧은 링크를 복사했어요." : "짧은 링크를 만들어 복사했어요.", "[data-share-short-url]");
    }, (e) => toast(shortErr(e), "warn")).then(() => { if (btn && btn.isConnected) btn.disabled = false; });
  }
  /** 글을 복사하고 알림 (클립보드가 안 되면 창 안 주소 칸을 골라 복사 · 그것도 안 되면 주소를 알림으로) */
  function shareCopyText(u, msg, sel) {
    const fallback = () => {
      const q = sel || "[data-share-url]", inp = document.querySelector("#modal-root " + q) || document.querySelector(q);
      try { if (inp) { inp.focus(); inp.select(); if (document.execCommand("copy")) { toast(msg); return; } } } catch (e) { /* 아래로 */ }
      toast("주소: " + u);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(() => toast(msg), fallback); else fallback();
  }
  // 함수 선언으로 (위쪽 window.VOD 내보내기가 이 줄보다 먼저 돌아요 — const 면 화면 전체가 안 떠요)
  function shareCopy(p) { shareCopyText(shareUrl(p), "링크를 복사했어요."); }
  function shareKakao(p) {
    const u = shareUrl(p), K = window.Kakao;
    try { if (K && K.isInitialized && K.isInitialized() && K.Share && K.Share.sendScrap) { K.Share.sendScrap({ requestUrl: u }); return; } } catch (e) { /* 아래로 */ }
    const touch = (() => { try { return matchMedia("(pointer: coarse)").matches; } catch (e) { return false; } })();
    if (touch && navigator.share) { navigator.share({ title: p.title, text: p.sub || p.hook || p.title, url: u }).catch(() => {}); return; }
    shareCopyText(u, "링크를 복사했어요. 카카오톡에 붙여 넣어 주세요.");
  }
  /* ---------- 베스트 후기 (2026-11-08 · 탈잉 ‘베스트 리뷰’처럼) ----------
   *  마스터 › DOOGO CLASS › 후기 · 다짐 · 문의 에서 ‘베스트’로 고른 후기 → 다짐 한마디(숨긴 것 빼고 · 최근 쓴 순)를 탭 바로 위 가로 카드 줄로 — 고른 게 없으면 이 칸은 없어요
   *  넘기기: PC 좌우 화살표 · 마우스로 끌기 · 휴대폰은 밀기 (홈 강사진 줄과 같은 장치 data-v="rail" · data-arr · data-drag) · 카드를 누르면 아래 그 칸(후기 · 다짐)으로 */
  function bestOf(p) {
    const rs = reviewsOf(p.id).filter((r) => r.best).map((r) => ({ k: "rv", id: r.id, name: r.name, rating: r.rating, text: r.text, src: r.imp ? impSrcTxt(r) : "" }));
    const pl = pledgesOf(p.id).filter((x) => x.best).map((x) => ({ k: "pl", id: x.id, name: x.nick, rating: 0, text: x.text }));
    return rs.concat(pl).slice(0, 20);
  }
  const railArr = (id, what) => '<span class="vd-best-arr"><button type="button" class="vd-best-ab prev" data-v="rail" data-r="' + id + '" data-d="-1" data-arr="' + id + '" aria-label="이전 ' + what + '">' + icon("chevLeft", "sm") + '</button><button type="button" class="vd-best-ab next" data-v="rail" data-r="' + id + '" data-d="1" data-arr="' + id + '" aria-label="다음 ' + what + '">' + icon("chevRight", "sm") + "</button></span>";
  function bestHtml(p) {
    const bs = bestOf(p); if (!bs.length) return "";
    return '<section class="vd-best" aria-label="베스트 후기"><div class="vd-best-h"><h2>베스트 후기</h2>' + railArr("vd-r-best", "후기") + "</div>" +
      '<div class="vd-best-rail" id="vd-r-best" data-drag>' + bs.map((x) => '<button type="button" class="vd-best-c' + (x.k === "pl" ? " is-pl" : "") + '" data-v="jump" data-to="vd-s-' + (x.k === "pl" ? "pledge" : "reviews") + '"><span class="vd-best-ch">' + (x.k === "pl" ? '<em class="vd-best-tag">다짐 한마디</em>' : '<span class="vd-stars sm">' + stars(x.rating) + "</span>") + "<b>" + esc(x.name) + '</b></span><span class="vd-best-t">' + esc(x.text) + "</span>" + (x.src ? '<small class="vd-best-src">' + esc(x.src) + "</small>" : "") + "</button>").join("") + "</div></section>";
  }
  /* ---------- 상세 상단 v7: 패스트캠퍼스 강의 페이지 구성 ----------
   * 맨 위 가로로 넓은 대표 배너 → 아래 왼쪽: 분류 · 제목 · 설명 · 강의 정보 박스 / 오른쪽: 가격 · 수강신청 카드 */
  function bannerArt(p) {
    if (p.banner) return '<span class="vd-bn vd-bn-img"><img src="' + esc(p.banner) + '" alt=""></span>';
    // 썸네일 테마 그림 (2026-12-09 · 카드와 같은 테마 · 신청 알약 대신 오른쪽 가격 카드가 있어서 알약은 없어요)
    const tk = tmKey(p);
    if (tk) {
      const T = TM_ART[tk], ph = phOf(p);
      return '<span class="vd-bn vd-bn-tm vd-tm-' + tk + '" style="' + tmSty(T) + '"><i class="vd-tm-sw" aria-hidden="true"></i>' + tmImgs(T, ["blur", "back", "a"]) +
        '<span class="vd-bn-txt"><span class="vd-tm-dt">' + tmPill(p) + "</span>" +
          (p.hook ? '<span class="vd-bn-hk">' + esc(p.hook) + "</span>" : "") +
          '<b class="vd-bn-t">' + artTitle(artLines(p)) + "</b>" +
          '<small class="vd-tm-ds">' + TM_NOTE + "</small>" +
          '<small class="vd-bn-c">' + esc(p.tagline || catLb(p)) + (p.creator ? " <em>" + esc(p.creator) + "</em>" : "") + "</small></span>" +
        '<span class="vd-bn-ph">' + (ph ? '<img src="' + esc(ph) + '" alt="">' : "") + "</span>" + tmImgs(T, ["front"]) + "</span>";
    }
    const c = p.color || ["#1c1c1e", ACC[0]], t = typeOf(p), lines = artLines(p);
    const lb = p.label || (p.status === "soon" ? "오픈 예정" : priceOf(p) === 0 ? "무료특강" : t === "ebook" ? "전자책" : t === "book" ? "종이책" : t === "live" ? "LIVE 클래스" : t === "offline" ? "오프라인 클래스" : "VOD클래스");
    const lbs = isEvent(p) ? fmtEvent(p.eventAt) : t === "ebook" ? (Number(p.pages) || 0) + "쪽 · " + (p.format || "PDF") : t === "book" ? shipFeeTxt(p) : accessTxt(p);
    const ph = phOf(p), cv = isBook(p) && p.cover ? '<span class="vd-bn-cv"><i class="vd-eb-pages" aria-hidden="true"></i><img ' + imgAttr(p.cover, "src") + ' alt="' + esc(p.title) + ' 표지"></span>' : "";
    return '<span class="vd-bn' + (cv ? " vd-bn-bk" : "") + '" style="--bg:' + esc(c[0] || "#1c1c1e") + ";--acc:" + esc(c[1] || ACC[0]) + '">' +
      '<i class="vd-bn-glow" aria-hidden="true"></i><i class="vd-bn-ring" aria-hidden="true"></i><i class="vd-bn-dots" aria-hidden="true"></i>' +
      (p.thumb ? '<img class="vd-bn-thumb" ' + imgAttr(p.thumb, "src") + ' alt="">' : "") +
      '<span class="vd-bn-txt"><span class="vd-bn-lb"><b>' + esc(lb) + "</b>" + esc(lbs || "") + "</span>" +
        (p.hook ? '<span class="vd-bn-hk">' + esc(p.hook) + "</span>" : "") +
        '<b class="vd-bn-t">' + artTitle(lines) + "</b>" +
        '<small class="vd-bn-c">' + esc(p.tagline || catLb(p)) + (p.creator ? " <em>" + esc(p.creator) + "</em>" : "") + "</small></span>" +
      (cv || (ph ? '<span class="vd-bn-ph"><i class="vd-bn-sw" aria-hidden="true"></i><img src="' + esc(ph) + '" alt=""></span>' : '<span class="vd-bn-ph"><i class="vd-bn-sw" aria-hidden="true"></i></span>')) +
      "</span>";
  }
  /* ---------- 강사 코멘트 (마스터 › 클래스 편집 › 4. 클래스 소개에서 고쳐요) ---------- */
  const CMT = {
    v1: "건기식 브랜드는 재고가 아니라 공급처와 서류에서 승부가 나요. 제가 뉴질랜드에서 직접 부딪히며 정리한 순서를 그대로 담았어요. 처음이어도 괜찮아요. 1강부터 따라오면 첫 공급처 연락까지는 무조건 해 보게 됩니다. 막히는 부분은 두잉고 강의실에서 1:1 코칭으로 물어보세요.",
    v2: "그림을 못 그려도 괜찮아요. AI로 내 캐릭터를 일관되게 만들고, 스티커 · 키링으로 실제 판매까지 가는 과정을 그대로 보여 드려요. 작게 만들어 보고 반응을 보는 게 제일 빠릅니다.",
    v3: "귤 하나로 시작해 월매출 2억까지 오면서 깨달은 건, 농산물은 ‘어디서 사 오느냐’와 ‘언제 파느냐’가 전부라는 거예요. 산지 계약부터 제철 캘린더, 포장 · 배송 클레임 줄이는 법까지 제가 쓰는 방법을 그대로 드려요.",
    v4: "블로그는 정석부터 비밀 노하우까지 순서대로 따라오면 달라져요. 15년 동안 직접 부딪히며 쌓은 시행착오를 한 달 과정으로 정리했어요. 키워드 하나, 제목 하나부터 같이 바꿔 봐요.",
    v5: "하루 1시간이면 충분해요. 주제 고르기부터 챗GPT 초안, 사람 냄새 나게 다듬는 법, 애드센스 · 체험단 연결까지 제가 매일 쓰는 루틴을 그대로 옮겼어요. 꾸준히 쓰는 습관만 만들면 수익은 따라와요.",
    v6: "현지에서 직접 고른 상품이 왜 잘 팔리는지, 마진은 어떻게 남기는지 숫자로 보여 드려요. 직구 판매가 처음이라면 이 강의로 첫 상품부터 정해 보세요.",
    v8: "산지직송은 상품보다 ‘누가 보내는지’가 먼저 보여야 팔려요. 이름 · 로고 · 패키지를 큰돈 들이지 않고 만드는 방법을 실제 브랜드 사례로 알려 드려요.",
    v9: "틱톡샵은 지금이 가장 쉬운 시기예요. 계정 세팅부터 첫 판매까지 제가 직접 해 본 순서로 준비하고 있어요. 오픈 알림을 신청해 두세요."
  };
  const cmtOf = (p) => (p && p.comment != null ? String(p.comment) : (p && CMT[p.id]) || "");
  /** 강사 코멘트 (강사 소개 칸 아래 · 2026-11-07 위 카드에서 옮김) */
  function cmtHtml(p) {
    const cm = cmtOf(p); if (!cm) return "";
    return '<div class="vd-cmt"><b>' + icon("message", "sm") + esc(p.creator || "강사") + " 코멘트</b><p>" + esc(cm) + "</p>" + (cm.length > 90 ? '<button type="button" class="vd-cmt-more" data-v="cmt-more">더보기</button>' : "") + "</div>";
  }
  /* ---------- 수강권 선택 상자 (상세 가격 카드 · 하단 옵션 창 · 같은 선택을 함께 써요) ---------- */
  const PSEL = {};
  /** 수강권 한 줄 (2027-01-02 대표님 요청: 실제 가격(총액)을 크게 · ‘월 OO원 · 180일 수강’을 바로 아래 작게) — 상세 가격 상자 · 하단 옵션 창 · 결제 화면이 같이 써요
   *  재수강이면 할인 전 가격(was)에 줄을 긋고 재수강 % · 아니면 정가(list) 대비 할인 % */
  function planRow(y, name, on, attr, sub) {
    const off = y.rb ? y.rb : y.list > y.sale ? Math.round((1 - y.sale / y.list) * 100) : 0, was = y.rb ? y.was : y.list > y.sale ? y.list : 0;
    return '<label class="vd-plan' + (on ? " on" : "") + '"><input type="radio" name="' + name + '" value="' + y.d + '"' + (attr ? " " + attr : "") + (on ? " checked" : "") + '><span class="vd-plan-t"><b>' + y.label + " 수강권</b>" + (y.d === 365 ? "<em>추천</em>" : "") +
      "<small>월 " + won(y.month) + " · " + (sub || y.d + "일 수강") + "</small></span><span class=\"vd-plan-p\">" + (was ? "<s>" + won(was) + "</s>" : "") + '<span class="vd-plan-mo">' + (off ? "<em>" + off + "%</em>" : "") + "<strong>" + won(y.sale) + "</strong></span></span></label>";
  }
  // 수강권 선택 상자에 쓰는 값 (예전 화면 · React 화면 같이 씀)
  function planView(p) {
    const m = me(), ps = plansFor(p, m && m.id), s = PSEL[p.id] || {}, sel = ps.find((x) => x.d === Number(s.d)) || ps.find((x) => x.d === 365) || ps[0], c = coachOf(p), on = !!(s.coach && c), rb = sel.rb || 0;
    return { m, ps, s, sel, c, on, rb };
  }
  function planBox(p, sfx) {
    const { m, ps, s, sel, c, on, rb } = planView(p);
    return '<div class="vd-plans" data-plans="' + esc(p.id) + '"><p class="vd-plans-h"><b>' + icx("ticket", "xs") + "수강권 선택" + (ebName(p) ? '<em class="vd-eb-tag">' + ebName(p) + "</em>" : "") + (rb ? '<em class="vd-rb-tag">재수강 ' + rb + "%</em>" : "") + "</b><small>" + (rb ? "수강 기간이 끝난 강의라 할인가로 다시 들어요" : "12개월이 한 달 가격이 가장 낮아요") + "</small></p>" +
      ps.map((y) => planRow(y, "vd-plan-" + sfx, y.d === sel.d, "data-plan")).join("") +
      (c ? '<label class="vd-addon' + (on ? " on" : "") + '"><input type="checkbox" value="1" data-plan-coach' + (on ? " checked" : "") + '><span class="vd-addon-t"><b>1:1 코칭권 ' + c.n + "회 함께 사기</b><small>" + c.days + "일 동안 강사에게 직접 질문 · 1회 " + won(c.per) + "</small></span><strong>+" + won(c.price) + "</strong></label>" : "") +
      '<div class="vd-plans-tot"><span>총 결제 예정 금액</span><strong data-plan-tot>' + won(sel.sale + (on ? c.price : 0)) + "</strong></div></div>";
  }
  function planSync(t) {
    const box = t.closest("[data-plans]"); if (!box) return;
    const pid = box.dataset.plans, p = product(pid); if (!p) return;
    const r = box.querySelector("[data-plan]:checked"), ck = box.querySelector("[data-plan-coach]");
    PSEL[pid] = { d: r ? Number(r.value) : (defPlan(p) || {}).d, coach: !!(ck && ck.checked) };
    const mm = me(), s = PSEL[pid], y = planFor(p, s.d, mm && mm.id), c = coachOf(p), tot = (y ? y.sale : 0) + (s.coach && c ? c.price : 0);
    document.querySelectorAll('[data-plans="' + pid + '"]').forEach((b) => {
      b.querySelectorAll("[data-plan]").forEach((x) => { x.checked = Number(x.value) === y.d; x.closest(".vd-plan").classList.toggle("on", x.checked); });
      const k = b.querySelector("[data-plan-coach]"); if (k) { k.checked = s.coach; k.closest(".vd-addon").classList.toggle("on", s.coach); }
      const tt = b.querySelector("[data-plan-tot]"); if (tt) tt.textContent = won(tot);
    });
    document.querySelectorAll('[data-co-link="' + pid + '"]').forEach((a) => { a.setAttribute("href", "#/vod/checkout/" + pid + "?plan=" + y.d + (s.coach && c ? "&coach=1" : "")); });
    // 위 가격 한눈에 · 휴대폰 아래 막대 가격도 고른 수강권으로 (2027-01-02 · React 는 다시 그려요)
    const hp = headPrice(p); if (hp) document.querySelectorAll('[data-hp="' + pid + '"]').forEach((el) => { el.outerHTML = hpHtml(p, hp); });
    document.querySelectorAll('[data-fbp="' + pid + '"]').forEach((el) => { el.innerHTML = fbarPIn(p, fbarView(p)); });
  }
  /** 상세 본문 ‘수강권 · 코칭’: 기간별 가격(월 가격 크게) · 1:1 코칭권 · TEA TIME · 재수강 할인 */
  function plansSec(p, sec) {
    const m = me(), ps = plansFor(p, m && m.id); if (!ps.length) return "";
    const c = coachOf(p), t = teaOf(p), rs = rebuySet(), dp = ps.find((y) => y.d === 365) || ps[0];
    const feats = [c ? ["message", "1:1 코칭권 " + c.n + "회", won(c.price), c.days + "일 동안 " + esc(p.creator) + " 강사에게 직접 질문하고 답을 받아요. 두잉고 강의실 ‘1:1 코칭 질문’에서 쓰면 1회씩 차감돼요. (1회 " + won(c.per) + ")"] : null,
      t ? ["coffee", "강사님과 TEA TIME " + t.min + "분", won(t.price), "수강생만 신청하는 1:1 만남이에요 (" + TEA_MODE[t.mode] + "). 희망 날짜 · 주제를 남기면 강사님이 일정을 확정해요."] : null,
      rs.on ? ["refresh", "재수강 " + rs.pct + "% 할인", "기간이 끝나면", "수강 기간이 끝난 뒤 다시 들을 때는 6개월 · 12개월 수강권을 " + rs.pct + "% 할인된 가격으로 결제해요. 진도 · 노트는 그대로 이어져요."] : null].filter(Boolean);
    return sec("plans", "수강권 · <span data-accent>1:1 코칭</span>", '<p class="vd-curri-sum">평생 소장 대신 필요한 기간만 골라서 더 합리적으로 들어요. 오래 볼수록 한 달 가격이 내려가요.</p>' +
      '<div class="vd-plg">' + ps.map((y) => '<div class="vd-plg-c' + (y.d === dp.d ? " rec" : "") + '">' + (y.d === dp.d ? "<em>추천</em>" : "") + "<small>" + y.label + " 수강권" + (y.rb ? " · 재수강 " + y.rb + "%" : "") + "</small><b>" + won(y.sale) + "</b><span>월 <strong>" + won(y.month) + "</strong>" + (y.rb ? " <s>" + won(y.was) + "</s>" : y.list > y.sale ? " <s>" + won(y.list) + "</s>" : "") + "</span></div>").join("") + "</div>" +
      (feats.length ? '<ul class="vd-plf">' + feats.map((f) => '<li><span class="vd-plf-ic">' + (f[0] === "coffee" ? icx("coffee", "sm") : icon(f[0], "sm")) + "</span><div><b>" + f[1] + " <em>" + f[2] + "</em></b><p>" + f[3] + "</p></div></li>").join("") + "</ul>" : "") +
      '<p class="vd-muted vd-plf-n">' + icon("alert", "xs") + "1:1 코칭권 · TEA TIME은 수강권이 있는 동안 상세 페이지 · 마이페이지에서 따로 살 수 있어요. 쿠폰은 수강권에만 적용돼요.</p>", "vd-pd-plans");
  }
  /* 상세페이지에서 받는 쿠폰 (마스터 › 전시 · 쿠폰 · 설정에서 ‘상세페이지에서 받기’를 켠 쿠폰 + 가입 쿠폰) */
  const cpAmt = (p) => (defPlan(p) || {}).sale || priceOf(p);
  const dlCoupons = (p) => (V().coupons || []).filter((c) => c.on !== false && (c.dl || c.auto === "signup") && (!c.endAt || c.endAt >= today()) && couponOff(c, p, cpAmt(p)) > 0);
  /** 책에 쓸 수 있는 가입 쿠폰 (2026-11-10 · 첫 책 1,000원 할인) — 로그인 전 상세 안내용 */
  const bookSignupCp = (p) => (V().coupons || []).find((c) => c && c.on !== false && c.auto === "signup" && (!c.endAt || c.endAt >= today()) && couponOff(c, p, priceOf(p)) > 0) || null;
  const hasCp = (mid, c) => ((V().memberCoupons || {})[mid] || []).some((x) => x.cid === c.id);
  /** 상세 쿠폰 받기 (cid 하나 또는 "all" = 아직 안 받은 쿠폰 모두) → 받은 장수 — 서버가 켜져 있으면 서버가 줘요 (예전 화면 · React 화면 같이 씀) */
  function cpGet(p, cid) {
    const m = me(); if (!m) return Promise.resolve(0);
    const list = cid === "all" ? dlCoupons(p).filter((c) => !hasCp(m.id, c)) : dlCoupons(p).filter((c) => c.id === cid);
    if (srvOn()) return list.reduce((pr, c) => pr.then((n) => payApi("claim", { cid: c.id }).then((r) => (r && r.ok ? n + 1 : n))), Promise.resolve(0)).then((n) => DB.remote.refresh().then(() => n));
    const got = list.filter((c) => issueCoupon(m.id, c)); save();
    return Promise.resolve(got.length);
  }
  // 쿠폰 줄 (2026-12-29 격차식: 신청 버튼 바로 아래 가운데 한 줄 + 회색 안내) — 누르면 쿠폰 받기 창 · 받은 뒤엔 이 줄만 바꿔 끼워요(outerHTML)
  function cpDlBtn(p, m) {
    if (!(priceOf(p) > 0) || p.status !== "on" || isBook(p) || (m && owns(m.id, p.id))) return "";
    const cs = dlCoupons(p), left = m ? cs.filter((c) => !hasCp(m.id, c)).length : cs.length;
    if (!cs.length) return "";
    return '<button type="button" class="vd-cpdl' + (left ? "" : " got") + '" data-v="cp-open" data-p="' + esc(p.id) + '"><span class="vd-cpdl-l"><i class="vd-sq vd-sq-red">' + icon(left ? "gift" : "check", "xs") + "</i>" + (left ? "<b>쿠폰 " + left + "장</b> · 지금 받고 결제할 때 쓰기" : "<b>받은 쿠폰 " + cs.length + "장</b> · 결제할 때 적용돼요") + icon("chevRight", "xs") + "</span><small>" + (left ? "받은 쿠폰은 결제 화면에서 골라 쓸 수 있어요" : "결제 1건에 쿠폰 1장 · 마이페이지 › 쿠폰에서 볼 수 있어요") + "</small></button>";
  }
  // 쿠폰 받기 창에 쓰는 값 (예전 화면 · React 화면 같이 씀)
  function cpView(p) {
    const m = me(), cs = dlCoupons(p), amt = cpAmt(p), left = m ? cs.filter((c) => !hasCp(m.id, c)) : [];
    return { m, cs, amt, left };
  }
  function cpModalBody(p) {
    const { m, cs, amt, left } = cpView(p);
    const big = (c) => (c.kind === "pct" ? c.value + "<small>%</small>" : Number(c.value) >= 10000 && Number(c.value) % 10000 === 0 ? Number(c.value) / 10000 + "<small>만 원</small>" : Number(c.value).toLocaleString() + "<small>원</small>");
    return '<div class="vd-modal-b vd-cpm"><p class="vd-cpm-lead">' + esc(p.title) + "<br><small>" + (plansOf(p).length ? "12개월 수강권 " : "") + won(amt) + " 기준 할인 금액이에요</small></p><ul>" + cs.map((c) => {
      const got = m && hasCp(m.id, c), off = couponOff(c, p, amt);
      return '<li class="vd-cpm-it' + (got ? " got" : "") + '"><div class="vd-cpm-l"><b>' + big(c) + '</b></div><div class="vd-cpm-r"><strong>' + esc(c.name) + "</strong><span>" + esc(couponCond(c)) + "</span><small>" + (c.auto === "signup" ? "가입하면 자동으로 드려요 · " : "") + (c.days ? "받은 날부터 " + c.days + "일 동안 사용" : c.endAt ? DB.date.fmtFull(c.endAt) + "까지" : "기한 없음") + '</small><em>이 클래스에 쓰면 -' + won(off) + "</em></div>" +
        (m ? (got ? '<span class="vd-cpm-b done">' + icon("check", "xs") + "받음</span>" : '<button type="button" class="vd-cpm-b" data-v="cp-get" data-c="' + esc(c.id) + '" data-p="' + esc(p.id) + '">' + icon("download", "xs") + "받기</button>") : "") + "</li>";
    }).join("") + "</ul>" +
      (m ? (left.length > 1 ? '<button type="button" class="vd-btn vd-btn-p vd-btn-xl vd-cpm-all" data-v="cp-get" data-c="all" data-p="' + esc(p.id) + '">쿠폰 ' + left.length + "장 모두 받기</button>" : left.length ? "" : '<p class="vd-cpm-done">' + icon("check", "sm") + "모든 쿠폰을 받았어요. 결제 화면에서 가장 많이 깎이는 쿠폰을 골라 쓸 수 있어요.</p>")
        : '<a class="vd-btn vd-btn-p vd-btn-xl vd-cpm-all" href="#/vod/login?next=' + encodeURIComponent("#/vod/p/" + p.id) + '">로그인하고 쿠폰 받기</a><p class="vd-cpm-note">아직 회원이 아니라면 가입만 해도 <b>5,000원 할인 쿠폰</b>을 바로 드려요 (30일 동안 사용).</p>') +
      '<p class="vd-cpm-note">쿠폰은 결제 1건에 1장만 쓸 수 있어요. 받은 쿠폰은 마이페이지 › 쿠폰에서 볼 수 있어요.</p></div>';
  }
  // 가격 카드에 쓰는 값 (예전 화면 · React 화면 같이 씀)
  function buyView(p) {
    const m = me(), own = m && owns(m.id, p.id), pr = priceOf(p), pct = pctOf(p), left = seatsLeft(p), isLiked = liked(m && m.id, p.id), pvs = previewsOf(p);
    const end = saleEndOf(p), cps = m && pr > 0 && p.status === "on" ? usableCoupons(m.id, p) : [], best = cps[0], mo = monthOf(p), eb = ebOf(p);
    const ps = plansOf(p), rb = !own && !!m && ps.length > 0 && p.status === "on" ? rebuyOf(m.id, p) : 0;
    return { m, own, pr, pct, left, isLiked, pvs, end, cps, best, mo, eb, ps, rb };
  }
  /* ---------- 2026-12-29 격차식 구매 칸 (대표님: ‘얼리버드는 없이 · 글꼴만 격차처럼 · 이런 식으로 깔끔하게’) ----------
   *  제목 크게 · 회색 부제(p.sub) · ✓ 줄(숫자 + 단위만 빨간 굵은 글씨) · 혜택 줄(둥근 네모 아이콘) · 검정 큰 신청 버튼 · 쿠폰 줄 · 카카오톡 문의 줄
   *  보여 주는 내용은 예전 그대로(가격 · 수강권 · 쿠폰 · 환불 · 문의 채널) — 없는 혜택 · 숫자를 만들어 넣지 않아요 · 예전 화면 · React 같은 모양 */
  const HI_NUM = /\d[\d,]*(?:\.\d+)?\s?(?:시간(?:\s?\d+분)?|분|강|개월|주|일|쪽|명|석|년|장|회|종|개)/g;
  /** 한눈에 보는 정보 한 줄 → [[글, 숫자면 1]] (‘총 7강 · 1시간 50분’ · ‘6개월 · 12개월 수강권’ · ‘정원 30명’) */
  function hiParts(t) {
    const s = String(t || ""), out = []; let i = 0;
    s.replace(HI_NUM, (x, at) => { if (at > i) out.push([s.slice(i, at), 0]); out.push([x, 1]); i = at + x.length; return x; });
    if (i < s.length) out.push([s.slice(i), 0]);
    return out;
  }
  /** 혜택 줄 [{ tone, ic, em, b, sm }] — 가격 칸에 있던 가입 쿠폰 · 수강권 쿠폰 안내를 격차식 ‘둥근 네모 아이콘 + 빨간 머리말 · 굵은 글 / 회색 설명’ 줄로 (내용은 예전 그대로) */
  //  (이름: 카드의 perksHtml · .vd-perk, 홈 분야 바로가기 .vd-tile 과 겹치지 않게 pcPerks · .vd-bnf · .vd-sq)
  function pcPerks(p) {
    const { m, own, pr, best, ps, rb } = buyView(p);
    if (p.status === "soon" || pr === 0 || own || rb) return [];
    // 가진 쿠폰이 있으면: 수강권 강의는 ‘결제 화면에서 적용’ 줄 · 그냥 가격이면 위 ‘쿠폰 적용가’ 줄(dl)로 끝
    if (best) return ps.length && p.status === "on" ? [{ tone: "red", ic: "gift", em: "쿠폰 혜택", b: "‘" + best.c.name + "’ 쿠폰", sm: "결제 화면에서 수강권에 적용돼요" }] : [];
    // 로그아웃: 이 강의에 쓸 수 있는 가입 쿠폰이 켜져 있을 때만 — 금액 · 기간은 쿠폰 설정 그대로(마스터에서 바꾸거나 끄면 따라가요 · 예전엔 ‘5,000원’ 글자 고정)
    const sc = m ? null : bookSignupCp(p);
    if (!sc) return [];
    if (isBook(p)) return [{ tone: "red", ic: "gift", em: "가입 혜택", b: "‘" + sc.name + "’ 쿠폰", sm: "가입하면 바로 받아요 · 쿠폰 적용가 " + won(priceOf(p) - couponOff(sc, p, priceOf(p))) }];
    const life = sc.days ? Number(sc.days) + "일 동안 쓸 수 있어요" : sc.endAt ? DB.date.fmtFull(sc.endAt) + "까지 쓸 수 있어요" : "";
    return [{ tone: "red", ic: "gift", em: "가입 혜택", b: (sc.kind === "pct" ? Number(sc.value) + "%" : won(sc.value)) + " 할인 쿠폰", sm: "가입하면 바로 받아요" + (life ? " · " + life : "") }];
  }
  const pcPerksHtml = (p) => { const ks = pcPerks(p); return ks.length ? '<div class="vd-bnf">' + ks.map((k) => '<div class="vd-bnf-i"><i class="vd-sq vd-sq-' + k.tone + '">' + icon(k.ic, "sm") + '</i><span class="vd-bnf-t"><b><em>' + esc(k.em) + "</em> · " + esc(k.b) + "</b><small>" + esc(k.sm) + "</small></span></div>").join("") + "</div>" : ""; };
  /** 문의 줄: 결제 전에 카카오톡 채널(머리 ‘문의하기’와 같은 곳)로 물어보기 — 이미 듣는 강의 · 오픈 예정은 빼요 */
  const askRow = (p) => { const m = me(); if ((m && owns(m.id, p.id)) || p.status === "soon") return ""; return '<a class="vd-ask" href="' + esc(opsKk().chat) + '" target="_blank" rel="noopener" data-kk-ops><i class="vd-sq vd-sq-kk">' + KAKAO + '</i><span class="vd-ask-t"><b>' + (priceOf(p) > 0 ? "결제" : "신청") + ' 전에 카카오톡으로 물어보세요</b><small>수강 · 결제 · 환불 궁금한 점을 바로 물어볼 수 있어요</small></span>' + icon("chevRight", "xs") + "</a>"; };
  /* ---------- 오른쪽 카드 위쪽 (2026-11-07 탈잉형): 뱃지 · 제목 · 별점 → 가격(제목 바로 아래) → 한눈에 보는 정보(아이콘 한 줄씩) ---------- */
  /** 위 가격 한눈에 — 예전 화면 · React 화면 같이
   *  수강권 강의 (2027-01-02 대표님 요청 · 패스트캠퍼스 상세처럼): 고른 수강권(처음엔 12개월 추천)의 ‘% · 월 OO원’을 크게 + ‘12개월 수강권 · 총액 ÷ 12개월’
   *   → 아래 줄 정가(줄긋기) · 할인 금액 · 실제로 내는 금액(슈퍼 얼리버드가 · 판매가 · 재수강가) — 수강권을 바꾸면 같이 바뀌어요 (PSEL · planSync · React 는 다시 그림) */
  function headPrice(p) {
    const m = me(), own = m && owns(m.id, p.id), pr = priceOf(p), pct = pctOf(p), mo = monthOf(p);
    if (own) return null;
    if (p.status === "soon") return { lab: "오픈 예정가", main: pr ? won(pr) : tbdOf(p) ? "오픈 때 공개" : "무료", note:p.openAt ? fmtOpen(p.openAt) + " · 알림 신청하면 오픈 할인을 알려 드려요" : "" };
    if (pr === 0) return { main: "무료", free: true };
    const ps = p.status === "on" ? plansFor(p, m && m.id) : [];
    if (ps.length) {
      const s = PSEL[p.id] || {}, y = ps.find((x) => x.d === Number(s.d)) || ps.find((x) => x.d === 365) || ps[0];
      const was = y.rb ? y.was : y.list > y.sale ? y.list : 0, off = y.rb ? y.rb : was ? Math.round((1 - y.sale / was) * 100) : 0, en = ebName(p);
      const rows = (was ? [["정가", won(was), "was"], [y.rb ? "재수강 할인" : "할인 금액", "−" + won(was - y.sale), "off"]] : []).concat([[y.rb ? "재수강가" : en ? en + "가" : "판매가", won(y.sale), "now"]]);
      return { pct: off, main: "월 " + won(y.month), note: y.label + " 수강권 " + won(y.sale) + "을 " + y.mo + "개월로 나눈 금액", rows };
    }
    return { was: pct ? won(p.price) : "", pct, lab: ebName(p) ? ebName(p) + "가" : "", main: won(pr), note: mo ? "12개월 할부 시 월 " + won(mo) : "" };
  }
  /** 위 가격 한눈에 HTML (pcHead · 수강권을 바꿀 때 planSync 가 다시 그려요 — React PcHead 와 같은 모양) */
  const hpHtml = (p, hp) => '<div class="vd-hp' + (hp.rows ? " vd-hp-ps" : "") + '" data-hp="' + esc(p.id) + '">' + (hp.was ? '<s class="vd-hp-was">' + hp.was + "</s>" : "") + '<div class="vd-hp-row">' + (hp.pct ? "<em>" + hp.pct + "%</em>" : "") + (hp.lab ? '<span class="vd-hp-lab">' + hp.lab + "</span>" : "") + "<strong" + (hp.free ? ' class="free"' : "") + ">" + hp.main + "</strong></div>" + (hp.note ? '<small class="vd-hp-note">' + esc(hp.note) + "</small>" : "") +
    (hp.rows ? '<dl class="vd-hp-dl">' + hp.rows.map((r) => '<div class="is-' + r[2] + '"><dt>' + esc(r[0]) + "</dt><dd>" + (r[2] === "was" ? "<s>" + r[1] + "</s>" : r[1]) + "</dd></div>").join("") + "</dl>" : "") + "</div>";
  /** 한눈에 보는 정보 [아이콘, 글, 강조] — 탈잉의 ‘VOD · 총 36강 · 6시간’ 줄처럼 */
  function headInfo(p) {
    const t = typeOf(p), lz = lessons(p), rows = [];
    if (t === "ebook") rows.push(["book", "전자책 · " + (Number(p.pages) || 0) + "쪽 · " + (p.format || "PDF")], ["download", "결제하면 바로 내려받기 · 평생 소장"]);
    else if (t === "book") rows.push(["book", "종이책" + (Number(p.pages) ? " · " + Number(p.pages) + "쪽" : "") + " · " + (p.author || p.creator || "저자")], ["truck", "결제 후 " + (Number(shipSet().outDays) || 2) + "일 안에 출고 · " + shipFeeTxt(p)]);
    else if (isEvent(p)) rows.push(["calendar", fmtEvent(p.eventAt, true) || "일정은 곧 안내해요"], t === "offline" ? ["mapPin", p.place || "장소는 신청 후 안내해요"] : ["video", viaOf(p) + " · " + durTxt(Number(p.eventMin) || totalMin(p))], ["users", p.seats ? "정원 " + p.seats + "명 · 잔여 " + seatsLeft(p) + "석" : "정원 제한 없음"]);
    else rows.push(["monitorPlay", "VOD · 총 " + lz.length + "강" + durSuf(totalMin(p))], ["calendar", accessTxt(p)], ["smartphone", "PC · 모바일 · 태블릿에서 수강"], ["file", lz.some((l) => (l.files || []).length) ? "강의 노트 · 첨부 자료 제공" : "강의 노트 제공"]);
    if (dgOpen(p)) rows.push(["sparkles", "구매하면 " + (p.creator || "강사") + " 강사 두잉고 강의실이 열려요", 1]);
    return rows;
  }
  // 카드 위쪽에 쓰는 값 (예전 화면 · React 화면 같이)
  function headView(p) {
    const m = me(), own = m && owns(m.id, p.id), rt = ratingOf(p.id), lk = likersOf(p), hp = headPrice(p), pr = priceOf(p), end = saleEndOf(p), eb = ebName(p);
    const rb = !own && !!m && plansOf(p).length > 0 && p.status === "on" ? rebuyOf(m.id, p) : 0;
    // 얼리버드 단계 (2026-12-29 · 2027-01-01 격차식): 판매 중 · 아직 안 산 · 재수강 할인이 아닌 회원 — 단계 상자 안에 큰 카운트다운이 있어서 아래 한 줄 시계는 빼요
    const trs = tierLive(p, m, own, rb) ? tierRows(p) : [], tb = trs.length ? tierView(p, trs) : null, cdOn = !!end && !own && p.status !== "soon" && pr > 0 && !rb && !tb;
    // rows [아이콘, 글, 두잉고 줄, 글 조각] — 글 조각: 숫자 + 단위만 빨간 굵은 글씨 (2026-12-29 · 날짜 · 장소 · 배송 줄과 두잉고 줄은 그대로)
    const plain = (r) => r[2] || r[0] === "truck" || r[0] === "mapPin" || (r[0] === "calendar" && isEvent(p));
    return { m, own, rt, lk, hp, end, eb, cdOn, tb, bs: badgesOf(p), rows: headInfo(p).map((r) => [r[0], r[1], r[2] || 0, plain(r) ? [[r[1], 0]] : hiParts(r[1])]) };
  }
  /* ---------- 상세 얼리버드 단계 (2026-12-29 · 2027-01-01 다시 · 격차 상세처럼 · 2027-01-02 슈퍼 얼리버드 · 얼리버드 두 단계) ----------
   *  ‘얼리버드 마감 · 1월 28일 (목)’ + 큰 검정 카운트다운(일 · 시간 · 분 · 초) → ‘M월 D일부터 가격이 올라요’
   *  → 단계 표(끝난 단계 줄긋기 · 마감 / 지금 신청 중 / 다음 단계 / 정상가 — 단계마다 수강권별 실제 가격 + 월 금액)
   *  예전 화면 · React(TierBox) 가 이 값을 같이 써요 — 휴대폰 아래 막대에도 ‘얼리버드 마감까지’ 줄 */
  /** 얼리버드 단계를 보여 줄지: 판매 중 · 유료 · 아직 안 산 · 재수강 할인 아님 · 무료 LIVE 얼리버드 아님 */
  const tierLive = (p, m, own, rb) => !own && p.status === "on" && priceOf(p) > 0 && !rb && !ebOf(p) && !!tierOf(p);
  const tierCls = (r) => (r.on ? "on" : r.past ? "past" : r.k === "reg" ? "reg" : "next");
  /** 남은 시간 [일, 시, 분, 초] — 0 아래로 내려가지 않아요 */
  const tierLeft = (end) => cdLeft(new Date(end).getTime());
  const TIER_UNITS = ["일", "시간", "분", "초"];
  const tierCdHtml = (end) => tierLeft(end).map((n, k) => "<span><b>" + (k ? String(n).padStart(2, "0") : n) + "</b><small>" + TIER_UNITS[k] + "</small></span>").join("");
  /*  선착순 수량 단계 (2027-01-01 · 와디즈식 ‘선착순 N명’): 날짜 없이 수량만 → 머리 ‘슈퍼 얼리버드 선착순 · 20명 한정’ · 카운트다운 대신 ‘남은 자리 2 / 20’ 막대
   *  · ‘남은 2자리가 다 팔리면 가격이 올라요’ / 날짜 + 수량 → 날짜 상자 그대로 + 남은 자리 막대 + ‘남은 N자리가 먼저 팔리면 그때 바로 올라요’
   *  남은 자리 = 수량 − (이 사이트 결제 완료 + 마스터가 적은 ‘다른 곳에서 실제로 판 수량’) — 날짜만 있는 단계는 예전 모양 그대로 */
  //  2027-01-02 대표님 요청 (‘혜택 83,000원’ 같은 금액이 헷갈려서): 혜택 막대 · 최대 혜택 줄은 빼고, 단계마다 수강권별 실제 가격 + 월 금액
  //   ‘슈퍼 얼리버드 [지금 신청 중] ~ 1월 28일 · 선착순 50명’ → 6개월 수강권 324,000원 · 월 54,000원 | 12개월 수강권 407,000원 · 월 34,000원 → … → 정상가
  //   아래로 ‘1월 29일부터 가격이 올라요’ (수량 단계면 ‘남은 N자리가 다 팔리면 가격이 올라요’)
  function tierView(p, trs) {
    const ts = tierSum(p); if (!ts) return null;
    const c = trs.find((r) => r.on) || {}, dday = (d) => ebDayTxt(d).replace(/\(.\)$/, "");
    return {
      name: ts.cur.name, day: ts.end ? ebDayTxt(ts.end).replace("(", " (") : "", end: ts.end ? tierEnd(ts.end) : "", qty: c.qty || 0, left: c.qty ? c.left : null,
      up: ts.next ? { from: ts.from ? dday(ts.from) : "" } : null,
      rows: trs.map((r) => ({ k: r.k, cls: tierCls(r), name: r.name, st: r.on ? "지금 신청 중" : r.past ? "마감" : "",
        sub: r.k === "reg" ? (r.from ? dday(r.from) + "부터" : "얼리버드가 끝나면") : [r.end ? "~ " + dday(r.end) : "", r.qty ? "선착순 " + r.qty + "명" : ""].filter(Boolean).join(" · "),
        ps: (r.ps && r.ps.length ? r.ps : [{ d: 0, label: "", sale: r.price, month: 0 }]).map((y) => ({ d: y.d, label: y.label ? y.label + " 수강권" : "", sale: won(y.sale), month: y.month ? "월 " + won(y.month) : "" })) }))
    };
  }
  /** 남은 자리 줄: ‘남은 자리 2 / 20’ + 팔린 만큼 찬 막대 (수량 단계만) */
  const tierSeatPct = (tb) => Math.min(100, Math.round((tb.qty - tb.left) / tb.qty * 100));
  const tierSeatHtml = (tb) => '<div class="vd-tier-seat"><p><span>남은 자리</span><b>' + tb.left + "</b><small>/ " + tb.qty + '</small></p><i aria-hidden="true"><u style="width:' + tierSeatPct(tb) + '%"></u></i></div>';
  function tierBox(tb) {
    return '<div class="vd-tier" id="vd-tier"><div class="vd-tier-h"><b>' + esc(tb.name) + (tb.end ? " 마감</b><span>" + esc(tb.day) : " 선착순</b><span>" + tb.qty + "명 한정") + "</span></div>" +
      (tb.end ? '<div class="vd-tier-cd" data-cdbox="' + esc(tb.end) + '" role="timer" aria-label="' + esc(tb.name) + ' 마감까지 남은 시간">' + tierCdHtml(tb.end) + "</div>" : "") + (tb.qty ? tierSeatHtml(tb) : "") +
      (tb.up ? '<p class="vd-tier-drop">' + (tb.up.from ? "<b>" + esc(tb.up.from) + "부터</b> 가격이 올라요" + (tb.qty ? "<small>남은 " + tb.left + "자리가 먼저 팔리면 그때 바로 올라요</small>" : "")
        : "남은 <b>" + tb.left + "자리</b>가 다 팔리면 가격이 올라요") + "</p>" : "") +
      '<ol class="vd-tier-l vd-tier-l2">' + tb.rows.map((r) => '<li class="' + r.cls + '"><div class="vd-tier-n">' + (r.cls === "past" ? "<s>" + esc(r.name) + "</s>" : "<b>" + esc(r.name) + "</b>") + (r.st ? "<em>" + esc(r.st) + "</em>" : "") + (r.sub ? "<small>" + esc(r.sub) + "</small>" : "") + "</div>" +
        '<div class="vd-tier-ps">' + r.ps.map((y) => '<p class="vd-tier-p">' + (y.label ? "<small>" + esc(y.label) + "</small>" : "") + "<strong>" + esc(y.sale) + "</strong>" + (y.month ? "<span>" + esc(y.month) + "</span>" : "") + "</p>").join("") + "</div></li>").join("") + "</ol></div>";
  }
  /** 후기 + 다짐 한마디 수 (‘다짐 · 후기’ 탭 · 제목 아래 줄) */
  const rvPlN = (p) => reviewsOf(p.id).length + pledgesOf(p.id).length;
  // 제목 아래 줄 (2026-11-08): ♥ 찜 수 | 다짐 · 후기 N(누르면 그 칸으로) — 수강생 · 판매 수와 찜한 사람 얼굴은 보여 주지 않아요 (막 시작한 스토어라 ‘수강생 0명’ 이 망설이게 해서) · 별점은 ‘다짐 · 후기’ 칸에
  function pcHead(p) {
    const { hp, end, eb, cdOn, tb, bs, rows } = headView(p), nt = rvPlN(p), lc = likeCount(p);
    // 0 인 숫자는 보여 주지 않아요 (찜 0 · 다짐 · 후기 0) — 둘 다 0 이면 이 줄이 없어요
    // 2026-12-29 격차식: 제목 · 회색 부제(p.sub) · ✓ 줄 · 찜 · 후기 줄을 한 덩어리(.vd-pc-hd)로 묶고 아래에 얇은 선 → 가격
    return pcTag(p, bs) + '<div class="vd-pc-hd"><h1 class="vd-pdt-h1">' + esc(p.title) + "</h1>" + (p.sub ? '<p class="vd-pc-lead">' + esc(p.sub) + "</p>" : "") +
      '<ul class="vd-hi">' + rows.map((r) => "<li" + (r[2] ? ' class="dg"' : "") + ">" + icon(r[2] ? r[0] : "check", "sm") + "<span>" + r[3].map((x) => (x[1] ? "<b>" + esc(x[0]) + "</b>" : esc(x[0]))).join("") + "</span></li>").join("") + "</ul>" +
      (lc || nt ? '<div class="vd-pdt-rate">' + (lc ? "<span>" + icon("heart", "xs") + lc + "</span>" : "") + (nt ? (lc ? "<i></i>" : "") + '<button type="button" data-v="jump" data-to="vd-s-reviews">' + icon("message", "xs") + (isBook(p) ? "다짐 · 독자 후기" : "다짐 · 후기") + " <b>" + nt + "</b>" + icon("chevRight", "xs") + "</button>" : "") + "</div>" : "") + "</div>" +
      (hp ? hpHtml(p, hp) : "") +
      (tb ? tierBox(tb) : cdOn ? '<div class="vd-cd' + (eb ? " vd-cd-eb" : "") + '">' + icon("clock", "xs") + "<span>" + (eb ? eb + " 마감까지" : "할인 마감까지") + '</span><b data-cd="' + esc(end) + '">' + cdTxt(end) + "</b><span>남음</span></div>" : "") +
      freshBand(p) +
      (p.fromFree ? '<a class="vd-pdt-free" href="#/free/' + esc(p.fromFree) + '">' + icon("sparkles", "sm") + "<span><b>신청자 전용 선물 자료 · 사전 질문</b>은 무료강의 안내 페이지에서 받아요</span>" + icon("chevRight", "xs") + "</a>" : "");
  }
  function buyCard(p) {
    const { m, own, pr, left, isLiked, pvs, best, ps, rb } = buyView(p);
    // 가격 자세히: 무료 · 오픈 예정은 위 가격으로 끝 · 수강 중이면 남은 기간 · 재수강 · 수강권 고르기 · 그냥 가격이면 쿠폰 적용가만
    // 가입 쿠폰 · 수강권 쿠폰 안내는 2026-12-29부터 혜택 줄(pcPerksHtml · 같은 자리: 수강권 아래 · 신청 버튼 위) · 쿠폰 받기 줄은 신청 버튼 아래 · 그 아래 카카오톡 문의 줄
    const price = p.status === "soon" || pr === 0 ? ""
      : own && ps.length ? ownBox(p, m)
      : rb ? '<p class="vd-pc-exp vd-rb-note">' + icon("refresh", "xs") + "<span>" + DB.date.fmtFull(DB.date.toStr(new Date(accessEnd(m.id, p.id)))) + "에 수강 기간이 끝났어요. <b>재수강 " + rb + "% 할인</b>이 자동으로 적용돼요 · 진도 · 노트는 그대로 이어져요.</span></p>" + planBox(p, "a") + '<p class="vd-buy-cp vd-rb-cp">재수강 할인은 쿠폰과 함께 쓸 수 없어요 (포인트는 쓸 수 있어요)</p>'
      : ps.length && p.status === "on" ? planBox(p, "a")
      : own ? "" : best ? '<dl class="vd-pc-rows"><div><dt>쿠폰 적용가</dt><dd><b>' + won(pr - best.off) + "</b></dd></div></dl>" : "";
    return '<div class="vd-pc vd-pc8' + (ps.length ? " vd-pc-plans" : "") + '" id="vd-pdt-info">' + pcHead(p) + flNote(p) + price + pcPerksHtml(p) +
      (isEvent(p) && left != null ? '<div class="vd-seat"><div><span>신청 현황</span><b>' + (p.seats - left) + " / " + p.seats + "명</b></div><i><u style=\"width:" + Math.round((p.seats - left) / p.seats * 100) + '%"></u></i>' + (left && left <= 5 ? "<small>마감까지 " + left + "자리 남았어요</small>" : "") + "</div>" : "") +
      plNudge(p) +
      '<div class="vd-pc-btns">' + ctaHtml(p, ctaOf(p, m), "vd-btn-xl") + (own ? addonBtns(p, m) : "") + (pvs.length && !own ? '<button type="button" class="vd-btn vd-btn-o vd-btn-xl" data-v="pv-open" data-p="' + esc(p.id) + '" data-l="' + esc(pvs[0].id) + '">' + icon("play", "sm") + "무료 미리보기 " + pvs.length + "개</button>" : "") + "</div>" +
      cpDlBtn(p, m) + askRow(p) +
      '<div class="vd-pc-sub"><button type="button" class="vd-pc-like' + (isLiked ? " on" : "") + '" data-v="like" data-id="' + esc(p.id) + '">' + icon("heart", "sm") + "찜" + (likeNum(likeCount(p)) ? " " + likeNum(likeCount(p)) : "") + '</button><button type="button" class="vd-pc-like" data-v="share" data-id="' + esc(p.id) + '">' + icon("share", "sm") + "공유하기</button></div>" +
      '<p class="vd-buy-note">' + icon("shieldCheck", "xs") + (refundKey(p) === "vod" ? "결제 후 " + rfSet().days + "일 이내 · 강의를 듣기 전이면 100% 환불" : refundKey(p) === "ebook" ? "내려받기 전 7일 이내 전액 환불" : refundKey(p) === "book" ? "보내기 전이면 바로 취소 · 받은 날부터 7일 안 반품" : refundKey(p) === "event" ? "강의 3일 전까지 전액 환불" : "무료 강의 · 신청 즉시 수강") + ' <button type="button" class="vd-link" data-v="jump" data-to="vd-s-refund">환불 규정</button></p></div>';
  }
  /** 이미 수강 중일 때 가격 자리: 남은 기간 · 진도 · 남은 코칭 */
  // 수강 중 상자에 쓰는 값 (예전 화면 · React 화면 같이 씀)
  function ownView(p, m) {
    const e = accessEnd(m.id, p.id), dl = daysLeft(m.id, p.id), c = coachOf(p), cl = c ? coachLeft(m.id, p.iid) : 0, tz = teaOf(p) ? teasOf(m.id, p.iid).filter((o) => (o.tea || {}).st === "ok" || (o.tea || {}).st === "req") : [];
    return { e, dl, c, cl, tz, test: testOnly(m.id, p.id) };
  }
  function ownBox(p, m) {
    const { e, dl, c, cl, tz, test } = ownView(p, m);
    // 테스트 계정으로 연 강의: 기간 대신 ‘결제 없이 열린 강의’ (2027-01-01)
    if (test) return '<div class="vd-pc-own"><span class="vd-tag vd-tag-blue">테스트 계정</span><b>결제 없이 열린 강의</b></div><dl class="vd-pc-rows"><div><dt>진도율</dt><dd><b>' + pctDone(m.id, p.id) + "%</b></dd></div></dl>";
    return '<div class="vd-pc-own"><span class="vd-tag vd-tag-blue">수강 중</span><b>' + (e === Infinity ? "기간 제한 없음" : DB.date.fmtFull(DB.date.toStr(new Date(e))) + "까지") + "</b>" + (e !== Infinity ? "<small>D-" + Math.max(0, dl) + "</small>" : "") + "</div>" +
      '<dl class="vd-pc-rows"><div><dt>진도율</dt><dd><b>' + pctDone(m.id, p.id) + "%</b></dd></div>" + (c ? "<div><dt>1:1 코칭권</dt><dd>" + (cl ? "남은 <b>" + cl + "회</b>" : "없음") + "</dd></div>" : "") + (tz.length ? "<div><dt>TEA TIME</dt><dd>" + esc(TEA_ST[(tz[0].tea || {}).st || "req"][0]) + "</dd></div>" : "") + "</dl>";
  }
  /** 수강 중: 연장권 · 코칭권 · TEA TIME 버튼 */
  function addonBtns(p, m) {
    if (testOnly(m.id, p.id)) return ""; // 테스트 계정으로 연 강의는 코칭권 · TEA TIME을 사지 않아요
    const c = coachOf(p), t = teaOf(p), ext = canExtend(m.id, p.id) ? extendOf(p) : null;
    return (ext ? '<a class="vd-btn vd-btn-o vd-btn-xl" href="#/vod/checkout/' + esc(p.id) + '?item=extend">' + icon("refresh", "sm") + "1년 연장권 " + won(ext.sale) + "</a>" : "") +
      (c || t ? '<div class="vd-pc-add">' + (c ? '<a href="#/vod/checkout/' + esc(p.id) + '?item=coach">' + icon("message", "sm") + "<span><b>1:1 코칭권</b><small>" + c.n + "회 · " + won(c.price) + "</small></span></a>" : "") + (t ? '<a href="#/vod/checkout/' + esc(p.id) + '?item=tea">' + icx("coffee", "sm") + "<span><b>TEA TIME 신청</b><small>" + t.min + "분 · " + won(t.price) + "</small></span></a>" : "") + "</div>" : "");
  }

  /* ---------- 로그인 · 회원가입 (패스트캠퍼스 로그인 화면 구성) ---------- */
  const pwField = (name, ac, ph) => '<span class="vd-pw"><input name="' + name + '" type="password" autocomplete="' + ac + '" maxlength="40" placeholder="' + ph + '"><button type="button" data-v="pw-eye" aria-label="비밀번호 보기">' + icon("eye", "sm") + "</button></span>";
  /* 로그인 카드 위 탭 [두잉고 | 두고클래스] — 누르면 페이지를 옮기지 않고 그 자리에서 카드 내용만 바꿔요 (주소는 ?tab=dg 로 기억) */
  const svcTabsHtml = (dg, page) => '<div class="lg-svc" role="tablist" aria-label="로그인할 곳 고르기"><a role="tab" class="lg-svc-dg' + (dg ? " on" : "") + '" href="#/vod/' + page + '?tab=dg" data-v="svc" data-k="dg" aria-selected="' + dg + '"><b>두잉고</b><small>기수 수강생 · 강사 강의실</small></a><a role="tab" class="lg-svc-vod' + (dg ? "" : " on") + '" href="#/vod/' + page + '" data-v="svc" data-k="vod" aria-selected="' + !dg + '"><b>두고클래스</b><small>VOD 구매 회원 · 이메일 로그인</small></a></div>';
  /** ‘두잉고’ 탭 내용: 강사 고르기 → 이름 · 뒷자리 (로그인은 두잉고 화면과 같은 app.js 의 DG_LOGIN 으로) */
  function dgPaneHtml() {
    const L = window.DG_LOGIN;
    if (!L) return '<p class="vd-dgl-lead">두잉고 로그인을 불러오지 못했어요. <a href="#/login">두잉고 로그인 화면</a>에서 로그인해 주세요.</p>';
    const list = L.list(), ins = list.find((x) => x.id === L.pick());
    const av = (x) => '<span class="vd-dgl-av' + (x.photo ? " ph" : "") + '">' + (x.photo ? '<img src="' + esc(x.photo) + '" alt="" decoding="async">' : esc(String(x.name || "?").slice(0, 1))) + "</span>";
    return '<div class="vd-dgl-logo">' + (window.doinggoB ? window.doinggoB("black", "vd-dg-logo") : "<b>두잉고</b>") + "</div>" +
      "<h1>두잉고 강의실<br>로그인</h1>" +
      '<p class="vd-dgl-lead">기수 수강생은 수강 신청할 때 적은 <b>이름 · 전화번호 뒷자리</b>로 들어가요.</p>' +
      (ins
        ? '<div class="vd-dgl-picked">' + av(ins) + '<span class="vd-dgl-t"><small>수강 중인 강의</small><b>' + esc(ins.name) + "</b>" + (ins.title ? "<em>" + esc(ins.title) + "</em>" : "") + '</span><button type="button" class="vd-tl-btn" data-v="dgl-change">변경</button></div>' +
          '<form class="vd-form" data-vd-dgl="' + esc(ins.id) + '" novalidate>' +
            '<label>이름<input name="name" autocomplete="name" maxlength="20" placeholder="예: 홍길동"></label>' +
            '<label>전화번호 뒷자리<span class="vd-pw"><input name="phone4" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="숫자 4자리"><button type="button" data-v="pw-eye" aria-label="번호 보기">' + icon("eye", "sm") + "</button></span></label>" +
            '<p class="vd-err" id="vd-dgl-err" role="alert"></p><button class="vd-btn vd-btn-p vd-btn-xl" type="submit">두잉고 강의실 로그인</button></form>'
        : '<p class="vd-dgl-q">어떤 강사님의 강의를 듣고 계신가요?</p><div class="vd-dgl-list">' + list.map((x) => '<button type="button" class="vd-dgl-ins" data-v="dgl-pick" data-id="' + esc(x.id) + '">' + av(x) + '<span class="vd-dgl-t"><b>' + esc(x.name) + "</b>" + (x.field ? "<small>" + esc(x.field) + "</small>" : "") + "</span>" + icon("chevRight", "sm") + "</button>").join("") + "</div>") +
      '<p class="vd-dgl-foot">' + icon("alert", "xs") + "<span>두고클래스(VOD) 회원 계정과는 따로예요. DOOGO CLASS에서 VOD를 샀다면 위 <b>‘두고클래스’</b> 탭에서 로그인해 주세요.</span></p>";
  }
  function dglPaint(focus) {
    const p = document.querySelector('.vd-svc-pane[data-pane="dg"]'); if (!p) return;
    p.innerHTML = dgPaneHtml();
    const n = focus && p.querySelector("[data-vd-dgl] input[name=name]"); if (n) n.focus({ preventScroll: true });
  }
  function svcSwitch(k) {
    const card = document.querySelector(".vd-auth-card[data-svc]"); if (!card) return;
    const dg = k === "dg", page = route().path[0] === "signup" ? "signup" : "login";
    card.dataset.svc = dg ? "dg" : "vod";
    card.querySelectorAll(".lg-svc [data-k]").forEach((a) => { const on = a.dataset.k === card.dataset.svc; a.classList.toggle("on", on); a.setAttribute("aria-selected", String(on)); });
    card.querySelectorAll(".vd-svc-pane").forEach((x) => { x.hidden = x.dataset.pane !== card.dataset.svc; });
    const qs = new URLSearchParams(route().qs.toString()); if (dg) qs.set("tab", "dg"); else qs.delete("tab");
    ROUTE.replace("#/vod/" + page + (qs.toString() ? "?" + qs.toString() : ""));
    if (dg) dglPaint(false); else tsMount(card);
  }
  function doDgLogin(f) {
    const L = window.DG_LOGIN, err = f.querySelector("#vd-dgl-err"), b = f.querySelector("button[type=submit]");
    if (!L) return;
    if (b) b.disabled = true;
    L.login(f.dataset.vdDgl, f.elements.namedItem("name").value, f.elements.namedItem("phone4").value).then((r) => {
      if (b) b.disabled = false;
      if (r && r.ok) return;
      if (err) { if (r && r.html) err.innerHTML = r.msg; else err.textContent = (r && r.msg) || "로그인하지 못했어요."; }
      const fe = r && r.field && f.elements.namedItem(r.field); if (fe) fe.focus();
    });
  }
  /* 2027-01-02 실사 리브랜딩: 로그인 · 가입 화면 왼쪽(휴대폰은 위) 실제 사람 사진 칸 — 여러 직업의 현직자 단체 사진(직접 만든 사진 · 글자 없음)
   *  React AuthPage.jsx 도 같은 authVisInner 를 그대로 넣어요 (예전 · React 같은 모양) */
  const AUTH_VIS = { ph: "assets/vod/real/auth-group.webp", pts: ["현직 전문가가 직접 알려 줘요", "직업 · 기술 · 실무 클래스를 한곳에서", "PC · 휴대폰 어디서나 이어 보기"] };
  function authVisInner() { // 함수 선언(끌어올림): window.VOD 가 이 줄보다 먼저 만들어져요
    return '<img src="' + AUTH_VIS.ph + '" alt="" width="880" height="1100" decoding="async" draggable="false">' +
      '<div class="vd-auth-vis-t"><small>DOOGO CLASS</small><b>누군가의 경험이,<br>당신의 <em>새로운 시작</em>이 됩니다.</b><ul>' + AUTH_VIS.pts.map((x) => "<li>" + icon("check", "xs") + x + "</li>").join("") + "</ul></div>";
  }
  function pageAuth(signup) {
    const q = route().qs, ret = q.get("next") || "", nx = ret ? "?next=" + encodeURIComponent(ret) : "", toDg = ret === "#/vod/dg", dgTab = q.get("tab") === "dg";
    if (!signup && toDg && me() && !dgTab) return pageDg();
    return shell("", '<div class="vd-auth has-vis"><aside class="vd-auth-vis" aria-hidden="true">' + authVisInner() + '</aside><div class="vd-auth-card" data-svc="' + (dgTab ? "dg" : "vod") + '">' + svcTabsHtml(dgTab, signup ? "signup" : "login") +
      '<div class="vd-svc-pane" data-pane="dg"' + (dgTab ? "" : " hidden") + ">" + (dgTab ? dgPaneHtml() : "") + "</div>" +
      '<div class="vd-svc-pane" data-pane="vod"' + (dgTab ? " hidden" : "") + ">" + logoImg +
      (toDg ? '<div class="vd-auth-dg"><span class="vd-dg-ic">' + (window.doinggoB ? window.doinggoB("black", "vd-dg-logo") : "두잉고") + "</span><div><b>로그인하면 두잉고 VOD 강의실로 바로 들어가요</b><small>DOOGO CLASS에서 VOD를 살 때 가입한 이메일 · 비밀번호(또는 카카오)로 로그인해 주세요. 두잉고 기수 수강생은 왼쪽 ‘두잉고’ 탭이에요.</small></div></div>" : "") +
      "<h1>" + (signup ? "새로운 배움의 시작,<br>DOOGO CLASS 회원가입" : "세상의 모든 직업,<br>배움이 되다.") + "</h1>" +
      '<button type="button" class="vd-kakao" data-v="kakao">' + KAKAO + "카카오로 1초 만에 " + (signup ? "가입하기" : "시작하기") + "</button>" +
      '<div class="vd-or"><span>또는 이메일로 ' + (signup ? "가입" : "로그인") + "</span></div>" +
      '<form class="vd-form" data-vd-auth="' + (signup ? "signup" : "login") + '" data-next="' + esc(ret) + '" novalidate>' +
        (signup ? '<label>이름<input name="name" autocomplete="name" maxlength="20" placeholder="이름을 입력해 주세요"></label>' : "") +
        '<label>이메일<input name="email" type="email" autocomplete="email" maxlength="80" placeholder="example@doogoclass.com"></label>' +
        (signup ? '<label>휴대폰 번호<input name="phone" type="tel" inputmode="tel" maxlength="20" placeholder="010-0000-0000"></label>' : "") +
        "<label>비밀번호" + pwField("pw", signup ? "new-password" : "current-password", signup ? "영문 · 숫자 섞어 8자 이상" : "비밀번호를 입력해 주세요") + "</label>" +
        (signup ? "<label>비밀번호 확인" + pwField("pw2", "new-password", "비밀번호를 한 번 더 입력해 주세요") + '</label><div class="vd-agrees"><label class="vd-agree vd-agree-all"><input type="checkbox" data-v="agree-all"><span>전체 동의</span></label><label class="vd-agree"><input type="checkbox" name="agree"><span>(필수) 만 14세 이상이며, 이용약관 · 개인정보 수집 · 이용에 동의해요</span></label><label class="vd-agree"><input type="checkbox" name="mkt"><span>(선택) 할인 · 새 클래스 소식 받기 (문자 · 이메일 · 카카오톡)</span></label></div>' : '<div class="vd-find"><button type="button" class="vd-tl-btn" data-v="pw-find">비밀번호 찾기</button></div>') +
        '<div class="vd-ts" data-ts></div><p class="vd-err" id="vd-auth-err" role="alert"></p><button class="vd-btn vd-btn-p vd-btn-xl" type="submit" disabled>' + (signup ? "가입하기" : "로그인") + "</button></form>" +
      (signup ? '<p class="vd-auth-alt">이미 회원이신가요? <a href="#/vod/login' + nx + '">로그인</a></p>' : '<a class="vd-btn vd-btn-line vd-btn-xl" href="#/vod/signup' + nx + '">이메일로 회원가입</a>' + (V().settings.demoLogin === false ? "" : '<p class="vd-auth-demo">체험 계정 · vod@gmail.com / vod</p>') + '') +
      (signup ? '<p class="vd-auth-gift"><span class="vd-ag-ic">' + icon("gift", "sm") + '</span><span class="vd-ag-t"><b>가입하면 5,000원 할인 쿠폰을 바로 드려요</b><small>가입일부터 30일 동안 쓸 수 있어요</small></span></p>' : "") +
      '</div></div><p class="vd-auth-faq">로그인 · 가입에 문제가 있나요? <button type="button" data-v="auth-faq">자주 묻는 질문</button></p>' +
      '<p class="vd-auth-note">' + icon("alert", "xs") + "두잉고 기수 수강생 계정과는 따로예요. 기수 수강생은 위 <a href=\"#/vod/" + (signup ? "signup" : "login") + "?tab=dg\" data-v=\"svc\" data-k=\"dg\">‘두잉고’ 탭</a>에서 로그인해 주세요.</p></div>");
  }

  /* ================= v19 외부 연결: 토스페이먼츠(PG) 결제 · 카카오 로그인 · Cloudflare Turnstile =================
   * 정식 서버(Vercel)에서는 /api/vod-config 가 ‘무엇이 연결됐는지’만 알려 줘요 (비밀 값은 절대 화면으로 오지 않아요).
   *  - 토스페이먼츠 (2026-11 포트원에서 바꿈): 클라이언트 키가 있으면 결제 버튼이 토스 결제창을 열고, 결제창에서 돌아오면(successUrl)
   *    서버가 자기가 계산해 둔 금액과 같은지 보고 토스에 승인을 요청해요 (api/_lib/toss.js).
   *  - 카카오: 서버에 키가 있으면 ‘카카오로 1초 만에’가 진짜 카카오 동의 화면으로 가요.
   * 서버가 없거나(시안 · 미리보기) 키가 없으면 지금처럼 체험 화면으로 동작해요. */
  let CFG = null, cfgP = null, cfgDone = false;
  const remoteOn = () => !!(DB.remote && DB.remote.on);
  function loadCfg() {
    if (!remoteOn()) return Promise.resolve(null);
    if (!cfgP) cfgP = fetch("/api/vod-config", { credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null)).then((j) => { CFG = j && j.cfg ? j.cfg : null; cfgDone = true; return CFG; }, () => { cfgDone = true; return null; });
    return cfgP;
  }
  /** 서버 설정(vod-config)을 받았는지 — 마스터 ‘결제수단’ 표가 받기 전엔 ‘불러오는 중’으로 (받기 전 값으로 ‘미개통’이라 보이지 않게) */
  const cfgReady = () => !remoteOn() || cfgDone;
  const payServer = () => !!(remoteOn() && CFG && CFG.toss && CFG.toss.ck);
  const kakaoServer = () => !!(remoteOn() && CFG && CFG.kakao);
  const tsKey = () => (remoteOn() && CFG && CFG.turnstile) || "";
  const srvOn = () => !!(remoteOn() && CFG && CFG.auth);
  // 두잉고 강의실로 바로 들어오면 서버 설정(vod-config)을 아직 안 받았을 수 있어서 먼저 받고 보내요 (재생 기록이 빠지면 바로 취소 판단이 틀려요)
  function srvTrack(pid, lid, ev) { if (!pid || !remoteOn()) return; loadCfg().then(() => { if (srvOn()) payApi("track", { pid, lid: lid || "", ev }).catch(() => {}); }); }
  /* 마스터가 가격 · 쿠폰 · 환불 규정을 바꾸면 결제 서버에도 같은 가격표를 올려요 (서버가 이 가격표로 금액을 다시 계산해요) */
  const CAT_P = ["id", "title", "type", "status", "price", "sale", "saleEnd", "plans", "tiers", "accessDays", "eventAt", "eventMin", "seats", "next", "ebPrice", "ebDays", "coach", "tea", "iid", "share", "shipFee", "stock"];
  const CAT_C = ["id", "code", "name", "kind", "value", "max", "min", "days", "endAt", "types", "auto", "dl", "on"];
  const pickK = (o, ks) => { const r = {}; ks.forEach((k) => { if (o && o[k] !== undefined) r[k] = o[k]; }); return r; };
  let catT = null, catLast = "";
  function catalogSnap() {
    const v = V(), s = v.settings || {};
    return { products: v.products.map((p) => Object.assign(pickK(p, CAT_P), { dg: dgOpen(p) }, insShown(p) ? {} : { status: "hidden" })), coupons: (v.coupons || []).map((c) => pickK(c, CAT_C)), settings: pickK(s, ["coach", "tea", "extendPct", "refund", "rebuy", "payOff"]), biz: v.biz || {} };
  }
  function catSoon() {
    const a = DB.session && DB.session.admin(); if (!remoteOn() || !a || a.role !== "master") return;
    clearTimeout(catT);
    catT = setTimeout(() => loadCfg().then(() => {
      if (!srvOn()) return;
      const c = catalogSnap(), j = JSON.stringify(c); if (j === catLast) return;
      payApi("catalog", { catalog: c }).then((r) => { if (r && r.ok) catLast = j; else console.warn("[vod] 가격표 올리기 실패", r && r.message); });
    }), 1500);
  }
  if (DB.onSave) DB.onSave(catSoon);
  function payApi(action, body) {
    return fetch("/api/vod-pay", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action }, body || {})) }).then((r) => r.json().catch(() => ({ ok: false, message: "서버 응답을 읽지 못했어요." })));
  }
  function authApi(action, body) {
    return fetch("/api/vod-auth", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action }, body || {})) }).then((r) => r.json().catch(() => ({ ok: false, message: "서버 응답을 읽지 못했어요." })));
  }
  const loadJs = (src) => new Promise((ok, no) => { if (document.querySelector('script[src="' + src + '"]')) return ok(); const s = document.createElement("script"); s.src = src; s.async = true; s.onload = () => ok(); s.onerror = () => no(new Error("load")); document.head.appendChild(s); });
  /** 서버가 돌려준 회원 정보를 이 화면의 회원 목록에 맞춰 넣고 로그인 상태로 */
  function upsertMember(sm) {
    if (!sm || !sm.id) return null;
    const list = V().members; let m = list.find((x) => x.id === sm.id);
    if (!m) { m = { id: sm.id, createdAt: sm.createdAt || now(), points: 0, pointLog: [], tags: [], notes: [] }; list.push(m); if (!Array.isArray(sm.coupons)) (V().coupons || []).filter((c) => c.auto === "signup" && c.on !== false).forEach((c) => issueCoupon(m.id, c)); }
    ["via", "email", "name", "phone", "marketing", "consent", "kakaoCh", "kakaoId", "birth", "gender", "age", "src"].forEach((k) => { if (sm[k] !== undefined) m[k] = sm[k]; });
    // 쿠폰 · 포인트는 서버가 기준 (결제 때 서버가 같은 쿠폰 번호로 다시 확인해요)
    if (Array.isArray(sm.coupons)) (V().memberCoupons = V().memberCoupons || {})[m.id] = sm.coupons.map((x) => Object.assign({}, x));
    if (sm.points != null) { m.points = Number(sm.points) || 0; if (Array.isArray(sm.pointLog)) m.pointLog = sm.pointLog.slice(); }
    m.lastLoginAt = now(); m.seenAt = now(); setMe(m.id); save(); return m;
  }
  /* 결제창: 정식 → 토스페이먼츠 (서버가 금액을 정하고 승인) · 시안 → 체험 결제창 */
  const PG_NAME = { card: "신용 · 체크카드", transfer: "실시간 계좌이체", vbank: "가상계좌", tp: "카드 · 계좌이체 · 가상계좌", kakao: "카카오페이", toss: "토스페이", naver: "네이버페이" };
  const EZ_PG = { toss: 1, naver: 1, kakao: 1 };
  function pgOpen(x) {
    if (SRV() && !payServer()) return Promise.reject(new Error("카드 · 계좌이체 · 가상계좌는 PG 심사가 끝나면 열려요. 지금은 무통장 입금으로 결제해 주세요."));
    return payServer() ? pgReal(x) : new Promise((ok) => {
      modal("결제하기", '<div class="vd-modal-b vd-pgm"><p class="vd-pgm-tag">' + icon("shieldCheck", "xs") + "<span>시안 결제창이에요. 실제로는 이 자리에 <b>" + (EZ_PG[x.method] ? esc(PG_NAME[x.method]) + " 결제 화면" : "토스페이먼츠 결제창") + "</b>" + (EZ_PG[x.method] ? "" : x.method === "transfer" ? "(은행 고르기 · 계좌 비밀번호)" : "(카드사 · 은행 화면)") + "이 열려요.</span></p>" +
        '<div class="vd-pgm-sum"><small>' + esc(x.title) + '</small><b>' + won(x.amount) + "</b><span>" + esc(PG_NAME[x.method] || "결제") + "</span></div>" +
        '<div class="vd-pgm-card" aria-hidden="true"><i></i><span>**** **** **** 1234</span><em>체험용 카드</em></div>' +
        '<div class="vd-pgm-a"><button type="button" class="vd-btn vd-btn-o" data-v="pg-no">결제 취소</button><button type="button" class="vd-btn vd-btn-p" data-v="pg-ok">' + won(x.amount) + " 결제하기</button></div>" +
        '<p class="vd-muted vd-pgm-note">결제 취소를 누르면 주문이 만들어지지 않아요 (실제 결제에서 창을 닫은 경우와 같아요).</p></div>', "vd-pg-modal");
      pgWait = (v, fromClose) => { pgWait = null; if (!fromClose) closeModal(); ok(v ? { mock: true, at: now() } : null); };
    });
  }
  let pgWait = null;
  // 결제창으로 넘어가는 동안 이 브라우저에 기억해요 — 결제창에서 취소하면 토스가 주문 id(orderId)를 안 보내서, 돌아왔을 때 어느 주문인지 알려고
  const TP_KEY = "dc_tpay";
  const tpRemember = (v) => { try { if (v) sessionStorage.setItem(TP_KEY, JSON.stringify(v)); else sessionStorage.removeItem(TP_KEY); } catch (e) { /* 기억만 못 해요 */ } };
  const tpRecall = () => { try { const v = JSON.parse(sessionStorage.getItem(TP_KEY) || "null"); return v && v.id && Date.now() - (v.at || 0) < 3 * 36e5 ? v : null; } catch (e) { return null; } };
  /** 토스페이먼츠 결제창 (공식 v2 SDK · https://js.tosspayments.com/v2/standard)
   *  ck 키(결제창 · 구버전): 고른 결제수단 창을 바로 열어요 — card(카드 · 간편결제 통합결제창) · transfer(퀵계좌이체) · vbank(가상계좌 · 입금 기한)
   *                          toss · naver · kakao: 간편결제 자체창 (card.flowMode DIRECT · easyPay TOSSPAY · NAVERPAY · KAKAOPAY) — 그 간편결제 화면이 바로 떠요
   *  gck 키(결제창형): 토스 창이 떠서 그 안에서 결제수단을 골라요 (paymentRequest 이벤트 → requestPayment)
   *  결과는 언제나 successUrl · failUrl(이 사이트 첫 화면 ?paymentKey&orderId&amount · ?code&message)로 돌아와 pgReturn 이 서버에 승인을 맡겨요 */
  async function pgReal(x) {
    const prep = await payApi("prepare", x.req);
    if (!prep || !prep.ok) throw new Error((prep && prep.message) || "결제를 준비하지 못했어요.");
    if (prep.free) return { server: prep };
    await loadJs("https://js.tosspayments.com/v2/standard");
    if (typeof window.TossPayments !== "function") throw new Error("결제창을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
    const T = CFG.toss, tp = window.TossPayments(T.ck), back = location.origin + "/", ck = prep.customerKey || window.TossPayments.ANONYMOUS;
    const tel = String(x.buyer.phone || "").replace(/[^0-9]/g, ""), amount = { currency: "KRW", value: prep.amount };
    const base = { orderId: prep.paymentId, orderName: prep.orderName, successUrl: back, failUrl: back, customerName: String(x.buyer.name || "").slice(0, 100) || undefined, customerEmail: String(x.buyer.email || "").slice(0, 100) || undefined, customerMobilePhone: /^\d{8,15}$/.test(tel) ? tel : undefined };
    tpRemember({ id: prep.paymentId, no: prep.no, at: Date.now() });
    try {
      if (T.mode === "widget") {
        const w = tp.widgets({ customerKey: ck });
        await w.setAmount(amount);
        const pw = await w.renderPaymentWindow({ orderName: prep.orderName, variantKey: { paymentMethod: T.variant || "DEFAULT", agreement: "AGREEMENT" } });
        await new Promise((ok, no) => {
          pw.on("paymentRequest", () => { w.requestPayment(base).then(ok, no); });
          pw.on("cancel", () => no(Object.assign(new Error("cancel"), { code: "USER_CANCEL" })));
        });
      } else {
        const ez = { toss: "TOSSPAY", naver: "NAVERPAY", kakao: "KAKAOPAY" }[x.method], req = Object.assign({ method: { card: "CARD", transfer: "TRANSFER", vbank: "VIRTUAL_ACCOUNT" }[x.method] || "CARD", amount }, base);
        if (req.method === "CARD") req.card = ez ? { flowMode: "DIRECT", easyPay: ez } : { flowMode: "DEFAULT" };
        if (req.method === "VIRTUAL_ACCOUNT") req.virtualAccount = { validHours: Number(T.vbankHours) || 72 };
        await tp.payment({ customerKey: ck }).requestPayment(req);
      }
    } catch (e) {
      // 결제창을 닫았거나 열지 못했어요 → 결제 대기 주문을 실패로 (주문이 남지 않게) · 닫은 건 조용히
      tpRemember(null);
      payApi("abort", { paymentId: prep.paymentId, code: String((e && e.code) || "ERROR").slice(0, 40) });
      if (e && /USER_CANCEL|PAY_PROCESS_CANCELED/.test(String(e.code || ""))) return null;
      throw new Error((e && e.message) || "결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
    return new Promise(() => {}); // 결제창이 successUrl 로 넘어가요 → 돌아오면 pgReturn
  }
  /** 결제창에서 돌아오면(successUrl · failUrl) 서버에 승인을 맡겨요 — ?paymentKey · orderId · amount (성공) · ?code · message · orderId (실패 · 취소) */
  function pgReturn() {
    const q = new URLSearchParams(location.search), pk = q.get("paymentKey"), oid = q.get("orderId") || "", code = q.get("code"), mine = /^pay_[A-Za-z0-9_=-]{4,60}$/.test(oid), saved = tpRecall();
    if (!remoteOn() || !((pk && mine) || (code && (mine || saved)))) return;
    ROUTE.dropQuery(["paymentKey", "orderId", "amount", "paymentType", "code", "message"]); // 토스가 붙여 보내는 값
    tpRemember(null);
    const pid = mine ? oid : saved.id;
    if (!pk) { payApi("abort", { paymentId: pid, code: String(code).slice(0, 40) }); toast(code === "PAY_PROCESS_CANCELED" ? "결제를 취소했어요. 주문은 만들어지지 않았어요." : String(q.get("message") || "결제를 마치지 못했어요. 다시 시도해 주세요.").slice(0, 120), "warn"); return; }
    toast("결제를 확인하고 있어요…");
    payApi("complete", { paymentId: pid, paymentKey: pk, amount: Number(q.get("amount")) }).then((d) => {
      if (d && d.ok) { DB.remote.refresh().then(() => { if (d.no) ROUTE.hash = "#/vod/order/" + d.no; render(); toast(d.vbank ? "가상계좌 발급! 입금하면 바로 이용해요." : "결제를 확인했어요."); }); }
      else { DB.remote.refresh().then(() => render()); toast((d && d.message) || "결제를 확인하지 못했어요. 고객센터로 알려 주세요.", "warn"); }
    });
  }
  let pgDone = null;
  /** 카카오: 서버 로그인에서 돌아오면(?vodlogin=ok) 서버의 회원 정보로 로그인 */
  const KK_BACK = {
    deny: "카카오 동의를 취소했어요. 이메일로도 가입할 수 있어요.",
    dup: "같은 이메일로 가입한 계정이 있어요. 이메일로 로그인하면 바로 카카오를 연결할 수 있어요. (마이페이지 › 회원 정보 수정 › 카카오 연결하기)",
    taken: "이 카카오 계정은 이미 다른 두고클래스 계정에 연결돼 있어요. 그 계정으로 로그인해 주세요.",
    other: "이 계정에는 이미 다른 카카오 계정이 연결돼 있어요. 연결을 끊은 뒤 다시 시도해 주세요.",
    blocked: "이용이 중지된 계정이에요. 문의하기(카카오톡 상담)로 알려 주세요.",
    fail: "카카오 로그인을 마치지 못했어요. 잠시 후 다시 시도해 주세요.",
    nopic: "카카오 프로필 사진을 가져오지 못했어요. 카카오에 사진이 없거나(기본 사진) 사진 제공에 동의하지 않았어요.",
    picother: "지금 로그인한 계정에 연결된 카카오 계정으로만 사진을 불러올 수 있어요.",
    picdeny: "프로필 사진 동의를 취소했어요. 이름 첫 글자로 그대로 보여요."
  };
  function kkReturn() {
    const q = new URLSearchParams(location.search), st = q.get("vodlogin"); if (!st || !remoteOn()) return;
    ROUTE.dropQuery(["vodlogin"]);
    if (st === "linked") { DB.remote.refresh().then(() => { render(); toast("카카오를 연결했어요."); }); return; }
    if (st === "pic") { DB.remote.refresh().then(() => { render(); toast("카카오 프로필 사진을 불러왔어요."); }); return; }
    if (st === "nopic" || st === "picother" || st === "picdeny") { DB.remote.refresh().then(() => { render(); toast(KK_BACK[st], "warn"); }); return; }
    if (st !== "ok") {
      toast(KK_BACK[st] || KK_BACK.fail, "warn");
      // 같은 이메일 계정이 있으면: 이메일로 로그인한 뒤 바로 ‘카카오 연결할까요?’를 물어봐요
      if (st === "dup") { kkLater(true); if (route().path[0] !== "login") ROUTE.hash = "#/vod/login"; }
      if (st === "taken" || st === "other") DB.remote.refresh().then(() => render());
      return;
    }
    DB.remote.refresh().then(() => { const mm = me(); render(); if (mm) toast((mm.name || "회원") + "님, 반가워요!"); });
  }
  /** Cloudflare Turnstile (사람 확인): 서버에 사이트 키가 있을 때만 가입 · 로그인 · 문의 양식에 붙여요 */
  function tsMount(scope) {
    const k = tsKey(); if (!k) return;
    (scope || document).querySelectorAll("[data-ts]:not([data-ts-on])").forEach((el) => { el.dataset.tsOn = "1"; loadJs("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit").then(() => { if (window.turnstile) el.dataset.tsId = window.turnstile.render(el, { sitekey: k, size: "flexible" }); }, () => {}); });
  }
  const tsToken = (f) => { const el = f && f.querySelector("[data-ts]"); return el && window.turnstile && el.dataset.tsId != null ? window.turnstile.getResponse(el.dataset.tsId) || "" : ""; };
  Object.assign(window.VOD, { loadCfg, cfgReady, payServer, kakaoServer, payApi, authApi, upsertMember, catalogSnap, catSoon, srvTrack, bankAuto, bankOf, tkey, phOf, teachPh, insOff, insShown, dgLineup });
  /* ---------- 카카오로 1초 가입 (시안) ----------
   * 실제 서비스: 카카오싱크 동의 화면(카카오가 띄움) → 인가 코드 → 서버에서 토큰 · 사용자 정보 → 회원 DB에 via:"kakao" · 카카오 회원번호로 저장
   * 시안: 같은 동의 항목을 보여 주고, 체험용 카카오 계정으로 가입 · 로그인해요 (이 브라우저에 기억 → 다음부터는 바로 로그인) */
  const KK_NAMES = ["정OO", "최OO", "한OO", "윤OO", "장OO", "임OO", "오OO", "서OO"];
  /** 두잉고 로그인 화면의 ‘두고클래스’ 탭: 카카오 로그인 (서버에 카카오가 연결돼 있으면 바로 · 시안은 두고클래스 로그인 화면에서) */
  function kakaoGo(next) {
    if (kakaoServer()) { location.href = "/api/vod-auth?action=kakao&next=" + encodeURIComponent(next || "#/vod"); return "go"; }
    return SRV() ? "off" : "demo";
  }
  /** 이메일 로그인만 (두잉고 로그인 화면의 ‘두고클래스’ 탭이 써요) → Promise<{ ok, name } | { ok:false, message }> · 화면 이동은 부른 쪽에서 */
  function authLogin(email, pw, ts) {
    // 두잉고 화면으로 바로 들어오면 서버 설정(vod-config)을 아직 안 받았을 수 있어서 먼저 받아요
    return loadCfg().then(() => authLoginNow(email, pw, ts));
  }
  function authLoginNow(email, pw, ts) {
    email = String(email || "").trim().toLowerCase(); pw = String(pw || "");
    const no = (message) => Promise.resolve({ ok: false, message });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return no("이메일 형식이 올바르지 않아요. 다시 확인해 주세요.");
    if (!pw) return no("비밀번호를 입력해 주세요.");
    if (SRV() && !(CFG && CFG.auth)) return no("회원가입 · 로그인을 잠시 준비 중이에요. 운영 상담 채널로 문의해 주세요.");
    if (remoteOn() && CFG && CFG.auth) {
      return authApi("login", { email, pw, ts: ts || "" }).then((r) => {
        if (!r || !r.ok) return { ok: false, message: (r && r.message) || "다시 시도해 주세요." };
        return DB.remote.refresh().then(() => ({ ok: true, name: (r.member && r.member.name) || "회원" }));
      }, () => ({ ok: false, message: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }));
    }
    const hit = V().members.find((x) => String(x.email || "").toLowerCase() === email && x.pw === pw);
    if (!hit) return no("이메일 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요.");
    if (hit.blocked) return no("이용이 중지된 계정이에요. 고객센터로 문의해 주세요.");
    setMe(hit.id); hit.lastLoginAt = now(); hit.loginN = (hit.loginN || 0) + 1; save();
    return Promise.resolve({ ok: true, name: hit.name });
  }
  Object.assign(window.VOD, { authLogin, kakaoGo, tsMount, tsToken, tsOn: () => !!tsKey(), KAKAO_ICON: KAKAO });
  function kakaoStart() {
    if (SRV() && !kakaoServer()) { toast("카카오 가입은 곧 열려요.", "warn"); return; }
    if (kakaoServer()) { const f = document.querySelector("[data-vd-auth]"), nx = (f && f.dataset.next) || "#/vod"; location.href = "/api/vod-auth?action=kakao&next=" + encodeURIComponent(nx); return; }
    const kid = ls.get(KEY_KK), hit = kid && V().members.find((x) => x.id === kid && !x.blocked);
    if (hit) { kakaoIn(hit, "카카오로 로그인했어요. (시안)"); return; }
    const row = (k, req, t, s) => '<label class="vd-kk-row"><input type="checkbox" data-kk="' + k + '"><span><em class="' + (req ? "req" : "opt") + '">' + (req ? "필수" : "선택") + "</em><b>" + t + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</span></label>";
    modal("카카오로 1초 가입", '<div class="vd-kk" data-vd-kk>' +
      '<div class="vd-kk-top"><span class="vd-kk-logo">' + KAKAO + '</span><div><b>DOOGO CLASS</b><small>카카오 계정 정보로 바로 가입해요</small></div></div>' +
      '<p class="vd-kk-note">' + icon("alert", "xs") + "<span>시안 화면이에요. 실제 서비스에서는 이 자리에 <b>카카오가 띄우는 동의 화면</b>이 나와요. 지금은 체험용 카카오 계정으로 가입돼요.</span></p>" +
      '<label class="vd-kk-row vd-kk-all"><input type="checkbox" data-v="kk-all"><span><b>모두 동의하기</b><small>선택 항목은 동의하지 않아도 가입할 수 있어요</small></span></label>' +
      row("prof", true, "이름 · 카카오계정(이메일) · 휴대폰 번호 제공", "회원 확인 · 수강 안내 · 결제 알림에 써요") + row("terms", true, "DOOGO CLASS 이용약관 동의 (만 14세 이상)") + row("pi", true, "개인정보 수집 · 이용 동의") +
      row("birth", false, "생일 · 성별 · 연령대 제공", "생일 쿠폰 · 맞춤 클래스 추천에 써요") + row("ch", false, "DOOGO CLASS 카카오톡 채널 추가", "새 클래스 · 쿠폰 소식을 채널로 받아요") + row("mkt", false, "할인 · 새 클래스 소식 받기 (광고성 정보)", "문자 · 이메일 · 카카오톡으로 받아요") +
      '<p class="vd-err" id="vd-kk-err" role="alert"></p><button type="button" class="vd-btn vd-kk-ok vd-btn-xl" data-v="kk-ok">' + KAKAO + "동의하고 계속하기</button>" +
      '<button type="button" class="vd-tl-btn vd-kk-demo" data-v="kk-demo">체험 계정(vod@gmail.com)으로 로그인할게요</button></div>', "vd-kk-modal");
  }
  /* ---------- 이메일 회원에 카카오 연결 (마이페이지 › 회원 정보 수정) ---------- */
  const KK_LATER = "dc:kklink";
  function kkLater(on) { try { if (on === true) sessionStorage.setItem(KK_LATER, "1"); else if (on === false) sessionStorage.removeItem(KK_LATER); return sessionStorage.getItem(KK_LATER) === "1"; } catch (e) { return false; } }
  function kakaoLink() {
    const m = me(); if (!m) return;
    if (SRV() && !kakaoServer()) { toast("카카오 연결은 곧 열려요.", "warn"); return; }
    if (kakaoServer()) { location.href = "/api/vod-auth?action=kakao&link=1&next=" + encodeURIComponent("#/vod/my/account"); return; }
    // 시안: 체험용 카카오 회원번호로 연결
    m.kakaoId = "4" + String(now()).slice(-9); m.kakaoLinkedAt = now(); save(); closeModal(); keepScroll();
    toast("카카오를 연결했어요. (시안)");
  }
  function kakaoUnlink(t) {
    const m = me(); if (!m || !m.kakaoId || m.via === "kakao") return;
    if (t.dataset.arm !== "1") { t.dataset.arm = "1"; t.textContent = "한 번 더 누르면 연결을 끊어요"; return; }
    const done = () => { keepScroll(); toast("카카오 연결을 끊었어요."); };
    if (!remoteOn()) { m.kakaoId = ""; m.kakaoUnlinkedAt = now(); save(); done(); return; }
    t.disabled = true;
    authApi("kakao-off").then((r) => { if (!r || !r.ok) { t.disabled = false; toast((r && r.message) || "연결을 끊지 못했어요. 다시 시도해 주세요.", "warn"); return; } return DB.remote.refresh().then(done); });
  }
  /** 이메일 로그인 직후: 같은 이메일의 카카오로 왔다가 막혔던 사람에게 바로 연결을 권해요 */
  function kkAsk() {
    modal("카카오 연결", '<div class="vd-kkask"><span class="vd-kkask-ic">' + KAKAO + "</span><b>카카오도 연결할까요?</b>" +
      "<p>연결하면 다음부터 비밀번호 없이 ‘카카오로 1초 만에 시작하기’로 바로 로그인돼요. 지금 계정의 강의 · 주문 · 쿠폰 · 포인트는 그대로예요.</p>" +
      '<button type="button" class="vd-btn vd-btn-kakao vd-btn-xl" data-v="kk-link">' + KAKAO + '카카오 연결하기</button><button type="button" class="vd-tl-btn" data-v="close">나중에 할게요</button></div>', "vd-kkask-modal");
  }
  /* ---------- 계정 동그라미: 카카오 프로필 사진 (2026-12-29) ----------
   * 카카오에서 ‘프로필 사진’ 제공에 동의한 회원만 (서버가 처리방침 5차 개정 시행일부터 받아요 — api/_lib/kakao.js)
   * 사진이 없거나 못 불러오면 이름 첫 글자 그대로 · React(ui/store/Shell.jsx MeAv)도 같은 규칙 */
  function avPic(m) { const u = String((m && m.kakaoPic) || ""); return /^https:\/\/[a-z0-9.-]+\.(kakaocdn\.net|kakao\.com|kakao\.co\.kr)\//i.test(u) ? u : ""; }
  function avHtml(m, lg) {
    const u = avPic(m);
    return '<span class="vd-me-av' + (lg ? " lg" : "") + (u ? " pic" : "") + '">' + esc(String((m && m.name) || "").slice(0, 1)) + (u ? '<img src="' + esc(u) + '" alt="" referrerpolicy="no-referrer" decoding="async" data-av-img>' : "") + "</span>";
  }
  // 사진을 못 불러오면(지워졌거나 막힘) 그 자리에서 빼고 이름 첫 글자를 보여요 (error 는 버블링이 안 돼서 캡처로 받아요)
  document.addEventListener("error", (e) => { const t = e.target; if (t && t.matches && t.matches("img[data-av-img]")) { const p = t.parentNode; t.remove(); if (p && p.classList) p.classList.remove("pic"); } }, true);
  const kpicOn = () => !!(kakaoServer() && CFG && CFG.kpic);
  /** 회원 정보 수정: 카카오 프로필 사진 줄 (카카오 연결 회원 · 사진 받기 시작한 뒤에만) */
  function kkPicRow(m) {
    if (!m.kakaoId || !kpicOn()) return "";
    const u = avPic(m);
    return '<div class="vd-kkp">' + avHtml(m, true) + "<div><b>카카오 프로필 사진</b><small>" + (u ? "내 계정 동그라미에 카카오 프로필 사진이 보여요. 빼면 이름 첫 글자로 보여요." : "카카오 프로필 사진을 내 계정 동그라미에 쓸 수 있어요. 처음 한 번은 카카오에서 ‘프로필 사진’ 제공에 동의해 주세요. (선택)") + "</small></div>" +
      (u ? '<button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="kk-pic-off">사진 빼기</button>' : '<button type="button" class="vd-btn vd-btn-kakao vd-btn-sm" data-v="kk-pic">사진 불러오기</button>') + "</div>";
  }
  // 설정(vod-config · kpic)은 화면을 그린 뒤에 올 수 있어요 — 회원 정보 수정을 바로 열었으면(새로 고침 등) 카카오 카드 아래에 줄만 끼워요 (적던 칸은 그대로)
  function kpicReflow() {
    const m = me(), k = root.querySelector(".vd-kkc"); if (!m || !k || root.querySelector(".vd-kkp")) return;
    const row = kkPicRow(m); if (row) k.insertAdjacentHTML("afterend", row);
  }
  function kakaoPic() {
    const m = me(); if (!m || !m.kakaoId || !kpicOn()) return;
    location.href = "/api/vod-auth?action=kakao&pic=1&next=" + encodeURIComponent("#/vod/my/account");
  }
  function kakaoPicOff(t) {
    const m = me(); if (!m || !remoteOn()) return;
    if (t) t.disabled = true;
    authApi("kakao-pic-off").then((r) => {
      if (!r || !r.ok) { if (t) t.disabled = false; toast((r && r.message) || "사진을 빼지 못했어요. 다시 시도해 주세요.", "warn"); return; }
      return DB.remote.refresh().then(() => { keepScroll(); toast("카카오 프로필 사진을 뺐어요. 다시 불러올 때까지 이름 첫 글자로 보여요."); });
    });
  }
  /** 회원 정보 수정 맨 위: 로그인 방법(이메일 · 카카오) 카드 */
  function kkCard(m) {
    if (m.via === "kakao") return '<div class="vd-kkc on"><span class="vd-kkc-ic">' + KAKAO + '</span><div><b>카카오 계정으로 가입했어요</b><small>로그인은 ‘카카오로 1초 만에 시작하기’로 해요.</small></div><span class="vd-st vd-st-ok">연결됨</span></div>' + kkPicRow(m);
    if (m.kakaoId) return '<div class="vd-kkc on"><span class="vd-kkc-ic">' + KAKAO + '</span><div><b>카카오 연결됨</b><small>이메일 · 비밀번호와 카카오, 둘 다로 로그인할 수 있어요.' + (m.kakaoLinkedAt ? " · " + esc(DB.date.fmtFull(DB.date.toStr(new Date(m.kakaoLinkedAt)))) + " 연결" : "") + '</small></div><button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="kk-off">연결 끊기</button></div>' + kkPicRow(m);
    return '<div class="vd-kkc"><span class="vd-kkc-ic">' + KAKAO + '</span><div><b>카카오 계정 연결</b><small>연결하면 다음부터 비밀번호 없이 카카오로 1초 만에 로그인해요. 강의 · 주문 · 쿠폰은 그대로예요.</small></div><button type="button" class="vd-btn vd-btn-kakao vd-btn-sm" data-v="kk-link">카카오 연결하기</button></div>';
  }
  function kakaoIn(m, msg) { setMe(m.id); m.lastLoginAt = now(); m.seenAt = now(); m.loginN = (m.loginN || 0) + 1; save(); closeModal(); toast(msg); const f = document.querySelector("[data-vd-auth]"); ROUTE.hash = (f && f.dataset.next) || "#/vod"; }
  function kakaoOk() {
    const q = (k) => { const x = document.querySelector('[data-kk="' + k + '"]'); return !!(x && x.checked); }, err = document.getElementById("vd-kk-err");
    if (!q("prof") || !q("terms") || !q("pi")) { if (err) err.textContent = "필수 항목 3가지에 동의해 주세요."; return; }
    const list = V().members, n = list.length, r4 = String(1000 + Math.floor(Math.random() * 9000)), t = now();
    const mb = { id: DB.uid("vm"), via: "kakao", kakaoId: "4" + String(t).slice(-9), email: "kakao" + r4 + "@example.com", name: KK_NAMES[n % KK_NAMES.length], phone: "010-0000-" + r4, marketing: q("mkt"), consent: consentOf(q("mkt"), t, "카카오 가입"), src: takeSrc(), kakaoCh: q("ch"), tags: [], notes: [], createdAt: t, seenAt: t, loginN: 0, points: 0, pointLog: [] };
    if (q("birth")) Object.assign(mb, { birth: ["03-14", "07-22", "11-05", "12-24"][n % 4], gender: n % 2 ? "male" : "female", age: ["20~29", "30~39", "40~49"][n % 3] });
    list.push(mb); (V().coupons || []).filter((c) => c.auto === "signup" && c.on !== false).forEach((c) => issueCoupon(mb.id, c));
    ls.set(KEY_KK, mb.id);
    kakaoIn(mb, "가입 완료! 5,000원 쿠폰을 드렸어요. (시안)");
  }
  /* ---------- 두잉고 VOD 강의실 입장 (#/vod/dg) — 두잉고 로그인 › 두고클래스 탭에서 이메일로 로그인하면 여기로 와요 ---------- */
  function dgList(m) {
    const seen = {};
    return V().orders.filter((o) => o.mid === m.id && o.status === "paid").sort((a, b) => b.paidAt - a.paidAt).map((o) => product(o.pid))
      .filter((p) => p && dgGo(m.id, p) && owns(m.id, p.id) && !seen[p.id] && (seen[p.id] = 1));
  }
  function pageDg() {
    const m = me();
    if (!m) { ROUTE.redirect("#/vod/login?next=" + encodeURIComponent("#/vod/dg")); return ""; }
    const list = dgList(m);
    if (list.length === 1) { setTimeout(() => enterDg(list[0].id), 0); return shell("", '<div class="vd-wrap vd-dgp"><p class="vd-dgp-wait">' + esc(list[0].title) + " 강의실로 들어가는 중…</p></div>"); }
    return shell("", '<div class="vd-wrap vd-dgp"><div class="vd-dgp-h"><span class="vd-dg-ic">' + (window.doinggoB ? window.doinggoB("black", "vd-dg-logo") : "두잉고") + "</span><h1>" + esc(m.name) + "님, 어느 강의실로 들어갈까요?</h1><p>VOD마다 두잉고 강의실이 따로 있어요. 강의 영상 · 자료 · 업데이트 소식 · FAQ가 강의별로 정리돼 있어요.</p></div>" +
      (list.length ? '<div class="vd-dgp-g">' + list.map((p) => { const pc = pctDone(m.id, p.id); return '<button type="button" class="vd-dgp-c" data-v="dg" data-p="' + esc(p.id) + '"><span class="vd-dgp-th vd-thumb vd-th-vod">' + thumbArt(p) + '</span><span class="vd-dgp-t"><small>' + esc(p.creator) + " 강사 두잉고</small><b>" + esc(p.title) + '</b><span class="vd-dgp-bar"><i style="width:' + pc + '%"></i></span><em>진도 ' + pc + "% · " + (pc ? "이어 보기" : "1강부터 시작") + "</em></span>" + icon("arrowRight", "sm") + "</button>"; }).join("") + "</div>"
        : emptyBox("monitorPlay", "두잉고 강의실이 열린 VOD가 아직 없어요", "VOD를 사면 그 강사님의 두잉고 강의실이 열려요. 전자책은 마이페이지에서 바로 내려받아요.", '<a class="vd-btn vd-btn-p" href="#/vod/c/all?tab=vod">VOD 둘러보기</a><a class="vd-btn vd-btn-o" href="#/vod/my/classes">내 강의실</a>')) + "</div>", "cls");
  }
  /* ---------- 결제 · 완료 (쿠폰 · 포인트) ---------- */
  const CO_KINDS = ["extend", "coach", "tea"];
  function pageCheckout(id) {
    const p = product(id), m = me(), qs = route().qs, k = CO_KINDS.indexOf(qs.get("item")) >= 0 ? qs.get("item") : "course";
    if (!p) return pageProduct(id);
    if (!m) { ROUTE.redirect("#/vod/login?next=" + encodeURIComponent(ROUTE.hash)); return ""; }
    const back = (msg) => { if (msg) toast(msg, "warn"); ROUTE.redirect("#/vod/p/" + id); return ""; };
    if (!insShown(p)) { ROUTE.redirect("#/vod"); toast("지금은 판매하지 않는 클래스예요.", "warn"); return ""; }
    if (k === "course") {
      if (p.status !== "on" || eventPast(p)) return back();
      if (isBook(p) && stockLeft(p) === 0) return back("품절됐어요. 재입고되면 다시 열려요.");
      if (owns(m.id, p.id) && !isBook(p)) { ROUTE.redirect("#/vod/learn/" + p.id); return ""; }
      if (seatsLeft(p) === 0) return back("자리가 모두 찼어요.");
    } else if (k === "extend") { ROUTE.redirect("#/vod/checkout/" + p.id); return ""; } // 1년 연장권은 재수강 할인으로 바뀌었어요
    else if (k !== "course" && testOnly(m.id, p.id)) return back("테스트 계정으로 연 강의는 1:1 코칭권 · TEA TIME을 살 수 없어요.");
    else if (k === "coach" && !(coachOf(p) && owns(m.id, p.id))) return back("수강 중인 회원만 살 수 있어요.");
    else if (k === "tea" && !(teaOf(p) && owns(m.id, p.id))) return back("수강 중인 회원만 신청할 수 있어요.");
    const ps = k === "course" ? plansFor(p, m.id) : [], s = PSEL[p.id] || {}, sel = ps.length ? ps.find((y) => y.d === Number(qs.get("plan") || s.d)) || ps.find((y) => y.d === 365) || ps[0] : null, c = coachOf(p), t = teaOf(p), x = extendOf(p), rbC = sel ? sel.rb || 0 : 0;
    const coachOn = k === "course" && !!c && !!sel && (qs.get("coach") === "1" || (!qs.get("plan") && !!s.coach));
    const pr = k === "course" ? (sel ? sel.sale : priceOf(p)) : k === "extend" ? x.sale : k === "coach" ? c.price : t.price;
    const list = k === "course" ? (sel ? sel.list : Number(p.price) || 0) : pr, b = bankInfo(), cps = k === "course" && pr > 0 && !rbC ? couponsFor(m.id, p, pr) : [], pts = Number(m.points) || 0, all = myCoupons(m.id).filter((y) => y.st === "ok").length;
    const bk = isBook(p), sf = shipFeeOf(p), qmax = Math.max(1, Math.min(BOOK_MAX, stockLeft(p) == null ? BOOK_MAX : stockLeft(p)));
    const ebN = k === "course" ? ebName(p) : "", ebOff = ebN ? coEbOff(p, sel, 1) : 0, disc = list - pr - ebOff, tot0 = pr + (coachOn ? c.price : 0) + (bk ? sf : 0), mo0 = pr > 0 ? coMo(p, tot0) : 0;
    const e0 = accessEnd(m.id, p.id), newEnd = DB.date.toStr(new Date(Math.max(now(), e0 === Infinity ? now() : e0) + 365 * 864e5)), left = c ? coachLeft(m.id, p.iid) : 0;
    const h1 = k === "extend" ? "1년 연장권 결제" : k === "coach" ? "1:1 코칭권 결제" : k === "tea" ? "TEA TIME 신청 · 결제" : bk ? "종이책 주문 · 결제" : pr === 0 ? "무료 수강신청" : rbC ? "재수강 · 주문 · 결제" : "주문 · 결제";
    const kindNote = k === "extend" ? icon("refresh", "xs") + "<span><b>1년 연장권 · 365일</b> 결제하면 <b>" + DB.date.fmtFull(newEnd) + "</b>까지 다시 들을 수 있어요. 진도 · 노트는 그대로 이어져요.</span>"
      : k === "coach" ? icon("message", "xs") + "<span><b>1:1 코칭권 " + c.n + "회 · " + c.days + "일</b> (" + DB.date.fmtFull(DB.date.addDays(today(), c.days)) + "까지) · 두잉고 강의실 ‘1:1 코칭 질문’에서 써요." + (left ? " 지금 남은 코칭 " + left + "회" : "") + "</span>"
      : k === "tea" ? icx("coffee", "xs") + "<span><b>강사님과 TEA TIME " + t.min + "분</b> · " + TEA_MODE[t.mode] + " · 강사님이 일정을 확정하면 알려 드려요.</span>"
      : rbC ? icon("refresh", "xs") + "<span><b>재수강 " + rbC + "% 할인</b> 수강 기간이 끝난 강의라 할인가로 다시 들어요. 진도 · 노트는 그대로 이어져요.</span>" : "";
    const agree1 = bk ? "수량 · 배송지" : k === "course" ? (isEvent(p) ? "일정 · 장소" : "수강 기간 (" + (sel ? '<span data-co-plan>' + sel.label + "</span> 수강권" : esc(accessTxt(p))) + ")") : k === "extend" ? "연장 기간 (365일 · " + DB.date.fmtFull(newEnd) + "까지)" : k === "coach" ? "코칭권 횟수 (" + c.n + "회) · 사용 기간 (" + c.days + "일)" : "TEA TIME은 강사님 확정 후 일정이 정해지는 것";
    const agree2 = bk ? "보내기 전에는 바로 취소되고, 받은 날부터 7일 안에 반품할 수 있어요 (단순 변심은 왕복 배송비 구매자 부담)." : k === "coach" ? "질문을 남기기 전 7일 이내는 전액, 쓴 뒤에는 남은 횟수만큼 환불돼요." : k === "tea" ? "확정 전 · 확정 3일 전까지 전액, 1~2일 전 50% 환불되고 당일 · 불참은 환불되지 않아요." : typeOf(p) === "ebook" ? "전자책을 내려받으면 청약철회가 제한돼요." : isEvent(p) ? "강의 " + rfSet().eventDays + "일 전까지는 전액, 1~2일 전은 50% 환불되고 당일 · 불참은 환불되지 않아요." : "결제 후 " + rfSet().days + "일 이내 · 강의를 듣기 전이면 마이페이지에서 바로 100% 취소돼요. 강의를 재생하거나 자료를 내려받으면 그 부분은 청약철회가 제한될 수 있어요.";
    return shell("", '<div class="vd-wrap vd-co"><h1 class="vd-h1">' + h1 + '</h1><form class="vd-co-grid" data-vd-pay="' + esc(p.id) + '" data-kind="' + k + '" novalidate><div class="vd-co-main">' +
      '<section class="vd-co-box"><h2>주문 상품</h2><div class="vd-co-item"><span class="vd-co-th">' + thumbArt(p) + "</span><div><small>" + esc(TYPE[typeOf(p)][0]) + " · " + esc(p.creator) + "</small><b>" + esc(p.title) + "</b><span>" + metaOf(p).map(esc).join(" · ") + "</span></div></div>" +
        (kindNote ? '<p class="vd-co-kind">' + kindNote + "</p>" : "") +
        (isEvent(p) ? '<p class="vd-co-ev">' + icon("calendar", "xs") + fmtEvent(p.eventAt, true) + (typeOf(p) === "offline" ? " · " + esc(p.place || "") : " · Zoom LIVE") + "</p>" : "") +
        (bk ? '<div class="vd-co-qty"><span>수량 <small>한 번에 ' + qmax + "권까지" + (stockLeft(p) != null ? " · 남은 재고 " + stockLeft(p) + "권" : "") + '</small></span><div class="vd-qty"><button type="button" data-v="qty" data-d="-1" aria-label="한 권 빼기">' + icon("minus", "xs") + '</button><input name="qty" type="number" min="1" max="' + qmax + '" value="' + Math.min(qmax, Math.max(1, Number(qs.get("qty")) || 1)) + '" inputmode="numeric" aria-label="수량"><button type="button" data-v="qty" data-d="1" aria-label="한 권 더하기">' + icon("plus", "xs") + "</button></div></div>" : "") + "</section>" +
      (bk ? shipBox(m) : "") +
      (sel ? '<section class="vd-co-box"><h2>수강권 선택</h2><div class="vd-plans vd-co-plans">' + ps.map((y) => planRow(y, "plan", y.d === sel.d, "", DB.date.fmtFull(DB.date.addDays(today(), y.d)) + "까지")).join("") + "</div>" +
          (c ? '<label class="vd-addon' + (coachOn ? " on" : "") + '"><input type="checkbox" name="coach" value="1"' + (coachOn ? " checked" : "") + '><span class="vd-addon-t"><b>1:1 코칭권 ' + c.n + "회 함께 사기</b><small>" + c.days + "일 동안 강사에게 직접 질문 · 1회 " + won(c.per) + " · 쿠폰 적용 제외</small></span><strong>+" + won(c.price) + "</strong></label>" : "") + "</section>" : "") +
      (k === "tea" ? '<section class="vd-co-box"><h2>TEA TIME 신청 정보</h2><div class="vd-co-f"><label>희망 날짜 1<input type="date" name="d1" min="' + DB.date.addDays(today(), 2) + '"></label><label>희망 날짜 2 <small>(선택)</small><input type="date" name="d2" min="' + DB.date.addDays(today(), 2) + '"></label>' +
          '<label>희망 시간대<select name="slot"><option>오전 (10~12시)</option><option selected>오후 (14~17시)</option><option>저녁 (19~21시)</option></select></label><label>진행 방식<span class="vd-fixed">' + icon("video", "xs") + ' Zoom 온라인 화상 · 링크는 강사님이 일정 확정 때 보내 드려요</span><input type="hidden" name="mode" value="online"></label>' +
          '<label class="w">이야기하고 싶은 주제<textarea name="topic" rows="4" maxlength="500" placeholder="예: 지금 스마트스토어 월 매출이 300만 원인데, 해외 소싱 상품을 추가해도 될지 상담받고 싶어요."></textarea></label></div><p class="vd-muted vd-co-hint">강사님이 희망 날짜를 보고 일정을 확정하면 마이페이지 › 1:1 코칭 · TEA TIME과 문자로 알려 드려요. 확정 전에는 언제든 전액 환불돼요.</p></section>' : "") +
      '<section class="vd-co-box"><h2>주문자 정보</h2><div class="vd-co-f"><label>이름<input name="name" value="' + esc(m.name) + '" maxlength="20"></label><label>휴대폰<input name="phone" value="' + esc(m.phone || "") + '" maxlength="20"></label><label class="w">이메일<input name="email" value="' + esc(m.email) + '" readonly></label></div></section>' +
      (pr > 0 ? '<section class="vd-co-box"><h2>' + (bk && !cps.length ? "포인트" : "할인 · 쿠폰") + '</h2><div class="vd-co-f">' + (k === "course" && (!bk || cps.length) && !rbC ? '<label class="w">쿠폰 <small>사용 가능 ' + cps.length + "장 · 보유 " + all + '장</small><select name="coupon"><option value="">쿠폰 쓰지 않기</option>' + cps.map((y, i) => '<option value="' + esc(y.x.id) + '"' + (i === 0 ? " selected" : "") + ">" + esc(y.c.name) + " (-" + won(y.off) + ")</option>").join("") + "</select></label>" : "") +
          '<label class="w">포인트 <small>보유 ' + pts.toLocaleString() + 'P · 1P = 1원</small><span class="vd-co-pt"><input name="points" type="number" min="0" max="' + pts + '" step="100" inputmode="numeric" value="0"' + (pts ? "" : " disabled") + '><button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="pt-all"' + (pts ? "" : " disabled") + ">전액 사용</button></span></label></div>" +
          (bk ? '<p class="vd-muted vd-co-hint">도서정가제에 따라 종이책에는 책 전용 쿠폰(예: 첫 책 1,000원 할인)만 쓸 수 있고, 할인은 정가의 10%까지예요. 포인트는 쓸 수 있어요.</p>' : k !== "course" ? '<p class="vd-muted vd-co-hint">1:1 코칭권 · TEA TIME에는 쿠폰을 쓸 수 없어요. 포인트는 쓸 수 있어요.</p>' : rbC ? '<p class="vd-muted vd-co-hint">재수강 할인은 쿠폰과 함께 쓸 수 없어요. 포인트는 쓸 수 있어요.</p>' : !cps.length ? '<p class="vd-muted vd-co-hint">이 상품에 쓸 수 있는 쿠폰이 없어요. <a class="vd-link" href="#/vod/my/coupons">쿠폰 등록하기</a></p>' : coachOn || c ? '<p class="vd-muted vd-co-hint">쿠폰은 수강권 금액에만 적용돼요.</p>' : "") + "</section>" +
        '<section class="vd-co-box" data-co-pay><h2>결제 수단</h2><div class="vd-pay-opts">' + payOpts(p).map((z, i, all) => '<label class="vd-pay-opt' + (z[3] ? " off" : "") + '"><input type="radio" name="method" value="' + z[0] + '"' + (z[3] ? " disabled" : "") + (z[0] === payFirst(all) ? " checked" : "") + "><span>" + z[2] + payBadge(z[1]) + (z[3] ? "<em>" + z[3] + "</em>" : "") + "</span></label>" + (z[3] ? "" : paySub(z[0], z[0] === payFirst(all)))).join("") + '</div>' + (payOpts(p).every((z) => z[3]) ? '<p class="vd-co-bank vd-co-wait">' + icon("alert", "xs") + "<span>결제 준비 중이에요. 곧 카드 · 계좌이체 · 가상계좌 · 무통장 입금으로 결제할 수 있어요.</span></p>" : "") + payNote() + bankBox(b, m, bk ? "book" : k) + "</section>" : "") +
      '<div class="vd-co-agrees"><label class="vd-agree vd-agree-all"><input type="checkbox" data-agree-all><span><b>아래 내용을 모두 확인했고 동의해요</b></span></label>' +
        '<label class="vd-agree"><input type="checkbox" name="agree" data-agree-req><span>(필수) 주문 상품 · ' + agree1 + " · 결제 금액을 확인했어요</span></label>" +
        '<label class="vd-agree"><input type="checkbox" name="agree2" data-agree-req><span>(필수) <button type="button" class="vd-link" data-v="refund">환불 규정</button>을 확인했어요. ' + agree2 + "<small>" + (bk ? "전자상거래법 제17조 · 받은 날부터 7일 이내 청약철회 (책을 훼손하면 제한돼요)" : "전자상거래법 제17조 제2항 제5호 · 디지털 콘텐츠 제공이 시작되면 청약철회가 제한될 수 있어요") + "</small></span></label>" +
        '<label class="vd-agree"><input type="checkbox" name="agree3" data-agree-req><span>' + (bk ? "(필수) 배송을 위해 받는 분 이름 · 연락처 · 주소를 택배사에 제공하는 데 동의해요<small>배송이 끝나면 택배사는 법령에 따른 기간 뒤 파기해요" : "(필수) 콘텐츠 이용 안내에 동의해요<small>" + (isEvent(p) ? "강의 녹화 · 촬영 · 녹음 금지 · 일정 안내 문자 받기" : k === "tea" || k === "coach" ? "코칭 · TEA TIME 내용 녹음 · 녹화 · 무단 공개 금지 · 안내 문자 받기" : "계정 공유 금지 · 기기 4대까지 · 녹화 · 캡처 · 배포 · 판매 금지 (저작권법)")) + "</small></span></label></div>" +
      '</div><aside class="vd-co-side"><div class="vd-co-sum"><h2>결제 금액</h2><dl><div><dt>' + (bk ? '상품 금액 (<span data-co-qty>1</span>권)' : k === "course" ? (sel ? '수강권 (<span data-co-plan>' + sel.label + "</span>)" : "상품 금액") : KIND[k]) + '</dt><dd data-co-list>' + won(list) + "</dd></div>" +
        '<div data-co-disc-row' + (disc > 0 ? "" : " hidden") + '><dt>할인</dt><dd class="minus" data-co-disc>-' + won(disc) + "</dd></div>" +
        (ebN ? '<div data-co-eb-row' + (ebOff > 0 ? "" : " hidden") + "><dt>" + esc(ebN) + ' 혜택</dt><dd class="minus" data-co-eb>-' + won(ebOff) + "</dd></div>" : "") +
        (k === "course" && c && sel ? '<div data-co-coach-row' + (coachOn ? "" : " hidden") + "><dt>1:1 코칭권 " + c.n + '회</dt><dd data-co-coach>+' + won(c.price) + "</dd></div>" : "") +
        (bk ? '<div><dt>배송비</dt><dd data-co-ship>' + (sf ? "+" + won(sf) : "무료") + "</dd></div>" : "") +
        (pr > 0 ? (k === "course" && (!bk || cps.length) ? '<div><dt>쿠폰 할인</dt><dd class="minus" data-co-cp>-0원</dd></div>' : "") + '<div><dt>포인트 사용</dt><dd class="minus" data-co-pt>-0원</dd></div>' : "") + '<div class="tot"><dt>최종 결제 금액</dt><dd data-co-tot>' + won(tot0) + "</dd></div></dl>" +
        (pr > 0 ? '<p class="vd-co-inst" data-co-inst' + (mo0 ? "" : " hidden") + ">" + icon("creditCard", "xs") + '<span>카드 12개월 할부 시 <b data-co-mo>월 ' + won(mo0) + "</b><small>무이자 여부는 카드사마다 달라요</small></span></p>" : "") +
        '<p class="vd-err" id="vd-pay-err" role="alert"></p><button class="vd-btn vd-btn-p vd-btn-xl" type="submit" data-co-btn>' + (pr === 0 ? (isEvent(p) ? "무료 LIVE 신청하기" : "무료로 수강 시작") : won(tot0) + " 결제하기") + "</button>" + (SRV() ? "" : '<p class="vd-co-test">' + icon("alert", "xs") + "시안 화면이라 실제 결제는 되지 않아요. 정식 오픈 때 결제 대행사(PG)를 연결해요.</p>") + "</div></aside></form></div>");
  }
  /* ---------- 종이책 배송지 (결제 화면 · 배송지 바꾸기) ----------
   * 주소 찾기: 다음(카카오) 우편번호 서비스를 화면 안에 열어요. 불러오지 못하면 주소를 직접 적어요 */
  const MEMOS = ["문 앞에 놓아 주세요", "경비실에 맡겨 주세요", "택배함에 넣어 주세요", "배송 전에 연락 주세요"];
  function shipFields(a, pre) {
    a = a || {}; const n = (k) => (pre || "s") + k, memo = a.memo || "", known = !memo || MEMOS.indexOf(memo) >= 0;
    return '<div class="vd-co-f vd-ship-f"><label>받는 분<input name="' + n("name") + '" value="' + esc(a.name || "") + '" maxlength="20" autocomplete="name"></label><label>휴대폰<input name="' + n("phone") + '" value="' + esc(a.phone || "") + '" maxlength="14" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000"></label>' +
      '<label class="w">주소<span class="vd-addr-r"><input name="' + n("zip") + '" value="' + esc(a.zip || "") + '" maxlength="5" inputmode="numeric" placeholder="우편번호" aria-label="우편번호" autocomplete="postal-code"><button type="button" class="vd-btn vd-btn-dark vd-btn-sm" data-v="addr-find" data-pre="' + (pre || "s") + '">' + icon("search", "xs") + '주소 찾기</button></span></label>' +
      '<div class="vd-addr-pop w" data-addr-pop hidden></div>' +
      '<label class="w"><input name="' + n("addr1") + '" value="' + esc(a.addr1 || "") + '" maxlength="120" placeholder="도로명 주소 (주소 찾기로 넣거나 직접 적어요)" aria-label="주소" autocomplete="address-line1"></label>' +
      '<label class="w">상세 주소<input name="' + n("addr2") + '" value="' + esc(a.addr2 || "") + '" maxlength="80" placeholder="동 · 호수 · 건물 이름" autocomplete="address-line2"></label>' +
      '<label class="w">배송 요청사항<select name="' + n("memo") + '" data-v-memo><option value="">선택 안 함</option>' + MEMOS.map((x) => "<option" + (x === memo ? " selected" : "") + ">" + x + "</option>").join("") + '<option value="__"' + (known ? "" : " selected") + '>직접 적기</option></select><input name="' + n("memo2") + '" value="' + esc(known ? "" : memo) + '" maxlength="100" placeholder="요청사항을 적어 주세요"' + (known ? " hidden" : "") + "></label></div>";
  }
  function shipBox(m) {
    const a = m.addr || { name: m.name, phone: m.phone || "" };
    return '<section class="vd-co-box vd-co-ship"><h2>' + icon("truck", "sm") + "배송지</h2>" + (m.addr ? '<p class="vd-co-saved">' + icon("check", "xs") + "지난번에 쓴 배송지를 넣어 뒀어요</p>" : "") + shipFields(a) +
      '<label class="vd-co-keep"><input type="checkbox" name="ssave" checked><span>다음에도 이 배송지 쓰기</span></label>' +
      '<p class="vd-co-priv">' + icon("shieldCheck", "xs") + "<span>배송을 위해 받는 분 이름 · 휴대폰 · 주소를 택배사(" + esc(shipSet().carrier) + ")에 전달해요 (개인정보 처리 위탁 · 배송이 끝나면 택배사 보관 기간에 따라 지워져요).</span></p></section>";
  }
  /** 배송지 칸 읽기 → { ok, a: {name, phone, zip, addr1, addr2, memo} } | { ok:false, msg, el } */
  function shipRead(f, pre) {
    const g = (k) => f.elements[(pre || "s") + k], memoSel = g("memo") ? g("memo").value : "";
    const a = { name: g("name").value.trim(), phone: g("phone").value.trim().replace(/\s/g, ""), zip: g("zip").value.replace(/\D/g, ""), addr1: g("addr1").value.trim(), addr2: g("addr2").value.trim(), memo: (memoSel === "__" ? (g("memo2").value || "") : memoSel).trim().slice(0, 100) };
    if (!a.name) return { ok: false, msg: "받는 분 이름을 적어 주세요.", el: g("name") };
    if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(a.phone)) return { ok: false, msg: "받는 분 휴대폰 번호를 010-0000-0000처럼 적어 주세요.", el: g("phone") };
    if (a.zip && a.zip.length !== 5) return { ok: false, msg: "우편번호 5자리를 확인해 주세요.", el: g("zip") };
    if (a.addr1.length < 5) return { ok: false, msg: "주소를 찾거나 적어 주세요.", el: g("addr1") };
    if (!a.addr2) return { ok: false, msg: "상세 주소(동 · 호수)를 적어 주세요. 없으면 ‘없음’이라고 적어 주세요.", el: g("addr2") };
    return { ok: true, a };
  }
  const POSTCODE = "https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
  function addrFind(btn) {
    const f = btn.closest("form"), pre = btn.dataset.pre || "s", box = f && f.querySelector("[data-addr-pop]"); if (!f || !box) return;
    if (!box.hidden) { box.hidden = true; box.innerHTML = ""; return; }
    const fail = () => { box.hidden = true; toast("주소 검색이 안 돼요. 직접 적어 주세요.", "warn"); const x = f.elements[pre + "addr1"]; if (x) x.focus(); };
    loadJs(POSTCODE).then(() => {
      const D = window.daum || window.kakao; if (!D || !D.Postcode) return fail();
      box.hidden = false; box.innerHTML = "";
      new D.Postcode({ width: "100%", height: "100%", oncomplete: (d) => {
        const extra = [d.bname && /[동로가]$/.test(d.bname) ? d.bname : "", d.buildingName && d.apartment === "Y" ? d.buildingName : ""].filter(Boolean).join(", ");
        f.elements[pre + "zip"].value = d.zonecode || "";
        f.elements[pre + "addr1"].value = (d.roadAddress || d.address || "") + (extra ? " (" + extra + ")" : "");
        box.hidden = true; box.innerHTML = ""; const x = f.elements[pre + "addr2"]; if (x) x.focus();
      } }).embed(box);
    }, fail);
  }
  /** 결제 화면 무통장 안내: 계좌(복사) · 예금주 · 입금 기한 · 입금자명 — 무통장을 고르면 펼쳐져요 */
  function bankBox(b, m, k) {
    const first = payFirst() === "bank", days = Number(V().settings.payDays) || 3;
    return '<div class="vd-co-bank' + (first ? " on" : "") + '" data-bank-note><dl class="vd-bank-dl"><div><dt>입금 계좌</dt><dd><b>' + esc(b.bank) + ' <span class="vd-accno">' + esc(b.account) + '</span></b><button type="button" class="vd-copy" data-v="copy" data-t="' + esc(String(b.account).replace(/[^0-9-]/g, "")) + '">계좌 복사</button></dd></div><div><dt>예금주</dt><dd>' + esc(b.holder) + "</dd></div><div><dt>입금 기한</dt><dd>주문 후 " + days + "일 안</dd></div></dl>" +
      '<label class="vd-co-dep">입금자명 <small>통장에 찍히는 이름</small><input name="depositor" value="' + esc(String(m.name || "").replace(/\s+/g, "")) + '" maxlength="20" autocomplete="off"></label>' +
      '<div class="vd-co-cash"><b>현금영수증</b><div class="vd-co-cash-o">' + [["", "신청 안 함"], ["p", "소득공제용"], ["b", "지출증빙용"]].map((x, i) => '<label><input type="radio" name="cashType" value="' + x[0] + '"' + (i === 0 ? " checked" : "") + "><span>" + x[1] + "</span></label>").join("") + '</div><input name="cashNo" inputmode="numeric" maxlength="13" placeholder="휴대폰 번호 (- 없이)" value="' + esc(String(m.phone || "").replace(/[^0-9]/g, "")) + '" aria-label="현금영수증 번호" hidden><small data-cash-note hidden>입금이 확인되면 발급해 드려요. 도서 구입비는 소득공제용으로 신청하면 도서 · 공연비 소득공제에 들어갈 수 있어요.</small></div>' +
      "<p>" + icon("check", "xs") + "<span>입금자명과 금액이 주문과 같으면 " + (bankAuto() ? "<b>24시간 자동으로 확인</b>돼서" : "확인되는 대로") + " 바로 " + (k === "tea" ? "강사님께 신청이 전달돼요." : k === "book" ? "책을 준비해서 보내 드려요." : "수강할 수 있어요.") + " 이름이 다르면 확인이 늦어질 수 있어요.</span></p></div>";
  }
  /** 결제 화면 ‘얼리버드 혜택’ 금액 (2026-12-29 · 격차 결제 화면처럼 정가 → 할인 → 얼리버드 혜택 → 쿠폰 → 최종): 얼리버드 · 단계 가격이 판매가보다 싼 만큼
   *  수강권은 그 수강권의 판매가(reg) 기준 · 재수강이면 재수강 할인 전 금액(was) 기준 · 얼리버드가 아니면 0 */
  function coEbOff(p, plan, qty) {
    if (!ebName(p)) return 0;
    return Math.max(0, plan ? plan.reg - (plan.rb ? plan.was : plan.sale) : (basePrice(p) - priceOf(p)) * (qty || 1));
  }
  /** 결제할 때 화면이 보던 얼리버드 단계 키 (2027-01-01 선착순 수량) — 그 단계 자리가 방금 다 찼으면 서버가 그렇게 알려 줘요 (무료 LIVE 얼리버드 · 추가 상품은 "") */
  const coTk = (p, k) => (k === "course" && !ebOf(p) ? (tierOf(p) || {}).k || "" : "");
  /** 카드 12개월 할부 시 한 달 금액: 5만 원 이상 · 카드로 낼 수 있을 때만 (수강권 ‘월 가격’과 같은 100원 올림) · 무이자는 카드사 행사마다 달라서 약속하지 않아요 */
  const coMo = (p, tot) => (tot >= 50000 && payOpts(p).some((z) => z[0] === "card" && !z[3]) ? perMonth(tot, 12) : 0);
  // 수강권 · 코칭권 · 쿠폰(수강권에만) · 포인트를 반영한 결제 금액
  function coCalc(f) {
    const p = product(f.dataset.vdPay), m = me(); if (!p || !m) return null;
    const k = f.dataset.kind || "course", c = coachOf(p), el = f.elements;
    let plan = null, list, pr, coach = 0, qty = 1, ship = 0;
    if (k === "course" && isBook(p)) { const sl = stockLeft(p), mx = Math.max(1, Math.min(BOOK_MAX, sl == null ? BOOK_MAX : sl)); qty = Math.max(1, Math.min(mx, Math.floor(Number(el.qty && el.qty.value) || 1))); pr = priceOf(p) * qty; list = Math.max(Number(p.price) || 0, priceOf(p)) * qty; ship = shipFeeOf(p); }
    else if (k === "course") { plan = plansOf(p).length ? planFor(p, el.plan ? el.plan.value : 0, m.id) : null; pr = plan ? plan.sale : priceOf(p); list = plan ? plan.list : Number(p.price) || 0; coach = c && el.coach && el.coach.checked ? c.price : 0; }
    else { pr = k === "extend" ? ((extendOf(p) || {}).sale || 0) : k === "coach" ? ((c || {}).price || 0) : ((teaOf(p) || {}).price || 0); list = pr; }
    const sel = k === "course" && f.coupon && !(plan && plan.rb) ? f.coupon.value : "", y = sel ? myCoupons(m.id).find((z) => z.x.id === sel && z.st === "ok") : null;
    const cp = y ? couponOff(y.c, p, pr) : 0, sum = pr + coach + ship, maxPt = Math.max(0, Math.min(Number(m.points) || 0, sum - cp));
    let pt = f.points ? Math.floor(Number(f.points.value) || 0) : 0; pt = Math.max(0, Math.min(pt, maxPt));
    return { p, k, plan, c, list, pr, coach, y, cp, pt, maxPt, qty, ship, eb: k === "course" ? coEbOff(p, plan, qty) : 0, tot: Math.max(0, sum - cp - pt) };
  }
  function coPaint(f) {
    const r = coCalc(f); if (!r) return;
    const q = (s) => f.querySelector(s);
    f.querySelectorAll("[data-co-plan]").forEach((x) => { x.textContent = r.plan ? r.plan.label : ""; });
    if (q("[data-co-list]")) q("[data-co-list]").textContent = won(r.list);
    if (q("[data-co-qty]")) q("[data-co-qty]").textContent = r.qty;
    if (f.qty && document.activeElement !== f.qty && Number(f.qty.value) !== r.qty) f.qty.value = String(r.qty);
    const disc = r.list - r.pr - r.eb;
    if (q("[data-co-disc]")) { q("[data-co-disc]").textContent = "-" + won(disc); q("[data-co-disc-row]").hidden = !(disc > 0); }
    if (q("[data-co-eb]")) { q("[data-co-eb]").textContent = "-" + won(r.eb); q("[data-co-eb-row]").hidden = !(r.eb > 0); }
    if (q("[data-co-coach-row]")) q("[data-co-coach-row]").hidden = !r.coach;
    f.querySelectorAll(".vd-co-plans .vd-plan").forEach((x) => x.classList.toggle("on", x.querySelector("input").checked));
    const ad = q(".vd-co-box .vd-addon"); if (ad) ad.classList.toggle("on", !!r.coach);
    if (f.coupon) Array.from(f.coupon.options).forEach((o) => { if (!o.value) return; const y = myCoupons(me().id).find((z) => z.x.id === o.value); if (y) o.textContent = y.c.name + " (-" + won(couponOff(y.c, r.p, r.pr)) + ")"; });
    if (q("[data-co-cp]")) q("[data-co-cp]").textContent = "-" + won(r.cp);
    if (q("[data-co-pt]")) q("[data-co-pt]").textContent = "-" + won(r.pt);
    if (f.points && document.activeElement !== f.points && f.points.value !== "" && Number(f.points.value) !== r.pt) f.points.value = r.pt ? String(r.pt) : "";
    q("[data-co-tot]").textContent = won(r.tot);
    const ins = q("[data-co-inst]"); if (ins) { const mo = coMo(r.p, r.tot); ins.hidden = !mo; q("[data-co-mo]").textContent = "월 " + won(mo); }
    const shut = SRV() && r.tot > 0 && payOpts(r.p).every((z) => z[3]), cb = q("[data-co-btn]");
    cb.textContent = shut ? "결제 준비 중" : r.pr + r.coach + r.ship === 0 ? (isEvent(r.p) ? "무료 LIVE 신청하기" : "무료로 수강 시작") : r.tot === 0 ? "0원 결제하기" : won(r.tot) + (r.k === "tea" ? " 결제하고 신청하기" : " 결제하기");
    cb.disabled = shut;
    const pay = q("[data-co-pay]"); if (pay) pay.classList.toggle("is-off", r.tot === 0);
  }
  function pageOrder(no) {
    const o = V().orders.find((x) => x.no === no), m = me();
    if (!o || !m || o.mid !== m.id) return shell("", '<div class="vd-wrap">' + emptyBox("alert", "주문을 찾을 수 없어요", "", '<a class="vd-btn vd-btn-o" href="#/vod/my/orders">주문 · 결제 내역</a>') + "</div>");
    const b = bankOf(o), pend = o.status === "pending", p = product(o.pid), t = typeOf(p), k = kindOf(o), sibs = V().orders.filter((x) => x.grp === o.no), total = o.amount + sibs.reduce((a, x) => a + (Number(x.amount) || 0), 0), ptAll = (o.pointOff || 0) + sibs.reduce((a, x) => a + (Number(x.pointOff) || 0), 0);
    const go = !p ? "" : k === "coach" ? ["dg", "message", "1:1 코칭 질문하러 가기"] : k === "tea" ? ["#/vod/my/addons", "calendar", "신청 내역 보기"] : k === "extend" ? ["#/vod/learn/" + p.id, "play", "다시 이어서 듣기"] : t === "book" ? ["#/vod/my/ship", "truck", "배송 조회하기"] : t === "ebook" ? ["#/vod/my/ebooks", "book", "전자책 내려받기"] : isEvent(p) ? ["#/vod/learn/" + p.id, "calendar", "입장 안내 보기"] : ["#/vod/learn/" + p.id, "play", "강의 시작하기"];
    const h = pend ? "주문이 접수됐어요" : k === "extend" ? "연장이 완료됐어요" : k === "coach" ? "1:1 코칭권이 준비됐어요" : k === "tea" ? "TEA TIME 신청이 접수됐어요" : o.amount === 0 && !o.couponOff && !o.pointOff ? (p && isFreeEv(p) ? "무료 LIVE 신청이 완료됐어요" : "수강신청이 완료됐어요") : "결제가 완료됐어요";
    const sub = pend && o.ship ? "입금이 확인되면 책을 준비해서 보내 드려요. 아래 " + (o.method === "vbank" ? "가상계좌" : "계좌") + "로 입금해 주세요." : !pend && o.ship ? "결제 후 " + (Number(shipSet().outDays) || 2) + "일 안에(주말 · 공휴일 빼고) 책을 보내 드려요. 보내면 송장 번호를 마이페이지 › 종이책 · 배송 조회에 올려 드려요." : pend ? (o.method === "vbank" ? "아래 가상계좌로 입금하면 자동으로 확인돼 바로 이용할 수 있어요." : bankAuto() ? "아래 계좌로 입금하면 24시간 자동으로 확인돼 바로 이용할 수 있어요." : "아래 계좌로 입금하면 확인되는 대로 바로 이용할 수 있어요.") : k === "extend" ? DB.date.fmtFull(DB.date.toStr(new Date(accessEnd(o.mid, o.pid)))) + "까지 다시 들을 수 있어요. 진도 · 노트는 그대로예요." : k === "coach" ? "두잉고 강의실 › 1:1 코칭 질문에서 바로 질문할 수 있어요." : k === "tea" ? "강사님이 희망 날짜를 보고 일정을 확정하면 마이페이지와 문자로 알려 드려요." : t === "ebook" ? "마이페이지 › 전자책에서 바로 내려받을 수 있어요." : isEvent(p) ? "마이페이지 › LIVE · 오프라인에서 입장 안내를 확인할 수 있어요." : "내 강의실에서 바로 시작할 수 있어요." + (sibs.some((x) => kindOf(x) === "coach") ? " 1:1 코칭권도 함께 준비됐어요." : "");
    return shell("", '<div class="vd-wrap vd-done"><span class="vd-done-ic' + (pend ? " pend" : "") + '">' + icon(pend ? "clock" : "check") + "</span><h1>" + h + "</h1><p>" + sub + "</p>" +
      '<dl class="vd-done-dl"><div><dt>주문 번호</dt><dd>' + esc(o.no) + "</dd></div><div><dt>상품</dt><dd>" + esc(o.title) + (optTxt(o) ? "<br><small>" + esc(optTxt(o)) + "</small>" : "") + "</dd></div>" + sibs.map((x) => "<div><dt>함께 산 상품</dt><dd>" + esc(optTxt(x)) + " <small>" + won(x.amount) + "</small></dd></div>").join("") + (o.couponOff ? "<div><dt>쿠폰 할인</dt><dd>-" + won(o.couponOff) + " <small>" + esc(o.couponName || "") + "</small></dd></div>" : "") + (o.ship ? "<div><dt>배송지</dt><dd>" + esc(o.ship.name || "") + " · " + esc(o.ship.phone || "") + "<br><small>" + (o.ship.zip ? "(" + esc(o.ship.zip) + ") " : "") + esc((o.ship.addr1 || "") + " " + (o.ship.addr2 || "")) + "</small></dd></div>" : "") + (ptAll ? "<div><dt>포인트</dt><dd>-" + won(ptAll) + "</dd></div>" : "") + "<div><dt>결제 금액</dt><dd><b>" + won(total) + "</b></dd></div>" + (pend ? '<div class="vd-done-bank"><dt>입금 계좌</dt><dd><b>' + esc(b.bank) + ' <span class="vd-accno">' + esc(b.account) + '</span></b> <button type="button" class="vd-copy" data-v="copy" data-t="' + esc(String(b.account).replace(/[^0-9-]/g, "")) + '">계좌 복사</button><br><small>' + (b.vbank ? "가상계좌 · 이 주문 전용 계좌예요" : "예금주 " + esc(b.holder)) + "</small></dd></div>" + (b.vbank ? "" : "<div><dt>입금자명</dt><dd><b>" + esc(o.depositor || (o.buyer && o.buyer.name) || m.name) + "</b><br><small>이 이름 · 이 금액으로 입금해 주세요</small></dd></div>") + "<div><dt>입금 기한</dt><dd>" + esc(fmtDue(dueOf(o))) + "까지</dd></div>" : "") + "</dl>" +
      (!pend && p && dgOpen(p) ? dgCard(p, "vd-dg-done") : "") +
      '<div class="vd-done-btns">' + (!pend && p && isEvent(p) && p.kakao ? '<a class="vd-btn vd-btn-kakao" href="' + esc(p.kakao) + '" target="_blank" rel="noopener">' + icon("message", "sm") + "카카오톡 오픈채팅방 입장하기</a>" : "") + (pend ? '<a class="vd-btn vd-btn-o" href="#/vod/my/pending">결제 대기 보기</a>' : go && go[0] === "dg" ? '<button type="button" class="vd-btn vd-btn-p" data-v="dg" data-p="' + esc(p.id) + '" data-to="#/qna/requests/new">' + icon(go[1], "sm") + go[2] + "</button>" : go ? '<a class="vd-btn vd-btn-p" href="' + go[0] + '">' + icon(go[1], "sm") + go[2] + "</a>" : "") + '<a class="vd-btn vd-btn-o" href="#/vod">다른 클래스 둘러보기</a></div></div>');
  }
  /* ---------- 마이페이지 (패스트캠퍼스 me/home: 왼쪽 프로필 · 묶음 메뉴 / 오른쪽 홈 · 긱스쿨 9개 메뉴) ---------- */
  const MYNAV = [["강의장", [["classes", "내 강의실", "monitorPlay"], ["free", "무료강의", "sparkles"], ["vod", "VOD 강의", "video"], ["addons", "1:1 코칭 · TEA TIME", "message"], ["ebooks", "전자책", "book"], ["live", "LIVE · 오프라인", "calendar"], ["alarm", "오픈 알림", "bell"], ["likes", "찜 · 관심 분야", "heart"]]],
    ["구매", [["pending", "결제 대기", "clock"], ["orders", "주문 · 결제 내역", "file"], ["ship", "종이책 · 배송 조회", "truck"], ["coupons", "쿠폰", "coins"], ["points", "포인트", "award"]]],
    ["활동", [["reviews", "내 수강 후기", "star"], ["posts", "다짐 한마디", "message"], ["badges", "내 배지", "trophy"]]],
    // 알림 설정(push · 2026-12-16): 앱(window.DC_APP)에서만 — 웹에는 앱 알림이 없어요 (app-push.js 가 칸을 채워요)
    ["계정", [["account", "회원 정보 수정", "user"], ["devices", "기기 관리", "monitorPlay"]].concat(window.DC_APP ? [["push", "알림 설정", "bell"]] : []).concat([["help", "고객센터 · 1:1 문의", "headset"], ["withdraw", "회원 탈퇴", "userX"]])]];
  const MYT = { "": "홈" }; MYNAV.forEach((g) => g[1].forEach((x) => { MYT[x[0]] = x[1]; }));
  const BADGES = [["start", "첫 수강", "강의를 처음 시작했어요", "play", "VOD 강의를 시작하면 받아요"], ["clip10", "클립 10개", "강의 10개를 끝까지 봤어요", "check", "강의 10개를 끝까지 보면 받아요"], ["done", "첫 완강", "클래스 하나를 끝까지 들었어요", "trophy", "클래스 하나를 완강하면 받아요"], ["streak3", "3일 연속", "3일 연속으로 공부했어요", "flame", "3일 연속 공부하면 받아요"], ["review", "첫 후기", "수강 후기를 남겼어요", "star", "수강 후기를 쓰면 받아요"], ["pledge", "다짐 한마디", "다짐을 남겼어요", "message", "다짐 한마디를 남기면 받아요"], ["ebook", "첫 전자책", "전자책을 처음 받았어요", "book", "전자책을 사면 받아요"], ["live", "현장 출석", "LIVE · 오프라인 강의를 신청했어요", "users", "LIVE · 오프라인 강의를 신청하면 받아요"]];
  const myBlk = (title, more, body, cls) => '<section class="vd-my-blk' + (cls ? " " + cls : "") + '"><div class="vd-my-blk-h"><h3>' + title + "</h3>" + (more ? '<a href="' + more + '">전체보기' + icon("chevRight", "xs") + "</a>" : "") + "</div>" + body + "</section>";
  const myEmpty = (text, label, href) => '<div class="vd-my-empty"><p>' + text + "</p>" + (label ? '<a class="vd-btn vd-btn-line vd-btn-sm" href="' + href + '">' + label + "</a>" : "") + "</div>";
  /* 기기 관리: 이 브라우저를 기기로 등록 (시안: 이 브라우저에 저장 · 정식: 서버에서 기기 4대 제한) */
  const DEV_MAX = 4;
  function devId() { let id = ""; try { id = localStorage.getItem("dc:dev") || ""; if (!id) { id = "dv-" + Math.random().toString(36).slice(2, 10); localStorage.setItem("dc:dev", id); } } catch (e) { id = "dv-this"; } return id; }
  function devName() {
    const ua = navigator.userAgent || "", os = /iPhone|iPad/.test(ua) ? (/iPad/.test(ua) ? "iPad" : "iPhone") : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows PC" : "PC";
    const br = /Edg\//.test(ua) ? "Edge" : /Whale\//.test(ua) ? "웨일" : /SamsungBrowser/.test(ua) ? "삼성 인터넷" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "브라우저";
    return { name: os + " · " + br, kind: /iPhone|Android.*Mobile/.test(ua) ? "모바일" : /iPad|Android/.test(ua) ? "태블릿" : "PC" };
  }
  function myDevices(m) {
    const list = (m.devices = Array.isArray(m.devices) ? m.devices : []), id = devId(), n = devName(), t = now();
    let me = list.find((x) => x.id === id);
    if (!me) { if (!list.length && m.id === "vm-demo") list.push({ id: "dv-demo-phone", name: "iPhone · Safari", kind: "모바일", first: t - 40 * 864e5, last: t - 2 * 864e5 }); me = { id, name: n.name, kind: n.kind, first: t, last: t }; list.unshift(me); while (list.length > DEV_MAX) list.pop(); save(); }
    else if (t - me.last > 6e4) { me.last = t; save(); }
    return list.slice().sort((a, b) => (a.id === id ? -1 : b.id === id ? 1 : b.last - a.last));
  }
  // 결제창만 열고 끝내지 않은 주문(ready) · 결제가 안 된 주문(failed)은 회원 화면에 보이지 않아요 — 예전에는 주문 · 결제 내역에 ‘결제 완료’로 보였어요 (4단계 결제 시험에서 찾음)
  //  (휴대폰 결제에서 돌아오는 주문 확인 화면 #/vod/order/… 은 이 목록을 쓰지 않아요)
  const NOT_ORDER = { ready: 1, failed: 1 };
  function myData(m) {
    const v = V(), seen = {};
    const mine = v.orders.filter((o) => o.mid === m.id && o.status === "paid" && isAccess(o)).sort((a, b) => b.at - a.at).map((o) => ({ o, p: product(o.pid) })).filter((x) => x.p && !seen[x.p.id] && (seen[x.p.id] = 1));
    const vods = mine.filter((x) => typeOf(x.p) === "vod"), ing = vods.filter((x) => pctDone(m.id, x.p.id) < 100), done = vods.filter((x) => pctDone(m.id, x.p.id) >= 100);
    const doneL = vods.reduce((a, x) => a.concat(lessons(x.p).filter((l) => prog(m.id, x.p.id).done[l.id])), []);
    const likes = (v.likes[m.id] || []).map(product).filter(Boolean), orders = v.orders.filter((o) => o.mid === m.id && !NOT_ORDER[o.status]).sort((a, b) => b.at - a.at);
    const rv = v.reviews.filter((r) => r.mid === m.id).sort((a, b) => b.at - a.at), pl = v.pledges.filter((x) => x.mid === m.id).sort((a, b) => b.at - a.at), cps = myCoupons(m.id);
    const d = { mine, vods, ing, done, doneL, likes: likes.filter((p) => p.status !== "soon"), alarm: likes.filter((p) => p.status === "soon"), orders, pending: orders.filter((o) => o.status === "pending"), rv, pl, cps, cpOk: cps.filter((y) => y.st === "ok"),
      free: vods.filter((x) => Number(x.p.price) === 0), paidV: vods.filter((x) => Number(x.p.price) > 0), ebooks: mine.filter((x) => typeOf(x.p) === "ebook"), live: mine.filter((x) => isEvent(x.p)).sort((a, b) => eventTime(a.p) - eventTime(b.p)), streak: streakOf(m.id) };
    const has = { start: vods.length > 0, clip10: doneL.length >= 10, done: done.length > 0, streak3: d.streak >= 3, review: rv.length > 0, pledge: pl.length > 0, ebook: d.ebooks.length > 0, live: d.live.length > 0 };
    d.badges = BADGES.map((b) => ({ b, on: !!has[b[0]] }));
    d.coaches = v.orders.filter((o) => o.mid === m.id && kindOf(o) === "coach" && o.coach && o.status === "paid").sort((a, b) => b.paidAt - a.paidAt);
    d.teas = v.orders.filter((o) => o.mid === m.id && kindOf(o) === "tea" && o.tea && o.status !== "refunded" && o.status !== "canceled").sort((a, b) => b.at - a.at);
    d.addN = d.coaches.filter((o) => o.paidAt + (Number(o.coach.days) || 180) * 864e5 > now() && (Number(o.coach.n) || 0) > (Number(o.coach.used) || 0)).length + d.teas.filter((o) => ["req", "ok"].indexOf((o.tea || {}).st) >= 0).length;
    // 테스트 계정 (2027-01-01): 산 적 없이 테스트로 여는 VOD 강의 · 전자책 — 주문이 없어서 o 는 null (구매 목록 · 학습 통계 · 배지에는 넣지 않아요 · 오픈 예정은 뒤로)
    const test = isTester(m.id) ? v.products.filter((p) => !seen[p.id] && testOnly(m.id, p.id)).map((p) => ({ o: null, p })).sort((a, b) => (a.p.status === "soon") - (b.p.status === "soon")) : [];
    d.testV = test.filter((x) => typeOf(x.p) === "vod"); d.testEb = test.filter((x) => typeOf(x.p) === "ebook");
    return d;
  }
  const TEST_NOTE = "테스트 계정이에요 · 결제 없이 모든 VOD 강의 · 전자책(판매 중 · 오픈 예정)을 볼 수 있어요. 주문 · 매출 · 수강생 수에는 잡히지 않고, 테스트로 연 강의에는 후기를 남길 수 없어요.";
  function calHtml(m) {
    const s = (V().studyLog || {})[m.id] || {}, t = today(), x = DB.date.parseDate(t), y = x.getFullYear(), mo = x.getMonth(), first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
    const ymd = (d) => y + "-" + String(mo + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0"), cnt = Object.keys(s).filter((k) => k.slice(0, 7) === t.slice(0, 7)).length;
    return '<div class="vd-cal"><div class="vd-cal-h"><b>' + y + "년 " + (mo + 1) + "월</b><small>이번 달 " + cnt + "일 공부했어요</small></div><div class=\"vd-cal-g\">" + DOWK.map((w) => "<i>" + w + "</i>").join("") + Array.from({ length: first }, () => "<span></span>").join("") +
      Array.from({ length: days }, (_, i) => { const k = ymd(i + 1); return '<span class="' + (s[k] ? "on" : "") + (k === t ? " today" : "") + (k > t ? " fut" : "") + '"' + (s[k] ? ' title="' + s[k] + '번 공부"' : "") + ">" + (i + 1) + "</span>"; }).join("") + "</div></div>";
  }
  /** 내 강의실 카드의 환불 안내 — 결제 후 N일 이내 · 재생 전(바로 100% 취소 가능)일 때만 → { note } | null (지나면 버튼이 없어져요) */
  function rfCard(o) {
    if (!o || o.status !== "paid" || kindOf(o) !== "course" || !(o.amount > 0)) return null;
    const q = instantOf(o); if (!q.ok) return null;
    const ev = isEvent(product(o.pid) || {});
    return { q, note: q.left == null ? "지금 취소하면 100% 환불돼요" : ev ? "강의 " + rfSet().eventDays + "일 전까지 100% 환불 · " + q.left + "일 남음" : "아직 재생 전이라 100% 환불할 수 있어요 · " + q.left + "일 남음" };
  }
  const myCls = (m, list) => '<div class="vd-sroom">' + list.map(({ o, p }) => {
    const ev = isEvent(p), lz = lessons(p), dn = lz.filter((l) => prog(m.id, p.id).done[l.id]).length, pc = pctDone(m.id, p.id), end = accessEnd(m.id, p.id), live = ev ? !eventPast(p) || owns(m.id, p.id) : end > now(), lim = typeOf(p) === "vod" && end && end !== Infinity;
    const dl = lim && live ? Math.max(0, daysLeft(m.id, p.id)) : null, rb = !live && typeOf(p) === "vod" && canRebuy(m.id, p.id) ? rebuyOf(m.id, p) : 0, soon = false, cl = live && coachOf(p) ? coachLeft(m.id, p.iid) : 0;
    const last = lz.find((l) => l.id === prog(m.id, p.id).last), go = ev ? (typeOf(p) === "live" ? "입장 안내 보기" : "참석 안내 보기") : pc >= 100 ? "다시 보기" : pc ? "이어서 학습하기" : "학습 시작하기";
    const chip = priceOf(p) === 0 ? (typeOf(p) === "live" ? "무료 LIVE" : "무료 특강") : CHIP[typeOf(p)] || "클래스", tst = !ev && testOnly(m.id, p.id), dgo = !ev && dgGo(m.id, p);
    const state = tst ? '<span class="vd-sroom-st test">테스트</span>' : ev ? (eventPast(p) ? '<span class="vd-sroom-st end">종료</span>' : '<span class="vd-sroom-st">' + esc(fmtLive(p.eventAt)) + "</span>") : !live ? '<span class="vd-sroom-st end">수강 기간 끝</span>' : pc >= 100 ? '<span class="vd-sroom-st ok">수강 완료</span>' : dl != null ? '<span class="vd-sroom-st' + (dl <= 30 ? " warn" : "") + '">D-' + dl + "</span>" : '<span class="vd-sroom-st">평생 소장</span>';
    const rq = rfCard(o), rfn = rq ? '<span class="vd-sroom-rfn">' + icon("shieldCheck", "xs") + esc(rq.note) + "</span>" : "";
    const cta = live ? (dgo ? '<button type="button" class="vd-btn vd-btn-p vd-sroom-go" data-v="dg" data-p="' + esc(p.id) + '">' + icon("play", "xs") + go + "</button>" : '<a class="vd-btn vd-btn-p vd-sroom-go" href="#/vod/learn/' + esc(p.id) + '">' + icon(ev ? "calendar" : "play", "xs") + go + "</a>")
      : rb ? '<a class="vd-btn vd-btn-p vd-sroom-go" href="#/vod/p/' + esc(p.id) + '">' + icon("refresh", "xs") + "재수강 " + rb + "% 할인으로 다시 듣기</a>" : "";
    return '<article class="vd-sroom-it' + (live ? "" : " exp") + '"><a class="vd-sroom-th" href="#/vod/' + (live ? "learn/" : "p/") + esc(p.id) + '">' + thumbArt(p) + (live && !ev ? '<i class="vd-sroom-play" aria-hidden="true">' + icon("play") + "</i>" : "") + "</a>" +
      '<div class="vd-sroom-b"><div class="vd-sroom-top"><span class="vd-kchip vd-kchip-' + (priceOf(p) === 0 ? "free" : typeOf(p)) + '">' + esc(chip) + "</span>" + state + "</div>" +
        '<a class="vd-sroom-t" href="#/vod/p/' + esc(p.id) + '">' + esc(p.title) + '</a><span class="vd-sroom-cr">' + esc(p.creator || "") + " · " + esc(catLb(p)) + "</span>" +
        (ev ? '<span class="vd-sroom-info">' + icon("calendar", "xs") + esc(fmtEvent(p.eventAt, true)) + " · " + (typeOf(p) === "live" ? viaOf(p) : esc(placeShort(p.place) || "현장")) + "</span>"
          : '<div class="vd-sroom-pg"><div class="vd-sroom-bar"><i style="width:' + pc + '%"></i></div><span><b>' + pc + "%</b><small>" + dn + " / " + lz.length + "강</small></span></div>" +
            '<span class="vd-sroom-info">' + (last ? icon("clock", "xs") + "최근 학습 · " + esc(last.title) : icon("sparkles", "xs") + "아직 시작 전이에요. 1강부터 가볍게 시작해 보세요") + "</span>") +
        '<span class="vd-sroom-sub">' + (tst ? "테스트 계정 · 구매 없이 열린 강의" : lim ? (live ? DB.date.fmtFull(DB.date.toStr(new Date(end))) + "까지 수강" : DB.date.fmtFull(DB.date.toStr(new Date(end))) + "에 수강 기간이 끝났어요") : ev ? "주문 " + esc(o.no) : "평생 소장") + (cl ? " · 1:1 코칭 " + cl + "회 남음" : "") + (live && dgo ? " · 두잉고 강의실에서 열려요" : "") + "</span>" + rfn + "</div>" +
      '<div class="vd-sroom-act">' + cta + '<a class="vd-btn vd-btn-o vd-sroom-sec" href="#/vod/p/' + esc(p.id) + '">강의 상세</a>' + (rq ? '<button type="button" class="vd-btn vd-btn-line vd-sroom-rf" data-v="rf-now" data-no="' + esc(o.no) + '">' + icon("refresh", "xs") + "환불하기</button>" : "") + (soon ? '<a class="vd-sroom-more" href="#/vod/checkout/' + esc(p.id) + '?item=extend">' + icon("refresh", "xs") + "미리 1년 연장하기</a>" : "") + "</div></article>";
  }).join("") + "</div>";
  const myClsOld = (m, list) => '<div class="vd-mycls">' + list.map(({ o, p }) => {
    const pc = pctDone(m.id, p.id), end = accessEnd(m.id, p.id), live = end > now(), lim = typeOf(p) === "vod" && end && end !== Infinity, ext = !live && typeOf(p) === "vod" ? extendOf(p) : null, soon = live && lim && canExtend(m.id, p.id), cl = live && coachOf(p) ? coachLeft(m.id, p.iid) : 0, go = pc >= 100 ? "다시 보기" : pc ? "이어 보기" : "강의 시작";
    return '<article class="vd-mycl' + (live ? "" : " exp") + '"><a class="vd-mycl-th" href="#/vod/' + (live ? "learn/" : "p/") + esc(p.id) + '">' + thumbArt(p) + "</a><div><small>" + esc(p.creator) + " · " + esc(catLb(p)) + "</small><b>" + esc(p.title) + '</b><div class="vd-prog"><i style="width:' + pc + '%"></i></div><span class="vd-mycl-m">진도율 <b>' + pc + "%</b> · " + (lim ? (live ? DB.date.fmtFull(DB.date.toStr(new Date(end))) + "까지" + (soon ? ' <em class="vd-mycl-d">D-' + Math.max(0, daysLeft(m.id, p.id)) + "</em>" : "") : DB.date.fmtFull(DB.date.toStr(new Date(end))) + " 수강 기간 끝") : "평생 소장") + "</span>" +
      (live && dgOpen(p) ? '<button type="button" class="vd-btn vd-btn-p vd-btn-sm" data-v="dg" data-p="' + esc(p.id) + '">' + icon("play", "xs") + go + '</button><small class="vd-mycl-dgl">' + icon("book", "xs") + "두잉고 강의실에서 열려요</small>" : live ? '<a class="vd-btn vd-btn-p vd-btn-sm" href="#/vod/learn/' + esc(p.id) + '">' + icon("play", "xs") + go + "</a>" : "") +
      (ext && canRebuy(m.id, p.id) ? '<a class="vd-btn vd-btn-p vd-btn-sm vd-mycl-ext" href="#/vod/p/' + esc(p.id) + '">' + icon("refresh", "xs") + "재수강 " + rebuyOf(m.id, p) + "% 할인으로 다시 듣기</a>" : "") +
      (soon ? '<a class="vd-mycl-more" href="#/vod/checkout/' + esc(p.id) + '?item=extend">' + icon("refresh", "xs") + "미리 1년 연장하기</a>" : "") +
      (cl ? '<small class="vd-mycl-dgl">' + icon("message", "xs") + "1:1 코칭 " + cl + "회 남음</small>" : "") + "</div></article>";
  }).join("") + "</div>";

  /* 마이페이지 공통 카드: 썸네일 · 이름표 · 제목 · 설명 · 버튼 (내 강의실 카드와 같은 모양) */
  const rcCard = (o) => '<article class="vd-rc' + (o.cls ? " " + o.cls : "") + '">' + (o.th ? '<a class="vd-rc-th" href="' + esc(o.href || "#") + '">' + o.th + (o.over || "") + "</a>" : "") +
    '<div class="vd-rc-b">' + (o.chips ? '<div class="vd-rc-top">' + o.chips + "</div>" : "") + '<b class="vd-rc-t">' + o.title + "</b>" + (o.sub ? '<span class="vd-rc-s">' + o.sub + "</span>" : "") + (o.extra || "") + "</div>" +
    (o.act ? '<div class="vd-rc-act">' + o.act + "</div>" : "") + "</article>";
  const rcSt = (t, k) => '<span class="vd-sroom-st' + (k ? " " + k : "") + '">' + t + "</span>";
  const cpTicket = (y) => '<div class="vd-cp vd-cp-' + y.st + '"><div class="vd-cp-l"><b>' + (y.c.kind === "pct" ? y.c.value + "<small>%</small>" : (Number(y.c.value) / 10000 >= 1 ? Number(y.c.value) / 10000 + "<small>만 원</small>" : Number(y.c.value).toLocaleString() + "<small>원</small>")) + "</b></div><div class=\"vd-cp-r\"><strong>" + esc(y.c.name) + "</strong><span>" + esc(couponTxt(y.c)) + " · " + esc(couponCond(y.c)) + "</span><small>" + (y.st === "used" ? "사용 완료" + (y.x.orderNo ? " · " + esc(y.x.orderNo) : "") : y.st === "exp" ? "기간 만료" : y.st === "off" ? "사용 중지된 쿠폰" : (y.x.exp ? DB.date.fmtFull(y.x.exp) + "까지 · D-" + Math.max(0, DB.date.diffDays(y.x.exp, today())) : "기한 없음")) + "</small></div></div>";
  /** 주문의 취소 · 환불 버튼 (주문 · 결제 내역 · 배송 조회가 같이 써요) */
  function rfBtns(o) {
    if (o.refundReq && typeof o.refundReq === "object") return '<span class="vd-st vd-st-wait vd-o-rq">' + (o.ship ? CLAIM_K[(claimOf(o) || {}).k || "return"] + " 요청 처리 중" : "환불 요청 중") + '</span><button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="rf-undo" data-no="' + esc(o.no) + '">요청 취소</button>';
    if (o.refundReq) return '<span class="vd-st vd-st-wait vd-o-rq">환불 처리 중</span>';
    const q = instantOf(o), bk = !!o.ship, st = bk ? shipStOf(o) : "", c = bk ? claimOf(o) : null;
    if (q.ok) return '<button type="button" class="vd-btn vd-btn-p vd-btn-sm vd-rf-now" data-v="rf-now" data-no="' + esc(o.no) + '">' + (bk ? "주문 취소 · 전액 환불" : "결제 취소 · 100% 환불") + '</button><small class="vd-rf-left">' + (bk ? "보내기 전이라 바로 취소돼요" : q.left + "일 남음 · 바로 환불") + "</small>";
    if (bk && (c && c.st === "pick")) return "";
    if (bk && st === "done" && shipDoneAt(o) && now() - shipDoneAt(o) > 30 * 864e5) return "";
    return '<button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="rf-req" data-no="' + esc(o.no) + '">' + (bk ? (st === "ready" || st === "prep" ? "취소 요청" : "반품 · 교환 신청") : "환불 요청") + "</button>";
  }
  const fmtDT = (t) => { const d = new Date(t); return (d.getMonth() + 1) + "." + d.getDate() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const trackOf = (car, inv) => { const c = CARRIERS.find((x) => x[0] === car), no = String(inv || "").replace(/[^0-9A-Za-z]/g, ""); return c && no ? c[1] + encodeURIComponent(no) : ""; };
  /** 회원 쪽 취소 · 반품 · 교환 안내 */
  function shipClaimBox(o, c) {
    const fee = claimFee(o, c), ra = shipSet().returnAddr, rt = c.rinv ? trackOf(c.rcar, c.rinv) : "", rp = o.refundPay;
    const msg = c.st === "req" ? (c.k === "cancel" ? "취소 요청을 받았어요. 책을 보내기 전이면 전액 환불해 드려요." : (c.k === "exchange" ? "교환" : "반품") + " 요청을 받았어요. 확인하면 택배 기사님이 책을 가지러 방문해요.")
      : c.st === "pick" ? "택배 기사님이 책을 가지러 방문해요. 받은 상태 그대로 포장해 두세요." + (c.k === "exchange" ? " 책이 도착하면 새 책을 보내 드려요." : " 책이 도착해 확인되면 환불해 드려요.")
      : c.st === "no" ? "요청이 반려됐어요 · " + (c.note || "")
      : c.st === "done" ? "교환 상품을 보냈어요. 위 송장으로 배송을 조회할 수 있어요."
      : won(o.refundAmount != null ? o.refundAmount : o.amount) + "을 돌려드렸어요." + (rp ? (rp.st === "done" ? " 환불 계좌로 송금했어요." : " 환불 계좌로 송금하고 있어요 (영업일 1~3일).") : o.method === "card" || o.pg ? " 카드는 카드사에 따라 3~7영업일 걸려요." : "");
    return '<div class="vd-shc-cl vd-shc-cl-' + c.st + '"><b>' + icon(c.st === "req" ? "clock" : c.st === "pick" ? "truck" : c.st === "no" ? "alert" : "check", "xs") + esc(claimTxt(c)) + "</b><p>" + esc(msg) + "</p>" +
      (c.k !== "exchange" && (c.st === "req" || c.st === "pick") ? "<p>환불 예정 <b>" + won(Math.max(0, o.amount - fee)) + "</b>" + (fee ? " (단순 변심 · 왕복 배송비 " + won(fee) + " 제외)" : " (전액)") + "</p>" : "") +
      (c.st === "pick" && c.rinv ? "<p>회수 송장 " + esc(c.rcar || "") + " <b>" + esc(c.rinv) + "</b>" + (rt ? ' <a href="' + esc(rt) + '" target="_blank" rel="noopener">조회</a>' : "") + "</p>" : "") +
      (c.st === "pick" && ra ? "<p>보내실 곳 · " + esc(ra) + "</p>" : "") + "</div>";
  }
  /** 마이페이지 › 종이책 · 배송 조회 카드: 단계(입금 대기 → 결제 완료 → 상품 준비 중 → 배송 중 → 배송 완료) · 송장 · 배송지 · 취소 · 반품 · 교환 */
  function shipCard(o) {
    const p = product(o.pid) || {}, s = o.ship || {}, st = shipStOf(o), bank = o.method === "bank" || o.method === "vbank", steps = (bank ? ["wait"] : []).concat(["ready", "prep", "ship", "done"]), idx = steps.indexOf(st), auto = st === "done" && !s.doneAt;
    const when = { wait: o.at, ready: o.paidAt, prep: s.prepAt, ship: s.shipAt, done: shipDoneAt(o) }, tu = trackUrl(o), chip = SHIP_ST[st] || SHIP_ST.ready, c = claimOf(o), b = st === "wait" ? bankOf(o) : null;
    return '<article class="vd-shc vd-shc-' + st + '" data-no="' + esc(o.no) + '"><div class="vd-shc-h"><a class="vd-shc-th" href="#/vod/p/' + esc(o.pid) + '">' + (p.id ? thumbArt(p) : "") + '</a><div><span class="vd-shc-chips"><span class="vd-st vd-st-' + chip[1] + '">' + chip[0] + "</span>" + (c ? '<span class="vd-st vd-st-' + (c.st === "req" || c.st === "pick" ? "wait" : "off") + '">' + esc(claimTxt(c)) + "</span>" : "") + "</span><small>" + DB.date.fmtFull(DB.date.toStr(new Date(o.at))) + " · " + esc(o.no) + "</small><b>" + esc(o.title) + "</b><span>" + (Number(o.qty) || 1) + "권 · " + won(o.amount) + (o.shipFee ? " (배송비 " + won(o.shipFee) + " 포함)" : " · 무료배송") + "</span></div></div>" +
      (st === "cancel" ? (c ? "" : '<p class="vd-shc-note">' + icon("alert", "xs") + "<span>" + (o.status === "refunded" ? "주문을 취소하고 " + won(o.refundAmount != null ? o.refundAmount : o.amount) + "을 돌려드렸어요." : o.canceledBy === "기한 지남" ? "입금 기한이 지나 주문이 취소됐어요." : "취소된 주문이에요.") + "</span></p>")
        : '<ol class="vd-shc-steps' + (steps.length === 5 ? " s5" : "") + '" aria-label="배송 단계">' + steps.map((k, i) => '<li class="' + (i < idx ? "done" : i === idx ? "on" : "") + '"><i>' + icon(i < idx || (i === idx && k === "done") ? "check" : k === "ship" ? "truck" : k === "prep" ? "package" : k === "done" ? "home" : k === "wait" ? "coins" : "check", "xs") + "</i><b>" + SHIP_ST[k][0] + "</b><small>" + (when[k] && i <= idx ? fmtDT(when[k]) + (k === "done" && auto ? " (자동)" : "") : "") + "</small></li>").join("") + "</ol>") +
      (b ? '<div class="vd-shc-bank"><p><small>' + (b.vbank ? "가상계좌" : "입금 계좌") + "</small><b>" + esc(b.bank) + ' <span class="vd-accno">' + esc(b.account) + '</span></b><button type="button" class="vd-copy" data-v="copy" data-t="' + esc(String(b.account).replace(/[^0-9-]/g, "")) + '">계좌 복사</button></p>' + (b.vbank ? "" : "<p><small>예금주</small>" + esc(b.holder) + "</p><p><small>입금자명</small><b>" + esc(o.depositor || (o.buyer && o.buyer.name) || "") + "</b></p>") + "<p><small>입금할 금액</small><b>" + won(o.amount) + "</b></p><p><small>입금 기한</small>" + esc(fmtDue(dueOf(o))) + "까지</p><em>" + (b.vbank ? "입금하면 자동으로 확인돼요." : "입금자명 · 금액이 같으면 확인되는 대로 책을 준비해 보내 드려요.") + "</em></div>" : "") +
      (s.inv && st !== "wait" && st !== "cancel" ? '<div class="vd-shc-inv">' + icon("truck", "sm") + "<span><small>" + esc(s.carrier || "택배") + (c && c.k === "exchange" && c.st === "done" ? " · 교환 상품" : "") + "</small><b>" + esc(s.inv) + '</b></span><button type="button" class="vd-copy" data-v="copy" data-t="' + esc(s.inv) + '">복사</button>' + (tu ? '<a class="vd-btn vd-btn-dark vd-btn-sm" href="' + esc(tu) + '" target="_blank" rel="noopener">배송 조회</a>' : "") + "</div>" : "") +
      (c ? shipClaimBox(o, c) : "") +
      '<dl class="vd-shc-addr"><div><dt>받는 분</dt><dd>' + esc(s.name || "") + " · " + esc(s.phone || "") + "</dd></div><div><dt>주소</dt><dd>" + (s.zip ? "(" + esc(s.zip) + ") " : "") + esc(s.addr1 || "") + " " + esc(s.addr2 || "") + "</dd></div>" + (s.memo ? "<div><dt>요청사항</dt><dd>" + esc(s.memo) + "</dd></div>" : "") + (o.cashRcpt && o.cashRcpt.no ? "<div><dt>현금영수증</dt><dd>" + (o.cashRcpt.type === "b" ? "지출증빙 " : "소득공제 ") + esc(o.cashRcpt.no) + (o.cashRcpt.done ? " · 발급 완료" : " · 입금 확인 후 발급") + "</dd></div>" : "") + "</dl>" +
      '<div class="vd-shc-a">' + (st === "ready" || st === "wait" ? '<button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="ship-edit" data-no="' + esc(o.no) + '">' + icon("mapPin", "xs") + "배송지 바꾸기</button>" : "") +
        (o.status === "pending" ? '<button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="ord-cancel" data-no="' + esc(o.no) + '">주문 취소</button>' : o.status === "paid" && o.amount > 0 ? rfBtns(o) : "") +
        (st === "done" && p.id && !(V().reviews || []).some((r) => r.pid === p.id && r.mid === o.mid) ? '<a class="vd-btn vd-btn-line vd-btn-sm" href="#/vod/p/' + esc(p.id) + '#vd-s-reviews">' + icon("star", "xs") + "후기 남기기</a>" : "") + "</div></article>";
  }
  /** 주문 · 배송 현황 (교보문고 주문/배송 조회처럼): 단계마다 몇 건인지 · 누르면 그 단계만 */
  function shipStrip(list, on) {
    const ks = ["wait", "ready", "prep", "ship", "done"], n = (k) => list.filter((o) => shipStOf(o) === k && !(claimOf(o) && ["req", "pick"].indexOf(claimOf(o).st) >= 0)).length, cl = list.filter((o) => claimOf(o) || shipStOf(o) === "cancel").length;
    return '<div class="vd-shs">' + ks.map((k) => '<a href="#/vod/my/ship?st=' + k + '" class="' + (n(k) ? "has" : "") + (on === k ? " on" : "") + '"><b>' + n(k) + "</b><span>" + SHIP_ST[k][0] + "</span></a>").join('<i aria-hidden="true">' + icon("chevRight", "xs") + "</i>") + '</div><p class="vd-shs-c"><a href="#/vod/my/ship?st=claim" class="' + (on === "claim" ? "on" : "") + '">취소 · 반품 · 교환 <b>' + cl + "</b></a>" + (on ? '<a href="#/vod/my/ship">전체 보기</a>' : "") + "</p>";
  }
  function pageMy(sub) {
    const m = me(); if (!m) { ROUTE.redirect("#/vod/login?next=" + encodeURIComponent(ROUTE.hash)); return ""; }
    const legacy = route().qs.get("tab"); if (legacy) sub = { classes: "classes", likes: "likes", orders: "orders", account: "account" }[legacy] || "";
    sub = MYT[sub] != null ? sub : ""; const v = V(), d = myData(m), ST = { paid: ["결제 완료", "ok"], pending: ["입금 대기", "warn"], refunded: ["환불 완료", "mute"], canceled: ["주문 취소", "mute"], ready: ["결제 안 끝남", "mute"], failed: ["결제 안 됨", "mute"] };
    const shipN = d.orders.filter((o) => o.ship && ["wait", "ready", "prep", "ship"].indexOf(shipStOf(o)) >= 0).length;
    const cnt = { ship: shipN, addons: d.addN, classes: d.ing.length + d.testV.length, free: d.free.length, vod: d.paidV.length, ebooks: d.ebooks.length + d.testEb.length, live: d.live.length, alarm: d.alarm.length, likes: d.likes.length, pending: d.pending.length, coupons: d.cpOk.length, reviews: d.rv.length, posts: d.pl.length, help: (v.inquiries || []).filter((x) => x.mid === m.id && x.answer && !x.seenAt).length };
    let body = "";
    if (sub === "") {
      const last = d.ing.find((x) => prog(m.id, x.p.id).last) || d.testV.find((x) => prog(m.id, x.p.id).last) || d.ing[0], mins = Math.round(d.doneL.reduce((a, l) => a + lSec(l), 0) / 60), allL = d.vods.reduce((a, x) => a + lessons(x.p).length, 0);
      const posts = d.pl.map((x) => ({ k: "다짐", t: x.text, p: x.pid, at: x.at })).concat(d.rv.map((r) => ({ k: "후기", t: r.text, p: r.pid, at: r.at }))).sort((a, b) => b.at - a.at).slice(0, 3), earned = d.badges.filter((x) => x.on);
      body = '<p class="vd-my-hi"><b>' + esc(m.name) + "님,</b> " + (d.streak ? d.streak + "일째 꾸준히 공부하고 있어요. 오늘도 한 걸음 더 가 볼까요?" : "오늘 강의 하나로 연속 수강을 시작해 볼까요?") + "</p>" +
        (d.orders.some((o) => o.ship && o.status !== "failed") ? myBlk("주문 · 배송 조회 <small>종이책</small>", "#/vod/my/ship", shipStrip(d.orders.filter((o) => o.ship && o.status !== "failed"))) : "") +
        '<div class="vd-my-row"><section class="vd-my-blk vd-streak"><div class="vd-my-blk-h"><h3>연속 수강일</h3></div><p class="vd-streak-n"><b>' + d.streak + "일</b> 연속 수강 중</p>" + calHtml(m) + "</section>" +
          '<section class="vd-my-blk vd-recent"><div class="vd-my-blk-h"><h3>최근 수강 강의</h3><a href="#/vod/my/classes">전체보기' + icon("chevRight", "xs") + "</a></div>" + (last ? '<a class="vd-resume" href="#/vod/learn/' + esc(last.p.id) + '"><span class="vd-resume-th">' + thumbArt(last.p) + "</span><div><small>" + esc(last.p.creator) + "</small><b>" + esc(last.p.title) + '</b><div class="vd-prog"><i style="width:' + pctDone(m.id, last.p.id) + '%"></i></div><span>진도율 ' + pctDone(m.id, last.p.id) + "%</span></div></a>" + '<a class="vd-btn vd-btn-p vd-btn-xl" href="#/vod/learn/' + esc(last.p.id) + '">' + icon("play", "sm") + "이어서 학습하기</a>" : myEmpty("아직 수강 중인 강의가 없어요. 관심 분야의 강의를 둘러보세요.", "강의 둘러보기", "#/vod/c/all")) + "</section></div>" +
        myBlk("학습 통계", "", '<div class="vd-stats"><div><small>완강률</small><b>' + (d.vods.length ? Math.round(d.done.length / d.vods.length * 100) : 0) + "<i>%</i></b><span>완강 " + d.done.length + " / 수강 " + d.vods.length + "</span></div><div><small>학습 시간</small><b>" + Math.floor(mins / 60) + "<i>시간</i> " + (mins % 60) + "<i>분</i></b><span>끝까지 본 강의 기준</span></div><div><small>완료한 클립</small><b>" + d.doneL.length + "<i>개</i></b><span>전체 " + allL + "개 중</span></div></div>") +
        myBlk("내 배지 <small>" + earned.length + " / " + BADGES.length + "</small>", "#/vod/my/badges", earned.length ? '<div class="vd-bdg-row">' + earned.map((x) => '<span class="vd-bdg on">' + icon(x.b[3], "sm") + "<b>" + x.b[1] + "</b></span>").join("") + "</div>" : myEmpty("아직 받은 배지가 없어요. 강의를 시작하면 첫 배지를 드려요.", "강의 시작하기", "#/vod/c/all")) +
        (myTopics().length ? myBlk("내가 찜한 분야", "#/vod/my/likes?t=topics", '<div class="vd-mytp-chips">' + myTopics().map((k) => topicChip(k)).join("") + "</div>") : "") +
        myBlk("내 게시글", "#/vod/my/posts", posts.length ? '<ul class="vd-my-posts">' + posts.map((x) => '<li><span class="vd-tag vd-tag-' + (x.k === "후기" ? "blue" : "red") + '">' + x.k + '</span><a href="#/vod/p/' + esc(x.p) + '">' + esc(x.t) + "</a><time>" + esc(DB.date.toStr(new Date(x.at))) + "</time></li>").join("") + "</ul>" : myEmpty("아직 쓴 글이 없어요. 강의 상세에서 다짐 한마디를 남겨 보세요.", "클래스 둘러보기", "#/vod/c/all")) +
        myBlk("찜한 강의", "#/vod/my/likes", d.likes.length ? '<div class="vd-grid vd-grid-3">' + d.likes.slice(0, 3).map((p) => card(p)).join("") + "</div>" : myEmpty("찜한 강의가 아직 없어요. 마음에 드는 강의를 담아두세요.", "강의 둘러보기", "#/vod/c/all"));
    } else if (sub === "classes") {
      const st = route().qs.get("st") === "done" ? "done" : "ing", list = st === "done" ? d.done : d.ing;
      const avg = d.ing.length ? Math.round(d.ing.reduce((a, x) => a + pctDone(m.id, x.p.id), 0) / d.ing.length) : 0;
      body = '<div class="vd-sroom-sum"><div><small>수강 중</small><b>' + d.ing.length + '<em>개</em></b></div><div><small>수강 완료</small><b>' + d.done.length + '<em>개</em></b></div><div><small>평균 진도율</small><b>' + avg + '<em>%</em></b></div><div><small>연속 학습</small><b>' + streakOf(m.id) + '<em>일</em></b></div></div>' +
        '<div class="vd-subtabs"><a href="#/vod/my/classes" class="' + (st === "ing" ? "on" : "") + '">수강 중 <small>' + d.ing.length + '</small></a><a href="#/vod/my/classes?st=done" class="' + (st === "done" ? "on" : "") + '">수강 완료 <small>' + d.done.length + "</small></a></div>" +
        (list.length ? myCls(m, list) : d.testV.length ? "" : myEmpty(st === "done" ? "아직 끝까지 들은 강의가 없어요." : "아직 수강 중인 강의가 없어요. 관심 분야의 강의를 둘러보세요.", "강의 둘러보기", "#/vod/c/all")) +
        // 테스트 계정 (2027-01-01): 결제 없이 테스트로 여는 VOD 강의 — 구매한 강의 목록 · 통계와 따로
        (d.testV.length ? '<h3 class="vd-my-sub vd-test-h">테스트로 열린 강의 <small>' + d.testV.length + '</small></h3><p class="vd-test-note">' + icon("eye", "xs") + esc(TEST_NOTE) + "</p>" + myCls(m, d.testV) : "");
    } else if (sub === "free") body = d.free.length ? myCls(m, d.free) : myEmpty("신청한 무료강의가 없어요. 부담 없이 먼저 들어 보세요.", "무료강의 보기", "#/vod/c/all?tab=free");
    else if (sub === "vod") body = d.paidV.length ? myCls(m, d.paidV) : myEmpty("구매한 VOD 강의가 없어요.", "VOD 강의 보기", "#/vod/c/all?tab=vod");
    else if (sub === "addons") {
      body = '<p class="vd-my-lead">강사에게 직접 묻는 <b>1:1 코칭권</b>과 강사님과 만나는 <b>TEA TIME</b>을 한 곳에서 봐요. 수강 중인 강의 상세 페이지에서 살 수 있어요.</p>' +
        '<h3 class="vd-my-sub">1:1 코칭권</h3>' + (d.coaches.length ? '<div class="vd-rcs">' + d.coaches.map((o) => { const p = product(o.pid) || {}, end = o.paidAt + (Number(o.coach.days) || 180) * 864e5, live = end > now(), n = Number(o.coach.n) || 0, used = Number(o.coach.used) || 0, lf = Math.max(0, n - used);
            return rcCard({ cls: live && lf ? "" : "exp", th: p.id ? thumbArt(p) : "", href: "#/vod/p/" + esc(o.pid), chips: '<span class="vd-kchip vd-kchip-vod">1:1 코칭권</span>' + (live ? (lf ? rcSt("남은 " + lf + "회", "ok") : rcSt("모두 사용", "end")) : rcSt("기간 끝", "end")), title: esc(p.title || o.title), sub: esc(p.creator || "") + " 강사 · " + n + "회 중 " + used + "회 사용",
              extra: '<div class="vd-rc-dots">' + Array.from({ length: n }, (_, i) => '<i class="' + (i < used ? "on" : "") + '"></i>').join("") + '</div><span class="vd-rc-s2">' + (live ? DB.date.fmtFull(DB.date.toStr(new Date(end))) + "까지 사용" : "사용 기간이 끝났어요") + "</span>",
              act: live && lf && owns(m.id, o.pid) && dgOpen(p) ? '<button type="button" class="vd-btn vd-btn-p" data-v="dg" data-p="' + esc(o.pid) + '" data-to="#/qna/requests/new">' + icon("message", "xs") + "질문하기</button>" + '<button type="button" class="vd-btn vd-btn-o" data-v="dg" data-p="' + esc(o.pid) + '" data-to="#/qna/requests">내 코칭 질문</button>' : '<a class="vd-btn vd-btn-o" href="#/vod/p/' + esc(o.pid) + '">강의 상세</a>' }); }).join("") + "</div>" : myEmpty("가진 1:1 코칭권이 없어요. 수강 중인 강의 상세 페이지 › 1:1 코칭권에서 살 수 있어요.", "", "")) +
        '<h3 class="vd-my-sub">강사님과 TEA TIME</h3>' + (d.teas.length ? '<div class="vd-rcs">' + d.teas.map((o) => { const p = product(o.pid) || {}, tt = o.tea || {}, st = TEA_ST[tt.st] || TEA_ST.req, pend = o.status === "pending";
            return rcCard({ cls: tt.st === "done" || tt.st === "cancel" ? "exp" : "", th: p.id ? thumbArt(p) : "", href: "#/vod/p/" + esc(o.pid), chips: '<span class="vd-kchip vd-kchip-live">TEA TIME ' + (tt.min || 60) + "분</span>" + rcSt(pend ? "입금 대기" : st[0], pend ? "warn" : st[1] === "ok" ? "ok" : st[1] === "mute" ? "end" : ""), title: esc(teaStTxt(o)), sub: esc(p.creator || "") + " 강사 · " + esc(TEA_MODE[tt.mode] || ""), extra: tt.topic ? '<p class="vd-rc-q">“' + esc(tt.topic) + "”</p>" : "",
              act: '<a class="vd-btn vd-btn-o" href="#/vod/p/' + esc(o.pid) + '">강의 상세</a>' }); }).join("") + "</div>" : myEmpty("신청한 TEA TIME이 없어요. 수강 중인 강의 상세 페이지에서 신청할 수 있어요.", "", ""));
    } else if (sub === "ship") {
      const bo = d.orders.filter((o) => o.ship && o.status !== "failed"), f = route().qs.get("st") || "", ok = (o) => !f || (f === "claim" ? !!claimOf(o) || shipStOf(o) === "cancel" : shipStOf(o) === f && !(claimOf(o) && ["req", "pick"].indexOf(claimOf(o).st) >= 0)), list = bo.filter(ok);
      body = '<p class="vd-my-lead">주문한 <b>종이책</b>의 배송 상태를 봐요. 결제 후 ' + (Number(shipSet().outDays) || 2) + "일 안에(주말 · 공휴일 빼고) 보내 드리고, 보내면 송장 번호가 여기에 올라와요. 받은 날부터 7일 안에 반품(단순 변심), 파손 · 파본 · 잘못 보낸 책은 30일 안에 반품 · 교환할 수 있어요.</p>" +
        (bo.length ? shipStrip(bo, f) + (list.length ? '<div class="vd-shcs">' + list.map((o) => shipCard(o)).join("") + "</div>" : myEmpty("이 단계의 주문이 없어요.", "전체 보기", "#/vod/my/ship")) : myEmpty("주문한 종이책이 없어요.", "책 둘러보기", "#/vod/c/all?tab=ebook"));
    } else if (sub === "ebooks") {
      const gifts = d.mine.filter((x) => (x.p.gifts || []).length);
      body = (d.ebooks.length ? '<div class="vd-rcs">' + d.ebooks.map(({ o, p }) => rcCard({ cls: "eb", th: thumbArt(p), href: "#/vod/learn/" + esc(p.id), chips: '<span class="vd-kchip vd-kchip-ebook">전자책</span>' + rcSt("평생 소장", "ok"), title: esc(p.title), sub: esc(p.creator) + " · " + esc(p.format || "PDF") + " " + (Number(p.pages) || 0) + "쪽 · " + DB.date.fmtFull(DB.date.toStr(new Date(o.paidAt))) + " 구매",
            act: '<button type="button" class="vd-btn vd-btn-p" data-v="dl" data-p="' + esc(p.id) + '">' + icon("download", "xs") + "PDF 내려받기</button>" + '<a class="vd-btn vd-btn-o" href="#/vod/learn/' + esc(p.id) + '">목차 보기</a>' })).join("") + "</div>" : d.testEb.length ? "" : myEmpty("구매한 전자책이 없어요. 바로 내려받아 따라 하는 전자책을 둘러보세요.", "전자책 보기", "#/vod/c/all?tab=ebook")) +
        // 테스트 계정 (2027-01-01): 결제 없이 테스트로 여는 전자책 (구매일이 없어요)
        (d.testEb.length ? '<h3 class="vd-my-sub vd-test-h">테스트로 열린 전자책 <small>' + d.testEb.length + '</small></h3><p class="vd-test-note">' + icon("eye", "xs") + esc(TEST_NOTE) + '</p><div class="vd-rcs">' + d.testEb.map(({ p }) => rcCard({ cls: "eb", th: thumbArt(p), href: "#/vod/learn/" + esc(p.id), chips: '<span class="vd-kchip vd-kchip-ebook">전자책</span>' + rcSt("테스트", "test"), title: esc(p.title), sub: esc(p.creator) + " · " + esc(p.format || "PDF") + " " + (Number(p.pages) || 0) + "쪽 · 테스트 계정 · 구매 없이 열림",
            act: '<button type="button" class="vd-btn vd-btn-p" data-v="dl" data-p="' + esc(p.id) + '">' + icon("download", "xs") + "PDF 내려받기</button>" + '<a class="vd-btn vd-btn-o" href="#/vod/learn/' + esc(p.id) + '">목차 보기</a>' })).join("") + "</div>" : "") +
        (gifts.length ? '<h3 class="vd-my-sub">강의 선물 자료</h3><div class="vd-rcs">' + gifts.map(({ p }) => p.gifts.map((g, gi) => rcCard({ cls: "gift", th: '<span class="vd-rc-file">' + icon("file") + "<b>PDF</b></span>", href: "#/vod/p/" + esc(p.id), chips: '<span class="vd-kchip vd-kchip-free">수강 선물</span>', title: esc(g.title), sub: esc(p.title) + " 수강 선물 · PDF" + (g.pages ? " " + g.pages + "쪽" : ""), act: '<button type="button" class="vd-btn vd-btn-o" data-v="dl" data-p="' + esc(p.id) + '" data-g="' + gi + '">' + icon("download", "xs") + "내려받기</button>" })).join("")).join("") + "</div>" : "");
    } else if (sub === "live") {
      body = '<div class="vd-ch-note">' + icon("message", "sm") + "<div><b>LIVE · 오프라인은 카카오톡 오픈채팅방에서 진행 안내를 드려요</b><span>신청하면 오픈채팅방 입장 버튼이 열려요. 강의 날 오픈채팅방에 유튜브 라이브 링크를 올려 드리고, 오프라인은 자세한 장소를 알려 드려요.</span></div></div>" +
        (d.live.length ? '<div class="vd-rcs">' + d.live.map(({ o, p }) => { const t = new Date(p.eventAt), past = eventPast(p), dd = DB.date.diffDays(DB.date.toStr(t), today()), tl = typeOf(p) === "live";
          return rcCard({ cls: past ? "exp" : "", th: thumbArt(p), href: "#/vod/learn/" + esc(p.id),
            chips: '<span class="vd-kchip vd-kchip-' + (priceOf(p) === 0 ? "free" : tl ? "live" : "offline") + '">' + (priceOf(p) === 0 ? "무료 LIVE" : tl ? "LIVE" : "오프라인") + "</span>" + (past ? rcSt("종료", "end") : rcSt(dd > 0 ? "D-" + dd : "오늘", dd <= 3 ? "warn" : "")),
            title: esc(p.title), sub: esc(fmtEvent(p.eventAt, true)) + " · " + (tl ? viaOf(p) : esc(placeShort(p.place) || "현장")), extra: '<span class="vd-rc-s2">' + esc(p.creator) + " · 주문 " + esc(o.no) + "</span>",
            act: ebAct(p) + (p.kakao && !past ? '<a class="vd-btn vd-btn-kakao" href="' + esc(p.kakao) + '" target="_blank" rel="noopener">' + icon("message", "xs") + "오픈채팅 입장</a>" : "") + (tl && p.via !== "zoom" && p.ytLive && (past || dd <= 0) ? '<a class="vd-btn vd-btn-yt" href="' + esc(p.ytLive) + '" target="_blank" rel="noopener">' + icon("play", "xs") + (past ? "다시보기" : "라이브 보기") + "</a>" : "") + (p.via === "zoom" && replayOk(p) ? '<a class="vd-btn vd-btn-yt" href="' + esc(p.replayUrl) + '" target="_blank" rel="noopener">' + icon("play", "xs") + "다시보기</a>" : "") + '<a class="vd-btn vd-btn-o" href="#/vod/learn/' + esc(p.id) + '">' + (tl ? "입장 안내" : "참석 안내") + "</a>" }); }).join("") + "</div>" : myEmpty("신청한 LIVE · 오프라인 강의가 없어요.", "프리미엄 강의 보기", "#/vod/c/all?tab=premium"));
    } else if (sub === "alarm") body = d.alarm.length ? '<div class="vd-rcs">' + d.alarm.map((p) => rcCard({ th: thumbArt(p), href: "#/vod/p/" + esc(p.id), chips: '<span class="vd-kchip vd-kchip-soon">오픈 예정</span>' + rcSt(p.openAt ? fmtOpen(p.openAt) : "날짜 미정", "warn"), title: esc(p.title), sub: esc(p.creator || "") + " · " + esc(catLb(p)), extra: '<span class="vd-rc-s2">' + icon("bell", "xs") + " 오픈하면 할인가로 가장 먼저 알려 드려요</span>",
      act: '<a class="vd-btn vd-btn-o" href="#/vod/p/' + esc(p.id) + '">미리 보기</a><button type="button" class="vd-btn vd-btn-o" data-v="like" data-id="' + esc(p.id) + '">' + icon("bell", "xs") + "알림 끄기</button>" })).join("") + "</div>" : myEmpty("오픈 알림을 신청한 강의가 없어요. 곧 열리는 강의에서 알림을 받아 보세요.", "오픈 예정 보기", "#/vod/c/soon");
    else if (sub === "likes") {
      const LT = [["all", "전체", () => true], ["paid", "유료 강의", (p) => typeOf(p) === "vod" && priceOf(p) > 0], ["free", "무료 강의", (p) => priceOf(p) === 0, "free"], ["ebook", "전자책 · 종이책", (p) => typeOf(p) === "ebook" || isBook(p), "ebook"], ["event", "LIVE · 오프라인", (p) => isEvent(p) && priceOf(p) > 0, "live"]].filter((x) => !x[3] || bizOn(x[3]) || d.likes.some(x[2]));
      const tps = myTopics(), qt = route().qs.get("t"), lt = LT.find((x) => x[0] === qt) || LT[0], ls = d.likes.filter(lt[2]);
      body = '<div class="vd-wtabs">' + LT.map((x) => '<a href="#/vod/my/likes' + (x[0] === "all" ? "" : "?t=" + x[0]) + '" class="' + (x === lt && qt !== "topics" ? "on" : "") + '">' + x[1] + " <small>" + d.likes.filter(x[2]).length + "</small></a>").join("") + '<a href="#/vod/my/likes?t=topics" class="' + (qt === "topics" ? "on" : "") + '">관심 분야 <small>' + tps.length + "</small></a></div>" +
        (qt === "topics" ? myTopicsBody(tps) : ls.length ? '<div class="vd-grid vd-grid-3">' + ls.map((p) => card(p)).join("") + "</div>" : '<div class="vd-wempty">' + icon("heart") + "<b>" + (lt[0] === "all" ? "찜한 강의가 아직 없어요" : lt[1] + " 중 찜한 강의가 없어요") + '</b><p>마음에 드는 강의의 ♡를 누르면 여기에 모여요.</p><a class="vd-btn vd-btn-o" href="#/vod/c/all">강의 둘러보기</a></div>');
    }
    else if (sub === "devices") {
      const dv = myDevices(m), cur = devId();
      body = '<p class="vd-my-lead">한 계정으로 <b>최대 ' + DEV_MAX + "대</b>의 기기에서 강의를 볼 수 있어요. 쓰지 않는 기기는 해제하면 다른 기기를 등록할 수 있어요. 동시에 두 기기에서 재생하면 먼저 보던 기기는 멈춰요.</p>" +
        '<div class="vd-dev-cnt"><b>' + dv.length + "</b> / " + DEV_MAX + "대 등록됨</div>" +
        '<ul class="vd-devs">' + dv.map((x) => '<li class="' + (x.id === cur ? "me" : "") + '"><span class="vd-dev-ic">' + icon(x.kind === "모바일" ? "message" : "monitorPlay", "sm") + "</span><div><b>" + esc(x.name) + (x.id === cur ? ' <em>지금 이 기기</em>' : "") + "</b><small>" + esc(x.kind) + " · 처음 등록 " + esc(DB.date.fmtFull(DB.date.toStr(new Date(x.first)))) + " · 마지막 접속 " + esc(DB.date.fmtFull(DB.date.toStr(new Date(x.last)))) + "</small></div>" + (x.id === cur ? '<span class="vd-st vd-st-ok">사용 중</span>' : '<button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="dev-del" data-id="' + esc(x.id) + '">기기 해제</button>') + "</li>").join("") + "</ul>" +
        '<p class="vd-muted vd-my-note">' + icon("alert", "xs") + " 기기 해제는 한 달에 3번까지 할 수 있어요. 모르는 기기가 있다면 비밀번호를 바꾸고 고객센터에 알려 주세요.</p>";
    }
    // 알림 설정 (앱에서만 · 2026-12-16): 안은 app-push.js 가 채워요 (React MyTabs2 Push 와 같은 칸)
    else if (sub === "push") body = '<p class="vd-my-lead">두고클래스 앱 알림을 켜고 끄고, 받을 알림을 골라요. 휴대폰마다 따로 켜요.</p><div class="dcp-mount" data-dcp-mount></div>';
    else if (sub === "pending" || sub === "orders") {
      const ot = sub === "orders" && route().qs.get("t") === "refund" ? "refund" : "pay", isRf = (o) => o.status === "refunded" || o.status === "canceled";
      const list = sub === "pending" ? d.pending : d.orders.filter((o) => (ot === "refund") === isRf(o)), b = bankInfo();
      const otabs = sub === "orders" ? '<div class="vd-wtabs"><a href="#/vod/my/orders" class="' + (ot === "pay" ? "on" : "") + '">결제 내역 <small>' + d.orders.filter((o) => !isRf(o)).length + '</small></a><a href="#/vod/my/orders?t=refund" class="' + (ot === "refund" ? "on" : "") + '">환불 · 취소 내역 <small>' + d.orders.filter(isRf).length + "</small></a></div>" : "";
      body = list.length ? '<ul class="vd-orders">' + list.map((o) => { const st = o.ship && SHIP_ST[shipStOf(o)] && o.status === "paid" ? SHIP_ST[shipStOf(o)] : ST[o.status] || ST.paid, ob = bankOf(o); return '<li class="has-th"><a class="vd-o-th" href="#/vod/p/' + esc(o.pid) + '">' + (product(o.pid) ? thumbArt(product(o.pid)) : "") + "</a><div><small>" + DB.date.fmtFull(DB.date.toStr(new Date(o.at))) + " · " + esc(o.no) + "</small><b>" + esc(o.title) + "</b>" + (optTxt(o) && !o.ship ? '<span class="vd-o-opt">' + esc(optTxt(o)) + "</span>" : "") + (o.ship ? '<a class="vd-o-ship" href="#/vod/my/ship">' + icon("truck", "xs") + "종이책 " + (Number(o.qty) || 1) + "권" + (o.shipFee ? " · 배송비 " + won(o.shipFee) : " · 무료배송") + (o.ship.inv ? " · " + esc(o.ship.carrier || "") + " " + esc(o.ship.inv) : "") + "</a>" : "") + (o.couponOff || o.pointOff ? '<span class="vd-muted">' + (o.couponOff ? "쿠폰 -" + won(o.couponOff) : "") + (o.couponOff && o.pointOff ? " · " : "") + (o.pointOff ? "포인트 -" + won(o.pointOff) : "") + "</span>" : "") + (o.status === "pending" ? '<span class="vd-muted">' + (ob.vbank ? "가상계좌 " + esc(ob.bank) + ' <span class="vd-accno">' + esc(ob.account) + "</span>" : esc(ob.bank) + ' <span class="vd-accno">' + esc(ob.account) + "</span> (" + esc(ob.holder) + ")" + " · 입금자명 " + esc(o.depositor || (o.buyer && o.buyer.name) || m.name || "")) + " · " + esc(fmtDue(dueOf(o))) + "까지 입금</span>" : "") + "</div><strong>" + won(o.amount) + '</strong><span class="vd-st vd-st-' + st[1] + '">' + st[0] + "</span>" + (o.status === "pending" ? '<button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="ord-cancel" data-no="' + esc(o.no) + '">주문 취소</button>' : (o.status === "paid" || o.status === "refunded") && o.amount > 0 ? '<button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="receipt" data-no="' + esc(o.no) + '">영수증</button>' : "") +
        (o.status === "paid" && o.amount > 0 ? (o.refundReq && typeof o.refundReq === "object" ? '<span class="vd-st vd-st-wait vd-o-rq">환불 요청 중</span><button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="rf-undo" data-no="' + esc(o.no) + '">요청 취소</button>' : o.refundReq ? '<span class="vd-st vd-st-wait vd-o-rq">환불 처리 중</span>' : rfBtns(o)) : "") +
        (o.status === "refunded" && o.refundKind === "instant" ? '<small class="vd-rf-left">바로 취소 · ' + won(o.refundAmount || o.amount) + " 환불" + (o.pg && o.pg.st === "mock" ? " (시안)" : "") + "</small>" : "") +
        (o.status === "paid" && o.amount === 0 && product(o.pid) && isEvent(product(o.pid)) && !eventPast(product(o.pid)) ? '<button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="ord-cancel0" data-no="' + esc(o.no) + '">신청 취소</button>' : "") +
        (o.status === "canceled" && o.canceledBy === "member" ? '<span class="vd-muted vd-o-by">내가 취소</span>' : "") + "</li>"; }).join("") + '</ul><p class="vd-muted vd-my-note">' + icon("alert", "xs") + " 환불은 상품 종류마다 기준이 달라요. <button type=\"button\" class=\"vd-link\" data-v=\"refund\">환불 규정</button></p>" : myEmpty(sub === "pending" ? "입금을 기다리는 주문이 없어요." : ot === "refund" ? "환불 · 취소한 주문이 없어요." : "아직 주문 내역이 없어요.", "강의 둘러보기", "#/vod/c/all"); body = otabs + body;
    } else if (sub === "coupons") {
      const st = route().qs.get("st") === "used" ? "used" : "ok", list = st === "ok" ? d.cpOk : d.cps.filter((y) => y.st !== "ok");
      body = '<form class="vd-cp-reg" data-vd-coupon><input name="code" maxlength="30" placeholder="쿠폰 코드를 입력해 주세요" aria-label="쿠폰 코드" autocomplete="off"><button type="submit" class="vd-btn vd-btn-dark">쿠폰 등록</button></form>' + (demoCp() ? '<p class="vd-muted vd-cp-hint">시안 체험 코드: <b>EBOOK20</b> (전자책 20% 할인)</p>' : "") +
        '<div class="vd-subtabs"><a href="#/vod/my/coupons" class="' + (st === "ok" ? "on" : "") + '">사용 가능 <small>' + d.cpOk.length + '</small></a><a href="#/vod/my/coupons?st=used" class="' + (st === "used" ? "on" : "") + '">사용 완료 · 만료 <small>' + (d.cps.length - d.cpOk.length) + "</small></a></div>" +
        (list.length ? '<div class="vd-cps">' + list.map(cpTicket).join("") + "</div>" : myEmpty(st === "ok" ? "쓸 수 있는 쿠폰이 없어요. 쿠폰 코드가 있다면 위에서 등록해 주세요." : "사용했거나 만료된 쿠폰이 없어요.", "", ""));
    } else if (sub === "points") {
      const log = (m.pointLog || []).slice().sort((a, b) => b.at - a.at);
      body = '<div class="vd-pt-top"><div><small>사용 가능 포인트</small><b>' + (Number(m.points) || 0).toLocaleString() + '<i>P</i></b></div><ul><li>결제할 때 1P = 1원으로 써요.</li><li>후기를 쓰면 ' + (Number(v.settings.reviewPoint) || 0).toLocaleString() + "P를 드려요.</li><li>주문을 취소하면 쓴 포인트를 돌려드려요.</li></ul></div>" +
        (log.length ? '<ul class="vd-pt-log">' + log.map((x) => "<li><div><b>" + esc(x.why) + "</b><small>" + esc(DB.date.toStr(new Date(x.at))) + '</small></div><strong class="' + (x.amt < 0 ? "minus" : "plus") + '">' + (x.amt > 0 ? "+" : "") + x.amt.toLocaleString() + "P</strong></li>").join("") + "</ul>" : myEmpty("포인트 내역이 없어요.", "", ""));
    } else if (sub === "reviews") {
      const can = d.vods.filter((x) => !d.rv.some((r) => r.pid === x.p.id));
      body = (can.length ? '<div class="vd-callout">' + icon("star", "sm") + "<span>후기를 기다리는 강의가 " + can.length + "개 있어요. 후기를 쓰면 " + (Number(v.settings.reviewPoint) || 0).toLocaleString() + "P를 드려요.</span>" + can.slice(0, 3).map((x) => '<a href="#/vod/p/' + esc(x.p.id) + '">' + esc(x.p.title) + "</a>").join("") + "</div>" : "") +
        (d.rv.length ? '<ul class="vd-rv-list">' + d.rv.map((r) => '<li' + (r.hidden ? ' class="is-hidden"' : "") + '><div class="vd-rv-h"><b>' + esc((product(r.pid) || {}).title || "") + (r.hidden ? ' <em class="vd-rv-hid">운영 정책으로 숨김 처리됨</em>' : "") + '</b><span class="vd-stars sm">' + stars(r.rating) + "</span><time>" + DB.date.fmtFull(DB.date.toStr(new Date(r.at))) + "</time></div><p>" + esc(r.text) + '</p><div class="vd-rv-act"><button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-v="rv-edit" data-id="' + esc(r.id) + '">고치기</button><button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-v="rv-del" data-id="' + esc(r.id) + '">지우기</button></div></li>').join("") + "</ul>" : myEmpty("아직 남긴 후기가 없어요.", "", ""));
    } else if (sub === "posts") body = d.pl.length ? '<ul class="vd-pls">' + d.pl.map((x) => "<li>" + av(x.nick, "lg") + '<div><b><a href="#/vod/p/' + esc(x.pid) + '">' + esc((product(x.pid) || {}).title || "") + "</a></b><small>" + esc(DB.date.toStr(new Date(x.at))) + " · 공감 " + (x.up || 0) + "</small><p>" + esc(x.text) + '</p><div class="vd-pl-a"><button type="button" data-v="pl-del" data-id="' + esc(x.id) + '">삭제</button></div></div></li>').join("") + "</ul>" : myEmpty("남긴 다짐이 없어요. 강의 상세에서 다짐 한마디를 남겨 보세요.", "클래스 둘러보기", "#/vod/c/all");
    else if (sub === "badges") body = '<div class="vd-bdgs">' + d.badges.map((x) => '<div class="vd-bdg' + (x.on ? " on" : "") + '"><span>' + icon(x.b[3], "sm") + "</span><b>" + x.b[1] + "</b><small>" + (x.on ? x.b[2] : x.b[4]) + "</small></div>").join("") + "</div>";
    else if (sub === "help") {
      const iq = (v.inquiries || []).filter((x) => x.mid === m.id).sort((a, b) => b.at - a.at), ht = route().qs.get("t") === "list" ? "list" : "new", unseen = iq.filter((x) => x.answer && !x.seenAt).length;
      const FAQ = helpFaq(), NT = (v.notices || []).filter((x) => x.on !== false).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.at - a.at);
      const CAT = [["수강 · 강의", "play", "강의 재생 · 진도 · 수강 기간"], ["결제 · 환불", "coins", "결제 · 영수증 · 환불 · 세금계산서"], ["쿠폰 · 포인트", "award", "쿠폰 받기 · 등록 · 포인트"], ["LIVE · 오프라인", "calendar", "오픈채팅 · 라이브 · 장소"], ["계정 · 로그인", "user", "가입 · 로그인 · 기기 관리"], ["오류 · 기술 문의", "alert", "화면 오류 · 자료 내려받기"], ["강사 입점 · 제휴", "handshake", "강의 열기 · 제휴 제안"], ["기타", "message", "그 밖의 궁금한 점"]];
      const myOrders = d.orders.filter((o) => o.status !== "canceled").slice(0, 20);
      // 후기 · 다짐 ‘신고’로 왔으면(?rep=rv:… · pl:…) 신고 분류 하나 · 제목 · 내용을 채워요 — 글이 없거나 숨겨졌으면 보통 폼 + 안내
      const repQ = ht === "new" ? route().qs.get("rep") : "", rep = repQ ? repOf(repQ) : null, cats = rep ? [REP_CAT] : CAT;
      const repNote = rep ? '<p class="vd-rep-note">' + icon("shield", "sm") + "<span>신고할 글을 채워 두었어요. <b>신고 이유</b>를 적어 보내 주세요. 운영 정책(이용약관 제17조)에 맞지 않는 글은 숨기고, 처리 결과를 답변으로 알려 드려요.</span></p>" : repQ ? '<p class="vd-rep-note">' + icon("shield", "sm") + "<span>신고하려는 글을 찾지 못했어요. 이미 지워졌거나 숨겨졌을 수 있어요. 다른 문의는 아래에 남겨 주세요.</span></p>" : "";
      body = '<div class="vd-hc-kk"><span class="vd-hc-kk-ic">' + KAKAO + '</span><div><b>카카오톡으로 바로 상담하기</b><small>강의 재생 · 결제 · 환불 · 오류처럼 급한 문제는 두잉고 · 두고클래스 운영 상담 채널로 바로 물어보세요.</small></div>' + kkBtn("vd-btn vd-btn-kakao", "카카오톡 상담") + "</div>" + (NT.length ? '<div class="vd-hc-nt"><div class="vd-hc-h"><h3>공지사항</h3><span>DOOGO CLASS 운영 소식</span></div>' + NT.map((x) => '<details class="vd-faq"' + (x.pin ? " open" : "") + "><summary><em>" + (x.pin ? "필독" : "공지") + "</em><span>" + esc(x.title) + "</span>" + icon("chevDown", "sm") + "</summary><p>" + esc(x.body).replace(/\n/g, "<br>") + "<small>" + esc(DB.date.fmtFull(DB.date.toStr(new Date(x.at)))) + "</small></p></details>").join("") + "</div>" : "") + '<div class="vd-hc-faq"><div class="vd-hc-h"><h3>자주 묻는 질문</h3><span>문의 전에 먼저 확인해 보세요</span></div>' + FAQ.map((f) => '<details class="vd-faq"><summary><em>' + esc(f[0]) + "</em><span>" + esc(f[1]) + "</span>" + icon("chevDown", "sm") + "</summary><p>" + esc(f[2]).replace(/\n/g, "<br>") + "</p></details>").join("") + "</div>" +
        '<div class="vd-hc-tabs"><a href="#/vod/my/help" class="' + (ht === "new" ? "on" : "") + '">' + icon("pen", "xs") + '1:1 문의하기</a><a href="#/vod/my/help?t=list" class="' + (ht === "list" ? "on" : "") + '">' + icon("message", "xs") + "내 문의 내역 <small>" + iq.length + "</small>" + (unseen ? '<i class="vd-hc-new">새 답변 ' + unseen + "</i>" : "") + "</a></div>" +
        (ht === "new"
          ? repNote + '<form class="vd-iq2" data-vd-iq novalidate>' +
              '<fieldset class="vd-iq-f"><legend>문의 분류 <em>*</em></legend><div class="vd-iq-cats">' + cats.map((c, i) => '<label class="vd-iq-cat"><input type="radio" name="cat" value="' + esc(c[0]) + '"' + (i === 0 ? " checked" : "") + '><span><i>' + icon(c[1], "sm") + "</i><b>" + c[0] + "</b><small>" + c[2] + "</small></span></label>").join("") + "</div></fieldset>" +
              '<div class="vd-iq-row"><label class="vd-iq-f"><span>관련 주문 <small>(선택)</small></span><select name="order"><option value="">주문과 관계없는 문의예요</option>' + myOrders.map((o) => '<option value="' + esc(o.no) + '">' + esc(o.no + " · " + o.title).slice(0, 60) + "</option>").join("") + "</select></label>" +
              '<label class="vd-iq-f"><span>답변 알림 이메일</span><input value="' + esc(m.email || "") + '" readonly aria-readonly="true"></label></div>' +
              '<label class="vd-iq-f"><span>제목 <em>*</em></span><input name="title" maxlength="60" placeholder="어떤 점이 궁금하세요?" value="' + esc(rep ? rep.title : "") + '"></label>' +
              '<label class="vd-iq-f"><span>내용 <em>*</em><small class="vd-iq-cnt" data-iq-cnt>' + (rep ? rep.text.length : 0) + ' / 1000</small></span><textarea name="text" rows="6" maxlength="1000" placeholder="상황을 자세히 적어 주시면 더 빨리 도와드릴 수 있어요. (예: 어떤 강의 · 어떤 화면에서 · 무엇이 안 되는지)">' + esc(rep ? rep.text : "") + "</textarea></label>" +
              '<p class="vd-err" id="vd-iq-err" role="alert"></p><div class="vd-iq-foot"><span>' + icon("clock", "xs") + "평일 오전 10시 ~ 오후 6시 · 영업일 기준 하루 안에 답해 드려요</span>" + '<button type="submit" class="vd-btn vd-btn-p vd-btn-xl">문의 남기기</button></div></form>'
          : (iq.length ? '<div class="vd-iq-list">' + iq.map((x) => '<details class="vd-iq-it' + (x.answer ? " ans" : "") + '" data-iq="' + esc(x.id) + '"' + (x.answer && !x.seenAt ? " open" : "") + '><summary><span class="vd-sroom-st ' + (x.answer ? "ok" : "warn") + '">' + (x.answer ? "답변 완료" : "답변 대기") + '</span><span class="vd-iq-cat-t">' + esc(x.cat) + "</span><b>" + esc(x.title) + "</b>" + (x.answer && !x.seenAt ? '<i class="vd-hc-new">NEW</i>' : "") + "<small>" + esc(DB.date.fmtFull(DB.date.toStr(new Date(x.at)))) + "</small>" + icon("chevDown", "sm") + "</summary>" +
                '<div class="vd-iq-body"><div class="vd-iq-q"><span class="vd-iq-who">Q</span><div><p>' + esc(x.text).replace(/\n/g, "<br>") + "</p>" + (x.order ? "<small>관련 주문 " + esc(x.order) + "</small>" : "") + "</div></div>" +
                (x.answer ? '<div class="vd-iq-a2"><span class="vd-iq-who a">A</span><div><b>DOOGO CLASS 고객센터</b><small>' + (x.answeredAt ? esc(DB.date.fmtFull(DB.date.toStr(new Date(x.answeredAt)))) + " 답변" : "") + "</small><p>" + esc(x.answer).replace(/\n/g, "<br>") + "</p></div></div>" : '<p class="vd-iq-wait">' + icon("clock", "xs") + " 담당자가 확인하고 있어요. 답변이 달리면 여기와 이메일로 알려 드려요.</p>") + "</div></details>").join("") + "</div>"
            : myEmpty("아직 남긴 문의가 없어요. 궁금한 점이 있으면 편하게 물어보세요.", "1:1 문의하기", "#/vod/my/help")));
    } else if (sub === "withdraw") body = wdBody(m, d);
    else {
      sub = "account";
      body = kkCard(m) + '<form class="vd-acctf vd-form" data-vd-acct novalidate><label>이메일 (아이디)<input value="' + esc(m.email) + '" readonly></label><label>이름<input name="name" value="' + esc(m.name) + '" maxlength="20"></label><label>휴대폰<input name="phone" value="' + esc(m.phone || "") + '" maxlength="20"></label><label class="vd-agree"><input type="checkbox" name="mkt"' + (m.marketing ? " checked" : "") + "><span>할인 · 새 클래스 소식 받기 (선택)</span></label>" +
        '<div class="vd-acct-ch"><span>받을 곳</span>' + CH3.map((c) => '<label><input type="checkbox" name="ch_' + c[0] + '"' + (chOn(m, c[0]) ? " checked" : "") + "><span>" + c[1] + "</span></label>").join("") + '<label><input type="checkbox" name="night"' + (m.consent && m.consent.night ? " checked" : "") + "><span>밤 9시 ~ 아침 8시에도 받기</span></label></div>" +
        (m.consent && m.consent.mkt ? '<p class="vd-muted vd-acct-cs">' + DB.date.fmtFull(DB.date.toStr(new Date(m.consent.at))) + "에 소식 받기에 동의했어요. 2년마다 한 번 동의 여부를 다시 알려 드려요.</p>" : "") +
        '<details class="vd-pwbox"' + (m.via === "kakao" && !m.pw ? " hidden" : "") + '><summary>비밀번호 바꾸기</summary><label>지금 비밀번호' + pwField("pw0", "current-password", "지금 비밀번호") + "</label><label>새 비밀번호" + pwField("pw1", "new-password", "영문 · 숫자 8자 이상") + "</label></details>" +
        '<p class="vd-err" id="vd-acct-err" role="alert"></p><div class="vd-acct-f"><button type="submit" class="vd-btn vd-btn-p">저장</button><button type="button" class="vd-btn vd-btn-o" data-v="logout">로그아웃</button></div><p class="vd-muted vd-acct-foot"><span>가입일 ' + DB.date.fmtFull(DB.date.toStr(new Date(m.createdAt))) + '</span><a class="vd-wd-lnk" href="#/vod/my/withdraw">회원 탈퇴</a></p></form>';
    }
    const menu = '<aside class="vd-my-side"><div class="vd-my-prof"><div class="vd-my-me">' + avHtml(m, true) + "<div><b>" + esc(m.name) + "</b><small>" + esc(m.email) + '</small></div></div><a class="vd-my-pt" href="#/vod/my/points"><span>포인트</span><b>' + (Number(m.points) || 0).toLocaleString() + "P</b>" + icon("chevRight", "xs") + "</a>" +
        '<div class="vd-my-stat"><a href="#/vod/my/classes"><b>' + d.ing.length + '</b>진행중 강의</a><a href="#/vod/my/coupons"><b>' + d.cpOk.length + '</b>쿠폰</a><a href="#/vod/my/pending"><b>' + d.pending.length + '</b>결제대기</a>' + (d.orders.some((o) => o.ship) ? '<a href="#/vod/my/ship"><b>' + d.orders.filter((o) => ["ready", "prep", "ship"].indexOf(shipStOf(o)) >= 0).length + "</b>배송중</a>" : "") + '</div><a class="vd-btn vd-btn-line vd-btn-sm vd-my-pf" href="#/vod/my/account">내 프로필</a></div>' +
      '<nav class="vd-my-nav"><a href="#/vod/my" class="vd-my-home' + (sub === "" ? " on" : "") + '">' + icon("home", "sm") + "<span>홈</span></a>" +
      MYNAV.map((g) => "<p>" + g[0] + "</p>" + g[1].filter((x) => !((x[0] === "free" && !bizOn("free")) || (x[0] === "live" && !bizOn("live"))) || cnt[x[0]]).map((x) => '<a href="#/vod/my/' + x[0] + '" class="' + (sub === x[0] ? "on" : "") + '">' + icon(x[2], "sm") + "<span>" + x[1] + "</span>" + (cnt[x[0]] ? "<small>" + cnt[x[0]] + "</small>" : "") + "</a>").join("")).join("") +
      '<button type="button" class="vd-my-out" data-v="logout">' + icon("logout", "sm") + "<span>로그아웃</span></button></nav></aside>";
    return shell("", '<div class="vd-wrap vd-my"><div class="vd-my-grid">' + menu + '<section class="vd-my-main"><h2 class="vd-my-h2">' + esc(MYT[sub]) + "</h2>" + body + "</section></div></div>", sub === "likes" ? "likes" : sub === "classes" ? "cls" : "my");
  }
  /* ---------- 강의 보기 (VOD: 유튜브 · 비메오 · mp4 / 전자책: 목차 · 내려받기 / LIVE · 오프라인: 입장 안내) ---------- */
  function vimeoSrc(u) {
    const s = String(u || ""), m = s.match(/vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/|manage\/videos\/)?(\d+)(?:\/([0-9a-f]{6,}))?/i); if (!m) return "";
    const h = m[2] || (s.match(/[?&]h=([0-9a-f]+)/i) || [])[1];
    return "https://player.vimeo.com/video/" + m[1] + "?" + (h ? "h=" + h + "&" : "") + "title=0&byline=0&portrait=0&dnt=1";
  }
  function videoHtml(l, auto, ph) {
    const yid = DB.youtubeId ? DB.youtubeId(l.video || "") : "", vm = vimeoSrc(l.video);
    if (vm) return '<iframe src="' + esc(vm + (auto ? "&autoplay=1" : "")) + '" title="' + esc(l.title) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    if (yid) return '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(yid) + "?rel=0" + (auto ? "&autoplay=1" : "") + '" title="' + esc(l.title) + '" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    if (l.video && /\.(mp4|webm)(\?|$)/i.test(l.video)) return '<video src="' + esc(l.video) + '" controls playsinline></video>';
    return '<div class="vd-pl-ph">' + icon("monitorPlay") + "<b>" + esc(l.title) + "</b><small>" + (ph || "영상은 마스터 관리자에서 연결해요 (유튜브 · 비메오 · mp4)") + "</small></div>";
  }

  /* ---------- 결제 영수증 (실제 강의 영수증처럼: 공급자 · 구매자 · 결제 내역 · 공급가액/부가세 · 결제 정보 · 직인) ---------- */
  const PAYN = { card: "신용 · 체크카드", transfer: "실시간 계좌이체", vbank: "가상계좌", easy: "간편결제", phone: "휴대폰", tp: "토스페이먼츠", kakao: "카카오페이", toss: "토스페이", naver: "네이버페이", bank: "무통장 입금", free: "무료", point: "포인트 전액" };
  function rcptGroup(o) {
    const all = V().orders, head = o.grp ? all.find((x) => x.no === o.grp) || o : o;
    return [head].concat(all.filter((x) => x !== head && x.grp === head.no && x.status !== "canceled"));
  }
  function rcptHtml(o) {
    const S = DB.siteInfo ? DB.siteInfo() : {}, m = V().members.find((x) => x.id === o.mid) || {}, rows = rcptGroup(o), head = rows[0];
    const list = rows.reduce((a, x) => a + (Number(x.list) || Number(x.amount) || 0) , 0), cp = rows.reduce((a, x) => a + (Number(x.couponOff) || 0), 0), pt = rows.reduce((a, x) => a + (Number(x.pointOff) || 0), 0);
    const paid = rows.reduce((a, x) => a + (Number(x.amount) || 0), 0), disc = Math.max(0, list - paid - cp - pt), refund = rows.reduce((a, x) => a + (x.status === "refunded" ? Number(x.refundAmount != null ? x.refundAmount : x.amount) || 0 : 0), 0);
    const net = paid - refund, supply = Math.round(net / 1.1), vat = net - supply, at = new Date(head.paidAt || head.at);
    const dt = at.getFullYear() + "." + String(at.getMonth() + 1).padStart(2, "0") + "." + String(at.getDate()).padStart(2, "0") + " " + String(at.getHours()).padStart(2, "0") + ":" + String(at.getMinutes()).padStart(2, "0");
    const issued = new Date(), iss = issued.getFullYear() + "." + String(issued.getMonth() + 1).padStart(2, "0") + "." + String(issued.getDate()).padStart(2, "0");
    const appr = String(Math.abs((head.no || "").split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))).padStart(8, "0").slice(-8);
    const st = head.status === "refunded" ? ["환불 완료", "ref"] : refund ? ["부분 환불", "ref"] : ["결제 완료", "ok"];
    const tel = String(m.phone || "").replace(/\D/g, ""), telM = tel.length >= 8 ? tel.slice(0, 3) + "-****-" + tel.slice(-4) : "-";
    const row = (k, val, cls) => '<div class="rc-r' + (cls ? " " + cls : "") + '"><dt>' + k + "</dt><dd>" + val + "</dd></div>";
    return '<div class="rc-doc" id="rc-doc">' +
      '<div class="rc-top"><img class="rc-logo" src="assets/brand/doogo-class-word.png" alt="DOOGO CLASS"><div class="rc-ttl"><b>영수증</b><small>RECEIPT</small></div></div>' +
      '<div class="rc-meta"><span>영수증 번호 <b>R-' + esc(head.no) + "</b></span><span>발행일 <b>" + iss + '</b></span><span class="rc-st rc-st-' + st[1] + '">' + st[0] + "</span></div>" +
      '<div class="rc-amt"><small>' + (refund ? "최종 결제 금액 (환불 반영)" : "결제 금액") + "</small><strong>" + won(net) + '</strong><span>' + esc(PAYN[head.method] || (paid ? "결제" : "무료")) + " · " + dt + "</span></div>" +
      '<div class="rc-two">' +
        '<section class="rc-box"><h4>공급자</h4><dl>' + row("상호", esc(S.company || "(주)두고홀딩스")) + row("대표자", esc(S.ceo || "-")) + row("사업자등록번호", esc(S.bizNo || "-")) + row("통신판매업", esc(S.mailOrderNo || "-")) + row("주소", esc(S.address || "-")) + row("문의", esc(S.email || "-")) + "</dl>" +
          '<i class="rc-seal" aria-hidden="true"><b>' + esc(String(S.company || "두고홀딩스").replace(/\(주\)\s*/, "")) + "</b><small>인</small></i></section>" +
        '<section class="rc-box"><h4>구매자</h4><dl>' + row("이름", esc(m.name || "회원")) + row("이메일", esc(m.email || "-")) + row("휴대폰", esc(telM)) + row("주문 번호", esc(head.no)) + row("주문 일시", dt) + "</dl></section>" +
      "</div>" +
      '<section class="rc-box rc-items"><h4>결제 내역</h4><table><thead><tr><th>상품명</th><th>옵션</th><th class="n">수량</th><th class="n">금액</th></tr></thead><tbody>' +
        rows.map((x) => "<tr><td>" + esc(x.title) + (x.status === "refunded" ? ' <em class="rc-tag">환불</em>' : "") + "</td><td>" + esc(optTxt(x) || (product(x.pid) ? TYPE[typeOf(product(x.pid))][0] : "-")) + '</td><td class="n">1</td><td class="n">' + won(Number(x.list) || Number(x.amount) || 0) + "</td></tr>").join("") +
      "</tbody></table>" +
      '<dl class="rc-sum">' + row("상품 금액", won(list)) + (disc ? row("할인", "-" + won(disc)) : "") + (cp ? row("쿠폰 할인", "-" + won(cp) + (head.couponName ? ' <small>(' + esc(head.couponName) + ")</small>" : "")) : "") + (pt ? row("포인트 사용", "-" + won(pt)) : "") + row("결제 금액", won(paid), "b") + (refund ? row("환불 금액", "-" + won(refund)) : "") + row("공급가액", won(supply), "s") + row("부가세", won(vat), "s") + row("합계", won(net), "tot") + "</dl></section>" +
      '<section class="rc-box"><h4>결제 정보</h4><dl class="rc-pay">' + row("결제 수단", esc(PAYN[head.method] || "-")) + row("결제 일시", dt) + row("승인 번호", paid ? appr : "-") + row("거래 상태", st[0]) + "</dl></section>" +
      '<p class="rc-note">위 금액을 정상적으로 결제(수령)했음을 확인합니다.<br>이 영수증은 거래 확인용이에요. 세금계산서 · 현금영수증 발급은 고객센터(' + esc(S.email || "") + ")로 문의해 주세요. (시안 영수증)</p>" +
      '<div class="rc-foot"><span>DOOGO CLASS · www.doogoclass.com</span><span>' + esc(S.company || "") + " · " + esc(S.bizNo || "") + "</span></div></div>";
  }
  const fileList = (files) => ((files || []).length ? '<ul class="vd-files">' + files.map((f) => '<li><a href="' + esc(f.url && !/^idb:/.test(f.url) ? f.url : "#") + '"' + (/^idb:/.test(f.url || "") ? ' data-v="mat" data-u="' + esc(f.url) + '" data-n="' + esc(f.name || "") + '"' : f.url ? ' target="_blank" rel="noopener" download' : ' data-v="dl-none"') + ">" + icon("paperclip", "xs") + "<span>" + esc(f.name || "첨부 자료") + "</span>" + icon("download", "xs") + "</a></li>").join("") + "</ul>" : "");
  function pageEbook(p, m) {
    const o = ownOrder(m.id, p.id);
    return shell("", '<div class="vd-wrap vd-reader"><a class="vd-tl-btn" href="#/vod/my/ebooks">' + icon("arrowLeft", "xs") + "전자책 목록</a><div class=\"vd-reader-g\"><div class=\"vd-reader-cv\">" + thumbArt(p, "lg") + "</div><div><small>" + esc(p.creator) + " · " + esc(p.format || "PDF") + " " + (Number(p.pages) || 0) + "쪽</small><h1>" + esc(p.title) + "</h1><p>" + esc(p.sub || "") + "</p>" +
      '<div class="vd-reader-a"><button type="button" class="vd-btn vd-btn-p vd-btn-xl" data-v="dl" data-p="' + esc(p.id) + '">' + icon("download", "sm") + "PDF 내려받기</button></div><p class=\"vd-muted\">" + (o ? DB.date.fmtFull(DB.date.toStr(new Date(o.paidAt))) + " 구매 · 평생 소장" : testOnly(m.id, p.id) ? "테스트 계정 · 구매 없이 열린 전자책" : "평생 소장") + " · 내려받은 파일은 개인 학습용으로만 써 주세요.</p></div></div>" +
      '<section class="vd-pd-sec"><h2>목차</h2>' + (p.curriculum || []).map((ch) => '<div class="vd-toc"><b>' + esc(ch.title) + "</b><ul>" + (ch.lessons || []).map((l) => "<li><span>" + esc(l.title) + "</span><small>" + (Number(l.min) || 0) + "쪽</small></li>").join("") + "</ul></div>").join("") + "</section></div>", "my");
  }
  /* 고객센터 자주 묻는 질문: 마스터 › 전시 · 쿠폰 · 설정 › 고객센터 FAQ · 공지에서 고쳐요 (비어 있으면 기본값) */
  const HELP_FAQ_DEF = [["수강", "강의는 언제까지 볼 수 있나요?", "결제할 때 고른 수강권 기간(6개월 · 12개월) 동안 볼 수 있어요. 마이페이지 › 내 강의실에서 남은 기간을 보고, 기간이 끝나면 재수강 할인가로 진도 그대로 다시 들을 수 있어요."], ["수강", "강사에게 직접 질문할 수 있나요?", "1:1 코칭권을 사면 두잉고 강의실 ‘1:1 코칭 질문’에서 강사에게 직접 질문하고 답을 받아요. 강사님과 만나는 TEA TIME도 수강 중인 강의 상세 페이지에서 신청할 수 있어요."], ["LIVE", "LIVE 강의는 어디서 보나요?", "신청하면 마이페이지 › LIVE · 오프라인에 카카오톡 오픈채팅방 입장 버튼이 열려요. 강의 날 오픈채팅방에 유튜브 라이브 링크를 올려 드려요."], ["환불", "환불은 어떻게 하나요?", "VOD는 결제 후 7일 이내 · 강의를 한 번도 재생하지 않았다면 마이페이지 › 내 강의실의 ‘환불하기’(또는 주문 · 결제 내역의 ‘결제 취소 · 100% 환불’)로 바로 취소돼요. 무통장 입금 · 가상계좌는 환불 받을 계좌를 적어 주시면 돌려드려요. 전자책은 내려받기 전 7일 이내, LIVE · 오프라인은 3일 전까지 전액 환불이에요. 그 밖에는 ‘환불 요청’을 남겨 주시면 규정에 따라 처리해 드려요."], ["쿠폰", "쿠폰은 어디서 쓰나요?", "결제 화면 ‘할인 · 쿠폰’에서 골라 쓸 수 있어요. 강의 상세 페이지 ‘사용 가능한 쿠폰이 있어요!’에서 쿠폰을 받고, 쿠폰 코드는 마이페이지 › 쿠폰에서 등록해요."], ["영수증", "영수증 · 세금계산서가 필요해요.", "주문 · 결제 내역에서 영수증을 PDF로 내려받을 수 있어요. 세금계산서는 1:1 문의(결제 · 환불)로 사업자 정보를 남겨 주세요."]];
  const helpFaq = () => (Array.isArray(V().helpFaq) && V().helpFaq.length ? V().helpFaq : HELP_FAQ_DEF);
  // Zoom LIVE 다시보기: 끝난 뒤 replayDays 동안 (비우면 계속)
  const replayOk = (p) => !!(p && p.replayUrl && eventPast(p) && (!Number(p.replayDays) || now() < evEnd(p) + Number(p.replayDays) * 864e5));
  // 끝난 무료 LIVE → 이어지는 유료 강의 버튼 (얼리버드 중이면 강조)
  const ebAct = (p, xl) => { const fn = bizOn("flive") && eventPast(p) && funnelOf(p), nx = fn && product(fn.next); if (!nx || nx.status !== "on") return ""; const e = ebOf(nx); return '<a class="vd-btn ' + (e ? "vd-btn-p" : "vd-btn-o") + (xl ? " vd-btn-xl" : "") + '" href="#/vod/p/' + esc(nx.id) + '">' + icon(e ? "sparkles" : "arrowRight", xl ? "sm" : "xs") + (e ? "얼리버드 " + pctOf(nx) + "% · " + esc(ebDayTxt(e.ebDay)) + "까지" : "이어지는 강의 보기") + "</a>"; };
  function pageTicket(p, m) {
    const o = ownOrder(m.id, p.id), t = typeOf(p), start = eventTime(p), past = eventPast(p), open = !past && start - now() < 10 * 6e4;
    return shell("", '<div class="vd-wrap vd-ticket-w"><a class="vd-tl-btn" href="#/vod/my/live">' + icon("arrowLeft", "xs") + "LIVE · 오프라인 목록</a>" +
      '<div class="vd-ticket"><div class="vd-ticket-h"><span class="vd-tag vd-tag-' + (t === "live" ? "pink" : "blue") + '">' + TYPE[t][1] + "</span><h1>" + esc(p.title) + "</h1><p>" + esc(p.creator) + "</p></div>" +
        '<dl class="vd-ticket-dl"><div><dt>일시</dt><dd>' + esc(fmtEvent(p.eventAt, true)) + " · " + durTxt(Number(p.eventMin) || totalMin(p)) + "</dd></div>" + (t === "live" ? "<div><dt>진행</dt><dd>" + (p.via === "zoom" ? "Zoom · 시작 10분 전부터 들어올 수 있어요" : "유튜브 라이브 · 링크는 카카오톡 오픈채팅방과 이 화면에 올라와요") + "</dd></div>" : "") + (p.kakao ? "<div><dt>오픈채팅</dt><dd>신청자 전용 카카오톡 오픈채팅방 · 공지와 라이브 링크를 여기서 먼저 알려 드려요</dd></div>" : "") + (t === "live" ? "" : "<div><dt>장소</dt><dd>" + esc(p.place || "신청 후 안내") + ' <a class="vd-link" href="https://map.naver.com/p/search/' + encodeURIComponent(placeShort(p.place) || "") + '" target="_blank" rel="noopener">지도 보기</a></dd></div><div><dt>준비물</dt><dd>노트북 · 충전기 · 신분증</dd></div>') + "<div><dt>주문 번호</dt><dd>" + esc(o ? o.no : "-") + "</dd></div><div><dt>신청자</dt><dd>" + esc(m.name) + " · " + esc(m.phone || m.email) + "</dd></div></dl>" +
        '<div class="vd-ticket-ch">' + ebAct(p, true) + (p.kakao ? '<a class="vd-btn vd-btn-kakao vd-btn-xl" href="' + esc(p.kakao) + '" target="_blank" rel="noopener">' + icon("message", "sm") + "카카오톡 오픈채팅방 입장하기</a>" : "") +
          (t === "live" && p.via !== "zoom" ? (p.ytLive && (past || DB.date.diffDays(DB.date.toStr(new Date(p.eventAt)), today()) <= 0) ? '<a class="vd-btn vd-btn-yt vd-btn-xl" href="' + esc(p.ytLive) + '" target="_blank" rel="noopener">' + icon("play", "sm") + (past ? "유튜브 다시보기" : "유튜브 라이브 보기") + "</a>" : '<button type="button" class="vd-btn vd-btn-off vd-btn-xl" disabled>' + icon("clock", "sm") + "라이브 링크는 강의 날 열려요</button>") : "") + "</div>" +
        (t === "live" && p.via !== "zoom" ? "" : '<div class="vd-ticket-f">' + (past ? (replayOk(p) ? '<a class="vd-btn vd-btn-yt vd-btn-xl" href="' + esc(p.replayUrl) + '" target="_blank" rel="noopener">' + icon("play", "sm") + "다시보기 영상 보기</a>" + (Number(p.replayDays) ? '<p class="vd-muted">' + esc(DB.date.fmtFull(DB.date.toStr(new Date(evEnd(p) + Number(p.replayDays) * 864e5)))) + "까지 볼 수 있어요.</p>" : "") : '<p class="vd-muted">끝난 강의예요.' + (p.replayDays ? " 다시보기 영상은 준비되면 끝난 뒤 " + p.replayDays + "일 동안 이 화면에 올라와요." : "") + "</p>") : t === "live" ? (open && p.link ? '<a class="vd-btn vd-btn-p vd-btn-xl" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + icon("video", "sm") + "Zoom 입장하기</a>" : '<button type="button" class="vd-btn vd-btn-off vd-btn-xl" disabled>' + icon("clock", "sm") + "입장 링크는 시작 10분 전에 열려요</button>") + '<p class="vd-muted">시작까지 <b data-cd="' + esc(p.eventAt) + '">' + cdTxt(p.eventAt) + "</b></p>" : '<p class="vd-muted">강의 하루 전에 자세한 주소 · 주차 안내를 문자로 보내 드려요. 시작까지 <b data-cd="' + esc(p.eventAt) + '">' + cdTxt(p.eventAt) + "</b></p>") + "</div>") + "</div>" +
      '<section class="vd-pd-sec"><h2>진행 순서</h2>' + (p.curriculum || []).map((ch) => '<div class="vd-toc"><b>' + esc(ch.title) + "</b><ul>" + (ch.lessons || []).map((l) => "<li><span>" + esc(l.title) + "</span><small>" + (Number(l.min) || 0) + "분</small></li>").join("") + "</ul></div>").join("") + "</section></div>", "my");
  }
  /** 강의 시작 안내 (결제 후 N일 이내 · 재생 전) — 시작하기 · 환불하기 */
  function gateHtml(g, pid, lid, dg) {
    const d = new Date(g.end), md = (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    return '<div class="vd-pl-gate"><span class="vd-pl-gate-ic">' + icon("shieldCheck") + "</span><b>아직 강의를 재생하지 않았어요</b>" +
      "<p>지금은 결제 후 " + rfSet().days + "일 이내 · 재생 전이라 <strong>100% 환불</strong>할 수 있어요 (" + md + "까지 · " + g.q.left + "일 남음).<br>강의를 시작하거나 수업 자료를 내려받으면 100% 환불 대상에서 빠져요.</p>" +
      '<div class="vd-pl-gate-a"><button type="button" class="vd-btn vd-btn-p" ' + (dg ? "data-action=\"vt-start\"" : "data-v=\"pl-start\"") + ' data-p="' + esc(pid) + '" data-l="' + esc(lid) + '">' + icon("play", "xs") + "강의 시작하기</button>" +
      (dg ? '<a class="vd-btn vd-btn-o" href="/vod/my/classes">DOOGO CLASS에서 환불하기</a>' : '<button type="button" class="vd-btn vd-btn-o" data-v="rf-now" data-no="' + esc(g.o.no) + '">환불하기</button>') + "</div></div>";
  }
  function pageLearn(pid, lid) {
    const p = product(pid), m = me();
    if (!p) return pageProduct(pid);
    if (!m) { ROUTE.redirect("#/vod/login?next=" + encodeURIComponent("#/vod/learn/" + pid)); return ""; }
    if (!owns(m.id, pid)) { ROUTE.redirect("#/vod/p/" + pid); return ""; }
    if (isBook(p)) { ROUTE.redirect("#/vod/my/ship"); return ""; }
    if (typeOf(p) === "vod" && dgGo(m.id, p)) { setTimeout(() => enterDg(pid, lid), 30); return shell("", '<div class="vd-wrap vd-go-dg"><span class="vd-dg-ic">' + (window.doinggoB ? window.doinggoB("black", "vd-dg-logo") : "두잉고") + "</span><b>" + esc(p.creator) + " 강사 두잉고 강의실로 이동하고 있어요</b><p>강의 영상 · 교재 · 업데이트 소식을 두잉고 강의실에서 한 번에 볼 수 있어요.</p></div>"); }
    if (typeOf(p) === "ebook") return pageEbook(p, m);
    if (isEvent(p)) return pageTicket(p, m);
    const lz = lessons(p), pr = prog(m.id, pid), cur = lz.find((l) => l.id === lid) || lz.find((l) => l.id === pr.last) || lz.find((l) => !pr.done[l.id]) || lz[0];
    if (!cur) return shell("", '<div class="vd-wrap">' + emptyBox("monitorPlay", "아직 올라온 강의가 없어요") + "</div>");
    // 결제 후 N일 이내 · 재생 전이면 강의를 열기 전에 ‘시작하면 100% 환불이 끝나요’ 안내 — 시작하면 서버에도 연 기록(seen)을 남겨요
    const gate = startGate(m.id, pid, cur.id);
    if (!gate) { markLast(m.id, pid, cur.id); logStudy(m.id); save(); }
    const idx = lz.indexOf(cur), next = lz[idx + 1], pc = pctDone(m.id, pid);
    return '<div class="vd-player"><header class="vd-pl-top"><a href="#/vod/my/classes" class="vd-pl-back" aria-label="내 강의실로">' + icon("arrowLeft", "sm") + '</a><div><small>' + esc(p.creator) + "</small><b>" + esc(p.title) + '</b></div><span class="vd-pl-prog"><i style="--p:' + pc + '%"></i>' + pc + "%</span>" + kkBtn("vd-pl-kk", "문의하기") + "</header>" +
      '<div class="vd-pl-grid"><div class="vd-pl-main"><div class="vd-pl-video">' + (gate ? gateHtml(gate, pid, cur.id) : videoHtml(cur)) + "</div>" +
        '<div class="vd-pl-info"><small>' + esc(((p.curriculum || []).find((c) => (c.lessons || []).indexOf(cur) >= 0) || {}).title || "") + "</small><h1>" + esc(cur.title) + "</h1><span>" + lLen(cur) + (vimeoSrc(cur.video) ? " · Vimeo" : "") + "</span>" +
          '<div class="vd-pl-btns">' + (gate ? "" : pr.done[cur.id] ? '<span class="vd-pl-done">' + icon("check", "sm") + "완료한 강의</span>" : '<button type="button" class="vd-btn vd-btn-p" data-v="done" data-p="' + esc(pid) + '" data-l="' + esc(cur.id) + '">' + icon("check", "sm") + (next ? "완료하고 다음 강의" : "완료하기") + "</button>") + (next ? '<a class="vd-btn vd-btn-o" href="#/vod/learn/' + esc(pid) + "/" + esc(next.id) + '">다음 강의' + icon("chevRight", "xs") + "</a>" : "") + "</div>" +
          (cur.desc || (cur.files || []).length ? '<div class="vd-pl-note">' + (cur.desc ? "<b>강의 노트</b><p>" + esc(cur.desc).replace(/\n/g, "<br>") + "</p>" : "") + ((cur.files || []).length ? "<b>첨부 자료</b>" + fileList(cur.files) : "") + "</div>" : "") + "</div></div>" +
        '<aside class="vd-pl-side">' + (dgGo(m.id, p) ? dgCard(p, "vd-dg-pl") : testOnly(m.id, pid) ? '<p class="vd-pl-test">' + icon("eye", "xs") + "테스트 계정으로 보는 중이에요 · 주문 · 매출 · 수강생 수에는 잡히지 않아요</p>" : "") + '<b class="vd-pl-side-h">커리큘럼 <small>' + lz.filter((l) => pr.done[l.id]).length + " / " + lz.length + "</small></b>" + (p.curriculum || []).map((c) => '<div class="vd-pl-ch"><small>' + esc(c.title) + "</small>" + (c.lessons || []).map((l) => '<a href="#/vod/learn/' + esc(pid) + "/" + esc(l.id) + '" class="' + (l.id === cur.id ? "on" : "") + (pr.done[l.id] ? " done" : "") + '"><i>' + (pr.done[l.id] ? icon("check", "xs") : "") + "</i><span>" + esc(l.title) + freshTag(l) + ((l.files || []).length ? " " + icon("paperclip", "xs") : "") + "</span><small>" + lLen(l) + "</small></a>").join("") + "</div>").join("") + "</aside></div></div>";
  }

  /* ---------- 파트너스 · 패밀리 (2026-11-15 대표님 요청: 탭을 풀고 서로 다른 랜딩으로) ----------
     부르는 이름: 온드미디어팀 · 두잉고 세일즈팀 = 패밀리 · 강사 = 파트너스
     파트너스  #/vod/partners         강사 입점 랜딩 (연한 분홍 · 탭 없음) — 머리띠 ‘파트너스 지원’ · 바닥 ‘두고 파트너스’에서 와요
               강사 입점 소개서는 화면에 두지 않아요 — 지원서를 보내면 서버가 지원자 이메일로 보내요 (api/public.js partnerApply · api/_lib/ptmail.js)
     패밀리    #/vod/family           온드미디어팀 + 두잉고 세일즈팀 — 수강생도 보는 스토어라 메뉴 · 바닥 · 사이트맵에 없고 주소로만 (검색 제외 noindex)
               예전 주소 #/vod/partners?tab=family 는 #/vod/family 로 옮겨 줘요
     지원서    #/vod/partners/apply   → DB.applyPartner({ source: "partners", form: {…} })
       두잉고 ‘강사 입점 문의’와 같은 마스터 접수함(서버 문서 inq:<id> · 마스터만 읽어요)에 쌓여요 → 마스터 › DOOGO CLASS › 두고 파트너스 지원
     #/vod/recruit 와 첫 화면 ‘강사 모집’ 배너는 2026-12-28 부터 ‘2027 강사 공개 모집’ 지원서 (pageRecruit · 그전엔 파트너스로 보냈어요)
     패밀리 RS(온드미디어 10 · 20% · 두잉고 세일즈 이용료 20%)는 패밀리 소개서에 공개된 값이에요.
     강사 정산 비율은 대외비라 이 공개 화면(파트너스)에 쓰지 않아요 (상담 · 소개서 메일에서 안내) ---------- */
  const PT_APPLY = "#/vod/partners/apply";
  const PT_MS = "assets/partners/"; // 두고 파트너스 캐릭터 ‘두디’ (빨간 D · 베어 문 자국) — 기본 · 응원 · 질문 포즈 (2027-01-02 부터는 화면에 안 씀 · 파일만 남김)
  /* 2027-01-02 실사 리브랜딩: 캐릭터 대신 실제 사람 사진 (직접 만든 사진 · 글자 없음) — 히어로(공방 강사) · 응원(엄지 척 강사) · 질문(상담 직원) · 떠 있는 버튼(히어로 얼굴)
   *  React 는 PartnersPage.jsx · FamilyTab.jsx · PartnerApply.jsx 가 같은 VOD.PT_PH */
  const PT_PH = { hero: PT_MS + "real-hero.webp", cheer: PT_MS + "real-cheer.webp", faq: PT_MS + "real-faq.webp", av: PT_MS + "real-avatar.webp" };
  // 소개서 안내 한 줄 (진행 과정 아래) — 소개서 링크는 화면에 두지 않고, 지원서를 보내면 메일로 보내 드려요
  const PT_DECK_TX = "지원서를 보내면 <b>강사 입점 제안서</b>(시스템 구성 · 수익 구조)를 이메일로 먼저 보내 드려요";
  const ptDeckNote = () => '<p class="pt-deck-note" data-rv>' + icon("mail", "xs") + "<span>" + PT_DECK_TX + "</span></p>";
  // 패밀리 소개서 — 비우면 그 버튼은 그리지 않아요
  const FM_DECK = { media: "https://docsend.com/view/3wjy9wd5uum33gsr", sales: "https://docsend.com/view/z5ggtz7kuk7b45vk" }; // 온드미디어 · 두잉고 세일즈
  // 센터 카드 ‘둘러보기’ → 그 공개 체험 계정(familydemo.js — 온드미디어 owned · 영업 패밀리 partner)으로 강사센터에 바로 로그인 (admin.js demoLogin)
  const FM_DEMO = (id) => "#/center/login?demo=" + id;
  const FM_PG = 7.5; // 온드미디어 RS 계산(예시)의 PG 결제 수수료 % — 소개서 · 정산 기본값과 같게
  /** 예전 패밀리 탭 주소(?tab=family)인지 — 그러면 #/vod/family 로 옮겨요 (예전 화면 · React 같이 씀) */
  const pfTabOf = (qs) => (qs && qs.get("tab") === "family" ? "family" : "partners");
  const PF_FAMILY = "#/vod/family";
  /* 패밀리 글 · 숫자 — 온드미디어 · 두잉고 세일즈 소개서(2026-11)에서 옮겼어요. 예전 화면(pageFamily) · React 화면(ui/store/FamilyTab.jsx)이 같이 써요 */
  const FM_STRIP = [["gift", "가입비 0원", "입점비 · 가입비 · 유지비 없이"], ["megaphone", "온드미디어 RS 10~20%", "내 링크로 팔릴 때마다"], ["users", "두잉고 세일즈 20%", "소개한 강사님 기수마다"], ["calendar", "매월 10일 정산", "센터에서 실시간 확인"]];
  const FM_TEAMS = [
    { k: "md", ic: "monitorPlay", eb: "OWNED MEDIA", name: "온드미디어팀", lead: "내 채널의 영향력이, 새로운 수익이 돼요.", rate: "RS 10~20%", rateSub: "내 링크로 팔린 VOD 판매가 기준 (PG " + FM_PG + "% 제외)",
      pts: ["유튜브 · 인스타그램 · 틱톡 · 블로그 운영자", "VOD마다 내 전용 홍보 링크 · 복사 한 번이면 끝", "촬영 · 결제 · 환불 · 고객 응대는 DOOGO CLASS가", "온드미디어 센터에서 판매 · RS · 명세서를 실시간으로"],
      to: "fm-media", more: "온드미디어팀 자세히 보기", deck: "media", deckLabel: "온드미디어 소개서" },
    { k: "sl", ic: "handshake", eb: "DOINGGO SALES", name: "두잉고 세일즈팀", lead: "배움이 필요한 사람을 연결하고, 성과를 수익으로.", rate: "이용료의 20%", rateSub: "소개한 강사님이 기수를 열 때마다 (공급가액 기준)",
      pts: ["교육 업계 · 마케터 · 커뮤니티 운영자 누구나", "아는 강사님께 추천 링크 · 코드로 두잉고를 소개", "상담 · 계약 · 세팅은 두잉고 담당자가", "패밀리센터에서 입점 진행 · 입금 · 지급을 실시간으로"],
      to: "fm-sales", more: "두잉고 세일즈팀 자세히 보기", deck: "sales", deckLabel: "두잉고 소개서" }
  ];
  const FM_MD_STEPS = [["video", "강사님 스토리를 내 채널 영상으로", "DOOGO CLASS 강사님을 찍고, 어떻게 돈을 벌었는지 이야기해요."], ["link", "설명란에 내 RS 링크", "VOD마다 주어지는 내 전용 링크를 설명란 · 고정 댓글에 붙여요."], ["coins", "결제되면 RS가 바로 보여요", "내 링크로 결제된 주문과 RS가 판매 달력에 실시간으로 쌓여요."]];
  const FM_MD_TIERS = [["구독자 10만 명 미만", 10, "채널만 있으면 누구나 바로 시작"], ["구독자 10만 명 이상", 20, "10만 명 이상 채널은 RS 2배"]];
  const FM_CHANS = [["video", "유튜브 · 쇼츠", "설명란 · 고정 댓글에 내 링크"], ["camera", "인스타그램 · 틱톡", "프로필 · 스토리 · 릴스에 내 링크"], ["pen", "블로그", "후기 · 리뷰 글 안에 내 링크"], ["message", "카페 · 오픈채팅", "커뮤니티 · 모임에서 소개"]];
  const FM_MD_TAGS = ["구독자 수 제한 없음", "개인 · 사업자 모두 가능", "새 영상 없이도 OK"];
  const FM_SL_STEPS = [["handshake", "강사님께 두잉고를 소개", "추천 링크 · 추천 코드 · ‘강사 추천하기’로 소개해요."], ["monitor", "강사님이 두잉고로 기수 운영", "강의실 · 과제 · AI 조교 · 대시보드로 수강생을 끝까지 챙겨요."], ["creditCard", "강사님이 이용료 결제", "기수마다 수강생 1인 수업료만큼 · 수강생은 0원이에요."], ["coins", "이용료의 20%를 정산", "기수가 열릴 때마다 다시 · 매월 10일에 정산해요."]];
  const FM_SL_GROW = [["A 강사님", 2400000], ["B 강사님", 1500000]]; // 기수 이용료 (예시 · 부가세 별도) → RS 20%
  const FM_SL_WHO = ["오프라인 기수제 강사", "온라인 라이브 · 웨비나 강사", "아카데미 · 교육 기관", "코치 · 컨설턴트", "스터디 · 챌린지 운영자", "학원 · 공부방 원장", "기업 교육 담당자"];
  const FM_VS = [["수익 구조", "계약 성사 때 한 번", "기수마다 이용료의 20%"], ["수익 기간", "계약 시점까지", "강사님이 기수를 여는 동안"], ["진행 확인", "담당자에게 따로 문의", "입점 진행 5단계를 실시간으로"], ["정산", "건마다 따로 협의", "매월 10일 · 자동 정산서"]];
  // 센터 체험 계정 (familydemo.js 가 만드는 공개 체험 계정 — 로그인 · 로그아웃할 때 처음 상태로 돌아가요 · 소개서에도 그대로 공개)
  const FM_CENTERS = [
    { k: "md", name: "온드미디어 센터", team: "온드미디어팀", id: "owned", items: ["대시보드 · 이번 달 판매 · RS", "내 홍보 링크 · VOD별 판매", "월별 RS 명세서 · 지급일"] },
    { k: "sl", name: "패밀리센터", team: "두잉고 세일즈팀", id: "partner", items: ["대시보드 · 다음 지급 예정", "입점 진행 5단계 · 담당자와 1:1 대화", "강사별 · 기수별 RS 정산서"] }
  ];
  const FM_PAY = [["calendar", "실적 발생", "매월 1일 ~ 말일"], ["clipboard", "집계 · 확정", "다음 달 1일 · 명세서 고정"], ["coins", "RS 지급", "다음 달 10일 · 등록 계좌로"], ["file", "세금 처리", "개인 3.3% 원천징수 · 사업자 세금계산서"]];
  const FM_FLOW = [["message", "합류 신청", "카카오톡 채널 @두고클래스로 신청해요. 채널 주소 · 활동 분야만 알려 주세요."], ["search", "담당자 확인", "담당자가 채널 · 활동 분야 · 소개 방식을 직접 확인해요."], ["handshake", "RS 안내 · 협의", "온드미디어는 구독자 수에 따라 10% · 20%, 두잉고 세일즈는 기본 20%로 안내해요."], ["lock", "계정 발급", "센터 아이디 · 비밀번호와 내 링크 · 추천 코드를 드려요. 로그인 후 정산 계좌를 등록해요."], ["coins", "수익 창출", "링크 · 소개로 판매를 연결하고, 매월 10일에 RS를 정산받아요."]];
  const FM_FAQ = [
    ["패밀리는 누가 할 수 있나요?", "채널이 있거나, 강사님을 소개할 수 있다면 누구나 할 수 있어요. 개인 · 사업자 모두 가능하고, 가입비 · 유지비는 0원이에요."],
    ["온드미디어팀과 두잉고 세일즈팀은 무엇이 다른가요?", "온드미디어팀은 DOOGO CLASS VOD를 내 채널에서 알리고, 내 링크로 팔린 판매가의 RS(10% · 20%)를 받아요. 두잉고 세일즈팀은 강사님께 두잉고를 소개하고, 그 강사님이 내는 기수 이용료의 20%를 받아요."],
    ["구독자 수가 적어도 온드미디어를 할 수 있나요?", "네. 채널이 있다면 누구나 바로 시작해요. 구독자 10만 명 미만은 RS 10%, 10만 명 이상은 RS 20%예요."],
    ["강사 인맥이 많지 않아도 두잉고 세일즈를 할 수 있나요?", "네. 강사님 한 분만 소개해도 시작할 수 있어요. 내 추천 링크 · 추천 코드로 입점 문의가 들어오거나 ‘강사 추천하기’로 직접 남기면 내 소개로 기록돼요."],
    ["RS는 어떻게 계산되나요?", "온드미디어는 (판매가 − 환불) × (1 − PG " + FM_PG + "%) × RS율이에요(10원 아래 버림). 두잉고 세일즈는 강사님 기수 이용료의 공급가액(부가세 제외) × 20%가 기본이고, 강사님별로 따로 정할 수도 있어요."],
    ["정산은 언제 받나요?", "매월 1일 ~ 말일 실적을 다음 달 10일에 등록한 계좌로 보내 드려요. 주말 · 공휴일이면 다음 영업일이고, 환불되면 RS도 함께 조정돼요."],
    ["세금은 어떻게 처리되나요?", "개인은 사업소득 3.3% 원천징수 후 입금해요. 사업자는 세금계산서로 정산하고, 온드미디어는 입금되는 RS 총액(부가세 포함)으로 DOOGO CLASS가 세금계산서를 역발행해요."],
    ["판매와 RS는 어떻게 확인하나요?", "팀마다 주어지는 아이디 · 비밀번호로 온드미디어 센터 · 패밀리센터에 들어가 판매 · 입점 진행 · RS · 명세서를 실시간으로 봐요. 체험 계정으로 먼저 둘러볼 수도 있어요."]
  ];
  // 패밀리 탭에 쓰는 값 — 온드미디어 기대 수익(50만 원 VOD · 하루 4건)과 두잉고 세일즈 누적 RS(A · B 강사님 1~3기)는 여기서 계산해요
  function familyView() {
    const rs = (rate) => Math.floor(500000 * (100 - FM_PG) / 100 * rate / 100 / 10) * 10;
    const sim = FM_MD_TIERS.map((x) => ({ rate: x[1], one: rs(x[1]), day: rs(x[1]) * 4 }));
    const per = FM_SL_GROW.reduce((a, x) => a + Math.round(x[1] * 0.2), 0), grow = [1, 2, 3].map((k) => per * k);
    return { deck: FM_DECK, pg: FM_PG, strip: FM_STRIP, teams: FM_TEAMS, mdSteps: FM_MD_STEPS, tiers: FM_MD_TIERS, sim, chans: FM_CHANS, mdTags: FM_MD_TAGS,
      slSteps: FM_SL_STEPS, growRows: FM_SL_GROW, per, grow, slWho: FM_SL_WHO, vs: FM_VS, centers: FM_CENTERS.map((c) => Object.assign({ go: FM_DEMO(c.id) }, c)), pay: FM_PAY, flow: FM_FLOW, faq: FM_FAQ };
  }
  const ptCatRows = (cs) => {
    const chip = (c) => '<span class="pt-cat">' + (c.img || MG_IMG[c.key] ? '<img src="' + (c.img || tileImg(c.key)) + '" alt="" loading="lazy">' : icon(c.icon || "layers", "xs")) + esc(c.label) + "</span>";
    const row = (list, rev) => { let a = list.slice(); while (a.length && a.length < 10) a = a.concat(list); return '<div class="vd-chiprow pt-catrow' + (rev ? " rev" : "") + '" aria-hidden="true"><div class="vd-chipmq" style="--dur:' + (a.length * 4) + 's">' + a.concat(a).map(chip).join("") + "</div></div>"; };
    return '<span class="vd-sr">' + cs.map((c) => esc(c.label)).join(", ") + "</span>" + row(cs, false) + row(cs.slice().reverse(), true);
  };
  // 지원 버튼 이름 (2027-01 리브랜딩 · 2차 점검 지시서 권장 CTA ‘강사·클래스 입점 지원하기’)
  const PT_CTA = "강사 · 클래스 입점 지원하기";
  const ptCta = (cls, label) => '<a class="vd-btn vd-btn-p ' + (cls || "") + '" href="' + PT_APPLY + '">' + (label || PT_CTA) + icon("arrowRight", "sm") + "</a>";
  /* 모집 분야 (2027-01 리브랜딩 · 2차 점검 지시서 ‘분야 12개 제안’ + 기존 재테크): 파트너스 ‘이런 분야를 찾고 있어요’ 줄 · 지원서 ‘강의 분야’ 고르기에 같이 써요
     스토어 분야(cats() · biz · commerce … 키)는 그대로예요 — 여기는 강사를 찾는 분야라 클래스가 아직 없는 분야도 있어요 (판매 목록 · 분야 탭에는 안 나와요)
     지원서 cat 칸은 서버가 글자(40자까지)로만 받아요 (api/public.js FORM_TXT) — 고르기 목록이 바뀌어도 서버 규칙은 그대로
     그림: 기존 분야 그림(assets/vod/cat) + 새 분야는 기존 3D 그림(hero3d)을 256px 로 줄인 것 */
  const PT_FIELDS = [["beauty", "뷰티 · 미용"], ["acting", "연기 · 공연"], ["music", "음악 · 보컬"], ["food", "요리 · 외식"], ["craft", "공예 · 기술"], ["design", "디자인 · 영상 · 콘텐츠"], ["ai", "IT · AI"], ["biz", "창업 · 부업"], ["commerce", "쇼핑몰 · 유통"], ["marketing", "마케팅 · 브랜딩"], ["career", "직무 · 커리어"], ["home", "생활 · 서비스"], ["money", "재테크"]]
    .map((x) => ({ key: x[0], label: x[1], img: tileImg(x[0]) }));
  const PT_FLOW = [
    ["지원서 작성", "3분이면 충분해요. 어떤 현장 경험과 기술을 나누고 싶은지 편하게 적어 주세요.", "pen"],
    ["검토 · 상담", "담당자가 지원서를 읽고 연락드려요. 대상 · 내용 · 클래스 방향을 함께 이야기해요.", "message"],
    ["계약 · 기획", "커리큘럼 · 가격 · 촬영 일정을 함께 정하고 계약해요.", "clipboard"],
    ["촬영 · 제작", "스튜디오 촬영 · 편집 · 썸네일 · 상세페이지를 DOOGO CLASS가 만들어요.", "video"],
    ["오픈 · 판매", "스토어에 오픈하고 알려요. 판매 · 정산은 강사센터에서 바로 확인해요.", "store"]
  ];
  const PT_FAQ = [
    ["강의를 해 본 적이 없어도 지원할 수 있나요?", "네. 강의 경험이 없는 현직자도 지원할 수 있어요. 승인 · 제작 조건은 지원서를 보고 한 분씩 검토하고, 커리큘럼 · 말하는 순서 · 자료 구성은 기획 단계에서 함께 잡아 드려요."],
    ["촬영 장비나 편집은 제가 준비해야 하나요?", "아니요. 스튜디오 · 장비 · 촬영 스태프 · 편집 · 썸네일 · 상세페이지는 DOOGO CLASS가 준비해요. 강사님은 강의 내용과 자료(PPT)에 집중하면 돼요."],
    ["수익은 어떻게 나누고, 언제 정산받나요?", "정산 비율과 일정은 클래스 종류 · 제작 범위에 따라 상담에서 자세히 안내드려요. 오픈한 뒤에는 강사센터에서 날짜별 판매 · 정산 내역을 언제든 확인할 수 있어요."],
    ["전자책만 내도 되나요?", "네. VOD 없이 전자책(PDF) · 종이책으로도 시작할 수 있어요. 나중에 VOD를 더해 함께 판매할 수도 있어요."],
    ["강의 내용이 바뀌면 다시 찍어야 하나요?", "바뀐 부분만 다시 찍어 업데이트해요. 업데이트하면 상세페이지에 ‘최신 업데이트’로 보이고, 구매한 수강생에게도 알려 드려요."],
    ["다른 곳에서 강의하고 있어도 괜찮나요?", "괜찮아요. 지금 활동하는 곳을 지원서에 적어 주시면, 상담에서 주제 · 구성이 겹치지 않게 함께 정해요."],
    ["지원서를 보내면 언제 연락이 오나요?", "담당자가 지원서를 꼼꼼히 읽고 남겨 주신 연락처로 연락드려요. 지원이 많을 때는 조금 늦어질 수 있어요."]
  ];
  // 두고 파트너스 화면에 쓰는 값 (예전 화면 · React 화면 ui/store/PartnersPage.jsx 같이 씀)
  function partnersView() {
    const ts = teacherList().slice(0, 4), cs = cats(), ps = listed(), p0 = ps.find((p) => typeOf(p) === "vod" && p.thumb) || ps[0];
    const kinds = [["monitorPlay", "VOD 강의", "6개월 · 12개월 수강권으로 판매해요. 수강 기간이 끝나면 재수강 할인으로 다시 만나요."], ["book", "전자책 · 종이책", "PDF 전자책은 바로 내려받고, 종이책은 택배로 보내요."], bizOn("live") && ["calendar", "LIVE · 오프라인 강의", "실시간 온라인 강의 · 오프라인 특강으로 수강생을 직접 만나요."], ["message", "1:1 코칭권 · TEA TIME", "VOD 수강생에게 1:1 피드백 · 줌 TEA TIME을 더해 함께 판매해요."]].filter(Boolean);
    return { ts, cs, ps, p0, kinds, fields: PT_FIELDS };
  }
  // 파트너스(강사 입점) 랜딩 · 패밀리 랜딩 — 서로 다른 화면 (탭 없음 · 2026-11-15)
  function pagePartners() { return shell("partners", '<div class="pt pt-partners">' + ptBody() + "</div>", "", "vd-pt-page"); }
  function pageFamilyLp() { return shell("family", '<div class="pt pt-family">' + pageFamily() + "</div>", "", "vd-pt-page"); }
  const ptSec = (id, eb, h, sub, body, cls) => '<section class="pt-sec' + (cls ? " " + cls : "") + '"' + (id ? ' id="' + id + '"' : "") + '><div class="vd-wrap"><div class="pt-sec-h" data-rv><small>' + eb + "</small><h2>" + h + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" + body + "</div></section>";
  /* 패밀리 (#/vod/family · 주소로만) — 히어로 → 띠 → 두 팀 → 온드미디어팀 → 두잉고 세일즈팀 → 센터 · 체험 계정 · 정산 → 합류 절차 → 자주 묻는 질문 → 마지막 안내
     합류는 지원서 대신 카카오톡 채널(@두고클래스)로 (소개서와 같게) · 소개서 버튼은 FM_DECK 링크가 있을 때만 */
  function pageFamily() {
    const F = familyView();
    const deckBtn = (k, cls, label) => (F.deck[k] ? '<a class="' + cls + '" href="' + esc(F.deck[k]) + '" target="_blank" rel="noopener">' + icon("file", "sm") + "<span>" + label + " 보기</span>" + icon("arrowUpRight", "xs") + "</a>" : "");
    const hero = '<section class="pt-hero fm-hero"><i class="pt-hero-bg" aria-hidden="true"><b></b><b></b></i><div class="vd-wrap pt-hero-in">' +
      '<div class="pt-hero-tx"><span class="pt-eyebrow">' + icon("users", "xs") + "DOOGO CLASS FAMILY</span>" +
        '<h1 data-eg>알리고 연결하는 힘이,<br>새로운 <span data-accent>수익</span>이 돼요.</h1>' +
        "<p data-rv>온드미디어팀은 DOOGO CLASS 강의를 내 채널로 알리고,<br>두잉고 세일즈팀은 강사님께 두잉고를 소개해요. 성과는 투명하게 나눠요.</p>" +
        '<div class="pt-hero-btns" data-rv>' + kkBtn("vd-btn vd-btn-xl pt-btn-w", "패밀리 합류 상담하기") + '<button type="button" class="vd-btn vd-btn-xl pt-btn-line" data-v="jump" data-to="fm-teams">두 팀 살펴보기</button></div>' +
        '<small class="pt-hero-note" data-rv>' + icon("check", "xs") + "가입비 · 유지비 0원 · 개인 · 사업자 모두 가능</small></div>" +
      '<div class="pt-hero-vis is-ph" aria-hidden="true"><span class="pt-orb"></span><span class="pt-orb pt-orb2"></span>' +
        '<img class="pt-mascot fm-mascot pt-ph" src="' + PT_PH.cheer + '" alt="" width="480" height="480" fetchpriority="high">' +
        '<span class="pt-prop pt-pr1">' + icon("coins", "sm") + '</span><span class="pt-prop pt-pr2">' + icon("link", "sm") + '</span><span class="pt-prop pt-pr3">' + icon("sparkles", "sm") + '</span><span class="pt-prop pt-pr4">' + icon("megaphone", "sm") + "</span>" +
        '<span class="pt-chip pt-chip1">' + icon("monitorPlay", "xs") + "온드미디어 RS 10~20%</span>" + '<span class="pt-chip pt-chip2">' + icon("handshake", "xs") + "두잉고 세일즈 20%</span>" + '<span class="pt-chip pt-chip3">' + icon("calendar", "xs") + "매월 10일 정산</span></div>" +
      "</div></section>";
    const strip = '<section class="pt-strip"><div class="vd-wrap pt-strip-in" data-rv-kids>' + F.strip.map((x) => '<div class="pt-st">' + icon(x[0], "sm") + "<b>" + x[1] + "</b><small>" + x[2] + "</small></div>").join("") + "</div></section>";
    // 두 팀 카드: 누구 · 얼마(RS) · 무엇을 · 자세히(아래 팀 설명으로) · 소개서(있으면 새 창)
    const team = (t) => '<article class="fm-team fm-team-' + t.k + '"><div class="fm-team-h"><span class="fm-team-ic">' + icon(t.ic, "sm") + "</span><small>" + t.eb + "</small><h3>" + t.name + "</h3><p>" + t.lead + "</p></div>" +
      '<div class="fm-team-rate"><b>' + t.rate + "</b><span>" + t.rateSub + "</span></div>" +
      '<ul class="fm-team-pts">' + t.pts.map((p) => "<li>" + icon("check", "xs") + "<span>" + p + "</span></li>").join("") + "</ul>" +
      '<div class="fm-team-btns"><button type="button" class="vd-btn fm-team-more" data-v="jump" data-to="' + t.to + '">' + t.more + icon("arrowRight", "xs") + "</button>" + deckBtn(t.deck, "vd-btn fm-team-deck", t.deckLabel) + "</div></article>";
    const teams = ptSec("fm-teams", "TWO TEAMS", "패밀리는 두 팀으로 함께해요", "내 활동에 맞는 팀을 골라 시작하세요. 두 팀 모두 가입비 없이 시작하고, 매월 10일에 정산해요.", '<div class="fm-teams" data-rv-kids>' + F.teams.map(team).join("") + "</div>", "fm-teams-sec");
    const steps = (list, cls) => '<ol class="fm-steps ' + cls + '" data-rv-kids>' + list.map((x, i) => '<li><span class="fm-step-n">STEP ' + String(i + 1).padStart(2, "0") + '</span><span class="fm-step-ic">' + icon(x[0], "sm") + "</span><b>" + x[1] + "</b><p>" + x[2] + "</p></li>").join("") + "</ol>";
    // 온드미디어팀: 3단계 → RS 10 · 20% + 기대 수익(예시) → 누구나 (채널)
    const tiers = '<div class="fm-tiers">' + F.tiers.map((x, i) => '<div class="fm-tier' + (i ? " hi" : "") + '"><small>' + x[0] + "</small><b>RS <em>" + x[1] + "%</em></b><span>" + x[2] + "</span></div>").join("") + '<p class="fm-note">RS = (판매가 − 환불) × (1 − PG ' + F.pg + "%) × RS율 · 10원 아래 버림</p></div>";
    const sim = '<div class="fm-sim"><div class="fm-sim-h"><small>기대 수익 예시</small><b>50만 원 VOD가 내 링크로<br>하루 4건 팔린다면?</b></div><div class="fm-sim-rows">' +
      F.sim.map((s, i) => '<div class="fm-sim-r' + (i ? " hi" : "") + '"><span class="fm-sim-k">RS ' + s.rate + '%</span><span class="fm-sim-v"><small>1건 팔리면</small><b>' + won(s.one) + '</b></span><span class="fm-sim-v"><small>하루 4건</small><b>' + won(s.day) + "</b></span></div>").join("") +
      '</div><p class="fm-note">500,000원 × (1 − PG ' + F.pg + "%) × RS율 · 예시 금액이며 수익을 보장하지 않아요</p></div>";
    const chans = '<div class="fm-chans"><b class="fm-sub">이런 분이라면 누구나</b><div class="fm-chan-g" data-rv-kids>' + F.chans.map((x) => '<div class="fm-chan"><span>' + icon(x[0], "sm") + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></div>").join("") + '</div><div class="fm-tags">' + F.mdTags.map((t) => '<span class="fm-tag">' + icon("check", "xs") + t + "</span>").join("") + "</div></div>";
    const media = ptSec("fm-media", "OWNED MEDIA · 온드미디어팀", "운영 중인 채널은 그대로,<br>링크로 수익을 더해요.", "새 콘텐츠를 따로 만들 필요 없이, VOD마다 주어지는 내 홍보 링크를 이미 운영 중인 채널에 붙이면 돼요.", steps(F.mdSteps, "fm-steps-3") + '<div class="fm-rs" data-rv>' + tiers + sim + "</div>" + chans, "fm-media");
    // 두잉고 세일즈팀: 4단계 → 48만 원 계산 + A · B 강사님 기수별 누적 막대(예시) → 소개 대상 · 일반 소개비와 비교
    const top = F.grow[F.grow.length - 1];
    const grow = '<div class="fm-grow" data-rv><div class="fm-eq"><small>예) 1기수 이용료가 240만 원이면</small><div class="fm-eq-row"><span>240만 원</span><i>×</i><span>20%</span><i>=</i><b>48만 원</b></div><p>강사님이 다음 기수를 열 때마다 다시 생겨요</p><div class="fm-eq-k">' + ["1기", "2기", "3기"].map((k) => "<span><b>" + k + "</b>+48만 원</span>").join("") + '<span class="more">…</span></div></div>' +
      '<div class="fm-bars"><b class="fm-sub">A · B 강사님을 소개했다면? (예시)</b><div class="fm-bars-g">' + F.grow.map((v, i) => '<div class="fm-bar" style="--h:' + Math.round(v / top * 100) + "%;--k:" + i + '"><em>' + won(v) + "</em><i></i><span>" + (i + 1) + "기까지</span></div>").join("") + "</div>" +
      '<p class="fm-note">' + F.growRows.map((x) => x[0] + " 이용료 " + (x[1] / 10000) + "만 원").join(" · ") + " → 기수마다 RS " + won(F.per) + " · 예시 금액이며 수익을 보장하지 않아요</p></div></div>";
    const who = '<div class="fm-who"><b class="fm-sub">이런 분들께 소개해 주세요</b><div class="fm-who-g">' + F.slWho.map((t) => '<span class="fm-chip">' + t + "</span>").join("") + "</div></div>";
    const vs = '<div class="fm-vs" data-rv><table><thead><tr><th scope="col">구분</th><th scope="col">일반 소개비</th><th scope="col" class="on">두잉고 패밀리</th></tr></thead><tbody>' + F.vs.map((r) => '<tr><th scope="row">' + r[0] + "</th><td>" + r[1] + '</td><td class="on">' + r[2] + "</td></tr>").join("") + "</tbody></table></div>";
    const sales = ptSec("fm-sales", "DOINGGO SALES · 두잉고 세일즈팀", "강사님을 소개하면,<br>기수마다 이용료의 20%.", "두잉고는 강사와 수강생을 끝까지 잇는 기수제 강의 플랫폼이에요. 아는 강사님께 두잉고를 소개하고, 그 강사님이 기수를 열 때마다 RS를 받아요.", steps(F.slSteps, "fm-steps-4") + grow + '<div class="fm-sl-bot">' + who + vs + "</div>", "fm-sales");
    // 센터 두 개: 화면 모양(숫자 없는 그림) + 체험 계정 + 둘러보기 → 정산 순서
    const mock = (k) => (k === "md"
      ? '<div class="fm-mock"><div class="fm-mock-h"><b>내 홍보 링크</b><span>' + icon("copy", "xs") + "전체 복사</span></div>" + ["VOD 강의 A", "VOD 강의 B", "전자책 C"].map((t, i) => '<div class="fm-mk-link" style="--k:' + i + '"><span><b>' + t + "</b><small>doogoclass.com/vod/p/…?rs=내코드</small></span><em>복사</em></div>").join("") + "</div>"
      : '<div class="fm-mock"><div class="fm-mock-h"><b>입점 진행</b><span>' + icon("refresh", "xs") + '실시간</span></div><ol class="fm-mk-steps">' + ["문의 접수", "열람", "두잉고 상담", "계약 완료", "플랫폼 오픈"].map((t, i) => '<li class="' + (i < 3 ? "done" : i === 3 ? "now" : "") + '" style="--k:' + i + '"><i>' + (i < 3 ? icon("check", "xs") : "") + "</i>" + t + "</li>").join("") + "</ol></div>");
    const center = (c) => '<div class="fm-ctr fm-ctr-' + c.k + '"><div class="fm-ctr-vis" aria-hidden="true">' + mock(c.k) + '</div><div class="fm-ctr-tx"><small>' + c.team + "</small><h3>" + c.name + "</h3><ul>" + c.items.map((t) => "<li>" + icon("check", "xs") + t + "</li>").join("") + "</ul>" +
      '<dl class="fm-demo"><div><dt>아이디</dt><dd>' + c.id + "</dd></div><div><dt>비밀번호</dt><dd>" + c.id + '</dd></div></dl><a class="vd-btn fm-ctr-go" href="' + c.go + '">' + c.name + " 둘러보기" + icon("arrowRight", "xs") + "</a></div></div>";
    const pay = '<ol class="fm-pay" data-rv-kids>' + F.pay.map((x) => '<li><span class="fm-pay-ic">' + icon(x[0], "sm") + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></li>").join("") + "</ol>";
    const centers = ptSec("fm-center", "TRANSPARENT", "숨길 게 없어서,<br>체험 계정을 그대로 공개해요.", "두 팀 모두 개별 아이디 · 비밀번호로 센터에 들어가 판매 · RS · 정산서를 실시간으로 확인해요. 합류하기 전에 먼저 둘러보세요.",
      '<div class="fm-ctrs" data-rv-kids>' + F.centers.map(center).join("") + '</div><p class="fm-demo-note">' + icon("lock", "xs") + "‘둘러보기’를 누르면 체험 계정으로 바로 로그인돼요 · 체험 계정은 로그인 · 로그아웃할 때 처음 상태로 돌아가요</p>" +
      '<div class="fm-pays"><b class="fm-sub">정산은 이렇게 진행돼요</b>' + pay + "</div>", "fm-centers");
    const flow = ptSec("fm-flow", "HOW TO JOIN", "합류 신청부터 첫 정산까지, 이렇게 진행돼요", "", '<ol class="pt-flow" data-rv-kids>' + F.flow.map((x, i) => '<li><span class="pt-fl-n">' + String(i + 1).padStart(2, "0") + '</span><span class="pt-fl-ic">' + icon(x[0], "sm") + "</span><b>" + x[1] + "</b><p>" + x[2] + "</p></li>").join("") + "</ol>" +
      '<div class="pt-flow-cta" data-rv>' + kkBtn("vd-btn vd-btn-xl pt-end-kk", "카카오톡으로 합류 신청하기") + "</div>", "pt-flows");
    const faq = '<section class="pt-faqs" id="fm-faq"><div class="vd-wrap pt-faq-w"><img class="pt-faq-ms pt-ph" data-rv="pop" src="' + PT_PH.faq + '" alt="" width="440" height="440" loading="lazy"><h2 class="pt-faq-h" data-rv>자주 묻는 질문</h2>' +
      '<div class="pt-faq" data-rv-kids>' + F.faq.map((x, i) => '<details class="pt-faq-it"' + (i ? "" : " open") + "><summary><span>Q. " + esc(x[0]) + "</span>" + icon("chevDown", "sm") + '</summary><div class="pt-faq-a"><p>' + esc(x[1]) + "</p></div></details>").join("") + "</div></div></section>";
    // 마지막 안내 (2026-11-14 대표님 요청): 소개서 2개(새 창) + 카카오톡 패밀리 문의 (노란 버튼) — 체험 계정 둘러보기는 위 센터 카드에 있어서 여기선 빼요
    const end = '<section class="pt-end fm-end"><div class="vd-wrap"><small data-rv>DOOGO CLASS FAMILY</small><h2 data-rv>먼저 보고,<br>확신이 들 때 <em>시작</em>하세요.</h2><div class="pt-end-btns" data-rv>' +
      deckBtn("media", "vd-btn vd-btn-xl fm-end-deck fm-end-md", "온드미디어 소개서") + deckBtn("sales", "vd-btn vd-btn-xl fm-end-deck fm-end-sl", "두잉고 소개서") +
      kkBtn("vd-btn vd-btn-xl pt-end-kk", "카카오톡 패밀리 문의하기") + "</div></div></section>";
    const flt = '<a class="pt-float fm-float" href="' + esc(opsKk().chat) + '" target="_blank" rel="noopener" data-kk-ops aria-label="카카오톡으로 패밀리 합류 상담하기"><img class="pt-ph" src="' + PT_PH.cheer + '" alt="" width="48" height="48"><span><small>내 채널 · 인맥이 수익으로</small><b>패밀리 합류 상담하기</b></span>' + icon("arrowRight", "sm") + "</a>";
    return hero + strip + teams + media + sales + centers + flow + faq + end + flt;
  }
  /* 파트너스 (강사 입점 · #/vod/partners) — 예전 ‘두고 파트너스’ 소개 · 연한 분홍 (소개서는 지원서를 보내면 메일로) */
  function ptBody() {
    const { ts, p0, kinds, fields } = partnersView();
    const phT = (t) => t.ph || insPhoto(t.iid);
    const sec = (id, eb, h, sub, body, cls) => '<section class="pt-sec' + (cls ? " " + cls : "") + '"' + (id ? ' id="' + id + '"' : "") + '><div class="vd-wrap"><div class="pt-sec-h" data-rv><small>' + eb + "</small><h2>" + h + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" + body + "</div></section>";
    const hero = '<section class="pt-hero"><i class="pt-hero-bg" aria-hidden="true"><b></b><b></b></i><div class="vd-wrap pt-hero-in">' +
      '<div class="pt-hero-tx"><span class="pt-eyebrow">' + icon("handshake", "xs") + "DOOGO PARTNERS</span>" +
        // 2027-01 리브랜딩: 2차 점검 지시서 권장 히어로 (예전 ‘직접 해서 번 노하우, 클래스로 만들어 드려요.’)
        '<h1 data-eg>당신의 경험을,<br><span data-accent>세상의 배움</span>으로.</h1>' +
        "<p data-rv>두고클래스는 각 분야의 현직 전문가와 함께 직업 · 기술 · 실무 교육 콘텐츠를 만들어갑니다.<br>현장에서 쌓아 온 경험을 온라인 클래스로 나눠 보세요.</p>" +
        '<div class="pt-hero-btns" data-rv>' + ptCta("vd-btn-xl pt-btn-w") + '<button type="button" class="vd-btn vd-btn-xl pt-btn-line" data-v="jump" data-to="pt-flow">진행 과정 보기</button></div>' +
        '<small class="pt-hero-note" data-rv>' + icon("clock", "xs") + "지원서 작성 3분 · 강의 경험이 없어도 괜찮아요</small></div>" +
      '<div class="pt-hero-vis is-ph" aria-hidden="true"><span class="pt-orb"></span><span class="pt-orb pt-orb2"></span>' +
        '<img class="pt-mascot pt-ph" src="' + PT_PH.hero + '" alt="" width="880" height="1100" fetchpriority="high">' +
        '<span class="pt-prop pt-pr1">' + icon("coins", "sm") + '</span><span class="pt-prop pt-pr2">' + icon("play", "sm") + '</span><span class="pt-prop pt-pr3">' + icon("sparkles", "sm") + '</span><span class="pt-prop pt-pr4">' + icon("megaphone", "sm") + '</span>' +
        '<span class="pt-chip pt-chip1">' + icon("video", "xs") + "스튜디오 촬영 지원</span>" + '<span class="pt-chip pt-chip2">' + icon("megaphone", "xs") + "판매 · 홍보는 함께</span>" + '<span class="pt-chip pt-chip3">' + icon("calendar", "xs") + "정산은 강사센터에서</span></div>" +
      "</div></section>";
    // 강사진: 히어로에 있던 강사 사진을 여기로 — 왼쪽 · 오른쪽 엇갈린 카드 (글은 강사 소개 한 줄 · 없으면 대표 클래스 이름)
    const vcTx = (t) => t.tag || ((t.ps || [])[0] || {}).title || "";
    const voices = (ts.length ? '<section class="pt-sec pt-voices"><div class="vd-wrap"><div class="pt-sec-h pt-sec-c" data-rv><small>OUR CREATORS</small><h2>지금 DOOGO CLASS에서<br>강의하고 있어요</h2></div><div class="pt-vc-list">' +
      ts.map((t, i) => '<a class="pt-vc ' + (i % 2 ? "r" : "l") + '" data-rv="' + (i % 2 ? "r" : "l") + '" href="' + tHref(t.iid) + '" style="--c:' + ACC[(i + 1) % ACC.length] + '"><span class="pt-vc-av">' + (phT(t) ? '<img src="' + esc(phT(t)) + '" alt="" loading="lazy">' : "<em>" + esc((t.name || "D").slice(0, 1)) + "</em>") + '</span><span class="pt-vc-tx"><small>' + esc(t.cats[0] || "") + (t.cats[0] ? " · " : "") + esc(t.name) + " 강사</small><b>" + esc(vcTx(t)) + "</b></span>" + icon("chevRight", "sm") + "</a>").join("") + "</div>" : '<section class="pt-sec pt-voices"><div class="vd-wrap">') +
      '<div class="pt-cheer"><img class="pt-cheer-img pt-ph" data-rv="pop" src="' + PT_PH.cheer + '" alt="" width="480" height="480" loading="lazy"><h2 data-eg>처음이라 막막해도 괜찮아요.<br><span data-accent>두고 파트너스</span>가 끝까지 함께해요.</h2><span class="pt-cheer-pill" data-rv>현장의 경험이면 충분해요</span></div></div></section>';
    const strip = '<section class="pt-strip"><div class="vd-wrap pt-strip-in" data-rv-kids>' + [["pen", "기획부터 함께", "처음이어도 커리큘럼을 같이 잡아요"], ["video", "촬영 · 편집", "스튜디오 · 장비 · 스태프 준비"], ["megaphone", "판매 · 홍보", "상세페이지 · 광고 · 알림까지"], ["calendar", "투명한 정산", "판매 · 정산을 날짜별로 확인"]].map((x) => '<div class="pt-st">' + icon(x[0], "sm") + "<b>" + x[1] + "</b><small>" + x[2] + "</small></div>").join("") + "</div></section>";
    // 왜 DOOGO CLASS? — 화면 모양(목업)은 숫자 없이 그림으로만 (실제 정산 · 판매 숫자처럼 보이지 않게)
    // 그림 칸(data-rv="open")은 화면에 들어올 때 하나씩 ‘열려요’: 칸이 가운데서 양옆으로 열리고 → 카드가 떠오르고 → 안쪽 항목(--k 순서)이 차례로
    const mkMake = '<div class="pt-mock pt-mk-make"><b>클래스 제작 진행</b><ol>' + [["기획 회의 · 커리큘럼", "done"], ["스튜디오 촬영", "done"], ["편집 · 자막", "done"], ["썸네일 · 상세페이지", "now"], ["오픈", ""]].map((x, k) => '<li class="' + x[1] + '" style="--k:' + k + '"><i>' + (x[1] === "done" ? icon("check", "xs") : "") + "</i>" + x[0] + (x[1] === "now" ? "<em>진행 중</em>" : "") + "</li>").join("") + '</ol><div class="pt-mk-bar"><i></i></div></div>';
    const mkSell = '<div class="pt-mock pt-mk-sell">' + (p0 ? '<div class="pt-mk-card"><span class="pt-mk-th">' + thumbArt(p0) + "</span><b>" + esc(p0.title) + "</b><small>" + esc(p0.creator || "") + "</small></div>" : "") + '<div class="pt-mk-tags"><span class="pt-mk-tag t1">' + icon("bell", "xs") + "오픈 알림</span><span class=\"pt-mk-tag t2\">" + icon("gift", "xs") + "쿠폰</span><span class=\"pt-mk-tag t3\">" + icon("users", "xs") + "강사 페이지</span><span class=\"pt-mk-tag t4\">" + icon("megaphone", "xs") + "광고</span></div></div>";
    const mkRoom = '<div class="pt-mock pt-mk-room"><div class="pt-mk-prog"><span>진도율</span><i><b></b></i></div><ul>' + [["file", "수업 자료 내려받기"], ["bot", "AI 조교에게 바로 질문"], ["message", "1:1 코칭권으로 피드백"], ["star", "끝까지 듣고 후기 남기기"]].map((x, k) => '<li style="--k:' + k + '">' + icon(x[0], "xs") + x[1] + "</li>").join("") + "</ul></div>";
    const mkPay = '<div class="pt-mock pt-mk-pay"><div class="pt-mk-ph"><b>판매 · 정산 달력</b><span class="vd-fresh vd-fresh-upd">UPDATE<small>' + String(today()).slice(2, 7).replace("-", ".") + '</small></span></div><div class="pt-mk-bars">' + [38, 62, 45, 80, 56, 92, 70].map((h, k) => '<i style="--h:' + h + '%;--k:' + k + '"></i>').join("") + '</div><div class="pt-mk-row"><span>' + icon("calendar", "xs") + "정산 예정</span><span>" + icon("refresh", "xs") + "재수강 할인</span></div></div>";
    const feat = (i, eb, h, p, mock) => '<div class="pt-ft' + (i % 2 ? " rev" : "") + '"><div class="pt-ft-tx" data-rv><small>' + eb + "</small><h3>" + h + "</h3><p>" + p + "</p></div><div class=\"pt-ft-vis\" data-rv=\"open\" aria-hidden=\"true\">" + mock + "</div></div>";
    const why = sec("", "WHY DOOGO CLASS", "강사님은 경험을 나누고,<br>나머지는 DOOGO CLASS가 함께해요.", "", '<div class="pt-fts">' +
      feat(0, "01 · 제작", "강의 자료(PPT)만<br>준비하세요.", "기획 회의부터 스튜디오 촬영 · 편집 · 썸네일 · 상세페이지까지 DOOGO CLASS 제작팀이 함께 만들어요. 처음 강의하는 분도 말하는 순서와 자료 구성을 함께 잡아 드려요.", mkMake) +
      feat(1, "02 · 판매", "알리는 일은<br>DOOGO CLASS가 해요.", "스토어 첫 화면 · 분야별 추천 · 강사진 소개 · 오픈 알림 · 쿠폰 · 광고까지, 클래스가 팔리는 길을 함께 만들어요. 강사 페이지에는 강사님의 이야기와 모든 클래스가 모여요.", mkSell) +
      feat(2, "03 · 강의실", "수강생이 끝까지<br>따라오게 만들어요.", "구매한 수강생은 두잉고 강의실에서 진도 · 수업 자료 · AI 조교 · 1:1 코칭권으로 끝까지 따라와요. 끝까지 들은 수강생의 후기가 다음 판매로 이어져요.", mkRoom) +
      feat(3, "04 · 정산 · 업데이트", "정산은 투명하게,<br>강의는 늘 최신으로.", "강사센터에서 날짜별 판매 · 정산 예정 · 정산 내역을 언제든 확인해요. 바뀐 내용은 그 부분만 다시 찍어 업데이트하고, 수강 기간이 끝난 수강생은 재수강 할인으로 다시 만나요.", mkPay) + "</div>", "pt-why");
    // 모집 기준 (2027-01 리브랜딩 · 2차 점검 지시서): 매출 · 수익 숫자 대신 실제 업무 경험 · 기술 · 전문성 · 따라 할 수 있는 커리큘럼 · 강의 경험 없는 현직자도 지원
    const who = sec("", "WHO WE LOOK FOR", "이런 분을 찾고 있어요", "", '<div class="pt-who" data-rv-kids>' + [["award", "현장에서 경험을 쌓은 분", "실제 업무 경험 · 기술 · 전문성이 있는 현직자 · 실무자라면 분야를 가리지 않아요."], ["users", "알려 주는 게 즐거운 분", "배우는 사람이 그대로 따라 할 수 있도록, 단계별 커리큘럼으로 차근차근 알려 줄 수 있어요."], ["refresh", "꾸준히 다듬어 갈 분", "현장이 바뀌면 강의도 바뀌어요. 최신 내용으로 업데이트할 수 있어요."], ["sparkles", "강의가 처음이어도 괜찮아요", "강의 경험이나 채널이 없는 현직자도 지원할 수 있어요. 승인 · 제작 조건은 한 분씩 검토해요."]].map((x) => '<div class="pt-who-c"><span>' + icon(x[0], "sm") + "</span><b>" + x[1] + "</b><p>" + x[2] + "</p></div>").join("") + "</div>" +
      '<div class="pt-cats" data-rv><b>이런 분야를 찾고 있어요</b>' + ptCatRows(fields) + '<span class="pt-cat pt-cat-etc">' + icon("plus", "xs") + "그 밖의 분야도 환영해요</span></div>", "pt-whos");
    const types = sec("", "WHAT YOU CAN OPEN", "이런 클래스를 열 수 있어요", "하나로 시작해도 되고, 함께 열면 수강생이 이어서 들어요.", '<div class="pt-kinds pt-kinds-' + kinds.length + '" data-rv-kids>' + kinds.map((x) => '<div class="pt-kind">' + icon(x[0], "sm") + "<b>" + x[1] + "</b><p>" + x[2] + "</p></div>").join("") + "</div>", "pt-types");
    const flow = sec("pt-flow", "HOW IT WORKS", "지원부터 오픈까지, 이렇게 진행돼요", "", '<ol class="pt-flow" data-rv-kids>' + PT_FLOW.map((x, i) => '<li><span class="pt-fl-n">' + String(i + 1).padStart(2, "0") + '</span><span class="pt-fl-ic">' + icon(x[2], "sm") + "</span><b>" + x[0] + "</b><p>" + x[1] + "</p></li>").join("") + "</ol>" + '<div class="pt-flow-cta" data-rv>' + ptCta("vd-btn-xl", "지원서 쓰러 가기") + "</div>" + ptDeckNote(), "pt-flows");
    const faq = '<section class="pt-faqs" id="pt-faq"><div class="vd-wrap pt-faq-w"><img class="pt-faq-ms pt-ph" data-rv="pop" src="' + PT_PH.faq + '" alt="" width="440" height="440" loading="lazy"><h2 class="pt-faq-h" data-rv>자주 묻는 질문</h2>' +
      '<div class="pt-faq" data-rv-kids>' + PT_FAQ.map((x, i) => '<details class="pt-faq-it"' + (i ? "" : " open") + "><summary><span>Q. " + esc(x[0]) + "</span>" + icon("chevDown", "sm") + '</summary><div class="pt-faq-a"><p>' + esc(x[1]) + "</p></div></details>").join("") + "</div></div></section>";
    // 마지막 안내: 지원하기 (강사 입점 소개서는 지원하면 메일로 · 2026-11-15 · 카카오톡 버튼은 2026-11-14 에 뺐어요)
    const end = '<section class="pt-end"><div class="vd-wrap"><small data-rv>DOOGO PARTNERS</small><h2 data-rv>현장에서 쌓은 경험,<br>이제 <em>클래스</em>로 나눌 차례예요.</h2><div class="pt-end-btns" data-rv>' + ptCta("vd-btn-xl") + "</div></div></section>";
    const flt = '<a class="pt-float" href="' + PT_APPLY + '" aria-label="' + PT_CTA + '"><img class="pt-ph" src="' + PT_PH.av + '" alt="" width="48" height="48"><span><small>당신의 경험을, 세상의 배움으로</small><b>' + PT_CTA + "</b></span>" + icon("arrowRight", "sm") + "</a>";
    return hero + strip + voices + why + who + types + flow + faq + end + flt;
  }

  /* 지원서 (2026-11-02 구글폼 형식): 머리 그림 → 제목 카드 → 섹션 5개를 한 장씩 (다음 · 이전) → 보내면 완료 카드
     섹션: 1 기본 정보 → 2 강사 소개 → 3 클래스 → 4 준비 · 진행 → 5 마무리(동의 · 보내기)
     질문마다 카드 하나 · 누르고 있는 카드는 왼쪽에 색 띠 · * 는 꼭 답할 질문(다음으로 넘어갈 때 확인)
     쓰던 내용과 보고 있던 섹션은 이 탭에 잠깐 기억해요(sessionStorage) — 실수로 뒤로 가도 그대로 · 보내면 지워요 */
  const PT_DRAFT = "dc:pt-draft", PT_SEC = "dc:pt-sec";
  const PT_EXP = ["처음이에요", "온라인 강의 경험", "오프라인 · 특강 경험", "온라인 · 오프라인 둘 다"];
  const PT_READY = ["아직 없어요", "목차 · 구성만 있어요", "강의 자료(PPT)가 있어요", "찍어 둔 영상도 있어요"];
  const PT_WHEN = ["최대한 빨리", "1~2개월 안", "3개월 안", "아직 정하지 않았어요"];
  const PT_FROM = ["DOOGO CLASS 수강 · 둘러보기", "유튜브", "인스타그램", "블로그 · 검색", "지인 소개", "두잉고 파트너 소개", "기타"];
  const PT_CTIME = ["오전 (9시~12시)", "오후 (12시~6시)", "저녁 (6시 이후)", "언제든 괜찮아요"];
  const PT_REACH = ["채널이 아직 없어요", "1천 명 미만", "1천~1만 명", "1만~10만 명", "10만 명 이상"];
  const PT_FILM = ["스튜디오에서 함께 찍고 싶어요", "직접 찍어서 보낼게요", "상담하며 정할게요"];
  const PT_PRICE = ["10만 원 미만", "10만~30만 원", "30만~50만 원", "50만 원 이상", "상담하며 정할게요"];
  const PT_SECS = [["기본 정보", "연락드릴 정보예요. 지원 검토 · 상담 연락에만 써요."], ["강사 소개", "어떤 분인지 알려 주세요. 강의 경험이나 채널이 없어도 괜찮아요."], ["클래스", "열고 싶은 클래스를 알려 주세요. 처음이라 막연해도 생각나는 만큼만 적어 주세요."], ["준비 · 진행", "지금 준비된 만큼 골라 주세요. 정답은 없어요."], ["마무리", "거의 다 왔어요. 동의하고 보내 주세요."]];
  const ptKinds = () => ["VOD 강의", "전자책 · 종이책"].concat(bizOn("live") ? ["LIVE · 오프라인 강의"] : []).concat(["1:1 코칭 · TEA TIME"]);
  function ptDraft() { try { return JSON.parse(ss.get(PT_DRAFT) || "{}") || {}; } catch (e) { return {}; } }
  function ptSaveDraft(f) {
    const d = {};
    Array.from(f.elements).forEach((el) => { if (!el.name || el.type === "submit") return; if (el.type === "checkbox") { if (el.name === "agree") return; (d[el.name] = d[el.name] || []); if (el.checked) d[el.name].push(el.value); } else if (el.type === "radio") { if (el.checked) d[el.name] = el.value; } else d[el.name] = el.value; });
    ss.set(PT_DRAFT, JSON.stringify(d));
  }
  const ptSecNow = () => Math.min(5, Math.max(1, Number(ss.get(PT_SEC)) || 1));
  function pagePartnerApply() {
    const m = me(), d = ptDraft(), cs = PT_FIELDS.map((c) => c.label).concat(["기타"]), cur = ptSecNow(); // 강의 분야 = 모집 분야 (2027-01 · 서버는 글자로만 받아요)
    const val = (k, def) => esc(d[k] != null ? d[k] : def || "");
    // 질문 카드: 제목(+ * 또는 ‘선택’) · 도움말 · 입력 · 틀렸을 때 문구
    const qh = (id, t, req, hint, tag) => "<" + (tag || "label") + ' class="pt-gf-ql"' + (tag ? "" : ' for="' + id + '"') + ">" + t + (req ? ' <em aria-label="필수">*</em>' : "") + "</" + (tag || "label") + ">" + (hint ? '<p class="pt-gf-hint" id="' + id + '-h">' + hint + "</p>" : "");
    const qerr = (id) => '<p class="pt-gf-err" id="' + id + '-e" role="alert">' + icon("alert", "xs") + "<span>이 질문에 답해 주세요</span></p>";
    const inp = (name, label, req, attrs, hint, def) => { const id = "pt-" + name; return '<div class="pt-gf-q" data-q="' + name + '"' + (req ? " data-req" : "") + ">" + qh(id, label, req, hint) + '<input class="pt-gf-in" id="' + id + '" name="' + name + '" ' + (attrs || "") + (req ? ' required aria-required="true"' : "") + (hint ? ' aria-describedby="' + id + '-h"' : "") + ' value="' + val(name, def) + '">' + qerr(id) + "</div>"; };
    const area = (name, label, req, ph, hint, rows, max) => { const id = "pt-" + name; return '<div class="pt-gf-q" data-q="' + name + '"' + (req ? " data-req" : "") + ">" + qh(id, label, req, hint) + '<textarea class="pt-gf-in pt-gf-ta" id="' + id + '" name="' + name + '" rows="' + (rows || 3) + '" maxlength="' + (max || 1500) + '" placeholder="' + esc(ph) + '"' + (req ? ' required aria-required="true"' : "") + (hint ? ' aria-describedby="' + id + '-h"' : "") + ">" + val(name) + "</textarea>" + qerr(id) + "</div>"; };
    // 고르기: 하나(동그라미) · 여러 개(네모) — 구글폼처럼 세로 목록, 많으면 두세 칸
    const opts = (name, label, req, list, multi, hint, def, cols) => {
      const v0 = multi ? (Array.isArray(d[name]) ? d[name] : def || []) : d[name] != null ? d[name] : def || "", id = "pt-" + name;
      return '<fieldset class="pt-gf-q pt-gf-ch" data-q="' + name + '"' + (req ? " data-req" : "") + ">" + qh(id, label, req, hint || (multi ? "여러 개 골라도 돼요" : ""), "legend") +
        '<div class="pt-gf-opts' + (cols ? " c" + cols : "") + '">' + list.map((x) => '<label class="pt-gf-op"><input type="' + (multi ? "checkbox" : "radio") + '" name="' + name + '" value="' + esc(x) + '"' + ((multi ? v0.indexOf(x) >= 0 : v0 === x) ? " checked" : "") + '><i aria-hidden="true"></i><span>' + esc(x) + "</span></label>").join("") + "</div>" + qerr(id) + "</fieldset>";
    };
    const nav = (n) => '<div class="pt-gf-nav">' + (n > 1 ? '<button type="button" class="pt-gf-prev" data-v="pt-sec" data-n="' + (n - 1) + '">' + icon("arrowLeft", "xs") + "이전</button>" : "<span></span>") +
      (n < 5 ? '<button type="button" class="vd-btn vd-btn-p pt-gf-next" data-v="pt-sec" data-n="' + (n + 1) + '">다음' + icon("arrowRight", "xs") + "</button>" : '<button type="submit" class="vd-btn vd-btn-p pt-gf-next pt-submit">지원서 보내기' + icon("send", "xs") + "</button>") + "</div>";
    const sec = (n, body) => '<section class="pt-gf-sec" data-sec="' + n + '"' + (n === cur ? "" : " hidden") + ' aria-labelledby="pt-sh-' + n + '"><div class="pt-gf-card pt-gf-sh"><span>섹션 ' + n + " / 5</span><h2 id=\"pt-sh-" + n + '">' + PT_SECS[n - 1][0] + "</h2><p>" + PT_SECS[n - 1][1] + "</p></div>" + body + nav(n) + "</section>";
    const ban = '<div class="pt-gf-ban" aria-hidden="true"><div class="pt-gf-ban-tx"><small>DOOGO PARTNERS</small><b>경험을 클래스로,<br>첫걸음은 지원서부터</b></div><img class="pt-ph" src="' + PT_PH.hero + '" alt="" width="880" height="1100"></div>';
    // 2027-01 리브랜딩: 서두를 ‘돈 벌어 본 노하우’ 대신 현직 경험 중심으로 (칸 이름 · 필수 · 서버 규칙은 그대로)
    const title = '<div class="pt-gf-card pt-gf-title"><h1>강사 · 클래스 입점 지원서</h1><p>현장에서 쌓아 온 경험과 기술을 DOOGO CLASS 온라인 클래스로 나눠 보세요. 강의 경험이 없는 현직자도 지원할 수 있어요. 기획 · 촬영 · 편집 · 상세페이지 · 판매 · 정산까지 함께해요. 적어 주신 내용은 담당자만 보고, 지원 검토 · 상담 연락에만 써요.</p>' +
      '<ul class="pt-gf-meta"><li>' + icon("clock", "xs") + "약 5분</li><li>" + icon("layers", "xs") + "섹션 5개</li><li>" + icon("lock", "xs") + "담당자만 봐요</li></ul>" +
      '<p class="pt-gf-req"><em>*</em> 표시는 꼭 답해 주세요' + (m ? " · " + esc(m.email || m.name || "") + " 님으로 쓰는 중" : "") + '</p><a class="pt-gf-back" href="#/vod/partners">' + icon("arrowLeft", "xs") + "강사 입점 안내 다시 보기</a></div>";
    const prog = '<div class="pt-gf-prog" id="pt-gf-prog"><span><b id="pt-gf-pn">' + cur + "</b> / 5 · <em id=\"pt-gf-pt\">" + PT_SECS[cur - 1][0] + '</em></span><i role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + cur + '" aria-label="지원서 진행"><b id="pt-gf-pb" style="width:' + cur * 20 + '%"></b></i></div>';
    const form = '<form class="pt-form pt-gf-form" data-pt-form novalidate>' +
      sec(1, inp("name", "성함", 1, 'maxlength="40" autocomplete="name" placeholder="홍길동"', "", m ? m.name : "") + inp("nick", "활동명 · 브랜드명", 0, 'maxlength="40" placeholder="예: ○○쌤, ○○스튜디오"', "스토어 · 강사 페이지에 보일 이름이에요. 없으면 비워 두세요.") +
        inp("phone", "연락처", 1, 'type="tel" inputmode="tel" maxlength="30" autocomplete="tel" placeholder="010-0000-0000"', "", m ? m.phone || "" : "") + inp("email", "이메일", 1, 'type="email" inputmode="email" maxlength="120" autocomplete="email" placeholder="name@example.com"', "", m ? m.email || "" : "") +
        opts("ctime", "연락받기 편한 시간", 0, PT_CTIME, false, "", "", 2)) +
      // 2027-01 리브랜딩: 예시 · 도움말만 현직 경험 중심으로 (result 칸 이름 · 길이는 그대로 — 서버 FORM_TXT)
      sec(2, area("career", "강사 소개 · 걸어온 길", 0, "예: 헤어 디자이너 10년 → 지금은 살롱 운영 · 아카데미 실무 강의", "지금 하는 일 · 현장 경력 · 자격 · 수상 · 출간 등을 편하게 적어 주세요.", 4) +
        inp("result", "대표 경력 · 성과", 0, 'maxlength="160" placeholder="예: 현장 경력 10년 · 자격증 · 수상 · 대표 프로젝트"', "확인할 수 있는 경력 · 자격 · 프로젝트를 적어 주시면 상담이 빨라요.") +
        inp("link", "대표 채널 · 포트폴리오 주소", 0, 'type="url" inputmode="url" maxlength="300" placeholder="https://"', "유튜브 · 블로그 · 인스타그램 · 스토어 · 노션 포트폴리오 무엇이든 좋아요.") + inp("link2", "다른 주소", 0, 'type="url" inputmode="url" maxlength="300" placeholder="https://"') +
        opts("reach", "채널 규모 (구독자 · 팔로워)", 0, PT_REACH, false, "가장 큰 채널 기준이에요. 없어도 지원할 수 있어요.")) +
      sec(3, opts("cat", "강의 분야", 1, cs, false, "가장 가까운 분야를 골라 주세요. 없으면 ‘기타’를 고르고 주제에 적어 주세요.", "", 3) + opts("kinds", "열고 싶은 클래스", 0, ptKinds(), true, "", ["VOD 강의"], 2) +
        inp("topic", "클래스 주제 한 줄", 1, 'maxlength="80" placeholder="예: 현직 헤어 디자이너에게 배우는 커트 기초"') +
        inp("target", "이런 분께 추천해요 (수강 대상)", 0, 'maxlength="120" placeholder="예: 미용을 처음 배우는 분 · 실무를 다시 다지고 싶은 현업자"') +
        area("course", "어떤 경험 · 기술을 알려 주고 싶나요", 1, "누구에게 · 무엇을 · 어떤 순서로 알려 주고 싶은지 자유롭게 적어 주세요", "", 5) +
        area("curri", "커리큘럼 초안", 0, "예: 1강 도구 · 준비물 / 2강 기본 동작 / 3강 따라 하는 실습 / 4강 실전 적용 …", "생각나는 만큼만 적어 주세요. 없으면 상담할 때 함께 짜요.", 4)) +
      sec(4, opts("exp", "강의 경험", 0, PT_EXP, false) + opts("ready", "강의 자료 준비", 0, PT_READY, false) + opts("film", "촬영은 어떻게 할까요", 0, PT_FILM, false, "DOOGO CLASS 스튜디오 · 장비 · 스태프가 준비돼 있어요.") +
        opts("when", "원하는 오픈 시기", 0, PT_WHEN, false, "", "", 2) + opts("price", "생각하는 판매가", 0, PT_PRICE, false, "정해진 건 없어요. 상담할 때 시장 가격을 함께 봐요.", "", 2) +
        inp("where", "지금 강의 · 활동하는 곳", 0, 'maxlength="120" placeholder="예: 유튜브 · 다른 강의 플랫폼 · 오프라인 · 아직 없어요"')) +
      sec(5, opts("from", "어떻게 알게 되셨나요", 0, PT_FROM, false, "", "", 2) + area("message", "하고 싶은 말", 0, "궁금한 점 · 원하는 진행 방식 등", "", 3) +
        '<fieldset class="pt-gf-q pt-gf-agree" data-q="agree" data-req><legend class="pt-gf-ql">개인정보 수집 · 이용 동의 <em aria-label="필수">*</em></legend><table><tr><th>받는 항목</th><td>성함 · 연락처 · 이메일 · 활동명 · 강사 소개 · 강의 정보 · 채널 주소</td></tr><tr><th>쓰는 곳</th><td>파트너 강사 지원 검토 · 상담 연락</td></tr><tr><th>보관 기간</th><td>상담이 끝나면 지체 없이 지워요 (계약하면 계약 기간 동안)</td></tr></table><p>동의하지 않을 수 있지만, 동의하지 않으면 지원서를 받을 수 없어요.</p>' +
        '<label class="pt-gf-op pt-gf-agr"><input type="checkbox" name="agree"><i aria-hidden="true"></i><span>개인정보 수집 · 이용에 동의해요 <b>(필수)</b></span></label>' + qerr("pt-agree") + "</fieldset>" +
        '<p class="vd-err" id="pt-err" role="alert"></p>') +
      "</form>";
    const foot = '<p class="pt-gf-foot">DOOGO CLASS · 강사 · 클래스 입점 지원서 — 궁금한 점은 ' + kkBtn("pt-gf-kk", "카카오톡으로 물어보기") + "</p>";
    return shell("partners", '<div class="pt pt-gf"><div class="pt-gf-w" id="pt-ap-main">' + ban + title + prog + form + foot + "</div></div>", "", "vd-pt-page vd-pt-gf");
  }
  /** 섹션의 * 질문이 다 채워졌는지 — 빈 질문 카드는 빨갛게, 첫 번째로 이동. 맞으면 true */
  // 섹션 n 의 질문마다 맞는지 (화면은 바꾸지 않고 결과만 — 예전 화면 · React 화면 같이 씀) → [{ q: 질문 카드, name, ok, msg }]
  function ptIssues(f, n) {
    const secEl = f.querySelector('.pt-gf-sec[data-sec="' + n + '"]'); if (!secEl) return [];
    return Array.prototype.map.call(secEl.querySelectorAll(".pt-gf-q"), (q) => {
      const name = q.dataset.q, el = f.elements[name]; let ok = true, msg = "이 질문에 답해 주세요";
      const v = el && el.value != null && !el.length ? String(el.value).trim() : "";
      if (q.hasAttribute("data-req")) {
        if (q.classList.contains("pt-gf-ch") || name === "agree") ok = !!q.querySelector("input:checked");
        else ok = !!v;
      }
      if (ok && v && name === "phone" && !/^[0-9+\-() ]{8,}$/.test(v)) { ok = false; msg = "연락처를 숫자로 적어 주세요 (예: 010-0000-0000)"; }
      if (ok && v && name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { ok = false; msg = "이메일 주소를 확인해 주세요"; }
      if (name === "agree" && !ok) msg = "개인정보 수집 · 이용에 동의해 주세요";
      return { q, name, ok, msg };
    });
  }
  function ptCheck(f, n, quiet) {
    let first = null;
    ptIssues(f, n).forEach(({ q, ok, msg }) => {
      q.classList.toggle("bad", !ok);
      const e = q.querySelector(".pt-gf-err span"); if (e) e.textContent = msg;
      const inpEl = q.querySelector("input:not([type=radio]):not([type=checkbox]), textarea"); if (inpEl) inpEl.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !first) first = q;
    });
    if (first && quiet) return false;
    if (first) { const el = first.querySelector("input, textarea"); first.scrollIntoView({ block: "center", behavior: "smooth" }); if (el) setTimeout(() => el.focus({ preventScroll: true }), 300); return false; }
    return true;
  }
  /** 섹션 넘기기 — 앞으로 갈 때만 지금 섹션을 확인해요 */
  function ptGo(n) {
    const f = document.querySelector("[data-pt-form]"); if (!f) return;
    const cur = ptSecNow(); n = Math.min(5, Math.max(1, n));
    if (n > cur) for (let i = cur; i < n; i++) if (!ptCheck(f, i)) { if (i !== cur) ptShow(f, i); return; }
    ptShow(f, n);
    const pg = document.getElementById("pt-gf-prog"); if (pg) { const y = pg.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }
  }
  function ptShow(f, n) {
    ss.set(PT_SEC, String(n));
    f.querySelectorAll(".pt-gf-sec").forEach((s) => { s.hidden = Number(s.dataset.sec) !== n; });
    const pn = document.getElementById("pt-gf-pn"), pt = document.getElementById("pt-gf-pt"), pb = document.getElementById("pt-gf-pb");
    if (pn) pn.textContent = n; if (pt) pt.textContent = PT_SECS[n - 1][0]; if (pb) { pb.style.width = n * 20 + "%"; pb.parentElement.setAttribute("aria-valuenow", n); }
    const h = f.querySelector('.pt-gf-sec[data-sec="' + n + '"] h2'); if (h) { h.setAttribute("tabindex", "-1"); setTimeout(() => h.focus({ preventScroll: true }), 350); }
  }
  /** 지원서 보내기 (예전 화면 · React 화면 같이 씀) — 다 맞는지는 먼저 확인한 뒤에 · 보내면 쓰던 내용을 지워요
   *  → { ok: true, sum: 완료 카드 내용 } · { ok: false, err: 안내 글 } */
  async function ptSubmit(f) {
    const v = (n) => (f[n] && f[n].value != null && !f[n].length ? String(f[n].value).trim() : ""), pick = (n) => Array.from(f.querySelectorAll('input[name="' + n + '"]:checked')).map((x) => x.value);
    const kinds = pick("kinds"), cat = pick("cat")[0] || "", one = (n) => pick(n)[0] || "";
    const form = { nick: v("nick"), cat, kinds, topic: v("topic"), result: v("result"), exp: one("exp"), ready: one("ready"), when: one("when"), link2: v("link2"), from: one("from"),
      ctime: one("ctime"), career: v("career"), reach: one("reach"), target: v("target"), curri: v("curri"), film: one("film"), price: one("price") };
    try {
      const r = await DB.applyPartner({
        name: v("name"), phone: v("phone"), email: v("email"), source: "partners", form,
        // 예전 칸에도 같이 (마스터 목록 · 내려받기가 그대로 읽어요)
        where: "[두고 파트너스] " + (v("where") || "-"), course: "[" + (kinds.join(", ") || "VOD 강의") + " / " + cat + "] " + v("topic") + "\n" + v("course"), link: v("link"),
        message: v("message"), agree: true
      });
      if (!r || r.error || r.ok === false) return { ok: false, err: r && r.error === "locked" ? "지원이 많이 들어와 잠시 막혔어요. 조금 뒤에 다시 보내 주세요." : "보내지 못했어요. 입력한 내용을 확인하고 잠시 후 다시 시도해 주세요." };
      ss.set(PT_DRAFT, null); ss.set(PT_SEC, null);
      // mailed: 서버가 지원자 이메일로 강사 입점 제안서를 보냈는지 (api/_lib/ptmail.js — 이메일이 연결 안 됐으면 false)
      return { ok: true, sum: { name: v("name"), topic: v("topic"), cat, kinds, phone: v("phone"), email: v("email"), mailed: !!r.mailed } };
    } catch (e) { return { ok: false, err: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }; }
  }
  /** 접수 화면 ‘강사 입점 제안서’ 안내 (2026-11-15) — 보냈으면 그 이메일로 먼저 보냈다고, 못 보냈으면 MD님이 연락드릴 때 함께 보내 드린다고
   *  → { mailed, h: 굵은 제목, p: 설명 } (예전 화면 · React 화면 같이 씀) */
  function ptDoneMailTx(S) {
    return S && S.mailed
      ? { mailed: true, h: "강사 입점 제안서를 메일로 먼저 보내 드렸어요", p: "MD님이 연락드리기 전에, 두고클래스의 시스템 구성과 수익 구조를 담은 강사 입점 제안서를 " + (S.email || "남겨 주신 이메일") + "(으)로 먼저 보내 드렸어요. 한번 확인해 주세요. 메일이 보이지 않으면 스팸함도 살펴봐 주세요." }
      : { mailed: false, h: "강사 입점 제안서는 MD님이 연락드릴 때 함께 보내 드려요", p: "두고클래스의 시스템 구성과 수익 구조를 담은 강사 입점 제안서를 " + (S && S.email ? S.email : "남겨 주신 이메일") + "(으)로 보내 드릴게요." };
  }
  const ptDoneMail = (S) => { const t = ptDoneMailTx(S); return '<div class="pt-done-mail' + (t.mailed ? " ok" : "") + '"><span class="pt-done-mail-ic">' + icon("mail", "sm") + "</span><div><b>" + esc(t.h) + "</b><p>" + esc(t.p) + "</p></div></div>"; };
  async function doPartnerApply(f) {
    const err = document.getElementById("pt-err");
    // 모든 섹션 확인 — 빈 * 질문이 있는 섹션으로 데려가요
    for (let i = 1; i <= 5; i++) if (!ptCheck(f, i, true)) { ptShow(f, i); ptCheck(f, i); err.textContent = "섹션 " + i + " · " + PT_SECS[i - 1][0] + "에 답하지 않은 질문이 있어요."; return; }
    err.textContent = "";
    const btn = f.querySelector("button[type=submit]"); btn.disabled = true; btn.classList.add("is-busy");
    const res = await ptSubmit(f);
    if (!res.ok) { btn.disabled = false; btn.classList.remove("is-busy"); err.textContent = res.err; return; }
    const S = res.sum, v = (k) => S[k], cat = S.cat, kinds = S.kinds;
    {
      const box = document.getElementById("pt-ap-main");
      if (box) {
        box.innerHTML = '<div class="pt-gf-ban pt-gf-ban-done" aria-hidden="true"><div class="pt-gf-ban-tx"><small>DOOGO PARTNERS</small><b>지원해 주셔서<br>고마워요!</b></div><img class="pt-ph" src="' + PT_PH.cheer + '" alt="" width="480" height="480"></div>' +
          '<div class="pt-gf-card pt-gf-title pt-done"><span class="vd-done-ic">' + icon("check") + "</span><h1>지원서가 접수됐어요</h1><p>" + esc(v("name")) + " 강사님, 소중한 지원 고마워요. 담당자가 들어온 순서대로 꼼꼼히 읽고, 남겨 주신 연락처로 연락드릴게요.</p>" + ptDoneMail(S) +
          '<dl class="pt-done-sum">' + [["클래스 주제", v("topic")], ["강의 분야", cat], ["열고 싶은 클래스", kinds.join(", ") || "-"], ["연락처", v("phone")], ["이메일", v("email")]].map((x) => "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>").join("") + "</dl>" +
          '<ol class="pt-done-next">' + [["지원서 확인", "담당자가 지원서를 열람해요"], ["상담 연락", "연락처 · 이메일로 연락드려요"], ["계약 · 제작", "함께 기획하고 촬영해요"]].map((x, i) => "<li><i>" + (i + 1) + "</i><b>" + x[0] + "</b><small>" + x[1] + "</small></li>").join("") + "</ol>" +
          '<div class="pt-done-btns"><a class="vd-btn vd-btn-p" href="#/vod">DOOGO CLASS 둘러보기</a>' + kkBtn("vd-btn vd-btn-o", "카카오톡 문의하기") + "</div></div>";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  /* ---------- 2027 강사 공개 모집 지원서 (#/vod/recruit · 2026-12-28 대표님 요청) ----------
     구글폼 대신 우리 DB(inq: 문서 · source "recruit")에 쌓고, 접수되면 회사 메일로 지원서 전체를 보내요
     (두고그룹 홈페이지 문의와 같은 FormSubmit 표 메일 — 받는 곳은 FormSubmit 별칭이라 페이지 소스에 메일 주소가 없어요)
     한 장짜리 · 질문 8개(구글폼과 같은 질문) 모두 필수 · 동의 2개(수집 · 이용 / 국외 이전: 메일 전달 FormSubmit · 미국) 모두 필수
     서버 확인: api/public.js recruitApply (칸 · 길이 · 출생년도 · 동의) · 마스터: 두고클래스 › 두고 파트너스 지원 ‘2027 공개 모집’ 탭
     ※ FormSubmit 은 새 사이트에서 처음 보낼 때 회사 메일로 ‘활성화(Activate)’ 메일을 한 번 보내요 — 그 버튼을 눌러야 다음부터 메일이 와요 (README)
     2026-12-30 대표님 요청(지원서가 들어올 때마다 회사 메일로): 접수 메일은 이제 서버가 저장하자마자 보내요 (api/_lib/rcmail.js · 같은 받는 곳 · 같은 표)
       → 이 화면은 서버가 못 보냈을 때만(활성화 전 말고) 예전처럼 한 번 더 보내고, 그 결과를 지원서에 남겨요 (DB.rcMailed → 마스터 카드 ‘접수 메일’)
     예전 화면 · React 화면(ui/store/RecruitPage.jsx)이 같은 질문 · 확인 · 보내기 함수를 같이 써요 */
  const RC_URL = "#/vod/recruit", RC_DRAFT = "dc:rc-draft", RC_TITLE = (window.DC_SEO && window.DC_SEO.RECRUIT_T) || "2027 강사 공개 모집 | 두고클래스"; // 제목은 서버와 같은 규칙(shared/seo.js · 2027-01)
  const RC_FS = "https://formsubmit.co/ajax/aceef5c71bff1c3bc5b0db0e1bc2c3b7", RC_FS_MS = 15000; // 두고그룹 홈페이지 문의와 같은 받는 곳 · 15초
  const RC_GENDER = ["남성", "여성"];
  const RC_ART = "assets/vod/hero3d/";
  // 질문: [이름, 제목, 도움말, 종류(in 한 줄 · ta 여러 줄 · gb 성별+출생년도), 최대 글자, 예시]
  const RC_Q = [
    ["name", "성함", "", "in", 40, "홍길동"],
    ["phone", "연락처(휴대전화번호)", "", "in", 30, "010-0000-0000"],
    ["gb", "성별 및 나이(출생년도)", "", "gb"],
    ["field", "강의하고자 하는 분야(주제)", "예) 유튜브, 위탁판매, 제휴 마케팅, 블로그 수익화 등", "in", 120, "예) 위탁판매로 첫 매출 내기"],
    ["career", "강의 경력이 있다면 적어 주세요", "예) 위탁판매 강사 1년, 제휴 마케팅 강사 1년 등 · 부업 말고 다른 분야의 강의 이력도 함께 적어 주세요. 강의가 처음이면 ‘없음’이라고 적어 주세요.", "ta", 1500, "강의한 곳 · 기간 · 주제"],
    ["link", "기존에 강의하셨던 상세 페이지 또는 링크", "없다면 X 라고 적어 주세요.", "in", 300, "https:// 또는 X"],
    ["income", "본인의 부업 아이템으로 낸 최대 수익과 최근 3개월 평균 수익", "적어 주신 수익은 상담할 때 정산 내역 등으로 확인해요. 사실과 다르면 지원이 취소돼요.", "ta", 600, "예) 최대 월 ○○○만 원 · 최근 3개월 평균 월 ○○○만 원"],
    ["reason", "두고클래스에서 강의하고 싶은 이유", "", "ta", 1500, "두고클래스와 함께하고 싶은 이유를 편하게 적어 주세요"]
  ];
  // 동의 2개 (둘 다 필수 — 서버도 agree · agreeX 를 확인해요) · 국외 이전 글은 개인정보처리방침 6번(5차 개정)과 같아요
  const RC_AGREE = [["받는 항목", "성함 · 연락처 · 성별 · 출생년도 · 강의 분야 · 강의 경력 · 기존 강의 링크 · 부업 수익 · 지원 이유"], ["쓰는 곳", "2027 강사 공개 모집 지원 검토 · 상담 · 결과 안내"], ["보관 기간", "모집 · 상담이 끝나면 지체 없이 지워요 (강사 계약을 하면 계약 기간 동안)"]];
  const RC_XFER = [["이전받는 곳", "FormSubmit (formsubmit.co) · 미국"], ["이전 항목", "지원서에 적은 항목 전체와 접수 페이지 주소 · 접수 시각"], ["이전 시기 · 방법", "지원서를 보낼 때 암호화된 통신(HTTPS)으로 전송"], ["이용 목적", "지원서를 두고클래스 담당자 메일로 전달"], ["보유 · 이용 기간", "전달한 뒤에는 FormSubmit 의 정책에 따라요"]];
  const rcMailOf = () => { const S = DB.siteInfo ? DB.siteInfo() : {}; return S.email || ""; };
  function rcDraft() { try { return JSON.parse(ss.get(RC_DRAFT) || "{}") || {}; } catch (e) { return {}; } }
  function rcSaveDraft(f) {
    const d = {};
    Array.from(f.elements).forEach((el) => { if (!el.name || el.type === "submit" || el.type === "checkbox" || el.name === "_honey") return; if (el.type === "radio") { if (el.checked) d[el.name] = el.value; } else d[el.name] = el.value; });
    ss.set(RC_DRAFT, JSON.stringify(d));
  }
  // 출생년도: 4자리 · 1930년 ~ (올해 - 14)년 (서버 cleanRecruit 와 같아요)
  const rcBirthOk = (v) => { const y = Number(v); return /^\d{4}$/.test(String(v || "")) && y >= 1930 && y <= new Date().getUTCFullYear() - 14; };
  /** 질문마다 맞는지 (화면은 바꾸지 않고 결과만 — 예전 화면 · React 화면 같이 씀) → [{ q: 질문 카드, name, ok, msg }] */
  function rcIssues(f) {
    return Array.prototype.map.call(f.querySelectorAll(".pt-gf-q[data-q]"), (q) => {
      const name = q.dataset.q, val = (n) => { const el = f.elements[n]; return el && el.value != null && !el.length ? String(el.value).trim() : ""; };
      let ok = true, msg = "이 질문에 답해 주세요";
      if (name === "gb") {
        const g = q.querySelector('input[name="gender"]:checked'), b = val("birth");
        if (!g && !b) ok = false; else if (!g) { ok = false; msg = "성별을 골라 주세요"; } else if (!b) { ok = false; msg = "출생년도를 적어 주세요 (예: 1990)"; } else if (!rcBirthOk(b)) { ok = false; msg = "출생년도를 숫자 4자리로 적어 주세요 (예: 1990)"; }
      } else if (name === "agree" || name === "agreeX") {
        ok = !!q.querySelector("input:checked"); if (!ok) msg = name === "agree" ? "개인정보 수집 · 이용에 동의해 주세요" : "개인정보 공유에 동의해 주세요";
      } else {
        const v = val(name); ok = !!v;
        if (ok && name === "phone" && !/^[0-9+\-() ]{8,}$/.test(v)) { ok = false; msg = "연락처를 숫자로 적어 주세요 (예: 010-0000-0000)"; }
      }
      return { q, name, ok, msg };
    });
  }
  function rcCheck(f) {
    let first = null;
    rcIssues(f).forEach(({ q, ok, msg }) => {
      q.classList.toggle("bad", !ok);
      const e = q.querySelector(".pt-gf-err span"); if (e) e.textContent = msg;
      q.querySelectorAll("input:not([type=radio]):not([type=checkbox]), textarea").forEach((x) => x.setAttribute("aria-invalid", ok ? "false" : "true"));
      if (!ok && !first) first = q;
    });
    if (first) { const el = first.querySelector("input, textarea"); first.scrollIntoView({ block: "center", behavior: "smooth" }); if (el) setTimeout(() => el.focus({ preventScroll: true }), 300); return false; }
    return true;
  }
  // 접수 시각 (KST) — 두고그룹 문의 메일과 같은 모양 ‘YYYY-MM-DD HH:MM:SS (KST)’
  const rcKst = (t) => { const d = new Date(Number(t) + 9 * 3600e3), p = (n) => (n < 10 ? "0" : "") + n; return d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate()) + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds()) + " (KST)"; };
  /** 접수 메일 내용 (FormSubmit 표 메일 · 한글 항목명 — 두고그룹 홈페이지 문의 메일과 같은 방식) */
  function rcMailPayload(S) {
    const F = S.form || {};
    return {
      _subject: "[두고클래스 2027 강사 공개 모집] " + S.name + " · " + String(F.field || "").slice(0, 40),
      _template: "table", _captcha: "false",
      "모집": "2027 강사 공개 모집",
      "접수 번호": S.id || "-",
      "성함": S.name,
      "연락처(휴대전화번호)": S.phone,
      "성별 및 나이(출생년도)": F.gender + " · " + F.birth + "년생",
      "강의하고자 하는 분야(주제)": F.field,
      "강의 경력": F.career,
      "기존 강의 상세 페이지 · 링크": F.link,
      "최대 수익 · 최근 3개월 평균 수익": F.income,
      "두고클래스에서 강의하고 싶은 이유": F.reason,
      "개인정보 수집·이용 동의": "동의",
      "국외 이전 동의(지원서 메일 전달 · FormSubmit · 미국)": "동의",
      "마스터 화면": "https://www.doogoclass.com/center/master/partners?tab=rc", // 강사 입점 문의 › 2027 공개 모집 탭 (서버 rcmail.js 와 같아요)
      "접수 페이지": S.page || "",
      "접수 시각": rcKst(S.at || Date.now())
    };
  }
  /** 접수 메일 보내기 → true(보냄) · false(못 보냄 — 지원서는 이미 DB 에 있어요). FormSubmit: HTTP 200 이어도 본문 success 가 "true" 일 때만 성공 */
  async function rcMail(S) {
    if (!window.fetch) return false;
    const ctrl = window.AbortController ? new AbortController() : null, timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, RC_FS_MS);
    try {
      const r = await fetch(RC_FS, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(rcMailPayload(S)), signal: ctrl ? ctrl.signal : undefined });
      const j = await r.json().catch(() => null);
      return !!j && String(j.success) === "true";
    } catch (e) { return false; } finally { clearTimeout(timer); }
  }
  /** 지원서 보내기 (예전 화면 · React 화면 같이 씀) — 다 맞는지는 먼저 확인한 뒤에. DB 에 저장되면 메일을 보내고, 메일이 안 돼도 접수는 된 거예요
   *  → { ok: true, sum } · { ok: false, err } */
  async function rcSubmit(f) {
    const v = (n) => (f.elements[n] && f.elements[n].value != null && !f.elements[n].length ? String(f.elements[n].value).trim() : "");
    const g = f.querySelector('input[name="gender"]:checked'), form = { gender: g ? g.value : "", birth: v("birth"), field: v("field"), career: v("career"), link: v("link"), income: v("income"), reason: v("reason") };
    const sum = { name: v("name"), phone: v("phone"), form, page: location.origin + location.pathname + location.hash };
    // 스팸 방지(허니팟): 사람에게는 안 보이는 칸이 채워졌으면 보내지 않고 접수된 것처럼만 (두고그룹 문의와 같아요)
    if (v("_honey")) { ss.set(RC_DRAFT, null); return { ok: true, sum: Object.assign(sum, { mailed: false, bot: true }) }; }
    try {
      const r = await DB.applyPartner({ name: sum.name, phone: sum.phone, source: "recruit", form, agree: true, agreeX: true, page: sum.page });
      if (!r || r.error || r.ok === false) return { ok: false, err: r && r.error === "locked" ? "지원이 많이 들어와 잠시 막혔어요. 조금 뒤에 다시 보내 주세요." : "보내지 못했어요. 입력한 내용을 확인하고 잠시 후 다시 시도해 주세요." };
      sum.id = r.id || ""; sum.at = r.at || Date.now();
      ss.set(RC_DRAFT, null);
      // 회사 메일: 서버가 저장하자마자 보내요(r.mail "sent") — 못 보냈을 때만 이 화면이 한 번 더 보내 봐요 (FormSubmit 활성화 전 "activate" 면 다시 보내도 같은 답이라 안 보내요)
      //  · 이 화면이 보낸 결과는 지원서에 남겨요 (기다리지 않아요 — 접수 완료 화면은 바로)
      if (r.mail === "sent") sum.mailed = true;
      else if (r.mail === "activate") sum.mailed = false;
      else { sum.mailed = await rcMail(sum); if (DB.rcMailed) DB.rcMailed(sum.id, sum.at, sum.mailed); }
      return { ok: true, sum };
    } catch (e) { return { ok: false, err: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }; }
  }
  // 머리 배너 (DOOGO CLASS 강사 모집 배너와 같은 어두운 무대 · 빨간 빛 · 3D 마이크 · 카메라)
  const rcBan = (done) => '<div class="rc-ban' + (done ? " rc-ban-done" : "") + '" aria-hidden="true"><div class="rc-ban-tx"><small>DOOGO CLASS · TEACHER</small><b>' + (done ? "지원해 주셔서<br>고마워요!" : "2027<br>강사 공개 모집") + "</b><span>" + (done ? "담당자가 꼼꼼히 읽고 연락드릴게요" : "내 노하우가 클래스가 되는 곳") + '</span></div><img class="rc-ban-mic" src="' + RC_ART + 'mic.webp" alt="" width="403" height="560"><img class="rc-ban-cam" src="' + RC_ART + 'cam.webp" alt="" width="560" height="500"></div>';
  const RC_NEXT = [["지원서 확인", "담당자가 꼼꼼히 읽어요"], ["개별 연락", "남겨 주신 연락처로 연락드려요"], ["계약 · 제작", "함께 기획하고 촬영해요"]];
  const RC_PERKS = [["monitorPlay", "기획 · 촬영 · 편집", "스튜디오 · 장비 · 스태프가 준비돼 있어요"], ["layers", "상세페이지 · 판매", "클래스 소개 페이지와 판매를 함께해요"], ["coins", "정산까지", "판매가 되면 약속한 비율로 정산해요"]];
  function pageRecruit() {
    const m = me(), d = rcDraft(), val = (k, def) => esc(d[k] != null ? d[k] : def || "");
    const qh = (id, t, hint, tag) => "<" + (tag || "label") + ' class="pt-gf-ql"' + (tag ? "" : ' for="' + id + '"') + ">" + esc(t) + ' <em aria-label="필수">*</em></' + (tag || "label") + ">" + (hint ? '<p class="pt-gf-hint" id="' + id + '-h">' + esc(hint) + "</p>" : "");
    const qerr = (id) => '<p class="pt-gf-err" id="' + id + '-e" role="alert">' + icon("alert", "xs") + "<span>이 질문에 답해 주세요</span></p>";
    const q = (x) => {
      const name = x[0], label = x[1], hint = x[2], kind = x[3], max = x[4], ph = x[5], id = "rc-" + name, desc = hint ? ' aria-describedby="' + id + '-h"' : "";
      if (kind === "gb") return '<fieldset class="pt-gf-q rc-gb" data-q="gb" data-req>' + qh(id, label, "", "legend") + '<div class="rc-gb-row"><div class="pt-gf-opts c2 rc-gb-g">' +
        RC_GENDER.map((g) => '<label class="pt-gf-op"><input type="radio" name="gender" value="' + g + '"' + (d.gender === g ? " checked" : "") + '><i aria-hidden="true"></i><span>' + g + "</span></label>").join("") +
        '</div><label class="rc-gb-b" for="rc-birth"><span>출생년도</span><input class="pt-gf-in" id="rc-birth" name="birth" inputmode="numeric" maxlength="4" autocomplete="bday-year" placeholder="예) 1990" value="' + val("birth") + '"><em>년생</em></label></div>' + qerr(id) + "</fieldset>";
      const pre = m && name === "name" ? m.name || "" : m && name === "phone" ? m.phone || "" : "";
      const ctl = kind === "ta"
        ? '<textarea class="pt-gf-in pt-gf-ta" id="' + id + '" name="' + name + '" rows="4" maxlength="' + max + '" placeholder="' + esc(ph) + '" required aria-required="true"' + desc + ">" + val(name) + "</textarea>"
        : '<input class="pt-gf-in" id="' + id + '" name="' + name + '" maxlength="' + max + '" placeholder="' + esc(ph) + '"' + (name === "phone" ? ' type="tel" inputmode="tel" autocomplete="tel"' : name === "name" ? ' autocomplete="name"' : "") + ' required aria-required="true"' + desc + ' value="' + val(name, pre) + '">';
      return '<div class="pt-gf-q" data-q="' + name + '" data-req>' + qh(id, label, hint) + ctl + qerr(id) + "</div>";
    };
    const tbl = (rows) => "<table><tbody>" + rows.map((r) => "<tr><th>" + r[0] + "</th><td>" + esc(r[1]) + "</td></tr>").join("") + "</tbody></table>";
    const mail = rcMailOf();
    const agree = '<fieldset class="pt-gf-q pt-gf-agree" data-q="agree" data-req><legend class="pt-gf-ql">개인정보 수집 · 이용 동의 <em aria-label="필수">*</em></legend>' + tbl(RC_AGREE) + "<p>동의하지 않을 수 있지만, 동의하지 않으면 지원서를 받을 수 없어요.</p>" +
      '<label class="pt-gf-op pt-gf-agr"><input type="checkbox" name="agree"><i aria-hidden="true"></i><span>개인정보 수집 · 이용에 동의해요 <b>(필수)</b></span></label>' + qerr("rc-agree") + "</fieldset>" +
      // 국외 이전 동의 (2026-12-29 대표님 요청: 안내 글 · 표는 화면에서 빼고 체크 칸만 간단히 — ‘개인정보 공유에 동의합니다’)
      //  받는 곳 · 항목 · 시기 · 방법 · 목적 · 기간 · 거부하는 방법은 동의 받을 때 알려야 하는 내용이라 지우지 않고 ‘자세히 보기’ 안에 접어 둬요 (React 화면도 같아요)
      '<fieldset class="pt-gf-q pt-gf-agree" data-q="agreeX" data-req><legend class="pt-gf-ql">개인정보 국외 이전 동의 (지원서 메일 전달) <em aria-label="필수">*</em></legend>' +
      '<details class="rc-more"><summary>자세히 보기</summary><p class="pt-gf-hint">보내 주신 지원서는 담당자 메일로 전달하기 위해 미국 소재 서버(FormSubmit)를 거쳐요.</p>' + tbl(RC_XFER) +
      "<p>동의하지 않으면 이 화면으로는 지원할 수 없어요. " + (mail ? '이 경우 <a href="mailto:' + esc(mail) + '?subject=' + encodeURIComponent("[2027 강사 공개 모집] 지원서") + '">회사 이메일</a>로 지원서를 직접 보내 주세요 (FormSubmit 을 거치지 않아요).' : "이 경우 카카오톡 상담으로 알려 주세요.") + "</p></details>" +
      '<label class="pt-gf-op pt-gf-agr"><input type="checkbox" name="agreeX"><i aria-hidden="true"></i><span>개인정보 공유에 동의합니다 <b>(필수)</b></span></label>' + qerr("rc-agreeX") + "</fieldset>";
    const title = '<div class="pt-gf-card pt-gf-title rc-title"><span class="rc-chip">DOOGO CLASS · 2027</span><h1>2027 강사 공개 모집</h1>' +
      "<p>직접 해 보고 결과를 낸 노하우가 있다면, 이제 두고클래스에서 강의로 나눠 주세요. 내 경험이 누군가의 첫 시작이 될 수 있어요. 기획부터 촬영 · 편집 · 상세페이지 · 판매 · 정산까지 두고클래스가 함께해요.</p>" +
      '<ul class="rc-perks">' + RC_PERKS.map((x) => "<li>" + icon(x[0], "sm") + "<b>" + x[1] + "</b><small>" + x[2] + "</small></li>").join("") + "</ul>" +
      '<ul class="pt-gf-meta"><li>' + icon("clock", "xs") + "약 5분</li><li>" + icon("layers", "xs") + "질문 8개</li><li>" + icon("lock", "xs") + "담당자만 봐요</li></ul>" +
      '<p class="pt-gf-req"><em>*</em> 모든 질문에 답해 주세요 · 적어 주신 내용은 지원 검토와 연락에만 써요</p></div>';
    const form = '<form class="pt-form pt-gf-form rc-form" data-rc-form novalidate><div class="pt-gf-sec rc-sec">' + RC_Q.map(q).join("") + agree +
      '<div class="rc-hp" aria-hidden="true"><input type="text" name="_honey" tabindex="-1" autocomplete="off"></div>' +
      '<p class="vd-err" id="rc-err" role="alert"></p><div class="pt-gf-nav rc-nav"><span></span><button type="submit" class="vd-btn vd-btn-p pt-gf-next rc-submit">지원서 보내기' + icon("send", "xs") + "</button></div></div></form>";
    const foot = '<p class="pt-gf-foot">DOOGO CLASS · 2027 강사 공개 모집 — 궁금한 점은 ' + kkBtn("pt-gf-kk", "카카오톡으로 물어보기") + "</p>";
    return shell("recruit", '<div class="pt pt-gf rc"><div class="pt-gf-w" id="rc-main">' + rcBan(false) + title + form + foot + "</div></div>", "", "vd-pt-page vd-pt-gf vd-rc-page");
  }
  /** 접수 완료 카드 (예전 화면 — React 는 RecruitPage.jsx 가 같은 모양으로) */
  function rcDoneHtml(S) {
    const F = S.form || {};
    return rcBan(true) + '<div class="pt-gf-card pt-gf-title pt-done rc-done"><span class="vd-done-ic">' + icon("check") + "</span><h1>지원서가 접수됐어요</h1><p>" + esc(S.name) + " 님, 2027 강사 공개 모집에 지원해 주셔서 고마워요. 담당자가 들어온 순서대로 꼼꼼히 읽고, 남겨 주신 연락처로 연락드릴게요.</p>" +
      '<dl class="pt-done-sum">' + [["강의 분야", F.field], ["성별 · 출생년도", (F.gender || "") + " · " + (F.birth || "") + "년생"], ["연락처", S.phone]].map((x) => "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1] || "-") + "</dd></div>").join("") + "</dl>" +
      '<ol class="pt-done-next">' + RC_NEXT.map((x, i) => "<li><i>" + (i + 1) + "</i><b>" + x[0] + "</b><small>" + x[1] + "</small></li>").join("") + "</ol>" +
      '<div class="pt-done-btns"><a class="vd-btn vd-btn-p" href="#/vod">DOOGO CLASS 둘러보기</a>' + kkBtn("vd-btn vd-btn-o", "카카오톡 문의하기") + "</div></div>";
  }
  async function doRecruit(f) {
    const err = document.getElementById("rc-err");
    if (!rcCheck(f)) { if (err) err.textContent = "답하지 않은 질문이 있어요. 빨간 칸을 확인해 주세요."; return; }
    if (err) err.textContent = "";
    const btn = f.querySelector("button[type=submit]"); btn.disabled = true; btn.classList.add("is-busy");
    const res = await rcSubmit(f);
    if (!res.ok) { btn.disabled = false; btn.classList.remove("is-busy"); if (err) err.textContent = res.err; return; }
    const box = document.getElementById("rc-main");
    if (box) { box.innerHTML = rcDoneHtml(res.sum); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  /* ---------- 미리보기 창 (클래스101처럼: 왼쪽 영상 · 오른쪽 미리보기 목록 · 아래 수강신청) ---------- */
  function previewModal(pid, lid) {
    const p = product(pid); if (!p) return;
    const pvs = previewsOf(p), cur = pvs.find((l) => l.id === lid) || pvs[0] || lessons(p).find((l) => l.id === lid); if (!cur) return;
    const ebook = typeOf(p) === "ebook", lz = lessons(p);
    const vid = (l) => (ebook ? '<div class="vd-pl-ph">' + icon("book") + "<b>" + esc(l.title) + "</b><small>전자책 미리보기 페이지는 정식 오픈 때 PDF로 연결해요</small></div>" : videoHtml(l, true, "미리보기 영상을 준비하고 있어요"));
    modal("미리보기 · " + p.title, '<div class="vd-pvm"><div class="vd-pvm-v"><div class="vd-modal-video" id="vd-pvm-v">' + vid(cur) + '</div><div class="vd-pvm-now"><small>Part ' + (chapOf(p, cur).ci + 1) + " · " + esc((chapOf(p, cur).ch || {}).title || "") + "</small><b>" + esc(cur.title) + "</b>" + (cur.desc ? "<p>" + esc(cur.desc) + "</p>" : "") + "</div></div>" +
      '<aside class="vd-pvm-l"><b>미리보기 <em>' + pvs.length + "</em> / 전체 " + lz.length + "개</b>" + pvs.map((l) => '<button type="button" class="' + (l.id === cur.id ? "on" : "") + '" data-v="pv-pick" data-p="' + esc(p.id) + '" data-l="' + esc(l.id) + '"><i>' + icon("play", "xs") + "</i><span>" + esc(l.title) + "</span><small>" + (ebook ? (Number(l.min) || 0) + "쪽" : lLenKo(l)) + "</small></button>").join("") +
        '<p class="vd-pvm-lock">' + icon("lock", "xs") + "나머지 " + Math.max(0, lz.length - pvs.length) + "개 강의는 수강신청 후 볼 수 있어요</p></aside></div>" +
      '<div class="vd-pvm-f"><div><small>' + esc(TYPE[typeOf(p)][0] + " · " + accessTxt(p) + " · 강의 " + lz.length + "개") + "</small><span class=\"vd-price\">" + priceHtml(p) + "</span></div>" + (p.status === "on" ? '<a class="vd-btn vd-btn-p" href="' + esc((ctaOf(p, me()).href) || "#/vod/p/" + p.id) + '" data-v="close">' + esc(ctaOf(p, me()).txt || "수강신청 하기") + "</a>" : '<button type="button" class="vd-btn vd-btn-o" data-v="close">닫기</button>') + "</div>", "vd-modal-pv");
  }

  /* ---------- 움직임 (두고그룹 사이트처럼: 제목 글자 새김 · 스크롤 등장 · 숫자 올라가기 · 흐르는 줄) ----------
   * 운영체제 ‘움직임 줄이기’가 켜져 있어도 꺼 버리지 않고 크게 움직이는 것만 줄여요(두고그룹과 같은 방식) */
  function egSplit(el) {
    if (el.classList.contains("is-split")) return;
    const said = el.textContent.replace(/\s+/g, " ").trim(), vis = document.createElement("span");
    vis.className = "eg"; vis.setAttribute("aria-hidden", "true");
    let i = 0, ai = 0;
    const build = (node, target, acc) => Array.prototype.slice.call(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { target.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "eg-w";
        Array.from(part).forEach((ch) => { const c = document.createElement("span"); c.className = "eg-c"; c.textContent = ch; c.style.setProperty("--ci", i++); if (acc) c.style.setProperty("--ai", ai++); w.appendChild(c); });
        target.appendChild(w);
      });
      else if (n.nodeName === "BR") target.appendChild(document.createElement("br"));
      else if (n.nodeType === 1) { const a2 = acc || n.hasAttribute("data-accent"), box = document.createElement(n.nodeName === "EM" ? "em" : "span"); box.className = n.hasAttribute("data-accent") ? "eg-accent" : n.className || ""; target.appendChild(box); build(n, box, a2); }
    });
    build(el, vis, false);
    if (!i) return;
    const sr = document.createElement("span"); sr.className = "vd-sr"; sr.textContent = said;
    el.textContent = ""; el.appendChild(sr); el.appendChild(vis); el.classList.add("is-split"); el.style.setProperty("--eg-n", i);
  }
  function countUp(el) {
    if (el.__c) return; el.__c = 1;
    const to = Number(el.dataset.count) || 0, t0 = performance.now(), d = 1300;
    const step = (ts) => { const k = Math.min(1, (ts - t0) / d), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function motion() {
    const box = root.querySelector(".vd"); if (ui.mo) { ui.mo.disconnect(); ui.mo = null; }
    // 같은 화면을 다시 그릴 때(찜 · 후기 · 저장 등)는 움직임 없이 바로 보여요. 주소가 바뀔 때만 움직여요
    if (!box || !("IntersectionObserver" in window) || !ui.anim) return;
    ui.anim = false;
    box.classList.add("mo");
    root.querySelectorAll("[data-eg]").forEach(egSplit);
    root.querySelectorAll("[data-rv-kids]").forEach((el) => Array.prototype.forEach.call(el.children, (c, i) => c.style.setProperty("--i", Math.min(i, 8))));
    // 그림 칸 ‘열리기’(data-rv="open")는 한꺼번에 화면에 들어와도 0.45초 간격으로 하나씩 열려요
    let openAt = 0;
    const show = (el) => {
      if (el.dataset.rv === "open" && !el.classList.contains("is-in")) { const now = performance.now(), wait = Math.max(0, openAt - now); openAt = Math.max(now, openAt) + 450; setTimeout(() => el.classList.add("is-in"), wait); return; }
      el.classList.add("is-in");
    };
    ui.mo = new IntersectionObserver((ens) => ens.forEach((en) => {
      const h = en.boundingClientRect.height, seen = en.isIntersecting && (en.intersectionRatio >= 0.12 || en.intersectionRect.height >= Math.min(160, h * 0.5));
      if (seen) { show(en.target); ui.mo.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px", threshold: [0, 0.05, 0.12, 0.3] });
    root.querySelectorAll("[data-eg], [data-rv], [data-rv-kids]").forEach((el) => ui.mo.observe(el));
    // 키보드로 화면 밖 요소에 들어가면 바로 보이게
    box.addEventListener("focusin", (e) => { for (let n = e.target; n && n !== box; n = n.parentElement) if (n.matches && n.matches("[data-rv], [data-rv-kids], [data-eg]")) show(n); });
  }
  /* 숫자 올라가기: 숫자마다 화면(가로로 넘기는 줄 포함)에 실제로 들어올 때 0부터 올라가요.
   * 카드 숫자(data-cid)는 한 번 올라가는 걸 본 뒤로는 이 기기에서 바로 최종 숫자로 보여요 */
  const KEY_CNT = "dc:cnt-seen";
  const cntSeen = () => { try { const a = JSON.parse(ls.get(KEY_CNT) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  function wireCounts() {
    if (ui.co) { ui.co.disconnect(); ui.co = null; }
    if (!("IntersectionObserver" in window)) return;
    const seen = cntSeen(), fresh = Array.prototype.filter.call(root.querySelectorAll("[data-count]"), (el) => !el.__c && !(el.dataset.cid && seen.indexOf(el.dataset.cid) >= 0));
    if (!fresh.length) return;
    fresh.forEach((el) => { el.textContent = "0"; });
    ui.co = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (!en.isIntersecting || en.intersectionRatio < 0.9) return;
      const el = en.target; ui.co.unobserve(el); countUp(el);
      const id = el.dataset.cid; if (id) { const a = cntSeen(); if (a.indexOf(id) < 0) { a.push(id); ls.set(KEY_CNT, JSON.stringify(a.slice(-300))); } }
    }), { threshold: [0, 0.5, 0.9, 1] });
    fresh.forEach((el) => ui.co.observe(el));
  }
  // 맨 위로: 보통은 window.scrollTo. claude.ai 미리보기처럼 글 길이만큼 늘어난 틀 안에서는 window.scrollTo 가 바깥 화면을
  // 못 움직여서(썸네일을 눌러도 중간에 멈춰 보이던 이유) scrollIntoView 로 바깥 화면까지 같이 올려요
  function toTop() {
    window.scrollTo(0, 0);
    if (window.DGFILE && window.DGFILE.framed) { const el = root.firstElementChild || root; try { el.scrollIntoView({ block: "start" }); } catch (e) { el.scrollIntoView(true); } }
  }
  // 두고 파트너스: 오른쪽 아래 떠 있는 지원 상자는 첫 화면 · 마지막 안내 · 바닥이 안 보일 때만 · 자주 묻는 질문은 하나만 열려요
  function wirePt() {
    if (ui.pto) { ui.pto.disconnect(); ui.pto = null; }
    root.querySelectorAll(".pt-faq-it").forEach((d) => d.addEventListener("toggle", () => { if (d.open) root.querySelectorAll(".pt-faq-it[open]").forEach((o) => { if (o !== d) o.open = false; }); }));
    const fl = root.querySelector(".pt-float");
    if (!fl) return;
    if (!("IntersectionObserver" in window)) { fl.classList.add("on"); return; }
    const hide = new Set(), tg = [root.querySelector(".pt-hero"), root.querySelector(".pt-end"), root.querySelector(".vd-foot, footer")].filter(Boolean);
    ui.pto = new IntersectionObserver((ens) => { ens.forEach((en) => { if (en.isIntersecting) hide.add(en.target); else hide.delete(en.target); }); fl.classList.toggle("on", !hide.size); }, { threshold: 0 });
    tg.forEach((el) => ui.pto.observe(el));
  }
  // 상세: 위 정보 상자가 화면 위로 지나가면 아래 결제 막대가 따라 올라와요
  function wireFbar() {
    if (ui.fb) { ui.fb.disconnect(); ui.fb = null; }
    const info = document.getElementById("vd-pdt-info"), fb = document.getElementById("vd-fbar");
    if (!info || !fb || !("IntersectionObserver" in window)) { if (fb) fb.classList.add("on"); return; }
    ui.fb = new IntersectionObserver((ens) => { const en = ens[0]; const on = !en.isIntersecting && en.boundingClientRect.top < 0; fb.classList.toggle("on", on); if (!on) fb.classList.remove("open"); }, { threshold: 0 });
    ui.fb.observe(info);
  }
  window.addEventListener("scroll", () => {
    if (!isActive()) return; const t = document.querySelector(".vd-top"); if (t) t.classList.toggle("is-sc", window.scrollY > 8);
    // 마이페이지 메뉴 줄이 헤더 아래에 붙으면 아래쪽 그림자
    const n = document.querySelector(".vd-my-nav"); if (n && t) n.classList.toggle("stuck", n.scrollWidth > n.clientWidth + 1 && Math.abs(n.getBoundingClientRect().top - t.getBoundingClientRect().bottom) < 2 && window.scrollY > 8);
  }, { passive: true });

  /* ================= 페이지별 검색 제목 · 설명 · 대표 주소 (2027-01 리브랜딩) =================
   *  처음 연 주소는 서버(api/_lib/pagemeta.js · React 화면 틀)가 그 페이지 정보를 넣어 보내요. 화면 안에서 페이지를 옮기면(주소만 바뀌어요)
   *  여기서 제목 · 설명 · 공유 제목 · 검색 허용(robots) · 대표 주소(canonical)를 그 화면 것으로 바꿔요 — 규칙은 서버와 같은 shared/seo.js.
   *  예전 화면은 render() 가, React 화면은 각 화면이 VOD.applyMeta() 를 불러요. 처음 연 주소에서는 서버가 넣은 정보를 그대로 둬요.
   *  없는 주소: 서버가 404 · <html data-nf="1"> 로 보낸 그 주소에 있는 동안은 ‘페이지를 찾을 수 없어요’ 화면 */
  const SEO_ORIGIN = "https://www.doogoclass.com";
  const SEO_PRIVATE = ["checkout", "order", "learn", "login", "signup", "my", "dg", "family"]; // 검색 제외 · 대표 주소 없음 (서버 PRIVATE_VOD · HIDDEN)
  const SEO_FIRST = location.pathname + location.search;
  const NF_PATH = document.documentElement.getAttribute("data-nf") === "1" ? location.pathname : null;
  const nfNow = () => !!NF_PATH && location.pathname === NF_PATH;
  let seoMoved = false;
  function pageNotFound() {
    return shell("", '<div class="vd-wrap vd-nf">' + emptyBox("search", "페이지를 찾을 수 없어요", "주소가 바뀌었거나 없는 페이지예요. 두고클래스에서 다른 클래스를 찾아보세요.", '<a class="vd-btn vd-btn-p" href="#/vod">두고클래스 홈</a> <a class="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a>') + "</div>", "");
  }
  // 분야 키가 없는 주소인지 (분야 목록을 받은 뒤에만 · 모아 보기 soon · best · new · free · teacher 는 분야가 아니에요)
  const catGone = (k) => !!k && (V().cats || []).length > 0 && ["all", "soon", "best", "new", "free", "teacher"].indexOf(k) < 0 && !cats().some((x) => x.key === k);
  // 서버 규칙(shared/seo.js storePage)에 넘길 찾기 함수 — 데이터를 아직 못 받았으면 null(‘없는 주소’로 보지 않아요)
  function seoLook() {
    const lb = (k) => (cats().find((x) => x.key === k) || {}).label || "";
    return {
      cat: (V().cats || []).length ? (k) => { const c = cats().find((x) => x.key === k); return c ? String(c.label || c.key) : undefined; } : null,
      // 분야 검색 정보 (2027 메뉴 개편 · 서버 pagemeta catMeta 와 같게): 마스터 검색 제목 · 설명 · 보이는 소분류 · 판매 중 클래스 수(0 → 검색 제외)
      catMeta: (k) => { const c = cats().find((x) => x.key === k); if (!c) return null; const C = window.DC_CATS; return { seoTitle: c.seoTitle || "", seoDesc: c.seoDesc || "", subs: (C ? C.subsOn(c) : []).map((x) => x.label), n: listed().filter((p) => p.cat === k).length }; },
      // 대분류 (2027-01-02 · 서버 pagemeta groupMeta 와 같게): 이름 · 세부 분야 이름 · 판매 중 클래스 수(0 → 검색 제외)
      group: (V().cats || []).length ? (g) => { if (!isGrp(g)) return null; const cs = grpCats(g), ks = cs.map((c) => c.key); return { label: grpOf(g).label, subs: cs.map((c) => c.label), n: listed().filter((p) => ks.indexOf(p.cat) >= 0).length }; } : null,
      teacher: (V().products || []).length ? (s) => { const t = teacherList().find((x) => x.iid === tFromSlug(s)); return t ? { name: t.name, field: window.DC_SEO.teacherField(t.ps, lb), tagline: t.tag } : undefined; } : null
    };
  }
  /** 지금 화면의 검색 정보 → { t: 제목, ogt: 공유 제목, desc: 설명(undefined 면 그대로), canon: 대표 주소("" 면 없음), idx: 검색 허용, priv: 개인 화면 } */
  function seoOf() {
    const S = window.DC_SEO; if (!S) return null;
    const r = route(), a = r.path[0], b = r.path[1];
    const home = { t: STORE_TITLE, desc: S.HOME.desc, canon: "/", idx: true };
    if (nfNow()) return { t: S.full(S.NF), desc: S.DESC.nf, canon: "", idx: false };
    if (!a) return home;
    if (a === "legal") { const tb = LEGAL_TABS.find((x) => x[0] === b) || LEGAL_TABS[0]; return { t: tb[1] + " | 두고클래스 DOOGO CLASS", desc: "두고클래스 DOOGO CLASS " + tb[1] + " 안내 페이지예요.", canon: "/" + tb[0], idx: true }; }
    if (a === "p") {
      const p = product(b);
      if (p) return { t: S.productTitle(p), ogt: S.flat(p.title), desc: S.productDesc(p), canon: "/vod/p/" + encodeURIComponent(p.id), idx: (p.status === "on" || p.status === "soon") && bizShow(p) };
      return (V().products || []).length ? { t: S.full(S.NF), desc: S.DESC.nf, canon: "", idx: false } : { t: SITE_NAME, desc: S.HOME.desc, canon: "", idx: false };
    }
    if (SEO_PRIVATE.indexOf(a) >= 0) return { t: SITE_NAME, desc: S.HOME.desc, canon: "", idx: false, priv: true };
    const sp = S.storePage("/vod/" + r.path.join("/"), seoLook());
    return sp ? { t: sp.t, desc: sp.desc, canon: sp.canon, idx: sp.idx } : home;
  }
  function headMeta(attr, key, val) {
    if (val === undefined) return;
    let m = document.head.querySelector("meta[" + attr + '="' + key + '"]');
    if (val === null) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement("meta"); m.setAttribute(attr, key); document.head.appendChild(m); }
    if (m.getAttribute("content") !== val) m.setAttribute("content", val);
  }
  function headCanon(href) {
    let l = document.head.querySelector('link[rel="canonical"]');
    if (!href) { if (l) l.remove(); return; }
    if (!l) { l = document.createElement("link"); l.setAttribute("rel", "canonical"); document.head.appendChild(l); }
    if (l.getAttribute("href") !== href) l.setAttribute("href", href);
  }
  /** 지금 화면의 제목 · 설명 · 공유 정보 · 검색 허용 · 대표 주소를 <head> 에 — 처음 연 주소에서는 서버가 넣은 그대로 둬요 (예전 화면 render · React 화면이 불러요) */
  function applyMeta() {
    try {
      if (!seoMoved) { if (location.pathname + location.search === SEO_FIRST) return; seoMoved = true; }
      const m = seoOf(); if (!m) return;
      if (document.title !== m.t) document.title = m.t;
      headMeta("name", "description", m.desc);
      headMeta("property", "og:title", m.ogt || m.t); headMeta("name", "twitter:title", m.ogt || m.t);
      headMeta("property", "og:description", m.desc); headMeta("name", "twitter:description", m.desc);
      headMeta("property", "og:url", SEO_ORIGIN + (m.canon || "/"));
      headMeta("name", "robots", m.idx ? "index, follow" : m.priv ? "noindex, nofollow" : "noindex, follow");
      headCanon(m.canon ? SEO_ORIGIN + m.canon : "");
    } catch (e) { /* 검색 정보만 못 바꿔요 — 화면은 그대로 */ }
  }

  /* ================= 그리기 · 이벤트 ================= */
  function render() {
    // React 화면 틀에서는 예전 화면을 그리지 않고 React 에 다시 그리라고만 알려요 — 예전 처리 함수(doCoupon · doAcct …)를 React 화면이 그대로 빌려 써요 (Next.js 전환 4-4)
    if (document.body.dataset.react) { if (window.ReactApp && window.ReactApp.redraw) window.ReactApp.redraw(); applyMeta(); return; }
    const r = route(), [a, b, c] = r.path;
    clearInterval(ui.timer); clearInterval(ui.cd); clearInterval(ui.cdo); if (ui.fb) { ui.fb.disconnect(); ui.fb = null; }
    syncFreeLive();
    let html;
    // 예전 패밀리 탭 주소(#/vod/partners?tab=family)는 #/vod/family 로 · #/vod/recruit 는 2026-12-28 부터 ‘2027 강사 공개 모집’ 지원서 (그전엔 파트너스로 보냈어요)
    if (a === "partners" && !b && pfTabOf(r.qs) === "family") { ROUTE.replace(PF_FAMILY); return render(); }
    if (nfNow()) html = pageNotFound(); // 서버가 ‘없는 주소’(404)로 보낸 주소 (2027-01)
    else if (!a) html = pageHome();
    else if (a === "recruit") html = pageRecruit();
    else if (a === "partners") html = b === "apply" ? pagePartnerApply() : pagePartners();
    else if (a === "family") html = pageFamilyLp();
    else if (a === "c") html = b === "jobs" ? pageJobs() : !b || b === "all" || isGrp(b) || cats().some((x) => x.key === b) ? pageAll(b === "all" ? "" : b) : catGone(b) ? pageNotFound() : listPage(b);
    else if (a === "teachers") html = b ? pageTeacher(decodeURIComponent(b)) : pageTeachers();
    else if (a === "dg") html = pageDg();
    else if (a === "search") html = listPage(null, r.qs.get("q") || "");
    else if (a === "p") html = pageProduct(b);
    else if (a === "about") html = pageAbout();
    else if (a === "legal") html = pageLegal(b);
    else if (a === "checkout") html = pageCheckout(b);
    else if (a === "order") html = pageOrder(b);
    else if (a === "login") html = pageAuth(false);
    else if (a === "signup") html = pageAuth(true);
    else if (a === "my") html = pageMy(b);
    else if (a === "learn") html = pageLearn(b, c);
    else html = pageNotFound(); // 없는 스토어 주소 (예전엔 첫 화면 · 2027-01 리브랜딩부터 ‘페이지를 찾을 수 없어요’)
    if (html === "") return;
    try { sessionStorage.setItem("dc:last", ROUTE.hash); } catch (e) {}
    catchAttr(); touchSeen();
    root.innerHTML = html;
    applyMeta(); // 제목 · 설명 · 대표 주소 — 처음 연 주소는 서버가 넣은 그대로 · 화면 안에서 옮기면 그 화면 것으로 (shared/seo.js · 2027-01)
    window.applyStudentTheme && window.applyStudentTheme(null);
    if (!a && !ui.paused && heroBanners().length > 1) ui.timer = setInterval(() => slide(1), HERO_MS);
    if (document.querySelector("[data-cdat]")) ui.cdo = setInterval(cdTick, 1000); // 정식 오픈 카운트다운 배너
    // 마감 시계 한 줄(data-cd) · 얼리버드 큰 카운트다운(data-cdbox · 2027-01-01) — 1초마다 글자만 고쳐요
    if (document.querySelector("[data-cd],[data-cdbox]")) ui.cd = setInterval(() => { document.querySelectorAll("[data-cd]").forEach((x) => { x.textContent = cdTxt(x.dataset.cd); }); document.querySelectorAll("[data-cdbox]").forEach((x) => { x.innerHTML = tierCdHtml(x.dataset.cdbox); }); }, 1000);
    const co = document.querySelector("[data-vd-pay]"); if (co) coPaint(co);
    document.querySelectorAll("[data-vd-auth]").forEach(authReady);
    syncTabs(); wireRails(); motion(); wireCounts(); wireFbar(); heroWire(root); wirePt(); hydrate(root); wireSwipe();
    if (ui.mega) { if (ui.mega === ROUTE.hash && window.innerWidth >= 1024) megaSet(true); else ui.mega = ""; }
    popCheck(); // 스토어 팝업 (React 화면은 ui/store/Shell.jsx 가 불러요)
  }
  function wireSwipe() {
    const t = document.getElementById("vd-hero"); if (!t) return;
    let x0 = null, y0 = 0, moved = false;
    t.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; moved = false; }, { passive: true });
    t.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { moved = true; slide(dx < 0 ? 1 : -1); if (!ui.paused) { clearInterval(ui.timer); ui.timer = setInterval(() => slide(1), HERO_MS); } } }, { passive: true });
    t.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
  }
  // 끝에서 처음으로 넘어갈 때도 같은 방향으로 이어지게: 양 끝에 복제 배너를 두고, 복제에 도착하면 진짜 배너 자리로 순간 이동
  function slide(d, to) {
    const n = heroBanners().length; if (!n) return;
    const raw = to != null ? to : ui.slide + d;
    ui.slide = (raw + n) % n;
    const t = document.getElementById("vd-hero"); if (!t) return;
    const off = n > 1 ? 1 : 0;
    clearTimeout(ui.jump); t.classList.add("anim"); t.style.setProperty("--i", raw + off);
    ui.jump = setTimeout(() => { t.classList.remove("anim"); if (raw !== ui.slide) t.style.setProperty("--i", ui.slide + off); }, 640);
    t.querySelectorAll(".vd-slide").forEach((x) => { const on = x.dataset.i !== "" && Number(x.dataset.i) === ui.slide; x.classList.toggle("on", on); if (!x.classList.contains("is-static")) x.tabIndex = on ? 0 : -1; });
    document.querySelectorAll(".vd-dots button").forEach((x, i) => x.classList.toggle("on", i === ui.slide));
    const c = document.querySelector(".vd-hero-cnt b"); if (c) c.textContent = ui.slide + 1;
  }
  // 가로 줄: 화살표로 한 화면씩 넘기고, ‘지금 / 전체’ 쪽수를 맞춘다
  // 한 화면에 보이는 카드 수(per)는 줄 안쪽 여백을 뺀 폭으로 세요 — 태블릿(640~860px)은 양옆 여백 24px 까지 세면 3.3장 보이는데 4장씩 넘겨 한 명을 건너뛰었어요
  function railStep(el) { const a = el.children[0], b = el.children[1]; if (!a) return { step: el.clientWidth, per: 1, n: 0 }; const step = b ? b.offsetLeft - a.offsetLeft : a.offsetWidth; const cs = getComputedStyle(el), w = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0); const per = Math.max(1, Math.round((w + step - a.offsetWidth) / step)); return { step, per, n: el.children.length }; }
  function railInfo(el) { const r = railStep(el), total = Math.max(1, Math.ceil(r.n / r.per)), cur = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 ? total : Math.min(total, Math.round(el.scrollLeft / (r.step * r.per)) + 1); return { cur, total }; }
  // 마우스로 끌어 넘기기 (PC 강사진 슬라이드) — 끈 뒤의 클릭은 막고, 놓으면 카드 한 장 단위로 맞춰요
  let railDrag = null;
  function dragEnd() {
    const d = railDrag; railDrag = null; if (!d || !d.moved) return;
    delete d.el.dataset.dragging; d.el.__moved = true; setTimeout(() => { d.el.__moved = false; }, 0);
    const r = railStep(d.el); if (r.step) d.el.scrollTo({ left: Math.round(d.el.scrollLeft / r.step) * r.step, behavior: "smooth" });
  }
  function dragWire(el) {
    if (!window.__vdDrag) {
      window.__vdDrag = true;
      // 버튼을 놓은 걸 놓쳐도(맥 ctrl+클릭 메뉴 · 다른 창으로 옮김) 끌기가 계속되지 않게: 버튼이 안 눌린 움직임 · 창을 벗어나면 끝내요
      window.addEventListener("pointermove", (e) => { const d = railDrag; if (!d) return; if (!(e.buttons & 1)) { dragEnd(); return; } const dx = e.clientX - d.x0; if (!d.moved && Math.abs(dx) > 6) { d.moved = true; d.el.dataset.dragging = "1"; const sel = window.getSelection && window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); } if (d.moved) d.el.scrollLeft = d.s0 - dx; });
      window.addEventListener("pointerup", dragEnd); window.addEventListener("pointercancel", dragEnd); window.addEventListener("blur", dragEnd);
    }
    if (!el || el.__drag) return; el.__drag = true;
    el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0 || e.ctrlKey || el.scrollWidth <= el.clientWidth) return; railDrag = { el, x0: e.clientX, s0: el.scrollLeft, moved: false }; });
    el.addEventListener("click", (e) => { if (el.__moved) { e.preventDefault(); e.stopPropagation(); el.__moved = false; } }, true);
    el.addEventListener("dragstart", (e) => e.preventDefault());
  }
  function wireDrag() { document.querySelectorAll("[data-drag]").forEach(dragWire); }
  // 가로 줄이 처음 · 끝인지 (좌우 화살표 끄기) — 넘칠 게 없으면 둘 다 처음이자 끝
  const railEnds = (el) => { const max = el.scrollWidth - el.clientWidth; return { start: max <= 2 || el.scrollLeft <= 2, end: max <= 2 || el.scrollLeft >= max - 2 }; };
  function wireRails() {
    wireDrag();
    document.querySelectorAll("[data-prog]").forEach((bar) => {
      const el = document.getElementById(bar.dataset.prog), i = bar.firstElementChild; if (!el || !i) return;
      const upd = () => { const sw = el.scrollWidth, cw = el.clientWidth, w = sw > cw + 2 ? cw / sw : 1; bar.classList.toggle("one", w >= 1); i.style.width = (w * 100).toFixed(2) + "%"; i.style.left = (sw > cw ? (el.scrollLeft / sw) * 100 : 0).toFixed(2) + "%"; };
      el.addEventListener("scroll", upd, { passive: true }); upd();
      if (!bar.__ro && "ResizeObserver" in window) { bar.__ro = new ResizeObserver(upd); bar.__ro.observe(el); }
    });
    const arrs = {}; document.querySelectorAll("[data-arr]").forEach((b) => { (arrs[b.dataset.arr] = arrs[b.dataset.arr] || []).push(b); });
    Object.keys(arrs).forEach((id) => {
      const el = document.getElementById(id); if (!el) return;
      const upd = () => { const e = railEnds(el); arrs[id].forEach((b) => { b.disabled = Number(b.dataset.d) < 0 ? e.start : e.end; }); };
      if (!el.__arr) { el.__arr = true; el.addEventListener("scroll", () => { clearTimeout(el.__ta); el.__ta = setTimeout(upd, 60); }, { passive: true }); if ("ResizeObserver" in window) new ResizeObserver(upd).observe(el); }
      upd();
    });
    document.querySelectorAll("[data-pager]").forEach((pg) => {
      const el = document.getElementById(pg.dataset.pager); if (!el) return;
      const upd = () => { const i = railInfo(el), n = pg.querySelector(".vd-pager-n"); if (n) n.innerHTML = "<b>" + i.cur + "</b> / " + i.total; const bs = pg.querySelectorAll("button"); bs[0].disabled = i.cur <= 1; bs[1].disabled = i.cur >= i.total; pg.classList.toggle("one", i.total <= 1); };
      el.addEventListener("scroll", () => { clearTimeout(el.__t); el.__t = setTimeout(upd, 60); }, { passive: true }); upd();
    });
  }
  function syncTabs() {
    const tabs = document.querySelectorAll(".vd-pd-tabs button");
    window.removeEventListener("scroll", window.__vdTabs || (() => {}));
    if (!tabs.length) return;
    const onScroll = () => { let on = tabs[0]; tabs.forEach((t) => { const s = document.getElementById(t.dataset.to); if (s && s.getBoundingClientRect().top < 200) on = t; }); tabs.forEach((t) => t.classList.toggle("on", t === on)); };
    window.__vdTabs = onScroll; window.addEventListener("scroll", onScroll, { passive: true });
  }
  // 로그인 · 가입: 칸을 다 채워야 버튼이 켜진다 (패스트캠퍼스처럼 회색 → 레드)
  function authReady(f) {
    const v = (k) => !!(f[k] && f[k].value.trim()), ok = f.dataset.vdAuth === "login" ? v("email") && v("pw") : v("name") && v("email") && v("phone") && v("pw") && v("pw2") && f.agree.checked;
    const b = f.querySelector("button[type=submit]"); if (b) b.disabled = !ok;
    const all = f.querySelector("[data-v='agree-all']"); if (all) all.checked = f.agree.checked && f.mkt.checked;
  }
  // React 화면(Next.js 전환 4-4 · <body data-react>)에서는 이 파일은 계산(로직)만 빌려 주고, 화면 · 이벤트는 React 가 맡아요
  const isActive = () => document.body.dataset.mode === "vod" && !document.body.dataset.react;
  const closeModal = () => { if (document.body.dataset.react && window.ReactApp && window.ReactApp.closeModal) { window.ReactApp.closeModal(); return; } document.getElementById("modal-root").innerHTML = ""; if (pgWait) pgWait(false, true); heroPause(false); };
  // 팝업은 X(또는 취소 · 닫기 버튼)를 눌러야만 닫혀요 — 바깥을 누르거나 ESC 로는 닫히지 않아요 (2026-11)
  // 예외: 전체 메뉴 · 내 계정 메뉴는 펼침 메뉴라 바깥을 누르거나 ESC 로 닫혀요
  const MENU_MODAL = ["vd-modal-drawer", "vd-modal-acct"];
  const isMenuModal = (el) => !!el && MENU_MODAL.some((c) => el.classList.contains(c));
  /** 찜 바꾸기 (데이터만) → { added, soon, p } · 관심 부업 바꾸기 → 켰으면 true · 로그아웃 (서버 쿠키 · 화면 세션) — 예전 화면 · React 화면(Next.js 전환 4-4)이 같이 써요 */
  function likeFlip(m, id) { const L2 = (V().likes[m.id] = V().likes[m.id] || []), i = L2.indexOf(id), p = product(id); if (i >= 0) L2.splice(i, 1); else L2.push(id); likeBump(id, i < 0); save(); return { added: i < 0, soon: !!(p && p.status === "soon"), p }; }
  function topicFlip(k) { const mine = myTopics().slice(), i = mine.indexOf(k), tv = (V().topicVotes = V().topicVotes || {}); if (i >= 0) { mine.splice(i, 1); if (!SRV()) tv[k] = Math.max(0, (tv[k] || 1) - 1); } else { mine.push(k); if (!SRV()) tv[k] = (tv[k] || 0) + 1; } setTopics(mine); return i < 0; }
  function logoutAll() {
    // 앱: 로그아웃하면서 이 기기 알림도 꺼요 (app-push.js logoutBody — 다음 사람이 이 폰으로 내 알림을 받지 않게 · 2026-12-16)
    if (SRV()) return Promise.resolve(DB.remote.flush && DB.remote.flush()).catch(() => {}).then(() => authApi("logout", window.DCPush ? window.DCPush.logoutBody() : {})).then(() => DB.remote.logout("all")).catch(() => {}).then(() => { try { DB.session.setStudent(null); DB.session.setAdmin(null); } catch (e) {} return DB.remote.refresh(); });
    setMe(null); return Promise.resolve();
  }
  /** 약관 팝업 내용 { href(바깥 주소면) · title · html } */
  function legalDoc(k) {
    const S = DB.siteInfo ? DB.siteInfo() : {}, href = k === "terms" ? S.terms : k === "privacy" ? S.privacy : "";
    if (/^https?:\/\//i.test(href || "")) return { href };
    const Lg = (window.CLASS_LEGAL || {})[k];
    return { title: Lg ? Lg[0] : "약관", html: Lg ? (window.CLASS_LEGAL_HTML ? window.CLASS_LEGAL_HTML(Lg[1]) : esc(Lg[1])) : "정식 오픈 때 올려요." };
  }
  // head: 머리 글자 대신 넣을 내용(HTML) — 전체 메뉴는 로고 + 검색 제목 문구 (창 이름 aria-label 은 그대로 title)
  function modal(title, body, cls, head) {
    document.getElementById("modal-root").innerHTML = '<div class="vd-modal-bg' + (cls ? " " + cls : "") + '"' + (MENU_MODAL.indexOf(cls) >= 0 ? ' data-v="close"' : "") + '><div class="vd-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="vd-modal-h">' + (head || "<b>" + esc(title) + "</b>") + '<button type="button" data-v="close" aria-label="닫기">' + icon("x", "sm") + "</button></div>" + body + "</div></div>";
  }
  // 내 계정 메뉴: 인사 · 내 강의 · 쿠폰 · 포인트 · 자주 가는 곳 · 로그아웃 (PC 는 오른쪽 위에서 펼침, 휴대폰은 아래에서 올라옴)
  function acctBody(m) {
    const d = myData(m), cps = myCoupons(m.id).filter((x) => x.st === "ok").length;
    const link = (h, ic, t, n) => '<a href="' + h + '" data-v="close">' + icon(ic, "sm") + "<span>" + t + "</span>" + (n ? "<em>" + n + "</em>" : "") + icon("chevRight", "xs") + "</a>";
    return '<div class="vd-acct-in">' +
      '<div class="vd-acct-hd">' + avHtml(m, true) + "<div><b>" + esc(m.name) + "님, 안녕하세요</b><small>" + esc(m.email || "") + "</small></div></div>" +
      '<div class="vd-acct-st">' +
        '<a href="#/vod/my/classes" data-v="close"><b>' + d.mine.length + "</b><small>내 강의</small></a>" +
        '<a href="#/vod/my/coupons" data-v="close"><b>' + cps + "</b><small>쿠폰</small></a>" +
        '<a href="#/vod/my/points" data-v="close"><b>' + (Number(m.points) || 0).toLocaleString() + "P</b><small>포인트</small></a></div>" +
      '<nav class="vd-acct-ls" aria-label="내 계정">' + link("#/vod/my/classes", "monitorPlay", "내 강의실") + link("#/vod/my/likes", "heart", "찜한 클래스", d.likes.length || "") + link("#/vod/my/orders", "file", "주문 · 결제 내역", d.pending.length ? "입금 대기 " + d.pending.length : "") + link("#/vod/my/account", "user", "회원 정보 수정") + link("#/vod/my/help", "headset", "고객센터 · 1:1 문의") + link("#/vod/my", "grid", "마이페이지 전체") + "</nav>" +
      '<button type="button" class="vd-acct-out" data-v="logout">' + icon("logout", "sm") + "로그아웃</button></div>";
  }
  /* ---------- 전체 메뉴 (2026-11-07 · 프레스런 · 탈잉처럼 휴대폰은 화면 전체를 덮어요) ----------
   * 아이콘: 모두 3D 그림(img → assets/vod/cat/<img>.webp · 2026-12-10 대표님 요청으로 2D 색 칩 13개도 같은 3D 그림으로 바꿈) · 글자는 굵은 검정
   *   스토어 첫 화면 카테고리 그림(전체 · VOD · 전자책 · LIVE · 무료 · 오픈 예정 · 분야) + 메뉴 그림(home 홈 · teachers 강사진 · myclass 내 강의실 · likes 찜 · coupon 쿠폰 · orders 주문 · help 고객센터
   *   · about 소개 · partners 파트너스 · doinggo 두잉고 · center 강사센터 · chat 카톡 상담 · logout 로그아웃 · etc 마스터가 새로 만든 분야) — 색 칩(tone)은 그림이 없을 때만
   * 무엇을 어떤 순서로 보여 줄지는 여기 한 곳 (예전 화면 drawer · React 화면 ui/store/Shell.jsx Drawer 같이 씀) */
  /** 분야 = ‘직업 · 기술별 클래스’ 나무 (2027 메뉴 개편) — 분야마다 판매 중인 클래스 수 · 보이는 소분류 · 소분류별 수
   *  휴대폰 전체 메뉴 아코디언 · React Drawer · PC 펼침 메뉴가 같이 써요. 클래스가 없는 분야는 n 0 → ‘준비 중’ (가짜 클래스 · 숫자는 만들지 않아요) */
  function catTree() {
    const ls = listed(), C = window.DC_CATS;
    return cats().map((c) => {
      const inC = ls.filter((p) => p.cat === c.key), base = "#/vod/c/" + encodeURIComponent(c.key);
      const subs = (C ? C.subsOn(c) : []).map((s) => ({ key: s.key, label: s.label, h: base + "?sub=" + encodeURIComponent(s.key), n: inC.filter((p) => p.subCat === s.key).length })); // 클래스의 소분류 = p.subCat (p.sub 는 ‘한 줄 소개’라 따로)
      return { key: c.key, label: c.label, h: base, img: MG_IMG[c.key] ? c.key : "etc", n: inC.length, subs };
    });
  }
  /** 8개 대분류 나무 (2027-01-02 · 고정 순서) — 대분류마다 세부 분야(catTree 한 줄씩) · 판매 중인 클래스 수 합 · 사진 · 한 줄 설명 · 대표 직업
   *  휴대폰 전체 메뉴 아코디언 · PC 펼침 메뉴 · 첫 화면 사진 카드 · 직업 찾아보기 화면이 같이 써요 (React 도 window.VOD.groupTree) */
  //  2027-01-02 실사 리브랜딩 (대표님: ‘있는 강의는 위에다 올려 놓고 준비 중인 거는 준비 중인 거에 모아 놓고’)
  //   → 클래스가 있는 대분류 · 세부 분야를 먼저(원래 순서 그대로), 준비 중은 뒤로 모아요 · 준비 중 첫 칸에 soonFirst(‘준비 중인 분야’ 작은 제목 자리)
  const availFirst = (a) => a.filter((x) => x.n).concat(a.filter((x) => !x.n));
  function groupTree() {
    const C = DCG(); if (!C || !C.GROUPS) return [];
    const tr = catTree();
    const gs = availFirst(C.GROUPS.map((g) => { const cs = availFirst(tr.filter((c) => grpKey(catOf(c.key)) === g.key)); return { key: g.key, label: g.label, desc: g.desc, jobs: (g.jobs || []).slice(), h: "#/vod/c/" + g.key, img: g.key, photo: grpPhoto(g.key), n: cs.reduce((s, c) => s + c.n, 0), keys: cs.map((c) => c.key), cats: cs, soonFirst: false }; }));
    const i = gs.findIndex((g) => !g.n); if (i > 0) gs[i].soonFirst = true;
    return gs;
  }
  const SOON_CAP = "준비 중인 분야";
  /* 전체 메뉴 5개 영역 (2027 메뉴 개편 · 대표님 요청 2027-01-02 · DOOGOCLASS_2027_Mobile_Menu_Renewal):
   *  클래스 탐색 · 직업 · 기술별 클래스(아코디언 — 누르면 ‘전체 보기’ + 소분류) · 마이페이지 · DOOGO CLASS · 고객지원
   *  · 전자책 · 무료 클래스 · 무료 LIVE · LIVE · 오프라인은 마스터가 켠 판매 종류일 때만(bizOn — 실제로 연결된 기능만)
   *  · 공식 유튜브는 회사 채널을 확인한 뒤에 넣어요(지금은 없음) · 강사 지원(두고 파트너스)은 꼭 남겨요 */
  function drawerSecs(m) {
    const I = (h, t, o) => Object.assign({ h, t }, o);
    return [
      ["클래스 탐색", [I("#/vod", "홈", { img: "home" }), I("#/vod/c/all", "전체 클래스", { img: "all" }), I("#/vod/c/all?tab=vod", "VOD 클래스", { img: "vod" })]
        .concat(bizOn("ebook") ? [I("#/vod/c/all?tab=ebook", "전자책", { img: "ebook" })] : [])
        .concat(bizOn("free") ? [I("#/vod/c/all?tab=free", "무료 클래스", { img: "free" })] : [])
        .concat(bizOn("flive") ? [I("#/vod/c/all?tab=flive", "무료 LIVE", { img: "live" })] : [])
        .concat(bizOn("live") ? [I("#/vod/c/all?tab=premium", "LIVE · 오프라인 클래스", { img: "live" })] : [])
        .concat([I("#/vod/c/soon", "오픈 예정 클래스", { img: "soon" }), I("#/doinggo", "기수제 클래스 (두잉고)", { img: "doinggo" }), I("#/vod/teachers", "전문가 · 강사진", { img: "teachers" })]), "exp"],
      // 2027-01-02 8개 대분류: 대분류 8개 아코디언(펼치면 ‘분야 전체 보기’ + 세부 분야) → 맨 아래 ‘전체 직업 찾아보기’
      ["직업 · 기술별 클래스", groupTree().map((g) => I(g.h, g.label, { img: g.img, acc: { key: g.key, label: g.label, h: g.h, n: g.n, all: "분야 전체 보기", cap: g.soonFirst ? SOON_CAP : "", subs: g.cats.map((c) => ({ key: c.key, label: c.label, h: c.h, n: c.n })) } }))
        .concat([I("#/vod/c/jobs", "전체 직업 찾아보기", { img: "all", more: 1 })]), "cat"],
      ["마이페이지", [I("#/vod/my/classes", "내 강의실", { img: "myclass" }), I("#/vod/my/likes", "찜한 클래스 · 관심 분야", { img: "likes" }), I("#/vod/my/coupons", "쿠폰 · 포인트", { img: "coupon" }), I("#/vod/my/orders", "주문 · 결제 내역", { img: "orders" }), I("#/vod/my/account", "내 정보 관리", { img: "etc" })], "my"],
      ["DOOGO CLASS", [I("#/vod/about", "두고클래스 소개", { img: "about" }), I("#/vod/partners", "강사 지원 (두고 파트너스)", { img: "partners" }), I("#/center", "강사 · 코치 센터", { img: "center" })], "dc"],
      ["고객지원", [I("#/vod/my/help", "고객센터 · 1:1 문의", { img: "help" }), I(opsKk().chat, "카카오톡 상담", { img: "chat", kk: 1 })]
        .concat(m ? [I("", "로그아웃", { img: "logout", out: 1 })] : []), "cs"]
    ];
  }
  const drIc = (x) => '<i class="vd-dr-ic ' + (x.img ? "is-3d" : "t-" + x.tone) + '" aria-hidden="true">' + (x.img ? '<img src="' + tileImg(x.img) + '" alt="" loading="lazy">' : icon(x.ic, "sm")) + "</i>";
  // 분야 아코디언: 큰 줄(그림 · 이름 · 클래스 수 또는 ‘준비 중’ · 화살표) → 펼치면 ‘전체 보기’ + 소분류 (한 번에 하나만 펼쳐요 · aria-expanded)
  const drAcc = (x) => {
    const c = x.acc, id = "vd-dra-" + c.key;
    return (c.cap ? '<p class="vd-dr-cap">' + esc(c.cap) + "</p>" : "") + '<div class="vd-dr-acc' + (c.n ? "" : " is-soon") + '"><button type="button" class="vd-dr-it vd-dr-at" data-v="dracc" aria-expanded="false" aria-controls="' + esc(id) + '">' + drIc(x) + "<span>" + esc(x.t) + "</span>" +
        (c.n ? '<em class="vd-dr-n">' + c.n + "</em>" : '<em class="vd-dr-soon">준비 중</em>') + icon("chevRight", "xs") + "</button>" +
      '<div class="vd-dr-sub" id="' + esc(id) + '" hidden>' +
        '<a class="vd-dr-sa" href="' + esc(c.h) + '" data-v="close"><span>' + esc(c.all || c.label + " 전체 보기") + "</span>" + (c.n ? "<em>" + c.n + "</em>" : "<small>클래스 준비 중</small>") + "</a>" +
        // 세부 분야 · 소분류: 클래스가 있으면 수 · 없으면 ‘준비 중’(대분류 아코디언만 — 소분류 줄은 예전처럼 빈칸)
        c.subs.map((s) => '<a href="' + esc(s.h) + '" data-v="close"><span>' + esc(s.label) + "</span>" + (s.n ? "<em>" + s.n + "</em>" : c.all ? "<small>준비 중</small>" : "") + "</a>").join("") +
      "</div></div>";
  };
  const drIt = (x) => (x.acc ? drAcc(x) : x.out ? '<button type="button" class="vd-dr-it" data-v="logout">' + drIc(x) + "<span>" + esc(x.t) + "</span></button>"
    : '<a class="vd-dr-it' + (x.more ? " vd-dr-more" : "") + '" href="' + esc(x.h) + '"' + (x.kk ? ' target="_blank" rel="noopener" data-kk-ops' : ' data-v="close"') + ">" + drIc(x) + "<span>" + esc(x.t) + "</span></a>");
  /** 아코디언 펼치기 · 접기 (한 번에 하나) — 예전 화면 · React 전체 메뉴 같이 씀 */
  function drAccFlip(btn) {
    const open = btn.getAttribute("aria-expanded") !== "true", box = btn.closest(".vd-drawer") || document;
    box.querySelectorAll('.vd-dr-at[aria-expanded="true"]').forEach((b) => { if (b === btn) return; b.setAttribute("aria-expanded", "false"); const p = document.getElementById(b.getAttribute("aria-controls")); if (p) p.hidden = true; });
    btn.setAttribute("aria-expanded", String(open));
    const p = document.getElementById(btn.getAttribute("aria-controls")); if (p) p.hidden = !open;
  }
  /** 아래 메뉴 ‘카테고리’: 전체 메뉴를 열고 ‘직업 · 기술별 클래스’ 자리로 */
  function drawerAt(sec) {
    const el = sec && document.querySelector('.vd-drawer [data-sec="' + sec + '"]'), sc = el && el.closest(".vd-drawer");
    if (el && sc) sc.scrollTop = Math.max(0, el.offsetTop - sc.offsetTop - 4);
  }
  /* 전체 메뉴 맨 위: 두고클래스 로고(누르면 스토어 첫 화면) + 검색 제목 문구 STORE_TAG (2026-11-08 사용자 요청 · 2026-12-28 ‘해 보면 달라져, 두고클래스!’ · 2027-01-01 방향성 문서 ‘세상의 모든 직업, 배움이 되다.’ — 검색 칸 문구도 머리 검색과 같게) */
  //  2027-01-02 실사 리브랜딩: 글씨 줄을 머리 로고와 같은 logoTag(로고 폭에 딱 맞춤 · 마침표 없이)로
  const drHead = () => '<a class="vd-dr-logo" href="#/vod" data-v="close" aria-label="DOOGO CLASS 홈 — ' + esc(LOGO_TAG) + '"><img class="vd-logo-img" src="assets/brand/doogo-class-word.svg" alt="DOOGO CLASS">' + logoTag() + "</a>";
  // 로그인한 회원 카드: 이름 · ‘내 강의실 바로가기’ (2027 메뉴 개편 시안 — 메일 주소는 마이페이지에서)
  function drawer(at) {
    const m = me();
    modal("전체 메뉴", '<div class="vd-drawer">' +
      '<form class="vd-search vd-dr-search" data-vd-search role="search"><input name="q" type="search" placeholder="어떤 직업이나 기술이 궁금하세요?" aria-label="클래스 검색" autocomplete="off"><button type="submit" aria-label="검색">' + icon("search", "sm") + "</button></form>" + (m ? '<a class="vd-dr-me" href="#/vod/my/classes" data-v="close">' + avHtml(m, true) + "<div><b>" + esc(m.name) + " 님</b><small>내 강의실 바로가기</small></div>" + icon("chevRight", "sm") + "</a>" : '<a class="vd-btn vd-btn-p vd-btn-xl" href="#/vod/login" data-v="close">로그인 · 회원가입</a>') +
      drawerSecs(m).map((s) => '<div class="vd-dr-sec" data-sec="' + s[2] + '"><p>' + esc(s[0]) + "</p>" + s[1].map(drIt).join("") + "</div>").join("") + "</div>", "vd-modal-drawer", drHead());
    if (at) drawerAt(at);
  }
  /* ---------- PC 전체 카테고리 펼침 메뉴 (탈잉 · 패스트캠퍼스처럼) ----------
     [전체 카테고리]를 누르면 머리띠 바로 아래로 넓은 창이 열려요: 왼쪽 분야 → 가운데 그 분야의 종류별 바로가기 · 인기 클래스 → 오른쪽 바로가기 · 두고 파트너스.
     왼쪽 분야에 마우스를 올리면(키보드는 Tab) 가운데가 바로 바뀌고, 누르면 그 분야 페이지로 가요. 바깥을 누르거나 Esc · 다른 페이지로 가면 닫혀요.
     휴대폰 · 좁은 화면(1023px 이하)은 지금처럼 아래 ‘메뉴’ 버튼의 전체 메뉴를 써요. */
  // 3D 그림이 있는 분야 (2027 새 분야 6개 포함)
  const MG_IMG = { all: 1, beauty: 1, acting: 1, music: 1, food: 1, craft: 1, design: 1, biz: 1, commerce: 1, marketing: 1, ai: 1, money: 1, career: 1, self: 1 };
  const mgIc = (k, ic) => (MG_IMG[k] || isGrp(k) ? '<img src="' + tileImg(k) + '" alt="" loading="lazy">' : icon(ic || "layers", "sm"));
  const mgKind = (p) => (isFreeEv(p) ? "flive" : isEvent(p) ? "premium" : typeOf(p) === "ebook" || isBook(p) ? "ebook" : priceOf(p) === 0 ? "free" : "vod");
  const MG_KINDS = [["vod", "VOD 강의", "monitorPlay"], ["ebook", "전자책 · 종이책", "book"], ["premium", "LIVE · 오프라인", "calendar"], ["flive", "무료 LIVE", "video"], ["free", "무료강의", "sparkles"]];
  /* PC 펼침 메뉴 가운데 (2027-01-02 8개 대분류 MasterPlan §6)
   *  · 전체 클래스: 제목 · 종류 바로가기(실제 수) · ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개(4×2 · 누르면 대분류 화면) · 지금 많이 듣는 클래스
   *  · 대분류: 제목 · 작은 사진 배너(한 줄 설명) · ‘분야 전체 보기’ · 세부 분야(실제 수 · 없으면 ‘준비 중’) · 종류 바로가기 · 인기 클래스 또는 ‘클래스 준비 중’
   *  · 알림 기능이 따로 없으니 ‘알려 드릴게요’ 문구 · 알림 버튼은 두지 않아요 */
  function megaView(k) {
    const all = !k || k === "all", g = all ? null : groupTree().find((x) => x.key === k) || null, keys = g ? g.keys : null;
    const ls = listed().filter((p) => all || (keys && keys.indexOf(p.cat) >= 0)), base = "#/vod/c/" + (all ? "all" : encodeURIComponent(k));
    const soon = V().products.filter((p) => p.status === "soon" && bizShow(p) && (all || (keys && keys.indexOf(p.cat) >= 0))).length;
    const kinds = MG_KINDS.map((x) => ({ k: x[0], t: x[1], ic: x[2], n: ls.filter((p) => mgKind(p) === x[0]).length, h: base + "?tab=" + x[0] })).filter((x) => x.n);
    return { all, g, key: all ? "all" : k, label: all ? "전체 클래스" : g ? g.label : "", desc: g ? g.desc : "", photo: g ? g.photo : "", base, n: ls.length, soon, kinds, top: sortList(ls, "pop").slice(0, 6), cats: g ? g.cats : [], groups: all ? groupTree() : [] };
  }
  function megaMain(k) {
    const v = megaView(k);
    const item = (p) => '<a class="vd-mg-it" href="#/vod/p/' + esc(p.id) + '"><span class="vd-mg-th">' + thumbArt(p) + '</span><span class="vd-mg-tx"><b>' + esc(p.title) + "</b><small>" + esc(p.creator || "") + (p.creator ? " · " : "") + esc(TYPE[typeOf(p)][0]) + "</small></span></a>";
    const jobs = v.groups.length ? '<p class="vd-mg-sub vd-mg-jobsl">어떤 직업을 배우고 싶으세요?</p><div class="vd-mg-jobs">' + v.groups.map((g) => '<a class="vd-mg-job" href="' + esc(g.h) + '"><img src="' + esc(g.photo) + '" alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false"><span><b>' + esc(g.label) + "</b><small>" + (g.n ? g.n + "개 클래스" : "클래스 준비 중") + "</small></span></a>").join("") + "</div>" : "";
    const ban = v.g ? '<a class="vd-mg-ban" href="' + esc(v.base) + '"><img src="' + esc(v.photo) + '" alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false"><span><b>' + esc(v.label) + "</b><small>" + esc(v.desc) + "</small></span></a>" : "";
    const cs = v.g && v.cats.length ? '<nav class="vd-mg-subs" aria-label="' + esc(v.label) + ' 세부 분야">' + v.cats.map((c) => '<a href="' + esc(c.h) + '">' + esc(c.label) + (c.n ? "<i>" + c.n + "</i>" : '<i class="vd-mg-soon">준비 중</i>') + "</a>").join("") + "</nav>" : "";
    return '<div class="vd-mg-main" aria-live="polite"><div class="vd-mg-h"><div><small>' + (v.all ? "DOOGO CLASS" : "직업 · 기술별 클래스") + "</small><b>" + esc(v.label) + "</b>" + (v.n ? "<em>" + v.n + "개 클래스</em>" : v.all ? "" : "<em>클래스 준비 중</em>") + "</div>" +
        '<a class="vd-mg-more" href="' + v.base + '">' + (v.all ? "전체 클래스 전체보기" : "분야 전체 보기") + icon("arrowRight", "xs") + "</a></div>" + ban + cs +
      (v.kinds.length || v.soon ? '<div class="vd-mg-kinds">' + v.kinds.map((x) => '<a href="' + x.h + '">' + icon(x.ic, "xs") + x.t + "<i>" + x.n + "</i></a>").join("") + (v.soon ? '<a href="#/vod/c/soon">' + icon("bell", "xs") + "오픈 예정<i>" + v.soon + "</i></a>" : "") + "</div>" : "") + jobs +
      (v.top.length ? '<p class="vd-mg-sub">' + (v.all ? "지금 많이 듣는 클래스" : "이 분야 인기 클래스") + '</p><div class="vd-mg-list">' + v.top.map(item).join("") + "</div>"
        : '<div class="vd-mg-empty">' + icon("sparkles", "sm") + "<div><b>" + (v.all ? "클래스를 준비하고 있어요" : esc(v.label) + " 클래스 준비 중") + "</b><p>" + (v.all ? "곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요." : "현직 전문가와 함께 클래스를 준비하고 있어요. 곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요.") + "</p></div></div>") + "</div>";
  }
  /** 펼침 메뉴를 열 때 고를 칸 — 대분류 화면이면 그 대분류 · 세부 분야 화면이면 속한 대분류 · 나머지는 전체 */
  const megaStart = () => { const rp = route().path, b = rp[0] === "c" ? rp[1] : ""; return isGrp(b) ? b : b && cats().some((x) => x.key === b) ? grpKey(catOf(b)) || "all" : "all"; };
  function megaHtml() {
    const gt = groupTree(), k = ui.megaCat && (ui.megaCat === "all" || gt.some((g) => g.key === ui.megaCat)) ? ui.megaCat : "all", ls = listed();
    // 왼쪽: 누르면 가운데만 바뀌는 버튼(마우스를 지나가도 바뀌지 않아요) · 맨 아래 ‘전체 직업 찾아보기’는 화면 이동
    const row = (key, label, n) => '<button type="button" class="vd-mg-cat' + (key === k ? " on" : "") + '" data-mg-cat="' + esc(key) + '" aria-pressed="' + (key === k) + '"><span class="vd-mg-ci">' + mgIc(key, "layers") + "</span><span>" + label + "</span>" + (n ? "<em>" + n + "</em>" : "") + icon("chevRight", "xs") + "</button>";
    const go = (h, ic, t, d) => '<a class="vd-mg-go" href="' + h + '">' + icon(ic, "sm") + "<span><b>" + t + "</b>" + (d ? "<small>" + d + "</small>" : "") + "</span></a>";
    return '<div class="vd-mega" id="vd-mega" role="region" aria-label="전체 카테고리"><div class="vd-wrap vd-mg-in">' +
      '<nav class="vd-mg-cats" aria-label="대분류"><p class="vd-mg-cap">직업 · 기술별</p>' + row("all", "전체 클래스", ls.length) + gt.map((g) => (g.soonFirst ? '<p class="vd-mg-cap vd-mg-capsoon">' + SOON_CAP + "</p>" : "") + row(g.key, esc(g.label), g.n)).join("") +
        '<a class="vd-mg-cat vd-mg-jobsa" href="#/vod/c/jobs"><span class="vd-mg-ci">' + icon("search", "sm") + "</span><span>전체 직업 찾아보기</span>" + icon("arrowRight", "xs") + "</a></nav>" +
      megaMain(k) +
      '<aside class="vd-mg-side"><p class="vd-mg-cap">바로가기</p>' + go("#/vod/c/soon", "bell", "오픈 예정 클래스", "알림 신청하면 오픈 할인") + go("#/vod/teachers", "users", "전문가 · 강사진", "현직 전문가 강사님들") + go("#/doinggo", "calendar", "기수제 클래스 (두잉고)", "") + (bizOn("flive") ? go("#/vod/c/all?tab=flive", "video", "무료 LIVE", "") : "") + go("#/vod/my/classes", "monitorPlay", "내 강의실", "") + go("#/vod/about", "store", "두고클래스 소개", "") +
        '<a class="vd-mg-pt" href="#/vod/partners"><small>DOOGO PARTNERS</small><b>내 노하우로<br>클래스를 열어 보세요</b><span>강사 지원 (두고 파트너스)' + icon("arrowRight", "xs") + "</span></a></aside>" +
      "</div></div>";
  }
  /** 펼침 메뉴 열기 · 닫기 — 열려 있는 주소를 기억해 두었다가, 같은 주소에서 화면을 다시 그리면(저장 · 동기화) 다시 열어요 */
  function megaSet(on) {
    ui.mega = on ? ROUTE.hash || "#/vod" : "";
    const top = document.querySelector(".vd .vd-top"), old = document.getElementById("vd-mega"), btn = document.querySelector(".vd-allcat");
    if (old) old.remove();
    if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
    if (top) { top.classList.toggle("mg-on", !!on); if (on) top.insertAdjacentHTML("beforeend", megaHtml()); }
  }
  function megaPick(k) {
    if (!ui.mega || ui.megaCat === k) return;
    ui.megaCat = k;
    const m = document.querySelector("#vd-mega .vd-mg-main"); if (m) m.outerHTML = megaMain(k);
    document.querySelectorAll("#vd-mega [data-mg-cat]").forEach((x) => { x.classList.toggle("on", x.dataset.mgCat === k); x.setAttribute("aria-pressed", String(x.dataset.mgCat === k)); });
  }
  const keepScroll = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
  // 주문 취소 · 환불 때 쓴 쿠폰 · 포인트를 돌려준다 (마스터 화면도 같이 씀)
  function restoreOrder(o) {
    const v = V();
    if (o.mcid) { const x = ((v.memberCoupons || {})[o.mid] || []).find((y) => y.id === o.mcid); if (x) { x.usedAt = null; x.orderNo = ""; } }
    if (o.pointOff) { const mb = v.members.find((y) => y.id === o.mid); if (mb) addPoint(mb, o.pointOff, "주문 취소 · 포인트 돌려받음 (" + o.no + ")"); }
  }
  window.VOD.restoreOrder = restoreOrder;
  /* 마이페이지 주문 처리 — 예전 화면 · React 화면(Next.js 전환 4-4)이 같이 써요. 알림 글을 돌려줘요 */
  /** 입금 대기 주문 취소 (함께 결제한 대기 주문도) → Promise<알림 글> · 서버면 api/vod-pay cancelPending */
  function ordCancelDo(o) {
    const msg = () => "주문을 취소했어요." + (o.mcid || o.pointOff ? " 쓴 쿠폰 · 포인트를 돌려드렸어요." : "") + " 환불 · 취소 내역에 남아요.";
    if (SRV()) return payApi("cancelPending", { no: o.no }).then((r) => { if (!r || !r.ok) throw new Error((r && r.message) || "취소하지 못했어요."); return DB.remote.refresh().then(msg); });
    const at = now(); restoreOrder(o); Object.assign(o, { status: "canceled", canceledAt: at, canceledBy: "member" });
    V().orders.filter((x) => x.grp === o.no && x.status === "pending").forEach((x) => { restoreOrder(x); Object.assign(x, { status: "canceled", canceledAt: at, canceledBy: "member" }); });
    save(); return Promise.resolve(msg());
  }
  /** 0원 신청(무료 LIVE · 0원 결제) 취소 → 알림 글 */
  function ordCancel0Do(o) { restoreOrder(o); Object.assign(o, { status: "canceled", canceledAt: now(), canceledBy: "member" }); save(); return "신청을 취소했어요." + (o.mcid || o.pointOff ? " 쓴 쿠폰 · 포인트를 돌려드렸어요." : ""); }
  /** 환불 · 반품 요청 거둬들이기 → 알림 글 */
  function rfUndoDo(o) { delete o.refundReq; save(); return o.ship ? "요청을 거둬들였어요." : "환불 요청을 거둬들였어요."; }
  /** 바로 취소 팝업 내용: { q(바로 취소 되는지 · 왜), r(환불 설정), adds(같이 취소되는 주문), tot(돌려줄 금액) } */
  function rfNowInfo(o) { const q = instantOf(o), r = rfSet(), adds = r.addons ? V().orders.filter((x) => x.grp === o.no && x.status === "paid" && (!x.coach || !(Number(x.coach.used) > 0))) : []; return { q, r, adds, tot: o.amount + adds.reduce((a, x) => a + x.amount, 0) }; }
  /** 환불 · 취소 · 반품 · 교환 요청 보내기 (팝업 폼 data-vd-rfreq) — 끝나면 팝업을 닫고 다시 그려요 */
  function doRfReq(f) {
    const m = me(), o = V().orders.find((x) => x.no === f.dataset.no); if (!m || !o || o.mid !== m.id || o.status !== "paid") return;
      const er = f.querySelector("[data-rfq-err]"), why = (f.querySelector("input[name=why]:checked") || {}).value || "기타", sst = o.ship ? shipStOf(o) : "", kind = !o.ship ? "" : sst === "prep" || sst === "ready" ? "cancel" : (f.querySelector("input[name=kind]:checked") || {}).value === "exchange" ? "exchange" : "return";
      if (kind === "exchange" && /변심/.test(why)) { if (er) er.textContent = "단순 변심은 반품(환불)으로 신청해 주세요. 교환은 파손 · 파본 · 잘못 보낸 책일 때 같은 책으로 바꿔 드려요."; return; }
      if (kind === "return" && /변심/.test(why) && sst === "done" && shipDoneAt(o) && now() - shipDoneAt(o) > 7 * 864e5) { if (er) er.textContent = "단순 변심 반품은 받은 날부터 7일 안에만 할 수 있어요. 파손 · 파본 · 잘못 보낸 책이면 사유를 골라 주세요."; return; }
      let acct = null; if ((o.method === "bank" || o.method === "vbank") && kind !== "exchange") { const r = acctRead(f); if (r.err) { if (er) er.textContent = r.err; return; } acct = r.acct; }
      o.refundReq = Object.assign({ at: now(), by: "member", why, text: f.text.value.trim().slice(0, 300) }, kind ? { kind } : {}, acct ? { acct } : {}); save(); closeModal(); render();
      toast(o.ship ? CLAIM_K[kind] + " 요청을 보냈어요." : "환불 요청을 보냈어요.");
  }
  function download(p, gi) {
    const f = gi != null ? ((p.gifts || [])[gi] || {}).file : p.file;
    if (f) {
      const nm = (gi != null ? ((p.gifts || [])[gi] || {}).title || p.title : p.title).replace(/[\\/:*?"<>|]/g, " ").trim() + ".pdf";
      // 마스터가 시안에서 올린 파일(이 브라우저 저장소)은 matOpen 으로, 서버 · 외부 주소는 내려받기 → 안 되면 새 창
      if (/^idb:/.test(f)) { matOpen({ url: f, name: nm }, "dl").then((ok) => toast(ok ? "PDF를 내려받았어요." : "파일을 찾을 수 없어요. 운영팀에 알려 주세요.", ok ? "" : "warn")); return; }
      if (window.DGFILE) window.DGFILE.saveUrl(f, nm).then((r) => { if (r === "saved") toast("PDF를 내려받았어요."); }, () => window.open(f, "_blank", "noopener")); else window.open(f, "_blank", "noopener");
      return;
    }
    toast("시안이라 PDF는 오픈 때 연결돼요.");
  }
  document.addEventListener("click", (e) => {
    if (!isActive()) return;
    const t = e.target.closest("[data-v]"); if (!t) return;
    const v = t.dataset.v, m = me();
    if (v === "close") { if (e.target === t || t.tagName === "BUTTON" || t.tagName === "A") closeModal(); return; }
    if (v === "recruit") { e.preventDefault(); closeModal(); ROUTE.hash = RC_URL; return; }
    if (v === "pt-sec") { e.preventDefault(); ptGo(Number(t.dataset.n) || 1); return; }
    if (v === "tpg-cat") { tpgC = t.dataset.tpgCat || ""; tpgApply(); return; }
    if (v === "tpg-clear" || v === "tpg-reset") { tpgQ = ""; if (v === "tpg-reset") tpgC = ""; const q = document.querySelector("[data-tpg-q]"); if (q) { q.value = ""; if (v === "tpg-clear") q.focus(); } tpgApply(); return; }
    // 강사 페이지: 링크 공유 · 영상 재생 · 더 보기 · 숫자 → 그 칸으로 (React TeachersPage.jsx 도 같은 모양)
    if (v === "tp-share") { tpShare(t.dataset.u || location.href, t.dataset.n || ""); return; }
    if (v === "tp-play") { e.preventDefault(); tpPlay(t); return; }
    if (v === "tp-more") { const s = t.closest(".vd-tp-sec"); if (s) s.querySelectorAll("[data-tp-more]").forEach((x) => { x.hidden = false; x.removeAttribute("data-tp-more"); }); t.remove(); return; }
    if (v === "tp-go") { const s = document.getElementById("tp-" + (t.dataset.to || "")); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (v === "dg") { e.preventDefault(); enterDg(t.dataset.p, "", t.dataset.to); return; }
    if (v === "mat") { e.preventDefault(); { const rp = route().path; if (rp[0] === "learn" && m) markMat(m.id, rp[1]); } matOpen({ url: t.dataset.u, name: t.dataset.n }, "dl").then((ok) => { if (!ok) toast("파일을 찾을 수 없어요. 강사님께 알려 주세요.", "warn"); }); return; }
    if (v === "dev-del") { const m = me(); if (!m || !Array.isArray(m.devices)) return; if (t.dataset.arm !== "1") { t.dataset.arm = "1"; t.textContent = "한 번 더 누르면 해제"; return; } m.devices = m.devices.filter((x) => x.id !== t.dataset.id); save(); render(); toast("기기를 해제했어요."); return; }
    if (v === "cp-open") { const p = product(t.dataset.p); if (p) modal("사용 가능한 쿠폰", cpModalBody(p), "vd-modal-cp"); return; }
    if (v === "cp-get") {
      const p = product(t.dataset.p); if (!p || !m) return;
      cpGet(p, t.dataset.c).then((n) => {
        const mb = document.querySelector(".vd-cpm"); if (mb) mb.outerHTML = cpModalBody(p);
        const pc = document.querySelector(".vd-cpdl"); if (pc) pc.outerHTML = cpDlBtn(p, me());
        toast(n ? "쿠폰 " + n + "장을 받았어요." : "이미 받은 쿠폰이에요.");
      });
      return;
    }
    if (v === "pitch-more") { const c = t.closest(".vd-pitch"); if (c) { c.classList.toggle("open"); t.innerHTML = (c.classList.contains("open") ? "접기" : "더보기") + icon("chevDown", "xs"); } return; }
    if (v === "pdv-snd") { heroSnd(t); return; }
    if (v === "pdv-tog") { e.preventDefault(); heroToggle(t.closest(".vd-pdv")); return; }
    if (v === "cmt-more") { const c = t.closest(".vd-cmt"); if (c) { c.classList.toggle("open"); t.textContent = c.classList.contains("open") ? "접기" : "더보기"; } return; }
    if (v === "pv-open") { e.preventDefault(); e.stopPropagation(); heroPause(true); previewModal(t.dataset.p, t.dataset.l); return; }
    if (v === "pv-pick") { const p = product(t.dataset.p), l = p && lessons(p).find((x) => x.id === t.dataset.l); const box = document.getElementById("vd-pvm-v"); if (!l || !box) return; box.innerHTML = typeOf(p) === "ebook" ? '<div class="vd-pl-ph">' + icon("book") + "<b>" + esc(l.title) + "</b><small>전자책 미리보기 페이지는 정식 오픈 때 PDF로 연결해요</small></div>" : videoHtml(l, true, "미리보기 영상을 준비하고 있어요"); const now = document.querySelector(".vd-pvm-now"); if (now) now.innerHTML = "<small>Part " + (chapOf(p, l).ci + 1) + " · " + esc((chapOf(p, l).ch || {}).title || "") + "</small><b>" + esc(l.title) + "</b>" + (l.desc ? "<p>" + esc(l.desc) + "</p>" : ""); document.querySelectorAll(".vd-pvm-l button").forEach((x) => x.classList.toggle("on", x === t)); return; }
    if (v === "fbar") { const fb = document.getElementById("vd-fbar"); if (fb) { fb.classList.add("on"); fb.classList.toggle("open"); } return; }
    if (v === "like") {
      e.preventDefault(); e.stopPropagation();
      if (!m) { toast("로그인하면 찜할 수 있어요.", "warn"); ROUTE.hash = "#/vod/login?next=" + encodeURIComponent(ROUTE.hash); return; }
      const lf = likeFlip(m, t.dataset.id), i = lf.added ? -1 : 0, p = lf.p, soon = lf.soon;
      if (i < 0) document.querySelectorAll('[data-v="like"][data-id="' + t.dataset.id + '"]').forEach((x) => { x.classList.remove("pop"); void x.offsetWidth; x.classList.add("pop"); });
      if (/^#\/vod\/(p|my)\b/.test(ROUTE.hash)) keepScroll();
      else {
        document.querySelectorAll('[data-v="like"][data-id="' + t.dataset.id + '"]').forEach((x) => { x.classList.toggle("on", i < 0); const n = x.querySelector("span, small"); if (n && p) n.textContent = likeNum(likeCount(p)); });
      }
      toast(i >= 0 ? (soon ? "오픈 알림을 껐어요." : "찜을 풀었어요.") : soon ? "오픈하면 가장 먼저 알려 드릴게요." : "찜한 강의에 담았어요.");
      return;
    }
    if (v === "topic") {
      const k = t.dataset.t, i = topicFlip(k) ? -1 : 0;
      document.querySelectorAll('[data-v="topic"]').forEach((x) => { if (x.dataset.t !== k) return; x.classList.toggle("on", i < 0); x.setAttribute("aria-pressed", String(i < 0)); });
      if (route().path[0] === "my") keepScroll();
      toast(i >= 0 ? "‘" + k + "’ 찜을 풀었어요." : "‘" + k + "’ 클래스가 열리면 알려 드릴게요."); return;
    }
    if (v === "rail") { e.preventDefault(); const el = document.getElementById(t.dataset.r); if (el) { const r = railStep(el); el.scrollBy({ left: Number(t.dataset.d) * r.step * r.per, behavior: "smooth" }); } return; }
    if (v === "slide") { e.preventDefault(); slide(Number(t.dataset.d)); return; }
    if (v === "slide-to") { e.preventDefault(); slide(0, Number(t.dataset.i)); return; }
    if (v === "pause") { ui.paused = !ui.paused; clearInterval(ui.timer); if (!ui.paused) ui.timer = setInterval(() => slide(1), HERO_MS); t.innerHTML = ui.paused ? icon("play", "xs") : PAUSE; t.setAttribute("aria-label", ui.paused ? "자동 넘김 켜기" : "자동 넘김 멈추기"); return; }
    if (v === "drawer") { drawer(t.dataset.at || ""); return; }
    if (v === "dracc") { drAccFlip(t); return; }
    if (v === "j8more") { j8Flip(t); return; }
    if (v === "mega") { if (window.innerWidth < 1024) { drawer(); return; } if (!ui.mega) ui.megaCat = megaStart(); megaSet(!ui.mega); if (ui.mega) { const f = document.querySelector("#vd-mega .vd-mg-cat.on"); if (f && e.detail === 0) f.focus(); } return; }
    if (v === "acct") { if (m) modal("내 계정", acctBody(m), "vd-modal-acct"); else ROUTE.hash = "#/vod/login"; return; }
    if (v === "ab-mq") { ui.abPaused = !ui.abPaused; const mq = document.querySelector(".ab-mq"), tr = mq && mq.querySelector(".ab-mq-track"); if (mq) mq.classList.toggle("paused", ui.abPaused); if (tr) tr.style.animationPlayState = ui.abPaused ? "paused" : "running"; t.textContent = ui.abPaused ? "움직임 다시 켜기" : "움직임 멈추기"; t.setAttribute("aria-pressed", String(ui.abPaused)); return; }
    if (v === "hcat") { ui.hcat = t.dataset.k; const box = document.getElementById("vd-hcat"); if (box) { box.innerHTML = catSecBody(); hydrate(box); wireRails(); wireCounts(); } return; }
    if (v === "ab-slide") { ui.abSlide = ((ui.abSlide || 0) + Number(t.dataset.d) + AB_SLIDES.length) % AB_SLIDES.length; const sl = ui.abSlide, c = document.querySelector(".ab-card"), n = document.querySelector(".ab-car-ctl small"); if (c) { c.innerHTML = abCard(sl); c.classList.remove("in"); void c.offsetWidth; c.classList.add("in"); } if (n) n.textContent = String(sl + 1).padStart(2, "0") + " / 03"; return; }
    if (v === "kk-link") { kakaoLink(); return; }
    if (v === "kk-off") { kakaoUnlink(t); return; }
    if (v === "kk-pic") { kakaoPic(); return; }
    if (v === "kk-pic-off") { kakaoPicOff(t); return; }
    if (v === "logout") {
      // 보내지 못한 변경(진도 · 찜 등)을 먼저 서버에 보내고 로그아웃해요 — 로그아웃 뒤에 보내면 서버가 거절해서 기록이 사라졌어요
      if (SRV()) { closeModal(); logoutAll().then(() => { toast("로그아웃했어요."); ROUTE.hash = "#/vod"; render(); }); return; }
      logoutAll(); closeModal(); toast("로그아웃했어요."); ROUTE.hash = "#/vod"; render(); return;
    }
    if (v === "print") { window.print(); return; }
    if (v === "jump") { const s = document.getElementById(t.dataset.to); if (s) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 130, behavior: "smooth" }); return; }
    if (v === "copy") { const tx = t.dataset.t || ""; (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(() => toast("계좌번호를 복사했어요. " + tx), () => toast("계좌번호: " + tx)); return; }
    // 공유하기 (2026-12-01): 카카오톡 · 링크 복사 창 — 클래스를 못 찾으면 예전처럼 지금 주소 복사
    if (v === "share") { const sp = product(t.dataset.id || ""); if (sp) modal("공유하기", shareBody(sp), "vd-modal-share"); else shareCopyText(location.href, "주소를 복사했어요."); return; }
    if (v === "share-kakao" || v === "share-copy") { const sp = product(t.dataset.id || ""); if (sp) (v === "share-kakao" ? shareKakao : shareCopy)(sp); return; }
    if (v === "share-short") { const sp = product(t.dataset.id || ""); if (sp) shareShort(sp, t); return; }
    if (v === "refund") { modal("환불 규정", '<div class="vd-modal-b">' + refundHtml() + "</div>"); return; }
    if (v === "legal") { const lg = legalDoc(t.dataset.k); if (lg.href) { window.open(lg.href, "_blank", "noopener"); return; } modal(lg.title, '<div class="vd-modal-b vd-legal">' + lg.html + "</div>"); return; }
    if (v === "pl-ex") { const f = t.closest("[data-vd-pledge]"); if (f && f.text) { f.text.value = t.dataset.t || ""; plPaint(f); f.text.focus(); } return; }
    if (v === "pl-up") { if (!m) { toast("로그인하면 공감할 수 있어요.", "warn"); return; } if (plUp(t.dataset.id)) keepScroll(); return; }
    if (v === "pl-del") { if (plDel(t.dataset.id)) { keepScroll(); toast("다짐을 지웠어요."); } return; }
    if (v === "pw-eye") { const inp = t.parentNode.querySelector("input"); if (!inp) return; const show = inp.type === "password"; inp.type = show ? "text" : "password"; t.innerHTML = icon(show ? "eyeOff" : "eye", "sm"); t.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기"); return; }
    if (v === "kakao") { kakaoStart(); return; }
    if (v === "svc") { e.preventDefault(); svcSwitch(t.dataset.k); return; }
    if (v === "dgl-pick") { if (window.DG_LOGIN) window.DG_LOGIN.setPick(t.dataset.id); dglPaint(true); return; }
    if (v === "dgl-change") { if (window.DG_LOGIN) window.DG_LOGIN.setPick(""); dglPaint(false); return; }
    if (v === "pg-ok" || v === "pg-no") { if (pgWait) pgWait(v === "pg-ok"); return; }
    if (v === "kk-all") { document.querySelectorAll("[data-kk]").forEach((x) => { x.checked = t.checked; }); return; }
    if (v === "kk-ok") { kakaoOk(); return; }
    if (v === "kk-demo") { const d = V().members.find((x) => x.id === "vm-demo"); if (!d) { toast("체험 계정이 없어요.", "warn"); return; } kakaoIn(d, "체험 계정으로 로그인했어요."); return; }
    if (v === "pw-find") { modal("비밀번호 찾기", '<div class="vd-modal-b vd-form"><p class="vd-muted">가입한 이메일을 적으면 비밀번호를 다시 정하는 링크를 보내 드려요.</p><label>이메일<input id="vd-find-mail" type="email" placeholder="example@doogoclass.com"></label><button type="button" class="vd-btn vd-btn-p vd-btn-xl" data-v="pw-send">링크 보내기</button></div>'); return; }
    if (v === "pw-send") { closeModal(); toast("시안이라 메일은 안 가요. 비밀번호는 vod예요."); return; }
    if (v === "auth-faq") { modal("로그인 · 가입 자주 묻는 질문", '<div class="vd-modal-b">' + [["두잉고 계정으로 로그인할 수 있나요?", "아니요. DOOGO CLASS는 VOD 수강생 계정을 따로 써요. 두잉고 기수 수강생은 두잉고 로그인을 이용해 주세요."], ["카카오로 가입했는데 이메일 로그인이 안 돼요.", "카카오로 가입한 계정은 ‘카카오로 1초 만에 시작하기’로 로그인해 주세요."], ["비밀번호를 잊었어요.", "로그인 화면의 ‘비밀번호 찾기’에서 가입한 이메일로 재설정 링크를 받을 수 있어요."]].map((f) => '<details class="vd-faq"><summary><b>Q</b><span>' + f[0] + "</span>" + icon("chevDown", "sm") + "</summary><p>" + f[1] + "</p></details>").join("") + "</div>"); return; }
    if (v === "agree-all") { const f = t.closest("form"); if (f) { f.agree.checked = t.checked; f.mkt.checked = t.checked; authReady(f); } return; }
    if (v === "pt-all") { const f = t.closest("form"), r = f && coCalc(f); if (r) { f.points.value = Math.floor(r.maxPt / 1) || 0; coPaint(f); } return; }
    if (v === "qty") { const f = t.closest("form"), q = f && f.qty; if (q) { q.value = String(Math.max(1, Math.min(Number(q.max) || BOOK_MAX, (Number(q.value) || 1) + Number(t.dataset.d || 0)))); coPaint(f); } return; }
    if (v === "addr-find") { e.preventDefault(); addrFind(t); return; }
    if (v === "ship-edit") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o || !m || o.mid !== m.id || !o.ship) return; if (["ready", "wait"].indexOf(shipStOf(o)) < 0) { toast("준비 중이라 배송지를 바꿀 수 없어요.", "warn"); return; }
      modal("배송지 바꾸기", '<form class="vd-modal-b vd-shipedit" data-vd-shipedit="' + esc(o.no) + '"><p class="vd-muted">책을 보내기 전까지 바꿀 수 있어요.</p>' + shipFields(o.ship, "e") + '<label class="vd-co-keep"><input type="checkbox" name="esave" checked><span>다음 주문에도 이 배송지 쓰기</span></label><p class="vd-err" data-se-err role="alert"></p><button type="submit" class="vd-btn vd-btn-p vd-btn-xl">배송지 저장</button></form>', "vd-modal-sm"); return; }
    if (v === "dl") { const p = product(t.dataset.p); if (p && m && owns(m.id, p.id)) { const o = ownOrder(m.id, p.id); if (o && !o.dlAt && typeOf(p) === "ebook") { o.dlAt = now(); save(); } download(p, t.dataset.g != null ? Number(t.dataset.g) : null); } return; }
    if (v === "dl-none") { e.preventDefault(); toast("시안이라 첨부는 오픈 때 연결돼요."); return; }
    if (v === "ord-cancel") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o || !m || o.mid !== m.id || o.status !== "pending") return; t.disabled = true; ordCancelDo(o).then((msg) => { keepScroll(); toast(msg); }, (er) => { t.disabled = false; toast(String((er && er.message) || "취소하지 못했어요."), "warn"); }); return; }
    // 0원 신청(무료 LIVE · 0원 결제) 취소: 강의 전까지 · 자리를 돌려줘요
    if (v === "ord-cancel0") { const o = V().orders.find((x) => x.no === t.dataset.no), p = o && product(o.pid); if (!o || !m || o.mid !== m.id || o.status !== "paid" || o.amount > 0 || (p && eventPast(p))) return; if (t.dataset.arm !== "1") { t.dataset.arm = "1"; t.textContent = "한 번 더 누르면 취소"; return; } const msg0 = ordCancel0Do(o); keepScroll(); toast(msg0); return; }
    // 환불 요청: 사유를 남기면 마스터 ‘환불 요청’ 목록에 올라가요
    if (v === "rf-now") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o || !m || o.mid !== m.id) return; const nw = rfNowInfo(o), q = nw.q; if (!q.ok) { toast(q.why || "바로 취소가 안 돼요. 환불을 요청해 주세요.", "warn"); return; } const r = nw.r, adds = nw.adds, tot = nw.tot, tag = q.acct ? "form" : "div";
      modal("결제 취소 · 100% 환불", "<" + tag + ' class="vd-modal-b vd-rfnow"' + (q.acct ? ' data-vd-rfnow="" data-no="' + esc(o.no) + '"' : "") + '><p class="vd-rfq-t"><b>' + esc(o.title) + "</b>" + (optTxt(o) ? "<small>" + esc(optTxt(o)) + "</small>" : "") + "<span>결제 " + won(o.amount) + " · " + esc(DB.date.fmtFull(DB.date.toStr(new Date(o.paidAt || o.at)))) + "</span></p>" +
        '<div class="vd-rfnow-box"><b>' + won(tot) + "</b><span>전액 돌려드려요</span></div><ul class=\"vd-rfnow-l\">" + "<li>" + icon("check", "xs") + esc(q.why) + "</li>" + (adds.length ? "<li>" + icon("check", "xs") + "함께 결제한 " + adds.map((x) => esc(optTxt(x) || x.title)).join(", ") + "도 같이 취소돼요.</li>" : "") + (r.restore && (o.mcid || o.pointOff) ? "<li>" + icon("check", "xs") + "결제에 쓴 쿠폰 · 포인트도 돌려드려요.</li>" : "") + "<li>" + icon("check", "xs") + "취소하면 수강 권한이 바로 사라져요.</li><li>" + icon("clock", "xs") + esc(rfNowNote(o, q)) + "</li></ul>" +
        (q.acct ? '<div class="vd-rfq-acct"><b>환불 받을 계좌</b><small>' + (q.way === "vbank" ? "가상계좌" : "무통장 입금") + " 결제는 이 계좌로 돌려드려요. 본인 명의 계좌를 적어 주세요.</small>" + acctFields(null) + '</div><p class="vd-err" data-rfnow-err=""></p>' : "") +
        '<div class="vd-rfnow-a"><button type="button" class="vd-btn vd-btn-o" data-v="close">그만두기</button><button type="button" class="vd-btn vd-btn-p" data-v="rf-now-ok" data-no="' + esc(o.no) + '">결제 취소하고 환불받기</button></div></' + tag + ">"); return; }
    if (v === "rf-now-ok") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o || !m || o.mid !== m.id || !instantOf(o).ok) { closeModal(); return; }
      const q = instantOf(o), f = t.closest("form"), er0 = f && f.querySelector("[data-rfnow-err]"); let acct = null;
      if (q.acct) { const a = f ? acctRead(f) : { err: "환불 받을 계좌를 적어 주세요." }; if (a.err) { if (er0) er0.textContent = a.err; return; } acct = a.acct; }
      t.disabled = true; t.textContent = "취소하는 중…"; rfCancel(o, acct).then((amt) => { closeModal(); render(); toast(rfDoneMsg(o, amt)); }, (er) => { t.disabled = false; t.textContent = "결제 취소하고 환불받기"; toast(String((er && er.message) || "취소하지 못했어요. 고객센터로 문의해 주세요."), "warn"); }); return; }
    if (v === "rf-req") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o || !m || o.mid !== m.id || o.status !== "paid") return; const bk = !!o.ship, sst = bk ? shipStOf(o) : "", pre = sst === "prep" || sst === "ready", fee = Number(shipSet().returnFee) || 0;
      modal(bk ? (pre ? "주문 취소 요청" : "반품 · 교환 신청") : "환불 요청", '<form class="vd-modal-b vd-rfq" data-vd-rfreq data-no="' + esc(o.no) + '"><p class="vd-rfq-t"><b>' + esc(o.title) + "</b>" + (optTxt(o) ? "<small>" + esc(optTxt(o)) + "</small>" : "") + "<span>결제 " + won(o.amount) + " · " + esc(DB.date.fmtFull(DB.date.toStr(new Date(o.paidAt || o.at)))) + "</span></p>" +
      (bk ? '<p class="vd-rfq-bk">' + icon("truck", "xs") + "<span>" + (pre ? "책을 준비하고 있어요. 보내기 전이면 전액 환불해 드려요." : "단순 변심은 받은 날부터 7일 안에 반품할 수 있고 왕복 배송비(" + won(fee) + ")를 빼고 환불해요. 파손 · 파본 · 잘못 보낸 책은 30일 안에 전액 환불하거나 같은 책으로 바꿔 드려요. 책이 돌아와 확인되면 환불해 드려요.") + "</span></p>" : "") +
      (bk && !pre ? '<div class="vd-rfq-kind"><label><input type="radio" name="kind" value="return" checked><span><b>반품 · 환불</b><small>책을 돌려보내고 환불받아요</small></span></label><label><input type="radio" name="kind" value="exchange"><span><b>교환</b><small>같은 책으로 바꿔 받아요</small></span></label></div>' : "") +
      '<div class="vd-rfq-why">' + (bk ? (pre ? ["단순 변심", "다른 책으로 다시 주문", "배송지를 잘못 적었어요", "기타"] : ["단순 변심", "파손 · 파본", "잘못 보낸 책", "배송이 오지 않았어요", "기타"]) : ["단순 변심", "생각한 내용과 달라요", "중복 결제", "강의 재생 · 오류", "기타"]).map((x, i) => '<label><input type="radio" name="why" value="' + x + '"' + (i === 0 ? " checked" : "") + "><span>" + x + "</span></label>").join("") + "</div>" +
      '<textarea name="text" rows="3" maxlength="300" placeholder="' + (bk && !pre ? "책 상태를 적어 주시면 더 빨리 처리돼요 (선택)" : "자세한 사유를 적어 주시면 더 빨리 처리돼요 (선택)") + '"></textarea>' +
      (o.method === "bank" || o.method === "vbank" ? '<div class="vd-rfq-acct"><b>환불 받을 계좌</b><small>' + (o.method === "vbank" ? "가상계좌" : "무통장 입금") + " 결제는 이 계좌로 돌려드려요. 본인 명의 계좌를 적어 주세요." + (bk && !pre ? " (교환은 적지 않아도 돼요)" : "") + "</small>" + acctFields((o.refundReq && o.refundReq.acct) || null) + "</div>" : "") +
      '<p class="vd-err" data-rfq-err></p><p class="vd-muted">' + icon("alert", "xs") + (bk ? " 영업일 1~2일 안에 확인하고 마이페이지 › 종이책 · 배송 조회에서 진행 상황을 알려 드려요." : " 환불 금액은 환불 규정(결제일 · 들은 강의 수)에 따라 정해져요. 영업일 1~3일 안에 처리하고 결과를 알려 드려요.") + "</p>" +
      '<button type="submit" class="vd-btn vd-btn-p vd-btn-xl">' + (bk ? (pre ? "취소 요청 보내기" : "신청하기") : "환불 요청 보내기") + "</button></form>", "vd-modal-sm"); return; }
    if (v === "rf-undo") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o || !m || o.mid !== m.id || !o.refundReq || typeof o.refundReq !== "object") return; const msgU = rfUndoDo(o); keepScroll(); toast(msgU); return; }
    if (v === "rv-edit") { const rv = V().reviews.find((x) => x.id === t.dataset.id && x.mid === (me() || {}).id); if (!rv) return; modal("후기 고치기", '<form class="vd-modal-b vd-rv-edit" data-vd-rvedit="' + esc(rv.id) + '"><div class="vd-rv-stars" role="radiogroup" aria-label="별점">' + [5, 4, 3, 2, 1].map((n) => '<label><input type="radio" name="rating" value="' + n + '"' + (rv.rating === n ? " checked" : "") + "><span>" + n + "점</span></label>").join("") + '</div><textarea name="text" rows="5" maxlength="1000" aria-label="후기">' + esc(rv.text) + '</textarea><button type="submit" class="vd-btn vd-btn-p">저장</button></form>'); return; }
    if (v === "rv-del") { const rv = V().reviews.find((x) => x.id === t.dataset.id && x.mid === (me() || {}).id); if (!rv) return; if (t.dataset.arm !== "1") { t.dataset.arm = "1"; t.textContent = "한 번 더 누르면 지워요"; setTimeout(() => { if (t.isConnected) { t.dataset.arm = ""; t.textContent = "지우기"; } }, 3000); return; } V().reviews.splice(V().reviews.indexOf(rv), 1); save(); render(); toast("후기를 지웠어요. 포인트는 그대로예요."); return; }
    if (v === "rcpt-print") { document.body.classList.add("vd-printing"); window.print(); setTimeout(() => document.body.classList.remove("vd-printing"), 500); return; }
    if (v === "receipt") { const o = V().orders.find((x) => x.no === t.dataset.no); if (!o) return; modal("결제 영수증", '<div class="vd-modal-b vd-rcpt2">' + rcptHtml(o) + '<div class="rc-acts" data-pdf-hide><button type="button" class="vd-btn vd-btn-p vd-btn-xl" data-v="rcpt-pdf" data-no="' + esc(o.no) + '">' + icon("download", "sm") + 'PDF로 내려받기</button></div></div>', "vd-modal-rcpt"); return; }
    if (v === "rcpt-pdf") { const el = document.getElementById("rc-doc"); if (window.DGFILE) window.DGFILE.pdfBtn(t, el, "DOOGO-CLASS-영수증-" + t.dataset.no + ".pdf", { width: 760, margin: 12, title: "DOOGO CLASS 영수증 " + t.dataset.no }, (msg) => toast(msg)); return; }
    if (v === "preview") {
      const p = product(t.dataset.p), l = p && lessons(p).find((x) => x.id === t.dataset.l);
      if (!p) return;
      modal((typeOf(p) === "ebook" ? "미리보기 · " : "맛보기 · ") + (l ? l.title : ""), '<div class="vd-modal-video">' + (typeOf(p) === "ebook" ? '<div class="vd-pl-ph">' + icon("book") + "<b>" + esc(l ? l.title : "") + "</b><small>전자책 미리보기 페이지는 정식 오픈 때 PDF로 연결해요</small></div>" : l ? videoHtml(l, true) : "") + '</div><div class="vd-modal-f">' + (p.status === "on" ? '<a class="vd-btn vd-btn-p" href="#/vod/checkout/' + esc(p.id) + '" data-v="close">' + (priceOf(p) === 0 ? "무료로 수강신청" : typeOf(p) === "ebook" ? "구매하기" : "수강신청 하기") + "</a>" : '<button type="button" class="vd-btn vd-btn-o" data-v="close">닫기</button>') + "</div>");
      return;
    }
    if (v === "pl-start") { if (!m) return; markLast(m.id, t.dataset.p, t.dataset.l); logStudy(m.id); save(); render(); return; }
    if (v === "done") {
      if (!m) return;
      const p = product(t.dataset.p); markDone(m.id, t.dataset.p, t.dataset.l);
      const lz = lessons(p), i = lz.findIndex((x) => x.id === t.dataset.l), next = lz[i + 1];
      if (next) ROUTE.hash = "#/vod/learn/" + p.id + "/" + next.id; else { render(); toast(pctDone(m.id, p.id) === 100 ? "모든 강의를 완료했어요! 후기도 남겨 주세요." : "완료했어요."); }
    }
  });
  document.addEventListener("keydown", (e) => { if (isActive() && e.key === "Escape" && document.querySelector("#modal-root .vd-modal-bg")) { if (isMenuModal(document.querySelector("#modal-root .vd-modal-bg"))) closeModal(); } else if (isActive() && e.key === "Escape" && ui.mega) { megaSet(false); const b = document.querySelector(".vd-allcat"); if (b) b.focus(); } });
  // 펼침 메뉴: 안의 링크를 누르면 닫고 이동 · 머리띠의 다른 곳은 닫고 그대로 · 어둡게 가린 아래 화면을 누르면 닫기만 (밑의 카드가 눌리지 않게)
  document.addEventListener("click", (e) => {
    if (!ui.mega || !isActive() || e.target.closest(".vd-allcat")) return;
    if (e.target.closest("#vd-mega")) { if (e.target.closest("a")) megaSet(false); return; }
    const inTop = e.target.closest(".vd-top"); megaSet(false);
    if (!inTop && !e.target.closest("#modal-root")) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // 2027-01-02 8개 대분류 MasterPlan §6.2: 왼쪽 대분류는 ‘눌러서’ 골라요 (마우스가 지나가거나 Tab 으로 지나가도 가운데가 흔들리지 않게 — 예전 마우스 올림 · 포커스 전환은 뺐어요)
  document.addEventListener("click", (e) => { const c = ui.mega && isActive() && e.target.closest && e.target.closest("#vd-mega button[data-mg-cat]"); if (c) megaPick(c.dataset.mgCat); });
  window.addEventListener("resize", () => { if (ui.mega && window.innerWidth < 1024) megaSet(false); });
  document.addEventListener("input", (e) => {
    if (!isActive()) return;
    const f = e.target.closest && e.target.closest("[data-vd-pledge]"); if (f) { plPaint(f); return; }
    const a = e.target.closest && e.target.closest("[data-vd-auth]"); if (a) { authReady(a); return; }
    const co = e.target.closest && e.target.closest("[data-vd-pay]"); if (co && (e.target.name === "points" || e.target.name === "qty")) coPaint(co);
    if (e.target.matches && e.target.matches("[data-tpg-q]")) { tpgQ = e.target.value; tpgApply(); }
  });
  // 두고 파트너스 지원서: 쓰는 대로 이 탭에 잠깐 기억 (뒤로 갔다 와도 그대로)
  document.addEventListener("input", (e) => { const f = isActive() && e.target.closest && e.target.closest("[data-pt-form]"); if (f) ptSaveDraft(f); });
  // 2027 강사 공개 모집 지원서: 쓰는 대로 이 탭에 잠깐 기억 (React 화면은 RecruitPage.jsx 가 직접)
  document.addEventListener("input", (e) => { const f = isActive() && !document.body.dataset.react && e.target.closest && e.target.closest("[data-rc-form]"); if (f) rcSaveDraft(f); });
  document.addEventListener("change", (e) => { const f = isActive() && !document.body.dataset.react && e.target.closest && e.target.closest("[data-rc-form]"); if (f) rcSaveDraft(f); });
  document.addEventListener("submit", (e) => {
    if (!isActive()) return;
    const f = e.target;
    if (f.matches("[data-vd-search]")) { e.preventDefault(); ROUTE.hash = "#/vod/search?q=" + encodeURIComponent(f.q.value.trim()); return; }
    if (f.matches("[data-vd-auth]")) { e.preventDefault(); doAuth(f); return; }
    if (f.matches("[data-vd-dgl]")) { e.preventDefault(); doDgLogin(f); return; }
    if (f.matches("[data-vd-pay]")) { e.preventDefault(); doPay(f); return; }
    if (f.matches("[data-vd-shipedit]")) { e.preventDefault(); doShipEdit(f); return; }
    if (f.matches("[data-vd-review]")) { e.preventDefault(); doReview(f); return; }
    if (f.matches("[data-vd-pledge]")) { e.preventDefault(); doPledge(f); return; }
    if (f.matches("[data-vd-coupon]")) { e.preventDefault(); doCoupon(f); return; }
    if (f.matches("[data-vd-iq]")) { e.preventDefault(); doInquiry(f); return; }
    if (f.matches("[data-vd-rfreq]")) { e.preventDefault(); doRfReq(f); return; }
    // 지원서: 마지막 섹션 전에는 Enter 가 ‘다음’으로 (보내기는 마지막 섹션에서만)
    if (f.matches("[data-pt-form]")) { e.preventDefault(); if (ptSecNow() < 5) ptGo(ptSecNow() + 1); else doPartnerApply(f); return; }
    if (f.matches("[data-rc-form]")) { e.preventDefault(); if (!document.body.dataset.react) doRecruit(f); return; }
    if (f.matches("[data-vd-acct]")) { e.preventDefault(); doAcct(f); return; }
    if (f.matches("[data-vd-wd]")) { e.preventDefault(); doWithdraw(f); return; }
    if (f.matches("[data-vd-rvedit]")) { e.preventDefault(); const rv = V().reviews.find((x) => x.id === f.dataset.vdRvedit && x.mid === (me() || {}).id), tx = f.text.value.trim(); if (!rv) return; if (tx.length < 10) { toast("후기는 10자 이상 적어 주세요.", "warn"); return; } rv.text = tx; rv.rating = Number((f.querySelector("input[name=rating]:checked") || {}).value) || rv.rating; rv.editedAt = now(); save(); closeModal(); render(); toast("후기를 고쳤어요."); }
  });
  document.addEventListener("toggle", (e) => { const d = e.target; if (!isActive() || !d.matches || !d.matches(".vd-iq-it[open]")) return; const x = (V().inquiries || []).find((y) => y.id === d.dataset.iq); if (x && x.answer && !x.seenAt) { x.seenAt = now(); save(); } }, true);
  document.addEventListener("input", (e) => { const t = e.target; if (!isActive() || !t.closest || !t.closest(".vd-iq2") || t.name !== "text") return; const c = document.querySelector("[data-iq-cnt]"); if (c) c.textContent = t.value.length + " / 1000"; });
  document.addEventListener("change", (e) => { if (isActive()) formChange(e); });
  /** 폼 안 바꾸기(결제수단 · 현금영수증 · 쿠폰 · 포인트 · 배송 요청사항 · 동의) — 예전 화면 · React 화면(4-4)이 같이 써요 */
  function formChange(e) {
    if (e.target.name === "method") { const n = document.querySelector("[data-bank-note]"); if (n) n.classList.toggle("on", e.target.value === "bank"); document.querySelectorAll("[data-pay-note]").forEach((x) => x.classList.toggle("on", x.dataset.payNote === e.target.value)); }
    if (e.target.name === "cashType") { const f = e.target.form, inp = f && f.cashNo, nt = f && f.querySelector("[data-cash-note]"); if (inp) { inp.hidden = !e.target.value; inp.placeholder = e.target.value === "b" ? "사업자등록번호 10자리 (- 없이)" : "휴대폰 번호 (- 없이)"; if (e.target.value === "b") inp.value = ""; } if (nt) nt.hidden = !e.target.value; }
    if (e.target.name === "coupon" || e.target.name === "points" || e.target.name === "plan" || e.target.name === "coach" || e.target.name === "qty") { const f = e.target.closest("[data-vd-pay]"); if (f) coPaint(f); }
    // 배송 요청사항 ‘직접 적기’를 고르면 입력 칸이 열려요
    if (e.target.matches && e.target.matches("[data-v-memo]")) { const x = e.target.form && e.target.form.elements[e.target.name + "2"]; if (x) { x.hidden = e.target.value !== "__"; if (!x.hidden) x.focus(); } }
    if (e.target.hasAttribute && (e.target.hasAttribute("data-plan") || e.target.hasAttribute("data-plan-coach"))) planSync(e.target);
    const a = e.target.closest && e.target.closest("[data-vd-auth]"); if (a) authReady(a);
    // 결제 동의: 전체 동의 ↔ 필수 3개
    if (e.target.hasAttribute && e.target.hasAttribute("data-agree-all")) { const fm = e.target.closest("form"); if (fm) fm.querySelectorAll("[data-agree-req]").forEach((x) => { x.checked = e.target.checked; }); }
    else if (e.target.hasAttribute && e.target.hasAttribute("data-agree-req")) { const fm = e.target.closest("form"), all = fm && fm.querySelector("[data-agree-all]"); if (all) all.checked = Array.from(fm.querySelectorAll("[data-agree-req]")).every((x) => x.checked); }
  }
  const pwOk = (s) => s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
  function doAuth(f) {
    const err = document.getElementById("vd-auth-err"), v = (k) => (f[k] ? f[k].value.trim() : ""), mode = f.dataset.vdAuth, list = V().members;
    const email = v("email").toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "이메일 형식이 올바르지 않아요. 다시 확인해 주세요."; return; }
    if (SRV() && !(CFG && CFG.auth)) { err.textContent = "회원가입 · 로그인을 잠시 준비 중이에요. 운영 상담 채널로 문의해 주세요."; return; }
    if (remoteOn() && CFG && CFG.auth) {
      const b = { email, pw: f.pw.value, ts: tsToken(f) };
      if (mode !== "login") Object.assign(b, { name: v("name"), phone: v("phone"), mkt: !!(f.mkt && f.mkt.checked), agree: !!(f.agree && f.agree.checked), pw2: f.pw2 ? f.pw2.value : "", src: takeSrc() });
      authApi(mode === "login" ? "login" : "signup", b).then((r) => { if (!r || !r.ok) { err.textContent = (r && r.message) || "다시 시도해 주세요."; return; } const nm = (r.member && r.member.name) || "회원", cps = (r.member && r.member.coupons) || [], ask = mode === "login" && kkLater() && kakaoServer() && !(r.member && r.member.kakaoId); kkLater(false); DB.remote.refresh().then(() => { if (!ask) toast(mode === "login" ? (nm + "님, 반가워요!") : "환영해요, " + nm + "님!" + (cps.length ? " 쿠폰을 드렸어요." : "")); ROUTE.hash = f.dataset.next || "#/vod"; render(); if (ask) setTimeout(kkAsk, 150); }); }); // 화면 이동(hashchange)이 팝업을 비우니 이동 뒤에 띄워요
      return;
    }
    if (mode === "login") {
      const hit = list.find((x) => x.email.toLowerCase() === email && x.pw === f.pw.value);
      if (!hit) { err.textContent = "이메일 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요."; return; }
      if (hit.blocked) { err.textContent = "이용이 중지된 계정이에요. 고객센터로 문의해 주세요."; return; }
      setMe(hit.id); hit.lastLoginAt = now(); hit.loginN = (hit.loginN || 0) + 1; save(); toast(hit.name + "님, 반가워요!"); ROUTE.hash = f.dataset.next || "#/vod"; return;
    }
    if (!v("name")) { err.textContent = "이름을 적어 주세요."; return; }
    if (list.some((x) => x.email.toLowerCase() === email)) { err.textContent = "이미 가입한 이메일이에요. 로그인해 주세요."; return; }
    if (!/^[0-9+\-() ]{9,}$/.test(v("phone"))) { err.textContent = "휴대폰 번호를 확인해 주세요."; return; }
    if (!pwOk(f.pw.value)) { err.textContent = "비밀번호는 영문과 숫자를 섞어 8자 이상으로 정해 주세요."; return; }
    if (f.pw.value !== f.pw2.value) { err.textContent = "비밀번호 확인이 맞지 않아요."; return; }
    if (!f.agree.checked) { err.textContent = "필수 약관에 동의해 주세요."; return; }
    const mb = { id: DB.uid("vm"), via: "email", email, pw: f.pw.value, name: v("name"), phone: v("phone"), marketing: f.mkt.checked, consent: consentOf(f.mkt.checked), src: takeSrc(), kakaoCh: false, tags: [], notes: [], createdAt: now(), seenAt: now(), loginN: 1, points: 0, pointLog: [] };
    list.push(mb); (V().coupons || []).filter((c) => c.auto === "signup" && c.on !== false).forEach((c) => issueCoupon(mb.id, c));
    setMe(mb.id); save(); toast("환영해요, " + mb.name + "님! 5,000원 쿠폰을 드렸어요."); ROUTE.hash = f.dataset.next || "#/vod";
  }
  /** 현금영수증: 소득공제용(휴대폰 번호) · 지출증빙용(사업자등록번호) — 무통장 입금일 때만 */
  function cashRead(f) {
    const t = ((f.querySelector("input[name=cashType]:checked") || {}).value) || "", no = String((f.cashNo && f.cashNo.value) || "").replace(/[^0-9]/g, "");
    if (!t) return { v: null };
    if (t === "p" && !/^01[016789]\d{7,8}$/.test(no)) return { err: "현금영수증 휴대폰 번호를 확인해 주세요 (010으로 시작하는 10~11자리)." };
    if (t === "b" && !/^\d{10}$/.test(no)) return { err: "사업자등록번호 10자리를 확인해 주세요." };
    return { v: { type: t, no } };
  }
  function doPay(f) {
    const m = me(), err = document.getElementById("vd-pay-err"), r = coCalc(f);
    if (!r || !m) return;
    const p = r.p, k = r.k;
    if (k === "tea") { if (!f.d1.value) { err.textContent = "희망 날짜를 하나 이상 골라 주세요."; return; } if (f.topic.value.trim().length < 5) { err.textContent = "이야기하고 싶은 주제를 5자 이상 적어 주세요."; return; } }
    if (!f.agree.checked || (f.agree2 && !f.agree2.checked) || (f.agree3 && !f.agree3.checked)) { err.textContent = "필수 동의 3가지에 모두 체크해 주세요."; return; }
    if (k === "course" && seatsLeft(p) === 0) { err.textContent = "방금 자리가 모두 찼어요."; return; }
    let ship = null;
    if (isBook(p)) {
      const sr = shipRead(f, "s"); if (!sr.ok) { err.textContent = sr.msg; if (sr.el) sr.el.focus(); return; }
      ship = sr.a; const sl = stockLeft(p);
      if (sl != null && r.qty > sl) { err.textContent = sl ? "남은 재고가 " + sl + "권이에요. 수량을 줄여 주세요." : "방금 품절됐어요."; return; }
      if (f.ssave && f.ssave.checked) m.addr = Object.assign({}, ship);
    }
    const method = r.pr + r.coach + r.ship === 0 ? "free" : r.tot === 0 ? "point" : (f.method && f.method.value) || (SRV() ? "" : "card");
    if (!method) { err.textContent = payOpts(p).every((z) => z[3]) ? "결제를 준비하고 있어요. 문의하기로 알려 주시면 바로 도와드릴게요." : "결제 수단을 골라 주세요."; return; }
    const bn = f.name.value.trim(), bp = f.phone.value.trim().replace(/\s/g, ""), needTel = (k === "course" && /^(live|offline)$/.test(typeOf(p))) || k === "tea";
    if (needTel && (!bn || !/^01[016789]-?\d{3,4}-?\d{4}$/.test(bp))) { err.textContent = "주문자 이름과 휴대폰 번호(010-0000-0000)를 정확히 적어 주세요. 입장 · 일정 안내를 보내 드려요."; return; }
    if (bp && !/^[0-9-]{9,14}$/.test(bp)) { err.textContent = "휴대폰 번호를 숫자로 확인해 주세요."; return; }
    const cr = method === "bank" ? cashRead(f) : null; if (cr && cr.err) { err.textContent = cr.err; if (f.cashNo) f.cashNo.focus(); return; }
    if (SRV()) { if (ship && f.ssave && f.ssave.checked) save(); srvPay(f, { p, k, r, method, bn, bp, m, ship, cash: cr && cr.v }); return; }
    if (!m.name && bn) m.name = bn;
    if (!m.phone && bp) m.phone = bp;
    // 카드 · 계좌이체 · 가상계좌는 결제창을 먼저 (시안: 체험 결제창) — 결제가 끝난 뒤에만 주문을 만들어요 (창을 닫으면 주문 없음)
    if (!f.__pg && /^(card|transfer|vbank|tp|kakao|toss|naver)$/.test(method) && r.tot > 0) {
      const btn = f.querySelector("button[type=submit]");
      if (btn) btn.disabled = true;
      const req = { pid: p.id, kind: k, plan: r.plan ? r.plan.d : null, coach: !!r.coach, mcid: r.y && r.cp ? r.y.x.id : "", points: r.pt || 0, method, qty: r.qty, ship, buyer: { name: bn || m.name, phone: bp || m.phone || "" }, tea: k === "tea" ? { d1: f.d1.value, d2: f.d2.value, slot: f.slot.value, mode: f.mode.value, topic: f.topic.value.trim().slice(0, 500) } : null, expect: r.tot, tk: coTk(p, k) };
      pgOpen({ title: p.title + (r.plan ? " · " + r.plan.label + " 수강권" : "") + (ship && r.qty > 1 ? " " + r.qty + "권" : ""), amount: r.tot, method, buyer: { name: bn || m.name, phone: bp || m.phone || "", email: m.email || "" }, req }).then((res) => {
        if (btn) btn.disabled = false;
        if (!res) { err.textContent = "결제를 취소했어요. 주문은 만들어지지 않았어요."; return; }
        f.__pg = res; doPay(f);
      }, (er) => { if (btn) btn.disabled = false; err.textContent = String((er && er.message) || "결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요."); });
      return;
    }
    const pgr = f.__pg || null; f.__pg = null;
    const no = (pgr && pgr.server && pgr.server.no) || nextNo(), at = now(), status = method === "bank" ? "pending" : "paid", paidAt = status === "paid" ? at : null, ptMain = Math.min(r.pt, r.pr + r.ship - r.cp), ch = chOf(p);
    const o = { id: DB.uid("vo"), no, kind: k, mid: m.id, pid: p.id, title: p.title, list: r.list, sale: r.pr, amount: r.pr + r.ship - r.cp - ptMain, method, ch, share: shareFor(p, ch, !(k === "course" || k === "extend")), status, at, paidAt };
    if (ship) Object.assign(o, { qty: r.qty, unit: priceOf(p), shipFee: r.ship, ship: Object.assign({}, ship, { st: "ready" }) });
    if (bn || bp) o.buyer = { name: bn || m.name, phone: bp || m.phone || "" };
    if (cr && cr.v) o.cashRcpt = cr.v;
    if (status === "pending") { const bk = bankInfo(); Object.assign(o, { depositor: (f.depositor && f.depositor.value.replace(/\s+/g, "")) || m.name || "", dueAt: at + (Number(V().settings.payDays) || 3) * 864e5, bankTo: { bank: bk.bank, account: bk.account, holder: bk.holder } }); }
    if (k === "course" && r.plan) o.days = r.plan.d;
    if (k === "course" && r.plan && r.plan.rb) o.rebuy = { pct: r.plan.rb, was: r.plan.was };
    if (k === "course") { const rs = rsLocal(p, k, r.pr); if (rs) o.rs = rs; }
    if (k === "extend") o.days = 365;
    if (k === "coach") o.coach = { n: r.c.n, days: r.c.days, price: r.c.price, used: 0, qs: [] };
    if (k === "tea") { const tt = teaOf(p); o.tea = { min: tt.min, d1: f.d1.value, d2: f.d2.value, slot: f.slot.value, mode: f.mode.value, topic: f.topic.value.trim().slice(0, 500), st: "req" }; }
    if (r.y && r.cp) { r.y.x.usedAt = now(); r.y.x.orderNo = no; Object.assign(o, { mcid: r.y.x.id, couponName: r.y.c.name, couponOff: r.cp }); }
    if (r.pt) { addPoint(m, -r.pt, "결제에 사용 (" + no + ")"); if (ptMain) o.pointOff = ptMain; }
    if (pgr) o.pg = pgr.mock ? { st: "mock", at: pgr.at } : { st: "paid", paymentId: pgr.paymentId || "", txId: pgr.txId || "" };
    V().orders.push(o);
    // 수강권과 함께 산 1:1 코칭권은 따로 주문(같은 결제 grp)으로 남겨요 → 정산 비율 · 환불을 따로 계산
    const scNo = pgr && pgr.server && Array.isArray(pgr.server.orders) ? (pgr.server.orders.find((x) => x.kind === "coach") || {}).no : "";
    if (r.coach) { const ptC = r.pt - ptMain, oc = { id: DB.uid("vo"), no: scNo || nextNo(), grp: no, kind: "coach", mid: m.id, pid: p.id, title: p.title, coach: { n: r.c.n, days: r.c.days, price: r.c.price, used: 0, qs: [] }, list: r.coach, sale: r.coach, amount: r.coach - ptC, method, ch, share: shareFor(p, ch, true), status, at, paidAt }; if (ptC) oc.pointOff = ptC; if (o.pg) oc.pg = o.pg; V().orders.push(oc); }
    save();
    ROUTE.hash = "#/vod/order/" + o.no;
  }
  /** 정식 서버 결제: 금액 · 쿠폰 · 포인트는 서버가 다시 계산 → 퀵계좌이체 · 토스페이 · 카드 · 가상계좌 · 네이버페이 · 카카오페이는 토스페이먼츠 결제창(돌아오면 pgReturn 이 승인), 무통장 · 0원은 바로 주문 → 서버 데이터 다시 받기 */
  function srvPay(f, x) {
    const { p, k, r, method, bn, bp, m, ship, cash } = x, err = document.getElementById("vd-pay-err"), btn = f.querySelector("button[type=submit]");
    if (!(CFG && CFG.auth)) { err.textContent = "결제를 잠시 준비 중이에요. 운영 상담 채널로 문의해 주세요."; return; }
    const card = /^(card|transfer|vbank|toss|naver|kakao|tp)$/.test(method) && r.tot > 0;
    if (card && !payServer()) { err.textContent = "카드 · 계좌이체 · 가상계좌는 PG 심사가 끝나면 열려요. 지금은 무통장 입금으로 결제해 주세요."; return; }
    const buyer = { name: bn || m.name, phone: bp || m.phone || "" }, depositor = method === "bank" && f.depositor ? f.depositor.value.replace(/\s+/g, "") : "";
    if (method === "bank" && r.tot > 0 && !depositor) { err.textContent = "입금자명을 적어 주세요. 통장에 찍히는 이름이에요."; if (f.depositor) f.depositor.focus(); return; }
    const req = { pid: p.id, depositor, kind: k, plan: r.plan ? r.plan.d : null, coach: !!r.coach, mcid: r.y && r.cp ? r.y.x.id : "", points: r.pt || 0, method, ch: chOf(p), rs: k === "course" ? rsFor(p.id) : null, buyer, qty: r.qty, ship: ship || null, cashRcpt: cash || null, tea: k === "tea" ? { d1: f.d1.value, d2: f.d2.value, slot: f.slot.value, mode: f.mode.value, topic: f.topic.value.trim().slice(0, 500) } : null, expect: r.tot, tk: coTk(p, k) };
    if (btn) btn.disabled = true; err.textContent = "";
    const run = card ? pgOpen({ title: p.title + (r.plan ? " · " + r.plan.label + " 수강권" : "") + (ship && r.qty > 1 ? " " + r.qty + "권" : ""), amount: r.tot, method, buyer: Object.assign({ email: m.email || "" }, buyer), req })
      : payApi("prepare", req).then((j) => { if (!j || !j.ok) throw new Error((j && j.message) || "주문을 만들지 못했어요."); return { server: j }; });
    run.then((res) => {
      if (!res) { if (btn) btn.disabled = false; err.textContent = "결제를 취소했어요. 주문은 만들어지지 않았어요."; return; }
      const no = (res.server && res.server.no) || "";
      return DB.remote.refresh().then(() => { if (btn) btn.disabled = false; ROUTE.hash = "#/vod/order/" + no; render(); if (res.server && res.server.bank) toast(ship ? "주문 완료! 입금되면 책을 보내 드려요." : "주문 완료! 입금되면 바로 이용해요."); else if (res.server && res.server.vbank) toast(ship ? "가상계좌 발급! 입금하면 책을 보내 드려요." : "가상계좌 발급! 입금하면 바로 이용해요."); });
    }, (er) => { if (btn) btn.disabled = false; err.textContent = String((er && er.message) || "결제하지 못했어요. 잠시 후 다시 시도해 주세요."); });
  }
  /** 배송지 바꾸기 (보내기 전만 · 서버는 결제 완료 · 입금 대기 · 상품 준비 전인 주문만 받아요) */
  function doShipEdit(f) {
    const m = me(), o = m && V().orders.find((x) => x.no === f.dataset.vdShipedit), err = f.querySelector("[data-se-err]");
    if (!o || o.mid !== m.id || !o.ship) return;
    if (["ready", "wait"].indexOf(shipStOf(o)) < 0) { err.textContent = "이미 책을 준비하고 있어 바꿀 수 없어요. 고객센터로 알려 주세요."; return; }
    const r = shipRead(f, "e"); if (!r.ok) { err.textContent = r.msg; if (r.el) r.el.focus(); return; }
    Object.assign(o.ship, r.a, { editAt: now() }); if (f.esave && f.esave.checked) m.addr = Object.assign({}, r.a);
    save(); closeModal(); render(); toast("배송지를 바꿨어요.");
  }
  function doCoupon(f) {
    const m = me(), code = f.code.value.trim().toUpperCase(); if (!m) return;
    if (!code) { toast("쿠폰 코드를 적어 주세요.", "warn"); f.code.focus(); return; }
    const c = (V().coupons || []).find((x) => String(x.code || "").toUpperCase() === code);
    if (!c || c.on === false) { toast("쿠폰 코드를 다시 확인해 주세요.", "warn"); return; }
    if (c.endAt && c.endAt < today()) { toast("기간이 끝난 쿠폰이에요.", "warn"); return; }
    if (srvOn()) { payApi("claim", { code }).then((r) => { if (!r || !r.ok) { toast((r && r.message) || "쿠폰을 받지 못했어요.", "warn"); return; } DB.remote.refresh().then(() => { render(); toast("‘" + (r.name || c.name) + "’ 쿠폰을 받았어요."); }); }); return; }
    if (!issueCoupon(m.id, c)) { toast("이미 받은 쿠폰이에요.", "warn"); return; }
    save(); render(); toast("‘" + c.name + "’ 쿠폰을 받았어요.");
  }
  /* ---------- 후기 · 다짐 신고 (2026-12-17 · 앱 출시 — Google Play 사용자 제작 콘텐츠(UGC) 정책: 앱 안에서 부적절한 글을 신고할 수 있어야 해요) ----------
   *  클래스 상세 후기 · 다짐 카드의 ‘신고’ → 고객센터 1:1 문의 폼을 ‘신고 · 운영 정책’ 분류로, 제목 · 내용(어떤 글인지)을 채워 열어요(로그인 전이면 로그인한 뒤 그 화면).
   *  서버는 보통 1:1 문의와 같아요(분류 글자만 달라요). 마스터는 › DOOGO CLASS › 후기 · 다짐 · 문의 에서 문의로 받고, 같은 화면의 ‘숨기기’로 처리해요(약관 제17조 금지 행위 · 제19조 이용 제한).
   *  내 글에는 신고 대신 고치기 · 삭제. 숨긴 글 · 없는 글이면 보통 문의 폼. React 화면(ui/store/ProductPage.jsx · MyTabs2.jsx)도 이 값을 써요. */
  const REP_CAT = ["신고 · 운영 정책", "shield", "부적절한 후기 · 다짐 신고"];
  const repHref = (k, id) => "#/vod/my/help?rep=" + encodeURIComponent(k + ":" + id);
  const repLink = (k, x, m) => (m && x.mid === m.id ? "" : '<a class="vd-rep" href="' + esc(repHref(k, x.id)) + '" rel="nofollow">신고</a>');
  function repOf(ref) {
    const mm = /^(rv|pl):(.{1,80})$/.exec(String(ref || "")); if (!mm) return null;
    const rv = mm[1] === "rv", x = ((rv ? V().reviews : V().pledges) || []).find((y) => y && y.id === mm[2] && !y.hidden); if (!x) return null;
    const what = rv ? "수강 후기" : "다짐 한마디", pt = (product(x.pid) || {}).title || "", ex = String(x.text || "").replace(/\s+/g, " ").trim();
    return { k: mm[1], id: x.id, title: ("[신고] " + what + (pt ? " · " + pt : "")).slice(0, 60),
      text: "신고할 글: " + what + (pt ? " · " + pt : "") + "\n작성자: " + String((rv ? x.name : x.nick) || "") + " · " + DB.date.toStr(new Date(x.at)) + "\n내용: “" + (ex.length > 80 ? ex.slice(0, 80) + "…" : ex) + "”\n\n신고 이유: " };
  }
  function doInquiry(f) {
    const m = me(), err = document.getElementById("vd-iq-err"); if (!m) return;
    if (!f.title.value.trim()) { err.textContent = "제목을 적어 주세요."; f.title.focus(); return; }
    if (f.text.value.trim().length < 5) { err.textContent = "내용을 5자 이상 적어 주세요."; f.text.focus(); return; }
    const cat = (f.querySelector("input[name=cat]:checked") || {}).value || "기타";
    (V().inquiries = V().inquiries || []).push({ id: DB.uid("vq"), mid: m.id, cat, order: f.order ? f.order.value : "", title: f.title.value.trim(), text: f.text.value.trim().slice(0, 1000), at: now(), answer: "", answeredAt: null });
    save(); ROUTE.hash = "#/vod/my/help?t=list"; render(); toast("문의를 남겼어요. 하루 안에 답해 드릴게요.");
  }
  function doReview(f) {
    const m = me(), pid = f.dataset.vdReview, text = f.text.value.trim();
    if (!m || !owns(m.id, pid)) return;
    if (testOnly(m.id, pid)) { toast("테스트 계정으로 연 강의에는 후기를 남길 수 없어요.", "warn"); return; }
    if (text.length < 10) { toast("후기는 10자 이상 적어 주세요.", "warn"); f.text.focus(); return; }
    V().reviews.push({ id: DB.uid("vr"), pid, mid: m.id, name: m.name.slice(0, 1) + "OO", rating: Number((f.querySelector("input[name=rating]:checked") || {}).value) || 5, text, at: now() });
    const pp = product(pid), paidC = V().orders.some((o) => o.mid === m.id && o.pid === pid && o.status === "paid" && o.amount > 0) || priceOf(pp || {}) > 0, got = (m.rvPts = m.rvPts || []).indexOf(pid) >= 0;
    const pt = paidC && !got ? Number(V().settings.reviewPoint) || 0 : 0; if (pt && !SRV()) { addPoint(m, pt, "후기 작성 적립"); m.rvPts.push(pid); }
    save(); render(); toast("후기 고마워요!" + (pt ? " " + pt.toLocaleString() + "P를 드렸어요." : ""));
    setTimeout(() => { const s = document.getElementById("vd-s-reviews"); if (s) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 130 }); }, 30);
  }
  /** 다짐 공감 켜고 끄기 · 내 다짐 지우기 (예전 화면 · React 화면 같이 씀) → 바꿨으면 true */
  function plUp(id) {
    const m = me(), x = m && V().pledges.find((y) => y.id === id); if (!x) return false;
    x.upBy = x.upBy || []; const i = x.upBy.indexOf(m.id);
    if (i >= 0) { x.upBy.splice(i, 1); x.up = Math.max(0, (x.up || 1) - 1); } else { x.upBy.push(m.id); x.up = (x.up || 0) + 1; }
    save(); return true;
  }
  function plDel(id) {
    const m = me(), x = V().pledges.find((y) => y.id === id); if (!x || !m || x.mid !== m.id) return false;
    V().pledges.splice(V().pledges.indexOf(x), 1); save(); return true;
  }
  /* ---------- 나의 다짐 한마디 + 다짐 쿠폰 (2026-11-08) ----------
   * 20자 이상 다짐을 처음 남기면 그 강의에만 쓰는 5,000원 할인 쿠폰 — 서버가 클래스마다 한 번 줘요 (api/_lib/vodaccess.js after · 규칙 shared/price.js PLEDGE)
   * 다짐을 쓰게 하는 장치: 위 쿠폰 띠 · 예시 문장(누르면 바로 채워져요) · 몇 자 더 쓰면 되는지 · 버튼 ‘다짐 남기고 쿠폰 받기’ · 가격 카드의 안내 버튼
   *  · 로그인하러 가도 쓰던 글은 이 탭에 남아요(sessionStorage dc:pl:<강의>) · 예전 화면 · React 화면(ui/store/ProductPage.jsx)이 같이 써요 */
  const PL_EX = ["매일 30분씩 강의를 듣고 배운 걸 바로 따라 해 볼게요!", "4주 안에 끝까지 완강하고 첫 결과를 후기로 남길게요!", "이번 달 안에 첫 판매까지 꼭 해 볼게요. 미루지 않을게요!"];
  const PL_DRAFT = "dc:pl:";
  const plDraft = (pid) => { try { return sessionStorage.getItem(PL_DRAFT + pid) || ""; } catch (e) { return ""; } };
  const plKeep = (pid, t) => { try { if (String(t || "").trim()) sessionStorage.setItem(PL_DRAFT + pid, String(t)); else sessionStorage.removeItem(PL_DRAFT + pid); } catch (e) { /* 저장소를 못 쓰면 남기지 않아요 */ } };
  /** 다짐 쿠폰 상태 { give: 지금 다짐하면 쿠폰을 받는지, got: 이미 받았는지, mc: 받은 쿠폰, own: 이미 산 강의 … } */
  function plgView(p) {
    const P = PLG(), m = me(), own = !!(m && p && owns(m.id, p.id));
    const mc = m && p ? ((V().memberCoupons || {})[m.id] || []).find((x) => x.cid === P.PLEDGE.id && x.pid === p.id) || null : null;
    const got = !!mc || !!(m && p && (m.plCps || []).indexOf(p.id) >= 0), on = P.pledgeable(p) && !own;
    return { m, own, on, got, mc, give: on && !got, amt: P.PLEDGE.value, days: P.PLEDGE.days, min: P.PLEDGE.min, ex: PL_EX, draft: p ? plDraft(p.id) : "" };
  }
  const plPct = (len, g) => Math.min(100, Math.round(len / g.min * 100));
  const plHint = (len, g) => (len < g.min ? " · " + (g.min - len) + "자 더 쓰면 " + (g.give ? "쿠폰을 받아요" : "남길 수 있어요") : g.give ? " · 지금 남기면 " + won(g.amt) + " 쿠폰을 받아요" : " · 좋아요!");
  /** 상세 ‘나의 다짐 한마디’ 칸 안쪽 (쿠폰 띠 · 쓰는 칸 · 예시 · 글자 수 · 버튼 · 다짐 목록) */
  function plSecBody(p, myNick, pls, m) {
    const g = plgView(p), len = PLG().pledgeLen(g.draft), ok = len >= g.min;
    return (g.give ? '<div class="vd-plcp"><span class="vd-plcp-tk"><b>' + Number(g.amt).toLocaleString() + '<small>원</small></b><em>할인 쿠폰</em></span><div class="vd-plcp-t"><b>다짐 한마디 남기면 <em>' + won(g.amt) + " 할인 쿠폰</em>을 바로 드려요</b><small>" + g.min + "자 이상 · 이 강의 결제에 바로 사용 · 받은 날부터 " + g.days + "일</small></div></div>"
        : g.mc && !g.mc.usedAt ? '<div class="vd-plcp got">' + icon("check", "sm") + '<div class="vd-plcp-t"><b>다짐 쿠폰 ' + won(Number(g.mc.value) || g.amt) + "을 받았어요</b><small>" + (g.mc.exp ? DB.date.fmtFull(g.mc.exp) + "까지 · " : "") + "결제할 때 바로 쓸 수 있어요</small></div></div>" : "") +
      '<form class="vd-plform" data-vd-pledge="' + esc(p.id) + '"><label><span>' + esc(myNick) + ' · 나의 다짐 한마디</span><textarea name="text" rows="3" maxlength="500" placeholder="예) 매일 30분씩 강의를 듣고 4주 안에 첫 결과를 만들어 볼게요!">' + esc(g.draft) + "</textarea></label>" +
        '<div class="vd-plex"><small>예시를 누르면 바로 채워져요</small>' + g.ex.map((x) => '<button type="button" data-v="pl-ex" data-t="' + esc(x) + '">' + esc(x) + "</button>").join("") + "</div>" +
        '<i class="vd-pl-bar"><u style="width:' + plPct(len, g) + '%"></u></i>' +
        '<div class="vd-plform-f"><small class="vd-pl-cnt' + (ok ? " ok" : "") + '"><b data-pl-n>' + len + "</b>자<span data-pl-hint>" + plHint(len, g) + "</span></small>" +
        '<button type="submit" class="vd-btn vd-btn-p vd-btn-sm" data-pl-go' + (ok ? "" : " disabled") + ">" + (g.give ? "다짐 남기고 쿠폰 받기" : "다짐 남기기") + "</button></div></form>" +
      (pls.length ? '<ul class="vd-pls">' + pls.map((x) => "<li>" + av(x.nick, "lg") + "<div><b>" + esc(x.nick) + "</b><small>한마디 · " + esc(DB.date.toStr(new Date(x.at))) + "</small><p>" + esc(x.text) + '</p><div class="vd-pl-a"><button type="button" data-v="pl-up" data-id="' + esc(x.id) + '" class="' + (m && (x.upBy || []).indexOf(m.id) >= 0 ? "on" : "") + '">' + icon("heart", "xs") + "공감 " + (x.up || 0) + "</button>" + (m && x.mid === m.id ? '<button type="button" data-v="pl-del" data-id="' + esc(x.id) + '">삭제</button>' : "") + repLink("pl", x, m) + "</div></div></li>").join("") + "</ul>" : '<p class="vd-muted">아직 다짐이 없어요. 첫 다짐을 남겨 주세요.</p>');
  }
  /** 가격 카드 안내 버튼: 누르면 다짐 칸으로 */
  const plNudge = (p) => (plgView(p).give ? '<button type="button" class="vd-plnudge" data-v="jump" data-to="vd-s-pledge">' + icon("pen", "sm") + "<span><b>다짐 한마디 쓰고 " + won(PLG().PLEDGE.value) + " 쿠폰 받기</b><small>" + PLG().PLEDGE.min + "자 이상 · 이 강의 전용 쿠폰</small></span>" + icon("chevRight", "xs") + "</button>" : "");
  /** 쓰는 중: 글자 수 · 남은 글자 · 버튼 켜기 · 막대 (예전 화면 — React 는 상태로 같은 값을 그려요) */
  function plPaint(f) {
    const p = product(f.dataset.vdPledge); if (!p || !f.text) return;
    const g = plgView(p), len = PLG().pledgeLen(f.text.value), ok = len >= g.min, q = (sel) => f.querySelector(sel);
    if (q("[data-pl-n]")) q("[data-pl-n]").textContent = len;
    if (q("[data-pl-hint]")) q("[data-pl-hint]").textContent = plHint(len, g);
    if (q("[data-pl-go]")) q("[data-pl-go]").disabled = !ok;
    if (q(".vd-pl-cnt")) q(".vd-pl-cnt").classList.toggle("ok", ok);
    if (q(".vd-pl-bar u")) q(".vd-pl-bar u").style.width = plPct(len, g) + "%";
    plKeep(p.id, f.text.value);
  }
  /** 다짐 남기기 → Promise<{ ok, cp }> — 서버면 저장한 뒤 다짐 쿠폰이 들어왔는지 다시 읽어 와요 (쿠폰은 서버가 줘요) */
  function doPledge(f) {
    const m = me(), text = f.text.value.trim(), pid = f.dataset.vdPledge, P = PLG(), len = P.pledgeLen(text);
    if (!m) { plKeep(pid, f.text.value); toast("로그인하고 다짐을 남기면 쿠폰을 드려요.", "warn"); ROUTE.hash = "#/vod/login?next=" + encodeURIComponent(ROUTE.hash); return Promise.resolve({ ok: false }); }
    if (len < P.PLEDGE.min) { toast("다짐은 " + P.PLEDGE.min + "자 이상 적어 주세요 (지금 " + len + "자)", "warn"); f.text.focus(); return Promise.resolve({ ok: false }); }
    const p = product(pid), want = !!p && plgView(p).give;
    V().pledges.push({ id: DB.uid("vp"), pid, mid: m.id, nick: nickOf(m.id), text: text.slice(0, 500), at: now(), up: 0, upBy: [] });
    // 서버가 없는 시안 화면: 쿠폰도 화면에서 바로 (서버가 있으면 서버만 줘요)
    if (!SRV() && want) { ((V().memberCoupons = V().memberCoupons || {})[m.id] = V().memberCoupons[m.id] || []).push({ id: DB.uid("mc"), cid: P.PLEDGE.id, pid, value: P.PLEDGE.value, at: now(), exp: DB.date.addDays(today(), P.PLEDGE.days), usedAt: null, orderNo: "" }); m.plCps = (m.plCps || []).concat(pid); }
    plKeep(pid, ""); f.reset(); save(); render();
    const done = () => {
      const cp = want && plgView(p).got;
      toast(cp ? "다짐 완료! " + won(P.PLEDGE.value) + " 쿠폰이 들어왔어요" : "다짐을 남겼어요. 끝까지 응원할게요!");
      setTimeout(() => { const s = document.getElementById("vd-s-pledge"); if (s) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 130 }); }, 30);
      return { ok: true, cp };
    };
    if (!SRV() || !want) return Promise.resolve(done());
    return Promise.resolve(DB.remote.flush && DB.remote.flush()).catch(() => {}).then(() => DB.remote.refresh()).catch(() => {}).then(() => { render(); return done(); });
  }
  /* ---------- 회원 탈퇴 (2026-11-24 · 대표님 요청: 카카오로 1초 가입한 회원도 직접 탈퇴) ----------
   *  마이페이지 › 계정 › 회원 탈퇴 (회원 정보 수정 맨 아래 링크도) — 서버 api/vod-auth.js withdraw:
   *  이름 · 이메일 · 휴대폰 · 쿠폰 · 포인트는 바로 지우고 카카오 연결도 끊어요 · 결제 · 환불 기록은 전자상거래법대로 5년 보관 · 같은 이메일 · 카카오로 다시 가입할 수 있어요
   *  (2026-12-16 · 앱 출시) 진도 · 찜 · 후기 · 수강 다짐 · 두잉고 강의실 기록(코칭 질문 · 노트 · AI 조교 대화)도 바로 지워요 · 1:1 문의는 3년 보관 — 공개 안내 /delete-account
   *  예전 화면 · React(ui/store/MyTabs2.jsx Withdraw)가 같은 안내 · 같은 처리(doWithdraw) */
  const WD_WHY = ["원하는 강의가 없어요", "가격이 부담돼요", "강의 · 사이트 이용이 불편해요", "다른 서비스를 이용할게요", "개인정보가 걱정돼요", "기타"];
  const wdDemo = (m) => !!(m && (m.demo || m.id === "vm-demo"));
  const wdPw = (m) => !(m.via === "kakao" && !m.pw); // 카카오로 가입한 계정은 비밀번호가 없어요 (회원 정보 수정의 비밀번호 칸과 같은 기준)
  function wdInfo(m, d) {
    const owned = d.mine.length, cps = d.cpOk.length, pt = Number(m.points) || 0, kk = !!(m.kakaoId || m.via === "kakao");
    // 2026-12-16 (앱 출시 ‘계정 삭제’ 안내 /delete-account 와 같게): 진도 · 찜 · 후기 · 수강 다짐 · 강의실 코칭 질문은 서버가 바로 지워요 (api/vod-auth.js forgetKeys) · 1:1 문의는 3년 보관
    return [["monitorPlay", "수강 중인 강의 " + owned + "개", (owned ? "탈퇴하면 내 강의실 · 강의 영상 · 자료를 더 볼 수 없어요. " : "") + "진도 · 찜 · 후기 · 수강 다짐 · 강의실 코칭 질문 기록도 함께 지워져요."],
      ["coins", "쿠폰 " + cps + "장 · 포인트 " + pt.toLocaleString() + "P", "모두 사라지고, 다시 가입해도 되살릴 수 없어요."],
      ["file", "결제 · 환불 기록 · 1:1 문의", "결제 · 환불 기록은 5년, 1:1 문의는 3년 동안 법에 따라 보관한 뒤 지워요. 이름 · 이메일 · 휴대폰 번호는 바로 지워요."]]
      // 카카오 쪽 ‘연결된 서비스’까지 끊는 건 서버에 카카오 Admin 키(KAKAO_ADMIN_KEY)가 있을 때만이라, 화면은 늘 맞는 말만 (2026-12-16)
      .concat(kk ? [["message", "카카오 로그인", "두고클래스에 저장한 카카오 연결 정보를 지워요."]] : [])
      .concat([["user", "다시 가입", "같은 이메일 · 카카오 계정으로 언제든 새로 가입할 수 있어요. 지금 기록은 이어지지 않아요."]]);
  }
  function wdBody(m, d) {
    const demo = wdDemo(m);
    return '<div class="vd-wd"><div class="vd-wd-hd"><span class="vd-wd-ic">' + icon("userX") + "</span><div><b>DOOGO CLASS를 떠나시나요?</b><small>탈퇴하기 전에 아래 내용을 꼭 확인해 주세요.</small></div></div>" +
      '<ul class="vd-wd-list">' + wdInfo(m, d).map((x) => "<li><i>" + icon(x[0], "sm") + "</i><div><b>" + esc(x[1]) + "</b><small>" + esc(x[2]) + "</small></div></li>").join("") + "</ul>" +
      (d.pending.length ? '<p class="vd-wd-warn">' + icon("alert", "xs") + "입금 대기 중인 주문이 " + d.pending.length + "건 있어요. 이미 입금했다면 탈퇴하기 전에 고객센터로 알려 주세요.</p>" : "") +
      '<p class="vd-wd-note">환불이 필요하면 탈퇴하기 전에 <a href="#/vod/my/orders">주문 · 결제 내역</a>에서 먼저 신청해 주세요. 궁금한 점은 <a href="#/vod/my/help">고객센터</a>로 물어보세요.</p>' +
      '<form class="vd-form vd-wdf" data-vd-wd novalidate><label>떠나는 이유 <small>(선택 · 더 나은 서비스를 만드는 데만 써요)</small><select name="why"><option value="">고르지 않을게요</option>' + WD_WHY.map((w) => "<option>" + esc(w) + "</option>").join("") + "</select></label>" +
        (demo ? "" : wdPw(m) ? "<label>비밀번호 확인" + pwField("pw", "current-password", "지금 비밀번호") + "</label>" : '<p class="vd-muted">카카오로 가입한 계정이라 비밀번호 확인 없이 탈퇴해요.</p>') +
        '<label class="vd-agree"><input type="checkbox" name="ok"' + (demo ? " disabled" : "") + "><span>위 안내를 모두 확인했고, 회원 탈퇴에 동의해요.</span></label>" +
        '<p class="vd-err" id="vd-wd-err" role="alert">' + (demo ? "체험 계정은 탈퇴할 수 없어요." : "") + '</p><div class="vd-acct-f"><button type="submit" class="vd-btn vd-btn-danger"' + (demo ? " disabled" : "") + '>회원 탈퇴</button><a class="vd-btn vd-btn-o" href="#/vod/my/account">취소</a></div></form></div>';
  }
  let wdBusy = false;
  function doWithdraw(f) {
    const m = me(), err = document.getElementById("vd-wd-err"); if (!m || wdBusy) return;
    if (wdDemo(m)) { err.textContent = "체험 계정은 탈퇴할 수 없어요."; return; }
    if (!f.ok.checked) { err.textContent = "안내를 확인하고 동의에 체크해 주세요."; return; }
    if (f.pw && !f.pw.value) { err.textContent = "비밀번호를 적어 주세요."; return; }
    const why = WD_WHY.indexOf(f.why.value) >= 0 ? f.why.value : "", btn = f.querySelector("button[type=submit]");
    const bye = () => { setMe(null); try { DB.session.setStudent(null); } catch (e) { /* 두잉고 로그인은 없어도 돼요 */ } ROUTE.hash = "#/vod"; render(); toast("탈퇴했어요. 그동안 DOOGO CLASS를 이용해 주셔서 고마워요."); };
    if (!SRV()) { // 서버 없이 쓰는 화면: 후기 · 수강 다짐 · 찜 · 진도 · 학습 기록도 같이 지워요 (서버는 vod-auth.js forgetKeys)
      const v = V(); v.reviews = (v.reviews || []).filter((x) => !x || x.mid !== m.id); v.pledges = (v.pledges || []).filter((x) => !x || x.mid !== m.id);
      ["likes", "progress", "studyLog"].forEach((x) => { if (v[x]) delete v[x][m.id]; });
      Object.assign(m, { name: "탈퇴 회원", email: "", phone: "", withdrawnAt: now(), withdrawWhy: why, points: 0 }); save(); bye(); return;
    }
    wdBusy = true; if (btn) btn.disabled = true; err.textContent = "";
    Promise.resolve(DB.remote.flush && DB.remote.flush()).catch(() => {}).then(() => authApi("withdraw", { pw: f.pw ? f.pw.value : "", why })).then((r) => {
      wdBusy = false;
      if (!r || !r.ok) { if (btn) btn.disabled = false; err.textContent = (r && r.message) || "탈퇴하지 못했어요. 잠시 뒤 다시 해 주세요."; return; }
      Promise.resolve(DB.remote.logout && DB.remote.logout("all")).catch(() => {}).then(() => DB.remote.refresh()).catch(() => {}).then(bye);
    }, () => { wdBusy = false; if (btn) btn.disabled = false; err.textContent = "서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요."; });
  }
  function doAcct(f) {
    const m = me(), err = document.getElementById("vd-acct-err"); if (!m) return;
    if (!f.name.value.trim()) { err.textContent = "이름을 적어 주세요."; return; }
    if (SRV() && f.pw1 && f.pw1.value) {
      if (!pwOk(f.pw1.value)) { err.textContent = "새 비밀번호는 영문과 숫자를 섞어 8자 이상으로 정해 주세요."; return; }
      authApi("pw", { pw0: f.pw0.value, pw1: f.pw1.value }).then((r) => { if (!r || !r.ok) { err.textContent = (r && r.message) || "비밀번호를 바꾸지 못했어요."; return; } f.pw0.value = ""; f.pw1.value = ""; toast("비밀번호를 바꿨어요."); });
    } else if (f.pw1 && f.pw1.value) { if (f.pw0.value !== m.pw) { err.textContent = "지금 비밀번호가 맞지 않아요."; return; } if (!pwOk(f.pw1.value)) { err.textContent = "새 비밀번호는 영문과 숫자를 섞어 8자 이상으로 정해 주세요."; return; } m.pw = f.pw1.value; }
    const ph = f.phone.value.trim().replace(/\s/g, "");
    if (ph && !/^01[016789]-?\d{3,4}-?\d{4}$/.test(ph)) { err.textContent = "휴대폰 번호를 010-0000-0000 형식으로 적어 주세요."; return; }
    m.name = f.name.value.trim(); m.phone = ph; setConsent(m, f); save(); render(); toast("회원 정보를 저장했어요.");
  }
  /** 두잉고 강의실(VOD 버전)에서 쓰는 강의장 기능: 같은 진도 기록을 쓰므로 DOOGO CLASS 마이페이지 · 환불 계산과 진도가 맞아요 */
  function markDone(mid, pid, lid) { if (!mid || !owns(mid, pid)) return false; const pr = prog(mid, pid); pr.done[lid] = true; pr.last = lid; pr.seen = pr.seen || {}; if (!pr.seen[lid]) pr.seen[lid] = now(); logStudy(mid); save(); srvTrack(pid, lid, "done"); return true; }
  function markLast(mid, pid, lid) { if (!mid || !owns(mid, pid)) return; const pr = prog(mid, pid); pr.seen = pr.seen || {}; const fresh = !pr.seen[lid]; if (fresh) { pr.seen[lid] = now(); srvTrack(pid, lid, "seen"); } if (pr.last !== lid || fresh) { pr.last = lid; logStudy(mid); save(); } }
  Object.assign(window.VOD, { REP_CAT, repHref, repOf, WD_WHY, wdDemo, wdPw, wdInfo, doWithdraw, bookSignupCp, couponOff, isBook, BOOK_MAX, shipFeeOf, shipSet, SHIP_DEF, CARRIERS, trackUrl, SHIP_ST, shipStOf, shipDoneAt, stockLeft, CLAIM_K, claimOf, claimTxt, claimFee, MOON_BOOK, RF_DEF, rfSet, usedOf, markMat, instantOf, startGate, rfCard, rfNowNote, rfDoneMsg, gateHtml, rfApply, rfCancel, refundTbl, consentOf, CH3, chOn, HELP_FAQ_DEF, helpFaq, issueCoupon, addPoint, replayOk, isFreeEv, funnelOf, funnelTo, ebOf, tierOf, tierRows, tiersOf, plansAt, ebName, tierCls, tierSum, tierView, tierLive, tierCdHtml, tierLeft, tierEnd, tierSeatTxt, tierSeatPct, tierSold, coEbOff, impSrcTxt, impN, coMo, gatedBy, basePrice, evEnd, eventPast, ebDayTxt, detailImgsOf, detailModeOf, insRate, rateOf, adSplitOf, adOf, shareOf, bizOn, bizShow, BIZ_DEF, teacherList, teachHome, catTabs, CAT_ALL, ALL_LEAD, allTabItems, hcatMore, hcatNum, allPageN, hcatCut, hcatRow, railShowable, RAIL_DEF, homeRails, homeBlocks, railAuto,railItems, viaOf, shareFor, chOf, CH_TXT, insAmt, supplyOf, baseOf, lSec, lLen, lLenKo, fullSec, partLen, shSet, SH_DEF, launchOn, seedTiles, tileImg, imgAttr, hydrate, liveBanners, banLive, cmtOf, matPut, matOpen, markDone, markLast, videoHtml, fileList, chapOf, plansOf, defPlan, coachOf, teaOf, extendOf, extendPct, addonShare, accessEnd, daysLeft, canExtend, canRebuy, rebuyOf, rebuySet, rbPrice, plansFor, planFor, planLabel, freshOf, freshTag, freshCnt, updsOf, lastUpd, ymTxt, FRESH_DAYS, hadCourse, coachPasses, coachLeft, useCoach, giveBackCoach, teasOf, teaWhen, teaStTxt, TEA_MODE, TEA_ST, KIND, kindOf, isAccess, optTxt, icx, PLAN_DAYS, r1k });
  // 파일 크기 한도: 정식 서버는 3MB (Vercel 요청 한도), 시안은 20MB
  Object.defineProperty(window.VOD, "MAT_MAX", { get: () => (SRV() ? SRV_MAT_MAX : MAT_MAX), configurable: true });
  // 주소(경로)가 바뀌면 언제나 맨 위에서 시작 — 같은 화면 안에서 ?정렬 · 탭만 바뀔 때는 보던 자리 그대로
  const pathOf = () => ROUTE.hash.split("?")[0];
  pgDone = () => { render(); };
  // 마이페이지 안에서 메뉴(회원 정보 수정 → 기기 관리 → 고객센터 …)만 바꿀 때는 맨 위로 올리지 않아요:
  // 메뉴 줄은 보던 자리 · 가로 위치 그대로 두고, 새 내용이 화면 위로 지나가 있으면 메뉴 바로 아래부터 보이게
  const isMy = (p) => /^#\/vod\/my(\/|$)/.test(p || "");
  function myKeep() { const nav = root.querySelector(".vd-my-nav"); return nav ? { y: window.scrollY, left: nav.scrollLeft } : null; }
  function myRestore(k) {
    const nav = root.querySelector(".vd-my-nav"), main = root.querySelector(".vd-my-main"); if (!nav || !main) { toTop(); return; }
    window.scrollTo(0, k.y); nav.scrollLeft = k.left;
    const strip = nav.scrollWidth > nav.clientWidth + 1, on = nav.querySelector("a.on");
    if (strip && on) { const nr = nav.getBoundingClientRect(), or = on.getBoundingClientRect(); if (or.left < nr.left + 16) nav.scrollLeft -= nr.left + 16 - or.left; else if (or.right > nr.right - 16) nav.scrollLeft += or.right - nr.right + 16; }
    const top = root.querySelector(".vd-top"), hb = top ? Math.max(0, top.getBoundingClientRect().bottom) : 0;
    const want = (strip ? Math.max(hb, nav.getBoundingClientRect().bottom) : hb) + 12, at = main.getBoundingClientRect().top;
    if (at < want) window.scrollTo(0, Math.max(0, window.scrollY + at - want));
  }
  // 마이페이지에 처음 들어오면(다른 화면 · 계정 메뉴에서) 고른 메뉴가 휴대폰 메뉴 줄 안에 보이게 가운데로
  function myNavFocus() { const n = root.querySelector(".vd-my-nav"), on = n && n.querySelector("a.on"); if (!on || n.scrollWidth <= n.clientWidth + 1) return; n.scrollLeft = Math.max(0, on.offsetLeft - (n.clientWidth - on.offsetWidth) / 2); }
  // 약관 탭 줄이 휴대폰 폭을 넘으면 지금 탭이 보이게 가운데로 (2026-12-16 · 4번째 ‘계정 삭제’ 탭이 오른쪽 밖에 숨던 것) — React LegalPage.jsx 도 같게
  function lgTabFocus() { const n = root.querySelector(".vd-lg-tabs"), on = n && n.querySelector("a.on"); if (!on || n.scrollWidth <= n.clientWidth + 1) return; const nr = n.getBoundingClientRect(), or = on.getBoundingClientRect(); if (or.left < nr.left || or.right > nr.right) n.scrollLeft += or.left - nr.left - (nr.width - or.width) / 2; }
  // React 화면(ui/store/…)이 쓰는 계산 · 데이터 — 화면 그리기는 React 가 해요 (Next.js 전환 4-4 · 화면을 다 옮기면 공용 모듈로)
  Object.assign(window.VOD, { applyMeta, seoOf, pageNotFound, nfNow, me, myData,MYNAV, MYT, BADGES, myTopics, setTopics, streakOf, myCoupons, DOWK, today, now, liked, likersOf, saleEndOf, y365, aboutTxt, placeShort, shipFeeTxt, fmtLive, fmtOpen, cardInfo, xcardInfo, NAV, opsKk, cats, listed, sortList, mgKind, MG_KINDS, MG_IMG, tileImg, drawerSecs, heroOf, heroPh, heroWire, heroSnd, heroPause, heroToggle, tStart, bestOf, rvPlN, likeNum, STORE_TITLE, STORE_TAG, LOGO_TAG, LOGO_TAG_BOX, SITE_NAME, BRAND, JOIN, headView, openTag, slideOpen, OPEN_DAYS, hiParts, pcPerks, askRow, cmtHtml, plgView, plPct, plHint, plKeep, SW_KEY, ss, ls, KEY_TOPIC, devTopics, isMyPath: isMy, likeFlip, topicFlip, logoutAll, legalDoc, LEGAL_TABS, acctCounts: (m) => ({ d: myData(m), cps: myCoupons(m.id).filter((x) => x.st === "ok").length }), likeTxt, crPhoto: phOf, liveBanners, avOf: (nick) => ({ c: AV_C[hash(String(nick)) % AV_C.length], t: String(nick).split(" ").pop().slice(0, 1) }), lSec, shipStOf, claimOf, SHIP_ST, CHIP, ownOrder, download, stars, doCoupon, doInquiry, doAcct, kakaoLink, kakaoUnlink, kakaoPic, kakaoPicOff, kpicOn, avPic, myDevices, devId, DEV_MAX,
    // React 화면이 처음 그리기 전에 한 번: 예전 VodApp.mount 와 같은 일 (결제 · 로그인 설정 받기 → 카카오 · 결제에서 돌아온 것 처리 · 봇 막기)
    //  — 설정(CFG)을 받기 전에는 쿠폰 받기 · 결제가 서버를 거치지 않는 시안 방식으로 처리돼요 (4-4 시험에서 찾음 · 11/4 마스터 환불 버그와 같은 종류)
    reactBoot: () => loadCfg().then(() => { kkReturn(); pgReturn(); tsMount(); }),
    // 주문 · 결제 · 배송 메뉴 (4-4)
    rfBtnsInfo: (o) => ({ q: instantOf(o), bk: !!o.ship, st: o.ship ? shipStOf(o) : "", c: o.ship ? claimOf(o) : null }), ordCancelDo, ordCancel0Do, rfUndoDo, rfNowInfo, doRfReq, doShipEdit, rcptHtml, refundHtml, shipFields, acctFields, shipClaimBox, fmtDue, dueOf, fmtDT, formChange, addrFind,
    // 로그인 · 가입 · 두잉고 강의실 고르기 (4-4)
    authReady, doAuth, doDgLogin, kakaoStart, dgList, dgCard,
    // 테스트 계정 (2027-01-01): 결제 없이 모든 VOD · 전자책 보기 — 두잉고 대신 스토어 강의 화면 · 후기 · 코칭권 · TEA TIME 막기
    isTester, testerHas, testOnly, dgGo, TEST_NOTE,
    // 주문 · 결제 (4-4)
    psel: (id) => PSEL[id] || {}, coCalc, coPaint, couponsFor, payOpts, payFirst, payOffSet: () => PRC().payOffSet(), PAY_OPT, PAY_ORD, paySub, payNote, PAY_BD, VD_TABS, bankOpen, bankBox, shipBox, planRow, doPay,
    // VOD 강의실 · 전자책 · 입장 안내 (4-4)
    logStudy, eventTime, cdTxt, vimeoSrc,
    // 스토어 공개 화면
    legalBody, teachersView, teacherView, tcView, tqNorm, tprofOf, tpDef, tpLines, maskName, tpVid, tpShare, tpPop, TP_SHOW, TP_NOTE, TP_SRC, TP_MAX,aboutView, AB_SLIDES, AB_LEARN, partnersView, familyView, pfTabOf, PF_FAMILY, PT_DECK_TX, ptDoneMailTx,
    // 스토어 홈: 배너 몇 번째 · 자동 넘김 멈춤 · 분야 탭 (다시 그려도 · 다른 화면에 다녀와도 남아요 — 예전 화면과 같은 값) · 학습 시스템 그림 · 카테고리 아이콘
    homeUi: (o) => { if (o && o.slide !== undefined) ui.slide = o.slide; if (o && o.paused !== undefined) ui.paused = o.paused; if (o && o.hcat !== undefined) ui.hcat = o.hcat; return { slide: ui.slide || 0, paused: !!ui.paused, hcat: ui.hcat || "" }; },
    SYS, tileBiz,
    // 그림 주소: 미리보기(파일)에서 이 기기에 넣어 둔 그림(idb:)은 빈 그림 → hydrate 가 채워요 (예전 imgAttr 과 같음)
    imgSrcOf: (u) => (/^idb:/.test(u || "") ? (IMGC[u] ? { v: IMGC[u] } : { v: PX, idb: u }) : { v: u || "" }),
    // 그리기 전에: 무료 LIVE 일정(두잉고 무료강의 페이지)을 스토어 클래스에 맞춰요 — 예전 render() 가 그릴 때마다 하던 일
    syncFreeLive,
    // 클래스 상세
    productView, buyView, planView, fbarView, ownView, cpView, cpGet, plUp, plDel, doReview, doPledge, tHref, pselSet: (id, o) => { PSEL[id] = o; },
    bannerArt, pvThumb, crdStats, flNote, badgesOf, ctaOf, freshBand, freshCnt, freshOf, freshTag, detailImgsHtml, accOf, previewsOf, chapOf, useNotes, infoRows, refundTable, refundKey, rfSet, periodTxt, normalDays, isLifetime, dlCoupons, hasCp, couponOff, couponCond, durTxt, durSuf, HERO_MS, HERO_ART, heroArtOf, TM_ART, tmKey, tmWhen, tmCta, TM_NOTE, totalMin, TYPE, icx, priceHtml, insShown, nickOf, cdTxt, saleEndOf, rebuySet, plansOf, coachOf, teaOf, extendOf, canExtend, accessEnd, daysLeft, pctDone, TEA_ST, TEA_MODE,
    // 두고 파트너스 지원서
    ptIssues, ptSubmit, ptDraft, ptSaveDraft, ptSecNow, ptSetSec: (n) => ss.set(PT_SEC, String(n)), PT_SECS, PT_FIELDS, PT_CTA, PT_EXP, PT_READY, PT_WHEN, PT_FROM, PT_CTIME, PT_REACH, PT_FILM, PT_PRICE, ptKinds, PT_MS, PT_PH,
    // 2027 강사 공개 모집 지원서 (React RecruitPage.jsx 가 같은 질문 · 확인 · 보내기 · 메일을 써요)
    RC_URL, RC_TITLE, RC_Q, RC_GENDER, RC_AGREE, RC_XFER, RC_NEXT, RC_PERKS, RC_ART, rcDraft, rcSaveDraft, rcIssues, rcSubmit, rcMail, rcMailPayload, rcBirthOk, rcMailOf,
    // 소개 화면: 슬라이드 몇 번째 · 흐르는 줄 멈춤 (다른 화면에 다녀와도 남아요 — 예전 화면과 같은 값)
    abUi: (o) => { if (o && o.slide !== undefined) ui.abSlide = o.slide; if (o && o.paused !== undefined) ui.abPaused = o.paused; return { slide: ui.abSlide || 0, paused: !!ui.abPaused }; }, allView, listView, ALL_TABN, allUrl, SORTS, GSEC, catTree, groupTree, SOON_CAP, homeTiles, TILE_SOON, megaView, megaStart, isGrp, grpOf, grpKey, grpCats, grpPhoto, EXPLORE, JOBS8, JOBS_LEAD, railInfo, railStep, railEnds, dragWire,
    // 강사진 검색어 · 분야 (다시 그려도 · 다른 화면에 다녀와도 남아요 — 예전 화면과 같은 값)
    tpg: (q, c) => { if (q !== undefined) tpgQ = q; if (c !== undefined) tpgC = c; return { q: tpgQ, c: tpgC }; } });
  /** 결제 설정(vod-config)이 화면을 그린 뒤에 오면 결제 화면을 다시 그려요 — 결제 수단 목록이 설정(토스 키 · 결제수단)에 따라 달라서
   *  (새로 고침 · 카카오 로그인에서 돌아온 바로 그때 ‘PG 심사 중’만 보이던 것 · 2026-11-11) — 목록이 같으면 그대로 (적던 칸을 지우지 않아요) */
  function payReflow() {
    const f = root.querySelector("form[data-vd-pay]"), box = f && f.querySelector("[data-co-pay]"); if (!box) return;
    const have = Array.from(box.querySelectorAll("input[name=method]")).map((x) => x.value + (x.disabled ? "!" : "")).join(), want = payOpts(product(f.dataset.vdPay)).map((z) => z[0] + (z[3] ? "!" : "")).join();
    if (have !== want) render();
  }
  window.VodApp = { mount() { loadCfg().then(() => { kkReturn(); pgReturn(); tsMount(); payReflow(); kpicReflow(); }); root.innerHTML = ""; ui.anim = true; ui.path = pathOf(); render(); if (ui.booted) toTop(); else window.scrollTo(0, 0); ui.booted = true; if (isMy(ui.path)) myNavFocus(); lgTabFocus(); }, render() { const p = pathOf(), moved = p !== ui.path, keep = moved && isMy(p) && isMy(ui.path) ? myKeep() : null; ui.path = p; ui.anim = true; render(); if (keep) myRestore(keep); else { if (moved) toTop(); if (moved && isMy(p)) myNavFocus(); } lgTabFocus(); if (CFG) tsMount(); } };
})();
