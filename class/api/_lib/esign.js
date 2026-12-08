/* 전자 계약 (2026-12) — 강사 첫 로그인 계약서 서명 · 서명한 계약서 보관 · 주민등록번호 암호화
 * POST /api/auth { action: "esign", op, … }  (서버 함수 수 제한 때문에 로그인 함수에 붙여요)
 *  · op "get"  : 강사 = 자기 계약 · 마스터(계약 · 입점 메뉴가 열린 운영자 포함) = iid 강사 계약
 *                → { req: 마스터가 보낸 요청(ins.esign), list: 서명한 계약서 [{ no, plan, course, date, signedAt, signer(이름 · 연락처 · 주소 · 가린 주민번호), sig, docs, hash, ip(가림) }] }
 *  · op "sign" : 강사 본인만 (마스터 · 코치 · ‘강사로 보기’는 못 해요) — 이름 · 휴대폰 · 주민등록번호 · 주소 · 서명(PNG) · 동의
 *                → 서버가 contract-forms.js 글로 계약서를 만들어 서명한 그대로 보관 (화면이 보낸 글은 믿지 않아요)
 *  · op "rrn"  : 최고 관리자(마스터 · 운영자 계정 빼고)만 — 원천징수 신고용 주민등록번호 전체 (열람 기록을 사건 기록에 남겨요 · 번호는 안 남김)
 * 보관: 서버 전용 문서 esign:<iid> = { list: [계약서…] } — access.parseKey 가 모르는 열쇠라 bootstrap · sync 로는 내려가지도 · 고쳐지지도 않아요
 *  · 주민등록번호는 AES-256-GCM 으로 암호화해 둬요 (열쇠: DC_PII_KEY → DC_FILES_KEY → SESSION_SECRET 에서 만든 열쇠 · 어느 열쇠인지 kid 로 같이 저장)
 *    그 환경 변수를 바꾸거나 지우면 예전에 받은 번호를 열 수 없어요 — 열쇠를 바꿀 땐 먼저 새 열쇠(DC_PII_KEY)를 넣고 마스터가 한 번씩 열어 보면 새 열쇠로 다시 잠겨요
 *  · 계약서 글 · 화면 · PDF 에는 가린 번호(900101-1******)만
 * 서명하면: ins:<iid>.esign 에 서명 시각(signedAt) · 서명한 요청(signedReq) · 문서 번호(no) · meta.contracts[iid] 의 ‘이용 계약서’ · ‘개인정보 처리 위탁 동의’ 칸을 ‘전자 서명’으로 채워요 (계약 시작일 · 담당 · 연락처가 비었으면 같이) */
"use strict";
const crypto = require("crypto");
const store = require("./store");
const auth = require("./auth");
const { send, ip } = require("./http");
const G = require("../../contract-forms.js");

const KEY = (iid) => "esign:" + iid;
const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

/* ---------- 날짜 (한국 시간) ---------- */
const kst = (ms) => new Date(ms + 9 * 3600e3).toISOString();
const dayOf = (ms) => kst(ms).slice(0, 10);
const koDate = (d) => { const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[1] + "년 " + Number(m[2]) + "월 " + Number(m[3]) + "일" : String(d); };

/* ---------- 주민등록번호 ---------- */
/** 숫자 13자리 · 앞 6자리는 날짜 모양(월 1~12 · 일 1~31) · 7번째는 1~8 (외국인등록번호 5~8 포함) — 2020년 10월 뒤 번호는 검증 숫자가 없어 끝자리 계산은 안 해요 */
function rrnOk(d) {
  if (!/^\d{13}$/.test(d)) return false;
  const mo = Number(d.slice(2, 4)), da = Number(d.slice(4, 6)), g = Number(d[6]);
  return mo >= 1 && mo <= 12 && da >= 1 && da <= 31 && g >= 1 && g <= 8;
}
const rrnMask = (d) => d.slice(0, 6) + "-" + d[6] + "******";
/** 암호화 열쇠 후보 (kid → 32바이트) — 지금 쓸 열쇠는 맨 앞 */
function keyring() {
  const out = [], hk = (secret, info) => Buffer.from(crypto.hkdfSync("sha256", Buffer.from(String(secret)), Buffer.from("doogo-class-esign"), Buffer.from(info), 32));
  const pii = String(process.env.DC_PII_KEY || "").trim(), files = String(process.env.DC_FILES_KEY || "").trim(), ss = process.env.SESSION_SECRET;
  if (/^[0-9a-f]{64}$/i.test(pii)) out.push({ kid: "pii", key: Buffer.from(pii, "hex") });
  if (/^[0-9a-f]{64}$/i.test(files)) out.push({ kid: "files", key: hk(files, "rrn-v1") });
  if (ss) out.push({ kid: "ss", key: hk(ss, "rrn-v1") });
  if (!process.env.VERCEL) out.push({ kid: "dev", key: hk("local-dev-secret", "rrn-v1") }); // 로컬 개발 · 시험만
  return out;
}
function seal(plain, iid) {
  const k = keyring()[0];
  if (!k) throw new Error("주민등록번호를 잠글 열쇠가 없어요 — Vercel 환경 변수 SESSION_SECRET(또는 DC_PII_KEY)을 확인해 주세요");
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", k.key, iv);
  c.setAAD(Buffer.from(KEY(iid)));
  const ct = Buffer.concat([c.update(String(plain), "utf8"), c.final()]);
  return ["v1", k.kid, iv.toString("base64"), c.getAuthTag().toString("base64"), ct.toString("base64")].join(".");
}
function open(box, iid) {
  const p = String(box || "").split(".");
  if (p.length !== 5 || p[0] !== "v1") return null;
  const k = keyring().find((x) => x.kid === p[1]);
  if (!k) return null;
  try {
    const d = crypto.createDecipheriv("aes-256-gcm", k.key, Buffer.from(p[2], "base64"));
    d.setAAD(Buffer.from(KEY(iid)));
    d.setAuthTag(Buffer.from(p[3], "base64"));
    return Buffer.concat([d.update(Buffer.from(p[4], "base64")), d.final()]).toString("utf8");
  } catch (e) { return null; }
}

/* ---------- 문서 읽고 쓰기 (그새 다른 사람이 바꿨으면 다시) ---------- */
async function update(k, fn) {
  for (let i = 0; i < 8; i++) {
    const r = await store.getDoc(k), cur = r && r.v != null ? clone(r.v) : null;
    const next = fn(cur);
    if (next === undefined) return cur;
    if ((await store.writeDoc(k, next, r ? r.ver : null)) !== false) return next;
  }
  throw new Error("저장이 몰려 있어요. 잠시 뒤 다시 해 주세요.");
}

/* ---------- 누가 볼 수 있나 ---------- */
/** 이 사람이 이 강사 계약을 볼 수 있으면 iid, 아니면 null — 강사 본인 · 최고 관리자 · 계약/입점 메뉴가 열린 운영자 */
async function viewerIid(ids, want) {
  const a = ids && ids.admin;
  if (!a) return null;
  if (a.role === "instructor") return a.iid;
  if (a.role !== "master" || !want) return null;
  if (!a.staffId) return want;
  const meta = ((await store.getDoc("meta")) || {}).v || {}, st = (meta.staff || []).find((x) => x && x.id === a.staffId), pm = (st && st.perms) || [];
  return pm.indexOf("master/contracts") >= 0 || pm.indexOf("master/partners") >= 0 ? want : null;
}
const maskIp = (s) => { const t = String(s || ""); if (/^\d+\.\d+\.\d+\.\d+$/.test(t)) return t.replace(/\.\d+$/, ".*"); return t ? t.replace(/:[0-9a-f]*:[0-9a-f]*$/i, ":*:*") : ""; };
/** 화면으로 보내는 계약서 한 건 — 암호화한 주민번호 · 전체 IP 는 빼요 */
function pub(rec) {
  const o = clone(rec);
  if (o.signer) delete o.signer.rrnBox;
  o.ip = maskIp(o.ip);
  return o;
}

/* ---------- 계약서 만들기 ---------- */
const PHONE_RE = /^01[016789]\d{7,8}$/;
const fmtPhone = (d) => (d.length === 11 ? d.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3") : d.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3"));
/** 마스터 › 첫 화면 사업자 정보가 있으면 그 값으로 (화면의 ‘채워서 인쇄’와 같은 규칙) */
function company(meta) {
  const S = (meta && meta.site) || {}, C = G.COMPANY;
  return { 회사: S.company && /두고/.test(S.company) ? String(S.company).replace(/^\(주\)/, "주식회사 ") : C.회사, 대표: S.ceo || C.대표, 사업자번호: S.bizNo || C.사업자번호, 주소: S.address || C.주소 };
}
/** 서명 그림: PNG data URL · 200KB 이하 · 실제 PNG 머리 */
function sigOk(s) {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(s || ""));
  if (!m || m[1].length > 280000) return false;
  const b = Buffer.from(m[1], "base64");
  return b.length > 200 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
}
/** 서명할 계약 요청이 있나 — 마스터가 보낸 요청(req)과 서명한 요청(signedReq)이 다르면 (화면 admin.js esignPending 과 같은 규칙) */
const pending = (e) => !!(e && G.PLANS[e.plan] && Number(e.req) > 0 && Number(e.req) !== Number(e.signedReq));
/** 서명 받기 시작일 (YYYY-MM-DD · 한국 시간 0시) — contract-forms.js ESIGN_FROM (개인정보처리방침 3차 개정 시행일) · 시험은 DC_ESIGN_FROM 으로
 *  그 전에는 서명을 받지 않고(409 notyet) · 화면도 계약서 창을 띄우지 않아요 (api/bootstrap.js 가 이 날짜를 화면에 알려 줘요 → admin.js esOpen) */
function from() { const v = String(process.env.DC_ESIGN_FROM || "").trim(); return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : G.ESIGN_FROM; }
const docNo = (ms) => "DCE-" + dayOf(ms).replace(/-/g, "") + "-" + crypto.randomBytes(3).toString("hex").toUpperCase();

/** 서명 받기 */
async function sign(req, res, ids, b) {
  const a = ids.admin;
  if (!a || a.role !== "instructor" || !a.iid) return send(res, 403, { error: "forbidden", message: "강사 본인 계정으로만 서명할 수 있어요." });
  const iid = a.iid, now = Date.now();
  const rlKey = ["esign:" + iid];
  if (await store.rlCheck(rlKey, 20)) return send(res, 429, { error: "rate", message: "잠시 뒤 다시 해 주세요." });
  const insRow = await store.getDoc("ins:" + iid), ins = insRow && insRow.v;
  const rq = ins && ins.esign;
  if (!rq || !G.PLANS[rq.plan]) return send(res, 409, { error: "noreq", message: "받을 계약서가 없어요. 두잉고 운영팀에 문의해 주세요." });
  if (!pending(rq)) return send(res, 409, { error: "done", message: "이미 서명한 계약서예요." });
  if (Number(b.req) !== Number(rq.req)) return send(res, 409, { error: "changed", message: "계약 내용이 바뀌었어요. 화면을 새로 고친 뒤 다시 확인해 주세요." });
  const f0 = from();
  if (dayOf(now) < f0) return send(res, 409, { error: "notyet", from: f0, message: "전자 계약 서명은 " + koDate(f0) + "부터 할 수 있어요." });
  const name = str(b.name, 40), phone = String(b.phone || "").replace(/\D/g, ""), rrn = String(b.rrn || "").replace(/\D/g, ""), addr = str(String(b.addr || "").replace(/\s+/g, " "), 200);
  const bad = (m) => store.rlFail(rlKey).then(() => send(res, 400, { error: "invalid", message: m }));
  if (name.length < 2) return bad("이름을 확인해 주세요.");
  if (!PHONE_RE.test(phone)) return bad("휴대폰 번호를 확인해 주세요.");
  if (!rrnOk(rrn)) return bad("주민등록번호를 확인해 주세요.");
  if (addr.length < 5) return bad("주소를 확인해 주세요.");
  if (!sigOk(b.sig)) return bad("서명을 다시 해 주세요.");
  if (b.agree !== true) return bad("계약서 내용에 동의해 주세요.");
  const meta = ((await store.getDoc("meta")) || {}).v || {}, date = dayOf(now), mask = rrnMask(rrn), P = G.PLANS[rq.plan];
  const course = str(rq.course, 80) || str(ins.displayName, 30) + " 강의";
  const vals = Object.assign(company(meta), { 강사명: str(ins.displayName || ins.name, 30), 강사성명: name, 강의: course, 연락처: fmtPhone(phone), 강사주소: addr, 주민번호: mask, 시작일: koDate(date), 종료일: "대상 강의 판매를 끝내는 날" });
  const docs = G.esignDocs(rq.plan, vals);
  const sigHash = crypto.createHash("sha256").update(String(b.sig)).digest("hex");
  const signer = { name, phone: fmtPhone(phone), addr, rrnMask: mask };
  const no = docNo(now);
  const hash = crypto.createHash("sha256").update(JSON.stringify({ no, plan: rq.plan, course, date, docs, signer, sigHash })).digest("hex");
  const rec = { no, plan: rq.plan, planName: P.name, course, date, signedAt: now, req: Number(rq.req) || 0, reqBy: str(rq.by, 30), forms: docs.map((d) => d.key),
    signer: Object.assign({}, signer, { rrnBox: seal(rrn, iid) }), sig: String(b.sig), sigHash, docs, hash, ip: ip(req), ua: str(req.headers && req.headers["user-agent"], 200), how: "강사센터 로그인(이름 + 전화번호 뒷자리) 뒤 전자 서명" };
  // 같은 요청에 두 번(버튼 두 번 · 창 두 개) 서명이 들어와도 한 건만 — 보관함을 고치는 그 순간에 다시 봐요 (writeDoc 판 번호로 겹치지 않게)
  let dup = false;
  await update(KEY(iid), (cur) => {
    const o = cur && typeof cur === "object" ? cur : { list: [] }, list = Array.isArray(o.list) ? o.list : [];
    if (list.some((x) => x && Number(x.req) === rec.req && rec.req > 0)) { dup = true; return undefined; }
    o.list = list.concat(rec).slice(-20);
    return o;
  });
  if (dup) return send(res, 409, { error: "done", message: "이미 서명한 계약서예요." });
  // signedReq = 서명한 요청 — 그새 마스터가 요청을 다시 보냈으면(req 가 달라요) 그 요청은 아직 서명 전으로 남아요 (시계 차이와 상관없이)
  await update("ins:" + iid, (cur) => { if (!cur) return undefined; cur.esign = Object.assign({}, cur.esign || {}, { signedAt: now, signedReq: Number(rq.req), no, n: (Number((cur.esign || {}).n) || 0) + 1 }); return cur; });
  // 마스터 › 강사 계약 · 서류: 이용 계약서 · 개인정보 처리 위탁 동의 = 전자 서명 (비어 있는 칸만 같이 채워요)
  await update("meta", (m) => {
    if (!m) return undefined;
    const cs = (m.contracts = m.contracts && typeof m.contracts === "object" ? m.contracts : {});
    const c = (cs[iid] = Object.assign({ start: "", end: "", feeNote: "", contact: "", phone: "", email: "", memo: "", docs: {} }, cs[iid] || {}));
    c.docs = Object.assign({}, c.docs || {});
    c.docs.contract = { name: "두고클래스 강의 계약서 (전자 서명)", at: date, esign: 1, no };
    c.docs.privacy = { name: "개인정보 처리업무 위탁 계약서 (전자 서명)", at: date, esign: 1, no };
    if (!c.start) c.start = date;
    if (!c.feeNote) c.feeNote = P.label;
    if (!c.contact) c.contact = name;
    if (!c.phone) c.phone = fmtPhone(phone);
    return m;
  });
  await store.rlClear(rlKey).catch(() => {});
  await store.logEvent("esign", "전자 계약 서명", { iid, no, plan: rq.plan });
  // 방금 서명한 계약서(주민번호 암호문 · 전체 IP 뺀 것) — 화면이 바로 ‘계약서 PDF 받기’를 할 수 있게
  return send(res, 200, { ok: true, no, signedAt: now, date, rec: pub(rec) });
}

async function run(req, res, b) {
  const ids = await auth.identify(req), op = String(b.op || "");
  if (op === "sign") return sign(req, res, ids, b);
  if (op === "get") {
    const iid = await viewerIid(ids, str(b.iid, 60));
    if (!iid) return send(res, 403, { error: "forbidden" });
    const d = await store.getDocs(["ins:" + iid, KEY(iid)]), ins = (d["ins:" + iid] || {}).v, box = (d[KEY(iid)] || {}).v;
    if (!ins) return send(res, 404, { error: "not_found" });
    return send(res, 200, { ok: true, iid, req: ins.esign || null, list: ((box && box.list) || []).map(pub).reverse() });
  }
  if (op === "rrn") {
    const a = ids.admin;
    if (!a || a.role !== "master" || a.staffId) return send(res, 403, { error: "forbidden", message: "최고 관리자만 볼 수 있어요." });
    const iid = str(b.iid, 60), no = str(b.no, 40);
    const box = ((await store.getDoc(KEY(iid))) || {}).v, rec = ((box && box.list) || []).find((x) => x.no === no);
    if (!rec) return send(res, 404, { error: "not_found" });
    const plain = open(rec.signer && rec.signer.rrnBox, iid);
    if (!plain) return send(res, 500, { error: "key", message: "주민등록번호를 열 열쇠가 없어요 (환경 변수가 바뀌었는지 확인해 주세요)." });
    // 지금 열쇠가 아닌 예전 열쇠로 잠겨 있으면 지금 열쇠로 다시 잠가요 (DC_PII_KEY 를 새로 넣은 뒤 등)
    const now0 = keyring()[0];
    if (now0 && String(rec.signer.rrnBox).split(".")[1] !== now0.kid) {
      await update(KEY(iid), (cur) => { const r = cur && (cur.list || []).find((x) => x.no === no); if (!r) return undefined; r.signer.rrnBox = seal(plain, iid); return cur; }).catch(() => {});
    }
    await store.logEvent("esign-rrn", "주민등록번호 열람 (원천징수 신고용)", { iid, no, who: "master" });
    return send(res, 200, { ok: true, rrn: plain.slice(0, 6) + "-" + plain.slice(6) });
  }
  return send(res, 400, { error: "op" });
}

module.exports = { run, rrnOk, rrnMask, seal, open, keyring, pub, maskIp, pending, from };
