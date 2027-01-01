/* POST /api/public — 로그인 없이 하는 일
 *  { action: "signup", iid, cohortId, name, phone4 }   수강 신청 (승인 대기로 등록)
 *  { action: "free-question", iid, name, text }        무료강의 페이지 질문 남기기
 *  { action: "partner-apply", name, email, phone, where, course, link, message, agree, source?, form?, ref? }
 *                                                       강사 입점 문의 (마스터 → 입점 문의에서 관리)
 *                                                       source "partners" = 두고클래스 ‘두고 파트너스’ 지원서 (form = 지원서 칸들)
 *                                                       → 지원자 이메일로 강사 입점 제안서 메일 (ptmail.js) · 답 { ok, mailed }
 *                                                       source "recruit" = 2027 강사 공개 모집 지원서 → 저장한 뒤 회사 메일 알림(rcmail.js) · 답 { ok, id, at, mail }
 *  { action: "rc-mailed", id, at, ok }                  2027 강사 공개 모집: 서버가 못 보낸 접수 메일을 지원자 화면이 대신 보낸 결과 (한 번만)
 *  { action: "track-apply", want: "live"|"vod", name, email, phone, where, course, link, message, agree, form? }
 *                                                       강사센터의 잠긴 영역(LIVE 두잉고 · DOOGO CLASS) 입점 신청 — 로그인한 강사 본인만 (2026-11)
 *  { action: "vdur", urls: [...] }                     강의 영상(비메오 · 유튜브)의 실제 길이(초)
 *  { action: "ytlist", list }                          유튜브 재생목록의 영상 순서 (강사 · 코치 · 마스터만 · 영상 링크 한꺼번에 넣기 창의 예비 길) */
"use strict";
const crypto = require("crypto");
const { send, body, handler, ip } = require("./_lib/http");
const store = require("./_lib/store");
const auth = require("./_lib/auth");
const ptmail = require("./_lib/ptmail");
const rcmail = require("./_lib/rcmail");

const LIMIT = 15;
const kstToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const uid = (p) => p + Date.now().toString(36) + crypto.randomBytes(3).toString("hex").slice(0, 4);

async function signup(req, res, b) {
  const iid = String(b.iid || ""), cohortId = String(b.cohortId || ""), name = String(b.name || "").trim().slice(0, 30), phone4 = String(b.phone4 || "").trim();
  if (!iid || !cohortId || !name || !/^\d{4}$/.test(phone4)) return send(res, 400, { error: "input" });
  const k = "ip-signup:" + ip(req);
  if (await store.rlCheck([k], LIMIT)) return send(res, 429, { error: "locked" });
  const docs = await store.getDocs(["ins:" + iid, "cohorts:" + iid]);
  const ins = (docs["ins:" + iid] || {}).v, cos = (docs["cohorts:" + iid] || {}).v || [];
  if (!ins || ins.status !== "active") return send(res, 200, { error: "notfound" });
  // 두잉고(LIVE)가 잠긴 강사(VOD 강사로만 등록)는 기수 수강 신청을 받지 않아요 (2026-11-06) — 예전 강사(tracks 없음)는 그대로
  if (ins.tracks && ins.tracks.live === false) return send(res, 200, { error: "notfound" });
  const co = cos.find((c) => c.id === cohortId);
  if (!co || co.recruiting === false) return send(res, 200, { error: "cohort" });
  const list = (await store.listDocs({ prefixes: ["stu:" + iid + ":%"] })).map((r) => r.v);
  const dup = list.find((x) => auth.norm(x.name) === auth.norm(name) && x.phone4 === phone4 && (x.status === "pending" || x.status === "approved"));
  if (dup) return send(res, 200, { error: dup.status === "approved" ? "dup-approved" : "dup-pending" });
  await store.rlFail([k]);
  const s = { id: uid("s"), instructorId: iid, cohortId, name, phone4, status: "pending", appliedAt: kstToday() };
  await store.writeDoc("stu:" + iid + ":" + s.id, s, null);
  send(res, 200, { ok: true });
}

async function freeQuestion(req, res, b) {
  const iid = String(b.iid || ""), text = String(b.text || "").trim().slice(0, 1000), name = String(b.name || "").trim().slice(0, 30);
  if (!iid || !text) return send(res, 400, { error: "input" });
  const k = "ip-fq:" + ip(req);
  if (await store.rlCheck([k], LIMIT)) return send(res, 429, { error: "locked" });
  const q = { id: uid("fq"), name, text, at: Date.now() };
  for (let i = 0; i < 5; i++) {
    const row = await store.getDoc("content:" + iid);
    if (!row || !row.v) return send(res, 200, { error: "notfound" });
    (row.v.freeQuestions = Array.isArray(row.v.freeQuestions) ? row.v.freeQuestions : []).push(q);
    if ((await store.writeDoc("content:" + iid, row.v, row.ver)) !== false) { await store.rlFail([k]); return send(res, 200, { ok: true, q }); }
  }
  send(res, 503, { error: "busy" });
}

/* 강사 입점 문의 — 문서 inq:<id> 로 저장, 마스터만 읽고 고친다
 * 두고 파트너스 지원서(source "partners")는 지원서 칸(form)을 정해 둔 이름 · 길이만 받아요 (모르는 칸은 버려요) */
const SOURCES = ["doogoclass", "partners"];
const FORM_TXT = { nick: 40, cat: 40, topic: 80, result: 160, exp: 40, ready: 40, when: 40, link2: 300, from: 40, ctime: 40, reach: 40, target: 120, film: 40, price: 40 };
// 줄바꿈을 살리는 긴 칸 (2026-11-02 구글폼 지원서): 강사 소개 · 걸어온 길, 커리큘럼 초안
const FORM_LONG = { career: 1500, curri: 1500 };
function cleanForm(f, t) {
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const out = {};
  Object.keys(FORM_TXT).forEach((k) => { const v = t(f[k], FORM_TXT[k]); if (v) out[k] = v; });
  Object.keys(FORM_LONG).forEach((k) => { const v = String(f[k] == null ? "" : f[k]).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, FORM_LONG[k]); if (v) out[k] = v; });
  if (out.link2 && !/^https?:\/\//i.test(out.link2)) out.link2 = "https://" + out.link2;
  const kinds = (Array.isArray(f.kinds) ? f.kinds : []).map((x) => t(x, 30)).filter(Boolean).slice(0, 6);
  if (kinds.length) out.kinds = kinds;
  return Object.keys(out).length ? out : null;
}
/* 2027 강사 공개 모집 (2026-12-28 대표님 요청 · 스토어 #/vod/recruit) — 구글폼 대신 우리 DB(inq:<id> · source "recruit")에 쌓아요.
 *  질문은 모두 꼭: 성함 · 연락처(휴대전화번호) · 성별 · 출생년도 · 강의 분야(주제) · 강의 경력 · 기존 강의 상세 페이지/링크(없으면 X)
 *  · 최대 수익과 최근 3개월 평균 수익 · 두고클래스에서 강의하고 싶은 이유 + 개인정보 수집 · 이용 동의(agree) · 국외 이전 동의(agreeX · 접수 메일 전달)
 *  접수 메일(회사 메일 · 두고그룹 문의와 같은 FormSubmit 표 메일): 2026-12-30 부터 저장이 끝나면 서버가 바로 보내요 (api/_lib/rcmail.js · 8초까지)
 *  → 보냈는지를 지원서 문서 rcMail 에 남기고(마스터 카드 ‘접수 메일’) 답에 mail("sent" · 못 보낸 까닭)을 실어요.
 *    서버가 못 보냈으면(FormSubmit 활성화 전 말고) 지원자 화면(vod.js rcSubmit)이 예전처럼 한 번 더 보내고 결과를 rc-mailed 로 알려 줘요 */
const RC_GENDER = ["남성", "여성"];
const RC_TXT = { gender: 4, birth: 4, field: 120, link: 300 };
const RC_LONG = { career: 1500, income: 600, reason: 1500 };
function cleanRecruit(f, t) {
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const out = {};
  Object.keys(RC_TXT).forEach((k) => { const v = t(f[k], RC_TXT[k]); if (v) out[k] = v; });
  Object.keys(RC_LONG).forEach((k) => { const v = String(f[k] == null ? "" : f[k]).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, RC_LONG[k]); if (v) out[k] = v; });
  const y = Number(out.birth), now = new Date().getUTCFullYear();
  if (RC_GENDER.indexOf(out.gender) < 0 || !/^\d{4}$/.test(out.birth || "") || y < 1930 || y > now - 14) return null;
  if (["field", "career", "link", "income", "reason"].some((k) => !out[k])) return null;
  return out;
}
async function recruitApply(req, res, b, t) {
  const a = { name: t(b.name, 40), phone: t(b.phone, 30), source: "recruit" }, form = cleanRecruit(b.form, t);
  if (!a.name || !/^[0-9+\-() ]{8,}$/.test(a.phone) || !form || b.agree !== true || b.agreeX !== true) return send(res, 400, { error: "input" });
  a.form = form;
  // 마스터 목록 · 엑셀이 읽는 예전 칸에도 같이 (분야 · 링크)
  a.where = "[2027 강사 공개 모집] " + form.field.slice(0, 90);
  a.course = form.field;
  a.link = /^https?:\/\//i.test(form.link) ? form.link : "";
  const ref = t(b.ref, 30);
  if (/^[A-Za-z0-9_.-]{2,30}$/.test(ref)) a.ref = ref;
  const k = "ip-partner:" + ip(req);
  if (await store.rlCheck([k], 6)) return send(res, 429, { error: "locked" });
  const doc = Object.assign({ id: uid("inq"), at: Date.now(), status: "new", memo: "", agreeX: true }, a);
  await store.writeDoc("inq:" + doc.id, doc, null);
  await store.rlFail([k]);
  // 회사 메일 알림 (2026-12-30) — 저장한 뒤에 보내고, 보냈는지(rcMail)를 지원서 문서에 남겨요. 메일이 안 돼도 접수는 됐어요
  const rm = await rcmail.send(doc, { page: b.page });
  try {
    const row = await store.getDoc("inq:" + doc.id);
    if (row && row.v) await store.writeDoc("inq:" + doc.id, Object.assign({}, row.v, { rcMail: rm }), row.ver);
  } catch (e) { /* 남기지 못해도 접수는 됐어요 */ }
  send(res, 200, { ok: true, id: doc.id, at: doc.at, mail: rm.ok ? "sent" : rm.why });
}
/* 지원자 화면이 대신 보낸 접수 메일 결과 (2026-12-30) — 서버가 못 보냈을 때만 화면이 한 번 더 보내고 그 결과를 알려 줘요 → rcMail.web
 *  접수 번호 · 시각이 그 지원서와 같고 · 서버가 못 보낸 기록이 있고 · 아직 화면 결과가 없고 · 접수한 지 15분 안일 때 한 번만 (번호 · 시각은 보낸 사람만 알아요) */
async function rcMailed(req, res, b) {
  const id = String(b.id || ""), at = Number(b.at);
  if (!/^inq[a-z0-9]{6,24}$/.test(id) || !(at > 0) || typeof b.ok !== "boolean") return send(res, 400, { error: "input" });
  const row = await store.getDoc("inq:" + id), d = row && row.v, m = d && d.rcMail;
  if (!d || d.source !== "recruit" || d.at !== at || !m || m.ok || m.web || !rcmail.webRetry(m) || Date.now() - at > 15 * 60e3) return send(res, 200, { ok: false });
  const w = await store.writeDoc("inq:" + id, Object.assign({}, d, { rcMail: Object.assign({}, m, { web: { at: Date.now(), ok: b.ok } }) }), row.ver);
  send(res, 200, { ok: w !== false });
}
async function partnerApply(req, res, b) {
  const t = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
  if (b.source === "recruit") return recruitApply(req, res, b, t);
  const a = {
    name: t(b.name, 40), email: t(b.email, 120), phone: t(b.phone, 30), where: t(b.where, 120),
    course: String(b.course == null ? "" : b.course).trim().slice(0, 1500), link: t(b.link, 300), message: String(b.message == null ? "" : b.message).trim().slice(0, 1500)
  };
  if (!a.name || !a.course || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) || !/^[0-9+\-() ]{8,}$/.test(a.phone) || b.agree !== true) return send(res, 400, { error: "input" });
  if (a.link && !/^https?:\/\//i.test(a.link)) a.link = "https://" + a.link;
  if (SOURCES.indexOf(b.source) >= 0) a.source = b.source;
  const form = a.source === "partners" ? cleanForm(b.form, t) : null;
  if (form) a.form = form;
  // 파트너 추천 링크(?ref=코드)로 들어와 쓴 문의 — 마스터 화면에 ‘추천 코드’로 보여요
  const ref = t(b.ref, 30);
  if (/^[A-Za-z0-9_.-]{2,30}$/.test(ref)) a.ref = ref;
  const k = "ip-partner:" + ip(req);
  if (await store.rlCheck([k], 6)) return send(res, 429, { error: "locked" });
  const doc = Object.assign({ id: uid("inq"), at: Date.now(), status: "new", memo: "" }, a);
  await store.writeDoc("inq:" + doc.id, doc, null);
  await store.rlFail([k]);
  // 두고 파트너스 지원서면 지원자 이메일로 ‘강사 입점 제안서’ 메일 (2026-11-15 · api/_lib/ptmail.js) — 접수를 먼저 저장한 뒤에 보내고,
  // 보냈는지(deckMail)를 지원서 문서에 남겨요 (마스터 카드에 보여요) · 이메일이 연결 안 됐으면 보내지 않고 mailed: false
  if (a.source !== "partners") return send(res, 200, { ok: true });
  const dm = await ptmail.sendDeck({ name: a.name, email: a.email, topic: form && form.topic });
  try {
    const row = await store.getDoc("inq:" + doc.id);
    if (row && row.v) await store.writeDoc("inq:" + doc.id, Object.assign({}, row.v, { deckMail: dm }), row.ver);
  } catch (e) { /* 남기지 못해도 접수는 됐어요 */ }
  send(res, 200, { ok: true, mailed: !!dm.ok });
}

/* 강사센터 잠긴 영역 입점 신청 (2026-11) — VOD 로 들어온 강사는 LIVE 두잉고, LIVE 로 들어온 강사는 DOOGO CLASS 가 잠겨 있어요.
 * 자물쇠를 눌러 신청하면 입점 문의(inq:<id>)로 저장 — addTo = 강사 · want = live | vod (DOOGO CLASS 는 두고 파트너스 지원서 칸으로).
 * 강사 계정에는 ‘신청 중’(trackReq)만 남기고, 여는 건 마스터가 강사 입점 문의에서 해요 */
const TODO = ["new", "seen", "contact"];
async function trackApply(req, res, b) {
  const ids = await auth.identify(req), a0 = ids.admin;
  if (!a0 || a0.role !== "instructor" || !a0.iid) return send(res, 403, { error: "auth" });
  const want = b.want === "vod" || b.want === "live" ? b.want : "";
  if (!want) return send(res, 400, { error: "input" });
  const t = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
  const a = {
    name: t(b.name, 40), email: t(b.email, 120), phone: t(b.phone, 30), where: t(b.where, 120),
    course: String(b.course == null ? "" : b.course).trim().slice(0, 1500), link: t(b.link, 300), message: String(b.message == null ? "" : b.message).trim().slice(0, 1500)
  };
  if (!a.name || !a.course || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) || !/^[0-9+\-() ]{8,}$/.test(a.phone) || b.agree !== true) return send(res, 400, { error: "input" });
  if (a.link && !/^https?:\/\//i.test(a.link)) a.link = "https://" + a.link;
  const k = "ins-track:" + a0.iid;
  if (await store.rlCheck([k], 5)) return send(res, 429, { error: "locked" });
  const row = await store.getDoc("ins:" + a0.iid), ins = row && row.v;
  if (!ins || ins.status !== "active") return send(res, 200, { error: "notfound" });
  if (!ins.tracks || ins.tracks[want] !== false) return send(res, 200, { error: "open" });
  const all = (await store.listDocs({ prefixes: ["inq:%"] })).map((r) => r.v).filter(Boolean);
  if (all.some((q) => q.addTo === a0.iid && q.want === want && TODO.indexOf(q.status || "new") >= 0)) return send(res, 200, { error: "dup" });
  const doc = Object.assign({ id: uid("inq"), at: Date.now(), status: "new", memo: "", addTo: a0.iid, want }, a);
  if (want === "vod") { doc.source = "partners"; const form = cleanForm(b.form, t); if (form) doc.form = form; }
  await store.writeDoc("inq:" + doc.id, doc, null);
  await store.rlFail([k]);
  // 강사 계정에 ‘신청 중’ 표시 (강사센터 자물쇠 창에 보여요) — 그새 다른 저장이 끼면 다시 읽어서
  for (let i = 0, r = row; i < 5; i++) {
    if (i) r = await store.getDoc("ins:" + a0.iid);
    if (!r || !r.v) break;
    const v = Object.assign({}, r.v, { trackReq: Object.assign({}, r.v.trackReq || {}, { [want]: { at: doc.at, inq: doc.id } }) });
    if ((await store.writeDoc("ins:" + a0.iid, v, r.ver)) !== false) break;
  }
  send(res, 200, { ok: true });
}

/* 영상 길이 — 비메오는 oEmbed, 유튜브는 YOUTUBE_API_KEY 가 있으면 Data API · 없으면 영상 페이지의 재생 시간으로 받아요.
 * 받은 길이는 문서 vdur 에 기억해서 같은 영상은 다시 묻지 않아요 (못 받은 영상은 하루 뒤 다시). 한 번에 40개까지 */
const VD_MAX = 40, VD_RETRY = 864e5, VD_KEEP = 4000;
function vidKey(u) {
  const s = String(u || "").trim();
  const vm = s.match(/vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/|manage\/videos\/)?(\d{5,12})(?:\/([0-9a-f]{6,}))?/i);
  if (vm) { const h = vm[2] || (s.match(/[?&]h=([0-9a-f]{6,})/i) || [])[1] || ""; return "vm:" + vm[1] + (h ? ":" + h : ""); }
  const yt = /^[\w-]{11}$/.test(s) ? s : (s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1];
  return yt ? "yt:" + yt : "";
}
const isoSec = (d) => { const m = String(d || "").match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/); return m ? Math.round((+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0)) : 0; };
async function grab(url, headers, json) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
  try { const r = await fetch(url, { headers: headers || {}, signal: ctl.signal }); if (!r.ok) return null; return json ? await r.json() : await r.text(); }
  catch (e) { return null; } finally { clearTimeout(t); }
}
async function vimeoSec(k, site) {
  const p = k.split(":"), j = await grab("https://vimeo.com/api/oembed.json?url=" + encodeURIComponent("https://vimeo.com/" + p[1] + (p[2] ? "/" + p[2] : "")), { Referer: site }, true);
  return Math.round(Number(j && j.duration) || 0);
}
async function youtubeSecs(ids) {
  const out = {}, key = process.env.YOUTUBE_API_KEY;
  if (key) {
    const j = await grab("https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=" + ids.join(",") + "&key=" + encodeURIComponent(key), null, true);
    ((j && j.items) || []).forEach((it) => { out[it.id] = isoSec(it.contentDetails && it.contentDetails.duration); });
    return out;
  }
  await Promise.all(ids.map(async (id) => {
    const h = await grab("https://www.youtube.com/watch?v=" + id + "&hl=ko", { "Accept-Language": "ko-KR,ko;q=0.9", Cookie: "CONSENT=YES+1" });
    const m = h && (h.match(/"lengthSeconds":"(\d+)"/) || h.match(/itemprop="duration" content="(PT[^"]+)"/));
    out[id] = m ? (/^PT/.test(m[1]) ? isoSec(m[1]) : Number(m[1]) || 0) : 0;
  }));
  return out;
}
async function vdur(req, res, b) {
  const urls = (Array.isArray(b.urls) ? b.urls : []).map((u) => String(u || "").slice(0, 300)).filter((u) => vidKey(u)).slice(0, VD_MAX);
  if (!urls.length) return send(res, 200, { ok: true, d: {} });
  const row = await store.getDoc("vdur"), memo = (row && row.v) || {}, now = Date.now();
  const need = Array.from(new Set(urls.map(vidKey))).filter((k) => { const x = memo[k]; return !x || (!(x.s > 0) && now - (x.at || 0) > VD_RETRY); });
  if (need.length) {
    const rk = "ip-vdur:" + ip(req);
    if (await store.rlCheck([rk], 60)) need.length = 0;
    else await store.rlFail([rk]);
  }
  if (need.length) {
    const site = "https://" + String(req.headers.host || "www.doogoclass.com").replace(/[^\w.:-]/g, "") + "/", got = {};
    const vms = need.filter((k) => k.indexOf("vm:") === 0), yts = need.filter((k) => k.indexOf("yt:") === 0).map((k) => k.slice(3));
    await Promise.all(vms.map(async (k) => { got[k] = await vimeoSec(k, site); }));
    for (let i = 0; i < yts.length; i += 40) { const r = await youtubeSecs(yts.slice(i, i + 40)); yts.slice(i, i + 40).forEach((id) => { got["yt:" + id] = r[id] || 0; }); }
    // 기억해 두기 (동시에 다른 요청이 썼으면 다시 읽어서 합쳐요) — 오래된 것부터 정리
    // 처음 쓰는 서버(빈 데이터베이스)면 기본 데이터를 먼저 넣어요 — 이 문서가 먼저 생기면 처음 채우기를 건너뛰어서
    if (!row) await require("./_lib/init").ensureSeeded();
    for (let i = 0; i < 4 && !store.readonly(); i++) { // 쓰기 멈춤(점검) 중에는 기억만 건너뛰고 길이는 그대로 알려 줘요
      const cur = i ? await store.getDoc("vdur") : row, v = Object.assign({}, (cur && cur.v) || {});
      Object.keys(got).forEach((k) => { v[k] = { s: got[k], at: now }; });
      const ks = Object.keys(v); if (ks.length > VD_KEEP) ks.sort((a, z) => (v[a].at || 0) - (v[z].at || 0)).slice(0, ks.length - VD_KEEP).forEach((k) => delete v[k]);
      if ((await store.writeDoc("vdur", v, cur ? cur.ver : null)) !== false) break;
    }
    Object.assign(memo, Object.keys(got).reduce((o, k) => { o[k] = { s: got[k], at: now }; return o; }, {}));
  }
  const d = {};
  urls.forEach((u) => { const x = memo[vidKey(u)]; d[u] = x && x.s > 0 ? x.s : 0; });
  send(res, 200, { ok: true, d });
}

/* 유튜브 재생목록 → 영상 순서 (2027-01-01 · 강사센터 · 마스터 ‘영상 링크 한꺼번에 넣기’ 창의 재생목록 불러오기 예비 길)
 * 화면이 먼저 그 사람 브라우저에서 유튜브 공식 플레이어로 읽어요(admin.js ytListByPlayer). 그게 안 될 때만 여기서 한 번 더:
 *  YOUTUBE_API_KEY 가 있으면 Data API(playlistItems · 200개까지), 없으면 재생목록 페이지(첫 100개)의 영상 순서 · 이름 · 길이를 읽어요.
 *  강사 · 코치 · 마스터만 (아무나 쓰는 유튜브 대신 읽기가 되지 않게) · 15분에 30번 · 받은 목록은 저장하지 않아요 */
const YL_MAX = 200;
/** 재생목록 페이지 HTML → [{ id, t, s }] (영상 순서대로 · 같은 영상은 한 번) — 페이지 모양이 바뀌어도 영상 칸(playlistVideoRenderer)만 찾아요 */
function ytListParse(html) {
  const out = [], seen = {}, push = (id, t, s) => { if (!/^[\w-]{11}$/.test(String(id || "")) || seen[id]) return; seen[id] = 1; out.push({ id, t: String(t || "").replace(/\s+/g, " ").trim().slice(0, 100), s: Number(s) || 0 }); };
  const h = String(html || "");
  const at = h.search(/ytInitialData\s*=\s*\{/);
  if (at >= 0) {
    const from = h.indexOf("{", at);
    let depth = 0, i = from, inStr = false, q = "";
    for (; i < h.length; i++) {
      const c = h[i];
      if (inStr) { if (c === "\\") i++; else if (c === q) inStr = false; continue; }
      if (c === '"' || c === "'") { inStr = true; q = c; } else if (c === "{") depth++; else if (c === "}" && --depth === 0) break;
    }
    let data = null;
    try { data = JSON.parse(h.slice(from, i + 1)); } catch (e) { data = null; }
    const walk = (o, d) => {
      if (!o || typeof o !== "object" || d > 40 || out.length >= YL_MAX) return;
      if (Array.isArray(o)) { o.forEach((x) => walk(x, d + 1)); return; }
      const r = o.playlistVideoRenderer;
      if (r && typeof r === "object") { const tt = r.title || {}; push(r.videoId, (tt.runs && tt.runs[0] && tt.runs[0].text) || tt.simpleText, r.lengthSeconds); return; }
      Object.keys(o).forEach((k) => walk(o[k], d + 1));
    };
    walk(data, 0);
  }
  if (!out.length) { const re = /"playlistVideoRenderer":\{"videoId":"([\w-]{11})"/g; let m; while ((m = re.exec(h)) && out.length < YL_MAX) push(m[1], "", 0); }
  return out;
}
async function ytlist(req, res, b) {
  const ids = await auth.identify(req), a0 = ids.admin;
  if (!a0 || (a0.role !== "master" && a0.role !== "instructor" && a0.role !== "coach")) return send(res, 403, { error: "auth" });
  const list = String(b.list || "").trim();
  if (!/^[\w-]{10,64}$/.test(list)) return send(res, 400, { error: "input" });
  const rk = "ip-ytlist:" + ip(req);
  if (await store.rlCheck([rk], 30)) return send(res, 429, { error: "locked" });
  await store.rlFail([rk]);
  const key = process.env.YOUTUBE_API_KEY;
  let items = [];
  if (key) {
    let tok = "";
    for (let p = 0; p < 4 && items.length < YL_MAX; p++) {
      const j = await grab("https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=" + encodeURIComponent(list) + (tok ? "&pageToken=" + encodeURIComponent(tok) : "") + "&key=" + encodeURIComponent(key), null, true);
      if (!j || !Array.isArray(j.items)) break;
      j.items.forEach((it) => { const id = it.contentDetails && it.contentDetails.videoId, t = (it.snippet && it.snippet.title) || ""; if (/^[\w-]{11}$/.test(String(id || "")) && !/^(Private|Deleted) video$/i.test(t) && !items.some((x) => x.id === id)) items.push({ id, t: t.slice(0, 100), s: 0 }); });
      tok = j.nextPageToken || ""; if (!tok) break;
    }
  }
  if (!items.length) items = ytListParse(await grab("https://www.youtube.com/playlist?list=" + encodeURIComponent(list) + "&hl=ko", { "Accept-Language": "ko-KR,ko;q=0.9", Cookie: "CONSENT=YES+1" }));
  send(res, 200, items.length ? { ok: true, items } : { ok: false, error: "empty" });
}

module.exports = handler(["POST"], async (req, res) => {
  const b = await body(req);
  if (b.action === "ytlist") return ytlist(req, res, b);
  if (b.action === "signup") return signup(req, res, b);
  if (b.action === "free-question") return freeQuestion(req, res, b);
  if (b.action === "partner-apply") return partnerApply(req, res, b);
  if (b.action === "rc-mailed") return rcMailed(req, res, b);
  if (b.action === "track-apply") return trackApply(req, res, b);
  if (b.action === "vdur") return vdur(req, res, b);
  send(res, 400, { error: "action" });
});
module.exports.ytListParse = ytListParse; // 서버 시험(class/scripts/vod-test.js)이 재생목록 페이지 읽기를 확인해요
