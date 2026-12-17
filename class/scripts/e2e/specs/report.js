/* 후기 · 다짐 신고 (2026-12-17 · 앱 출시 — Google Play 사용자 제작 콘텐츠(UGC) 정책: 앱 안에서 부적절한 글을 신고할 수 있어야 해요)
 *  시험 DB 에 남의 후기 · 다짐을 하나씩 심고(가짜 회원 · 판매 중인 첫 VOD 클래스) —
 *  방문자: 상세 후기 · 다짐의 ‘신고’ → 로그인 화면 → 로그인하면 바로 신고 폼(고객센터 1:1 문의 · 분류 ‘신고 · 운영 정책’ 하나 · 제목 · 내용 채움)
 *  → 신고 이유를 적어 보내면 서버 문의 · 내 문의 내역 → 마스터 ‘고객센터 1:1 문의’에 신고로 보이고
 *  → 마스터 ‘후기 · 다짐’에서 숨기면 상세에서 사라지고, 같은 신고 주소는 ‘찾지 못했어요’ 안내 + 보통 문의 폼
 *  예전 화면 · React 화면(Next.js 서버 E2E_SERVER=next 에서) 모두 */
"use strict";
const FL = require("./_flows");
const RV = "e2e-rv1", PL = "e2e-pl1", WRITER = "vm-e2e-writer", CAT = "신고 · 운영 정책", WHY = "광고 링크가 있어요";

module.exports = {
  title: "후기 · 다짐 신고 → 1:1 문의(신고 분류) → 마스터 숨기기",
  // 이 시험 DB 에만: 남의 후기 · 다짐 (가짜 회원 — 회원 문서는 없어요)
  prep: (db, L) => L.runNode(`(async () => {
    const st = require("./api/_lib/store.js"), m = await st.getDoc("meta"), vod = ((m && m.v) || {}).vod || {}, ps = vod.products || [], off = vod.insOff || [];
    const p = ps.find((x) => x && x.status === "on" && x.type === "vod" && (off.indexOf(x.iid) < 0 || x.showOff)); if (!p) throw new Error("판매 중인 VOD 클래스가 없어요");
    const at = Date.now() - 86400e3;
    await st.writeDoc("vr:${RV}", { id: "${RV}", pid: p.id, mid: "${WRITER}", name: "가OO", rating: 1, text: "시험용 후기예요. 광고 글이라 신고해 볼게요.", at });
    await st.writeDoc("vpl:${PL}", { id: "${PL}", pid: p.id, mid: "${WRITER}", nick: "시험닉네임", text: "시험용 다짐이에요. 광고 글이라 신고해 볼게요.", up: 0, upBy: [], at });
    if (st.close) await st.close();
  })().catch((e) => { console.error(e); process.exit(1); });`, db),
  async run({ base, info, browser, run, L }) {
    const bs = await (await fetch(base + "/api/bootstrap")).json(), docs = bs.docs || [];
    const rv = (docs.find((d) => d[0] === "vr:" + RV) || [])[1], pl = (docs.find((d) => d[0] === "vpl:" + PL) || [])[1];
    const pid = rv && rv.pid, prod = ((((docs.find((d) => d[0] === "meta") || [])[1] || {}).vod || {}).products || []).find((p) => p && p.id === pid) || {};
    await run.check(!!rv && !!pl && !!prod.title, "시험 DB: 남의 후기 · 다짐이 공개 문서에 있어요", { rv: !!rv, pl: !!pl, pid });
    if (!rv || !pl || !prod.title) return;
    const rvTitle = ("[신고] 수강 후기 · " + prod.title).slice(0, 60), plTitle = ("[신고] 다짐 한마디 · " + prod.title).slice(0, 60);
    const em = info.vodDemo.email, pw = info.vodDemo.pw, modes = process.env.E2E_SERVER === "next" || process.env.E2E_BASE ? ["off", "all"] : ["off"];
    const page = await L.newPage(browser); run.watch(page, "회원");
    const repSel = (k, id) => 'a.vd-rep[href*="rep=' + k + "%3A" + id + '"]';
    const form = () => page.evaluate(() => {
      const f = document.querySelector("[data-vd-iq]"); if (!f) return null;
      return { cats: Array.from(f.querySelectorAll("input[name=cat]")).map((x) => (x.checked ? "*" : "") + x.value), title: f.querySelector("input[name=title]").value, text: f.querySelector("textarea[name=text]").value,
        cnt: ((f.querySelector("[data-iq-cnt]") || {}).textContent || "").trim(), note: ((document.querySelector(".vd-rep-note") || {}).textContent || "").replace(/\s+/g, " ").trim(), path: location.pathname + location.search, react: !!window.DC_REACT_PAGE };
    });
    const vqDocs = () => page.evaluate(() => fetch("/api/bootstrap", { credentials: "same-origin", cache: "no-store" }).then((r) => r.json()).then((j) => (j.docs || []).filter((d) => /^vq:/.test(d[0])).map((d) => d[1])));
    for (const mode of modes) {
      const tag = mode === "all" ? "React" : "예전 화면";
      await L.fresh(page, base); await L.reactCookie(page, base, mode);
      // 1) 방문자: 상세 후기(날짜 옆) · 다짐(공감 줄 끝)에 ‘신고’ → 누르면 로그인 화면 (다음 주소 = 신고 폼)
      await L.open(page, base, "/vod/p/" + pid);
      const vis = await page.evaluate(([a, b]) => ({ rv: !!document.querySelector(".vd-rv-h " + a), pl: !!document.querySelector(".vd-pl-a " + b), react: !!window.DC_REACT_PAGE }), [repSel("rv", RV), repSel("pl", PL)]);
      await run.check(vis.rv && vis.pl && vis.react === (mode === "all"), tag + ": 상세 후기 · 다짐에 ‘신고’ (로그인 전에도)", vis, page);
      if (!vis.rv) continue;
      await page.click(repSel("rv", RV));
      await page.waitForFunction(() => location.pathname === "/vod/login", null, { timeout: 10000 }).catch(() => {});
      await L.ready(page).catch(() => {});
      const lg = await page.evaluate(() => ({ path: location.pathname, next: new URLSearchParams(location.search).get("next") || "" }));
      await run.check(lg.path === "/vod/login" && /\/vod\/my\/help\?rep=rv(%3A|:)e2e-rv1$/.test(lg.next), tag + ": 로그인 전 ‘신고’ → 로그인 화면 (로그인한 뒤 신고 폼으로)", lg, page);
      // 2) 로그인 → 신고 폼: 분류 ‘신고 · 운영 정책’ 하나 · 제목 · 내용(어떤 글인지)이 채워져 있어요
      await page.fill("[data-vd-auth] input[name=email]", em); await page.fill("[data-vd-auth] input[name=pw]", pw);
      await page.click("[data-vd-auth] button[type=submit]");
      await page.waitForFunction(() => location.pathname === "/vod/my/help", null, { timeout: 10000 }).catch(() => {});
      await L.ready(page).catch(() => {}); await page.waitForTimeout(300);
      const f1 = await form() || {};
      const t1 = String(f1.text || "");
      await run.check(f1.cats && f1.cats.join() === "*" + CAT && f1.title === rvTitle && t1.indexOf("신고할 글: 수강 후기 · " + prod.title + "\n작성자: 가OO · ") === 0 && /\n내용: “시험용 후기예요\. 광고 글이라 신고해 볼게요\.”\n\n신고 이유: $/.test(t1) &&
        f1.cnt === t1.length + " / 1000" && /신고할 글을 채워 두었어요/.test(f1.note) && f1.react === (mode === "all"),
        tag + ": 로그인하면 신고 폼 — 분류 ‘신고 · 운영 정책’ 하나 · 제목 · 내용(후기 · 강의 · 가린 이름 · 날짜 · 글) · 글자 수 · 안내", f1, page);
      // 3) 신고 이유를 적어 보내기 → 내 문의 내역 · 서버 문의(분류 그대로)
      await page.click("[data-vd-iq] textarea[name=text]"); await page.keyboard.press("Control+End"); await page.keyboard.type(WHY);
      const cnt2 = await L.text(page, "[data-iq-cnt]");
      await page.click("[data-vd-iq] button[type=submit]");
      await page.waitForTimeout(600); await L.flushed(page);
      const li = await page.evaluate(() => ({ path: location.pathname + location.search, first: Array.from(document.querySelectorAll(".vd-iq-it")).map((x) => ({ cat: (x.querySelector(".vd-iq-cat-t") || {}).textContent, title: (x.querySelector("summary b") || {}).textContent }))[0] || null }));
      const sv = (await vqDocs()).filter((q) => q.title === rvTitle && q.cat === CAT);
      await run.check(/t=list/.test(li.path) && li.first && li.first.cat === CAT && li.first.title === rvTitle && cnt2 === (t1.length + WHY.length) + " / 1000" &&
        sv.length === (mode === "all" ? 2 : 1) && sv.every((q) => /\n\n신고 이유: 광고 링크가 있어요$/.test(q.text) && q.answer === ""),
        tag + ": 신고 이유를 적어 보내면 내 문의 내역 맨 위 · 서버에도 같은 분류 · 제목 · 내용 (답변 대기)", { li, cnt2, n: sv.length }, page);
      // 4) 로그인한 채 다짐 ‘신고’ → 바로 신고 폼 (다짐 한마디)
      await L.open(page, base, "/vod/p/" + pid);
      await page.click(repSel("pl", PL)).catch(() => {});
      await page.waitForFunction(() => location.pathname === "/vod/my/help", null, { timeout: 10000 }).catch(() => {});
      await L.ready(page).catch(() => {}); await page.waitForTimeout(300);
      const f3 = await form() || {};
      await run.check(f3.cats && f3.cats.join() === "*" + CAT && f3.title === plTitle && String(f3.text).indexOf("신고할 글: 다짐 한마디 · " + prod.title + "\n작성자: 시험닉네임 · ") === 0 && /[?&]rep=pl(%3A|:)e2e-pl1/.test(f3.path),
        tag + ": 로그인한 채 다짐 ‘신고’ → 바로 신고 폼 (다짐 한마디 · 닉네임)", f3, page);
      // 5) 보통 1:1 문의 탭은 그대로 (분류 8개 · 빈 칸)
      await L.open(page, base, "/vod/my/help");
      const f4 = await form() || {};
      await run.check(f4.cats && f4.cats.length === 8 && f4.cats[0] === "*수강 · 강의" && f4.cats.indexOf(CAT) < 0 && f4.title === "" && f4.text === "" && !f4.note, tag + ": 보통 1:1 문의는 그대로 (분류 8개 · 빈 칸 · 신고 안내 없음)", f4, page);
    }
    // 6) 마스터: ‘고객센터 1:1 문의’에 신고로 보이고 · ‘후기 · 다짐’에서 숨기기
    const adm = await L.newPage(browser); run.watch(adm, "마스터");
    await FL.master(adm, base, info);
    await L.open(adm, base, "/center/master/vod-inquiries");
    const mi = await adm.evaluate(([c, t]) => { const tx = document.body.innerText; return { cat: tx.indexOf(c) >= 0, title: tx.indexOf(t) >= 0 }; }, [CAT, rvTitle]);
    await run.check(mi.cat && mi.title, "마스터 ‘고객센터 1:1 문의’: 신고가 ‘신고 · 운영 정책’ 분류 · 제목으로 보여요", mi, adm);
    await L.open(adm, base, "/center/master/vod-members");
    const hb = await adm.$('[data-action="vda-rv-hide"][data-id="' + RV + '"]');
    await run.check(!!hb, "마스터 ‘후기 · 다짐’: 신고된 후기에 ‘숨기기’", null, adm);
    if (!hb) return;
    await hb.click(); await adm.waitForTimeout(500); await L.flushed(adm);
    // 7) 숨긴 뒤: 상세에서 사라지고 · 같은 신고 주소는 ‘찾지 못했어요’ 안내 + 보통 문의 폼 (다짐은 그대로)
    for (const mode of modes) {
      const tag = mode === "all" ? "React" : "예전 화면";
      await L.reactCookie(page, base, mode);
      await L.open(page, base, "/vod/p/" + pid);
      const gone = await page.evaluate(([a, b]) => ({ rv: !!document.querySelector(a), txt: document.body.innerText.indexOf("시험용 후기예요") >= 0, pl: !!document.querySelector(b) }), [repSel("rv", RV), repSel("pl", PL)]);
      await L.open(page, base, "/vod/my/help?rep=" + encodeURIComponent("rv:" + RV));
      const f5 = await form() || {};
      await run.check(!gone.rv && !gone.txt && gone.pl && f5.cats && f5.cats.length === 8 && f5.title === "" && /찾지 못했어요/.test(f5.note),
        tag + ": 마스터가 숨긴 후기는 상세에서 사라지고(다짐은 그대로) · 같은 신고 주소는 ‘찾지 못했어요’ 안내 + 보통 문의 폼", { gone, f5 }, page);
    }
  }
};
