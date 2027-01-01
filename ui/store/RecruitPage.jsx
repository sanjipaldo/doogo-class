"use client";
/* 2027 강사 공개 모집 지원서 (/vod/recruit · 2026-12-28 대표님 요청) — 예전 vod.js pageRecruit 를 React 로 (스토어 공개 화면)
 *  · 구글폼 대신 우리 DB 에 쌓고(서버 api/public.js recruitApply), 접수되면 회사 메일로 지원서 전체를 보내요 (두고그룹 문의와 같은 FormSubmit 표 메일)
 *  · 질문 · 동의 글 · 확인 · 보내기 · 메일은 예전 함수 그대로 (VOD.RC_Q · rcIssues · rcSubmit) — 화면만 React
 *  · 쓰던 내용은 이 탭에 잠깐 기억해요 (VOD.rcSaveDraft — 예전 화면과 같은 저장) · 보내면 지워요 */
import { useEffect, useRef, useState } from "react";
import Shell, { KakaoBtn } from "./Shell.jsx";
import Icon from "../lib/Icon.jsx";
import { VOD } from "../lib/legacy.js";
import { useMotion } from "../lib/motion.jsx";

const MSG0 = "이 질문에 답해 주세요";

/** 머리 배너 (예전 rcBan) */
function Ban({ done }) {
  const X = VOD();
  return <div className={"rc-ban" + (done ? " rc-ban-done" : "")} aria-hidden="true"><div className="rc-ban-tx"><small>DOOGO CLASS · TEACHER</small><b>{done ? <>지원해 주셔서<br />고마워요!</> : <>2027<br />강사 공개 모집</>}</b><span>{done ? "담당자가 꼼꼼히 읽고 연락드릴게요" : "내 노하우가 클래스가 되는 곳"}</span></div>
    <img className="rc-ban-mic" src={X.RC_ART + "mic.webp"} alt="" width="403" height="560" /><img className="rc-ban-cam" src={X.RC_ART + "cam.webp"} alt="" width="560" height="500" /></div>;
}

function Form() {
  const X = VOD(), m = X.me();
  const [d] = useState(() => X.rcDraft());
  const [chk, setChk] = useState(() => ({})); // 확인한 질문: 이름 → { ok, msg }
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const fRef = useRef(null);
  const val = (k, def) => (d[k] != null ? d[k] : def || "");
  const mail = X.rcMailOf();

  const submit = async (e) => {
    e.preventDefault();
    const list = X.rcIssues(fRef.current);
    setChk(() => { const o = {}; list.forEach((x) => { o[x.name] = { ok: x.ok, msg: x.msg }; }); return o; });
    const first = list.find((x) => !x.ok);
    if (first) {
      const el = first.q.querySelector("input, textarea");
      first.q.scrollIntoView({ block: "center", behavior: "smooth" });
      if (el) setTimeout(() => el.focus({ preventScroll: true }), 300);
      setErr("답하지 않은 질문이 있어요. 빨간 칸을 확인해 주세요.");
      return;
    }
    setErr(""); setBusy(true);
    const r = await X.rcSubmit(fRef.current);
    if (!r.ok) { setBusy(false); setErr(r.err); return; }
    setDone(r.sum);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------- 질문 카드 (예전 qh · qerr · q) ---------- */
  const qh = (id, t, hint, legend) => {
    const T = legend ? "legend" : "label";
    return <><T className="pt-gf-ql" htmlFor={legend ? undefined : id}>{t} <em aria-label="필수">*</em></T>{hint ? <p className="pt-gf-hint" id={id + "-h"}>{hint}</p> : null}</>;
  };
  const qerr = (id, name) => <p className="pt-gf-err" id={id + "-e"} role="alert"><Icon n="alert" c="xs" /><span>{(chk[name] && chk[name].msg) || MSG0}</span></p>;
  const qcls = (name, base) => base + (chk[name] && !chk[name].ok ? " bad" : "");
  const inv = (name) => (chk[name] ? String(!chk[name].ok) : undefined);
  const q = (x) => {
    const [name, label, hint, kind, max, ph] = x, id = "rc-" + name;
    if (kind === "gb") return <fieldset key={name} className={qcls("gb", "pt-gf-q rc-gb")} data-q="gb" data-req="">{qh(id, label, "", true)}
      <div className="rc-gb-row"><div className="pt-gf-opts c2 rc-gb-g">{X.RC_GENDER.map((g) => <label key={g} className="pt-gf-op"><input type="radio" name="gender" value={g} defaultChecked={d.gender === g} /><i aria-hidden="true" /><span>{g}</span></label>)}</div>
        <label className="rc-gb-b" htmlFor="rc-birth"><span>출생년도</span><input className="pt-gf-in" id="rc-birth" name="birth" inputMode="numeric" maxLength={4} autoComplete="bday-year" placeholder="예) 1990" aria-invalid={inv("gb")} defaultValue={val("birth")} /><em>년생</em></label></div>{qerr(id, "gb")}</fieldset>;
    const pre = m && name === "name" ? m.name || "" : m && name === "phone" ? m.phone || "" : "";
    const common = { id, name, maxLength: max, placeholder: ph, required: true, "aria-required": "true", "aria-describedby": hint ? id + "-h" : undefined, "aria-invalid": inv(name) };
    const ctl = kind === "ta" ? <textarea className="pt-gf-in pt-gf-ta" rows={4} {...common} defaultValue={val(name)} />
      : <input className="pt-gf-in" {...common} {...(name === "phone" ? { type: "tel", inputMode: "tel", autoComplete: "tel" } : name === "name" ? { autoComplete: "name" } : {})} defaultValue={val(name, pre)} />;
    return <div key={name} className={qcls(name, "pt-gf-q")} data-q={name} data-req="">{qh(id, label, hint)}{ctl}{qerr(id, name)}</div>;
  };
  const tbl = (rows) => <table><tbody>{rows.map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table>;

  if (done) {
    const F = done.form || {};
    return <div className="pt-gf-w" id="rc-main"><Ban done />
      <div className="pt-gf-card pt-gf-title pt-done rc-done"><span className="vd-done-ic"><Icon n="check" /></span><h1>지원서가 접수됐어요</h1><p>{done.name} 님, 2027 강사 공개 모집에 지원해 주셔서 고마워요. 담당자가 들어온 순서대로 꼼꼼히 읽고, 남겨 주신 연락처로 연락드릴게요.</p>
        <dl className="pt-done-sum">{[["강의 분야", F.field], ["성별 · 출생년도", (F.gender || "") + " · " + (F.birth || "") + "년생"], ["연락처", done.phone]].map((x) => <div key={x[0]}><dt>{x[0]}</dt><dd>{x[1] || "-"}</dd></div>)}</dl>
        <ol className="pt-done-next">{X.RC_NEXT.map((x, i) => <li key={i}><i>{i + 1}</i><b>{x[0]}</b><small>{x[1]}</small></li>)}</ol>
        <div className="pt-done-btns"><a className="vd-btn vd-btn-p" href="#/vod">DOOGO CLASS 둘러보기</a><KakaoBtn cls="vd-btn vd-btn-o" label="카카오톡 문의하기" /></div></div>
    </div>;
  }
  return <div className="pt-gf-w" id="rc-main"><Ban />
    <div className="pt-gf-card pt-gf-title rc-title"><span className="rc-chip">DOOGO CLASS · 2027</span><h1>2027 강사 공개 모집</h1>
      <p>직접 해 보고 결과를 낸 노하우가 있다면, 이제 두고클래스에서 강의로 나눠 주세요. 내 경험이 누군가의 첫 시작이 될 수 있어요. 기획부터 촬영 · 편집 · 상세페이지 · 판매 · 정산까지 두고클래스가 함께해요.</p>
      <ul className="rc-perks">{X.RC_PERKS.map((x) => <li key={x[1]}><Icon n={x[0]} c="sm" /><b>{x[1]}</b><small>{x[2]}</small></li>)}</ul>
      <ul className="pt-gf-meta"><li><Icon n="clock" c="xs" />약 5분</li><li><Icon n="layers" c="xs" />질문 8개</li><li><Icon n="lock" c="xs" />담당자만 봐요</li></ul>
      <p className="pt-gf-req"><em>*</em> 모든 질문에 답해 주세요 · 적어 주신 내용은 지원 검토와 연락에만 써요</p></div>
    <form ref={fRef} className="pt-form pt-gf-form rc-form" data-rc-form="" noValidate onInput={(e) => X.rcSaveDraft(e.currentTarget)} onChange={(e) => X.rcSaveDraft(e.currentTarget)} onSubmit={submit}>
      <div className="pt-gf-sec rc-sec">
        {X.RC_Q.map(q)}
        <fieldset className={qcls("agree", "pt-gf-q pt-gf-agree")} data-q="agree" data-req=""><legend className="pt-gf-ql">개인정보 수집 · 이용 동의 <em aria-label="필수">*</em></legend>{tbl(X.RC_AGREE)}
          <p>동의하지 않을 수 있지만, 동의하지 않으면 지원서를 받을 수 없어요.</p>
          <label className="pt-gf-op pt-gf-agr"><input type="checkbox" name="agree" /><i aria-hidden="true" /><span>개인정보 수집 · 이용에 동의해요 <b>(필수)</b></span></label>{qerr("rc-agree", "agree")}</fieldset>
        {/* 국외 이전 동의 (2026-12-29 대표님 요청: 체크 칸만 간단히 — ‘개인정보 공유에 동의합니다’) · 안내 글 · 표는 동의 받을 때 알려야 해서 ‘자세히 보기’ 안에 접어 둬요 (예전 화면 vod.js 와 같아요) */}
        <fieldset className={qcls("agreeX", "pt-gf-q pt-gf-agree")} data-q="agreeX" data-req=""><legend className="pt-gf-ql">개인정보 국외 이전 동의 (지원서 메일 전달) <em aria-label="필수">*</em></legend>
          <details className="rc-more"><summary>자세히 보기</summary><p className="pt-gf-hint">보내 주신 지원서는 담당자 메일로 전달하기 위해 미국 소재 서버(FormSubmit)를 거쳐요.</p>{tbl(X.RC_XFER)}
            <p>동의하지 않으면 이 화면으로는 지원할 수 없어요. {mail ? <>이 경우 <a href={"mailto:" + mail + "?subject=" + encodeURIComponent("[2027 강사 공개 모집] 지원서")}>회사 이메일</a>로 지원서를 직접 보내 주세요 (FormSubmit 을 거치지 않아요).</> : "이 경우 카카오톡 상담으로 알려 주세요."}</p></details>
          <label className="pt-gf-op pt-gf-agr"><input type="checkbox" name="agreeX" /><i aria-hidden="true" /><span>개인정보 공유에 동의합니다 <b>(필수)</b></span></label>{qerr("rc-agreeX", "agreeX")}</fieldset>
        <div className="rc-hp" aria-hidden="true"><input type="text" name="_honey" tabIndex={-1} autoComplete="off" /></div>
        <p className="vd-err" id="rc-err" role="alert">{err}</p>
        <div className="pt-gf-nav rc-nav"><span /><button type="submit" className={"vd-btn vd-btn-p pt-gf-next rc-submit" + (busy ? " is-busy" : "")} disabled={busy ? true : undefined}>지원서 보내기<Icon n="send" c="xs" /></button></div>
      </div>
    </form>
    <p className="pt-gf-foot">DOOGO CLASS · 2027 강사 공개 모집 — 궁금한 점은 <KakaoBtn cls="pt-gf-kk" label="카카오톡으로 물어보기" /></p>
  </div>;
}

export default function RecruitPage({ n, moved }) {
  useMotion(n, moved);
  useEffect(() => {
    if (VOD().applyMeta) VOD().applyMeta(); else document.title = VOD().RC_TITLE; // 제목 · 설명 · 대표 주소 (shared/seo.js · 2027-01)
    if (window.applyStudentTheme) window.applyStudentTheme(null);
    try { sessionStorage.setItem("dc:last", window.ROUTE.hash); } catch (e) { /* 기억만 못 해요 */ }
    if (moved) window.scrollTo(0, 0);
  }, [n, moved]);
  return <Shell nav="recruit" tab="" cls="vd-pt-page vd-pt-gf vd-rc-page" n={n}><div className="pt pt-gf rc"><Form /></div></Shell>;
}
