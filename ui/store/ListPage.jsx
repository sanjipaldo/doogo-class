"use client";
/* 클래스 목록 — 예전 vod.js pageAll · listPage 를 React 로 (Next.js 전환 · 스토어 공개 화면)
 *  · 전체 클래스 /vod/c/all · 대분류 /vod/c/<대분류> · 분야 /vod/c/<분야> (?tab= 종류 · ?sort= 순서) · 전체 직업 찾아보기 /vod/c/jobs (2027-01-02)
 *  · 오픈 예정 /vod/c/soon · BEST /vod/c/best · 새로 열린 /vod/c/new · 무료 특강 /vod/c/free · 없는 분야 · 검색 /vod/search?q=
 *  · 강사 클래스 모아 보기 /vod/c/teacher?t=<강사>(&k=종류) — 강사 페이지 ‘○○의 클래스 보기 →’ (2026-12-10)
 *  · 어떤 클래스를 어떤 순서로 보여 줄지는 예전 계산 그대로 (VOD.allView · listView) */
import { Fragment, useEffect, useLayoutEffect, useState } from "react";
import Shell from "./Shell.jsx";
import Card, { AnyCard } from "./Card.jsx";
import { EmptyBox } from "./TeachersPage.jsx";
import Icon from "../lib/Icon.jsx";
import { useMotion } from "../lib/motion.jsx";
import { VOD, go, storeRoute } from "../lib/legacy.js";
import { usePageLike } from "./pageActs.js";

const TITLE = "두고클래스 DOOGO CLASS"; // 2027-01-01 방향성 문서 (예전 ‘DOOGO CLASS — 돈 되는 클래스’)

/** 가로 줄 넘기기 (예전 pager + wireRails 의 쪽수 표시) — 줄(id)을 넘기면 지금 쪽 / 전체 쪽 · 끝이면 버튼이 꺼져요 */
export function Pager({ id }) {
  const [st, setSt] = useState({ cur: 1, total: 1 });
  // 그리자마자(화면에 보이기 전에) 쪽수를 재요 — 예전 화면처럼 첫 화면부터 ‘1 / 2’ (useEffect 면 잠깐 ‘1 / 1’ · 다음 버튼 꺼짐이 보였어요)
  useLayoutEffect(() => {
    const el = document.getElementById(id); if (!el) return undefined;
    const upd = () => { const i = VOD().railInfo(el); setSt((s) => (s.cur === i.cur && s.total === i.total ? s : i)); };
    let t = 0; const onSc = () => { clearTimeout(t); t = setTimeout(upd, 60); };
    el.addEventListener("scroll", onSc, { passive: true }); upd();
    return () => { el.removeEventListener("scroll", onSc); clearTimeout(t); };
  });
  const move = (d) => { const el = document.getElementById(id); if (el) { const r = VOD().railStep(el); el.scrollBy({ left: d * r.step * r.per, behavior: "smooth" }); } };
  return (
    <div className={"vd-pager" + (st.total <= 1 ? " one" : "")} data-pager={id}><span className="vd-pager-n"><b>{st.cur}</b> / {st.total}</span>
      <button type="button" data-v="rail" data-r={id} data-d="-1" aria-label="이전" disabled={st.cur <= 1} onClick={() => move(-1)}><Icon n="chevLeft" c="sm" /></button>
      <button type="button" data-v="rail" data-r={id} data-d="1" aria-label="다음" disabled={st.cur >= st.total} onClick={() => move(1)}><Icon n="chevRight" c="sm" /></button></div>
  );
}

/** 정렬 줄 */
function Sorts({ s, href }) {
  return <div className="vd-sorts">{VOD().SORTS.map((x) => <a key={x[0]} className={s === x[0] ? "on" : ""} href={href(x[0])}>{x[1]}</a>)}</div>;
}

/* ---------- 전체 클래스 · 대분류 · 분야 (2027-01-02 8개 대분류: /vod/c/<대분류> 도 여기 · 예전 pageAll 과 같은 모양) ---------- */
function All({ ck, onLike }) {
  // 소분류(2027 메뉴 개편 · ?sub=) — 분야를 골랐을 때만 · 종류 탭 · 정렬 주소에도 소분류를 이어 붙여요 (예전 pageAll 과 같음)
  const X = VOD(), v = X.allView(ck), { cat, gk, grp, gl, gdesc, gcats, lb, pk, want, avail, tab, s, off, secs, total, subs, sub, subL } = v, url = (t, c, srt) => X.allUrl(t, c, srt, c && cat ? sub : ""), G = X.GSEC, TABN = X.ALL_TABN, cl = cat ? X.catOf(cat).label : "";
  const GR = (window.DC_CATS && window.DC_CATS.GROUPS) || [];
  return (
    <div className="vd-wrap vd-all">
      {pk ? <nav className="vd-tp-bc vd-all-bc" aria-label="위치"><a href={url(tab, "")}>전체 클래스</a><Icon n="chevRight" c="xs" />
        {gk ? <span>{gl}</span> : <>{grp ? <><a href={X.allUrl(tab, grp)}>{gl}</a><Icon n="chevRight" c="xs" /></> : null}{sub ? <><a href={X.allUrl(tab, cat)}>{cl}</a><Icon n="chevRight" c="xs" /><span>{subL}</span></> : <span>{cl}</span>}</>}</nav> : null}
      <h1 className="vd-h1">{pk ? <>{lb} <small>{total}개</small></> : tab === "all" ? "전체 클래스" : G[tab][0]}</h1>
      {gk && gdesc ? <p className="vd-all-desc">{gdesc}</p> : null}
      {off ? <div className="vd-biz-off"><Icon n="bell" c="sm" /><div><b>{G[want][0]}는 지금 준비 중이에요</b><p>지금 DOOGO CLASS는 VOD{X.bizOn("ebook") ? " · 전자책" : ""} 클래스로 만나요. 열리면 가장 먼저 알려 드릴게요.</p></div></div> : null}
      <nav className="vd-gtabs" aria-label="강의 종류"><a href={url("all", pk)} className={tab === "all" ? "on" : ""}>전체</a>{avail.map((k) => <a key={k} href={url(k, pk)} className={tab === k ? "on" : ""}>{TABN[k]}</a>)}</nav>
      {GR.length ? <nav className="vd-pills vd-gpills" aria-label="대분류"><a className={"vd-pill" + (grp ? "" : " on")} href={X.allUrl(tab, "")}>전체</a>{GR.map((g) => <a key={g.key} className={"vd-pill" + (g.key === grp ? " on" : "")} href={X.allUrl(tab, g.key)} aria-current={g.key === grp ? "true" : undefined}>{g.label}</a>)}</nav> : null}
      {grp && gcats.length ? <nav className="vd-pills vd-cpills" aria-label="세부 분야"><a className={"vd-pill" + (cat ? "" : " on")} href={X.allUrl(tab, grp)}>{gl} 전체</a>{gcats.map((c) => <a key={c.key} className={"vd-pill" + (c.key === cat ? " on" : "")} href={X.allUrl(tab, c.key)}>{c.label}</a>)}</nav> : null}
      {cat && subs.length ? <nav className="vd-pills vd-subpills" aria-label="소분류"><a className={"vd-pill" + (sub ? "" : " on")} href={X.allUrl(tab, cat)}>{cl} 전체</a>{subs.map((x) => <a key={x.key} className={"vd-pill" + (x.key === sub ? " on" : "")} href={X.allUrl(tab, cat, "", x.key)}>{x.label}</a>)}</nav> : null}
      {tab !== "all" ? <Sorts s={s} href={(x) => url(tab, pk, x)} /> : null}
      {secs.map(([k, it]) => {
        const sid = "vd-g-" + k;
        if (!it.length) return tab === "all" ? null : <EmptyBox key={k} ic={G[k][2]} t={pk ? lb + " 분야에는 아직 " + G[k][0] + "가 없어요" : "지금 열린 강의가 없어요"} p="다른 분야를 보거나 오픈 예정 클래스에서 알림을 받아 보세요."><a className="vd-btn vd-btn-o" href={url(tab, "")}>전체 분야 보기</a><a className="vd-btn vd-btn-o" href="#/vod/c/soon">오픈 예정 보기</a></EmptyBox>;
        return (
          <section key={k} className="vd-gsec"><div className="vd-gsec-h"><span className={"vd-tag vd-tag-" + G[k][3]}>{G[k][1]}</span><h2>{pk ? lb + " · " : ""}{G[k][0]}</h2><span className="vd-gsec-n">{it.length}개</span>{tab === "all" ? <a className="vd-more" href={url(k, pk)}>전체보기<Icon n="chevRight" c="xs" /></a> : null}</div>
            <div className={tab === "all" ? "vd-row" : "vd-grid"} id={sid}>{it.map((x, i) => <AnyCard key={i} it={x} onLike={onLike} />)}</div>{tab === "all" && it.length > 3 ? <Pager id={sid} /> : null}</section>
        );
      })}
      {/* 클래스가 없는 대분류 · 분야 · 소분류 = ‘클래스 준비 중’ (가짜 클래스 · 숫자 · ‘알려 드릴게요’ 없이) */}
      {!total && tab === "all" ? <EmptyBox ic="sparkles" t={pk ? lb + " 클래스 준비 중" : "지금 열린 강의가 없어요"} p={pk ? "현직 전문가와 함께 클래스를 준비하고 있어요. 곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요." : "곧 열릴 클래스는 ‘오픈 예정’에서 볼 수 있어요."}><a className="vd-btn vd-btn-p" href="#/vod/c/soon">오픈 예정 보기</a><a className="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a></EmptyBox> : null}
    </div>
  );
}

/* ---------- 전체 직업 찾아보기 /vod/c/jobs (2027-01-02 · 예전 vod.js pageJobs 와 같은 VOD.groupTree · JOBS_LEAD) ---------- */
function Jobs() {
  const X = VOD(), gt = X.groupTree ? X.groupTree() : [], L = X.JOBS_LEAD || { k: "JOBS", h: "전체 직업 찾아보기", p: "" };
  return (
    <div className="vd-wrap vd-jobs">
      <nav className="vd-tp-bc vd-all-bc" aria-label="위치"><a href="#/vod/c/all">전체 클래스</a><Icon n="chevRight" c="xs" /><span>{L.h}</span></nav>
      <header className="vd-jb-h"><small>{L.k}</small><h1 className="vd-h1">{L.h}</h1><p>{L.p}</p></header>
      <nav className="vd-jb-nav" aria-label="대분류 바로가기">{gt.map((g) => <a key={g.key} href={"#jb-" + g.key} data-jb={g.key}>{g.label}</a>)}</nav>
      {gt.map((g) => (<Fragment key={g.key}>
        {g.soonFirst ? <h2 className="vd-jb-soonh">{X.SOON_CAP || "준비 중인 분야"}<small>현직 전문가와 함께 클래스를 준비하고 있어요</small></h2> : null}
        <section className={"vd-jb-g" + (g.n ? "" : " is-soon")} id={"jb-" + g.key} aria-labelledby={"jb-h-" + g.key}>
          <a className="vd-jb-ph" href={g.h} tabIndex={-1} aria-hidden="true"><img src={g.photo} alt="" width="800" height="604" loading="lazy" decoding="async" draggable="false" /></a>
          <div className="vd-jb-tx"><h2 id={"jb-h-" + g.key}><a href={g.h}>{g.label}</a></h2><p>{g.desc}</p>{g.jobs.length ? <p className="vd-jb-jobs">{g.jobs.join(" · ")}</p> : null}
            {g.cats.length ? <nav className="vd-jb-subs" aria-label={g.label + " 세부 분야"}>{g.cats.map((c) => <a key={c.key} href={c.h} className={c.n ? undefined : "is-soon"}>{c.label}{c.n ? <i>{c.n}</i> : <small>준비 중</small>}</a>)}</nav> : null}
            <a className="vd-jb-all" href={g.h}>분야 전체 보기{g.n ? <> <b>{g.n}</b></> : <> <small>클래스 준비 중</small></>}<Icon n="arrowRight" c="xs" /></a></div>
        </section>
      </Fragment>))}
    </div>
  );
}

/* ---------- 오픈 예정 · BEST · 새로 열린 · 무료 특강 · 검색 · 강사 클래스 모아 보기(/vod/c/teacher?t=<강사> · 2026-12-10) ---------- */
function List({ k, q, onLike }) {
  const X = VOD(), { list, title, sub, known, s, base, tch, kinds, kd } = X.listView(k, q), tk = k === "teacher";
  const search = (e) => { e.preventDefault(); go("#/vod/search?q=" + encodeURIComponent(e.currentTarget.q.value.trim())); };
  return (
    <div className="vd-wrap vd-list">
      {q != null ? <form key={q} className="vd-search vd-search-lg" data-vd-search="" onSubmit={search}><input name="q" type="search" defaultValue={q} placeholder="어떤 직업이나 기술이 궁금하세요?" aria-label="클래스 검색" /><button type="submit" aria-label="검색"><Icon n="search" c="sm" /></button></form> : null}
      {tch ? <nav className="vd-tp-bc vd-all-bc" aria-label="위치"><a href="#/vod/teachers">강사진</a><Icon n="chevRight" c="xs" /><a href={tch.href}>{tch.name}</a><Icon n="chevRight" c="xs" /><span>클래스</span></nav> : null}
      <div className="vd-list-h"><div><h1 className="vd-h1">{title} <small>{list.length}개</small></h1>{sub ? <p>{sub}</p> : null}</div></div>
      {q == null && k !== "soon" && !tk ? <nav className="vd-pills" aria-label="대분류"><a className="vd-pill" href="#/vod/c/all">전체</a>{((window.DC_CATS && window.DC_CATS.GROUPS) || []).map((g) => <a key={g.key} className="vd-pill" href={"#/vod/c/" + g.key}>{g.label}</a>)}</nav> : null}
      {kinds.length > 2 ? <nav className="vd-pills" aria-label="종류">{kinds.map((x) => <a key={x[0] || "-"} className={"vd-pill" + (x[0] === kd ? " on" : "")} href={x[3]}>{x[1] + " " + x[2]}</a>)}</nav> : null}
      {k !== "soon" && (!tk || tch) ? <Sorts s={s} href={(x) => base + "sort=" + x} /> : null}
      {list.length ? <div className="vd-grid">{list.map((p) => <Card key={p.id} p={p} onLike={onLike} />)}</div>
        : tk ? <EmptyBox ic="users" t="찾는 강사님이 없어요" p="지금 DOOGO CLASS에서 강의하는 강사님을 확인해 보세요."><a className="vd-btn vd-btn-p" href="#/vod/teachers">강사진 보기</a></EmptyBox>
        : known ? <EmptyBox ic="sparkles" t={title + " 클래스를 준비하고 있어요"} p="곧 열릴 클래스는 ‘오픈 예정’에서 알림을 받아 볼 수 있어요."><a className="vd-btn vd-btn-p" href="#/vod/c/soon">오픈 예정 보기</a><a className="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a></EmptyBox>
          : <EmptyBox ic="search" t={q != null && q.trim() ? "‘" + q.trim() + "’에 대한 결과가 없어요." : "찾는 클래스가 없어요"} p="다른 단어로 찾아보거나 분야부터 골라 보세요."><a className="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a></EmptyBox>}
    </div>
  );
}

export default function ListPage({ n, moved }) {
  const X = VOD(), r = storeRoute(), [a, b] = r.path, onLike = usePageLike();
  // 예전 render() 와 같은 갈래: /vod/c · /vod/c/all · 분야 → 전체 클래스 · 나머지 /vod/c/<키> → 목록 · /vod/search → 검색
  //  2027-01-02: /vod/c/jobs = 전체 직업 찾아보기 · /vod/c/<대분류> = 전체 클래스(대분류 알약)
  const jobs = a === "c" && b === "jobs", all = a === "c" && !jobs && (!b || b === "all" || X.isGrp(b) || X.cats().some((x) => x.key === b));
  const q = a === "search" ? r.qs.get("q") || "" : null;
  let nav, tab, body;
  if (jobs) { nav = "all"; tab = "all"; body = <Jobs />; }
  else if (all) {
    const v = X.allView(b === "all" ? "" : b);
    nav = v.tab === "all" || v.pk ? "all" : v.tab; tab = "all";
    body = <All ck={b === "all" ? "" : b} onLike={onLike} />;
  } else {
    const v = X.listView(q != null ? null : b, q);
    nav = v.nav; tab = v.nav === "all" ? "all" : "";
    body = <List k={q != null ? null : b} q={q} onLike={onLike} />;
  }
  useMotion(n, moved);
  useEffect(() => {
    if (VOD().applyMeta) VOD().applyMeta(); else document.title = TITLE; // 제목 · 설명 · 대표 주소 (shared/seo.js · 2027-01)
    if (window.applyStudentTheme) window.applyStudentTheme(null);
    try { sessionStorage.setItem("dc:last", window.ROUTE.hash); } catch (e) { /* 기억만 못 해요 */ }
    if (moved) window.scrollTo(0, 0);
  }, [n, moved]);
  return <Shell nav={nav} tab={tab} n={n}>{body}</Shell>;
}
