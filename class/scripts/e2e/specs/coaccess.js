/* 기수 수강 기간 한 번에 정하기 (2026-12-25 대표님 ‘버튼 만들기’)
 *  · 강사센터 기수 관리 카드 ‘수강 기간 · 평생’ 칩 / 수강생 관리 ‘수강 기간 한 번에’ 버튼 → 기수 · 평생 또는 1~24개월 · 시작일(개강일 · 졸업일 버튼)
 *  · 저장하면 그 기수 수강생에게 한 번에 (체험 계정은 빼고) · 새로 고쳐도(서버 저장) 그대로
 *  · 앞으로 수강 신청 → 승인하는 수강생도 같은 기간 · 학생증 이용 기간도 그 기간
 *  · 예전 화면 = React 화면 (같은 칩 · 버튼 · 창) · 휴대폰 너비에서 버튼 · 창이 화면 안에
 *  · 마스터 화면(2026-12-26 대표님 ‘마스터 화면에서 수정’): 기수 · 일정 설계 카드 칩 → 같은 창 · 저장 → 강사센터 · 전체 수강생 ‘수강 기간’ 칸에도 */
"use strict";
const FL = require("./_flows");

const cardPeriod = (page) => page.evaluate(() => {
  const c = document.querySelector("#modal-root .stu-card"), dt = c ? Array.from(c.querySelectorAll(".sc-meta dt")).find((x) => x.textContent.trim() === "이용 기간") : null;
  return dt && dt.nextElementSibling ? dt.nextElementSibling.textContent.trim() : "";
});
const untilOf = (page, sid) => page.evaluate((sid) => { const s = window.DB.student(sid); return s ? window.DB.accessUntil(s) || "평생" : "없음"; }, sid);

module.exports = {
  title: "기수 수강 기간 한 번에: 기수 관리 칩 · 수강생 관리 버튼 · 마스터 기수 · 일정 설계 칩 → 그 기수 수강생 전체 · 승인할 때도 · 학생증 이용 기간 · 전체 수강생 칸 (예전 = React)",
  async run({ base, info, browser, run, L }) {
    const iid = info.instructor.iid, sid = info.student.sid;
    const ap = await L.newPage(browser), page = await L.newPage(browser);
    run.watch(ap, "강사센터"); run.watch(page, "수강생");
    const chipSel = (co) => '[data-action="co-access"][data-id="' + co + '"]';
    const chipText = async (co) => ((await ap.textContent(chipSel(co)).catch(() => "")) || "").replace(/\s+/g, " ").trim();
    const submit = async () => { await ap.click('button[type="submit"][form="co-acc-form"]'); await ap.waitForTimeout(600); await L.flushed(ap); };
    // 수강생 관리 › 이 기수 › 탭 (기수 고르기 · 탭 누르기는 화면에서 그대로)
    const toStudents = async (tab) => {
      await L.open(ap, base, "/center/students"); await ap.waitForTimeout(500);
      await ap.selectOption("#stu-cohort", co.id).catch(() => {}); await ap.waitForTimeout(300);
      await ap.evaluate((tab) => { const t = Array.from(document.querySelectorAll('[data-action="stu-tab"]')).find((b) => b.textContent.trim().indexOf(tab) === 0); if (t) t.click(); }, tab);
      await ap.waitForTimeout(400);
    };

    // 0) 시험 수강생(체험 계정 · 한 번에 정하기에서 빠져요)을 보통 수강생으로 — 수강생 관리 › 수강 중 › 이 수강생 창에서 체험 계정 끄기
    await FL.instructor(ap, base, info); await L.reactCookie(ap, base, "off");
    await L.open(ap, base, "/center/students"); await ap.waitForTimeout(500);
    await ap.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action="stu-tab"]')).find((b) => /^수강 중/.test(b.textContent.trim())); if (t) t.click(); });
    await ap.waitForTimeout(300);
    await ap.click('[data-action="student-open"][data-id="' + sid + '"]'); await ap.waitForSelector("#student-form #sf-access", { timeout: 5000 });
    await ap.setChecked('#student-form input[name="demo"]', false); await ap.click('button[type="submit"][form="student-form"]'); await ap.waitForTimeout(600); await L.flushed(ap);
    const co = await ap.evaluate((sid) => { const s = window.DB.student(sid), c = window.DB.cohort(s.cohortId); return { id: c.id, name: c.name, start: c.startDate, demo: !!s.demo, until3: window.DB.addMonths(c.startDate, 3) }; }, sid);
    await run.check(!co.demo && co.id, "시험 준비: 시험 수강생(" + co.name + ")을 보통 수강생으로 (체험 계정 끄기)", JSON.stringify(co), ap);
    const want3 = await ap.evaluate((u) => window.DB.date.fmtMD(u), co.until3), full3 = co.until3.replace(/-/g, ".");

    // 1) 예전 화면 · 기수 관리: 카드에 ‘수강 기간 · 평생’ 칩 → 누르면 창 (그 기수 · 수강 중 수강생 수)
    await L.open(ap, base, "/center/cohorts"); await ap.waitForTimeout(500);
    const c0 = await chipText(co.id);
    await run.check(/^수강 기간 · 평생$/.test(c0), "예전 화면 기수 관리: " + co.name + " 카드에 ‘수강 기간 · 평생’ 칩", c0, ap);
    await ap.click(chipSel(co.id)); await ap.waitForSelector("#co-acc-form", { timeout: 4000 }).catch(() => {});
    const f0 = await ap.evaluate(() => { const f = document.getElementById("co-acc-form"); return f ? { co: f.coId.value, m: f.months.value, from: f.from.value, who: document.getElementById("ca-who").textContent.replace(/\s+/g, " ").trim(), title: (document.getElementById("a-modal-title") || {}).textContent } : null; });
    await run.check(!!f0 && f0.co === co.id && f0.m === "" && f0.from === co.start && /수강 중인 .+ 수강생 \d+명에게 바로 들어가요/.test(f0.who) && f0.title === "기수 수강 기간 한 번에 정하기",
      "칩을 누르면 ‘기수 수강 기간 한 번에 정하기’ 창: 그 기수 · 평생 · 시작일 = 개강일 · ‘수강 중 N명에게 바로 들어가요’", JSON.stringify(f0), ap);

    // 2) 3개월 고르고 ‘개강일’ 버튼 → 안내 ‘YYYY.MM.DD까지’ → 저장 → 칩 · 수강생 · 안내
    await ap.selectOption("#ca-months", "3");
    await ap.fill("#ca-from", "2030-01-01"); await ap.locator('#co-acc-form [data-action="ca-from"]').first().click(); await ap.waitForTimeout(200);
    const note = await L.text(ap, "#ca-note"), fromV = await ap.inputValue("#ca-from");
    await run.check(fromV === co.start && note.indexOf(full3 + "까지 들어올 수 있어요") >= 0, "3개월 + ‘개강일’ 버튼: 시작일이 개강일로 · 안내 ‘" + full3 + "까지 들어올 수 있어요’", JSON.stringify({ fromV, note }), ap);
    await submit();
    const t2 = await L.toasts(ap), c2 = await chipText(co.id), u2 = await untilOf(ap, sid);
    await run.check(t2.indexOf(co.name + " 수강 기간을 3개월(" + want3 + "까지)로 정했어요") >= 0 && /수강생 \d+명/.test(t2), "저장 안내: ‘" + co.name + " 수강 기간을 3개월(" + want3 + "까지)로 정했어요 · 수강생 N명’", t2, ap);
    await run.check(c2 === "수강 기간 · 3개월 · " + want3 + "까지" && u2 === co.until3, "칩이 ‘수강 기간 · 3개월 · " + want3 + "까지’로 · 그 기수 수강생 수강 기간도 " + co.until3 + "까지", JSON.stringify({ c2, u2 }), ap);

    // 3) 새로 고쳐도 그대로 (서버에 저장 — 기수 문서 · 수강생 문서)
    await L.open(ap, base, "/center/cohorts"); await ap.waitForTimeout(500);
    const c3 = await chipText(co.id), u3 = await untilOf(ap, sid), plan = await ap.evaluate((id) => JSON.stringify(window.DB.cohort(id).accessPlan || null), co.id);
    await run.check(c3 === c2 && u3 === co.until3 && plan === JSON.stringify({ months: 3, from: co.start }), "새로 고쳐도 그대로: 기수 기간 · 수강생 수강 기간이 서버에 저장됐어요", JSON.stringify({ c3, u3, plan }), ap);

    // 4) 수강 신청(승인 대기 · 수강 기간 없음) → 강사센터 수강생 관리에서 승인 → 기수 기간이 들어가요
    await L.open(page, base, "/");
    const sg = await page.evaluate((a) => fetch("/api/public", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "signup", iid: a.iid, cohortId: a.co, name: "기간시험", phone4: "4821" }) }).then((r) => r.json()), { iid, co: co.id });
    await toStudents("승인 대기");
    const nid = await ap.evaluate(() => { const s = window.DB.data.students.find((x) => x.name === "기간시험"); return s ? { id: s.id, st: s.status, acc: window.DB.accessUntil(s) || "평생" } : null; });
    await run.check(sg && sg.ok && nid && nid.st === "pending" && nid.acc === "평생", "수강 신청: 승인 대기 · 수강 기간 없음으로 들어와요", JSON.stringify({ sg, nid }), ap);
    if (nid) {
      await ap.click('[data-action="stu-approve"][data-id="' + nid.id + '"]'); await ap.waitForTimeout(600); await L.flushed(ap);
      const t4 = await L.toasts(ap), u4 = await untilOf(ap, nid.id);
      await run.check(u4 === co.until3 && t4.indexOf("수강 기간(3개월 · " + want3 + "까지)도 기수에 맞춰 넣었어요") >= 0, "승인: 수강 기간이 기수 기간(3개월 · " + want3 + "까지)으로 · 안내에도", JSON.stringify({ u4, t4 }), ap);
    }

    // 5) 수강생 관리 머리 ‘수강 기간 한 번에’: 고른 기수로 창이 열려요 (지금 기간 3개월 그대로)
    await toStudents("수강 중");
    await ap.click('.a-head-actions [data-action="co-access"]'); await ap.waitForSelector("#co-acc-form", { timeout: 4000 }).catch(() => {});
    const f5 = await ap.evaluate(() => { const f = document.getElementById("co-acc-form"); return f ? { co: f.coId.value, m: f.months.value, from: f.from.value } : null; });
    await run.check(!!f5 && f5.co === co.id && f5.m === "3" && f5.from === co.start, "수강생 관리 머리 ‘수강 기간 한 번에’: 고른 기수 · 지금 기간(3개월 · 개강일)으로 창이 열려요", JSON.stringify(f5), ap);
    await ap.click('#modal-root [data-action="modal-close"]').catch(() => {});

    // 6) 학생증: 수강생이 로그인하면 이용 기간 ‘3개월 · YYYY.MM.DD까지’ (예전 · React)
    for (const mode of ["off", "all"]) {
      await FL.student(page, base, info, null, { react: mode, keepCard: true });
      if (!(await page.$("#modal-root .stu-card"))) { await L.open(page, base, "/home"); await page.waitForTimeout(400); await page.click('[data-action="stu-card"]').catch(() => {}); await page.waitForSelector("#modal-root .stu-card", { timeout: 4000 }).catch(() => {}); }
      const per = await cardPeriod(page);
      await run.check(per === "3개월 · " + full3 + "까지", (mode === "all" ? "React" : "예전") + " 화면 학생증 이용 기간 = 기수에서 정한 ‘3개월 · " + full3 + "까지’", per, page);
      await FL.stuCard(page, true);
    }

    // 7) React 강사센터: 같은 칩 · 머리 버튼 → 평생으로 되돌리기 → 칩 · 수강생 모두 평생
    await L.reactCookie(ap, base, "all"); await toStudents("수강 중"); await ap.waitForTimeout(300);
    const rBtn = await ap.evaluate(() => { const b = document.querySelector('.a-head-actions [data-action="co-access"]'); return b ? b.textContent.replace(/\s+/g, " ").trim() : ""; });
    await L.open(ap, base, "/center/cohorts"); await ap.waitForTimeout(700);
    const r7 = await chipText(co.id);
    await run.check(rBtn === "수강 기간 한 번에" && r7 === c2, "React 강사센터: 수강생 관리 머리 ‘수강 기간 한 번에’ · 기수 관리 칩 ‘수강 기간 · 3개월 · " + want3 + "까지’ (예전과 같아요)", JSON.stringify({ rBtn, r7 }), ap);
    await ap.click(chipSel(co.id)); await ap.waitForSelector("#co-acc-form", { timeout: 4000 }).catch(() => {});
    await ap.selectOption("#ca-months", ""); await submit();
    const t7 = await L.toasts(ap), c7 = await chipText(co.id), u7 = await untilOf(ap, sid), u7b = nid ? await untilOf(ap, nid.id) : "평생";
    await run.check(t7.indexOf(co.name + " 수강 기간을 평생으로 정했어요") >= 0 && c7 === "수강 기간 · 평생" && u7 === "평생" && u7b === "평생", "React 창에서 평생으로 되돌리기: 칩 ‘수강 기간 · 평생’ · 그 기수 수강생 수강 기간도 평생", JSON.stringify({ t7, c7, u7, u7b }), ap);

    // 8) 휴대폰 너비(390px): 머리 버튼 두 개 · 창이 화면 안에
    for (const mode of ["off", "all"]) {
      await L.reactCookie(ap, base, mode); await ap.setViewportSize({ width: 390, height: 844 });
      await toStudents("수강 중");
      const hb = await ap.evaluate(() => Array.from(document.querySelectorAll(".a-head-actions > *")).map((b) => { const r = b.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), h: Math.round(r.height) }; }));
      await ap.click('.a-head-actions [data-action="co-access"]'); await ap.waitForSelector("#co-acc-form", { timeout: 4000 }).catch(() => {});
      const mb = await ap.evaluate(() => { const m = document.querySelector("#modal-root .a-modal"), r = m ? m.getBoundingClientRect() : null; return r ? { l: Math.round(r.left), r: Math.round(r.right), sw: document.documentElement.scrollWidth } : null; });
      await run.check(hb.length === 2 && hb.every((b) => b.l >= 0 && b.r <= 390 && b.h <= 48) && !!mb && mb.l >= 0 && mb.r <= 390 && mb.sw <= 390, (mode === "all" ? "React" : "예전") + " 휴대폰(390px): 머리 버튼 두 개 · 창이 화면 안에 (가로 넘침 없음)", JSON.stringify({ hb, mb }), ap);
      await ap.click('#modal-root [data-action="modal-close"]').catch(() => {});
    }

    // 9) 마스터 화면 (2026-12-26 대표님 ‘마스터 화면에서 수정할 수 있게’): 학사 관리 › 기수 · 일정 설계 카드 ‘수강 기간’ 칩 → 같은 창 → 저장
    //    → 강사센터 기수 관리 칩 · 수강생 수강 기간 · 마스터 전체 수강생 ‘수강 기간’ 칸에도 (예전 · React · 휴대폰 너비)
    const mp = await L.newPage(browser); run.watch(mp, "마스터");
    const mChip = async () => ((await mp.textContent(chipSel(co.id)).catch(() => "")) || "").replace(/\s+/g, " ").trim();
    const mSubmit = async () => { await mp.click('button[type="submit"][form="co-acc-form"]'); await mp.waitForTimeout(600); await L.flushed(mp); };
    const mForm = () => mp.evaluate(() => { const f = document.getElementById("co-acc-form"); return f ? { iid: f.dataset.iid, co: f.coId.value, m: f.months.value, from: f.from.value, ins: ((f.querySelector(".a-ca-ins") || {}).textContent || "").trim() } : null; });
    const toPlan = async () => { await L.open(mp, base, "/center/master/plan?ins=" + iid); await mp.waitForTimeout(600); await mp.click('[data-action="plan-ins"][data-id="' + iid + '"]').catch(() => {}); await mp.waitForTimeout(400); };
    const stuCell = async () => { await L.open(mp, base, "/center/master/students"); await mp.waitForTimeout(600);
      return mp.evaluate((nm) => { const t = document.querySelector(".a-table"); if (!t) return null; const i = Array.from(t.querySelectorAll("thead th")).map((h) => h.textContent.trim()).indexOf("수강 기간");
        const tr = Array.from(t.querySelectorAll("tbody tr")).find((r) => { const b = r.querySelector("td b"); return b && b.textContent.trim() === nm; }); return { i, cell: tr && i >= 0 ? tr.children[i].textContent.replace(/\s+/g, " ").trim() : null }; }, info.student.name); };
    await FL.master(mp, base, info);
    const co6 = await mp.evaluate((d) => window.DB.addMonths(d, 6), co.start), want6 = await mp.evaluate((u) => window.DB.date.fmtMD(u), co6), cell6 = "~" + want6.replace(/ \(.\)$/, "");
    for (const mode of ["off", "all"]) {
      const nm = mode === "all" ? "React" : "예전", want0 = mode === "off" ? "수강 기간 · 평생" : "수강 기간 · 6개월 · " + want6 + "까지";
      await L.reactCookie(mp, base, mode); await toPlan();
      const m0 = await mChip();
      await run.check(m0 === want0, nm + " 마스터 › 기수 · 일정 설계: " + co.name + " 카드에 ‘" + want0 + "’ 칩", m0, mp);
      await mp.click(chipSel(co.id)); await mp.waitForSelector("#co-acc-form", { timeout: 4000 }).catch(() => {});
      const mf = await mForm();
      await run.check(!!mf && mf.iid === iid && mf.co === co.id && mf.m === (mode === "off" ? "" : "6") && mf.from === co.start && /강사님 기수예요/.test(mf.ins),
        nm + " 칩을 누르면 같은 창: 그 강사 기수 · 지금 기간 · ‘○○ 강사님 기수예요’ 안내", JSON.stringify(mf), mp);
      await mp.selectOption("#ca-months", mode === "off" ? "6" : ""); await mSubmit();
      const tm = await L.toasts(mp), cm = await mChip(), um = await untilOf(mp, sid);
      const okSave = mode === "off" ? tm.indexOf(co.name + " 수강 기간을 6개월(" + want6 + "까지)로 정했어요") >= 0 && cm === "수강 기간 · 6개월 · " + want6 + "까지" && um === co6
        : tm.indexOf(co.name + " 수강 기간을 평생으로 정했어요") >= 0 && cm === "수강 기간 · 평생" && um === "평생";
      await run.check(okSave, nm + " 마스터에서 저장: " + (mode === "off" ? "6개월(" + want6 + "까지)" : "평생") + " · 칩 · 그 기수 수강생 수강 기간", JSON.stringify({ tm, cm, um }), mp);
      if (mode === "off") {
        await toPlan();
        const plan = await mp.evaluate((id) => JSON.stringify(window.DB.cohort(id).accessPlan || null), co.id), cr = await mChip();
        await ap.setViewportSize({ width: 1280, height: 900 }); await L.open(ap, base, "/center/cohorts"); await ap.waitForTimeout(600);
        const ci = await chipText(co.id), ui6 = await untilOf(ap, sid);
        await run.check(plan === JSON.stringify({ months: 6, from: co.start }) && cr === cm && ci === cm && ui6 === co6, "새로 고쳐도 그대로(서버 저장) · 강사센터 기수 관리 칩 · 수강생 수강 기간도 6개월", JSON.stringify({ plan, cr, ci, ui6 }), mp);
      }
      const sc = await stuCell();
      await run.check(!!sc && sc.i >= 0 && sc.cell === (mode === "off" ? cell6 : "평생"), nm + " 마스터 › 전체 수강생 ‘수강 기간’ 칸: " + (mode === "off" ? cell6 : "평생"), JSON.stringify(sc), mp);
    }
    // 휴대폰 너비(390px · React): 카드 칩 · 창이 화면 안에
    await mp.setViewportSize({ width: 390, height: 844 }); await toPlan();
    const mc = await mp.evaluate((sel) => { const b = document.querySelector(sel), r = b ? b.getBoundingClientRect() : null; return r ? { l: Math.round(r.left), r: Math.round(r.right) } : null; }, chipSel(co.id));
    await mp.click(chipSel(co.id)); await mp.waitForSelector("#co-acc-form", { timeout: 4000 }).catch(() => {});
    const mm = await mp.evaluate(() => { const m = document.querySelector("#modal-root .a-modal"), r = m ? m.getBoundingClientRect() : null; return r ? { l: Math.round(r.left), r: Math.round(r.right) } : null; });
    await run.check(!!mc && mc.l >= 0 && mc.r <= 390 && !!mm && mm.l >= 0 && mm.r <= 390, "휴대폰(390px) 마스터 기수 · 일정 설계: ‘수강 기간’ 칩 · 창이 화면 안에", JSON.stringify({ mc, mm }), mp);
    await mp.click('#modal-root [data-action="modal-close"]').catch(() => {});
    await mp.close(); await ap.close(); await page.close();
  },
};
