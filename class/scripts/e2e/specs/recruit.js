/* 2027 강사 공개 모집 (2026-12-28 대표님 요청 — 구글폼 대신 우리 지원서 화면)
 *  첫 화면 배너(맨 앞 정식 오픈 카운트다운 · ‘2027 강사 공개 모집’ 배너) → 지원서 화면 /vod/recruit (질문 8개 · 동의 2개 · 모두 필수)
 *  → 빈 칸 · 잘못된 출생년도 · 동의 빠짐은 그 질문만 빨갛게 → 다 채워 보내면 우리 DB(inq: · source recruit)에 저장 → 회사 메일(FormSubmit 표 메일 — 시험에선 가로채요)
 *  → 접수 완료 화면 → 마스터 › 두고 파트너스 지원 › ‘2027 공개 모집’ 탭에 지원서 칸까지
 *  · 메일이 안 가도(FormSubmit 이 막혀도) 접수는 돼요 · 허니팟 칸이 채워지면 저장도 메일도 안 해요 · 쓰던 내용은 이 탭에 잠깐 기억해요
 *  예전 화면 · React 화면(Next.js 서버 E2E_SERVER=next 에서) 모두 — 가짜 정보만 써요 (홍길동 · 010-0000-0000 · 1990)
 *  · 2026-12-30 대표님 요청(들어올 때마다 회사 메일로 · 입점 메뉴에서 언제든): 접수 메일은 서버가 저장하자마자 보내요 (테스트 서버 RC_FS_URL → 아래 가짜 FormSubmit)
 *    홍길동(예전 화면) = 서버 쪽이 막힌 것처럼(HTML 403) → 지원자 화면이 예전처럼 대신 보내고 결과를 지원서에 (rc-mailed) · 김지원(React) = 서버가 보냄 → 화면은 안 보내요
 *    마스터 › 강사 입점 문의(입점 메뉴) — 메일 속 링크 /center/master/partners?tab=rc 로 바로 ‘2027 공개 모집’ 탭 · 카드 ‘접수 메일’ 줄 · 다른 탭도 그대로 */
"use strict";
const http = require("http");
const FL = require("./_flows");
const FS_RE = /^https:\/\/formsubmit\.co\/ajax\/[0-9a-f]{32}$/;
// 가짜 FormSubmit (서버가 보내는 쪽) — 받은 요청은 FSV.got · 홍길동은 Cloudflare 가 막은 것처럼 HTML 403 · 그 밖은 성공
const FSV = { got: [], url: "" };
function fsMock() {
  if (FSV.url) return FSV.url;
  const srv = http.createServer((rq, rs) => {
    let b = ""; rq.setEncoding("utf8"); rq.on("data", (c) => { b += c; });
    rq.on("end", () => {
      let j = null; try { j = JSON.parse(b); } catch (e) { j = null; }
      FSV.got.push({ method: rq.method, headers: rq.headers, body: j });
      if (j && j["성함"] === "홍길동") { rs.writeHead(403, { "Content-Type": "text/html; charset=UTF-8" }); return rs.end("<!DOCTYPE html><html><head><title>Just a moment...</title></head><body></body></html>"); }
      rs.writeHead(200, { "Content-Type": "application/json" }); rs.end(JSON.stringify({ success: "true", message: "The form was submitted successfully." }));
    });
  });
  srv.listen(0); srv.unref(); // 호스트 없이 listen 하면 포트가 바로 정해져요
  FSV.url = "http://127.0.0.1:" + srv.address().port + "/ajax/e2e-recruit";
  return FSV.url;
}

module.exports = {
  title: "2027 강사 공개 모집: 첫 화면 배너 → 지원서 → DB 저장 · 접수 메일(서버 · 못 보내면 화면) → 마스터 · 입점 메뉴",
  get env() { return { RC_FS_URL: fsMock() }; }, // 이 시험의 테스트 서버만 (run.js 가 서버를 띄울 때 읽어요)
  async run({ base, info, browser, run, L }) {
    const modes = process.env.E2E_SERVER === "next" || process.env.E2E_BASE ? ["off", "all"] : ["off"];
    const srvMail = !!FSV.url; // 외부 주소(E2E_BASE)면 서버 설정을 못 넣어요 — 예전처럼 화면이 보내요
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
        const cd = live(".vd-hero .vd-slide.vd-cdsl")[0], rc = live('.vd-hero a.vd-slide[href*="/vod/recruit"]')[0], slides = live(".vd-hero .vd-slide[data-i]");
        // 2027-01-01: 1월(한국 날짜)에는 새해 인사 배너(.vd-nysl)가 맨 앞 → 정식 오픈 배너는 그다음 (VOD.nyBanner() 가 그 달인지 알려 줘요)
        const ny = live(".vd-hero .vd-slide.vd-nysl")[0], nyWant = !!(window.VOD && window.VOD.nyBanner && window.VOD.nyBanner());
        // 2027-01-02 8개 대분류: 브랜드 배너(‘세상의 모든 직업, 배움이 되다’ .vd-bdsl)가 늘 맨 앞 → 새해 인사 → 정식 오픈
        const bd = live(".vd-hero .vd-slide.vd-bdsl")[0], lead = bd && slides[0] === bd ? 1 : 0;
        const want = window.VOD && window.VOD.cdBanner ? window.VOD.cdBanner() : null;
        return { want: !!want, nyWant, bd: !!bd, lead, nyFirst: !!ny && slides[lead] === ny, nyTxt: ny ? ny.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : "", cdPos: cd ? slides.indexOf(cd) : -1,
          cdTxt: cd ? cd.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "", cells: cd ? cd.querySelectorAll(".vd-cd-cells .vd-cd-u").length : 0, open: !!cd && cd.classList.contains("open"),
          rc: !!rc, yr: rc ? ((rc.querySelector(".vd-yr") || {}).textContent || "") : "", rcTxt: rc ? rc.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "", react: !!window.DC_REACT_PAGE };
      });
      await run.check(hero.rc && hero.yr === "2027" && /강사 공개 모집/.test(hero.rcTxt) && /지금 바로 지원하기/.test(hero.rcTxt) && !/포브스|Forbes|타이탄|TITAN|수상|최고|1위|보장/.test(hero.rcTxt) &&
        (hero.nyWant ? hero.nyFirst && /HAPPY NEW YEAR/.test(hero.nyTxt) && /새해 복 많이 받으세요/.test(hero.nyTxt) : !hero.nyTxt) &&
        (hero.want ? hero.cdPos === hero.lead + (hero.nyWant ? 1 : 0) && (hero.open ? /정식 오픈했어요/.test(hero.cdTxt) : /정식 오픈까지/.test(hero.cdTxt) && hero.cells === 4) : hero.cdPos < 0) && hero.react === (mode === "all"),
        tag + ": 첫 화면 — 브랜드 배너 다음 (1월엔 새해 인사 배너) → ‘정식 오픈까지 일 · 시간 · 분 · 초’ 카운트다운(오픈 뒤 ‘정식 오픈했어요’ · 14일 뒤 빠짐) · ‘2027(크게) 강사 공개 모집 · 지금 바로 지원하기’ 배너 (일회성 작업으로 바뀐 배너)", hero, page);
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
      await run.check(pg1.ok && pg1.title === "2027 강사 공개 모집 | 두고클래스" /* 2027-01 리브랜딩: 제목 끝 ‘| 두고클래스’ (shared/seo.js) */ && pg1.qs === "name,phone,gb,field,career,link,income,reason,agree,agreeX" && pg1.req === 10 && pg1.xfer && pg1.mailto && pg1.hp && !pg1.claim &&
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
      const posts = [], answered = [];
      page.on("request", (r) => { if (r.method() === "POST" && /\/api\/public/.test(r.url())) posts.push(r.postData() || ""); });
      page.on("response", (r) => { const q = r.request(); if (q.method() === "POST" && /\/api\/public/.test(q.url())) { try { answered.push(JSON.parse(q.postData() || "{}").action); } catch (e) { answered.push(""); } } });
      const acts = () => posts.map((p) => { try { return JSON.parse(p).action; } catch (e) { return ""; } });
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
      const srvSent = srvMail && mode === "all"; // 김지원(React): 서버가 보내서 화면은 안 보내요
      // 지원자 화면이 대신 보낸 결과(rc-mailed)는 기다리지 않고 따로 가요 — 서버 답까지 기다렸다가 세요
      if (!srvSent) for (let i = 0; i < 60 && answered.indexOf("rc-mailed") < 0; i++) await page.waitForTimeout(100);
      else await page.waitForTimeout(400);
      const nApply = acts().filter((a) => a === "partner-apply").length, nMailed = acts().filter((a) => a === "rc-mailed").length, nWeb = mails.filter((m) => m.body).length;
      const sv = FSV.got.filter((g) => g.body && g.body["성함"] === P.name);
      await run.check(!!dn && dn.h1 === "지원서가 접수됐어요" && dn.sum === "위탁판매로 첫 매출 내기|남성 · 1990년생|" + P.phone && dn.next === 3 && !dn.draft && nApply === 1 &&
        (srvSent ? nWeb === 0 && nMailed === 0 && sv.length === 1 : nWeb === 1 && nMailed === 1 && answered.indexOf("rc-mailed") >= 0 && sv.length === (srvMail ? 1 : 0)),
        tag + ": 고쳐서 보내면 접수 완료 화면(분야 · 성별 · 출생년도 · 연락처 · 다음 단계 3개) · 서버에 한 번 · " +
          (srvSent ? "접수 메일은 서버가 보냈고 화면은 안 보내요" : (srvMail ? "서버 쪽 메일이 막혀서 " : "") + "지원자 화면이 메일 한 번 · 결과를 지원서에 (rc-mailed)" + (mode === "all" ? " — 메일이 다 막혀도 접수는 돼요" : "")) + " · 쓰던 내용은 지워요",
        { dn, nApply, nMailed, nWeb, srv: sv.length }, page);
      const sent = posts.map((p) => { try { return JSON.parse(p); } catch (e) { return {}; } }).find((x) => x.action === "partner-apply") || {};
      await run.check(sent.action === "partner-apply" && sent.source === "recruit" && sent.agree === true && sent.agreeX === true && sent.name === P.name && sent.form && sent.form.birth === "1990" && sent.form.link === "X" && !("_honey" in sent) && !("email" in sent) && /\/vod\/recruit/.test(sent.page || ""),
        tag + ": 서버에 보낸 지원서 — partner-apply · source recruit · 동의 2개 · 질문 답 · 접수 페이지 주소(메일에만) (허니팟 · 이메일 없음)", { action: sent.action, source: sent.source, keys: Object.keys(sent.form || {}).join() });
      if (srvMail) {
        const g = sv[0] || {}, H = g.headers || {}, B = g.body || {};
        await run.check(g.method === "POST" && H.referer === "https://www.doogoclass.com/" && H.origin === "https://www.doogoclass.com" && /application\/json/.test(H["content-type"] || "") &&
          B._subject === "[두고클래스 2027 강사 공개 모집] " + P.name + " · 위탁판매로 첫 매출 내기" && B._template === "table" && B._captcha === "false" && B["성함"] === P.name && B["연락처(휴대전화번호)"] === P.phone &&
          B["성별 및 나이(출생년도)"] === "남성 · 1990년생" && B["강의 경력"] === "강의는 처음이에요\n블로그 3년" && B["개인정보 수집·이용 동의"] === "동의" && B["국외 이전 동의(지원서 메일 전달 · FormSubmit · 미국)"] === "동의" &&
          B["마스터 화면"] === "https://www.doogoclass.com/center/master/partners?tab=rc" && B["접수 페이지"] === "https://www.doogoclass.com/vod/recruit" && /^inq/.test(B["접수 번호"] || "") &&
          /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} \(KST\)$/.test(B["접수 시각"] || "") && Object.keys(B).length === 18,
          tag + ": 서버가 저장하자마자 보낸 접수 메일(가짜 FormSubmit) — 우리 사이트 Referer · Origin · 18칸 표(제목 · 질문 답 · 동의 2개 · 마스터 화면 링크 = 강사 입점 문의 › 2027 공개 모집 · 접수 페이지는 우리 사이트 주소만 · 시각 · 번호)" + (mode === "off" ? " — 이 지원서엔 막힌 것처럼 답했어요" : ""),
          { n: sv.length, ref: H.referer, keys: Object.keys(B).length });
      }
      if (mode === "off") {
        await run.check(FS_RE.test(mail.url || "") && /^\[두고클래스 2027 강사 공개 모집\] 홍길동 · 위탁판매로 첫 매출 내기$/.test(M._subject || "") && M._template === "table" && M._captcha === "false" &&
          M["성함"] === P.name && M["연락처(휴대전화번호)"] === P.phone && M["성별 및 나이(출생년도)"] === "남성 · 1990년생" && M["강의 경력"] === "강의는 처음이에요\n블로그 3년" && M["기존 강의 상세 페이지 · 링크"] === "X" &&
          M["두고클래스에서 강의하고 싶은 이유"] === "직접 해 본 경험을 나누고 싶어요" && M["개인정보 수집·이용 동의"] === "동의" && M["국외 이전 동의(지원서 메일 전달 · FormSubmit · 미국)"] === "동의" &&
          M["마스터 화면"] === "https://www.doogoclass.com/center/master/partners?tab=rc" && /\/vod\/recruit/.test(M["접수 페이지"] || "") && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} \(KST\)$/.test(M["접수 시각"] || "") && /^inq/.test(M["접수 번호"] || ""),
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
      // 8) 입점 메뉴 (2026-12-30 대표님 요청): 마스터 › 강사 입점 문의 — 메일 속 링크(/center/master/partners?tab=rc)로 들어오면 바로 ‘2027 공개 모집’ 탭
      //    · 카드 ‘접수 메일’ 줄(회사 메일로 보냈는지) · 주소의 ?tab= 은 지워서 다른 탭도 그대로 눌려요
      await L.open(adm, base, "/center/master/partners?tab=rc"); await adm.waitForTimeout(600);
      const pcOf = () => adm.evaluate((nm) => {
        const arts = Array.from(document.querySelectorAll("article.a-inq")), a = arts.find((x) => ((x.querySelector(".a-inq-who b") || {}).textContent || "").trim() === nm);
        const dd = a && a.querySelector("dd.a-inq-mail-ok, dd.a-inq-mail-no"), dt = dd && dd.parentNode.querySelector("dt");
        return { on: Array.from(document.querySelectorAll('[data-action="inq-tab"].a-tab.on')).map((b) => b.dataset.k).join(), rcTab: !!document.querySelector('[data-action="inq-tab"][data-k="rc"]'), vrTab: !!document.querySelector('[data-action="vr-tab"]'),
          n: arts.length, allRc: arts.length > 0 && arts.every((x) => !!x.querySelector(".inq-rc")), found: !!a, open: !!a && a.classList.contains("open"), url: location.pathname + location.search,
          dt: dt ? dt.textContent.trim() : "", mail: dd ? dd.textContent.trim() : "", ok: !!dd && dd.classList.contains("a-inq-mail-ok"), wide: !!dd && dd.parentNode.classList.contains("wide"), react: !!window.DC_REACT_PAGE };
      }, P.name);
      const p0 = await pcOf();
      const row2 = await adm.evaluateHandle((nm) => { const a = Array.from(document.querySelectorAll("article.a-inq")).find((x) => ((x.querySelector(".a-inq-who b") || {}).textContent || "").trim() === nm); return a ? a.querySelector(".a-inq-row") : null; }, P.name);
      if (row2 && (await row2.evaluate((x) => !!x))) { await row2.asElement().click(); await adm.waitForTimeout(500); }
      const p1 = await pcOf();
      const wantMail = srvSent ? /^회사 메일로 보냄 · \S/ : (mode === "off" ? /^회사 메일로 보냄 \(지원자 화면에서\) · \S/ : /^못 보냄 · .+ · 지원자 화면에서도 못 보냄 — 지원서는 여기 그대로 있어요$/);
      await run.check(p0.rcTab && !p0.vrTab && p0.on === "rc" && p0.url === "/center/master/partners" && p0.allRc && p0.found && p1.open && p1.dt === "접수 메일" && wantMail.test(p1.mail) && p1.ok === (srvSent || mode === "off") && p1.wide && p1.react === (mode === "all"),
        tag + ": 마스터 › 강사 입점 문의(입점 메뉴) — 메일 속 링크로 들어오면 바로 ‘2027 공개 모집’ 탭(공개 모집 지원서만 · 주소는 /center/master/partners 로 정리) · 카드를 펼치면 ‘접수 메일’ 줄 = " +
          (srvSent ? "‘회사 메일로 보냄’(서버)" : mode === "off" ? "‘회사 메일로 보냄 (지원자 화면에서)’" : "‘못 보냄 … 지원서는 여기 그대로’"), { p0, p1: { open: p1.open, dt: p1.dt, mail: p1.mail, ok: p1.ok } }, adm);
      await adm.click('[data-action="inq-tab"][data-k="all"]'); await adm.waitForTimeout(500);
      const p2 = await pcOf();
      await adm.click('[data-action="inq-tab"][data-k="rc"]'); await adm.waitForTimeout(500);
      const p3 = await pcOf();
      await run.check(p2.on === "all" && p2.n >= p0.n && p2.found && p2.url === "/center/master/partners" && p3.on === "rc" && p3.allRc && p3.found && p3.n === p0.n,
        tag + ": 강사 입점 문의 — 링크로 연 뒤에도 ‘전체’ · ‘2027 공개 모집’ 탭이 그대로 눌려요 (주소의 탭으로 되돌아가지 않아요)", { p2: { on: p2.on, n: p2.n }, p3: { on: p3.on, n: p3.n }, n0: p0.n }, adm);
    }
  }
};
