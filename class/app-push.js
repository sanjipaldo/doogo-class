/* 두고클래스 앱 푸시 알림 — 화면 쪽 (2026-12-16 · 앱 출시 준비)
 *  앱(Capacitor 껍데기 mobile/) 안에서만 일해요. 웹 브라우저에서는 window.DCPush 만 두고 아무것도 하지 않아요.
 *  · 네이티브: window.Capacitor.Plugins.FirebaseMessaging — 앱이 www.doogoclass.com 화면에 다리(bridge)를 넣어 줘서 그대로 불러요 (플러그인 JS 를 따로 싣지 않아요)
 *  · 서버: /api/vod-auth 의 push-reg · push-off · push-state · push-set · push-test (api/_lib/push.js)
 *  흐름
 *   1) 로그인한 회원이 앱을 열면 — 알림 권한이 이미 ‘허용’이면 조용히 이 기기를 서버에 등록 (하루 한 번 · 토큰이 바뀌면 바로)
 *   2) 권한을 아직 안 물었으면 — 홈 · 마이페이지에서 한 번만 ‘알림을 켜 둘까요?’ 안내 (‘알림 받기’를 누를 때만 휴대폰 권한 창) · ‘나중에’면 30일 뒤 다시
 *      알림을 받을 수 없는 앱 판(Firebase 설정 파일을 넣기 전 판 — Play 내부 테스트 v5)이면 묻지도 않고, 알림 설정 칸에 ‘다음 앱 업데이트부터’라고만 보여요 (ready)
 *   3) 알림을 누르면 그 화면(data.link · #/… 만)으로 · 앱을 보고 있을 때 온 알림은 화면 위에 잠깐 (안드로이드 — 아이폰은 휴대폰이 띄워요)
 *   4) 로그아웃하면 이 기기 알림도 꺼요 (vod.js logoutAll 이 logoutBody() 를 함께 보내요)
 *   5) 마이 › 알림 설정(#/vod/my/push · 앱에서만 보이는 메뉴): 예전 화면 · React 둘 다 [data-dcp-mount] 칸만 그리고, 안은 이 파일이 채워요 */
(function () {
  "use strict";
  const W = window;
  const LINK = /^#\/[\w\-/?=&%.]{0,200}$/;
  const KEY = { tok: "dc:push:tok", mid: "dc:push:mid", at: "dc:push:at", off: "dc:push:off", ask: "dc:push:ask" };
  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) { /* 기억만 못 해요 */ } }
  };
  const plug = () => { try { const C = W.Capacitor; return (W.DC_APP && C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.FirebaseMessaging) || null; } catch (e) { return null; } };
  const ios = () => { try { return W.Capacitor.getPlatform() === "ios"; } catch (e) { return false; } };
  const mid = () => { try { const m = W.DB && W.DB.remote && W.DB.remote.me; return (m && m.vod && m.vod.mid) || ""; } catch (e) { return ""; } };
  const api = (action, body) => fetch("/api/vod-auth", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action }, body || {})) })
    .then((r) => r.json().catch(() => ({})).then((j) => Object.assign({ status: r.status }, j)), () => ({ ok: false, message: "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }));
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const PROMPT = (p) => /^prompt/.test(p || ""); // 안드로이드 13+ 는 'prompt-with-rationale' 도 ‘아직 정하지 않음’
  const DENY = () => "휴대폰 설정에서 두고클래스 알림이 꺼져 있어요. " + (ios() ? "설정 › 두고클래스 › 알림" : "설정 › 애플리케이션 › 두고클래스 › 알림") + "에서 켜 주세요.";

  /** 알림을 누르면 그 화면으로 (앱 안 주소 #/… 만) */
  function go(link) {
    if (!LINK.test(String(link || ""))) return;
    if (W.ROUTE) W.ROUTE.hash = link; else location.hash = link.slice(1);
  }
  async function perm(P) { try { return ((await P.checkPermissions()) || {}).receive || "prompt"; } catch (e) { return "prompt"; } }
  /** FCM 토큰 (아이폰은 애플 기기 주소가 늦게 오면 잠깐 기다렸다 다시) — 못 받으면 "" (앱에 Firebase 설정 파일이 아직 없는 판 등) */
  async function token(P) {
    for (let i = 0; i < 3; i++) {
      try { const r = await P.getToken(); if (r && r.token) return String(r.token); } catch (e) { /* 다시 */ }
      await wait(1500);
    }
    return "";
  }
  /** 이 앱 판이 알림을 받을 수 있는지 (2026-12-16) — Firebase 설정 파일(google-services.json · GoogleService-Info.plist)이 없는 판은
   *  getToken 이 바로 거절해요 (안드로이드 ‘FirebaseApp is not initialized’ · 아이폰 UNAVAILABLE). 그런 판에서는 첫 안내 · 휴대폰 권한 창을 띄우지 않아요.
   *  다른 거절(아이폰이 애플 기기 주소를 아직 못 받음 · 잠깐 끊김)은 ‘받을 수 있음’으로 봐요 · 앱을 켤 때마다 한 번만 물어요 (토큰은 서버에 안 보내요) */
  const NOFB = (e) => /^UN(AVAILABLE|IMPLEMENTED)$/.test(String((e && e.code) || "")) || /FirebaseApp|not configured|GoogleService/i.test(String((e && (e.message || e.errorMessage)) || e || ""));
  const NOTREADY = "이 앱 버전은 아직 알림을 받을 수 없어요. 다음 앱 업데이트부터 켤 수 있어요.";
  let READY = null;
  function ready(P) {
    if (!P) return Promise.resolve(false);
    if (!READY) READY = Promise.resolve().then(() => P.getToken()).then(() => true, (e) => !NOFB(e));
    return READY;
  }
  async function ver() { try { const a = W.Capacitor.Plugins.App, i = a && (await a.getInfo()); return i ? i.version + "-" + i.build : ""; } catch (e) { return ""; } }

  /** 이 기기를 서버에 등록 (권한이 ‘허용’일 때만 · 하루 한 번 · force 면 바로) */
  let busy = null;
  function sync(force) {
    const P = plug(), m = mid();
    if (!P || !m) return Promise.resolve({ ok: false });
    if (busy) return busy;
    busy = (async () => {
      const pm = await perm(P);
      if (pm !== "granted") return { ok: false, perm: pm };
      if (ls.get(KEY.off) === m) return { ok: false, off: true };
      if (!(await ready(P))) return { ok: false, notready: true };
      const t = await token(P);
      if (!t) return { ok: false, notoken: true };
      if (!force && ls.get(KEY.tok) === t && ls.get(KEY.mid) === m && Date.now() - Number(ls.get(KEY.at) || 0) < 864e5) return { ok: true, cached: true };
      const r = await api("push-reg", { token: t, platform: ios() ? "ios" : "android", ver: await ver() });
      if (r.ok) { ls.set(KEY.tok, t); ls.set(KEY.mid, m); ls.set(KEY.at, Date.now()); }
      return r;
    })().finally(() => { busy = null; });
    return busy;
  }
  /** 알림 켜기 (버튼 · 첫 안내에서) — 필요하면 휴대폰 권한 창 */
  async function enable() {
    const P = plug();
    if (!P) return { ok: false, message: "앱 알림은 두고클래스 앱에서 켤 수 있어요." };
    if (!mid()) return { ok: false, message: "로그인한 뒤 켤 수 있어요." };
    if (!(await ready(P))) return { ok: false, notready: true, message: NOTREADY }; // 휴대폰 권한 창도 띄우지 않아요
    let pm = await perm(P);
    if (pm !== "granted") { try { pm = ((await P.requestPermissions()) || {}).receive || "denied"; } catch (e) { pm = "denied"; } }
    if (pm !== "granted") return { ok: false, denied: true, message: DENY() };
    ls.set(KEY.off, null);
    const r = await sync(true);
    if (r.ok) return { ok: true, server: r.on !== false };
    if (r.notoken) return { ok: false, message: "이 앱 버전은 아직 알림을 받을 준비가 안 됐어요. 앱을 업데이트한 뒤 다시 켜 주세요." };
    return { ok: false, message: r.message || "알림을 켜지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  /** 이 기기 알림 끄기 (다시 켤 때까지 자동 등록도 멈춰요) */
  async function disable() {
    const m = mid(), t = ls.get(KEY.tok);
    if (m) ls.set(KEY.off, m);
    if (t) await api("push-off", { token: t });
    ls.set(KEY.at, null);
    return { ok: true };
  }
  /** 로그아웃 요청에 함께 보낼 것 — 이 기기 토큰 (서버가 이 회원에게서 이 기기를 빼요) */
  function logoutBody() {
    const t = ls.get(KEY.tok);
    ls.set(KEY.mid, null); ls.set(KEY.at, null);
    return t && plug() ? { push: t } : {};
  }
  /** 알림 설정 화면에 그릴 상태 (15초 동안 기억 — 예전 화면은 서버 변경마다 다시 그려서 칸이 새로 생겨요 · fresh 면 다시 물어요) */
  let SC = null;
  async function state(fresh) {
    const P = plug(), m = mid(), s = { app: !!P, login: !!m, perm: "", ready: false, server: false, mine: false, n: 0, off: [], kinds: ["answer", "order"] };
    if (!m) return s;
    if (!fresh && SC && SC.m === m && Date.now() - SC.at < 15000) return Object.assign({}, SC.s, { off: SC.s.off.slice() });
    if (P) { s.perm = await perm(P); s.ready = await ready(P); }
    const r = await api("push-state", { token: ls.get(KEY.tok) || "" });
    if (r.ok) Object.assign(s, { server: !!r.on, mine: !!r.mine, n: r.n || 0, off: r.off || [], kinds: r.kinds || s.kinds });
    s.on = s.app && s.ready && s.perm === "granted" && s.mine && ls.get(KEY.off) !== m;
    SC = r.ok ? { m, at: Date.now(), s: Object.assign({}, s, { off: s.off.slice() }) } : null;
    return s;
  }

  /* ---------- 화면: 스타일 · 잠깐 알림 · 첫 안내 · 알림 설정 ---------- */
  function css() {
    if (document.getElementById("dcp-css")) return;
    const st = document.createElement("style");
    st.id = "dcp-css";
    st.textContent = ".dcp-toast{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147483000;background:#fff;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.18);border-left:4px solid #ff0037;padding:12px 14px;display:flex;flex-direction:column;gap:2px;cursor:pointer;animation:dcpIn .2s ease-out}" +
      ".dcp-toast b{font-size:15px;color:#111}.dcp-toast span{font-size:13px;color:#555}@keyframes dcpIn{from{transform:translateY(-12px);opacity:0}to{transform:none;opacity:1}}" +
      ".dcp-bg{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}" +
      ".dcp-sheet{background:#fff;width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 18px);box-sizing:border-box}" +
      ".dcp-sheet h3{margin:0 0 6px;font-size:18px}.dcp-sheet p{margin:0 0 16px;color:#555;font-size:14px;line-height:1.55}.dcp-sheet .dcp-btns{display:flex;gap:8px}.dcp-sheet .dcp-btns .vd-btn{flex:1}" +
      ".dcp-card{border:1px solid #e9e9ee;border-radius:14px;padding:16px;margin:0 0 12px;background:#fff}.dcp-card h4{margin:0 0 6px;font-size:15px;display:flex;align-items:center;gap:8px}" +
      ".dcp-card p{margin:0 0 12px;color:#555;font-size:14px;line-height:1.55}.dcp-k{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid #f1f1f4;cursor:pointer}" +
      ".dcp-k:first-of-type{border-top:0}.dcp-k input{width:20px;height:20px;margin:2px 0 0;accent-color:#ff0037;flex:none}.dcp-k b{display:block;font-size:14px}.dcp-k small{display:block;color:#777;font-size:12.5px;margin-top:2px}" +
      ".dcp-msg{font-size:13.5px;margin:8px 0 0;color:#c4002b}.dcp-msg.ok{color:#0a7d3c}";
    document.head.appendChild(st);
  }
  function toast(n) {
    if (!n || !(n.title || n.body)) return;
    css();
    const el = document.createElement("div"), b = document.createElement("b"), s = document.createElement("span"), d = n.data || {};
    el.className = "dcp-toast"; el.setAttribute("role", "status");
    b.textContent = n.title || "두고클래스"; s.textContent = n.body || "";
    el.appendChild(b); el.appendChild(s);
    const off = () => { if (el.parentNode) el.parentNode.removeChild(el); };
    el.onclick = () => { off(); go(d.link); };
    document.body.appendChild(el);
    setTimeout(off, 6000);
  }
  /** 로그인 뒤 한 번만: 알림을 켜 둘까요? (홈 · 마이페이지에서만 — 결제 · 강의 보는 중에는 묻지 않아요) */
  function ask() {
    if (Date.now() - Number(ls.get(KEY.ask) || 0) < 30 * 864e5 || document.querySelector(".dcp-bg")) return;
    // 지금 화면 (깨끗한 주소여도 ROUTE.hash 는 ‘#/vod/…’ 모양 · 대표 주소 / 는 "")
    if (!/^(#\/vod(\/my(\/[\w-]*)?)?\/?)?$/.test((W.ROUTE ? W.ROUTE.hash : location.hash) || "")) return;
    ls.set(KEY.ask, Date.now());
    css();
    const bg = document.createElement("div");
    bg.className = "dcp-bg";
    bg.innerHTML = '<div class="dcp-sheet" role="dialog" aria-modal="true" aria-labelledby="dcp-sh-t"><h3 id="dcp-sh-t">앱 알림을 켜 둘까요?</h3><p>1:1 문의 답변 · 입금 확인 · 종이책 발송 · TEA TIME 일정을 바로 알려 드려요. 광고 알림은 보내지 않아요.</p>' +
      '<div class="dcp-btns"><button type="button" class="vd-btn vd-btn-o" data-dcp="no">나중에</button><button type="button" class="vd-btn vd-btn-p" data-dcp="yes">알림 받기</button></div></div>';
    const close = () => { if (bg.parentNode) bg.parentNode.removeChild(bg); };
    bg.onclick = (e) => {
      const a = e.target && e.target.getAttribute && e.target.getAttribute("data-dcp");
      if (e.target === bg || a === "no") close();
      if (a === "yes") { close(); enable().then((r) => { if (!r.ok && r.message) toast({ title: "알림을 켜지 못했어요", body: r.message }); }); }
    };
    document.body.appendChild(bg);
  }

  const KIND_TXT = { answer: ["1:1 문의 답변", "고객센터에 남긴 문의에 답변이 달리면 알려 드려요"], order: ["주문 · 배송 · 일정", "입금 확인 · 종이책 발송 · TEA TIME 일정 확정"] };
  async function mount(el) {
    if (!el || el.getAttribute("data-dcp-on")) return;
    el.setAttribute("data-dcp-on", "1");
    css();
    el.innerHTML = '<p class="vd-muted">알림 설정을 불러오고 있어요…</p>';
    let s = await state(), msg = "", ok = false;
    const draw = () => {
      const stTxt = !s.app ? "앱 알림은 두고클래스 앱에서 켤 수 있어요." : !s.ready ? NOTREADY : s.perm === "denied" ? DENY() : s.on ? "이 기기에서 두고클래스 알림을 받고 있어요." + (s.server ? "" : " 알림을 보내는 서버를 준비하고 있어서, 준비되는 대로 받기 시작해요.") : "지금은 이 기기에서 알림을 받지 않아요.";
      el.innerHTML = '<div class="dcp-card"><h4>이 기기 알림 <span class="vd-st vd-st-' + (s.on ? "ok" : "mute") + '">' + (s.on ? "켜짐" : "꺼짐") + "</span></h4><p>" + esc(stTxt) + "</p>" +
        (s.app && s.ready && s.perm !== "denied" ? (s.on ? '<button type="button" class="vd-btn vd-btn-o vd-btn-sm" data-dcp="off">이 기기 알림 끄기</button>' : '<button type="button" class="vd-btn vd-btn-p vd-btn-sm" data-dcp="on">알림 켜기</button>') : "") +
        (s.on && s.server ? ' <button type="button" class="vd-btn vd-btn-line vd-btn-sm" data-dcp="test">시험 알림 보내기</button>' : "") +
        (msg ? '<p class="dcp-msg' + (ok ? " ok" : "") + '" role="status">' + esc(msg) + "</p>" : "") + "</div>" +
        '<div class="dcp-card"><h4>받을 알림</h4>' + s.kinds.filter((k) => KIND_TXT[k]).map((k) => '<label class="dcp-k"><input type="checkbox" data-dcp-k="' + k + '"' + (s.off.indexOf(k) < 0 ? " checked" : "") + "><span><b>" + KIND_TXT[k][0] + "</b><small>" + KIND_TXT[k][1] + "</small></span></label>").join("") + "</div>" +
        '<p class="vd-muted vd-my-note">할인 · 새 클래스 같은 광고 알림은 앱 알림으로 보내지 않아요. 잠금 화면에는 문의 내용 · 주문 내용 없이 ‘답변이 왔어요’처럼만 보여요.</p>';
    };
    draw();
    el.onclick = async (e) => {
      const a = e.target && e.target.getAttribute && e.target.getAttribute("data-dcp");
      if (!a) return;
      e.target.disabled = true;
      const r = a === "on" ? await enable() : a === "off" ? await disable() : a === "test" ? await api("push-test") : { ok: true };
      ok = !!r.ok;
      msg = a === "test" ? (r.ok ? "시험 알림을 보냈어요. 잠시 뒤 알림이 오는지 확인해 보세요." : r.message || "보내지 못했어요.") : a === "on" ? (r.ok ? "알림을 켰어요." : r.message || "") : "이 기기 알림을 껐어요.";
      s = await state(true);
      draw();
    };
    el.onchange = async (e) => {
      const k = e.target && e.target.getAttribute && e.target.getAttribute("data-dcp-k");
      if (!k) return;
      const off = Array.prototype.slice.call(el.querySelectorAll("[data-dcp-k]")).filter((x) => !x.checked).map((x) => x.getAttribute("data-dcp-k"));
      const r = await api("push-set", { off });
      ok = !!r.ok; msg = r.ok ? "알림 설정을 저장했어요." : r.message || "저장하지 못했어요. 다시 시도해 주세요.";
      if (r.ok) { s.off = r.off || off; SC = null; }
      draw();
    };
  }

  W.DCPush = { available: () => !!plug(), enable, disable, sync, state, logoutBody, mount, go };
  if (!W.DC_APP) return;

  /* ---------- 앱에서만: 알림 누름 · 앱 보는 중 알림 · 토큰 바뀜 · 로그인 바뀜 · 설정 칸 채우기 ---------- */
  function boot() {
    const P = plug();
    if (P) {
      try {
        P.addListener("notificationActionPerformed", (e) => go((((e || {}).notification || {}).data || {}).link));
        P.addListener("notificationReceived", (e) => { if (!ios()) toast((e || {}).notification); });
        P.addListener("tokenReceived", (e) => { if (e && e.token && e.token !== ls.get(KEY.tok)) sync(true); });
      } catch (e) { /* 이 앱 판에는 알림 부품이 없어요 */ }
    }
    let last = null;
    const check = () => {
      const m = mid();
      if (m === last) return;
      last = m;
      if (m && plug()) sync(false).then((r) => { if (r && PROMPT(r.perm)) ready(plug()).then((y) => { if (y) ask(); }); });
    };
    try { if (W.DB && W.DB.remote && W.DB.remote.listen) W.DB.remote.listen((t) => { if (t === "change") check(); }); } catch (e) { /* 그대로 */ }
    setTimeout(check, 1500);
    // 알림 설정 칸 ([data-dcp-mount]) 이 그려지면 채워요 (예전 화면 · React 모두)
    let q = false;
    const fill = () => { q = false; document.querySelectorAll("[data-dcp-mount]:not([data-dcp-on])").forEach((el) => mount(el)); };
    new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(fill); } }).observe(document.documentElement, { childList: true, subtree: true });
    fill();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
