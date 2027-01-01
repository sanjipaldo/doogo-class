/* 두고클래스 가격 계산 공용 모듈 (Next.js 전환 2단계 · 2026-11) — 화면(vod.js)과 서버(api/_lib/vodprice.js)가 같은 규칙을 써요.
 * 예전에는 화면과 서버에 같은 계산이 두 벌 있었어요. 이제 규칙은 여기 하나, 쓰는 쪽은 ‘지금 값’만 넘겨줘요.
 *   make(ctx) → 계산 함수들. ctx 는 부를 때마다 읽는 함수예요 (값이 바뀌면 다음 계산부터 바로 반영):
 *     products() · settings() · biz()   상품 목록 · 판매 설정 · 판매 영역 (화면: 스토어 데이터 · 서버: 결제 가격표 vcat)
 *     now() · today()                   지금 시각(ms) · 오늘 "YYYY-MM-DD"
 *     time(s) · dayOf(ms) · addDays(d, n) · endOfDay(d)   시각 읽기 · 날짜 계산 (화면 · 서버 모두 한국 시간 — 아래 KST · 2026-11-05)
 *     dgOpen(p)                         두잉고 VOD 강의실이 열린 강의인지 (화면: 강사 확인 · 서버: 가격표의 dg 칸)
 *     sold(p, 키)  (없어도 돼요)        얼리버드 단계로 팔린 수 — 선착순 수량 단계 (화면: 결제 완료 수 vstat.tier · 서버 결제: 결제 대기까지)
 *  · 브라우저: <script src="shared/price.js"> → window.DCS.price · Node: require("./shared/price") */
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else (root.DCS = root.DCS || {}).price = make();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const TYPES = { vod: 1, ebook: 1, book: 1, live: 1, offline: 1 };
  /** 판매 영역 기본값: 지금은 VOD · 전자책 중심 */
  const BIZ_DEF = { ebook: true, live: false, free: false, flive: false };
  /** 수강권: 6개월(180일) · 12개월(365일 · 판매가 × 1.1) — [일, 이름, 배수, 개월] (예전 3년 수강권은 팔지 않아요) */
  const PLAN_DAYS = [[180, "6개월", 1, 6], [365, "12개월", 1.1, 12]];
  const PLAN_OLD = { 1095: "3년" };
  /** 얼리버드 단계 (2026-12-29 대표님 요청 · 2027-01-02 두 단계만): [키, 이름] — 마감이 빠른 단계부터 슈퍼 얼리버드 → 얼리버드 → 정상가(판매가)
   *  상품 칸 tiers: { super: { price, pp, end }, early: { price, pp, end } } · end = 마지막 날 "YYYY-MM-DD" (한국 시간 그날 밤 12시까지) · 비우면 그 단계 없음 (한 단계만 써도 돼요)
   *  price = 판매가 자리 가격(VOD는 6개월 수강권 가격) · pp = 수강권마다 정한 단계 가격 { "365": 12개월 가격 } (2027-01-02 · 비우면 판매가와 같은 비율로 내려요)
   *  2027-01-02 대표님 요청으로 하이퍼 얼리버드는 뺐어요 — 예전 하이퍼 단계로 팔린 주문(tk "hyper")은 그 자리를 이어받은 단계의 was 로 같이 세요 (아래 TIER_OLD) */
  const TIERS = [["super", "슈퍼 얼리버드"], ["early", "얼리버드"]];
  /** 예전 단계 키 (주문 tk · 판매 수 vstat.tier 에만 남아요) — 단계 칸 was 에 적으면 그 키로 팔린 수도 그 단계 판매 수로 세요 */
  const TIER_OLD = ["hyper"];
  /* 선착순 수량 (2027-01-01 대표님 요청 · 와디즈처럼): 단계마다 qty(선착순 N명) — 마지막 날(end) 대신 · 또는 함께 (둘 다 있으면 먼저 닿는 쪽에서 끝나요)
   *  ext = 다른 곳(와디즈 · 현장 결제 등)에서 그 단계로 실제로 판 수량 — 남은 자리에서 빼요 · extWhy = 어디서 팔았는지 (마스터만 봐요)
   *  팔린 수는 make(ctx) 의 ctx.sold(p, 키) — 화면: 결제 완료 수(vstat.tier) · 서버 결제: 결제 완료 · 입금 대기 · 15분 안의 결제 대기 */
  const QTY_MAX = 100000;
  /** 수량 칸 → 1 ~ 100,000 정수 | 0 (비었거나 이상하면) */
  const qtyN = (v) => { const n = Math.floor(Number(v)); return n >= 1 && n <= QTY_MAX ? n : 0; };
  /** 주문에 남긴 단계 키 (주문 tk · 2027-01-01) | "" — 수량 단계 판매 수를 셀 때 (예전 하이퍼 단계 주문도 그대로 세요 · TIER_OLD) */
  const tierKey = (o) => (o && (TIERS.some((x) => x[0] === o.tk) || TIER_OLD.indexOf(o.tk) >= 0) ? o.tk : "");
  /** 이 상품에 선착순 수량을 적은 단계가 있는지 (서버가 결제 금액을 정하기 전에 판매 수를 세야 하는지) */
  const tierQty = (p) => !!(p && p.tiers && typeof p.tiers === "object" && TIERS.some((x) => qtyN((p.tiers[x[0]] || {}).qty)));
  /** 천 원 단위 반올림 */
  const r1k = (n) => Math.round(n / 1000) * 1000;
  /** 월 가격 (100원 올림) */
  const perMonth = (sale, mo) => Math.ceil(sale / mo / 100) * 100;
  /** 재수강 할인가: 판매가 × (100 − %) — 100원 아래는 버려요 */
  const rbPrice = (sale, pct) => Math.floor(sale * (100 - pct) / 100 / 100) * 100;
  const typeOf = (p) => (p && TYPES[p.type] ? p.type : "vod");
  /** 결제수단 키 (화면 순서) — 상품 종류별로 끌 수 있는 것 (서버 TOSS_METHODS 와 같은 이름 · 결제창형 tp 는 토스 창에서 골라서 여기서 못 꺼요) */
  const PAY_KEYS = ["transfer", "toss", "naver", "kakao", "card", "vbank"];
  /** 상품 종류별로 받지 않는 결제수단 기본값 (2026-12-01 대표님 요청 · 토스: 서비스 기간이 6개월을 넘는 상품은 가상계좌 불가)
   *  2026-12-03 대표님 요청: 토스 가상계좌 심사가 VOD · 웨비나(LIVE) · 무료 강의 같은 강의 판매에는 나오지 않아 → 가상계좌는 **전자책 · 종이책만** (아래 VBANK_ON · 고정)
   *  다른 결제수단은 마스터 설정(settings.payOff)이 있으면 그게 먼저 */
  const PAY_OFF_DEF = { vod: ["vbank"], ebook: [], book: [], live: ["vbank"], offline: ["vbank"] };
  /** 가상계좌를 받는 상품 종류 — 고정 (2026-12-03 대표님 요청 ‘전자책 · 종이책은 무조건 가상계좌 · 다른 상품은 하지 말아 줘’)
   *  마스터 결제수단 설정과 상관없이 전자책 · 종이책은 늘 켜고, VOD · LIVE · 오프라인은 늘 꺼요 (화면 · 서버 prepare 가 같은 payOffSet 을 써요) */
  const VBANK_ON = { ebook: 1, book: 1 };
  const isEvent = (p) => typeOf(p) === "live" || typeOf(p) === "offline";
  const isBook = (p) => typeOf(p) === "book";
  /** 무료 LIVE(0원 LIVE · 설명회) */
  const isFreeEv = (p) => !!p && isEvent(p) && !(Number(p.price) > 0);
  /** 한국 시간 날짜 · 시각 (2026-11-05) — 결제 금액은 서버가 한국 시간으로 정해서, 화면도 같은 한국 날짜로 계산해요
   *  (예전에는 화면이 이 기기 시간대 → 뉴질랜드처럼 한국보다 빠른 곳에서 할인 마감일 밤에 ‘가격이 방금 바뀌었어요’로 결제가 막혔어요) */
  const KST_MS = 9 * 3600e3;
  const kstDay = (ms) => new Date(Number(ms) + KST_MS).toISOString().slice(0, 10);
  const kstAddDays = (d, n) => kstDay(Date.parse(d + "T00:00:00+09:00") + n * 864e5);
  /** "2026-11-17T19:30" 처럼 시간대 없이 적은 시각은 한국 시간으로 읽어요 (시간대가 붙어 있으면 그대로) */
  const kstTime = (s) => { if (!s) return 0; const str = String(s); const t = Date.parse(/([zZ]|[+-]\d\d:?\d\d)$/.test(str) ? str : str + (str.length <= 16 ? ":00" : "") + "+09:00"); return isNaN(t) ? 0 : t; };
  const KST = { day: kstDay, addDays: kstAddDays, time: kstTime, endOfDay: (d) => kstTime(d + "T23:59:59"), today: () => kstDay(Date.now()) };

  function make(ctx) {
    const S = () => ctx.settings() || {};
    const bizOn = (k) => { const b = ctx.biz() || {}; return b[k] != null ? b[k] !== false : BIZ_DEF[k] !== false; };
    const eventTime = (p) => ctx.time(p && p.eventAt) || 0;
    const evEnd = (p) => eventTime(p) + (Number(p.eventMin) || 60) * 6e4;
    /** 무료 LIVE → 이어지는 유료 강의 얼리버드: LIVE 끝 시각 · 얼리버드 마지막 날 · 가격 · 단계(before · eb · done) */
    function funnelOf(f) {
      if (!isFreeEv(f) || !f.next || !eventTime(f)) return null;
      const end = evEnd(f), ebDay = ctx.addDays(ctx.dayOf(end), Math.max(1, Math.min(60, Number(f.ebDays) || 3))), ebEnd = ctx.endOfDay(ebDay), now = ctx.now();
      return { f, next: f.next, end, ebDay, ebEnd, ebPrice: Number(f.ebPrice) || 0, phase: now < end ? "before" : now <= ebEnd ? "eb" : "done" };
    }
    /** 이 유료 강의로 이어지는 무료 LIVE: 얼리버드 중인 회차 → 다가오는 회차 순 */
    function funnelTo(p) {
      if (!p || isFreeEv(p) || !bizOn("flive")) return null;
      const fs = (ctx.products() || []).filter((f) => f.status === "on" && f.next === p.id).map(funnelOf).filter(Boolean);
      return fs.filter((x) => x.phase === "eb").sort((a, b) => b.end - a.end)[0] || fs.filter((x) => x.phase === "before").sort((a, b) => a.end - b.end)[0] || null;
    }
    /** 할인가(마감일 전까지) → 정가 */
    const basePrice = (p) => (p.sale != null && p.sale !== "" && (!p.saleEnd || ctx.today() <= p.saleEnd) ? Number(p.sale) : Number(p.price) || 0);
    /** 이 단계로 팔린 수 (ctx.sold 가 없으면 0) */
    const soldAt = (p, k) => (ctx.sold ? Math.max(0, Math.floor(Number(ctx.sold(p, k)) || 0)) : 0);
    /** 얼리버드 단계 목록 (위 TIERS · 2026-12-29 · 2027-01-01 선착순 수량 · 2027-01-02 두 단계 · 수강권별 가격) — 판매가보다 싼 단계만 · 슈퍼 → 얼리버드 순 · 종이책(도서정가제)은 없음
     *  [{ k, name, price, pp, end, qty, used, left }] — price 는 판매가 자리(VOD는 6개월 수강권) 가격 · pp = 수강권마다 정한 단계 가격 { 365: 12개월 } (VOD만 · 없으면 plansAt 이 같은 비율로 내려요)
     *   · 단계마다 마지막 날(end) · 선착순 수량(qty) 중 하나는 있어야 해요 · used = 팔린 수(예전 키 was 로 팔린 수 포함) + 다른 곳에서 판 수 · left = 남은 자리 (수량이 없으면 null)
     *  단계끼리 순서가 어긋나면(뒤 단계가 더 싸거나 같음 · 마지막 날이 같거나 더 빠름) 앞 단계는 빼요 — 마스터 저장이 먼저 막지만, 서버 · 화면이 이상한 값으로 계산하지 않게 */
    function tiersOf(p) {
      const t = p && p.tiers; if (!t || typeof t !== "object" || isBook(p)) return [];
      const reg = basePrice(p); if (!(reg > 0)) return [];
      const vod = typeOf(p) === "vod";
      const rs = TIERS.map((x) => {
        const v = t[x[0]] || {}, price = Math.round(Number(v.price)) || 0, end = String(v.end || ""), qty = qtyN(v.qty);
        if (!(price > 0 && price < reg) || (end && !/^\d{4}-\d\d-\d\d$/.test(end)) || (!end && !qty)) return null;
        const was = TIER_OLD.indexOf(v.was) >= 0 ? v.was : "", used = qty ? soldAt(p, x[0]) + (was ? soldAt(p, was) : 0) + qtyN(v.ext) : 0;
        const pp = {}; if (vod && v.pp && typeof v.pp === "object") PLAN_DAYS.forEach((y) => { const n = Math.round(Number(v.pp[y[0]])) || 0; if (n > 0) pp[y[0]] = n; });
        return { k: x[0], name: x[1], price, pp, end, qty, used, left: qty ? Math.max(0, qty - used) : null };
      }).filter(Boolean);
      //  앞 단계가 뒤 단계보다 늦게 끝날 수 있으면 빼요: 더 비싸거나(수강권별 가격도) · 마지막 날이 같거나 늦거나 · 날짜 없이 수량으로만 끝나는데 뒤 단계엔 마지막 날이 있거나 (마스터 저장 확인과 같은 규칙)
      return rs.filter((r, i) => !rs.slice(i + 1).some((n) => n.price <= r.price || PLAN_DAYS.some((y) => r.pp[y[0]] > 0 && n.pp[y[0]] > 0 && n.pp[y[0]] <= r.pp[y[0]]) || (!!r.end && !!n.end && n.end <= r.end) || (!r.end && !!n.end)));
    }
    /** 이 단계가 지금 열려 있는지 — 마지막 날(한국 날짜)이 지나지 않았고 · 선착순 자리가 남았어요 */
    const tierOpen = (r) => !!r && (!r.end || ctx.today() <= r.end) && (!r.qty || r.used < r.qty);
    /** 지금 단계 — 열려 있는 첫 단계 | null */
    const tierOf = (p) => tiersOf(p).find(tierOpen) || null;
    /** 얼리버드 단계까지 반영한 판매가 */
    const tierBase = (p) => { const t = tierOf(p); return t ? t.price : basePrice(p); };
    function ebOf(p) { const fn = funnelTo(p); return fn && fn.phase === "eb" && fn.ebPrice > 0 && fn.ebPrice < tierBase(p) ? Object.assign({ price: fn.ebPrice }, fn) : null; }
    /** 지금 가격의 근거 { base, t } — 무료 LIVE 얼리버드 가격 → 얼리버드 단계(t) → 판매가 (t 는 수강권별 단계 가격을 쓸 때) */
    function curOf(p) { const e = ebOf(p); if (e) return { base: e.price, t: null }; const t = tierOf(p); return t ? { base: t.price, t } : { base: basePrice(p), t: null }; }
    /** 지금 파는 가격 (얼리버드 단계 · 무료 LIVE 얼리버드 중이면 그 가격) */
    const priceOf = (p) => curOf(p).base;
    /** 수강권 목록을 판매가 자리 가격 base 로 계산 — 클래스마다 정한 가격, 비우면 6개월 = 판매가 · 12개월 = × 1.1 (천 원 단위)
     *  얼리버드면 정한 가격도 같은 비율(base ÷ 판매가)로 내려요 · reg = 얼리버드가 아닐 때 가격 (결제 화면 ‘얼리버드 혜택’ · 상세 단계 표)
     *  정가(줄긋기) = 수강권마다 정한 정가(plans[d].list · 2027-01-01 부알남 6개월 590,000 → 390,000 · 12개월 790,000 → 490,000), 비우면 클래스 정가 × 배수
     *  2027-01-02 (6개월 · 12개월 실제 가격으로 보여 주기): 판매가 자리와 같은 수강권(6개월 · 배수 1 · 따로 정한 가격이 없거나 판매가와 같음)은 반올림 없이
     *   판매가 · 정가 · 단계 가격 그대로 (마스터가 6개월 수강권 칸에 적은 금액 = 판매가 · 정가) · t = 얼리버드 단계: 수강권별 단계 가격(t.pp)이 그 수강권 정상가보다 낮으면 그 가격 그대로 */
    function plansAt(p, base, t) {
      const cfg = p.plans || {}, reg0 = basePrice(p), list0 = Number(p.price) || reg0, er = reg0 > 0 ? base / reg0 : 1, pp = (t && t.pp) || {};
      return PLAN_DAYS.map((x) => {
        const c = cfg[x[0]] || {}; if (c.on === false) return null;
        const own = c.price != null && c.price !== "", one = x[2] === 1 && (!own || Number(c.price) === reg0), tp = Math.round(Number(pp[x[0]])) || 0;
        const reg = own ? Number(c.price) : one ? reg0 : r1k(reg0 * x[2]);
        const sale = base === reg0 ? reg : tp > 0 && tp < reg ? tp : one ? base : own ? r1k(Number(c.price) * er) : r1k(base * x[2]);
        const lc = Number(c.list) > 0 ? Number(c.list) : 0;
        return { d: x[0], label: x[1], mo: x[3], sale, reg, list: Math.max(reg, lc || (x[2] === 1 ? list0 : r1k(list0 * x[2]))), day: Math.round(sale / x[0]), month: perMonth(sale, x[3]) };
      }).filter(Boolean);
    }
    /** VOD 유료 강의의 수강권 목록 (지금 가격 · 얼리버드 단계면 단계의 수강권별 가격) */
    const plansOf = (p) => { if (!p || typeOf(p) !== "vod") return []; const c = curOf(p); return c.base === 0 ? [] : plansAt(p, c.base, c.t); };
    /** 상세 얼리버드 표 (2026-12-29 · 2027-01-01 격차 상세처럼 · 2027-01-02 수강권마다 실제 가격): 단계마다 { k, name, end, qty, left, price, off, ps, on(지금), past(끝남 · 매진) } + 마지막 정상가 줄 { k: "reg", from(시작 날), off: 0 }
     *  ps = 그 단계의 수강권별 가격 [{ d, label, mo, sale, list, month }] (VOD만 · 6개월 · 12개월 실제 가격 + 월 금액) · price = 12개월(없으면 첫) 수강권 가격(VOD 아니면 판매가 자리) · off = 정상가보다 싼 만큼
     *  정상가 시작 날은 마지막 단계가 날짜로만 끝날 때만 (수량이 있으면 언제 끝날지 몰라서 "") */
    function tierRows(p) {
      const ts = tiersOf(p), cur = ts.find(tierOpen); if (!cur || p.status === "hidden") return []; // 얼리버드가 모두 끝나면 표도 없어요
      const vod = typeOf(p) === "vod", psAt = (base, t) => (vod ? plansAt(p, base, t) : []), main = (ps, base) => { const y = ps.find((x) => x.d === 365) || ps[0]; return y ? y.sale : base; };
      const rps = psAt(basePrice(p), null), reg = main(rps, basePrice(p)), last = ts[ts.length - 1];
      return ts.map((t) => { const ps = psAt(t.price, t), pr = main(ps, t.price); return { k: t.k, name: t.name, end: t.end, qty: t.qty, left: t.left, price: pr, off: Math.max(0, reg - pr), ps, on: t === cur, past: !tierOpen(t) }; })
        .concat([{ k: "reg", name: "정상가", from: last.end && !last.qty ? ctx.addDays(last.end, 1) : "", price: reg, off: 0, ps: rps, on: false, past: false }]);
    }
    /** 얼리버드 요약 (2027-01-01 · 격차 상세 ‘1년 수강 최대 혜택 · ○월 ○일부터 혜택이 ○원 줄어요’): 지금 단계가 없으면 null
     *  { cur, next, off(지금 혜택), drop(지금 단계가 끝나면 줄어드는 혜택), from(다음 단계 시작 날 · 수량으로만 끝나면 ""), end(지금 단계 마지막 날 | ""), plan(기준 수강권 이름 | "") }
     *  선착순 수량은 cur.qty · cur.left (남은 자리) */
    function tierSum(p) {
      const rs = tierRows(p), i = rs.findIndex((r) => r.on); if (i < 0) return null;
      const cur = rs[i], next = rs.slice(i + 1).find((r) => !r.past), y = typeOf(p) === "vod" ? (plansAt(p, basePrice(p)).find((x) => x.d === 365) || plansAt(p, basePrice(p))[0]) : null;
      return { cur, next, off: cur.off, drop: Math.max(0, cur.off - next.off), from: cur.end ? ctx.addDays(cur.end, 1) : "", end: cur.end, plan: y ? y.label : "" };
    }
    const defPlan = (p) => { const ps = plansOf(p); return ps.find((x) => x.d === 365) || ps[0] || null; };
    const planOf = (p, d) => plansOf(p).find((x) => x.d === Number(d)) || defPlan(p);
    const y365 = (p) => plansOf(p).find((x) => x.d === 365) || null;
    /** 1:1 코칭권 (횟수 · 사용 기간 · 가격) — 두잉고 VOD 강의실이 열린 유료 VOD 강의만 */
    function coachOf(p) {
      if (!p || typeOf(p) !== "vod" || priceOf(p) === 0 || !ctx.dgOpen(p)) return null;
      const c = p.coach || {}, d = S().coach || {};
      if (c.on === false) return null;
      const n = Number(c.n) || Number(d.n) || 5, days = Number(c.days) || Number(d.days) || 180, price = c.price != null && c.price !== "" ? Number(c.price) : Number(d.price) || 150000;
      return { n, days, price, per: Math.round(price / n / 100) * 100 };
    }
    /** 강사님과 TEA TIME (시간 · 가격) — Zoom(온라인 화상)으로만 */
    function teaOf(p) {
      if (!p || typeOf(p) !== "vod" || priceOf(p) === 0 || !ctx.dgOpen(p)) return null;
      const t = p.tea || {}, d = S().tea || {};
      if (t.on === false) return null;
      return { min: Number(t.min) || Number(d.min) || 60, price: t.price != null && t.price !== "" ? Number(t.price) : Number(d.price) || 99000, mode: "online" };
    }
    const extendPct = () => { const n = Number(S().extendPct); return n > 0 && n <= 100 ? n : 50; };
    /** 상품 종류별 결제수단 끄기 { vod: ["vbank"], ebook: [], … } — 마스터 ‘VOD 전시 · 쿠폰 · 설정 › 결제수단’ (비우면 PAY_OFF_DEF) */
    function payOffSet() {
      const o = S().payOff, r = {};
      Object.keys(TYPES).forEach((t) => { const a = o && typeof o === "object" && Array.isArray(o[t]) ? o[t] : PAY_OFF_DEF[t] || []; r[t] = PAY_KEYS.filter((k) => (k === "vbank" ? !VBANK_ON[t] : a.indexOf(k) >= 0)); }); // 가상계좌는 고정(VBANK_ON)
      return r;
    }
    /** 이 상품에서 받지 않는 결제수단 (화면 결제 목록 · 서버 prepare 가 같이 써요) */
    const payOff = (p) => payOffSet()[typeOf(p)] || [];
    /** 예전 1년 연장권 가격 (이제 팔지 않아요 — 예전 주문 계산용) */
    function extendOf(p) { const y = y365(p) || defPlan(p); return y ? { d: 365, sale: r1k(y.sale * extendPct() / 100), list: y.sale } : null; }
    /** 재수강 할인 설정 { on, pct } — 마스터 설정 settings.rebuy, 비우면 켜짐 · 40% */
    const rebuySet = () => { const r = S().rebuy || {}, n = Number(r.pct); return { on: r.on !== false, pct: n > 0 && n < 100 ? n : 40 }; };
    /** 재수강 할인 % (꺼져 있으면 0) */
    const rebuyPct = () => { const r = rebuySet(); return r.on ? r.pct : 0; };
    /** 종이책 배송비 (주문마다 한 번) */
    const shipOf = (p) => (isBook(p) ? Math.max(0, Math.round(Number(p.shipFee) || 0)) : 0);
    /** 종이책 쿠폰 한도 (2026-11-10 · 도서정가제): 판매가 할인과 쿠폰을 합쳐 정가의 10%까지 — amount = 판매가 × 권수 */
    function bookCap(p, amount) {
      const unit = priceOf(p), q = unit > 0 ? Math.max(1, Math.round(amount / unit)) : 1, list = Math.max(Number(p.price) || 0, unit) * q;
      return Math.max(0, amount - Math.ceil(list * 0.9 / 10) * 10);
    }
    /** 쿠폰 할인 금액 — 한 강의 전용 쿠폰(pid · 다짐 쿠폰)은 그 강의에만
     *  종이책은 도서정가제로 ‘종이책’을 쓸 수 있는 상품으로 고른 책 전용 쿠폰(예: 첫 책 1,000원 할인)만 · 정가의 10%까지 (2026-11-10) */
    function couponOff(c, p, amount) {
      if (!c || amount <= 0) return 0;
      if (isBook(p) && (c.types || []).indexOf("book") < 0) return 0;
      if (c.pid && (!p || p.id !== c.pid)) return 0;
      if ((c.types || []).length && c.types.indexOf(typeOf(p)) < 0) return 0;
      if (c.min && amount < c.min) return 0;
      const off = c.kind === "pct" ? Math.floor(amount * c.value / 100 / 10) * 10 : Number(c.value) || 0;
      const v = Math.min(amount, c.kind === "pct" && c.max ? Math.min(off, c.max) : off);
      return isBook(p) ? Math.min(v, bookCap(p, amount)) : v;
    }
    return { bizOn, evEnd, funnelOf, funnelTo, basePrice, tiersOf, tierOpen, tierOf, tierBase, tierRows, tierSum, ebOf, curOf, priceOf, plansAt, plansOf, defPlan, planOf, y365, coachOf, teaOf, extendPct, extendOf, rebuySet, rebuyPct, shipOf, couponOff, bookCap, payOffSet, payOff };
  }
  /* 다짐 쿠폰 (2026-11-08): 클래스 상세 ‘나의 다짐 한마디’를 20자 이상 남기면 그 강의에만 쓰는 5,000원 할인 쿠폰
   *  · 서버가 클래스마다 한 번 회원 쿠폰으로 넣어요 (api/_lib/vodaccess.js after) — { cid: "cp-pledge", pid, value, exp … }
   *  · 쿠폰 정의는 마스터 쿠폰 목록에 없고 여기서 만들어요 (화면 · 서버 같은 규칙) — 판매 중인 유료 강의 · 아직 안 산 강의 · 종이책 빼고 */
  const PLEDGE = { id: "cp-pledge", value: 5000, days: 30, min: 20 };
  /** 첫 책 쿠폰 (2026-11-10 · 대표님 요청): 두고클래스 회원이면 누구나 한 장 · 기한 없음 · 전자책 · 종이책에 한 번 1,000원
   *  가입하면 자동으로(auto: signup) · 이미 가입한 회원은 배포 때 일회성 작업이 한 장씩 · 회원마다 한 장만(같은 쿠폰은 다시 못 받아요) */
  const BOOK_CP = { id: "cp-book1000", code: "", name: "첫 책 1,000원 할인", kind: "won", value: 1000, max: 0, min: 0, days: 0, endAt: "", types: ["ebook", "book"], auto: "signup", on: true };
  /** 다짐 글자 수: 띄어쓰기를 여러 번 넣어도 한 칸으로 · 앞뒤 빈칸 빼고 */
  const pledgeLen = (t) => String(t == null ? "" : t).replace(/\s+/g, " ").trim().length;
  /** 회원 쿠폰(다짐 쿠폰) → 쿠폰 정의 (금액은 받을 때 금액 그대로) */
  const pledgeDef = (mc) => ({ id: PLEDGE.id, name: "다짐 쿠폰", kind: "amt", value: Number(mc && mc.value) || PLEDGE.value, pid: String((mc && mc.pid) || ""), pledge: true, on: true });
  /** 이 강의가 다짐 쿠폰을 주는 강의인지 (판매 중 · 유료 · 종이책 아님) */
  const pledgeable = (p) => !!p && p.status === "on" && !isBook(p) && (Number(p.sale != null && p.sale !== "" ? p.sale : p.price) || 0) > 0;
  /* 테스트 계정 (2027-01-01 대표님 요청 · 운영 확인용 수강생 계정)
   *  · 마스터가 회원 DB › 회원 상세에서 켜요 → 회원 문서 tester { at, by } (회원이 스스로는 못 켜요 · api/_lib/vodaccess.js)
   *  · 켜진 회원은 결제 없이 VOD 강의 · 전자책 중 ‘판매 중’ · ‘오픈 예정’을 모두 봐요 — 종이책(배송) · LIVE · 오프라인(입장 링크 · 자리)은 빼요
   *  · 주문을 만들지 않아서 매출 · 정산 · 수강생 수 · 얼리버드 남은 자리에 안 잡히고, 테스트로 연 강의에는 후기 · 다짐을 남길 수 없어요
   *  · 두잉고 강의실(수강생 계정이 생겨 강사님 수강생 목록에 보여요)은 들어가지 않고 스토어 강의 화면에서 봐요 */
  const TESTER_TYPES = ["vod", "ebook"];
  const testerOn = (m) => !!(m && m.tester && typeof m.tester === "object" && Number(m.tester.at) > 0);
  const testerCan = (p) => !!p && !!p.id && TESTER_TYPES.indexOf(typeOf(p)) >= 0 && ((p.status || "on") === "on" || p.status === "soon");
  /* 다른 곳에서 받은 후기 옮겨 오기 (2027-01-01 · 마스터 › 후기 · 다짐 · 문의 › ‘후기 옮겨 오기’)
   *  · 와디즈 · 스마트스토어 · 카카오톡 · 오프라인 수강생 설문처럼 이 사이트 밖에서 ‘실제로 받은’ 후기만 — 받은 곳(src)은 상세 페이지에 같이 보여요
   *  · 이름 · 아이디는 가려서 저장해요 (김OO · doo******) — 화면이 가리고 서버(api/_lib/vodaccess.js)가 한 번 더 가려요
   *  · 지어낸 후기 · 고친 후기는 표시광고법 거짓 · 기만 광고가 될 수 있어서 ‘실제로 받은 후기예요’ 확인이 있어야 저장돼요 · 후기 포인트는 없어요
   *  · 회원이 쓴 후기(imp 없음)는 마스터도 글을 못 고쳐요 (숨기기 · 베스트 · 답변만) — 옮겨 온 후기만 고치고 지울 수 있어요 */
  const IMP_SRC = ["와디즈", "스마트스토어", "카카오톡", "오프라인 수강생 설문"];
  const oneLine = (s) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim();
  /** 이름 가리기: 첫 글자 + OO (회원 후기와 같은 모양 · 김민지 → 김OO) */
  const maskName = (s) => { const t = Array.from(oneLine(s)); return t.length ? t[0] + "OO" : ""; };
  /** 아이디 가리기: 앞 1~3글자만 남기고 * (doogo1234 → doo****** · 가린 값을 다시 가려도 그대로) */
  const maskHandle = (s) => {
    const t = Array.from(oneLine(s).replace(/\s/g, "")).slice(0, 30); if (!t.length) return "";
    const keep = t.length <= 3 ? 1 : t.length <= 6 ? 2 : 3;
    return t.slice(0, keep).join("") + "*".repeat(Math.min(8, Math.max(2, t.length - keep)));
  };
  /** 상세 페이지에 붙는 글: ‘와디즈에서 받은 후기’ */
  const impSrcTxt = (r) => (r && r.imp && r.src ? r.src + "에서 받은 후기" : "");
  const kday = (ms) => kstDay(ms);
  /** 옮겨 온 후기 한 건 확인 · 모양 맞추기 (화면 저장 · 서버 같은 규칙) → { v } 또는 { err, f: 틀린 칸 }
   *  날짜: day('YYYY-MM-DD' · 화면) 또는 at(시각) — 한국 시간 그날 낮 12시로 저장 · 오늘(한국 날짜)보다 뒤 · 2015년 전은 안 돼요 */
  function impReview(n, nowMs) {
    const x = n && typeof n === "object" ? n : {}, now = Number(nowMs) || Date.now();
    const pid = oneLine(x.pid).slice(0, 40), src = oneLine(x.src).slice(0, 30), name = maskName(x.name), handle = maskHandle(x.handle), rating = Math.round(Number(x.rating));
    const text = String(x.text == null ? "" : x.text).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 2000);
    const dayIn = typeof x.day === "string" ? x.day.trim() : "", atIn = Number(x.at);
    const at = /^\d{4}-\d{2}-\d{2}$/.test(dayIn) ? Date.parse(dayIn + "T12:00:00+09:00") : Number.isFinite(atIn) && atIn > 0 ? atIn : NaN;
    if (!pid) return { err: "후기를 붙일 클래스를 골라 주세요.", f: "pid" };
    if (!name) return { err: "작성자 이름을 적어 주세요. (김OO처럼 가려서 보여요)", f: "name" };
    if (!Number.isFinite(at) || (dayIn && kday(at) !== dayIn)) return { err: "후기를 받은 날짜를 정해 주세요.", f: "day" };
    if (kday(at) < "2015-01-01") return { err: "날짜를 다시 확인해 주세요.", f: "day" };
    if (kday(at) > kday(now)) return { err: "오늘보다 뒤 날짜는 정할 수 없어요.", f: "day" };
    if (!(rating >= 1 && rating <= 5)) return { err: "별점을 골라 주세요.", f: "rating" };
    if (text.replace(/\s+/g, "").length < 10) return { err: "받은 후기 내용을 그대로 옮겨 주세요. (10자 이상)", f: "text" };
    if (!src) return { err: "어디서 받은 후기인지 적어 주세요. 상세 페이지에 ‘○○에서 받은 후기’로 보여요.", f: "src" };
    if (!x.real) return { err: "‘다른 곳에서 실제로 받은 후기예요’를 확인해 주세요. 지어낸 후기는 올릴 수 없어요.", f: "real" };
    return { v: { pid, mid: "", imp: 1, real: 1, src, name, handle, rating, text, at, by: "master" } };
  }
  return { make, TYPES, PAY_KEYS, PAY_OFF_DEF, VBANK_ON, BIZ_DEF, PLAN_DAYS, PLAN_OLD, TIERS, TIER_OLD, QTY_MAX, qtyN, tierKey, tierQty, r1k, perMonth, rbPrice, typeOf, isEvent, isBook, isFreeEv, KST, PLEDGE, BOOK_CP, pledgeLen, pledgeDef, pledgeable, TESTER_TYPES, testerOn, testerCan, IMP_SRC, maskName, maskHandle, impSrcTxt, impReview };
});
