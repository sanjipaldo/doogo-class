#!/usr/bin/env node
/* Google Play 스토어 그림 만들기 (2026-12-17)
 *   node mobile/store/play/make.js            → icon-512.png · feature-1024x500.png
 *   node mobile/store/play/make.js icon        → 아이콘만
 *   node mobile/store/play/make.js feature     → 그래픽 이미지만
 *   node mobile/store/play/make.js shots       → 휴대폰 스크린샷 phone/<이름>.png (1080 × 1920 · 먼저 capture.js 로 raw/ 를 찍어요)
 * 필요한 것: Playwright(chromium) · python3 + Pillow (마지막 변환 — 아이콘은 32비트 PNG, 그래픽 이미지는 알파 없는 24비트 PNG)
 * 규격(Play Console): 아이콘 512 × 512 · 32비트 PNG · 1MB 이하 · 네모 그대로(모서리 둥글게 · 그림자는 Play 가 해요)
 *                     그래픽 이미지 1024 × 500 · JPG 또는 24비트 PNG(알파 없음) · 15MB 이하
 *                     휴대폰 스크린샷 2~8장 · 16:9 또는 9:16 · 긴 변이 짧은 변의 2배 이하 · 각 변 320~3840px · 8MB 이하 (1080 × 1920 · 4장 이상이면 추천에도 쓰여요)
 * 선명하게: 2배 크기로 그린 뒤 줄여요(LANCZOS). */
const path = require("path"), fs = require("fs"), { spawnSync } = require("child_process");
const { chromium } = require("playwright");

const HERE = __dirname, ROOT = path.resolve(HERE, "../../..");
const want = process.argv.slice(2), all = !want.length, on = (k) => all || want.includes(k);

function pil(src, out, size, mode, quiet) {
  const py = [
    "import sys", "from PIL import Image",
    "src, out, w, h, mode = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]",
    "im = Image.open(src).convert('RGBA').resize((w, h), Image.LANCZOS)",
    "im = im.convert(mode)",
    "im.save(out, optimize=True)",
    "chk = Image.open(out)",
    "if sys.argv[6] != '1': print(out.split('/')[-1], chk.size, chk.mode, round(__import__('os').path.getsize(out) / 1024), 'KB')",
  ].join("\n");
  const r = spawnSync("python3", ["-c", py, src, out, String(size[0]), String(size[1]), mode, quiet ? "1" : "0"], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("python3 + Pillow 변환 실패: " + out);
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "dc-play-"));
  const b = await chromium.launch();
  try {
    if (on("icon")) {
      // 앱 아이콘(설치된 앱 아이콘과 같은 그림) — class/assets/brand/app-icon.svg 를 1024 로 그려 512 로 줄여요
      const p = await b.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
      const svg = fs.readFileSync(path.join(ROOT, "class/assets/brand/app-icon.svg"), "utf8");
      await p.setContent('<!doctype html><html><body style="margin:0;background:#fff">' + svg + "</body></html>");
      const raw = path.join(tmp, "icon.png");
      await p.screenshot({ path: raw, clip: { x: 0, y: 0, width: 1024, height: 1024 } });
      pil(raw, path.join(HERE, "icon-512.png"), [512, 512], "RGBA");
      await p.close();
    }
    if (on("shots")) {
      // 위 글 + 실제 앱 화면(capture.js 가 찍은 raw/ — 1080 × 2220). 화면은 틀 크기(712 × 1464)로 먼저 LANCZOS 로 줄여 1:1 로 얹어요(흐려지지 않게)
      const cfg = JSON.parse(fs.readFileSync(path.join(HERE, "shots.json"), "utf8")), W = 712, H = 1464;
      fs.mkdirSync(path.join(HERE, "phone"), { recursive: true });
      const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
      for (const it of cfg.shots) {
        const src = path.join(HERE, "raw", it.name + ".png");
        if (!fs.existsSync(src)) { console.log(it.name, "— raw/ 가 없어요: 먼저 node mobile/store/play/capture.js"); continue; }
        const scr = path.join(tmp, it.name + "-screen.png");
        pil(src, scr, [W, H], "RGB", true);
        await p.goto("about:blank"); // 주소 # 만 바뀌면 다시 안 불러와서
        await p.goto("file://" + path.join(HERE, "shots.html") + "#" + encodeURIComponent(JSON.stringify({ t: it.t, s: it.s, img: "file://" + scr, w: W, h: H })));
        await p.evaluate(() => document.fonts.ready);
        await p.waitForFunction(() => { const i = document.getElementById("img"); return i.complete && i.naturalWidth > 0; });
        await p.waitForTimeout(150);
        const raw = path.join(tmp, it.name + ".png");
        await p.screenshot({ path: raw });
        pil(raw, path.join(HERE, "phone", it.name + ".png"), [1080, 1920], "RGB");
      }
      await p.close();
    }
    if (on("feature")) {
      const p = await b.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 2 });
      await p.goto("file://" + path.join(HERE, "feature.html"));
      await p.evaluate(() => document.fonts.ready);
      await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
      await p.waitForTimeout(200);
      const raw = path.join(tmp, "feature.png");
      await p.screenshot({ path: raw });
      pil(raw, path.join(HERE, "feature-1024x500.png"), [1024, 500], "RGB");
      await p.close();
    }
  } finally {
    await b.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch((e) => { console.error(e && e.message ? e.message : e); process.exit(1); });
