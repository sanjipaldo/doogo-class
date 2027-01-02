/* 페이지 미리보기 정보 (Next.js 전환 3단계 · 2026-11) — 카카오톡 공유 · 검색 로봇은 자바스크립트를 돌리지 않아서,
 * 예전에는 어느 주소를 보내도 같은 제목 · 설명 · 사진(index.html)만 보였어요. 이제 서버가 주소마다 그 페이지 정보를 넣어 보내요.
 *   /vod/p/<클래스>   클래스 상세 — 클래스 제목 · 한 줄 소개 · 사진 · 가격(결제와 같은 규칙)
 *   /p/<강사>         강사 소개 — 강의 이름 · 헤드라인 · 강사 사진
 *   /free/<강사>      무료강의 — 강의 제목 · 일시 · 포스터(썸네일)
 *   /                 스토어 홈 — 제목 · 설명은 index.html 그대로, 로봇용 안내 글에 지금 보이는 클래스 목록(상세 주소 링크)
 *   /doinggo          두잉고 소개 — 두잉고 제목 · 설명 · 소개 배너(og-doinggo.jpg) · 대표 주소
 *   /terms · /privacy · /refund  약관 — 화면과 같은 제목 · 대표 주소 · 시행일 · 목차 (바뀌는 표 · 분석 도구 목록은 화면에서만) · /delete-account 계정 삭제 안내는 목차 대신 글 전체
 *   /sitemap.xml      검색 로봇용 주소 목록 — class/sitemap.xml 에 보이는 클래스 · 공개한 강사 소개 · 무료강의 · 분야 · 강사 페이지 주소를 더해요
 *   /vod/c/… · /vod/teachers/… · /vod/about · /vod/partners/… · /vod/recruit · /vod/search · /vod/legal/…  스토어 화면 (리브랜딩 P0 · 2027-01)
 *                     — 화면마다 제목 · 설명 · 대표 주소 · 로봇용 안내 글 (제목 규칙은 화면과 같은 shared/seo.js) · /vod 는 스토어 홈과 같게
 *  · 화면(그리는 것)은 그대로예요 — 들어온 뒤에는 예전과 같은 화면(vod.js · landing.js)이 그려요. 바뀌는 건 <head> 의 미리보기 정보와
 *    자바스크립트를 못 읽는 로봇용 안내 글(.seo-static)뿐이에요.
 *  · 보이지 않는 페이지(판매 중이 아님 · 숨긴 강사 · 비공개 페이지 · 이용 중지 강사)는 예전 index.html 에 ‘검색 제외’(noindex)만 · 오류가 나면 예전 index.html 그대로 보내요.
 *  · 없는 주소(아예 없는 클래스 · 분야 · 강사 · 스토어 주소)는 ‘페이지를 찾을 수 없어요’ 제목 · 검색 제외 · 404 (render 의 세 번째 값 out.status)
 *  · 공유 사진은 JPG · PNG · GIF 만 써요 (카카오톡이 webp 를 못 읽어요) — webp 사진은 빌드 때 만든 JPG(public/og-images.json)로, 없으면 기본 공유 사진.
 *  · 끄기: 환경 변수 DC_SSR_OFF 에 vod-detail · landing · free · store-home · doinggo · legal · sitemap · store-pages · not-found 를 넣고 다시 배포하면
 *    그 주소는 예전처럼 index.html(사이트맵은 class/sitemap.xml) 그대로 (SWITCHES · not-found 는 404 · 검색 제외만 끄기) */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const store = require("./store");
const { pricer } = require("./vodprice");

const ORIGIN = "https://www.doogoclass.com";
const SWITCHES = ["vod-detail", "landing", "free", "store-home", "doinggo", "legal", "sitemap", "store-pages", "not-found"];
const CLASS_DIR = path.join(__dirname, "..", ".."); // class/
const off = (k) => String(process.env.DC_SSR_OFF || "").split(/[\s,]+/).indexOf(k) >= 0;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const flat = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const cut = (s, n) => { const t = flat(s); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t; };
const won = (n) => Number(n || 0).toLocaleString("ko-KR") + "원";
/** 같은 말이 두 번 들어가지 않게 이어 붙여요 (앞 문구에 이미 들어 있는 문구는 빼요) */
const joinUniq = (parts, sep) => parts.map(flat).filter(Boolean).reduce((a, x) => (a.some((y) => y.indexOf(x) >= 0) ? a : a.filter((y) => x.indexOf(y) < 0).concat([x])), []).join(sep);
const TYPE_TXT = { vod: "VOD 클래스", ebook: "전자책", book: "종이책", live: "LIVE 강의", offline: "오프라인 강의" };
const DOW = ["일", "월", "화", "수", "목", "금", "토"];

/* ---------- 공유 사진 ---------- */
let ogMap0 = null;
/** 빌드 때 webp → JPG 로 바꿔 둔 사진 목록 { "assets/…/x.webp": "assets/…/x.og.jpg" } (class/scripts/site.js public) */
function ogMap() {
  if (ogMap0) return ogMap0;
  try { ogMap0 = JSON.parse(fs.readFileSync(path.join(CLASS_DIR, "..", "public", "og-images.json"), "utf8")) || {}; } catch (e) { ogMap0 = {}; }
  return ogMap0;
}
const extOf = (u) => ((/\.([a-z0-9]+)$/i.exec(String(u).split(/[?#]/)[0]) || [])[1] || "").toLowerCase();
const OK_EXT = { jpg: 1, jpeg: 1, png: 1, gif: 1 };
/** 공유 사진 주소 (JPG · PNG · GIF 만): https 주소는 그대로, 사이트 안 파일은 전체 주소로, webp 는 빌드 때 만든 JPG 로 — 못 쓰면 "" (기본 공유 사진) */
function imageOf(u, map) {
  u = String(u || "").trim();
  if (!u || /^(idb|data|blob):/i.test(u)) return "";
  if (/^https:\/\//i.test(u)) return OK_EXT[extOf(u)] ? u : "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.indexOf("//") === 0) return ""; // http: · 다른 주소 형식은 쓰지 않아요
  const rel = u.replace(/^\/+/, ""), clean = rel.split(/[?#]/)[0], m = map || ogMap();
  if (OK_EXT[extOf(clean)]) return ORIGIN + "/" + rel;
  if (extOf(clean) === "webp" && m[clean]) return ORIGIN + "/" + m[clean];
  return "";
}
const firstImg = (list, map) => { for (const u of list) { const x = imageOf(u, map); if (x) return x; } return ""; };

/* ---------- 미리보기 정보 넣기 (모든 페이지 같이) ---------- */
/** index.html 에 { docTitle, title, desc, url, img, ld, body } 를 넣어요 */
function inject(html, o) {
  let out = String(html);
  const set = (re, val) => { out = out.replace(re, (m, a, b) => a + esc(val) + b); };
  set(/(<title>)[^<]*(<\/title>)/, o.docTitle);
  set(/(<meta name="description" content=")[^"]*(")/, o.desc);
  set(/(<link rel="canonical" href=")[^"]*(")/, o.url);
  set(/(<meta property="og:url" content=")[^"]*(")/, o.url);
  set(/(<meta property="og:title" content=")[^"]*(")/, o.title);
  set(/(<meta property="og:description" content=")[^"]*(")/, o.desc);
  set(/(<meta name="twitter:title" content=")[^"]*(")/, o.title);
  set(/(<meta name="twitter:description" content=")[^"]*(")/, o.desc);
  set(/(<meta property="og:image:alt" content=")[^"]*(")/, o.imgAlt || o.title); // 이미지 설명 — 따로 주면 그것(두잉고: 이미지 안 글씨) · 아니면 제목
  if (o.img) {
    set(/(<meta property="og:image" content=")[^"]*(")/, o.img);
    set(/(<meta property="og:image:secure_url" content=")[^"]*(")/, o.img);
    set(/(<meta name="twitter:image" content=")[^"]*(")/, o.img);
    // 크기 · 형식은 기본 공유 사진(1200×630 jpg) 것이라 빼요 (같은 크기 · 형식의 사진이면 그대로 — o.sameSize)
    //  · 형식 · 크기를 아는 사진(클래스 공유 사진 png 1200×630 — o.imgMeta)은 그 값으로 바꿔요 (페이스북이 처음 공유할 때도 바로 그려요)
    if (o.imgMeta) {
      set(/(<meta property="og:image:type" content=")[^"]*(")/, o.imgMeta.type);
      set(/(<meta property="og:image:width" content=")[^"]*(")/, String(o.imgMeta.w));
      set(/(<meta property="og:image:height" content=")[^"]*(")/, String(o.imgMeta.h));
    } else if (!o.sameSize) out = out.replace(/\n\s*<meta property="og:image:(type|width|height)" content="[^"]*" \/>/g, "");
  }
  if (o.ld) {
    const ldTag = '<script type="application/ld+json">' + JSON.stringify(o.ld).replace(/</g, "\\u003c") + "</script>";
    out = out.replace(/(<script type="application\/ld\+json">[\s\S]*?<\/script>)/, (m) => m + "\n  " + ldTag);
  }
  // 자바스크립트를 못 읽는 로봇용 안내 글 (화면이 뜨면 앱이 바로 바꿔요)
  if (o.body) out = out.replace(/(<div class="seo-static">[\s\S]*?)<main>[\s\S]*?<\/main>/, (m, a) => a + "<main>\n" + o.body + "      </main>");
  return out;
}
const li = (xs) => (Array.isArray(xs) && xs.length ? "<ul>" + xs.slice(0, 8).map((x) => "<li>" + esc(flat(x)) + "</li>").join("") + "</ul>" : "");
const para = (s, n) => (flat(s) ? "        <p>" + esc(n ? cut(s, n) : flat(s)) + "</p>\n" : "");
const links = (url, title, more) => '        <p><a href="' + esc(url) + '">' + esc(title) + "</a>" + (more || "") + ' · <a href="' + ORIGIN + '/">두고클래스</a></p>\n';

/* ---------- 클래스 상세 /vod/p/<클래스> ---------- */
/** 스토어에 보이는 클래스인지 (화면 vod.js 와 같은 기준: 판매 중 · 오픈 예정 + 강사 노출을 끈 강사는 showOff 상품만) */
function shown(vod, p) {
  if (!p || !p.id || !p.title || (p.status !== "on" && p.status !== "soon")) return false;
  const insOff = Array.isArray(vod.insOff) ? vod.insOff : [], key = p.iid || (p.creator ? "ext:" + p.creator : "");
  return !!p.showOff || insOff.indexOf(key) < 0;
}
/** 가격 (결제 금액과 같은 규칙 · 한국 시간) → { low, high } | null (무료 · 계산 못 함) */
function priceOf(vod, p, now) {
  try {
    const X = pricer({ products: vod.products || [], settings: vod.settings || {}, biz: vod.biz || {} }, now);
    const ps = X.plansOf(p), list = ps.length ? ps.map((x) => x.sale) : [X.priceOf(p)];
    const low = Math.min.apply(null, list), high = Math.max.apply(null, list);
    return low > 0 ? { low, high } : null;
  } catch (e) { return null; }
}
/** 클래스 공유 사진 (2026-12-01): 마스터가 올린 배너 그림(banner) · 썸네일 사진(thumb)이 JPG · PNG(또는 빌드 때 만든 JPG)면 그 사진,
 *  아니면 상세 첫 화면 배너와 같은 그림을 서버가 그려요 (/og/vod/<클래스>?v=<판> · 1200×630 png · class/api/_lib/ogvod.js · nextlib/og-vod.js)
 *  → { img, meta } (meta: 형식 · 크기를 알 때만) */
function vodImage(vod, p, map, brandPhoto, now) {
  const own = firstImg([p.banner, p.thumb], map);
  if (own) return { img: own, meta: null };
  try {
    const OG = require("./ogvod");
    return { img: ORIGIN + "/og/vod/" + encodeURIComponent(p.id) + "?v=" + OG.ver(OG.view(vod, p, brandPhoto, now)), meta: { type: "image/png", w: 1200, h: 630 } };
  } catch (e) { return { img: firstImg([p.cover], map), meta: null }; }
}
/** index.html + 스토어 데이터(meta.vod) + 클래스 id → 그 클래스 미리보기 정보를 넣은 html (보여 줄 클래스가 아니면 null)
 *  brandPhoto: 강사 브랜드 사진(content:<강사>.brand.photo — 공유 그림에 넣는 강사 사진 · 없으면 클래스의 강사 사진) */
function vodDetail(html, vod, id, now, map, brandPhoto) {
  vod = vod || {};
  const p = (vod.products || []).find((x) => x && x.id === id);
  if (!shown(vod, p)) return null;
  const url = ORIGIN + "/vod/p/" + encodeURIComponent(p.id);
  const title = flat(p.title), who = flat(p.creator || ""), kind = TYPE_TXT[p.type] || TYPE_TXT.vod;
  const desc = SEO.productDesc(p); // 화면(vod.js · React)과 같은 식 (shared/seo.js)
  const vi = vodImage(vod, p, map, brandPhoto, now || Date.now()), img = vi.img, pr = priceOf(vod, p, now || Date.now());
  const ld = { "@context": "https://schema.org", "@type": "Product", name: title, description: desc, url, brand: { "@type": "Brand", name: "두고클래스" }, category: kind };
  if (img) ld.image = img;
  if (who) ld.author = { "@type": "Person", name: who };
  if (pr && p.status === "on") ld.offers = pr.low === pr.high ? { "@type": "Offer", price: pr.low, priceCurrency: "KRW", availability: "https://schema.org/InStock", url } : { "@type": "AggregateOffer", lowPrice: pr.low, highPrice: pr.high, priceCurrency: "KRW", offerCount: 2, url };
  const body = "        <h1>" + esc(title) + "</h1>\n        <p>" + esc(kind) + (who ? " · " + esc(who) : "") + (pr && p.status === "on" ? " · " + esc(pr.low === pr.high ? won(pr.low) : won(pr.low) + "부터") : p.status === "soon" ? " · 오픈 예정" : "") + "</p>\n" +
    para(p.sub) + para(p.pitch, 600) +
    (Array.isArray(p.learn) && p.learn.length ? "        <h2>이 클래스에서 배우는 것</h2>" + li(p.learn) + "\n" : "") + (Array.isArray(p.who) && p.who.length ? "        <h2>이런 분께 추천해요</h2>" + li(p.who) + "\n" : "") +
    links(url, title, ' · <a href="' + ORIGIN + '/vod/c/all">클래스 둘러보기</a>');
  return inject(html, { docTitle: SEO.productTitle(p), title, desc, url, img, imgMeta: vi.meta, ld, body }); // 검색 제목 "<클래스> | <강사> | 두고클래스" — 화면과 같은 shared/seo.js (마스터플랜 9.2) · 카톡 미리보기 제목은 클래스 제목
}

/* ---------- 강사 소개 /p/<강사> · 무료강의 /free/<강사> ---------- */
/** 강사 문서 · 강의 콘텐츠 문서 → 화면 db.js 와 같은 기본값 규칙(shared/data-rules.js landingOf · freeOf) */
function rulesFor(ins, c) { return rulesForAll([ins], { [ins.id]: c }); }
function rulesForAll(insList, contents) {
  const DR = require("../../shared/data-rules");
  const seed = require("./seed").loadSeed();
  const db = { instructors: insList, content: contents };
  return DR.make({ db: () => db, setDb: () => {}, seed: () => seed, save: () => true, remote: () => true, storeGet: (k, fb) => fb, storeSet: () => true });
}
/** "2026-11-17T19:30" (한국 시간 그대로 적힌 값) → "11월 17일 (화) 19:30" */
function whenTxt(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(String(s || ""));
  if (!m) return "";
  const dow = DOW[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()];
  return Number(m[2]) + "월 " + Number(m[3]) + "일 (" + dow + ")" + (m[4] ? " " + m[4] + ":" + m[5] : "");
}
/** 강사 소개 페이지: 공개한 페이지 · 이용 중인 강사만 (화면 landing.js renderPage 와 같은 기준) */
function landingPage(html, ins, c, map) {
  if (!ins || ins.status !== "active" || ins.homeOff || !c || !c.brand) return null; // homeOff(두잉고 소개 목록 OFF): 화면도 방문자에게 ‘준비 중’
  const L = rulesFor(ins, c).landingOf(ins.id);
  if (!L || !L.published) return null;
  const b = c.brand, url = ORIGIN + "/p/" + encodeURIComponent(ins.id), h = L.hero || {}, ab = L.about || {};
  const title = flat(b.courseTitle) + " · " + flat(b.name); // 화면 landing.js 와 같은 제목
  const who = flat(ab.name || b.instructor || ins.displayName || "");
  const desc = cut(joinUniq([h.title, h.sub], " · ") || b.courseTitle, 150) + (who && joinUniq([h.title, h.sub], " ").indexOf(who) < 0 ? " — " + who : "");
  const img = firstImg([h.image, ab.photo, b.photo], map);
  const pts = ((L.points || {}).items || []).map((x) => x && x.title).filter(Boolean);
  const body = "        <h1>" + esc(flat(b.courseTitle)) + "</h1>\n" + para(h.title) + para(h.sub) +
    (who ? "        <h2>" + esc(flat(ab.title || "강사 소개")) + " · " + esc(who) + "</h2>\n" + para(ab.body, 800) : "") +
    (pts.length ? "        <h2>" + esc(flat((L.points || {}).title || "이 강의에서 얻어 가는 것")) + "</h2>" + li(pts) + "\n" : "") +
    links(url, flat(b.courseTitle), ' · <a href="' + ORIGIN + '/doinggo">두잉고</a>');
  return inject(html, { docTitle: title, title, desc, url, img, body });
}
/** 무료강의 페이지: 공개한 페이지 · 이용 중인 강사만 (화면 landing.js renderFree 와 같은 기준) */
function freePage(html, ins, c, map) {
  if (!ins || ins.status !== "active" || ins.homeOff || !c || !c.brand) return null;
  const F = rulesFor(ins, c).freeOf(ins.id);
  if (!F || !F.published) return null;
  const h = F.hero || {}, lv = F.live || {}, url = ORIGIN + "/free/" + encodeURIComponent(ins.id);
  const lines = String(h.title || "").split("\n").map(flat).filter(Boolean), head = lines.join(" ") || flat(c.brand.courseTitle);
  const who = flat(h.instructor || c.brand.instructor || ins.displayName || ""), when = whenTxt(F.liveAt);
  const title = head + " · " + who + " 무료강의"; // 화면 landing.js 와 같은 제목
  const desc = cut(joinUniq([when ? when + " 무료 LIVE" : "", h.sub, lv.summary || lv.desc], " · "), 150);
  const img = firstImg([lv.image, h.image, c.brand.photo], map);
  const ld = { "@context": "https://schema.org", "@type": "Event", name: title, description: desc, url, isAccessibleForFree: true, eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode", location: { "@type": "VirtualLocation", url }, organizer: { "@type": "Organization", name: "두고클래스", url: ORIGIN } };
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(F.liveAt || ""))) ld.startDate = String(F.liveAt).slice(0, 16) + ":00+09:00";
  if (who) ld.performer = { "@type": "Person", name: who };
  if (img) ld.image = img;
  const body = "        <h1>" + esc(head) + "</h1>\n        <p>" + esc(who) + " 무료강의" + (when ? " · " + esc(when) : "") + "</p>\n" + para(h.sub) + para(lv.summary || lv.desc, 600) +
    (Array.isArray(lv.points) && lv.points.length ? "        <h2>이 강의에서 다루는 것</h2>" + li(lv.points) + "\n" : "") +
    links(url, head, ' · <a href="' + ORIGIN + '/p/' + encodeURIComponent(ins.id) + '">강사 소개</a>');
  return inject(html, { docTitle: title, title, desc, url, img, ld, body });
}

/* ---------- 스토어 홈 / ---------- */
/** 스토어 첫 화면: 제목 · 설명 · 사진은 index.html 그대로, 로봇용 안내 글 끝에 지금 보이는 클래스 목록(상세 주소 링크)을 더해요 (보일 클래스가 없으면 null) */
function storeHome(html, vod) {
  vod = vod || {};
  const list = (vod.products || []).filter((p) => shown(vod, p));
  if (!list.length) return null;
  const items = list.slice(0, 80).map((p) => '<li><a href="' + ORIGIN + "/vod/p/" + encodeURIComponent(p.id) + '">' + esc(flat(p.title)) + "</a> · " + esc(TYPE_TXT[p.type] || TYPE_TXT.vod) + (flat(p.creator) ? " · " + esc(flat(p.creator)) : "") + (p.status === "soon" ? " · 오픈 예정" : "") + "</li>").join("");
  let done = false;
  const out = String(html).replace(/(<div class="seo-static">[\s\S]*?)(\n\s*<\/main>)/, (m, a, b) => { done = true; return a + "\n        <h2>지금 만날 수 있는 클래스</h2>\n        <ul>" + items + "</ul>" + b; });
  return done ? out : null;
}

/* ---------- 스토어 화면 (리브랜딩 P0 · 2027-01) — 전체 클래스 · 분야 · 강사진 · 강사 · 소개 · 파트너스 · 지원서 · 강사 모집 · 검색 ----------
 * 제목 · 없는 주소 규칙은 화면과 같은 shared/seo.js · 설명은 화면에 있는 말과 새 방향 문구(‘세상의 모든 직업, 배움이 되다’)로 — 수입 · 취업 약속 없이
 * 없는 분야 · 강사 · 스토어 주소는 404(‘페이지를 찾을 수 없어요’), 클래스가 없는 분야 · 모아 보기 · 검색 화면은 검색에서만 빼요 */
const SEO = require("../../shared/seo");
const DCC = require("../../shared/cats"); // 8개 대분류 (2027-01-02)
const PR = require("../../shared/price");
const STORE_DESC = SEO.DESC; // 설명 글은 화면(vod.js · React)과 같은 shared/seo.js 한 곳에서
const typeKey = (p) => (p && TYPE_TXT[p.type] ? p.type : "vod");
const tkey = (p) => (p ? p.iid || (p.creator ? "ext:" + p.creator : "") : "");
/** 목록에 보이는 클래스인지 — 화면 vod.js 와 같은 기준: 판매 중(soonOk 면 오픈 예정도) · 강사 노출 · 판매 영역(전자책 · LIVE · 무료 …) 켜짐 ·
 *  무료 LIVE 가 끝날 때까지 숨긴 클래스 아님 · 끝난 LIVE 아님 (bizShow · onSale · teacherList) */
function listedOn(vod, p, X, now, soonOk) {
  if (!shown(vod, p) || (p.status === "soon" && !soonOk)) return false;
  if (PR.isEvent(p) && p.status === "on" && X.eventTime(p) > 0 && now > X.evEnd(p)) return false; // 끝난 LIVE · 오프라인 (화면 eventPast)
  const key = PR.isFreeEv(p) ? "flive" : PR.isEvent(p) ? "live" : PR.typeOf(p) === "ebook" || PR.isBook(p) ? "ebook" : p.status !== "soon" && X.basePrice(p) === 0 ? "free" : "";
  if (key && !X.bizOn(key)) return false;
  const fn = X.funnelTo(p);
  return !(fn && fn.phase === "before" && fn.f && fn.f.gate);
}
/** 스토어 데이터 → 분야 · 강사 찾아보기 (화면 cats() · teacherList() · tFromSlug 와 같은 기준) */
function storeCtx(vod, now) {
  vod = vod || {};
  const ps = (vod.products || []).filter((p) => p && p.id);
  // 판매 영역 켜짐 · 무료 LIVE 흐름은 화면과 같은 공용 규칙(shared/price.js) — 스토어 데이터(meta.vod)로 계산해요 (결제 금액 계산은 건드리지 않아요)
  let X = null;
  try {
    const K = PR.KST, M = PR.make({ products: () => ps, settings: () => vod.settings || {}, biz: () => vod.biz || {}, now: () => now, today: () => K.day(now), time: K.time, dayOf: K.day, addDays: K.addDays, endOfDay: K.endOfDay, dgOpen: (p) => !!p.dg });
    X = { bizOn: M.bizOn, basePrice: M.basePrice, funnelTo: M.funnelTo, evEnd: M.evEnd, eventTime: (p) => K.time(p && p.eventAt) || 0 };
  } catch (e) { X = null; }
  const on = (p, soonOk) => (X ? listedOn(vod, p, X, now, soonOk) : shown(vod, p) && (soonOk || p.status === "on"));
  const cats = Array.isArray(vod.cats) ? vod.cats.filter((c) => c && c.key && c.on !== false) : null;
  const catLabel = (k) => { if (!cats) return null; const c = cats.find((x) => x.key === k); return c ? flat(c.label || c.key) : undefined; };
  const teacher = (slug) => {
    let k = String(slug || "");
    if (/^ext:/.test(k) && !ps.some((p) => tkey(p) === k)) { const nm = k.slice(4), p = ps.find((x) => x.iid && x.creator === nm); if (p) k = p.iid; }
    const mine = k ? ps.filter((p) => tkey(p) === k && on(p, true)) : [];
    return mine.length ? { iid: k, name: flat(mine[0].creator) || k, ps: mine } : null;
  };
  // 강사 순서도 화면 teacherList 와 같게: 문대표 → choi → 나머지(클래스 많은 순 → 수강생 많은 순) · 마스터가 첫 화면 강사진에서 고른 순서(picks)가 먼저
  //  (수강생 수는 서버 통계 없이 클래스에 적어 둔 기본 수(base)로만 봐요 — 앞 기준이 같을 때만 쓰는 순서)
  const teachers = () => {
    const seen = []; ps.forEach((p) => { const k = tkey(p); if (k && seen.indexOf(k) < 0 && on(p, true)) seen.push(k); });
    const pri = (t) => { const i = ["moon", "choi"].indexOf(t.iid); return i < 0 ? 9 : i; }, sold = (t) => t.ps.reduce((a, p) => a + (Number(p.base) || 0), 0);
    const list = seen.map(teacher).filter(Boolean).sort((a, b) => pri(a) - pri(b) || b.ps.length - a.ps.length || sold(b) - sold(a));
    const rail = (Array.isArray(vod.homeRails) ? vod.homeRails : []).find((x) => x && x.k === "teach") || {};
    const pk = Array.isArray(rail.picks) ? rail.picks.filter((x) => typeof x === "string" && x) : [];
    return pk.map((k) => list.find((t) => t.iid === k)).filter(Boolean).concat(list.filter((t) => pk.indexOf(t.iid) < 0));
  };
  // 강사: 이름 · 분야(검색 제목 "<이름> — <분야> 전문가") · 한 줄 소개(설명) — 화면 teacherList 와 같은 값 (shared/seo.js teacherField)
  //  · 클래스 목록이 아예 없으면(데이터 없음) 강사를 ‘모름’(null — 이름 없이 검색 제외)으로 — 잘못된 ‘페이지 없음’을 막아요 (화면 seoLook 과 같게)
  // 분야 검색 정보 (2027 메뉴 개편 · shared/seo.js storePage): 마스터가 적은 검색 제목 · 설명 · 보이는 소분류 이름 · 판매 중 클래스 수(0 이면 검색 제외)
  const catMeta = (k) => { const c = cats && cats.find((x) => x.key === k); if (!c) return null; return { seoTitle: flat(c.seoTitle), seoDesc: flat(c.seoDesc), subs: (Array.isArray(c.subs) ? c.subs : []).filter((x) => x && x.label && x.on !== false).map((x) => flat(x.label)), n: ps.filter((p) => p.cat === k && on(p, false)).length }; };
  // 대분류 (2027-01-02 · 8개 대분류 — 화면 vod.js seoLook group 과 같게): 이름 · 보이는 세부 분야 이름 · 판매 중 클래스 수 (0 → 검색 제외 · 사이트맵에서 빼요)
  const grpCats = (g) => (cats || []).filter((c) => DCC.groupKey(c) === g);
  const groupMeta = (g) => { const G = DCC.GROUPS.find((x) => x.key === g); if (!G || !cats) return null; const cs = grpCats(g), keys = cs.map((c) => c.key); return { label: G.label, desc: G.desc, subs: cs.map((c) => flat(c.label || c.key)), keys, n: ps.filter((p) => keys.indexOf(p.cat) >= 0 && on(p, false)).length }; };
  const look = { cat: catLabel, catMeta, group: groupMeta, teacher: ps.length ? (s) => { const t = teacher(s); return t ? { name: t.name, field: SEO.teacherField(t.ps, catLabel), tagline: flat((t.ps.find((p) => p.tagline) || {}).tagline) } : undefined; } : null };
  return { ps, on, cats, catLabel, teacher, teachers, look, groupMeta };
}
const classItem = (p) => '<li><a href="' + ORIGIN + "/vod/p/" + encodeURIComponent(p.id) + '">' + esc(flat(p.title)) + "</a> · " + esc(TYPE_TXT[typeKey(p)]) + (flat(p.creator) ? " · " + esc(flat(p.creator)) : "") + (p.status === "soon" ? " · 오픈 예정" : "") + "</li>";
const classList = (list) => (list.length ? "        <ul>" + list.slice(0, 80).map(classItem).join("") + "</ul>\n" : "");
// 소개 페이지 검색 로봇용 본문 — 화면 소개 문구(2차 점검 권장 문구)와 같은 말 (설명 DESC.about 에 없는 뒷부분)
const ABOUT_BODY = para("세상의 모든 직업, 배움이 되다.") +
  para("궁금했던 직업을 탐색하고, 배우고 싶었던 기술을 익히며, 각자의 속도로 새로운 도전을 시작할 수 있도록 돕습니다.") +
  para("미용·연기·음악·요리·공예부터 비즈니스·마케팅·AI까지, 현장에서 쌓은 경험을 가진 전문가가 가르치고 기초부터 실전 적용까지 단계별로 배워요.") +
  para("누군가의 경험이 당신의 새로운 시작이 되는 곳.");
const STORE_LINKS = '        <p><a href="' + ORIGIN + '/vod/c/all">전체 클래스</a> · <a href="' + ORIGIN + '/vod/teachers">강사진</a> · <a href="' + ORIGIN + '/">두고클래스</a></p>\n';
// 개인 화면 주소 (화면 vod.js SEO_PRIVATE · next.config.js X-Robots-Tag 와 같은 목록)
const PRIVATE_VOD = /^\/vod\/(my|checkout|order|learn|login|signup|dg)(\/|$)/;
/** 대표 주소(canonical) 줄 빼기 — 검색에서 빼는 화면이 첫 화면을 대표 주소로 가리키지 않게 */
const noCanon = (html) => String(html).replace(/\n\s*<link rel="canonical" href="[^"]*"\s*\/?>/, "");
/** 없는 주소: ‘페이지를 찾을 수 없어요’ 제목 · 검색 제외 · 대표 주소 없음 · 404(out.status) · <html data-nf> — 화면(vod.js pageNotFound)도 같은 안내를 그려요 */
function notFound(html, out) {
  if (out) out.status = 404;
  const t = SEO.full(SEO.NF);
  const s = inject(html, { docTitle: t, title: t, desc: STORE_DESC.nf, url: ORIGIN + "/", body: "        <h1>" + esc(SEO.NF) + "</h1>\n" + para(STORE_DESC.nf) + '        <p><a href="' + ORIGIN + '/">두고클래스 홈</a> · <a href="' + ORIGIN + '/vod/c/all">전체 클래스</a></p>\n' });
  return noindex(noCanon(s).replace(/<html(?![^>]*data-nf)/, '<html data-nf="1"'), "noindex, follow");
}
/** 스토어 화면 → 그 화면 미리보기 정보를 넣은 html · 없는 주소면 notFound · 이 규칙의 화면이 아니면 null */
function storePage(html, vod, pathname, now, out) {
  const C = storeCtx(vod, now || Date.now());
  const sp = SEO.storePage(pathname, C.look);
  if (!sp) return null;
  if (sp.nf) return off("not-found") ? html : notFound(html, out);
  const parts = String(pathname).split("/").filter(Boolean), a = parts[1];
  let b = parts[2] || "";
  try { b = decodeURIComponent(b); } catch (e) { /* 그대로 */ }
  const desc = sp.desc; // 제목 · 설명 = 화면과 같은 글 (shared/seo.js) · 아래는 검색 로봇용 본문(목록 · 링크)만 만들어요
  let body = "", idx = sp.idx;
  // 분야 링크는 지금 클래스가 있는 분야만 (없는 분야를 있는 것처럼 보이지 않게)
  const full = C.cats ? C.cats.filter((c) => C.ps.some((x) => x.cat === c.key && C.on(x, false))) : [];
  // keys 를 주면 그 세부 분야만 (대분류 페이지: 그 대분류 안 분야만 — 다른 대분류 분야가 섞이지 않게 · 2027-01-02)
  const catLinks = (keys) => { const fs = keys ? full.filter((c) => keys.indexOf(c.key) >= 0) : full; return fs.length ? "        <p>분야: " + fs.map((c) => '<a href="' + ORIGIN + "/vod/c/" + encodeURIComponent(c.key) + '">' + esc(flat(c.label || c.key)) + "</a>").join(" · ") + "</p>\n" : ""; };
  if (sp.key === "all" && a === "c") body = classList(C.ps.filter((p) => C.on(p, false))) + catLinks();
  else if (sp.key === "cat") { const list = C.ps.filter((p) => p.cat === b && C.on(p, false)); body = classList(list) + catLinks(); if (!list.length) idx = false; }
  else if (sp.key === "group") { const g = C.groupMeta(b) || { keys: [] }, list = C.ps.filter((p) => g.keys.indexOf(p.cat) >= 0 && C.on(p, false)); body = (g.desc ? para(g.desc) : "") + classList(list) + catLinks(g.keys) + '        <p><a href="' + ORIGIN + '/vod/c/jobs">전체 직업 찾아보기</a></p>\n'; if (!list.length) idx = false; }
  else if (sp.key === "jobs") {
    // 8개 대분류 목록 — 클래스가 있는 분야만 링크 · 없는 분야는 이름 + ‘클래스 준비 중’ (없는 것을 있는 것처럼 보이지 않게)
    body = "        <ul>" + DCC.GROUPS.map((G) => { const g = C.groupMeta(G.key); const n = g ? g.n : 0; return "<li>" + (n ? '<a href="' + ORIGIN + "/vod/c/" + G.key + '">' + esc(G.label) + "</a> · 클래스 " + n + "개" : esc(G.label) + " · 클래스 준비 중") + " — " + esc(G.desc) + "</li>"; }).join("") + "</ul>\n";
  }
  else if (sp.key === "teachers") {
    const ts = C.teachers();
    body = ts.length ? "        <ul>" + ts.map((t) => '<li><a href="' + ORIGIN + "/vod/teachers/" + encodeURIComponent(t.iid) + '">' + esc(t.name) + "</a> · 클래스 " + t.ps.length + "개</li>").join("") + "</ul>\n" : "";
  } else if (sp.key === "teacher") { const t = C.teacher(b); if (t) body = classList(t.ps); }
  else if (sp.key === "about") body = ABOUT_BODY;
  const res = inject(html, { docTitle: sp.t, title: sp.t, desc, url: ORIGIN + sp.canon, body: "        <h1>" + esc(sp.name) + "</h1>\n" + para(desc) + body + STORE_LINKS });
  return idx ? res : noindex(res, "noindex, follow");
}

/* ---------- 두잉고 소개 /doinggo ---------- */
// 제목은 화면 home.js 와 같게 · 글은 두잉고 첫 화면(hero) 문구에서 (화면 문구를 크게 바꾸면 여기도 같이)
// 공유 이미지를 다시 만들면(node scripts/og-image.js doinggo) 올려요 — 주소가 바뀌어야 카카오톡 · 페이스북이 예전 이미지 대신 새 이미지를 가져가요
//  · 2026-11-22: 카카오톡 미리보기에서 글씨가 작아 안 보이던 것 → 제목 100 · 보조 문구 44 · 알약 33px 로 크게
const DG_OG_V = "20261122";
// 제목 · 설명 (2026-11-23 · 추천 3가지 중 ① 적용): 공유 이미지에 슬로건 · 요금 알약이 이미 있어서 제목은 강사님 불편(단톡방 · 엑셀 운영)을 바로 짚고,
//  설명은 카카오톡 미리보기에 보이는 앞 40자 안에 할 수 있는 일을 담았어요 (뒷부분은 수강생 무료 · 같은 이용료 — 두잉고 화면 문구 그대로)
const DG = {
  title: "단톡방·엑셀로 하던 강의 운영, 두잉고 하나로",
  desc: "과제 검수·공지·일정·질문 응대까지 강사님 이름으로 된 강의 플랫폼에서 한 번에. 수강생은 무료, 수강생이 늘어도 이용료는 그대로예요.",
  imgAlt: "두잉고 — 강의는 강사님이, 운영은 두잉고가", // 공유 이미지 설명 (이미지 안 글씨 그대로)
  img: ORIGIN + "/assets/home/og-doinggo.jpg?v=" + DG_OG_V, // 1200×630 jpg (기본 공유 사진과 같은 크기 · 형식)
  points: ["강의 운영 — 강의 소개부터 주차별 강의 · 자료 · 공지까지 한곳에서 체계적으로 운영해요.", "수강생 관리 — 수강 승인, 진도, 과제 검수와 피드백까지 수강생을 더 가까이에서 챙겨요.", "AI 학습 지원 — 24시간 AI 조교가 과제 · 서류 · 일정 질문에 바로 답해요."]
};
/* 두잉고 머리 정보 (2026-11-22): 같은 사이트(www.doogoclass.com) 안의 /doinggo 라서 예전엔 아이콘 · 검색어 · 사이트 이름이 두고클래스와 같았어요.
 *  홈 화면 · 북마크 아이콘 = 흰 바탕 두잉고(assets/brand/dg-* · 원본 dg-app-icon.svg · scripts/web-icons.js) · manifest = doinggo.webmanifest ·
 *  아이폰 홈 화면 이름 ‘두잉고’ · 검색어 · og:site_name · 첫 로딩 로고까지 두잉고로. 화면 안에서 주소를 옮길 때는 icons.js siteIcons 가 같은 값으로 바꿔요 */
const DG_ICON_V = "20261122"; // 두잉고 아이콘을 다시 만들면 올려요 (icons.js siteIcons · doinggo.webmanifest 와 같이)
const DG_KEYWORDS = "두잉고, 두잉고 강의 플랫폼, 강의 운영 플랫폼, 온라인 강의 플랫폼, 강사 플랫폼, 기수제 강의, 강의 운영 시스템, 수강생 관리, 과제 검수, 강의 랜딩페이지, 무료강의 전자책, 수강생 케어, AI 조교, 강사센터, 두고클래스";
function dgHead(html) {
  const v = "?v=" + DG_ICON_V;
  return String(html)
    .replace(/(<link rel="icon" href=")\/?assets\/brand\/favicon\.svg[^"]*(")/, "$1/assets/brand/dg-favicon.svg" + v + "$2")
    .replace(/(<link rel="icon" href=")\/?assets\/brand\/favicon\.png[^"]*(")/, "$1/assets/brand/dg-favicon.png" + v + "$2")
    .replace(/(<link rel="apple-touch-icon" href=")\/?assets\/brand\/apple-touch-icon\.png[^"]*(")/, "$1/assets/brand/dg-apple-touch-icon.png" + v + "$2")
    .replace(/(<link rel="manifest" href=")\/?manifest\.webmanifest[^"]*("[^>]*>)/, (m, a, b) => a + "/doinggo.webmanifest" + v + b + '\n  <meta name="apple-mobile-web-app-title" content="두잉고" />\n  <meta name="application-name" content="두잉고" />')
    .replace(/(<meta name="keywords" content=")[^"]*(")/, (m, a, b) => a + esc(DG_KEYWORDS) + b)
    .replace(/(<meta property="og:site_name" content=")[^"]*(")/, "$1두잉고$2")
    .replace(/<img class="boot-logo boot-logo-dc" src="\/?assets\/brand\/doogo-class-word\.svg" alt="DOOGO CLASS" width="156" height="20"/, '<img class="boot-logo boot-logo-dg" src="/assets/brand/doinggo-word.svg" alt="두잉고" width="96" height="36"')
    .replace(/(<div class="seo-static">\s*<header>)[\s\S]*?(<\/header>)/, '$1<a href="' + ORIGIN + '/doinggo"><strong>두잉고</strong> doinggo</a>$2');
}
function doinggoPage(html) {
  const url = ORIGIN + "/doinggo";
  const body = "        <h1>강의는 강사님이, 운영은 두잉고가</h1>\n" + para(DG.desc) + "        <h2>두잉고로 하는 일</h2>" + li(DG.points) + "\n" +
    '        <p><a href="' + url + '">두잉고 소개</a> · <a href="' + ORIGIN + '/login">두잉고 수강생 로그인</a> · <a href="' + ORIGIN + '/center">강사센터</a> · <a href="' + ORIGIN + '/">두고클래스</a></p>\n';
  const ld = { "@context": "https://schema.org", "@type": "WebPage", "@id": url + "#webpage", url, name: DG.title, description: DG.desc, inLanguage: "ko-KR",
    isPartOf: { "@id": ORIGIN + "/#website" }, publisher: { "@id": ORIGIN + "/#org" }, primaryImageOfPage: { "@type": "ImageObject", url: DG.img, width: 1200, height: 630 } };
  return dgHead(inject(html, { docTitle: DG.title, title: DG.title, desc: DG.desc, url, img: DG.img, imgAlt: DG.imgAlt, sameSize: true, ld, body }));
}

/* ---------- 약관 /terms · /privacy · /refund · 계정 삭제 안내 /delete-account ---------- */
const LEGAL = { terms: "이용약관", privacy: "개인정보처리방침", refund: "환불정책", "delete-account": "계정 삭제" }; // 화면 vod.js LEGAL_TABS 와 같은 이름 · 주소
const LEGAL_DESC = {
  terms: "두고클래스(주식회사 두고홀딩스) 이용약관 — 회원 가입, 클래스 구매 · 수강권, 강사 · 두잉고 이용 조건을 안내해요.",
  privacy: "두고클래스(주식회사 두고홀딩스) 개인정보처리방침 — 처리하는 개인정보와 목적, 보유 기간, 위탁, 정보주체의 권리를 안내해요.",
  refund: "두고클래스(주식회사 두고홀딩스) 환불정책 — 7일 청약철회와 상품별 환불 기준, 쿠폰 · 포인트 처리를 안내해요.",
  "delete-account": "두고클래스(DOOGO CLASS · 주식회사 두고홀딩스) 계정 삭제 안내 — 앱 · 웹사이트에서 회원 탈퇴하는 방법, 바로 지우는 데이터와 법에 따라 보관하는 데이터를 안내해요."
};
/** 글 전체 → 로봇용 HTML (계정 삭제 안내 — 자바스크립트 없이 여는 앱 마켓 검토 · 검색 로봇도 삭제 방법을 바로 읽게 · 2026-12-16) */
function legalFull(text) {
  const out = []; let list = null;
  const flush = () => { if (list) { out.push("        <ul>" + list.join("") + "</ul>\n"); list = null; } };
  String(text || "").split("\n").forEach((line) => {
    const t = line.trim();
    if (!t) return flush();
    if (t === "[[탈퇴하기]]") { flush(); out.push('        <p><a href="' + ORIGIN + '/vod/my/withdraw">회원 탈퇴 화면으로 가기 (로그인 필요)</a></p>\n'); return; }
    if (t.indexOf("## ") === 0) { flush(); out.push("        <h2>" + esc(flat(t.slice(3))) + "</h2>\n"); return; }
    if (t.indexOf("- ") === 0) { (list = list || []).push("<li>" + esc(flat(t.slice(2))) + "</li>"); return; }
    flush(); out.push("        <p>" + esc(flat(t)) + "</p>\n");
  });
  flush();
  return out.join("");
}
let legal0 = null;
/** 약관 글(class/legal.js · 화면과 같은 글) — data.js 처럼 글만 담은 파일이라 빈 window 에서 읽어요.
 *  legal.js 는 읽는 날(한국 날짜)에 따라 개정 글로 바뀌어서, 날짜가 바뀌면 다시 읽어요 */
function legalText() {
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  if (legal0 && legal0.day === day) return legal0.L;
  const sb = {}; sb.window = sb;
  vm.runInNewContext(fs.readFileSync(path.join(CLASS_DIR, "legal.js"), "utf8"), sb, { filename: "legal.js", timeout: 2000 });
  legal0 = { day, L: sb.CLASS_LEGAL || {} };
  return legal0.L;
}
/** 약관 페이지: 화면과 같은 제목 · 대표 주소 · 시행일 · 목차 — 마스터 설정으로 바뀌는 환불 표 · 분석 도구 목록은 넣지 않아요 (글이 없으면 null) */
function legalPage(html, k, L) {
  if (!LEGAL[k]) return null;
  const doc = (L || legalText())[k];
  if (!Array.isArray(doc) || !doc[1]) return null;
  const name = LEGAL[k], url = ORIGIN + "/" + k, lines = String(doc[1]).split("\n");
  // 개정 안내 기간에는 글 맨 앞이 개정 안내(공지일 · 새 시행일)예요 — 화면도 이때는 시행일 칸을 비워요
  const m = /^시행일:\s*(.+)$/.exec(flat(lines[0])), notice = !m && /^공지일:/.test(flat(lines[1])) ? "개정 안내 · " + flat(lines[1]) : "";
  const heads = lines.filter((x) => x.indexOf("## ") === 0).map((x) => flat(x.slice(3).replace(/━+/g, ""))).filter(Boolean);
  const title = name + " | 두고클래스 DOOGO CLASS"; // 화면 vod.js 와 같은 제목
  const desc = LEGAL_DESC[k] + (m ? " 시행일 " + flat(m[1]) + "." : notice ? " " + notice : "");
  const body = "        <h1>" + esc(name) + "</h1>\n" + (m ? "        <p>시행일: " + esc(flat(m[1])) + "</p>\n" : "") + para(notice) + para(LEGAL_DESC[k]) +
    (k === "delete-account" ? legalFull(lines.join("\n")) : heads.length ? "        <h2>목차</h2><ul>" + heads.slice(0, 80).map((h) => "<li>" + esc(h) + "</li>").join("") + "</ul>\n" : "") +
    "        <p>" + Object.keys(LEGAL).map((x) => '<a href="' + ORIGIN + "/" + x + '">' + LEGAL[x] + "</a>").join(" · ") + ' · <a href="' + ORIGIN + '/">두고클래스</a></p>\n';
  return inject(html, { docTitle: title, title, desc, url, body });
}

/* ---------- 사이트맵 /sitemap.xml ---------- */
/** 고정 주소 목록(class/sitemap.xml) + 보이는 클래스 · 공개한 강사 소개 · 무료강의 주소 (화면에 보이는 것과 같은 기준) */
function sitemapXml(base, vod, insDocs, contents, now) {
  const urls = [], seen = new Set(String(base).match(/<loc>[^<]*<\/loc>/g) || []);
  const add = (u, freq, pri) => { const loc = "<loc>" + esc(u) + "</loc>"; if (seen.has(loc)) return; seen.add(loc); urls.push("  <url>\n    " + loc + "\n    <changefreq>" + freq + "</changefreq>\n    <priority>" + pri + "</priority>\n  </url>"); };
  vod = vod || {};
  (vod.products || []).filter((p) => shown(vod, p)).forEach((p) => add(ORIGIN + "/vod/p/" + encodeURIComponent(p.id), "weekly", "0.8"));
  // 분야(판매 중인 클래스가 있는 분야만) · 강사 페이지(보이는 클래스가 있는 강사만) — 리브랜딩 P0 · 화면에 보이는 것과 같은 기준
  const C = storeCtx(vod, now || Date.now());
  (C.cats || []).forEach((c) => { if (C.ps.some((p) => p.cat === c.key && C.on(p, false))) add(ORIGIN + "/vod/c/" + encodeURIComponent(c.key), "weekly", "0.6"); });
  // 대분류 (2027-01-02): 전체 직업 찾아보기는 늘 · 대분류는 판매 중인 클래스가 있을 때만
  if (C.cats) { add(ORIGIN + "/vod/c/jobs", "weekly", "0.6"); DCC.GROUPS.forEach((G) => { const g = C.groupMeta(G.key); if (g && g.n) add(ORIGIN + "/vod/c/" + G.key, "weekly", "0.6"); }); }
  C.teachers().forEach((t) => add(ORIGIN + "/vod/teachers/" + encodeURIComponent(t.iid), "weekly", "0.6"));
  const act = (insDocs || []).filter((x) => x && x.id && x.status === "active" && !x.homeOff && /^[a-z0-9_-]{1,40}$/i.test(x.id) && contents && contents[x.id] && contents[x.id].brand); // homeOff 강사의 소개 · 무료강의 주소는 빼요
  if (act.length) {
    const X = rulesForAll(act, contents);
    act.forEach((x) => { const L = X.landingOf(x.id); if (L && L.published) add(ORIGIN + "/p/" + encodeURIComponent(x.id), "weekly", "0.7"); });
    act.forEach((x) => { const F = X.freeOf(x.id); if (F && F.published) add(ORIGIN + "/free/" + encodeURIComponent(x.id), "weekly", "0.7"); });
  }
  return urls.length ? String(base).replace(/\s*<\/urlset>\s*$/, "\n" + urls.join("\n") + "\n</urlset>\n") : String(base);
}
/** 고정 주소 목록 (class/sitemap.xml — 로컬 개발 서버 · 오류 · 끄기 때도 이것) */
const sitemapBase = () => fs.readFileSync(path.join(CLASS_DIR, "sitemap.xml"), "utf8");
async function sitemap() {
  const base = sitemapBase();
  if (off("sitemap")) return base;
  try {
    const meta = ((await store.getDoc("meta")) || {}).v || {};
    const rows = await store.listDocs({ prefixes: ["ins:%", "content:%"] });
    const ins = [], contents = {};
    rows.forEach((r) => { if (!r || !r.v) return; if (r.k.indexOf("ins:") === 0) ins.push(r.v); else contents[r.k.slice(8)] = r.v; });
    return sitemapXml(base, meta.vod, ins, contents);
  } catch (e) {
    console.error("[sitemap]", e && e.message);
    return base;
  }
}

/* ---------- 검색에서 빼는 공개 화면 ---------- */
// 패밀리(/vod/family · 온드미디어팀 · 두잉고 세일즈팀)는 수강생도 보는 스토어에서 숨긴 화면이라 주소를 아는 사람만 — 검색 · 사이트맵에서 빼요 (2026-11-15)
const HIDDEN = /^\/vod\/family\/?$/;
function noindex(html, content) {
  const tag = '<meta name="robots" content="' + (content || "noindex, nofollow") + '" />'; // 모아 보기 · 검색 · 없는 주소는 "noindex, follow" (클래스 링크는 따라가게)
  const s = String(html);
  return /<meta name="robots" content="[^"]*"\s*\/?>/.test(s) ? s.replace(/<meta name="robots" content="[^"]*"\s*\/?>/, tag) : s.replace("</head>", "  " + tag + "\n</head>");
}

/** 주소 → 미리보기 정보를 넣은 html (해당 없음 · 꺼짐 · 오류면 받은 html 그대로) */
/** 클래스의 강사 브랜드 사진 (content:<강사>.brand.photo — 화면 insPhoto 와 같은 사진 · 공유 그림에 써요) · 못 읽으면 "" */
async function brandPhotoOf(vod, id) {
  try {
    const p = ((vod && vod.products) || []).find((x) => x && x.id === id);
    if (!p || !/^[a-z0-9_-]{1,40}$/i.test(String(p.iid || ""))) return "";
    const c = ((await store.getDoc("content:" + p.iid)) || {}).v || {};
    return String((c.brand && c.brand.photo) || "");
  } catch (e) { return ""; }
}
/** 클래스 공유 그림에 들어갈 값 (/og/vod/<클래스> — nextlib/og-vod.js) → { view, ver } · 보여 줄 클래스가 아니면 null */
async function vodOg(id) {
  const meta = ((await store.getDoc("meta")) || {}).v || {}, vod = meta.vod || {};
  const p = (vod.products || []).find((x) => x && x.id === id);
  if (!shown(vod, p)) return null;
  const OG = require("./ogvod"), view = OG.view(vod, p, await brandPhotoOf(vod, id), Date.now());
  return { view, ver: OG.ver(view) };
}
/** 주소 → 그 페이지 미리보기 정보를 넣은 html (규칙이 없는 주소 · 오류면 html 그대로)
 *  out (선택): { status } — 없는 주소(아예 없는 클래스 · 분야 · 강사 · 스토어 주소)면 404 를 적어요 (nextlib/page-route.js 가 응답 상태로 써요) */
async function render(pathname, html, out) {
  try {
    const p = String(pathname || "");
    if (HIDDEN.test(p)) return noindex(noCanon(html)); // 패밀리: 검색 제외 · 대표 주소(첫 화면)도 빼요 (2027-01 · 개인 화면과 같게)
    // 스토어 홈 · 두잉고 소개 · 약관 (끝 빗금 하나는 같은 주소로)
    const one = /^\/(doinggo|terms|privacy|refund|delete-account)?\/?$/.exec(p);
    if (one) {
      const k = one[1] || "";
      if (!k) {
        if (off("store-home")) return html;
        const meta = ((await store.getDoc("meta")) || {}).v || {};
        return storeHome(html, meta.vod) || html;
      }
      if (k === "doinggo") return off("doinggo") ? html : doinggoPage(html) || html;
      return off("legal") ? html : legalPage(html, k) || html;
    }
    // 스토어 예전 주소: /vod = 스토어 홈(대표 주소 /) · /vod/legal/<탭> = 약관(대표 주소 /<탭> · 모르는 탭은 화면처럼 이용약관)
    if (/^\/vod\/?$/.test(p)) {
      if (off("store-pages") || off("store-home")) return html;
      const meta = ((await store.getDoc("meta")) || {}).v || {};
      return storeHome(html, meta.vod) || html;
    }
    const lg = /^\/vod\/legal(?:\/([^/?#]*))?(?:\/[^?#]*)?$/.exec(p);
    if (lg) return off("store-pages") || off("legal") ? html : legalPage(html, LEGAL[lg[1]] ? lg[1] : "terms") || html;
    // 스토어 화면 (전체 클래스 · 분야 · 강사진 · 강사 · 소개 · 파트너스 · 지원서 · 강사 모집 · 검색) · 없는 스토어 주소
    if (/^\/vod\//.test(p) && !/^\/vod\/p\//.test(p)) {
      if (off("store-pages")) return html;
      // 개인 화면(마이페이지 · 결제 · 주문 · 강의실 · 로그인 · 가입 · 두잉고 연결)은 검색에서 빼고 대표 주소(첫 화면)도 빼요 — 데이터는 읽지 않아요
      if (PRIVATE_VOD.test(p)) return noindex(noCanon(html), "noindex, nofollow");
      const meta = ((await store.getDoc("meta")) || {}).v || {};
      return storePage(html, meta.vod, p, Date.now(), out) || html;
    }
    const m = /^\/(vod\/p|p|free)\/([^/?#]+)\/?$/.exec(p);
    if (!m) return html;
    const kind = m[1] === "vod/p" ? "vod-detail" : m[1] === "p" ? "landing" : "free";
    if (off(kind)) return html;
    const id = decodeURIComponent(m[2]);
    if (kind === "vod-detail") {
      const meta = ((await store.getDoc("meta")) || {}).v || {}, vod = meta.vod || {};
      const r = vodDetail(html, vod, id, Date.now(), undefined, await brandPhotoOf(vod, id));
      if (r) return r;
      if (off("not-found")) return html;
      // 판매 중이 아님 · 숨긴 강사 → 화면은 그대로 열되 검색에서만 빼요(대표 주소도 빼요 — 첫 화면을 가리키지 않게) · 아예 없는 클래스 → ‘페이지를 찾을 수 없어요’(404)
      const ps = Array.isArray(vod.products) ? vod.products : null;
      return ps && !ps.some((x) => x && x.id === id) ? notFound(html, out) : noindex(noCanon(html));
    }
    if (!/^[a-z0-9_-]{1,40}$/i.test(id)) return html;
    const d = await store.getDocs(["ins:" + id, "content:" + id]);
    const ins = (d["ins:" + id] || {}).v, c = (d["content:" + id] || {}).v;
    // 비공개 · 이용 중지 · 없는 강사 소개 → 검색에서만 빼요 · 대표 주소(첫 화면)도 빼요 (화면이 안내해요)
    return (kind === "landing" ? landingPage(html, ins, c) : freePage(html, ins, c)) || (off("not-found") ? html : noindex(noCanon(html)));
  } catch (e) {
    console.error("[pagemeta]", pathname, e && e.message);
    return html;
  }
}
module.exports = { render, notFound, storePage, storeCtx, STORE_DESC, noindex, HIDDEN, vodDetail, vodImage, brandPhotoOf, vodOg, landingPage, freePage, storeHome, doinggoPage, dgHead, DG_ICON_V, DG_KEYWORDS, legalPage, legalText, sitemap, sitemapXml, sitemapBase, shown, imageOf, whenTxt, joinUniq, SWITCHES, LEGAL, ORIGIN };
