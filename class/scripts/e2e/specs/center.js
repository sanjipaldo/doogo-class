/* 강사센터 · 마스터 — 저장이 서버에 남는지 (새로 고친 뒤 · 다른 사람 화면에서도) · 마스터 강사 정산 화면 */
"use strict";
const FL = require("./_flows");

module.exports = {
  title: "강사센터 저장 · 마스터 강사 정산",
  async run({ base, info, browser, run, L }) {
    const page = await L.newPage(browser);
    run.watch(page, "강사센터");
    // 1) 강사: 클래스 소식(공지) 올리기 → 새로 고쳐도 있음 → 수강생 화면에도 보임
    const title = "E2E 공지 " + Date.now().toString(36);
    await FL.instructor(page, base, info);
    await L.open(page, base, "/center/notices");
    await page.click('button[data-action="item-add"][data-coll="notice"]');
    await page.waitForSelector("form#coll-form #cf-title");
    await page.fill("#cf-title", title);
    await page.fill("#cf-body", "E2E 테스트 공지 본문이에요.");
    await page.click('#modal-root button[type="submit"][form="coll-form"]');
    await page.waitForTimeout(600);
    await run.check(/공지를 저장했어요/.test(await L.toasts(page)), "강사: 공지 저장 안내", await L.toasts(page), page);
    await L.flushed(page);
    await L.open(page, base, "/center/notices");
    await run.check((await L.bodyText(page)).indexOf(title) >= 0, "강사: 공지를 올리면 새로 고쳐도 남아요 (서버 저장)", null, page);
    await FL.student(page, base, info);
    await L.open(page, base, "/notices");
    await run.check((await L.bodyText(page)).indexOf(title) >= 0, "수강생 화면 ‘클래스 소식’에 그 공지가 보여요", null, page);
    // 1-2) 정규교육 다시보기 볼 수 있는 마지막 날 (2026-11-23): 편집 창 날짜 칸 · 빠른 버튼(라이브 날짜 + 3개월) → 지난 날짜로 저장하면
    //      강사센터 목록 ‘기간 끝남 · 잠김’ · 수강생 목록 자물쇠 · 상세는 재생기 없이 잠김 안내 (예전 화면 · React 모두) · 서버는 영상 주소를 안 보내요 → 끝나면 지우기
    await FL.instructor(page, base, info);
    await L.open(page, base, "/center/replays");
    const rpId = await page.getAttribute('button[data-action="item-edit"][data-coll="replay"]', "data-id");
    let rpq = null;
    if (rpId) {
      await page.click('button[data-action="item-edit"][data-coll="replay"][data-id="' + rpId + '"]');
      await page.waitForSelector("form#coll-form #cf-until");
      await page.fill("#cf-date", "2026-11-21");
      await page.click('[data-action="date-quick"][data-m="3"]');
      rpq = await page.inputValue("#cf-until");
      await page.fill("#cf-until", "2020-01-01");
      await page.click('#modal-root button[type="submit"][form="coll-form"]');
      await page.waitForTimeout(600);
      await L.flushed(page);
    }
    await L.open(page, base, "/center/replays");
    const rpCenter = await L.bodyText(page);
    await run.check(!!rpId && rpq === "2027-02-21" && /기간 끝남 · 잠김/.test(rpCenter), "강사센터 다시보기: ‘볼 수 있는 마지막 날’ 칸 · 라이브 날짜 + 3개월 버튼(11/21 → 2027-02-21) · 지난 날짜로 저장하면 목록에 ‘기간 끝남 · 잠김’", { rpId, rpq }, page);
    await FL.student(page, base, info);
    const rpSt = {};
    for (const mode of ["off", "all"]) {
      await L.reactCookie(page, base, mode);
      await L.open(page, base, "/replays"); await page.waitForTimeout(400);
      const card = await page.evaluate((id) => { const a = document.querySelector('a.rp-card[href$="/replays/' + id + '"]'); return a ? { locked: a.classList.contains("rp-locked"), lock: !!a.querySelector(".rp-lock"), play: !!a.querySelector(".rp-play"), off: /시청 기간 끝남/.test(a.textContent) } : null; }, rpId);
      await L.open(page, base, "/replays/" + rpId); await page.waitForTimeout(400);
      const det = await page.evaluate(() => ({ box: !!document.querySelector(".rp-locked-box"), frame: !!document.querySelector(".page iframe, .page .video, .page [data-vm], .page [data-yid]"), msg: /시청 기간이 끝났어요/.test(document.body.innerText), seenBtn: !!document.querySelector('[data-action="toggle-replay"]') }));
      rpSt[mode] = { card, det };
    }
    const bootRp = await page.evaluate(async (id) => { const j = await (await fetch("/api/bootstrap", { credentials: "same-origin" })).json(); const c = (j.docs || []).find((d) => /^content:/.test(d[0])); const x = c && (c[1].replays || []).find((r) => r.id === id); return x ? { locked: x.locked, hasVideo: "youtubeId" in x, hasSum: "summary" in x, hasAtt: "attachments" in x } : null; }, rpId);
    const okSt = (o) => !!o && !!o.card && o.card.locked && o.card.lock && !o.card.play && o.card.off && o.det.box && !o.det.frame && o.det.msg && !o.det.seenBtn;
    await run.check(okSt(rpSt.off) && okSt(rpSt.all) && !!bootRp && bootRp.locked === true && !bootRp.hasVideo && !bootRp.hasSum && !bootRp.hasAtt,
      "수강생: 기한 지난 다시보기는 목록 자물쇠 · 상세는 재생기 없이 ‘시청 기간이 끝났어요’ (예전 화면 = React) · 서버는 영상 주소 · 핵심 정리 · 자료를 안 보내요", { rpSt, bootRp }, page);
    // 되돌리기: 지우기(기한 없음) 버튼으로 비우고 저장
    await FL.instructor(page, base, info);
    await L.open(page, base, "/center/replays");
    if (rpId) {
      await page.click('button[data-action="item-edit"][data-coll="replay"][data-id="' + rpId + '"]');
      await page.waitForSelector("form#coll-form #cf-until");
      await page.click('[data-action="date-quick"][data-m="0"]');
      const cleared = await page.inputValue("#cf-until");
      await page.click('#modal-root button[type="submit"][form="coll-form"]');
      await page.waitForTimeout(600);
      await L.flushed(page);
      await L.open(page, base, "/center/replays");
      await run.check(cleared === "" && !/기간 끝남 · 잠김/.test(await L.bodyText(page)), "‘지우기 (기한 없음)’로 비우면 다시 계속 볼 수 있어요", { cleared }, page);
    }
    // 1-3) 1:1 요청 답변 (2026-11-23): 수강생 메모의 ‘오프라인’ · ‘온라인’ → 카드 ‘이름 · 기수’ 줄에 표시 · 메모를 비우면 표시 없음 (예전 화면 = React)
    //  시험 DB 에는 1:1 요청이 없어요 → 시험 수강생으로 화면에서 하나 남겨요 (시험 DB 는 묶음마다 새로 복사해요)
    await FL.student(page, base, info);
    await L.open(page, base, "/home");
    await page.evaluate(() => { window.ROUTE.hash = "#/qna/requests/new"; }); await page.waitForTimeout(600);
    await page.fill("#q-title", "E2E 1:1 요청 (메모 표시)"); await page.fill("#q-body", "수강생 메모 표시 확인용이에요.");
    await page.click("#request-form button[type='submit']"); await page.waitForTimeout(700); await L.flushed(page);
    await FL.instructor(page, base, info);
    await L.open(page, base, "/center/questions");
    await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(300);
    const qSid = await page.evaluate((sid) => { const f = document.querySelector('.a-q-form[data-sid="' + sid + '"]') || document.querySelector(".a-q-form[data-sid]"); return f ? f.getAttribute("data-sid") : null; }, info.student.sid);
    const memo0 = qSid ? await page.evaluate((sid) => (DB.student(sid) || {}).memo || "", qSid) : "";
    const setMemo = async (m) => { await page.evaluate(([sid, v]) => { const s = DB.student(sid); s.memo = v; DB.save(); }, [qSid, m]); await page.waitForTimeout(400); await L.flushed(page); };
    const tagOf = async () => {
      const out = {};
      for (const mode of ["off", "all"]) {
        await L.reactCookie(page, base, mode); await L.open(page, base, "/center/questions");
        await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(300);
        out[mode] = await page.evaluate((sid) => { const f = document.querySelector('.a-q-form[data-sid="' + sid + '"]'), t = f && f.closest(".a-q").querySelector(".a-q-head small .a-mode"); return t ? t.className + "|" + t.textContent : ""; }, qSid);
      }
      return out;
    };
    let qm = null;
    if (qSid) { await setMemo("결제 확인 · 오프라인"); const a = await tagOf(); await setMemo("온라인 수강"); const b = await tagOf(); await setMemo(""); const c = await tagOf(); await setMemo(memo0); qm = { a, b, c }; }
    await run.check(!!qm && qm.a.off === "a-mode a-mode-offline|오프라인" && qm.a.all === qm.a.off && qm.b.off === "a-mode a-mode-online|온라인" && qm.b.all === qm.b.off && qm.c.off === "" && qm.c.all === "",
      "1:1 요청 답변: 수강생 메모 ‘오프라인’ · ‘온라인’ → 카드 이름 · 기수 줄에 표시 · 메모를 비우면 표시 없음 (예전 화면 = React)", qm, page);
    // 1-3b) 1:1 요청 답변 스레드 (2026-11-24 · 대표님 요청): 긴 답도 잘리지 않고 글 그대로 · 누가 답했는지 · 다른 사람이 답글을 이어 달기 · 고치기
    //       강사가 긴 답변 → 마스터(운영팀)가 강의실 1:1 문의 내역에서 답글 → 답글 고치기 → 강사센터 · 수강생 화면에 2개가 차례로 (예전 화면 = React)
    {
      const LONG = "첫 줄 답변이에요.\n" + "긴 설명이 이어져요. ".repeat(40).trim() + "\n마지막 줄까지 다 보여요 END";
      //  시험 수강생은 체험 계정이라 다시 로그인하면 기록이 처음으로 돌아가요(demoreset) → 수강생 창을 따로 열어 한 번만 로그인한 채로 요청 · 확인해요
      const stu = await L.newPage(browser); run.watch(stu, "수강생 · 답변 스레드");
      await FL.student(stu, base, info); await L.open(stu, base, "/home");
      await stu.evaluate(() => { window.ROUTE.hash = "#/qna/requests/new"; }); await stu.waitForTimeout(600);
      await stu.fill("#q-title", "E2E 답변 스레드 요청"); await stu.fill("#q-body", "긴 답변 · 답글 확인용이에요.");
      await stu.click("#request-form button[type='submit']"); await stu.waitForTimeout(700); await L.flushed(stu);
      await L.reactCookie(page, base, "all"); await FL.instructor(page, base, info); await L.open(page, base, "/center/questions");
      await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(300);
      const qid = await page.evaluate(() => { const a = Array.from(document.querySelectorAll("article.a-q")).find((x) => /E2E 답변 스레드 요청/.test(x.textContent)), f = a && a.querySelector(".a-q-form"); return f ? f.dataset.qid : ""; });
      const F = (id) => '.a-q-form[data-qid="' + id + '"]';
      const send = async (txt) => { await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(300); const b0 = await page.$eval(F(qid) + " button[type=submit]", (b) => b.textContent).catch(() => ""); await page.fill(F(qid) + ' textarea[name="answer"]', txt); await page.click(F(qid) + " button[type=submit]"); await page.waitForTimeout(500); await L.flushed(page); return b0; };
      const centerView = () => page.evaluate((id) => { const f = document.querySelector('.a-q-form[data-qid="' + id + '"]'), a = f && f.closest(".a-q");
        return a ? { items: Array.from(a.querySelectorAll(".a-qt-it")).map((li) => ({ re: li.classList.contains("is-re"), by: (li.querySelector(".a-by") || {}).textContent || "", meta: (li.querySelector(".a-qt-top small") || {}).textContent || "", body: (li.querySelector(".a-qt-body") || {}).innerText || "", edit: !!li.querySelector('[data-action="q-edit"]') })), btn: (f.querySelector("button[type=submit]") || {}).textContent || "", ta: (f.querySelector("textarea") || {}).value } : null; }, qid);
      let r = null;
      if (qid) {
        const b1 = await send(LONG);
        await FL.master(page, base, info); await L.open(page, base, "/center/master/reports");
        const b2 = await send("운영팀 답글이에요. 확인 부탁드려요.");
        await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(300);
        const ed = await page.$('.a-qt-act [data-action="q-edit"][data-qid="' + qid + '"]:not([data-rid="a"])');
        if (ed) { await ed.click(); await page.waitForSelector("#q-edit-form textarea"); await page.fill("#q-edit-form textarea", "운영팀 답글이에요. (고침)"); await page.click('#modal-root button[type="submit"][form="q-edit-form"]'); await page.waitForTimeout(500); await L.flushed(page); }
        const cv = {};
        for (const mode of ["off", "all"]) { await L.reactCookie(page, base, mode); await L.open(page, base, "/center/master/reports"); await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(400); cv[mode] = await centerView(); }
        await L.reactCookie(page, base, "all"); await FL.instructor(page, base, info); await L.open(page, base, "/center/questions"); await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(400);
        const ins = await centerView();
        const sv = {};
        for (const mode of ["off", "all"]) {
          await L.reactCookie(stu, base, mode); await L.open(stu, base, "/home"); // 다시 로그인하지 않고 (세션 그대로) 새로 불러오기
          await stu.evaluate((id) => { window.ROUTE.hash = "#/qna/requests/" + id; }, qid); await stu.waitForTimeout(800);
          sv[mode] = await stu.evaluate(() => ({ head: Array.from(document.querySelectorAll(".section-head h2")).map((h) => h.textContent).find((t) => /^답변/.test(t)) || "", cards: Array.from(document.querySelectorAll(".req-thread .req-answer")).map((c) => ({ re: c.classList.contains("is-re"), who: (c.querySelector(".req-answer-top b") || {}).textContent || "", when: (c.querySelector(".req-answer-top > span") || {}).textContent || "", body: (c.querySelector(".body") || {}).innerText || "" })) }));
        }
        await page.context().clearCookies({ name: "dc_next" });
        r = { b1, b2, edited: !!ed, cv, ins, sv };
      }
      // 1-3c) 1:1 요청 목록 (2026-11-26 · 대표님 요청): 휴대폰(390px)에서도 상태 · 제목 · 작성자 · 작성일 — 내 글은 내 이름 · 가로로 넘치지 않음 · 작성일은 월-일 (예전 화면 = React)
      // 1-3d) 페이지 (2026-11-26 · 대표님 요청): 5개씩 · ‹ 1 2 › — 요청 5개를 더 남겨 6개 → 1페이지 5줄 · 2페이지 1줄(처음 남긴 요청) · 상세에 들어갔다 뒤로 오면 보던 2페이지 그대로
      for (let k = 1; k <= 5; k++) {
        await stu.evaluate(() => { window.ROUTE.hash = "#/qna/requests/new"; }); await stu.waitForTimeout(500);
        await stu.fill("#q-title", "E2E 페이지 요청 " + k); await stu.fill("#q-body", "페이지 나누기 확인용이에요.");
        await stu.click("#request-form button[type='submit']"); await stu.waitForTimeout(500);
      }
      await L.flushed(stu);
      // 체험 계정은 다시 로그인하면 기록이 처음으로 돌아가지만 그 기수가 끝난 날부터는 그대로 남아요(api/_lib/demoreset.js resettable) — 시험 DB 기수는 2026-12-19 에 끝나서,
      // 그 뒤로는 1-3 에서 남긴 첫 요청도 목록에 남아요 → 기대하는 목록(최신 순)을 그에 맞춰요
      const kept = await stu.evaluate(() => window.DGA.myRequests().some((x) => x.q.title === "E2E 1:1 요청 (메모 표시)"));
      const TT = ["E2E 페이지 요청 5", "E2E 페이지 요청 4", "E2E 페이지 요청 3", "E2E 페이지 요청 2", "E2E 페이지 요청 1", "E2E 답변 스레드 요청"].concat(kept ? ["E2E 1:1 요청 (메모 표시)"] : []);
      const lv = {};
      await stu.setViewportSize({ width: 390, height: 844 });
      const pgOf = () => stu.evaluate(() => ({ rows: Array.from(document.querySelectorAll(".req-table tbody tr")).map((x) => (x.querySelector(".c-title b") || x.querySelector(".c-title") || {}).textContent.trim()),
        pager: Array.from(document.querySelectorAll(".req-pages > *")).map((x) => (x.classList.contains("on") ? "[" + x.textContent.trim() + "]" : x.classList.contains("off") ? "x" : x.classList.contains("rp-arrow") ? ">" : x.textContent.trim())).join(" ") }));
      for (const mode of ["off", "all"]) {
        await L.reactCookie(stu, base, mode); await L.open(stu, base, "/home");
        await stu.evaluate(() => { window.ROUTE.hash = "#/qna/requests"; }); await stu.waitForTimeout(800);
        const p1 = await pgOf();
        await stu.click('.req-pages [data-k="2"]'); await stu.waitForTimeout(500);
        const p2 = await pgOf();
        lv[mode] = await stu.evaluate(() => { const t = document.querySelector(".req-table"), c = document.querySelector(".req-card"), vis = (el) => !!el && getComputedStyle(el).display !== "none";
          if (!t) return null; const tr = Array.from(t.querySelectorAll("tbody tr")).find((x) => /E2E 답변 스레드 요청/.test(x.textContent));
          return { head: Array.from(t.querySelectorAll("thead th")).filter(vis).map((x) => x.textContent.trim()), au: tr ? (tr.querySelector("td.c-au") || {}).textContent : "", dt: tr ? (tr.querySelector("td.c-dt") || {}).innerText : "", scroll: c.scrollWidth > c.clientWidth + 1 }; });
        // 상세에 들어갔다가 뒤로 → 2페이지 그대로 · 다른 메뉴에 갔다 오면 1페이지
        await stu.click(".req-table tbody tr.mine"); await stu.waitForTimeout(600);
        const det = await stu.evaluate(() => location.pathname + location.hash);
        await stu.goBack(); await stu.waitForTimeout(700);
        const back = await pgOf();
        await stu.evaluate(() => { window.ROUTE.hash = "#/home"; }); await stu.waitForTimeout(500);
        await stu.evaluate(() => { window.ROUTE.hash = "#/qna/requests"; }); await stu.waitForTimeout(600);
        const again = await pgOf();
        Object.assign(lv[mode] || {}, { p1, p2, det: /\/qna\/requests\/q[\w-]+$/.test(det), back: back.pager, again: again.pager });
      }
      // 1-3d2) 나의 질문 탭 (2026-12-19 · 대표님 요청): FAQ 검색 | 나의 질문 | 1:1 요청 — 내 요청만(작성자 칸 없음) · 5개씩 따로 넘김 · 줄을 누르면 나의 질문 상세 · 휴대폰(390px)에서도 탭 3개가 한 줄 (예전 화면 = React)
      const mv = {};
      for (const mode of ["off", "all"]) {
        await L.reactCookie(stu, base, mode); await L.open(stu, base, "/home");
        await stu.evaluate(() => { window.ROUTE.hash = "#/qna/mine"; }); await stu.waitForTimeout(800);
        const tabs = await stu.evaluate(() => { const row = document.querySelector(".utabs.qna-tabs"), ts = row ? Array.from(row.querySelectorAll("a")) : [];
          return { t: ts.map((a) => (a.classList.contains("on") ? "*" : "") + a.textContent.trim()), one: ts.length === 3 && ts.every((a) => a.getBoundingClientRect().top === ts[0].getBoundingClientRect().top),
            fit: !!row && row.scrollWidth <= row.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1, dot: !!(row && row.querySelector(".qt-dot")) }; });
        const tb = await stu.evaluate(() => { const t = document.querySelector(".req-table.req-mine"), vis = (el) => !!el && getComputedStyle(el).display !== "none";
          return t ? { head: Array.from(t.querySelectorAll("thead th")).filter(vis).map((x) => x.textContent.trim()), au: t.querySelectorAll(".c-au").length, priv: /비공개/.test(t.textContent),
            bar: ((document.querySelector(".req-bar .muted") || {}).textContent || "").replace(/\s+/g, " ").trim(), add: ((document.querySelector('.req-bar a[href="#/qna/mine/new"]') || {}).textContent || "").trim() } : null; });
        const p1 = await pgOf();
        await stu.click('.req-pages [data-k="2"]'); await stu.waitForTimeout(500);
        const p2 = await pgOf();
        await stu.click(".req-table tbody tr"); await stu.waitForTimeout(600);
        const det = await stu.evaluate(() => ({ url: /^\/qna\/mine\/q[\w-]+$/.test(location.pathname), on: ((document.querySelector(".utabs a.on") || {}).textContent || "").trim(), back: ((document.querySelector(".back-link") || {}).textContent || "").trim(), title: ((document.querySelector(".req-detail h2") || {}).textContent || "").trim() }));
        await stu.goBack(); await stu.waitForTimeout(700);
        const back = await pgOf();
        // 1:1 요청 탭은 따로 1페이지부터 · 다시 나의 질문 탭으로 오면 1페이지
        await stu.click('.utabs.qna-tabs a[href="#/qna/requests"]'); await stu.waitForTimeout(600);
        const req = await pgOf();
        await stu.click('.utabs.qna-tabs a[href="#/qna/mine"]'); await stu.waitForTimeout(600);
        const again = await pgOf();
        mv[mode] = { tabs, tb, p1, p2, det, back: back.pager, req: req.pager, again: again.pager };
      }
      const okM = (v) => !!v && JSON.stringify(v.tabs.t) === JSON.stringify(["FAQ 검색", "*나의 질문" + TT.length, "1:1 요청"]) && v.tabs.one && v.tabs.fit && !v.tabs.dot &&
        !!v.tb && JSON.stringify(v.tb.head) === JSON.stringify(["상태", "제목", "작성일"]) && v.tb.au === 0 && !v.tb.priv && v.tb.bar === "내가 남긴 요청 " + TT.length + "건 · 답변완료 1건" && v.tb.add === "요청 남기기" &&
        JSON.stringify(v.p1.rows) === JSON.stringify(TT.slice(0, 5)) && v.p1.pager === "x [1] 2 >" && JSON.stringify(v.p2.rows) === JSON.stringify(TT.slice(5)) && v.p2.pager === "> 1 [2] x" &&
        v.det.url && v.det.on === "나의 질문" + TT.length && v.det.back === "나의 질문 목록" && v.det.title === "E2E 답변 스레드 요청" && v.back === "> 1 [2] x" && v.req === "x [1] 2 >" && v.again === "x [1] 2 >";
      await run.check(okM(mv.off) && JSON.stringify(mv.off) === JSON.stringify(mv.all),
        "나의 질문 탭(휴대폰 390px): FAQ 검색 | 나의 질문(내 요청 수) | 1:1 요청 한 줄 · 내 요청만(작성자 칸 없음) · ‘내가 남긴 요청 N건 · 답변완료 1건’ · 5개씩 따로 넘김 · 줄 → 나의 질문 상세(‘나의 질문 목록’) · 뒤로 오면 보던 페이지 · 1:1 요청 탭은 1페이지 (예전 화면 = React)", { kept, n: TT.length, off: mv.off, same: JSON.stringify(mv.off) === JSON.stringify(mv.all) }, stu);
      await stu.setViewportSize({ width: 1280, height: 900 });
      await stu.context().close();
      await run.check(!!lv.off && JSON.stringify(lv.off.head) === JSON.stringify(["상태", "제목", "작성자", "작성일"]) && lv.off.au === info.student.name && /^\d{2}-\d{2}$/.test(String(lv.off.dt).trim()) && !lv.off.scroll && JSON.stringify(lv.off) === JSON.stringify(lv.all),
        "1:1 요청 목록 휴대폰(390px): 상태 · 제목 · 작성자 · 작성일 칸 · 내 글 작성자 = 내 이름 · 작성일 월-일 · 가로로 넘치지 않음 (예전 화면 = React)", { off: lv.off && Object.assign({}, lv.off, { au: lv.off.au ? lv.off.au.slice(0, 1) + "…" : "", p1: undefined, p2: undefined }), same: JSON.stringify(lv.off) === JSON.stringify(lv.all) }, page);
      const pv = lv.off || {};
      await run.check(!!pv.p1 && JSON.stringify(pv.p1.rows) === JSON.stringify(TT.slice(0, 5)) && pv.p1.pager === "x [1] 2 >" && JSON.stringify(pv.p2.rows) === JSON.stringify(TT.slice(5)) && pv.p2.pager === "> 1 [2] x" && pv.det && pv.back === "> 1 [2] x" && pv.again === "x [1] 2 >" && !!lv.all && JSON.stringify(lv.all.p1) === JSON.stringify(pv.p1) && JSON.stringify(lv.all.p2) === JSON.stringify(pv.p2) && lv.all.back === pv.back && lv.all.again === pv.again,
        "1:1 요청 목록 페이지: 5개씩 · ‹ 1 2 › · 2페이지 = 처음 남긴 요청 · 상세 갔다 뒤로 오면 보던 페이지 그대로 · 다른 메뉴 갔다 오면 1페이지 (예전 화면 = React)", { kept, off: { p1: pv.p1, p2: pv.p2, det: pv.det, back: pv.back, again: pv.again }, all: lv.all && { p1: lv.all.p1, p2: lv.all.p2, back: lv.all.back, again: lv.all.again } }, page);
      const okC = (v) => !!v && v.items.length === 2 && !v.items[0].re && v.items[1].re && /강사$/.test(v.items[0].by) && /운영팀/.test(v.items[1].by) && v.items[0].body.trim() === LONG && /답글/.test(v.items[1].meta) && /수정됨/.test(v.items[1].meta) && v.items[1].body.trim() === "운영팀 답글이에요. (고침)" && v.btn === "답글 달기" && v.ta === "";
      const okS = (v) => !!v && v.head === "답변 2개" && v.cards.length === 2 && !v.cards[0].re && v.cards[1].re && /강사/.test(v.cards[0].who) && /운영팀/.test(v.cards[1].who) && /답글/.test(v.cards[1].who) && /수정됨/.test(v.cards[1].when) && v.cards[0].body.trim() === LONG && /END$/.test(v.cards[0].body.trim());
      await run.check(!!r && r.b1 === "답변 등록" && r.b2 === "답글 달기" && r.edited && okC(r.cv.off) && JSON.stringify(r.cv.off) === JSON.stringify(r.cv.all) && !!r.ins && r.ins.items.length === 2 && r.ins.items.every((x) => x.edit) && okS(r.sv.off) && JSON.stringify(r.sv.off) === JSON.stringify(r.sv.all),
        "1:1 요청 답변 스레드: 긴 답도 칸에 잘리지 않고 글 그대로 · 강사 답변 아래 운영팀 답글 · 답글 고치면 ‘수정됨’ · 첫 답변 뒤엔 ‘답글 달기’ · 수강생 화면에도 ‘답변 2개’ · 쓴 사람 · 시각 (예전 화면 = React)", r && (() => { const sm = (v) => v && v.items ? { n: v.items.length, it: v.items.map((x) => [x.re, x.by.slice(-3), x.meta, x.body.length, x.edit]), btn: v.btn, ta: v.ta.length } : v && v.cards ? { head: v.head, c: v.cards.map((x) => [x.re, x.who.slice(-6), x.when, x.body.length]) } : v;
          return { b1: r.b1, b2: r.b2, edited: r.edited, long: LONG.length, cv: { off: sm(r.cv.off), all: sm(r.cv.all), same: JSON.stringify(r.cv.off) === JSON.stringify(r.cv.all) }, ins: sm(r.ins), sv: { off: sm(r.sv.off), all: sm(r.sv.all), same: JSON.stringify(r.sv.off) === JSON.stringify(r.sv.all) } }; })(), page);
    }
    // 1-3e) 1:1 요청 크게 보기 창 ‹ › (2026-11-30 · 대표님 요청): 제목을 누르면 창 · 목록 순서대로 이전 · 다음(버튼 · 키보드 →) · ‘1 / N’ (예전 화면 = React) — 위 1-3d 에서 요청이 6개가 된 뒤
    {
      const nv = {};
      await FL.instructor(page, base, info);
      for (const mode of ["off", "all"]) {
        await L.reactCookie(page, base, mode); await L.open(page, base, "/center/questions");
        await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(300);
        const n = await page.$$eval("[data-action=q-open]", (t) => t.length);
        await page.click("[data-action=q-open]"); await page.waitForTimeout(400);
        const st = () => page.evaluate(() => ({ t: (document.querySelector("#modal-root .a-modal h3") || {}).textContent || "", c: (document.querySelector("#modal-root .a-mnav-mini span") || {}).textContent || "", prev: !!(document.querySelector("#modal-root .a-mnav.prev") || {}).disabled, form: !!document.querySelector("#modal-root .a-q-modal .a-q-form") }));
        const a = await st();
        await page.click("#modal-root .a-modal h3"); await page.keyboard.press("ArrowRight"); await page.waitForTimeout(300);
        const b = await st();
        await page.evaluate(() => { const b = document.querySelector("#modal-root .a-mnav.prev"); if (b) b.click(); }); await page.waitForTimeout(300); // 화면 폭에 따라 양옆 버튼 · 위쪽 작은 버튼 중 하나만 보여서 바로 눌러요
        const c = await st();
        await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
        nv[mode] = { n, a, b, c };
      }
      const okNv = (x) => !!x && x.n >= 2 && x.a.c === "1 / " + x.n && x.a.prev && x.a.form && x.b.c === "2 / " + x.n && x.b.t !== x.a.t && x.c.t === x.a.t;
      await run.check(okNv(nv.off) && okNv(nv.all), "1:1 요청: 제목을 누르면 크게 보기 창 · ‹ › · 키보드 → 로 다음 요청 · ‘1 / N’ · 답글 칸도 창 안에 (예전 화면 = React)", nv, page);
      await page.context().clearCookies({ name: "dc_next" });
    }
    // 1-3f) 1:1 요청 답변 사진 (2026-12-16 · 대표님 요청): 답변 칸 아래 안내(PNG · JPG · 1장 3MB 미만 · 3장까지)가 고르기 전부터 보이고, 안 맞는 파일은 올리기 전에 막아요
    //       강사가 예전 화면에서 사진과 함께 답변 → 마스터가 React 화면(강의실 1:1 문의 내역)에서 사진 답글 → 수강생 화면에 답 · 답글 아래 사진 · 누르면 크게 (예전 화면 = React)
    {
      const stu = await L.newPage(browser); run.watch(stu, "수강생 · 답변 사진");
      await FL.student(stu, base, info); await L.open(stu, base, "/home");
      await stu.evaluate(() => { window.ROUTE.hash = "#/qna/requests/new"; }); await stu.waitForTimeout(600);
      await stu.fill("#q-title", "E2E 답변 사진 요청"); await stu.fill("#q-body", "어디를 눌러야 하는지 사진으로 알려 주세요.");
      await stu.click("#request-form button[type='submit']"); await stu.waitForTimeout(700); await L.flushed(stu);
      const F = (id) => '.a-q-form[data-qid="' + id + '"]', IN = (id) => F(id) + " input[data-qatt-file]";
      const toAll = async (path) => { await L.open(page, base, path); await page.click('[data-action="q-tab"][data-k="all"]').catch(() => {}); await page.waitForTimeout(400); };
      await FL.instructor(page, base, info); await L.reactCookie(page, base, "off"); await toAll("/center/questions");
      const qid = await page.evaluate(() => { const a = Array.from(document.querySelectorAll("article.a-q")).find((x) => /E2E 답변 사진 요청/.test(x.textContent)), f = a && a.querySelector(".a-q-form"); return f ? f.dataset.qid : ""; });
      // 시험 사진: 화면 캡처처럼 그린 PNG · JPG (브라우저 canvas)
      const draw = (t) => page.evaluate((t) => { const c = document.createElement("canvas"); c.width = 640; c.height = 400; const g = c.getContext("2d"); g.fillStyle = "#f4f6fb"; g.fillRect(0, 0, 640, 400); g.fillStyle = "#2b59ff"; g.fillRect(40, 40, 560, 56); g.fillStyle = "#fff"; g.font = "bold 24px sans-serif"; g.fillText(t === "image/png" ? "1. 파란 버튼을 누르세요" : "2. 그다음 저장", 60, 77); g.strokeStyle = "#e5484d"; g.lineWidth = 6; g.strokeRect(380, 180, 200, 90); g.fillStyle = "#333"; g.font = "20px sans-serif"; g.fillText("E2E 답변 사진", 60, 330); return c.toDataURL(t, 0.9).split(",")[1]; }, t).then((b) => Buffer.from(b, "base64"));
      const items = (sel) => page.$$eval(sel + " .a-q-att-it", (xs) => xs.map((x) => { const im = x.querySelector("img"); return { up: x.classList.contains("is-up"), src: im ? im.getAttribute("src") || "" : "" }; }));
      const upDone = (sel, n) => page.waitForFunction(([s, n]) => { const xs = document.querySelectorAll(s + " .a-q-att-it"); return xs.length === n && !document.querySelector(s + " .a-q-att-it.is-up"); }, [sel, n], { timeout: 10000 }).catch(() => {});
      const pick = async (sel, f) => { await page.setInputFiles(sel, f); await page.waitForTimeout(500); return { toast: await L.toasts(page), n: (await items(sel.replace(/ input\[data-qatt-file\]$/, ""))).length }; };
      let r = null;
      if (qid) {
        const png = await draw("image/png"), jpg = await draw("image/jpeg");
        const before = await page.evaluate((s) => { const f = document.querySelector(s), tip = f && f.querySelector(".a-q-att-tip"), inp = f && f.querySelector("input[data-qatt-file]"), btns = f ? Array.from(f.querySelectorAll(".a-q-side > *")).map((x) => x.textContent.trim()) : [];
          return { tip: tip ? tip.textContent.trim() : "", vis: !!tip && tip.getBoundingClientRect().height > 0, accept: inp ? inp.getAttribute("accept") : "", side: btns }; }, F(qid));
        await page.fill(F(qid) + ' textarea[name="answer"]', "사진처럼 파란 버튼을 누르면 돼요.");
        const gif = await pick(IN(qid), [{ name: "move.gif", mimeType: "image/gif", buffer: Buffer.from("GIF89a" + "x".repeat(60)) }]);
        const big = await pick(IN(qid), [{ name: "big.png", mimeType: "image/png", buffer: Buffer.concat([png.slice(0, 8), Buffer.alloc(3 * 1024 * 1024)]) }]);
        const fake = await pick(IN(qid), [{ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("그냥 글자 파일이에요 " + "x".repeat(80)) }]);
        await pick(IN(qid), [{ name: "step1.png", mimeType: "image/png", buffer: png }]); await upDone(F(qid), 1);
        const pre = await items(F(qid)), ta = await page.inputValue(F(qid) + ' textarea[name="answer"]');
        await page.click(F(qid) + " button[type=submit]"); await page.waitForTimeout(500); await L.flushed(page);
        // 마스터: React 화면 강의실 1:1 문의 내역에서 사진 답글 (JPG) → 고치기 창에 붙은 사진 · 빼고 취소하면 그대로
        await FL.master(page, base, info); await L.reactCookie(page, base, "all"); await toAll("/center/master/reports");
        await page.fill(F(qid) + ' textarea[name="answer"]', "운영팀이 두 번째 화면도 붙여요.");
        await pick(IN(qid), [{ name: "step2.jpg", mimeType: "image/jpeg", buffer: jpg }]); await upDone(F(qid), 1);
        const preR = await items(F(qid)), taR = await page.inputValue(F(qid) + ' textarea[name="answer"]');
        await page.click(F(qid) + " button[type=submit]"); await page.waitForTimeout(500); await L.flushed(page);
        await toAll("/center/master/reports");
        const ed = await page.$('.a-qt-act [data-action="q-edit"][data-qid="' + qid + '"]:not([data-rid="a"])'), em = {};
        if (ed) {
          await ed.click(); await page.waitForSelector("#q-edit-form"); em.a = (await items("#q-edit-form")).length;
          await page.click('#q-edit-form [data-action="q-att-del"]'); await page.waitForTimeout(200); em.b = (await items("#q-edit-form")).length;
          await page.click('#modal-root .a-modal-foot [data-action="modal-close"], #modal-root [data-action="modal-close"]'); await page.waitForTimeout(300);
          await (await page.$('.a-qt-act [data-action="q-edit"][data-qid="' + qid + '"]:not([data-rid="a"])')).click(); await page.waitForSelector("#q-edit-form"); em.c = (await items("#q-edit-form")).length;
          await page.click('#modal-root [data-action="modal-close"]'); await page.waitForTimeout(300);
        }
        const shotsOf = () => page.evaluate((id) => { const f = document.querySelector('.a-q-form[data-qid="' + id + '"]'), a = f && f.closest(".a-q"); return a ? Array.from(a.querySelectorAll(".a-qt-it")).map((li) => Array.from(li.querySelectorAll(".a-qt-shots img")).map((im) => (im.getAttribute("src") || "").replace(/=[0-9a-f]+$/, "=…"))) : null; }, qid);
        const cv = {};
        for (const mode of ["off", "all"]) { await L.reactCookie(page, base, mode); await toAll("/center/master/reports"); cv[mode] = await shotsOf(); }
        const url = (pre[0] || {}).src || "";
        // 나의 질문 탭 (2026-12-19): 답을 열어 보기 전에는 탭에 빨간 점 · 그 줄에 ‘새 답변’ · 위 줄에 ‘새 답변 1건’ — 상세를 열면 사라져요 (예전 화면 = React)
        const fr = {}, frOf = () => stu.evaluate(() => ({ dot: !!document.querySelector(".utabs.qna-tabs .qt-dot"), bar: ((document.querySelector(".req-bar .req-fresh") || {}).textContent || "").trim(),
          rows: Array.from(document.querySelectorAll(".req-table.req-mine tbody tr")).filter((x) => x.querySelector(".req-new")).map((x) => ((x.querySelector(".c-title b") || {}).textContent || "").trim()) }));
        for (const mode of ["off", "all"]) {
          await L.reactCookie(stu, base, mode); await L.open(stu, base, "/home");
          await stu.evaluate(() => { window.ROUTE.hash = "#/qna/mine"; }); await stu.waitForTimeout(800);
          fr[mode] = await frOf();
        }
        // 수강생: 답 · 답글 아래 사진 · 열려요(그 수강생 쿠키) · 누르면 화면 안에서 크게
        const sv = {};
        for (const mode of ["off", "all"]) {
          await L.reactCookie(stu, base, mode); await L.open(stu, base, "/home");
          await stu.evaluate((id) => { window.ROUTE.hash = "#/qna/requests/" + id; }, qid); await stu.waitForTimeout(900);
          const v = await stu.evaluate(() => ({ cards: Array.from(document.querySelectorAll(".req-thread .req-answer")).map((c) => Array.from(c.querySelectorAll(".req-a-shot img")).map((im) => (im.getAttribute("src") || "").replace(/=[0-9a-f]+$/, "=…"))),
            tip: (document.querySelector(".req-thread .req-a-tip") || {}).textContent || "", blank: !!document.querySelector('.req-thread a[target="_blank"]') }));
          v.get = await stu.evaluate((u) => fetch(u, { credentials: "same-origin" }).then((x) => x.status + "|" + x.headers.get("content-type")), url).catch(() => "x");
          await stu.click(".req-thread .req-answer.is-re .req-a-shot"); await stu.waitForTimeout(600);
          v.zoom = await stu.evaluate(() => { const m = document.querySelector("#modal-root .modal"), im = m && m.querySelector(".sc-zoom img"); return m ? { t: (m.querySelector("#modal-title") || {}).textContent || "", n: m.querySelectorAll(".sc-zoom img").length, w: im ? im.naturalWidth : 0 } : null; });
          await stu.click('#modal-root .modal-actions [data-action="modal-close"]').catch(() => {}); await stu.waitForTimeout(300);
          v.closed = !(await stu.$("#modal-root .modal"));
          sv[mode] = v;
        }
        for (const mode of ["off", "all"]) { await L.reactCookie(stu, base, mode); await L.open(stu, base, "/home"); await stu.evaluate(() => { window.ROUTE.hash = "#/qna/mine"; }); await stu.waitForTimeout(800); fr["after_" + mode] = await frOf(); }
        await page.context().clearCookies({ name: "dc_next" });
        r = { before, gif, big, fake, pre: pre.map((x) => [x.up, x.src.replace(/=[0-9a-f]+$/, "=…")]), ta, preR: preR.map((x) => [x.up, x.src.slice(0, 12)]), taR, em, cv, sv, fr };
      }
      await stu.context().close();
      const okB = (b) => !!b && /PNG · JPG 이미지만 · 1장 3MB 미만 · 답 하나에 3장까지/.test(b.tip) && b.vis && /image\/png,image\/jpeg/.test(b.accept) && b.side.join("|") === "사진 첨부|답변 등록";
      const okS = (v) => !!v && JSON.stringify(v.cards) === JSON.stringify([["/api/file?h=…"], ["/api/file?h=…"]]) && /사진을 누르면 크게/.test(v.tip) && !v.blank && v.get === "200|image/png" && !!v.zoom && v.zoom.t === "답글 사진 1장" && v.zoom.n === 1 && v.zoom.w === 640 && v.closed;
      await run.check(!!r && okB(r.before) && /PNG · JPG 이미지만 돼요/.test(r.gif.toast) && r.gif.n === 0 && /3MB 미만만/.test(r.big.toast) && r.big.n === 0 && /PNG · JPG 이미지가 아니에요/.test(r.fake.toast) && r.fake.n === 0 &&
        JSON.stringify(r.pre) === JSON.stringify([[false, "/api/file?h=…"]]) && r.ta === "사진처럼 파란 버튼을 누르면 돼요." && JSON.stringify(r.preR) === JSON.stringify([[false, "/api/file?h="]]) && r.taR === "운영팀이 두 번째 화면도 붙여요.",
        "답변 사진 붙이기: 칸 아래 안내(PNG · JPG · 1장 3MB 미만 · 3장까지)가 고르기 전부터 · GIF · 3MB 이상 · 가짜 PNG 는 올리기 전에 이유와 함께 막아요 · 사진을 붙여도 적던 글 그대로 (강사 예전 화면 · 마스터 React)", r && { before: r.before, gif: r.gif, big: r.big, fake: r.fake, pre: r.pre, ta: r.ta.length, preR: r.preR, taR: r.taR.length }, page);
      await run.check(!!r && JSON.stringify(r.cv.off) === JSON.stringify([["/api/file?h=…"], ["/api/file?h=…"]]) && JSON.stringify(r.cv.all) === JSON.stringify(r.cv.off) && r.em.a === 1 && r.em.b === 0 && r.em.c === 1,
        "강사센터: 답변 · 답글 아래 붙인 사진 (예전 화면 = React) · 고치기 창에 붙은 사진이 보이고, 빼고 취소하면 그대로", r && { cv: r.cv, em: r.em }, page);
      await run.check(!!r && okS(r.sv.off) && JSON.stringify(r.sv.all) === JSON.stringify(r.sv.off),
        "수강생 화면: 답 · 답글 아래 사진(그 수강생은 열려요) · ‘사진을 누르면 크게’ · 누르면 화면 안 창에서 크게(새 창 아님) · 닫기 (예전 화면 = React)", r && r.sv, page);
      const frNew = JSON.stringify({ dot: true, bar: "새 답변 1건", rows: ["E2E 답변 사진 요청"] }), frSeen = JSON.stringify({ dot: false, bar: "", rows: [] });
      await run.check(!!r && JSON.stringify(r.fr.off) === frNew && JSON.stringify(r.fr.all) === frNew && JSON.stringify(r.fr.after_off) === frSeen && JSON.stringify(r.fr.after_all) === frSeen,
        "나의 질문 탭: 답을 열어 보기 전에는 탭 빨간 점 · 그 줄 ‘새 답변’ · ‘새 답변 1건’ — 상세를 열어 보면 사라져요 (왼쪽 메뉴 숫자와 같은 규칙 · 예전 화면 = React)", r && r.fr, page);
    }
    // 1-4) 두잉고 소개 목록 OFF 강사 (시험 DB 의 choi — 일회성 작업 homeOff): 강사 소개 · 무료강의는 방문자에게 ‘준비 중인 페이지예요’ · 마스터는 OFF 안내 띠와 함께 그대로 (지우지 않음)
    const pv = await L.newPage(browser), vis = {}, mas = {};
    for (const u of ["/p/choi", "/free/choi"]) { await L.open(pv, base, u); await pv.waitForTimeout(500); vis[u] = /준비 중인 페이지예요/.test(await L.bodyText(pv)); }
    await pv.context().close();
    // 2) 마스터 강사 정산: 상품 종류 탭 · 정산 규칙 카드
    await FL.master(page, base, info);
    for (const u of ["/p/choi", "/free/choi"]) { await L.open(page, base, u); await page.waitForTimeout(600); mas[u] = await page.evaluate(() => ({ off: !!document.querySelector(".lp-off, .fc-off"), ready: !!document.querySelector(".lp-empty") })); } // 안내 띠 글에도 ‘준비 중인 페이지예요’가 있어서 빈 화면 칸으로 봐요
    await run.check(Object.keys(vis).every((u) => vis[u]) && Object.keys(mas).every((u) => mas[u].off && !mas[u].ready),
      "두잉고 소개 목록 OFF 강사: 강사 소개 · 무료강의는 방문자에게 ‘준비 중인 페이지예요’ · 마스터는 ‘OFF 상태’ 안내 띠와 함께 그대로 봐요", { vis, mas }, page);
    // 1-5) 강사 입점 문의 (2026-11-23 운영 버그): 두고 파트너스 지원서 카드(‘다음 차례’ 줄)를 누르면 React 화면이 통째로 오류(‘This page couldn't load’)
    //      — 제안서 메일 칸 조각(inqDeckTx)을 예전 admin.js 가 내보내지 않았어요. 지원서를 넣고 예전 화면 · React 둘 다 펼쳐 봐요
    {
      const ap = await fetch(base + "/api/public", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "partner-apply", source: "partners", name: "시험지원" + String(Date.now() % 1000), email: "e2e-inq@example.com", phone: "010-1212-3434", where: "[두고 파트너스] 블로그", course: "[VOD 강의 / 부업 · 창업] 시험 주제", agree: true, form: { nick: "시험활동명", cat: "부업 · 창업", topic: "시험 주제", kinds: ["VOD 강의"] } }) }).then((r) => r.json()).catch(() => ({}));
      const errs = [], onErr = (e) => errs.push(String((e && e.message) || e).slice(0, 160));
      page.on("pageerror", onErr);
      const card = {};
      for (const mode of ["all", "off"]) {
        await L.reactCookie(page, base, mode); await L.open(page, base, "/center/master/partners"); await page.waitForTimeout(500);
        const id = await page.evaluate(() => { const a = Array.from(document.querySelectorAll("article.a-inq")).find((x) => /시험지원/.test(x.textContent) && x.querySelector(".a-inq-row")); return a ? a.dataset.inq : ""; });
        if (id && !(await page.$('article.a-inq.open[data-inq="' + id + '"]'))) { await page.click('article.a-inq[data-inq="' + id + '"] .a-inq-row'); await page.waitForTimeout(700); }
        card[mode] = await page.evaluate((id) => { const a = document.querySelector('article.a-inq.open[data-inq="' + id + '"]'), dl = a && Array.from(a.querySelectorAll(".a-inq-info dt")).find((d) => /제안서 메일/.test(d.textContent));
          return { id: !!id, open: !!a, crash: /This page couldn.t load|Application error/i.test(document.body.innerText), mail: dl ? dl.nextElementSibling.textContent : "", form: !!(a && a.querySelector(".a-inq-pt")) }; }, id);
      }
      page.off("pageerror", onErr);
      await page.context().clearCookies({ name: "dc_next" }); // 아래 시험은 원래대로 (화면 스위치 쿠키 없이)
      await run.check(!!ap.ok && ["all", "off"].every((m) => card[m].id && card[m].open && !card[m].crash && card[m].form && !!card[m].mail) && card.all.mail === card.off.mail && !errs.length,
        "강사 입점 문의: 두고 파트너스 지원서 카드를 누르면 오류 없이 펼쳐져요 · 제안서 메일 · 지원서 칸 (예전 화면 = React)", { ap: ap.ok, card, errs }, page);
    }
    await L.open(page, base, "/center/master/vod-settle");
    await run.check(!!(await page.$('[data-action="vda-ym"][data-dir="1"]')) && /판매분 정산/.test(await L.bodyText(page)), "마스터 강사 정산 화면이 열려요 (달 넘기기)", null, page);
    await L.open(page, base, "/center/master/vod-rates");
    const rule = (await L.text(page, ".vs-rule")) || "";
    await run.check(/RS/.test(rule) && /PG/.test(rule) && /3\.3%/.test(rule) && /2,197,737/.test(rule), "정산 기준 카드: (판매가 − RS − PG) × 비율 · 사업자 그대로 · 개인 ÷1.1 뒤 3.3% (예시 숫자)", rule.slice(0, 300), page);
    // 3) 환불과 정산 (화면 계산만 · 저장 안 함): 지난달 확정 명세서에 들어간 주문 중
    //    · 확정 ‘전’ 부분 환불 → 명세서에 남은 금액만 들어가 있어 이번 달에 또 빼지 않아요 (두 번 빠지던 것)
    //    · 확정 ‘뒤’ 환불 → 환불한 달(이번 달) 정산에서 차감 · 지난달 결제분을 이번 달에 환불하면(확정 전) 지난달에서 빠지고 이번 달 띠에는 안 붙어요
    const rs = await page.evaluate(() => {
      const A = window.ADM, v = A.VD(), X = A.VX(), p = v.products.find((x) => x.iid && X.typeOf(x) === "vod");
      if (!p) return { err: "no product" };
      const now = Date.now(), ym = A.vdYM(now), prev = A.vdYMadd(ym, -1), pt = Date.parse(prev + "-20T03:00:00Z"), key = p.iid;
      const mk = (id, extra) => Object.assign({ id, no: "E2E" + id, pid: p.id, mid: "vm-e2e", title: p.title, kind: "course", amount: 50000, method: "card", pg: { st: "paid" }, at: pt, paidAt: pt, status: "refunded", refundKind: "partial" }, extra);
      const a = mk("rfa", { refundAmount: 20000, refundedAt: now - 5000 }), b = mk("rfb", { refundAmount: 20000, refundedAt: now - 1000 }), c = mk("rfc", { refundAmount: 50000, refundKind: "instant", refundedAt: now - 3000 });
      const pay = { key, ym: prev, st: "confirmed", confirmedAt: now - 3000, snap: { ids: ["rfa", "rfb"] } }, base = A.vdRfSum(ym, key).cur.n;
      v.orders.push(a, b, c); v.payouts.push(pay);
      try {
        const st = A.vdStmt(key, ym), sa = A.vdRfSettle(a), sb = A.vdRfSettle(b), sc = A.vdRfSettle(c), sum = A.vdRfSum(ym, key);
        return { ded: st.dedIds, a: [sa.late, sa.t], b: [sb.late, sb.t], c: [sc.late, sc.t], cur: sum.cur, curAdd: sum.cur.n - base, n: sum.n };
      } finally { v.orders.splice(v.orders.indexOf(a), 3); v.payouts.splice(v.payouts.indexOf(pay), 1); }
    });
    await run.check(rs.ded && rs.ded.indexOf("rfa") < 0 && rs.ded.indexOf("rfb") >= 0 && rs.ded.indexOf("rfc") < 0 && !rs.a[0] && /남은 금액만/.test(rs.a[1]) && rs.b[0] && /차감/.test(rs.b[1]) && !rs.c[0] && /빠짐/.test(rs.c[1]) && rs.curAdd === 1,
      "환불과 정산: 확정 전 부분 환불은 다시 빼지 않고 · 확정 뒤 환불만 이번 달에서 차감 · 지난달(확정 전) 결제분 환불은 지난달에서 빠져요", rs, page);
    await page.context().close();
  }
};
