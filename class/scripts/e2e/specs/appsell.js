/* 앱에서 디지털 상품 결제 숨기기 (2026-12-24 · shared/appsell.js) — 구글 결제(결제 선택) 연동 전까지 두고클래스 앱(사용자 에이전트 DoogoClassApp/)은
 *  VOD · 전자책 · LIVE · 1:1 코칭권 · TEA TIME 을 팔지 않아요 (Google Play 결제 정책 · 종이책 · 오프라인 클래스는 실물 · 현장이라 그대로)
 *  · 웹(앱 아님): 상세 가격 · ‘수강신청’(결제 화면으로) · 카드 가격 · 가입 쿠폰 안내 · 소개 문구 모두 그대로
 *  · 앱: 유료 VOD 상세는 가격 · 수강권 · 쿠폰 · 환불 안내 없이 ‘찜하기’ 하나 (휴대폰 아래 막대도) · 카드에 가격 없음
 *        결제 화면 주소로 바로 와도 상세로 · 가입 쿠폰 안내 없음 · 소개 문구는 결제 대신 다른 말 · ‘웹에서 사세요’ 같은 안내도 없음
 *  · 앱에서도 종이책은 가격 · ‘구매하기’ · 결제 화면 그대로
 *  · 예전 화면(dc_next=off) = React 화면(dc_next=all) (Next.js 서버에서만) · 휴대폰 · PC(태블릿 크기) 둘 다
 *  서버 막기(앱에서 온 유료 디지털 주문 403)는 서버 시험(vod-test 87-1)이 확인해요 */
"use strict";
const fs = require("fs");
const path = require("path");
const F = require("./_flows.js");
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 DoogoClassApp/1.0";
const PHONE = { width: 390, height: 844 }, PC = { width: 1280, height: 900 };
const VOD = "v8", BOOK = "b1"; // v8: 수강권(6 · 12개월) · 1:1 코칭권이 있는 VOD · b1: 종이책
const WON = /\d원/;

/** 상세 화면 상태 — 결제 화면 링크 수 · 맨 위 가격 · 수강권 · 쿠폰 받기 · 환불 안내 · 가격 카드 버튼 · 휴대폰 아래 막대 */
const pdState = (page, pid) => page.evaluate((pid) => {
  const q = (s) => document.querySelector(s), t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
  return {
    co: document.querySelectorAll('a[href*="/vod/checkout/"]').length,
    coMine: document.querySelectorAll('a[href*="/vod/checkout/' + pid + '"]').length,
    hp: t(q("#vd-pdt-info .vd-hp")), plans: !!q("#vd-pdt-info .vd-plans"), plansSec: !!q(".vd-pd-plans"), cpdl: !!q(".vd-cpdl"), note: !!q("#vd-pdt-info .vd-buy-note"),
    cta: t(q("#vd-pdt-info .vd-pc-btns .vd-btn")), subLike: document.querySelectorAll('#vd-pdt-info .vd-pc-sub [data-v="like"]').length, share: !!q('#vd-pdt-info .vd-pc-sub [data-v="share"]'), fbarP: t(q("#vd-fbar .vd-fbar-p")), fbarCta: t(q("#vd-fbar .vd-fbar-cta")),
    info: t(q("#vd-pdt-info")).slice(0, 600), app: !!window.DC_APP && document.documentElement.classList.contains("dc-app")
  };
}, pid);
/** 홈 카드: VOD(▶) 카드 수 · 그중 ‘…원’ 가격이 보이는 카드 수 · 종이책 카드 중 가격이 보이는 카드 수 */
const cardState = (page) => page.evaluate(() => {
  const cs = Array.from(document.querySelectorAll(".vd-card")), won = (c) => /\d원/.test((c.querySelector(".vd-cprice") || {}).textContent || "");
  const vod = cs.filter((c) => c.querySelector(".vd-thumb.vd-th-vod, .vd-thumb.vd-th-ebook, .vd-thumb.vd-th-live"));
  return { vod: vod.length, vodWon: vod.filter(won).length, bookWon: cs.filter((c) => c.querySelector(".vd-thumb.vd-th-book")).filter(won).length };
});
const where = (page) => page.evaluate(() => location.pathname + location.hash);
/** 화면 글 전부 (접힌 자주 묻는 질문까지 · script · style 글은 빼고) */
const allText = (page) => page.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(n.parentElement.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  let t = ""; while (w.nextNode()) t += w.currentNode.nodeValue + " ";
  return t.replace(/\s+/g, " ");
});
const OWNED = "v5"; // 체험 계정이 가진 VOD (1:1 코칭권 · TEA TIME 이 있어요)
/** 산 강의 상세 + 두잉고 VOD 강의실 첫 화면의 결제 화면 링크 수 (코칭권 · TEA TIME · 연장권) */
async function ownedLinks(page, base, L) {
  await L.open(page, base, "/vod/p/" + OWNED); await page.waitForTimeout(1200);
  const pd = await page.evaluate((pid) => ({ own: !!document.querySelector('#vd-pdt-info a[href*="/vod/learn/' + pid + '"], #vd-pdt-info [data-v="dg"]'), co: document.querySelectorAll('a[href*="/vod/checkout/' + pid + '"]').length }), OWNED);
  await page.goto(base + "/vod/dg", { waitUntil: "load" }); await page.waitForTimeout(2000);
  const go = await page.$('[data-v="dg"][data-p="' + OWNED + '"]') || await page.$('[data-v="dg"]');
  if (go) { await Promise.all([page.waitForNavigation({ waitUntil: "load", timeout: 15000 }).catch(() => {}), go.click()]); await page.waitForTimeout(2500); }
  await L.ready(page).catch(() => {});
  await L.open(page, base, "/home"); await page.waitForTimeout(1500); // 강의실 첫 화면 (‘강사님과 직접’ 1:1 코칭 · TEA TIME 카드가 있는 곳)
  const dg = await page.evaluate(() => ({ in: !!(window.DB && DB.session.student && DB.session.student()), co: document.querySelectorAll('a[href*="/vod/checkout/"]').length, adds: document.querySelectorAll(".vh-add").length, at: location.pathname + location.hash }));
  return { pd, dg };
}

module.exports = {
  title: "앱에서 디지털 상품 결제 숨기기 (웹은 그대로 · 앱: VOD 가격 · 구매 없음 · 찜하기만 · 결제 주소 막기 · 종이책은 그대로)",
  async run({ base, info, browser, run, L }) {
    const em = info.vodDemo.email, pw = info.vodDemo.pw, next = process.env.E2E_SERVER === "next";
    const shotDir = process.env.E2E_APPSHOTS || "";
    if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
    const shot = async (page, name) => { if (shotDir) await page.screenshot({ path: path.join(shotDir, name + ".png"), fullPage: false }).catch(() => {}); };

    for (const mode of next ? ["off", "all"] : ["off"]) {
      const tag = mode === "off" ? "예전 화면" : "React";
      // 1) 웹 (앱 아님 · 로그인 전 · 휴대폰): 그대로
      {
        const page = await L.newPage(browser, { viewport: PHONE });
        run.watch(page, "웹 " + tag);
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/vod/p/" + VOD); await page.waitForTimeout(900);
        const s = await pdState(page, VOD), all = await allText(page);
        await run.check(/수강 중인 회원만 살 수/.test(all) && /원\)으로 해요/.test(all) && /구매하면 바로/.test(all) && /결제 전에 무료 미리보기로/.test(all), "웹(" + tag + "): 이용 안내 · 자주 묻는 질문 글 그대로 (코칭권 가격 · 구매하면 바로)", all.slice(0, 200), page);
        await run.check(!s.app && s.coMine >= 1 && WON.test(s.hp + s.info) && s.plans && WON.test(s.fbarP) && s.subLike === 1 && s.share,
          "웹(" + tag + "): VOD 상세에 가격 · 수강권 · 결제 화면 링크 · 아래 막대 가격 · ‘찜 · 공유하기’ 줄 그대로", s, page);
        await L.open(page, base, "/vod"); await page.waitForTimeout(900);
        const c = await cardState(page);
        const hb = await L.bodyText(page);
        await run.check(c.vod > 0 && c.vodWon > 0 && /알림 받고 할인/.test(hb), "웹(" + tag + "): 홈 카드에 VOD 가격 · ‘오픈 예정’ 칸 제목(알림 받고 할인) 그대로", c, page);
        await L.open(page, base, "/vod/about"); await page.waitForTimeout(700);
        const ab = await L.bodyText(page);
        await run.check(/돈을 내고 들을 이유/.test(ab) && !/믿고 들을 이유/.test(ab) && /결제하면 강사님의/.test(ab), "웹(" + tag + "): 소개 페이지 문구 그대로", ab.slice(0, 300), page);
        await L.open(page, base, "/vod/signup"); await page.waitForTimeout(600);
        await run.check(!!(await page.$(".vd-auth-gift")), "웹(" + tag + "): 가입 화면 ‘5,000원 할인 쿠폰’ 안내 그대로", await L.text(page, ".vd-auth"), page);
        await L.open(page, base, "/doinggo"); await page.waitForTimeout(900);
        const dw = await allText(page);
        await run.check(/결제는 어떻게 하나요/.test(dw) && /무통장 입금/.test(dw), "웹(" + tag + "): 두잉고 소개 페이지 결제 안내(무통장 입금) 그대로", dw.slice(0, 200), page);
        await page.context().close();
      }
      // 2) 앱 (로그인 전 · 휴대폰): VOD 는 찜하기만 · 종이책은 그대로
      {
        const page = await L.newPage(browser, { viewport: PHONE, userAgent: UA });
        run.watch(page, "앱 " + tag);
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/vod/p/" + VOD); await page.waitForTimeout(900);
        const s = await pdState(page, VOD);
        await shot(page, "app-" + mode + "-phone-vod");
        await run.check(s.app && s.co === 0 && !s.hp && !s.plans && !s.plansSec && !s.cpdl && !s.note && /찜/.test(s.cta) && !WON.test(s.info) && !WON.test(s.fbarP) && /찜/.test(s.fbarCta) && s.subLike === 0 && s.share,
          "앱(" + tag + " · 휴대폰): VOD 상세에 가격 · 수강권 · 쿠폰 · 환불 안내 · 결제 링크 없이 ‘찜하기’ 하나 (아래 막대도 · 아래 줄은 ‘공유하기’만)", s, page);
        const body = await L.bodyText(page), all = await allText(page);
        await run.check(!/웹(사이트)?에서 (결제|구매|사|신청)|홈페이지에서 (결제|구매)|브라우저에서 (결제|구매)/.test(body), "앱(" + tag + "): ‘웹에서 결제하세요’ 같은 안내 없음", body.slice(0, 200), page);
        // 이용 안내 · 자주 묻는 질문(접힌 곳까지): 코칭권 · TEA TIME 가격 · ‘살 수 있어요’ · ‘결제 전에’ · ‘구매하면 바로’ 없이
        await run.check(/1:1 코칭권\(\d+회 · \d+일\)으로 해요/.test(all) && !/수강 중인 회원만 살 수/.test(all) && !/결제 전에 무료 미리보기로/.test(all) && !/구매하면 바로/.test(all) && /무료 미리보기로 먼저 확인해 보세요/.test(all),
          "앱(" + tag + "): 이용 안내 · 자주 묻는 질문에 코칭권 가격 · ‘살 수 있어요’ · ‘결제 전에’ · ‘구매하면’ 없음", all.slice(0, 200), page);
        await L.open(page, base, "/vod/p/" + BOOK); await page.waitForTimeout(900);
        const b = await pdState(page, BOOK);
        await shot(page, "app-" + mode + "-phone-book");
        await run.check(b.coMine >= 1 && WON.test(b.hp + b.info), "앱(" + tag + "): 종이책 상세는 가격 · ‘구매하기’(결제 화면 링크) 그대로", b, page);
        await L.open(page, base, "/vod"); await page.waitForTimeout(900);
        const c = await cardState(page);
        await shot(page, "app-" + mode + "-phone-home");
        const hb = await L.bodyText(page);
        await run.check(c.vod > 0 && c.vodWon === 0 && /먼저 알림 받기/.test(hb) && !/알림 받고 할인/.test(hb), "앱(" + tag + "): 홈 카드에 VOD · 전자책 · LIVE 가격이 없어요 · ‘오픈 예정’ 칸은 ‘먼저 알림 받기’", c, page);
        await L.open(page, base, "/vod/about"); await page.waitForTimeout(700);
        const ab = await L.bodyText(page);
        await run.check(/믿고 들을 이유/.test(ab) && !/돈을 내고 들을 이유/.test(ab) && !/결제하면 바로 시작/.test(ab) && !/결제하면 강사님의/.test(ab) && /수강을 시작하면 강사님의/.test(ab), "앱(" + tag + "): 소개 페이지는 결제 대신 다른 말", ab.slice(0, 300), page);
        await L.open(page, base, "/vod/signup"); await page.waitForTimeout(600);
        await run.check(!(await page.$(".vd-auth-gift")), "앱(" + tag + "): 가입 화면에 쿠폰 안내 없음", await L.text(page, ".vd-auth"), page);
        await L.open(page, base, "/doinggo"); await page.waitForTimeout(900);
        const da = await allText(page);
        await run.check(/다음 기수는 어떻게 여나요/.test(da) && !/결제는 어떻게 하나요/.test(da) && !/무통장 입금|세금계산서/.test(da), "앱(" + tag + "): 두잉고 소개 페이지에 앱 밖 결제 안내(무통장 입금 · 세금계산서) 없음", da.slice(0, 200), page);
        await page.context().close();
      }
      // 3) 앱 (PC · 태블릿 크기): VOD 상세도 같게
      {
        const page = await L.newPage(browser, { viewport: PC, userAgent: UA });
        run.watch(page, "앱 PC " + tag);
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/vod/p/" + VOD); await page.waitForTimeout(900);
        const s = await pdState(page, VOD);
        await shot(page, "app-" + mode + "-pc-vod");
        await run.check(s.app && s.co === 0 && !s.hp && !s.plans && !s.cpdl && !s.note && /찜/.test(s.cta) && !WON.test(s.info),
          "앱(" + tag + " · PC): VOD 상세에 가격 · 결제 링크 없이 ‘찜하기’ 하나", s, page);
        await page.context().close();
      }
      // 3-1) 웹 (같은 체험 계정 · 로그인): 산 강의 상세 · 두잉고 강의실의 코칭권 · TEA TIME 결제 링크는 그대로 (앱 확인이 헛돌지 않게)
      {
        const page = await L.newPage(browser, { viewport: PHONE });
        run.watch(page, "웹 회원 " + tag);
        await F.member(page, base, em, pw);
        await L.reactCookie(page, base, mode);
        const owned = await ownedLinks(page, base, L);
        await run.check(owned.pd.own && owned.pd.co >= 1 && owned.dg.in && owned.dg.co >= 1, "웹(" + tag + "): 산 강의 상세 · 두잉고 강의실에 코칭권 · TEA TIME 결제 링크 그대로", owned, page);
        await page.context().close();
      }
      // 4) 앱 (로그인): 결제 화면 주소로 바로 와도 VOD 는 상세로 · 종이책 결제 화면은 그대로
      {
        const page = await L.newPage(browser, { viewport: PHONE, userAgent: UA });
        run.watch(page, "앱 회원 " + tag);
        await F.member(page, base, em, pw);
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/vod/checkout/" + VOD + "?plan=365"); await page.waitForTimeout(1500);
        const w1 = await where(page);
        await L.open(page, base, "/vod/checkout/" + VOD + "?item=coach"); await page.waitForTimeout(1500);
        const w2 = await where(page);
        await run.check(w1.indexOf("/vod/checkout/") < 0 && w2.indexOf("/vod/checkout/") < 0, "앱(" + tag + "): VOD 수강권 · 코칭권 결제 화면 주소로 와도 결제 화면이 열리지 않아요", { w1, w2 }, page);
        // 산 강의(체험 계정 v5 — 1:1 코칭권 · TEA TIME 이 있는 VOD): 상세 · 두잉고 강의실에 코칭권 · TEA TIME · 연장권 결제 링크가 없어요
        const owned = await ownedLinks(page, base, L);
        await run.check(owned.pd.own && owned.pd.co === 0 && owned.dg.in && owned.dg.co === 0, "앱(" + tag + "): 산 강의 상세 · 두잉고 강의실에 코칭권 · TEA TIME · 연장권 결제 링크 없음 (강의 보기는 그대로)", owned, page);
        await L.open(page, base, "/vod/checkout/" + BOOK); await page.waitForTimeout(1500);
        const w3 = await where(page);
        await shot(page, "app-" + mode + "-phone-book-checkout");
        await run.check(w3.indexOf("/vod/checkout/" + BOOK) >= 0, "앱(" + tag + "): 종이책 결제 화면은 그대로 열려요", { w3 }, page);
        await page.context().close();
      }
    }
  }
};
