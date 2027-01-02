"use client";
/* 두고클래스 스토어 틀 — 머리띠(로고 · 서비스 바꾸기 · 검색 · 내 강의실 · 찜 · 내 계정) · 전체 카테고리 펼침 메뉴 · 바닥 · 휴대폰 아래 메뉴
 * 예전 vod.js 의 header() · megaHtml() · footer() · tabbar() · shell() · drawer() · acctBody() 를 React 로 옮긴 것 (모양 · 글자 · 주소 그대로 — Next.js 전환 4-4) */
import { useEffect, useRef, useState, useCallback } from "react";
import Icon from "../lib/Icon.jsx";
import Raw from "../lib/Raw.jsx";
import Modal from "../lib/Modal.jsx";
import { VOD, DB, storeRoute, go, toast } from "../lib/legacy.js";

const LOGO_SRC = "assets/brand/doogo-class-word.svg";
/** 로고 아래 한 줄 — 로고 폭과 똑같이 (2027-01-02 실사 리브랜딩 · 예전 vod.js logoTag 와 같은 VOD.LOGO_TAG_BOX · 글자 길이를 SVG textLength 로 맞춰요) */
export function LogoTag() {
  const X = VOD(), B = X.LOGO_TAG_BOX || { vb: "0 0 1000 80", x: 5, y: 64, len: 989 };
  return <svg className="vd-logo-tag" viewBox={B.vb} aria-hidden="true" focusable="false"><text x={B.x} y={B.y} textLength={B.len} lengthAdjust="spacing">{X.LOGO_TAG || "세상의 모든 직업, 배움이 되다"}</text></svg>;
}
const BOOK = '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>';
const KAKAO = '<path fill="currentColor" d="M12 3.6c-5.1 0-9.2 3.2-9.2 7.2 0 2.6 1.7 4.8 4.3 6.1l-.9 3.3c-.1.3.3.6.6.4l3.9-2.6c.4 0 .9.1 1.3.1 5.1 0 9.2-3.2 9.2-7.2S17.1 3.6 12 3.6z"/>';
const SW_DG = '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.6 14.2c2.4.2 4.2 1.8 4.7 4.8"/>';
const SW_VOD = '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10.2 9.4v5.2l4.4-2.6z" fill="currentColor" stroke="none"/>';

/** 계정 동그라미 — 카카오 프로필 사진(선택 동의 · 2027-01-05 처리방침 5차 개정부터)이 있으면 사진, 없거나 못 불러오면 이름 첫 글자
 *  예전 vod.js avHtml() 과 같은 모양 (사진 주소 검사도 같은 VOD().avPic) — img 에 data-av-img 는 붙이지 않아요(예전 화면 전용 오류 처리) */
export function MeAv({ m, lg }) {
  const X = VOD(), u = X.avPic ? X.avPic(m) : "";
  const [bad, setBad] = useState("");
  const pic = !!u && bad !== u;
  return <span className={"vd-me-av" + (lg ? " lg" : "") + (pic ? " pic" : "")}>{String((m && m.name) || "").slice(0, 1)}{pic ? <img src={u} alt="" referrerPolicy="no-referrer" decoding="async" onError={() => setBad(u)} /> : null}</span>;
}

export function KakaoBtn({ cls, label }) {
  return <a className={cls} href={VOD().opsKk().chat} target="_blank" rel="noopener" data-kk-ops=""><svg viewBox="0 0 24 24" aria-hidden="true" className="vd-kk-ic" dangerouslySetInnerHTML={{ __html: KAKAO }} /><span>{label || "문의하기"}</span></a>;
}

/* 두잉고 | DOOGO CLASS 바꾸기 — 지난번에 있던 쪽에서 지금 쪽으로 손잡이가 미끄러져요 (예전 siteSw · swWire) */
function SiteSwitch({ on }) {
  const ref = useRef(null);
  const [prev] = useState(() => { const X = VOD(), v = X.ss.get(X.SW_KEY); const p = v === "vod" ? "vod" : v === "dg" ? "dg" : on; X.ss.set(X.SW_KEY, on); return p; });
  useEffect(() => {
    const n = ref.current; if (!n) return undefined;
    const place = (w) => { const a = n.querySelectorAll("a")[w === "vod" ? 1 : 0]; if (!a) return; n.style.setProperty("--kx", a.offsetLeft + "px"); n.style.setProperty("--kw", a.offsetWidth + "px"); };
    let raf = 0;
    const t = setTimeout(() => {
      if (n.__sw || !n.offsetWidth) return; n.__sw = 1;
      n.classList.add("no-anim"); place(n.dataset.from); n.classList.add("ready"); void n.offsetWidth; n.classList.remove("no-anim");
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { place(n.dataset.to); n.classList.remove("at-dg", "at-vod"); n.classList.add("at-" + n.dataset.to); }); });
    }, 30);
    const onRs = () => { if (!n.classList.contains("ready")) return; n.classList.add("no-anim"); place(n.dataset.to); void n.offsetWidth; n.classList.remove("no-anim"); };
    window.addEventListener("resize", onRs);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (n.classList.contains("ready")) place(n.dataset.to); });
    return () => { clearTimeout(t); cancelAnimationFrame(raf); window.removeEventListener("resize", onRs); };
  }, []);
  return (
    <nav ref={ref} className={"site-sw at-" + prev} data-from={prev} data-to={on} aria-label="서비스 바꾸기"><i className="site-sw-k" aria-hidden="true" />
      <a href="#/doinggo" className={on === "dg" ? "on" : ""} aria-current={on === "dg" ? "page" : undefined}><span className="site-sw-ic"><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SW_DG }} /></span>두잉고</a>
      <a href="#/vod" className={on === "vod" ? "on" : ""} aria-current={on === "vod" ? "page" : undefined}><span className="site-sw-ic"><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SW_VOD }} /></span>두고클래스</a></nav>
  );
}

function SearchForm({ cls, value, onDone, ph }) {
  const submit = (e) => { e.preventDefault(); const q = e.currentTarget.q.value.trim(); if (onDone) onDone(); go("#/vod/search?q=" + encodeURIComponent(q)); };
  return (
    <form className={cls} data-vd-search="" role="search" onSubmit={submit}>
      <input name="q" type="search" placeholder={ph || "어떤 직업이나 기술이 궁금하세요?"} defaultValue={value} aria-label="클래스 검색" autoComplete="off" />
      <button type="submit" aria-label="검색"><Icon n="search" c="sm" /></button>
    </form>
  );
}

/* ---------- PC 전체 카테고리 펼침 메뉴 (2027-01-02 8개 대분류 MasterPlan §6 · 예전 vod.js megaHtml · megaMain 과 같은 VOD.megaView · groupTree)
 *  왼쪽: 전체 클래스 + 8개 대분류(눌러서 고르기 — 마우스가 지나가도 가운데가 바뀌지 않아요) + 전체 직업 찾아보기
 *  가운데: 전체 = 종류 바로가기 · ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개 · 인기 클래스 / 대분류 = 작은 사진 배너 · 분야 전체 보기 · 세부 분야 · 인기 클래스 또는 ‘클래스 준비 중’
 *  오른쪽: 바로가기 · 파트너스 카드 (그대로) ---------- */
function MegaMain({ k }) {
  const X = VOD(), v = X.megaView(k);
  return (
    <div className="vd-mg-main" aria-live="polite">
      <div className="vd-mg-h"><div><small>{v.all ? "DOOGO CLASS" : "직업 · 기술별 클래스"}</small><b>{v.label}</b>{v.n ? <em>{v.n}개 클래스</em> : v.all ? null : <em>클래스 준비 중</em>}</div>
        <a className="vd-mg-more" href={v.base}>{v.all ? "전체 클래스 전체보기" : "분야 전체 보기"}<Icon n="arrowRight" c="xs" /></a></div>
      {v.g ? <a className="vd-mg-ban" href={v.base}><img src={v.photo} alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false" /><span><b>{v.label}</b><small>{v.desc}</small></span></a> : null}
      {v.g && v.cats.length ? <nav className="vd-mg-subs" aria-label={v.label + " 세부 분야"}>{v.cats.map((c) => <a key={c.key} href={c.h}>{c.label}{c.n ? <i>{c.n}</i> : <i className="vd-mg-soon">준비 중</i>}</a>)}</nav> : null}
      {v.kinds.length || v.soon ? <div className="vd-mg-kinds">{v.kinds.map((x) => <a key={x.k} href={x.h}><Icon n={x.ic} c="xs" />{x.t}<i>{x.n}</i></a>)}{v.soon ? <a href="#/vod/c/soon"><Icon n="bell" c="xs" />오픈 예정<i>{v.soon}</i></a> : null}</div> : null}
      {v.groups.length ? <><p className="vd-mg-sub vd-mg-jobsl">어떤 직업을 배우고 싶으세요?</p><div className="vd-mg-jobs">{v.groups.map((g) => <a key={g.key} className="vd-mg-job" href={g.h}><img src={g.photo} alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false" /><span><b>{g.label}</b><small>{g.n ? g.n + "개 클래스" : "클래스 준비 중"}</small></span></a>)}</div></> : null}
      {v.top.length ? <><p className="vd-mg-sub">{v.all ? "지금 많이 듣는 클래스" : "이 분야 인기 클래스"}</p><div className="vd-mg-list">{v.top.map((p) => <a key={p.id} className="vd-mg-it" href={"#/vod/p/" + p.id}><Raw className="vd-mg-th" html={X.thumbArt(p)} /><span className="vd-mg-tx"><b>{p.title}</b><small>{(p.creator || "") + (p.creator ? " · " : "") + X.TYPE[X.typeOf(p)][0]}</small></span></a>)}</div></>
        : <div className="vd-mg-empty"><Icon n="sparkles" c="sm" /><div><b>{v.all ? "클래스를 준비하고 있어요" : v.label + " 클래스 준비 중"}</b><p>{v.all ? "곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요." : "현직 전문가와 함께 클래스를 준비하고 있어요. 곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요."}</p></div></div>}
    </div>
  );
}
function Mega({ cat, onPick }) {
  const X = VOD(), gt = X.groupTree(), k = cat && (cat === "all" || gt.some((g) => g.key === cat)) ? cat : "all", ls = X.listed();
  const row = (key, label, n) => (
    <button key={key} type="button" className={"vd-mg-cat" + (key === k ? " on" : "")} data-mg-cat={key} aria-pressed={key === k ? "true" : "false"} onClick={() => onPick(key)}>
      <span className="vd-mg-ci"><img src={X.tileImg(key)} alt="" loading="lazy" /></span><span>{label}</span>{n ? <em>{n}</em> : null}<Icon n="chevRight" c="xs" /></button>
  );
  const goLink = (h, ic, t, d) => <a key={h} className="vd-mg-go" href={h}><Icon n={ic} c="sm" /><span><b>{t}</b>{d ? <small>{d}</small> : null}</span></a>;
  return (
    <div className="vd-mega" id="vd-mega" role="region" aria-label="전체 카테고리"><div className="vd-wrap vd-mg-in">
      <nav className="vd-mg-cats" aria-label="대분류"><p className="vd-mg-cap">직업 · 기술별</p>{row("all", "전체 클래스", ls.length)}{gt.map((g) => (g.soonFirst ? [<p key={"cap-" + g.key} className="vd-mg-cap vd-mg-capsoon">{X.SOON_CAP || "준비 중인 분야"}</p>, row(g.key, g.label, g.n)] : row(g.key, g.label, g.n)))}
        <a className="vd-mg-cat vd-mg-jobsa" href="#/vod/c/jobs"><span className="vd-mg-ci"><Icon n="search" c="sm" /></span><span>전체 직업 찾아보기</span><Icon n="arrowRight" c="xs" /></a></nav>
      <MegaMain k={k} />
      <aside className="vd-mg-side"><p className="vd-mg-cap">바로가기</p>{goLink("#/vod/c/soon", "bell", "오픈 예정 클래스", "알림 신청하면 오픈 할인")}{goLink("#/vod/teachers", "users", "전문가 · 강사진", "현직 전문가 강사님들")}{goLink("#/doinggo", "calendar", "기수제 클래스 (두잉고)", "")}{X.bizOn("flive") ? goLink("#/vod/c/all?tab=flive", "video", "무료 LIVE", "") : null}{goLink("#/vod/my/classes", "monitorPlay", "내 강의실", "")}{goLink("#/vod/about", "store", "두고클래스 소개", "")}
        <a className="vd-mg-pt" href="#/vod/partners"><small>DOOGO PARTNERS</small><b>내 노하우로<br />클래스를 열어 보세요</b><span>강사 지원 (두고 파트너스)<Icon n="arrowRight" c="xs" /></span></a></aside>
    </div></div>
  );
}

/* ---------- 내 계정 메뉴 · 전체 메뉴 (팝업) ---------- */
function useLogout(close) {
  return useCallback(() => {
    close();
    VOD().logoutAll().then(() => { toast("로그아웃했어요."); go("#/vod"); });
  }, [close]);
}
function AcctMenu({ m, onClose }) {
  const { d, cps } = VOD().acctCounts(m), logout = useLogout(onClose);
  const link = (h, ic, t, n) => <a key={h} href={h} data-v="close"><Icon n={ic} c="sm" /><span>{t}</span>{n ? <em>{n}</em> : null}<Icon n="chevRight" c="xs" /></a>;
  return (
    <Modal title="내 계정" cls="vd-modal-acct" onClose={onClose}>
      <div className="vd-acct-in">
        <div className="vd-acct-hd"><MeAv m={m} lg /><div><b>{m.name}님, 안녕하세요</b><small>{m.email || ""}</small></div></div>
        <div className="vd-acct-st">
          <a href="#/vod/my/classes" data-v="close"><b>{d.mine.length}</b><small>내 강의</small></a>
          <a href="#/vod/my/coupons" data-v="close"><b>{cps}</b><small>쿠폰</small></a>
          <a href="#/vod/my/points" data-v="close"><b>{(Number(m.points) || 0).toLocaleString()}P</b><small>포인트</small></a></div>
        <nav className="vd-acct-ls" aria-label="내 계정">{link("#/vod/my/classes", "monitorPlay", "내 강의실")}{link("#/vod/my/likes", "heart", "찜한 클래스", d.likes.length || "")}{link("#/vod/my/orders", "file", "주문 · 결제 내역", d.pending.length ? "입금 대기 " + d.pending.length : "")}{link("#/vod/my/account", "user", "회원 정보 수정")}{link("#/vod/my/help", "headset", "고객센터 · 1:1 문의")}{link("#/vod/my", "grid", "마이페이지 전체")}</nav>
        <button type="button" className="vd-acct-out" data-v="logout" onClick={logout}><Icon n="logout" c="sm" />로그아웃</button></div>
    </Modal>
  );
}
/** 메뉴 한 줄 아이콘: 3D 카테고리 그림(img) 또는 색 칩(tone) — 예전 drIc */
function DrIc({ x }) {
  return <i className={"vd-dr-ic " + (x.img ? "is-3d" : "t-" + x.tone)} aria-hidden="true">{x.img ? <img src={VOD().tileImg(x.img)} alt="" loading="lazy" /> : <Icon n={x.ic} c="sm" />}</i>;
}
/** 분야 아코디언 한 칸 (2027 메뉴 개편 — 예전 vod.js drAcc 와 같은 모양): 큰 줄(그림 · 이름 · 클래스 수 또는 ‘준비 중’ · 화살표) → 펼치면 ‘전체 보기’ + 소분류 */
function DrAcc({ x, open, onFlip }) {
  const c = x.acc, id = "vd-dra-" + c.key;
  return (<>
    {c.cap ? <p className="vd-dr-cap">{c.cap}</p> : null}
    <div className={"vd-dr-acc" + (c.n ? "" : " is-soon")}>
      <button type="button" className="vd-dr-it vd-dr-at" data-v="dracc" aria-expanded={open ? "true" : "false"} aria-controls={id} onClick={() => onFlip(open ? null : c.key)}>
        <DrIc x={x} /><span>{x.t}</span>{c.n ? <em className="vd-dr-n">{c.n}</em> : <em className="vd-dr-soon">준비 중</em>}<Icon n="chevRight" c="xs" /></button>
      <div className="vd-dr-sub" id={id} hidden={!open}>
        <a className="vd-dr-sa" href={c.h} data-v="close"><span>{c.all || c.label + " 전체 보기"}</span>{c.n ? <em>{c.n}</em> : <small>클래스 준비 중</small>}</a>
        {c.subs.map((sb) => <a key={sb.key} href={sb.h} data-v="close"><span>{sb.label}</span>{sb.n ? <em>{sb.n}</em> : c.all ? <small>준비 중</small> : null}</a>)}
      </div>
    </div>
  </>);
}
/** 전체 메뉴 (예전처럼 옆에서 나오는 판) — 무엇을 보여 줄지는 예전 화면과 같은 VOD.drawerSecs (2027 메뉴 개편: 5개 영역 · 직업 · 기술별 클래스 아코디언)
 *  맨 위는 두고클래스 로고(누르면 스토어 첫 화면) + 검색 제목 문구 VOD.STORE_TAG (예전 drHead) · at="cat" 이면 ‘직업 · 기술별 클래스’ 자리로 (아래 메뉴 ‘카테고리’) */
function Drawer({ m, onClose, at }) {
  const X = VOD(), logout = useLogout(onClose), [acc, setAcc] = useState(null), boxRef = useRef(null);
  useEffect(() => {
    const box = boxRef.current, el = at && box && box.querySelector('[data-sec="' + at + '"]');
    if (el) box.scrollTop = Math.max(0, el.offsetTop - box.offsetTop - 4);
  }, [at]);
  const it = (x) => (x.acc ? <DrAcc key={"acc-" + x.acc.key} x={x} open={acc === x.acc.key} onFlip={setAcc} />
    : x.out ? <button key="out" type="button" className="vd-dr-it" data-v="logout" onClick={logout}><DrIc x={x} /><span>{x.t}</span></button>
    : x.kk ? <a key={x.h} className="vd-dr-it" href={x.h} target="_blank" rel="noopener" data-kk-ops=""><DrIc x={x} /><span>{x.t}</span></a>
    : <a key={x.h} className={"vd-dr-it" + (x.more ? " vd-dr-more" : "")} href={x.h} data-v="close"><DrIc x={x} /><span>{x.t}</span></a>);
  return (
    <Modal title="전체 메뉴" cls="vd-modal-drawer" onClose={onClose} head={<a className="vd-dr-logo" href="#/vod" data-v="close" aria-label={"DOOGO CLASS 홈 — " + (X.LOGO_TAG || "세상의 모든 직업, 배움이 되다")}><img className="vd-logo-img" src={LOGO_SRC} alt="DOOGO CLASS" /><LogoTag /></a>}>
      <div className="vd-drawer" ref={boxRef}>
        <SearchForm cls="vd-search vd-dr-search" value={undefined} onDone={onClose} />
        {m ? <a className="vd-dr-me" href="#/vod/my/classes" data-v="close"><MeAv m={m} lg /><div><b>{m.name} 님</b><small>내 강의실 바로가기</small></div><Icon n="chevRight" c="sm" /></a> : <a className="vd-btn vd-btn-p vd-btn-xl" href="#/vod/login" data-v="close">로그인 · 회원가입</a>}
        {X.drawerSecs(m).map((s) => <div key={s[0]} className="vd-dr-sec" data-sec={s[2]}><p>{s[0]}</p>{s[1].map(it)}</div>)}
      </div>
    </Modal>
  );
}
function LegalModal({ k, onClose }) {
  const lg = VOD().legalDoc(k);
  return <Modal title={lg.title} onClose={onClose}><Raw as="div" className="vd-modal-b vd-legal" html={lg.html} /></Modal>;
}

/* ---------- 머리띠 ---------- */
function Header({ nav, open }) {
  const X = VOD(), m = X.me(), r = storeRoute();
  const [mega, setMega] = useState(null); // 펼친 분야 키 (닫히면 null)
  const topRef = useRef(null);
  // 펼침 메뉴: 안의 링크를 누르면 닫고 이동 · 머리띠의 다른 곳은 닫고 그대로 · 어둡게 가린 아래 화면을 누르면 닫기만 (밑의 카드가 눌리지 않게) — 예전과 같음
  useEffect(() => {
    if (mega === null) return undefined;
    const onDoc = (e) => {
      if (e.target.closest(".vd-allcat")) return;
      if (e.target.closest("#vd-mega")) { if (e.target.closest("a")) setMega(null); return; }
      const inTop = e.target.closest(".vd-top"); setMega(null);
      if (!inTop && !e.target.closest("#modal-root")) { e.preventDefault(); e.stopPropagation(); }
    };
    // Esc 로 닫으면 ‘전체 카테고리’ 버튼으로 포커스를 돌려요 (MasterPlan §6.2)
    const onKey = (e) => { if (e.key === "Escape") { setMega(null); const b = document.querySelector(".vd-allcat"); if (b) b.focus(); } };
    document.addEventListener("click", onDoc, true); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onDoc, true); document.removeEventListener("keydown", onKey); };
  }, [mega]);
  const megaBtn = (e) => {
    if (window.innerWidth < 1024) { open("drawer"); return; }
    if (mega !== null) { setMega(null); return; }
    setMega(X.megaStart ? X.megaStart() : "all"); // 대분류 · 세부 분야 화면이면 그 대분류부터
    if (e.detail === 0) setTimeout(() => { const f = document.querySelector("#vd-mega .vd-mg-cat.on"); if (f) f.focus(); }, 0);
  };
  return (
    <header ref={topRef} className={"vd-top" + (mega !== null ? " mg-on" : "")}><div className="vd-wrap vd-top-in">
      {/* 로고 아래 한 줄 (2027-01-02 · ‘세상의 모든 직업, 배움이 되다’ · 예전 vod.js logoHead 와 같은 VOD.LOGO_TAG · 로고 폭에 딱 맞춤 LogoTag) */}
      <a className="vd-logo" href="#/vod" aria-label={"DOOGO CLASS 홈 — " + (X.LOGO_TAG || "세상의 모든 직업, 배움이 되다")}><img fetchPriority="high" className="vd-logo-img" src={LOGO_SRC} alt="DOOGO CLASS" /><LogoTag /></a><SiteSwitch on="vod" />
      <SearchForm cls="vd-search" value={r.path[0] === "search" ? r.qs.get("q") || "" : ""} />
      <div className="vd-top-r">
        {/* 파트너스 지원 (탈잉 ‘튜터 지원’처럼 · 2026-11-15) — 패밀리는 수강생도 보는 스토어에서 숨겨요 (/vod/family 주소로만) */}
        <a className={"vd-ptl vd-ic-pc" + (nav === "partners" ? " on" : "")} href="#/vod/partners">파트너스 지원{nav === "partners" ? null : <span className="vd-ptl-tip" aria-hidden="true">파트너 강사로 지원하기</span>}</a>
        <a className="vd-tl vd-ic-pc" href="#/vod/my/classes" aria-label="내 강의실" title="내 강의실"><svg className="icon sm" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BOOK }} /><span>내 강의실</span></a>
        <a className="vd-ic vd-ic-pc" href="#/vod/my/likes" aria-label="찜한 강의" title="찜한 강의"><Icon n="heart" c="sm" /></a>
        {m ? <button type="button" className="vd-acct" data-v="acct" aria-haspopup="dialog" aria-label={m.name + "님 내 계정 메뉴"} onClick={() => open("acct")}><MeAv m={m} /><span className="vd-acct-n"><small>안녕하세요</small><b>{m.name}님</b></span><Icon n="chevDown" c="xs" /></button>
          : <a className="vd-login" href="#/vod/login"><span className="vd-ic-pc">로그인 · 회원가입</span><span className="vd-m-only">로그인</span></a>}
      </div></div>
      <nav className="vd-nav" aria-label="메뉴"><div className="vd-wrap vd-nav-in"><div className="vd-nav-l"><button type="button" className="vd-allcat" data-v="mega" aria-haspopup="true" aria-expanded={mega !== null ? "true" : "false"} aria-controls="vd-mega" onClick={megaBtn}><Icon n="menu" c="sm" /><span>전체 카테고리</span></button>
        {X.NAV.filter((x) => !x[3] || X.bizOn(x[3])).map((x) => <a key={x[0]} href={x[1]} className={nav === x[0] ? "on" : ""}>{x[2]}</a>)}
      </div><div className="vd-nav-r"><a href="#/vod/about" className={nav === "about" ? "on" : ""}>DOOGO CLASS 소개</a><a href="#/doinggo">두잉고</a><a href="#/center" className="vd-nav-ct">강사센터</a><KakaoBtn cls="vd-nav-kk" label="문의하기" /></div></div></nav>
      {mega !== null ? <Mega cat={mega} onPick={setMega} /> : null}
    </header>
  );
}

/* ---------- 바닥 ---------- */
function Footer({ open }) {
  const X = VOD(), S = DB().siteInfo ? DB().siteInfo() : { company: "(주)두고홀딩스" };
  const bizDigits = String(S.bizNo || "").replace(/[^0-9]/g, "");
  const tel = (v) => <a href={"tel:" + String(v).replace(/[^0-9+]/g, "")}>{v}</a>;
  const biz = [S.ceo && ["대표", S.ceo], S.bizNo && ["사업자등록번호", S.bizNo], S.mailOrderNo && ["통신판매업신고", S.mailOrderNo], S.address && ["주소", S.address], S.phone && ["고객센터", tel(S.phone)], S.email && ["이메일", <a href={"mailto:" + S.email}>{S.email}</a>], S.privacyOfficer && ["개인정보 보호책임자", S.privacyOfficer], ["호스팅 제공자", S.hosting || "Vercel Inc."]].filter(Boolean);
  const col = (t, items) => <div className="vd-gf-col" key={t}><b>{t}</b>{items.map((x) => <a key={x[0]} href={x[0]}>{x[1]}</a>)}</div>;
  const mq = (i) => [<span key={i + "a"}>YOUR SUCCESS</span>, <i key={i + "b"}>✳</i>, <span key={i + "c"} className="o">DOOGO CLASS</span>, <i key={i + "d"}>✳</i>];
  const LN = typeof window !== "undefined" ? window.CLASS_LEGAL_NOTICE : null;
  return (
    <footer className="vd-gf"><div className="vd-gf-mq" aria-hidden="true"><div className="vd-gf-mq-t">{[0, 1, 2, 3, 4, 5].map(mq)}</div></div>
      <div className="vd-wrap"><div className="vd-gf-top"><div className="vd-gf-brand"><img className="vd-logo-img" src={LOGO_SRC} alt="DOOGO CLASS" /><p>세상의 모든 직업, 배움이 되다.<br />현직 전문가에게 배우는 온라인 클래스</p>
        <div className="vd-gf-login" aria-label="로그인 바로가기"><small>로그인 바로가기</small>{[["#/center/login", "monitorPlay", "강사센터 로그인", "강사 · 코치 · 패밀리"], ["#/login", "users", "수강생 로그인", "두잉고 기수 강의실"]].map((x) => <a key={x[0]} className="vd-gf-lg" href={x[0]}><span className="vd-gf-lg-ic"><Icon n={x[1]} c="sm" /></span><span><b>{x[2]}</b><em>{x[3]}</em></span><Icon n="arrowUpRight" c="xs" /></a>)}</div></div>
        <nav className="vd-gf-grid" aria-label="바로가기">
          {col("클래스", [["#/vod", "홈"], ["#/vod/c/all?tab=vod", "VOD 강의"], X.bizOn("ebook") && ["#/vod/c/all?tab=ebook", "전자책"], X.bizOn("flive") && ["#/vod/c/all?tab=flive", "무료 LIVE"], X.bizOn("live") && ["#/vod/c/all?tab=premium", "LIVE · 오프라인 강의"], X.bizOn("free") && ["#/vod/c/all?tab=free", "무료강의"], ["#/vod/teachers", "강사진"], ["#/vod/c/soon", "오픈 예정"]].filter(Boolean))}
          {col("마이페이지", [["#/vod/my/classes", "내 강의실"], ["#/vod/my/coupons", "쿠폰"], ["#/vod/my/orders", "주문 · 결제 내역"], ["#/vod/my/account", "회원 정보 수정"]])}
          {col("DOOGO CLASS", [["#/vod/about", "두고클래스 소개"], ["#/vod/partners", "두고 파트너스"], ["#/doinggo", "두잉고"], ["#/center", "강사센터"]])}
        </nav>
        <div className="vd-gf-help"><b>도움이 필요하신가요?</b><p>수강 · 결제 · 환불 문의를 남겨 주시면<br />영업일 기준 하루 안에 답해 드려요.</p><div className="vd-gf-hbtn"><a className="vd-btn vd-btn-p" href="#/vod/my/help">1:1 문의하기 <Icon n="arrowRight" c="xs" /></a><KakaoBtn cls="vd-btn vd-btn-kakao" label="카카오톡 상담" /></div>
          {S.phone || S.hours ? <p className="vd-gf-cs">{S.phone ? <b>{tel(S.phone)}</b> : null}{S.hours ? <small>{S.hours}</small> : null}</p> : null}</div></div>
      <div className="vd-gf-bot"><div className="vd-gf-biz"><strong>{S.company || "(주)두고홀딩스"}</strong><dl>{biz.map((x) => <div key={x[0]}><dt>{x[0]}</dt><dd>{x[1]}</dd></div>)}</dl>{S.notice ? <p>{S.notice}</p> : null}
        {LN ? <p className="vd-gf-lnote">{LN.date}부터 <a href="#/terms">이용약관</a> · <a href="#/privacy">개인정보처리방침</a>이 일부 바뀌어요. 바뀌는 내용은 각 페이지 맨 위 개정 안내에서 볼 수 있어요.</p> : null}
        <p className="vd-gf-copy">© 2026 {S.company || "(주)두고홀딩스"}. All rights reserved.</p></div>
        <nav className="vd-gf-links" aria-label="약관"><a href="#/terms">이용약관</a><a href="#/privacy"><strong>개인정보처리방침</strong></a><a href="#/refund">환불정책</a><a href="#/delete-account">계정 삭제</a><button type="button" data-v="legal" data-k="oss" onClick={() => open("legal:oss")}>오픈소스 라이선스</button>{bizDigits.length === 10 ? <a href={"https://www.ftc.go.kr/bizCommPop.do?wrkr_no=" + bizDigits} target="_blank" rel="noopener">사업자정보확인</a> : null}<a href="#/vod/partners">두고 파트너스 · 입점 문의</a></nav></div></div></footer>
  );
}

/* ---------- 휴대폰 아래 메뉴 ---------- */
function Tabbar({ on, open }) {
  // 목록은 예전 vod.js VD_TABS 하나로 (2027 메뉴 개편: 홈 · 카테고리 · 검색 · 내 강의실 · 마이 — 앱에서는 ‘검색’ 자리에 ‘두잉고’)
  const T = VOD().VD_TABS();
  return (
    <nav className="vd-tabbar" aria-label="아래 메뉴">{T.map((t) => t[0] === "cat"
      ? <button key="cat" type="button" data-v="drawer" data-at="cat" aria-label="카테고리 · 전체 메뉴" onClick={() => open("drawer-cat")}><Icon n={t[2]} c="sm" /><span>{t[3]}</span></button>
      : <a key={t[0]} href={t[1]} className={on === t[0] ? "on" : undefined} aria-current={on === t[0] ? "page" : undefined}><Icon n={t[2]} c="sm" /><span>{t[3]}</span></a>)}</nav>
  );
}

/** 스토어 화면 틀 (예전 shell(nav, body, tab, cls)) — 머리띠 · 본문 · 바닥 · 아래 메뉴 + 팝업(내 계정 · 전체 메뉴 · 약관) */
export default function Shell({ nav, tab, cls, n, children }) {
  const [pop, setPop] = useState(null);
  const close = useCallback(() => setPop(null), []);
  // 주소를 옮기거나 다시 그릴 때 팝업은 닫아요 (예전 main.js 가 modal-root 를 비우던 것)
  useEffect(() => { setPop(null); }, [n]);
  // 스토어 팝업 (2026-11-24 · 와디즈처럼): 그릴 때마다 예전 vod.js popCheck 가 떠야 하는지 보고 본문 바깥(#vd-pop-root)에 한 번 띄워요
  useEffect(() => { const X = VOD(); if (X && X.popCheck) X.popCheck(); }, [n]);
  // 내려가면 머리띠 그림자 · 마이페이지 메뉴 줄이 머리띠 아래에 붙으면 아래쪽 그림자 (예전 vod.js scroll)
  useEffect(() => {
    const onSc = () => {
      const t = document.querySelector(".vd-top"); if (t) t.classList.toggle("is-sc", window.scrollY > 8);
      const nv = document.querySelector(".vd-my-nav"); if (nv && t) nv.classList.toggle("stuck", nv.scrollWidth > nv.clientWidth + 1 && Math.abs(nv.getBoundingClientRect().top - t.getBoundingClientRect().bottom) < 2 && window.scrollY > 8);
    };
    onSc(); window.addEventListener("scroll", onSc, { passive: true });
    return () => window.removeEventListener("scroll", onSc);
  }, []);
  const m = VOD().me();
  return (
    <div className={"vd" + (cls ? " " + cls : "")}>
      <Header nav={nav} open={setPop} />
      <main className="vd-main">{children}</main>
      <Footer open={setPop} />
      <Tabbar on={tab || ""} open={setPop} />
      {pop === "acct" && m ? <AcctMenu m={m} onClose={close} /> : null}
      {pop === "drawer" || pop === "drawer-cat" ? <Drawer m={m} onClose={close} at={pop === "drawer-cat" ? "cat" : ""} /> : null}
      {pop && pop.indexOf("legal:") === 0 ? <LegalModal k={pop.slice(6)} onClose={close} /> : null}
    </div>
  );
}
