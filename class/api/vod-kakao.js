/* /api/vod-kakao — 카카오가 돌아오는 주소 (Kakao Developers 의 리다이렉트 URI 와 연결 끊기 웹훅 둘 다 여기)
 *  GET ?code=…&state=…          로그인 · 가입 마치기 → /?vodlogin=ok#/vod… 로 돌아가요
 *                               (마이페이지에서 연결하기: linked 연결됨 · taken 다른 계정이 쓰는 카카오 · other 이미 다른 카카오가 붙어 있음)
 *  GET ?error=access_denied     동의 취소 → /?vodlogin=deny
 *                               (마이페이지 ‘카카오 프로필 사진 불러오기’: pic 불러옴 · nopic 못 받음 · picother 다른 카카오 · picdeny 동의 취소)
 *  GET|POST ?user_id=…&referrer_type=…  (Authorization: KakaoAK <Admin 키>)  사용자가 카카오 쪽에서 연결을 끊었을 때 */
"use strict";
const crypto = require("crypto");
const { send, body, query, handler } = require("./_lib/http");
const auth = require("./_lib/auth");
const edge = require("./_lib/edge");
const kakao = require("./_lib/kakao");
const V = require("./_lib/vod");

const back = (res, st, next) => { res.statusCode = 302; res.setHeader("Location", "/?vodlogin=" + st + (next || "#/vod/login")); res.end(); };
/** 카카오 프로필 사진 (선택 동의 · 처리방침 5차 개정 시행일부터 — _lib/kakao.js) — 회원이 ‘사진 빼기’를 했으면 받지 않아요 */
const picPatch = (pf, cur) => ({ kakaoPic: cur && cur.kakaoPicOff ? "" : pf.pic || "", kakaoPicAsk: !!pf.picAsk });
const PIC_OFF = { kakaoPic: "", kakaoPicAsk: false };

async function unlinkHook(req, res) {
  const want = process.env.KAKAO_ADMIN_KEY ? "KakaoAK " + process.env.KAKAO_ADMIN_KEY : "";
  if (!want || !edge.eq(req.headers.authorization, want)) return send(res, 401, { ok: false });
  const q = Object.assign({}, query(req), req.method === "POST" ? await body(req).catch(() => ({})) : {});
  const kid = String(q.user_id || ""), idx = kid ? await V.get(V.K.kakao(kid)) : null;
  if (idx) {
    await V.update(V.K.member(idx.id), (m) => m && Object.assign(m, { kakaoId: "", kakaoUnlinkedAt: Date.now(), kakaoUnlinkWhy: String(q.referrer_type || "") }, PIC_OFF));
    await V.update(V.K.kakao(kid), () => null);
  }
  send(res, 200, { ok: true });
}

module.exports = handler(["GET", "POST"], async (req, res) => {
  const q = query(req);
  if (q.user_id || q.referrer_type || req.headers.authorization) return unlinkHook(req, res);
  if (!kakao.on() || process.env.VOD_SERVER_AUTH !== "1") return back(res, "fail");
  const ck = auth.verify(V.cookies(req).dc_ks);
  V.setCookie(req, res, "dc_ks", "");
  if (!ck || ck.r !== "kakao-state" || !(ck.until > Date.now()) || !q.state || !edge.eq(q.state, ck.st)) return back(res, "fail");
  if (q.error) return ck.pic ? back(res, q.error === "access_denied" ? "picdeny" : "nopic", ck.next || "#/vod/my/account") : back(res, q.error === "access_denied" ? "deny" : "fail");
  try {
    const tk = await kakao.token(String(q.code || "")), at = tk.access_token;
    const pf = kakao.profileOf(await kakao.me(at)), terms = await kakao.terms(at), chAdded = await kakao.channelAdded(at);
    const tag = process.env.KAKAO_MKT_TAG || "marketing", mt = terms ? terms.find((t) => t.tag === tag) : null, mkt = !!(mt && (mt.agreed === true || mt.agreed_at));
    const known = await V.get(V.K.kakao(pf.kakaoId));
    // 0) 마이페이지 › ‘카카오 프로필 사진 불러오기’ — 로그인한 그 계정에 연결된 카카오에서만 받아요 (다른 계정으로 바꿔 로그인하지 않아요)
    if (ck.pic) {
      const to = ck.next || "#/vod/my/account";
      if (!known || known.id !== ck.pic) return back(res, "picother", to);
      // 아직 동의하지 않았으면 프로필 사진 동의 화면으로 한 번 더 — 카카오가 needs_agreement 를 줬을 때만(콘솔에 동의항목이 있을 때) · 한 번만
      if (pf.picAsk && !ck.scoped) {
        const st = crypto.randomBytes(16).toString("hex");
        V.setCookie(req, res, "dc_ks", auth.sign({ r: "kakao-state", st, next: to, link: "", pic: ck.pic, scoped: 1, until: Date.now() + 600e3 }), 600);
        res.statusCode = 302; res.setHeader("Location", kakao.authorizeUrl(st, "profile_image")); return res.end();
      }
      const m = await V.update(V.K.member(ck.pic), (cur) => cur && Object.assign(cur, { kakaoPicOff: false }, picPatch(pf, null)));
      if (!m || m.blocked || m.withdrawnAt) return back(res, "fail", to);
      V.login(req, res, m.id); return back(res, m.kakaoPic ? "pic" : "nopic", to);
    }
    // 1) 이메일 회원에 카카오 연결 (마이페이지 › 회원 정보 수정 › ‘카카오 연결하기’) — 로그인한 그 계정에만 붙이고, 다른 계정으로 바꿔 로그인하지 않아요
    if (ck.link) {
      const to = ck.next || "#/vod/my/account", cur = await V.get(V.K.member(ck.link));
      if (!cur || cur.blocked || cur.withdrawnAt) return back(res, "fail");
      if (known && known.id === ck.link) { V.login(req, res, ck.link); return back(res, "linked", to); } // 이미 이 계정에 연결돼 있어요
      if (known) return back(res, "taken", to); // 이 카카오는 다른 두고클래스 계정이 쓰고 있어요
      if (cur.kakaoId && cur.kakaoId !== pf.kakaoId) return back(res, "other", to); // 이 계정에는 다른 카카오가 이미 붙어 있어요
      if (!(await V.create(V.K.kakao(pf.kakaoId), { id: ck.link }))) return back(res, "fail", to);
      await V.update(V.K.member(ck.link), (m) => m && Object.assign(m, { kakaoId: pf.kakaoId, kakaoCh: chAdded == null ? m.kakaoCh : chAdded, kakaoLinkedAt: Date.now(), phone: m.phone || pf.phone || "" }, picPatch(pf, m)));
      V.login(req, res, ck.link); return back(res, "linked", to);
    }
    // 2) 이미 카카오로 가입한 회원 → 로그인
    if (known) {
      const m = await V.update(V.K.member(known.id), (cur) => cur && Object.assign(cur, { lastLoginAt: Date.now(), loginN: (cur.loginN || 0) + 1, kakaoCh: chAdded == null ? cur.kakaoCh : chAdded }, picPatch(pf, cur)));
      if (!m || m.blocked || m.withdrawnAt) return back(res, "blocked");
      V.login(req, res, m.id); return back(res, "ok", ck.next);
    }
    // 3) 같은 이메일로 이메일 가입한 회원이 있으면 자동으로 합치지 않아요 (그 계정으로 로그인 → 카카오 연결)
    if (pf.email && (await V.get(V.K.email(pf.email)))) return back(res, "dup");
    // 4) 새로 가입 (카카오싱크 동의 = 가입)
    const m = await V.newMember({ via: "kakao", kakaoId: pf.kakaoId, email: pf.email, emailVerified: pf.emailVerified, name: pf.name, phone: pf.phone, birth: pf.birth, gender: pf.gender, age: pf.age, kakaoCh: !!chAdded, marketing: mkt, loginN: 1, lastLoginAt: Date.now(), kakaoPic: pf.pic || "", kakaoPicAsk: !!pf.picAsk }, "카카오 가입");
    if (!(await V.create(V.K.kakao(pf.kakaoId), { id: m.id }))) { await V.update(V.K.member(m.id), () => null); const again = await V.get(V.K.kakao(pf.kakaoId)); if (again) { V.login(req, res, again.id); return back(res, "ok", ck.next); } return back(res, "fail"); }
    if (pf.email) await V.create(V.K.email(pf.email), { id: m.id });
    V.login(req, res, m.id); return back(res, "ok", ck.next);
  } catch (e) {
    // 카카오 에러 코드(KOE…)까지 남겨요 — Vercel 런타임 로그에서 원인을 바로 찾게 (비밀 값은 남기지 않아요)
    const kb = e.body || {};
    console.error("[vod-kakao]", e.status || "", kb.error_code || kb.code || kb.error || "", e.message);
    return back(res, "fail");
  }
});
