/* DOOGO CLASS 구매 — 회원가입 → 무료 LIVE 신청 → 유료 클래스 무통장 주문(입금 대기) → 마스터 입금 확인 → 결제 완료 · 내 강의 · VOD 강의실 → 마스터 강사 정산에 반영
 *  (토스페이먼츠 카드 · 간편결제 승인은 서버 테스트의 가짜 토스로 · 실제 결제창은 미리보기에 시험 키를 넣고) · 회원과 마스터는 다른 브라우저 창 */
"use strict";
const FL = require("./_flows");

module.exports = {
  title: "회원가입 · 무료 신청 · 무통장 주문 → 입금 확인 → 수강 · 정산",
  async run({ base, info, browser, run, L }) {
    const mem = await L.newPage(browser), adm = await L.newPage(browser);
    run.watch(mem, "회원"); run.watch(adm, "마스터");
    const bs = await (await fetch(base + "/api/bootstrap")).json();
    const vod = ((((bs.docs || []).find((d) => d[0] === "meta") || [])[1] || {}).vod) || {}, off = vod.insOff || [];
    const shown = (vod.products || []).filter((p) => p && p.status === "on" && (off.indexOf(p.iid) < 0 || p.showOff));
    const freeLive = shown.find((p) => p.type === "live" && !(Number(p.sale != null ? p.sale : p.price) > 0));
    // 할인가는 마감일(saleEnd · 한국 날짜)까지만 — 데모 상품 할인이 끝나도 시험이 같은 가격을 기대하게 (서버 shared/price.js basePrice 와 같은 규칙)
    const kstToday = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    const nowPrice = (p) => (p.sale != null && p.sale !== "" && (!p.saleEnd || kstToday <= p.saleEnd) ? Number(p.sale) : Number(p.price) || 0);
    const paid = shown.find((p) => p.type === "vod" && nowPrice(p) > 0 && p.iid);
    await run.check(!!freeLive && !!paid, "스토어에 무료 LIVE · 유료 VOD 클래스가 있어요", { freeLive: freeLive && freeLive.id, paid: paid && paid.id });
    if (!freeLive || !paid) return;
    const price = nowPrice(paid);
    // 1) 회원가입 (이메일)
    const email = "e2e+" + Date.now().toString(36) + "@example.com";
    await L.fresh(mem, base);
    await L.open(mem, base, "/vod/signup");
    const f = 'form[data-vd-auth="signup"] ';
    await mem.fill(f + 'input[name="name"]', "테스트");
    await mem.fill(f + 'input[name="email"]', email);
    await mem.fill(f + 'input[name="phone"]', "010-1234-5678");
    await mem.fill(f + 'input[name="pw"]', "e2etest1234");
    await mem.fill(f + 'input[name="pw2"]', "e2etest1234");
    await mem.check(f + 'input[data-v="agree-all"]');
    await mem.click(f + 'button[type="submit"]');
    await mem.waitForFunction(() => !!(DB.remote.me && DB.remote.me.vod), null, { timeout: 10000 }).catch(() => {});
    await run.check(!!((await FL.serverMe(mem)) || {}).vod, "회원가입 → 바로 로그인 (서버 쿠키)", await L.toasts(mem), mem);
    // 2) 무료 LIVE 신청: 상세 → 신청 → 동의 → 신청 완료
    const checkout = async (pid, plan, method) => {
      await L.open(mem, base, "/vod/p/" + pid);
      if (plan) { const r = await mem.$('#vd-pdt-info input[name="vd-plan-a"][value="' + plan + '"]'); if (r) { await r.check(); await mem.waitForTimeout(200); } }
      const cta = await mem.$('#vd-pdt-info a[href*="/vod/checkout/' + pid + '"]');
      await run.check(!!cta, "상세 " + pid + ": 신청 · 결제 단추", null, mem);
      if (!cta) return null;
      await cta.click();
      await mem.waitForSelector('form[data-vd-pay="' + pid + '"] button[data-co-btn]', { timeout: 10000 });
      const coupon = await mem.$('select[name="coupon"]'); if (coupon) await coupon.selectOption("").catch(() => {});
      if (method) { const m = await mem.$('input[name="method"][value="' + method + '"]'); await run.check(!!m && (await m.isEnabled()), "결제 수단 ‘" + method + "’을 고를 수 있어요", null, mem); if (m) await m.check(); }
      await mem.check("input[data-agree-all]");
      await mem.waitForTimeout(300);
      await mem.click('form[data-vd-pay="' + pid + '"] button[data-co-btn]');
      await mem.waitForFunction(() => /^\/vod\/order\//.test(location.pathname), null, { timeout: 15000 }).catch(() => {});
      await L.ready(mem);
      const no = await mem.evaluate(() => (location.pathname.match(/^\/vod\/order\/([^/?]+)/) || [])[1] || "");
      return no;
    };
    const freeNo = await checkout(freeLive.id, null, null);
    await run.check(/^DC\d{12}$/.test(freeNo || "") && /완료/.test((await L.text(mem, ".vd-done h1")) || ""), "무료 LIVE 신청 → 신청 완료 · 주문 번호", { freeNo, h1: await L.text(mem, ".vd-done h1") }, mem);
    // 3) 유료 클래스 무통장 주문 → 입금 대기 (계좌 안내) — 무통장은 2026-11-15 부터 받지 않아서, 이미 들어온 무통장 주문 처리 확인용으로 이 시험 DB 에만 예전 값 bankMode "on"
    await FL.master(adm, base, info);
    await adm.evaluate(() => fetch("/api/bootstrap", { credentials: "same-origin" }).then((r) => r.json()).then((j) => { const d = (j.docs || []).find((x) => x[0] === "meta"), m = JSON.parse(JSON.stringify(d[1])); m.vod.settings = Object.assign({}, m.vod.settings, { bankMode: "on" }); return fetch("/api/sync", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ changes: [{ k: "meta", base: d[2], put: m }] }) }); }));
    const no = await checkout(paid.id, "180", "bank");
    await run.check(/^DC\d{12}$/.test(no || "") && !!(await mem.$(".vd-done-bank")), "무통장 주문 → 주문 접수 · 입금 계좌 안내", { no, h1: await L.text(mem, ".vd-done h1") }, mem);
    await L.open(mem, base, "/vod/my/pending");
    await run.check((await L.bodyText(mem)).indexOf(no) >= 0, "마이페이지 ‘결제 대기’에 그 주문이 있어요", null, mem);
    // 4) 마스터: 입금 확인
    await FL.master(adm, base, info);
    await L.open(adm, base, "/center/master/vod");
    const btn = await adm.waitForSelector('button[data-action="vda-paid"][data-id="vo-' + no + '"]', { timeout: 10000 }).catch(() => null);
    await run.check(!!btn, "마스터: 입금 대기 목록에 그 주문 · 입금 확인 단추", null, adm);
    if (btn) {
      await btn.click();
      await adm.click('#modal-root [data-action="confirm-ok"]');
      await adm.waitForTimeout(1500);
      await run.check(/입금을 확인했어요/.test(await L.toasts(adm)), "마스터: 입금 확인 완료", await L.toasts(adm), adm);
    }
    // 5) 회원: 결제 완료 · 내 강의 · VOD 강의실
    await L.open(mem, base, "/vod/my/orders");
    await run.check(/결제 완료/.test(await L.bodyText(mem)) && (await L.bodyText(mem)).indexOf(no) >= 0, "회원: 주문이 ‘결제 완료’로", null, mem);
    await L.open(mem, base, "/vod/my/classes");
    const go = (await mem.$('[data-v="dg"][data-p="' + paid.id + '"]')) || (await mem.$('a[href*="/vod/learn/' + paid.id + '"]'));
    await run.check(!!go && (await L.bodyText(mem)).indexOf(paid.title.slice(0, 10)) >= 0, "회원: 내 강의에 산 클래스 · 강의실 단추", null, mem);
    if (go) {
      await go.click();
      await mem.waitForFunction(() => /^\/vodclass/.test(location.pathname), null, { timeout: 15000 }).catch(() => {});
      await L.ready(mem);
      await run.check(/^\/vodclass/.test(await mem.evaluate(() => location.pathname)) && !!(await mem.$(".vt, .vc-card, #vt-stage")), "회원: VOD 강의실이 열려요", await mem.evaluate(() => location.pathname), mem);
    }
    // 6) 마스터 강사 정산: 이번 달 판매분에 VOD 강의 · 판매가가 잡혀요
    await L.open(adm, base, "/center/master/vod-settle");
    await adm.click('[data-action="vda-ym"][data-dir="1"]');
    await adm.waitForTimeout(800);
    const tabs = await adm.$$eval(".vs-ktabs .a-tab", (xs) => xs.map((x) => x.textContent.replace(/\s+/g, " ").trim()));
    const st = await L.bodyText(adm);
    await run.check(tabs.some((t) => /VOD 강의/.test(t)) && st.indexOf(price.toLocaleString("ko-KR") + "원") >= 0, "마스터 강사 정산: 이번 달에 VOD 강의 탭 · 판매가 " + price.toLocaleString("ko-KR") + "원", tabs, adm);
    // 7) 강사 스토어 숨김 (2026-11-23 · 처음엔 강사 choi 로 시험 — 2027-01-01 가상 강사 정리(일회성 작업 2027-01-01-choi-store-clean)로
    //    choi 스토어 클래스가 없어져서 지금은 강사 farmer(갓농부)로 시험해요 · 끝나면 다시 보이게 되돌려요):
    //    마스터 › DOOGO CLASS › 강사 관리 ‘스토어에서 숨기기’ → 스토어 홈(배너 · 클래스 카드 · 강사진 카드)에서 빠지고 상세는 막히고 결제 서버도 안 받아요
    //    → ‘스토어에 다시 보이기’로 그대로 돌아와요 (클래스는 지우지 않아요 · 예전 화면 · React 둘 다)
    {
      const HID = "farmer", mine = (vod.products || []).filter((p) => p && p.iid === HID && !p.showOff), onP = mine.find((p) => p.status === "on");
      const pub = await L.newPage(browser);
      run.watch(pub, "스토어 숨김");
      const look = async () => {
        const out = {};
        for (const mode of ["off", "all"]) {
          await L.reactCookie(pub, base, mode);
          await L.open(pub, base, "/vod"); await pub.waitForTimeout(900);
          out[mode] = await pub.evaluate(([ids, t]) => {
            const hrefs = Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href"));
            return { cards: ids.filter((id) => hrefs.some((h) => new RegExp("/vod/p/" + id + "(?:[?#/]|$)").test(h))).length, teach: hrefs.some((h) => new RegExp("/vod/teachers/" + t + "(?:[?#/]|$)").test(h)) };
          }, [mine.map((p) => p.id), HID]);
          await L.open(pub, base, "/vod/p/" + onP.id); await pub.waitForTimeout(600);
          out[mode].pd = /판매 중인 클래스가 아니에요/.test(await L.bodyText(pub));
        }
        return out;
      };
      const flip = async () => {
        await L.open(adm, base, "/center/master/vod-ins"); await adm.waitForTimeout(500);
        // 강사 카드는 한 쪽에 2개씩 (판매 많은 순) — 그 강사 카드가 있는 쪽으로 넘겨요
        const sel = '.vi-card[data-vi="' + HID + '"] [data-action="vda-insoff"]';
        for (let i = 1; i <= 10 && !(await adm.$(sel)); i++) { const pb = await adm.$('[data-action="pg"][data-k="vdIns"][data-p="' + i + '"]'); if (!pb) break; await pb.click(); await adm.waitForTimeout(300); }
        const b = await adm.$(sel), label = b ? (await b.textContent()).trim() : "";
        if (b) { await b.click(); await adm.waitForTimeout(300); const ok = await adm.$('#modal-root [data-action="confirm-ok"]'); if (ok) await ok.click(); }
        await adm.waitForTimeout(600); await L.flushed(adm); await L.sleep(4000); // 결제 가격표(vcat) 올리기: 저장 1.5초 뒤 + 설정 확인
        const pill = await adm.$eval('.vi-card[data-vi="' + HID + '"] .vi-st', (x) => x.textContent).catch(() => "");
        return { label, pill, off: (((((await (await fetch(base + "/api/bootstrap")).json()).docs || []).find((d) => d[0] === "meta") || [])[1] || {}).vod || {}).insOff || [] };
      };
      const buy = () => mem.evaluate(async (pid) => { const r = await fetch("/api/vod-pay", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "prepare", pid, kind: "course", plan: 180, method: "card" }) }); return { st: r.status, msg: ((await r.json().catch(() => ({}))) || {}).message || "" }; }, onP.id);
      const before = onP ? await look() : null;
      const f1 = onP ? await flip() : null, hid = onP ? await look() : null, b1 = onP ? await buy() : null;
      const f2 = onP ? await flip() : null, back = onP ? await look() : null;
      const shownAll = (o) => !!o && ["off", "all"].every((m) => o[m].cards >= 1 && o[m].teach && !o[m].pd);
      const hiddenAll = (o) => !!o && ["off", "all"].every((m) => o[m].cards === 0 && !o[m].teach && o[m].pd);
      await run.check(!!onP && shownAll(before) && f1.label === "스토어에서 숨기기" && f1.off.indexOf(HID) >= 0 && /스토어 숨김/.test(f1.pill) && hiddenAll(hid) && b1.st === 409 && /살 수 없는/.test(b1.msg),
        "마스터 ‘스토어에서 숨기기’: 그 강사의 클래스 카드 · 배너 · 강사진 카드가 스토어 홈에서 빠지고 상세는 ‘판매 중인 클래스가 아니에요’ · 결제 서버도 안 받아요 (예전 화면 = React)", { pid: onP && onP.id, before, f1, hid, b1 }, pub);
      await run.check(!!onP && f2.label === "스토어에 다시 보이기" && f2.off.indexOf(HID) < 0 && /스토어 노출/.test(f2.pill) && shownAll(back),
        "‘스토어에 다시 보이기’: 클래스 · 강사진 카드 · 상세가 그대로 돌아와요 (클래스는 지우지 않아요)", { f2, back }, pub);
      await pub.context().close();
    }
    // 8) 첫 화면 배너 · 클래스 순서 (2026-11-23 · 일회성 작업 2026-11-23-store-home-order — 시험 DB 도 배포처럼 같은 작업이 돌아요):
    //    ‘귤 하나로 월매출 2억’(v3) 배너(2026-11-30 · 10억 → 2억) · 새로 올라온 클래스는 v4 먼저 · v14 맨 뒤 ·
    //    가장 많이 듣는 클래스(BEST)는 시바쌤 v14 → v3 · v4 · v8 (2026-11-30 · 일회성 작업 2026-11-30-best-shiba · 예전 화면 = React)
    {
      const pub = await L.newPage(browser), out = {};
      run.watch(pub, "첫 화면 순서");
      for (const mode of ["off", "all"]) {
        await L.reactCookie(pub, base, mode);
        await L.open(pub, base, "/vod"); await pub.waitForTimeout(900);
        out[mode] = await pub.evaluate(() => {
          const pid = (a) => { const h = (a && a.getAttribute("href")) || "", m = h.match(/\/vod\/p\/([^?#/]+)/); return m ? decodeURIComponent(m[1]) : h; };
          const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i);
          const row = (id) => uniq(Array.from(document.querySelectorAll("#" + id + " a[href*='/vod/p/']")).map(pid));
          return { slides: Array.from(document.querySelectorAll(".vd-slide[data-i]")).filter((a) => a.getAttribute("data-i") !== "").map(pid), nw: row("vd-r-new"), best: row("vd-r-now") };
        });
      }
      // 2026-11-30 셀러훈 → 시바 데뷔(일회성 작업 2026-11-30-seller-to-shiba): 중국 구매대행(v14) 배너가 ‘돈벌어 시바!’ 새 문구로 다시 켜져요 — ‘귤’(v3) 배너 바로 뒤
      // 2027-01-02 실사 리브랜딩 (대표님 ‘시바쌤 클래스 · 배너 숨기기’ · 일회성 2027-01-02-shiba-hide — 시험 DB 도 돌아요): v14 배너 · 클래스는 어디에도 없어요 ·
      //   가장 많이 듣는 클래스는 v4(부알남) → v15 → v16(루덴스) 고정 (시험 DB 에 없는 v15 · v16 은 건너뛰고 예전 고정 v3 · v8 이 이어져요)
      const all8 = (x) => x.slides.concat(x.nw, x.best);
      const o = out.off, ok8 = (x) => !!x && x.slides.indexOf("v3") >= 0 && all8(x).indexOf("v14") < 0 && x.nw[0] === "v4" && x.best.slice(0, 3).join() === "v4,v3,v8";
      await run.check(ok8(o) && ok8(out.all) && JSON.stringify(o) === JSON.stringify(out.all),
        "첫 화면: ‘귤 하나로 월매출 2억’ 배너 · 시바쌤(v14) 배너 · 클래스는 숨김(2027-01-02) · 새로 올라온 클래스는 v4 먼저 · 가장 많이 듣는 클래스 v4(부알남) 먼저 → v3 · v8 (예전 화면 = React)", out, pub);
      // 8-2) 시바 → 시바쌤 · 강사진 순서 (2026-11-30 · 일회성 작업 2026-11-30-shiba-ssam-order):
      //      두고클래스 강사진(첫 화면 줄 · 강사진 메뉴) … 갓농부 → 시바쌤 → 부알남 · 두잉고 소개 강사 카드 문대표 → (초이) → 시바쌤 → 갓농부 → 부알남
      const NM = ["문대표", "초이", "갓농부", "시바쌤", "부알남"];
      const names = (sel) => pub.evaluate(([s, nm]) => Array.from(document.querySelectorAll(s)).map((e) => { const t = e.innerText || ""; let b = null, at = 1e9; nm.forEach((n) => { const i = t.indexOf(n); if (i >= 0 && i < at) { at = i; b = n; } }); return b; }).filter(Boolean), [sel, NM]);
      const tch = {};
      for (const mode of ["off", "all"]) {
        await L.reactCookie(pub, base, mode);
        await L.open(pub, base, "/vod"); await pub.waitForTimeout(700);
        tch[mode] = { home: await names("#vd-r-teach > *"), shiba: await pub.evaluate(() => /시바(?!쌤|!)/.test(document.body.innerText.replace(/돈벌어 시바!|늦긴 뭐가 늦어, 시바!/g, ""))) };
        await L.open(pub, base, "/vod/teachers"); await pub.waitForTimeout(700);
        tch[mode].page = Array.from(new Set(await names("a[href*='/vod/teachers/']")));
      }
      await pub.goto(base + "/doinggo", { waitUntil: "load" }); await L.ready(pub).catch(() => {}); await pub.waitForTimeout(900);
      tch.dg = await names(".hm-tcs > *");
      const ord = (a) => !!a && a.indexOf("갓농부") >= 0 && a.indexOf("시바쌤") === a.indexOf("부알남") - 1 && a.indexOf("갓농부") < a.indexOf("시바쌤");
      const dgOk = (a) => !!a && a[0] === "문대표" && a.indexOf("시바쌤") > 0 && a.indexOf("시바쌤") < a.indexOf("갓농부") && a.indexOf("갓농부") < a.indexOf("부알남") && (a.indexOf("초이") < 0 || a.indexOf("초이") === 1);
      await run.check(ord(tch.off.home) && ord(tch.all.home) && ord(tch.off.page) && ord(tch.all.page) && !tch.off.shiba && !tch.all.shiba && dgOk(tch.dg),
        "강사 이름 시바쌤(‘시바’만 남은 곳 없음 · 구호는 그대로) · 두고클래스 강사진 갓농부 → 시바쌤 → 부알남(첫 화면 · 강사진 메뉴 · 예전 화면 = React) · 두잉고 소개 문대표 → 초이 → 시바쌤 → 갓농부 → 부알남", tch, pub);
      await pub.context().close();
    }
    // 8-4) (2026-11-30 · 대표님 요청) 갓농부 ‘월매출 2억’(10억 없음) · 부알남 v4 (길이 모르는 강의에 ‘0분’ 없음)
    //      — 2027-01-01 부알남 공식 일회성 작업(bual-formula · bual-open) 뒤로 ‘블로그 수익화 공식’ · 21강 · 6개월 390,000원 · 12개월 490,000원 (시험 DB 도 이 작업들이 돌아요)
    //      · 첫 화면 3D 꾸밈 배너(강사 모집 = 3D 크롬 로고 · 스티커 대신 · 갓농부 · 시바쌤 3D 그림 — 가상 강사 배너는 2027-01-01 정리로 빠졌어요) — 시험 DB 도 일회성 작업이 돌아요 (예전 화면 = React)
    {
      const pg = await L.newPage(browser), o = {};
      run.watch(pg, "블로그 수익화 공식 · 3D 배너");
      for (const mode of ["off", "all"]) {
        await L.reactCookie(pg, base, mode);
        await L.open(pg, base, "/vod"); await pg.waitForTimeout(900);
        const home = await pg.evaluate(() => ({ ten: /월\s?매출\s?10\s?억/.test(document.body.innerText),
          art: Array.from(document.querySelectorAll(".vd-slide.art[data-i]")).filter((s) => s.getAttribute("data-i") !== "").map((s) => (s.className.match(/art-(\w+)/) || [])[1] + ":" + s.querySelectorAll(".vd-art img").length).sort().join(","),
          logo: !!document.querySelector('.vd-slide.art-recruit .vd-art-logo[src*="recruit-3d"]'), sticker: !!document.querySelector(".vd-slide.art-recruit .vd-burst") }));
        await L.open(pg, base, "/vod/p/v4"); await pg.waitForTimeout(900);
        // 2027-01-01 커리큘럼 4개 파트(신대표처럼 Part 1 · 1-1) · 강 길이 ‘6분 48초’ · 파트 합계는 강 길이를 모두 알 때만 · 1강 · 2강만 미리보기 · 총 길이는 다 알 때만
        const v4 = await pg.evaluate(() => {
          const t = document.body.innerText, tx = (el) => ((el && el.textContent) || "").replace(/\s+/g, " ").trim(), chs = Array.from(document.querySelectorAll(".vd-ch")), lis = Array.from(document.querySelectorAll(".vd-ch li"));
          return { title: /블로그 수익화 공식/.test((document.querySelector("h1") || {}).textContent || ""), p6: /390,000/.test(t), p12: /490,000/.test(t), zero: /(^|[^\d])0분/.test(t), lessons: lis.length,
            parts: chs.map((c) => tx(c.querySelector(".vd-ch-no")) + " " + tx(c.querySelector("summary > span")) + " | " + tx(c.querySelector("summary > small"))),
            rows: [0, 1, 2, 10, 20].map((i) => (lis[i] ? tx(lis[i].querySelector("span")) + " | " + tx(lis[i].querySelector("small")) : "")),
            pv: Array.from(document.querySelectorAll(".vd-ch li")).filter((li) => li.querySelector(".vd-pv")).map((li) => tx(li.querySelector("span")).split(".")[0]).join(","), sum: tx(document.querySelector(".vd-curri-sum")) };
        });
        await L.open(pg, base, "/vod/p/v3"); await pg.waitForTimeout(700);
        const v3 = await pg.evaluate(() => ({ two: /월매출 2억/.test(document.body.innerText), ten: /10\s?억/.test(document.body.innerText) }));
        o[mode] = { home, v4, v3 };
      }
      const good = (x) => !!x && !x.home.ten && x.home.art === "farm:3,recruit:3" && x.home.logo && !x.home.sticker && x.v4.title && x.v4.p6 && x.v4.p12 && !x.v4.zero && x.v4.lessons === 21 && x.v3.two && !x.v3.ten &&
        JSON.stringify(x.v4.parts) === JSON.stringify(["Part 1. 블로그 수익화의 기초 | 4개 · 26분 31초", "Part 2. 돈이 되는 키워드 | 4개 · 49분 20초", "Part 3. 상위노출 글쓰기 | 10개", "Part 4. 발행 이후와 첫 수익 | 3개"]) &&
        JSON.stringify(x.v4.rows) === JSON.stringify(["1-1. 수익화 첫걸음과 학습 순서 | 6분 48초", "1-2. 네이버 광고 수익과 검색 노출 원리 | 7분 21초", "1-3. 주제와 타깃 독자 정하기 | 5분 54초", "3-3. 상위 노출 글 분석 실습 | ", "4-3. 거절하기 어려운 제안 만들기 | "]) &&
        x.v4.pv === "1-1,1-2" && x.v4.sum === "파트 4개 · 클립 21개";
      await run.check(good(o.off) && good(o.all), "갓농부 ‘월매출 2억’(10억 없음) · 부알남 블로그 수익화 공식(21강 = Part 1~4 · 1-1 번호 · ‘6분 48초’ · 파트 합계는 다 알 때만 · 1강 · 2강만 미리보기 · 6개월 390,000원 · 12개월 490,000원 · ‘0분’ 없음) · 첫 화면 3D 꾸밈 배너 2개(갓농부 · 강사 모집 3D 크롬 로고 — 시바쌤 배너는 2027-01-02 숨김 · 가상 강사 배너 없음) (예전 화면 = React)", o, pg);
      await pg.context().close();
    }
    // 8-5) (2027-01-01 대표님 요청) 브랜드 줄 ‘세상의 모든 직업, 배움이 되다.’ 자리: 배너 위가 아니라 ‘배우고 싶은 직업과 기술’(찜 칩 칸) 바로 아래 · 강사진 바로 위
    //      (2027-01-02 8개 대분류 MasterPlan §5.4 — 키워드 칸과 브랜드 줄 사이에 ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개가 들어가요)
    //      PC · 휴대폰 · 예전 화면 = React · 제목(h1)은 한 개 그대로 (React 화면의 로봇용 숨은 안내 글 .seo-static 안 h1 은 빼고 세요 — 원래 있던 것)
    {
      const o = {};
      for (const vp of [{ w: 1280, h: 900 }, { w: 412, h: 860, m: true }]) {
        const pg = await L.newPage(browser, vp.m ? { viewport: { width: vp.w, height: vp.h }, isMobile: true, hasTouch: true } : { viewport: { width: vp.w, height: vp.h } });
        run.watch(pg, "브랜드 줄 자리 " + vp.w);
        for (const mode of ["off", "all"]) {
          await L.reactCookie(pg, base, mode);
          await L.open(pg, base, "/vod"); await pg.waitForTimeout(900);
          o[vp.w + ":" + mode] = await pg.evaluate(() => {
            const q = (s) => document.querySelector(s), b = q(".vd-brand"), tp = q(".vd-topics"), tc = q(".vd-teach"), hr = q(".vd-hero");
            const after = (a, c) => !!a && !!c && !!(a.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
            const sibs = b ? [b.previousElementSibling, b.nextElementSibling].map((e) => (e ? e.className.split(" ").filter((c) => /^vd-(topics|teach|sec|j8s)$/.test(c)).join(".") : "")) : [];
            // 2027-01-02 8개 대분류 MasterPlan §5.1 · §5.4: 키워드 칸 → ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개(.vd-j8s) → 브랜드 줄 → 강사진
            const j8 = q(".vd-j8s"), j8ok = !!j8 && !!b && j8.nextElementSibling === b && !!j8.previousElementSibling && j8.previousElementSibling.classList.contains("vd-topics");
            const r = b && b.getBoundingClientRect(), w = b && b.closest(".vd-wrap");
            return { has: !!b, n: document.querySelectorAll(".vd-brand").length, h1: Array.from(document.querySelectorAll("h1")).filter((e) => !e.closest(".seo-static")).length, heroFirst: after(hr, b), topicsFirst: after(tp, b), teachAfter: after(b, tc), sibs, j8ok,
              inWrap: !!w, fitsW: !!r && r.left >= 0 && r.right <= innerWidth + 1, txt: b ? /세상의 모든 직업,\s*배움이 되다/.test(b.textContent) : false };
          });
        }
        await pg.context().close();
      }
      const good = (x) => !!x && x.has && x.n === 1 && x.h1 === 1 && x.heroFirst && x.topicsFirst && x.teachAfter && x.inWrap && x.fitsW && x.txt && /j8s/.test(x.sibs[0]) && x.j8ok && /teach/.test(x.sibs[1]);
      await run.check(Object.keys(o).length === 4 && Object.values(o).every(good),
        "첫 화면 브랜드 줄 자리: 배너 위가 아니라 ‘배우고 싶은 직업과 기술’ → ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개 바로 아래 · 강사진 바로 위 (PC 1280 · 휴대폰 412 · 예전 화면 = React · 한 번만 · 제목 h1 한 개 · 화면 폭 안)", o);
    }
    // 8-3) 마스터 › 강사 플랫폼 관리 ‘두잉고 소개 강사 카드 순서’ (2026-11-30 · 대표님 ‘두잉고 카드 순서도 마스터에서’):
    //      두잉고 소개와 같은 줄 · 화살표로 옮기면 바로 저장 → 두잉고 소개에 그대로 · 숨긴 강사(시험 DB 의 초이 · 소개 목록 OFF)는 저장된 자리 그대로 ·
    //      ‘기본 순서로’ = 저장 지우기 → 예전 규칙(VOD 카드는 맨 뒤) · 예전 화면 = React
    {
      const NM = ["문대표", "초이", "갓농부", "시바쌤", "부알남"], dg = {};
      const ma = await L.newPage(browser);
      run.watch(ma, "두잉고 카드 순서");
      ma.on("dialog", (d) => d.accept().catch(() => {}));
      const card = () => ma.$$eval(".a-dgord .hk-it .hk-tx b", (bs) => bs.map((b) => b.textContent.trim()));
      const saved = () => ma.evaluate(() => fetch("/api/bootstrap", { credentials: "same-origin", cache: "no-store" }).then((r) => r.json()).then((j) => { const m = (j.docs || []).find((d) => d[0] === "meta"); return (m && m[1] && m[1].vod && m[1].vod.dgOrder) || null; }));
      const dgNames = async () => { const p = await L.newPage(browser); await p.goto(base + "/doinggo", { waitUntil: "load" }); await L.ready(p).catch(() => {}); await p.waitForTimeout(800);
        const r = await p.evaluate((nm) => Array.from(document.querySelectorAll(".hm-tcs > *")).map((e) => { const t = e.innerText || ""; let b = null, at = 1e9; nm.forEach((n) => { const i = t.indexOf(n); if (i >= 0 && i < at) { at = i; b = n; } }); return b; }).filter(Boolean), NM);
        await p.context().close(); return r; };
      const open = async (mode) => { await L.reactCookie(ma, base, mode); await FL.master(ma, base, info); await L.open(ma, base, "/center/master/instructors"); await ma.waitForSelector(".a-dgord .hk-it", { timeout: 15000 }).catch(() => {}); };
      // 예전 화면: 처음 줄 = 두잉고 소개 · 시바쌤 ‘뒤로’ → 저장 · 두잉고 소개에 그대로 · 숨긴 초이 자리 그대로
      await open("off");
      dg.before = await dgNames(); dg.card0 = await card(); dg.saved0 = await saved();
      await ma.click('.a-dgord [data-action="hk-dgord"][aria-label="시바쌤 뒤로"]'); await ma.waitForTimeout(500); await L.flushed(ma);
      dg.toast = await L.toasts(ma); dg.card1 = await card(); dg.saved1 = await saved(); dg.after = await dgNames();
      // React 화면: 같은 줄이 보이고 · ‘맨 앞’ 으로 부알남을 맨 앞으로 → 두잉고 소개에 그대로 → ‘기본 순서로’
      await open("all");
      dg.card2 = await card();
      await ma.click('.a-dgord .hk-it:last-child [data-action="hk-dgord"][data-to="0"]'); await ma.waitForTimeout(500); await L.flushed(ma);
      dg.card3 = await card(); dg.saved3 = await saved(); dg.after3 = await dgNames();
      await ma.click('.a-dgord [data-action="hk-dgord-reset"]'); await ma.waitForTimeout(500); await L.flushed(ma);
      dg.card4 = await card(); dg.saved4 = await saved(); dg.after4 = await dgNames();
      const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), ix = (a, k) => (a || []).indexOf(k);
      const s1 = dg.saved1 || [], shibaK = s1.find((k) => /시바쌤/.test(k)) || "";
      await run.check(eq(dg.card0, dg.before) && eq(dg.before, ["문대표", "시바쌤", "갓농부", "부알남"]) && eq(dg.card1, ["문대표", "갓농부", "시바쌤", "부알남"]) && eq(dg.after, dg.card1) && /시바쌤 카드 자리를 옮겼어요/.test(dg.toast) &&
        ix(s1, "choi") === ix(dg.saved0, "choi") && ix(s1, "choi") >= 0 && ix(s1, "farmer") < ix(s1, shibaK),
        "마스터(예전 화면): 두잉고 카드 순서 칸 = 두잉고 소개와 같은 줄 · 시바쌤 ‘뒤로’ → 바로 저장 · 두잉고 소개도 문대표 → 갓농부 → 시바쌤 → 부알남 · 숨긴 초이는 저장된 자리 그대로", dg, ma);
      await run.check(eq(dg.card2, dg.card1) && eq(dg.card3, ["부알남", "문대표", "갓농부", "시바쌤"]) && eq(dg.after3, dg.card3) && ix(dg.saved3, "logic") >= 0 &&
        !dg.saved4 && dg.card4[dg.card4.length - 1] === "시바쌤" && eq(dg.after4, dg.card4),
        "마스터(React 화면): 같은 순서 칸 · ‘맨 앞’ → 두잉고 소개 맨 앞 · ‘기본 순서로’ → 저장 지움 · 예전 규칙(VOD 카드 시바쌤 맨 뒤)", { card2: dg.card2, card3: dg.card3, after3: dg.after3, card4: dg.card4, after4: dg.after4, saved4: dg.saved4 }, ma);
      await ma.context().close();
    }
    // 8-5) 문대표 강사진 카드 문구 (2026-12-09 · 대표님 요청 · 일회성 작업 2026-12-09-moon-card — 시험 DB 도 배포처럼 돌아요):
    //      윗줄(클래스 한 줄 소개) ‘두고홀딩스 총괄 대표이사’ · 아랫줄(클래스 칸 field) ‘브랜딩 · 해외 건기식’ — 운영처럼 문대표 강의는 숨기고(insOff) 종이책(showOff)만 보일 때
    //      첫 화면 강사진 줄 · 강사진 메뉴 · 강사 페이지 (예전 화면 = React) — 운영과 같게 받은 첫 화면 데이터의 숨김 목록에 moon 만 더해요
    {
      const pg = await L.newPage(browser), o = {};
      run.watch(pg, "문대표 강사진 카드");
      await pg.route(/\/api\/bootstrap(\?|$)/, async (route) => {
        const res = await route.fetch(), j = await res.json().catch(() => null), m = j && Array.isArray(j.docs) ? j.docs.find((d) => Array.isArray(d) && d[0] === "meta") : null;
        if (m && m[1] && m[1].vod) { const off = Array.isArray(m[1].vod.insOff) ? m[1].vod.insOff : []; if (off.indexOf("moon") < 0) m[1].vod.insOff = off.concat(["moon"]); }
        await route.fulfill({ response: res, json: j || {} });
      });
      const card = (sel) => pg.evaluate((s) => {
        const e = Array.from(document.querySelectorAll(s)).find((x) => ((x.querySelector(".vd-tc-main > b") || {}).textContent || "").trim() === "문대표");
        const tx = (q) => ((e && e.querySelector(q)) || {}).textContent || "";
        return e ? { tag: tx(".vd-tc-main > small").trim(), cat: tx(".vd-tc-cat").trim(), n: tx(".vd-tc-n").trim() } : null;
      }, sel);
      for (const mode of ["off", "all"]) {
        await L.reactCookie(pg, base, mode);
        await L.open(pg, base, "/vod"); await pg.waitForTimeout(900);
        const home = await card("#vd-r-teach .vd-tc");
        await L.open(pg, base, "/vod/teachers"); await pg.waitForTimeout(700);
        const page = await card(".vd-tc");
        await L.open(pg, base, "/vod/teachers/moon"); await pg.waitForTimeout(700);
        const tp = await pg.evaluate(() => ((document.querySelector(".vd-tp-tag") || {}).textContent || "").trim());
        o[mode] = { home, page, tp };
      }
      const good = (x) => !!x && [x.home, x.page].every((c) => !!c && c.tag === "두고홀딩스 총괄 대표이사" && c.cat === "브랜딩 · 해외 건기식" && c.n === "클래스 1") && x.tp === "두고홀딩스 총괄 대표이사";
      await run.check(good(o.off) && good(o.all), "문대표 강사진 카드: 윗줄 ‘두고홀딩스 총괄 대표이사’ · 아랫줄 ‘브랜딩 · 해외 건기식’ (운영처럼 종이책만 보일 때 · 첫 화면 강사진 줄 · 강사진 메뉴 · 강사 페이지 · 예전 화면 = React)", o, pg);
      await pg.context().close();
    }
    // 9) 스토어 팝업 (2026-11-24 · 일회성 작업 2026-11-24-store-pop-on 이 켜요 · 2026-12-28 대표님 요청으로 좌우로 넘기는 슬라이드):
    //    첫 화면에 슬라이드 팝업 — 1장 ‘2027 강사 공개 모집’(지금 바로 지원하기 → 지원서 화면) · 2장 ‘1월 1일 (금) 정식 런칭’ 런칭 티켓(달력 카드 · D-day · 토스 심사 안내 없음 · 2027-01-01 런칭 날짜 1월 1일로) ·
    //    5초마다 다음 장 · ‹ › · ← → 키로 넘기면 자동 넘김 멈춤 · 장 번호 ‘1 / 2’ · 카드 바로 밑 띠 ‘닫기’ = 이번 방문 동안 · ‘오늘 하루 보지 않기’ = 오늘 하루 · Esc 로도 닫혀요 ·
    //    로그인 화면엔 안 떠요 · 마스터 › VOD 전시 › ‘스토어 팝업’에서 장마다 끄고 켜요 · 카운트다운 배너 스위치 (예전 화면 = React)
    //    2026-12-29 대표님 요청: 아래 화살표 · 점 줄 없앰 · ‹ › 는 카드 왼쪽 · 오른쪽 세로 가운데 · 띠는 카드에 틈 없이 붙음 · 두 장 높이 같음 (geo = 카드 · 띠 · 화살표 자리)
    {
      const has = (pg) => pg.evaluate(() => { const p = document.querySelector("#vd-pop-root .vd-pop"); return p ? { t: (p.querySelector(".vd-pop-t") || {}).textContent || "", b: (p.querySelector(".vd-pop-b") || {}).textContent || "", img: !!p.querySelector("img.vd-pop-img"), cal: ((p.querySelector(".vd-pln-cal") || {}).textContent || "").replace(/\s+/g, ""), dd: ((p.querySelector(".vd-pln-dd strong") || {}).textContent || "").trim(), lock: document.documentElement.classList.contains("vd-pop-open"), today: !!document.querySelector(".vd-pop-today") } : null; });
      const car = (pg) => pg.evaluate(() => {
        const w = document.querySelector("#vd-pop-root .vd-pop-car");
        if (!w) return null;
        const sl = Array.from(w.querySelectorAll(".vd-pcar-sl")), on = w.querySelector(".vd-pcar-sl.on");
        const q = (k, s) => w.querySelector('.vd-pcar-sl[data-k="' + k + '"] ' + s), tx = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : ""), cta = q("rc", ".vd-prc-cta");
        const R = (el) => (el ? el.getBoundingClientRect() : null), cd = R(on && on.querySelector(".vd-pop")), bar = R(w.querySelector(".vd-pop-bar")), pv = R(w.querySelector('[data-pcar="prev"]')), nx = R(w.querySelector('[data-pcar="next"]'));
        const geo = cd && bar ? { gap: Math.round(bar.top - cd.bottom), barW: Math.round(bar.width - cd.width), h: Math.round(cd.height), bt: Math.round(bar.top),
          mid: pv ? Math.round(Math.abs((pv.top + pv.bottom) / 2 - (cd.top + cd.bottom) / 2)) : -1, pvX: pv ? Math.round((pv.left + pv.right) / 2 - cd.left) : null, nxX: nx ? Math.round((nx.left + nx.right) / 2 - cd.right) : null,
          inView: (!pv || pv.left >= 0) && (!nx || nx.right <= innerWidth) } : null;
        return { ks: sl.map((x) => x.dataset.k).join(), on: on ? on.dataset.k : "", rcT: tx(q("rc", ".vd-pop-t")), rcBtn: tx(cta), rcHref: cta ? cta.getAttribute("data-href") : "",
          t: tx(q("ln", ".vd-pop-t")), b: tx(q("ln", ".vd-pop-b")), img: !!w.querySelector("img.vd-pop-img"), cal: tx(q("ln", ".vd-pln-cal")).replace(/\s+/g, ""), dd: tx(q("ln", ".vd-pln-dd strong")),
          lock: document.documentElement.classList.contains("vd-pop-open"), today: tx(w.querySelector(".vd-pop-today")), close: tx(w.querySelector(".vd-pop-close")),
          nav: w.querySelectorAll('[data-pcar="prev"], [data-pcar="next"]').length, cnt: tx(w.querySelector(".vd-pcar-cnt")).replace(/\s+/g, ""), dotsRow: !!w.querySelector(".vd-pcar-dots, .vd-pcar-dot"), geo,
          inert: sl.filter((x) => !x.classList.contains("on")).every((x) => x.hasAttribute("inert") && x.getAttribute("aria-hidden") === "true"),
          claim: /포브스|Forbes|타이탄|TITAN|대상|수상|최고|1위/.test(w.textContent) };
      });
      const onOf = async (pg) => ((await car(pg)) || {}).on || "";
      const out = {};
      for (const mode of ["off", "all"]) {
        const pub = await L.newPage(browser, { pop: true }), o = out[mode] = {};
        run.watch(pub, "스토어 팝업 " + mode);
        await L.reactCookie(pub, base, mode);
        await L.open(pub, base, "/vod/login"); await pub.waitForTimeout(700);
        o.login = !!(await has(pub));
        await L.open(pub, base, "/vod"); await pub.waitForTimeout(900);
        o.first = await car(pub);
        if (o.first) {
          await pub.waitForTimeout(5400); { const k = (await car(pub)) || {}; o.auto = k.on; o.autoCnt = k.cnt; o.autoGeo = k.geo; } // 아무것도 안 하면 5초 뒤 다음 장 (장 번호 2 / 2 · 띠 자리 그대로)
          await pub.click('#vd-pop-root [data-pcar="prev"]'); await pub.waitForTimeout(600); o.prev = await onOf(pub);
          await pub.click('#vd-pop-root [data-pcar="next"]'); await pub.waitForTimeout(600); o.next = await onOf(pub);
          await pub.keyboard.press("ArrowLeft"); await pub.waitForTimeout(600); { const k = (await car(pub)) || {}; o.key = k.on + ":" + k.cnt + ":" + k.inert; }
          await pub.mouse.move(2, 2); await pub.waitForTimeout(5600); o.stay = await onOf(pub); // 사람이 넘긴 뒤엔 자동 넘김이 멈춰요
          await pub.click("#vd-pop-root .vd-pop-close"); await pub.waitForTimeout(250);
        }
        o.closed = !(await has(pub)) && !(await pub.evaluate(() => document.documentElement.classList.contains("vd-pop-open")));
        await L.open(pub, base, "/vod/c"); await pub.waitForTimeout(700);
        o.sameVisit = !!(await has(pub));
        await pub.evaluate(() => sessionStorage.removeItem("dc_pop_x")); await pub.reload(); await L.ready(pub); await pub.waitForTimeout(900);
        o.again = !!(await has(pub));
        if (o.again) { await pub.keyboard.press("Escape"); await pub.waitForTimeout(250); }
        o.esc = o.again && !(await has(pub));
        await pub.evaluate(() => sessionStorage.removeItem("dc_pop_x")); await pub.reload(); await L.ready(pub); await pub.waitForTimeout(900);
        if (await has(pub)) { await pub.click("#vd-pop-root .vd-pop-today"); await pub.waitForTimeout(250); }
        o.until = await pub.evaluate(() => localStorage.getItem("dc_pop_until") || "");
        await pub.evaluate(() => sessionStorage.removeItem("dc_pop_x")); await pub.reload(); await L.ready(pub); await pub.waitForTimeout(900);
        o.todayOff = !(await has(pub));
        // ‘지금 바로 지원하기’ → 팝업이 닫히고(이번 방문) 지원서 화면으로
        await pub.evaluate(() => { localStorage.removeItem("dc_pop_until"); sessionStorage.removeItem("dc_pop_x"); });
        await L.open(pub, base, "/vod"); await pub.waitForTimeout(900);
        if (await car(pub)) { await pub.click('#vd-pop-root .vd-pcar-sl[data-k="rc"] .vd-prc-cta'); await pub.waitForTimeout(1500); }
        o.cta = await pub.evaluate(() => ({ url: /\/vod\/recruit/.test(location.pathname + location.hash), form: !!document.querySelector(".pt.pt-gf.rc form[data-rc-form] #rc-name"), pop: !!document.querySelector("#vd-pop-root .vd-pop"), lock: document.documentElement.classList.contains("vd-pop-open"), x: sessionStorage.getItem("dc_pop_x") }));
        await pub.context().close();
      }
      // D-day 는 오늘(한국 날짜) 기준이라 날마다 달라요 → ‘D-숫자 · D-DAY · OPEN’ 중 하나면 돼요 (런칭 날이 지나면 제목도 ‘정식 런칭했어요’)
      const geoOk = (g) => !!g && g.gap === 0 && g.barW === 0 && g.mid >= 0 && g.mid <= 1 && g.inView;
      const ok9 = (o) => { const f = o && o.first; return !!f && !o.login && f.ks === "rc,ln" && f.on === "rc" && f.nav === 2 && f.cnt === "1/2" && !f.dotsRow && f.inert &&
        geoOk(f.geo) && geoOk(o.autoGeo) && o.autoGeo.bt === f.geo.bt && o.autoGeo.h === f.geo.h && o.autoCnt === "2/2" &&
        /^2027 ?강사 공개 모집$/.test(f.rcT) && /^지금 바로 지원하기/.test(f.rcBtn) && f.rcHref === "#/vod/recruit" && !f.claim &&
        (/1월 1일 \(금\)/.test(f.t) || /정식 런칭했어요/.test(f.t)) && !/토스|PG 심사/.test(f.t + f.b) && !f.img && f.cal === "1월1금요일" && /^(D-\d+|D-DAY|OPEN)$/.test(f.dd) &&
        f.lock && f.today === "오늘 하루 보지 않기" && f.close === "닫기" && o.auto === "ln" && o.prev === "rc" && o.next === "ln" && o.key === "rc:1/2:true" && o.stay === "rc" &&
        o.closed && !o.sameVisit && o.again && o.esc && /^\d{4}-\d{2}-\d{2}$/.test(o.until) && o.until < "9999" && o.todayOff &&
        !!o.cta && o.cta.url && o.cta.form && !o.cta.pop && !o.cta.lock && o.cta.x === "1"; };
      await run.check(ok9(out.off) && ok9(out.all),
        "스토어 팝업 = 좌우로 넘기는 슬라이드: 1장 ‘2027 강사 공개 모집’(수상 · 인증 · 다른 회사 이름 없음) · 2장 ‘1월 1일 (금) 정식 런칭’ 런칭 티켓(달력 · D-day · 토스 심사 안내 · 토스 그림 없음) · 5초 뒤 다음 장 · ‹ · › · ← 키로 넘김(안 보이는 장은 inert) · 장 번호 1 / 2 → 2 / 2 · 아래 점 줄 없음 · 띠가 카드 바로 밑(틈 0 · 같은 폭) · 두 장 높이 같아 띠가 안 움직임 · 화살표 = 카드 세로 가운데 · 사람이 넘기면 자동 넘김 멈춤 · ‘닫기’ = 이번 방문 동안 안 뜸 · Esc 로 닫힘 · ‘오늘 하루 보지 않기’ = 오늘 하루 안 뜸 · ‘지금 바로 지원하기’ → 지원서 화면(팝업은 이번 방문 동안 닫힘) · 로그인 화면엔 안 뜸 (예전 화면 = React)", out);
      // 9-1) 휴대폰(412px) 팝업 모양 (2026-12-29 대표님 휴대폰 사진): ‹ › 는 카드 왼쪽 · 오른쪽 가장자리 세로 가운데(반쯤 걸침 · 화면 안) · 아래 화살표 · 점 줄 없음 ·
      //      ‘오늘 하루 보지 않기 | 닫기’ 띠가 카드 바로 밑(틈 0) · 2장으로 넘겨도 카드 높이 · 띠 자리 그대로 (예전 화면 = React)
      const mo = {};
      for (const mode of ["off", "all"]) {
        const pg = await L.newPage(browser, { pop: true, viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true });
        run.watch(pg, "휴대폰 스토어 팝업 " + mode);
        await L.reactCookie(pg, base, mode);
        await L.open(pg, base, "/vod"); await pg.waitForTimeout(900);
        const a = await car(pg);
        if (a) { await pg.click('#vd-pop-root [data-pcar="next"]'); await pg.waitForTimeout(700); }
        const b = a ? await car(pg) : null;
        mo[mode] = { a: a && { on: a.on, cnt: a.cnt, dotsRow: a.dotsRow, geo: a.geo }, b: b && { on: b.on, cnt: b.cnt, geo: b.geo } };
        await pg.context().close();
      }
      const okMo = (m) => !!m && !!m.a && !!m.b && m.a.on === "rc" && m.b.on === "ln" && m.a.cnt === "1/2" && m.b.cnt === "2/2" && !m.a.dotsRow &&
        [m.a.geo, m.b.geo].every((g) => geoOk(g) && Math.abs(g.pvX) <= 1 && Math.abs(g.nxX) <= 1) && m.a.geo.bt === m.b.geo.bt && m.a.geo.h === m.b.geo.h;
      await run.check(okMo(mo.off) && okMo(mo.all),
        "휴대폰(412px) 스토어 팝업: ‹ › 가 카드 왼쪽 · 오른쪽 가장자리 세로 가운데(반쯤 걸침 · 화면 안) · 아래 화살표 · 점 줄 없음 · ‘오늘 하루 보지 않기 | 닫기’ 띠가 카드 바로 밑(틈 0 · 같은 폭) · 2장으로 넘겨도 카드 높이 · 띠 자리 그대로 · 장 번호 1 / 2 → 2 / 2 (예전 화면 = React)", mo);
      // 마스터 스위치: 장마다 끄고 켜요 — 런칭 티켓 끔 → 강사 모집 한 장(화살표 · 장 번호 없음) → 강사 모집도 뺌 → 안 뜸 → 런칭 티켓 켬 → 런칭 티켓만 → 강사 모집 넣음 → 두 장 · 카운트다운 배너 끔 → 첫 화면에 없음 → 켬 → 있음
      const sw = async (act) => {
        await L.open(adm, base, "/center/master/vod-display"); await adm.waitForTimeout(500);
        const sel = '.vda-pop [data-action="' + act + '"]', b = await adm.$(sel), before = b ? await b.getAttribute("aria-checked") : "";
        if (b) await b.click();
        await adm.waitForTimeout(400); await L.flushed(adm); await L.sleep(1800);
        const after = await adm.$eval(sel, (x) => x.getAttribute("aria-checked")).catch(() => "");
        const pub = await L.newPage(browser, { pop: true }); run.watch(pub, "스토어 팝업 스위치 " + act);
        await L.open(pub, base, "/vod"); await pub.waitForTimeout(900);
        const c = await car(pub), cd = await pub.evaluate(() => ({ has: !!document.querySelector(".vd-hero .vd-slide.vd-cdsl"), want: !!(window.VOD && window.VOD.cdBanner && window.VOD.cdBanner()) }));
        await pub.context().close();
        return { before, after, ks: c ? c.ks : "", nav: c ? c.nav : -1, cnt: c ? c.cnt : "?", cd };
      };
      const s1 = await sw("vda-pop-on"), s2 = await sw("vda-pop-rc"), s3 = await sw("vda-pop-on"), s4 = await sw("vda-pop-rc"), c1 = await sw("vda-pop-cd"), c2 = await sw("vda-pop-cd");
      await run.check(s1.before === "true" && s1.after === "false" && s1.ks === "rc" && s1.nav === 0 && s1.cnt === "" && s2.before === "true" && s2.after === "false" && s2.ks === "" &&
        s3.after === "true" && s3.ks === "ln" && s4.after === "true" && s4.ks === "rc,ln" && s4.nav === 2 &&
        c1.before === "true" && c1.after === "false" && !c1.cd.has && !c1.cd.want && c2.after === "true" && c2.cd.has === c2.cd.want && s1.cd.has === s1.cd.want,
        "마스터 › VOD 전시 · 쿠폰 · 설정 › ‘스토어 팝업’: 장마다 스위치 — 런칭 티켓을 끄면 강사 모집 한 장만(화살표 · 장 번호 없음) · 둘 다 끄면 안 뜸 · 런칭 티켓만 · 다시 두 장 · ‘정식 오픈 카운트다운’ 스위치를 끄면 첫 화면 맨 앞 배너가 빠지고 켜면 다시 (오픈 14일 뒤엔 저절로 빠짐)", { s1, s2, s3, s4, c1, c2 }, adm);
      // 9-2) 두잉고 첫 런칭 팝업 (2026-11-30 · 스토어 팝업과 같은 모양 · 기본 켜짐): /doinggo 에 뜨고 · ‘오늘 하루 안보기’ = 오늘 하루 안 뜸 ·
      //      스토어(/vod)엔 안 뜸 · 마스터 ‘두잉고 팝업’ 스위치를 끄면 안 뜨고 다시 켜면 떠요
      const dg = {};
      {
        const pub = await L.newPage(browser, { pop: true }); run.watch(pub, "두잉고 팝업");
        await L.open(pub, base, "/vod"); await pub.waitForTimeout(900);
        dg.store = await pub.evaluate(() => !!document.querySelector("#vd-pop-root .vd-pop-dg"));
        await pub.evaluate(() => sessionStorage.setItem("dc_pop_x", "1"));
        await L.open(pub, base, "/doinggo"); await pub.waitForTimeout(900);
        dg.first = await has(pub); dg.dgCls = await pub.evaluate(() => !!document.querySelector("#vd-pop-root .vd-pop-dg"));
        if (dg.first) { await pub.click("#vd-pop-root .vd-pop-x"); await pub.waitForTimeout(250); }
        dg.closed = !(await has(pub));
        await pub.reload(); await L.ready(pub); await pub.waitForTimeout(900);
        dg.sameVisit = !!(await has(pub));
        await pub.evaluate(() => sessionStorage.removeItem("dg_pop_x")); await pub.reload(); await L.ready(pub); await pub.waitForTimeout(900);
        if (await has(pub)) { await pub.click("#vd-pop-root .vd-pop-today"); await pub.waitForTimeout(250); }
        dg.until = await pub.evaluate(() => localStorage.getItem("dg_pop_until") || "");
        await pub.evaluate(() => sessionStorage.removeItem("dg_pop_x")); await pub.reload(); await L.ready(pub); await pub.waitForTimeout(900);
        dg.todayOff = !(await has(pub));
        await pub.context().close();
      }
      await run.check(!dg.store && !!dg.first && /첫 런칭/.test(dg.first.t) && dg.first.today && dg.first.lock && dg.dgCls && dg.closed && !dg.sameVisit && /^\d{4}-\d{2}-\d{2}$/.test(dg.until) && dg.until < "9999" && dg.todayOff,
        "두잉고 팝업: /doinggo 에 ‘두잉고가 첫 런칭했습니다!’ (오늘 하루 안보기) · X = 이번 방문 동안 안 뜸 · ‘오늘 하루 안보기’ = 오늘 하루 안 뜸 · 스토어엔 안 뜸", dg);
      const dsw = async () => {
        await L.open(adm, base, "/center/master/vod-display"); await adm.waitForTimeout(500);
        const b = await adm.$('.vda-dgpop [data-action="vda-dgpop-on"]'), before = b ? await b.getAttribute("aria-checked") : "";
        if (b) await b.click();
        await adm.waitForTimeout(400); await L.flushed(adm); await L.sleep(1800);
        const after = await adm.$eval('.vda-dgpop [data-action="vda-dgpop-on"]', (x) => x.getAttribute("aria-checked")).catch(() => "");
        const pub = await L.newPage(browser, { pop: true }); run.watch(pub, "두잉고 팝업 스위치");
        await L.open(pub, base, "/doinggo"); await pub.waitForTimeout(900);
        const shown = !!(await pub.$("#vd-pop-root .vd-pop-dg")); await pub.context().close();
        return { before, after, shown };
      };
      const d1 = await dsw(), d2 = await dsw();
      await run.check(d1.before === "true" && d1.after === "false" && !d1.shown && d2.after === "true" && d2.shown,
        "마스터 › VOD 전시 · 쿠폰 · 설정 › ‘두잉고 팝업’ 스위치: 끄면 /doinggo 에 안 뜨고 다시 켜면 떠요", { d1, d2 }, adm);
    }
    // 10) 회원 탈퇴 (2026-11-24 · 카카오로 1초 가입한 회원도 스스로): 회원 정보 수정 아래 ‘회원 탈퇴’ → 탈퇴 화면(남는 것 · 지워지는 것) →
    //     동의 없이 → 빨간 안내 · 비밀번호 틀림 → 서버 안내 · 맞으면 탈퇴 → 로그아웃 · 스토어 첫 화면 · 같은 이메일로 다시 로그인 안 됨 → 마스터 회원 목록에 ‘탈퇴 · 이유’ (예전 화면 = React)
    {
      const out = {};
      for (const mode of ["off", "all"]) {
        const pg = await L.newPage(browser), o = out[mode] = {};
        run.watch(pg, "회원 탈퇴 " + mode);
        const em = "wd-" + mode + "-" + Date.now().toString(36) + "@example.com", pw = "wdtest1234";
        await L.fresh(pg, base);
        await L.reactCookie(pg, base, mode);
        await L.open(pg, base, "/vod/login"); // fresh 는 빈 화면(about:blank)으로 끝나요 — 사이트 주소에서 가입 요청
        o.su =await pg.evaluate(([em, pw]) => fetch("/api/vod-auth", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "signup", email: em, pw, pw2: pw, name: "탈퇴시험", phone: "010-2222-3333", agree: true }) }).then((r) => r.json()).then((j) => !!j.ok), [em, pw]);
        await L.open(pg, base, "/vod/my/account"); await pg.waitForTimeout(500);
        o.react = await pg.evaluate(() => !!window.DC_REACT_PAGE);
        o.link = !!(await pg.$('.vd-acct-foot a.vd-wd-lnk[href="#/vod/my/withdraw"]'));
        o.menu = !!(await pg.$('.vd-my-nav a[href="#/vod/my/withdraw"]'));
        if (o.link) { await pg.click(".vd-acct-foot a.vd-wd-lnk"); await pg.waitForTimeout(500); }
        o.page = await pg.evaluate(() => ({ path: location.pathname, items: document.querySelectorAll(".vd-wd-list li").length, why: document.querySelectorAll('form[data-vd-wd] select[name="why"] option').length, pw: !!document.querySelector('form[data-vd-wd] input[name="pw"]'), btn: !!document.querySelector("form[data-vd-wd] .vd-btn-danger") }));
        await pg.click("form[data-vd-wd] .vd-btn-danger"); await pg.waitForTimeout(300);
        o.noAgree = await L.text(pg, "#vd-wd-err");
        await pg.check('form[data-vd-wd] input[name="ok"]');
        await pg.fill('form[data-vd-wd] input[name="pw"]', "wrongpass99");
        await pg.click("form[data-vd-wd] .vd-btn-danger"); await pg.waitForTimeout(1200);
        o.badPw = await L.text(pg, "#vd-wd-err");
        await pg.selectOption('form[data-vd-wd] select[name="why"]', "원하는 강의가 없어요");
        await pg.fill('form[data-vd-wd] input[name="pw"]', pw);
        await pg.click("form[data-vd-wd] .vd-btn-danger");
        await pg.waitForFunction(() => location.pathname === "/vod" || location.pathname === "/", null, { timeout: 10000 }).catch(() => {});
        await pg.waitForTimeout(600);
        o.after = { path: await pg.evaluate(() => location.pathname), toast: await L.toasts(pg), me: !!(((await FL.serverMe(pg)) || {}).vod) };
        o.relogin = await pg.evaluate(([em, pw]) => fetch("/api/vod-auth", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "login", email: em, pw }) }).then((r) => r.json()).then((j) => !!j.ok), [em, pw]);
        o.em = em;
        await pg.context().close();
      }
      const ok10 = (o, react) => o.su && o.react === react && o.link && o.menu && o.page.path === "/vod/my/withdraw" && o.page.items >= 4 && o.page.why === 7 && o.page.pw && o.page.btn &&
        /동의/.test(o.noAgree || "") && /비밀번호/.test(o.badPw || "") && /^\/(vod)?$/.test(o.after.path) && /탈퇴했어요/.test(o.after.toast) && !o.after.me && !o.relogin;
      await run.check(ok10(out.off, false) && ok10(out.all, process.env.E2E_SERVER === "next"),
        "회원 탈퇴: 회원 정보 수정 아래 · 계정 메뉴의 ‘회원 탈퇴’ → 탈퇴 화면(남는 것 · 지워지는 것 · 이유 · 비밀번호) → 동의 · 비밀번호 확인 → 탈퇴 · 로그아웃 · 다시 로그인 안 됨 (예전 화면 = React)", out);
      // 마스터 › 후기 · 다짐 · 문의 › 회원 간단 목록: 탈퇴 표시 · 떠난 이유 · 이용 중지 버튼 없음
      await L.open(adm, base, "/center/master/vod-members"); await adm.waitForTimeout(500);
      const mt = await adm.$('[data-action="vda-mt"][data-k="members"]'); if (mt) { await mt.click(); await adm.waitForTimeout(400); }
      const rows = await adm.$$eval(".vda-table tbody tr", (trs) => trs.map((tr) => ({ t: tr.textContent.replace(/\s+/g, " "), block: !!tr.querySelector('[data-action="vda-block"]') }))).catch(() => []);
      const wdRows = rows.filter((r) => /탈퇴 회원/.test(r.t) && /원하는 강의가 없어요/.test(r.t));
      await run.check(wdRows.length >= 2 && wdRows.every((r) => /탈퇴/.test(r.t) && !r.block), "마스터 회원 간단 목록: 탈퇴한 회원은 ‘탈퇴 · 떠난 이유’ · 이용 중지 버튼 없음 (이름 · 연락처는 지워짐)", { n: rows.length, wd: wdRows.length }, adm);
    }
    await mem.context().close(); await adm.context().close();
  }
};
