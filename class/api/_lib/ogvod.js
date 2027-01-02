/* 클래스 공유 사진 (2026-12-01 · 대표님 요청) — 카카오톡 · 페이스북에 /vod/p/<클래스> 를 보내면
 *  예전엔 사이트 공통 사진(og-doogoclass.jpg)이 나갔어요 → 이제 그 클래스 상세 첫 화면 배너와 같은 그림(1200×630)이 나가요.
 *  · 그림 내용은 화면 vod.js bannerArt 와 같은 규칙: 바탕 · 포인트 색(color) · 라벨(VOD클래스 · 6개월 · 12개월 수강권 …) · 강조 띠(hook) ·
 *    큰 제목(thumbText 또는 제목을 두 줄로 · 마지막 줄 포인트 색) · 한 줄 소개(tagline) + 강사 이름 · 강사 누끼 사진(또는 종이책 표지)
 *  · 그리는 곳: Next.js 주소 /og/vod/<클래스>?v=<판> (nextlib/og-vod.js · app/og/vod/[id]/route.js) — 여기는 ‘무엇을 그릴지’만 정해요
 *  · 판(v): 그림에 들어가는 값이 바뀌면 바뀌어요 — 주소가 바뀌어야 카카오톡이 예전 그림 대신 새 그림을 가져가요 */
"use strict";
const crypto = require("crypto");
const { pricer } = require("./vodprice");

const OG_V = "2"; // 그림 모양(nextlib/og-vod.js)을 바꾸면 올려요 — 모든 클래스 공유 사진 주소가 새로 바뀌어요
// 2: 2026-12-09 루덴스 사진(assets/home/ludens-profile.webp)을 같은 파일 이름으로 고화질 새 사진으로 바꿔서 — 예전 공유 사진이 캐시에 남지 않게
const ACC = ["#d4f53c", "#19e3a1", "#ff2d87", "#ff9f1a", "#3fb6ff", "#ff3b3b"]; // 화면 vod.js ACC 와 같아요
// 화면 vod.js CATS 와 같은 이름 (마스터가 분야를 바꿨으면 meta.vod.cats 이름을 먼저 써요)
const CATS = (() => { const o = {}; require("../../shared/cats.js").CATS.forEach((c) => { o[c.key] = c.label; }); return o; })(); // 2027 메뉴 개편: 분야 12개 + 꺼진 커리어 (shared/cats.js)
// 강사 문서가 없는 외부 강사 사진 (화면 vod.js EXT_PH 와 같아요)
const EXT_PH = { "시바쌤": "assets/home/shiba-profile.webp", "시바": "assets/home/shiba-profile.webp", "셀러훈": "assets/home/shiba-profile.webp" };
const TYPE_LB = { ebook: "전자책", book: "종이책", live: "LIVE 클래스", offline: "오프라인 클래스" };
const DOW = ["일", "월", "화", "수", "목", "금", "토"];
const won = (n) => Number(n || 0).toLocaleString("ko-KR") + "원";
const str = (s) => String(s == null ? "" : s).trim();

/** 두 줄로 나누기 (화면 vod.js twoLines 와 같아요) */
function twoLines(s) {
  s = str(s); if (/\n/.test(s)) return s.split(/\n/).slice(0, 2).join("\n");
  if (s.length <= 9) return s; const w = s.split(" "); let a = "", b = "";
  w.forEach((x) => { if (!b && (a + " " + x).trim().length <= Math.ceil(s.length / 2) + 2) a = (a + " " + x).trim(); else b = (b + " " + x).trim(); });
  return a + (b ? "\n" + b : "");
}
const monthsTxt = (d) => (d % 365 === 0 ? (d / 365 * 12) + "개월" : d % 30 === 0 ? (d / 30) + "개월" : d + "일");
/** 날짜 · 시각 (화면 fmtEvent 의 짧은 모양 · 한국 시간) — "12.5(금) 20:00" */
function fmtEvent(v) {
  const t = Date.parse(v && !/[zZ]|[+-]\d\d:?\d\d$/.test(String(v)) ? String(v) + "+09:00" : v);
  if (!isFinite(t)) return "";
  const d = new Date(t + 9 * 3600e3);
  return (d.getUTCMonth() + 1) + "." + d.getUTCDate() + "(" + DOW[d.getUTCDay()] + ") " + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0");
}
const okColor = (c, d) => (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(str(c)) ? str(c) : d);

/** 그림에 들어갈 값 — vod: meta.vod · p: 클래스 · brandPhoto: 강사 브랜드 사진(content:<강사>.brand.photo) */
function view(vod, p, brandPhoto, now) {
  vod = vod || {};
  const X = pricer({ products: vod.products || [], settings: vod.settings || {}, biz: vod.biz || {} }, now || Date.now());
  const t = X.typeOf(p), c = Array.isArray(p.color) ? p.color : [];
  const free = (() => { try { return X.priceOf(p) === 0; } catch (e) { return false; } })();
  const lb = str(p.label) || (p.status === "soon" ? "오픈 예정" : free ? "무료특강" : TYPE_LB[t] || "VOD클래스");
  let lbs;
  if (X.isEvent(p)) lbs = fmtEvent(p.eventAt);
  else if (t === "ebook") lbs = (Number(p.pages) || 0) + "쪽 · " + (str(p.format) || "PDF");
  else if (t === "book") { const f = X.shipOf(p); lbs = f ? "배송비 " + won(f) : "무료배송"; }
  else if (p.priceTbd && p.status === "soon" && free) lbs = ""; // 가격 · 수강권을 아직 정하지 않은 오픈 예정 VOD — ‘평생 소장’이 아니에요 (vod.js tbdOf 와 같게)
  else { let ps = []; try { ps = X.plansOf(p); } catch (e) { ps = []; } lbs = ps.length ? ps.map((x) => x.label).join(" · ") + " 수강권" : p.accessDays ? monthsTxt(Number(p.accessDays)) + " 시청" : "평생 소장"; }
  const cats = Array.isArray(vod.cats) ? vod.cats : [], cat = cats.find((x) => x && x.key === p.cat);
  const creator = str(p.creator);
  const photo = str(brandPhoto) || (p.creatorPhoto === "none" ? "" : str(p.creatorPhoto) || EXT_PH[creator] || "");
  return {
    bg: okColor(c[0], "#1c1c1e"), acc: okColor(c[1], ACC[0]),
    lb, lbs: str(lbs), hook: str(p.hook),
    lines: (str(p.thumbText) || twoLines(p.title)).split("\n").map(str).filter(Boolean).slice(0, 3),
    tag: str(p.tagline) || str(p.catLabel) || (cat && cat.label) || CATS[p.cat] || str(p.cat), creator, // catLabel: 이 클래스에만 쓰는 카테고리 이름 (vod.js catLb)
    photo: t === "book" && p.cover ? "" : photo,
    cover: t === "book" && p.cover ? str(p.cover) : "",
    banner: str(p.banner), thumb: str(p.thumb)
  };
}
/** 판 — 그림에 들어가는 값이 하나라도 바뀌면 바뀌어요 (10자) */
const ver = (v) => crypto.createHash("sha1").update(JSON.stringify([OG_V, v])).digest("hex").slice(0, 10);
/** 사진 주소가 이 사이트 안 파일인지 (assets/… · /api/file?…) — 바깥 주소는 그리지 않아요 */
const localSrc = (u) => { u = str(u); return !!u && !/^[a-z][a-z0-9+.-]*:/i.test(u) && u.indexOf("//") !== 0 && u.indexOf("..") < 0 && /^\/?(assets\/|api\/file)/.test(u); };

module.exports = { view, ver, twoLines, fmtEvent, localSrc, OG_V, EXT_PH, CATS };
