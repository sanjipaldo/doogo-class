"use client";
/* 강사진 (/vod/teachers) · 강사 페이지 (/vod/teachers/<강사>) — 예전 vod.js pageTeachers · pageTeacher 를 React 로 (Next.js 전환 · 스토어 공개 화면)
 *  · 어떤 강사를 보여 줄지 · 순서 · 분야 · 수강생 수 · 후기는 예전 계산 그대로 (VOD.teachersView · teacherView · tcView)
 *  · 강사진 검색어 · 분야는 예전처럼 다른 화면에 다녀와도 남아요 (VOD.tpg)
 *  · 검색 · 공유 미리보기는 서버가 예전처럼 넣어요 (app/(react)/layout.js → pagemeta) */
import { useEffect, useRef, useState } from "react";
import Shell from "./Shell.jsx";
import Card from "./Card.jsx";
import Icon from "../lib/Icon.jsx";
import { Eg, useMotion } from "../lib/motion.jsx";
import { VOD, storeRoute } from "../lib/legacy.js";
import { usePageLike } from "./pageActs.js";

const TITLE = "두고클래스 DOOGO CLASS"; // 2027-01-01 방향성 문서 (예전 ‘DOOGO CLASS — 돈 되는 클래스’)

/** 빈 상자 (예전 emptyBox) */
export function EmptyBox({ ic, t, p, children }) {
  return <div className="vd-empty"><Icon n={ic} />{<b>{t}</b>}{p ? <p>{p}</p> : null}{children}</div>;
}

/** 강사 카드 (예전 tcCard) — hit: 강사진 검색에 맞는지 (다른 곳에서는 늘 보임) */
export function TcCard({ t, i, hit }) {
  const v = VOD().tcView(t, i);
  return (
    <div className="vd-tc" style={{ "--c": v.c }} data-tq={v.hay} data-tc={t.cats.join("|")} hidden={hit === false}>
      <a className="vd-tc-main" href={v.href}><span className={"vd-tc-ph vd-tc-s" + (i % 4)}><i className="vd-tc-bg" aria-hidden="true" />{v.ph ? <img src={v.ph} alt="" loading="lazy" /> : <em>{(t.name || "D").slice(0, 1)}</em>}{t.ps.length ? <span className="vd-tc-n">클래스 {t.ps.length}</span> : null}</span>
        <b>{t.name || ""}</b><small>{t.tag || t.cats.join(" · ")}</small><span className="vd-tc-cat">{t.field || t.cats.slice(0, 2).join(" · ")}</span></a>
      <span className="vd-tc-sns">{v.sns.map((x) => <a key={x[2]} href={x[0]} target="_blank" rel="noopener" aria-label={t.name + " " + x[2]}><Icon n={x[1]} c="xs" /></a>)}<a href={v.href} aria-label={t.name + " 강사 페이지"}><Icon n="arrowUpRight" c="xs" /></a></span>
    </div>
  );
}

/* ---------- 강사진 ---------- */
function Teachers() {
  const X = VOD(), { list, n: total, cats } = X.teachersView();
  const [f0, setF] = useState(() => X.tpg());
  const set = (q, c) => setF(X.tpg(q, c));
  // 고른 분야가 지금 없는 분야면 풀어요 (teachersView 가 예전 값도 풀어 둬요)
  const f = f0.c && cats.indexOf(f0.c) < 0 ? { q: f0.q, c: "" } : f0;
  const nq = X.tqNorm(f.q), hitOf = (t, i) => (!f.c || t.cats.indexOf(f.c) >= 0) && (!nq || X.tcView(t, i).hay.indexOf(nq) >= 0);
  const hits = list.filter(hitOf).length, filtered = !!(f.c || nq);
  // 검색 칸은 예전처럼 쓰는 대로 두고(React 가 값을 다시 넣지 않아요) 바뀐 글만 받아요 — 처음 값은 들어올 때 한 번
  const [q0] = useState(() => X.tpg().q), qRef = useRef(null);
  const clear = (reset) => { set("", reset ? "" : undefined); const q = qRef.current; if (q) { q.value = ""; if (!reset) q.focus(); } };
  return (
    <div className="vd-wrap vd-tpg">
      <div className="vd-tpg-h"><p className="vd-tpg-k" data-rv="fade">DOOGO CLASS TEACHERS</p><h1 className="vd-h1">강사진 <small>{list.length}명 · 클래스 {total}개</small></h1><p data-rv="fade">현장에서 쌓은 경험을 나누는 전문가에게 배워요. 강사님을 누르면 그 강사님이 DOOGO CLASS에서 여는 강의만 모아 볼 수 있어요.</p></div>
      {list.length ? <>
        <div className="vd-tpg-bar"><label className="vd-search vd-tpg-q"><Icon n="search" c="sm" /><input ref={qRef} type="search" data-tpg-q="" defaultValue={q0} onChange={(e) => set(e.target.value)} placeholder="강사 이름 · 분야로 찾기 (초성도 돼요)" aria-label="강사 검색" autoComplete="off" enterKeyHint="search" /><button type="button" className="vd-tpg-x" data-v="tpg-clear" aria-label="검색어 지우기" hidden={!f.q} onClick={() => clear(false)}><Icon n="x" c="xs" /></button></label>
          {cats.length > 1 ? <nav className="vd-pills vd-tpg-cats" aria-label="분야">{[["", "전체"]].concat(cats.map((c) => [c, c])).map((c) => <button key={c[0] || "-"} type="button" className={"vd-pill" + (c[0] === f.c ? " on" : "")} data-v="tpg-cat" data-tpg-cat={c[0]} aria-pressed={String(c[0] === f.c)} onClick={() => set(undefined, c[0])}>{c[1]}</button>)}</nav> : null}</div>
        <p className="vd-tpg-cnt" data-tpg-cnt="" aria-live="polite" hidden={!filtered}>{f.c ? <><em>{f.c}</em> </> : null}{f.q ? "‘" + f.q.trim() + "’ " : null}강사님 <b>{hits}명</b></p>
        <div className="vd-teach-g vd-tpg-g" data-tpg-g="" data-rv-kids="">{list.map((t, i) => <TcCard key={t.iid} t={t} i={i} hit={hitOf(t, i)} />)}</div>
        <div data-tpg-none="" hidden={hits > 0}><EmptyBox ic="search" t="찾는 강사님이 없어요" p="이름이나 분야를 다시 확인해 보세요."><button type="button" className="vd-btn vd-btn-line" data-v="tpg-reset" onClick={() => clear(true)}>강사진 전체 보기</button></EmptyBox></div>
      </> : <EmptyBox ic="users" t="강사진을 준비하고 있어요" p="곧 새로운 강사님이 찾아와요." />}
    </div>
  );
}

/* ---------- 강사 페이지 (2026-12-09 · 사이클 해커스 강사 페이지처럼 — 예전 vod.js pageTeacher · tpTh · tpSec 와 같은 모양) ----------
 *  2026-12-10 대표님 요청: 흰 바탕 위 살짝 둥근 짙은 카드(강사 색 동그라미 위 큰 사진 | DOOGO CLASS 강사 · 이름 · 한 줄 소개 · #태그 · 링크 공유 · 숫자(클래스 · 전자책 · 종이책 …)
 *   · 모토 두 줄 · ‘○○의 클래스 보기 →’ — 그 강사 클래스만 모아 보기 /vod/c/teacher?t=<강사> · ListPage.jsx)
 *  → 흰 바탕: 강사 소개 · 강사 경력 → 진행 중인 강의 → 판매 중인 전자책 → 출연 영상 → 수강생 인터뷰 (영상은 누르면 크게 팝업 — VOD.tpPop)
 *  내용은 마스터 › 두고클래스 › ‘강사 소개’에서 (VOD.teacherView 가 비운 칸을 지금 정보로 채워요) */
/** 그림 주소 → props (이 기기에 넣어 둔 그림 idb: 은 빈 그림 + data-idb → VOD.hydrate 가 채워요 · HomePage.jsx 와 같이) */
function imgP(u, at) {
  const r = VOD().imgSrcOf(u), o = { [at]: r.v };
  if (r.idb) o["data-idb"] = r.idb;
  return o;
}
/** 영상 칸 (예전 tpTh · tpPlay): 유튜브 · 비메오는 누르면 크게 팝업으로 재생(VOD.tpPop · cap = 팝업 아래 글) · 그 밖의 링크는 새 창 */
function TpTh({ x, label, cap }) {
  const kids = <>{x.th ? <img src={x.th} alt="" loading="lazy" /> : null}<i className="vd-tpv-play" aria-hidden="true"><Icon n={x.src ? "play" : "arrowUpRight"} c="sm" /></i></>;
  return x.src ? <button type="button" className="vd-tpv-th" data-v="tp-play" data-src={x.src} data-t={cap || label} aria-label={label + " 영상 보기"} aria-haspopup="dialog" onClick={(e) => VOD().tpPop(x.src, cap || label, e.currentTarget)}>{kids}</button>
    : <a className="vd-tpv-th" href={x.ext} target="_blank" rel="noopener" aria-label={label + " 영상 보기 (새 창)"}>{kids}</a>;
}
function TpSec({ k, title, n, more, onMore, note, children }) {
  return <section className="vd-tp-sec" id={"tp-" + k}><div className="vd-tp-sh"><h2>{title}</h2><span>{n}</span></div>{children}{more ? <button type="button" className="vd-tp-more" data-v="tp-more" onClick={onMore}>더 보기</button> : null}{note ? <p className="vd-tp-note">{note}</p> : null}</section>;
}
function Teacher({ slug, onLike }) {
  const X = VOD(), tv = X.teacherView(slug);
  const [all, setAll] = useState({}); // ‘더 보기’ 누른 칸
  if (!tv) return <div className="vd-wrap vd-tpg"><EmptyBox ic="users" t="찾는 강사님이 없어요" p="지금 DOOGO CLASS에서 강의하는 강사님을 확인해 보세요."><a className="vd-btn vd-btn-p" href="#/vod/teachers">강사진 보기</a></EmptyBox></div>;
  const { t, ph, sns, tags, lead, bio, career, vids, ints, secs, stats, motto } = tv, S = X.TP_SHOW;
  const more = (k) => () => setAll((a) => Object.assign({}, a, { [k]: 1 }));
  const hid = (sec, k) => !all[sec] && k >= S[sec];
  const go = (k) => { const s = document.getElementById("tp-" + k); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return (
    <div className="vd-tp" style={{ "--c": tv.c }}><div className="vd-wrap vd-tp-hw"><nav className="vd-tp-bc" aria-label="위치"><a href="#/vod/teachers">강사진</a><Icon n="chevRight" c="xs" /><span>{t.name}</span></nav>
      <section className="vd-tp-hero"><div className="vd-tp-in">
      <div className="vd-tp-ph" data-rv=""><i className="vd-tp-bg" aria-hidden="true" />{ph ? <img {...imgP(ph, "src")} alt={t.name + " 강사"} /> : <em>{(t.name || "D").slice(0, 1)}</em>}</div>
      <div className="vd-tp-info"><small className="vd-tp-k" data-rv="fade">DOOGO CLASS 강사</small><Eg as="h1" t={t.name} />{lead ? <p className="vd-tp-tag" data-rv="">{lead}</p> : null}
        <div className="vd-tp-tags" data-rv="">{tags.map((x, k) => <span key={k}>{"#" + x}</span>)}
          <button type="button" className="vd-tp-ib" data-v="tp-share" data-u={tv.url} data-n={t.name} aria-label="강사 페이지 링크 공유" title="링크 공유" onClick={() => X.tpShare(tv.url, t.name)}><Icon n="share" c="sm" /></button>
          {sns.map((x) => <a key={x[2]} className="vd-tp-ib" href={x[0]} target="_blank" rel="noopener" aria-label={t.name + " " + x[2]} title={x[2]}><Icon n={x[1]} c="sm" /></a>)}</div>
        {stats.length ? <div className="vd-tp-st" data-rv="">{stats.map((x) => <button key={x[1]} type="button" data-v="tp-go" data-to={x[0]} onClick={() => go(x[0])}><b>{x[2]}</b><small>{x[1]}</small></button>)}</div> : null}
        <div className="vd-tp-mt" data-rv=""><p className="vd-tp-mq">{motto.map((x, k) => <span key={k}>{x}</span>)}</p>
          {tv.cls ? <a className="vd-tp-cta" href={tv.cls}>{t.name + "의 클래스 보기"}<Icon n="arrowRight" c="sm" /></a> : null}</div>
      </div></div></section></div>
      <div className="vd-wrap vd-tp-body">
        <section className="vd-tp-sec vd-tp-about" id="tp-about"><div className="vd-tp-ab"><h2 className="vd-tp-h">강사 소개</h2>{bio ? <p className="vd-tp-bio">{bio}</p> : null}</div>
          {career.length ? <div className="vd-tp-ab"><h2 className="vd-tp-h">강사 경력</h2><ul className="vd-tp-car">{career.map((x, k) => <li key={k}>{x}</li>)}</ul></div> : null}</section>
        {secs.map((s) => <TpSec key={s[0]} k={s[0]} title={s[1]} n={s[2].length}><div className="vd-grid">{s[2].map((p) => <Card key={p.id} p={p} onLike={onLike} />)}</div></TpSec>)}
        {vids.length ? <TpSec k="vid" title="강사 출연 영상" n={vids.length} more={!all.vid && vids.length > S.vid} onMore={more("vid")}><div className="vd-tpv-g">{vids.map((x, k) => <div key={k} className="vd-tpv" data-tp-more={hid("vid", k) ? "" : undefined} hidden={hid("vid", k)}><TpTh x={x} label={x.title || "강사 출연"} cap={x.title || "강사 출연 영상"} />{x.title ? <p className="vd-tpv-t">{x.title}</p> : null}</div>)}</div></TpSec> : null}
        {ints.length ? <TpSec k="int" title="수강생 인터뷰" n={ints.length} more={!all.int && ints.length > S.int} onMore={more("int")} note={X.TP_NOTE}><div className="vd-tpi-g">{ints.map((x, k) => {
          const who = x.name ? x.name + " 수강생" : "수강생", v = !!(x.src || x.ext), tx = !!(x.name || x.tag || x.quote || x.head);
          return <article key={k} className={"vd-tpi" + (v ? (tx ? "" : " only-v") : " no-v")} data-tp-more={hid("int", k) ? "" : undefined} hidden={hid("int", k)}>{v ? <TpTh x={x} label={who + " 인터뷰"} /> : null}
            {x.name || x.tag || x.quote ? <div className="vd-tpi-b"><p className="vd-tpi-who"><b>{who}</b>{x.tag ? <span>{"#" + x.tag}</span> : null}</p>{x.quote ? <p className="vd-tpi-q">{x.quote}</p> : null}</div> : null}
            {x.head ? <p className="vd-tpi-h">{x.head}</p> : null}</article>;
        })}</div></TpSec> : null}
      </div></div>
  );
}

export default function TeachersPage({ n, moved }) {
  const r = storeRoute(), slug = r.path[1] ? decodeURIComponent(r.path[1]) : "";
  const onLike = usePageLike();
  useMotion(n, moved);
  useEffect(() => {
    if (VOD().applyMeta) VOD().applyMeta(); else document.title = TITLE; // 제목 · 설명 · 대표 주소 (shared/seo.js · 2027-01)
    if (window.applyStudentTheme) window.applyStudentTheme(null);
    try { sessionStorage.setItem("dc:last", window.ROUTE.hash); } catch (e) { /* 기억만 못 해요 */ }
    if (moved) window.scrollTo(0, 0);
  }, [n, moved]);
  return <Shell nav="teachers" tab="" n={n}>{slug ? <Teacher key={slug} slug={slug} onLike={onLike} /> : <Teachers />}</Shell>;
}
