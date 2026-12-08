/* 강사 입점 → 강사센터 계정 (2026-11-06) — 마스터가 누르는 그대로
 *  · 두고 파트너스(VOD) 지원서 → 계약 완료 → ‘VOD 강사로 등록’: 아이디 = 지원서 이름 · 비밀번호 = 전화번호 뒷자리 4자리,
 *    스토어에 두잉고 계정 없이 먼저 올린 그 강사 클래스(외부 크리에이터)도 같이 옮겨요(정산 비율 · 강사진 순서 키까지) → 강사 로그인 → DOOGO CLASS 탭만 · 두잉고 자물쇠
 *  · 두잉고(LIVE) 문의 → ‘LIVE 플랫폼 만들기’ → 강사 로그인 → 두잉고 탭만 · DOOGO CLASS 자물쇠
 *  · 같은 이름(띄어쓰기 무시) + 뒷자리 계정은 막고 · 연결된 계정이 지워지면 카드에 등록 버튼이 다시 보여요
 *  이름 · 전화번호는 모두 시험용(실제 사람 아님) */
"use strict";
const fs = require("fs");
const FL = require("./_flows");

module.exports = {
  title: "강사 입점 → 강사센터 계정 (VOD · LIVE · 자물쇠)",
  // 전자 계약 서명 받기 시작일(운영 = 개인정보처리방침 3차 개정 시행일)을 지난 날로 — 이 시험은 오늘 서명까지 해 봐요 (시작일 전 모습은 2-4 에서 화면 날짜만 바꿔 봐요)
  env: { DC_ESIGN_FROM: "2026-01-01" },
  async run({ base, info, browser, run, L }) {
    const sfx = String(Date.now() % 1000).padStart(3, "0");
    const vod = { name: "이투이" + sfx, nick: "이투셀러" + sfx, phone: "010-2468-1357", pin: "1357" }, live = { name: "삼사오" + sfx, phone: "010-1357-2468", pin: "2468" };
    const pid = "ve2e" + sfx, ptitle = "E2E 구매대행 클래스 " + sfx;
    const post = (body) => fetch(base + "/api/public", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
    // 1) 지원서 두 건 — 화면 지원서가 보내는 것과 같은 API
    const r1 = await post({ action: "partner-apply", source: "partners", name: vod.name, email: "e2e-vod" + sfx + "@example.com", phone: vod.phone, where: "[두고 파트너스] 없음", course: "[VOD 강의 / 쇼핑몰 · 커머스] 광고 없이 시작하는 구매대행", agree: true, form: { nick: vod.nick, topic: "광고 없이 시작하는 구매대행", kinds: ["VOD 강의"] } });
    const r2 = await post({ action: "partner-apply", name: live.name, email: "e2e-live" + sfx + "@example.com", phone: live.phone, where: "오프라인 강의", course: "4주 실전 LIVE 강의", agree: true });
    await run.check(r1.ok && r2.ok, "지원서 두 건 접수 (두고 파트너스 VOD · 두잉고 LIVE)", [r1, r2]);

    const page = await L.newPage(browser);
    run.watch(page, "강사 입점");
    await FL.master(page, base, info);
    // 스토어에 두잉고 계정 없이 먼저 올린 이 강사님 클래스(예: 셀러훈) — 크리에이터 이름 = 활동명 · 이 키(ext:이름)로 정산 비율 · 강사진 순서를 정해 둔 상태
    await page.evaluate(([pid, ptitle, nick]) => {
      const A = window.ADM, v = A.VD(), cat = (A.VX().cats()[0] || {}).key || "biz";
      v.products.unshift({ id: pid, status: "on", type: "vod", title: ptitle, sub: "E2E 시험 클래스", cat, iid: "", creator: nick, price: 99000, sale: null, saleEnd: "", accessDays: 365, level: "입문", base: 0, createdAt: Date.now(), share: null, faq: [],
        curriculum: [{ id: pid + "-c1", title: "시작하기", lessons: [{ id: pid + "-l1", title: "첫 강의", min: 10, video: "", preview: true }] }] });
      v.insRates = v.insRates || {}; v.insRates["ext:" + nick] = { vod: 60 };
      v.homeRails = Array.isArray(v.homeRails) ? v.homeRails : []; let t = v.homeRails.find((r) => r && r.k === "teach"); if (!t) { t = { k: "teach", mode: "pick", picks: [] }; v.homeRails.push(t); } t.picks = (t.picks || []).concat(["ext:" + nick]);
      DB.save();
    }, [pid, ptitle, vod.nick]);
    await L.flushed(page);

    // 카드 열기 → 계약 완료 → 등록 칸
    const openCard = async (name) => {
      await L.open(page, base, "/center/master/partners");
      const id = await page.evaluate((n) => { const a = Array.from(document.querySelectorAll("article.a-inq")).find((x) => (x.querySelector(".a-inq-who b") || {}).textContent && x.querySelector(".a-inq-who b").textContent.indexOf(n) >= 0); return a ? a.dataset.inq : ""; }, name);
      if (id && !(await page.$('article.a-inq.open[data-inq="' + id + '"]'))) { await page.click('article.a-inq[data-inq="' + id + '"] .a-inq-row'); await page.waitForTimeout(500); }
      return id;
    };
    const vid = await openCard(vod.name);
    await page.click('[data-action="inq-st"][data-id="' + vid + '"][data-st="done"]');
    await page.waitForTimeout(500);
    const reg0 = (await L.text(page, 'article.a-inq[data-inq="' + vid + '"] .a-inq-reg')) || "";
    await run.check(/계약 완료 — 이제 VOD 강사로 등록해 주세요/.test(reg0) && /이름\(아이디\)/.test(reg0) && /뒷자리 4자리\(비밀번호\)/.test(reg0) && !!(await page.$('article.a-inq[data-inq="' + vid + '"] .a-inq-reg.is-next [data-action="inq-make"]')),
      "마스터: 계약 완료로 바꾸면 카드에 ‘VOD 강사로 등록’ 칸 (아이디 = 이름 · 비밀번호 = 뒷자리 4자리 안내)", reg0.slice(0, 200), page);

    // VOD 강사로 등록 → 미리 채운 창 (외부 클래스 미리 체크) → 등록
    await page.click('article.a-inq[data-inq="' + vid + '"] [data-action="inq-make"]');
    await page.waitForSelector("#vins-form #vf-name");
    const pre = await page.evaluate((nick) => ({ name: document.getElementById("vf-name").value, pin: document.getElementById("vf-phone4").value, display: document.getElementById("vf-display").value, ext: !!(document.querySelector('#vins-form input[name=ext][value="' + nick + '"]') || {}).checked }), vod.nick);
    await run.check(pre.name === vod.name && pre.pin === vod.pin && pre.display === vod.nick && pre.ext, "등록 창: 이름(아이디) · 뒷자리(비밀번호) · 활동명이 지원서로 채워지고, 같은 이름의 스토어 외부 클래스는 미리 체크", pre, page);
    // 전자 계약 (2026-12): 계약 방식(A 5 : 5 · B 3 : 7 · 전자 계약 안 함)을 고르지 않으면 등록하지 않아요 → B(0원 시작 · 강사 3 : 회사 7)로 등록
    const plans = await page.evaluate(() => Array.from(document.querySelectorAll("#vins-form input[name=plan]")).map((x) => x.value + (x.checked ? "*" : "")).join(","));
    await page.click('#modal-root button[type="submit"][form="vins-form"]');
    await page.waitForTimeout(300);
    const planErr = (await L.text(page, "#vf-error")) || "";
    await run.check(plans === "A,B,none" && /전자 계약 방식/.test(planErr) && !!(await page.$("#vins-form")), "등록 창: 전자 계약 방식(A 5 : 5 · B 3 : 7 · 전자 계약 안 함) — 미리 고른 것 없이, 안 고르면 등록하지 않아요", { plans, planErr }, page);
    await page.check('#vins-form input[name=plan][value="B"]');
    await page.click('#modal-root button[type="submit"][form="vins-form"]');
    await page.waitForSelector("#ins-guide-ta", { timeout: 8000 }).catch(() => {});
    const done = await page.evaluate(() => ({ title: (document.querySelector("#modal-root .a-modal-title, #modal-root h2, #modal-root h3") || {}).textContent || "", body: (document.getElementById("modal-root") || {}).innerText || "", guide: (document.getElementById("ins-guide-ta") || {}).value || "" }));
    await run.check(/VOD 강사 계정을 만들었어요/.test(done.title + done.body) && done.body.indexOf(vod.name) >= 0 && done.body.indexOf(vod.pin) >= 0 && /연결한 두고클래스 강의\s*1개/.test(done.body) && /\/center\/login/.test(done.guide) && done.guide.indexOf("아이디 " + vod.name) >= 0 && done.guide.indexOf(vod.pin) < 0,
      "등록 결과 창: 아이디 · 비밀번호 · 연결한 클래스 1개 + 강사님께 보낼 안내(강사센터 주소 · 아이디, 비밀번호 숫자는 안 넣음)", { title: done.title, guide: done.guide }, page);
    await run.check(/전자 계약\s*B · 0원 시작 · 강사 3 : 회사 7/.test(done.body) && /‘두고클래스 강의 계약서’ 창이 떠요/.test(done.guide) && /B · 0원 시작 · 강사 3 : 회사 7/.test(done.guide),
      "등록 결과 창: 전자 계약 줄(B · 0원 시작 · 강사 3 : 회사 7) + 안내 글에 ‘처음 로그인하면 계약서 창이 떠요’", { guide: done.guide.slice(-160) }, page);
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await page.waitForTimeout(400);
    // 등록까지 끝나면 ‘처리할 일’에서 빠져요 → ‘전체’ 탭에서 카드 다시 열기
    const inTodo = !!(await page.$('article.a-inq[data-inq="' + vid + '"]'));
    await page.click('[data-action="inq-tab"][data-k="all"]'); await page.waitForTimeout(300);
    await page.click('article.a-inq[data-inq="' + vid + '"] .a-inq-row'); await page.waitForTimeout(500);
    await run.check(!inTodo, "등록까지 끝나면 ‘처리할 일’에서 빠져요 (계약 완료만 하고 등록 전이면 남아 있어요)", inTodo, page);
    const acc = (await L.text(page, 'article.a-inq[data-inq="' + vid + '"] .a-inq-acc')) || "";
    const steps = await page.evaluate((id) => document.querySelectorAll('article.a-inq[data-inq="' + id + '"] .p-track li.done').length, vid);
    await run.check(/강사센터 계정이 열려 있어요/.test(acc) && /DOOGO CLASS 열림/.test(acc) && /두잉고 잠김/.test(acc) && /1개 연결됨/.test(acc) && acc.indexOf(vod.name) >= 0 && steps === 5,
      "카드: 강사센터 계정 칸(아이디 · 비밀번호 · DOOGO CLASS 열림 · 두잉고 잠김 · 클래스 1개) · 진행 5단계 모두 끝", { acc: acc.slice(0, 240), steps }, page);
    const esb = (await L.text(page, 'article.a-inq[data-inq="' + vid + '"] .a-inq-top .es-box')) || "";
    await run.check(/계약서류/.test(esb) && /서명 기다리는 중/.test(esb) && /B · 0원 시작/.test(esb) && !!(await page.$('article.a-inq[data-inq="' + vid + '"] .a-inq-top > .a-inq-info + .es-box')),
      "입점 카드: 연락처 오른쪽 ‘계약서류’ 칸 — 서명 기다리는 중 (B · 0원 시작)", esb.slice(0, 160), page);
    const mv = await page.evaluate(([pid, nick, vid]) => { const A = window.ADM, v = A.VD(), q = DB.inquiries().find((x) => x.id === vid) || {}, p = v.products.find((x) => x.id === pid) || {}, t = (v.homeRails || []).find((r) => r && r.k === "teach") || {};
      const R = (v.insRates || {})[q.iid] || {}, es = (DB.instructor(q.iid) || {}).esign || {};
      return { iid: q.iid || "", pIid: p.iid || "", rate: R.vod, coach: R.coach, ad: R.ad, plan: R.plan, hist60: (R.hist || []).some((e) => e && e.vod === 60), past: window.VOD.rateAt(q.iid, "vod", 1), now: window.VOD.rateAt(q.iid, "vod", 0),
        es: { plan: es.plan, req: Number(es.req) > 0, signed: !!es.signedReq, no: es.no || "" }, extRate: !!(v.insRates || {})["ext:" + nick], pick: (t.picks || []).indexOf(q.iid) >= 0, extPick: (t.picks || []).indexOf("ext:" + nick) >= 0, tracks: (DB.instructor(q.iid) || {}).tracks }; }, [pid, vod.nick, vid]);
    await run.check(mv.iid && mv.pIid === mv.iid && !mv.extRate && mv.pick && !mv.extPick && mv.tracks && mv.tracks.vod === true && mv.tracks.live === false,
      "연결: 클래스 강사가 새 계정으로 · 외부 키로 정한 정산 비율 · 강사진 순서가 새 계정 키로 옮겨짐 · 열린 영역 DOOGO CLASS만", mv, page);
    await run.check(mv.rate === 30 && mv.coach === 30 && mv.ad === 50 && mv.plan === "B" && mv.hist60 && mv.past === 60 && mv.now === 30 && mv.es.plan === "B" && mv.es.req && !mv.es.signed && !mv.es.no,
      "전자 계약 B: 정산 비율이 B 방식(VOD · 코칭 30 · 광고비 50)으로 · 외부 키 비율(60)은 기록으로 남아 지난 주문은 60 · 계약 요청(B · 서명 전)", { rate: mv.rate, coach: mv.coach, ad: mv.ad, plan: mv.plan, hist60: mv.hist60, past: mv.past, now: mv.now, es: mv.es }, page);
    await L.flushed(page);

    // 계정은 이미 있는데 같은 이름의 외부 클래스가 스토어에 따로 있으면(예: 계정만 먼저 만들고 클래스는 외부 강사로 올린 경우) 계정 칸 ‘스토어 클래스 연결’로 옮겨요
    const pid2 = pid + "b";
    await page.evaluate(([pid2, nick]) => { const A = window.ADM, v = A.VD(); v.products.unshift({ id: pid2, status: "soon", type: "vod", title: "E2E 두 번째 클래스", sub: "", cat: (A.VX().cats()[0] || {}).key || "biz", iid: "", creator: nick, price: 59000, sale: null, saleEnd: "", accessDays: 365, level: "입문", base: 0, createdAt: Date.now(), share: null, faq: [], curriculum: [] }); DB.save(); }, [pid2, vod.nick]);
    await L.flushed(page);
    await L.open(page, base, "/center/master/partners");
    await page.click('[data-action="inq-tab"][data-k="all"]'); await page.waitForTimeout(300);
    await page.click('article.a-inq[data-inq="' + vid + '"] .a-inq-row'); await page.waitForTimeout(500);
    const hint = (await L.text(page, 'article.a-inq[data-inq="' + vid + '"] .a-inq-acc-ext.hit')) || "";
    await page.click('article.a-inq[data-inq="' + vid + '"] [data-action="inq-link"]');
    await page.waitForSelector("#ext-link-form");
    const pre3 = await page.evaluate((nick) => !!(document.querySelector('#ext-link-form input[name=ext][value="' + nick + '"]') || {}).checked, vod.nick);
    await page.click('#modal-root button[type="submit"][form="ext-link-form"]');
    await page.waitForTimeout(500);
    const lk = await page.evaluate(([pid2, vid]) => { const q = DB.inquiries().find((x) => x.id === vid) || {}; return { ok: (window.ADM.VD().products.find((p) => p.id === pid2) || {}).iid === q.iid }; }, [pid2, vid]);
    await run.check(new RegExp("‘" + vod.nick + "’ 이름으로 올린 클래스 1개가 아직 이 계정과 연결돼 있지 않아요").test(hint) && pre3 && lk.ok && /두고클래스 강의 1개를 연결했어요/.test(await L.toasts(page)),
      "계정이 있는데 같은 이름 외부 클래스가 남아 있으면: 계정 칸 안내 → ‘두고클래스 연결’(미리 체크) → 그 계정 클래스로", { hint: hint.slice(0, 120), pre3, lk }, page);
    await L.flushed(page);

    // 같은 이름(띄어쓰기 다르게) + 뒷자리로 또 만들면 막아요 — 강사 플랫폼 관리 › VOD 강사 등록
    await L.open(page, base, "/center/master/instructors");
    await page.click('[data-action="vins-add"]');
    await page.waitForSelector("#vins-form #vf-name");
    await page.fill("#vf-name", vod.name.slice(0, 1) + " " + vod.name.slice(1));
    await page.fill("#vf-phone4", vod.pin);
    await page.click('#modal-root button[type="submit"][form="vins-form"]');
    await page.waitForTimeout(400);
    const dupErr = (await L.text(page, "#vf-error")) || "";
    await run.check(/같은 이름 · 뒷자리로 로그인하는 계정이 이미 있어요/.test(dupErr), "같은 이름(띄어쓰기만 다름) + 같은 뒷자리 계정은 만들지 않아요 (로그인이 엉뚱한 계정으로 가지 않게)", dupErr, page);
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});

    // 2) VOD 강사 로그인: 이름 + 뒷자리 → DOOGO CLASS 탭 · 두잉고 자물쇠 · 옮긴 클래스가 내 VOD
    await FL.adminLogin(page, base, "instructor", vod.name, vod.pin);
    await L.open(page, base, "/center");
    const vin = await page.evaluate((pid) => { const s = DB.session.admin() || {}, lv = document.querySelector('.a-trk-sw [data-k="live"]'), vd = document.querySelector('.a-trk-sw [data-k="vod"]');
      return { role: s.role, trk: window.ADM.TRK(), liveLock: !!lv && lv.classList.contains("is-lock") && lv.dataset.action === "trk-lock", vodOn: !!vd && vd.getAttribute("aria-selected") === "true", mine: window.ADM.vodProds().map((p) => p.id).indexOf(pid) >= 0 }; }, pid);
    await run.check(vin.role === "instructor" && vin.trk === "vod" && vin.liveLock && vin.vodOn && vin.mine, "VOD 강사: 이름 + 뒷자리로 로그인 → DOOGO CLASS 탭이 열리고 두잉고(LIVE) 탭은 자물쇠 · 옮긴 클래스가 내 VOD 에", vin, page);

    // 2-1) 전자 계약 (2026-12): 처음 들어오면 ‘두고클래스 강의 계약서’ 창 — 닫기 없음(로그아웃만) · 화면을 다시 그려도 그대로
    //      → 이름 · 휴대폰 · 주민등록번호(시험용 가짜 번호) · 주소 · 서명 · 동의 → 서버 보관(문서 번호 · 주민등록번호는 가린 것만 돌려줘요) → PDF 내려받기
    const RRN1 = "900101", RRN2 = "1234567";
    await page.waitForSelector("#modal-root .es-gate", { timeout: 10000 }).catch(() => {});
    const gate = () => page.evaluate(() => { const m = document.querySelector("#modal-root .es-gate"); return m ? { text: m.innerText, boxes: m.querySelectorAll(".es-docbox").length, sig: !!m.querySelector("canvas#es-sig"), close: !!document.querySelector('#modal-root [data-action="modal-close"]'), logout: !!m.querySelector('[data-action="logout"]') } : null; });
    const g0 = await gate();
    await run.check(!!g0 && /B · 0원 시작/.test(g0.text) && /강사 3 : 회사 7/.test(g0.text) && /두고클래스 강의 계약서/.test(g0.text) && /개인정보 처리업무 위탁 계약서/.test(g0.text) && g0.boxes === 2 && g0.sig && !g0.close && g0.logout,
      "강사 첫 로그인: 계약서 창(B · 0원 시작 · 강사 3 : 회사 7 · 강의 계약서 + 개인정보 처리업무 위탁 계약서 · 서명 칸) — 닫기 없이 로그아웃만", g0 && Object.assign({}, g0, { text: g0.text.slice(0, 160) }), page);
    await page.evaluate(() => window.AdminApp.render());
    await page.waitForTimeout(300);
    const g1 = await gate();
    await page.click("#es-submit"); await page.waitForTimeout(200);
    const e0 = (await L.text(page, "#es-error")) || "";
    await run.check(!!g1 && /이름/.test(e0), "계약서 창은 화면을 다시 그려도 그대로 · 빈칸으로 서명하면 막아요", { g1: !!g1, e0 }, page);
    await page.fill("#es-name", vod.name);
    await page.fill("#es-phone", "01024681357");
    await page.fill("#es-rrn1", RRN1);
    await page.fill("#es-rrn2", RRN2);
    await page.fill("#es-addr", "시험시 시험로 1 (E2E)");
    const lv = await page.evaluate(() => ({ phone: document.getElementById("es-phone").value, f: Array.from(document.querySelectorAll("#modal-root .es-f.on")).map((s) => s.dataset.esF + "=" + s.textContent).join(" | "), html: document.getElementById("modal-root").innerHTML }));
    const bx = await page.$eval("#es-sig", (c) => { c.scrollIntoView({ block: "center" }); const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    await page.mouse.move(bx.x + bx.w * 0.2, bx.y + bx.h * 0.65);
    await page.mouse.down();
    for (let i = 1; i <= 14; i++) await page.mouse.move(bx.x + bx.w * (0.2 + i * 0.04), bx.y + bx.h * (0.5 - 0.25 * Math.sin(i * 0.9)), { steps: 3 });
    await page.mouse.up();
    const ink = await page.evaluate(() => document.getElementById("es-sig").classList.contains("has-ink"));
    await page.click("#es-submit"); await page.waitForTimeout(200);
    const e1 = (await L.text(page, "#es-error")) || "";
    await run.check(lv.phone === "010-2468-1357" && lv.f.indexOf("name=" + vod.name) >= 0 && lv.f.indexOf("rrn=" + RRN1 + "-1******") >= 0 && lv.f.indexOf("addr=시험시 시험로 1 (E2E)") >= 0 && lv.html.indexOf(RRN2) < 0 && ink && /동의/.test(e1),
      "계약서 칸: 휴대폰 번호 자동 하이픈 · 적는 대로 계약서 미리보기에 채워짐(주민등록번호는 가린 모양만) · 서명 · ‘동의합니다’ 체크 안 하면 막아요", { phone: lv.phone, f: lv.f.replace(vod.name, "OOO"), leak: lv.html.indexOf(RRN2) >= 0, ink, e1 }, page);
    await page.check("#es-agree");
    const [sr] = await Promise.all([
      page.waitForResponse((r) => r.url().indexOf("/api/auth") >= 0 && r.request().method() === "POST" && (r.request().postData() || "").indexOf('"op":"sign"') >= 0, { timeout: 15000 }).catch(() => null),
      page.click("#es-submit")
    ]);
    const sj = sr ? await sr.json().catch(() => ({})) : {}, sTxt = JSON.stringify(sj);
    await page.waitForFunction(() => /계약이 끝났어요/.test((document.getElementById("modal-root") || {}).innerText || ""), null, { timeout: 10000 }).catch(() => {});
    const fin = await page.evaluate(() => (document.getElementById("modal-root") || {}).innerText || "");
    const sg = (sj.rec && sj.rec.signer) || {};
    await run.check(sj.ok && /^DCE-\d{8}-[0-9A-F]{6}$/.test(sj.no || "") && sg.rrnMask === RRN1 + "-1******" && sg.phone === "010-2468-1357" && sTxt.indexOf(RRN2) < 0 && !sj.rec.rrn && fin.indexOf(sj.no) >= 0 && /두고클래스 강의 계약을 마쳤어요/.test(fin) && !(await page.$("#modal-root .es-gate")),
      "서명하고 계약 완료 → 서버 보관(문서 번호 DCE-날짜-코드) · 돌려받는 값에도 주민등록번호는 가린 것만 · ‘계약이 끝났어요’ 창", { no: sj.no, mask: sg.rrnMask, leak: sTxt.indexOf(RRN2) >= 0, fin: fin.slice(0, 160) }, page);
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click('#modal-root [data-action="es-pdf"]')]);
    const pdf = fs.readFileSync(await dl.path()), pdfName = dl.suggestedFilename(), pdfS = pdf.toString("latin1");
    const pdfPages = (pdfS.match(/\/Type \/Page /g) || []).length;
    await run.check(pdfS.slice(0, 5) === "%PDF-" && /%%EOF\s*$/.test(pdfS.slice(-16)) && pdf.length > 20000 && pdfPages >= 2 && /^두고클래스 강의 계약서 - .+ - DCE-\d{8}-[0-9A-F]{6}\.pdf$/.test(pdfName),
      "‘계약서 PDF 받기’ → PDF 파일(A4 · " + pdfPages + "쪽) 내려받기", { size: pdf.length, pages: pdfPages, name: pdfName.replace(vod.nick, "OOO").replace(vod.name, "OOO") }, page);
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await L.flushed(page);
    await L.open(page, base, "/center/contract");
    await page.waitForTimeout(500);
    const ic = await page.evaluate(() => { const c = document.querySelector(".es-ins"), s = DB.session.admin() || {}, e = (DB.instructor(s.instructorId) || {}).esign || {};
      return { gate: !!document.querySelector("#modal-root .es-gate"), card: c ? c.innerText.replace(/\s+/g, " ") : "", btn: !!document.querySelector('.es-ins [data-action="es-docs"]'), pills: Array.from(document.querySelectorAll(".vda-help-l li > .a-pill")).filter((x) => x.textContent === "전자 서명").length, signed: Number(e.signedReq) > 0 && Number(e.signedReq) === Number(e.req), no: e.no || "" }; });
    await run.check(!ic.gate && /서명 완료/.test(ic.card) && /B · 0원 시작/.test(ic.card) && ic.btn && ic.pills === 2 && ic.signed && ic.no === sj.no,
      "서명 뒤 다시 들어와도 계약서 창 없음 · 강사센터 계약 · 서류: 전자 계약 ‘서명 완료’(B · 0원 시작 · 계약서류 · PDF) · 이용 계약서 · 개인정보 처리 위탁 동의가 ‘전자 서명’으로 채워짐", ic, page);

    // 2-2) 마스터: 입점 카드 ‘계약서류’(전자 계약 완료) → 계약서 목록(주민등록번호 가림) → 최고 관리자만 전체 번호 보기 · 강사 계약 · 서류 표
    await FL.master(page, base, info);
    await L.open(page, base, "/center/master/partners");
    await page.click('[data-action="inq-tab"][data-k="all"]'); await page.waitForTimeout(300);
    await page.click('article.a-inq[data-inq="' + vid + '"] .a-inq-row'); await page.waitForTimeout(500);
    const esb2 = (await L.text(page, 'article.a-inq[data-inq="' + vid + '"] .a-inq-top .es-box')) || "";
    await page.click('article.a-inq[data-inq="' + vid + '"] .es-box [data-action="es-docs"]');
    await page.waitForSelector("#es-list .es-rec", { timeout: 10000 }).catch(() => {});
    const ml = await page.evaluate(() => ({ text: ((document.getElementById("es-list") || {}).innerText || "").replace(/\s+/g, " "), html: (document.getElementById("modal-root") || {}).innerHTML || "", recs: document.querySelectorAll("#es-list .es-rec").length, rrnBtn: !!document.querySelector('#es-list [data-action="es-rrn"]') }));
    await run.check(/전자 계약 완료/.test(esb2) && /B · 0원 시작/.test(esb2) && esb2.indexOf(sj.no) >= 0 && ml.recs === 1 && ml.text.indexOf(RRN1 + "-1******") >= 0 && ml.html.indexOf(RRN2) < 0 && ml.text.indexOf(sj.no) >= 0 && ml.rrnBtn,
      "마스터 입점 카드: 연락처 오른쪽 ‘계약서류’ — 전자 계약 완료(B · 문서 번호) → 계약서 목록(서명한 분 · 휴대폰 · 주민등록번호 가림 · PDF · 보기)", { esb2: esb2.slice(0, 160), recs: ml.recs, leak: ml.html.indexOf(RRN2) >= 0, rrnBtn: ml.rrnBtn }, page);
    await page.click('#es-list [data-action="es-rrn"]');
    await page.waitForSelector("#es-list .es-rrn-v.on", { timeout: 8000 }).catch(() => {});
    const full = (await L.text(page, "#es-list .es-rrn-v")) || "";
    await run.check(full === RRN1 + "-" + RRN2, "최고 관리자: ‘전체 번호 보기’로 원천징수 신고용 주민등록번호 전체 (서버가 열람 기록을 남겨요)", full === RRN1 + "-" + RRN2 ? "ok" : "다름", page);
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await L.open(page, base, "/center/master/contracts");
    const ct = await page.evaluate((nick) => { const tr = Array.from(document.querySelectorAll(".ct-table tbody tr")).find((r) => (r.querySelector("td b") || {}).textContent === nick);
      return tr ? { es: tr.querySelectorAll(".ct-doc.on.es").length, btn: !!tr.querySelector('[data-action="es-docs"]'), text: tr.innerText.replace(/\s+/g, " ") } : null; }, vod.nick);
    await run.check(!!ct && ct.es === 2 && ct.btn && /판매 종료까지/.test(ct.text) && /계약 중/.test(ct.text),
      "마스터 › 강사 계약 · 서류: 그 강사 줄 — 계약 기간 ‘서명한 날 ~ 판매 종료까지’ · 계약 중 · 이용 계약서 · 개인정보 동의 칩 ‘전자 서명’ · 계약서류 버튼", ct && { es: ct.es, btn: ct.btn, text: ct.text.slice(0, 160) }, page);

    // 2-3) 입점 카드 없이 만든 VOD 강사(강사 플랫폼 관리 › VOD 강사 등록 · 전자 계약 안 함) → 강사 계약 · 서류 표 ‘전자 계약 보내기’ → 서명 대기 · 방식 바꾸기
    const solo = { name: "오육칠" + sfx, nick: "오육셀러" + sfx, pin: "5791" }, soloCourse = "E2E 보내기 강의 " + sfx;
    await L.open(page, base, "/center/master/instructors");
    await page.click('[data-action="vins-add"]');
    await page.waitForSelector("#vins-form #vf-name");
    await page.fill("#vf-name", solo.name); await page.fill("#vf-phone4", solo.pin); await page.fill("#vf-display", solo.nick);
    await page.check('#vins-form input[name=plan][value="none"]');
    await page.click('#modal-root button[type="submit"][form="vins-form"]');
    await page.waitForSelector("#ins-guide-ta", { timeout: 8000 }).catch(() => {});
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await L.flushed(page);
    const ctRow = (nick) => page.evaluate((nk) => { const tr = Array.from(document.querySelectorAll(".ct-table tbody tr")).find((r) => (r.querySelector("td b") || {}).textContent === nk), q = tr && tr.querySelector('[data-action="es-req"]');
      return tr ? { req: !!q, reqTxt: q ? q.textContent.trim() : "", docs: !!tr.querySelector('[data-action="es-docs"]'), memo: ((tr.querySelector(".es-st") || {}).textContent || "").trim(), id: q ? q.dataset.id : "" } : null; }, nick);
    await L.open(page, base, "/center/master/contracts");
    const c0 = await ctRow(solo.nick), cSigned = await ctRow(vod.nick);
    await run.check(!!c0 && c0.req && c0.reqTxt === "전자 계약 보내기" && !c0.docs && !c0.memo && !!cSigned && cSigned.docs && !cSigned.req,
      "강사 계약 · 서류: 입점 카드 없이 만든 VOD 강사 줄에 ‘전자 계약 보내기’ (서명 끝난 강사 줄은 ‘계약서류’만)", { c0, cSigned }, page);
    await page.click('.ct-table [data-action="es-req"][data-id="' + c0.id + '"]');
    await page.waitForSelector("#esr-form");
    const esr = await page.evaluate(() => ({ title: ((document.querySelector("#modal-root .a-modal-title, #modal-root h2, #modal-root h3") || {}).textContent || "").trim(), plans: Array.from(document.querySelectorAll("#esr-form input[name=plan]")).map((x) => x.value + (x.checked ? "*" : "")).join(","), rate: !!(document.querySelector("#esr-form input[name=rate]") || {}).checked }));
    await page.check('#esr-form input[name=plan][value="A"]');
    await page.fill("#esr-course", soloCourse);
    await page.click('#modal-root button[type="submit"][form="esr-form"]');
    await page.waitForTimeout(400); await L.flushed(page);
    await L.open(page, base, "/center/master/contracts"); // 서버에 저장된 값으로 다시
    const c1 = await ctRow(solo.nick);
    const es1 = await page.evaluate((nk) => { const i = DB.data.instructors.find((x) => x.displayName === nk), e = i && i.esign, r = i && (window.ADM.VD().insRates || {})[i.id]; return e ? { plan: e.plan, course: e.course, req: Number(e.req) > 0, signed: !!e.signedAt, rate: r ? r.vod : null, rPlan: r ? r.plan : null } : null; }, solo.nick);
    await run.check(/^전자 계약 보내기/.test(esr.title) && esr.plans === "A,B" && esr.rate && !!c1 && c1.req && c1.reqTxt === "방식 바꾸기" && /전자 계약 서명 대기 · A/.test(c1.memo) && !!es1 && es1.plan === "A" && es1.course === soloCourse && es1.req && !es1.signed && es1.rate === 50 && es1.rPlan === "A",
      "보내기 창(A · B · 정산 비율도 바꾸기 기본 체크) → A 로 보내면 그 줄은 ‘전자 계약 서명 대기 · A’ + ‘방식 바꾸기’ · 정산 비율 A(VOD 50%) (서버에 저장 · 강사님 첫 로그인 때 계약서 창)", { esr, c1, es1 }, page);

    // 2-4) 서명 받기 시작일(개인정보 처리방침 3차 개정 시행일) 전 — 서버가 알려 준 날(bootstrap esignFrom) 전이면 강사님께 계약서 창이 안 떠요
    //      이 시험 서버는 시작일이 지난 날(DC_ESIGN_FROM)이라, 화면이 받는 날짜만 2999-01-01 로 바꿔 봐요 (서버 거절은 vod-test)
    const LATE = /\/api\/bootstrap(\?|$)/;
    const late = async (route) => { const resp = await route.fetch(); const j = await resp.json().catch(() => null); if (!j) return route.fulfill({ response: resp }); j.esignFrom = "2999-01-01"; return route.fulfill({ response: resp, json: j }); };
    await page.route(LATE, late);
    await L.open(page, base, "/center/master/contracts");
    const lc2 = await ctRow(solo.nick);
    await page.click('.ct-table [data-action="es-req"][data-id="' + c0.id + '"]');
    await page.waitForSelector("#esr-form");
    const later = (await L.text(page, "#esr-form .es-later")) || "";
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await FL.adminLogin(page, base, "instructor", solo.name, solo.pin);
    await L.open(page, base, "/center");
    await page.waitForTimeout(1500);
    const lg1 = !!(await page.$("#modal-root .es-gate"));
    await L.open(page, base, "/center/contract");
    await page.waitForTimeout(500);
    const lsc = await page.evaluate(() => { const c = document.querySelector(".es-ins"); return { card: c ? c.innerText.replace(/\s+/g, " ") : "", gate: !!document.querySelector("#modal-root .es-gate") }; });
    await run.check(!!lc2 && /전자 계약 서명 대기 · A · 1월 1일부터/.test(lc2.memo) && /1월 1일부터/.test(later) && !lg1 && !lsc.gate && /서명 기다리는 중/.test(lsc.card) && /1월 1일부터 강사센터에 들어오면 계약서 창이 떠요/.test(lsc.card),
      "서명 받기 시작일(처리방침 시행일) 전: 마스터 표 ‘서명 대기 · A · 시작일부터’ · 보내기 창 안내 · 강사님이 들어와도 계약서 창 없이 강사센터를 그대로 써요 · 계약 · 서류에 시작일 안내", { c2: lc2, later, lg1, lsc: Object.assign({}, lsc, { card: lsc.card.slice(0, 200) }) }, page);
    await page.unroute(LATE, late);
    await L.open(page, base, "/center");
    await page.waitForSelector("#modal-root .es-gate", { timeout: 10000 }).catch(() => {});
    const lg2 = await gate();
    await run.check(!!lg2 && /A · 런칭 패키지 110만원/.test(lg2.text) && /강사 5 : 회사 5/.test(lg2.text) && lg2.logout && !lg2.close, "시작일이 되면(이 시험 서버의 시작일은 지난 날) 같은 강사님께 계약서 창이 떠요 (A 방식 · 닫기 없이 로그아웃만)", lg2 && { text: lg2.text.slice(0, 120), logout: lg2.logout }, page);
    await page.click('#modal-root .es-gate [data-action="logout"]').catch(() => {});
    await page.waitForTimeout(600);

    // 3) LIVE: 두잉고 문의 → 계약 완료 → LIVE 플랫폼 만들기 → 강사 로그인 → 두잉고만 · DOOGO CLASS 자물쇠
    await FL.master(page, base, info);
    const lid = await openCard(live.name);
    await page.click('[data-action="inq-st"][data-id="' + lid + '"][data-st="done"]');
    await page.waitForTimeout(500);
    const reg1 = (await L.text(page, 'article.a-inq[data-inq="' + lid + '"] .a-inq-reg')) || "";
    await page.click('article.a-inq[data-inq="' + lid + '"] [data-action="inq-make"]');
    await page.waitForSelector("#ins-form #if-name");
    const pre2 = await page.evaluate(() => ({ name: document.getElementById("if-name").value, pin: document.getElementById("if-phone").value }));
    await page.click('#modal-root button[type="submit"][form="ins-form"]');
    await page.waitForSelector("#ins-guide-ta", { timeout: 8000 }).catch(() => {});
    const done2 = await page.evaluate(() => ({ body: (document.getElementById("modal-root") || {}).innerText || "", guide: (document.getElementById("ins-guide-ta") || {}).value || "" }));
    await run.check(/LIVE 강사 플랫폼을 만들어 주세요/.test(reg1) && pre2.name === live.name && pre2.pin === live.pin && /강사 플랫폼을 만들었어요/.test(done2.body) && /두잉고\(LIVE\) — 기수/.test(done2.guide),
      "LIVE 문의: 계약 완료 → ‘LIVE 플랫폼 만들기’ 창이 이름 · 뒷자리로 채워지고 → 결과 창 · 안내(두잉고 LIVE 열림)", { reg1: reg1.slice(0, 80), pre2, guide: done2.guide }, page);
    await page.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await L.flushed(page);
    await FL.adminLogin(page, base, "instructor", live.name, live.pin);
    await L.open(page, base, "/center");
    const lin = await page.evaluate(() => { const s = DB.session.admin() || {}, lv = document.querySelector('.a-trk-sw [data-k="live"]'), vd = document.querySelector('.a-trk-sw [data-k="vod"]');
      return { role: s.role, trk: window.ADM.TRK(), vodLock: !!vd && vd.classList.contains("is-lock") && vd.dataset.action === "trk-lock", liveOn: !!lv && lv.getAttribute("aria-selected") === "true" }; });
    await run.check(lin.role === "instructor" && lin.trk === "live" && lin.vodLock && lin.liveOn, "LIVE 강사: 이름 + 뒷자리로 로그인 → 두잉고 탭이 열리고 DOOGO CLASS(VOD) 탭은 자물쇠", lin, page);

    // 4) 연결된 계정이 없어지면(지워짐) 카드에 등록 버튼이 다시 — 화면에서만 지워 보고 저장하지 않아요
    await FL.master(page, base, info);
    // (먼저) 강사 계약 · 서류: LIVE 강사(DOOGO CLASS 잠김) 줄에는 ‘전자 계약 보내기’가 없어요
    await L.open(page, base, "/center/master/contracts");
    const ctLive = await page.evaluate((nm) => { const ins = DB.data.instructors.find((x) => x.name === nm), b = ins && document.querySelector('.ct-table [data-action="ct-edit"][data-id="' + ins.id + '"]'), tr = b && b.closest("tr");
      return tr ? { vod: DB.tracksOf(ins).vod, req: !!tr.querySelector('[data-action="es-req"]') } : null; }, live.name);
    await run.check(!!ctLive && ctLive.vod === false && !ctLive.req, "강사 계약 · 서류: LIVE 강사(DOOGO CLASS 잠김) 줄에는 ‘전자 계약 보내기’가 없어요", ctLive, page);
    await openCard(live.name);
    await page.evaluate((lid) => { const q = DB.inquiries().find((x) => x.id === lid), i = DB.data.instructors.findIndex((x) => x.id === q.iid); if (i >= 0) DB.data.instructors.splice(i, 1); }, lid);
    await page.click('article.a-inq[data-inq="' + lid + '"] .a-inq-row'); await page.waitForTimeout(300);
    await page.click('article.a-inq[data-inq="' + lid + '"] .a-inq-row'); await page.waitForTimeout(400);
    const gone = (await L.text(page, 'article.a-inq[data-inq="' + lid + '"] .a-inq-reg')) || "";
    await run.check(/연결된 강사 계정을 찾지 못했어요/.test(gone) && !!(await page.$('article.a-inq[data-inq="' + lid + '"] [data-action="inq-make"]')), "연결된 강사 계정이 없어지면 카드에 ‘계정을 찾지 못했어요’ + 다시 등록 버튼 (예전엔 버튼이 사라졌어요)", gone.slice(0, 120), page);

    // 5) DOOGO CLASS › 강사 관리 (2026-11-06): 메뉴 · 로고 → 카드(옮긴 클래스 · 정산 비율) → 계정 · 정보 수정(뒷자리 · 정산 유형) → 새 뒷자리로 로그인
    //    → 강사 삭제(로그인 막힘 · 스토어 숨김 · ‘삭제한 강사’) → 되살리기(다시 로그인)
    await FL.master(page, base, info);
    await L.open(page, base, "/center/master/vod-ins");
    const viId = await page.evaluate((nm) => (DB.data.instructors.find((x) => x.name === nm) || {}).id || "", vod.name);
    // 한 쪽에 2명 — 아래 쪽 번호로 넘기며 그 강사 카드를 찾아요
    const goCard = async (iid) => { for (let i = 0; i < 20; i++) { if (await page.$('.vi-card[data-vi="' + iid + '"]')) return true; const nx = await page.$('.a-pg [data-action="pg"][data-k="vdIns"][aria-label="다음 쪽"]:not([disabled])'); if (!nx) return false; await nx.click(); await page.waitForTimeout(250); } return false; };
    const perPage = await page.evaluate(() => document.querySelectorAll(".vi-card").length);
    await goCard(viId);
    const vi = await page.evaluate(([iid, ptitle]) => { const c = document.querySelector('.vi-card[data-vi="' + iid + '"]');
      return { nav: !!document.querySelector('.a-nav[href="#/center/master/vod-ins"].on'), logo: !!document.querySelector(".a-top .a-logo-home.a-logo-dc img.a-dc-word"), card: !!c, cls: !!c && c.innerText.indexOf(ptitle) >= 0, rate: !!c && /VOD 강의 30%/.test(c.innerText.replace(/\s+/g, " ")) }; }, [viId, ptitle]);
    await run.check(viId && perPage <= 2 && vi.nav && vi.logo && vi.card && vi.cls && vi.rate, "DOOGO CLASS › 강사 관리: 왼쪽 메뉴 · DOOGO CLASS 로고 · 한 쪽에 2명(쪽 번호로 넘김) · 강사 카드에 옮긴 클래스 · 정산 비율(B 방식 · VOD 30%)", Object.assign({ perPage }, vi), page);
    await page.click('.vi-card[data-vi="' + viId + '"] [data-action="vins-edit"]');
    await page.waitForSelector("#vins-edit-form #ve-pw");
    await page.fill("#ve-pw", "9753"); await page.selectOption("#ve-type", "biz");
    await page.click('#modal-root button[type="submit"][form="vins-edit-form"]');
    await page.waitForTimeout(400); await L.flushed(page);
    const ed = await page.evaluate((iid) => { const x = DB.instructor(iid) || {}; return { pw: x.phone4, t: (x.vodSettle || {}).type, by: (x.vodSettle || {}).typeBy }; }, viId);
    await FL.adminLogin(page, base, "instructor", vod.name, "9753");
    const r9 = await page.evaluate(() => (DB.session.admin() || {}).role || "");
    await run.check(ed.pw === "9753" && ed.t === "biz" && ed.by === "master" && r9 === "instructor", "계정 · 정보 수정: 뒷자리(비밀번호) · 정산 유형(사업자 · 마스터가 정함) 저장 → 새 뒷자리로 강사센터 로그인", { ed, r9 }, page);
    await FL.master(page, base, info);
    await L.open(page, base, "/center/master/vod-ins"); await goCard(viId);
    await page.click('.vi-card[data-vi="' + viId + '"] [data-action="vins-del"]');
    await page.waitForSelector('#modal-root [data-action="confirm-ok"]');
    await page.click('#modal-root [data-action="confirm-ok"]');
    await page.waitForTimeout(400); await L.flushed(page);
    const del = await page.evaluate(([iid, pid]) => ({ st: (DB.instructor(iid) || {}).status, off: window.VOD.insOff().indexOf(iid) >= 0, card: !!document.querySelector('.vi-card[data-vi="' + iid + '"]'), gone: !!document.querySelector('.vi-gone [data-action="vins-restore"][data-id="' + iid + '"]'), prod: !!window.VOD.product(pid) }), [viId, pid]);
    await FL.adminLogin(page, base, "instructor", vod.name, "9753");
    const rDel = await page.evaluate(() => (DB.session.admin() || {}).role || "");
    await run.check(del.st === "removed" && del.off && !del.card && del.gone && del.prod && !rDel, "강사 삭제: 계정 ‘삭제됨’ · 스토어 숨김 · 목록에서 빠지고 ‘삭제한 강사’로 · 클래스 · 기록은 남음 · 강사센터 로그인 막힘", { del, rDel }, page);
    await FL.master(page, base, info);
    await L.open(page, base, "/center/master/vod-ins");
    await page.click('.vi-gone [data-action="vins-restore"][data-id="' + viId + '"]');
    await page.waitForTimeout(400); await L.flushed(page);
    await FL.adminLogin(page, base, "instructor", vod.name, "9753");
    const rBack = await page.evaluate(() => (DB.session.admin() || {}).role || "");
    await run.check(rBack === "instructor", "되살리기 → 다시 강사센터 로그인 · 스토어 노출", rBack, page);
    await page.context().close();
  }
};
