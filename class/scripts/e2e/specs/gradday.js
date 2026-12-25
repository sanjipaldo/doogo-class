/* 졸업식 = 졸업 다음 주 목요일 (2026-12-25 대표님 ‘졸업 다음주 목요일로’)
 *  · 강사센터 › 수업 캘린더 › 일정 추가 › 반복 ‘모든 기수 졸업 다음 주’: 주차 칸은 숨고 요일만 — 목요일 20:00
 *  · ‘추가한 일정’ 글 ‘모든 기수 · 졸업 다음 주 목요일’ · 저장 값 week 99(옛 화면 대비) · since(처음 정한 날 · 다시 고쳐도 그대로)
 *  · 수강생(시험 DB 4기 · 2/26(금) 졸업 예정): 수업 캘린더 3/4(목)에 졸업식 — 예전 화면 · React 같은 날 · 주차 표시 없이
 *  · 지난 기수(시험 DB 3기 · 12/18(금) 졸업 → 12/24(목))는 정한 날보다 앞서 안 생겨요 */
"use strict";
const FL = require("./_flows");

const TITLE = "E2E 졸업식 · 성과 발표";
// 수업 캘린더(예전 화면 · React 같은 모양)를 그 달로 옮기고 그 날 칸 글(aria-label) 읽기
async function dayLabel(page, ym, date) {
  for (let i = 0; i < 24; i++) {
    const h = await page.evaluate(() => { const e = document.querySelector(".cal-head h2"); return e ? e.textContent.trim() : ""; });
    const m = h.match(/(\d{4})년 (\d{1,2})월/);
    if (!m) break;
    const cur = m[1] + "-" + String(m[2]).padStart(2, "0");
    if (cur === ym) break;
    await page.click('[data-action="cal-move"][data-d="' + (cur < ym ? 1 : -1) + '"]');
    await page.waitForTimeout(200);
  }
  return page.evaluate((d) => { const b = document.querySelector('.cal-day[data-date="' + d + '"]'); return b ? b.getAttribute("aria-label") || "" : null; }, date);
}
// 그 날을 눌러 아래 ‘그 날 일정’ 카드 글
async function dayCard(page, date) {
  await page.click('.cal-day[data-date="' + date + '"]');
  await page.waitForTimeout(250);
  return page.evaluate((t) => { const c = Array.from(document.querySelectorAll(".cal-selday .ev-card")).find((x) => x.textContent.indexOf(t) >= 0); return c ? c.textContent.replace(/\s+/g, " ").trim() : ""; }, TITLE);
}

module.exports = {
  title: "졸업식 = 졸업 다음 주 목요일 (강사센터 일정 · 수강생 캘린더 예전 = React)",
  async run({ base, info, browser, run, L }) {
    const iid = info.instructor.iid;
    const ap = await L.newPage(browser), page = await L.newPage(browser);
    run.watch(ap, "강사센터"); run.watch(page, "수강생");
    // 1) 강사센터: 일정 추가 — 반복 ‘모든 기수 졸업 다음 주’ (React 강사센터도 같은 편집 창)
    await FL.instructor(ap, base, info); await L.reactCookie(ap, base, "off");
    await L.open(ap, base, "/center/schedule");
    await ap.click('button[data-action="item-add"][data-coll="event"]');
    await ap.waitForSelector("form#coll-form #cf-title");
    const opts = await ap.evaluate(() => Array.from(document.querySelectorAll("#cf-scope option")).map((o) => o.value + "=" + o.textContent.trim()));
    await ap.fill("#cf-title", TITLE);
    await ap.selectOption("#cf-type", "event");
    await ap.selectOption("#cf-scope", "grad");
    await ap.waitForTimeout(200);
    const vis = await ap.evaluate(() => {
      const f = document.getElementById("coll-form"), box = (n) => { const el = f.querySelector('[name="' + n + '"]'), w = el && el.closest(".a-field"); return w ? !w.hidden : null; };
      return { week: box("week"), dow: box("dow"), cohortId: box("cohortId"), date: box("date"), hint: /12\/25\(금\) 졸업 → 12\/31\(목\)/.test(f.textContent) };
    });
    await run.check(opts.indexOf("grad=모든 기수 졸업 다음 주 (요일로 지정 · 졸업식 등)") >= 0 && vis.week === false && vis.dow === true && vis.cohortId === false && vis.date === false && vis.hint,
      "강사센터 일정 추가: 반복에 ‘모든 기수 졸업 다음 주’ — 고르면 주차 · 기수 · 날짜 칸은 숨고 요일만 · 예시 안내(12/25(금) 졸업 → 12/31(목))", { opts, vis }, ap);
    await ap.selectOption("#cf-dow", "4");
    await ap.fill("#cf-time", "20:00");
    await ap.click('#modal-root button[type="submit"][form="coll-form"]');
    await ap.waitForTimeout(700);
    await L.flushed(ap);
    const read = () => ap.evaluate(([iid, t]) => { const e = ((window.DB.content(iid) || {}).schedule || []).find((x) => x && x.title === t); return e ? { scope: e.scope, week: e.week, dow: String(e.dow), time: e.time, since: e.since, cohortId: e.cohortId, date: e.date, today: window.DB.date.toStr(new Date()) } : null; }, [iid, TITLE]);
    const s1 = await read();
    await L.open(ap, base, "/center/schedule");
    const list1 = await L.bodyText(ap);
    await run.check(!!s1 && s1.scope === "grad" && s1.week === 99 && s1.dow === "4" && s1.time === "20:00" && s1.since === s1.today && s1.cohortId === undefined && s1.date === undefined &&
      list1.indexOf("모든 기수 · 졸업 다음 주 목요일 · 20:00") >= 0,
      "저장: ‘추가한 일정’에 ‘모든 기수 · 졸업 다음 주 목요일 · 20:00’ · 저장 값 week 99 · since 오늘 (새로 고쳐도 남아요)", s1, ap);
    // 1-2) 다시 고쳐도 since · week 그대로, 편집 창은 ‘졸업 다음 주’ · 주차 칸 비움
    const eid = await ap.evaluate(([iid, t]) => { const e = ((window.DB.content(iid) || {}).schedule || []).find((x) => x && x.title === t); return e ? e.id : ""; }, [iid, TITLE]);
    await ap.click('button[data-action="item-edit"][data-coll="event"][data-id="' + eid + '"]');
    await ap.waitForSelector("form#coll-form #cf-title");
    const ed = await ap.evaluate(() => ({ scope: document.getElementById("cf-scope").value, week: document.getElementById("cf-week").value, dow: document.getElementById("cf-dow").value }));
    await ap.click('#modal-root button[type="submit"][form="coll-form"]');
    await ap.waitForTimeout(600);
    await L.flushed(ap);
    const s2 = await read();
    await run.check(ed.scope === "grad" && ed.week === "" && ed.dow === "4" && !!s2 && s2.since === s1.since && s2.week === 99 && s2.scope === "grad",
      "다시 고치기: 편집 창은 ‘졸업 다음 주 · 목요일’(주차 칸 비움) · 저장해도 since · week 99 그대로", { ed, s2 }, ap);
    // 2) 수강생(4기 · 2/26 졸업 예정) — 예전 화면 · React 수업 캘린더 3/4(목)
    const grad4 = await ap.evaluate((iid) => { const co = window.DB.cohortsOf(iid).find((x) => x.name === "4기"); return co ? window.DB.gradDate(co) : ""; }, iid);
    const grad3 = await ap.evaluate((iid) => { const co = window.DB.cohortsOf(iid).find((x) => x.name === "3기"); return co ? window.DB.gradDate(co) : ""; }, iid);
    const want4 = "2027-03-04", want3 = "2026-12-24", evL = await ap.evaluate((iid) => window.DB.evLabel(iid, "event"), iid);
    for (const mode of ["off", "all"]) {
      await FL.student(page, base, info, null, { react: mode });
      await L.open(page, base, "/schedule");
      await page.waitForSelector(".cal-head h2", { timeout: 8000 }).catch(() => {});
      const lab = await dayLabel(page, "2027-03", want4), card = lab ? await dayCard(page, want4) : "";
      const react = await page.evaluate(() => !!window.DC_REACT_PAGE);
      await run.check(grad4 === "2027-02-26" && !!lab && lab.indexOf(TITLE) >= 0 && lab.indexOf("20:00") >= 0 && !!evL && card.indexOf(evL + " · 20:00") === 0 && card.indexOf("주차") < 0 && react === (mode === "all"),
        "수강생 수업 캘린더(" + (mode === "all" ? "React" : "예전 화면") + "): 4기(2/26(금) 졸업 예정) 졸업식 3/4(목) 20:00 · 주차 표시 없이", { grad4, lab, card, evL, react }, page);
      const other = await page.evaluate((t) => Array.from(document.querySelectorAll(".cal-day")).filter((b) => (b.getAttribute("aria-label") || "").indexOf(t) >= 0).map((b) => b.dataset.date), TITLE);
      await run.check(other.length === 1 && other[0] === want4, "수강생 수업 캘린더(" + (mode === "all" ? "React" : "예전 화면") + "): 3월엔 졸업식이 그날 하루만", other, page);
    }
    // 3) 지난 기수(시험 DB 3기 · 12/18 졸업 → 다음 주 목요일 12/24)는 since(오늘)보다 앞서 날짜가 안 생겨요
    const ev3 = await ap.evaluate(([iid, t]) => { const co = window.DB.cohortsOf(iid).find((x) => x.name === "3기"); return co ? window.DB.events(iid, co).filter((e) => e.title === t).map((e) => e.date) : null; }, [iid, TITLE]);
    await run.check(grad3 === "2026-12-18" && Array.isArray(ev3) && ev3.length === 0 && want3 < s1.since,
      "지난 기수(3기 · 12/18 졸업 → 12/24): 정한 날(오늘)보다 앞서 없던 졸업식이 생기지 않아요", { grad3, ev3, since: s1.since }, ap);
  },
};
