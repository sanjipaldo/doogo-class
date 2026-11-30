/* 두잉고 소개 데모 영상 녹화 — 운영과 같은 데이터(문대표 뉴질랜드 버전)로 (2026-11-30)
 *   node class/scripts/demo-videos/record.js lp free student menus
 * 1) e2e 시험 DB 를 만들어요 (처음 데이터 → 스토어 → 일회성 작업 전부 · 운영 데이터는 안 써요)
 * 2) 그 DB 로 시험 서버를 켜고 scenes.js 를 돌려요 — 체험 수강생 · 강사 로그인 정보는 시험 DB 에서 읽어
 *    환경 변수로만 넘겨요(화면 · 기록에 찍지 않아요) · 체험 수강생 이름은 영상에서 OOO 로 가려요
 * 3) 결과: out/v-*.mp4 · v-*.jpg → assets/home/ 으로 옮기는 방법은 lib.js 맨 위 설명 참고 */
"use strict";
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const ROOT = path.join(__dirname, "..", "..");
const L = require(path.join(ROOT, "scripts/e2e/lib"));
const F = require(path.join(ROOT, "scripts/e2e/fixture"));

(async () => {
  const names = process.argv.slice(2);
  if (!names.length) { console.error("찍을 장면을 적어 주세요 — 예: node record.js lp free student menus"); process.exit(2); }
  const work = L.tmp(), fx = await F.build(path.join(work, "fx")), db = path.join(work, "rec.db");
  fs.copyFileSync(fx.db, db);
  const srv = await L.startServer(db, {});
  const st = fx.info.student || {}, ins = fx.info.instructor || {};
  const env = Object.assign({}, process.env, {
    B: srv.base + "/",
    DEMO_STU_NAME: st.name || "", DEMO_STU_PIN: String(st.pin || ""),
    DEMO_INS_NAME: ins.name || "", DEMO_INS_PIN: String(ins.pin || ""),
    DEMO_MASK: [st.name].filter(Boolean).join(",")
  });
  console.log("[record] 시험 서버 준비 완료 · 장면: " + names.join(", "));
  const code = await new Promise((res) => {
    const ch = spawn(process.execPath, [path.join(__dirname, "scenes.js")].concat(names), { env, stdio: "inherit" });
    ch.on("exit", (c) => res(c || 0));
  });
  await srv.stop();
  fs.rmSync(work, { recursive: true, force: true });
  process.exit(code);
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });
