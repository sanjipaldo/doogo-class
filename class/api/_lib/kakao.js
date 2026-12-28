/* 카카오 로그인 · 카카오싱크 — 서버에서만 (Client Secret · Admin 키는 화면으로 보내지 않아요)
 *
 *  KAKAO_REST_KEY       Kakao Developers › 앱 › 플랫폼 키 › REST API 키
 *  KAKAO_CLIENT_SECRET  같은 화면의 Client Secret (비밀)
 *  KAKAO_REDIRECT_URI   https://www.doogoclass.com/api/vod-kakao  (콘솔 ‘리다이렉트 URI’에도 똑같이 등록)
 *  KAKAO_ADMIN_KEY      앱 › 플랫폼 키 › Admin 키 — 연결 끊기 알림(웹훅) 확인 · 탈퇴 때 연결 끊기 (비밀)
 *  KAKAO_MKT_TAG        카카오싱크 약관 중 ‘광고성 정보 수신’ 약관의 태그 (기본 marketing)
 *  KAKAO_PIC_FROM       (시험용 · 운영에는 넣지 않아요) 프로필 사진을 받기 시작하는 날 — 비우면 KPHOTO_FROM
 * 공식 문서: https://developers.kakao.com/docs/latest/ko/kakaologin/rest-api
 *
 * 프로필 사진 (2026-12-29 · 선택 동의항목 ‘프로필 사진’ profile_image · 내 계정 동그라미에만 써요)
 *  - 개인정보처리방침 5차 개정 시행일(legal.js R5_FROM)부터만 받아요. 그 전에는 카카오가 줘도 버려요.
 *  - 동의항목은 Kakao Developers › 카카오 로그인 › 동의항목에서 ‘프로필 사진’을 ‘선택 동의’로 켜야 해요.
 *  - 이미 가입한 회원은 동의 화면이 다시 나오지 않아서, 마이페이지의 ‘사진 불러오기’로 추가 동의를 받아요.
 *    콘솔에 없는 동의항목을 scope 에 넣으면 KOE205 로 로그인이 막혀서, 카카오가 ‘동의하면 줄 수 있어요’
 *    (profile_image_needs_agreement: true)라고 알려 준 뒤에만 scope=profile_image 를 붙여요 (vod-kakao.js). */
"use strict";
const AUTH = "https://kauth.kakao.com", API = "https://kapi.kakao.com";
const env = (k) => process.env[k] || "";
const on = () => !!(env("KAKAO_REST_KEY") && env("KAKAO_CLIENT_SECRET") && env("KAKAO_REDIRECT_URI"));
/** 카카오가 돌아오는 주소의 호스트 (www.doogoclass.com) — 로그인은 이 주소에서 시작해야 state 쿠키가 맞아요 */
const home = () => { try { return new URL(env("KAKAO_REDIRECT_URI")).host.toLowerCase(); } catch (e) { return ""; } };
/** 프로필 사진을 받기 시작하는 날 (한국 날짜) = 개인정보처리방침 5차 개정 시행일 — 운영 배포가 공지일(12-29)보다 늦어지면 배포일 + 7일로 고쳐요 */
const KPHOTO_FROM = "2027-01-05";
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const picOn = (today) => String(today || kstToday()) >= (env("KAKAO_PIC_FROM") || KPHOTO_FROM);
/** 프로필 사진 주소: https 로 바꾸고, 카카오 이미지 서버 주소만 남겨요 (그 밖의 주소는 버려요) */
function picUrl(u) {
  const s = String(u || "").trim().replace(/^http:\/\//i, "https://");
  return s.length <= 500 && /^https:\/\/[a-z0-9.-]+\.(kakaocdn\.net|kakao\.com|kakao\.co\.kr)\/[^\s"'<>\\]*$/i.test(s) ? s : "";
}

/** scope 는 추가 항목 동의(프로필 사진)에만 — 다른 값은 무시해요 */
function authorizeUrl(state, scope) {
  const q = new URLSearchParams({ client_id: env("KAKAO_REST_KEY"), redirect_uri: env("KAKAO_REDIRECT_URI"), response_type: "code", state });
  if (scope === "profile_image") q.set("scope", "profile_image");
  return AUTH + "/oauth/authorize?" + q.toString();
}
async function form(url, data, headers) {
  const r = await fetch(url, { method: "POST", headers: Object.assign({ "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, headers || {}), body: new URLSearchParams(data).toString() });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error_description || j.msg || "kakao " + r.status); e.status = r.status; e.body = j; throw e; }
  return j;
}
async function getJson(url, token) {
  const r = await fetch(url, { headers: { Authorization: "Bearer " + token } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.msg || "kakao " + r.status); e.status = r.status; e.body = j; throw e; }
  return j;
}
/** 인가 코드 → 토큰 */
const token = (code) => form(AUTH + "/oauth/token", { grant_type: "authorization_code", client_id: env("KAKAO_REST_KEY"), redirect_uri: env("KAKAO_REDIRECT_URI"), code, client_secret: env("KAKAO_CLIENT_SECRET") });
const me = (at) => getJson(API + "/v2/user/me?secure_resource=true", at); // 이미지 주소를 https 로
/** 카카오싱크 약관 동의 내역 (광고성 정보 수신 약관을 동의했는지) — 없거나 실패하면 null */
async function terms(at) { try { const j = await getJson(API + "/v2/user/service_terms", at); return j.service_terms || j.allowed_service_terms || []; } catch (e) { return null; } }
/** 카카오톡 채널 친구인지 (동의항목 ‘카카오톡 채널 추가 상태 및 내역’이 필요) — 모르면 null */
async function channelAdded(at) { try { const j = await getJson(API + "/v2/api/talk/channels", at); return (j.channels || []).some((c) => c.relation === "ADDED"); } catch (e) { return null; } }
/** 우리 쪽에서 탈퇴하면 카카오 연결도 끊어요 */
const unlink = (kakaoId) => form(API + "/v1/user/unlink", { target_id_type: "user_id", target_id: String(kakaoId) }, { Authorization: "KakaoAK " + env("KAKAO_ADMIN_KEY") });

const localPhone = (p) => { const s = String(p || "").replace(/^\+82\s*/, "0").replace(/\s+/g, ""); return /^01[016789]-?\d{3,4}-?\d{4}$/.test(s) ? s : ""; };
/** 사용자 정보 → 회원 DB 에 쓸 모양 (today: 시험용 한국 날짜) */
function profileOf(j, today) {
  const ka = (j && j.kakao_account) || {}, pf = ka.profile || {}, bd = ka.birthday || "", pon = picOn(today);
  return {
    // 프로필 사진(선택): 동의했고 기본 사진이 아닐 때만 · 시행일 전에는 받지 않아요 · picAsk = 동의하면 받을 수 있어요(콘솔에 동의항목이 있음)
    pic: pon && pf.is_default_image !== true ? picUrl(pf.thumbnail_image_url || pf.profile_image_url) : "",
    picAsk: pon && ka.profile_image_needs_agreement === true,
    kakaoId: String(j.id),
    email: ka.email && ka.is_email_valid !== false ? String(ka.email).toLowerCase() : "",
    emailVerified: !!(ka.email && ka.is_email_verified && ka.is_email_valid !== false),
    name: ka.name || pf.nickname || "",
    phone: localPhone(ka.phone_number),
    birth: /^\d{4}$/.test(bd) ? bd.slice(0, 2) + "-" + bd.slice(2) : "",
    gender: ka.gender || "",
    age: ka.age_range ? String(ka.age_range).replace("~", "~") : ""
  };
}

module.exports = { on, home, authorizeUrl, token, me, terms, channelAdded, unlink, profileOf, localPhone, picOn, picUrl, KPHOTO_FROM };
