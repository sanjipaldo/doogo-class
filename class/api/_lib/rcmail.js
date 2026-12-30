/* 2027 강사 공개 모집 지원서 → 회사 메일 알림 (2026-12-30 대표님 요청: 지원서가 들어올 때마다 회사 메일로)
 *  · 서버(api/public.js recruitApply)가 지원서를 DB 에 저장한 바로 뒤에 보내요 — 지원자 화면이 닫혀도 · 느려도 메일은 서버가 챙겨요
 *  · 보내는 곳 · 모양은 예전 그대로: FormSubmit 표 메일 · 두고그룹 홈페이지 문의와 같은 받는 곳(별칭이라 이 파일 · 소스에 회사 메일 주소가 없어요)
 *    → 지원서 화면의 국외 이전 동의(받는 곳 FormSubmit · 미국 · 지원서를 보낼 때 HTTPS) · 처리방침 5차 개정과 같은 내용이에요
 *  · FormSubmit 은 사이트를 Referer 로 알아봐요 — 화면이 보낼 때와 같은 주소(https://www.doogoclass.com/)를 붙여서, 처음 한 번 ‘Activate Form’ 확인이면 둘 다 돼요
 *  · 8초까지만 기다려요 (지원서는 이미 저장됐어요) → { at, ok, by: "server", why?, code?, msg? } 를 지원서 문서 rcMail 에 남겨요 (마스터 카드 ‘접수 메일’)
 *    why: off(보내지 않는 환경) · activate(FormSubmit 활성화 전) · refused(FormSubmit 이 거절) · blocked(FormSubmit 답이 아님 — 막힘) · timeout · error
 *  · 서버가 못 보내면(activate 말고) 지원자 화면이 예전처럼 한 번 더 보내 봐요 (vod.js rcSubmit) — 그 결과는 rcMail.web 에 남겨요 (public.js rc-mailed)
 *  · 진짜로 보내는 건 운영(VERCEL_ENV=production)만 — 미리보기 · 로컬 · 시험은 RC_FS_URL(시험용 가짜 FormSubmit 주소)이 있을 때만 그곳으로 */
"use strict";

const FS_URL = "https://formsubmit.co/ajax/aceef5c71bff1c3bc5b0db0e1bc2c3b7"; // 두고그룹 홈페이지 문의 · 예전 화면(vod.js RC_FS)과 같은 별칭
const SITE = "https://www.doogoclass.com";
// 메일 속 ‘마스터 화면’ 링크: 마스터 › 두잉고 › 지원 › 강사 입점 문의 › ‘2027 공개 모집’ 탭 (2026-12-30 · 두고클래스 › 두고 파트너스 지원에도 같은 지원서가 있어요)
const MASTER_URL = SITE + "/center/master/partners?tab=rc";
const PAGE_DEF = SITE + "/vod/recruit";
const MS = 8000;

/** 메일 보낼 곳 ("" = 보내지 않음) — 시험은 RC_FS_URL(http://127.0.0.1… 가짜 FormSubmit) · 운영만 진짜 FormSubmit */
const urlOf = () => String(process.env.RC_FS_URL || "").trim() || (process.env.VERCEL_ENV === "production" ? FS_URL : "");
/** 접수 시각 (KST) — 두고그룹 문의 메일 · 예전 화면 rcKst 와 같은 모양 ‘YYYY-MM-DD HH:MM:SS (KST)’ */
const kst = (t) => { const d = new Date(Number(t) + 9 * 3600e3), p = (n) => (n < 10 ? "0" : "") + n; return d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate()) + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds()) + " (KST)"; };
/** 접수 페이지 주소 — 우리 사이트 주소만 그대로 (그 밖이면 지원서 화면 주소) */
const pageOf = (p) => { const s = String(p || "").trim().slice(0, 200); return /^https:\/\/(www\.)?doogoclass\.com\/[^\s"<>]*$/.test(s) ? s : PAGE_DEF; };

/** 메일 내용 — 예전 화면 rcMailPayload 와 같은 표 (한글 항목명 · 같은 순서) · d = 저장한 지원서 문서 */
function payload(d, page) {
  const F = d.form || {};
  return {
    _subject: "[두고클래스 2027 강사 공개 모집] " + d.name + " · " + String(F.field || "").slice(0, 40),
    _template: "table", _captcha: "false",
    "모집": "2027 강사 공개 모집",
    "접수 번호": d.id || "-",
    "성함": d.name,
    "연락처(휴대전화번호)": d.phone,
    "성별 및 나이(출생년도)": F.gender + " · " + F.birth + "년생",
    "강의하고자 하는 분야(주제)": F.field,
    "강의 경력": F.career,
    "기존 강의 상세 페이지 · 링크": F.link,
    "최대 수익 · 최근 3개월 평균 수익": F.income,
    "두고클래스에서 강의하고 싶은 이유": F.reason,
    "개인정보 수집·이용 동의": "동의",
    "국외 이전 동의(지원서 메일 전달 · FormSubmit · 미국)": "동의",
    "마스터 화면": MASTER_URL,
    "접수 페이지": pageOf(page),
    "접수 시각": kst(d.at || Date.now())
  };
}

/** 보내기 → 지원서 문서 rcMail 에 남길 값. FormSubmit 은 HTTP 200 이어도 본문 success 가 "true" 일 때만 보낸 거예요 */
async function send(d, opt) {
  const at = Date.now(), url = urlOf(), o = opt || {};
  if (!url) return { at, ok: false, by: "server", why: "off" };
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), o.ms || MS);
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Referer: SITE + "/", Origin: SITE, "User-Agent": "DOOGOCLASS-server (+" + SITE + ")" },
      body: JSON.stringify(payload(d, o.page)), signal: ctrl.signal
    });
    const txt = await r.text();
    let j = null;
    try { j = JSON.parse(txt); } catch (e) { j = null; }
    if (j && String(j.success) === "true") return { at, ok: true, by: "server" };
    const m = j && j.message ? String(j.message).replace(/\s+/g, " ").trim().slice(0, 160) : "";
    return { at, ok: false, by: "server", why: /activat/i.test(m) ? "activate" : j ? "refused" : "blocked", code: r.status, msg: m };
  } catch (e) {
    return { at, ok: false, by: "server", why: ctrl.signal.aborted ? "timeout" : "error", msg: String((e && e.message) || "").slice(0, 120) };
  } finally { clearTimeout(timer); }
}

/** 지원자 화면이 다시 보내 볼지 — 활성화 전(activate)이면 화면이 보내도 같은 답이라 다시 보내지 않아요 */
const webRetry = (m) => !!m && !m.ok && m.why !== "activate";

module.exports = { FS_URL, MASTER_URL, payload, send, webRetry, kst, urlOf };
