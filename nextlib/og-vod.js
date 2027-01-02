/* 클래스 공유 사진 /og/vod/<클래스>?v=<판> (2026-12-01) — 카카오톡 · 페이스북 미리보기 1200×630 PNG
 *  클래스 상세 첫 화면 배너(vod.js bannerArt · vod.css .vd-bn — 휴대폰 크기 규칙)를 같은 비율로 키워서 그려요:
 *  바탕(포인트 색이 섞인 둥근 빛) · 옅은 빛 · 테두리 원 · 점 무늬 · 라벨 · 강조 띠 · 큰 제목(마지막 줄 포인트 색) · 한 줄 소개 + 강사 이름 · 강사 누끼 사진(포인트 색 원 위)
 *  · 무엇을 그릴지(글 · 색 · 사진 주소)는 class/api/_lib/ogvod.js view · 데이터는 pagemeta.js vodOg
 *  · 글꼴: Pretendard 원본 WOFF(nextlib/og-fonts · SIL OFL — OFL.txt) · 사진은 webp 를 그대로 못 그려서 sharp 로 PNG 로 바꿔 넣어요
 *  · 보여 줄 클래스가 아니거나 그리다 오류가 나면 사이트 기본 공유 사진으로 넘겨요 (카카오톡 미리보기가 비지 않게)
 *  · 판(v)이 주소에 있어서 그림 값이 바뀌면 주소가 바뀌어요 → 오래 저장(캐시)해도 돼요 */
import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { createElement as h } from "react";
import { legacyLib, repoRoot } from "./legacy-api.js";

const W = 1200, H = 630;
export const OG_DEFAULT = "/assets/home/og-doogoclass.jpg?v=20270102b"; // class/index.html 기본 공유 사진과 같아요
const CACHE = "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400";

let fonts = null;
function loadFonts() {
  if (fonts) return fonts;
  const d = path.join(repoRoot(), "nextlib", "og-fonts");
  fonts = [["SemiBold", 600], ["ExtraBold", 800], ["Black", 900]].map(([n, w]) => ({ name: "Pretendard", data: fs.readFileSync(path.join(d, "Pretendard-" + n + ".woff")), weight: w, style: "normal" }));
  return fonts;
}

/* ---------- 색 ---------- */
const rgb = (hex) => { let x = String(hex).replace("#", ""); if (x.length === 3) x = x.split("").map((c) => c + c).join(""); const n = parseInt(x, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return "rgb(" + A.map((v, i) => Math.round(v * t + B[i] * (1 - t))).join(",") + ")"; };
const rgba = (hex, al) => "rgba(" + rgb(hex).join(",") + "," + al + ")";

/** 큰 제목 글자 크기 — 화면은 7.2cqw(=86px) · 긴 줄은 칸(약 690px)에 들어가게 줄여요 */
function titleSize(lines) {
  const em = (s) => [...s].reduce((a, c) => a + (c === " " ? 0.26 : /[ㄱ-ㆎ가-힣一-鿿]/.test(c) ? 0.93 : /[A-Za-z0-9]/.test(c) ? 0.6 : 0.42), 0);
  const max = Math.max(1, ...lines.map(em));
  return Math.max(52, Math.min(lines.length > 2 ? 74 : 86, Math.floor(690 / max)));
}

/** 이 사이트 안 사진 → PNG(data:) { src, w, h } · 못 읽으면 null */
async function picture(src, origin, maxH, OG) {
  if (!OG.localSrc(src)) return null;
  const rel = String(src).replace(/^\/+/, "");
  let buf = null;
  try { const f = path.join(repoRoot(), "class", rel.split(/[?#]/)[0]); if (/^assets\//.test(rel) && fs.existsSync(f)) buf = fs.readFileSync(f); } catch (e) { buf = null; }
  if (!buf) {
    const r = await fetch(new URL("/" + rel, origin), { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    buf = Buffer.from(await r.arrayBuffer());
  }
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(buf).resize({ height: maxH, withoutEnlargement: true }).png({ compressionLevel: 8 }).toBuffer({ resolveWithObject: true });
  return { src: "data:image/png;base64," + data.toString("base64"), w: info.width, h: info.height };
}

/** 그림 (React 요소 — next/og 가 PNG 로) */
function art(v, pic) {
  const abs = (s) => Object.assign({ position: "absolute", display: "flex" }, s);
  const kids = [];
  if (pic.thumb) kids.push(h("img", { key: "th", src: pic.thumb.src, width: W, height: H, style: abs({ left: 0, top: 0, width: W, height: H, objectFit: "cover", opacity: 0.28 }) }));
  // 옅은 빛 (오른쪽 위) · 테두리 원 (오른쪽 아래) · 점 무늬
  kids.push(h("div", { key: "gl", style: abs({ right: 96, top: -252, width: 552, height: 552, borderRadius: 276, backgroundImage: "radial-gradient(circle, " + rgba(v.acc, 0.3) + " 0%, " + rgba(v.acc, 0) + " 68%)" }) }));
  kids.push(h("div", { key: "rg", style: abs({ right: -72, bottom: -378, width: 624, height: 624, borderRadius: 312, border: "2px solid rgba(255,255,255,0.18)" }) }));
  const dots = [];
  for (let r = 0; r < 12; r++) for (let c = 0; c < 12; c++) dots.push(h("div", { key: r + "-" + c, style: abs({ left: c * 14 + 6, top: r * 14 + 6, width: 3, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.21)" }) }));
  kids.push(h("div", { key: "dt", style: abs({ left: 528, top: 63, width: 168, height: 168 }) }, dots));
  // 오른쪽: 종이책 표지 · 강사 누끼 사진(포인트 색 원 위)
  if (pic.cover) {
    const ch = 516, cw = Math.round(ch * 0.68);
    kids.push(h("div", { key: "cv", style: abs({ right: 108, top: 57, width: cw, height: ch, transform: "rotate(4deg)" }) },
      h("div", { style: abs({ right: -16, top: 13, width: Math.round(cw * 0.07) + 8, height: ch - 26, borderRadius: 6, background: "#f3efe6" }) }),
      h("img", { src: pic.cover.src, width: cw, height: ch, style: abs({ left: 0, top: 0, width: cw, height: ch, objectFit: "cover", borderRadius: "8px 16px 16px 8px", boxShadow: "19px 29px 53px rgba(0,0,0,0.45)" }) })));
  } else {
    const bw = 552, sw = 453, phKids = [h("div", { key: "sw", style: abs({ left: Math.round((bw - sw) / 2), bottom: -176, width: sw, height: sw, borderRadius: sw / 2, background: v.acc }) })];
    if (pic.photo) {
      let ph = Math.round(H * 1.04), pw = Math.round(ph * pic.photo.w / pic.photo.h);
      if (pw > bw) { pw = bw; ph = Math.round(pw * pic.photo.h / pic.photo.w); }
      phKids.push(h("img", { key: "ph", src: pic.photo.src, width: pw, height: ph, style: abs({ left: Math.round((bw - pw) / 2), bottom: 0, width: pw, height: ph }) }));
    } else {
      phKids.push(h("div", { key: "in", style: abs({ left: Math.round((bw - 300) / 2), bottom: 70, width: 300, height: 300, borderRadius: 150, alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.18)", color: "#fff", fontSize: 150, fontWeight: 900 }) }, (v.creator || "D").slice(0, 1)));
    }
    kids.push(h("div", { key: "pb", style: abs({ right: 0, bottom: 0, width: bw, height: H }) }, phKids));
  }
  // 왼쪽 글 (세로 42% 가운데 · 화면과 같은 순서)
  const fs = titleSize(v.lines);
  const txt = [];
  txt.push(h("div", { key: "lb", style: { display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,0.9)" } },
    h("div", { style: { display: "flex", padding: "6px 16px", border: "2px solid #fff", borderRadius: 8, fontWeight: 800, color: "#fff" } }, v.lb),
    v.lbs ? h("div", { style: { display: "flex" } }, v.lbs) : null));
  if (v.hook) txt.push(h("div", { key: "hk", style: { display: "flex", padding: "8px 22px", borderRadius: 8, background: v.acc, color: "#111", fontSize: 34, fontWeight: 900, maxWidth: 680 } }, v.hook));
  txt.push(h("div", { key: "t", style: { display: "flex", flexDirection: "column", fontSize: fs, lineHeight: 1.12, fontWeight: 900, letterSpacing: -0.045 * fs, color: "#fff" } },
    v.lines.map((l, i) => h("div", { key: i, style: { display: "flex", color: i === v.lines.length - 1 && v.lines.length > 1 ? v.acc : "#fff" } }, l))));
  txt.push(h("div", { key: "c", style: { display: "flex", gap: 10, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.75)" } },
    v.tag ? h("div", { style: { display: "flex" } }, v.tag) : null,
    v.creator ? h("div", { style: { display: "flex", color: v.acc, fontWeight: 800 } }, v.creator) : null));
  kids.push(h("div", { key: "tx", style: abs({ left: 60, top: 0, width: 700, height: Math.round(H * 0.84), flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 24 }) }, txt));
  return h("div", { style: { width: W, height: H, display: "flex", position: "relative", overflow: "hidden", backgroundColor: v.bg, backgroundImage: "radial-gradient(circle at 85% 30%, " + mix(v.acc, v.bg, 0.3) + " 0%, " + v.bg + " 62%)", color: "#fff", fontFamily: "Pretendard", letterSpacing: -1 } }, kids);
}

/** 마스터가 올린 배너 그림만 꽉 차게 (화면도 배너 그림이 있으면 그것만 보여요) */
function bannerOnly(pic) {
  return h("div", { style: { width: W, height: H, display: "flex", background: "#1c1c1e" } }, h("img", { src: pic.src, width: W, height: H, style: { width: W, height: H, objectFit: "cover" } }));
}

/** 그림 그리기 → PNG Buffer (테스트에서도 써요) */
export async function renderOg(v, origin) {
  const OG = legacyLib("api/_lib/ogvod.js");
  const safe = async (src, mh) => { try { return src ? await picture(src, origin, mh, OG) : null; } catch (e) { console.error("[og] 사진", src, e && e.message); return null; } };
  const banner = await safe(v.banner, H);
  const el = banner ? bannerOnly(banner) : art(v, { thumb: await safe(v.thumb, H), cover: await safe(v.cover, 560), photo: await safe(v.photo, 700) });
  const res = new ImageResponse(el, { width: W, height: H, fonts: loadFonts() });
  return Buffer.from(await res.arrayBuffer());
}

export async function ogVodGET(req, ctx) {
  const url = new URL(req.url);
  let id = "";
  try { id = String(((await ctx.params) || {}).id || ""); } catch (e) { id = ""; }
  try {
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(id)) throw new Error("이상한 클래스 id");
    const d = await legacyLib("api/_lib/pagemeta.js").vodOg(id);
    if (!d) return Response.redirect(new URL(OG_DEFAULT, url), 302);
    const png = await renderOg(d.view, url.origin);
    // 주소의 판(v)이 지금 그림과 다르면(예전 주소) 짧게만 저장해요
    const cur = url.searchParams.get("v") === d.ver;
    return new Response(png, { headers: { "Content-Type": "image/png", "Cache-Control": cur ? CACHE : "public, max-age=600, s-maxage=3600" } });
  } catch (e) {
    console.error("[og]", id, e && e.message);
    return Response.redirect(new URL(OG_DEFAULT, url), 302);
  }
}
