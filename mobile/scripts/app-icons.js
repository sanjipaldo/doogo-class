#!/usr/bin/env node
/* 앱 아이콘 만들기 (2026-12-18) — cd mobile && node scripts/app-icons.js
 * 원본: class/assets/brand/app-icon.svg 의 DOOGO / CLASS 글자(path 두 개 · 사이트 아이콘과 같은 글자) — 글자는 INK(흰색)로 칠하고 바탕은 BG(브랜드 빨강).
 * 2027-01-02 대표님 최종 결정 ‘빨간 바탕에 흰 로고가 우리 로고 · 검정 바탕은 안 어울린다’ — 잠깐 쓴 검정 바탕(#111111)은 빼요 (사이트 아이콘 web-icons.js 는 그대로).
 * 글자 폭 = 보이는 아이콘 폭의 84% (대표님 요청 2026-12-18 ‘로고가 너무 작아요, 꽉 차게’ — 예전 안드로이드 아이콘은 46%, iOS · Play 는 74%).
 * 안드로이드 8+ 겹침 아이콘(adaptive icon): 앞 그림 108dp 중 가운데 72dp 만 보이고, 기기마다 동그라미 · 둥근 네모 등으로 잘라요.
 *   어떤 모양으로 잘려도 안 잘리는 곳 = 가운데 지름 66dp 원 → 글자 끝(잉크)까지 재서 그 원을 넘으면 만들지 않고 멈춰요.
 * 만드는 것 (모두 이 스크립트가 다시 만들어요):
 *   android/app/src/main/res/mipmap-<밀도>/ic_launcher_foreground.png   108dp (81 · 108 · 162 · 216 · 324 · 432px) · 투명 바탕
 *   android/app/src/main/res/mipmap-anydpi-v26/ic_launcher(_round).xml  바탕 @color/ic_launcher_background(BG · values/ic_launcher_background.xml 도 이 스크립트가 써요) + 앞 그림 · 안쪽 여백 없음
 *   android/app/src/main/res/mipmap-<밀도>/ic_launcher.png · ic_launcher_round.png   안드로이드 7 용 48dp (36 ~ 192px · 둥근 네모 · 동그라미)
 *   ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png   1024 · 알파 없음 (모서리는 iOS 가 깎아요)
 *   store/play/icon-512.png   Google Play 아이콘 512 · 32비트 PNG (모서리는 Play 가 깎아요)
 *   assets/icon-only.png · icon-foreground.png   capacitor-assets 원본도 같은 크기로 (스플래시만 capacitor-assets 로 만들어요)
 * 아이콘은 capacitor-assets 로 다시 만들지 마세요: 앞 그림을 48dp 로 만들고 16.7% 안쪽 여백을 넣어서 로고가 작고 흐려져요.
 * 필요한 것: mobile/node_modules 의 sharp (npm ci) — SVG 를 크기마다 바로 그려서 선명해요. */
const fs = require("fs"), path = require("path");
const sharp = require("sharp");

const MOBILE = path.resolve(__dirname, ".."), ROOT = path.resolve(MOBILE, "..");
const RES = path.join(MOBILE, "android/app/src/main/res");
const SRC = path.join(ROOT, "class/assets/brand/app-icon.svg");
const IOS_ICON = path.join(MOBILE, "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png");
const PLAY_ICON = path.join(MOBILE, "store/play/icon-512.png");
const W = 0.84;        // 보이는 아이콘 폭에 대한 글자 폭
const SAFE = 33 / 72;  // 안드로이드 안전 원(지름 66dp)의 반지름 ÷ 보이는 칸(72dp) 폭
const BG = "#FF0037";  // 아이콘 바탕 = 브랜드 빨강 (예전: 흰색 #FFFFFF → 2027-01-02 잠깐 검정 #111111)
const INK = "#FFFFFF"; // 글자 색 = 흰색 (원본 svg 의 빨간 글자를 바꿔 칠해요)
const DENS = { ldpi: 0.75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const ADAPTIVE_XML = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;

// 원본에서 흰 바탕 rect 를 빼고 글자 path 만 (좌표는 원본 1024 그대로) · 글자 색은 INK
function artOf(svg) {
  const art = svg.replace(/^[\s\S]*?<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<rect\b[^>]*\/>/g, "");
  if (!/<path\b/.test(art) || /<(rect|image|text|use)\b/.test(art)) throw new Error("app-icon.svg 모양이 예상과 달라요 (흰 rect + 글자 path 만 있어야 해요)");
  return art.replace(/fill="#[0-9A-Fa-f]{6}"/g, 'fill="' + INK + '"');
}

// 글자 잉크의 bbox(원본 1024 기준) · bbox 가운데에서 가장 먼 잉크까지 거리 ÷ 글자 폭
async function measure(art) {
  const N = 2048, s = 1024 / N;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="${N}" height="${N}">${art}</svg>`;
  const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ink = (x, y) => data[(y * info.width + x) * info.channels + info.channels - 1] > 16;
  let x0 = N, y0 = N, x1 = -1, y1 = -1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (ink(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw new Error("app-icon.svg 에 그려지는 글자가 없어요");
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, w = x1 + 1 - x0;
  let r = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (ink(x, y)) r = Math.max(r, Math.hypot(x + 0.5 - cx, y + 0.5 - cy));
  return { cx: cx * s, cy: cy * s, w: w * s, h: (y1 + 1 - y0) * s, rOverW: r / w };
}

// size: 그림 한 변(px) · view: 가운데 보이는 칸 한 변(px) · bg: 없음(투명) | "square" | "round" | "rounded"
function compose(art, m, { size, view, bg, w = W }) {
  const k = (w * view) / m.w, c = size / 2;
  let b = "";
  if (bg === "square") b = `<rect width="${size}" height="${size}" fill="${BG}"/>`;
  else if (bg === "round") b = `<circle cx="${c}" cy="${c}" r="${c}" fill="${BG}"/>`;
  else if (bg === "rounded") { const p = (size - view) / 2; b = `<rect x="${p}" y="${p}" width="${view}" height="${view}" rx="${view * 0.16}" fill="${BG}"/>`; }
  const g = `<g transform="translate(${c} ${c}) scale(${k}) translate(${-m.cx} ${-m.cy})">${art}</g>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${b}${g}</svg>`);
}

async function png(buf, out, rgb) {
  const p = sharp(buf);
  await (rgb ? p.flatten({ background: BG }) : p.ensureAlpha()).png({ compressionLevel: 9 }).toFile(out);
  const meta = await sharp(out).metadata();
  return { out: path.relative(MOBILE, out), size: meta.width + "x" + meta.height, ch: meta.channels };
}

async function main() {
  const art = artOf(fs.readFileSync(SRC, "utf8"));
  const m = await measure(art);
  const r = W * m.rOverW;
  console.log(`글자 폭 ${Math.round(W * 100)}% · 글자 끝 반지름 ${r.toFixed(4)} (안전 원 ${SAFE.toFixed(4)} 이하여야 해요 — 보이는 칸 폭 기준)`);
  if (r > SAFE) throw new Error("글자가 안드로이드 안전 원을 넘어요 — W 를 줄여 주세요");
  const jobs = [];
  for (const [d, x] of Object.entries(DENS)) {
    const dir = path.join(RES, "mipmap-" + d), fg = Math.round(108 * x), ic = Math.round(48 * x);
    jobs.push(png(compose(art, m, { size: fg, view: (fg * 72) / 108 }), path.join(dir, "ic_launcher_foreground.png")));
    jobs.push(png(compose(art, m, { size: ic, view: ic - ic / 12, bg: "rounded" }), path.join(dir, "ic_launcher.png")));
    jobs.push(png(compose(art, m, { size: ic, view: ic, bg: "round" }), path.join(dir, "ic_launcher_round.png")));
    // 바탕은 @color/ic_launcher_background (BG) — capacitor-assets 가 만든 바탕 그림은 안 써서 지워요
    fs.rmSync(path.join(dir, "ic_launcher_background.png"), { force: true });
  }
  for (const f of ["ic_launcher.xml", "ic_launcher_round.xml"]) fs.writeFileSync(path.join(RES, "mipmap-anydpi-v26", f), ADAPTIVE_XML);
  fs.writeFileSync(path.join(RES, "values/ic_launcher_background.xml"), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);
  jobs.push(png(compose(art, m, { size: 1024, view: 1024, bg: "square" }), IOS_ICON, true));
  jobs.push(png(compose(art, m, { size: 512, view: 512, bg: "square" }), PLAY_ICON));
  jobs.push(png(compose(art, m, { size: 1024, view: 1024, bg: "square" }), path.join(MOBILE, "assets/icon-only.png"), true));
  jobs.push(png(compose(art, m, { size: 1024, view: 1024 }), path.join(MOBILE, "assets/icon-foreground.png")));
  for (const j of await Promise.all(jobs)) console.log(j.out, j.size, j.ch === 4 ? "RGBA" : "RGB");
}

if (require.main === module) main().catch((e) => { console.error(e.message || e); process.exit(1); });
module.exports = { artOf, measure, compose, W, SAFE, SRC, BG, INK };
