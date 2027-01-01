/* 테스트 계정 (2027-01-01 대표님 요청 — 운영 확인용 수강생 계정)
 *  마스터가 회원 DB 상세에서 ‘테스트 계정 켜기’를 누르면 그 회원은 결제 없이 모든 VOD 강의 · 전자책(판매 중 · 오픈 예정)을 봐요.
 *  주문을 만들지 않아서 매출 · 정산 · 수강생 수는 그대로 · 후기 · 코칭권 · TEA TIME 은 실제로 산 강의만 · 두잉고 강의실 대신 스토어 강의 화면.
 *  예전 화면 · React 화면(Next.js 서버 E2E_SERVER=next 에서) 모두:
 *   1) 켜기 전: 시험 회원(이 시험 DB 에만 만든 가짜 회원)에게 강의가 잠겨 있어요
 *   2) 마스터 켜기 → 제목 옆 ‘테스트 계정’ · 버튼 ‘테스트 계정 끄기’ · ‘구매한 클래스’ 안내 · 회원 DB 목록 ‘테스트’ · 서버 문서 tester
 *   3) 회원: 마이페이지 ‘테스트로 열린 강의’ · 상세 ‘테스트 계정 · 결제 없이 열린 강의’(후기 폼 · 코칭권 버튼 없음)
 *      · 강의 화면 영상 + ‘테스트 계정으로 보는 중’ · 코칭권 결제 주소는 상세로 돌려보내요
 *   4) 마스터 끄기 → 다시 잠김 · 다시 켜기 → 다시 열림
 *   5) 끝까지 이 회원의 주문 · 후기 0건 (매출 · 수강생 수에 안 잡혀요) */
"use strict";
const FL = require("./_flows");
const MID = "vm-e2e-tz", EM = "tz@example.com", PW = "tz-pass-1", NAME = "시험회원";
const TYPES = ["vod", "ebook", "book", "live", "offline"];
const tOf = (p) => (TYPES.indexOf(p && p.type) >= 0 ? p.type : "vod");
const canT = (p) => !!p && !!p.id && ["vod", "ebook"].indexOf(tOf(p)) >= 0 && ((p.status || "on") === "on" || p.status === "soon");
const lessonsOf = (p) => ((p && p.curriculum) || []).reduce((a, c) => a.concat((c && c.lessons) || []), []);
const sq = (s) => String(s || "").replace(/\s+/g, " ").trim();

module.exports = {
  title: "테스트 계정: 마스터가 켜면 결제 없이 모든 강의 보기 (주문 · 후기 없이)",
  // 이 시험 DB 에만: 구매 0건인 가짜 회원 (이메일 로그인)
  prep: (db, L) => L.runNode(`(async () => {
    const st = require("./api/_lib/store.js"), V = require("./api/_lib/vod.js"), at = Date.now() - 86400e3;
    await st.writeDoc("vm:${MID}", { id: "${MID}", via: "email", email: "${EM}", name: "${NAME}", phone: "010-0000-0000", pwHash: V.hashPw("${PW}"), marketing: false, createdAt: at, points: 0, coupons: [], orderNos: [] });
    await st.writeDoc("vme:${EM}", { id: "${MID}" });
    if (st.close) await st.close();
  })().catch((e) => { console.error(e); process.exit(1); });`, db),
  async run({ base, info, browser, run, L }) {
    const modes = process.env.E2E_SERVER === "next" || process.env.E2E_BASE ? ["off", "all"] : ["off"];
    const adm = await L.newPage(browser); run.watch(adm, "마스터");
    const mp = await L.newPage(browser); run.watch(mp, "테스트 회원");
    const docsOf = (page) => page.evaluate(() => fetch("/api/bootstrap", { credentials: "same-origin", cache: "no-store" }).then((r) => r.json()).then((j) => j.docs || []));
    const docIn = (docs, k) => (docs.find((d) => d[0] === k) || [])[1];
    const prodsOf = (docs) => (((docIn(docs, "meta") || {}).vod || {}).products || []).filter((p) => p && p.id);

    // 1) 켜기 전
    await FL.member(mp, base, EM, PW);
    const d0 = await docsOf(mp), me0 = docIn(d0, "vm:" + MID) || null, off = (((docIn(d0, "meta") || {}).vod || {}).insOff) || [];
    const shown = (p) => off.indexOf(p.iid) < 0 || p.showOff;
    const lock0 = {}; prodsOf(d0).forEach((p) => { lock0[p.id] = !!p.locked; });
    const vodsT = prodsOf(d0).filter((p) => canT(p) && tOf(p) === "vod"), others = prodsOf(d0).filter((p) => !canT(p));
    await run.check(!!me0 && !me0.tester && vodsT.length > 0 && vodsT.every((p) => lock0[p.id] || Number(p.price) === 0), "켜기 전: 구매 0건인 시험 회원에게 유료 VOD 강의가 잠겨 있어요", { me: !!me0, vods: vodsT.length, unlocked: vodsT.filter((p) => !lock0[p.id]).map((p) => p.id) });
    if (!me0 || !vodsT.length) return;

    // 2) 마스터: 회원 DB 상세에서 켜기 · 끄기 (예전 화면 · React 화면 — 버튼은 예전 admin.js 의 같은 처리)
    const toggle = async (mode, want) => {
      await L.reactCookie(adm, base, mode);
      await L.open(adm, base, "/center/master/vod-crm/" + encodeURIComponent(MID));
      await adm.waitForSelector('[data-action="crm-tester"]', { timeout: 10000 });
      const before = sq(await L.text(adm, '[data-action="crm-tester"]'));
      await adm.click('[data-action="crm-tester"]');
      await adm.waitForSelector('#modal-root [data-action="confirm-ok"]', { timeout: 5000 });
      const msg = sq(await L.text(adm, "#modal-root .a-confirm"));
      await adm.click('#modal-root [data-action="confirm-ok"]');
      let doc = {};
      for (let i = 0; i < 40; i++) { await adm.waitForTimeout(250); doc = docIn(await docsOf(adm), "vm:" + MID) || {}; if (!!doc.tester === want) break; }
      await adm.waitForTimeout(300);
      const view = await adm.evaluate(() => ({ h1: ((document.querySelector(".crm-hero h1") || {}).textContent || "").replace(/\s+/g, " ").trim(), btn: ((document.querySelector('[data-action="crm-tester"]') || {}).textContent || "").trim(), note: /테스트 계정이에요 · 결제 없이 모든 VOD 강의/.test(document.body.textContent) }));
      return { before, msg, doc, view, toast: await L.toasts(adm) };
    };
    await FL.master(adm, base, info);
    const t1 = await toggle(modes[0], true);
    await run.check(/테스트 계정 켜기/.test(t1.before) && /테스트 계정으로 바꿀까요\?/.test(t1.msg) && /주문을 만들지 않아서/.test(t1.msg) && t1.doc.tester && Number(t1.doc.tester.at) > 0 && !!t1.doc.tester.by &&
      / 테스트 계정/.test(t1.view.h1) && /테스트 계정 끄기/.test(t1.view.btn) && t1.view.note && /테스트 계정을 켰어요/.test(t1.toast),
      "마스터(" + (modes[0] === "all" ? "React" : "예전 화면") + "): 회원 DB 상세 ‘테스트 계정 켜기’ → 확인 창 → 서버 저장 · 제목 옆 ‘테스트 계정’ · 버튼 ‘끄기’ · 구매한 클래스 안내", { before: t1.before, tester: !!t1.doc.tester, h1: t1.view.h1.slice(-30), btn: t1.view.btn, note: t1.view.note, toast: t1.toast });
    // 회원 DB 목록 · DOOGO CLASS 회원 목록에도 ‘테스트’
    for (const mode of modes) {
      await L.reactCookie(adm, base, mode);
      await L.open(adm, base, "/center/master/vod-crm");
      let row = await adm.evaluate((id) => { const r = document.querySelector('tr[data-id="' + id + '"]'); return r ? r.textContent.replace(/\s+/g, " ") : null; }, MID);
      if (row == null && (await adm.$("#crm-q"))) { await adm.fill("#crm-q", NAME); await adm.waitForTimeout(600); row = await adm.evaluate((id) => { const r = document.querySelector('tr[data-id="' + id + '"]'); return r ? r.textContent.replace(/\s+/g, " ") : null; }, MID); }
      await L.open(adm, base, "/center/master/vod-members");
      await adm.click('[data-action="vda-mt"][data-k="members"]'); await adm.waitForTimeout(300);
      const mrow = await adm.evaluate((em) => { const r = Array.from(document.querySelectorAll("tr")).find((x) => x.textContent.indexOf(em) >= 0); return r ? r.textContent.replace(/\s+/g, " ") : null; }, EM);
      await run.check(!!row && /테스트/.test(row) && !!mrow && /테스트/.test(mrow), "마스터(" + (mode === "all" ? "React" : "예전 화면") + "): 회원 DB 목록 · 회원 목록 줄에 ‘테스트’ 표시", { row: !!row && /테스트/.test(row), mrow: !!mrow && /테스트/.test(mrow) });
    }

    // 3) 회원 화면 (예전 · React)
    const d1 = await docsOf(mp), ps1 = prodsOf(d1);
    const pV = ps1.find((p) => canT(p) && tOf(p) === "vod" && (p.status || "on") === "on" && shown(p) && lock0[p.id] && !p.locked && (lessonsOf(p)[0] || {}).video);
    const pE = ps1.find((p) => canT(p) && tOf(p) === "ebook" && shown(p) && lock0[p.id]);
    // 스토어에서 숨긴 강사(insOff)의 강의는 결제 가격표에서도 숨김이라 테스트 계정에도 안 열려요 (이 시험 DB: 문대표 VOD) — 화면도 서버 ‘잠김’을 그대로 따라요
    const unl = ps1.filter((p) => canT(p) && shown(p) && p.locked).map((p) => p.id), hid = ps1.filter((p) => canT(p) && !shown(p) && !p.locked).map((p) => p.id);
    const still = others.filter((p) => lock0[p.id] && !(ps1.find((x) => x.id === p.id) || {}).locked).map((p) => p.id);
    await run.check(!!pV && !unl.length && !hid.length && !still.length && (docIn(d1, "vm:" + MID) || {}).tester, "서버: 켜자마자 VOD · 전자책(판매 중 · 오픈 예정)이 모두 열리고 · 종이책 · LIVE · 오프라인 · 숨김 · 스토어에서 숨긴 강사의 강의는 그대로 잠김", { pV: pV && pV.id, locked: unl, hiddenOpened: hid, opened: still });
    const wantV = ps1.filter((p) => tOf(p) === "vod" && canT(p) && !p.locked).length, wantE = ps1.filter((p) => tOf(p) === "ebook" && canT(p) && !p.locked).length;
    if (!pV) return;
    for (const mode of modes) {
      const tag = mode === "all" ? "React" : "예전 화면";
      await L.reactCookie(mp, base, mode);
      await L.open(mp, base, "/vod/my/classes"); await mp.waitForTimeout(500);
      const my = await mp.evaluate((t) => { const h = document.querySelector(".vd-test-h"); return { h: h ? h.textContent.replace(/\s+/g, " ").trim() : null, note: ((document.querySelector(".vd-test-note") || {}).textContent || "").trim(), has: document.body.textContent.indexOf(t) >= 0 }; }, pV.title);
      let eb = null;
      if (pE) { await L.open(mp, base, "/vod/my/ebooks"); await mp.waitForTimeout(500); eb = await mp.evaluate(() => Array.from(document.querySelectorAll(".vd-test-h")).map((x) => x.textContent.replace(/\s+/g, " ").trim()).join(" | ")); }
      await run.check(!!my.h && my.h === "테스트로 열린 강의 " + wantV && /테스트 계정이에요/.test(my.note) && my.has && (!pE || (eb || "").indexOf("테스트로 열린 전자책 " + wantE) >= 0),
        tag + ": 마이페이지 ‘테스트로 열린 강의’(· 전자책) 개수가 서버가 연 강의 수와 같고 + 안내 문구", { h: my.h, wantV, has: my.has, eb, wantE });
      await L.open(mp, base, "/vod/p/" + encodeURIComponent(pV.id)); await mp.waitForTimeout(500);
      const pd = await mp.evaluate(() => ({ own: ((document.querySelector(".vd-pc-own") || {}).textContent || "").replace(/\s+/g, " ").trim(), rv: !!document.querySelector("form.vd-rv-form"), add: !!document.querySelector(".vd-pc-add") }));
      await run.check(/테스트 계정/.test(pd.own) && /결제 없이 열린 강의/.test(pd.own) && !pd.rv && !pd.add, tag + ": 상세 가격 자리 ‘테스트 계정 · 결제 없이 열린 강의’ · 후기 폼 · 코칭권 · TEA TIME 버튼 없음", pd);
      await L.open(mp, base, "/vod/learn/" + encodeURIComponent(pV.id)); await mp.waitForTimeout(700);
      const pl = await mp.evaluate(() => ({ path: location.pathname + location.hash, test: ((document.querySelector(".vd-pl-test") || {}).textContent || "").trim(), video: !!document.querySelector(".vd-pl-video iframe, .vd-pl-video video"), gate: !!document.querySelector(".vd-pl-gate") }));
      await run.check(pl.path.indexOf("/vod/learn/" + pV.id) >= 0 && /테스트 계정으로 보는 중/.test(pl.test) && pl.video && !pl.gate, tag + ": 강의 화면이 스토어 플레이어로 열리고(두잉고로 안 넘어감) 영상 · ‘테스트 계정으로 보는 중’ 안내", pl);
      await L.open(mp, base, "/vod/checkout/" + encodeURIComponent(pV.id) + "?item=coach"); await mp.waitForTimeout(900);
      const co = await mp.evaluate(() => ({ path: location.pathname + location.hash, toast: Array.from(document.querySelectorAll("#toast-root .toast")).map((t) => t.textContent.trim()).join(" | ") }));
      await run.check(co.path.indexOf("/vod/p/" + pV.id) >= 0 && /테스트 계정으로 연 강의는 1:1 코칭권 · TEA TIME을 살 수 없어요/.test(co.toast), tag + ": 코칭권 결제 주소 → 상세로 돌려보내고 안내", co);
    }

    // 4) 끄기 → 다시 잠김 → 다시 켜기 (마지막 화면에서)
    const last = modes[modes.length - 1], lt = last === "all" ? "React" : "예전 화면";
    const t2 = await toggle(last, false);
    const d2 = await docsOf(mp), p2 = prodsOf(d2).find((p) => p.id === pV.id) || {};
    await run.check(/테스트 계정 끄기/.test(t2.before) && /일반 회원으로 되돌릴까요\?/.test(t2.msg) && !t2.doc.tester && !/ 테스트 계정/.test(t2.view.h1) && /테스트 계정 켜기/.test(t2.view.btn) && !t2.view.note && !!p2.locked,
      "마스터(" + lt + "): ‘테스트 계정 끄기’ → 서버에서 지워지고 회원에게 강의가 다시 잠겨요", { before: t2.before, tester: !!t2.doc.tester, btn: t2.view.btn, locked: !!p2.locked });
    const t3 = await toggle(last, true);
    const d3 = await docsOf(mp), p3 = prodsOf(d3).find((p) => p.id === pV.id) || {};
    await run.check(t3.doc.tester && !p3.locked && /테스트 계정 끄기/.test(t3.view.btn), "마스터(" + lt + "): 다시 켜면 바로 다시 열려요", { tester: !!t3.doc.tester, locked: !!p3.locked });

    // 5) 주문 · 후기 0건 (마스터 문서 — 매출 · 정산 · 수강생 수는 주문으로만 세요)
    const da = await docsOf(adm);
    const ord = da.filter((d) => /^vo:/.test(d[0]) && d[1] && d[1].mid === MID).length, rv = da.filter((d) => /^vr:/.test(d[0]) && d[1] && d[1].mid === MID).length;
    await run.check(ord === 0 && rv === 0, "끝까지 이 회원의 주문 · 후기 0건 (매출 · 정산 · 수강생 수에 안 잡혀요)", { ord, rv });
    await adm.context().close(); await mp.context().close();
  },
};
