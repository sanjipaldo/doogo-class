/* 학생증 (2026-12-25 대표님 요청)
 *  · 처음 로그인하면 졸업하지 않아도 홈에 학생증이 저절로 떠요 — 수강생마다 한 번 (다시 로그인 · 다른 기기에서도 또 뜨지 않아요)
 *  · 학생증 ‘이용 기간’ = 강사센터(마스터는 대신 접속) 수강생 창 ‘수강 기간’ — 안 정했으면 ‘평생’ · 3개월이면 ‘3개월 · 2027.04.30까지’
 *  · 예전 화면 = React 화면 (둘 다 저절로 뜨고 · 한 장만 · 같은 글) */
"use strict";
const FL = require("./_flows");

// 학생증 안 글 (이름 줄은 빼고 기수 · 학적 · 이용 기간 · 날짜 · 안내 글만)
const cardInfo = (page) => page.evaluate(() => {
  const c = document.querySelectorAll("#modal-root .stu-card");
  const t = (s) => { const e = c[0] && c[0].querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
  const row = (k) => { const dt = c[0] ? Array.from(c[0].querySelectorAll(".sc-meta dt")).find((x) => x.textContent.trim() === k) : null; return dt && dt.nextElementSibling ? dt.nextElementSibling.textContent.trim() : ""; };
  return { n: c.length, role: t(".sc-role"), period: row("이용 기간"), note: t(".sc-note"), react: !!window.DC_REACT_PAGE };
});
// 홈 학적 줄(‘학생증’)을 눌러 열기
async function openByStrip(page) {
  await page.click('[data-action="stu-card"]').catch(() => {});
  await page.waitForSelector("#modal-root .stu-card", { timeout: 4000 }).catch(() => {});
}
const seoulToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

module.exports = {
  title: "학생증: 첫 로그인 때 저절로 · 한 번만 · 이용 기간 = 강사센터 수강 기간 (예전 = React)",
  async run({ base, info, browser, run, L }) {
    const sid = info.student.sid;
    const page = await L.newPage(browser), ap = await L.newPage(browser);
    run.watch(page, "수강생"); run.watch(ap, "강사센터");
    // 강사센터 수강생 창 열기 (수강생 관리 › ‘수강 중’ › 이 수강생)
    const openStu = async () => {
      await L.open(ap, base, "/center/students"); await ap.waitForTimeout(600);
      await ap.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-action="stu-tab"]')).find((b) => /^수강 중/.test(b.textContent.trim())); if (t) t.click(); });
      await ap.waitForTimeout(400);
      await ap.click('[data-action="student-open"][data-id="' + sid + '"]');
      await ap.waitForSelector("#student-form #sf-access", { timeout: 5000 });
    };
    const saveStu = async () => { await ap.click('button[type="submit"][form="student-form"]'); await ap.waitForTimeout(700); await L.flushed(ap); };
    // 0) 시험 수강생은 체험 계정(로그인마다 진도 기록이 처음으로 — 새 기기에선 학생증도 다시 떠요)이라, 보통 수강생으로 바꿔서 봐요
    await FL.instructor(ap, base, info); await L.reactCookie(ap, base, "off");
    await openStu(); await ap.setChecked('#student-form input[name="demo"]', false); await saveStu();
    const demo = await ap.evaluate((sid) => !!(window.DB.student(sid) || {}).demo, sid);
    await run.check(!demo, "시험 준비: 시험 수강생을 보통 수강생으로 (체험 계정 끄기)", null, ap);

    // 1) 예전 화면 · 처음 로그인 → 홈에 학생증이 저절로 (이용 기간: 수강 기간을 안 정했으면 ‘평생’)
    const first = await FL.student(page, base, info, null, { keepCard: true, react: "off" });
    const c1 = await cardInfo(page);
    await run.check(first && c1.n === 1 && !c1.react, "예전 화면: 처음 로그인하면 홈에 학생증이 저절로 한 장 떠요", JSON.stringify(c1), page);
    await run.check(c1.period === "평생", "학생증 이용 기간: 수강 기간을 안 정했으면 ‘평생’", c1.period, page);
    await run.check(!/졸업 후에도 평생 이용/.test(c1.note), "안내 글이 정한 기간을 따라요 (‘평생’을 못 박지 않아요)", c1.note, page);
    await FL.stuCard(page, true);
    await L.open(page, base, "/missions"); await L.open(page, base, "/home");
    await run.check(!(await FL.stuCard(page, false)), "예전 화면: 다른 화면에 갔다가 홈에 다시 와도 또 안 떠요", null, page);
    const mark = await page.evaluate((sid) => { const p = window.DB.progress(sid).stuCard; return p ? { co: !!p.co, st: p.st || "" } : null; }, sid);
    await run.check(!!(mark && mark.co && mark.st), "본 기록이 진행 기록에 남아요 (다른 기기에서도 또 안 뜨게)", JSON.stringify(mark), page);
    await L.flushed(page);

    // 2) 다시 로그인 (이 브라우저 기록까지 지운 새 기기처럼) → 예전 화면 · React 화면 모두 또 뜨지 않아요
    for (const mode of ["off", "all"]) {
      const again = await FL.student(page, base, info, null, { keepCard: true, react: mode });
      await run.check(!again, (mode === "all" ? "React" : "예전") + " 화면: 다시 로그인해도(새 기기) 학생증이 또 뜨지 않아요", null, page);
    }

    // 3) React 화면의 ‘처음’도 보려고 본 기록만 지워요 (시험 준비 — 사람 화면에는 없는 일) → React 로 처음 로그인 → 저절로 한 장
    await page.evaluate((sid) => { const p = window.DB.progress(sid); p.stuCard = null; window.DB.saveProgress(sid, p); }, sid);
    await L.flushed(page);
    const rFirst = await FL.student(page, base, info, null, { keepCard: true, react: "all" });
    const c2 = await cardInfo(page);
    await run.check(rFirst && c2.n === 1 && c2.react, "React 화면: 처음 로그인하면 홈에 학생증이 저절로 한 장 떠요", JSON.stringify(c2), page);
    await run.check(c2.role === c1.role && c2.period === c1.period && c2.note === c1.note, "React 학생증 = 예전 학생증 (기수 · 이용 기간 · 안내 글)", JSON.stringify([c1, c2]), page);
    await FL.stuCard(page, true);
    await L.flushed(page);
    const rAgain = await FL.student(page, base, info, null, { keepCard: true, react: "all" });
    await run.check(!rAgain, "React 화면: 한 번 본 뒤 다시 로그인하면 또 안 떠요", null, page);

    // 4) 강사센터 수강생 창 ‘수강 기간’ 3개월(오늘 시작) → 학생증 이용 기간 ‘3개월 · YYYY.MM.DD까지’ (예전 = React)
    await openStu(); await ap.selectOption("#sf-access", "3"); await ap.fill("#sf-afrom", seoulToday()); await saveStu();
    const until = await ap.evaluate((sid) => window.DB.accessUntil(window.DB.student(sid)) || "", sid);
    await run.check(/^\d{4}-\d{2}-\d{2}$/.test(until), "강사센터: 수강 기간 3개월 저장 (마지막 날)", until, ap);
    const want = "3개월 · " + until.replace(/-/g, ".") + "까지";
    for (const mode of ["off", "all"]) {
      await FL.student(page, base, info, null, { react: mode });
      await L.open(page, base, "/home"); await page.waitForTimeout(400);
      await openByStrip(page);
      const c = await cardInfo(page);
      await run.check(c.n === 1 && c.period === want, (mode === "all" ? "React" : "예전") + " 화면 학생증 이용 기간 = 강사센터에서 정한 ‘" + want + "’", JSON.stringify(c), page);
      await run.check(!/평생/.test(c.note), (mode === "all" ? "React" : "예전") + " 화면 학생증 안내 글에 ‘평생’이 없어요 (3개월 수강생)", c.note, page);
      await FL.stuCard(page, true);
    }
    await ap.close(); await page.close();
  },
};
