/* GET /api/file?h=해시 — 사진·첨부 파일. 볼 수 있는 사람에게만 (공개 페이지 사진은 누구나)
 * POST /api/file { data: "data:…;base64,…", scope }  운영자(마스터 · 강사 · 코치)가 파일 하나 올리기 → { url }
 *   내용은 FILES_STORE=supabase 면 Supabase Storage 비공개 버킷에 (2부 B1 · api/_lib/blob.js) · 아니면 예전처럼 DB 에 — 주소는 어느 쪽이든 같아요
 *   scope: pub (클래스 사진 · 배너 — 누구나) · adm (제출 서류 — 운영자만) · vodp:<클래스> (수업 자료 · 전자책 — 그 클래스를 산 회원 · 운영자만)
 *          content:<강사> (두잉고 강의실 자료 파일 · 첨부 — 그 강사 수강생 · 운영자만 · 그 강사 콘텐츠를 고칠 수 있는 사람만 올림 · 2026-11-15)
 *          prog:<강사>:<수강생> (1:1 요청 · 1:1 코칭 답변 사진 — 그 수강생과 그 강사 쪽 운영자만 봐요 · 그 강사 · 맡은 코치 · 마스터만 올림
 *            PNG · JPG 만(파일 앞부분까지 확인) · 1장 3MB 미만 · 2026-12-16)
 *   전자책 파일을 산 회원이 받아 가면 그 주문에 내려받은 때(dlAt)를 남겨요 → 바로 취소(100% 환불) 판단 */
"use strict";
const crypto = require("crypto");
const { send, query, body, handler } = require("./_lib/http");
const store = require("./_lib/store");
const auth = require("./_lib/auth");
const access = require("./_lib/access");

const DATA_RE = /^data:([a-z0-9.+\/-]+)(;[a-z0-9=.+-]+)*;base64,/i;
const MAX_B64 = 4 * 1024 * 1024; // Vercel 함수 요청은 4.5MB 까지 → 파일은 약 3MB 까지
/* 1:1 요청 답변 사진 (2026-12-16 · 대표님 요청): PNG · JPG 만, 1장 3MB 미만 — 이름표(MIME)만 믿지 않고 파일 앞부분(시그니처)까지 봐요 */
const ANSWER_IMG_MAX = 3 * 1024 * 1024;
const ANSWER_IMG_SIG = { "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "image/jpeg": [0xff, 0xd8, 0xff] };
/** 답변 사진이면 "" · 아니면 거절 이유 ("type" | "too-large") */
function answerImgCheck(mime, b64) {
  const sig = ANSWER_IMG_SIG[mime];
  if (!sig) return "type";
  const head = Buffer.from(b64.slice(0, 16), "base64");
  if (head.length < sig.length || sig.some((v, i) => head[i] !== v)) return "type";
  const pad = /==$/.test(b64) ? 2 : /=$/.test(b64) ? 1 : 0;
  return Math.floor((b64.length * 3) / 4) - pad >= ANSWER_IMG_MAX ? "too-large" : "";
}
async function upload(req, res) {
  const ids = await auth.identify(req);
  if (!ids.admin) return send(res, 403, { error: "forbidden" });
  const b = await body(req), data = String(b.data || ""), m = data.match(DATA_RE);
  const scope = String(b.scope || "pub");
  if (!m) return send(res, 400, { error: "input" });
  if (!/^(pub|adm|vodp:[\w-]{1,40}|content:[\w-]{1,40}|prog:[\w-]{1,60}:[\w-]{1,60})$/.test(scope)) return send(res, 400, { error: "scope" });
  // 강사 콘텐츠 범위: 그 콘텐츠를 저장할 수 있는 사람만 (다른 강사 자료함에 몰래 올리지 못하게)
  // 수강생 기록 범위(답변 사진): 그 강사 · 1:1 요청을 맡은 코치 · 마스터만
  if (/^(content|prog):/.test(scope) && !access.canUploadFile(scope, ids)) return send(res, 403, { error: "forbidden" });
  const b64 = data.slice(m[0].length), mime = m[1].toLowerCase(), prog = /^prog:/.test(scope);
  const bigMsg = "사진은 1장에 3MB 미만만 올릴 수 있어요.";
  if (b64.length > MAX_B64) return send(res, 413, prog ? { error: "too-large", message: bigMsg } : { error: "too-large" });
  if (prog) {
    const bad = answerImgCheck(mime, b64);
    if (bad === "type") return send(res, 400, { error: "type", message: "PNG · JPG 사진만 올릴 수 있어요." });
    if (bad) return send(res, 413, { error: "too-large", message: bigMsg });
  }
  const h = crypto.createHash("sha256").update(b64).digest("hex").slice(0, 40);
  try { await store.putFile(h, mime, b64, scope); }
  catch (e) { if (e && e.code === "BLOB") { console.error("[file] storage", e.message); return send(res, 503, { error: "storage", message: "파일 저장소에 잠깐 문제가 있어요. 잠시 뒤 다시 올려 주세요." }); } throw e; }
  send(res, 200, { ok: true, url: "/api/file?h=" + h });
}

module.exports = handler(["GET", "POST"], async (req, res) => {
  if (req.method === "POST") return upload(req, res);
  const h = String(query(req).h || "");
  if (!/^[0-9a-f]{16,64}$/.test(h)) return send(res, 400, { error: "input" });
  const f = await store.getFile(h);
  if (!f) return send(res, 404, { error: "notfound" });
  const pub = f.scopes.indexOf("pub") !== -1, ids = pub ? null : await auth.identify(req);
  if (!pub && !access.canReadFile(f.scopes, ids)) return send(res, 403, { error: "forbidden" });
  // 범위를 확인한 뒤에 내용을 꺼내요 — DB(예전) 또는 Supabase Storage 비공개 버킷(2부 B1) · 어디에 있든 이 주소 그대로
  let buf;
  try { buf = await f.body(); }
  catch (e) { if (e && e.code === "BLOB") { console.error("[file] storage", e.message); return send(res, 503, { error: "storage" }); } throw e; }
  if (!buf) return send(res, 404, { error: "notfound" });
  // 산 회원이 전자책 파일을 받아 가면 주문에 내려받은 때를 남겨요 (바로 취소 판단 · 내용을 꺼낸 뒤에만)
  if (!pub && ids && ids.vod && !ids.admin) for (const sc of f.scopes) if (/^vodp:/.test(sc)) await require("./_lib/vodaccess").markEbookDl(ids, sc.slice(5)).catch((e) => console.error("[file] ebook dl", e && e.message));
  res.statusCode = 200;
  res.setHeader("Content-Type", f.mime);
  res.setHeader("Content-Length", String(buf.length));
  res.setHeader("Cache-Control", (pub ? "public" : "private") + ", max-age=31536000, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!/^image\//.test(f.mime) || /svg/.test(f.mime)) res.setHeader("Content-Disposition", "attachment");
  res.end(buf);
});
