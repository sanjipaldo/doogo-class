/* POST /api/short — 짧은 링크 (2027-01-01 · 규칙 _lib/shortlink.js · 이동은 app/s/[code]/route.js)
 *  { action: "make", pid, rs? }          누구나: 스토어에 보이는 클래스의 짧은 링크 → { ok, code, path: "/s/<코드>", to }
 *                                          rs: 사용 중인 온드미디어 계정의 RS 코드면 그 홍보 링크(/vod/p/<클래스>?rs=<코드>)의 짧은 링크
 *                                          이미 있으면 그대로 돌려줘요 · 새로 만들 때만 15분에 120개(IP마다)
 *  { action: "list" }                    마스터: 모든 짧은 링크 (가는 곳 · 종류 · 누른 수)
 *  { action: "alias", code, to, memo }   마스터: 별칭 만들기 · 고치기 (예: bual → /vod/p/v4)
 *  { action: "del", code }               마스터: 별칭 지우기 (자동 링크는 못 지워요) */
"use strict";
const { send, body, handler, ip } = require("./_lib/http");
const store = require("./_lib/store");
const auth = require("./_lib/auth");
const SL = require("./_lib/shortlink");
const M = require("./_lib/media");
const PM = require("./_lib/pagemeta");

const MAKE_LIMIT = 120;

async function make(req, res, b) {
  const pid = String(b.pid == null ? "" : b.pid).trim().slice(0, 40);
  const meta = ((await store.getDoc("meta")) || {}).v || {}, vod = meta.vod || {};
  const p = pid ? (vod.products || []).find((x) => x && x.id === pid) : null;
  if (!p || !PM.shown(vod, p)) return send(res, 404, { error: "notfound" });
  let info = { kind: "share", pid: p.id };
  if (b.rs != null && String(b.rs) !== "") {
    // 사용 중인 계정의 코드만 (체험 계정도 만들 수는 있어요 — 그 링크로 산 주문에 RS 가 붙지 않는 건 결제 쪽 규칙 그대로) · 종이책은 RS 대상이 아니에요
    const code = M.codeOf(b.rs), acc = code ? (meta.media || []).find((x) => x && x.status === "active" && M.codeOf(x.code) === code) : null;
    if (!acc || !M.rsProduct(p)) return send(res, 400, { error: "rs" });
    info = { kind: "rs", pid: p.id, rs: code, mid: String(acc.id || "") };
  }
  const to = "/vod/p/" + encodeURIComponent(p.id) + (info.rs ? "?rs=" + info.rs : "");
  let code = await SL.find(to);
  if (!code) {
    const rk = "ip-sl:" + ip(req);
    if (await store.rlCheck([rk], MAKE_LIMIT)) return send(res, 429, { error: "locked" });
    const r = await SL.ensure(to, info);
    code = r.code;
    if (r.made) await store.rlFail([rk]);
  }
  send(res, 200, { ok: true, code, path: "/s/" + code, to });
}

module.exports = handler(["POST"], async (req, res) => {
  const b = await body(req);
  if (b.action === "make") return make(req, res, b);
  const ids = await auth.identify(req), a0 = ids.admin;
  if (!a0 || a0.role !== "master") return send(res, 403, { error: "auth" });
  if (b.action === "list") return send(res, 200, { ok: true, links: await SL.list() });
  if (b.action === "alias") { const r = await SL.setAlias(b.code, b.to, b.memo); return send(res, r.ok ? 200 : 400, r); }
  if (b.action === "del") { const r = await SL.delAlias(b.code); return send(res, r.ok ? 200 : 400, r); }
  send(res, 400, { error: "action" });
});
