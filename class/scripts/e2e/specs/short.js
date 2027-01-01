/* 짧은 링크 doogoclass.com/s/<코드> (2027-01-01 대표님 요청 — 부알남 링크 줄이기 · 온드미디어 RS 홍보 링크 줄이기 · 누구나 클래스 공유)
 *  1) 누구나: 클래스 상세 › 공유하기 › ‘짧은 링크 만들기’ → 주소 칸 + 복사 (예전 화면 · React 같은 코드 · 같은 클래스는 늘 같은 짧은 링크)
 *  2) 이동 /s/<코드>: 302 → 그 클래스 · 캐시 안 함 · 검색 안 올림 · 사람이 누른 GET 만 셈(링크 미리보기 로봇 · HEAD 는 안 셈) · 붙어 온 utm 값은 더함 · 없는 코드는 스토어 첫 화면
 *  3) 온드미디어 센터 › 홍보 링크 ‘짧은 링크’ → ?rs= 가 붙은 홍보 링크의 짧은 링크 (예전 화면 · React)
 *  4) 마스터 › 온드미디어 RS › 짧은 링크: 목록 · 누른 수 · 별칭 만들기(예: bual) · 고치기 · 지우기 / 채널 성과 › 클래스별 홍보 링크의 짧은 링크 버튼
 *  · 시험 DB 의 가짜 데이터만 써요 */
"use strict";
const FL = require("./_flows.js");
const UA_KAKAO = "Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 KAKAOTALK 10.8.0";
const UA_BOT = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";
const CODE6 = /^[2-9a-km-np-z]{6}$/;
const ALIAS = "bual-e2e";
const toastHas = (page, re, ms) => page.waitForFunction((src) => new RegExp(src).test(Array.from(document.querySelectorAll("#toast-root .toast")).map((t) => t.textContent).join(" | ")), re.source, { timeout: ms || 8000 }).then(() => true, () => false);
// 누른 수 시험: 사람마다 다른 접속 주소(x-forwarded-for — Vercel 이 실제 주소로 넣어 줘요 · 시험 서버는 보낸 값 그대로)
const IP_A = "203.0.113.11", IP_B = "203.0.113.12";
const codeOf = (u) => { const m = /\/s\/([^/?#]+)$/.exec(String(u || "")); return m ? m[1] : ""; };

module.exports = {
  title: "짧은 링크 · 공유 창 · 온드미디어 홍보 링크 · 마스터 별칭",
  async run({ base, info, browser, run, L }) {
    const apiCtx = await browser.newContext(), rq = apiCtx.request;
    const hop = async (p, ua, method, ip) => {
      const r = await rq.fetch(base + p, { method: method || "GET", maxRedirects: 0, headers: Object.assign({ "user-agent": ua || UA_KAKAO }, ip ? { "x-forwarded-for": ip } : {}) });
      const h = r.headers(); let loc = h.location || "";
      try { const u = new URL(loc, base); loc = (u.origin === new URL(base).origin ? "" : u.origin) + u.pathname + u.search; } catch (e) { /* 그대로 */ }
      return { status: r.status(), loc, cc: h["cache-control"] || "", robots: h["x-robots-tag"] || "" };
    };
    const make = async (body) => { const r = await rq.post(base + "/api/short", { data: Object.assign({ action: "make" }, body) }); let j = {}; try { j = await r.json(); } catch (e) { /* 본문 없음 */ } return { status: r.status(), json: j || {} }; };

    // 1) 공유 창 (누구나 · 로그인 안 함) — 예전 화면 · React
    const share = {};
    for (const mode of ["off", "all"]) {
      const page = await L.newPage(browser, { permissions: ["clipboard-read", "clipboard-write"] });
      run.watch(page, "공유 창 짧은 링크(" + mode + ")");
      let calls = 0;
      page.on("request", (r) => { try { if (new URL(r.url()).pathname === "/api/short") calls++; } catch (e) { /* 무시 */ } });
      await L.reactCookie(page, base, mode);
      await L.open(page, base, "/vod/p/v4"); await page.waitForTimeout(500);
      await page.locator('[data-v="share"][data-id="v4"]:visible').first().click();
      const has = await page.waitForSelector('.vd-modal-share .vd-share-mk[data-v="share-short"]', { timeout: 8000 }).then(() => true, () => false);
      const before = await page.evaluate(() => { const b = document.querySelector(".vd-modal-share .vd-share-mk"); return { txt: b ? b.textContent.replace(/\s+/g, " ").trim() : "", url: !!document.querySelector(".vd-modal-share [data-share-short-url]"), react: !!window.DC_REACT_PAGE }; });
      if (has) await page.click(".vd-modal-share .vd-share-mk");
      const made = await page.waitForSelector(".vd-modal-share [data-share-short-url]", { timeout: 8000 }).then(() => true, () => false);
      const t1 = await toastHas(page, /짧은 링크를 만들어 복사했어요/);
      const v = await page.evaluate(() => { const i = document.querySelector(".vd-modal-share [data-share-short-url]"); return i ? i.value : ""; });
      const clip1 = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
      await page.click('.vd-modal-share .vd-share-url.is-short button[data-v="share-short"]');
      const t2 = await toastHas(page, /짧은 링크를 복사했어요/);
      share[mode] = { v, code: codeOf(v) };
      await run.check(has && /짧은 링크 만들기/.test(before.txt) && !before.url && before.react === (mode === "all") && made && t1 && t2 && v === base + "/s/" + share[mode].code && CODE6.test(share[mode].code) && clip1 === v && calls === 1,
        "공유 창(" + (mode === "all" ? "React" : "예전 화면") + "): ‘짧은 링크 만들기’ → 주소 칸(" + (share[mode].code || "-") + ") + 복사 · 다시 누르면 서버에 묻지 않고 복사만", { before, made, t1, t2, v, clip1, calls }, page);
      await page.context().close();
    }
    const sc = share.off.code;
    await run.check(sc && share.all.code === sc, "같은 클래스는 예전 화면 · React · 다른 창에서 만들어도 같은 짧은 링크", share);

    // 2) 이동 · 누른 수 (요청 도구로 — 헤드리스 브라우저는 로봇으로 보고 세지 않아요)
    {
      const h1 = await hop("/s/" + sc, UA_KAKAO, "GET", IP_A), h2 = await hop("/s/" + sc.toUpperCase() + "?utm_source=kakao", UA_KAKAO, "GET", IP_B), hR = await hop("/s/" + sc, UA_KAKAO, "GET", IP_A), hH = await hop("/s/" + sc, UA_KAKAO, "HEAD"), hB = await hop("/s/" + sc, UA_BOT);
      const hN = await hop("/s/zz-none-e2e"), hBad = await hop("/s/..%2Fmeta"), hE = await hop("/s/" + sc + "/x");
      await run.check(h1.status === 302 && h1.loc === "/vod/p/v4" && /no-store/.test(h1.cc) && /noindex/.test(h1.robots) && h2.status === 302 && h2.loc === "/vod/p/v4?utm_source=kakao" && hR.status === 302 && hR.loc === "/vod/p/v4" && hH.status === 302 && hH.loc === "/vod/p/v4" && hB.status === 302 && hB.loc === "/vod/p/v4" &&
        hN.status === 302 && hN.loc === "/" && hBad.status === 302 && hBad.loc === "/",
        "/s/<코드> → 302 그 클래스 (대문자도 같음 · 캐시 안 함 · 검색 안 올림 · 붙어 온 utm 값 더함) · 없는 코드 · 이상한 코드는 스토어 첫 화면", { h1, h2, hR, hH, hB, hN, hBad, hE });
      const pg = await L.newPage(browser);
      run.watch(pg, "짧은 링크로 들어오기");
      await pg.goto(base + "/s/" + sc + "?utm_source=yt", { waitUntil: "load" }); await L.ready(pg).catch(() => {});
      const at = await pg.evaluate(() => location.pathname + location.search), h = await pg.evaluate(() => ((document.querySelector("h1") || {}).textContent || "").trim().length > 0);
      await run.check(at === "/vod/p/v4?utm_source=yt" && h, "브라우저로 짧은 링크를 열면 그 클래스 상세 페이지가 떠요 (utm 값 그대로)", { at, h }, pg);
      await pg.context().close();
    }

    // 3) 온드미디어 센터 › 홍보 링크 (체험 계정 owned · RS 코드 owndemo) — 예전 화면 · React
    let rsPid = "", rsCode = "";
    for (const mode of ["off", "all"]) {
      const page = await L.newPage(browser, { permissions: ["clipboard-read", "clipboard-write"] });
      run.watch(page, "온드미디어 홍보 링크 짧은 링크(" + mode + ")");
      await L.open(page, base, "/center/login?demo=owned");
      await page.waitForFunction(() => location.pathname.indexOf("/center/media") === 0, null, { timeout: 10000 }).catch(() => {});
      await L.reactCookie(page, base, mode);
      await L.open(page, base, "/center/media/links"); await page.waitForTimeout(600);
      const btns = await page.$$eval('[data-action="md-short"]', (bs) => bs.map((b) => ({ p: b.dataset.p, rs: b.dataset.rs, t: b.textContent.trim() })));
      const first = btns[0] || {};
      if (first.p) await page.click('[data-action="md-short"][data-p="' + first.p + '"]');
      const line = await page.waitForFunction((p) => { const b = document.querySelector('[data-action="md-short"][data-p="' + p + '"]'), row = b && b.closest(".md-link"), s = row && row.querySelector(".md-short"); const i = s && s.querySelector("input"); return i && /\/s\/[a-z0-9]+$/.test(i.value) ? i.value : (s && /\/s\/[a-z0-9]+/.test(s.textContent) ? s.textContent : false); }, first.p || "", { timeout: 8000 }).then((h) => h.jsonValue(), () => "");
      const t = await toastHas(page, /짧은 링크를 만들어 복사했어요/), clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
      const react = await page.evaluate(() => !!window.DC_REACT_PAGE);
      const c = codeOf(clip), mk = first.p ? await make({ pid: first.p, rs: first.rs }) : { json: {} }, hp = c ? await hop("/s/" + c, UA_KAKAO, "GET", mode === "all" ? "203.0.113.22" : "203.0.113.21") : {};
      if (!rsPid) { rsPid = first.p || ""; rsCode = c; }
      await run.check(btns.length > 0 && btns.every((b) => b.rs === "owndemo" && b.t === "짧은 링크") && react === (mode === "all") && !!line && t && CODE6.test(c) && String(line).indexOf("/s/" + c) >= 0 && mk.json.code === c && mk.json.to === "/vod/p/" + first.p + "?rs=owndemo" && hp.status === 302 && hp.loc === "/vod/p/" + first.p + "?rs=owndemo" && c === rsCode,
        "온드미디어 센터 › 홍보 링크(" + (mode === "all" ? "React" : "예전 화면") + "): 줄마다 ‘짧은 링크’(" + btns.length + "개) → 줄 아래 짧은 링크 + 복사 · /s/<코드> → ?rs=owndemo 가 붙은 홍보 링크 (계정 · 클래스가 같으면 늘 같은 코드)", { btns: btns.length, first, line, t, clip, mk: mk.json, hp, react }, page);
      await page.context().close();
    }

    // 4) 마스터 › 짧은 링크 · 채널 성과 › 클래스별 홍보 링크
    {
      // 누른 수: 사람(카카오톡 안 브라우저) 2명 = 위 h1 · h2 → 공유 링크 n=2 (h1 과 같은 곳에서 1분 안에 다시 누른 hR · HEAD · 로봇 · 헤드리스 브라우저는 안 셈)
      await new Promise((r) => setTimeout(r, 800));
      for (const mode of ["off", "all"]) {
        const page = await L.newPage(browser, { permissions: ["clipboard-read", "clipboard-write"] });
        run.watch(page, "마스터 짧은 링크(" + mode + ")");
        await FL.master(page, base, info);
        await L.reactCookie(page, base, mode);
        await L.open(page, base, "/center/master/vod-short");
        await page.waitForSelector(".sl-table, .sl-form", { timeout: 10000 }).catch(() => {});
        await page.waitForFunction(() => !document.querySelector(".sl-wait"), null, { timeout: 10000 }).catch(() => {});
        // 칸: 짧은 링크 | 종류 | 가는 곳 | 누른 수 | 마지막으로 누른 때 | 버튼
        const rows = await page.$$eval(".sl-table tbody tr", (trs) => trs.map((tr) => ({ c: Array.from(tr.cells).map((td) => td.textContent.replace(/\s+/g, " ").trim()), q: tr.dataset.slQ || "" })));
        const rowOf = (code) => rows.find((r) => r.q.split(" ")[0] === code);
        const rS = rowOf(sc), rR = rowOf(rsCode), react = await page.evaluate(() => !!window.DC_REACT_PAGE);
        const nav = await page.evaluate(() => !!document.querySelector('a[href$="master/vod-short"], [data-href$="master/vod-short"]'));
        // 공유 링크: 사람(카카오톡 안 브라우저)이 2번(위 2) — HEAD · 로봇 · 헤드리스 브라우저는 안 셈 / 온드미디어 링크: 위 3) 에서 사람 요청 2번
        const rowsOk = !!(rS && rS.c[0].indexOf(new URL(base).host + "/s/" + sc) === 0 && rS.c[1] === "클래스 공유" && /\/vod\/p\/v4/.test(rS.c[2]) && rS.c[3] === "2" && rS.c[4] &&
          rR && rR.c[1] === "온드미디어" && /\?rs=owndemo/.test(rR.c[2]) && rR.c[3] === "2");
        if (mode === "off") {
          await run.check(rows.length >= 2 && rowsOk && nav && !react,
            "마스터 › 짧은 링크(예전 화면): 메뉴 · 목록에 공유 링크(누른 수 2 — 사람만 · 같은 곳에서 1분 안 다시 누름은 한 번) · 온드미디어 링크(?rs=owndemo) · 종류 · 마지막으로 누른 때", { rows: rows.map((r) => r.c.slice(0, 5)), nav, react }, page);
          // 별칭 만들기 — 잘못된 이름 · 가는 곳은 화면에서 먼저 막아요
          await page.fill('#sl-form [name="code"]', "api"); await page.selectOption('#sl-form [name="pid"]', "v4");
          await page.click('#sl-form [type="submit"]');
          const tBad = await toastHas(page, /짧은 링크 이름은 소문자|못 쓰는|자동으로 만든/);
          await page.fill('#sl-form [name="code"]', ALIAS.toUpperCase()); await page.fill('#sl-form [name="memo"]', "시험 별칭");
          await page.click('#sl-form [type="submit"]');
          const tOk = await toastHas(page, new RegExp("‘[^’]*/s/" + ALIAS + "’ 별칭을 저장하고 복사했어요")), clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
          await page.waitForFunction((c) => Array.from(document.querySelectorAll(".sl-table tbody tr")).some((tr) => (tr.dataset.slQ || "").split(" ")[0] === c), ALIAS, { timeout: 8000 }).catch(() => {});
          const hA = await hop("/s/" + ALIAS), hA2 = await hop("/s/" + ALIAS + "?utm_source=yt");
          await run.check(tBad && tOk && clip === base + "/s/" + ALIAS && hA.status === 302 && hA.loc === "/vod/p/v4" && hA2.loc === "/vod/p/v4?utm_source=yt",
            "별칭 만들기: 못 쓰는 이름(api)은 막고 · ‘" + ALIAS + "’(대문자로 써도 소문자) → 부알남 상세 · 저장하면 복사 · /s/" + ALIAS + " 바로 이동", { tBad, tOk, clip, hA, hA2 }, page);
          // 고치기: 가는 곳을 바꿔도 짧은 링크 · 누른 수는 그대로
          await page.click('[data-action="sl-edit"][data-code="' + ALIAS + '"]');
          await page.waitForSelector("#sl-form-e", { timeout: 5000 }).catch(() => {});
          await page.selectOption('#sl-form-e [name="pid"]', "v2");
          await page.click('[data-action="sl-save-e"]').catch(async () => { await page.click('#sl-form-e [type="submit"]'); });
          await toastHas(page, new RegExp(ALIAS + "’ 별칭을 저장하고 복사했어요"));
          await page.waitForTimeout(500);
          const hE = await hop("/s/" + ALIAS), n2 = await page.evaluate((c) => { const tr = Array.from(document.querySelectorAll(".sl-table tbody tr")).find((x) => (x.dataset.slQ || "").split(" ")[0] === c); return tr ? tr.textContent.replace(/\s+/g, " ") : ""; }, ALIAS);
          await run.check(hE.status === 302 && hE.loc === "/vod/p/v2" && /\/vod\/p\/v2/.test(n2) && /별칭/.test(n2), "별칭 고치기: 가는 곳만 바뀌고(/s/" + ALIAS + " → v2) 짧은 링크는 그대로 · 목록도 바로 바뀜", { hE, n2 }, page);
          // 자동 링크는 고치기 · 지우기 버튼이 없어요 (이미 퍼졌을 수 있어요)
          const autoBtns = await page.evaluate((c) => !!document.querySelector('[data-action="sl-del"][data-code="' + c + '"], [data-action="sl-edit"][data-code="' + c + '"]'), sc);
          // 지우기 → 확인 창 → 목록에서 빠지고 /s/ 는 스토어 첫 화면
          await page.click('[data-action="sl-del"][data-code="' + ALIAS + '"]');
          const conf = await page.waitForSelector("#modal-root .a-modal, #modal-root [role=dialog]", { timeout: 5000 }).then(() => true, () => false);
          await page.click('#modal-root [data-action="confirm-ok"], #modal-root .a-btn-danger').catch(() => {});
          const tDel = await toastHas(page, /별칭을 지웠어요/);
          await page.waitForTimeout(500);
          const gone = await page.evaluate((c) => !Array.from(document.querySelectorAll(".sl-table tbody tr")).some((x) => (x.dataset.slQ || "").split(" ")[0] === c), ALIAS), hD = await hop("/s/" + ALIAS);
          await run.check(!autoBtns && conf && tDel && gone && hD.status === 302 && hD.loc === "/", "별칭 지우기: 확인 창 → 목록에서 빠지고 /s/" + ALIAS + " 는 스토어 첫 화면 · 자동 링크(공유 · 온드미디어)는 고치기 · 지우기 버튼 없음", { autoBtns, conf, tDel, gone, hD }, page);
          // 찾기: 다시 그리지 않고 줄만 숨김
          await page.fill("#sl-q", "owndemo"); await page.waitForTimeout(300);
          const q = await page.evaluate(() => ({ shown: Array.from(document.querySelectorAll(".sl-table tbody tr")).filter((tr) => !tr.hidden).map((tr) => tr.dataset.slQ.split(" ")[0]), none: (document.querySelector(".sl-none") || {}).hidden }));
          await run.check(q.shown.length >= 1 && q.shown.indexOf(rsCode) >= 0 && q.shown.indexOf(sc) < 0, "짧은 링크 찾기: ‘owndemo’ → 온드미디어 링크만 보임", q, page);
        } else {
          const kinds = await page.$$eval('[data-action="sl-k"]', (bs) => bs.map((b) => b.dataset.k).join(","));
          await page.click('[data-action="sl-k"][data-k="rs"]'); await page.waitForTimeout(400);
          const onlyRs = await page.$$eval(".sl-table tbody tr", (trs) => trs.map((tr) => tr.textContent.replace(/\s+/g, " ")));
          await run.check(react && rowsOk && kinds === "all,alias,rs,share" && onlyRs.length >= 1 && onlyRs.every((t) => /온드미디어/.test(t)),
            "마스터 › 짧은 링크(React 틀 · 같은 예전 화면 HTML): 목록 · 누른 수 · 종류 탭(온드미디어만)", { rows: rows.map((r) => r.c.slice(0, 5)), kinds, onlyRs: onlyRs.map((t) => t.slice(0, 80)), react }, page);
        }
        // 채널 성과 › 홍보 링크 찾기 › ‘또는 VOD’ (클래스별) — 계정 줄마다 짧은 링크 버튼
        await L.open(page, base, "/center/master/vod-media-rs"); await page.waitForTimeout(500);
        const okSel = await page.$("#md-lk-p");
        if (okSel) { await page.selectOption("#md-lk-p", rsPid); await page.waitForTimeout(500); }
        const accBtn = await page.$$eval('.md-links [data-action="md-short"]', (bs) => bs.map((b) => b.dataset.p + "|" + b.dataset.rs));
        if (accBtn.length) await page.click('.md-links [data-action="md-short"][data-rs="owndemo"]');
        const tA = await toastHas(page, /짧은 링크를 (만들어 )?복사했어요/), clipA = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
        await run.check(!!okSel && accBtn.length >= 1 && accBtn.every((x) => x.indexOf(rsPid + "|") === 0) && tA && codeOf(clipA) === rsCode,
          "마스터 › 채널 성과 › 클래스별 홍보 링크(" + (mode === "all" ? "React" : "예전 화면") + "): 계정 줄마다 ‘짧은 링크’ → 온드미디어 센터와 같은 짧은 링크", { accBtn, tA, clipA, rsCode }, page);
        await page.context().close();
      }
    }
    await apiCtx.close();
  }
};
