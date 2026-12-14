/* 토스 실제 결제창 확인 — 네이버페이 · 카카오페이 · 토스페이 창이 우리 상점(라이브)에서 정말 열리는지 (2026-12-14)
 *
 *  결제는 하지 않아요: 토스 결제창만 열고 그 화면을 읽은 뒤 닫아요 (간편결제 로그인 · 인증을 안 하니 돈이 나가지 않고, 우리 서버의 승인도 없어요).
 *  우리 서버 · DB 는 건드리지 않아요: 공개 설정(/api/vod-config)만 읽고, 결제창을 띄울 페이지와 돌아올 주소(<사이트>/__toss_check__)는
 *  이 브라우저 안에서만 가짜로 응답해요 (그 밖의 우리 사이트 요청은 막아요). 클라이언트 키(공개 값)는 출력하지 않아요.
 *
 *  보는 것
 *   · 간편결제 자체창 (우리 결제 화면의 토스페이 · 네이버페이 · 카카오페이 버튼과 같은 요청: CARD · flowMode DIRECT · easyPay)
 *       열림   = 토스 결제창이 그 간편결제 화면(pay.toss.im · naver · kakao 주소)으로 넘어가요
 *       안 켜짐 = 토스 결제창에 ‘지원되지 않는 간편결제 수단입니다’ (토스가 우리 상점에 그 수단을 아직 안 켬)
 *   · 카드 통합결제창 (flowMode DEFAULT) 안의 ‘간편결제’ 목록 — 우리 상점에 켜진 간편결제가 모두 보여요
 *   · 대조: 없는 코드(FOOPAY)는 토스 SDK 가 바로 ‘간편결제 입력정보가 올바르지 않습니다’ — 코드 이름이 틀린 것과 ‘안 켜짐’을 가려요
 *
 *  실행 (이 저장소 class/ 에서 · Playwright 필요(e2e 와 같아요) · 토스 주소 js · apigw · payment-gateway · log · event.tosspayments.com 에 나갈 수 있어야 해요)
 *    node scripts/toss-pay-check.js                      → 운영 https://www.doogoclass.com
 *    node scripts/toss-pay-check.js --base <사이트 주소>  → 다른 곳 (그 사이트의 /api/vod-config 키로)
 *    --mobile 휴대폰 화면으로도 · --shots <폴더> 결제창 화면 사진
 *  2026-12-14 결과: 토스페이 열림 · 네이버페이 · 카카오페이 안 켜짐(지원되지 않는 간편결제 수단) · 통합결제창 간편결제 = 토스페이만 → 운영 TOSS_METHODS 에 아직 넣지 않아요 */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ""; };
const BASE = (arg("--base") || "https://www.doogoclass.com").replace(/\/+$/, "");
const SHOTS = arg("--shots"), MOBILE = process.argv.includes("--mobile");
const HOOK = BASE + "/__toss_check__";
// 그 간편결제 자기 창 주소 — 토스 결제창이 늘 불러오는 static.toss.im · polyfill-fe.toss.im 같은 공용 주소는 빼요 (넘어갔다고 잘못 보지 않게)
const EASY = [["토스페이", "TOSSPAY", /^pay\.toss\.im$/], ["네이버페이", "NAVERPAY", /(^|\.)naver\.com$/], ["카카오페이", "KAKAOPAY", /(^|\.)kakao\.com$|(^|\.)kakaopay\.com$/]];
const PAGE = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>toss check</title>' +
  '<script src="https://js.tosspayments.com/v2/standard"></script></head><body><p>토스 결제창 확인 (결제 안 함)</p><script>' +
  "window.__res = null; window.go = function (ck, card) { window.__res = null; try { var p = TossPayments(ck).payment({ customerKey: TossPayments.ANONYMOUS });" +
  ' p.requestPayment({ method: "CARD", amount: { currency: "KRW", value: 1000 }, orderId: "check-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8), orderName: "결제수단 확인 (결제 안 함)",' +
  ' successUrl: location.origin + "/__toss_check__/ok", failUrl: location.origin + "/__toss_check__/fail", card: card })' +
  ".then(function () { window.__res = { ok: true }; }, function (e) { window.__res = { code: e && e.code, message: e && e.message }; }); } catch (e) { window.__res = { code: e && e.code, message: String(e && e.message) }; } };" +
  "</script></body></html>";

async function config(b) {
  const c = await b.newContext(), p = await c.newPage();
  const r = await p.goto(BASE + "/api/vod-config", { waitUntil: "load", timeout: 60000 });
  const j = r && r.ok() ? JSON.parse(await p.evaluate(() => document.body.innerText)) : null;
  await c.close();
  const t = j && j.cfg && j.cfg.toss;
  if (!t || !t.ck) throw new Error(BASE + "/api/vod-config 에 토스 클라이언트 키가 없어요");
  return t;
}

async function open(b, ck, card, mobile, shot, re) {
  const ctx = await b.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "ko-KR", userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" } : { viewport: { width: 1280, height: 900 }, locale: "ko-KR" });
  const hosts = new Set();
  await ctx.route(BASE + "/**", (r) => (r.request().url().startsWith(HOOK) ? r.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: r.request().url().startsWith(HOOK + "/") ? "<p>back</p>" : PAGE }) : r.abort()));
  ctx.on("request", (q) => { try { hosts.add(new URL(q.url()).host); } catch (e) { /* data: 같은 주소 */ } });
  const page = await ctx.newPage();
  await page.goto(HOOK, { waitUntil: "load", timeout: 60000 });
  await page.evaluate(([k, c]) => window.go(k, c), [ck, card]);
  let text = "";
  for (let i = 0; i < 24; i++) { // 최대 12초 — 오류 문구 · 결제 수단 목록이 보이거나 간편결제 주소로 넘어가면 바로 끝
    await page.waitForTimeout(500);
    const fs2 = ctx.pages().flatMap((pg) => pg.frames()).filter((f) => /tosspayments\.com/.test(f.url()));
    text = "";
    for (const f of fs2) text += " " + (await f.evaluate(() => (document.body ? document.body.innerText : "")).catch(() => ""));
    text = text.replace(/\s+/g, " ").trim();
    if (/지원되지 않는|결제 방법을 선택|오류가 발생/.test(text) || (re && Array.from(hosts).some((h) => re.test(h)))) break;
  }
  const res = await page.evaluate(() => window.__res).catch(() => null);
  if (shot) await page.screenshot({ path: shot }).catch(() => {});
  await ctx.close();
  return { res, text, hosts: Array.from(hosts) };
}

(async () => {
  const b = await chromium.launch();
  let bad = 0;
  try {
    const t = await config(b);
    console.log("사이트 " + BASE + " · 키 종류 " + (/^live_/.test(t.ck) ? "라이브" : /^test_/.test(t.ck) ? "테스트" : "기타") + " · 결제창 방식 " + t.mode + " · 우리 결제 화면에 연 수단(TOSS_METHODS) " + (t.methods || []).join(","));
    if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
    for (const mobile of MOBILE ? [false, true] : [false]) {
      const vn = mobile ? "휴대폰" : "PC";
      for (const [name, code, re] of EASY) {
        const r = await open(b, t.ck, { flowMode: "DIRECT", easyPay: code }, mobile, SHOTS && path.join(SHOTS, (mobile ? "m-" : "pc-") + code.toLowerCase() + ".png"), re);
        const handed = r.hosts.some((h) => re.test(h));
        const verdict = handed ? "열림 (토스 → " + name + " 창으로 넘어감)" : /지원되지 않는 간편결제/.test(r.text) ? "안 켜짐 — 토스 결제창: ‘지원되지 않는 간편결제 수단입니다’" : r.res && r.res.code ? "오류 " + r.res.code + " " + (r.res.message || "") : "알 수 없음 (결제창 글: " + r.text.slice(0, 80) + ")";
        if (!handed) bad++;
        console.log(vn + " · " + name + " (" + code + "): " + verdict);
      }
      const d = await open(b, t.ck, { flowMode: "DEFAULT" }, mobile, SHOTS && path.join(SHOTS, (mobile ? "m-" : "pc-") + "card-window.png"));
      const m = d.text.match(/간편결제 (.*?) 신용·체크카드/);
      console.log(vn + " · 카드 통합결제창 ‘간편결제’ 목록: " + (m ? m[1] : "(목록을 못 읽었어요: " + d.text.slice(0, 80) + ")"));
    }
    const f = await open(b, t.ck, { flowMode: "DIRECT", easyPay: "FOOPAY" }, false, "");
    console.log("대조 · 없는 코드 FOOPAY: " + (f.res && f.res.code ? f.res.code + " " + (f.res.message || "") : "토스가 거절하지 않았어요?"));
  } finally { await b.close(); }
  process.exit(bad ? 2 : 0);
})().catch((e) => { console.error("확인 실패:", e && e.message); process.exit(1); });
