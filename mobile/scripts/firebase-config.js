/* Firebase 설정 파일 넣기 — 자동 빌드(.github/workflows/app-build.yml)의 안드로이드 두 작업이 불러요 (2026-12-17 · 앱 알림)
 *
 *  GitHub 비밀값 GOOGLE_SERVICES_JSON(Firebase 콘솔에서 받은 google-services.json 내용 전체)이 있으면
 *  android/app/google-services.json 으로 넣어요. app/build.gradle 은 이 파일이 있을 때만 google-services 플러그인을 켜고,
 *  그래야 앱이 Firebase 알림 토큰을 받아요(app-push.js · api/_lib/push.js).
 *   · 비밀값이 없으면 아무것도 넣지 않고 ‘알림을 받을 수 없는 판’으로 빌드해요 (지금까지와 같아요).
 *   · 있으면 JSON 모양 · 프로젝트 · 패키지 이름 com.doogoclass.app 앱 칸을 확인하고, 틀리면 빌드를 멈춰요 (어디가 틀렸는지만 알려요).
 *   · 내용(키 · 프로젝트 이름 · 번호)은 로그에 남기지 않아요. 파일은 저장소에 올리지 않아요(mobile/android/.gitignore).
 *  손으로 돌려 볼 때 (mobile/ 에서): DC_GS_JSON="$(cat ~/내려받은/google-services.json)" node scripts/firebase-config.js
 *  개인정보처리방침 4차 개정(class/legal.js R4 · 시행 2026-12-24) 전에는 이 판을 일반 사용자에게 내보내지 않아요. */
"use strict";
const fs = require("fs");
const path = require("path");

const PKG = "com.doogoclass.app";
const OUT = path.join(__dirname, "..", "android", "app", "google-services.json");

const pkgOf = (c) => (c && c.client_info && c.client_info.android_client_info && c.client_info.android_client_info.package_name) || "";

/** google-services.json 내용 확인 → { ok: true, apps } | { ok: false, why } (why 에는 파일 내용을 넣지 않아요) */
function check(raw) {
  let j;
  try { j = JSON.parse(String(raw == null ? "" : raw)); } catch (e) { j = undefined; }
  if (!j || typeof j !== "object" || Array.isArray(j)) return { ok: false, why: "JSON 모양이 아니에요. Firebase 에서 내려받은 google-services.json 파일 내용 전체를 그대로 넣어 주세요." };
  if (!j.project_info || !j.project_info.project_id) return { ok: false, why: "project_info 가 없어요. Firebase 프로젝트 설정 › 내 앱 › 안드로이드 앱에서 받은 google-services.json 인지 확인해 주세요 (iOS 용 GoogleService-Info.plist 가 아니에요)." };
  const list = Array.isArray(j.client) ? j.client : [];
  const c = list.find((x) => pkgOf(x) === PKG);
  if (!c) return { ok: false, why: "패키지 이름 " + PKG + " 앱이 없어요. Firebase 에 안드로이드 앱을 " + PKG + " 으로 등록한 뒤 받은 파일을 넣어 주세요." };
  const key = Array.isArray(c.api_key) && c.api_key[0] && c.api_key[0].current_key;
  if (!c.client_info.mobilesdk_app_id || !key) return { ok: false, why: PKG + " 앱 칸에 앱 ID 나 API 키가 비어 있어요. Firebase 에서 파일을 새로 내려받아 넣어 주세요." };
  return { ok: true, apps: list.length };
}

/** 비밀값 → 파일 (없으면 건너뜀) → 종료 코드 */
function run(env, out) {
  const raw = String((env && env.DC_GS_JSON) || "");
  if (!raw.trim()) {
    console.log("::notice::GOOGLE_SERVICES_JSON 비밀값이 아직 없어요 — Firebase 설정 없이(앱 알림을 받을 수 없는 판으로) 빌드해요.");
    return 0;
  }
  const r = check(raw);
  if (!r.ok) {
    console.log("::error::GOOGLE_SERVICES_JSON 비밀값을 쓸 수 없어요: " + r.why);
    return 1;
  }
  fs.writeFileSync(out || OUT, raw, { mode: 0o600 });
  console.log("Firebase 설정 파일을 넣었어요 — JSON · 프로젝트 · 패키지 이름 " + PKG + " 확인 (앱 " + r.apps + "개 · 내용은 로그에 남기지 않아요)");
  return 0;
}

if (require.main === module) process.exit(run(process.env));
module.exports = { check, run, PKG, OUT };
