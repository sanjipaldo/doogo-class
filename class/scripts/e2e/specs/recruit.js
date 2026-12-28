/* 2027 강사 공개 모집 (2026-12-28 대표님 요청 — 구글폼 대신 우리 지원서 화면)
 *  첫 화면 배너(맨 앞 정식 오픈 카운트다운 · ‘2027 강사 공개 모집’ 배너) → 지원서 화면 /vod/recruit (질문 8개 · 동의 2개 · 모두 필수)
 *  → 빈 칸 · 잘못된 출생년도 · 동의 빠짐은 그 질문만 빨갛게 → 다 채워 보내면 우리 DB(inq: · source recruit)에 저장 → 회사 메일(FormSubmit 표 메일 — 시험에선 가로채요)
 *  → 접수 완료 화면 → 마스터 › 두고 파트너스 지원 › ‘2027 공개 모집’ 탭에 지원서 칸까지
 *  · 메일이 안 가도(FormSubmit 이 막혀도) 접수는 돼요 · 허니팟 칸이 채워지면 저장도 메일도 안 해요 · 쓰던 내용은 이 탭에 잠깐 기억해요
 *  예전 화면 · React 화면(Next.js 서버 E2E_SERVER=next 에서) 모두 — 가짜 정보만 써요 (홍길동 · 010-0000-0000 · 1990) */
"use strict";
const FL = require("./_flows");
const FS_RE = /^https:\/\/formsubmit\.co\/ajax\/[0-9a-f]{32}$/;

module.exports = {
  title: "2027 강사 공개 모집: 첫 화면 배너 → 지원서 → DB 저장 · 접수 메일 → 마스터",
  async run({ base, info, browser, run, L }) {
    const modes = process.env.E2E_SERVER === "next" || process.env.E2E_BASE ? ["off", "all"] : ["off"];
    const adm = await L.newPage(browser); run.watch(adm, "마스터");
    const people = { off: { name: "홍길동", phone: "010-0000-0000" }, all: { name: "김지원", phone: "010-0000-0001" } };
    for (const mode of modes) {
      const tag = mode === "all" ? "React" : "예전 화면", P = people[mode];
      const page = await L.newPage(browser); run.watch(page, "지원서 " + mode);
      await L.reactCookie(page, base, mode);
      // FormSubmit 가로채기 — 예전 화면은 성공 답 · React 는 막힌 것처럼(연결 끊김) — 메일이 안 가도 접수는 돼요
      const mails = [];
      await page.route("https://formsubmit.co/**", (route) => {
        const rq = route.request(), cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept" };
        if (rq.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        let body = null; try { body = JSON.parse(rq.postData() || "null"); } catch (e) { body = null; }
        mails.push({ url: rq.url(), body });
        if (mode === "all") return route.fulfill({ status: 503, headers: cors, contentType: "application/json", body: JSON.stringify({ success: "false", message: "시험: 메일 서버가 막힌 것처럼" }) });
        return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ success: "true", message: "The form was submitted successfully." }) });
      });
      // 1) 첫 화면: 맨 앞 정식 오픈 카운트다운 · ‘2027 강사 공개 모집’ 배너(2027 크게) → 누르면 지원서
      await L.open(page, base, "/vod");
      const hero = await page.evaluate(() => {
        const live = (s) => Array.from(document.querySelectorAll(s)).filter((a) => a.getAttribute("aria-hidden") !== "true" && a.getAttribute("data-i") !== "");
        const cd = live(".vd-hero .vd-slide.vd-cdsl")[0], rc = live('.vd-hero a.vd-slide[href*="/vod/recruit"]')[0], first = live(".vd-hero .vd-slide[data-i]")[0];
        const want = window.VOD && window.VOD.cdBanner ? window.VOD.cdBanner() : null;
        return { want: !!want, cdFirst: !!cd && first === cd, cdTxt: cd ? cd.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "", cells: cd ? cd.querySelectorAll(".vd-cd-cells .vd-cd-u").length : 0, open: !!cd && cd.classList.contains("open"),
          rc: !!rc, yr: rc ? ((rc.querySelector(".vd-yr") || {}).textContent || "") : "", rcTxt: rc ? rc.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "", react: !!window.DC_REACT_PAGE };
      });
      await run.check(hero.rc && hero.yr === "2027" && /강사 공개 모집/.test(hero.rcTxt) && /지금 바로 지원하기/.test(hero.rcTxt) && !/포브스|Forbes|타이탄|TITAN|수상|최고|1위|보장/.test(hero.rcTxt) &&
        (hero.want ? hero.cdFirst && (hero.open ? /정식 오픈했어요/.test(hero.cdTxt) : /정식 오픈까지/.test(hero.cdTxt) && hero.cells === 4) : !hero.cdFirst) && hero.react === (mode === "all"),
        tag + ": 첫 화면 — 맨 앞 ‘정식 오픈까지 일 · 시간 · 분 · 초’ 카운트다운(오픈 뒤 ‘정식 오픈했어요’ · 14일 뒤 빠짐) · ‘2027(크게) 강사 공개 모집 · 지금 바로 지원하기’ 배너 (일회성 작업으로 바뀐 배너)", hero, page);
      if (hero.rc) {
        await page.evaluate(() => { const a = Array.from(document.querySelectorAll('.vd-hero a.vd-slide[href*="/vod/recruit"]')).find((x) => x.getAttribute("aria-hidden") !== "true"); if (a) a.click(); });
        await page.waitForFunction(() => /\/vod\/recruit/.test(location.pathname + location.hash) && !!document.querySelector("form[data-rc-form]"), null, { timeout: 10000 }).catch(() => {});
      } else await L.open(page, base, "/vod/recruit");
      await L.ready(page).catch(() => {}); await page.waitForTimeout(300);
      // 2) 지원서 화면: 질문 8개(구글폼과 같은 순서) + 동의 2개 · 모두 필수 · 국외 이전 안내 · 회사 메일로 직접 보내는 길
      const pg1 = await page.evaluate(() => {
        const f = document.querySelector(".pt.pt-gf.rc form[data-rc-form]"), main = document.getElementById("rc-main");
        return { ok: !!f, title: document.title, qs: f ? Array.from(f.querySelectorAll(".pt-gf-q[data-q]")).map((q) => q.dataset.q).join() : "", req: f ? f.querySelectorAll(".pt-gf-q[data-req] em[aria-label='필수']").length : 0,
          xfer: main ? /FormSubmit \(formsubmit\.co\) · 미국/.test(main.textContent) : false, mailto: !!(main && main.querySelector('a[href^="mailto:"]')), hp: !!(f && f.querySelector(".rc-hp input[name=_honey]")),
          claim: main ? /포브스|Forbes|타이탄|TITAN|수상|최고|1위|수익 보장/.test(main.textContent) : true, h1: ((document.querySelector("#rc-main h1") || {}).textContent || ""), react: !!window.DC_REACT_PAGE, path: location.pathname + location.hash };
      });
      await run.check(pg1.ok && pg1.title === "2027 강사 공개 모집 | 두고클래스 DOOGO CLASS" && pg1.qs === "name,phone,gb,field,career,link,income,reason,agree,agreeX" && pg1.req === 10 && pg1.xfer && pg1.mailto && pg1.hp && !pg1.claim &&
        pg1.h1 === "2027 강사 공개 모집" && pg1.react === (mode === "all") && /\/vod\/recruit/.test(pg1.path),
        tag + ": 배너를 누르면 지원서 화면 — 질문 8개(성함 · 연락처 · 성별 및 출생년도 · 분야 · 경력 · 링크 · 수익 · 이유) + 동의 2개(수집 · 이용 / 국외 이전 FormSubmit · 미국) 모두 필수 · 회사 메일로 직접 보내는 길", pg1, page);
      if (!pg1.ok) { await page.context().close(); continue; }
      // 2-1) 국외 이전 동의 칸 (2026-12-29 대표님 요청): 체크 문구 ‘개인정보 공유에 동의합니다’ · 안내 글 · 표 · 거부 방법은 ‘자세히 보기’ 안 (처음엔 접힘 · 누르면 펼침)
      const mx = () => page.evaluate(() => {
        const q = document.querySelector('form[data-rc-form] .pt-gf-q[data-q="agreeX"]'), d = q && q.querySelector("details.rc-more"), t = d && d.querySelector("table");
        const vis = (el) => !!el && (el.checkVisibility ? el.checkVisibility() : el.getClientRects().length > 0);
        return { has: !!d, open: !!(d && d.open), sum: d ? (d.querySelector("summary") || {}).textContent.trim() : "", tblVis: vis(t), tblH: vis(t) ? Math.round(t.getBoundingClientRect().height) : 0,
          mailto: !!(d && d.querySelector('a[href^="mailto:"]')), lbl: q ? ((q.querySelector("label.pt-gf-agr span") || {}).textContent || "").replace(/\s+/g, " ").trim() : "",
          loose: !!(q && q.querySelector(":scope > .pt-gf-hint, :scope > table, :scope > p:not(.pt-gf-err)")) };
      });
      const m0 = await mx();
      await page.click('form[data-rc-form] .pt-gf-q[data-q="agreeX"] details.rc-more > summary'); await page.waitForTimeout(250);
      const m1 = await mx();
      await page.click('form[data-rc-form] .pt-gf-q[data-q="agreeX"] details.rc-more > summary'); await page.waitForTimeout(250);
      const m2 = await mx();
      await run.check(m0.has && !m0.open && m0.sum === "자세히 보기" && !m0.tblVis && !m0.loose && m0.lbl === "개인정보 공유에 동의합니다 (필수)" && m0.mailto && m1.open && m1.tblVis && m1.tblH > 40 && !m2.open && !m2.tblVis,
        tag + ": 국외 이전 동의 칸 — 체크 문구 ‘개인정보 공유에 동의합니다 (필수)’ · 안내 글 · 표는 ‘자세히 보기’ 안(처음엔 접힘 · 누르면 펼침 · 다시 누르면 접힘) · 회사 메일로 직접 보내는 길도 그 안", { m0, m1, m2 }, page);
      const bad = () => page.evaluate(() => ({ bad: Array.from(document.querySelectorAll("form[data-rc-form] .pt-gf-q.bad")).map((q) => q.dataset.q).join(), gbMsg: ((document.querySelector('.pt-gf-q[data-q="gb"] .pt-gf-err span') || {}).textContent || ""), err: ((document.getElementById("rc-err") || {}).textContent || "").trim(), done: !!document.querySelector(".rc-done") }));
      const posts = [];
      page.on("request", (r) => { if (r.method() === "POST" && /\/api\/public/.test(r.url())) posts.push(r.postData() || ""); });
      // 3) 빈 채로 보내기 → 모두 빨갛게 · 서버 · 메일 안 감
      await page.click("form[data-rc-form] button[type=submit]"); await page.waitForTimeout(500);
      const b0 = await bad();
      await run.check(b0.bad === "name,phone,gb,field,career,link,income,reason,agree,agreeX" && /답하지 않은 질문이 있어요/.test(b0.err) && !b0.done && !posts.length && !mails.length,
        tag + ": 빈 채로 보내면 질문 10개 모두 빨간 안내 · 서버 · 메일 안 보냄", { b0, posts: posts.length, mails: mails.length }, page);
      // 4) 다 채우되 출생년도 2자리 · 국외 이전 동의 빠짐 → 그 둘만
      await page.fill("#rc-name", P.name); await page.fill("#rc-phone", P.phone);
      await page.check('form[data-rc-form] input[name=gender][value="남성"]', { force: true });
      await page.fill("#rc-birth", "90");
      await page.fill("#rc-field", "위탁판매로 첫 매출 내기");
      await page.fill("#rc-career", "강의는 처음이에요\n블로그 3년");
      await page.fill("#rc-link", "X");
      await page.fill("#rc-income", "최대 월 100만 원 · 최근 3개월 평균 월 50만 원");
      await page.fill("#rc-reason", "직접 해 본 경험을 나누고 싶어요");
      await page.check("form[data-rc-form] input[name=agree]", { force: true });
      // 쓰던 내용 기억: 새로 고침해도 그대로 (동의는 다시)
      await page.reload(); await L.ready(page).catch(() => {}); await page.waitForTimeout(500);
      const kept = await page.evaluate(() => ({ name: (document.getElementById("rc-name") || {}).value, field: (document.getElementById("rc-field") || {}).value, birth: (document.getElementById("rc-birth") || {}).value, g: !!document.querySelector('input[name=gender][value="남성"]:checked'), agree: !!document.querySelector("input[name=agree]:checked") }));
      await run.check(kept.name === P.name && kept.field === "위탁판매로 첫 매출 내기" && kept.birth === "90" && kept.g && !kept.agree,
        tag + ": 쓰던 지원서는 이 탭에 잠깐 기억해요 (새로 고침해도 그대로 · 동의는 다시)", kept, page);
      await page.check("form[data-rc-form] input[name=agree]", { force: true });
      await page.click("form[data-rc-form] button[type=submit]"); await page.waitForTimeout(500);
      const b1 = await bad();
      await run.check(b1.bad === "gb,agreeX" && /숫자 4자리/.test(b1.gbMsg) && !b1.done && !posts.length,
        tag + ": 출생년도 2자리 · 국외 이전 동의 빠짐 → 그 두 질문만 빨갛게 (‘숫자 4자리로’ 안내)", b1, page);
      // 5) 고쳐서 보내기 → 저장 · 메일 · 접수 완료
      await page.fill("#rc-birth", "1990");
      await page.check("form[data-rc-form] input[name=agreeX]", { force: true });
      await page.click("form[data-rc-form] button[type=submit]");
      await page.waitForSelector(".rc-done", { timeout: 15000 }).catch(() => {});
      const dn = await page.evaluate(() => { const d = document.querySelector(".rc-done"); return d ? { h1: (d.querySelector("h1") || {}).textContent || "", sum: Array.from(d.querySelectorAll(".pt-done-sum dd")).map((x) => x.textContent).join("|"), next: d.querySelectorAll(".pt-done-next li").length, draft: sessionStorage.getItem("dc:rc-draft") } : null; });
      const mail = mails.filter((m) => m.body)[0] || {}, M = mail.body || {};
      await run.check(!!dn && dn.h1 === "지원서가 접수됐어요" && dn.sum === "위탁판매로 첫 매출 내기|남성 · 1990년생|" + P.phone && dn.next === 3 && !dn.draft && posts.length === 1 && mails.filter((m) => m.body).length === 1,
        tag + ": 고쳐서 보내면 접수 완료 화면(분야 · 성별 · 출생년도 · 연락처 · 다음 단계 3개) · 서버에 한 번 · 메일 한 번" + (mode === "all" ? " — 메일 서버가 막혀도 접수는 돼요" : "") + " · 쓰던 내용은 지워요", { dn, posts: posts.length, mails: mails.length }, page);
      const sent = posts.length ? JSON.parse(posts[0]) : {};
      await run.check(sent.action === "partner-apply" && sent.source === "recruit" && sent.agree === true && sent.agreeX === true && sent.name === P.name && sent.form && sent.form.birth === "1990" && sent.form.link === "X" && !("_honey" in sent) && !("email" in sent),
        tag + ": 서버에 보낸 지원서 — partner-apply · source recruit · 동의 2개 · 질문 답 (허니팟 · 이메일 없음)", { action: sent.action, source: sent.source, keys: Object.keys(sent.form || {}).join() });
      if (mode === "off") {
        await run.check(FS_RE.test(mail.url || "") && /^\[두고클래스 2027 강사 공개 모집\] 홍길동 · 위탁판매로 첫 매출 내기$/.test(M._subject || "") && M._template === "table" && M._captcha === "false" &&
          M["성함"] === P.name && M["연락처(휴대전화번호)"] === P.phone && M["성별 및 나이(출생년도)"] === "남성 · 1990년생" && M["강의 경력"] === "강의는 처음이에요\n블로그 3년" && M["기존 강의 상세 페이지 · 링크"] === "X" &&
          M["두고클래스에서 강의하고 싶은 이유"] === "직접 해 본 경험을 나누고 싶어요" && M["개인정보 수집·이용 동의"] === "동의" && M["국외 이전 동의(지원서 메일 전달 · FormSubmit · 미국)"] === "동의" &&
          M["마스터 화면"] === "https://www.doogoclass.com/center/master/vod-recruit" && /\/vod\/recruit/.test(M["접수 페이지"] || "") && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} \(KST\)$/.test(M["접수 시각"] || "") && /^inq/.test(M["접수 번호"] || ""),
          "예전 화면: 접수 메일 = FormSubmit 표 메일(두고그룹 홈페이지 문의와 같은 받는 곳 · 별칭 주소라 메일 주소가 화면 · 소스에 없음) — 제목 · 질문 답 전부 · 동의 · 마스터 화면 링크 · 접수 페이지 · 접수 시각(KST) · 접수 번호",
          { url: FS_RE.test(mail.url || ""), keys: Object.keys(M).join(" | ") });
      }
      // 6) 허니팟(사람에게 안 보이는 칸)이 채워지면: 접수된 것처럼만 보이고 저장 · 메일 없음 (예전 화면에서만 한 번)
      if (mode === "off") {
        await L.open(page, base, "/vod/recruit"); await page.waitForTimeout(400);
        const n0 = posts.length, m0 = mails.length;
        await page.fill("#rc-name", "스팸봇"); await page.fill("#rc-phone", "010-0000-0002"); await page.check('input[name=gender][value="여성"]', { force: true }); await page.fill("#rc-birth", "1991");
        for (const k of ["field", "career", "link", "income", "reason"]) await page.fill("#rc-" + k, "시험");
        await page.check("input[name=agree]", { force: true }); await page.check("input[name=agreeX]", { force: true });
        await page.evaluate(() => { document.querySelector("form[data-rc-form] input[name=_honey]").value = "http://spam.example"; });
        await page.click("form[data-rc-form] button[type=submit]"); await page.waitForSelector(".rc-done", { timeout: 8000 }).catch(() => {});
        const hp = { done: !!(await page.$(".rc-done")), posts: posts.length - n0, mails: mails.length - m0 };
        await run.check(hp.done && hp.posts === 0 && hp.mails === 0, "예전 화면: 허니팟 칸이 채워진 지원서(스팸 봇)는 접수된 것처럼만 — 서버 저장 · 메일 없음", hp, page);
      }
      await page.context().close();
      // 7) 마스터 › 두고 파트너스 지원 › ‘2027 공개 모집’ 탭: 방금 지원서가 칸까지 (이 모드 화면으로)
      // 로그인(FL.master)이 쿠키를 지워요 — 화면 스위치(dc_next)는 로그인한 뒤에
      await FL.master(adm, base, info); await L.reactCookie(adm, base, mode);
      await L.open(adm, base, "/center/master/vod-recruit"); await adm.waitForTimeout(500);
      const tab = await adm.$('[data-action="vr-tab"][data-k="rc"]'); if (tab) { await tab.click(); await adm.waitForTimeout(400); }
      const art = await adm.evaluateHandle((nm) => Array.from(document.querySelectorAll("article.a-inq")).find((a) => ((a.querySelector(".a-inq-who b") || {}).textContent || "").trim() === nm) || null, P.name);
      const row = art && (await art.evaluate((a) => !!a)) ? await art.asElement().$(".a-inq-row") : null;
      if (row) { await row.click(); await adm.waitForTimeout(500); }
      const mc = await adm.evaluate((nm) => {
        const a = Array.from(document.querySelectorAll("article.a-inq")).find((x) => ((x.querySelector(".a-inq-who b") || {}).textContent || "").trim() === nm);
        const tb = document.querySelector('[data-action="vr-tab"][data-k="rc"]');
        if (!a) return { tab: !!tb, found: false };
        const pt = a.querySelector(".a-inq-pt");
        return { tab: !!tb && tb.classList.contains("on"), found: true, pill: ((a.querySelector(".inq-rc") || {}).textContent || "").trim(), sub: ((a.querySelector(".a-inq-who small") || {}).textContent || "").trim(), open: a.classList.contains("open"),
          formT: pt ? ((pt.querySelector("b") || {}).textContent || "").trim() : "", rows: pt ? Array.from(pt.querySelectorAll("dt")).map((x) => x.textContent.trim()).join("|") : "", txt: pt ? pt.textContent.replace(/\s+/g, " ") : "", react: !!window.DC_REACT_PAGE };
      }, P.name);
      await run.check(mc.found && mc.tab && mc.pill === "2027 강사 공개 모집" && mc.sub === "위탁판매로 첫 매출 내기 · 남성 · 1990년생" && mc.open && mc.formT === "2027 강사 공개 모집 지원서" &&
        /위탁판매로 첫 매출 내기/.test(mc.txt) && /블로그 3년/.test(mc.txt) && /직접 해 본 경험을 나누고 싶어요/.test(mc.txt) && mc.react === (mode === "all"),
        tag + ": 마스터 › 두고 파트너스 지원 › ‘2027 공개 모집’ 탭 — 이름 · ‘2027 강사 공개 모집’ 알약 · 분야 · 성별 · 출생년도 · 펼치면 지원서 칸 전부", mc, adm);
    }
  }
};
