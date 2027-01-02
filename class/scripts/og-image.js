/* 공유 이미지 (카카오톡 · 페이스북 · 검색 미리보기) 1200×630 을 다시 만들어요.
 *
 *   node scripts/og-image.js            두고클래스 assets/home/og-doogoclass.jpg   (playwright 필요 — 이 폴더를 잠깐 띄워 찍고 바로 닫아요)
 *   node scripts/og-image.js doinggo    두잉고(/doinggo) assets/home/og-doinggo.jpg — 바꾸면 api/_lib/pagemeta.js 의 DG_OG_V 도 올려요 (2026-11-22)
 *
 * - 글꼴은 찍는 화면과 같은 주소에서 불러와요. 다른 주소에서 부르면 글꼴이 막혀 기본 글꼴(얇은 글씨)로 찍혀요.
 *   글꼴 이름은 'Pretendard Variable' 이에요 (assets/fonts/pretendard.css). 못 불러오면 찍지 않고 멈춰요.
 * - 미리보기는 보통 300~500px 너비로 줄어 보여요 → 글씨는 40px 넘게만 써요 (제목 112 · 보조 문구 48).
 * - 이미지를 바꾸면 index.html 의 og:image · og:image:secure_url · twitter:image 끝 ?v= 숫자도 바꿔야
 *   카카오톡 · 페이스북이 예전 이미지 대신 새 이미지를 가져가요. */
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const ASSETS = path.join(ROOT, "assets");
const WHICH = process.argv[2] === "doinggo" ? "doinggo" : "doogoclass";
const OUT = path.join(ASSETS, "home", WHICH === "doinggo" ? "og-doinggo.jpg" : "og-doogoclass.jpg");
const TYPES = { ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg" };
/* 두고클래스 (2027-01-02 대표님 요청 ‘블랙 계열 · 뒤에 사람이 흐릿하게’ — 대표님이 가장 좋아하는 그림 그대로):
 * Google Play 그래픽 이미지와 같은 화면(mobile/store/play/feature.html)을 1200×630 창으로 찍어요 — 한 곳만 고치면 둘 다 바뀌어요.
 * 바탕 assets/brand/jobs-black.jpg(검정 · 빨간 사선 · 흑백으로 흐릿한 여러 직업 사람들) · 가운데 빨간 둥근 네모 흰 DOOGO CLASS · 흰 제목 · 보조 문구 | doogoclass.com
 * (예전 흰 바탕 · 빨간 원 · 3D 분야 타일 9개는 2027-01-02 리브랜딩 2 때 것) */
const FEATURE = path.join(ROOT, "..", "mobile", "store", "play", "feature.html");
const HTML = fs.readFileSync(FEATURE, "utf8").replace(/\.\.\/\.\.\/\.\.\/class\/assets\//g, "/assets/");

/* 두잉고 (2026-11-22): 카카오톡 미리보기에서 글씨가 작아 안 보이던 것 → 제목 100 · 보조 문구 44 · 알약 34px (예전 약 64 · 26 · 20px)
 * 왼쪽 글씨는 넓게(720px) · 오른쪽은 빨간 원 위 휴대폰 화면(수강생 강의실 첫 화면 위쪽 — 이름은 이미 OOO) 하나만 크게 */
const DG_HTML = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/assets/fonts/pretendard.css"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Pretendard Variable',Pretendard,sans-serif;-webkit-font-smoothing:antialiased}
.og{position:relative;width:1200px;height:630px;overflow:hidden;background:#fff}
.bg{position:absolute;left:800px;top:-70px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#ff4d6d,#ff0037 60%,#d6002e)}
.l{position:absolute;left:72px;top:0;bottom:0;width:740px;display:flex;flex-direction:column;justify-content:center}
.logo{height:66px;align-self:flex-start}
h1{margin-top:30px;font-size:100px;line-height:1.12;font-weight:900;letter-spacing:-.055em;color:#111;white-space:nowrap}
h1 span{display:block} h1 em{font-style:normal;color:#ff0037}
.sub{margin-top:24px;font-size:44px;font-weight:800;letter-spacing:-.04em;color:#3b3b42;white-space:nowrap}
.pills{margin-top:30px;display:flex;gap:14px}
.pill{height:66px;padding:0 28px;border-radius:999px;display:flex;align-items:center;font-size:33px;font-weight:800;letter-spacing:-.035em;color:#fff;background:#16161a;white-space:nowrap}
.pill.r{background:#ff0037}
.phone{position:absolute;left:868px;top:150px;width:292px;height:600px;border-radius:46px;background:#16161a;padding:11px;box-shadow:0 26px 60px rgba(110,0,20,.38)}
.scr{width:100%;height:100%;border-radius:36px;overflow:hidden;background:#fff}
.scr img{display:block;width:100%}
</style><div class="og"><div class="bg"></div>
<div class="l"><img class="logo" src="/assets/brand/doinggo-word.svg" alt="">
<h1><span>강의는 강사님이,</span><span>운영은 <em>두잉고</em>가</span></h1>
<p class="sub">내 이름으로 된 강의 플랫폼</p>
<div class="pills"><span class="pill r">수강생은 무료</span><span class="pill">기수마다 1인 수강료 1명분</span></div></div>
<div class="phone"><div class="scr"><img src="/assets/home/bw-student.webp" alt=""></div></div></div>`;

// assets 폴더 파일만 내줘요 (찍는 동안 이 컴퓨터 안에서만)
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (u === "/__og.html") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(WHICH === "doinggo" ? DG_HTML : HTML); }
  const f = path.join(ROOT, path.normalize(u).replace(/^[/\\]+/, ""));
  if (!f.startsWith(ASSETS + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});

srv.listen(0, "127.0.0.1", async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    await p.goto("http://127.0.0.1:" + srv.address().port + "/__og.html", { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const loaded = await p.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded" && /Pretendard/.test(f.family)).length);
    if (!loaded) throw new Error("Pretendard 글꼴을 못 불러왔어요 — 기본 글꼴로 찍히지 않게 멈춰요");
    // 두고클래스: 바탕 · 로고를 못 불러오거나 가운데 글자 묶음이 창 밖으로 잘리면 찍지 않아요
    if (WHICH === "doogoclass") {
      const chk = await p.evaluate(() => { const m = document.querySelector(".mid").getBoundingClientRect(); return { imgs: [...document.images].every((i) => i.complete && i.naturalWidth > 0), n: document.images.length, l: m.left, r: m.right, t: m.top, b: m.bottom, W: innerWidth, H: innerHeight }; });
      if (!chk.imgs || chk.n < 2 || chk.l < 0 || chk.t < 0 || chk.r > chk.W || chk.b > chk.H) throw new Error("바탕 · 로고를 못 불러왔거나 글자가 잘려요: " + JSON.stringify(chk));
      console.log("  가운데 글자 " + Math.round(chk.l) + "~" + Math.round(chk.r) + "px (창 " + chk.W + "px)");
    }
    // 두잉고: 글씨가 휴대폰 화면(오른쪽)을 넘어가거나 그림이 안 들어오면 찍지 않아요
    if (WHICH === "doinggo") {
      const chk = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const ph = r(".phone").left, imgs = [...document.images].every((i) => i.complete && i.naturalWidth > 0); return { right: Math.max(...["h1 span", ".sub", ".pills"].map((s) => Math.max(...[...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect().right)))), ph, imgs }; });
      if (!chk.imgs || chk.right > chk.ph - 16) throw new Error("글씨가 휴대폰 화면에 닿거나 그림을 못 불러왔어요: " + JSON.stringify(chk));
    }
    await p.screenshot({ path: OUT, type: "jpeg", quality: 88 });
    console.log("✓ " + path.relative(ROOT, OUT) + " (" + Math.round(fs.statSync(OUT).size / 1024) + "KB) — " + (WHICH === "doinggo" ? "api/_lib/pagemeta.js 의 DG_OG_V" : "index.html 의 ?v=") + " 숫자도 바꿔 주세요");
  } catch (e) {
    console.error("✗ " + e.message);
    process.exitCode = 1;
  } finally {
    await b.close();
    srv.close();
  }
});
