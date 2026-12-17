#!/usr/bin/env node
/* Google Play 스크린샷용 화면 찍기 (2026-12-17)
 *   node mobile/store/play/capture.js            → raw/<이름>.png (1080 × 2220 · 360 × 740 화면을 3배로)
 *   node mobile/store/play/capture.js 02-detail  → 하나만
 * 운영 사이트(www.doogoclass.com)를 앱처럼(사용자 에이전트 끝 DoogoClassApp/) 열어 찍어요.
 *  · 로그인하지 않고 읽기만 — GET 이 아닌 요청(POST 등)은 모두 막아요 · 방문 통계(애널리틱스 · 픽셀)도 막아요
 *  · 홈 팝업은 닫힌 상태(sessionStorage dc_pop_x) · 연말 꾸밈은 끈 평소 화면(?season=off — 이 브라우저에서만)
 *  · shots.json 의 hideText 는 순위처럼 읽히는 머리말(‘BEST · 지금 가장 많이 듣는’), hideBlock 은 저자 실명이 적힌 종이책 표지가 있는 칸을 찍을 때만 가려요(사이트는 그대로)
 * raw/ 는 저장소에 올리지 않아요(.gitignore). 목록 · 글은 shots.json. */
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");

const HERE = __dirname, CFG = JSON.parse(fs.readFileSync(path.join(HERE, "shots.json"), "utf8"));
const BASE = process.env.DC_SHOT_BASE || "https://www.doogoclass.com";
const OUT = path.join(HERE, "raw");
const BLOCK = /googletagmanager|google-analytics|facebook|fbevents|wcs\.naver|cloudflareinsights|\/_vercel\/(insights|speed-insights)|kakaocdn|doubleclick|analytics/i;
const only = process.argv.slice(2);
const withSeasonOff = (p) => p + (p.indexOf("?") >= 0 ? "&" : "?") + "season=off";

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: CFG.viewport, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "ko-KR", timezoneId: "Asia/Seoul",
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 DoogoClassApp/1.0",
  });
  const blocked = new Set();
  await ctx.route("**/*", (route) => {
    const r = route.request(), u = r.url();
    if (r.method() !== "GET" && r.method() !== "HEAD") { blocked.add(r.method() + " " + u.replace(/\?.*/, "")); return route.abort(); }
    if (BLOCK.test(u)) { blocked.add("GET " + u.replace(/\?.*/, "").slice(0, 80)); return route.abort(); }
    return route.continue();
  });
  await ctx.addInitScript(() => { try { sessionStorage.setItem("dc_pop_x", "1"); } catch (e) {} });
  const page = await ctx.newPage(), errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message || e).slice(0, 120)));
  for (const it of CFG.shots) {
    if (only.length && only.indexOf(it.name) < 0) continue;
    await page.goto(BASE + withSeasonOff(it.path), { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1500);
    if (it.click) { await page.click(it.click); await page.waitForTimeout(900); }
    if (it.scrollText) {
      await page.evaluate(([t, off]) => {
        const el = [...document.querySelectorAll("p, span, div")].filter((e) => e.children.length === 0 && e.textContent.includes(t))[0];
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off);
      }, [it.scrollText, it.off || 80]);
      await page.waitForTimeout(900);
    }
    if (it.scroll) { await page.evaluate((y) => window.scrollTo(0, y), it.scroll); await page.waitForTimeout(900); }
    // hideText: 그 글이 든 줄(화면 폭만큼 넓은 칸)을 안 보이게 — 순위처럼 읽히는 머리말 등 (자리는 그대로 둬요)
    for (const t of it.hideText || []) {
      await page.evaluate((txt) => {
        let el = [...document.querySelectorAll("h1, h2, h3, h4, p, span, b, strong, div")].filter((e) => e.children.length === 0 && e.textContent.includes(txt))[0];
        while (el && el.parentElement && el.getBoundingClientRect().width < window.innerWidth * 0.8) el = el.parentElement;
        if (el) el.style.visibility = "hidden";
      }, t);
    }
    // hideBlock: 그 글이 든 칸 전체(머리말 + 카드 — 높이 250px 이상 · 화면 폭만큼)를 안 보이게 — 실명이 적힌 종이책 표지 등
    for (const t of it.hideBlock || []) {
      await page.evaluate((txt) => {
        let el = [...document.querySelectorAll("h1, h2, h3, h4, p, span, b, strong, div")].filter((e) => e.children.length === 0 && e.textContent.includes(txt))[0];
        while (el && el.parentElement && (el.getBoundingClientRect().height < 250 || el.getBoundingClientRect().width < window.innerWidth * 0.8)) el = el.parentElement;
        if (el && el.tagName !== "MAIN" && el.tagName !== "BODY") el.style.visibility = "hidden";
      }, t);
    }
    const file = path.join(OUT, it.name + ".png");
    await page.screenshot({ path: file });
    const info = await page.evaluate(() => ({ url: location.pathname, xmas: document.documentElement.classList.contains("dc-xmas"), pop: !!document.querySelector("#vd-pop-root .vd-pop") }));
    console.log(it.name, JSON.stringify(info));
  }
  console.log("막은 요청:", blocked.size ? [...blocked].join(" · ") : "없음", "| 화면 오류:", errs.length ? errs.join(" · ") : "없음");
  await b.close();
})().catch((e) => { console.error(e && e.message ? e.message : e); process.exit(1); });
