/* Vercel 빌드 단계 — 데이터베이스 준비 (Supabase · 2026-11-05 Turso 정리 뒤)
 *  운영(production) 배포: 표 만들기 · Supabase 보안 · 보기 → 지금 데이터 백업 → 비어 있으면 멈춤(운영) → 요청받은 일회성 작업(oneoff.js, 한 번만)
 *    → 새 기본값 채우기(빠진 칸만, 저장된 내용은 그대로)
 *  미리보기 배포: 연결만 확인 (데이터를 바꾸지 않음)
 *  2부 B2~B6 영역 스위치(DB_AREAS): 칸 건너뛰기를 막고 → 배포 전 백업 → 영역 표 맞추기 · 비교(다르면 멈춤) → 일회성 작업 · 기본값 (api/_lib/areasync.js)
 *  시험용 미리보기 (DB_ROLE=staging · 미리보기 환경에 시험용 DB(doogo-staging)를 따로 연결했을 때, 2026-11 Next.js 전환 0단계):
 *    시험용 표시(oplog '__staging-db__')가 있는 DB에서만 처음 데이터 · 일회성 작업 · 기본값 채우기를 돌려요.
 *    빈 DB면 표시를 먼저 남기고 시작, 표시가 없는데 데이터가 있는 DB(운영 DB일 수 있음)면 아무것도 바꾸지 않고 빌드를 멈춰요
 * 실패하면 빌드가 멈춰서, 데이터베이스에 문제가 있을 때 잘못된 버전이 운영에 올라가지 않는다. */
"use strict";
const store = require("../api/_lib/store");
const init = require("../api/_lib/init");

(async () => {
  const onVercel = !!process.env.VERCEL;
  // 로컬에서 빌드 단계를 시험할 때만: CLASS_SQLITE 파일 (Vercel 에서는 언제나 Supabase)
  const localDb = !onVercel && !!process.env.CLASS_SQLITE && !/^(supabase|postgres)$/i.test(String(process.env.DB_DRIVER || "").trim());
  const pgOn = !localDb;
  if (pgOn && !process.env.SUPABASE_DB_URL) {
    if (onVercel) { console.error("[db] SUPABASE_DB_URL 환경변수가 없어요. Vercel › Settings › Environment Variables 에 Supabase 연결 문자열(Shared Pooler · 6543)을 넣어 주세요."); process.exit(1); }
    console.log("[db] 데이터베이스 환경변수가 없어 건너뜁니다 (로컬)");
    return;
  }
  if (process.env.DB_MOVE) console.log("[db] 주의: DB_MOVE 는 더 이상 쓰지 않아요 (Turso 정리 2026-11-05) — Vercel 환경 변수에서 지워 주세요");
  const prod = process.env.VERCEL_ENV === "production";
  const staging = !prod && process.env.DB_ROLE === "staging";
  console.log("[db] " + (pgOn ? "Supabase(Postgres)" : "로컬 SQLite") + " 연결 확인 중… (" + (process.env.VERCEL_ENV || "local") + ")");
  const before = await store.countDocs();
  console.log("[db] 저장된 문서 " + before + "개");
  // 운영 Supabase 가 비어 있으면 체험 데이터로 채우지 않고 멈춰요 — 연결 문자열이 다른(빈) 프로젝트를 가리킬 때
  if (prod && pgOn && before === 0) { console.error("[db] 운영 Supabase 가 비어 있어요. SUPABASE_DB_URL 이 운영 프로젝트(doogo-prod)를 가리키는지 확인해 주세요 — 체험 데이터로 채우지 않고 빌드를 멈춰요"); process.exit(1); }
  // A2: Supabase 보안(공개 API 역할 막기 · 표 6개 RLS) · 사람이 읽는 보기 6개 — 배포마다 (여러 번 돌려도 같아요 · api/_lib/pgsetup.js)
  if (pgOn) { await store.pgSetup(); console.log("[db] Supabase 보안 · 보기: 공개 API 역할(anon · authenticated) 막음 · 표 " + require("../api/_lib/pgsetup").TABLES.length + "개 RLS(2부 영역 표 포함) · 보기 6개(v_orders · v_members · v_students · v_cohorts · v_bills · v_inquiries) · 표 · 열 한국어 설명"); }
  // 사진 · 첨부 크기 (읽기만) · Supabase 접속 정보(버전 · 지역 · 포트 · 왕복 — 주소 · 비밀번호는 안 적어요 · 빌드 서버(미국 동부) 기준 왕복)
  try { const fs0 = await store.fileStats(); console.log("[db] 사진 · 첨부: " + fs0.n + "개 · 합계 " + (fs0.total / 1048576).toFixed(1) + "MB · 가장 큰 것 " + Math.round(fs0.max / 1024) + "KB · 내용이 DB " + (fs0.n - fs0.inStorage) + "개 · Storage " + fs0.inStorage + "개"); }
  catch (e) { console.log("[db] 사진 · 첨부 크기를 못 쟀어요 (빌드는 계속)"); }
  // 2부 B1: 사진 · 첨부 내용은 Supabase Storage 비공개 버킷 (api/_lib/blob.js) — 버킷이 없으면 비공개로 만들고, 공개로 바뀌어 있으면 빌드를 멈춰요
  const blob = require("../api/_lib/blob");
  if (blob.configured()) {
    let bk;
    try { bk = await blob.ensureBucket(); }
    catch (e) { if (blob.on()) throw e; console.log("[db] Storage 확인을 못 했어요 (FILES_STORE 가 꺼져 있어 빌드는 계속): " + e.message); bk = null; }
    if (bk && bk.public) { console.error("[db] Storage 버킷 " + bk.id + " 이 공개(public)로 되어 있어요 — 볼 수 있는 범위 확인을 건너뛰게 돼요. Supabase › Storage 에서 비공개로 바꾼 뒤 다시 배포해 주세요"); process.exit(1); }
    if (bk) console.log("[db] Storage 버킷 " + bk.id + ": 비공개" + (bk.created ? " · 새로 만들었어요" : "") + " · 새 파일 내용은 " + (blob.on() ? "Storage 에 (FILES_STORE=supabase)" : "예전처럼 DB 에 (FILES_STORE 를 supabase 로 하면 Storage)"));
  } else if (/^supabase$/i.test(String(process.env.FILES_STORE || "").trim())) console.log("[db] 주의: FILES_STORE=supabase 인데 SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY 가 없어서 새 파일은 예전처럼 DB 에 저장돼요");
  else console.log("[db] 사진 · 첨부 Storage(2부 B1): 아직 꺼져 있어요 — 새 파일 내용은 DB(app.files)에 저장돼요. Supabase Storage 로 바꾸려면 SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY · FILES_STORE=supabase 를 넣어요 (README ‘2부 B1’)");
  // 한 번만: FILES_MOVE=to-storage | to-db | verify — 이미 있는 파일을 옮기고 파일마다 확인 (하나라도 다르면 빌드 멈춤 · 끝나면 FILES_MOVE 는 지워요)
  if (process.env.FILES_MOVE) {
    const FM = require("./files-move"), mode = String(process.env.FILES_MOVE).trim();
    if (mode !== "verify" && !prod && !staging && onVercel) console.log("[db] 미리보기 배포라 사진 · 첨부는 옮기지 않아요 (FILES_MOVE 는 운영 · 시험용 DB(DB_ROLE=staging)에서만)");
    else if (mode !== "verify" && store.readonly()) console.log("[db] 쓰기 멈춤(DC_READONLY=1) 중이라 사진 · 첨부는 옮기지 않아요 (FILES_MOVE=" + mode + ")");
    else { const fr = await FM.run(mode); console.log("[db] " + FM.line(fr)); if (fr.bad.length) { console.error("[db] 사진 · 첨부 확인이 맞지 않아 빌드를 멈춰요"); process.exit(1); } }
  }
  if (pgOn) {
    const pr = await store.pgProbe();
    const where = (pr.region ? "지역 " + pr.region + (pr.region === "ap-northeast-2" ? "(서울)" : "") + " · " : "") + "포트 " + pr.port + (pr.port === 6543 ? "(트랜잭션 풀러)" : "");
    if (pr.ok) console.log("[db] Supabase 접속: Postgres " + pr.version + " · " + where + " · 빌드 서버에서 왕복 " + pr.pingMs + "ms");
    else console.log("[db] Supabase 접속 정보를 못 읽었어요: " + pr.why + " · " + where);
    if (pr.host === "db.supabase.co" && !pr.pooler) console.log("[db] 주의: 이 주소는 Supabase 전용 풀러 · 직접 연결(db.….supabase.co)이에요 — IPv6 전용이라 Vercel 에서 안 붙을 수 있어요. Supabase › Connect › Transaction pooler 에서 ‘Shared Pooler’(aws-…pooler.supabase.com · 포트 6543) 주소로 바꿔 주세요");
    else if (pr.host !== "local" && (pr.port !== 6543 || !pr.pooler)) console.log("[db] 주의: Supabase › Connect › Transaction pooler(Shared Pooler) 주소(aws-…pooler.supabase.com · 포트 6543)를 넣어 주세요 — 서버 함수가 요청마다 새로 떠서 직접 연결(5432)은 연결 수가 모자랄 수 있어요");
  }
  const ro = store.readonly();
  if (ro) console.log("[db] 쓰기 멈춤(DC_READONLY=1) 중: 백업만 하고 일회성 작업 · 기본값 채우기는 건너뛰어요");
  // 2부 B2~B6: 영역 스위치(DB_AREAS) — 칸 건너뛰기는 먼저 막고(백업 전), 맞추기 · 비교는 백업 뒤에 (api/_lib/areasync.js)
  const AS = require("../api/_lib/areasync"), AR = require("../api/_lib/areas");
  const areaCheck = await AS.check();
  if (!areaCheck.ok) { areaCheck.bad.forEach((b) => console.error("[db] 2부 영역: " + b)); console.error("[db] 영역 스위치(DB_AREAS)를 한 칸씩만 바꿔 다시 배포해 주세요 — 빌드를 멈춰요"); process.exit(1); }
  const areasUsed = AR.anyOn() || Object.keys(areaCheck.state).length > 0;
  if (ro || (!prod && !staging)) (await AS.rebuild({ write: false })).lines.forEach((l) => console.log("[db] " + l + " (찾기만)"));
  if (areasUsed && (ro || (!prod && !staging))) {
    const ar = await AS.sync({ write: false });
    ar.lines.forEach((l) => console.log("[db] " + l + " (비교만)"));
  }
  if (!process.env.MASTER_PASSWORD) console.warn("[db] 주의: MASTER_PASSWORD 환경변수가 없어 마스터 로그인이 막혀 있어요.");
  // 토스페이먼츠 결제 연결 확인 (2026-11 포트원에서 바꿈): 키가 있으면 없는 결제를 한 번 조회해 시크릿 키가 맞는지만 봐요 (빌드는 멈추지 않아요 · 키 값은 안 적어요)
  try {
    const tc = await require("../api/_lib/toss").check();
    if (tc.why !== "off") {
      console.log("[pay] 토스페이먼츠 연결 " + (tc.ok ? "확인: 됐어요 (시크릿 키 맞음)" : "확인 실패: " + (tc.why === "unauthorized" ? "시크릿 키가 틀렸거나 만료됐어요 — 토스페이먼츠 개발자센터 › API 키에서 확인해 Vercel 에 다시 넣어 주세요" : tc.why)) +
        " · " + (tc.mode === "widget" ? "결제창형(토스 창에서 결제수단 고르기)" : "결제창(구버전 · 결제수단: " + (tc.methods.join(", ") || "없음") + ")") + " · " + (tc.test ? "시험 키" : "라이브 키"));
      if (tc.pair === "mismatch") console.warn("[pay] 주의: 클라이언트 키와 시크릿 키가 한 세트가 아니에요 (ck ↔ sk · gck ↔ gsk · test ↔ live) — 결제창이 열리지 않을 수 있어요");
      if (tc.test && prod) console.warn("[pay] 주의: 운영에 시험 키예요 — 결제창은 열리지만(토스 심사용) 승인은 하지 않아요. 심사가 끝나면 라이브 키로 바꿔 주세요");
    }
    // 결제 대조: 최근 토스 결제 30건을 주문과 하나씩 맞춰 봐요 (읽기만 · 주문 번호 · 상태 · 금액만 적어요)
    if (tc.ok) {
      const au = await require("../api/_lib/payaudit").audit(30);
      console.log("[pay] 결제 대조: 토스 결제 " + au.checked + "건 — 맞음 " + au.ok + " · 결제 안 끝남 " + au.open + " · 확인 필요 " + au.bad);
      au.rows.filter((r) => r.verdict !== "open").slice(0, 12).forEach((r) => console.log("[pay]   " + (r.verdict === "ok" ? "맞음" : "확인 필요") + " " + r.no + " · " + r.method + " · 주문 " + (r.status || "-") + " · 토스 " + (r.pg || "-") + " · " + (r.amount != null ? r.amount + "원" : "") + " · " + r.why));
    }
  } catch (e) { console.log("[pay] 토스페이먼츠 연결 확인을 못 했어요 (빌드는 계속)"); }
  // 전자 계약 주민등록번호 암호화 열쇠 (2026-12): 어느 열쇠로 잠그는지 이름만 적어요 (값 · 길이 외에는 안 적어요 · 빌드는 멈추지 않아요)
  try {
    const kr = require("../api/_lib/esign").keyring().map((k) => k.kid), WHO = { pii: "DC_PII_KEY", files: "DC_FILES_KEY", ss: "SESSION_SECRET", dev: "로컬 개발 열쇠" };
    const bad = String(process.env.DC_PII_KEY || "").trim() && kr[0] !== "pii";
    console.log("[esign] 주민등록번호 암호화 열쇠: " + (kr.length ? WHO[kr[0]] + (kr[0] === "pii" ? " (64자리 16진수 ✓)" : " — DC_PII_KEY 를 넣는 걸 권해요") + (kr.length > 1 ? " · 예전 기록도 열 수 있는 열쇠: " + kr.slice(1).map((k) => WHO[k]).join(", ") : "") : "없음 — 강사 전자 계약 서명을 받을 수 없어요 (SESSION_SECRET 또는 DC_PII_KEY)"));
    if (bad) console.warn("[esign] 주의: DC_PII_KEY 가 있는데 64자리 16진수가 아니라 쓰지 않았어요 — 값을 확인해 주세요 (그전 열쇠로 잠가요)");
  } catch (e) { console.log("[esign] 열쇠 확인을 못 했어요 (빌드는 계속)"); }
  if (!prod && !staging) { console.log("[db] 미리보기 배포라 데이터는 바꾸지 않아요."); return; }
  if (staging) {
    const MARK = "__staging-db__";
    if (!(await store.opsDone()).has(MARK)) {
      if (before > 0) { console.error("[db] DB_ROLE=staging 인데 시험용 표시가 없는 DB예요 (운영 DB일 수 있어요). 아무것도 바꾸지 않고 멈춰요 — 미리보기 환경에 시험용 DB를 연결했는지 확인해 주세요."); process.exit(1); }
      await store.opMark(MARK, "시험용 DB 표시 (미리보기 전용)");
      console.log("[db] 빈 DB라 시험용 표시를 남겼어요");
    }
    console.log("[db] 시험용 DB: 처음 데이터 · 일회성 작업 · 기본값 채우기를 돌려요 (운영 DB는 건드리지 않아요)");
  }
  // 배포 전 백업 — 바로 앞 백업과 내용이 같으면 새로 쌓지 않고, 이미 쌓인 같은 내용 백업도 하나만 남겨요 (2026-11-07)
  const b = await store.backup("배포 전 자동 백업" + (process.env.VERCEL_GIT_COMMIT_SHA ? " (" + process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7) + ")" : ""), { skipSame: true });
  console.log("[db] 배포 전 백업: " + (b ? (b.same ? "바뀐 데이터가 없어 새로 쌓지 않았어요 (최근 백업 #" + b.id + " 그대로 · 문서 " + b.docs + "개)" : "문서 " + b.docs + "개 · " + Math.round(b.size / 1024) + "KB") : "비어 있어 건너뜀"));
  if (!ro) { const nd = await store.pruneSameBackups(), nb = (await store.listBackups()).length; console.log("[db] 백업 표: " + nb + "개" + (nd ? " · 같은 내용 백업 " + nd + "개 정리" : "") + " (최대 40개 · 내용이 바뀔 때만 쌓여요)"); }
  if (ro) return;
  // 2부 표 모양 (2026-11-06): 예전 모양 표(문서 JSON 이 둘째 칸 · 시각이 ms 숫자)를 내용 그대로 새 모양으로 — 보기(v_orders …) · RLS · 설명은 바로 다시
  let rb;
  try { rb = await AS.rebuild({ write: true }); }
  catch (e) { if (pgOn) await store.pgSetup().catch(() => {}); throw e; } // 중간에 실패해도 이미 다시 만든 표의 보기 · RLS 는 되살려 두고 멈춰요 (실패한 표는 트랜잭션이라 예전 그대로)
  rb.lines.forEach((l) => console.log("[db] " + l));
  if (rb.still && rb.still.length) { console.error("[db] 2부 표 모양을 다 바꾸지 못했어요 — 빌드를 멈춰요 (지금 배포는 그대로)"); process.exit(1); }
  if (rb.rebuilt.length && pgOn) { await store.pgSetup(); console.log("[db] Supabase 보안 · 보기 · 표 설명 다시 (표를 새로 만든 뒤)"); }
  if (areasUsed) {
    const ar = await AS.sync({ write: true });
    ar.lines.forEach((l) => console.log("[db] " + l));
    if (!ar.ok) { console.error("[db] 2부 영역 표가 docs 와 맞지 않아 빌드를 멈춰요 (지금 배포는 그대로) — 위 ‘문제’를 봐 주세요"); process.exit(1); }
  }
  if (await init.ensureSeeded()) console.log("[db] 비어 있어서 체험 데이터로 시작했어요 (" + (await store.countDocs()) + "개)");
  if (staging) {
    // 운영과 같은 순서: 스토어 데이터(마스터가 스토어를 처음 열 때 생겨요)가 생긴 뒤에 일회성 작업을 돌려요
    const mt = await store.getDoc("meta"), v = mt && mt.v;
    if (!(v && v.vod && Array.isArray(v.vod.products) && v.vod.products.length)) {
      const m0 = await init.migrate();
      console.log("[db] 시험용 DB: 스토어 데이터가 아직 없어 일회성 작업은 다음 미리보기 배포 때 돌려요 (마스터로 스토어를 한 번 열어 주세요) · 기본값 채우기: " + (m0.changed.length || "바뀐 것 없음"));
      return;
    }
  }
  const ran = await init.runPendingOps((op, ok, result, n) => console.log("[db] 일회성 작업 " + op.id + " — " + op.note + ": " + (ok ? "완료" : "일부 겹쳐 다음 배포 때 다시") + " · 문서 " + n + "개 · " + JSON.stringify(result)));
  if (!ran.length) console.log("[db] 새로 할 일회성 작업 없음");
  const m = await init.migrate();
  console.log("[db] 빠진 기본값 채우기: " + (m.changed.length ? m.changed.join(", ") : "바뀐 것 없음"));
  // 진도 지키기 사건 기록 (2026-11-26): 배포할 때마다 최근 7일 — 진행 기록 지키기 · 보관함 다시 저장 · 체험 처음으로 · 체험 표시 풀기 · 수강생 삭제 · 백업 되돌리기
  //  (Vercel 런타임 로그는 꺼내 볼 수 없어서 DB 사건 기록을 빌드 기록에 보여 줘요 — 수강생 진도가 또 줄면 누가 · 어느 화면에서인지 바로 봐요)
  try {
    const KIND = { guard: "진행 기록 지키기", outbox: "보관함 다시 저장", "demo-reset": "체험 처음으로", "demo-skip": "체험 표시 풀기", "stu-del": "수강생 삭제", restore: "백업 되돌리기 · 불러오기" };
    const kst = (t) => new Date(Number(t) + 9 * 36e5).toISOString().slice(5, 16).replace("T", " ");
    const evs = await store.listEvents(Date.now() - 7 * 864e5), by = {};
    evs.forEach((e) => { by[e.kind] = (by[e.kind] || 0) + 1; });
    console.log("[db] 진도 지키기 사건 기록 (최근 7일): " + (evs.length ? Object.keys(by).map((k) => (KIND[k] || k) + " " + by[k]).join(" · ") : "없음"));
    evs.slice(-20).forEach((e) => console.log("[db]   " + kst(e.at) + " · " + (KIND[e.kind] || e.kind) + " · " + e.note + " · " + [e.data.k, e.data.who, e.data.from].filter(Boolean).join(" · ").slice(0, 220)));
  } catch (e) { console.log("[db] 진도 지키기 사건 기록: 읽지 못했어요 (" + (e && e.message) + ")"); }
})().then(() => store.close()).catch((e) => {
  const msg = e && e.message ? e.message : String(e);
  console.error("[db] 실패:", msg);
  // 비밀번호 · 아이디가 틀렸다고 나오면 고칠 곳을 모양만 보고 알려요 (비밀번호 글자는 안 적어요)
  try { const u = new URL(process.env.SUPABASE_DB_URL || ""); const h = store.pgAuthHint(u, msg, /\.pooler\.supabase\.com$/i.test(u.hostname)); if (h) console.error("[db] 고칠 곳: " + h); } catch (e2) { /* 연결 문자열이 없거나 형식이 달라요 — 위 실패 메시지로 */ }
  process.exit(1);
});
