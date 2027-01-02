"use client";
/* 스토어 홈 (/vod) — 예전 vod.js pageHome 을 React 로 (Next.js 전환 · 스토어 공개 화면)
 *  배너(끝에서 처음으로 같은 방향으로 이어져요 · 10초마다(VOD.HERO_MS · 2026-11-30 예전 5초의 2배) · 멈춤 · 휴대폰 밀기) → 카테고리 아이콘(없으면 분야 알약)
 *  → 탐색 카드 3개(2027-01-02) → 홈 화면 섹션 (마스터 › 홈 꾸미기 순서 · 켜기 · 키워드 칸 뒤에 직업 사진 카드 8개): BEST · 학습 시스템 · 전자책 · 분야별 탭 · NEW · 무료 LIVE · 얼리버드 · 프리미엄 · 무료 · 오픈 예정 · 배우고 싶은 직업과 기술 · 강사진 · 강사 참여(2027-01-02)
 *  · 어떤 배너 · 섹션 · 클래스를 어떤 순서로 보여 줄지는 예전 계산 그대로 (VOD.liveBanners · homeRails · railItems · catTabs · teachHome)
 *  · 배너 몇 번째 · 멈춤 · 고른 분야 탭은 예전처럼 다른 화면에 다녀와도 남아요 (VOD.homeUi)
 *  · 검색 · 공유 미리보기는 서버가 예전처럼 넣어요 (app/(react)/layout.js → pagemeta) */
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Shell from "./Shell.jsx";
import Card, { AnyCard } from "./Card.jsx";
import { TcCard } from "./TeachersPage.jsx";
import { Pager } from "./ListPage.jsx";
import { Prog, TeachArrows } from "./Rail.jsx";
import SysMock from "./Mocks.jsx";
import Icon from "../lib/Icon.jsx";
import { Eg, useMotion } from "../lib/motion.jsx";
import { VOD, toast } from "../lib/legacy.js";
import { usePageLike } from "./pageActs.js";

const TITLE = "두고클래스 DOOGO CLASS | 세상의 모든 직업, 배움이 되다"; // 기본값 — 문구는 VOD.STORE_TITLE 한 곳 (전체 메뉴 로고 아래 문구와 같이 · 2027-01-01 방향성 문서)
const TAGC = { red: "red", blue: "blue", pink: "pink", yellow: "yellow", orange: "orange", green: "green" };
const PAUSE = '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';
const lines = (t) => String(t || "").split("\n").map((x, i) => <Fragment key={i}>{i ? <br /> : null}{x}</Fragment>);
/** 그림 주소 → props (이 기기에 넣어 둔 그림 idb: 은 빈 그림 + data-idb → VOD.hydrate 가 채워요) */
function imgP(u, at) {
  const r = VOD().imgSrcOf(u), o = { [at]: r.v };
  if (r.idb) o["data-idb"] = r.idb;
  return o;
}

/* ---------- 정식 오픈 배너 (2026-12-28 카운트다운 · 2027-01-01 ‘○년 ○월 ○일, 두고클래스가 정식 오픈했어요’ · 예전 vod.js cdSlide 와 같은 모양) ----------
 *  배너 맨 앞(VOD.heroBanners) · 1초마다 남은 일 · 시간 · 분 · 초가 줄고 0이 되면 그 자리에서 밝은 분홍 ‘정식 오픈’ 배너(색종이 · OPEN 도장)로 바뀌어요 */
function CdSlide({ b, on, i, clone }) {
  const X = VOD(), [, setT] = useState(0);
  const open = X.now() >= b.at, day = X.cdDayLabel(b.day);
  useEffect(() => { if (open) return undefined; const k = setInterval(() => setT((n) => n + 1), 1000); return () => clearInterval(k); }, [open]);
  return (
    <a className={"vd-slide vd-cdsl" + (open ? " open" : "") + (on ? " on" : "")} href={b.href} data-i={clone ? "" : i} data-cdat={b.at} data-cdday={b.day} tabIndex={on ? 0 : -1} aria-hidden={clone ? "true" : undefined}>
      {open ? <span className="vd-cd-conf" aria-hidden="true" dangerouslySetInnerHTML={{ __html: X.CD_CONF_HTML || "" }} /> : null}
      {open ? <div className="vd-slide-t"><small>{"GRAND OPEN · " + b.day.replace(/-/g, ".")}</small><b>{X.cdOpenDay(b.day)},<br />두고클래스가 <em>정식 오픈</em>했어요</b><p>세상의 모든 직업, 배움이 되다. <span className="vd-cd-more">지금 둘러보세요 <Icon n="arrowRight" c="xs" /></span></p></div>
        : <div className="vd-slide-t"><small>OPEN COUNTDOWN</small><b>두고클래스<br />정식 오픈까지</b><p>{day + " 0시 정식 오픈"} <Icon n="arrowRight" c="xs" /></p></div>}
      {open ? <span className="vd-cd-open" aria-hidden="true"><b>OPEN</b><small>{day}</small></span>
        : <span className="vd-cd-cells">{X.cdLeft(b.at).map((n, k) => <Fragment key={k}>{k ? <i aria-hidden="true">:</i> : null}<span className="vd-cd-u"><b>{String(n).padStart(2, "0")}</b><small>{X.CD_UNITS[k]}</small></span></Fragment>)}</span>}
    </a>
  );
}

/* ---------- 새해 인사 배너 (2027-01-01 · 1월 한 달 배너 맨 앞 · 예전 vod.js nySlide 와 같은 사진 · 글 VOD.nyInner)
 *  2027-01-02 실사 리브랜딩: 누르는 곳 없음 — <a> 대신 <div>(is-static · 탭 키로 멈추지 않음) ---------- */
function NySlide({ b, on, i, clone }) {
  return <div className={"vd-slide vd-nysl is-static" + (on ? " on" : "")} data-i={clone ? "" : i} role="group" aria-roledescription="배너" aria-label={(b.year || "") + " 새해 인사"} aria-hidden={clone ? "true" : undefined} dangerouslySetInnerHTML={{ __html: VOD().nyInner(b) }} />;
}

/* ---------- 브랜드 배너 (2027-01-02 · ‘세상의 모든 직업, 배움이 되다.’ · 새해 인사 · 정식 오픈 다음 · 예전 vod.js brandSlide 와 같은 글 · 그림 VOD.brandInner) ---------- */
function BrandSlide({ b, on, i, clone }) {
  return <a className={"vd-slide vd-bdsl" + (on ? " on" : "")} href={b.href} data-i={clone ? "" : i} tabIndex={on ? 0 : -1} aria-hidden={clone ? "true" : undefined} dangerouslySetInnerHTML={{ __html: VOD().brandInner() }} />;
}

/* ---------- 강사 참여 칸 (2027-01-02 · 강사진 바로 뒤 · 예전 vod.js joinBand 와 같은 글 VOD.JOIN) ---------- */
function Join({ r }) {
  const J = VOD().JOIN || { p: "", a: ["강사 지원하기", "#/vod/recruit"], b: ["두고 파트너스 알아보기", "#/vod/partners"] };
  return (
    <section className="vd-sec vd-join" aria-labelledby="vd-join-h"><div className="vd-join-in">
      <div className="vd-join-t">{r.tag ? <span className="vd-join-k">{r.tag}</span> : null}<Eg as="h2" t={r.t} id="vd-join-h" /><p data-rv="fade">{J.p}</p>
        <div className="vd-join-cta"><a className="vd-btn vd-btn-p" href={r.more || J.a[1]}>{J.a[0]}<Icon n="arrowRight" c="xs" /></a><a className="vd-btn vd-btn-o" href={J.b[1]}>{J.b[0]}</a></div></div>
      <span className="vd-join-art" aria-hidden="true"><img className="vd-join-mic" src="assets/vod/hero3d/mic.webp" alt="" width="403" height="560" loading="lazy" decoding="async" /><img className="vd-join-cam" src="assets/vod/hero3d/cam.webp" alt="" width="560" height="500" loading="lazy" decoding="async" /></span>
    </div></section>
  );
}

/* ---------- 첫 화면 브랜드 줄 (2027-01-01 대표님 방향성 문서 · 예전 vod.js brandBand 와 같은 글 VOD.BRAND) ----------
 *  자리: ‘배우고 싶은 직업과 기술’ 아래 · 강사진 위 (VOD.homeBlocks 의 k: "brand" · 2027-01-01 대표님 요청으로 배너 위에서 옮김) */
function Brand() {
  const B = VOD().BRAND || { k: "DOOGO CLASS", h: ["세상의 모든 직업, ", "배움", "이 되다."], p: "" };
  return (
    <section className="vd-brand vd-brand-mid" aria-labelledby="vd-brand-h"><div className="vd-brand-in">
      <div className="vd-brand-t"><small>{B.k}</small><h1 id="vd-brand-h">{B.h[0]}<em>{B.h[1]}</em>{B.h[2]}</h1>{B.p ? <p>{B.p}</p> : null}</div>
      <div className="vd-brand-cta"><a className="vd-btn vd-btn-p" href="#/vod/c/all">클래스 둘러보기 <Icon n="arrowRight" c="xs" /></a><a className="vd-btn vd-btn-o" href="#/vod/teachers">강사진 보기</a></div>
    </div></section>
  );
}

/* ---------- 배너 (예전 slide · wireSwipe) ---------- */
function Hero({ bs }) {
  const X = VOD(), n = bs.length, off = n > 1 ? 1 : 0;
  const first = useRef(null);
  if (first.current === null) { const s0 = Math.min(X.homeUi().slide, Math.max(0, n - 1)); X.homeUi({ slide: s0 }); first.current = s0; }
  const cur = useRef(first.current), jump = useRef(0);
  const [st, setSt] = useState(() => ({ i: first.current, pos: first.current + off, anim: false }));
  const [paused, setPaused] = useState(() => X.homeUi().paused);
  const [restart, setRestart] = useState(0);
  // 끝에서 처음으로 넘어갈 때도 같은 방향으로: 양 끝 복제 배너까지 움직인 뒤, 진짜 배너 자리로 순간 이동
  const slide = useCallback((d, to) => {
    if (!n) return;
    const raw = to != null ? to : cur.current + d, i = ((raw % n) + n) % n;
    cur.current = i; X.homeUi({ slide: i });
    clearTimeout(jump.current);
    setSt({ i, pos: raw + off, anim: true });
    jump.current = setTimeout(() => setSt({ i, pos: i + off, anim: false }), 640);
  }, [X, n, off]);
  useEffect(() => () => clearTimeout(jump.current), []);
  useEffect(() => {
    if (paused || n < 2) return undefined;
    const t = setInterval(() => slide(1), X.HERO_MS || 10000);
    return () => clearInterval(t);
  }, [X, paused, n, slide, restart]);
  // 휴대폰: 옆으로 밀면 넘기고 (자동 넘김은 처음부터 다시), 민 뒤의 누름은 막아요
  const sw = useRef({ x0: null, y0: 0, moved: false });
  const onTs = (e) => { sw.current = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, moved: false }; };
  const onTe = (e) => {
    const s = sw.current; if (s.x0 == null) return;
    const dx = e.changedTouches[0].clientX - s.x0, dy = e.changedTouches[0].clientY - s.y0; s.x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { s.moved = true; slide(dx < 0 ? 1 : -1); if (!paused) setRestart((k) => k + 1); }
  };
  const onCl = (e) => { if (sw.current.moved) { e.preventDefault(); sw.current.moved = false; } };
  if (!n) return null;
  const loop = n > 1 ? [bs[n - 1]].concat(bs, [bs[0]]) : bs;
  return (
    <section className="vd-hero"><div className="vd-hero-vp"><div className={"vd-hero-track" + (st.anim ? " anim" : "")} id="vd-hero" style={{ "--i": st.pos }} onTouchStart={onTs} onTouchEnd={onTe} onClickCapture={onCl}>
      {loop.map((b, j) => {
        const i = j - off, clone = i < 0 || i >= n, on = i === st.i, p = b.pid ? X.product(b.pid) : null, ph = b.img || (p ? X.phOf(p) : ""), href = b.href || (p ? "#/vod/p/" + p.id : "#/vod/c/all");
        const hi = !clone && i === first.current ? "high" : undefined;
        if (b.kind === "ny") return <NySlide key={j} b={b} on={on} i={i} clone={clone} />;
        if (b.kind === "cd") return <CdSlide key={j} b={b} on={on} i={i} clone={clone} />;
        if (b.kind === "brand") return <BrandSlide key={j} b={b} on={on} i={i} clone={clone} />;
        if (b.kind === "img") {
          const pc = b.pc || b.m, m = b.m || "";
          return <a key={j} className={"vd-slide img" + (b.fit === "contain" ? " fit" : "") + (on ? " on" : "")} href={href} target={b.newTab ? "_blank" : undefined} rel={b.newTab ? "noopener" : undefined} style={{ "--a": b.bg || (b.color || [])[0] || "#111" }} data-i={clone ? "" : i} tabIndex={on ? 0 : -1} aria-hidden={clone ? "true" : undefined}>
            <picture>{m && m !== pc ? <source media="(max-width: 639px)" {...imgP(m, "srcSet")} /> : null}<img {...imgP(pc, "src")} fetchPriority={hi} alt={clone ? "" : b.alt || String(b.title || "").replace(/\n/g, " ")} draggable="false" /></picture></a>;
        }
        const sk = String(b.sticker || "").split("\n"), art = X.heroArtOf ? X.heroArtOf(b) : null, yr = X.heroYear ? X.heroYear(b) : null, op = X.slideOpen ? X.slideOpen(b, p) : null;
        return (
          <a key={j} className={"vd-slide" + (b.dark && b.art !== "recruit" ? " dark" : "") + (art ? " art art-" + b.art : "") + (op ? " has-open" : "") + (on ? " on" : "")} href={href} style={{ "--a": (b.color || [])[0] || "#111", "--b": (b.color || [])[1] || (b.color || [])[0] || "#333" }} data-i={clone ? "" : i} tabIndex={on ? 0 : -1} aria-hidden={clone ? "true" : undefined}>
            <div className="vd-slide-t">{b.eyebrow ? <small>{b.eyebrow}</small> : null}<b>{yr ? <><i className="vd-yr">{yr[0]}</i><br />{lines(yr[1])}</> : lines(b.title)}</b>{b.sub ? <p>{b.sub} <Icon n="arrowRight" c="xs" /></p> : null}</div>
            {art ? <><span className="vd-art" aria-hidden="true">{art.items.map((x) => <img key={x[0]} className={"vd-art-" + x[0]} src={"assets/vod/hero3d/" + x[1] + ".webp"} alt="" draggable="false" decoding="async" />)}</span>{b.art !== "recruit" && ph ? <img className="vd-slide-ph" src={ph} fetchPriority={hi} alt="" /> : null}</>
              : b.sticker ? <span className="vd-burst"><b>{sk.map((l, k) => <span key={k} style={{ "--k": k }}>{l}</span>)}</b></span> : ph ? <img className="vd-slide-ph" src={ph} fetchPriority={hi} alt="" /> : null}
            {/* 오픈 별 스티커 (2027-01-01 부알남 정식 오픈 · 예전 openStk 와 같은 모양) — 배너 클래스가 오픈 당일 ‘오늘 / 오픈!’ · 13일 동안 ‘NEW / OPEN’ */}
            {op ? <span className={"vd-slide-open vd-slide-open-" + op.k} aria-hidden="true"><b>{op.lines.map((l, k) => <span key={k}>{l}</span>)}</b></span> : null}
          </a>
        );
      })}
    </div></div>
      <div className="vd-wrap vd-hero-ctl"><div className="vd-dots">{bs.map((b, i) => <button key={i} type="button" className={i === st.i ? "on" : ""} data-v="slide-to" data-i={i} aria-label={i + 1 + "번째 배너"} onClick={() => slide(0, i)} />)}</div>
        <button type="button" className="vd-ctl" data-v="pause" aria-label={paused ? "자동 넘김 켜기" : "자동 넘김 멈추기"} onClick={() => setPaused((v) => X.homeUi({ paused: !v }).paused)}>{paused ? <Icon n="play" c="xs" /> : <svg className="icon xs" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PAUSE }} />}</button>
        <span className="vd-hero-cnt"><b>{st.i + 1}</b> / {n}</span>
        <button type="button" className="vd-ctl" data-v="slide" data-d="-1" aria-label="이전 배너" onClick={() => slide(-1)}><Icon n="chevLeft" c="sm" /></button>
        <button type="button" className="vd-ctl" data-v="slide" data-d="1" aria-label="다음 배너" onClick={() => slide(1)}><Icon n="chevRight" c="sm" /></button></div>
    </section>
  );
}

/* ---------- 카테고리 아이콘 (없으면 분야 알약)
 *  2027-01-02 실사 리브랜딩: 세부 분야 전부 한 줄 · PC 좌우 화살표 · 마우스로 끌기 · 휴대폰 손가락으로 밀기(2줄) · 강의 없는 분야(준비 중)는 뒤로 · 흐리게
 *  (예전 vod.js tilesNav 와 같은 VOD.homeTiles) ---------- */
function Tiles() {
  const X = VOD(), tl = X.homeTiles ? X.homeTiles() : (X.V().tiles || []).filter((t) => t.on !== false && t.label && X.tileBiz(t));
  if (!tl.length) return <nav className="vd-pills" aria-label="분야" data-rv-kids=""><a className="vd-pill on" href="#/vod/c/all">전체</a>{X.cats().map((c) => <a key={c.key} className="vd-pill" href={"#/vod/c/" + c.key}>{c.label}</a>)}{X.bizOn("ebook") ? <a className="vd-pill" href="#/vod/c/all?tab=ebook">전자책</a> : null}{X.bizOn("live") ? <a className="vd-pill" href="#/vod/c/all?tab=premium">LIVE · 오프라인 강의</a> : null}</nav>;
  const nav = (
    <nav className="vd-tiles is-strip" id="vd-tiles" data-drag="" aria-label="직업 분야 바로가기" style={{ "--c": Math.max(4, Math.ceil(tl.length / 2)) }}>{tl.map((t, i) => (
      <a key={t.id || i} className={"vd-tile" + (t.soon ? " is-soon" : "")} href={t.href || "#/vod/c/all"} style={{ "--d": (Math.min(i, 12) * 0.035).toFixed(3) + "s" }} title={t.soon ? "클래스 준비 중" : undefined}><span className="vd-tile-ic">{t.img ? <img {...imgP(t.img, "src")} alt="" width="56" height="56" draggable="false" loading={i > 9 ? "lazy" : undefined} /> : <Icon n="grid" />}{t.badge ? <em>{t.badge}</em> : null}</span><b>{t.label}</b>{t.soon ? <small>{X.TILE_SOON || "준비 중"}</small> : null}</a>
    ))}</nav>
  );
  return <div className="vd-tbar"><TeachArrows id="vd-tiles" what="분야 보기" cls="vd-tnav" wrap={nav} /></div>;
}

/* ---------- 탐색 카드 3개 (2027-01-02 8개 대분류 MasterPlan §5 · 아이콘 바로가기 바로 아래 · 예전 vod.js exploreSec 와 같은 VOD.EXPLORE) ---------- */
function Explore() {
  const X = VOD(), ex = X.EXPLORE || [];
  if (!ex.length) return null;
  return (
    <nav className="vd-exp" aria-label="직업 탐색">{ex.map((x) => (
      <a key={x.k} className={"vd-exp-c" + (x.ph ? " is-ph" : "")} href={x.h}><span className="vd-exp-ic"><img src={x.ph || X.tileImg(x.img)} alt="" width={x.ph ? 96 : 44} height={x.ph ? 96 : 44} loading="lazy" decoding="async" draggable="false" /></span><span className="vd-exp-t"><b>{x.t}</b><small>{x.d}</small></span><Icon n="chevRight" c="xs" /></a>
    ))}</nav>
  );
}
/* ---------- ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개 (PC 4×2 · 휴대폰 2×4 · 예전 vod.js jobsSec 와 같은 VOD.groupTree · JOBS8)
 *  클래스가 없는 대분류는 ‘클래스 준비 중’ (흐리게 · 있는 것처럼 보이지 않게)
 *  2027-01-02 실사 리브랜딩: 클래스 있는 분야 먼저 4장 · ‘더보기’를 누르면 나머지(준비 중은 맨 뒤)가 펼쳐져요 ---------- */
function Jobs8() {
  const X = VOD(), gt = X.groupTree ? X.groupTree() : [], J = X.JOBS8 || { t: "어떤 직업을 배우고 싶으세요?", more: "전체 직업 찾아보기", show: 4, open: "더보기", close: "접기" }, [open, setOpen] = useState(false);
  if (!gt.length) return null;
  const more = gt.length > (J.show || 4);
  return (
    <section className="vd-sec vd-j8s" aria-labelledby="vd-j8-h"><div className="vd-sec-h"><div className="vd-sec-t"><h2 id="vd-j8-h">{J.t}</h2></div><div className="vd-sec-r"><a className="vd-more" href="#/vod/c/jobs">{J.more}<Icon n="arrowRight" c="xs" /></a></div></div>
      <div className={"vd-j8" + (open ? " is-open" : "")} id="vd-j8-list">{gt.map((g) => (
        <a key={g.key} className={"vd-j8-c" + (g.n ? "" : " is-soon")} href={g.h}><img src={g.photo} alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false" /><span className="vd-j8-t"><b>{g.label}</b><small>{g.n ? g.n + "개 클래스" : "클래스 준비 중"}</small></span></a>
      ))}</div>
      {more ? <button type="button" className="vd-j8-more" data-v="j8more" aria-expanded={open ? "true" : "false"} aria-controls="vd-j8-list" onClick={() => setOpen(!open)}><span>{open ? J.close : J.open}</span><em>+{gt.length - (J.show || 4)}</em><Icon n="chevDown" c="xs" /></button> : null}</section>
  );
}

/* ---------- 섹션들 ---------- */
const Tag = ({ r }) => (r.tag ? <span className={"vd-tag vd-tag-" + TAGC[r.color]} data-rv="fade">{r.tag}</span> : null);
function Rail({ r, items, onLike }) {
  if (!items.length) return null;
  const id = "vd-r-" + (r.k === "best" ? "now" : r.k);
  return (
    <section className="vd-sec"><div className="vd-sec-h"><div className="vd-sec-t"><Tag r={r} /><Eg as="h2" t={r.t} /></div>
      <div className="vd-sec-r">{r.more ? <a className="vd-more" href={r.more}>전체보기<Icon n="chevRight" c="xs" /></a> : null}<Pager id={id} /></div></div>
      <div className="vd-row" id={id} data-rv-kids="">{items.map((it, i) => <AnyCard key={i} it={it} o={r.rank && i < 3 ? { rank: i + 1 } : null} onLike={onLike} />)}</div></section>
  );
}
function Why({ r }) {
  const X = VOD();
  return (
    <section className="vd-sec vd-why"><div className="vd-why-in"><div className="vd-why-h">{r.tag ? <span className="vd-why-k" data-rv="fade">{r.tag}</span> : null}<Eg as="h2" t={r.t} /><p data-rv="fade">강의만 팔지 않아요. 결제한 날부터 실제로 해 보는 날까지, 강의실 · 자료 · AI 조교 · 강사님 코칭이 함께 움직여요.</p><a className="vd-why-more" href={r.more || "#/vod/about"}>DOOGO CLASS가 다른 이유 <Icon n="arrowRight" c="xs" /></a></div>
      <div className="vd-why-g" data-rv-kids="">{X.SYS.map((x, i) => <div key={x[0]} className="vd-why-c"><div className={"vd-mk vd-mk-" + x[0]} aria-hidden="true"><SysMock k={x[0]} /></div><small>0{i + 1}</small><b>{x[1]}</b><p>{x[2]}</p></div>)}</div></div></section>
  );
}
// 분야별: 탭을 누르면 그 분야의 판매 중인 클래스만 (줄은 새로 — 넘기던 자리는 처음으로) · VOD 강의만(전자책 · 종이책 · LIVE · 오프라인 빼요 · 2026-12-13)
//  맨 앞 ‘전체’ 탭(2026-12-13): 모든 VOD 강의 · 정한 강사 순서가 먼저 (VOD.catTabs · allTabItems) · 줄에 그릴 강의는 VOD.hcatRow(분야 탭 6개 · 전체 탭은 모두)
//  · 아래 글자는 VOD.hcatMore · 그 옆 숫자는 VOD.hcatNum(누르면 가는 화면의 클래스 수 · 2026-12-13) (예전 화면과 같이 씀)
function CatSec({ r, onLike }) {
  const X = VOD(), cs = X.catTabs(r).filter((t) => t.on && t.items.length).map((t) => [t.c, t.items]);
  const [k, setK] = useState(() => X.homeUi().hcat);
  if (!cs.length) return null;
  const cur = cs.find((x) => x[0].key === k) || cs[0];
  const pick = (key) => { X.homeUi({ hcat: key }); setK(key); };
  return (
    <section className="vd-sec vd-hcat"><div className="vd-sec-h"><div className="vd-sec-t"><Tag r={r} /><Eg as="h2" t={r.t} /></div><div className="vd-sec-r"><a className="vd-more" href={r.more || "#/vod/c/all"}>전체 클래스<Icon n="chevRight" c="xs" /></a></div></div>
      <div id="vd-hcat"><div className="vd-hcat-tabs" role="tablist" aria-label="분야">{cs.map((x) => <button key={x[0].key} type="button" role="tab" aria-selected={String(x === cur)} className={x === cur ? "on" : ""} data-v="hcat" data-k={x[0].key} onClick={() => pick(x[0].key)}>{x[0].label}<small>{x[1].length}</small></button>)}</div>
        <div key={cur[0].key} className="vd-row" id="vd-r-cat">{X.hcatRow(cur[0], cur[1]).map((p) => <Card key={p.id} p={p} onLike={onLike} />)}</div>
        <div className="vd-hcat-f"><a className="vd-hcat-all" href={"#/vod/c/" + cur[0].key}>{X.hcatMore(cur[0])} <b>{X.hcatNum(cur[0])}</b><Icon n="chevRight" c="xs" /></a><Pager key={cur[0].key} id="vd-r-cat" /></div></div></section>
  );
}
// 다루는 부업: 세 줄로 흘러가는 칩 (같은 칩을 한 번 더 이어 붙여 끊김 없이) · ♡ 로 찜
function Topics({ r, onTopic }) {
  const X = VOD(), tp = X.V().topics || [], mine = X.myTopics(), rows = [0, 1, 2].map((i) => tp.filter((_, j) => j % 3 === i));
  if (!tp.length) return null;
  const chip = (t, dup, key) => { const on = mine.indexOf(t) >= 0; return <button key={key} type="button" className={"vd-tchip" + (on ? " on" : "")} data-v="topic" data-t={t} aria-pressed={String(on)} tabIndex={dup ? -1 : undefined} aria-hidden={dup ? "true" : undefined} onClick={() => onTopic(t)}>{t}<Icon n="heart" c="xs" /></button>; };
  return (
    <section className="vd-sec vd-topics"><div className="vd-topics-h"><Eg as="h2" t={r.t} /><p data-rv="">배우고 싶은 직업 · 기술을 찜해 주세요. <b>찜이 많은 분야부터 강사님을 먼저 찾아요.</b><small>마우스를 올리면 멈춰요 · <a href="#/vod/my/likes?t=topics">내가 찜한 분야 보기 ›</a></small></p></div>
      {rows.map((x, ri) => <div key={ri} className={"vd-chiprow" + (ri % 2 ? " rev" : "")} data-rv="fade" style={{ "--d": ri * 0.12 + "s" }}><div className="vd-chipmq" style={{ "--dur": 48 + ri * 8 + "s" }}>{x.map((t, k) => chip(t, false, "a" + k))}{x.map((t, k) => chip(t, true, "b" + k))}</div></div>)}</section>
  );
}
function Teach({ r }) {
  const list = VOD().teachHome(r).slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="vd-sec vd-teach"><div className="vd-teach-h"><a className="vd-teach-link" href="#/vod/teachers"><Eg as="h2">강사진</Eg><span data-rv="fade">Teachers</span><Icon n="chevRight" c="sm" /></a><p data-rv="fade">현장에서 쌓은 경험을 나누는 전문가</p><a className="vd-more vd-teach-more" href="#/vod/teachers">강사진 전체보기<Icon n="chevRight" c="xs" /></a></div>
      <div className="vd-teach-box"><div className="vd-teach-g vd-teach-rail" id="vd-r-teach" data-rv-kids="" data-drag="">{list.map((t, i) => <TcCard key={t.iid} t={t} i={i} />)}</div><TeachArrows id="vd-r-teach" /></div><Prog id="vd-r-teach" /></section>
  );
}

export default function HomePage({ n, moved }) {
  const X = VOD(), onLike = usePageLike();
  const onTopic = useCallback((k) => { const on = VOD().topicFlip(k); window.ReactApp.redraw(); toast(!on ? "‘" + k + "’ 찜을 풀었어요." : "‘" + k + "’ 클래스가 열리면 알려 드릴게요."); }, []);
  useMotion(n, moved);
  useEffect(() => {
    if (VOD().applyMeta) VOD().applyMeta(); else document.title = VOD().STORE_TITLE || TITLE; // 제목 · 설명 · 대표 주소 (shared/seo.js · 2027-01)
    if (window.applyStudentTheme) window.applyStudentTheme(null);
    try { sessionStorage.setItem("dc:last", window.ROUTE.hash); } catch (e) { /* 기억만 못 해요 */ }
    if (moved) window.scrollTo(0, 0);
    const root = document.getElementById("root"); if (root && X.hydrate) X.hydrate(root);
  }, [n, moved, X]);
  const bs = X.heroBanners ? X.heroBanners() : X.liveBanners(); // 맨 앞 = 새해 인사(1월) · 정식 오픈(있으면) · 브랜드(세상의 모든 직업, 배움이 되다)
  return (
    <Shell nav="home" tab="home" n={n}>
      <Hero bs={bs} />
      <div className="vd-wrap"><Tiles /><Explore />
        {(X.homeBlocks ? X.homeBlocks() : X.homeRails().filter((r) => r.on && (!r.biz || X.bizOn(r.biz)))).map((r) => (r.k === "brand" ? <Brand key={r.k} /> : r.k === "jobs" ? <Jobs8 key={r.k} /> : r.k === "join" ? <Join key={r.k} r={r} /> : r.k === "why" ? <Why key={r.k} r={r} /> : r.k === "cat" ? <CatSec key={r.k} r={r} onLike={onLike} /> : r.k === "topics" ? <Topics key={r.k} r={r} onTopic={onTopic} /> : r.k === "teach" ? <Teach key={r.k} r={r} /> : <Rail key={r.k} r={r} items={X.railItems(r)} onLike={onLike} />))}
      </div>
    </Shell>
  );
}
