/* 영상 링크 한꺼번에 넣기 › 유튜브 재생목록 링크 하나로 한 번에 (2027-01-01 대표님 요청 — 부알남 21강)
 *  · 시험 컴퓨터는 유튜브에 못 나가요 → 유튜브 공식 플레이어(window.YT)는 가짜로 바꿔 끼우고, 서버 예비 길(/api/public ytlist)은 창에서 가로채요
 *  · 가짜 재생목록 · 영상 ID 만 써요 (실제 강의 주소는 공개 저장소에 두지 않아요)
 *  · 넣기(저장)는 누르지 않아요 — 다른 시험이 같은 강의 데이터를 봐요 */
"use strict";
const FL = require("./_flows.js");
const PL34 = "PL" + "A".repeat(32), CUT = "PL" + "C".repeat(11), IDS = ["AAAAAAAAAG1", "AAAAAAAAAG2", "AAAAAAAAAG3"];
// 유튜브 공식 플레이어 흉내: 준비되면 onReady · getPlaylist 는 window.__ytList · 부수면 센 수를 남겨요
const fakeYT = (page, ids, broken) => page.evaluate(([ids, broken]) => {
  window.__ytCalls = []; window.__ytDestroyed = 0; window.__ytList = ids;
  window.YT = { Player: function (el, o) {
    if (broken) throw new Error("player");
    window.__ytCalls.push(o.playerVars.list + "|" + o.playerVars.listType + "|" + o.host);
    this.getPlaylist = () => window.__ytList; this.cuePlaylist = () => {}; this.destroy = () => { window.__ytDestroyed++; };
    setTimeout(() => o.events.onReady({ target: this }), 60);
  } };
}, [ids, !!broken]);
const state = (page) => page.evaluate(() => {
  const f = document.getElementById("vlb-form"), m = f && f.querySelector(".vlb-pl-msg"), go = document.getElementById("vlb-go");
  return f ? { msg: m ? m.textContent.replace(/\s+/g, " ").trim() : "", cls: m ? m.className : "", text: f.text.value, rows: f.querySelectorAll(".vlb-prev .vlb-r").length, go: go ? go.textContent.replace(/\s+/g, " ").trim() : "", box: document.querySelectorAll(".vlb-yt-box").length, calls: window.__ytCalls || [], destroyed: window.__ytDestroyed || 0 } : null;
});
const waitMsg = (page, cls) => page.waitForFunction((c) => { const m = document.querySelector("#vlb-form .vlb-pl-msg"); return !!(m && m.classList.contains(c)); }, cls, { timeout: 20000 }).then(() => true, () => false);
async function openModal(page, base, info, mode, L) {
  await FL.instructor(page, base, info);
  await L.reactCookie(page, base, mode);
  // 두 영역이 다 열린 강사는 처음에 두잉고 탭 — DOOGO CLASS 탭으로 바꿔야 ‘VOD 강의 · 수업 자료’가 열려요 (탭은 이 창에만 기억돼요)
  await L.open(page, base, "/center");
  if (await page.$('[data-action="trk"][data-k="vod"]')) { await page.$eval('[data-action="trk"][data-k="vod"]', (el) => el.click()); await page.waitForTimeout(500); }
  await L.open(page, base, "/center/vodlessons");
  await page.waitForSelector('[data-action="vl-bulk"]', { timeout: 15000 });
  await page.click('[data-action="vl-bulk"]');
  await page.waitForSelector("#vlb-form #vlb-pl", { timeout: 10000 });
}
module.exports = {
  title: "영상 링크 한꺼번에 넣기 · 유튜브 재생목록 한 번에",
  async run({ base, info, browser, run, L }) {
    // 1) React 화면(운영과 같은): 잘못된 링크 · 잘린 링크 · 제대로 된 링크(Enter) · 못 읽을 때 서버 예비 길(실패 · 성공)
    {
      const page = await L.newPage(browser);
      run.watch(page, "재생목록 한 번에(React)");
      await openModal(page, base, info, "all", L);
      const react = await page.evaluate(() => !!window.DC_REACT_PAGE);
      const head = await page.evaluate(() => { const f = document.getElementById("vlb-form"); const kids = Array.from(f.children).map((x) => x.className.split(" ")[0] || x.tagName); return { order: kids.slice(0, 3).join(","), ph: f.pl.placeholder, btn: (f.querySelector('[data-action="vlb-pl"]') || {}).textContent }; });
      await run.check(react && head.order === "vlb-pl,vlb-or,vlb-lead" && /playlist\?list=PL/.test(head.ph) && /불러오기/.test(head.btn || ""), "재생목록 칸: 창 맨 위(재생목록 → ‘또는 영상 링크를 한 줄에 하나씩’ → 원래 안내) · 예시 주소 · 불러오기 버튼 (React)", JSON.stringify(Object.assign({ react }, head)), page);

      await fakeYT(page, IDS);
      await page.fill("#vlb-pl", "https://youtu.be/AAAAAAAAAA1"); await page.click('[data-action="vlb-pl"]'); await page.waitForTimeout(200);
      const s1 = await state(page);
      await run.check(/warn/.test(s1.cls) && /재생목록\(list=…\)이 없어요/.test(s1.msg) && s1.text === "" && !s1.calls.length, "재생목록이 아닌 유튜브 링크: 까닭 안내 · 아래 칸 그대로 · 플레이어 안 씀", JSON.stringify(s1), page);

      await page.fill("#vlb-pl", "https://youtube.com/playlist?list=" + CUT + "&si=x"); await page.click('[data-action="vlb-pl"]');
      const ok2 = await waitMsg(page, "ok"), s2 = await state(page);
      await run.check(ok2 && /영상 3개를 순서대로 불러왔어요/.test(s2.msg) && /영상 수가 맞는지 꼭 확인해 주세요/.test(s2.msg) && s2.calls[0] === CUT + "|playlist|https://www.youtube-nocookie.com", "잘린 것 같은 재생목록 링크(13자리): 그래도 불러오고 영상 수 확인 안내 · 플레이어는 nocookie · 재생목록으로", JSON.stringify(s2), page);

      await page.fill("#vlb-text", ""); await page.fill("#vlb-pl", "https://youtube.com/playlist?list=" + PL34 + "&si=xxxx"); await page.press("#vlb-pl", "Enter");
      const ok3 = await waitMsg(page, "ok"); await page.waitForTimeout(400);
      const s3 = await state(page), still = await page.evaluate(() => !!document.getElementById("vlb-form"));
      await run.check(ok3 && still && s3.text === IDS.map((x) => "https://youtu.be/" + x).join("\n") && s3.rows >= 1 && /3/.test(s3.go) && s3.box === 0 && s3.destroyed >= 2 && !/영상 수가 맞는지/.test(s3.msg) && /‘영상 3개 넣기’를 눌러 주세요/.test(s3.msg),
        "재생목록 링크 + Enter: 영상 링크 3줄을 순서대로 채우고 미리 보기 · 넣기 버튼 3개 · 창은 그대로(바로 넣지 않음) · 숨은 플레이어는 치움", JSON.stringify(s3), page);

      // 플레이어가 안 되면 서버가 한 번 더 (여기서는 창이 가로채서 답해요 — 시험 컴퓨터는 유튜브에 못 나가요)
      const asked = []; let reply = { ok: false, error: "empty" };
      await page.route("**/api/public", async (route) => {
        const b = JSON.parse(route.request().postData() || "{}");
        if (b.action !== "ytlist") return route.continue();
        asked.push(b.list); await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(reply) });
      });
      await fakeYT(page, null, true);
      await page.fill("#vlb-text", ""); await page.click('[data-action="vlb-pl"]');
      const w4 = await waitMsg(page, "warn"), s4 = await state(page);
      await run.check(w4 && asked.length === 1 && asked[0] === PL34 && /재생목록을 불러오지 못했어요/.test(s4.msg) && /비공개/.test(s4.msg) && s4.text === "", "플레이어도 서버도 못 읽으면: 공개 범위 확인 · 한 줄씩 넣는 길 안내 · 아래 칸 그대로", JSON.stringify({ asked, s4 }), page);

      reply = { ok: true, items: [{ id: "AAAAAAAAAH1", t: "1강. 시작하기", s: 615 }, { id: "AAAAAAAAAH2", t: "", s: 0 }] };
      await page.click('[data-action="vlb-pl"]');
      const ok5 = await waitMsg(page, "ok"), s5 = await state(page);
      await run.check(ok5 && asked.length === 2 && s5.text === "1강. 시작하기 https://youtu.be/AAAAAAAAAH1\nhttps://youtu.be/AAAAAAAAAH2" && /서버로 읽음/.test(s5.msg) && /영상 2개/.test(s5.msg), "서버로 읽으면: 영상 이름도 같이 채워요(이름이 빈 강의에만 들어가요)", JSON.stringify(s5), page);
      await page.context().close();
    }
    // 2) 예전 화면: 같은 창 · 같은 길
    {
      const page = await L.newPage(browser);
      run.watch(page, "재생목록 한 번에(예전)");
      await openModal(page, base, info, "off", L);
      await fakeYT(page, IDS);
      await page.fill("#vlb-pl", PL34); await page.click('[data-action="vlb-pl"]');
      const ok = await waitMsg(page, "ok"), s = await state(page), react = await page.evaluate(() => !!window.DC_REACT_PAGE);
      await run.check(!react && ok && s.text.split("\n").length === 3 && s.rows >= 1, "예전 화면도 같게: 목록 ID만 붙여 넣어도 불러와요", JSON.stringify(Object.assign({ react }, s)), page);
      await page.context().close();
    }
    // 3) 서버 예비 길은 강사 · 코치 · 마스터만 (로그인 없이 부르면 403 · 모양이 틀린 ID 는 400)
    {
      const page = await L.newPage(browser);
      await L.fresh(page, base); await L.open(page, base, "/terms");
      const anon = await page.evaluate(async (pl) => (await fetch("api/public", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "ytlist", list: pl }) })).status, PL34);
      await FL.instructor(page, base, info); await L.open(page, base, "/center");
      const bad = await page.evaluate(async () => (await fetch("api/public", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "ytlist", list: "x<y" }) })).status);
      await run.check(anon === 403 && bad === 400, "서버 재생목록 읽기: 로그인 안 한 사람 403 · 이상한 목록 ID 400", JSON.stringify({ anon, bad }), page);
      await page.context().close();
    }
  }
};
