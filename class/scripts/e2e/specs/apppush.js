/* 앱 푸시 알림 화면 (2026-12-16 · app-push.js) — 앱처럼(사용자 에이전트 DoogoClassApp/) 열고, 네이티브 다리(Capacitor · FirebaseMessaging)는 가짜로 넣어요
 *  · 웹(앱 아님): 마이 메뉴에 ‘알림 설정’이 없고 /vod/my/push 는 마이 홈 · 알림 안내도 안 떠요
 *  · 앱: 로그인하고 홈에 오면 한 번 ‘앱 알림을 켜 둘까요?’ → ‘알림 받기’ → 휴대폰 권한 허용 → 이 기기 등록(push-reg)
 *  · 마이 › 알림 설정(기기 관리 다음): 켜짐 · 받을 알림 끄고 켜기(push-set · 다시 열어도 그대로) · 이 기기 알림 끄기(push-off) · 다시 켜기
 *  · 알림을 누르면 그 화면으로 (앱 안 주소 #/… 만) · 앱을 보는 중 온 알림은 화면 위에 잠깐 (안드로이드) → 누르면 그 화면
 *  · 로그아웃하면 이 기기 토큰을 함께 보내 서버에서 빼요
 *  · 예전 화면(dc_next=off) = React 화면(dc_next=all) 같은 모양 (Next.js 서버에서만)
 *  · 알림을 받을 수 없는 앱 판(Firebase 설정 파일 전 · Play 내부 테스트 v5 — getToken 이 ‘설정 없음’으로 거절): 첫 안내 · 권한 창 · 등록 없이 ‘다음 앱 업데이트부터’
 *  알림을 실제로 보내는 열쇠(FIREBASE_SA)는 시험 서버에 없어요 — 보내기는 서버 시험(vod-test 20)이 가짜 FCM 으로 확인해요 */
"use strict";
const F = require("./_flows.js");
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 DoogoClassApp/1.0";
const TOK = "fcmE2eTok_" + "e".repeat(40);
const PHONE = { width: 390, height: 844 };

/** 가짜 네이티브 다리 (페이지가 열릴 때마다) — 권한은 localStorage e2e:perm (prompt → 허용하면 granted) · 알림 이벤트는 window.__fcm.fire */
function bridge(tok) {
  const L = {};
  const perm = () => { try { return localStorage.getItem("e2e:perm") || "prompt"; } catch (e) { return "prompt"; } };
  window.__fcm = { L, asked: 0, fire: (ev, data) => (L[ev] || []).forEach((cb) => cb(data)) };
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => "android",
    Plugins: {
      App: { getInfo: async () => ({ version: "1.0", build: "7" }) },
      FirebaseMessaging: {
        checkPermissions: async () => ({ receive: perm() }),
        requestPermissions: async () => { window.__fcm.asked++; localStorage.setItem("e2e:perm", "granted"); return { receive: "granted" }; },
        getToken: async () => ({ token: tok }),
        addListener: (ev, cb) => { (L[ev] = L[ev] || []).push(cb); return Promise.resolve({ remove() {} }); }
      }
    }
  };
}
/** 알림을 받을 수 없는 앱 판 (Firebase 설정 파일을 넣기 전 — Play 내부 테스트 v5): getToken 이 안드로이드 모양 그대로 거절 */
function bridgeNoFb() {
  window.__fcm = { asked: 0 };
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => "android",
    Plugins: {
      App: { getInfo: async () => ({ version: "1.0", build: "5" }) },
      FirebaseMessaging: {
        checkPermissions: async () => ({ receive: "prompt" }),
        requestPermissions: async () => { window.__fcm.asked++; return { receive: "granted" }; },
        getToken: async () => { throw new Error("Default FirebaseApp is not initialized in this process com.doogoclass.app. Make sure to call FirebaseApp.initializeApp(Context) first."); },
        addListener: () => Promise.resolve({ remove() {} })
      }
    }
  };
}
/** /api/vod-auth 로 간 요청 중 action 이 a 인 것 (본문) */
function authLog(page) {
  const got = [];
  page.on("request", (r) => { if (/\/api\/vod-auth$/.test(r.url().split("?")[0]) && r.method() === "POST") { try { got.push(JSON.parse(r.postData() || "{}")); } catch (e) { /* 본문 없음 */ } } });
  return (a) => got.filter((b) => b.action === a);
}
const menu = (page) => page.evaluate(() => Array.from(document.querySelectorAll(".vd-my-side a, .vd-my-side button")).map((x) => x.textContent.replace(/\s+/g, " ").trim()).filter(Boolean));
const cardTxt = (page) => page.evaluate(() => Array.from(document.querySelectorAll(".dcp-card")).map((x) => x.textContent.replace(/\s+/g, " ").trim()).join(" | "));
const waitCard = (page, re) => page.waitForFunction((src) => { const t = Array.from(document.querySelectorAll(".dcp-card")).map((x) => x.textContent).join(" "); return new RegExp(src).test(t); }, re.source, { timeout: 8000 }).catch(() => {});
const path0 = (page) => page.evaluate(() => location.pathname + location.hash);

module.exports = {
  title: "앱 푸시 알림 화면 (웹은 그대로 · 앱: 첫 안내 · 알림 설정 · 알림 누르면 그 화면 · 로그아웃)",
  async run({ base, info, browser, run, L }) {
    const em = info.vodDemo.email, pw = info.vodDemo.pw, next = process.env.E2E_SERVER === "next";

    // 1) 웹 (앱 아님): 메뉴 · 주소 · 안내 모두 예전 그대로
    {
      const page = await L.newPage(browser, { viewport: PHONE });
      run.watch(page, "웹");
      await F.member(page, base, em, pw);
      for (const mode of next ? ["off", "all"] : ["off"]) {
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/vod/my/push");
        await page.waitForTimeout(1800);
        const m = await menu(page), h2 = await L.text(page, ".vd-my-h2");
        await run.check(!(await page.evaluate(() => !!window.DC_APP)) && m.length > 3 && m.indexOf("알림 설정") < 0 && h2 === "홈" && !(await page.$(".dcp-bg")) && !(await page.$("[data-dcp-mount]")) && (await page.evaluate(() => !!(window.DCPush && !window.DCPush.available()))),
          "웹(" + mode + "): 마이 메뉴에 ‘알림 설정’ 없음 · /vod/my/push 는 마이 홈 · 알림 안내 안 떠요", { m, h2 }, page);
      }
      await page.context().close();
    }

    // 2) 앱 · 예전 화면: 첫 안내 → 알림 받기 → 등록 → 알림 설정 → 알림 누르기 → 끄기 · 켜기 → 로그아웃
    const page = await L.newPage(browser, { viewport: PHONE, userAgent: UA });
    await page.context().addInitScript(bridge, TOK);
    run.watch(page, "앱");
    const sent = authLog(page);
    await F.member(page, base, em, pw);
    await L.reactCookie(page, base, "off");
    await L.open(page, base, "/vod");
    await page.waitForSelector(".dcp-bg .dcp-sheet", { timeout: 6000 }).catch(() => {});
    const sheet = await L.text(page, ".dcp-sheet");
    await run.check((await page.evaluate(() => !!window.DC_APP && document.documentElement.classList.contains("dc-app"))) && /앱 알림을 켜 둘까요\?/.test(sheet || "") && /광고 알림은 보내지 않아요/.test(sheet || "") && !sent("push-reg").length,
      "앱: 로그인하고 홈에 오면 한 번 ‘앱 알림을 켜 둘까요?’ (광고 알림은 안 보낸다는 말 · 아직 등록 안 함)", { sheet }, page);
    await page.click('.dcp-sheet [data-dcp="yes"]');
    await page.waitForFunction(() => { try { return !!localStorage.getItem("dc:push:tok"); } catch (e) { return false; } }, null, { timeout: 8000 }).catch(() => {});
    const reg = sent("push-reg")[0] || {};
    await run.check(!(await page.$(".dcp-bg")) && (await page.evaluate(() => window.__fcm.asked)) === 1 && reg.token === TOK && reg.platform === "android" && reg.ver === "1.0-7",
      "‘알림 받기’ → 휴대폰 권한 창(한 번) → 이 기기를 서버에 등록 (토큰 · 안드로이드 · 앱 버전)", { reg: Object.assign({}, reg, { token: reg.token ? reg.token.slice(0, 8) + "…" : "" }) }, page);
    // 다시 홈에 와도 안내는 다시 안 떠요 (30일)
    await L.open(page, base, "/vod");
    await page.waitForTimeout(2200);
    await run.check(!(await page.$(".dcp-bg")), "안내는 한 번만 (다시 홈에 와도 안 떠요)", null, page);

    // 마이 › 알림 설정
    await L.open(page, base, "/vod/my/push");
    await waitCard(page, /켜짐/);
    const m2 = await menu(page), ct = await cardTxt(page);
    await run.check(m2.indexOf("알림 설정") === m2.indexOf("기기 관리") + 1 && (await L.text(page, ".vd-my-h2")) === "알림 설정" && /이 기기 알림 켜짐/.test(ct) && /서버를 준비하고 있어서/.test(ct) && !(await page.$('[data-dcp="test"]')) &&
      (await page.$$eval("[data-dcp-k]", (xs) => xs.map((x) => x.getAttribute("data-dcp-k") + ":" + x.checked).join())) === "answer:true,order:true",
      "마이 › 알림 설정(앱에서만 · 기기 관리 다음): 이 기기 켜짐 · 보내는 서버 준비 중 안내(시험 알림 단추 없음) · 받을 알림 두 가지 켜짐", { m2, ct }, page);
    await page.click('[data-dcp-k="answer"]');
    await page.waitForFunction(() => /알림 설정을 저장했어요/.test((document.querySelector(".dcp-msg") || {}).textContent || ""), null, { timeout: 6000 }).catch(() => {});
    const setB = sent("push-set").slice(-1)[0] || {};
    await L.open(page, base, "/vod/my/push");
    await waitCard(page, /켜짐/);
    await run.check(JSON.stringify(setB.off) === '["answer"]' && (await page.$$eval("[data-dcp-k]", (xs) => xs.map((x) => x.getAttribute("data-dcp-k") + ":" + x.checked).join())) === "answer:false,order:true",
      "‘1:1 문의 답변’을 끄면 서버에 저장 · 다시 열어도 꺼진 그대로", { setB }, page);
    await page.click('[data-dcp-k="answer"]');
    await page.waitForFunction(() => /알림 설정을 저장했어요/.test((document.querySelector(".dcp-msg") || {}).textContent || ""), null, { timeout: 6000 }).catch(() => {});

    // 알림 누르기 (앱이 꺼져 있다가 눌러서 열림 · 보는 중) — 앱 안 주소만
    await page.evaluate(() => window.__fcm.fire("notificationActionPerformed", { notification: { data: { kind: "order", link: "#/vod/my/orders" } } }));
    await page.waitForFunction(() => /\/vod\/my\/orders/.test(location.pathname + location.hash), null, { timeout: 5000 }).catch(() => {});
    const p1 = await path0(page);
    await page.evaluate(() => window.__fcm.fire("notificationActionPerformed", { notification: { data: { link: "https://evil.example.com/x" } } }));
    await page.waitForTimeout(600);
    const p2 = await path0(page);
    await run.check(/\/vod\/my\/orders/.test(p1) && p2 === p1, "알림을 누르면 그 화면으로 (주문 내역) · 앱 밖 주소는 안 열어요", { p1, p2 }, page);
    await page.evaluate(() => window.__fcm.fire("notificationReceived", { notification: { title: "1:1 문의에 답변이 왔어요", body: "고객센터 · 1:1 문의에서 답변을 확인해 보세요.", data: { kind: "answer", link: "#/vod/my/help" } } }));
    await page.waitForSelector(".dcp-toast", { timeout: 3000 }).catch(() => {});
    const tt = await L.text(page, ".dcp-toast");
    await page.click(".dcp-toast").catch(() => {});
    await page.waitForFunction(() => /\/vod\/my\/help/.test(location.pathname + location.hash), null, { timeout: 5000 }).catch(() => {});
    await run.check(/답변이 왔어요/.test(tt || "") && /\/vod\/my\/help/.test(await path0(page)) && !(await page.$(".dcp-toast")), "앱을 보는 중 온 알림은 화면 위에 잠깐 (안드로이드) → 누르면 그 화면 (고객센터)", { tt }, page);

    // 이 기기 알림 끄기 · 다시 켜기
    await L.open(page, base, "/vod/my/push");
    await waitCard(page, /켜짐/);
    await page.click('[data-dcp="off"]');
    await waitCard(page, /꺼짐/);
    const offB = sent("push-off").slice(-1)[0] || {}, ct2 = await cardTxt(page);
    await run.check(offB.token === TOK && /이 기기 알림 꺼짐/.test(ct2) && !!(await page.$('[data-dcp="on"]')), "‘이 기기 알림 끄기’ → 서버에서 이 기기를 빼요 · 꺼짐 · ‘알림 켜기’ 단추", { ct2 }, page);
    await L.open(page, base, "/vod");
    await page.waitForTimeout(2200);
    const nReg = sent("push-reg").length;
    await run.check(nReg === 1, "끈 기기는 앱을 다시 열어도 저절로 다시 등록하지 않아요", { nReg }, page);
    await L.open(page, base, "/vod/my/push");
    await waitCard(page, /꺼짐/);
    await page.click('[data-dcp="on"]');
    await waitCard(page, /켜짐/);
    await run.check(sent("push-reg").length === 2 && /알림을 켰어요/.test(await cardTxt(page)), "‘알림 켜기’ → 다시 등록 · 켜짐", null, page);

    // 3) React 화면: 같은 칸 · 같은 모양 (Next.js 서버에서만)
    if (next) {
      const sh = {};
      for (const mode of ["off", "all"]) {
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/vod/my/push");
        await waitCard(page, /켜짐/);
        await page.waitForTimeout(300);
        sh[mode] = { shape: await L.domShape(page), react: await page.evaluate(() => !!window.DC_REACT_PAGE) };
      }
      const d = L.shapeDiff(sh.off.shape, sh.all.shape);
      await run.check(!sh.off.react && sh.all.react && !d, "React 화면(/vod/my/push): 예전 화면과 같은 모양 · 같은 칸(app-push.js)", d, page);
      // React 화면에서도 받을 알림 저장
      await page.click('[data-dcp-k="order"]');
      await page.waitForFunction(() => /알림 설정을 저장했어요/.test((document.querySelector(".dcp-msg") || {}).textContent || ""), null, { timeout: 6000 }).catch(() => {});
      const setR = sent("push-set").slice(-1)[0] || {};
      await page.click('[data-dcp-k="order"]');
      await page.waitForFunction(() => /알림 설정을 저장했어요/.test((document.querySelector(".dcp-msg") || {}).textContent || ""), null, { timeout: 6000 }).catch(() => {});
      await run.check(JSON.stringify(setR.off) === '["order"]', "React 화면에서도 받을 알림 끄고 켜기 (서버 저장)", { setR }, page);
      await L.reactCookie(page, base, "off");
    }

    // 로그아웃: 이 기기 토큰을 함께 보내요
    await L.open(page, base, "/vod/my");
    await F.logout(page);
    await page.waitForFunction(() => !(window.DB && DB.remote.me && DB.remote.me.vod), null, { timeout: 8000 }).catch(() => {});
    const out = sent("logout").slice(-1)[0] || {};
    await run.check(out.push === TOK && !(await F.serverMe(page) || {}).vod, "로그아웃: 이 기기 알림 토큰을 함께 보내 서버에서 빼요 (다음 사람이 이 폰으로 내 알림을 받지 않게)", { push: out.push ? "있음" : "없음" }, page);
    await page.context().close();

    // 4) 알림을 받을 수 없는 앱 판 (Firebase 설정 파일 전 · Play 내부 테스트 v5): 첫 안내 · 권한 창 · 등록 없이 ‘다음 앱 업데이트부터’
    {
      const p4 = await L.newPage(browser, { viewport: PHONE, userAgent: UA });
      await p4.context().addInitScript(bridgeNoFb);
      run.watch(p4, "앱 v5");
      const sent4 = authLog(p4);
      await F.member(p4, base, em, pw);
      await L.reactCookie(p4, base, "off");
      await L.open(p4, base, "/vod");
      await p4.waitForTimeout(2600);
      const noSheet = !(await p4.$(".dcp-bg")), txt = {};
      for (const mode of next ? ["off", "all"] : ["off"]) {
        await L.reactCookie(p4, base, mode);
        await L.open(p4, base, "/vod/my/push");
        await waitCard(p4, /다음 앱 업데이트부터/);
        txt[mode] = { ct: await cardTxt(p4), on: !!(await p4.$('[data-dcp="on"]')) };
      }
      await run.check(noSheet && (await p4.evaluate(() => window.__fcm.asked)) === 0 && !sent4("push-reg").length && Object.keys(txt).every((k) => /이 앱 버전은 아직 알림을 받을 수 없어요\. 다음 앱 업데이트부터 켤 수 있어요\./.test(txt[k].ct) && !txt[k].on),
        "알림을 받을 수 없는 앱 판(Firebase 설정 파일 전 · Play 내부 테스트 v5): ‘알림을 켜 둘까요?’ · 휴대폰 권한 창 · 등록 없음 · 알림 설정은 ‘다음 앱 업데이트부터’(켜기 단추 없음) — 예전 화면 · React", { noSheet, txt }, p4);
      await L.reactCookie(p4, base, "off");
      await p4.context().close();
    }
  }
};
