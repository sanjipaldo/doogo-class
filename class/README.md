# 두고 클래스 — 강사가 운영하는 강의 플랫폼

한 화면(`index.html`) 안에 여러 영역이 있습니다. **대표 주소 `https://www.doogoclass.com/` 은 두고클래스 VOD 스토어**, 두잉고(강사용 기수 운영 플랫폼) 소개는 `/doinggo` 입니다.

정식 주소(www.doogoclass.com · *.vercel.app)는 **‘#’ 없는 주소**를 씁니다 — `/vod/p/v5` · `/doinggo` · `/center/master` · `/login` · `/terms`. 아래 표의 `#/…` 는 화면 코드 안의 이름이고, 주소창에서는 `#` 없이 보여요(`route.js`). 예전 `/#/…` 링크로 들어오면 자동으로 바뀝니다. 미리보기(claude.ai) · 정적 서버 · 파일로 열면 예전처럼 `#` 주소를 씁니다.

| 영역 | 주소 | 로그인 | 디자인 |
|---|---|---|---|
| 두고클래스 스토어 (VOD · 전자책 · 종이책 · LIVE) | `/` · `/vod…` (`vod.js` · `vod.css`) | 이메일 가입 · 로그인(서버 `api/vod-auth`) · 카카오 1초 가입(키를 넣으면) | 패스트캠퍼스 · 긱스쿨 느낌의 레드 스토어 |
| 두잉고 소개 | `/doinggo` (`home.js`) |
| 약관 및 정책 | `/terms` · `/privacy` · `/refund` (`vod.js` `pageLegal` · 글은 `legal.js`) | 로그인 없이 공개 — 탭 3개, 탭마다 따로 주소(PG 심사 · 공유용) · 환불 표는 마스터 › 환불 · 취소 관리 설정 그대로 | 스토어와 같은 레드 | 로그인 없이 공개 | 스낵클 레드 |
| 수강생 센터 | `#/login`, `#/home` … | 강사 선택(기억됨) → 이름 + 전화번호 뒷자리 | Wise 구조 + 강사별 색 (문대표 라임 · 황금농부 바이낸스 · 부알남 에어테이블) |
| 강사센터 | `#/center` … | 강사 이름 + 비밀번호(처음엔 전화번호 뒷자리 · 강사센터 ‘비밀번호 바꾸기’로 바꿀 수 있어요) | 여기어때 YDS (레드 #F94239). 로그인 왼쪽은 흰 바탕 + 빨강 포인트, 왼쪽 아래에 ‘두고 클래스 페이지 바로가기’ |
| 코치센터 | `#/center` … (강사센터와 같은 주소, 맡은 메뉴만 · LIVE 두잉고 / VOD 두잉고 담당) | 강사센터 로그인 화면의 ‘코치’ 탭 · 코치 이름 + 전화번호 뒷자리 | 여기어때 YDS (로그인 왼쪽 흰 바탕 + 그린 포인트) · 문대표 강의는 뉴질랜드 네이비 |
| 무료강의 페이지 | `#/free/<강사 id>` (예: `#/free/moon`) | 로그인 없이 공개 | doogo.site와 같은 화면 (`doogo-free.css`) |
| 강사 소개 페이지 | `#/p/<강사 id>` (예: `#/p/moon`), 모음 `#/p` | 로그인 없이 공개 · ‘신청하기’는 강사가 정한 링크로 새 창 | 흰 배경 + 강사 색 포인트 (뉴질랜드 테마는 은고사리 · 남십자성) |
| 온드미디어 센터 | `#/center/media` … | 로그인 화면 ‘마스터 · 패밀리’ 탭 · 마스터가 만든 아이디 + 비밀번호 (서버는 해시로만 저장) | 여기어때 YDS (레드) |
| 마스터 관리자 | `#/center/master` … | 강사센터 로그인 화면의 ‘마스터 관리자’ 탭 · 서버: 아이디 `doogobiz` + `MASTER_PASSWORD` / 로컬 체험: `ADMIN / ADMIN` (대소문자 무관) | 여기어때 YDS (로그인 왼쪽 흰 바탕 + 레드 포인트 · 차콜 ‘마스터’ 표시) |

프레임워크 없는 HTML/CSS/JS 앱입니다. **Vercel에서는 서버(`api/`) + Supabase(Postgres · 서울) 데이터베이스**에 저장해서 여러 기기·여러 사람이 같은 데이터를 보고, 서버가 없는 곳(로컬 정적 서버, 미리보기)에서는 예전처럼 브라우저 `localStorage`에 저장합니다. 화면은 처음에 `api/bootstrap`이 있는지 보고 스스로 모드를 고릅니다.

## 실행

```bash
python3 -m http.server 4321 --directory class
# http://localhost:4321
```

### 배포 (Vercel)

> Vercel 무료(Hobby) 요금제는 배포 한 번에 서버 함수(저장소 맨 위 `api/*.js`)가 **12개까지**예요. 지금 12개를 다 쓰고 있어서, 새 서버 기능은 새 파일 대신 기존 함수(`admin` · `vod-pay` 등)의 action 으로 붙여요.

Vercel 프로젝트 **doogo-class**는 GitHub 저장소 `sanjipaldo/doogo-class`(두고클래스 전용)에 연결돼 있고, 루트 디렉터리는 **저장소 맨 위**입니다. 맨 위의 파일 몇 개가 두고 클래스로 이어 줍니다. 2026-11-02까지는 여러 작업이 함께 있던 `sanjipaldo/sanjipaldo` 저장소의 `claude/keen-ride-j85f6u` 브랜치였고, 이력은 그대로 옮겨 왔어요.

| 파일 (저장소 맨 위) | 하는 일 |
|---|---|
| `vercel.json` | 빌드 `node class/scripts/db-build.js && node class/scripts/site.js`, 화면 파일은 `class/.site`, 함수 설정. `ignoreCommand` → `class/scripts/ignore-build.sh`: `class/` 폴더가 없는 브랜치(다른 작업)는 빌드하지 않음(Canceled로 표시, 오류 아님) · 화면 · 서버 파일이 안 바뀐 커밋도 건너뜀 · 비교할 직전 배포 커밋을 Vercel 이 받아 온 기록(얕은 복제)에서 못 찾으면 그냥 빌드 (커밋이 많이 쌓인 운영 배포가 ‘bad object’ 로 실패하던 것 — 11/4) |
| `api/*.js` | Vercel 함수 입구. 실제 코드 `class/api/*.js`를 그대로 불러옴 |
| `.vercelignore` | 배포에 필요 없는 폴더(`dist/` · `server/` 등)와 `.env*` 제외 |

`class/scripts/site.js`는 브라우저가 받는 파일만 `class/.site`로 복사합니다(서버 코드 · 빌드 스크립트 · 설명서는 공개하지 않음). 같은 건너뛰기 명령이 Vercel 프로젝트 설정(Ignored Build Step)에도 들어 있어, `vercel.json`이 없는 다른 브랜치도 오류 없이 건너뜁니다.

```bash
# 저장소 맨 위에서
vercel link --yes --project doogo-class   # 새 컴퓨터에서 처음 한 번 (.vercel/ 은 git에 올리지 않음)
vercel deploy --prod                      # 운영 주소에 배포 (보통은 푸시하면 자동)
```

운영 주소: https://doogo-class.vercel.app

운영 주소에 바로 반영되는 브랜치(Production Branch)는 `main`이고, 다른 브랜치는 미리보기 배포(Vercel 로그인 필요)로 올라갑니다. 운영 주소는 로그인 없이 누구나 열 수 있습니다.

### 서버 · 데이터베이스

| 구성 | 내용 |
|---|---|
| 서버 | `api/*.js` — Vercel 함수 (Node). `bootstrap`(데이터 받기·변경 받기) · `sync`(바뀐 부분 저장) · `auth`(로그인) · `public`(수강 신청·무료강의 질문) · `file`(사진·첨부) · `admin`(마스터 초기화 · 복원 · 서버 백업) |
| 데이터베이스 | Supabase Postgres (서울 ap-northeast-2) — 운영 `doogo-prod` · 미리보기 `doogo-staging`. 환경변수 `SUPABASE_DB_URL`(Connect › Transaction pooler › **Shared Pooler** · 포트 6543 · 운영 · 미리보기 따로) · `DB_DRIVER=supabase`. 표는 `app` 스키마(아래 ‘DB 전환’). 2026-11-05 까지는 Turso 였어요(정리함) |
| 저장 단위 | 문서(doc): `meta` · `ins:<강사>` · `content:<강사>` · `cohorts:<강사>` · `stu:<강사>:<학생>` · `prog:<강사>:<학생>` · `inq:<id>`(입점 문의, 마스터만) · `bill:<강사>:<id>`(기수 이용료 신청 · 정산, 마스터 + 그 강사만). 브라우저는 바뀐 부분(경로 + 값)만 보내고 서버가 지금 값 위에 적용해서, 같은 문서의 다른 부분을 동시에 고쳐도 둘 다 남습니다(예: 코치 승인 중 수강생 제출) |
| 사진 · 첨부 | 저장할 때 서버가 `data:` 주소를 떼어 `files` 표에 보관하고 `/api/file?h=…` 주소로 바꿉니다. 공개 페이지 사진은 누구나, 과제 사진은 본인 · 그 강사 · 코치 · 마스터만 볼 수 있습니다 |
| 로그인 | 이름 + 전화번호 뒷자리(마스터는 아이디 `doogobiz`(환경변수 `MASTER_ID` 로 바꿀 수 있음) + `MASTER_PASSWORD` 환경변수, 한글 자판 상태로 친 글자도 같은 자리 영문 글자로 바꿔 비교 — 예: `한글2@` = `gksrmf2@`)를 서버에서만 확인하고, 서명한 토큰을 HttpOnly 쿠키(`dc_s` 수강생, `dc_a` 강사센터)에 담습니다. 강사가 강사센터에서 비밀번호를 바꾸면 그때부터는 바꾼 비밀번호로만(아래 ‘강사 비밀번호 바꾸기’). 15분 안에 8번 틀리면 잠시 막힙니다. 중지된 강사 · 코치, 탈퇴한 수강생은 요청마다 다시 확인해 바로 막습니다 |
| 볼 수 있는 범위 | 방문자: 로그인 화면 · 공개 페이지용 내용만(유료 자료 · 영상 주소 · 전화번호 제외). 수강생: 자기 강사 콘텐츠 + 자기 기록(다른 수강생은 이름 가림, 요청사항은 ‘비공개’ 줄만). 코치: 맡은 강사 데이터(비밀번호 제외), 권한 있는 메뉴만 저장. 강사: 자기 플랫폼 전체. 마스터: 전부 |
| 변경 받기 | 30초마다, 그리고 창으로 돌아올 때 다른 사람의 변경을 받아 화면을 다시 그립니다(입력 중이거나 팝업이 열려 있으면 다음 화면 이동 때) |
| 배포할 때 | 빌드 단계(`scripts/db-build.js`)가 운영 배포에서만: 표 만들기 → **지금 데이터 백업** → 비어 있으면 체험 데이터 → 아직 안 한 일회성 작업(`api/_lib/oneoff.js`) → 새 기본값 채우기(빠진 칸만). 미리보기 배포는 연결만 확인합니다 |

#### 데이터 보존 규칙 (배포해도 올린 내용은 그대로)

- 배포는 **저장된 내용을 지우거나 바꾸지 않습니다.** 새 기능에 필요한 칸이 없을 때만 채웁니다(`seed.js` 의 `fillMissing`: 객체는 없는 키만 더하고, 목록은 항목을 더하거나 빼지 않음). 강사센터에서 지운 공지 · 영상 · 전자책이 배포 후 되살아나지도 않습니다.
- 지우기는 강사센터 · 마스터에서 사람이 직접 지울 때만 일어납니다.
- 데이터를 바꿔 달라는 요청(예: 체험 계정 정리, 서류 가이드 단계 변경)은 `api/_lib/oneoff.js` 에 날짜가 붙은 작업으로 넣습니다. 운영 배포 때 한 번만 실행되고 `oplog` 표에 기록돼 다시 돌지 않습니다. 이미 사람이 고친 내용은 건드리지 않도록 조건을 좁게 잡습니다.
- **실제 운영 시작 (2026-10-31)**: 일회성 작업 `2026-10-31-launch-reset-bills` — ‘기수 신청 · 매출’에서 문대표 것을 뺀 이용료 기록(파트너센터를 처음 열 때 생긴 부알남 · 초이 1기 · 2기 예시 4건)을 지워 이번 달 · 올해 매출이 0원에서 시작해요. 문대표 기록은 예시만 지우고, 지운 기록으로 새로 열린 기수가 수강생 없이 남아 있으면 그 기수도 지워요. 가입한 계정(체험 계정 포함) · 처음부터 있던 기수 · 강사 · 파트너 계정(예시 파트너 · 새 파트너 김나영)은 그대로, 지운 기록으로만 계산된 예시 파트너 지급 기록(`aff-demo:2026-09`)만 지워요. `2026-10-31-moon-4th-cohort` — 문대표 4기를 **2026-11-21(토)부터 4주**(매주 토요일 강의, 수업 시간은 그대로). 두잉고 홈 문대표 카드의 ‘N주 과정’도 모집 중인 기수 기준(4주).
- **예시 계정이 정식 서버에 생기지 않게 (2026-11-01)**: 예전 마스터 화면은 운영자 · 파트너 목록이 비어 있으면 예시 운영자(김매니저 manager · 박정산 finance)와 예시 파트너(하지원 partner) — 모두 비밀번호 = 아이디 — 와 예시 이용료 · 입점 문의를 만들어 서버에도 저장했어요. 이제 서버에 연결된 화면에서는 빈 목록으로 시작하고 예시는 시안(서버 없음)에서만 만들어요(`admin.js` `STAFF` · `AFF` · `seedAffInq`). 운영자 계정은 서버에서 마스터와 같은 권한이라 일회성 작업 `2026-11-01-demo-staff-stop` 이 **비밀번호가 아직 예시 그대로인** 예시 운영자 계정만 중지해요(지우지 않음 · 마스터 › 운영자 계정에서 다시 켤 수 있어요). 예시 파트너는 그대로 두었어요 — 쓰지 않으면 마스터 › 파트너에서 중지하거나 비밀번호를 바꿔 주세요.
- 서버 자동 백업(`backups` 표, 최근 40개): 배포할 때마다 · 초기화나 복원 전에 자동으로 남습니다. 마스터 → 데이터 관리 → ‘서버 자동 백업’에서 목록을 보고 ‘이 시점으로’ 되돌리거나 ‘지금 백업’을 누를 수 있습니다(되돌리기 전 상태도 다시 백업). 사진 · 첨부(`files`)는 초기화해도 지우지 않아 백업으로 되돌릴 때 그대로 보입니다.

환경변수: `MASTER_PASSWORD`(마스터 비밀번호 — Vercel → doogo-class → Settings → Environment Variables 에서 바꾸고 다시 배포), `SESSION_SECRET`(로그인 쿠키 서명 키 — 운영 · 미리보기 따로, 48자 이상 무작위. 바꾸면 모두 한 번 다시 로그인. 운영 · 미리보기에서 없으면 로그인을 막아요 — 누구나 아는 기본 키로 서명하지 않게 · 2026-11-05 Turso 정리 뒤로 예전 Turso 토큰 키는 안 받아요), `SUPABASE_DB_URL` · `DB_DRIVER=supabase`(데이터베이스).

#### DB 전환 준비 — Turso → Supabase 1부 A1 (2026-11-05)

계획서: ‘DB 전환 계획서 · 설계서 (Turso → Supabase)’ 문서. 1부는 지금 표 6개를 Supabase Postgres 의 `app` 스키마에 같은 모양으로 옮기고, 화면 · API 코드는 그대로 둬요.

- **어느 DB 에 붙는지** (A6 Turso 정리 뒤 · 2026-11-05): Vercel(운영 · 미리보기)은 언제나 Supabase · 로컬 개발 · 시험은 `CLASS_SQLITE` 파일이 있으면 SQLite(없거나 `DB_DRIVER=supabase` 면 Postgres) · `DB_DRIVER=turso` 는 분명하게 멈춰요. (A1 때 처음 만든 모양: 비우면 Turso, `supabase` 면 `SUPABASE_DB_URL`(Supabase › Connect › **Transaction pooler**, 포트 6543)의 Postgres). 바꾸는 곳은 `api/_lib/store.js` 하나 — 같은 SQL 을 `pgSql` 이 Postgres 에 맞게만 바꿔요(`?` → `$1` · 표 이름 → `app.표` · 같은 시각 문서는 키를 바이트 순(`COLLATE "C"`)으로 SQLite 와 같은 순서). 문서(`v`)는 글자 그대로(`text`) — 키 순서 · 공백이 한 글자도 안 바뀌어요. 여러 문장(`batch`)은 한 트랜잭션(중간에 실패하면 전부 취소). 연결: npm `postgres` 3.4.9 · 미리 준비한 문장 끔(풀러 트랜잭션 모드) · 함수마다 연결 1개 · 숫자(ms 시각 · 개수)는 숫자로. 다른 점 하나: `LIKE` 가 영문 대소문자를 가려요(키 앞부분은 모두 코드가 만든 같은 글자라 결과는 같아요). `init.js` 가 직접 쓰던 SQL 3곳은 저장소 함수(`insertDocs` · `putSys` · `allDocRows`)로 옮겼어요.
- **로그인 실패 횟수 SQL**: `ON CONFLICT … DO UPDATE` 에서 기존 줄 값을 `rl.n` · `rl.until` 로 (Postgres 는 그냥 `until` 이면 새 줄 값과 헷갈린다고 막아요 · SQLite 도 같은 뜻).
- **쓰기 멈춤 — `DC_READONLY=1`** (운영 전환 당일 복사하는 동안): 문서 · 사진 쓰기는 `503 { error: "readonly" }` + ‘잠시 점검 중’ 안내(`http.js`). 화면은 바뀐 내용을 들고 있다가 30초 안쪽으로 다시 보내서 점검이 끝나면 저장돼요(`db.js` → `main.js` 안내 ‘이 창을 열어 두시면…’). 읽기 · 로그인(실패 횟수 `rl`) · 배포 전 백업(`backups`) · 작업 기록(`oplog`)은 그대로라 점검 중에도 들어가서 확인할 수 있어요. 배포 단계는 백업만 하고 일회성 작업 · 기본값 채우기는 건너뛰어요. 영상 길이 기억(`vdur`)은 점검 중엔 건너뛰고 길이는 그대로 알려 줘요.
- **배포 기록 (A0 확인용 · 읽기만)**: `[db] 사진 · 첨부: N개 · 합계 · 가장 큰 것` · Supabase 를 아직 안 쓰는데 `SUPABASE_DB_URL` 이 있으면 `[db] Supabase 연결 확인: 됐어요 · Postgres 버전 · 지역(ap-northeast-2 = 서울) · 포트 6543(트랜잭션 풀러) · 왕복 ms · app 표 있음/빈 DB` (주소 · 비밀번호는 안 적어요 · 실패해도 빌드는 계속 · 포트가 6543 이 아니면 주의 한 줄). 빌드 끝에 DB 연결을 닫아요(`store.close`).
- **로컬 시험 Postgres — PGlite** (Node 안에서 도는 진짜 Postgres, Docker · 인터넷 없이): `npm --prefix class/scripts/pg ci` (한 번) → `TEST_DB=pg node scripts/vod-test.js` 가 같은 서버 시험을 Postgres 로 돌려요(운영과 같은 `postgres` 드라이버로 TCP 접속 — `scripts/pg/server.js`). 화면 시험은 `E2E_DB=pg E2E_SERVER=next node scripts/e2e/run.js …` — 테스트마다 시험 DB(SQLite)를 옮기기 도구로 PGlite 에 복사해서 서버를 Postgres 로 띄워요. 운영 빌드(Vercel)는 이 폴더를 설치하지 않아요 — 저장소 맨 위 `package.json` 에는 `postgres` 드라이버만.

#### DB 전환 1부 A2 · A3 — Supabase 보안 · 사람이 읽는 보기 · 옮기기 도구 (2026-11-05)

- **보안 (A2 · `api/_lib/pgsetup.js`)**: 배포 때(`DB_DRIVER=supabase`) 한 번씩 · 여러 번 돌려도 같아요. Supabase 공개 API 역할(`anon` · `authenticated` — 브라우저에 주는 키)은 `app` 스키마 · 표 · 보기 · 함수 권한을 모두 빼고, 표 6개 모두 RLS(정책 없음 = 공개 API 로는 한 줄도 안 보여요 · 이미 켜져 있으면 그대로). 우리 서버(표 주인 `postgres`)는 그대로 읽고 써요.
- **사람이 읽는 보기 6개** (Supabase › Table Editor 에서 표처럼 · 읽기만 · 열 이름 한국어 · `security_invoker`): `app.v_orders`(주문번호 · 회원 · 구매자 · 강의 · 결제 금액 · 결제 수단 · 상태 · PG 상태 · 주문 · 결제 · 환불 시각) · `app.v_members`(회원 · 가입 경로 · 이름 · 이메일 · 전화 · 포인트 · 마케팅 동의 · 가입일 · 주문 수 — **비밀번호 해시 없음**) · `app.v_students`(강사 · 기수 · 이름 · 상태 · 신청일 — **전화 뒷자리(로그인 숫자) 없음**) · `app.v_cohorts`(기수 목록을 줄로) · `app.v_bills`(이용료 신청 · 입금 · 계산서 · 취소) · `app.v_inquiries`(입점 문의 + 1:1 문의).
- **SQL 파일**: `class/scripts/supabase.sql` = 표 6개 + 보안 + 보기 (Supabase › SQL Editor 에 붙여 돌려도 배포와 같은 결과 · `node class/scripts/pg-sql.js` 로 다시 만들어요 · 시험이 코드와 같은지 확인 · `scripts/` 라 공개 사이트로는 안 나가요).
- **옮기기 도구 (A3 · `scripts/db-move.js`)**: 문서 · 사진(나눠 읽기 — 25개 또는 4MB씩) · 볼 수 있는 범위 · 작업 기록 · 최근 백업 5개를 옮기고 **문서마다 해시**(키 · 글자 · 버전 · 순서 · 바뀐 시각) · 사진마다 해시로 확인 — 하나라도 다르면 실패. 모드: `copy`(받는 쪽이 비어 있을 때만 · 이미 같은 내용이면 확인만) · `sync`(받는 쪽을 먼저 그 DB 백업에 남기고 똑같이 — 되돌리기 전체) · `since:<ms>`(그 뒤 바뀐 것만 — 되돌리기) · `verify`(비교만). 로그인 실패 횟수(`rl`)는 옮기지 않아요.
- **배포 때 옮기기 — `DB_MOVE`**: `turso-to-supabase` · `supabase-to-turso`(sync) · `supabase-to-turso-since:<ms>` · `verify`. 빌드 단계가 다른 일보다 먼저 옮기고 확인 — 실패하면 빌드가 멈춰 그 배포는 올라가지 않아요. **운영에서는 쓰기 멈춤(`DC_READONLY=1`) 배포가 먼저 떠 있어야** 옮겨요(같은 배포에서 켜면 지금 떠 있는 배포가 아직 저장을 받으니까). 옮긴 뒤에는 `DB_MOVE` 를 지워요.
- **안전장치**: 운영에서 Supabase 가 비어 있는데 `DB_DRIVER=supabase` 로 배포하면(옮기기 전) 체험 데이터로 채우지 않고 빌드를 멈춰요.
- 시험: 서버 시험 — SQLite 552개 · Postgres 556개 통과 (시험 데이터 전체를 Postgres 로 · 다시 SQLite 로 옮겨도 한 글자도 안 달라요 · 몰래 바꾼 문서는 잡혀요 · anon 은 표 · 보기 모두 막혀요). 화면 시험 11묶음 190개 — SQLite · Postgres(`E2E_DB=pg`) 둘 다 통과 (A1 완료 기준).
- **환경 변수만 바꾼 뒤 다시 배포**: 빌드 건너뛰기(`scripts/ignore-build.sh` — 화면 · 서버 파일이 그대로면 건너뜀)가 같은 커밋의 다시 배포(Vercel ‘Redeploy’)도 건너뛰어 새 값이 안 들어갔어요(2026-11-05). 이제 **같은 커밋을 다시 배포하면 빌드해요** — 환경 변수를 바꾼 뒤 Redeploy 를 누르면 돼요.
- **Supabase 연결 문자열은 Shared Pooler**: Pro 요금제의 Connect 창은 전용 풀러(Dedicated Pooler · `db.<프로젝트>.supabase.co:6543`)를 먼저 보여 주는데, 이 주소는 IPv6 전용이라 Vercel(IPv4)에서 `ENETUNREACH` 로 안 붙어요. **Transaction pooler › Shared Pooler**(`aws-…-ap-northeast-2.pooler.supabase.com:6543`, 사용자 `postgres.<프로젝트>`) 주소를 넣어요. 배포 기록이 이 경우를 알려 줘요. 비밀번호 인증이 실패하면(`password authentication failed`) 배포 기록 `[db] 고칠 곳:` 줄이 모양만 보고 원인을 알려 줘요 — `[YOUR-PASSWORD]` 글자가 그대로 · 대괄호까지 들어감 · 아이디가 `postgres.<프로젝트>` 가 아님 · `%` 로 주소가 깨짐 · 그 밖엔 비밀번호가 틀림(Project Settings › Database › Reset database password 로 영문 · 숫자 비밀번호를 새로 정해 넣기, 풀러 반영에 몇 분). 비밀번호 · 아이디 글자는 기록에 안 나와요.

#### DB 전환 1부 A4 — 시험용(미리보기)을 Supabase 로 (2026-11-05)

- **연결**: Preview `SUPABASE_DB_URL` = 시험용 Supabase(doogo-staging · 서울 ap-northeast-2) Shared Pooler 6543 — 배포 기록 `Postgres 17.11 · 왕복 178ms`(빌드 서버가 미국 동부라서. 운영 전환 A5 때 서버 함수를 서울 `icn1` 로 옮겨요).
- **옮기기**: Preview 에 `DB_MOVE=turso-to-supabase` + `DB_DRIVER=supabase` 를 넣고 다시 배포 → `[db] 옮기기 Turso → Supabase (copy): 문서 46개 · 작업 기록 31개 · 백업 5개 · 확인: 문서마다 해시 맞음 · 36.7초` → 보안 · 보기 6개 적용 → 미리보기가 Supabase 로 떠요(문서 37개 · 시험용 표시 그대로).
- **복사 뒤 `DB_MOVE` 는 바로 껐어요**(Vercel 에서 Development 로만 남김 — 지워도 돼요). 남겨 두면 다음 미리보기 빌드가 ‘받는 DB 에 이미 문서가 있고 달라요’로 멈춰요(복사는 빈 DB 에만).
- **되돌리기(시험용)**: Preview `DB_DRIVER` 를 지우고 다시 배포 → 미리보기가 시험용 Turso 로(복사는 Turso 를 바꾸지 않아요 · Supabase 에서 고친 내용까지 돌려놓으려면 `DB_MOVE=supabase-to-turso` 로 한 번).
- **되돌리기 리허설 (A3 · 시험용 3번 중 2 · 3번째, 2026-11-05)**: 미리보기에서 저장 확인 뒤 Preview `DB_MOVE` 를 잠깐 바꿔 다시 배포 — ① `supabase-to-turso-since:<복사 직전 ms>` → `Supabase → Turso (since): 문서 5개(복사 뒤 고친 것) · 확인: 문서마다 해시 맞음 · 4.1초` ② `supabase-to-turso` → `Supabase → Turso (sync): 문서 46개 · 작업 기록 31개 · 확인: 문서마다 해시 맞음 · 6.3초`(받는 쪽 Turso 를 먼저 그 DB 백업에). 두 번 모두 미리보기는 계속 Supabase 로 떴고, 끝난 뒤 `DB_MOVE` 는 다시 Development 로. 이제 sync 기록에 ‘받는 쪽 문서 N개 먼저 백업’도 나와요.
- **운영은 그대로 Turso** — DB 를 바꾸는 Production 환경 변수(`DB_DRIVER` · `DB_MOVE` · `DC_READONLY`)는 안 넣었어요.
- **서버 함수 지역 = 서울 `icn1`** (`vercel.json` `regions`, 2026-11-05 · A5): DB(Supabase 서울 ap-northeast-2)와 같은 곳에서 돌아 DB 왕복이 짧아요. Hobby 요금제는 지역 하나만 고를 수 있어요. 빌드는 그대로 미국 동부(iad1)라 배포 기록의 ‘왕복 ms’는 빌드 서버 기준이에요.
- **A5 전 준비 운영 배포 (main `2b7e02d`, 2026-11-05)**: A1~A3 코드를 운영에 먼저 — 운영 Turso 문서 57개 · 배포 전 백업 90개 · 일회성 작업 없음 · **운영 Supabase 연결 확인**(Postgres 17.11 · 서울 · 6543 · 빈 DB) · 서버 오류 0. 이어서 Production `SESSION_SECRET` 을 새로 넣고 같은 커밋을 다시 배포 → 새 로그인은 `SESSION_SECRET` 으로 서명, 그 전 로그인(Turso 토큰 서명)도 그대로 유지. **Turso 토큰(`TURSO_AUTH_TOKEN`)은 2026-12-05 이후에 지워요**(A6 · 그 전에 지우면 그 전에 로그인한 사람이 로그아웃돼요).

#### DB 전환 1부 A5 — 운영을 Supabase 로 (2026-11-05 · 끝)

- **지금 운영 DB = Supabase**(doogo-prod · 서울 ap-northeast-2 · Shared Pooler 6543) · 서버 함수 = 서울 `icn1`. 미리보기 = Supabase(doogo-staging). Turso 는 되돌리기용으로만 남아 있어요(아래 A6).
- **배포 세 번** (정식 오픈 전이라 사용자 없음 · 시간대 상관없이 바로):
  1. Production `DC_READONLY=1` → 다시 배포(main `2b7e02d`) — 저장만 멈춤(503 ‘잠시 점검 중’) · 읽기 · 로그인은 그대로 · 배포 전 백업(Turso 문서 90개).
  2. Production `DB_MOVE=turso-to-supabase` + `DB_DRIVER=supabase` + main `aab922a`(`vercel.json` `regions: ["icn1"]`) → `[db] 옮기기 Turso → Supabase (copy): 문서 90개 · 작업 기록 31개 · 백업 5개 · 확인: 문서마다 해시 맞음 · 51.1초` → 보안 · 보기 6개 · 배포 전 백업(Supabase) · 쓰기 멈춤 그대로.
  3. Production `DC_READONLY=0` + `DB_MOVE=verify` → 다시 배포 → `[db] 비교 Turso ↔ Supabase: 같아요 · 문서 90→90 · 작업 기록 31→31` → 저장 다시 열림. 끝난 뒤 `DB_MOVE` 는 Development 로만(빌드가 안 읽어요 · 지워도 돼요).
- **되돌리기**: 전환 직후에는 Turso 로 되돌릴 수 있었는데, 사용자가 없어 바로 A6 에서 Turso 를 정리했어요(아래). 이제 문제가 생기면 Supabase 백업(Database › Backups · 앱 백업 표 `app.backups` — 배포마다 자동)으로 복구해요.
- **A6 정리**: 원래 Turso 를 2~4주 두려 했지만 정식 오픈 전이라 같은 날(2026-11-05) 바로 정리 — 아래 ‘A6’.

#### DB 전환 1부 A6 — Turso 정리 (2026-11-05)

- **코드**: Turso 연결(`store.js` 의 HTTP 클라이언트) · 배포용 옮기기(`DB_MOVE` · `db-move.js runFromEnv`) · 예전 로그인 키(Turso 토큰으로 만든 키)를 뺐어요. `db-build.js` 는 Supabase 만 — `SUPABASE_DB_URL` 이 없으면 멈추고, 접속 정보(버전 · 지역 · 포트 · 왕복)를 기록하고, 접속이 비밀번호로 실패하면 `[db] 고칠 곳:` 을 알려 줘요. `DB_MOVE` 가 남아 있으면 ‘더 이상 안 써요’ 경고만.
- **로그인**: `SESSION_SECRET` 하나로만 서명 · 확인 — 이 배포 전에 예전 키로 로그인했던 사람은 한 번 다시 로그인.
- **남긴 것**: 로컬 개발 · 시험용 SQLite(`CLASS_SQLITE` · `node:sqlite` — 서버 시험 · 화면 시험이 SQLite · Postgres 둘 다로 돌아요) · `db-move.js`(SQLite ↔ Postgres 복사 · 확인 — 화면 시험이 쓰고, `SUPABASE_DB_URL=… node scripts/db-move.js supabase sqlite:backup.db copy` 로 Supabase 를 내 컴퓨터 파일로 받아 둘 수도 있어요) · `DC_READONLY`(점검 때 저장 멈춤).
- **운영 배포 · 정리 끝 (2026-11-05)**: main `d0d020e` 운영 배포(Supabase · 서울 `icn1` · 서버 오류 0) → Vercel Storage 에서 Turso 연결 해제(`TURSO_DATABASE_URL` · `TURSO_AUTH_TOKEN` 빠짐) → Supabase › Database › Backups 확인 → Turso DB `doogo-class-db` · `doogo-class-staging` 삭제. Turso 연동(Integration) 자체는 두고푸드(`doogofood-db`)가 써서 남겨 뒀어요. 남은 `DB_MOVE` · `DC_READONLY` 환경 변수도 지웠어요(점검 때 저장을 멈추려면 Production 에 `DC_READONLY=1` 을 다시 넣고 배포).

#### DB 전환 2부 B1 — 사진 · 첨부 내용을 Supabase Storage 비공개 버킷으로 (2026-11-05)

- **무엇이 바뀌나**: 파일 목록(`app.files`) · 볼 수 있는 범위(`app.file_scopes`)는 그대로 DB 에, **내용(바이트)만** Supabase Storage 비공개 버킷 `class-files` 에 둬요(`api/_lib/blob.js` — 의존성 없이 Storage REST API 를 `fetch` 로). 주소는 예전 그대로 `/api/file?h=해시` — 서버가 범위(pub · adm · vodp:클래스)를 확인한 뒤 Storage 에서 꺼내 보내요(버킷은 비공개 · 공개 주소 없음). DB 의 `files.b64` 가 `''` 이면 ‘내용은 Storage 에’, 차 있으면 예전처럼 DB 에서 바로.
- **스위치 = 되돌리기**: `FILES_STORE=supabase` 일 때만 새로 올리는 파일을 Storage 에 둬요. 끄면 새 파일은 다시 DB 에(이미 Storage 에 있는 파일은 계속 Storage 에서 읽어요). 완전히 되돌리려면 `FILES_MOVE=to-db` 로 한 번 배포(Storage → DB · 파일마다 크기 확인) — `files` 표는 그대로라 언제든 돌아갈 수 있어요.
- **환경 변수** (Vercel · Preview(doogo-staging) · Production(doogo-prod) 따로):

  | 이름 | 값 | 비고 |
  |---|---|---|
  | `SUPABASE_URL` | `https://<프로젝트>.supabase.co` | Supabase › Project Settings › Data API(또는 API) › Project URL |
  | `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용 비밀 키 | Supabase › Project Settings › API Keys › `secret`(sb_secret_…) 또는 예전 `service_role` · **Sensitive** 로 · 채팅 · 저장소에 붙이지 않기 |
  | `FILES_STORE` | `supabase` | 영역 스위치 (없으면 예전처럼 DB) |
  | `FILES_BUCKET` | (선택) 기본 `class-files` | 배포 때 없으면 비공개(5MB 한도)로 만들어요 |
  | `FILES_MOVE` | `to-storage` · `to-db` · `verify` | 한 번만 — 이미 있는 파일 옮기기 · 확인. 끝나면 지워요 (운영 · 시험용 DB(DB_ROLE=staging)에서만, `verify` 는 어디서나) |

- **옮기기** (`scripts/files-move.js` · 배포 빌드가 `FILES_MOVE` 를 보고 돌려요 · 로컬 `node scripts/files-move.js <to-storage|to-db|verify>`): `to-storage` 는 파일마다 Storage 에 올리고 → 다시 받아 바이트가 같은지 확인한 뒤에만 DB 의 b64 를 비워요(그 사이 바뀌었으면 그대로). `verify` 는 Storage 표시 파일이 모두 Storage 에 있고 크기가 맞는지. 하나라도 맞지 않으면 빌드가 멈춰요.
- **배포 빌드 기록**: `[db] 사진 · 첨부: n개 · … · 내용이 DB a개 · Storage b개` · `[db] Storage 버킷 class-files: 비공개 · 새 파일 내용은 Storage 에 (FILES_STORE=supabase)`. 버킷이 공개(public)로 바뀌어 있으면 **빌드를 멈춰요**(범위 확인을 건너뛰게 되니까). 키 · 주소는 기록에 안 남겨요.
- **Storage 가 고장 나면**: 올리기 503 `storage`(‘잠시 뒤 다시 올려 주세요’ · DB 에 빈 목록도 안 생겨요) · 받기 503. 키는 새 `sb_secret_…`(apikey 칸만) · 예전 service_role JWT(Authorization 도) 둘 다 돼요.
- **시험**: 서버 시험 38번(가짜 Storage `scripts/fake-storage.js` — 버킷 만들기 · 범위별 받기 · 같은 파일 다시 안 올림 · 옮기기 · 사라진 파일 잡기 · 되돌리기 · 고장 · 키 두 종류 · 배포 빌드(진짜 HTTP)) · 화면 시험 `E2E_FILES=storage node scripts/e2e/run.js`(시험 DB 의 파일 내용을 모두 가짜 Storage 로 옮기고 서버를 `FILES_STORE=supabase` 로 — 화면이 보는 사진 · 첨부가 전부 Storage 에서 와요).
- **순서**: ① 미리보기에 `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY`(doogo-staging) · `FILES_STORE=supabase` → 미리보기 배포(버킷 생김 · 비공개 확인) → 사진 올려 보기 ② `FILES_MOVE=to-storage` 로 미리보기 한 번(시험용 DB) → `FILES_MOVE=verify` ③ 운영도 같은 순서(doogo-prod 키 · 운영 배포는 따로 여쭤봐요).

#### DB 전환 2부 B2~B6 — 문서 종류마다 제 표 (2026-11-05)

- **무엇이 바뀌나**: 지금까지 거의 모든 데이터가 `docs` 표 한 곳에 JSON 문서로 있었어요. 이제 문서 종류마다 제 표가 있어요 (`api/_lib/areas.js`):

  | 영역 | 문서 → 표 (한 건씩 표) |
  |---|---|
  | B2 주문 · 결제 | `vo:` → `orders` · `vpay:` → `payments` (`payment_orders`) · `vbank` → `bank_log` (`bank_deposits`) |
  | B3 DOOGO CLASS 회원 | `vm:` → `members` (`member_coupons` · 2026-11-08) · `vme:` · `vmk:` → `member_logins` · `vp:` → `vod_progress` (`vod_progress_items`) |
  | B4 두잉고 강의실 | `ins:` → `instructors` (`coaches`) · `cohorts:` → `cohort_lists` (`cohorts`) · `stu:` → `students` · `prog:` → `progress` · `content:` → `contents` |
  | B5 이용료 · 문의 · 후기 · 지급 | `bill:` → `bills` · `inq:` → `partner_inquiries` · `vq:` → `member_inquiries` · `vr:` → `reviews` (후기 글 · 베스트 열 · 2026-11-08) · `vpl:` → `pledges` (숨김 · 베스트 열) · `vpo:` → `payout_lists` (`payouts`) |
  | B6 설정 · 상품 · 쿠폰 · 운영자 | `meta` · `vcat` · `vdur` · `vstat` · `vmsg` · `vupd` → `settings` (`products` — 상세 맨 위 영상 주소 `teaser` 열 · 2026-11-08 · `coupons` · `banners` · 2026-11-08 · `staff` · `partner_payouts`) |

  표 한 줄 = 문서 하나: `v` 는 예전 문서 글자 **그대로**(화면 · API 가 받는 모양이 한 글자도 안 바뀌어요) + 사람이 읽고 찾고 더하는 값은 열(금액 · 상태 · 회원 · 시각 …). 열과 한 건씩 표는 저장할 때마다 같은 트랜잭션에서 `v` 로 다시 만들어 어긋나지 않아요. 비밀번호 · 해시 · 로그인 숫자(전화 뒷자리)는 열로 꺼내지 않아요. Supabase › Table Editor 에서 표 · 열 이름 옆에 한국어 설명이 보여요. `docs` 에는 `sys` 처럼 영역이 없는 문서만 남아요.
- **바꾼 곳은 저장소 하나**: `store.js` 의 함수들(getDocs · listDocs · writeDoc · insertDocs · backup · restore …)이 키를 보고 docs 또는 제 표로 보내요(문서 ↔ 표 어댑터). 화면 · API · 일회성 작업 코드는 그대로.
- **영역 스위치 `DB_AREAS`** (Vercel 환경 변수 · 예: `all:dual` · `B2:table,B3:dual`): `off`(기본 · 예전처럼) → `dual`(같이 쓰기 · 읽기는 docs) → `table`(같이 쓰기 · 읽기는 제 표) → `only`(제 표에만 · docs 의 그 문서는 배포 때 지움). **한 칸씩만** — 배포하는 동안 예전 서버 함수가 쓰는 내용을 놓치지 않게, 배포 빌드가 지난 칸(`area_state` 표)을 기억해 건너뛰면 멈춰요.
- **배포 빌드** (`api/_lib/areasync.js`): 칸 건너뛰기 확인 → 배포 전 백업 → 영역마다 docs ↔ 제 표 맞추기(버전이 높은 쪽으로 · 같은 버전인데 내용이 다르면 고치지 않고 **멈춤**) → 열 · 한 건씩 표 다시 → `only` 면 docs 정리 → 비교(문서 수 · 글자 · 버전 · 열)를 기록 (`[db] 2부 B2 주문 · 결제: dual · orders docs 12 = 표 12 · … · 맞음`). 미리보기 · 쓰기 멈춤 중에는 비교만. 로컬: `node scripts/areas.js status|verify|sync`.
- **되돌리기**: 한 칸씩 거꾸로 (`only` → `table` 이면 배포 때 표 → docs 로 다시 채워요 → `dual` → `off`). 시험에서 only 에서 쓴 내용까지 off 로 돌아와도 그대로인 것을 확인해요.
- **보기(v_orders …)**: docs 와 제 표 중 버전이 높은 쪽을 읽어서 스위치가 어느 칸이든 같은 결과. 표 35개 모두 RLS · 공개 API 역할은 막혀 있어요.
- **시험**: 서버 시험 전체(578개)를 `DB_AREAS=all:off · dual · table · only` × SQLite · Postgres 로 · 39번은 실제 시험 데이터를 off → dual → table → only → off 로 옮기며 칸마다 내용 비교 · 칸 건너뛰기 · 내용 다름 멈춤 · 열 · 한 건씩 표 · only 에서 쓰기 · 버전 충돌 · 백업 · 되돌리기 · 배포 빌드. 화면 시험 `E2E_AREAS=all:only node scripts/e2e/run.js`.
- **순서**: 미리보기(시험용 DB) `DB_AREAS=all:dual` → `all:table` → `all:only` (배포마다 기록 확인) → 운영도 같은 순서 (운영 배포는 따로 여쭤봐요).
- **미리보기 기록 (2026-11-05 · next `996ea98` · 시험용 DB doogo-staging)**: Preview 환경 변수 `DB_AREAS` 를 `all:dual` → `all:table` → `all:only` 로 한 칸씩 바꿔 세 번 배포 — 칸마다 `[db] 2부 B2 … 맞음` (orders 9 · payments 3 · members 2 · member_logins 2 · vod_progress 1 · instructors 4 · cohort_lists 4(기수 3줄) · students 8 · progress 4 · contents 4 · settings 4(상품 · 쿠폰 · 운영자 50줄)) · only 에서 docs 의 그 문서 45개 정리 · 배포 전 백업은 칸마다 문서 46개 그대로 · 공개 데이터(`/api/bootstrap` 14개 문서)가 dual · table · only 에서 글자 하나 안 다름 · 서버 오류 0. 미국 빌드 서버 ↔ 서울 DB 왕복(약 180ms) 때문에 표 채우기가 배포마다 30~60초 더 걸려요.
- **운영 1단계 (2026-11-06 · main `4bd0697`)**: 코드만 운영에 (영역 스위치 꺼짐 · 예전과 같게) — `[db] 저장된 문서 57개` · 표 35개 RLS · 배포 전 백업 문서 90개 · 사진 · 첨부 0개 · 공개 데이터(`/api/bootstrap`) 16개 문서. 운영 환경 변수 `DB_AREAS=all:dual` 은 넣어 두었고, 다음 운영 배포 때 dual(같이 쓰기 · 표 채움)로 맞춰요 → table → only.
- **운영 2~4단계 끝 (2026-11-06 · main `afcedf3` · 세 번 배포)**: ① dual — 표 18개를 새 모양으로(비어 있어 바로) → docs 의 문서 89개를 제 표로(orders 9 · payments 3 · members 6 · member_logins 11 · vod_progress 1 · instructors 5 · cohort_lists 4 · students 20 · progress 12 · contents 5 · bills 4 · partner_inquiries 4 · member_inquiries 1 · settings 4(한 건씩 51줄)) · 모두 맞음 ② table — 제 표에서 읽기 · 모두 맞음 ③ only — docs 의 그 문서 89개 정리(docs 에는 `sys` 만) · 모두 맞음. 배포마다 배포 전 백업 문서 90개 · 공개 데이터(`/api/bootstrap` 16개 문서)가 칸마다 글자 하나 안 다름 · 서버 오류 0. **운영 DB 는 이제 문서 종류마다 제 표**(Supabase › Table Editor › `app` › orders · members · students …, 왼쪽에 읽는 값 · 한국 시간, 맨 오른쪽에 문서 JSON). 되돌리기는 `DB_AREAS` 를 한 칸씩 거꾸로(only → table → dual → off).

#### 2026-11-08 점검 — 오늘 만든 데이터도 한 건씩 (다짐 · 다짐 쿠폰 · 첫 화면 배너)

- **확인한 방법**: 운영과 같은 설정(Postgres · `DB_AREAS=all:only`)을 로컬에 띄워 화면에서 다짐을 실제로 남기고 표를 직접 읽었어요 — 다짐은 `pledges` 에 한 줄(k · id · pid · mid · nick · 응원 · 한국 시간 + 맨 오른쪽 `v`), 그 회원 문서는 `members` 한 줄, `docs` 에는 `sys` 만(같은 문서가 두 곳에 남지 않음).
- **JSON 안에만 있던 것 → 한 건씩 표 더함**: ① 다짐으로 받은 **쿠폰**은 회원 문서(`members.v`)의 `coupons` 안에만 있었어요 → `member_coupons` (받은 쿠폰 한 장 = 한 줄 · 회원 · 쿠폰 종류(`cp-pledge` = 다짐 쿠폰) · 클래스 · 금액 · 마지막 날 · 받은/쓴 시각 · 쓴 주문번호). 가입 쿠폰 · 코드 등록 · 상세에서 받은 쿠폰도 같이 보여요. ② **첫 화면 배너**는 마스터 설정 문서(`settings` 의 `meta` 줄 · 약 41KB)의 `vod.banners` 안에만 있었어요 → `banners` (배너 하나 = 한 줄 · 화면 순서 · 종류(img/art) · 제목 · 갈 곳 · 켜짐 · 노출 기간). ③ `pledges` 에 **다짐 글**(`text`) 열.
- 원본은 그대로 문서(`v`)예요 — 화면 · API 가 받는 모양은 한 글자도 안 바뀌고, 새 표는 저장할 때마다 같은 트랜잭션에서 `v` 로 다시 만들어요(상품 · 쿠폰 표와 같은 방식). 배포 빌드가 표 모양이 바뀐 것을 알아보고 `members` · `pledges` · `settings` 를 한 번 다시 만들며(문서 · 버전 · 시각 그대로) 새 표를 채워요. 표는 35개 → **37개**(모두 RLS · 공개 API 역할 막힘), `scripts/supabase.sql` 도 다시 만들었어요.
- 아직 JSON 문서로 두는 것(일부러): 마스터 설정 문서 안의 다른 설정들(카테고리 아이콘 · 홈 섹션 · 판매 영역 · 정산 비율 같은 화면 설정)과 각 표 맨 오른쪽 `v`(원본) — 기록이 아니라 ‘설정 화면 하나’라서 한 덩어리가 맞아요.

#### 2부 표 모양 — Supabase 에서 데이터가 JSON 으로만 보이던 것 (2026-11-06)

- **왜 JSON 으로 보였나 (버그 아님 · 두 가지 이유)**
  1. **운영은 아직 2부 1단계**(코드만 · 영역 스위치 꺼짐): 지금 운영 데이터는 전부 `app.docs` 표 한 곳에 문서(JSON) 그대로예요 — `k`(문서 이름 · 예: `vo:DC…` 주문) · `v`(그 문서 JSON). 두고클래스 화면 · 서버는 처음부터 데이터를 ‘문서’ 단위로 주고받게 만들어져 있고, 1부(Turso → Supabase)는 가장 안전하게 이 문서를 **모양 그대로** 옮겼어요(문서마다 해시 비교). 영역 표(orders · members …)는 1단계에서 만들어 두었지만 dual 단계 배포 전이라 비어 있어요.
  2. **2부 표의 예전 모양**: 표를 채운 뒤에도 둘째 칸이 `v`(문서 JSON 전체) · 시각이 ms 숫자(1793921740007)라, Table Editor 에서 표를 열면 JSON 부터 보였어요. → **고침**: 열 순서를 `k` → 꺼낸 값(주문번호 · 회원 · 금액 · 상태 · 시각 …) → 맨 오른쪽 `v` · `ver` · `updated` · `created` 로, 시각 칸은 **한국 시간**(Postgres `timestamp` · `2026-11-06 14:30:00`)으로.
- **`v` 칸을 남기는 이유**: 화면 · 결제 · 동기화(`/api/sync`)가 문서 단위로 움직여서, `v` 가 화면이 받는 원본(한 글자도 안 바뀜 · 되돌리기 보장)이에요. 없애려면 화면 · 서버를 다시 만들어야 해서 런칭이 몇 주 늦어져요. 사람이 읽는 값은 왼쪽 열 · 보기(`v_orders` · `v_members` · `v_students` · `v_cohorts` · `v_bills` · `v_inquiries` — 한국어 열 이름)로.
- **예전 모양 표 다시 만들기** (`areasync.rebuild` · 배포 빌드가 자동): 표마다 한 트랜잭션 — 잠그고 → 줄(k · v · ver · updated · created) 읽고 → 지우고 → 새 모양으로 만들고 → 같은 줄 다시(꺼낸 값 · 한 건씩 표는 v 에서 다시). 실패하면 그 표는 예전 그대로 · 빌드 멈춤. 다시 만든 뒤 보기 · RLS · 표 설명도 다시(`pgSetup`). 미리보기(시험용 DB 아님) · 쓰기 멈춤 중에는 찾기만. 운영 표는 지금 비어 있어 다음 배포 때 바로 새 모양.
- **시험**: 서버 시험 40번(예전 모양 표 3개 → 찾기 · 다시 만들기 · 문서 · 버전 · 시각 그대로 · 한 건씩 표 · 한국 시간 · Postgres 보기 · RLS 35) · 로컬 리허설(PGlite · 시험용 DB 역할 · only · 영역 표 18개 모두 예전 모양 → 진짜 `db-build.js` → 18개 다시 · 문서 그대로 · 보기 6개 · 2부 비교 모두 맞음).

#### DB 점검 (2026-11-07) — 지금 어디까지 옮겨졌나 · JSON 이 많아 보이는 까닭

- **옮긴 상태** (운영 배포 bc8bef8 빌드 기록 기준): ① 1부 Turso → Supabase **끝** (운영 doogo-prod · 미리보기 doogo-staging · 서울) ② 2부 B2~B6 문서 종류마다 제 표 **끝** — 운영 · 미리보기 모두 `DB_AREAS=all:only`, 영역마다 ‘맞음’ ③ 2부 B1 사진 · 첨부 → Supabase Storage **아직** — `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` 가 운영 · 미리보기 둘 다 없어요(지금은 파일 0개라 옮길 것은 없고, 키를 넣으면 앞으로 올리는 파일부터 Storage 로). `FILES_STORE=supabase` 는 2026-11-07 Vercel(운영 · 미리보기)에 넣어 뒀어요 — 키가 없으면 예전처럼 DB 에 · 빌드 기록에 한 줄.
- **Supabase 화면에서 보는 곳**: Table Editor 왼쪽 위 스키마를 **`app`** 으로(기본 `public` 은 비어 있어요). 표마다 왼쪽은 읽는 값(주문번호 · 회원 · 금액 · 상태 · 한국 시간 …), 맨 오른쪽 `v` 는 화면이 쓰는 원본 문서 JSON(일부러 남김 · 위 ‘2부 표 모양’). 사람이 보기 편한 건 보기 `v_orders` · `v_members` · `v_students` · `v_cohorts` · `v_bills` · `v_inquiries`(한국어 열 이름).
- **JSON 이 많아 보인 까닭**: ① `backups` 표 — 배포할 때마다 DB 전체를 JSON 한 덩어리(약 240KB)로 남겨 최대 40개까지 쌓였어요. 배포는 하루에도 여러 번인데 데이터는 그대로인 때가 많아 **같은 내용**이 여러 개였어요 → **고침**: 바로 앞 백업과 내용이 같으면 새로 쌓지 않고(`backup(…, { skipSame: true })`), 이미 쌓인 같은 내용 백업은 먼저 것 하나만 남겨요(`pruneSameBackups` · 배포 빌드가 자동 · 기록 `[db] 백업 표: n개 · 같은 내용 백업 m개 정리`). ② 모든 영역 표의 `v` 칸(원본 문서) ③ `docs` 에 남은 `sys` · 지운 문서 표시(v 가 빈 줄 — 다른 기기에 ‘지워짐’을 알리는 표시) ④ `oplog`(일회성 작업 기록).
- **사진 · 첨부 Storage 켜기 (남은 일 · 운영자가 키를 넣어요)**: Supabase › 각 프로젝트(doogo-staging · doogo-prod) › Project Settings › Data API 의 Project URL · API Keys 의 secret 키 → Vercel › Settings › Environment Variables 에 `SUPABASE_URL`(Plain) · `SUPABASE_SERVICE_ROLE_KEY`(**Sensitive**)를 미리보기(doogo-staging 값) · 운영(doogo-prod 값) 따로. 채팅에는 붙이지 않아요. 넣은 뒤 미리보기 배포 → 기록 `[db] Storage 버킷 class-files: 비공개 · 새로 만들었어요 · 새 파일 내용은 Storage 에` 확인 → 운영 배포(따로 여쭤봐요).
- **배포 결과 (2026-11-07)**: 미리보기(next `520c915` · 시험용 DB) 백업 35개 중 같은 내용 31개 정리 → 4개 · 운영(main `520c915`) 백업 19개 중 같은 내용 8개 정리 → 11개, ‘바뀐 데이터가 없어 새로 쌓지 않았어요’ · 문서 57개 · 2부 영역 모두 맞음 · 서버 오류 0. 지운 문서 표시(v 가 빈 줄)는 정리하지 않아요 — 버전 번호를 이어 가며 다른 기기에 ‘지워짐’을 알리는 데 쓰이고 크기도 거의 0이에요.

로컬에서 서버 모드로 띄우기 (Node 22 내장 SQLite 사용):

```bash
cd class
CLASS_SQLITE=/tmp/class.db MASTER_PASSWORD=test node scripts/dev-server.js 4400   # 마스터 아이디는 doogobiz (MASTER_ID=admin 으로 바꿀 수 있음)
# http://localhost:4400 — Vercel 과 같은 api/ 코드가 돕니다
```

### 체험 계정

서버(Vercel)에서는 로그인 화면에 체험 계정 안내가 보이지 않고, 마스터는 `doogobiz` + `MASTER_PASSWORD` 로만 들어갑니다(비밀번호는 코드에 두지 않음). 아래 체험 계정은 실제 운영 전에 마스터 · 강사센터에서 바꾸거나 지워 주세요.


| 역할 | 로그인 |
|---|---|
| 수강생 (문대표 3기, 체험 계정) | 강사 ‘문대표’ 선택 → 이수진 / 2186 — 모든 주차 · 수료증이 열려 있음 |
| 수강생 (문대표 1기 체험단) | 1기 체험단 / 1111 — 모든 과제 승인 · 수료증 발급 |
| 수강생 (문대표 2기 체험단) | 2기 체험단 / 2222 — 모든 과제 승인 · 수료증 발급 |
| 강사 (문대표) | 문원오 / 2186 |
| 코치 (문대표 · 초이 두 강의 코치) | ‘코치’ 탭 → 김하나 / 1004 → 들어갈 강의 고르기 |
| 강사 (부알남 · 예전 이름 로직메이커) | 로그인 이름은 그대로 로직메이커 / 1111 |
| 강사 (갓농부 · 예전 이름 황금농부) | 로그인 이름은 그대로 황금농부 / 3333 |
| 강사 (초이) | 초이 / 2222 |
| 마스터 | 로컬: ADMIN / ADMIN · 서버: doogobiz / `MASTER_PASSWORD` |

## 파일

| 파일 | 내용 |
|---|---|
| `data.js` | 첫 실행 기본값 — 강사 4명(문대표·부알남·갓농부·초이), 문대표 콘텐츠, 기수, 수강생, 예시 제출 기록 |
| `db.js` | 공용 데이터 계층 — 저장/불러오기(서버 모드: 문서 나누기 · 바뀐 부분 보내기 · 변경 받기), 기수 주차 계산, 일정 생성, 진행률, 세션 |
| `api/` | 서버 (Vercel 함수) — `_lib/`에 저장소(Supabase Postgres · 로컬 SQLite) · 사진 · 첨부 내용(`blob.js` · Supabase Storage 비공개 버킷) · 로그인 · 권한 · 처음 데이터 |
| `scripts/` | `db-build.js`(배포 때 데이터베이스 준비 · Storage 버킷 확인 · `FILES_MOVE` · 2부 영역 표 맞추기) · `files-move.js`(사진 · 첨부 DB ↔ Storage 옮기기 · 확인) · `areas.js`(2부 영역 표 보기 · 맞추기) · `site.js`(배포할 화면 파일만 `.site`로 모으기) · `dev-server.js`(로컬 서버 모드) |
| `icons.js` | 아이콘 (Lucide) — `<svg class="icon lucide lucide-<이름>">` (Lucide 공식 클래스 규칙) |
| `tags.js` | 분석 · 마케팅 도구 연결 — 마스터 › 첫 화면 · 사업자 정보 › 분석 · 마케팅 도구에 넣은 것만 정식 주소에서 불러와요 · 개인정보처리방침 ‘쿠키’ 항목 문구 |
| `app.js` | 수강생 센터 — 로그인·수강 신청, 기본 메뉴 17개(두고 클래스 이름), 자동검수, AI 조교, 학습 노트 · 용어 사전 · 모범 과제 · 정규교육 다시보기, 강사 미리보기. 강사를 고르기 전 첫 로그인 화면은 특정 강사 색이 아니라 두고 클래스(흰 바탕 + 여기어때 레드, 강사 프로필 사진 목록 · 입점 문의 링크)로 보이고, 강사를 고르면 그 강사의 로그인 화면으로 바뀌어요 (모양은 `home.css` 맨 아래 `.login-dc`) |
| `admin.js` | 강사센터 · 마스터 (두고클래스: VOD 클래스 · 전시 · 쿠폰 · 주문 · 정산 · 회원 DB · CRM · 환불 · 취소 관리 · 1:1 문의) |
| `vod.js` / `vod.css` | 두고클래스 스토어 — 홈 · 클래스 목록 · 상세 · 결제 · 마이페이지 · 강의 플레이어 · 쿠폰 · 포인트 · 환불(7일 · 미수강 100% 바로 취소) · 문의하기(카카오톡 상담 채널) |
| `files.js` | 영수증 · 정산 명세서 · 수료증 · 노트 PDF / CSV 내려받기 |
| `api/_lib/vodupd.js` | 최신성 업데이트 알림톡 — 산 회원을 수강 중 · 수강 끝남으로 나눠 보내기(`/api/vod-pay` `updNotify`) |
| `scripts/web-icons.js` · `manifest.webmanifest` | 웹 아이콘(탭 · 아이폰 · 안드로이드 홈 화면) 만들기 · 알려 주기 |
| `api/_lib/media.js` | 온드미디어 RS 서버 — 계정 비밀번호 해시 · 로그인 확인 · 보여 줄 모양 · 자기 정보 고치기 · 결제 준비 때 링크 RS 확인(`attach`). 테스트 `node scripts/media-test.js` |
| `api/vod-*.js` · `api/_lib/vod*.js` | 두고클래스 서버 — 가입 · 로그인(`vod-auth`) · 카카오(`vod-kakao`) · 결제 · 환불 · 무통장 · 쿠폰 받기 · 두잉고 강의실 입장(`vod-pay`, 토스페이먼츠) · 연결 상태(`vod-config`) · 문서 권한(`vodaccess.js`) · Cloudflare · Turnstile(`edge.js`). 출시 안내 · 환경 변수는 `scripts/VOD-LAUNCH.md`, 테스트는 `node scripts/vod-test.js` |
| 기수 이용료 · 매출 | 이용료 = 강사님 **1인 수강료 × 1명분**, 기수마다(수강생 수와 상관없음). PG 없이 무통장 입금 + 세금계산서. **새 기수는 마스터만 연다** — 강사 · 코치는 이미 있는 기수만 고칠 수 있고 새 기수 추가 · 기수 삭제는 서버가 되돌려요(`access.js` keepCohortSet). 흐름: 강사센터 → 운영 → **다음 기수 신청**(기수 · 1주차 시작 예정일 · 1인 수강료 · 담당자 · 연락처 · 세금계산서 이메일 · 상호/사업자번호(선택) · 남길 말) → 마스터 왼쪽 메뉴 숫자 · 대시보드 알림 · 알림 토스트 → 마스터 → 운영 → **기수 신청 · 매출**에서 전화 → 입금 확인(입금일 · 입금자) → 세금계산서 발행(발행일 · 승인번호) → **기수 열기**(지난 기수의 강의 요일 · 시간 · 커리큘럼을 이어받아 `cohorts:<강사>`에 추가, 신청과 연결) → 그다음은 강사가 ‘기수 관리’에서 자유롭게 고치고 1기 · 2기 · 3기 수강생을 기수별로 관리. 강사는 처리 전(입금 · 계산서 · 기수 오픈 전) 신청만 고치거나 취소할 수 있고, 금액 · 입금 · 계산서 · 기수 연결 · 마스터 메모는 마스터만(서버 `fixBill`). 마스터 화면 탭: 처리할 일(단계 카드) · **달력**(기수 시작 · 시작 예정 · 신청 · 입금 · 계산서) · **매출표**(월별 막대 · 월/연 합계 · 계산서 발행 현황 · 강사별 · 연도별, 매출 = 입금일 기준 공급가액) · 전체 내역(강사 · 상태 필터, 계산서 미발행) · **입금 계좌 · 설정**(은행 · 계좌 · 예금주 · 부가세 포함(기본)/별도/없음 · 강사 안내 문구, `meta.billing` — 방문자 · 수강생에게는 안 보임). 부가세 포함이면 1인 수강료가 그대로 입금액이고, 매출(공급가액)은 그 금액 ÷ 1.1. CSV 내려받기 · 직접 기록. **새 강사 플랫폼** 만들 때 1기 이용료(1인 수강료 · 연락처 · 이메일 · 입금/계산서 여부)를 함께 기록하고, 입점 문의 카드의 ‘플랫폼 만들기’로 문의 내용을 채워 시작할 수 있어요. 강사 대시보드에는 진행 중인 신청, 또는 마지막 기수가 3주 안에 끝나면 다음 기수 신청 안내가 보여요 |
| `home.js` / `home.css` | 두잉고 — 강사님을 위한 세일즈 화면 (주소 `https://www.doogoclass.com/doinggo` · `#/doinggo` — 예전 `#/about` 도 여기로 · `#/partner` 는 입점 문의 팝업. 대표 주소 `/` 는 두고클래스 스토어). 두고 클래스는 강사님께 플랫폼 이용료를 받고 수강생은 무료, 이용료는 수강생 수와 상관없이 같아요(금액은 상담 때 안내라 화면에 숫자를 적지 않음). 강사님이 받는 세 가지: ① 강의 소개 랜딩페이지(`#/p/…`) ② 무료강의 전자책(`#/free/…`) ③ 수강생 케어 커리큘럼 · 튜토리얼 시스템. 순서(PC에서 빈 곳 없이 꽉 차게): 첫 화면(위 머리띠 오른쪽은 ‘강사센터’ 글자 + 빨간 ‘수강생 로그인’ 버튼 — 입점 문의는 머리띠에서 뺌. 큰 버튼은 빨간 ‘수강생 로그인’ + ‘3가지 기능 보기’, 아래 “강사님이신가요?” 카드(악수 아이콘 · 흰 바탕 빨간 글자 ‘입점 문의’, 카드 전체를 눌러도 팝업). 맨 아래 마지막 안내는 ‘입점 문의하기’ 버튼 하나) → 기수가 늘수록 버거운 운영 → **한 기수 운영 흐름 8단계**(모집 → 무료 강의 → 신청 · 승인 → 주차별 학습 → 과제 · 피드백 → 수료 → 수료 후 관리 → 다음 기수 — PC · 태블릿 4칸 × 2줄, 휴대폰 2칸 × 4줄, 번호는 26px 아이콘 색) → 세 가지(실제 화면 + 기능마다 6개 세부) → **지금 방식(단톡방 · 드라이브 · 노션)과 비교표 8줄** → 수강생이 받는 강의실(8개 탭 + 6개 기능) → 강사센터 세 화면 + 기능 8개 + **직접 고치는 메뉴 23개(운영 7 · 수강생 화면 13 · 홍보 3)** → 이용료 구조(강사님 정액 · 수강생 0원 · 인원 무관) + **기수 단위 운영 4단계**(1기 입점 → 다음 기수 신청 → 입금 · 세금계산서 → 기수 오픈) → 기수가 쌓일수록 강해지는 구조 → 강사진(프로필 사진 카드) → 입점 순서 5단계 → 자주 묻는 질문 10개(PC는 두 줄) → 마지막 안내(포인트 3개). **흰 바탕 + 아주 옅은 빨강**: 구역 · 패널(세 가지 기능 카드 · 수강생 화면 판 · 기수 운영 · 고객센터 상자) · 마지막 안내는 거의 흰색(#FFFEFE · #FFFCFC)에 빨강 기운만 아주 살짝, 구역은 옅은 구분선으로 나눔(빨강은 제목 일부 · 버튼만). 수강생 첫 로그인 · 강사 로그인 왼쪽도 같은 정도로 옅게. **아이콘은 여러 색** — 카드 순서대로 빨강 · 파랑 · 초록 · 보라 · 주황 · 분홍 파스텔(`--tone` / `--tone-bg`), 누르거나 마우스를 올려도 빨강으로 바뀌지 않음(올리면 카드만 살짝 뜸, 터치 화면은 반응 없음). **비교표**: 줄마다 화면에 들어오면 ‘지금 방식’ 글자에 빨간 줄이 왼쪽→오른쪽으로 그어지고, 이어서 두고 쪽 빨간 동그라미 체크가 톡 튀어나오며 칸이 한 번 밝아짐. 강사진 카드는 ‘N주 과정’만(과제 수는 뺌), 사진은 **긱스쿨 강사진처럼 큰 브랜드 모양 위에 누끼 사진** — 흰 바탕 액자 + 아주 큰 빨간 3D doogo 심볼(`DSYM_DEFS` 의 `#hm-dsym` 벡터, 뒤로 6겹 = 입체 두께, 카드마다 다른 부분이 보이게 크기 · 위치를 바꿈) 위에, 액자 위로 머리가 살짝 튀어나오는 누끼 사진(문대표 `moon-profile.webp` · 부알남 김신용 대표 `logic-profile.webp` · 갓농부(예전 이름 황금농부 — 강사님도 바뀌어 사진을 새 강사님으로 교체, 강의 분야 ‘귤 단 하나 팔아 월매출 10억’) `farmer-profile.webp` — 모두 배경을 뺀 800×1000(4:5), 머리 위 5% 여백 · 허리 위 상반신까지 같은 구도. 사진이 없으면 흰 실루엣), 이름 옆에 강사 SNS 이름표(유튜브 빨간 마크 + ‘강사 유튜브’ ↗ · 인스타그램 · 카카오톡 채널, 넣은 것만), 아래는 ‘강의 소개’ · ‘무료 강의’ 두 칸 버튼 + 한 줄 전체 ‘수강생 로그인’ 버튼(카드끼리 버튼 높이가 맞게). **색은 스낵클(snackle.classhub.ai) 레드** — 첫 화면 · 입점 문의 팝업만: `#FF0037`(누르면 `#D60035`, 밝은 `#FF6683`, 옅은 `#FFF0F4` · `#FFE5EB` · `#FFCCD7`, 3D 심볼 그림자 쪽은 같은 계열의 진한 빨강) + 글자 검정 `#121418` + 무채색 Neutral(`#FAFAFA` · `#F5F5F5` · `#E6E6E6` · `#DCDCDC` · `#999999` · `#707070` · `#474747`). 수강생 첫 로그인 화면 · 강사센터 · 공용 로고(.hm-lock)는 예전 여기어때 레드 `#F94239` 그대로. 화면 녹화 영상은 실제 수강생 화면 · 강사센터를 찍은 것이라 예전 색 그대로, 보조색은 시안 `#006CE0` · 그린 `#01A484` 만, 그림자는 역할별 4단계(평평 · 머리띠 `0 4px 6px rgba(0,0,0,.04)` · 떠 있는 카드 `0 2px 16px rgba(0,0,0,.08)` · 시트), 모서리 8 · 12 · 16 · 20px. **글꼴은 스낵클과 똑같이 Pretendard 하나**(`home.css` 의 `--hm-font` = `"Pretendard Variable", Pretendard, -apple-system, …` — 영문 · 숫자도 Pretendard, `assets/fonts/pretendard.css`), 자간도 스낵클처럼 본문 -0.035em(16px 에서 -0.56px) · 첫 제목 -0.05em · 구역 제목 -0.0375em, 첫 제목 54px/700 · 구역 제목 32px/700 · 카드 제목 17~20px/700 · 본문 14~17px · 버튼 15px/600. 휴대폰 · 태블릿(한 줄 화면)에서 세 가지 기능 카드는 설명 → 실제 화면 영상 → 세부 기능 6개 순서. **세 가지 기능 카드**: 위 번호(01 · 02 · 03) 옆에 16px 이름표(모집 · 무료 강의 · 수강생 케어). 번호는 60px(휴대폰 46px) **두께 있는 입체 숫자**(오른쪽 아래로 6겹 + 그림자). 휴대폰 화면은 **입체 무대**(`.hm-3d`) 위에 — 뒤에 아주 큰 입체 doogo 심볼(7겹, 각 3px 깊이) · 휴대폰 두께 · 빛 반사 · 바닥 그림자 · 앞에 떠 있는 알림 카드 2개(01 수강 신청 1건 · 4기 모집 38/50명, 02 선물 전자책 · 무료 강의 카운트다운(1초마다 줄어듦), 03 자동 검수 통과 · 진행률 75%)가 서로 다른 깊이에 있어, **평소에는 언제나 정면**(기본 각도 0 — 스크롤하면 위아래로 살짝 뜨고 빛 반사만 지나감, `--sp` · 클로드 아티팩트처럼 글 길이만큼 늘어난 틀 안에서는 보이는 비율로 계산). **끌어서 돌려 보기**: 마우스로 끌거나 손가락으로 좌우로 밀 때만 정면 기준 앞면이 보이는 범위(좌우 ±35° · 위아래 ±15°, `--gy` · `--gx`) 안에서 돌아가고, 놓으면 살짝 튕기며 정면으로 — 휴대폰에서 세로로 밀면 원래대로 화면이 스크롤(`touch-action: pan-y`), 끈 뒤의 클릭은 무시, 캡션 옆 ‘끌어서 돌려 보기’ 안내(`--mx` · `--my`, `deviceorientation` — 권한을 묻지 않는 안드로이드 등만, 몇 초 지나면 가운데로 돌아옴). 알림 카드는 천천히 위아래로 떠다니고, 이 입체 움직임은 기기의 ‘애니메이션 줄이기’가 켜져 있어도 느리게 그대로. 구역 위아래 여백은 72px(태블릿 60 · 휴대폰 52), 첫 화면은 순수 흰 바탕(빨강 번짐 없음), 이용료 칸의 금액 안내 문구는 뺐어요. 첫 로그인 강사 고르기 화면(`.login-dc`) · 강사센터 · 코치 · 마스터도 같은 레드 · 글꼴. **첫 화면 로고는 스낵클 느낌의 글자 로고**(`doogoClassWord()` in `icons.js`, 모양은 `home.css` `.hm-word`): 굵게 기울인 **DOOGO CLASS**(Lilita One — OFL 무료 글꼴 — 글자 모양을 12° 기울이고 자간을 좁힘) + D · G · S 위 모서리에 한입 베어 문 자국(작은 원 4개 + 큰 원 하나를 빼서), 스낵클 레드 한 색, 그림 하나(path)라 어느 크기에서도 선명. 첫 화면 머리띠(PC 26px · 휴대폰 20px 높이) · 바닥 · 비교표 · 입점 문의 팝업 · 강의 둘러보기(`#/p`) 머리띠 · 무료강의 준비 중 화면에 써요. 파일은 `assets/brand/doogo-class-word.svg` · `.png`(가로 1200px, 투명 바탕). **로그인 · 강사센터 로고도 같은 DOOGO CLASS 글자 로고**(`doogoClassLock()` in `icons.js`, 모양은 `home.css` `.hm-lock` — 예전 doogo 그림 + 빨간 CLASS 배지는 없앰): 수강생 첫 로그인(왼쪽 위 · 카드) · 강사별 수강생 로그인 카드 · 강사 로그인(왼쪽 위 · 카드) · 강사센터 · 코치센터 · 마스터 머리띠 · 첫 로딩 화면(`assets/brand/doogo-class-word.svg`)이 모두 같은 로고, 색은 어디서나 스낵클 레드 `#FF0037`. 크기는 예전처럼 `--lh` 하나로(글자 높이 = `--lh` × 0.72 — 예전 로고와 가로 길이가 거의 같아 자리 그대로). 검색용 구조화 데이터(Organization logo)도 `doogo-class-word.png`. `favicon.png` · ‘Powered by doogo’ · 강사별 로고 마크는 그대로. 위 막대는 흰 바탕 그대로, 내려가면 머리띠 그림자가 생기고 아래 빨간 줄이 읽은 만큼 차올라요. 바닥(흰 바탕)은 소개 · 바로가기 3단(두고 클래스 · 바로가기 · 고객지원) + 문의 상자(전화가 있으면 고객센터 번호, 없으면 **사업제휴 · 입점 문의 이메일**을 크게 + 운영 시간(첫 마디 굵게 · 점심 · 휴무는 작게)) + **사업자 정보 두 줄**(① 상호(굵게) · 대표 · 사업자등록번호(사업자정보확인) · 통신판매업신고 ② 주소 · 우편번호 · 고객센터 · 사업제휴 문의 · 개인정보 보호책임자 · 호스팅) + 맨 아래 안내 문구(통신판매중개자) + 이용약관 · 개인정보처리방침 · 오픈소스 라이선스(주소를 넣기 전에는 `legal.js` 의 두고클래스(www.doogoclass.com) 정식 문서를 팝업으로 — 수강생 로그인 화면 팝업도 같은 문서, "## " 소제목 · "- " 목록 형식)로, 마스터 → 운영 → 첫 화면 · 사업자 정보에서 고쳐요(채운 칸만 보임, `meta.site`). 기본값(`db.js` `SITE_DEFAULT`)은 (주)두고홀딩스 · 대표 문원오 · 726-87-03167 · 제 2024-세종아름-0878 호 · 세종특별자치시 갈매로 353 에비뉴힐 5층 5023호(30121) · doogobiz@gmail.com · 평일 오전 10시 ~ 오후 6시(점심 1~2시 · 주말 · 공휴일 제외), 저장된 칸이 비어 있으면 기본값이 보여요(DB는 건드리지 않음). 두고 그룹사 칸은 바닥에서 뺐어요(예전에 저장한 값은 그대로 둠). 휴대폰(검정 노치 없이 화면만) · 브라우저 틀 안은 **실제 화면을 녹화한 영상**(마우스 커서 · 클릭 효과, 이름은 OOO, 강사센터는 예시 수강생 김OO…, 수강생 화면 · 강의 페이지는 녹화할 때만 첫 화면과 같은 ‘레드’ 색(흰 바탕 + 빨강 포인트)으로 — 실제 강사 색은 그대로): 첫 화면 `v-admin` · `v-home`, 세 가지 `v-lp` · `v-free` · `v-care`, 수강생 강의실 `v-student`(8개 장 — 탭을 누르면 그 장면으로, 영상이 넘어가면 탭도 따라감), 강사센터 `v-admin`(3개 장). `assets/home/v-*.mp4`(H.264) · `v-*.webm`(VP9, mp4를 못 트는 브라우저용) · `v-*.webp`(첫 장면 사진). 처음엔 사진만 보이고, 화면 근처(400px)에 오면 미리 받아 두고 **영상이 절반 넘게 보일 때만** 소리 없이 반복 재생 · 거의 안 보이면 멈춤(아래에 있는 영상은 내려가서 볼 때 시작). 휴대폰에서는 재생 버튼을 감추고(멈춰 둔 영상에만 보임), PC는 마우스를 올리면 오른쪽 아래 버튼으로 멈춤/재생. 다시 보면 멈췄던 곳부터 이어서 재생. 휴대폰의 ‘애니메이션 줄이기’ · 절전 모드여도 멈춘 채로 두지 않고 저절로 재생(소리 없는 화면 녹화). **영상 자동 재생을 막는 앱 안 브라우저**(일부 안드로이드 웹뷰 · 절전 모드 — `play()` 가 NotAllowedError 이거나 받아 둔 장면이 있는데 3초 넘게 멈춰 있으면)에서는 같은 녹화를 **움직이는 그림 `v-*.anim.webp`**(ffmpeg libwebp_anim, 휴대폰 영상 400px · 10fps, 강사센터 720px · 8fps, 0.6~1.3MB)으로 바꿔 보여 줘요. 영상을 다시 찍으면 anim.webp 도 같이 다시 만들기. 화면이 바뀌어 다시 찍을 때는 `scripts/demo-videos/`(Playwright + ffmpeg, 사용법은 lib.js 맨 위). 메뉴 · ‘3가지 기능 보기’ 버튼은 `scrollIntoView` 로 내려가서 클로드 아티팩트처럼 다른 화면 안에 들어가 있어도 움직여요. **대표 주소는 https://www.doogoclass.com** (doogoclass.com 은 www 로 308 이동, doogo-class.vercel.app 도 그대로 열림). **검색 · 공유(SEO)**: `index.html` 머리에 제목 “두고클래스 | 강사를 위한 올인원 강의 운영 플랫폼” · 설명(강의 개설부터 수강생 관리, 출석·과제, 공지, 자료실, 운영 관리까지 …) · 공유 이미지 `assets/home/og.jpg`(대표님이 준 디자인 이미지를 1200×630으로, 화면 캡처로 다시 만들지 않기 — 바꾸면 `?v=` 숫자도 바꿔야 카카오톡 · 페이스북이 새로 가져감) · canonical · og/twitter 태그 · 구조화 데이터(WebSite · Organization JSON-LD), `robots.txt`(/api 제외) · `sitemap.xml`. 첫 화면 탭 제목(`home.js` `document.title`)도 같은 제목. **입점 문의**: 위 막대 · 첫 화면 · 세 가지 · 이용료 · 강사진 · 입점 순서 · FAQ · 마지막 안내 · 바닥의 버튼(또는 `#/partner`)으로 팝업이 열리고, 서버에서는 `inq:<id>` 문서로 저장(마스터만 읽기 · 같은 IP는 연속 6건까지), 마스터 → 지원 → 강사 입점 문의에서 상태 · 메모 · 삭제 |
| `landing.js` / `landing.css` | 강사 소개 페이지 · 무료강의 페이지 (공개) |
| `main.js` | 주소에 따라 소개(home) · 강사센터(admin) · 강사 페이지(landing) · 수강생 센터(app) 전환 |
| `styles.css` / `admin.css` | 수강생(Wise 구조 + 강사별 색) / 강사·코치·마스터(여기어때 YDS: 레드 #F94239 · 무채색 · 둥근 사각 버튼 8~12px · 자간 0, 흰 바탕에 옅은 빨강 파스텔 — 본문 위쪽 그라데이션 · 따뜻한 구분선 · 숫자 카드마다 다른 파스텔 · 강사 공지 띠도 파스텔) 디자인. 수강생 첫 로그인 강사 고르기 화면 왼쪽도 같은 파스텔, 글자 아바타는 여러 색. 기본 글꼴은 모두 `--font`(Inter + Pretendard, 문대표 수강생 화면과 같은 글꼴) |

## 운영 규칙

- **기수**: 1주차 시작일만 정하면 `n주차 공개 = 시작일 + 7×(n-1)`, `과제 마감 = 공개 + 6일`로 자동 계산됩니다. 기수마다 커리큘럼(주차 수)과 강의 요일·시간을 따로 정할 수 있습니다.
- **수강생 상태**: 승인 대기 → 수강 중(승인) / 거절, 수강 중 → 탈퇴. 승인된 수강생만 로그인됩니다. 탈퇴·거절은 기록이 남아 복구할 수 있습니다.
- **수강 신청**: 수강생 로그인 화면의 ‘수강 신청하기’ → 강사가 ‘신청 받기’를 켠 기수 중에서 고릅니다.
- **과제**: 제출 즉시 자동검수(사진·링크·글자 수·필수 단어). 강사가 승인/보완 요청하면 그 결과가 최종입니다. 필수 과제를 모두 통과하면 수료증이 열립니다.
- **강의 일정**: ‘강의 오픈’과 ‘과제 마감’은 자동, 라이브 Q&A·공지·챌린지·행사는 강사가 추가합니다. ‘모든 기수 반복(주차·요일)’ 또는 ‘특정 기수 하루’로 정합니다.
- **질문 · 요청 (예전 Q&A)**: ‘FAQ 검색’ 탭의 자주 묻는 질문은 분류별로 보이고, 강사센터에서 ‘한꺼번에 붙여넣기’(`[분류]` / `Q.` / `A.` 형식)로 한 번에 등록할 수 있습니다. ‘1:1 요청’(예전 요청사항)은 프로그램 오류·불편 신고 게시판으로, 모두 비공개(작성자·강사만 열람)이며 스크린샷을 3장까지 첨부합니다. 강사가 ‘요청사항 답변’에서 답하면 수강생 상세 화면에 바로 보입니다.
- **과제 일괄 검수**: 과제 검수 화면에서 체크박스(전체 선택 포함)로 여러 과제를 골라 한 번에 승인하거나 보완 요청할 수 있습니다.
- **자료실 영상 팝업**: VOD·시니어 기초 가이드를 누르면 팝업으로 영상·본문·첨부 자료(교습지·엑셀 등)가 열립니다. 강사센터에서 본문과 첨부(파일 2MB까지 또는 링크)를 수정합니다.
- **콘텐츠**: 수강생 메뉴와 같은 이름으로 강사센터 ‘수강생 화면 콘텐츠’에서 모두 고칠 수 있습니다. 유튜브는 주소를 붙여 넣으면 됩니다.
- **미리보기**: 강사센터 ‘수강생 화면 보기’ → 선택한 기수 기준의 수강생 화면. 미리보기 제출 기록은 실제 수강생과 분리됩니다.
- **강사별 메뉴 구성(마스터)**: ‘메뉴 · 색상 설정’에서 강사마다 수강생 메뉴를 ＋/−로 더하고 빼고, 이름·순서를 바꾸고, 자료실 4개 분류를 켜고 끕니다. ‘새 메뉴 만들기’(자유 페이지, 강사센터 ‘추가 메뉴’에서 내용 작성)와 ‘외부 링크 메뉴’를 더할 수 있습니다. 메뉴를 빼도 내용은 지워지지 않습니다.
- **수강생 화면 색상**: 강사(기본 정보 · 색상) 또는 마스터가 8가지 색 또는 디자인 세트(레드 — 흰 바탕 + 여기어때 레드 포인트 · 바이낸스 · 에어테이블) 중에 고르면 수강생 로그인·학습 화면 전체가 그 색으로 바뀝니다. 강사센터 · 마스터는 여기어때 레드로 고정입니다.
- **마스터 추가 메뉴**: 플랫폼 현황(강사별 진행률·검수 밀림·1:1 문의), 강의실 1:1 문의 내역(예전 이름 ‘오류 신고 모아보기’ · 모든 강사 강의실의 수강생 1:1 문의 · 제목 아래 강의 제목 · 기수 · 마스터가 직접 답변), 강사 공지(강사센터 대시보드 맨 위), 데이터 관리(백업 복사·복원·초기화).
- **플랫폼 분양**: 마스터에서 ‘새 강사 플랫폼’을 만들면 기본 메뉴·예시 커리큘럼·1기가 들어간 상태로 시작합니다. ‘강사센터 접속’으로 대신 관리할 수 있습니다.

- **강사 소개 페이지** (`#/p/<강사>`, 예전 이름 ‘강의 소개 페이지’ · 두잉고 홈 강사 카드의 ‘강사 소개’ 버튼): 어떤 강사가 어떤 강의를 하는지 궁금하게 만드는 공개 페이지. 순서: 첫 화면(헤드라인 + 신청하기 + ‘강사 영상 보기’ + 모집 기수 D-day, 오른쪽은 강사 사진 판과 이름 카드) → **강사 영상**(유튜브 — 강사센터에 넣은 ‘강사 소개 영상’, 없으면 무료강의 페이지 영상 중 하나 · 누르면 그 자리에서 재생 · 유튜브 채널 버튼) → 강사 소개 → 숫자(강사가 넣은 것만) → 배우는 것 · 추천 대상 → 수강생 플랫폼 → 후기 → FAQ → 마지막 안내. **커리큘럼 · 수강 안내(실전 클래스 카드 · 수업 캘린더) · 첫 화면 학습 화면 모형(진행률 68%)은 없앴어요**(저장돼 있어도 안 보여요). **신청하기 링크는 하나**(강사센터 › 강사 소개 페이지 › ‘신청하기 링크’, `landing.applyUrl`): 위 막대 · 첫 화면 · 마지막 안내 · 휴대폰 아래 막대의 ‘신청하기’가 모두 이 주소를 **새 창**으로 열어요(예전 팝업 신청 창은 없앰). 비어 있으면 예전에 버튼마다 넣은 주소 → 카카오톡 문의 주소, 그것도 없으면 버튼을 숨겨요. 문대표는 `https://m.site.naver.com/2iZFQ`(일회성 작업 `2026-10-31-moon-apply-link`, 마지막 안내 ‘5주 뒤’ → ‘4주 뒤’도 같이). **뉴질랜드 테마(문대표)**: ‘Kia ora! 뉴질랜드에서 인사드려요’ 국기 배지, 남색 사진 판에 은고사리(`assets/brand/nz-fern-real.svg`) · 남십자성(`nz-stars.svg`), 이름 카드의 ‘Aotearoa · New Zealand’ 국기 이름표, 첫 화면 바로 아래 **‘왜 뉴질랜드 건강식품일까요?’** 남색 띠(청정 원료 · MPI 식품 안전 기준 · 마누카꿀 · 프로폴리스 · 초록입홍합 · 초유 · 현지 직접 소싱). 칸 켜고 끄기 · 순서 · 글 · 사진은 강사센터에서. ‘공개하기’를 끄면 강사 · 마스터만 볼 수 있습니다.
- **새 강사 플랫폼 = 문대표 구성 복사**: 마스터가 새 플랫폼을 만들 때 ‘문대표 플랫폼 그대로 시작’을 고르면 메뉴·5주 커리큘럼·과제·FAQ·서류 가이드·자료실 틀이 복사됩니다(이름은 새 강사로, 문대표 영상·첨부는 비움).
- **강사 메뉴 구성**: 강사도 강사센터 ‘메뉴 구성’에서 자기 수강생 메뉴를 더하고 빼고, 이름·순서를 바꾸고, 페이지·링크 메뉴를 만들 수 있습니다(마스터의 ‘메뉴 · 색상 설정’과 같은 화면).
- **수강생 편의 기능**: 홈 ‘시작 가이드’ 체크리스트(강사센터 ‘시작 가이드’), 일정·주차 강의의 ‘입장하기’ 링크(줌 등), 안 읽은 공지 숫자·NEW 표시, 강의별 자료 첨부와 ‘내 메모’, 카카오톡 문의 버튼.

- **성장 레벨**: 수강생 아이콘(상단·홈)이 주차가 지날 때마다 씨앗 → 풀잎 → 가지 → 나무 → 숲으로 바뀝니다. 마지막 단계는 늘 숲이라 4주 강의는 나무 없이 씨앗·풀잎·가지·숲 4단계입니다. 홈에 단계 표시와 다음 단계까지 남은 날이 보이고, 레벨이 오르면 다음 접속 때 축하 알림이 뜹니다.

- **기수별 커리큘럼 · 강의 요일**: 강사센터 ‘커리큘럼’에서 커리큘럼을 여러 개 만들 수 있습니다(기존 것을 복사해서 고치거나 빈 주차로 시작). ‘기수 관리’에서 기수마다 커리큘럼, 매주 강의 요일·시간, 입장 링크를 고르면 그 기수의 기간(주차 수)·강의 일정·과제 마감·성장 레벨·진행률·수료 조건이 모두 그 커리큘럼 기준으로 바뀝니다. 예: 1·2기 5주 기본 과정(매주 목 20:00), 4기 4주 압축 과정(매주 토 12:00). 쓰는 기수가 있는 커리큘럼은 지울 수 없습니다.
- **커리큘럼 주차 카드**: 수강생 커리큘럼은 주차마다 강의일 · 제목 · 부제, ‘과제 보러 가기’, 핵심 목표, 강의 내용(2칸 점 목록), 과제 제출 기간, 필수 · 도전 · 마인드 과제 목록을 한 장에 보여 줍니다. 아직 안 열린 주차는 ‘아직 열리지 않은 주차입니다 · M/D부터 공개’만 보입니다. 강의 영상은 있으면 카드 아래 ‘강의 영상’으로 덧붙고, 누르면 기존 강의 화면(영상 · 메모 · 시청 완료)으로 갑니다. 강사센터 주차 수정에서 부제 · 핵심 목표 · 강의 내용을, 과제 수정에서 과제 종류(필수 · 도전 · 마인드)를 고릅니다. 수료 조건은 필수 과제만입니다.
- **공지 사진 · 영상 · 본문 서식**: 공지는 글과 사진 여러 장(자동으로 줄여 저장), 유튜브 영상(선택)을 넣을 수 있습니다. 본문에 `[사진1]`을 적으면 그 자리에 사진이 들어가고 나머지는 글 아래에 순서대로 붙습니다. 공지 · 자료실 영상 본문 · 강의 설명 · 추가 메뉴 본문은 `## 소제목`, `- 목록`, `1. 번호`, `**굵게**`, `> 강조 상자`, `---` 구분선을 지원하고 주소는 자동 링크가 됩니다(편집창 위 서식 버튼으로 넣을 수 있음).
- **강의 자료함 (예전 유료강의 자료실)**: 다른 메뉴에서 자료함으로 들어올 때마다 ‘이용 안내’ 팝업이 뜨고 ‘확인했습니다’를 눌러야 자료가 보입니다(문구는 강사센터 자료실에서 수정). 자료실 화면에는 열람자 이름 · 기수 · 시각이 옅게 깔립니다. 이커머스 실전 VOD · 시니어 기초 가이드는 썸네일 카드 목록 → 게시판형 상세 페이지(유튜브 선택 + 글 + 사진 `[사진N]` + 첨부 자료, 이전/다음)로 열립니다.
- **응원 영상 (예전 동기부여)**: 위 큰 플레이어 + 아래 ‘영상 1, 2, 3…’ 썸네일. 썸네일을 누르면 위 플레이어에서 바로 재생됩니다.
- **성장 단계 (과제 성취 기준)**: 씨앗 → 풀잎 → 가지 → 나무 → 숲. 전체 과제 완료율 25% · 50% · 75%마다 한 단계씩 오르고, 필수 과제를 모두 통과(수료 조건)하면 ‘숲’입니다(4주 과정은 나무 없이 4단계). 수강생 홈에는 ‘다음 단계까지 과제 N개’가, 강사센터 대시보드에는 단계별 인원·이름, 수강생 관리·진행 현황 표·수강생 상세에는 단계가, 마스터 대시보드에는 강사별 단계 분포와 잘하고 있는 학생이 보입니다.
- **수강생 홈(내 강의실)**: 시간대별 인사 → 오늘의 응원 영상 → 성장 단계 → 이번 주 / 다음 주 카드(다음 주는 ‘M/D부터 과제 제출이 공개됩니다’, 주차 시작일에 자동으로 열림) → 과제 전체 진행률(필수 · 도전 · 마인드를 누르면 그 종류만 모아 보기 `#/missions?kind=`) + 다가오는 일정 → 시작 가이드 → 이어서 할 과제 → 공지.
- **시작 가이드**: 홈 맨 위. 1주차 항목은 처음 한 번(온보딩), ‘보이는 주차’를 정한 항목은 그 주차가 열리면 ‘N주차 시작 가이드’로 다시 뜹니다. ‘바로가기’를 누르면 자동 체크되고, 모두 체크하면 ‘완료’ 버튼이 나옵니다. ‘완료’를 누른 가이드는 다시 뜨지 않습니다(새로고침·재로그인 후에도).
- **빠른 이동 (예전 자주 찾는 페이지)**: 홈 클래스 소식 아래 카드. 윗줄은 플랫폼 안 메뉴(기본 색), 아랫줄은 외부 링크(흰 카드 + 브랜드 색 아이콘: 유튜브 · 네이버 카페 · 두고커넥트 · 두고푸드). 강사센터 ‘시작 가이드 · 자주 찾는 페이지’에서 이름 · 설명 · 주소(수강생 화면 또는 외부 링크) · 아이콘을 정합니다. 꺼진 메뉴나 주소가 빈 카드는 숨겨집니다.
- **주차 과제 화면**: ‘이 주차 과제 양식’(엑셀에서 열리는 CSV 등, 과제 수정에서 첨부) 내려받기, 과제 유형(전체 · 필수 · 도전 · 마인드)과 진행 상태(전체 · 미제출 · 보완 필요 · 체크 완료) 탭, 과제 카드(종류 · D-day · 마감 · 제출 방식 · 양식 다운로드 · 과제 제출). 1주차에는 서류 준비 가이드 바로가기가 붙습니다.
- **수업 캘린더**: 칸 안에 점 대신 **글씨 표시** (`DB.calChip` — 예전 화면 · React 같이) — 휴대폰은 짧게(‘1주차’ · ‘1주 마감’ · ‘1주 녹화’ · ‘챌린지 2’ · ‘초청’ · ‘Q&A’), PC는 길게(‘1주차 오프라인 강의’ · ‘1주차 과제 마감’ · **‘1주차 강의 녹화본 업로드’**, 두 줄까지 · 마우스를 올리면 전체). **강사가 추가한 일정은 종류 대신 일정 이름**(‘19:00 챌린지 2회차’ · ‘19:00 OO 특별강의 - 쿠팡’ · ‘20:00 수료식 · 성과 발표’ — 이름이 없으면 종류 이름, 휴대폰은 종류 + 이름 속 ‘N회차’ 숫자) (2026-11-04). 강의 날은 칸을 통째로 칠하지 않고 옅은 강사 색 칸 + 진한 ‘N주차’ 표시, 오늘은 검은 동그라미 숫자, 토요일 파랑 · 일요일 빨강, 칸 높이는 내용만큼(예전처럼 길쭉하게 늘어나지 않아요). 한 칸에 3개까지, 넘치면 ‘+N’. 아래에 고른 날 일정(‘커리큘럼 보기’ · ‘과제 보기’ 버튼) → **‘N월 일정 한눈에’** 날짜순 목록(지난 날은 흐리게). 색: 강의 = 강사 색(뉴질랜드는 남색) · **온라인 강의도 강의와 같은 색 · 강의 날 표시** · 녹화본 보라 · 과제 마감 빨강 · Q&A 주황 · 챌린지 초록 · 보너스 금색 · **초청강사 하늘색** · 행사 검정 · 오프라인 청록 · 공지 회색. 일정 종류: 무료 강의 · 오프라인 강의 · **온라인 강의** · 챌린지 · 라이브 Q&A · 보너스 강의 · **초청강사**(다른 강사님 특강 · 행사 바로 위) · 행사 · 공지. 문대표는 강의 녹화본 업로드가 **오프라인 강의(촬영) 이틀 뒤** 자동(`brand.cal.replayAfter: 2` — 운영은 일회성 작업 `2026-11-04-moon-cal-v2` 가 1 → 2 · 12/15 5주차 보너스 강의 → 5주차 온라인 강의 · 특강(행사) → 초청강사).
- **휴대폰 메뉴**: 휴대폰(720px 이하)은 위 막대가 58px 이라 `--header-h` 도 58px 로 맞췄어요 — 예전에는 메뉴 · 어두운 막이 68px 아래에서 시작해 그 사이 10px 로 시계 줄이 비쳐 보였어요. 수강생 · 강사 · 코치 · 마스터 · 파트너 모두 휴대폰 · 태블릿에서 위 막대와 메뉴가 딱 붙는지 재 봤어요.

- **무료강의 페이지**: doogo.site와 같은 화면(강의 일정·카운트다운, YouTube 영상 3개 넘겨보기, 질문 링크, 공개일에 자동으로 열리는 선물 전자책, 카카오톡 오픈채팅, 강사 소개, 진행 예정 강의 썸네일·신청 링크, 자주 묻는 질문, 신청하기)을 강사센터 ‘무료강의 페이지’에서 켜고 끄고 순서를 바꾸며 고칩니다. 스타일은 doogo.site 원본 CSS를 `.dg` 범위로 가져왔습니다. 질문 링크를 비우면 페이지에서 질문을 받아 같은 화면 아래에 모읍니다. 아직 무료강의 페이지를 만들지 않은 강사는 문대표 페이지와 같은 구성(선물 전자책 3권 · 질문 · 진행 예정 강의, 강사 색 · 이름)으로 공개되고, 썸네일이 없으면 강의 날짜 · 제목 · 강사 이름으로 포스터를 자동으로 그립니다. 강사센터 ‘무료강의 페이지’에서 한 번 저장하면 그 강사 것으로 고정됩니다.
- **코치 계정**: 강사가 강사센터 ‘코치 관리’에서 코치를 만들고(이름 + 전화번호 뒷자리 = 로그인 정보, 담당 업무 메모, 사용 중 / 중지) 볼 수 있는 메뉴를 고릅니다(운영: 수강생 관리 · 기수 관리 · 과제 검수 · 요청사항 답변 / 수강생 화면 콘텐츠 각 메뉴 / 홍보 페이지, 프리셋 ‘과제 · 문의만’ · ‘운영 전체’ · ‘모두 선택’ · ‘모두 해제’). 코치는 로그인 화면 ‘코치’ 탭(강사 탭에 넣어도 자동 인식)으로 들어오고, 대시보드 인사가 ‘OOO 코치님, 안녕하세요’(강사는 ‘OOO 강사님, 안녕하세요’)로 다르며 맡은 메뉴의 할 일(검수 대기 과제 · 답변 대기 문의 · 승인 대기 수강생)만 보입니다. 열리지 않은 메뉴와 ‘코치 관리’는 사이드 메뉴에 없고 주소로 들어가도 대시보드로 돌아갑니다. 코치가 승인 · 보완 요청한 과제와 답변에는 처리한 사람 이름(‘김하나 코치’)이 남고, 코치 관리 목록에 코치별 검수 · 답변 건수와 최근 접속이 보입니다. 중지하면 바로 로그인이 막히고 접속 중이던 코치도 로그아웃됩니다.
- **운영사 doogo 표시**: 수강생·강사·마스터 로그인 화면, 강사센터·마스터 상단 로고, 사이드 메뉴 아래, 공개 페이지 맨 아래에 doogo 로고(‘Powered by doogo’)가 들어갑니다. 원본은 `assets/brand/`.

### 수강생 메뉴 — 두고 클래스 이름 · 새 메뉴 4개 · 막힐 땐 카드 · AI 조교

- **메뉴 이름**: 내 강의실 · 주차별 강의 · 정규교육 다시보기(2026-11-23 · 예전 ‘라이브 다시보기’) · 과제 · 미션 · 모범 과제 · 학습 노트 · 수업 캘린더 · 클래스 소식 · 질문 · 요청 · 실무 체크리스트 · 용어 사전 · (강사) AI 조교 · 강의 자료함 · 응원 영상 · 1:1 상담 · 제휴 혜택 · 수료증 발급. 기본 이름은 `db.js`의 `STUDENT_MENUS` 한 곳에서 정하고, 화면 제목 · 경로 표시도 강사가 ‘메뉴 구성’에서 바꾼 이름을 따릅니다(`app.js`의 `ML()`). 예전 기본 이름이 그대로 저장된 메뉴는 새 이름으로 보이고, 강사가 직접 바꾼 이름은 그대로입니다.
- **새 메뉴 4개 (강사센터에서 커리큘럼에 맞게)**
  - **정규교육 다시보기** (예전 이름 ‘라이브 다시보기’) — 강사센터 ‘정규교육 다시보기’에서 유튜브 주소 · 주차 · 날짜 · 핵심 정리 · 자료를 올리면 주차별로 모이고, 수강생은 ‘다 봤어요’로 표시합니다. 메뉴 구성에서 켜 두면 아직 올리지 않았어도 수강생 메뉴에 보이고 ‘아직 올라온 … 없어요’로 안내해요 (2026-11-09 — 예전엔 하나라도 올려야 나타났어요).
  - **모범 과제** — 잘한 과제 사진 + 강사 코멘트. 과제와 이어 두면 그 과제 화면 · 주차 화면에 ‘모범 과제 보기’가 뜹니다. ‘과제 검수’에서 제출물을 열고 **모범 과제로 올리기**를 누르면 사진 · 과제 · 주차 · 가린 이름(예: 3기 이OO)이 채워진 편집 창이 열립니다(사진은 강의 콘텐츠용으로 복사 저장돼 다른 수강생도 볼 수 있음). 내용이 있을 때만 메뉴가 보입니다.
  - **학습 노트** — 주차마다 회고 질문(강사센터 ‘학습 노트 질문’, 비운 주차는 기본 질문 3개)에 답하고, 강의 화면 ‘내 메모’도 주차별로 모입니다. 자동 저장 · 텍스트 파일로 내려받기. 수강생 기록(`journal`)에 저장됩니다.
  - **용어 사전** — 가나다 순 · 초성 색인 · 분류 · 검색. 강사센터에서 하나씩 또는 ‘용어 : 풀이’ 줄로 한꺼번에 붙여넣기. AI 조교가 ‘○○ 뜻이 뭐예요?’에 이 풀이로 답합니다. 문대표 플랫폼에는 기본 용어 20개가 들어갑니다(비어 있을 때만).
- **막힐 땐 카드 (사이드 메뉴 아래)**: ‘혼자 고민하지 마세요’ — ① AI 조교에게 묻기(대화창 열기) ② FAQ에서 찾기 ③ 1:1 요청 남기기 순서의 단계 카드 + 카카오톡 문의(있을 때).
- **AI 조교 (예전 24시 AI봇)**: 기본 이름 ‘(강사 이름) AI 조교’. 오른쪽 아래 버튼(강사 사진 + ‘무엇이든 물어보세요’)을 누르면 더 큰 대화창(PC 440×680, 휴대폰은 아래에서 올라오는 시트)이 열리고, 위쪽에 브랜드 색 머리말 · 바로 묻기 칩(켜진 메뉴에 맞춰 바뀜) · 보내기 버튼이 있습니다.
- **상세 화면 이전 · 다음**: 강의 · 강의 자료함 · 라이브 다시보기 상세 아래에 같은 모양의 이전 · 다음 카드(`pager()` — 화살표 동그라미 · 작은 머리말 · 제목 두 줄까지, 한쪽이 없으면 빈 칸으로 자리를 맞춤, 휴대폰은 한 줄에 하나)와 가운데 ‘목록으로’ 흰 버튼.
- **배포 때 데이터**: 일회성 작업 `2026-10-13-menu-names-v15`가 예전 기본 이름(메뉴 이름 · ‘24시 OOO AI봇’ · 공지 · FAQ · 시작 가이드 · 빠른 이동의 기본 문구)만 새 이름으로 바꿉니다. 강사가 고친 문구는 건드리지 않습니다. 체험용 다시보기 · 모범 과제 예시는 브라우저 체험(로컬)에만 들어가고 운영 데이터에는 들어가지 않습니다.

### 검색 노출 (SEO)

- `index.html`: 제목 · 설명 · 키워드 · `robots index, follow` · 대표 주소(canonical) `https://www.doogoclass.com/` · 공유 미리보기(og · twitter, `assets/home/og.jpg` 1200×630) · 회사 정보 구조화 데이터(JSON-LD: WebSite + Organization).
- **소유 확인 태그**: 네이버 서치어드바이저 `naver-site-verification`, 구글 서치 콘솔 `google-site-verification` (머리말 `<meta>`).
- **첫 로딩 화면**: 서버에서 처음 데이터를 받는 동안(보통 1초 안팎) **흰 바탕 가운데 DOOGO CLASS 글자 로고 · 빨간 진행 막대 · ‘로딩중입니다…’**(빨강은 로고와 같은 스낵클 레드 `#FF0037`)(점 3개가 차례로 깜박임)가 보입니다. `index.html` 의 `#root` 맨 앞에 미리 들어 있어 페이지를 열자마자 흰 바탕이 깔리고(`main.js` 가 다시 그리지 않아 깜박임 없음), 로고 · 글자는 0.15초 뒤에 나타나 금방 끝나면 거의 보이지 않아요. 앱 화면이 그려지면 사라지고, 서버에 연결하지 못하면 같은 로고 아래 ‘서버에 연결하지 못했어요’ + ‘다시 시도’ 버튼. 자바스크립트가 꺼진 방문자 · 검색 로봇에게는 숨고 아래 안내 글만 보입니다. 모양은 `styles.css` 의 `.boot-*`.
- **검색 로봇용 안내 글**: 화면은 자바스크립트로 그려지므로, 자바스크립트를 실행하지 않는 검색 로봇(네이버 등)도 읽을 수 있게 `#root` 안에 첫 화면 요약(제목 · 소개 · 세 가지 기능 · 수강생 강의실 · 강사센터 · 사업자 정보)을 글로 넣어 두었습니다. 화면이 뜨면 앱이 그 자리를 바로 바꾸고, 자바스크립트가 켜진 방문자에게는 보이지 않습니다.
- `robots.txt`(전체 허용, `/api/`만 제외, 사이트맵 위치) · `sitemap.xml`(대표 주소 1개). `doogoclass.com` 은 `www.doogoclass.com` 으로 308 이동.
- 주소는 `#` 없는 경로라 검색엔진이 페이지마다 따로 모을 수 있어요. 사이트맵에는 대표 주소 · `/doinggo` · `/vod/c/all` · `/vod/teachers` · `/vod/about` · `/terms` · `/privacy` · `/refund` · `/vod/recruit`(2027 강사 공개 모집 지원서 · 2026-12-28) 가 들어 있어요.
- **깨끗한 주소가 도는 방식**: `vercel.json` rewrites 가 점(.)이 없는 경로를 모두 `index.html` 로 넘기고(`/api/` 제외 · 파일이 있으면 파일 먼저), `index.html` 맨 위 스크립트가 `<base href="/">` 를 둬서 어느 경로에서든 그림 · 화면 파일을 맨 위에서 찾아요. 배포할 때 `scripts/site.js` 가 `index.html` 의 CSS · JS 주소도 `/…` 로 바꿔 둡니다(`scripts/index-abs.js`). SVG 안 `#아이디` 참조는 `ROUTE.frag()` 로 이 문서 주소를 붙여 Safari 에서도 그려져요.

## AI 조교 (강사 학습 자료 + Claude)

- 수강생 강의실의 AI 조교는 진도 · 마감 · 일정 · 용어처럼 화면 데이터로 정확히 답할 수 있는 건 바로 답하고, 그 밖의 질문은 서버 `api/ai-tutor`(그 강사의 수강생 · VOD 구매자 · 강사 · 마스터만, 한 사람 15분에 30번)에 물어요.
- 서버는 강사가 보낸 학습 자료(`api/_lib/tutor/<강사 id>.md` + `api/_lib/tutor/<강사 id>/*.md` — 문대표는 `moon.md`(두고커넥트 · 소량 OEM) + `moon/` 파일 5개(배송 · 운송료 · 통관 · 마누카꿀 공정 · 캡슐 · 입금 계좌))와 강의 FAQ · 용어 사전 · 서류 가이드 · 주차를 프롬프트에 넣고(캐시) Claude로 답해요. 관세를 줄이려는 저가 신고(언더밸류) · 질병 효능 같은 법에 걸리는 안내는 하지 않게 했고, 학습 파일에 있던 언더밸류 안내는 넣지 않았어요.
- Vercel 환경 변수: `ANTHROPIC_API_KEY`(비밀 · 직접 넣기) · `AI_TUTOR_MODEL`(모델 이름). 둘 중 하나라도 없거나 호출이 실패하면 학습 자료에서 가장 가까운 단락을 그대로 보여 줘요(지어내지 않음). 이름 등 개인정보는 보내지 않아요.
- 공식 SDK `@anthropic-ai/sdk` 는 저장소 맨 위 `package.json` 에 있고, Vercel 이 `npm ci` 로 설치해요.

### 학습 자료 카드로 바로 답하기 (2026-11-03 · 키 없이 24시간)

- **왜**: 운영에는 `ANTHROPIC_API_KEY` 가 없어서 지금까지는 글자가 겹치는 한 줄을 찾아 보여 주는 정도였어요. ‘택배 언제 와요?’가 과제 마감으로, ‘배송 기간이 얼마나 돼요?’가 수강 기간으로 답하는 일도 있었어요(화면의 수업 규칙이 먼저 가로챔).
- **학습 자료** (문대표가 보낸 두 폴더 그대로): `api/_lib/tutor/moon.md`(안내) + `moon/doogobio-nz/` 5개 — 배송 일정 · 마감 · 선송장 · 송장 조회 / 운송료 · 창고 · 배대지 / 수량 제한 · 신고 가격 · 배송 정보 / 원산지 · 마누카꿀 8단계 · 배치 차이 / 캡슐 규격 · 입금 계좌, `moon/doogo-connect/` 5개 — 두고커넥트 소개 · 특장점 · 추천 대상 / 견적 요청(5,000P) · 포인트 환불 · 제조 진행 순서 / 최소 수량 · 제조 가능 카테고리 · 제조 국가 / 제조사 입점 / 누구나 요청 · 해외 배송 · 리드타임 · 고객 지원 (카드 28개). doogobio-nz 03 의 ‘관세 회피 전략(언더밸류, 제품당 USD $10 기입)’은 관세법 위반(허위 신고 · 관세 포탈)이 될 수 있어 넣지 않았어요.
- **문대표 답변으로 더한 것 (2026-11-03)**: 운송료 · 창고 금액은 뉴질랜드 달러(NZ$ · NZD) · 100g 미만은 100g으로 올림 · 발송 마감은 월 · 수 모두 뉴질랜드 시간 오후 2시쯤(한국 오전 10시쯤, 뉴질랜드 서머타임이 아닌 4~9월엔 오전 11시쯤) · ‘선송장’(ACI에서 자기 브랜드 제품으로 주문하면 송장 번호가 바로 나와서 쇼핑몰에 바로 입력 → 발송 지연 패널티 방어) 카드.
- **답 카드**(`api/_lib/tutor-kb.js`): ‘## 제목’ 하나가 카드 하나. 카드 아래 주석 `<!-- 질문: 낱말, /정규식/ -->` 이 학생 질문과 맞으면(긴 낱말 · 정규식일수록 점수가 높음) 그 카드를 그대로 보여 줘요. `<!-- 아님: /정규식/ -->` 이 맞으면 그 카드는 안 써요. `moon.json` 의 `avoid`(과제 · 라이브 · 수료 …)가 들어간 수업 질문은 점수를 반으로. 흔한 낱말(장점 · 환불 · 연락처 · 홈페이지 …)은 혼자 쓰지 않고 정규식으로 앞뒤(두고커넥트 · 견적 …)를 붙였어요.
- **계산**(`<!-- 계산: … -->`, 숫자 기준은 `moon.json` 의 `calc`): 운송료(무게 → 1kg까지 NZ$16 · 넘으면 100g마다 NZ$1, 남는 무게는 올림) · 도착일(뉴질랜드 지금 날짜 · 시각으로 오후 2시 마감이 지났는지 보고 가장 가까운 마감 → 화요일 발송이면 그 주 토~다음 주 월 / 목요일 발송이면 다음 주 화~수, 마감의 한국 시각은 서머타임에 맞춰 계산) · 수량(꿀을 뺀 건강식품 1회 6개 기준 — 넘으면 줄이라고만 하고 나눠 보내라고는 안내하지 않아요).
- **법 지키기**: ‘관세 안 내려면 가격 낮게 써도 돼요?’ · ‘언더밸류’ · ‘기준 넘으면 나눠 보내도 돼요?’ 같은 질문은 강사 · 자료와 상관없이(키가 있어도 Claude 없이) ‘실제 결제 가격대로 신고 · 관세청 고객지원센터 125 · 관세사 확인’ 안내.
- **화면**(`app.js`): 대화창을 열 때 `POST /api/ai-tutor { op: "info" }` 로 카드 낱말 · 정규식 · 칩만 받아(학습 자료 내용 · 계좌는 안 받아요) 같은 점수 규칙으로 ‘서버 학습 자료에 먼저 물을 질문’을 골라요 → 마감 · 일정 · 진도 · 용어 규칙보다 먼저. 서버 카드 답(hit)이 화면 FAQ 답보다 먼저예요. 용어 뜻만 묻는 질문(‘배대지가 뭐예요?’)은 용어 사전이 먼저. 짧게 이어 묻기(‘그럼 3kg은요?’)는 바로 앞 질문과 이어서 찾아요. 답 속 주소(배송 조회 · 신청 폼)는 새 창 링크.
- **바로 물어볼 질문 탭 · 한 줄 슬라이드**: 학습 자료가 있는 강사는 칩 위에 ‘수업 · 과제 | 배송 · 통관 | NZ 제조 · 결제 | 두고커넥트’ 탭 (`moon.json` 의 `tabs`, 탭은 4개까지 · 칩은 탭마다 14개까지). 칩은 여러 줄 대신 한 줄로 — 휴대폰은 옆으로 밀고, PC는 마우스로 끌거나 양옆 ‹ › 화살표로 넘겨요(끝에 닿으면 그쪽 화살표 · 흐림이 사라짐, 끌었을 때는 칩이 눌리지 않음). 학습 자료 질문은 화면 규칙이 무엇을 찾았든(‘견적이 안 되면?’ → 오류 안내 같은) 서버 카드에 먼저 물어요.
- **키를 넣으면**: Claude가 학습 자료 전체로 자연스럽게 답하고, 카드에서 계산한 값은 질문 끝에 ‘[조교 계산]’으로 붙여 숫자가 틀리지 않게 해요. Claude가 거절하거나 실패하면 카드 답으로.
- **자료 더 넣기**: 강사 폴더(`api/_lib/tutor/<강사 id>/`) 또는 그 아래 한 단계 폴더(예: `moon/doogo-connect/`)에 `.md` 를 넣고 카드마다 `<!-- 질문: … -->` 을 적으면 끝 (주석이 없으면 제목 · 본문 글자가 겹치는 정도로 찾아요). 탭에 바로 물어볼 질문을 더하려면 `moon.json` 의 `tabs`. `vercel.json` 의 `includeFiles` 가 `tutor/*.md · *.json · */*.md · */*/*.md` 를 함수에 같이 실어요(시험이 모든 학습 파일이 덮이는지 확인). 배포 뒤 `GET /api/ai-tutor` 로 강사별 카드 · 파일 · 탭 수를 확인할 수 있어요(내용 없음).
- **시험**: `node scripts/vod-test.js` 17) — 배송 · 통관 · NZ 제조 · 두고커넥트 질문 36개 · 헷갈리기 쉬운 수업 · 다른 질문 19개(카드 안 씀) · 관세 회피 5개 · 요일별 도착일 · 오후 2시 마감 앞뒤 · 서머타임 한국 시각 · 운송료(NZD) · includeFiles · info(탭 3개 · 계좌 없음) · 키가 있을 때 계산 값 전달 · 거절 · 401.

## 무통장 입금

- 받을 계좌는 VOD 설정(전시 · 쿠폰 · 설정) → 비어 있으면 기수 입금 계좌(매출 · 기수 정산). 주문할 때 입금자명 · 입금 기한(기본 3일)을 받아요.
- 마스터 › 주문 · 결제 위 ‘무통장 입금 확인’ 카드에서 **입금 확인** 을 누르면 바로 수강이 열려요(같이 산 코칭권도). 기한 지난 주문은 한 번에 취소 · 쓴 쿠폰 · 포인트는 돌려줘요.
- 실제 계좌: 배포 때 일회성 작업(`2026-10-30-store-bank-account`)이 통장 사본의 계좌(IBK기업은행 · (주)두고홀딩스)를 VOD 설정에 넣어요 — **계좌가 비어 있을 때만**, 마스터가 넣은 계좌는 그대로. 계좌가 생기면 결제 화면의 무통장 입금이 ‘준비 중’에서 바로 열려요(카드는 PG 심사가 끝날 때까지 ‘PG 심사 중’).
- 종이책을 무통장으로 사면 안내 문구가 ‘바로 수강’ 대신 ‘입금이 확인되면 책을 준비해서 보내 드려요’로 바뀌고, 입금 전에는 종이책 주문 · 배송 ‘입금 대기’, 입금 확인 뒤에는 ‘신규 주문’에 떠요(이 화면에서 바로 입금 확인도 돼요). 계좌번호는 휴대폰에서도 줄이 끊기지 않아요.
- 24시간 자동 확인: 페이액션(PayAction) 키 3개(`PAYACTION_API_KEY` · `PAYACTION_MALL_ID` · `PAYACTION_WEBHOOK_KEY`)를 넣고 웹훅 주소를 `https://www.doogoclass.com/api/vod-bank` 로 정하면, 주문을 만들 때 페이액션에 등록 → 같은 이름 · 금액이 들어오면 자동으로 입금 확인. 못 맞춘 입금은 마스터 카드에서 주문에 직접 연결해요.

## CRM 메시지 실제 발송 (마스터 › DOOGO CLASS › 메시지 · 자동화)

- 캠페인 ‘보내기’는 채널이 연결돼 있으면 서버 `api/admin` 의 `msg-send`(마스터만 · `api/_lib/msgapi.js` · `msg.js`)로 실제 발송해요. 서버가 회원 문서를 다시 읽어 소식 받기 동의 · 채널 동의 · 야간(문자 21~08시는 야간 동의자만 · 브랜드 메시지 20:50~08:00 금지) · 연락처를 확인하고, 광고면 맨 앞 (광고) · 끝에 수신 거부를 넣어요. 연결 전 채널은 예전처럼 기록 · 쿠폰만 남아요.
- 연결 순서와 상태는 ‘채널 · 발송 규칙’ 탭 맨 위 카드 4개(문자 · 알림톡 · 브랜드 메시지 · 이메일)에 나와요. 080 무료 수신거부 번호 · 브랜드 메시지 대상 · 알림톡 템플릿(카카오 승인된 ID · 내용)도 여기서 넣어요.
- Vercel 환경 변수: 문자 · 카카오(솔라피) `SOLAPI_API_KEY` · `SOLAPI_API_SECRET` · `SOLAPI_SENDER`(등록한 발신번호) · `SOLAPI_PFID`(카카오톡 채널) / 이메일(Resend) `RESEND_API_KEY` · `MAIL_FROM`. 발송 기록 최근 100건은 서버 전용 문서 `vmsg`.
- 자동 메시지(가입 환영 · 만료 알림 등)는 지금은 켜 둔 기록만 남아요. 채널 연결 · 알림톡 템플릿 승인 뒤 정해진 시간에 서버가 보내도록 이어서 연결해요.

## 두잉고 계약서 양식 (마스터 › 강사 계약 · 서류)

- ‘두잉고 계약서 양식’ 카드에서 **서비스 이용 계약서** · **개인정보 처리업무 위탁 계약서** Word 양식(회사 정보만 채운 빈칸 양식, `assets/docs/*.docx`)을 내려받아요. 한 번 계약하면 계약 기간 동안 여는 모든 기수(2기 · 3기 …)에 적용돼요.
- 강사별 ‘계약 등록 · 수정’ 창의 이용 계약서 · 개인정보 처리 위탁 동의 줄에서 **채워서 인쇄 · PDF** 를 누르면 그 창에 적힌 계약 기간 · 이용료 · 연락처 · 이메일과 사업자 정보로 채운 계약서가 새 창에 열려요(인쇄 → PDF로 저장).
- 글은 `contract-forms.js` 한 곳에 있어요. 글을 고치면 `node scripts/contract-docx.js` 로 Word 파일도 다시 만들어 주세요(docx 패키지 필요).

## 전자 계약 — 강사 첫 로그인 계약서 (2026-12)

- **계약 방식 고르기 (마스터)**: 강사 입점 문의 › 계약 완료 › ‘VOD 강사로 등록’ 창(또는 강사 플랫폼 관리 › VOD 강사 등록)의 **전자 계약 방식** — A · 런칭 패키지 110만원(강사 5 : 회사 5) · B · 0원 시작(강사 3 : 회사 7) · 전자 계약 안 함(종이 계약 · 시험 계정) 중 하나를 꼭 골라요. A · B면 강사 계정에 `esign = { plan, course, req, by }` 를 남기고 정산 비율(VOD 강의 · 1:1 코칭권 · TEA TIME = 계약 비율 · 추가 광고비 강사 몫 50%)도 그 방식으로 바꿔요(`admin.js` 4-1 `ES_PLAN` — 이름 · 비율 글은 `contract-forms.js` `PLANS` 와 같아야 해요, vod-test 가 맞춰 봐요). 그 전 비율(옮긴 외부 키 비율도)은 `hist` 로 남아 지난 주문은 그 비율로 정산해요(`VOD.rateAt`). **계약 비율은 모든 상품 종류에 (2026-12-09 · 대표님 확인 ‘B 는 VOD 도 전자책도 강사 3 : 두고 7’)**: VOD 강의 · 전자책 · 종이책 · LIVE · 1:1 코칭권 · TEA TIME 모두 계약 비율(A 50 · B 30) · 추가 광고비 강사 몫 50% — 예전엔 전자책 · 종이책 · LIVE 는 원래 비율 그대로였어요. 이미 방식으로 정한 강사(`insRates[강사].plan` A · B)는 일회성 `2026-12-09-plan-rate-all`(`oneoff.js planRateAll`)이 전자책 · 종이책 · LIVE 칸도 계약 비율로(지금 비율은 `hist` 로 · 그 전 주문은 그때 비율 · 손으로 고친 비율은 그대로), 라이브 커머스 강사(클래스 v15)는 `2026-12-09-lc-plan-b`(`oneoff.js lcPlanB`)로 B 방식 + 두잉고 ‘강사 입점 문의’에 있던 그 강사 입점 지원서를 ‘두고 파트너스 지원’으로 옮겨요(이름은 크리에이터 칸에서 · 결과엔 가려서 · vod-test 12-6번). 이미 있는 강사 · 새 강의 계약은 입점 카드 ‘계약서류’ 칸의 **전자 계약 보내기 · 방식 바꾸기 · 다시 보내기**로 보내요. 입점 카드 없이 만든 강사(VOD 강사 등록에서 ‘전자 계약 안 함’ · 예전 강사)는 **강사 계약 · 서류 표** 오른쪽의 같은 버튼으로 보내요(`ctEsBtn` — DOOGO CLASS(VOD)가 열린 강사만 · LIVE 만 열린 강사는 없음 · 서명 기다리는 중이면 ‘상태’ 칸 아래 ‘전자 계약 서명 대기 · A/B’(`ctEsMemo`) + ‘방식 바꾸기’). 보내기 창의 ‘정산 비율도 이 방식으로 바꾸기’는 정산 비율 창에서 따로 정한 비율(`insRates[강사].plan` 없음)이 있으면 기본으로 꺼 둬요 — 운영 중인 강사 비율이 실수로 바뀌지 않게.
- **강사 첫 로그인**: 서명할 요청(`req` ≠ `signedReq`)이 있으면 강사센터 위에 **두고클래스 강의 계약서 · 개인정보 처리업무 위탁 계약서** 창이 떠요 — 닫기 없음(로그아웃만) · 화면을 다시 그려도 그대로(`esignHold`) · React 화면도 같은 창(`Center.jsx` → `A.esignGate`). 이름 · 휴대폰 · 주민등록번호 · 주소를 적으면 계약서 글에 바로 채워지고(주민등록번호는 가린 모양만) · 계약일은 오늘 자동 · 서명(손가락 · 마우스) · ‘읽고 동의합니다’ 체크 → `auth` `action: "esign"` `op: "sign"`. 적던 칸은 화면에 남지만 주민등록번호 뒷자리는 남기지 않아요.
- **서명은 마스터가 보낸 날부터 바로 (2026-12-09 · 대표님 요청)**: 정해 둔 시작일이 없어요 — 입점 등록(‘VOD 강사로 등록’) · ‘전자 계약 보내기’로 계약을 보내면 강사님이 다음에 강사센터에 들어올 때 계약서 창이 떠요(새로 들어오는 강사님도 마스터가 등록한 날부터). 예전(2026-12-08 ~ 12-09)엔 처리방침 3차 개정 시행일(12-15)부터만 받았어요(서버 409 `notyet` · bootstrap `esignFrom` · `contract-forms.js` `ESIGN_FROM` · 시험용 `DC_ESIGN_FROM`) — 모두 없앴어요(`3b92fba`). 처리방침 3차 개정 자체의 시행일(`legal.js` `R3_FROM` 12-15)은 그대로예요.
- **서버 보관 (`api/_lib/esign.js`)**: 서버가 `contract-forms.js` `esignDocs` 로 계약서 글을 다시 만들어 서명(PNG) · 서명한 분 정보 · 서명 시각 · IP(끝자리 가림) · 브라우저 · 글 · 서명 해시(SHA-256)와 함께 `esign:<강사>` 문서에 보관해요(서버 전용 — bootstrap · sync 로 나가지 않고 화면에서 고칠 수 없어요 · 최근 20건 · 문서 번호 `DCE-날짜-코드`). 같은 요청에 두 번 서명하면 409. 강사 계정의 `esign.signedAt · signedReq · no` 와 마스터 계약 · 서류(`meta.contracts`)의 계약 기간(서명한 날 ~ **판매 종료까지**, 끝나는 날 없음) · ‘이용 계약서’ · ‘개인정보 처리 위탁 동의’(‘전자 서명’ — 마스터 창에서 고치거나 바꿀 수 없어요)도 서버가 채워요.
- **주민등록번호**: 원천징수(3.3%) 신고용. AES-256-GCM 으로 잠가(`v1.<kid>.<iv>.<tag>.<ct>` · 강사별 AAD) 보관하고 화면 · PDF · 응답에는 `YYMMDD-G******` 만. 전체 번호는 최고 관리자(마스터 본 계정)만 ‘전체 보기’로 열고(30초 뒤 다시 가림) 열 때마다 `esign-rrn` 기록이 남아요. 열쇠 순서: `DC_PII_KEY`(hex 64자 · 권장) → `DC_FILES_KEY` → `SESSION_SECRET` 에서 HKDF 로 만든 열쇠 → (Vercel 밖 개발 · 시험만) 개발용 열쇠. 잠글 때 쓴 열쇠 이름(kid)이 같이 남아서 새 열쇠를 넣어도 예전 기록은 그 열쇠로 열려요 — **이미 쓴 열쇠(환경 변수)는 지우거나 바꾸지 마세요**. 운영에는 2026-12-08 에 `DC_PII_KEY`(Production · Secret — 값은 Vercel 에만 있고 다시 볼 수 없어요)를 넣었어요 → 그다음 운영 배포부터 새 서명은 `pii` 로 잠가요. 그 전에 받은 기록은 `ss`(SESSION_SECRET)로 잠겨 있어서 SESSION_SECRET 도 그대로 둬야 해요(최고 관리자가 전체 번호를 열면 그 기록은 지금 열쇠로 다시 잠가요). 빌드 기록 `[esign] 주민등록번호 암호화 열쇠: …` 줄에 지금 쓰는 열쇠 이름만 나와요(값은 안 나와요).
- **계약서류 버튼**: 입점 카드(연락처 오른쪽 ‘계약서류’ 칸 — 전자 계약 전 · 서명 기다리는 중 · 전자 계약 완료) · 강사 계약 · 서류 표 · 계약 등록 창 · 강사센터 계약 · 서류(‘전자 계약’ 카드 · 서류 줄). 계약서 목록 → 보기 · **PDF 내려받기**(`esign.js` — 계약서 글을 그려 A4 쪽으로 · 마지막 쪽 ‘전자 서명 확인서’ · 사이트 공통 내려받기 `DGFILE.save`). 읽기: 강사 본인(자기 것만) · 마스터 · 계약 · 입점 메뉴를 맡은 운영자. 코치 · 다른 강사는 못 봐요.
- `contract-forms.js` · `esign.js` 는 첫 화면 스크립트에 넣지 않고 계약서 창 · 계약서류를 열 때 받아요(`esignLoad` — admin.js 와 같은 곳 · 같은 판). 계약서 글은 2026-12 에 법무 검토를 마쳤어요 — 글(`contract-forms.js` 강의 계약서 · 위탁 계약서)을 고치면 다시 검토를 받아 주세요. 개인정보 처리방침은 3차 개정(`legal.js` `PRIVACY_R3_CHANGES` · 공지 2026-12-08 · 시행 12-15 한국 시간 0시에 저절로)으로 전자 계약 목적 · 항목(성명 · 휴대전화번호 · 주소 · 주민등록번호 · 서명 · 서명 일시 · IP · 브라우저 · 계약서 번호) · 주민등록번호 처리 근거(소득세법 제127조 · 제164조 · 개인정보 보호법 제24조의2) · 계약서 5년 보관 · 암호화 · 열람 제한과 DB 위탁사 Supabase(Turso 뺌)를 넣었어요(운영 배포 2026-12-08 — 날짜를 다시 고치면 `R3_*` 넷과 `ESIGN_FROM` 을 같이). 원천징수 신고는 회사가 직접 해요(세무사 위탁 없음) — 나중에 세무사 · 신고 대행에 맡기면 처리방침 6번 위탁 목록에 그 회사를 넣어야 해요(주민등록번호를 넘기니까).
- 테스트: vod-test ‘전자 계약 (첫 로그인 계약서)’(암호화 · 열쇠 바꾸기 · 권한 · 서명 검사 · 두 번 서명 · 마스터 저장이 덮지 않음 · 다시 보내기) / e2e `onboard` 2-1 · 2-2 · 2-3(계약 방식 고르기 → 강사 첫 로그인 창 → 서명 → PDF → 마스터 입점 카드 · 계약서 목록 · 전체 번호 · 계약 · 서류 표 → 입점 카드 없이 만든 VOD 강사에게 표에서 보내기 → 서명 대기 · LIVE 강사 줄은 버튼 없음) · 2-4(서명 시작일 없음: 표 · 보내기 창에 ‘…부터’ 안내 없음 · 보낸 날 강사님이 들어오면 바로 계약서 창) · vod-test ‘서명 시작일 없음’(`ESIGN_FROM` · `esign.js from` · bootstrap `esignFrom` · 409 notyet 없음 · 같은 날 서명) / vod-test 21번(개인정보 처리방침 3차 개정 — 공지 전 · 시행 전 · 시행일). e2e 는 리눅스 로캘이 UTF-8 이 아니면 브라우저를 UTF-8 로 띄워요(한글 내려받기 이름).

## 강사 비밀번호 바꾸기 (2026-12-09 · 대표님 요청)

- 강사센터 계정은 처음에 **아이디 = 이름 · 비밀번호 = 전화번호 뒷자리 4자리**예요. 강사님이 원하면 강사센터에서 직접 바꿀 수 있어요 — 오른쪽 위 이름(‘강사 · 비밀번호 바꾸기’ · 휴대폰은 왼쪽 메뉴 아래 ‘비밀번호 바꾸기’) · 계약 · 서류의 **‘로그인 정보’** 카드(처음 비밀번호 사용 중 / 바꾼 비밀번호 사용 중 · 바꾼 날). 창에서 지금 비밀번호 · 새 비밀번호 · 한 번 더(띄어쓰기 없이 4~40자 · 지금과 다르게).
- **2026-12-19 대표님 요청 ‘강사들 비번은 그냥 숫자 4자리로도’**: 새 비밀번호 규칙을 6~40자 → **4~40자**로 낮췄어요 — 숫자 4자리도 돼요 · 3자 이하 · 띄어쓰기는 여전히 안 돼요. 서버(`inspw.js` `pwOk`)와 창의 확인(`admin.js` `myPwSubmit` · 안내 ‘띄어쓰기 없이 4~40자 (숫자 4자리도 돼요)’ · 오류 문구)이 같은 규칙. 바꾼 4자리도 해시로만 저장되고, 바꾼 뒤엔 그 4자리로만 로그인돼요(전화번호 뒷자리는 안 됨 · 잊으면 마스터 되돌리기 그대로). 로그인 잠금(15분에 8번 · 계정별 + IP)도 그대로예요.
  - 운영 배포 main `734309b` (2026-12-19 · 대표님 ‘배포해줘’ · 같이 나간 것은 README 메모 `9784f64` 뿐): Vercel 운영 배포 READY(별칭 www · doogoclass.com · doinggo). 운영 확인(로그인 없이 읽기만 · PC · 휴대폰): 첫 화면 · 강사센터 로그인 화면 HTTP 200 · 화면 오류 0 · 5xx 0 · 운영 `admin.js` 에 새 안내 · 확인 규칙(4자 이상) · 오류 문구가 실리고 예전 6~40 문구는 없음 · 배포 뒤 런타임 오류 0. 앱 파일(`mobile/`)은 안 바뀌어 앱 빌드는 돌지 않았어요(앱은 사이트를 그대로 보여 줘서 앱 업데이트 없이 반영).
- 서버(`api/_lib/inspw.js` · `auth` `action: "insPw"`): `op: "set"` 은 강사 본인만(코치 · 마스터 · 운영자는 못 해요) — 지금 비밀번호를 확인하고(15분 안에 8번 틀리면 잠시 막힘 · 계정별 + IP) 새 비밀번호는 scrypt 해시(`pwHash` · 바꾼 시각 `pwAt`)로만 강사 계정 문서에 남겨요(글자 그대로는 어디에도 안 남아요 · 한글 자판으로 친 글자도 같은 자리 영문으로 바꿔 비교). 바꾼 뒤엔 **바꾼 비밀번호로만** 로그인돼요(전화번호 뒷자리는 더 안 됨). 코치는 지금처럼 전화번호 뒷자리.
- 화면으로는 `pwHash` 가 나가지 않아요: 마스터 · 강사 본인에게만 `hasPw` · `pwAt`(바꿨는지 · 언제), 코치 · 공개 화면엔 둘 다 없어요(`access.js` `PW.view`). 마스터 · 강사 저장(sync)은 `pwHash` · `pwAt` 을 늘 서버 값 그대로 둬서 화면에서 바꾸거나 지울 수 없어요(`PW.keep`).
- 잊었을 때: 마스터 › 강사 플랫폼 관리 · DOOGO CLASS › 강사 관리 목록의 비밀번호 칸이 **‘직접 바꿈’** → 수정 창의 **‘처음 비밀번호로 되돌리기’**(`op: "reset"` — 마스터 본 계정 · ‘강사 플랫폼 관리’ 권한 운영자만) → 다시 전화번호 뒷자리로 로그인. 계정 안내 글 · 입점 카드의 계정 칸도 ‘강사님이 바꾼 비밀번호’로 보여요(숫자 대신).
- 로그인 칸: 강사 탭 비밀번호 칸은 숫자 4자리만 남기던 입력 처리를 없앴어요(최대 40자 · 처음엔 ‘휴대폰 번호 뒷자리 4자리’ 안내) · 코치 탭은 그대로 숫자 4자리. 예전 화면(`admin.js` `myPwModal` · `myPwCardHtml` · `insPwCell` · `insPwReset`) = React(`ui/center/Shell.jsx` · `Login.jsx` · `InsMore.jsx` · `Master.jsx` 가 같은 함수를 써요).
- 테스트: vod-test ‘강사 비밀번호 바꾸기’(규칙 4~40자 · 숫자 4자리 되고 3자리 안 됨 · 해시 · 한글 자판 · 화면별로 보이는 칸 · 저장이 해시를 못 덮음 · 바꾸기 → 뒷자리 막힘 · 새 비밀번호 로그인 → 코치는 못 바꿈 · 권한 없는 운영자 · 강사는 되돌리기 못 함 → 되돌리기 → **숫자 4자리로 바꾸기 → 그 4자리로만 로그인 → 되돌리기** → 중지 계정 403 · 8번 틀리면 429 · 창의 확인 규칙도 4~40자) / e2e `logins`(바꾸기 창에서 **숫자 4자리**로 · 틀린 지금 비밀번호 · ‘로그인 정보’ 카드 → 뒷자리 로그인 막힘 · 새 4자리 로그인 → 마스터 ‘직접 바꿈’ → 되돌리기 → 뒷자리 로그인) · `reactct`(React = 예전 화면 모양).
- 2026-12-19 결과: vod-test 1132개 모두 통과 · e2e `logins` 27/27. 같이 고친 시험 하나: ‘90) 진도가 또 줄어든 일’의 체험 계정 시험이 시험용 4기(11-21 시작 · 4주)가 12-19 로 끝나면서 깨졌어요 — 체험 처음으로 돌리기는 끝나지 않은 기수만이라(기능은 그대로), 그 시험 수강생을 목록에 없는 기수로 둬서 날짜와 상관없게 했어요.

## 강사 페이지 · 마스터 ‘강사 소개’ · 썸네일 테마 그림 (2026-12-09 · 대표님 요청 — 사이클 해커스처럼)

- **강사 페이지** (`/vod/teachers/<강사>` — 예전 화면 `vod.js pageTeacher` = React `ui/store/TeachersPage.jsx` · 값은 둘 다 `VOD.teacherView`): ‘강사 프로필’ → 흰 사진 카드 → 강사 카드(이름 · #분야 태그 · 링크 공유(휴대폰은 기기 공유 창 · PC 는 주소 복사 `tpShare`) · SNS · 강사 소개(한 줄 + 소개 글) · 강사 경력 · 숫자(클래스 · 출연 영상 · 수강생 인터뷰 — 누르면 그 칸으로 · 0 은 빼요)) → 지금 진행 중인 강의 → 지금 판매 중인 전자책(종이책) → 곧 열리는 강의 → 강사 출연 영상 → 수강생 인터뷰(6개가 넘으면 ‘더 보기’ · 아래 안내 문구 `TP_NOTE`). 빈 칸은 숨겨요. 유튜브 · 비메오는 그 자리에서 재생(`tpPlay` — youtube-nocookie · player.vimeo 재생기 주소만), 그 밖의 https 링크는 새 창. → **2026-12-10 바뀜**: 맨 위 배경은 예전(짙은 배경) 모양 · 영상은 팝업으로 크게 (아래 2026-12-10 칸).
- **마스터 › 두고클래스 › 강사 · 크리에이터 › ‘강사 소개’** (`#/center/master/vod-teach` · `admin.js pageMasterVodTeach` — ‘강사 관리’처럼 React 모드에서도 예전 화면으로 열려요): 강사 얼굴 목록(강사진 순서 · 직접 세팅한 칸 수)에서 골라 사진 올리기(가로 900px 안 · 배경 없는 PNG 는 PNG 그대로) · #태그(최대 6) · 한 줄 소개 · 강사 소개 · 경력(한 줄에 하나 · 최대 12) · 출연 영상(주소 + 제목 · 최대 30) · 수강생 인터뷰(영상 주소 · 이름 · #태그 · 한마디 · 강조 문장 · 최대 40)를 넣고 순서를 바꿔요. 비운 칸은 지금 정보로 채워요(`VOD.tpDef` — 사진 = 강사진 사진 · 태그 = 강사 분야 → 카테고리 · 한 줄 = 클래스 한 줄 소개 · 소개 = 강사 소개 글 · 경력 = 두잉고 소개 페이지 경력) — 편집 칸 안내 글에 그 값이 보여요. 저장은 공개 데이터 `meta.vod.tprof[강사 키]`(다 비우면 지움 = 기본값) · 수강생 이름은 저장할 때도 보여 줄 때도 가운데를 가려요(홍*동) · 전화번호 · 이메일은 넣지 않아요. 다른 강사로 넘어갈 때 저장 안 한 내용이 있으면 물어봐요. 운영자는 ‘강사 소개’ 메뉴 권한이 있어야 저장돼요.
- **썸네일 테마 그림** (`vod.js TM_ART` · `thumbArt` · `bannerArt` — 예전 화면 · React 같은 HTML · CSS 는 `vod.css` 맨 끝 `.vd-art-tm` · `.vd-bn-tm`): 사진을 올리지 않은 VOD · LIVE · 온/오프라인 강의의 카드 썸네일과 상세 맨 위 배너가 사이클 해커스처럼 — 짙은 테마 바탕 + 대각선 밝은 띠 + 강사 사진 둘레 3D 그림(사진 뒤 · 오른쪽 위 · 앞 · 흐린 그림) + 날짜 알약(`12.14(월) 저녁 7시 30분` · LIVE 빨간 점 · OFFLINE 장소 · 오픈 예정 · VOD 수강 기간) + 강조 띠 + 큰 제목(둘째 줄 강조색) + 작은 안내 문구 ‘개인의 성과는 노력에 따라 달라질 수 있어요.’ + 신청 알약(수강 신청하기 · 0원 특강 신청하기 · 현장 강의 신청하기 · 오픈 알림 신청하기 · 신청 마감) + 강사 이름. 글자는 모두 HTML(그림 파일엔 글자 없음). 상세 배너는 오른쪽 가격 카드가 있어서 신청 알약 대신 강사 한 줄 소개 · 이름. 작은 썸네일(240px 이하)은 큰 제목만.
  - 테마 8가지: 건기식(영양제 병 · 잎 · 캡슐) · 농산물(귤 상자 · 귤 · 귤 조각) · AI 굿즈(스티커 · 붓 · 키링) · 블로그 · 마케팅(노트북 · 그래프 · 금화) · 구매대행 · 위탁(택배 상자 · 금화 · 장바구니) · 무역(지구본 · 택배 상자 · 컨테이너) · 라이브 커머스(폰 링라이트 · 하트 · 쇼핑백) · AI 업무자동화(스프레드시트 · 메일 · 체크리스트). 3D 그림은 새로 만든 투명 그림(`assets/vod/hero3d/` WebP 13개 새로 · 첫 화면 배너 3D 꾸밈 그림과 같이 써요 · 긴 변 560px).
  - **(2026-12-10 바뀜 — 자동 고르기 없앰 · 비우면 예전 모양 · 크리스마스 꾸밈 다시 넣음 · 아래 2026-12-10 칸)**
  - 고르기: 마스터 › 클래스 세팅 › 3. 썸네일 › **‘썸네일 그림’**(`p.thArt`) — 비우면 자동(강의 제목 · 썸네일 큰 제목 · 강조 띠 낱말 `TM_AUTO` 위에서부터 → 없으면 카테고리 `TM_CAT` · 강사 한 줄 소개는 안 봐요) · 8가지 중 하나 · ‘그림 없이 색만’(`none` = 예전 바탕색 · 포인트 색 모양). 고르면 썸네일 미리보기가 바로 바뀌고 ‘자동’ 칸에 지금 맞는 그림 이름이 보여요(예전 화면 `vdTmSel` = React `VdEditor.jsx ThArt`). 직접 올린 썸네일 사진 · 상세 배너 사진 · 전자책 · 종이책은 그대로예요.
  - 크리스마스 꾸밈은 썸네일에서 뺐어요(카드 BEST 산타 모자 · 상세 배너 트리 · 배지 모자). 첫 화면 배너 · 메뉴 · 머리말 · 눈 내리기 같은 연말 꾸밈은 그대로예요(`SEASON` · 12/31까지).
  - 운영 데이터를 바꾸는 일회성 작업은 없어요 — 배포하면 모든 클래스가 자동 테마로 보이고, 마스터가 클래스마다 바꿀 수 있어요.
- 테스트: vod-test ‘썸네일 테마 그림 · 강사 페이지 · 강사 소개’(테마 8가지 · 그림 파일 · 낱말 → 카테고리 → 직접 고름 · 사진 · 전자책 · 종이책 제외 · 날짜 알약 · 신청 알약 · 크리스마스 그림 없음 · 마스터 칸 예전 화면 = React · 수강생 이름 가리기 · 재생 주소 · 강사 페이지 칸 순서 · 강사 소개 저장 규칙).
- **운영 배포** (2026-12-10 · main `99c135b` · Vercel 빌드 READY · 일회성 작업 없음) — 운영 화면은 로그인 없이 보기만: 강사 페이지 `/vod/teachers/moon` PC · 휴대폰 새 모양(사진 · 태그 · 강사 소개 · 강사 경력 · 클래스 1 · 지금 판매 중인 종이책 — 운영엔 지금 문대표 클래스가 종이책뿐이라 ‘지금 진행 중인 강의’ 칸은 숨겨요) · 전체 클래스 7개 중 6개가 테마 그림(굿즈 1 · 농산물 2 · 블로그 2 · 구매대행 1 · 나머지 1개는 종이책 표지) · 3D 그림 24장 깨짐 없음 · 썸네일 안 크리스마스 꾸밈 0 · 상세 맨 위 테마 배너 5개(v3 · v4 · v5 · v8 · v14 — v2 는 미리보기 영상이 맨 위라 그대로) · 화면 오류 · 404 없음. 출연 영상 · 수강생 인터뷰는 마스터 ‘강사 소개’에서 넣으면 나타나요.

## 강사 페이지 예전 배경 · 영상 팝업 · 썸네일 예전 모양 · 눈 처음 OFF (2026-12-10 · 대표님 요청)

- **강사 페이지 배경** (`vod.js pageTeacher` = React `ui/store/TeachersPage.jsx`): 99c135b 전 모양으로 — 짙은 맨 위(`.vd-tp-hero` #17181c + 포인트 색 빛 · 사진 뒤 포인트 색 원 `.vd-tp-bg` · 작은 글 ‘DOOGO CLASS 강사’ `.vd-tp-k`) + 흰 본문. 칸 순서 · 숫자 · 강사 소개 · 경력 · 공유 단추는 그대로. **(같은 날 두 번째에 다시 바뀜 — 흰 바탕 위 둥근 짙은 카드 · 큰 사진 · 강사 소개부터 흰 바탕: 아래 칸)**
- **영상 팝업** (`vod.js tpPop` — 예전 화면 · React 같은 함수 · CSS `.vd-tpm`): 강사 출연 영상 · 수강생 인터뷰 썸네일을 누르면 화면 가운데 큰 재생 창(PC 최대 1100px · 화면 높이에 맞춘 16:9 · 휴대폰은 가로 꽉 차게 · 바탕 완전히 어둡게). 닫기: X(닫기) · ESC · 뒤로 가기 · 주소 # 바뀜 → 누른 썸네일로 포커스가 돌아가요(처음엔 바깥 누르기로도 닫혔는데 같은 날 두 번째에 없앴어요 — 아래 칸). 열린 동안 뒤 화면은 스크롤 · 포커스를 막아요(`inert`). 재생 주소는 예전처럼 youtube-nocookie · player.vimeo 만(`TP_SRC`) · 링크의 시작 시간(`t=78s` · `t=1107s` · `17m8s`)은 `start=`(비메오 `#t=`)로 이어서 그 장면부터 재생(`tStart`). 그 밖의 https 링크는 예전처럼 새 창.
- **문대표 값** (일회성 작업 `2026-12-10-moon-tprof` — 배포 때 한 번 · 마스터가 이미 넣은 칸은 안 건드리고 빈 칸만 채움): 강사 경력 10줄(대표님이 주신 그대로) · 출연 영상 3개(제목은 채널 이름만: ‘초월스토리 - 돈버는 사장님들’ · ‘이웃집사장’ · ‘돈맛’) · 수강생 인터뷰 2개(영상만 — 이름 · 한마디는 마스터 ‘강사 소개’에서 넣을 수 있어요). 바꾸려면 마스터 › 두고클래스 › 강사 소개.
- **썸네일 · 상세 배너 예전 모양으로**: 자동 테마 고르기(`TM_AUTO` · `TM_CAT` · `tmAuto`)를 없앴어요 — 사진을 안 올린 클래스는 모두 예전 모양(바탕색 + 포인트 색 + 강사 사진). 3D 테마는 마스터가 클래스 세팅 › 3. 썸네일 › ‘썸네일 그림’에서 직접 고를 때만(`p.thArt` · 빈 값 = ‘예전 모양 (기본 · 바탕색 + 강사 사진)’ · 예전 값 `none` · 모르는 값도 예전 모양 — `vod.js tmKey` · 예전 화면 `vdTmSel` = React `VdEditor.jsx ThArt`). 크리스마스 꾸밈도 다시 넣었어요(카드 BEST 산타 모자 · 상세 배너 트리 · 배너 이름표 모자 — 3D 테마를 고른 배너만 트리 없음).
  - 일회성 작업 `2026-12-10-thumb-old`: 운영 데이터에 이미 고른 `thArt` 가 있으면 지워요(결과에 지운 클래스 표시 · 없으면 건너뜀).
- **눈 내리기 처음 OFF** (`vod.js` 눈 꾸밈 v3): 들어올 때마다 무조건 OFF. 단추로 켜면 그 탭에서만 ON(`sessionStorage dc-snow = "on"` — 새로 고침해도 그 탭은 ON) · 새 탭 · 다시 방문하면 다시 OFF. 예전에 이 브라우저에 기억해 둔 값(localStorage)은 지워요.
- 테스트: vod-test(눈 처음 OFF · 켜기 · 끄기 · 예전 값 · `tmKey` 직접 고른 것만 · 크리스마스 CSS · 마스터 칸 · 강사 페이지 예전 배경 · 재생 주소 시작 시간 · 팝업 구조 · React 인라인 재생 없음 · 일회성 작업 2개) · 로컬 화면 확인(예전 화면 · React · PC · 휴대폰 — 팝업 열기 · X · ESC · 바깥 · # · 포커스 · 카드 31개 모두 예전 모양 · 배너 트리 · 모자 · 눈 OFF → ON → 같은 탭 ON → 새 창 OFF).
- **운영 배포** (2026-12-10 · main `effb403` · Vercel 빌드 READY · 대표님 ‘배포 진행해줘’): 일회성 작업 `2026-12-10-moon-tprof` 완료(경력 10개 · 출연 영상 3개 · 수강생 인터뷰 2개 넣음) · `2026-12-10-thumb-old` 건너뜀(고른 그림 없음 — 이미 모두 예전 모양). 운영 화면은 로그인 없이 보기만(PC · 휴대폰 · React 화면): 강사 페이지 짙은 배경 · 경력 10줄 · 출연 영상 3개(채널 이름) · 인터뷰 2개 · 팝업 1개만 열림(PC 1100px · 휴대폰 가로 꽉 차게) · X · ESC 로 닫힘 · 포커스 돌아옴 · 인터뷰 시작 시간 유지(`start=1107`) · 전체 클래스 카드 24개 모두 예전 모양(테마 0) · BEST 산타 모자 · 상세 배너 v3 · v8 · v14 예전 모양 + 트리 · 모자 · 새로 들어오면 눈 OFF · 화면 오류 · 4xx/5xx 없음.

## 강사 페이지 큰 사진 · 둥근 짙은 카드 · 강사 소개부터 흰 바탕 · 영상 팝업 바깥 눌러도 유지 · 전체 메뉴 아이콘 모두 3D (2026-12-10 두 번째 · 대표님 요청)

- **강사 페이지 모양** (`vod.js pageTeacher` = React `ui/store/TeachersPage.jsx` · CSS `.vd-tp-*`):
  - 화면 끝까지 꽉 차던 짙은 맨 위 → 흰 바탕 위 **살짝 둥근 짙은 카드**(`.vd-tp-hw` 안 `.vd-tp-hero` · #17181c · 모서리 PC 24px · 휴대폰 20px · 양옆 흰 여백 = 다른 칸과 같은 폭 `.vd-wrap`). 위치 줄(강사진 › 이름 `.vd-tp-bc`)은 카드 밖 흰 바탕에 회색 글씨.
  - **사진 훨씬 크게**: PC 사진 칸 420 → 540px(카드 왼쪽 · 아래 끝까지 닿게) · 휴대폰은 카드 가로 꽉 차게(예전 72% → 100% · 최대 460px). 사진 뒤 강사 색 동그라미(`.vd-tp-bg`)도 같이 커져요. 사진이 없으면 큰 이름 첫 글자.
  - **강사 소개 · 강사 경력은 카드 밖 흰 바탕으로**(`.vd-tp-body` 맨 앞 `#tp-about` · PC 두 칸(소개 | 경력) · 휴대폰 한 칸): 제목은 검정 + 강사 색 형광펜 밑줄(`.vd-tp-h` — ‘지금 진행 중인 강의’ 등 아래 칸 제목도 같은 모양) · 경력 앞 점도 강사 색. 강사마다 다른 색(`--c` · 문대표 민트)은 그대로.
  - 카드 안 내용 · 순서(‘DOOGO CLASS 강사’ · 이름 · 한 줄 소개 · #태그 · 링크 공유 · SNS · 숫자 클래스 / 출연 영상 / 수강생 인터뷰)는 그대로.
- **영상 팝업 바깥 눌러도 안 닫힘** (`vod.js tpPop` — 예전 화면 · React 같은 함수): 휴대폰에서 영상 위아래 검은 곳을 잘못 눌러 꺼지던 것 — 이제 X · ESC · 뒤로 가기 · 주소 # 바뀜으로만 닫혀요.
- **전체 메뉴 아이콘 모두 3D** (`vod.js drawerSecs` = React `ui/store/Shell.jsx` 같은 목록): 2D 색 칩이던 13개 + 마스터가 새로 만든 분야 그림을 기존 3D 그림과 같은 모양(유광 점토 느낌 · 256×256 투명 WebP)으로 새로 만들어 `assets/vod/cat/` 에 넣었어요 — `home`(돈되는 클래스) · `teachers`(강사진) · `myclass`(내 강의실) · `likes`(찜) · `coupon`(쿠폰) · `orders`(주문 · 결제 내역) · `help`(고객센터) · `about`(DOOGO CLASS 소개) · `partners`(두고 파트너스) · `doinggo`(두잉고) · `center`(강사센터) · `chat`(카카오톡 상담) · `logout`(로그아웃) · `etc`(마스터가 새로 만든 분야 — 그림이 정해진 6개 분야 밖). 색 칩(tone)은 그림이 없을 때만 쓰는 대비용으로 남겨 뒀어요. PC 메가 메뉴 · 파트너스 칩 그림은 그대로.
- 일회성 작업 없음(데이터 안 바뀜 · 화면 코드와 그림 파일만).
- 테스트: vod-test 1046개 통과(강사 페이지 구조 · 모양 CSS · 팝업은 X 로만 · 메뉴 항목 전부 그림 + 새 파일 14개 256×256 WebP) · React 빌드 · 로컬 화면 확인(예전 화면 · React · PC 1280 · 휴대폰 390 — 카드 PC 1200×602 · 모서리 24 · 사진 540×562 / 휴대폰 358×672 · 모서리 20 · 사진 358×379 · 강사 소개 · 경력 흰 바탕 · 팝업 바깥 4곳 눌러도 그대로 · X · ESC 로 닫힘 · 메뉴 아이콘 22개 모두 3D · 화면 오류 없음).
- **운영 배포** (2026-12-10 · main `265ede1` · Vercel 빌드 READY(59초) · 대표님 ‘배포 진행해줘’ · 새로 할 일회성 작업 없음 · 배포 전 백업 문서 392개): 운영 화면은 로그인 없이 보기만(PC · 휴대폰 · React 화면): 강사 페이지 둥근 짙은 카드(PC 1200×602 · 모서리 24 / 휴대폰 358×672 · 모서리 20) · 큰 사진(PC 540×562 / 휴대폰 358×379 · 사진 뜸) · 위치 줄은 카드 밖 · 강사 소개 · 경력 흰 바탕(제목 형광펜 · PC 두 칸 · 경력 10줄) · 영상 팝업 바깥 4곳 눌러도 그대로 · X · ESC 로 닫힘 · 전체 메뉴 아이콘 22개 모두 3D(256px 모두 뜸) · 새 그림 14개 200(image/webp) · 화면 오류 · 4xx/5xx 없음.

## 강사 카드 모토 두 줄 · ‘○○의 클래스 보기 →’ · 강사 클래스 모아 보기 · 숫자(클래스 · 전자책 · 종이책) · 사진 · 글씨 조금 더 크게 (2026-12-10 세 번째 · 대표님 요청)

- **강사 카드 모토** (`vod.js pageTeacher` = React `ui/store/TeachersPage.jsx` · `teacherView().motto` · CSS `.vd-tp-mt` · `.vd-tp-mq`): 숫자 아래 허전하던 곳에 가는 줄 하나 + 큰 글씨 두 줄(PC 30px · 태블릿 25px · 휴대폰 23px · 둘째 줄은 강사 색 — 문대표 민트).
  - 값: 마스터 › 두고클래스 › ‘강사 소개’ › **모토** 칸(새 칸 · 한 줄 소개 아래 · 한 줄에 하나씩 2줄 · 한 줄 24자까지 · 16자 안팎이 가장 보기 좋아요 · 저장 `tprof.motto` · ‘직접 세팅 N칸’에도 들어가요) → 비우면 기본 문구(`vod.js TP_MOTTO` — 강사 키로 찾고, 운영에서 만든 계정 id 를 쓰는 강사는 그 강사 클래스 id `p:v14` · `p:v15` · `p:v16` 으로 찾아요 → 둘 다 없으면 공통 문구 `TP_MOTTO0`).
  - 기본 문구(초안 — 마스터에서 언제든 바꿔요 · 강의에서 실제로 배우는 것만 · 수익 · 성과 숫자는 약속하지 않아요): 문대표 ‘남의 상품을 파는 셀러에서, / 내 브랜드를 만드는 대표로.’(대표님 문구 그대로) · AI 굿즈 크리에이터(`choi`) ‘그림 실력이 없어도, / AI 굿즈를 파는 크리에이터로.’ · 갓농부 ‘농산물을 파는 농부에서, / 브랜드를 파는 대표로.’ · 부알남 ‘쓰기만 하던 블로그에서, / 검색에 보이는 블로그로.’ · 시바쌤(`p:v14`) ‘소싱이 막막한 초보에서, / 첫 판매를 내는 셀러로.’ · 라이브 커머스 강사(`p:v15`) ‘카메라 앞이 낯선 초보에서, / 첫 라이브를 켜는 셀러로.’ · 루덴스(`p:v16`) ‘AI에게 묻던 사람에서, / 일을 맡기는 사람으로.’ · 그 밖의 강사 ‘직접 해 본 사람에게, / 처음부터 제대로 배워요.’
- **‘○○의 클래스 보기 →’** (모토 아래 강사 색 알약 · 휴대폰은 가로 꽉 차게 · `vod.js tClsHref`): 누르면 **그 강사 클래스만** 모아 보는 화면 `#/vod/c/teacher?t=<강사>`(강사 페이지 주소와 같은 이름 — 스토어 이름을 따로 쓰는 강사는 그 이름으로 · 예전 키 주소도 열려요).
  - `vod.js listView("teacher")` → 예전 화면 `listPage` = React `ui/store/ListPage.jsx List`: 제목 ‘○○의 클래스 N개’ · 한 줄 안내 · 위치 줄(강사진 › 강사 › 클래스) · 강사 페이지와 같은 목록(판매 중 · 오픈 예정 — 강의 · 전자책 · 종이책) · 종류가 둘 이상이면 종류 알약(전체 · 강의 · 전자책 · 종이책 + 개수 · `&k=cls|ebook|book`) · 정렬(인기순 · 찜 많은 순 · 최신순 · 할인율순 · 낮은 가격순) · 분야 알약은 안 보여요 · 위 메뉴는 ‘강사진’에 불 · 없는 강사면 ‘찾는 강사님이 없어요’ + 강사진 보기.
  - 서버 화면 규칙(`shared/screens.js`)은 그대로 — `/vod/c/teacher` 는 원래 있던 클래스 목록 화면(`vod-list`)으로 열려요.
- **숫자를 종류별로**: 예전 ‘클래스 N’(전자책 · 종이책까지 모두 센 수) → **클래스 · 전자책 · 종이책** 몇 개인지 따로 + 출연 영상 · 수강생 인터뷰(0 은 빠져요 · 많으면 다음 줄로). 누르면 그 칸으로(판매 중인 게 없고 오픈 예정만 있으면 ‘곧 열리는 강의’ 칸으로). 지금 운영의 문대표는 판매 중인 게 종이책 1권이라 ‘종이책 1’만 보여요(새 클래스 · 전자책을 열면 저절로 늘어나요).
- **사진 · 글씨 조금 더 크게**: PC 사진 칸 540 → 580px · 이름 52 → 60px · 한 줄 소개 19 → 21px · ‘DOOGO CLASS 강사’ 13 → 14px · #태그 13 → 14px · 공유 단추 32 → 34px · 숫자 26 → 30px(이름표 13 → 14px) / 태블릿 사진 420 → 460px(이름은 52px 그대로) / 휴대폰 이름 38 → 42px · 한 줄 소개 17 → 18px · 숫자 21 → 23px.
- 일회성 작업 없음(데이터 안 바뀜 — 모토는 마스터에서 저장할 때만 `tprof` 에 들어가요).
- 테스트: vod-test 1049개 통과(모토 기본 문구 · 강사 키 모양 · 두 줄 · 한 줄 18자 안 · 숫자 · 수익 낱말 없음 · 예전 화면 = React 구조 · 클래스 모아 보기 · 서버 화면 규칙 · CSS 크기 · 마스터 모토 칸) · React 빌드 · e2e React 47개 통과(새 주소 4개 — 강사 · 종류 + 정렬 · 스토어 이름 · 없는 강사) · 로컬 화면 확인(예전 화면 · React · PC 1280 · 태블릿 1024 · 휴대폰 390 — 강사 7명 모두 모토 · 숫자 · 클래스 보기 → 그 강사 클래스만(카드 수 맞음) · 종류 알약 · 정렬 · 위치 줄 · 없는 강사 · 가로 넘침 · 화면 오류 없음).
- **운영 배포** (2026-12-10 · main `3833246` · Vercel 빌드 READY(78초) · 대표님 ‘배포 진행해줘’ · 새로 할 일회성 작업 없음 · 배포 전 백업 문서 392개): 운영 화면은 로그인 없이 보기만(PC 1280 · 휴대폰 390 · React 화면): 강사 카드 PC 1200×643 · 사진 580×603 · 이름 60px · 한 줄 소개 21px · 숫자 30px / 휴대폰 카드 358×862 · 이름 42px · 숫자 23px · 모토 두 줄 카드 안(PC 30px · 휴대폰 23px · 둘째 줄 강사 색) · ‘○○의 클래스 보기’(PC 202×50 · 휴대폰 가로 꽉 314×52) → `/vod/c/teacher?t=…` 맨 위부터 · 위치 줄(강사진 › 강사 › 클래스) · 정렬 5개 · 분야 알약 없음 · 문대표 숫자 ‘종이책 1 · 출연 영상 3 · 수강생 인터뷰 2’ · 클래스 보기 1개(종이책) · 강사진 7명 모두 모토 · 숫자 · 버튼 · 그 강사 클래스만(카드 수 맞음) · 없는 강사 ‘찾는 강사님이 없어요’ · 가로 넘침 · 화면 오류 · 4xx/5xx 없음.

## 홈 ‘분야별로 골라 보는 클래스’ 맨 앞 ‘전체’ 탭 · 정한 강사 순서 · 새 분야 ‘자기개발’ · 종이책을 자기개발로 (2026-12-13 · 대표님 요청)

- **‘전체’ 탭** (`vod.js catTabs` · `allTabItems` · `CAT_ALL` · `ALL_LEAD` — 예전 화면 `catSecBody` = React `ui/store/HomePage.jsx CatSec` 같은 함수): 분야 탭 맨 앞에 ‘전체’가 생기고, 첫 화면에 들어오면 이 탭이 먼저 보여요(예전엔 첫 분야 탭 — 운영에선 부업 · 창업 탭에 종이책만 보였어요). 모든 분야의 판매 중인 강의 + 오픈 예정 강의가 다 들어가고, 전자책 · 종이책은 맨 뒤. → 같은 날 뒤 작업에서 분야별 칸은 **VOD 강의만**으로 바꿨어요(전자책 · 종이책 · LIVE · 오프라인 빼기 · 아래 ‘홈 분야별 칸은 VOD 강의만’).
  - 첫 줄 순서: 라이브 커머스 강사(`p:v15`) → 루덴스(`p:v16`) → 부알남(`p:v4`) → 갓농부(`p:v3` · `p:v8`) → 시바쌤(`p:v14`) — 강사마다 강의 하나씩(그 강사의 판매 중인 강의 중 가장 많이 팔린 것 · 판매 중인 강의가 없으면 오픈 예정 강의). 강사는 그 강사의 클래스 번호로 찾아요(강사 계정 이름은 코드에 안 적어요). 그다음 나머지 강의(많이 팔린 순) → 오픈 예정 → 전자책 · 종이책(많이 팔린 순).
  - 분야 탭은 지금처럼 앞 6개만 그리고 나머지는 ‘○○ 클래스 전체보기’로 · ‘전체’ 탭은 **모든 강의를 다** 그려요(`hcatCut` · `hcatRow` — 가로로 넘기는 줄 · ‹ › 단추). 탭 아래 글자는 ‘전체 클래스 보기 N’ → `#/vod/c/all`(`hcatMore`).
  - 마스터 › 두고클래스 › 홈 꾸미기 › 분야별(예전 화면 `admin.js` = React `ui/center/MasterStore.jsx`): ‘전체’ 탭도 다른 탭처럼 ‘맨 앞’ · ↑ ↓로 순서 고정 · 빼기 · 켜고 끄기 · 탭 순서 바꾸기가 돼요(안내 `HM_ALL_NOTE` · ‘여기까지 첫 화면 탭에 보여요’ 줄은 분야 탭만 · 분야 개수에는 ‘전체’를 안 세요). 예전에 저장한 탭 순서에 ‘전체’가 없으면 맨 앞에 붙어요.
- **새 분야 ‘자기개발’** (`vod.js CATS` 맨 뒤 — key `self` · 아이콘 `sprout` · 색 #ff5c70): 새 3D 그림 `assets/vod/cat/self.webp`(다른 분야 그림과 같은 유광 점토 느낌 · 새싹이 난 화분 · 256×256 투명 WebP · 7KB)를 전체 메뉴 · PC 메가 메뉴 · 파트너스 칩에 써요(`MG_IMG`). 분야 화면 `#/vod/c/self` · 공유 미리보기 제목(`api/_lib/ogvod.js CATS`)도 같이. 이름 · 켜고 끄기는 마스터 › 두고클래스 › 카테고리에서 다른 분야처럼 바꿔요.
- **문대표 종이책(b1) 분야**: 부업 · 창업(`biz`) → 자기개발(`self`) — `vod.js MOON_BOOK` = `api/_lib/books.js` 같은 값. 홈 ‘분야별’의 부업 · 창업 탭은 판매 중인 게 없으면 저절로 숨어요(그 분야 강의를 열면 다시 보여요).
- **운영 데이터는 일회성 작업 `2026-12-13-self-cat`** (배포 때 한 번 · `api/_lib/oneoff.js selfCat` = 화면 `vod.js seedV25` 같은 규칙 · 결과에 한 일 표시): 분야 목록에 ‘자기개발’이 없을 때만 맨 뒤에 켜서 넣어요(같은 key 나 띄어쓰기 빼고 같은 이름이 이미 있으면 그대로) · 종이책 b1 은 분야가 처음 값(`biz`)일 때만 자기개발로(마스터가 다른 분야로 바꿨으면 그대로) · 분야 목록이 아직 저장 전이면 아무것도 안 바꿔요(새 분야만 넣으면 기본 분야가 사라지니까) · `v25` 표시.
  - 원래 있던 ‘커리어 · 자기계발’(`career`) 분야는 그대로 두었어요(지금 그 분야 강의는 없어 탭에 안 보여요).
- **강사 카드 사진 칸(`vod.css .vd-tc-ph`)은 양옆을 자리에서도 잘라요(`overflow-x: clip`)**: 칸보다 넓은 사진(4:5 사진 등)이 강사진 줄의 가로 스크롤 너비를 9px쯤 늘려서, 줄 아래 진행 막대 길이가 사진이 언제 뜨느냐에 따라 조금 달랐어요(‘전체’ 탭이 강사 사진을 먼저 불러오면서 e2e 예전 화면 = React 비교에서 드러남 · 79.26% ↔ 79.73%). 보이는 모습은 그대로예요(`clip-path`가 이미 양옆을 자르고 있었어요 · 마우스 올림까지 바뀌기 전후 화면이 똑같은 것 확인) · 머리가 칸 위로 나오는 것(위 12%)도 그대로 · 옛 브라우저는 `overflow: visible` 그대로.
- 테스트: vod-test 1054개 통과(‘전체’ 탭 순서 — 강사 순서 · 강사마다 하나 · 판매 중 먼저 · 오픈 예정 · 전자책 · 종이책 맨 뒤 · 예전 설정에 ‘전체’ 붙이기 · 고정 · 빼기 · 6개 자르기는 분야 탭만 · 예전 화면 = React = 마스터 연결 · 새 분야 · 그림 파일 · 종이책 분야 · `seedV25` · 일회성 작업 7가지 경우 · 작업 순서 · 강사 카드 사진 칸 `overflow-x: clip`) · React 빌드 · e2e React(예전 화면 = React 비교) 47개 통과 · 로컬 화면(예전 · React × PC · 휴대폰): 탭 순서(전체 → 분야들 → 자기개발) · 처음엔 ‘전체’ 탭 · 정한 강사 순서 · ‘전체 클래스 보기 N’ → `#/vod/c/all` · 자기개발 탭 = 종이책 · ‘자기개발 클래스 전체보기’ → `#/vod/c/self` · 메뉴 3D 아이콘(PC 메가 메뉴 · 휴대폰 전체 메뉴) · 가로 넘침 없음 · 오류 없음.
- **운영 배포** (2026-12-13 · main `bf81790` · 대표님 승인 ‘다하면 최종배포 진행까지’): 빌드 완료(READY) · 배포 전 백업(문서 397개 · 1340KB) · 일회성 작업 `2026-12-13-self-cat` 완료(‘자기개발 분야 추가 (맨 뒤 · 켜짐)’ · ‘종이책 b1 분야 biz → self’). 운영 화면 확인(읽기만 · 예전 화면 · React × PC · 휴대폰): 탭 ‘전체 10 · 쇼핑몰 · 커머스 2 · 마케팅 · 브랜딩 2 · AI · 콘텐츠 2 · 자기개발 1’(부업 · 창업 탭은 판매 중인 게 없어 저절로 숨음) · 처음엔 ‘전체’ 탭 · 순서 `p:v15` → `p:v16` → `p:v4` → `p:v3` → `p:v14` → 나머지(`p:v2` · `p:v5` · `p:v8` · `p:v9`) → 종이책 `b1` · ‘전체 클래스 보기 10’ → `#/vod/c/all` · 자기개발 탭 = 종이책 · 메뉴 3D 아이콘 `self.webp` 뜸 · `#/vod/c/self` ‘자기개발 1개’ · 가로 넘침 · 오류 없음.
  - 남은 것(이때는 바꾸지 않음): `#/vod/c/all` 화면은 판매 중인 7개만 보여요(오픈 예정 3개는 ‘오픈 예정’ 화면) — 홈 버튼 숫자 10(오픈 예정 포함)과 달라요. 메가 메뉴에는 강의가 없는 분야(부업 · 창업 · 재테크 · 커리어 · 자기계발)도 숫자 없이 보여요(마스터 › 두고클래스 › 카테고리에서 끌 수 있어요). → 다음 작업(아래 ‘커리어 · 자기계발 끄기 · 전체보기 숫자’)에서 숫자는 화면에 맞추고 커리어 분야는 껐어요.

## ‘커리어 · 자기계발’ 분야 끄기 · ‘전체 클래스 보기’ 숫자 = 그 화면 개수 (2026-12-13 · 대표님 요청)

- **‘커리어 · 자기계발’(`career`) 분야 끄기 — 지우지 않고 꺼요**: 새로 생긴 ‘자기개발’(`self`)과 이름이 겹치고 강의도 없어서요. 메가 메뉴(PC) · 전체 메뉴(휴대폰) · 분야 칸 · 홈 ‘분야별’ 탭 · 전체 클래스 화면 알약에서 빠져요. `#/vod/c/career` 로 바로 들어오면 ‘찾는 분야가 없어요’(누르는 곳은 이제 없어요). 마스터 › 두고클래스 › 카테고리에서 다시 켤 수 있어요.
  - **첫 화면 ‘카테고리 바로가기’ 아이콘**: 커리어 아이콘(→ `#/vod/c/career`)도 끄고, 그 자리에 ‘자기개발’ 아이콘(`self.webp` → `#/vod/c/self`)을 넣었어요 — 꺼진 분야로 가는 아이콘을 남기면 누르면 ‘찾는 분야가 없어요’가 떠서요. 아이콘 수는 그대로예요. 마스터 › 두고클래스 › 홈 꾸미기 › 카테고리 바로가기에서 바꿀 수 있어요.
  - 처음 값(`vod.js CATS` · `TILES`): 커리어는 `on: false` 로 남겨 두고(예전 데이터 · 마스터 목록과 맞추려고) · 바로가기 12개 중 커리어 자리를 자기개발로(`seedTiles`).
  - **운영 데이터는 일회성 작업 `2026-12-13-career-off`** (배포 때 한 번 · `api/_lib/oneoff.js careerOff` = 화면 `vod.js seedV26` 같은 규칙 · 결과에 한 일 표시): 커리어 분야가 켜져 있으면 끄기(이미 꺼져 있거나 없으면 그대로) · 커리어 아이콘이 켜져 있을 때만 끄고 바로 뒤에 자기개발 아이콘 넣기(자기개발 아이콘이 이미 있거나 · 자기개발 분야가 없거나 꺼져 있으면 안 넣음 · 마스터가 아이콘을 이미 껐으면 아무것도 안 바꿈) · 분야 목록 · 아이콘 목록이 아직 저장 전이면 그대로 · `v26` 표시.
- **‘전체 클래스 보기 N’ 숫자 = 누르면 가는 화면의 개수** (`vod.js allPageN` · `hcatNum` — 예전 화면 `catSecBody` = React `ui/store/HomePage.jsx CatSec` 같은 함수): 예전엔 탭에 보이는 카드 수(오픈 예정 포함 · 운영 10)를 적었는데, 누르면 가는 `#/vod/c/all` 은 판매 중인 것만(운영 7) 보여서 달랐어요. 이제 숫자는 전체 클래스 화면이 세는 방식(`allAvail` · `gItems` — 화면 `allView` 와 같은 함수)으로 세요 → ‘전체’ 탭 = `#/vod/c/all` 개수 · 분야 탭 ‘○○ 클래스 전체보기 N’ = `#/vod/c/<분야>` 개수. 탭 칩의 숫자(전체 8 등)는 그 탭에 보이는 카드 수 그대로예요(오픈 예정 포함).
- 테스트: vod-test 1057개 통과(숫자 = 화면 개수 · 분야 · 꺼진 분야 · `?tab` 과 상관없음 · 예전 화면 = React 연결 · 커리어 `on: false` · 바로가기 12개 자기개발 자리 · `seedV26` 6가지 경우 · 일회성 작업 순서 · 7가지 경우 · 두 번 돌려도 그대로) · React 빌드 · e2e React(예전 화면 = React 비교) 47개 통과 · 로컬 화면(시험 DB에 일회성 작업을 돌린 복사본 · 예전 · React × PC · 휴대폰): 바로가기 10개 중 커리어 자리에 자기개발 · 탭 ‘전체 8 · 커머스 2 · 마케팅 2 · AI 2 · 자기개발 1’(커리어 없음) · ‘전체 클래스 보기 7’ → `#/vod/c/all` 7개 · 커머스 ‘전체보기 2’ = 화면 2개 · 자기개발 1 = 1개 · PC 메가 메뉴 · 휴대폰 전체 메뉴 · 전체 클래스 화면 알약에 커리어 없음 · `#/vod/c/career` ‘찾는 분야가 없어요’ · 오류 없음.
- **미리보기 배포** (next `f1a94a0` · Vercel 빌드 READY): 시험용 DB에서 일회성 작업 `2026-12-13-career-off` 완료(문서 1개 · ‘커리어 · 자기계발 분야 끔 (지우지 않음)’ · ‘커리어 아이콘 끔’ · ‘자기개발 아이콘을 커리어 아이콘 자리에 넣음’) — 운영 DB는 운영 배포 때 한 번 돌아요.
- **운영 배포** (2026-12-13 · main `e435b6b` · Vercel 빌드 READY(84초) · 대표님 ‘배포 진행해줘’): 배포 전 백업(문서 397개 · 1340KB) · 일회성 작업 `2026-12-13-career-off` 완료(문서 1개 · ‘커리어 · 자기계발 분야 끔 (지우지 않음)’ · ‘커리어 아이콘 끔’ · ‘자기개발 아이콘을 커리어 아이콘 자리에 넣음’). 운영 화면 확인(읽기만 · 예전 화면 · React × PC · 휴대폰): 첫 화면 바로가기 10개(전체 · VOD 강의 · 부업·창업 · 쇼핑몰·커머스 · 마케팅·브랜딩 · AI·콘텐츠 · 재테크 · 자기개발 · 전자책 · 오픈 예정 — 커리어 없음) · 분야별 탭 ‘전체 10 · 쇼핑몰 · 커머스 2 · 마케팅 · 브랜딩 2 · AI · 콘텐츠 2 · 자기개발 1’ · ‘전체 클래스 보기 7’ = `#/vod/c/all` 7개 · 분야 탭 ‘전체보기’ 2 · 2 · 2 · 1 = 분야 화면 2 · 2 · 2 · 1 · PC 메가 메뉴 · 휴대폰 전체 메뉴 · 전체 클래스 화면 분야 알약에 커리어 없음 · 홈(끝까지) · 메가 메뉴에 `#/vod/c/career` 링크 0개 · 직접 들어오면 ‘찾는 분야가 없어요’ · 가로 넘침 · 화면 오류 · 4xx/5xx 없음.

## 홈 ‘분야별’ 칸은 VOD 강의만 — 전자책 · 종이책 · LIVE · 오프라인 빼기 (2026-12-13 · 대표님 요청)

- **왜**: 운영 휴대폰 홈 ‘분야별로 골라 보는 클래스’ › ‘전체’ 탭에 문대표 종이책 카드가 보였어요(앞 작업에서 ‘전체’ 탭 맨 뒤에 전자책 · 종이책을 넣었고, 종이책 분야를 ‘자기개발’로 옮겨 ‘자기개발’ 탭에도 종이책만 있었어요). 대표님: 클래스 분야 칸에는 전자책이 안 보이고 모두 VOD 만.
- **바뀐 것** (`vod.js hcatVod` · `allTabItems` · `catTabs` — 예전 화면 `catSecBody` = React `ui/store/HomePage.jsx CatSec` 같은 함수): ‘전체’ 탭 · 분야 탭 모두 VOD 강의(`typeOf(p) === "vod"`)만 — 판매 중 + 오픈 예정 VOD. 전자책 · 종이책 · LIVE · 오프라인은 빠져요. 정한 강사 순서 · 많이 팔린 순 · 고정 · 빼기는 그대로.
  - 마스터가 예전에 ‘전체’ 탭이나 분야 탭에 전자책 · 종이책을 고정해 뒀어도(홈 꾸미기 › 분야별) 홈에는 안 나와요(고정한 VOD 는 그대로 맨 앞). 마스터 홈 꾸미기 › 분야별 목록도 같은 함수라 홈과 똑같이 VOD 만 보여요 · ‘전체’ 탭 안내 글(`admin.js HM_ALL_NOTE` — React `MasterStore.jsx` 도 같은 글)도 ‘VOD 강의’로.
  - VOD 가 하나도 없는 분야 탭은 홈에서 저절로 숨어요 → 지금 운영에선 ‘자기개발’ 탭(종이책뿐)이 홈 분야별에서 빠져요. 자기개발 분야로 VOD 강의를 열면 다시 보여요. 메뉴(PC 메가 메뉴 · 휴대폰 전체 메뉴) · 바로가기 아이콘 · `#/vod/c/self` 화면에는 자기개발이 그대로 있어요.
- **그대로인 것**: 전자책 메뉴(첫 화면 ‘전자책’ 아이콘 → `#/vod/c/all?tab=ebook`) · 전체 클래스 화면(`#/vod/c/all` — 전자책 · 종이책 탭 포함) · 분야 화면(`#/vod/c/<분야>`) · 강사 페이지에는 전자책 · 종이책이 그대로 보여요. 탭 아래 ‘전체 클래스 보기 N’ 숫자도 누르면 가는 `#/vod/c/all` 개수 그대로예요(운영 7 = VOD 6 + 종이책 1).
- 운영 데이터는 바꾸지 않아요(코드만 · 일회성 작업 없음).
- 테스트: vod-test 1057개 통과(가짜 강의에 전자책 · 종이책 · LIVE · 오프라인 · 오픈 예정 전자책을 넣고 ‘전체’ · 분야 탭에 VOD 만 · 예전에 고정한 종이책 · LIVE · 전자책도 빠짐 · 종이책뿐인 분야 탭은 비어서 숨음 · 마스터 안내 글) · React 빌드 · e2e React(예전 화면 = React 비교) 47개 통과 · 로컬 화면(시험 DB · 예전 화면 · React × PC · 휴대폰): 분야별 탭 ‘전체 7 · 쇼핑몰 · 커머스 2 · 마케팅 · 브랜딩 2 · AI · 콘텐츠 2’(예전엔 ‘전체 8’ · ‘자기개발 1’) · 탭마다 카드가 모두 VOD(‘전체’에 오픈 예정 VOD 1개 포함) · ‘전체 클래스 보기 7’ → `#/vod/c/all` 7개(VOD + 종이책) · 분야 ‘전체보기’ 숫자 = 분야 화면 개수 · 전자책 메뉴(`#/vod/c/all?tab=ebook`)에 종이책 그대로 · 가로 넘침 · 화면 오류 · 4xx/5xx 없음.
- **미리보기 배포** (next `7c8a8b6` · Vercel 빌드 READY): 시험용 DB ‘새로 할 일회성 작업 없음’(코드만 바뀌어서 그대로). 운영에 올리면 분야별 탭은 ‘전체 9 · 쇼핑몰 · 커머스 2 · 마케팅 · 브랜딩 2 · AI · 콘텐츠 2’가 될 거예요(지금 운영 ‘전체 10’에서 종이책 1개 빠짐 · 자기개발 탭 숨음).
- **운영 배포** (2026-12-13 · main `dff5dc1` · Vercel 빌드 READY(77초) · 대표님 ‘배포해줘’): 배포 전 백업(문서 397개 · 1340KB) · 새로 할 일회성 작업 없음 · 빠진 기본값 바뀐 것 없음. 운영 화면 확인(읽기만 · 예전 화면 · React × PC · 휴대폰): 분야별 탭 ‘전체 9 · 쇼핑몰 · 커머스 2 · 마케팅 · 브랜딩 2 · AI · 콘텐츠 2’(종이책 빠짐 · 자기개발 탭 숨음) · 탭마다 카드가 모두 VOD(‘전체’에 오픈 예정 VOD 3개 포함 · 줄 맨 끝까지 넘겨도 종이책 없음) · ‘전체 클래스 보기 7’ → `#/vod/c/all` 7개(VOD + 종이책) · 분야 ‘전체보기’ 2 · 2 · 2 = 분야 화면 개수 · 전자책 메뉴(`#/vod/c/all?tab=ebook`)에 종이책 그대로 · 가로 넘침 · 화면 오류 · 4xx/5xx 없음.

## 부알남 계정 하나로 — 지원서로 새로 만든 같은 강사 계정 합치기 (2026-12-14 · 대표님 요청)

- **왜**: 부알남 강사님이 두고 파트너스 강사 지원서로 처음부터 다시 지원했어요(예전 부알남 계정 `logic` 은 지원서 없이 마스터가 만든 계정 · 계약 미등록). 이미 부알남 계정이 있어 마스터가 VOD 강사 등록 때 보이는 이름을 ‘(실명) 강사’로 바꿔 새 계정을 만들었고, 그래서 강사 계약 · 서류 표와 강사 목록에 같은 로그인 이름으로 두 줄(부알남 · 새 계정 ‘전자 계약 서명 대기 · A’)이 생겼어요. 대표님: 이번에 지원한 계정이 곧 부알남이니 DB 가 겹치지 않게 한곳으로.
- **일회성 작업 `2026-12-14-bual-merge`** (`api/_lib/oneoff.js bualMerge` · 배포 때 한 번):
  - **찾기**: 부알남 계정(`logic`)과 로그인 이름이 같은 사용 중 계정, 또는 활동명 ‘부알남’ 지원서로 만든 사용 중 계정 — 딱 하나일 때만 합쳐요.
  - **부알남(`logic`)으로 옮기는 것**: 강사센터 로그인(새 계정의 이름 · 전화번호 뒷자리 · 강사님이 바꾼 비밀번호 — 부알남 계정에 따로 있던 바꾼 비밀번호는 지움) · 전자 계약 요청(서명 대기면 대상 강의 이름 속 새 계정 보이는 이름을 ‘부알남’으로 바꾸고 요청을 새로 해서, 강사님이 다음 로그인 때 ‘부알남 VOD 클래스’ 계약 창을 봐요) · 서명한 계약서(있으면 — 주민등록번호 암호문은 부알남 계정 열쇠로 다시 잠가요) · 계약 비율(계약 보낸 때부터 · 예전 부알남 비율은 기록으로 남아 그 전 주문은 예전 비율 그대로) · 계약 서류 칸(부알남 칸이 이미 있으면 빈 칸 · 전자 서명 서류만 채움) · 연락처(이번 지원서 값이 먼저) · 정산 받을 정보(더 나중에 저장한 쪽 하나) · 지원서 · 파트너 연결 · 코치 · 부알남에 닫혀 있던 영역(새 계정에 열려 있던 것만) · 홈 꾸미기 · 순서 · 지급 기록에 남은 새 계정 표시.
  - **그대로**: 부알남 보이는 이름 · 강사 페이지(소개 · 사진) · 클래스 · 이미 열린 영역 · 브랜드.
  - **지움**: 새 계정 문서 · 그 계정 콘텐츠 · 빈 기수 문서(배포 전 백업에는 남아요).
  - **멈춤(아무것도 안 바꾸고 결과에 ‘확인 필요’)**: 후보가 없거나 둘 이상 · 새 계정에 클래스 · 수강생 · 기수 · 이용료 · 정산 기록이 있음 · 새 계정 로그인 이름이나 뒷자리가 빔 · 합친 로그인(이름 + 뒷자리)이 다른 계정과 겹침 · 부알남 계정 없음. 결과 글에는 이름 · 연락처를 쓰지 않아요.
  - 서명한 계약서의 주민등록번호를 열거나 다시 잠글 열쇠가 없을 때만 아무것도 안 바꾸고 다음 배포 때 다시 돌아요.
- **일회성 작업 실행기 보완** (`api/_lib/init.js runPendingOps`):
  - 지우기는 다른 쓰기가 다 된 다음에만 — 그새 겹친 변경으로 하나라도 못 쓰면 이번엔 지우지 않고, 작업이 기록되지 않아 다음 배포 때 그때 데이터로 다시 돌아요(옮길 정보를 다 쓰기 전에 계정부터 지우지 않게).
  - `esign:` 전자 계약 상자는 파일 빼기 없이 그대로 저장 — 서명 그림이 그대로 남아 계약서 PDF · 확인 화면이 읽어요(전자 계약 API 가 직접 쓰는 방식과 같게).
- 테스트: vod-test 1069개 통과(새 12개 — 가짜 이름 · 가짜 주민번호로 합친 뒤 로그인 · 계약 요청 · 비율 기록 · 서류 · 지원서 · 지움 · 결과 글에 개인 정보 없음 · 두 번 돌려도 그대로 · 찾기와 멈춤 경우들 · 서명한 계약서 다시 잠금 · 열쇠 없으면 다음 배포 때 다시 · 부알남 요청이 더 나중이면 그대로 · 겹친 변경으로 지우기를 못 한 채 다시 돌아도 같은 결과(서명 횟수 · 보관함 · 비율 기록을 두 번 더하지 않음) · 실행기 지우기 순서 · 실제 실행기로 돌린 뒤 새 뒷자리 로그인 · 전자 계약 목록 · 마스터 주민번호 확인) · React 빌드 · 로컬 리허설(시험 DB 복사본 · Next 서버): 활동명 ‘부알남’ · 같은 로그인 이름으로 지원서 → 마스터가 VOD 강사 등록(보이는 이름 ‘… 강사’ · A 방식 계약 보냄) → 계약 표에 같은 로그인 이름 두 줄 → 일회성 작업 → 한 줄 ‘부알남 · 계약 중 · 전자 계약 서명 대기 · A’ · 지원서 카드 계정 = 부알남(클래스 2개 그대로) · 새 뒷자리로 로그인 → ‘부알남 강사님, 두고클래스 입점을 환영해요!’ · 대상 강의 ‘부알남 VOD 클래스’ · A 방식 · 예전 뒷자리로는 로그인 안 됨 · 화면 오류 없음.
- 운영에선 부알남이 계약 미등록이라, 합친 뒤 계약 표에는 부알남 한 줄 ‘계약 미등록 · 전자 계약 서명 대기 · A’만 남을 거예요.
- **미리보기 배포** (next `e90a39f` · Vercel 빌드 READY(67초)): 시험용 DB 일회성 작업 `2026-12-14-bual-merge` ‘합칠 새 계정을 못 찾았어요 … 그대로’(시험용 DB 에는 겹친 계정이 없어서 · 문서 0개) · 빠진 기본값 바뀐 것 없음.
- **운영 배포** (2026-12-14 · main `ed8570a` · Vercel 빌드 READY(88초) · 대표님 ‘배포해줘’): 배포 전 백업(문서 402개 · 1366KB) · 일회성 작업 `2026-12-14-bual-merge` 완료(문서 5개 · ‘새 계정 아이디 · 전화번호 뒷자리 그대로’ · ‘A 방식 · 서명 대기’ · 연락처 2칸 새 계정 값으로 · ‘A 방식 계약 비율을 부알남에 (계약 보낸 때부터 · 예전 부알남 비율은 기록으로)’ · 지원서 1개 · 새 계정 문서 · 콘텐츠 지움 · 대상 강의 이름에는 새 계정 보이는 이름이 없어 그대로 · 서명한 계약서 · 계약 서류 칸 · 파트너 연결 · 스토어 목록에는 옮길 것 없음) · 빠진 기본값 바뀐 것 없음. 운영 공개 데이터 확인(읽기만 · 익명 `/api/bootstrap`): 새 계정 문서 없음 · 그 계정 id 언급 0 · 부알남(`logic`) 사용 중 · 보이는 이름 부알남 · 클래스 2개 · 강사진에 한 번.

## 네이버페이 · 카카오페이 ‘승인’ 연락 → 실제 토스 결제창 확인 (2026-12-14 · 대표님 요청)

- **왜**: 토스페이먼츠에서 두고클래스 네이버페이 · 카카오페이가 승인됐다는 연락. 대표님: 시험용 환경부터 결제 화면의 ‘준비 중’을 풀어 바로 고를 수 있게 하고, 실제로 결제창이 되는지 최종 확인. 토스에서 따로 받은 새 키는 없어요 — 같은 상점(MID `doogoclass`)에 결제수단만 더해지는 거라 키는 그대로예요.
- **코드는 바꿀 것 없음**: 서버 `TOSS_METHODS` 에 `naver,kakao` 가 있으면 ‘준비 중’ 칸(`vod.js PAY_SOON`)이 없어지고 토스페이 다음 자리에서 바로 골라요(React 결제 화면도 같은 `payOpts`). 결제창 요청은 `method: CARD` · `card.flowMode: DIRECT` · `easyPay: NAVERPAY | KAKAOPAY` — 토스 v2 SDK 안의 코드 이름과 같아요.
- **시험용 환경 (미리보기 · 시험 DB)**: 미리보기 `TOSS_METHODS` 는 이미 `transfer,toss,naver,kakao,card,vbank`. 체험 회원으로 VOD 결제 화면(예전 화면 · React × PC · 휴대폰): 퀵계좌이체 · 토스페이 · 네이버페이 · 카카오페이 · 카드/간편결제 · ‘준비 중’ 0개 · 배지 그림 뜸 · 네이버페이 · 카카오페이 고르기 됨 · ‘결제하기’ → 서버 결제 준비 200 → 결제창 요청 `CARD · DIRECT · NAVERPAY` / `KAKAOPAY` (가짜 결제창이 취소로 돌려줌) → 결제 대기 취소 200 · ‘결제를 취소했어요. 주문은 만들어지지 않았어요.’ · 화면 오류 없음 · 남은 주문 없음. 미리보기 키는 화면 보기용이라 진짜 토스 창은 안 열려요.
- **실제 토스 결제창 (운영 라이브 공개 키 · 결제 없이 창만 · 우리 서버 · DB 엔 요청 안 함)** — 새 스크립트 `scripts/toss-pay-check.js`: 운영 `/api/vod-config` 의 공개 클라이언트 키(출력 안 함)로 우리 결제 화면 버튼과 같은 요청을 보내 토스 결제창이 그 간편결제 창으로 넘어가는지 봐요. 간편결제 로그인 · 인증을 안 하니 돈이 나가지 않아요.
  - 결과 (2026-12-14 · PC · 휴대폰 같음): 토스페이 = **열림**(토스페이 창으로 넘어감) · 네이버페이 · 카카오페이 = **안 켜짐** — 토스 결제창에 ‘일시적인 오류가 발생했습니다. 지원되지 않는 간편결제 수단입니다.’ · 카드 통합결제창 ‘간편결제’ 목록 = 토스페이만 · 대조: 없는 코드 `FOOPAY` = SDK 가 바로 `INVALID_PARAMETERS 간편결제 입력정보가 올바르지 않습니다.`(그러니 우리 코드 이름은 맞아요) · 계약 안 한 페이코(`PAYCO`)도 같은 ‘지원되지 않는’ 오류.
  - 뜻: 토스가 우리 라이브 상점에 네이버페이 · 카카오페이를 아직 켜지 않았어요(‘승인’ 연락과 실제 개통 사이). 지금 운영에 넣으면 손님이 이 오류를 봐요 → **운영은 ‘준비 중’ 그대로 · 운영 `TOSS_METHODS` 는 `transfer,toss,card,vbank` 그대로**(바꾸지 않았어요).
  - 다음: 토스에 실제 개통(상점관리자 결제수단 현황 · 남은 절차 · 개통일) 확인 → `node scripts/toss-pay-check.js` 로 둘 다 ‘열림’이면 → 운영 `TOSS_METHODS=transfer,toss,naver,kakao,card,vbank` 로 바꾸고 다시 배포(값만 바꾸면 반영 안 돼요 · 대표님 ‘배포해’ 뒤).
  - **2026-12-15 다시 확인**: 같아요(PC · 휴대폰 모두 네이버페이 · 카카오페이 ‘지원되지 않는 간편결제 수단’ · 토스페이만 열림). 토스 답: 개통까지 2주쯤. **대표님 결정: 토스 완료 뒤 배포** — 대표님이 토스 완료를 알려 주면 `toss-pay-check.js` 로 둘 다 ‘열림’을 본 뒤 다시 묻지 않고 운영 `TOSS_METHODS` 를 바꿔 배포하고, 운영 결제 화면에서 ‘준비 중’이 없어졌는지 확인해요(그때 next 에 다른 작업이 섞여 있으면 그것만 물어봐요). 그 전에는 운영 값을 바꾸지 않아요.
  - 사용법 (`class/` 에서 · Playwright 필요 · `js` · `apigw` · `payment-gateway` · `log` · `event.tosspayments.com` 에 나갈 수 있어야 해요): `node scripts/toss-pay-check.js` (운영) · `--base <사이트 주소>`(그 사이트 키로) · `--mobile`(휴대폰 화면도) · `--shots <폴더>`(결제창 화면 사진). 줄마다 ‘열림’ · ‘안 켜짐’ · ‘알 수 없음’, 간편결제 하나라도 ‘열림’이 아니면 끝 코드 2.
- **안내 글 정리** (예전 화면 = React): 마스터 환불 · 취소 관리 › 결제(PG) 연결 안내의 결제수단 예를 지금 운영 값 `transfer,toss,card,vbank` + ‘네이버페이 · 카카오페이는 토스 실제 결제창에서 열리는 걸 확인한 뒤에 더해요’로(`admin.js` · `MasterOrders.jsx`) · VOD 전시 설정의 무통장 ‘받지 않아요’ 안내 속 결제수단을 ‘토스페이먼츠 결제창(결제 화면에 열린 수단: 퀵계좌이체 · 토스페이 · 카드/간편결제 · 가상계좌 등)’으로(`admin.js` · `MasterStore.jsx` · 예전엔 아직 안 열린 네이버페이 · 카카오페이가 적혀 있었어요) · 코드 주석(`api/_lib/toss.js` · `vod.js PAY_SOON`)에 이 확인 결과.
- 테스트: vod-test 1069개 통과(무통장 ‘받지 않아요 — ’ 안내 모양 그대로) · React 빌드 · e2e `pay` 16개 통과(결제수단 순서 · 배지 · ‘준비 중’ · 결제창에 넘기는 값 · 예전 화면 = React). 운영 환경 변수 · 운영 배포는 건드리지 않았어요.

## 스토어 팝업 — 12월 31일 (목) 정식 런칭 티켓 (2026-12-17 · 대표님 요청)

- **2026-12-28**: 이 티켓은 좌우로 넘기는 슬라이드 팝업의 2장이 됐어요(1장 ‘2027 강사 공개 모집’) — 아래 ‘2027 강사 공개 모집 · 슬라이드 팝업 …’ 절. 닫기 · 오늘 하루 보지 않기는 팝업 아래 띠로 옮겼어요.
- **왜**: 대표님 — 홈 팝업을 ‘12월 31일 (목) 최종 런칭’으로 · 토스페이먼츠 심사가 끝났으니 심사 안내 대신 다른 느낌으로 · 색 톤은 지금 그대로.
- **글** (`vod.js POP_DEF`): 머리말 ‘두고클래스 정식 런칭’ · 제목 ‘12월 31일 (목) / 정식 런칭합니다’ · 설명 ‘정식 오픈 준비를 모두 마쳤어요. / 새해에는 두고클래스에서 함께 배워요!’ · 버튼 ‘클래스 둘러보기’. 토스페이먼츠 그림 · PG 심사 · ‘12월 중순’ 문구는 뺐어요(그림 파일 `assets/vod/pop-tosspayments.png` 은 남겨 둬요 · 쓰지 않음).
- **모양 ‘런칭 티켓’** (`vod.js popLaunchHtml` · `vod.css .vd-pop-ln · .vd-pln-*`): 위는 지금처럼 남색 → 파랑 · 제목 첫 줄(날짜)은 하늘색 · 오른쪽에 살짝 기운 달력 카드(‘12월 / 31 / 목요일’) · 아래는 흰 티켓 꼬리(점선 · 양옆 반원 홈 — 그림자는 바깥 틀 `.vd-pln-sh` 에) 왼쪽 ‘정식 런칭까지 D-14’ · 오른쪽 파란 버튼 ‘클래스 둘러보기’ · 카드 아래 ‘오늘 하루 안보기’. 휴대폰은 글 · 달력이 작아져요 · 움직임 줄이기 설정이면 달력이 안 움직여요. X · 버튼 · 바깥 · Esc · 오늘 하루 안보기 · 뜨는 화면은 예전 그대로.
- **D-day** (한국 날짜 `today()`): 런칭 전 ‘정식 런칭까지 D-n’ · 그날 ‘바로 오늘이에요 D-DAY’ · 지나면 ‘2026. 12. 31 런칭 OPEN’ 이고 마스터가 비워 둔 제목 · 설명은 ‘두고클래스가 / 정식 런칭했어요’ · ‘새해에도 두고클래스에서 / 함께 배워요!’(`POP_AFTER`)로 바뀌어요. 팝업을 끄는 건 예전처럼 마스터 스위치 · 노출 마지막 날.
- **마스터 카드** (`admin.js vdPopCard` · 예전 화면 · React 같은 카드): 새 칸 ‘런칭 날짜’(비우면 2026-12-31 · 달력 · D-day 가 이 날로) · ‘토스페이먼츠 이미지 보이기’ → **‘달력 카드 · D-day 보이기’**(끄면 글만 · 저장 값은 예전 `noImg` 그대로) · 안내 한 줄. 저장 `meta.vod.popup.launch`.
- **두잉고 팝업**(`/doinggo`)은 예전 정사각 모양 · 그림 그대로.
- **운영에 미치는 것**: 운영 `meta.vod.popup` 은 `{ on: true }` 뿐(문구는 기본값 — 2026-12-17 로그인 없이 공개 bootstrap 을 읽기만 해서 확인) → 배포하면 바로 새 글 · 새 모양. 일회성 작업 없음. 앱도 사이트를 여는 방식이라 앱 업데이트 없이 바뀌어요.
- **운영 반영 (2026-12-17 · 대표님 승인 · main `13a1861`)**: 운영 홈(로그인 없이 · 읽기만 — GET 말고 다른 요청 · 분석은 막음)의 기본 · 예전 화면 · React 모두 새 티켓 팝업이에요 — ‘12월 31일 (목)’ · ‘정식 런칭합니다’ · ‘D-14’ · ‘클래스 둘러보기’ 각 1번 · 토스 · 심사 문구 없음 · 화면 오류 0.
- **테스트**: vod-test 1118개 통과(82: 새 글 · 토스 · PG · 심사 문구 없음 · 그림 없음 · 2026-12-31 은 목요일 · 지난 뒤 문구 · D-day 세 가지 · 두잉고는 예전 모양 · 새 CSS) · e2e `store` 28개 통과(9: 새 글 · 달력 ‘12월 31 목요일’ · D-day 모양 · X · Esc · 오늘 하루 안보기 · 로그인 화면엔 안 뜸 · 마스터 스위치 · 두잉고 팝업) · 로컬 화면(시험 DB · PC · 휴대폰 × 예전 화면 · React): D-14 · 시계를 12월 31일로 → D-DAY · 2027-01-02 → ‘정식 런칭했어요 · OPEN’ · 두잉고 팝업 그대로 · 화면 오류 없음.

## 후기 · 다짐 ‘신고’ (2026-12-17 · 앱 출시 — Google Play 사용자 제작 콘텐츠(UGC) 정책)

- **왜**: Google Play 는 회원이 쓴 글을 다른 사람이 보는 앱에 ‘앱 안에서 부적절한 글을 신고하는 방법’과 운영자가 처리하는 방법을 요구해요. 두고클래스에서 다른 사람에게 보이는 회원 글은 클래스 상세의 **수강 후기**(이름은 ‘김OO’처럼 가림)와 **다짐 한마디**(닉네임) 두 가지예요. 금지 글(음란 · 폭력 · 혐오 · 명예훼손 등)과 이용 제한은 이미 이용약관 제17조 · 제19조에 있어서 약관은 바꾸지 않았어요(약관을 바꾸면 미리 알려야 해요).
- **화면** (예전 화면 `vod.js repLink` = React `ProductPage.jsx RepLink`): 상세 후기 머리줄 날짜 옆 · 다짐 공감 줄 오른쪽 끝에 작은 회색 ‘신고’(글씨는 작게 · 누르는 곳은 넓게). 내 글에는 없어요(내 다짐은 예전처럼 ‘삭제’). 로그인 전에도 보이고, 누르면 로그인한 뒤 바로 신고 폼으로 가요(`?next=`).
- **신고 폼 = 고객센터 1:1 문의** (`#/vod/my/help?rep=rv:<후기 id>` · `pl:<다짐 id>` · 예전 `pageMy help` = React `MyTabs2.jsx Help` · 둘 다 `VOD.repOf` · `VOD.REP_CAT`): 분류는 **‘신고 · 운영 정책’ 하나**만 · 제목 ‘[신고] 수강 후기 · <클래스 이름>’(60자까지) · 내용에 어떤 글인지(종류 · 클래스 · 가린 이름 또는 닉네임 · 날짜 · 글 80자)와 ‘신고 이유: ’ · 폼 위 분홍 안내(‘운영 정책(이용약관 제17조)에 맞지 않는 글은 숨기고, 처리 결과를 답변으로 알려 드려요’). 숨겨졌거나 없는 글이면 보통 문의 폼 + ‘찾지 못했어요’ 안내. 보통 1:1 문의(분류 8개 · 빈 칸)는 그대로.
- **서버 · 마스터**: 서버는 보통 1:1 문의와 같아요(`vq:` 문서 · 분류 글자만 ‘신고 · 운영 정책’ — 서버 분류 칸 20자 안 · 서버 고침 없음). 마스터는 **고객센터 1:1 문의**에서 신고를 받고(분류 · 제목이 보여요), **후기 · 다짐** 메뉴의 예전 ‘숨기기’로 처리한 뒤 답변을 달아요. 숨긴 글은 상세에서 바로 사라지고, 같은 신고 주소는 ‘찾지 못했어요’가 돼요.
- **운영에 미치는 것**: 배포하면 바로 보여요. 일회성 작업 · 앱 업데이트 없음(앱은 사이트를 여는 방식).
- **운영 반영 (2026-12-17 · main `13a1861`)**: 신고 코드는 운영 화면 파일에 들어갔어요(상세에서 불러온 스크립트 속 `vd-rep` — 예전 화면 3곳 · React 6곳). 다만 운영에는 아직 공개된 수강 후기 · 다짐이 없어서(공개 bootstrap 에 후기 `vr:` · 다짐 `vpl:` 문서 0개 · 상세 20곳(10개 × 예전 화면 · React)에 신고 링크 0) 지금은 ‘신고’가 보일 자리가 없어요. 첫 후기 · 다짐이 올라오면 그 옆에 바로 보여요(운영에 시험 글은 쓰지 않았어요).
- **테스트**: vod-test 1124개 통과(서버: 신고 문의가 분류 · 제목 · 내용 그대로 · 답변 칸은 비움 / 신고 폼 채우기 · 제목 60자 · 내용 80자 · 숨긴 글 · 없는 글 · 종류가 다른 글 · 이상한 주소 · 내 글엔 링크 없음 · 로그인 전 링크 · 예전 화면 = React 자리 · 스타일) · e2e 새 시험 `report` 17개 통과(시험 DB 에 가짜 회원의 후기 · 다짐을 심고 — 방문자 ‘신고’ → 로그인 화면 → 로그인하면 신고 폼 → 신고 이유를 적어 보내기 → 내 문의 내역 · 서버 → 로그인한 채 다짐 ‘신고’ → 보통 문의 폼 그대로 → 마스터 1:1 문의에 보임 → 후기 숨기기 → 상세에서 사라짐 · ‘찾지 못했어요’, 예전 화면 · React 모두) · 로컬 화면 사진(PC · 휴대폰 × 예전 화면 · React).

## 개인정보처리방침 4차 개정 — 두고클래스 앱 알림 (2026-12-17 · 앱 출시 준비)

- **왜**: 앱에서 로그인하고 알림을 허용하면 서버가 그 기기의 알림 토큰 · 기기 종류 · 앱 버전 · 알림 설정 · 등록 · 확인 시각을 저장하고(`api/_lib/push.js`), 1:1 문의 답변 · 입금 확인 · 종이책 발송 · TEA TIME 일정 확정 알림을 Google Firebase Cloud Messaging(미국)으로 보내요(아이폰은 Apple 푸시 알림 서비스를 거쳐요). 지금 처리방침에 없는 항목 · 국외 이전이라, 알림을 실제로 받기 전에 처리방침에 더해요. 계정 삭제 안내(/delete-account)는 이미 ‘앱 알림: 기기 알림 토큰과 알림 설정’을 적어 두어 그대로예요.
- **바뀌는 곳** (`legal.js` `PRIVACY_R4_CHANGES` — 3차 개정 글 위에): 1번 처리 목적(앱 알림 네 가지 · 광고성 알림은 보내지 않음) · 2번 항목(두고클래스 회원 — 앱에서 로그인하고 알림을 허용한 경우) · 3번 보유 기간(그 기기에서 로그아웃 · 다른 계정 로그인 · 알림 서비스가 쓰이지 않는 토큰이라고 알린 때 · 탈퇴 때 삭제 · 최근에 쓴 5대까지) · 6번 위탁 · 국외 이전(Google LLC · Apple Inc.(iOS 앱을 쓰는 경우) · 이전 시기 · 알림 끄는 방법) · 13번 시행일 · 개정 이력. 이용약관 · 환불정책은 그대로예요.
- **날짜**: 공지일 2026-12-17 · 시행일 2026-12-24 (`R4_NOTICE_FROM` · `R4_FROM` — 13번대로 7일 전부터 공지 · 시행일 한국 시간 0시에 저절로 새 글). 공지하는 동안 /privacy 맨 위에 개정 안내(공지일 · 시행일 · 사유 · 번호별 설명) + 지금 방침 + 개정 전문, 바닥에 ‘개정 예정’ 한 줄. **운영 배포가 12-17보다 늦어지면 배포하는 날에 맞춰 네 날짜(`R4_DATE` · `R4_FROM` · `R4_NOTICE_DATE` · `R4_NOTICE_FROM`)와 `scripts/vod-test.js` 21) 4차 날짜를 고친 뒤 올려요** (공지 기간이 7일보다 짧아지지 않게).
- **알림을 켜는 순서**: 기기 토큰은 Firebase 설정 파일(google-services.json)을 넣은 앱 판부터 받기 시작해요. 그 판을 일반 사용자에게 내보내거나 운영 `FIREBASE_SA` 로 알림을 보내기 시작하는 건 시행일 뒤로 해요.
- **검토**: 법률 글이라 운영에 올리기 전에 대표님(필요하면 법무) 확인을 받아요. Google · Apple 연락처 주소(firebase.google.com/support/privacy · www.apple.com/legal/privacy/contact)는 웹 검색으로 두 페이지(‘Privacy and Security in Firebase’ · Apple 개인정보 문의 페이지)가 있는 것까지 확인했어요(2026-12-17). 작업 환경에서는 두 사이트가 열리지 않아 본문은 읽지 못했어요 — 검토할 때 한 번 열어 봐 주세요.
- **미리보기 확인 (2026-12-17 · `ec50640` 미리보기 READY)**: /privacy 에 개정 안내(공지일 2026-12-17 · 시행일 2026-12-24) · ‘지금 개인정보처리방침’ · ‘개정 전문’ · Google(Firebase Cloud Messaging) · Apple · 기기 알림 토큰 · 개정 이력 줄이 보여요(로그인 없이 · 글만 셌어요).
- **운영 반영 (2026-12-17 · 대표님 승인 · main `13a1861` · 한국 시간 17:59 배포)**: 배포일 = 공지일이라 네 날짜는 그대로예요. 운영 /privacy(로그인 없이 · 글만 셌어요)에 미리보기와 같은 글 수로 개정 안내 · 지금 방침 · 개정 전문 · Google(Firebase Cloud Messaging) · Apple · 기기 알림 토큰 · 개정 이력이 보이고, 바닥 개정 예정 한 줄(‘2026년 12월 24일부터 …’)도 기본 · 예전 화면 · React 에 있어요. 2026-12-24 한국 시간 0시에 저절로 새 글로 바뀌어요. 위 ‘검토’에서 고칠 곳이 나오면 시행일 전에 고쳐요. 바닥 한 줄은 예전(1 · 2 · 3차 개정 때)부터 같은 글이라 이번처럼 처리방침만 바뀔 때도 ‘이용약관 · 개인정보처리방침이 일부 바뀌어요’로 보여요(`vod.js` 바닥 · `Shell.jsx` — `CLASS_LEGAL_NOTICE.docs` 를 보지 않음).
- **테스트**: vod-test 1127개 통과(21: 공지일 전에는 3차 글 그대로 · 공지 중 개정 안내 + 지금 방침 + 개정 전문 · 바닥 표시 · 시행일부터 새 글만(목적 · 항목 · 삭제 때 · Google · Apple · 이전 시기 · 끄는 방법 · 개정 이력 · 3차 내용 그대로) · 약관 · 환불정책 · 계정 삭제 안내 그대로 · 처리방침 글 = 알림 코드(5대 · 알림 종류 두 가지 · 삭제 때 · 알림 글에 이름 · 내용 없음)).

## 1:1 요청 · 코칭 답변에 사진 붙이기 (2026-12-16 · 대표님 요청)

- **왜**: 강사 · 코치가 1:1 요청에 답할 때 파일을 붙일 칸이 없었어요. 대표님: PNG · JPEG 이미지만 · 3MB 미만만 · 그 안내가 올리기 전에 보이게 · 수강생도 답과 함께 사진을 보며 따라 하기 쉽게.
- **강사센터 답변 칸** — 1:1 요청 · 마스터 강의실 1:1 문의 내역 · 1:1 코칭 답변(VOD)이 같은 칸(`admin.js qThreadHtml` · React 화면도 같은 HTML):
  - 등록 버튼 위 ‘사진 첨부’(파일 고르기 창은 PNG · JPG 만) · 칸 바로 아래 안내 ‘PNG · JPG 이미지만 · 1장 3MB 미만 · 답 하나에 3장까지 — 수강생 화면에 답과 함께 보여요’가 고르기 전부터 늘 보여요. 휴대폰은 안내 아래 ‘사진 첨부’ · 등록 두 버튼이 한 줄.
  - 안 맞는 파일은 올리기 전에 이유와 함께 막아요: PNG · JPG 가 아님(이름표와 파일 앞부분 둘 다 봐요) · 3MB 이상(‘…은(는) 3.0MB예요 — 1장 3MB 미만만 올릴 수 있어요.’) · 4장째.
  - 고르면 바로 올라가고(‘올리는 중…’) 작은 사진으로 보여요(× 로 빼기) · 적던 글은 그대로 · 올리는 중엔 등록을 잠깐 기다려요.
  - 첫 답변이면 답변 사진(`answerImages`), 그 뒤엔 답글 사진(`replies[].images`) · 답 아래 작은 사진(누르면 새 창에서 원본) · ‘수정’ 창에서도 붙은 사진을 빼거나 더해요(저장해야 바뀌어요).
- **저장 · 권한** (`api/file.js` · `api/_lib/access.js canUploadFile`):
  - 사진은 고르는 즉시 원본 그대로 파일 저장소에 · 기록에는 주소만(`/api/file?h=…`) — 기록 크기 · 요청 크기 걱정 없음.
  - 범위 `prog:<강사>:<수강생>` — 올리기: 그 강사 · 마스터 · 1:1 요청이나 코칭을 맡은 그 강사 코치만(다른 강사 · 다른 강사 코치 · 매출만 맡은 코치 · 수강생은 403). 보기: 그 수강생 · 그 강사 쪽 운영자 · 마스터만(같은 강사의 다른 수강생 · 다른 강사 · 로그인 안 한 사람은 403).
  - 서버도 한 번 더 봐요: 파일 앞부분이 PNG · JPG 가 아니면 400 ‘PNG · JPG 사진만 올릴 수 있어요.’ · 3MB 이상이면 413 ‘사진은 1장에 3MB 미만만 올릴 수 있어요.’
  - 수강생은 답 사진을 붙이거나 바꾸지 못해요(서버 `ANSWER_KEYS` 에 `answerImages` · 답글은 원래대로 서버 값).
  - 서버 없이 쓰는 화면(체험 · 미리보기 수강생)은 긴 변 1280px JPEG 로 줄여 기록에 바로 넣어요.
- **수강생 화면** (예전 `app.js` = React `ui/dg/Board.jsx`): 1:1 요청 상세의 답변 · 답글 글 바로 아래 사진(캡처 글씨가 잘리지 않게 통째로) · ‘사진을 누르면 크게 볼 수 있어요’ · 누르면 화면 안 창에서 크게(새 창이 아니라서 두잉고 앱에서도 열려요) · 주소는 `DB.qImages` 로 걸러요(파일 주소와 PNG · JPG 만 · 5장까지).
- 테스트: vod-test 1083개 통과(새 83b — `DB.qImages` 거르기 · 수강생이 보낸 답 사진은 버림 · 올리기 권한 · 실제 `/api/file` 로 강사 · 코치 · 다른 강사 · 수강생 올리기와 그 수강생 · 다른 수강생 · 마스터 · 방문자 보기 · GIF · SVG · 가짜 PNG 거절 · 딱 3MB 거절 · 3MB 미만 통과 · 강사 답 → 수강생에게 내려감 · admin.js · app.js · db.js 문법) · React 빌드 · e2e `center` 19개 통과(새 3개 — 안내가 고르기 전부터 · GIF · 3MB 이상 · 가짜 PNG 는 막고 안내 · 사진 붙여도 적던 글 그대로 · 강사 예전 화면 답변 + 마스터 React 화면 답글 · 수정 창 사진 · 수강생 화면 사진 · 크게 보기 · 예전 화면 = React) · 로컬 화면(시험 DB · Next 서버 · 예전 화면 · React × PC · 휴대폰): 강사센터 안내 · 3MB 거절 안내 · 붙인 사진 · 답 아래 사진 · 수강생 답 아래 큰 사진 · 크게 보기 창 · 가로 넘침 · 화면 오류 · 4xx/5xx 없음.
- 미리보기(next 84965e9 · 시험 DB): 빌드 READY · 화면 파일(admin.js · admin.css · app.js · styles.css · db.js)에 새 코드 · 로그인 안 한 사람 · 체험 회원이 답 사진을 올리면 403 · 화면 오류 없음. 시험용 서버에서 강사 계정으로 실제 올리기는 못 해 봤어요(로컬 시험으로 확인).
- **운영 배포 (2026-12-16 · 대표님 승인)**: main `84965e9`(앞서 next 에 있던 네이버페이 · 카카오페이 안내 글 · 확인 스크립트 정리 a4be83b 와 README 2건 함께) · 빌드 READY · 일회성 작업 없음 · 운영 화면 파일에 새 코드 · 결제수단 값 그대로(`transfer,toss,card,vbank` — 네이버페이 · 카카오페이는 ‘준비 중’ 그대로 · 운영 `TOSS_METHODS` 안 바꿈) · 첫 화면 · `/vod` · 로그인 화면 오류 · 5xx 없음 · 배포 뒤 15분 서버 오류 없음. 운영에서 실제 사진 올리기는 하지 않았어요(운영엔 쓰지 않아요 — 강사님이 처음 붙일 때 잘 되는지 봐 주세요).

## 질문 · 요청 ‘나의 질문’ 탭 — 내가 남긴 1:1 요청만 모아 보기 (2026-12-19 · 대표님 요청)

- **왜**: 두잉고 기수 강의실의 1:1 요청은 같은 기수 요청이 한 게시판(번호 · 비공개 · 5개씩)에 다 쌓여서, 수강생이 자기 글을 찾으려면 1 ~ 10페이지를 넘겨야 했어요. 대표님: ‘FAQ 검색 옆에 나의 질문, 그리고 오른쪽에 1:1 요청’.
- **탭 3개 (기수 강의실)**: 질문 · 요청 › **FAQ 검색 | 나의 질문 | 1:1 요청**. ‘나의 질문’ 탭에는 내 요청 수(숫자)와, 아직 안 읽은 답변이 있으면 빨간 점(문대표 뉴질랜드 스킨은 ‘새 답변’ 배지 · 메뉴 숫자처럼 블루 — 점 · ‘새 답변 N건’ 글씨 모두). 휴대폰은 탭 3개가 같은 폭으로 한 줄(380px 보다 좁으면 아이콘을 빼요). VOD 강의실은 원래 목록이 내 코칭 질문뿐이라 탭 2개 그대로(FAQ 검색 | 1:1 코칭 질문) — `#/qna/mine` 주소로 오면 코칭 질문 목록으로 넘겨요.
- **나의 질문 목록 (`#/qna/mine`)**: 내가 남긴 요청만 — 번호(게시판 번호 그대로 · 상세의 #번호와 같아요) · 상태(답변완료 / 답변대기) · 제목(사진 · RE · **‘새 답변’**) · 작성일 · 답변 수. 다 내 글이라 작성자 칸 · ‘내 글’ 표시는 없어요. 위 줄 ‘내가 남긴 요청 N건 · 답변완료 N건 · 새 답변 N건’ · ‘요청 남기기’. 5개씩 페이지 — 1:1 요청 목록과 따로 기억(상세에 갔다 오면 보던 페이지 · 다른 탭 · 메뉴에 갔다 오면 1페이지). 없으면 ‘아직 남긴 1:1 요청이 없어요.’
- **‘새 답변’**: 왼쪽 메뉴 질문 · 요청 숫자와 같은 규칙(`isNewAns` — 답변 · 답글 · 고친 답의 마지막 시각이 내가 본 시각보다 뒤). 상세를 열면 사라져요.
- **상세 · 쓰기**: 나의 질문 줄 → `#/qna/mine/<요청>`(위 탭 ‘나의 질문’ · ‘나의 질문 목록’으로 돌아가기) · 쓰기 `#/qna/mine/new`. 1:1 요청 게시판에서 내 글을 누르면 지금처럼 `#/qna/requests/<요청>`. 새 요청을 등록하면 어느 탭에서 썼든 **나의 질문 상세**로 가요(VOD 코칭 질문은 그대로 코칭 질문 상세) · 요청 취소는 온 목록으로.
- 예전 화면(`app.js` `qnaTabs` · `pageRequestsMine` · `myOwnRequests` · `reqPaging(list, mine)` · `reqPager(pg, mine)` · `reqPage(k, mine)`) = React(`ui/dg/Board.jsx` `QnaTabs` · `RequestsMine` · 같은 값) · 화면 주소 규칙 `shared/screens.js` dg-board 에 `/qna/mine(/…)` · `styles.css` `.qna-tabs` · `.qt-dot` · `.req-new`. 서버 · 데이터는 그대로(화면만 · 일회성 작업 없음 · 앱은 사이트를 그대로 보여 줘서 앱 업데이트 없이 반영).
- **테스트**: vod-test 1138개 통과(새 6개 — 화면 주소 · 탭 3개 · 나의 질문 목록 · 새 답변 규칙 · 따로 기억하는 페이지 · React 같게 · 휴대폰 CSS · 뉴질랜드 스킨 블루) · 빌드 · e2e center 21/21(새 2개: 휴대폰 390px 에서 탭 3개 한 줄 · 목록 · 2페이지 · 상세 · 돌아가기 · 예전 화면 = React / 답을 열어 보기 전 탭 점 · 줄 ‘새 답변’ · ‘새 답변 1건’ → 상세를 열면 사라짐) · e2e reactdg 36/38(나의 질문 주소 · 상세 · 쓰기 → 취소 → 1:1 요청 탭 · 등록하면 나의 질문 상세로 — Q&A 확인은 다 통과 · 뉴질랜드 색 바꾸기 전 빌드라 색만 달라요). reactdg 에서 걸린 2개(과제 제출 · 체험 계정 처음으로)는 시험 DB 기수가 2026-12-19 에 끝나 체험 계정이 다시 로그인해도 처음으로 안 돌아가는 날짜 문제(`api/_lib/demoreset.js` 기수 끝나면 안 되돌림) — 이번 변경과 무관, 따로 고칠 일. e2e center 의 1:1 요청 목록 확인은 그날 뒤에도 맞게 기대 목록을 맞췄어요(체험 계정 기록이 남으면 첫 요청도 목록에 있어요). 로컬 화면 PC · 휴대폰 390px · 340px(예전 화면 = React · 이름은 OOO 로 가림).
- **운영 배포** (2026-12-20 · 대표님 ‘최종 배포해줘’): main 8fac49a(앞선 README 635d19b 와 함께) · 운영 빌드 READY · 앱 파일 변경 없음(앱 빌드 안 돌아요). 운영 확인(로그아웃 · 읽기만 · PC · 휴대폰 390px): `/qna/mine` · `/qna/requests` · `/qna` 200(로그아웃이라 로그인 화면으로) · 새 코드 반영(`DGA.myOwnRequests` · `app.js` · React 조각 · `styles.css` 탭 · 점 · 뉴질랜드 블루) · 화면 오류 0 · 가로 넘침 없음 · Vercel 런타임 오류 0. 강사 미리보기에서는 미리보기로 남긴 요청만 ‘내 것’이라 나의 질문이 0건으로 보여요(수강생 계정으로 들어가야 자기 요청이 보여요).

## 앱에서 디지털 상품 결제 숨기기 (2026-12-24 · 만들었다가 되돌림)

- 구글 결제 연동 전에 앱을 먼저 정식 출시하려고, 앱으로 볼 때만 VOD · 전자책 · 온라인 LIVE · 1:1 코칭권 · TEA TIME 의 가격 · 구매 버튼을 숨기고 서버(`/api/vod-pay`)도 막는 판을 만들었어요(커밋 0a7159d · 규칙 파일 `shared/appsell.js` · e2e `appsell` 38개 · 종이책 · 오프라인 클래스는 앱에서도 판매).
- 같은 날 대표님 결정으로 되돌렸어요: 앱에서도 결제가 되게 만든 뒤(12-31 시작하는 구글 ‘결제 선택’ 가입 → 결제 연동 · 시험 → 새 앱 판) 정식 출시해요. 운영에는 올라간 적이 없어요(next 에서만 되돌림).
- 다시 필요하면(예: ‘결제 선택’ 가입이 늦어질 때) 이 되돌림 커밋을 `git revert` 하면 그대로 살아나요.

## 구글 Play 결제 연동 준비 (2026-12-24 · 진행 중 · 아직 어디에도 연결 안 됨)

- `api/_lib/gplay.js`: 구글 Play 서버 도구의 첫 조각 — 서비스 계정(`GP_SA`, 없으면 `FIREBASE_SA`)으로 구글 API 열쇠 받기 · 구글 API 부르기(`call`) · 가격별 상품 id(`dc_krw_<원>`) · 금액 · 세금 나누기 같은 작은 함수들. 아직 어느 서버 경로 · 화면에서도 부르지 않아서 사이트 · 앱 동작은 그대로예요(`GP_BILLING=1` 일 때만 켜지는 스위치 · 지금은 비어 있어 꺼짐).
- 남은 일: 구매 확인 · 외부 거래 신고 · 앱 ‘결제 선택’ 플러그인(Play Billing 9.2.1) · 웹 결제 흐름 · 시험 — 12-31 한국 ‘결제 선택’이 시작되면 Play Console 에서 가입한 뒤.

## 문대표 4기 오픈 — 3기 그대로 · 4기 수업 캘린더 (2026-12-24 · 대표님 요청)

- **왜**: 3기가 모두 끝나고 4기가 곧 시작해요. 강의 · 과제 · 자료는 3기와 똑같이, 수업 캘린더만 4기 날짜로.
- **어떻게 똑같아지나**: 강의 · 과제(미션) · 자료 · 공지는 강사 커리큘럼(`content:moon`)에 있어서 기수마다 복사하지 않아요 — 4기가 3기와 같은 커리큘럼 · 진행 주차를 쓰면 그대로 같아요. 기수마다 따로인 건 수강생 · 이용료 기록 · ‘이 기수 특별 일정’뿐.
- **일회성 `2026-12-24-moon-4th-open`** (`api/_lib/oneoff.js` `moon4Open` · `MOON4` · 배포 때 한 번):
  - 운영에 이미 만들어 둔 4기(1주차 강의일 1/27 · 신청 받는 중)를 고쳐요 — 신청한 수강생 · 이용료 기록이 그대로 이어져요. 없으면 새로 만들어요(시험 DB 는 `c5`). 4기가 둘이거나, 1주차 강의일이 2027년 1~2월이 아니거나, 3기를 못 찾으면 건드리지 않아요.
  - 1주차 강의일은 1/30(토) — 3기처럼 첫 오프라인 강의일(1/27 무료강의는 따로 일정). 그래서 녹화본 업로드(강의 이틀 뒤 월요일 2/1 · 2/8 · 2/15 · 2/22)와 과제 마감(그 주 금요일 2/5 · 2/12 · 2/19 · 2/26)이 3기와 같은 규칙으로 저절로 잡혀요.
  - 1~4주차 오프라인 강의 1/30 · 2/6 · 2/13 · 2/20(토) 10:00~14:00 — 장소 · 주제 · 입장 링크는 3기 같은 주차 그대로(3층 해외 건기식 OT · 3층 브랜딩 · 3층 자사몰 · 2층 자동화).
  - 5주차 줌 강의 2/24(수): 3기 5주차(12/15)와 똑같이 주차 온라인 강의 ‘5주차 온라인 강의 — 광고의 모든것’ 19:00~22:00 · ZOOM 라이브 · 녹화본 2/25 · 과제 마감 2/26(4주차 마감과 같은 날). 3기가 5주차가 없는 과정이면 대신 이 기수 특별 일정 ‘5주차 보너스 강의’.
  - 이 기수 특별 일정: 무료강의 1/27(수 · 시간은 3기 무료강의 → 없으면 무료강의 페이지 시간 19:30) · 메타버스 1~3회차 2/3 · 2/10 · 2/17(수) 19:00(3기 수요일 일정과 같은 ‘챌린지 강의’ 종류 · 휴대폰 칸은 ‘챌린지 N’) · 초청강사 2/23(화) 오대표 - 네이버 광고 · 2/25(목) 김대표 - 쿠팡 광고 · 2/26(금) 이대표 - 네이버 바이럴 광고(3기처럼 ‘성 + 대표’ · 시간은 3기의 같은 대표 특강 → 없으면 19:00). 입장 링크 · 장소 · 끝나는 시간은 3기의 같은 종류 일정에 있을 때만 그대로. 4기에 이미 넣은 같은 날 · 같은 종류 일정은 그대로 두고 새로 넣지 않아요.
  - 3기: ‘수강 신청 받기’만 끄고(이미 꺼져 있으면 그대로) 수강생 · 일정은 그대로.
  - 체험(테스트) 계정 `s1`: 3기 → 4기 · 진도는 처음으로(원래 로그인 · 로그아웃마다 처음으로 돌아가는 계정 — 4기는 안 끝난 기수라 계속 그래요).
  - 강사 소개 페이지 신청 버튼 ‘3기 수강 신청하기’ → ‘4기 수강 신청하기’(그 문구 그대로일 때만).
  - 그대로 둔 것: 무료강의 신청 페이지(아직 11/17 — 포스터 · 선물 전자책 여는 날짜 · FAQ · 신청 안내가 모두 11/17 기준이라 따로 정리) · 후기의 ‘3기 수강 중’ 표시 · 경력 ‘1~3기 운영’ · 이용료 기록.
- **테스트**: vod-test 1143개 통과(새 5개 — 운영과 같은 모양: 이미 만든 4기 고치기 · 5주차 줌 · 특별 일정 · 링크 복사 · 체험 계정 · 신청 버튼 · 수업 캘린더(`DB.events`) 날짜 · 4기가 없으면 새로 · 4주 과정이면 보너스 강의 · 겹친 일정 그대로 · 멈추는 조건 · 무료강의 시간). 로컬 시험 DB(시험 DB 의 3기는 4주 과정이라 2/24 가 ‘5주차 보너스 강의’로): 체험 계정으로 로그인 → 수업 캘린더 1월 · 2월 PC · 휴대폰 390px 에서 위 날짜 그대로 · 머리글 ‘4기’(이름은 OOO 로 가림).
  - 운영과 같은 모양으로 고친 시험 DB(3기 5주 과정 · 5주차 온라인 · 이미 만든 4기 1/27)에도 돌려 봤어요: ‘4기 고침 · 5주’ · 2/24 ‘5주차 온라인 강의 — 광고의 모든것’ 19:00~22:00 · 1/27 19:30 무료강의 · 1/30 1주차 오프라인 강의 · 2월 일정 20건(PC · 휴대폰 사진으로 확인).
  - e2e(일회성 작업을 돌린 시험 DB · Next 서버): `classroom` 16 · `reactdg` 38 · `react` 47 · `routes` 50 · `center` 21 — 172개 모두 통과. `reactdg` 는 예전에 체험 계정의 기수(3기)가 12/19 로 끝나 날짜 시험 2개가 걸렸는데, 체험 계정이 안 끝난 4기로 옮겨져 38/38.
  - 미리보기 배포(next `492250a`): 시험용 DB 에서 일회성 작업 완료 · 문서 3개(시험용 DB 는 4기가 없어 새로 · 4주 과정이라 2/24 는 보너스 강의) · 빠진 기본값 채우기 ‘바뀐 것 없음’.
- **운영 배포 (2026-12-24 · main `bc3b0eb` · 대표님 ‘운영 배포해줘’)**: 빌드 READY · 배포 전 백업(문서 413개) · 일회성 작업 완료 · 문서 3개 — 이미 만든 4기를 고침(전: 1주차 1/27 · 10:30 → 1주차 1/30 · 5주 · 기본 커리큘럼) · 1~4주차 1/30 · 2/6 · 2/13 · 2/20 10:00~14:00 오프라인(3층 해외 건기식 OT · 3층 브랜딩 · 3층 자사몰 · 2층 자동화) · 5주차 2/24 19:00~22:00 온라인 · ZOOM 라이브 · 광고의 모든것 · 마감 2/26 · 특별 일정 7개(1/27 19:30 무료강의 · 메타버스 3회 19:00 · 초청강사 3회 19:00) · 3기 신청 받기는 이미 꺼져 있었음 · 체험 계정 s1 3기 → 4기 · 신청 버튼 두 곳(hero · pricing) · 빠진 기본값 채우기 ‘바뀐 것 없음’.
  - 운영 화면(로그인 없이 · 읽기만 · PC · 휴대폰): 강사 소개 페이지(`/p/moon`) 첫 화면 ‘4기 수강 신청하기’ · ‘4기 모집 중 · 1/30 (토) 시작’ · 아래 고정 띠 ‘4기 모집 중’ · ‘3기 수강 신청하기’ 0곳 · 두잉고 첫 화면 문대표 카드 ‘5주 과정’(모집 중인 4기 기준) · 화면 오류 없음 · 배포 뒤 서버 오류 0. 수강생 수업 캘린더는 운영에서 로그인하지 않아 위 시험 DB 사진으로 확인했어요.
  - 같이 올라간 것: 아직 어디에도 연결하지 않은 `api/_lib/gplay.js`(구글 결제 준비 · 사이트 동작 그대로). 그대로 둔 것: 무료강의 신청 페이지(아직 11/17 내용 → 아래 ‘문대표 무료강의 1/27’ 에서 정리).

## 문대표 무료강의 1/27(수) 19:30 — 4기 앞 무료강의 (2026-12-24 · 대표님 요청 · 운영 배포 main bcb596b)

- **왜**: 무료강의 신청 페이지(`/free/moon`)가 지난 11/17 강의 그대로였어요(일정 · 포스터 · 선물 전자책 여는 날 · FAQ · 신청 안내). 4기(1/30 시작) 앞 무료강의는 1/27(수) 저녁 7시 30분.
- **일회성 `2026-12-24-moon-free-0127`** (`api/_lib/oneoff.js` `moonFree0127` · `MOON_FREE0127` · 4기 오픈 작업 다음 · 배포 때 한 번):
  - 일정(`liveAt`) 2027-01-27T19:30 — 카운트다운 · ‘1월 27일 무료강의에서 모두 공개해요’ 같은 글 · 공유 미리보기 설명 · 일정 구조화 데이터 날짜는 일정에서 저절로 바뀌어요.
  - 선물 전자책: 첫 선물은 지금처럼(바로 열림) · 둘째 1/19(화) 저녁 7시 · 셋째 1/27(수) 저녁 7시 — 11/17 때와 같은 간격(8일 전 · 강의 30분 전). 공개일이 비었거나 2027-01-01 전일 때만 바꿔요(강사가 이미 1월로 바꾼 선물은 그대로). 제목 · 전자책 링크는 그대로.
  - 포스터: 날짜만 바꾼 `assets/landing/moon-thumb-0127.jpg`(‘1/27(수) 19시 30분 무료강의’ · 1920×1067 · 11/17 포스터와 같은 디자인) — 지금 11/17 포스터 · 예전 기본 포스터 · 빈 칸일 때만(강사가 바꾼 썸네일은 그대로).
  - 페이지 글: ‘11월 17일(화)’ → ‘1월 27일(수)’ · ‘11/17(화)’ → ‘1/27(수)’(‘언제 시작되나요?’ 답 · 신청 안내 첫 줄 — 주소 칸은 빼고).
  - AI 조교 · FAQ 검색 질문 3개(처음 넣은 기본 문구 그대로일 때만 — 강사가 고친 답은 그대로): 다음 주차 ‘매주 목요일’ → 1주차는 처음부터 · 2주차부터 그 주 강의 전 수요일 0시(`shared/schedule.js` `weekUnlock`) · 과제 마감 ‘6일 뒤(수요일)’ → 수업 캘린더의 ‘N주차 과제 마감’(보통 6일 뒤 · 4기는 금요일) · 다시보기 ‘라이브 다음 날까지 · 예전 메뉴 이름’ → 지금 메뉴 이름(‘정규교육 다시보기’ · 강사가 바꾼 이름이 있으면 그 이름) · 캘린더 ‘강의 녹화본 업로드’ 일정(녹화본 일정을 안 쓰는 캘린더면 ‘다음 강의 시간’ 안내).
  - 읽기만(고치지 않아요): 공지는 기수 구분 없이 4기 수강생에게도 보여요 → ‘3기’ · 지난 날짜 · ‘매주 ○요일’이 들어간 공지 제목과 모든 기수에 들어가는 일정 목록을 작업 결과(배포 기록)에 남겨요(본문 · 링크는 안 남겨요). 공지 정리는 결과를 보고 따로.
  - 그대로 둔 것: 제목 · 대표 영상 · 오픈채팅 · 사전 미션 · 증정 혜택 · **아이비클래스 신청 링크**(진행 예정 강의 링크 — 아직 11/17 강의 주소). 1/27 강의 링크는 강사센터 › 무료강의 페이지 › 진행 예정 강의에서 바꾸면 배포 없이 바로 반영돼요.
- 체험 데이터(`data.js`)도 같은 내용으로(무료강의 1/27 · 포스터 · 선물 공개일 · FAQ 3개).
- 스토어: ‘무료 LIVE’ 판매 영역이 운영에서 꺼져 있어(마스터 설정) 무료강의 카드는 스토어에 안 나와요 — 그대로.
- **테스트**: vod-test 1152개 통과(새 9개 — 운영과 같은 모양: 일정 · 선물 공개일 · 포스터 · 날짜 글 · 주소 칸은 그대로 · FAQ 3개와 실제 규칙(4기 2주차 2/3(수) 0시 · 마감 2/5) · 공지 · 모든 기수 일정 읽기만 · 다시 돌려도 그대로 · 강사가 바꾼 칸 그대로 · 건너뛰기 · 작업 순서 · 체험 데이터). e2e(새 시험 DB · Next 서버): `routes` 50 · `brand` 12 · `center` 21 · `react` 47 · `classroom` 16 — 146개 모두 통과. 로컬 화면(로그인 없이 · PC 1280 · 휴대폰 390): 포스터 1/27 · ‘강의 시작까지 D-34’ · ‘1월 27일 (수) 오후 07시 30분’ · 선물 D-DAY · 1월 19일 (화) 오후 7시 · 1월 27일 (수) 오후 7시 · FAQ ‘1월 27일(수)’ · 11/17 글 0곳 · 화면 오류 0.
  - 운영 공개 데이터(로그아웃 · 읽기만)로 메모리에서만 미리 돌려 봄: FAQ 기본 문구 3개 모두 그대로라 고쳐지고 · 선물 2개 · 포스터 · 날짜 글 2곳 · 무료강의 칸에 11/17 흔적 0곳 · 신청 링크 · 대표 영상 · 오픈채팅은 그대로.
  - 미리보기 배포(next `cc224b4` · READY): 시험용 DB 에서 일회성 작업 완료 · 문서 1개(위와 같은 결과) · 빠진 기본값 채우기 ‘바뀐 것 없음’. 시험용 DB 의 공지 5개 중 4개가 3기 기준(처음 체험 데이터 공지 — ‘[필독] 3기 수강 안내’ 고정 등)으로 나왔어요 — 운영 공지도 같으면 4기 수강생에게 그대로 보이니, 운영 배포 결과를 보고 따로 정리해요. `/free/moon` 서버 미리보기: 설명 ‘1월 27일 (수) 19:30 무료 LIVE’ · 공유 사진 `moon-thumb-0127.jpg` · 일정 구조화 데이터 `2027-01-27T19:30:00+09:00`.
  - **운영 배포 (2026-12-24 · 대표님 ‘운영 배포해줘’ · main `bcb596b` · READY)**: 운영 DB 일회성 작업 완료 · 문서 1개 — 일정 11/17 → 1/27 19:30 · 선물 2번 1/19(화) · 3번 1/27(수) 저녁 7시(1번은 지금처럼 열림) · 포스터 `moon-thumb-1117.jpg` → `moon-thumb-0127.jpg` · 날짜 글 2곳 · FAQ 3개(다시보기 · 다음 주차 열리는 날 · 과제 마감) · 4기 일정 7개 그대로. 읽기만 한 결과: 공지 3개 중 2개가 3기 기준(고정 공지 ‘3기 수강 안내 · 5주 일정 및 과제 제출’ · ‘강의 자료함 이용 시 주의사항(3기)’) · 모든 기수에 들어가는 일정 1개(‘6주차 목요일 20:00 수료식 · 성과 발표’). 운영 서버 화면(SSR): 설명 ‘1월 27일 (수) 19:30 무료 LIVE’ · 공유 사진 새 포스터 · 일정 `2027-01-27T19:30:00+09:00` · 서버 오류 0. (로그인 없는 브라우저 확인은 Vercel 보안 확인 화면에 두 번 막혀 서버 화면으로 확인)

## 3기 · 4기 함께 운영 — 강사센터 위 기수 바꾸기 · 3기 ‘종료’ · 4기 중심 (2026-12-24 · 대표님 요청)

- **12-25 이름 바꿈**: 이 절의 ‘종료’는 다음 날 대표님 요청으로 화면에서 모두 ‘졸업’이 됐어요 — 버튼 ‘이 기수 종료’ → ‘졸업 처리’, 수강생은 ‘3기 졸업생’ (아래 ‘졸업 · 학번’ 절). 저장 값(`closedOn` · 상태 `ended`)은 그대로예요.
- **왜**: 3기는 평생 강의실이라 질문 · 과제가 계속 들어와요. 1/30 4기가 시작하면 강사센터는 4기 중심이어야 하고, 3기는 ‘종료’로 보이되 계속 응대할 수 있어야 해요. 콘텐츠(강의 · 녹화 · 1~5주차 커리큘럼 · 과제 · 미션)는 기수마다 이어서 고쳐 쓰고, 과제 검수 · 1:1 요청은 기수별로 새로 시작.
- **머리띠 기수 칩 → 기수 바꾸기 메뉴** (`admin.js` `coSwitch` · React `ui/center/Shell.jsx` 같은 HTML): 칩을 누르면 최근 기수부터 목록(상태 · 기간 · 수강생 수 · 기다리는 과제 · 1:1 요청 수 · 지난 기수는 ‘평생 수강’). 고른 기수는 이 창에서 기억해요(`sessionStorage` · 계정 · 강사별 · `focusCo`). 대시보드 · 수강생 관리 · 과제 검수 · 1:1 요청 · 왼쪽 메뉴 숫자 · 주차 일정 · 커리큘럼 첫 화면 · 수강생 화면 미리보기가 그 기수로 바뀌어요. 처음엔 진행 중 기수 → 없으면 모집 중 기수. 기수가 하나뿐이면 예전처럼 글자 칩만.
  - 다른 기수에 기다리는 과제 · 1:1 요청이 있으면 칩에 빨간 숫자 + 대시보드 · 과제 검수 · 1:1 요청 위에 주황 띠(‘3기에 … 기다려요’ · ‘3기로 보기’ 버튼).
  - 승인 대기(새 수강 신청)는 기수와 상관없이 전체(대시보드 ‘승인 대기’ 숫자 · ‘전체 →’ 링크는 수강생 관리 ‘전체 기수’로).
  - 휴대폰 · 태블릿: 폭이 모자라면 덜 중요한 것부터 줄여요(`.a-top.has-cosw`) — ~480px ‘강사센터’ 글자 · 721~900px 칩의 상태 글자 · 강사명 칩 · 이름칸 글자(동그라미만) · ~374px ‘수강생 화면’ 글자(눈 아이콘만). 예전 머리띠도 721~860px 에서 이름칸 · 강사명 칩이 세로로 눌려 있었어요 — 기수 칩이 있는 화면은 이번에 같이 고쳐졌어요(기수가 하나인 강사 화면은 그대로).
- **기수 종료** (기수 관리 › ‘이 기수 종료’ · `co.closedOn` · `shared/schedule.js` `cohortStatus` · `closedOn`): 진행 중 기수를 오늘부터 ‘종료’로. 끝나는 날(마지막 주차 · 수료증 교육 기간)은 그대로이고, 마지막 주차 전이면 ‘다시 진행 중으로’ 되돌릴 수 있어요. 종료한 기수는 수강 신청 화면(기수 고르기 · 모집 중 표시)에서만 빠지고, 수강생은 지금처럼 강의실 · 녹화 · 과제 제출 · 1:1 요청을 계속 써요(평생). 그 기수를 보고 있었으면 머리띠가 다음 기수로 바뀌어요.
- **기수별 공지** (`DB.noticesFor` · 공지 편집 ‘보이는 기수’ — 기수가 2개 이상일 때만): 모든 기수(기본) 또는 한 기수만. 수강생 화면(예전 · React 같은 `cohortContent`) · 강사센터 수강생 활동 고정 공지는 그 기수 공지만. 목록에 ‘3기만’ 표시.
- **코치**: 코치는 원래 강사 단위(기수 구분 없음)라 4기도 3기와 같은 코치 · 같은 권한이에요 — 복사 · 다시 등록할 필요 없어요. 코치 관리 위 안내(‘코치는 기수와 상관없이 모든 기수(4기 · 3기 · …)를 함께 맡아요’ · 코치 수만, 이름 없이) · 코치 줄 ‘담당 기수: 전체 기수’. 코치도 머리띠 칩으로 기수를 골라 검수 · 답변해요.
- **콘텐츠는 모든 기수가 함께**: 강의 · 녹화 · 커리큘럼 · 과제 · 미션은 기수마다 같은 것을 써요(한 번 고치면 다음 기수에도) — 기수 관리 위 안내. 기수마다 다른 건 일정(기수 관리 › 일정 설계 · 수정)뿐.
- **4기 ‘리셋’**: 지우는 것 없이 기수별로 나눠 보여요 — 4기를 고르면 4기 수강생의 과제 · 1:1 요청만(지금 0건). 3기 기록은 3기를 고르면 그대로.
- **일회성 `2026-12-24-moon-3-close`** (`api/_lib/oneoff.js` `moon3Close` · `MOON3_CLOSE` · 무료강의 작업 다음 · 배포 때 한 번): 3기(운영 `c4`)가 아직 진행 중이면 배포한 날(한국 날짜)부터 ‘종료’(`closedOn` · 모집 끔). 제목에 ‘3기’가 들어가고 보이는 기수를 안 정한 공지(운영: 고정 공지 2개)는 3기 수강생에게만. 읽기만: 코치 수(이름 없이 · 모든 기수 같은 코치) · 기수별 수강 중 수강생 수. 3기 · 4기 중 하나라도 없으면 건너뛰고, 다시 돌려도 그대로예요.
  - 일회성이 없어도 3기는 마지막 주차가 끝난 다음 날(12/26)부터 저절로 ‘종료’예요 — 일회성은 그 날을 배포한 날로 당겨요.
- **확인한 것 (12-25 바로잡음)**: ‘모든 기수’ 일정 ‘6주차 목요일 20:00 수료식 · 성과 발표’(12-25부터 ‘졸업식 · 성과 발표’)는 3기 · 4기가 5주 과정이라 수강생 화면에 **안 보여요**. 처음에 적은 ‘3기 12/31(목) · 4기 3/11(목)’은 6주 과정일 때의 계산이었어요 — 아래 ‘졸업식’ 절.
- **테스트**: vod-test 1161개 통과(새 9개 — 종료 날짜 규칙 · 기수별 공지 · 수강생 화면 공지 · 예전 / React 화면 연결 · 머리띠 `.has-cosw` · 받침에 맞는 조사 · 일회성(종료 · 공지 · 코치 · 수강생 수 · 다시 돌려도 그대로 · 이미 종료 · 4기 없음)). e2e 213개 통과(center 21 · reactct 14 · reactdg 38 · classroom 16 · routes 50 · logins 27 · react 47 — 시험 DB 에 일회성 `2026-12-24-moon-3-close` 까지 돌린 상태). 로컬에서 직접 눌러 보기 24개(예전 · React · PC · 휴대폰: 칩 → 4기 · 새로 고쳐도 유지 · 과제 검수 · 1:1 요청 · 수강생 첫 기수 · 3기 종료 → 머리띠 4기 · 되돌리기 · Esc · ‘3기만’ 공지 · 코치 안내 · 화면 오류 없음). 머리띠 겹침 검사: 320~1280px · 예전 / React · 3기 / 4기 칩 모두 겹침 · 세로 줄바꿈 없음.
- **운영 배포 (2026-12-25 · 대표님 ‘운영 배포해 주고 … 최종 배포 진행해 줘’ · main `c8be697` · READY)**: 운영 DB 일회성 `2026-12-24-moon-3-close` 완료 · 문서 2개 — 3기(`c4` · 2026-11-21 ~ 2026-12-25)는 진행 중 → 오늘(12-25)부터 졸업(그때 이름 ‘종료’) · 4기(1주차 2027-01-30)는 모집 중 그대로 · 공지는 고정 공지 ‘[필독] 아이비클래스 3기 수강 안내 · 5주 일정 및 과제 제출’ 1개만 3기만 보이게 · 코치 2명(사용 중 2명) · 3기 수강 중 77명 · 4기 수강 중 2명 · 빠진 기본값 ‘바뀐 것 없음’ · 데이터 점검 표 모두 ‘맞음’ · 배포 뒤 24시간 서버 오류 0.
  - **남은 것**: ‘⚠️[필독] 강의 자료함 이용 시 주의사항’ 공지는 제목에 ‘3기’가 없어서(앞선 보고의 ‘(3기)’는 설명으로 붙인 말) 일회성이 건드리지 않았어요 — 지금 4기를 포함한 모든 기수에게 보여요. 3기만 보이게 하려면 강사센터 › 클래스 소식 › 그 공지 수정 › ‘보이는 기수’에서 3기를 고르면 돼요(배포 없이 바로).

## 졸업 · 학번 — 끝난 기수는 ‘졸업’ · 수강생은 ‘3기 졸업생’ · 학생증 (2026-12-25 · 대표님 요청)

- **왜**: 3기 수강생은 두잉고를 평생 써요(대표님 약속). 강사센터에서 기수가 끝나도 수강생 화면에 ‘종료’라는 말이 나오면 안 되고, 대학교 학번처럼 기수가 곧 학번 — ‘나는 3기 졸업생’ · ‘4기 재학생’ · ‘4기 신입생’처럼 보이게.
- **이름** (`db.js`): `STATUS_LABEL`(강사센터 · 마스터 기수 상태) 모집 중 · 진행 중 · **졸업** / `STU_STATUS`(수강생 학적) 입학 예정 · 재학 중 · 졸업 / `STU_ROLE`(기수 뒤에 붙는 말) 신입생 · 재학생 · 졸업생 / `gradDate`(졸업일 = 마지막 주차가 끝나는 날 · 그 전에 졸업 처리했으면 그날). 상태 값(`upcoming` · `running` · `ended`)과 `closedOn` 은 그대로라 운영 데이터는 바꿀 게 없어요(일회성 작업 없음).
- **수강생 화면** (예전 `app.js` · React `ui/dg` 같은 HTML · 기수 수강생만 — VOD 수강생은 그대로):
  - 머리띠 칩 ‘3기 졸업생’(금색) · ‘3기 재학생’ · ‘4기 신입생’ — 누르면 학생증(PC · 태블릿. 휴대폰은 원래 칩이 숨겨져 있어 홈 학적 줄로).
  - 홈 맨 위 **학적 줄**: ‘3기 졸업생 · 12/25 (금) 졸업 · 졸업 후에도 강의실을 평생 그대로 써요’ / ‘3기 재학생 · 3주차 수업 중 · 12/25 (금) 졸업 예정’ / ‘4기 신입생 · 1/30 (토) 개강 · 4기 입학을 환영해요’ → 누르면 학생증.
  - **학생증** 팝업: DOINGGO 로고 · 이름 · ‘3기 졸업생’ · 학적 배지 · 학번(기수) · 학적 · 과정 · 강사 · 이용 기간(평생 — 수강 기간을 정한 수강생은 ‘YYYY.MM.DD까지’) · 입학 · 졸업(예정)일 · 안내 문구(졸업생: ‘3기 졸업을 축하해요! 졸업 후에도 강의실 · 녹화 강의 · 과제 제출 · 1:1 요청을 평생 그대로 이용할 수 있어요.’) · 수료증 메뉴가 켜져 있으면 수료증 버튼.
  - 인사말(오늘의 문장이 없을 때): ‘3기 졸업생 · 졸업 후에도 강의실을 평생 그대로 써요’.
  - 졸업 뒤엔 ‘이번 주’가 없어요: 주차별 강의 ‘이번 주’ 표시 · 학습 노트 ‘· 이번 주’ · 홈 ‘이번 주 · 다음 주’ 카드(마지막 주차 전에 졸업 처리한 기수에 남던 것). 예전엔 끝난 기수도 ‘5주차 진행 중’처럼 보였어요.
  - AI 조교: ‘몇 기예요?’ · ‘졸업하면 못 봐요?’ · ‘학번’ · ‘학생증’ → ‘OOO님은 3기 졸업생이에요 (기수가 학번이에요). 졸업 후에도 …’ · 졸업생 추천 질문 첫 칸 ‘졸업 후에도 계속 볼 수 있어요?’(‘이번 주 과제 마감은?’ 대신).
  - 수강생 로그인 첫 화면: ‘수료 후에도 평생 이용’ → ‘졸업 후에도 평생 이용’ · ‘1주차부터 졸업까지의 튜토리얼’. (같은 날 뒤: ‘졸업 후에도 강의실 이용’ — 이용 기간은 수강생마다 정해서 · 아래 ‘학생증 이용 기간’ 절)
- **강사센터 · 마스터** (예전 `admin.js` · React `ui/center` 같은 글자): ‘이 기수 종료’ → **‘졸업 처리’**(확인 창 ‘3기 졸업 처리’ · ‘강사센터에는 ‘졸업’, 수강생 화면에는 ‘3기 졸업생’으로 보이고…’ · 알림 ‘3기를 졸업 처리했어요’) · 기수 상태 ‘졸업’ · 기수 카드 ‘12/25 (금) 졸업 · 평생 강의실 이용 중’ · 머리띠 기수 메뉴 ‘졸업생 N명 · 평생 수강’ · 숫자 칸 ‘졸업 기수 3기 · 졸업 · 평생 강의실 이용’ · 코치 대시보드 ‘졸업한 기수 · 평생 수강’(같은 날 뒤: ‘평생’ 자리는 그 기수 수강생의 수강 기간 — 모두 평생이면 그대로 ‘평생’ · 아래 ‘학생증 이용 기간’ 절) · ‘다시 진행 중으로’ 안내 ‘마지막 주차가 지나면 저절로 졸업’ · 마스터 전체 기수 일정 ‘개강 · 졸업(수료)’ · ‘N월 졸업 · 수료’ · 학사 운영 ‘졸업 기수 평균 수료율’ · ‘졸업한 기수 N개’. 마스터 화면도 같은 말로 맞췄어요(한 기수를 두 이름으로 부르지 않게).
- **그대로 둔 것**: 수료증 · 수료 조건(필수 과제) — 졸업(기수가 끝나 모두 졸업생)과 수료(필수 과제를 마쳐 수료증을 받음)는 다른 뜻이에요. (‘수료식’ 일정 이름도 처음엔 그대로 뒀다가, 대표님 ‘졸업식으로 진행하자’로 ‘졸업식’이 됐어요 — 아래 ‘졸업식’ 절.) 배너 · 계약 · 이벤트의 ‘종료일’ · ‘판매 종료까지’ 같은 다른 뜻의 ‘종료’, 체험 버전 개인정보 예비 글(실제 처리방침은 `legal.js`).
- **테스트**: vod-test 1168개 통과(새 7개 — 학적 이름 · 졸업일 규칙 · 예전 / React 칩 · 학적 줄 · 학생증 · ‘이번 주’ · 로그인 문구 · 수강생 화면 코드에 ‘종료’ 없음 · 강사센터 · 마스터 글자 · 졸업생 홈 · 추천 질문 · AI 조교). 로컬에서 직접 눌러 보기 47개(예전 · React · PC 1280 · 1024 · 768 · 721 · 휴대폰 375 · 320): 재학생 → 신입생 → 강사 ‘졸업 처리’ → 졸업생 학적 줄 · 금색 칩 · 학생증 · 수료증 버튼 · ‘이번 주’ 없음 · 홈 · 강의 · 공지 · 질문 · 수료증 · 내 정보에 ‘종료’ 0곳 · AI 조교 답 · 로그인 문구 · 머리띠 겹침 · 가로 넘침 없음 · 예전 = React 같은 HTML(학적 줄 · 칩 · 학생증) · ‘다시 진행 중으로’ 되돌리면 다시 재학생 · 화면 오류 0. e2e 213개 통과(center 21 · classroom 16 · reactdg 38 · reactct 14 · react 47 · routes 50 · logins 27).
- **운영 반영**: 배포만 하면 돼요(일회성 작업 없음 — 운영 3기는 12-25 운영 배포 때 이미 `closedOn` 12-25 · 끝나는 날도 12-25라 배포 즉시 수강생 화면에 ‘3기 졸업생’). 운영 배포는 대표님께 물어보고.
  - **운영 배포 (2026-12-25 · 대표님 ‘운영 배포해줘’ · main `8c27851` · READY · 아래 ‘졸업식’ · ‘학생증 이용 기간’과 함께)**: 새 일회성 작업 없음 · 운영 `app.js` 에 학적(`stuSt` · `stuLine`) · ‘졸업생’ 글자 확인(남은 ‘종료’ 2곳은 코드 설명 · 체험 버전 개인정보 예비 글) · 운영 `admin.js` 에 ‘졸업 처리’ 글자 확인(‘이 기수 종료’ 없음) · 서버 오류 0.

## 졸업식 — ‘수료식 · 성과 발표’ → ‘졸업식 · 성과 발표’ (2026-12-25 · 대표님 ‘졸업식으로 진행하자’)

- **왜**: 기수가 끝나면 모두 ‘N기 졸업생’이라(위 ‘졸업 · 학번’ 절), 기수 끝 행사도 ‘졸업식’. 수료증 · 수료 조건(필수 과제)은 그대로예요 — 수료는 필수 과제를 마쳐 수료증을 받는 것이라 뜻이 달라요.
- **체험 데이터** (`data.js` FAQ ‘과제는 언제까지 내야 하나요?’): ‘…졸업식 전까지 필수 과제를 모두 통과해야 수료증이 나와요.’ 화면 코드에는 ‘수료식’ 글자가 없어요(일정 이름 · FAQ 는 데이터).
- **일회성 `2026-12-25-moon-grad-ceremony`** (`api/_lib/oneoff.js` `moonGradCeremony` · `MOON_GRAD` · 3기 · 4기 함께 운영 다음 · 배포 때 한 번): 문대표 수업 캘린더 일정 이름의 ‘수료식’ → ‘졸업식’(운영: 모든 기수 · 6주차 목요일 20:00 ‘수료식 · 성과 발표’ — 주차 · 요일 · 시간 · 범위는 그대로) · AI 조교 · FAQ 검색 질문 · 답 · 태그의 ‘수료식’ → ‘졸업식’(운영: ‘과제는 언제까지 내야 하나요?’ 답 — 12-24 무료강의 작업이 넣은 글). ‘수료증’ · ‘수료’는 그대로. 읽기만: 바꾼 ‘모든 기수’ 일정이 기수마다 수강생 화면에 보이는지(보이면 날짜 · 안 보이면 ‘안 보임(5주 과정)’) · 공지 등 다른 곳에 남은 ‘수료식’ 개수(강사가 쓴 글이라 고치지 않아요). ‘수료식’이 없으면 ‘바뀐 것 없음’ · 다시 돌려도 그대로. 이미 운영에서 돈 12-24 무료강의 작업(`MOON_FREE0127`)의 글은 기록이라 그대로 뒀어요.
- **6주차 행사가 수강생 화면에 안 보이는 까닭** (`db.js` `events`): ‘모든 기수’ 일정(`scope` 가 `cohort` 가 아닌 것)은 그 기수 진행 주차 안일 때만 날짜가 생겨요(`week <= cohortWeeks(co)` — 진행 주차는 커리큘럼 길이를 넘지 않아요). 문대표 커리큘럼은 5주라 3기 · 4기 모두 5주 과정 → 6주차 일정은 수강생 홈 · 수업 캘린더 어디에도 안 나오고, 강사센터 › 수업 캘린더의 반복 일정 목록에만 ‘모든 기수 · 6주차 목요일 · 20:00’으로 보여요. 6주 과정이었다면 졸업(마지막 주차가 끝나는 날) 다음 주 목요일 — 3기 12/31(목) · 4기 3/11(목). 실제 졸업식 날짜는 12-25 대표님이 ‘졸업 다음 주 목요일’로 정했어요 — 기수 일정(날짜)으로 하나씩 넣지 않고, 아래 ‘졸업식 = 졸업 다음 주 목요일 저녁 8시’ 절의 새 일정 범위(`scope: "grad"`)로 기수마다 저절로 보여요.
- **테스트**: vod-test 1172개 통과(새 4개 — 일정 이름(모든 기수 · 기수 일정 · 다른 일정 그대로) · FAQ 질문 · 답 · 태그(‘수료증’ 그대로 · 공지는 개수만) · 기수마다 보이는지(5주 과정 안 보임 · 6주 과정이면 졸업 다음 주 목요일) · 다시 돌려도 그대로 · 콘텐츠 없음 · 작업 순서 · 체험 데이터 FAQ). 1/27 무료강의 체험 데이터 테스트는 ‘졸업식 전까지’ 글로 맞췄어요. 시험 DB 복사본에서 배포 때처럼 일회성 작업 실행: FAQ 1개 ‘졸업식’ · 다시 돌리면 0개. e2e 134개 통과(classroom 16 · routes 50 · react 47 · center 21).
- **운영 반영**: 운영 배포 때 일회성 작업이 한 번 돌아요. 운영 배포는 대표님께 물어보고.
  - **운영 배포 (2026-12-25 · 대표님 ‘운영 배포해줘’ · main `8c27851` · READY)**: 운영 DB 일회성 `2026-12-25-moon-grad-ceremony` 완료 · 문서 1개 — 일정 ‘모든 기수 · 6주차 목요일 20:00 · 수료식 · 성과 발표 → 졸업식 · 성과 발표’ · FAQ 1개(‘과제는 언제까지 내야 하나요?’) · 수강생 화면: 1기 · 2기 · 3기 · 4기 모두 안 보임(5주 과정) · 다른 곳에 남은 ‘수료식’ 없음 · 서버 오류 0. 실제 졸업식 날짜는 아직 안 정해져서 날짜는 넣지 않았어요.


## 졸업식 = 졸업 다음 주 목요일 저녁 8시 (2026-12-25 · 대표님 ‘졸업 다음주 목요일로’)

- **무엇**: 졸업식이 기수마다 저절로 ‘졸업한 주(월~일)의 다음 주 목요일 20:00’에 보여요 — 3기(12/25(금) 졸업) 12/31(목) · 4기(3/5(금) 졸업 예정) 3/11(목) · 다음 기수도 졸업일만 있으면 저절로. 강사가 ‘졸업 처리’를 먼저 누르면 그날이 졸업일이에요(`db.js` `gradDate`).
- **새 일정 범위 `scope: "grad"`** (‘모든 기수 졸업 다음 주’): `shared/schedule.js` `nextWeekDow(date, dow)` — 그 날이 있는 주(월~일) 다음 주의 그 요일(토 · 일 졸업도 같은 다음 주 · 월요일 졸업이면 그다음 주 목요일). `db.js` `gradEventDate(co, e)` = `nextWeekDow(gradDate(co), e.dow)` · `events()` 가 이 날짜로 넣어요(`week: null` — 달력 칸 · 그 날 카드에 ‘N주차’가 안 붙어요). `ruleText` 는 ‘모든 기수 · 졸업 다음 주 목요일’. 수강생 홈 ‘다가오는 일정’ · 수업 캘린더(예전 화면 · React) · AI 조교 ‘다음 일정’ · 강사센터 수업 캘린더 · 마스터 반복 일정이 모두 `events()` · `ruleText` 를 써요.
- **since (정한 날)**: 그보다 앞선 졸업식 날짜는 만들지 않아요 — 예전에 졸업한 1기 · 2기에 없던 졸업식이 생기지 않게. 강사센터에서 처음 ‘졸업 다음 주’로 저장한 날이 들어가고, 다시 고쳐도 그대로 · 다른 범위로 바꾸면 지워요.
- **옛 화면 대비 week 99** (`admin.js` `GRAD_OLD_WEEK`): 배포 전에 열어 둔 창(새 코드를 아직 못 받은 화면)은 `scope` 를 몰라 ‘N주차’로 계산해요. 99주차로 저장해서 어느 기수에도 안 걸려요(주차가 없으면 1주차로 잡혀 엉뚱한 날 보였을 것).
- **강사센터 › 수업 캘린더 › 일정 추가 · 고치기** (예전 화면 · React 강사센터 같은 편집 창): 반복에 ‘모든 기수 졸업 다음 주 (요일로 지정 · 졸업식 등)’ — 고르면 주차 · 기수 · 날짜 칸은 숨고 요일만 · 안내 ‘예: 12/25(금) 졸업 → 12/31(목)’.
- **일회성 `2026-12-25-moon-grad-thu`** (`api/_lib/oneoff.js` `moonGradThu` · `MOON_GRAD_THU` · ‘수료식 → 졸업식’ 바로 다음 · 배포 때 한 번): 이름에 ‘졸업식’이 든 문대표 ‘모든 기수’ 일정(운영: 6주차 목요일 20:00 ‘졸업식 · 성과 발표’ — 5주 과정이라 어느 기수에도 안 보였어요)을 ‘졸업 다음 주 목요일’로 — 시간 그대로(없으면 20:00) · since 2026-12-25 · week 99. 기수 하루 일정 · 다른 일정은 그대로. 읽기만: 기수마다 졸업일 → 졸업식 날짜(예전 기수는 ‘안 보임’ · VOD 기수는 빼고). 이미 ‘졸업 다음 주’면 ‘바뀐 것 없음’ · 다시 돌려도 그대로.
- **테스트**: vod-test 1187개 통과(새 8개 — 날짜 계산(12/25 → 12/31 · 3/5 → 3/11 · 토 · 일 · 월 졸업 · 일요일) · 수강생 일정(3기 12/31 · 4기 3/11 · 1기 안 보임 · ‘졸업 처리’한 날 기준) · 달력 칸 · 반복 일정 글 · since · 옛 화면 week 99 · 강사센터 칸 · 일회성(바꿈 · 읽기만 날짜 · 다시 돌려도 그대로 · 작업 순서)). e2e 새 `gradday` 8개(강사센터에서 추가 → 칸 숨김 · 안내 · 저장 값 · 다시 고쳐도 since 그대로 → 수강생 4기(시험 DB 2/26(금) 졸업 예정) 수업 캘린더 3/4(목) 20:00 · 예전 화면 · React 같은 날 · 시험 DB 3기(12/18 졸업 → 12/24)는 안 생김) · 함께 돌린 e2e 251개 모두 통과(routes 50 · logins 27 · store 28 · classroom 16 · center 21 · react 47 · reactdg 38 · stucard 16 · gradday 8).
- **로컬 화면 확인** (시험 DB 복사본 — 3기 · 4기를 운영처럼 5주 과정 · 3기 12/25 졸업 처리): 강사센터 일정 추가 창(반복 ‘모든 기수 졸업 다음 주’ · 요일 목요일 · 안내 글) · ‘추가한 일정’ 목록 ‘모든 기수 · 졸업 다음 주 목요일 · 20:00’ · 강사센터 수업 캘린더 3기 12/31(목) · 4기 3/11(목) ‘20:00 졸업식 · 성과 발표’ · 수강생(4기) 수업 캘린더 PC 3/11(목) · 휴대폰 3/11 ‘행사 · 20:00’ 카드.
- **운영 반영**: 운영 배포 때 일회성 작업이 한 번 돌아요. 3기 졸업식이 12/31(목)이라 그 전에 운영에 있어야 3기 수강생 화면에 보여요. 운영 배포는 대표님께 물어보고.
  - **운영 배포 (2026-12-25 · 대표님 ‘운영 배포해’ · main `ac7b814` · READY)**: 운영 DB 일회성 `2026-12-25-moon-grad-thu` 완료 · 문서 1개 — ‘모든 기수 · 6주차 목요일 20:00 → 졸업 다음 주 목요일 20:00 · 졸업식 · 성과 발표’ · 수강생 화면(읽기만 결과): 1기 안 보임(2026-02-27 졸업 · 예전 기수) · 2기 안 보임(2026-10-02 졸업 · 예전 기수) · 3기 2026-12-31(2026-12-25 졸업) · 4기 2027-03-11(2027-03-05 졸업). 운영 `shared/schedule.js`(`nextWeekDow`) · `db.js`(`gradEventDate` · 시작일 없는 기수 안전장치) · `admin.js`(`GRAD_OLD_WEEK` · ‘모든 기수 졸업 다음 주’ 칸) 새 코드 확인 · 서버 오류 0(배포 뒤 1시간). 미리보기(시험용 DB)에는 ‘졸업식’ 일정이 없어 그때는 ‘바뀐 것 없음’이었어요.

## 학생증 이용 기간 · 첫 로그인 학생증 (2026-12-25 · 대표님 요청)

- **왜**: 3기는 대표님이 특별히 평생 이용을 약속한 기수라 ‘평생’이고, 4기부터는 2 · 3 · 6 · 12개월처럼 정할 수 있어요. 학생증 ‘이용 기간’은 그 수강생에게 정한 기간을 그대로 보여 줘요. 학생증은 졸업하지 않아도 처음 로그인하면 떠요.
- **어디서 정하나요** (예전 그대로 — 2026-11-18 ‘수강 기간’): 강사센터 › 수강생 관리 › 수강생 이름(수강생 창) › ‘수강 기간’(평생 · 1~24개월) + 시작일 → 마지막 날 = 시작일 + N개월(`accessUntil`). 마스터는 그 강사의 ‘강사센터 접속’ 버튼(마스터 › 대시보드 · 플랫폼 현황)으로 들어가 같은 창에서 정해요(마스터 ‘전체 수강생’은 보기만). 기간을 안 정한 수강생은 ‘평생’. 마지막 날이 지나면 서버가 로그인을 막아요.
- **수강생 화면** (예전 `app.js` · React `ui/dg` 같은 함수):
  - 학생증 ‘이용 기간’ 칸 `stuPeriod`: ‘평생’ · ‘3개월 · 2027.04.30까지’(개월 수 없이 날짜만 있으면 날짜만).
  - 안내 글 `stuAfter`: 평생 → ‘졸업 후에도 강의실을 평생 그대로 써요’ · 기간이 졸업 뒤까지 → ‘졸업 후에도 강의실을 2027.04.30까지 그대로 써요’ · 졸업 전에 끝나면 → ‘강의실은 수강 기간인 …까지 쓸 수 있어요’. 학생증 · 홈 학적 줄 · AI 조교 답이 같은 글이에요.
  - 로그인 화면 장점 줄 ‘졸업 후에도 평생 이용’ → ‘졸업 후에도 강의실 이용’ (로그인 전에는 누군지 몰라 기간을 못 박지 않아요).
- **첫 로그인 학생증** (`stuCardDue` · `stuCardMark`): 신입생 · 재학생 · 졸업생 모두, 처음 로그인하면 홈에 학생증이 저절로 떠요 — 수강생마다 한 번. 본 기록은 진행 기록 `P.stuCard { co, st, at }`(다른 기기에서도 다시 안 떠요) + 이 브라우저 `localStorage` `doinggo:stucard:<수강생>`. 졸업생이 되면(졸업 축하) · 다른 기수로 옮기면 한 번 더 떠요. 홈에서만 열고, 강사센터 미리보기 · VOD 수강생은 안 열어요. 예전 화면은 `render()` 끝에서, React 는 `Shell` 의 `useEffect` 에서 열고, 열면 바로 ‘봤음’을 남겨요. 팝업은 ‘닫기’로 닫아요(열려 있는 동안은 서버 소식이 와도 화면을 다시 그리지 않아요 — `main.js` `busy`).
  - 체험(테스트) 계정은 로그인 · 로그아웃마다 진도 기록이 처음으로 돌아가서(`demoreset`) 새 기기에서 로그인하면 다시 떠요(같은 기기에선 한 번).
  - 운영에 배포하면 지금 있는 3기 · 4기 수강생도 배포 뒤 처음 홈에 들어올 때 한 번 떠요.
- **강사센터 · 마스터** (`admin.js` `coKeep` · React `ui/center/Cohorts.jsx`): 졸업한 기수에 붙던 ‘평생 수강 · 평생 강의실 이용’ 글도 그 기수 수강생의 수강 기간을 따라요 — 승인된 수강생이 모두 평생이면 ‘평생’ · 모두 같은 날까지면 ‘4/30 (금)까지’ · 수강생마다 다르면 ‘수강 기간까지’ (기수 칩 · 대시보드 · 숫자 칸 · 졸업 처리 확인 창 · 기수 관리).
- **기수 전체를 한 번에**: 아래 ‘기수 수강 기간 한 번에 정하기’(2026-12-25 · 강사센터 기수 카드 칩 · 수강생 관리 ‘수강 기간 한 번에’ 버튼).
- **테스트**: vod-test 1179개 통과(새 6개 — 이용 기간 글 · 졸업 전에 끝나는 기간 · 저절로 열기 규칙(처음 · 새 기기 · 체험 초기화 · 졸업 · 기수 이동 · 미리보기 · VOD · 로그인 전) · 예전 · React 연결 · ‘평생’을 못 박은 글 없음 · `coKeep`). 새 e2e `stucard` 16개 통과(보통 수강생으로: 예전 화면 첫 로그인 저절로 한 장 · ‘평생’ · 홈에 다시 와도 안 뜸 · 진행 기록에 남음 · 다시 로그인(새 기기) 예전 · React 모두 안 뜸 · React 첫 로그인 저절로 = 예전 학생증 · 강사센터 3개월 → ‘3개월 · YYYY.MM.DD까지’ 예전 · React). e2e 시험 로그인(`_flows.js` `student`)은 저절로 뜬 학생증을 닫고 다음 시험을 해요. 넓은 e2e 265개 통과(classroom 16 · routes 50 · logins 27 · center 21 · idle 16 · outbox 2 · onboard 34 · react 47 · reactdg 38 · reactct 14). 로컬 화면 확인: 예전 화면 첫 로그인 학생증 저절로(‘평생’) · 강사센터 수강생 창 3개월 저장 · React 휴대폰 학생증 ‘3개월 · 2027.03.25까지’(휴대폰에선 머리띠 칩이 숨어 있어 홈 학적 줄로 열어요).
- **운영 반영**: 운영 배포 때 함께 나가요(일회성 작업 없음 · 데이터는 그대로). 운영 배포는 대표님께 물어보고.
  - **운영 배포 (2026-12-25 · 대표님 ‘운영 배포해줘’ · main `8c27851` · READY)**: 새 일회성 작업 없음 · 운영 `app.js` 에 `stuCardDue` · `stuCardMark` · `stuPeriod` · `stuAfter` · 홈에서 저절로 여는 줄 · 로그인 ‘졸업 후에도 강의실 이용’ 확인 · 운영 `admin.js` 에 `coKeep` 확인 · 서버 오류 0. 운영은 로그인하지 않고 내려받은 화면 코드만 확인했어요 — 지금 3기 · 4기 수강생은 배포 뒤 처음 홈에 들어올 때 학생증을 한 번 봐요(수강 기간을 안 정한 수강생은 ‘평생’).

## 기수 수강 기간 한 번에 정하기 (2026-12-25 · 대표님 ‘버튼 만들기’)

- **왜**: ‘4기 전체 3개월’처럼 한 기수 수강생 모두에게 같은 수강 기간을 줄 때, 수강생마다 수강생 창을 열지 않고 한 번에 정해요. 수강 기간을 정하지 않은 수강생은 예전처럼 ‘평생’이에요.
- **어디서** (강사 · 마스터 — 코치는 칩 글자만 보이고 버튼은 없어요 · 예전 `admin.js` · React `ui/center/Cohorts.jsx` · `Students.jsx` 같은 창):
  - 강사센터 › 기수 관리 › 기수 카드의 **‘수강 기간 · 평생’ 칩** (`coAccChip`) — 누르면 창이 열리고, 정한 뒤에는 ‘수강 기간 · 3개월 · 4/30 (금)까지’.
  - 강사센터 › 수강생 관리 머리의 **‘수강 기간 한 번에’** 버튼 (`coAccBtn`) — 기수를 골라 둔 상태면 그 기수로 열려요.
- **창 ‘기수 수강 기간 한 번에 정하기’** (`coAccessForm`): 기수 · 수강 기간(평생 · 1~24개월) · 시작일(‘개강일’ · ‘졸업일’ 버튼) · 마지막 날 안내(‘2027.04.30까지 들어올 수 있어요’) · 누가 바뀌는지:
  - 지금 수강 중인 그 기수 수강생 N명에게 바로 들어가요 · 승인 대기 P명도 승인하면 이 기간으로 들어가요.
  - 수강생 창에서 수강 기간을 따로 정한 수강생 K명은 그대로 — ‘K명도 이 기간으로 바꾸기’를 체크하면 같이 바꿔요.
  - 체험(테스트) 계정은 그대로 둬요.
  - 기간이 끝나면 그 수강생은 로그인할 수 없어요(2026-11-18 ‘수강 기간’ 그대로 — 서버가 막아요).
- **저장하면** (`saveCoAccess`): 기수에 `accessPlan { months, from }` 을 저장하고(평생이면 지워요), 그 기수 수강생(수강 중 · 승인 대기 · 체험 계정 빼고) 가운데 기수 기간을 따르던 수강생(전 기수 기간과 같거나 평생이던 수강생)의 `accessMonths` · `accessFrom` · `accessUntil` 을 바꿔요. 값이 실제로 바뀐 수강생 수를 안내에 보여요(‘4기 수강 기간을 3개월(4/30 (금)까지)로 정했어요 · 수강생 N명.’).
- **앞으로 들어오는 수강생**:
  - 승인 (`setStatus`): 처음 승인하는 수강생의 수강 기간이 비어 있으면 그 기수 기간을 넣어요 — 안내 ‘수강 기간(3개월 · 4/30 (금)까지)도 기수에 맞춰 넣었어요’. 예전에 승인했던 수강생을 다시 승인할 때 · 체험 계정은 그대로.
  - 수강생 추가 · 승인 전 수강생 창: ‘수강 기간’ 칸이 그 기수 기간으로 미리 채워져요(바꿀 수 있어요 · 칸 아래 ‘4기 기본 수강 기간: …’). 창에서 기수를 바꾸면 새 기수 기간으로 바뀌어요(따로 고친 값은 그대로).
- **학생증**: 수강생 학생증 ‘이용 기간’도 그 기간으로 보여요(‘3개월 · 2027.04.30까지’ — 위 ‘학생증 이용 기간’ 그대로).
- **서버**: 서버 코드는 바꾸지 않았어요 — 기수 문서(`cohorts:<강사>`)에 새 칸 하나 · 수강생 저장은 지금 규칙 그대로.
- **테스트**: vod-test 1195개 통과(새 8개 — 창 내용 · 3개월 저장(따로 정한 수강생 · 체험 · 승인 대기 · 탈퇴 · 다른 기수) · 졸업일부터 6개월 · ‘따로 정한 수강생도’ 12개월 · 승인할 때 넣기 · 수강생 추가 창 미리 채우기 · 평생으로 되돌리기 · 잘못된 값 · 코치 · 예전 = React 화면) · e2e 새 `coaccess` 16/16(예전 · React · 휴대폰 390px · 새로 고침 뒤 서버 저장 · 실제 수강 신청 → 승인 · 학생증) · 함께 돌린 e2e center 21 · stucard 16 · react 47 · logins 27 · gradday 8 · classroom 16(135개) 모두 통과.
- **로컬 화면 확인** (시험 DB 복사본 · PC 1280px · 휴대폰 390px · 예전 · React 16장): 기수 카드 칩 · 창 · 저장 뒤 칩 · 수강생 관리 머리 버튼(휴대폰에서 두 버튼이 한 줄에 반씩).
- **운영 반영**: 일회성 작업 없음 · 데이터는 그대로(지금 운영 4기 수강생은 수강 기간이 없어 ‘평생’). 배포 뒤 강사센터에서 4기 칩을 눌러 정하면 돼요. 운영 배포는 대표님께 물어보고.
  - **운영 배포 (2026-12-26 · 대표님 ‘운영 배포해’ · main `d5b44e6` · READY)**: 새 일회성 작업 없음 · 빠진 기본값 채우기 바뀐 것 없음 · 운영 `admin.js` 에 `coAccessForm` · `saveCoAccess` · `coAccChip` · 수강생 관리 ‘수강 기간 한 번에’ 버튼 · 승인 안내 글 · `admin.css` 칩 · 창 모양이 들어간 것 확인 · 결제수단은 그대로(transfer, toss, card, vbank) · 서버 오류 0.
- **마스터 화면에서도 (2026-12-26 · 대표님 ‘4기 수강 기간은 마스터 화면에서 수정할 수 있게’)**:
  - 마스터 › 학사 관리 › **기수 · 일정 설계** › 강사 탭 › 기수 카드 첫 줄(1주차 · 커리큘럼 칩 옆)에 같은 **‘수강 기간 · 평생’ 칩** — 누르면 같은 창이 열리고(맨 위 ‘○○ 강사님 기수예요 · 정하면 강사센터 기수 관리 · 수강생 관리에도 똑같이 보여요’), 강사센터에 대신 들어가지 않고 바로 정해요. 저장하면 강사센터 기수 관리 칩 · 수강생 수강 기간 · 학생증에도 그대로 보여요 (예전 `admin.js` `planCard` · React `ui/center/MasterBilling.jsx` `PlanCard`).
  - 창의 강사(`coAccIid`): 강사센터는 지금 강사, 마스터 화면(`coAccM` = 마스터 · 대신 접속 아님)은 그 기수 강사. 운영자 계정은 ‘기수 · 일정’ 메뉴(전체 기수 일정 권한)를 맡았을 때만 저장해요(`staffDeny("master/plan")`). 마스터 화면에서 저장해도 강사센터에서 골라 둔 기수는 그대로예요.
  - 마스터 › **전체 수강생** 표에 **‘수강 기간’ 칸** (`mAccCell` · 예전 `pageMasterStudents` · React `ui/center/Master.jsx`): 수강 중 — 평생이면 ‘평생’, 기간이 있으면 ‘~4/30’(7일 이하 남으면 D-n · 지나면 ‘기간 끝남’) · 승인 대기 — 정해 둔 기간(흐린 글씨 · 승인하면 그 기간) · 탈퇴 등 ‘-’.
  - 서버: 바꾸지 않았어요 — 마스터는 원래 모든 강사의 기수 문서 · 수강생 문서를 저장할 수 있어요.
  - 테스트: vod-test 1199개 통과(새 4개 — 마스터 창 · 저장 · 운영자 계정 막기 · 기수 없이 열면 안내 · 대신 접속은 예전 창 그대로 · 전체 수강생 칸 · 예전 = React 같은 함수) · e2e coaccess 26/26(새 10개 — 마스터 기수 · 일정 설계 칩 → 창 → 6개월 저장 → 새로 고쳐도 그대로 · 강사센터 칩 · 수강생 수강 기간 · 전체 수강생 칸 · React 에서 평생으로 되돌리기 · 휴대폰 390px 칩 · 창) · 관련 center 21 · react 47 · reactpm 4 · stucard 16 · logins 27 · gradday 8 = 123/123.
  - 로컬 화면 확인 (시험 DB 복사본 · PC 1280px · 휴대폰 390px · 예전 · React 16장): 기수 · 일정 설계 카드 칩 · 창(3개월 · 개강일 → 2027.04.30까지) · 저장 뒤 칩 ‘수강 기간 · 3개월 · 4/30 (금)까지’(휴대폰은 커리큘럼 칩과 한 줄) · 전체 수강생 ‘수강 기간’ 칸(이름 · 뒷자리 가림).
  - 운영 반영: 일회성 작업 없음 · 운영 배포는 대표님께 물어보고.
    - **운영 배포 (2026-12-26 · 대표님 ‘배포 진행해 줘’ · main `6dda95f` · READY)**: 새 일회성 작업 없음 · 빠진 기본값 채우기 바뀐 것 없음 · 운영 `admin.js` 에 `coAccM` · `coAccIid` · `mAccCell` · 기수 · 일정 설계 카드 칩 · ‘○○ 강사님 기수예요’ 줄 · 전체 수강생 ‘수강 기간’ 칸, `admin.css` 에 `.a-ca-ins`, 운영 React 묶음(`/n`)에 전체 수강생 ‘수강 기간’ 칸(`mAccCell`) · 기수 카드 칩(`coAccChip` 2곳)이 들어간 것 확인 · 결제수단은 그대로(transfer, toss, card, vbank) · 서버 오류 0.

## 문대표 4기 안내 공지 (2026-12-26 · 대표님 ‘좋아 이렇게 최종 배포 진행해줘’)

- **무엇**: 4기 수강생에게만 보이는 공지 하나 — 제목 ‘4기 입학 안내 · 1/30(토) 개강 일정과 강의실 이용 방법’ · 상단 고정(필독) · 게시일 = 올린 날(한국 날짜) · 목록 맨 앞. 강사센터 ‘클래스 소식 (공지)’ › ‘공지 쓰기’로 올린 공지와 같은 모양(사진 · 영상 없음 · 보이는 기수 4기)이라 대표님이 강사센터에서 ‘수정’으로 언제든 고쳐요.
- **글**: 12-26 보여 드린 초안 그대로(개강 · 주차별 수업 5개 · 과제 마감 · 특별 일정 · 졸업식 3/11(목) 20:00 · 강의실 이용 방법 · 졸업과 수료증). 초안의 빈칸 두 곳만 대괄호가 보이지 않게: 강의장 주소 → ‘3층 강의장’(수업 캘린더 장소와 같게) · ‘이용 기간’ 줄은 뺐어요(‘학생증 … 이용 기간도 학생증에 적혀 있어요’ 줄은 그대로 — 학생증에는 강사센터 · 마스터에서 정한 수강 기간이 나오고, 정하기 전에는 ‘평생’).
- **일회성 `2026-12-26-moon-4th-notice`** (`api/_lib/oneoff.js` `moon4Notice` · `moon4NoticeCheck` · `MOON4_NOTICE` · ‘졸업 다음 주 목요일’ 바로 다음 · 배포 때 한 번): 넣기 전에 글과 지금 데이터를 비교해요 — 4기(이름 ‘4기’ 하나) 1주차 강의일 · 진행 주차 · 주차마다 날짜 · 시간 · 장소 · 주제 · 과제 마감(`db.js` `lectureOf` · `weekDeadline` 과 같게) · 4기 특별 일정 6개(메타버스 3회 · 초청강사 3회 — 날짜 · 시간 · 이름) · 졸업식(`db.js` `gradEventDate`) · 글에 나오는 수강생 메뉴 8개(켜져 있는지 · 이름 — 예전 이름은 지금 이름으로 · AI 조교는 이름에 ‘AI 조교’). 하나라도 다르면 넣지 않고 결과에 다른 곳을 적어요(작업은 끝난 것으로 기록 — 그때는 글을 고쳐 새 작업으로). 제목이 ‘4기 입학 안내’로 시작하는 공지가 이미 있으면(대표님이 직접 올린 글도) 넣지 않아요 · 다시 돌려도 그대로.
- **운영 공개 데이터로 미리 확인** (운영 `/api/bootstrap` 로그아웃 · 읽기만 · 2026-12-26): 4기 1/30 개강 · 5주 · 주차 5개(1/30 · 2/6 · 2/13 · 2/20 10:00~14:00 3층 · 3층 · 3층 · 2층 · 2/24 19:00~22:00 ZOOM 라이브 · 마감 2/5 · 2/12 · 2/19 · 2/26 · 2/26) · 메뉴 이름 8개가 글과 같아요. 특별 일정 · 졸업식 · 공지는 공개 데이터에 없어서 배포 때 작업이 확인해요.
- **테스트**: vod-test 1204개 통과(새 5개 — 넣는 모양(4기만 · 상단 고정 · 오늘 · 맨 앞 · 다른 공지 · 콘텐츠 그대로) · 글(빈칸 없음 · 확인 목록과 같음) · 다시 돌려도 그대로 · 같은 제목 공지가 있으면 그대로 · 데이터가 다르면 안 넣음(10가지) · 수강생 화면(`DB.noticesFor` — 4기에게만 맨 위 · 3기에게는 안 보임) · 작업 순서).
- **화면 위치**: 12-26 초안으로 찍은 로컬 사진(강사센터 ‘클래스 소식’ · 공지 쓰기 창 · 저장 뒤 목록 · 수강생 홈 · 공지 상세 — PC · 휴대폰)과 같은 자리 · 같은 글(빈칸 두 곳만 다름).
- **운영 반영**: 운영 배포 때 일회성 작업이 한 번 돌아요(대표님 ‘좋아 이렇게 최종 배포 진행해줘’).
  - **운영 배포 (2026-12-26 · 대표님 ‘좋아 이렇게 최종 배포 진행해줘’ · main `2d33010` · READY)**: 운영 DB 일회성 `2026-12-26-moon-4th-notice` 완료 · 문서 1개 — 4기만 · 상단 고정 · 게시일 2026-12-26 · 공지 3 → 4개. 넣기 전 확인은 모두 같았어요(주차 5개 · 4기 특별 일정 6개 · 졸업식 3/11 20:00 · 메뉴 8개). 배포 전 백업이 먼저 쌓였어요(잘못되면 마스터 › 데이터 관리에서 되돌려요) · 빠진 기본값 채우기 바뀐 것 없음 · 결제수단 그대로(transfer · toss · card · vbank) · 서버 오류 0 · 배포 뒤 운영 공개 데이터(4기 주차 · 메뉴) 그대로. 미리보기(시험용 DB)는 4기가 4주 과정이고 졸업식 일정이 없어서 공지를 넣지 않고 다른 곳만 적고 끝났어요(설계대로).

## VOD 강의 영상을 유튜브 일부 공개 링크로 쉽게 (2026-12-26 · 대표님 요청)

- **요청**: 비메오가 유료라 VOD 판매 강의 영상을 유튜브 ‘일부 공개’로 올리고 링크로 넣고 싶어요 — 보안 확인 + 쉽게 올리기.
- **보안 확인 (요약)**: 영상 링크는 원래부터 그 강의를 산 회원(수강 기간 안) · 관리자에게만 보내요(`api/_lib/vodaccess.js` `lockedProduct` · `publicVod` — 산 적 없는 사람에겐 미리보기 강의만). 다만 유튜브 일부 공개는 링크를 아는 사람이면 누구나 볼 수 있고(로그인 필요 없음), 일반 채널은 ‘우리 사이트에서만 재생’ 같은 도메인 잠금이 안 돼요. 산 회원은 그 강의 영상 링크를 모두 받으므로 한 명이 퍼뜨리면 막을 수 없어요. 유튜브 개발자 정책에는 ‘임베드 플레이어 영상 시청에 돈을 받으면 안 된다’는 문구가 있어 대표님께 따로 알려 드려요(본인 영상 예외가 있는지는 원문 전체를 열지 못해 확인 못 함). 두잉고 강의실의 이름 워터마크(`app.js .vt-wm` · VOD 강의 화면엔 없음)가 유튜브 플레이어 위에 겹치는 점도 함께 — 코드는 그대로.
- **강사센터 › VOD 강의 · 수업 자료**: 맨 위 안내가 ‘강의 영상 올리는 법’ 두 칸으로 — **유튜브 · 일부 공개(무료)**(스튜디오에서 업로드 → ‘공개 상태’ 일부 공개(비공개면 수강생 화면에서 재생 안 됨) → ‘퍼가기 허용’ 켜 둔 그대로 → ‘링크 복사’ 주소 붙여 넣고 저장) · **비메오(유료 요금제 · 다른 사이트 재생 막기)**(예전 3단계 그대로) + 노란 주의 문구(링크가 퍼지면 막을 수 없어요 · 퍼진 것 같으면 예전 영상은 비공개로 바꾸고 새로 올린 영상 링크로). 영상 칸 이름 ‘영상 링크 · 유튜브 일부 공개 · 비메오 · mp4’ · 예시 `https://youtu.be/… 또는 https://vimeo.com/…`. 예전 화면 `admin.js vlHowto` = React `ui/center/InsMore.jsx`(같은 HTML) · CSS `admin.css .a-vl-howto*`(휴대폰 720px 이하 한 칸).
- **‘영상 링크 한꺼번에 넣기’ 창** (`admin.js vlBulkModal` · `vlbPreview` · `vlbApply` · 읽기 `db.js DB.vidBulk.parse` · 순서 `DB.vidBulk.plan`):
  - 한 줄에 하나씩 붙여 넣어요 — 이름 + 링크 · 링크 + 이름 · 링크만. 앞 번호(‘1.’ · ‘2-1)’)는 떼고(‘1.5배’는 그대로), 이름이 빈 강의에만 그 이름을 넣어요.
  - 유튜브(youtu.be · watch · shorts · live · m. · 공유 꼬리 `?si=` 포함) → `https://youtu.be/ID` · 비메오(해시 그대로) · https mp4 · webm. 넣지 않는 줄은 이유와 함께 따로(링크 없음 · 같은 영상 · 재생목록 링크 · 유튜브 · 비메오 · mp4 아님).
  - 넣는 방법 두 가지: **영상이 빈 강의만 차례로 채우기**(기본) · **첫 강의부터 차례로 모두 바꾸기**(지금과 같은 영상은 그대로 · 바뀌는 강의는 노란색 ‘지금 영상을 바꿔요’). 넣기 전에 어느 강의(1-1 · 2-3)에 무엇이 들어가는지 미리 보여 주고(유튜브는 썸네일), ‘영상 N개 넣기’ 버튼에 개수 · 바뀌는 게 없으면 ‘바뀌는 영상이 없어요’로 버튼 꺼짐.
  - 넣은 강의는 영상 길이 기록(`durSec`)을 지워 실제 길이를 다시 읽어요.
  - **강사센터**(안내 카드 오른쪽 위 버튼 · 지금 보고 있는 클래스): 바로 저장 · 다른 강의 칸에 저장 안 한 글은 그대로 남겨요. 링크가 강의보다 많으면 남는 링크는 넣지 않고 안내(강의 추가는 마스터가 5. 커리큘럼에서).
  - **마스터 › DOOGO CLASS › 클래스 관리 › 세팅 › 5. 커리큘럼**(VOD 클래스만 · ‘챕터 추가’ 위 버튼 · React `ui/center/VdEditor.jsx`): 커리큘럼 칸에 채우기만 해요 — 아래 ‘저장’을 눌러야 반영 · 남는 링크는 마지막 챕터에 새 강의로 더해요.
- **서버**: 바꾸지 않았어요 — 강사센터 · 마스터의 지금 저장 그대로, 구매자에게만 영상 링크를 보내는 규칙도 그대로.
- **테스트**: vod-test 1207개 통과(새 3개 — 읽기(유튜브 여러 모양 · 비메오 · mp4 · 이름 · 번호 · 넣지 않는 줄 · 이상한 글자) · 순서(빈 강의만 · 모두 바꾸기 · 같은 영상 · 새 강의 · 챕터 없음) · 화면 연결). 시험의 영상 ID는 모두 가짜(`AAAAAAAAA…`) — 실제 일부 공개 영상 ID는 저장소에 넣지 않아요.
- **로컬 화면 확인** (시험 DB 복사본 · Next.js 서버 · PC 1280px · 휴대폰 390px · 예전 · React): 65개 확인 통과 · 사진 17장 — 안내 카드 · 창(빈 강의만 · 모두 바꾸기 · 넣지 않는 줄 2개 · 모자란 링크 안내) · 강사센터 넣기(9개 모두 새 링크 · 강의 수 그대로 · 길이 다시 읽기 · 저장 안 한 노트 그대로 · 새로 열어도 그대로) · 같은 링크만이면 버튼 꺼짐 · 마스터(새 강의 2개 · 저장 전엔 판매 데이터 그대로 · 저장하면 11개 · 강의 id 생김).
- **e2e** (Next.js 서버): center 21/21 · reactct 14/14 — 강사센터 ‘VOD 강의 · 수업 자료’ · 마스터 클래스 세팅이 React 화면도 예전 화면과 같은 모양.
- **미리보기**: next `cca105d` READY.
- **운영 반영**: 일회성 작업 없음 · 대표님 ‘배포해줘’(12-26) → 운영 배포 main `fd77fad` READY — 빌드 기록 ‘새로 할 일회성 작업 없음’ · 결제수단 그대로(transfer, toss, card, vbank) · 운영 admin.js · admin.css · db.js · React 화면에 새 코드 확인 · 서버 오류 0 · 대표님이 운영 강사센터에서 새 버튼이 보이는 것 확인(12-26).

## 2027 강사 공개 모집 · 슬라이드 팝업 · 정식 오픈 카운트다운 · 결제수단 · 검색 문구 (2026-12-28 · 대표님 요청)

- **요청 (7가지 중 1~6번 — 7번 상세 페이지 글꼴 · 얼리버드는 다음 묶음)**: 홈 팝업을 좌우로 넘기는 슬라이드로 + ‘2027 강사 공개 모집’ 장(긱스쿨 팝업은 참고만 · 두고클래스 모양) · 첫 화면 강사 모집 배너도 ‘2027 강사 공개 모집’ → 구글폼 대신 **우리 DB 에 쌓이는 지원서** · 접수되면 회사 메일로 지원서 전체(두고그룹 홈페이지 문의 메일과 같은 표) · 탈잉 같은 검색 문구 · 정식 오픈 카운트다운 배너(오픈 뒤 ‘정식 오픈’) · 쓸 수 없는 네이버페이 · 카카오페이 숨기기.
- **참고 사이트**: 긱스쿨 · 격차 페이지는 이 작업 환경에서 열리지 않아(접속 막힘) 대표님이 보내 주신 화면 사진으로만 참고했어요. 수상 · 인증(‘포브스’ 등) · 다른 회사 이름 · 로고는 쓰지 않았어요.
- **1. 스토어 팝업 = 좌우로 넘기는 슬라이드** (`vod.js popSlides · popCarHtml · popCarWire · POP_RC` · `vod.css .vd-pop-car · .vd-pcar-* · .vd-pop-rc · .vd-prc-*` · 예전 화면 · React 같은 팝업):
  - 1장 **‘2027 강사 공개 모집’** — 짙은 검정 → 두고 빨강 무대 · 큰 ‘2027 / 강사 공개 모집’ · 3D 마이크 · 카메라 · 빨간 알약 ‘지금 바로 지원하기 ▶’ → 팝업이 닫히고(이번 방문 동안) 지원서 화면. 2장 기존 **런칭 티켓**(12월 31일 (목) · 달력 · D-day).
  - ‹ › 화살표(카드 왼쪽 · 오른쪽 세로 가운데) · 카드 오른쪽 위 장 번호 ‘1 / 2’ · 손가락 · 마우스로 밀기 · ← → 키 · 5초마다 다음 장(마우스를 올리거나 사람이 한 번 넘기면 멈춤 · 기기의 ‘동작 줄이기’ 설정이면 안 넘어감) · 안 보이는 장은 눌리지 않게(inert). (처음엔 아래 점 줄이 있었는데 12-29 대표님 요청으로 없앴어요 — 아래 ‘홈 팝업 — 화살표 카드 양옆’)
  - 카드 바로 밑 띠 **‘오늘 하루 보지 않기 | 닫기’** — 두 장 함께(예전처럼 오늘 하루 `dc_pop_until` · 이번 방문 `dc_pop_x`) · Esc 로도 닫혀요. 켜진 장이 하나면 화살표 · 장 번호 없이 한 장.
  - **마스터 › DOOGO CLASS › 전시 · 쿠폰 · 설정 › 스토어 팝업** (`/center/master/vod-display` · `admin.js vdPopCard` · React 같은 카드): 장마다 스위치 — ‘1장 · 2027 강사 공개 모집’(처음엔 켜짐 · `popup.rc`) · ‘2장 · 정식 런칭 티켓’(`popup.on`) · ‘1장 · 강사 공개 모집 마지막 날’(`popup.rcTo` · 비우면 끌 때까지) · 둘 다 끄면 안 떠요 · ‘팝업 미리보기’(`?pop=1`). 두잉고 팝업은 그대로.
- **2. 지원서 화면 `/vod/recruit`** (예전 `vod.js pageRecruit · rcSubmit` · React `ui/store/RecruitPage.jsx` · 화면 키 `vod-recruit`(공개) · 사이트맵):
  - 구글폼의 필수 질문 **8개** 그대로 — 성함 · 연락처(휴대전화번호) · 성별 및 나이(출생년도) · 강의하고자 하는 분야(주제) · 강의 경력 · 기존 강의 상세 페이지 · 링크(없으면 X) · 부업 최대 수익 · 최근 3개월 평균 수익 · 강의하고 싶은 이유 + **동의 2개**(개인정보 수집 · 이용 / 국외 이전 — 지원서 메일 전달). 모두 필수 · 빈 칸 · 잘못된 출생년도는 그 질문만 빨갛게 · 쓰던 내용은 이 탭에 잠깐 기억(보내면 지움).
  - 보내면 **우리 DB 에 먼저 저장** (`api/public.js recruitApply` — `inq:<id>` · `source: "recruit"` · 서버도 칸 · 길이 · 성별 · 출생년도(1930 ~ 올해-14) · 두 동의를 확인 · 줄바꿈은 두 줄까지 · 링크는 http 로 시작할 때만 링크로 · 같은 곳에서 여러 번이면 잠시 막힘(파트너스 지원과 같은 6번)).
  - 그다음 **회사 메일** — 두고그룹 홈페이지 문의와 같은 **FormSubmit 표 메일**(같은 받는 곳 별칭이라 화면 · 소스에 메일 주소가 없어요): 제목 ‘[두고클래스 2027 강사 공개 모집] 이름 · 분야’ · 질문 답 전부 · 동의 · 접수 번호 · 접수 페이지 · 접수 시각(KST) · **마스터 화면 링크**(`www.doogoclass.com/center/master/vod-recruit`). 운영에는 메일 서버 키가 없어서 두고그룹처럼 브라우저가 보내요. 성공은 FormSubmit 답의 `success` 가 `"true"` 일 때만. (**2026-12-30 바뀜**: 서버가 저장하자마자 먼저 보내고 못 보낼 때만 브라우저가 보내요 · 마스터 링크는 `…/center/master/partners?tab=rc` — 아래 ‘강사 공개 모집 지원서 → 회사 메일 · 강사 입점 문의’ 절)
  - **처음 한 번 확인 필요**: FormSubmit 은 새로 쓰는 사이트에서 처음 오는 메일에 ‘Activate Form’ 확인 메일을 보내요 — 회사 메일함에서 한 번 누르면 그다음부터 지원서 메일이 와요(두고그룹 문의에서 이미 확인했어도 사이트 주소가 달라 한 번 더 물을 수 있어요). 확인 전에 들어온 지원서도 **DB 에는 저장돼** 마스터 화면에서 보여요.
  - 메일이 안 가도(FormSubmit 이 막혀도) 접수는 돼요 · 허니팟 칸(사람에게 안 보이는 칸)이 채워지면 스팸 봇으로 보고 접수된 것처럼만(저장 · 메일 없음) · 국외 이전에 동의하지 않는 분을 위해 회사 이메일로 직접 보내는 길(메일 링크 — 주소는 사이트 정보에서 읽어요).
  - **마스터 › DOOGO CLASS › 두고 파트너스 지원**: 새 탭 **‘2027 공개 모집’** · 알약 ‘2027 강사 공개 모집’ · 이름 아래 분야 · 성별 · 출생년도 · 펼치면 ‘2027 강사 공개 모집 지원서’ 칸 전부 · 진행 단계(접수 → 열람 → 상담 → 계약)는 파트너스 지원과 같아요 (예전 화면 · React `ui/center/MasterInq.jsx`). (2026-12-30부터 마스터 › 두잉고 › 지원 › **강사 입점 문의**에도 같은 탭 — 아래 절)
- **3. 개인정보처리방침 5차 개정** (`legal.js` R5 — 예전 4차와 같은 방식): 강사 공개 모집 지원자(목적 · 항목 · 파기) · 지원서 메일 전달 위탁(FormSubmit · 미국) · 국외 이전(시기 · 방법 · 원하지 않으면 이메일로 직접) · 개정 이력. **공지 2026-12-29 · 시행 2027-01-05** 한국 시간 0시에 저절로 — 공지일 전엔 4차 글 그대로 · 공지일부터 ‘개정 안내’ + 지금 방침 + 개정 전문 · 시행일부터 새 방침만 (약관 · 환불정책은 그대로). 지원서 화면은 처음부터 수집 · 국외 이전 내용(받는 곳 · 항목 · 시기 · 방법 · 목적 · 기간)을 보여 주고 따로 동의를 받아요. **운영 배포가 12-29보다 늦어지면** 날짜 네 개(`R5_NOTICE_DATE · R5_NOTICE_FROM · R5_DATE · R5_FROM`)를 그날 · 7일 뒤로 옮겨요.
- **4. 첫 화면 배너**:
  - **정식 오픈 카운트다운** (가상 배너 — `vod.js cdBanner · heroBanners · cdSlide · cdTick` · React `HomePage.jsx CdSlide`): 첫 화면 배너 **맨 앞**에 ‘OPEN COUNTDOWN · 정식 오픈까지 · 12월 31일 (목) 0시 정식 오픈’ + 일 · 시간 · 분 · 초가 1초마다 줄어요. 오픈 시각 = 스토어 팝업 **‘런칭 날짜’(비우면 2026-12-31)의 0시(한국 시간)** — 0이 되면 그 자리에서 ‘GRAND OPEN · 두고클래스 정식 오픈했어요 · 새해, 두고클래스에서 함께 배워요’로 바뀌고, 오픈 14일 뒤(2027-01-14 0시)엔 저절로 빠져요. 마스터 › 스토어 팝업 카드의 ‘첫 화면 배너 · 정식 오픈 카운트다운’ 스위치로 끄고 켜요(`popup.cd`). 가상 배너라 마스터 배너 목록 · 순서는 그대로예요. 오픈을 1월 1일로 하려면 ‘런칭 날짜’만 2027-01-01 로 바꾸면 돼요.
  - **‘강사 모집’ 배너 → ‘2027 강사 공개 모집’**: 작은 글씨 TEACHER · 제목 ‘**2027**(크게) / 강사 공개 모집’ · 아래 빨간 알약 ‘지금 바로 지원하기’ · 누르면 지원서 화면(`#/vod/recruit`) · 3D 강사 모집 그림 그대로(`vod.js heroYear · heroTitle` · React 같은 규칙). 처음 데이터(`vb3`)도 같은 글이에요.
  - 운영은 **일회성 작업 `2026-12-29-recruit-2027-banner`** (`api/_lib/oneoff.js recruit2027Banner`) — 3D 강사 모집 배너 한 장의 문구 · 링크만 바꿔요(자리 · 색 · 켜고 끔 · 스티커 그대로 · 이미지 배너는 안 건드림 · 다시 돌리면 그대로 · 없으면 맨 뒤에 새로 · 꺼진 배너면 알려 줌). 운영 공개 데이터로 미리 돌려 보니 `vb3`(9장 중 7번째) 한 장만 바뀌어요. 예전 `#/vod/recruit`(파트너스로 보내던 주소)는 이제 지원서 화면이에요.
- **5. 결제 화면: 네이버페이 · 카카오페이 숨기기** (`vod.js PAY_SOON · payOpts` · React 결제 화면도 같은 함수): 아직 쓸 수 없는 두 결제수단은 예전 ‘준비 중’ 회색 칸도 없이 아예 안 보여요. **운영 결제수단 설정(TOSS_METHODS)은 그대로**예요 — 토스 연동이 끝나 `scripts/toss-pay-check.js` 로 열리는 걸 본 뒤 설정에 naver · kakao 를 넣으면 제자리(토스페이 다음)에 바로 보여요.
- **6. 검색 · 공유 문구** (탈잉 ‘바뀔 수 있어, 탈잉!’처럼 짧고 힘 있게 — 1위 · 최고 · 수익 보장 같은 말 없이): 제목 **‘해 보면 달라져, 두고클래스! | 실전 온라인 클래스’** · 설명 **‘실전 노하우 온라인 클래스, 직접 해 본 강사에게 배우고 오늘 바로 시작해요! VOD 강의 · 전자책 · LIVE 클래스를 두고클래스에서 만나 보세요.’** — `index.html`(title · description · og · twitter · JSON-LD) · `vod.js STORE_TITLE`(전체 메뉴 맨 위 문구도) · React `HomePage.jsx TITLE`. 네이버 · 구글 검색 결과에 바뀐 글이 보이기까지는 검색엔진이 다시 읽어 가는 데 며칠 ~ 몇 주 걸릴 수 있어요. Play 스토어 그래픽 이미지(예전 문구)는 이미 올린 파일이라 그대로예요.
- **테스트**: vod-test 1224개 통과 (새 묶음 — 슬라이드 팝업 · 수상 문구 없음 · 넘기기 · 마스터 스위치 · 카운트다운 시각 계산(12/29 → 1일 12시간 · 12/31 0시 = 0초 · 14일 뒤 빠짐 · 끄기 · 1/1로 바꾸기) · 2027 배너 · 일회성 작업(바뀜 · 다시 돌림 · 없을 때 · 꺼졌을 때 · 데이터 없음 · 작업 순서) · 지원서 서버(저장 · 막기 11가지 · 방문자에겐 안 보임 · 마스터는 칸까지) · 처리방침 5차(공지 전 · 공지 중 · 시행) · 주소 · 사이트맵 · 예전 강사 모집 주소 시험 2개는 새 규칙으로 고침).
- **e2e** (새로 만든 시험 DB — 일회성 작업까지 돌림 · Next.js 서버): 첫 실행 recruit 17/18 · react 43/47 · store 28/28 · routes 51/51 · pay 16/16 · center 21/21 (176개 통과 · 5개 실패). 실패 5개 = ① 마스터 지원서 탭을 React 화면으로 여는 시험에서 로그인이 화면 스위치 쿠키를 지워 버린 순서 문제(시험을 고침 — 로그인한 뒤에 스위치) ② React 카운트다운 배너에 예전 화면의 `data-i · data-cdat · data-cdday` 가 없어 두 화면 모양 비교 4개가 달랐음(React `CdSlide` 를 고침) + 1초마다 바뀌는 숫자는 모양 비교에서 빼요(`scripts/e2e/lib.js domShape`). 고친 뒤 recruit 18/18 · react 47/47 · store 28/28, 아래 CSS 두 줄을 고친 뒤에도 다시 recruit 18/18 · store 28/28 · react 47/47 (93개 통과 · 0개 실패) · vod-test 다시 1224개 통과.
- **로컬 화면 사진 20장** (확인 35/35 · 가짜 지원자 홍길동 · FormSubmit 은 가짜 응답이라 진짜 메일 안 감): 팝업 1장 · 2장(PC 예전 화면 · 휴대폰 React) · 카운트다운 오픈 전 · 오픈 뒤(시계를 12/31 0시 5초로 고정) · 2027 배너 · 지원서(위쪽 · 빈 칸으로 보내면 10칸 빨강 · 다 채움 · 접수 완료) · 마스터 팝업 카드 · 마스터 지원서 카드(예전 · React) · 결제 화면(퀵계좌이체 · 토스페이 · 카드/간편결제만 — 네이버페이 · 카카오페이 · ‘준비 중’ 없음). 사진을 보고 고친 것: PC 카운트다운 배너에서 크리스마스 트리 장식이 ‘초’ 칸 · OPEN 도장을 가려서 **카운트다운 배너에서만 트리를 빼요**(`vod.css .dc-xmas .vd-slide.vd-cdsl::after`) · 동의 칸 오류 글씨가 회색 규칙(`.pt-gf-agree p`)에 덮여 **빨강으로**(파트너스 지원 동의 칸도 같이 고쳐져요).
- **12-29 대표님 요청 — 국외 이전 동의 칸 간단히** (미리보기 사진에 동그라미): 안내 글 · 표를 화면에서 빼고 체크 문구를 **‘개인정보 공유에 동의합니다 (필수)’**로 · 빈 채로 보내면 ‘개인정보 공유에 동의해 주세요’. 받는 곳 · 항목 · 시기 · 방법 · 목적 · 기간 · 동의하지 않을 때 회사 메일로 직접 보내는 길은 동의 받을 때 알려야 하는 내용이라 지우지 않고 **‘자세히 보기’(처음엔 접힘 · 누르면 펼침)** 안에 넣었어요 (예전 화면 `pageRecruit` · React `RecruitPage.jsx` · `vod.css .rc-more` — 두 화면 같은 모양). 수집 · 이용 동의 칸 · 서버 확인(agreeX) · 접수 메일은 그대로. 시험: vod-test 1225개 통과(새 확인 1개) · e2e recruit 20/20(접힘 · 펼침 · 다시 접힘 · 체크 문구 · 회사 메일 길) · 로컬 사진 8장(PC 예전 화면 · 휴대폰 React — 접힘 · 펼침 · 오류 · 두 동의 칸 · 확인 14/14).
- **운영 배포 (2026-12-29 03:43 한국 시간 · 대표님 ‘운영 배포해줘’ · main `ceebe89` · READY · 1~6번 + 동의 칸 · README 2건 함께)**: 배포 전 백업(문서 418개) · 데이터 점검 표 B2~B6 모두 ‘맞음’ · 운영 DB **일회성 `2026-12-29-recruit-2027-banner` 완료 · 문서 1개** — `vb3` ‘내 노하우를 VOD 클래스로 팔아 보세요’ → ‘2027 강사 공개 모집’ · 링크 `#/vod/recruit` · 9장 중 7번째 그대로 · 빠진 기본값 바뀐 것 없음 · 결제수단 그대로(transfer · toss · card · vbank — 네이버페이 · 카카오페이는 화면에서 숨김 · 운영 `TOSS_METHODS` 안 바꿈). 로그인하지 않고 운영 확인: 첫 화면 제목 · 설명 · 공유 문구 새 글 · 화면 파일 `?v=ceebe899` · 공개 데이터 배너 9장 모두 켜짐 · `vb3` 2027 · 지원서 링크 · 스토어 팝업 ‘런칭 날짜’ · 장 스위치를 비워 둬서 기본값대로 — 팝업 2장(1장 2027 강사 공개 모집 · 2장 런칭 티켓) · 카운트다운 켜짐 · 오픈 **2026-12-31 0시** · 운영 `vod.css` 에 ‘자세히 보기’(`.rc-more`) 규칙 · 배포 뒤 서버 오류 0. **처리방침 5차 날짜는 그대로**(공지 12-29 · 시행 2027-01-05 — 배포가 공지일 당일이라 옮기지 않았어요). 운영에서 지원서를 실제로 보내 보지는 않았어요(운영엔 쓰지 않아요) — 첫 지원서가 들어올 때 FormSubmit ‘Activate Form’ 확인 메일을 한 번 눌러야 그다음부터 메일이 와요.

## 강사 공개 모집 지원서 → 회사 메일 · 마스터 ‘강사 입점 문의’에서 보기 (2026-12-30 · 대표님 요청)

- **요청**: 2027 강사 공개 모집 지원서가 들어올 때마다 그 지원서를 **회사 메일**로 보내고, 같은 DB 를 마스터 관리자 › **입점 메뉴(강사 입점 문의)**에서 언제든 보게.
- **서버가 먼저 보내요** (`api/_lib/rcmail.js` · `api/public.js recruitApply`): 지원서를 DB(`inq:<id>`)에 저장하자마자 서버가 두고그룹 문의와 같은 FormSubmit 받는 곳(같은 별칭 — 코드에 메일 주소 없음)으로 예전과 같은 표 메일 18칸(제목 ‘[두고클래스 2027 강사 공개 모집] 이름 · 분야’ · 질문 답 전부 · 두 동의 · 접수 번호 · 접수 페이지 · 접수 시각(KST) · 마스터 화면 링크)을 보내고, 결과를 지원서에 남겨요(`rcMail` — 보낸 시각 / 못 보낸 까닭). 예전처럼 브라우저에만 맡기면 지원자가 접수 직후 창을 닫거나 광고 차단 · 회사망이 FormSubmit 을 막을 때 메일이 빠질 수 있어서예요. 보내는 항목 · 받는 곳은 예전과 같아요(처리방침 5차의 ‘지원서 메일 전달 · FormSubmit · 미국’ 그대로 · 새 항목 없음).
  - 서버가 못 보내면(FormSubmit 이 서버 요청을 막음 · 8초 안에 답이 없음 · 오류) **지원자 화면이 예전처럼 한 번 더** 보내고 결과를 서버에 알려요(`rc-mailed` — 접수 15분 안 · 한 번만 · 서버가 이미 보냈거나 ‘Activate 전’이면 안 받아요). 서버가 ‘Activate 전’이라고 답하면 화면은 다시 보내지 않아요(같은 답이 와요).
  - 진짜 메일은 **운영(`VERCEL_ENV=production`)에서만** 서버가 보내요. 미리보기 · 로컬은 ‘메일 보내지 않는 환경’(off)이라 예전처럼 화면이 보내요. 시험은 `RC_FS_URL` 로 가짜 FormSubmit 에 보내요.
  - 메일의 접수 페이지 칸은 doogoclass.com 주소만 그대로 넣고 다른 주소면 `www.doogoclass.com/vod/recruit` 로 바꿔요. 지원서 문서에는 접수 페이지를 따로 저장하지 않아요.
- **메일의 ‘마스터 화면’ 링크** = `www.doogoclass.com/center/master/partners?tab=rc` — 누르면 마스터 › 두잉고 › 지원 › **강사 입점 문의**의 **‘2027 공개 모집’ 탭**이 열리고, 주소는 `/center/master/partners` 로 돌아가요(새로 고침해도 그 탭에 갇히지 않게).
- **강사 입점 문의 메뉴** (예전 화면 `admin.js pageMasterPartners` · React `ui/center/MasterInq.jsx`): 탭 ‘처리할 일 · 전체 · **2027 공개 모집** · 패밀리 소개 · 두고 파트너스’ — 공개 모집 지원서는 원래 ‘전체’에 섞여 있었는데 이제 탭으로 모아 봐요(두고 파트너스 지원 메뉴의 같은 탭도 그대로). 카드를 펼치면 지원서 칸 전부 + **‘접수 메일’ 줄**: 초록 ‘회사 메일로 보냄 · 시각’ · ‘회사 메일로 보냄 (지원자 화면에서) · 시각’ / 주황 ‘못 보냄 — 회사 메일함의 FormSubmit ‘Activate Form’ 메일에서 버튼을 한 번 눌러 주세요 (지원서는 여기 그대로 있어요)’ · ‘못 보냄 · 메일 서비스가 막음 · 지원자 화면에서도 못 보냄 — 지원서는 여기 그대로 있어요’ 등(`inqRcMailTx`). 상태 · 메모 · 엑셀 · VOD 강사로 등록은 그대로. 주소 `?tab=` 로 다른 탭도 열 수 있어요(`INQ_TABS`). 12-30 전에 들어온 지원서는 메일 기록이 없어서 ‘접수 메일’ 줄이 안 보여요.
- **CSS**: 제안서 메일 줄이 쓰던 `.a-inq-mail-ok`(초록) · `.a-inq-mail-no`(주황) 색 규칙이 없어서 넣었어요(`admin.css`) — 제안서 메일 줄도 같은 색이 돼요.
- **운영 배포 뒤 처음 한 번 확인**: FormSubmit 은 처음 오는 메일에 회사 메일함으로 ‘Activate Form’ 확인 메일을 보낼 수 있어요 — 한 번 누르면 그다음부터 와요. 그 전 지원서도 DB · 마스터 화면에는 그대로 있고 카드에 주황 안내가 보여요. 이 작업 환경에선 진짜 FormSubmit 에 닿지 못해(접속 막힘) 실제 메일이 오는지는 운영 배포 뒤 첫 지원서로 확인해야 해요 — 시험은 모두 가짜 FormSubmit 이에요.
- **테스트**: vod-test 1269개 통과(새 확인 7개 — 서버가 보냄 · ‘Activate 전’ · 막힘(HTML 403) · 메일 18칸 · 접수 페이지 바꿔 넣기 · `rc-mailed` 받기 · 안 받기 · 화면 뒤처리 순서 · rcmail.js 에 메일 주소 없음 · 두 메뉴의 탭 · ‘접수 메일’ 문구) · e2e recruit 26/26(React 화면: 서버가 보내면 화면은 다시 안 보냄 · 예전 화면: 서버가 막히면 화면이 보내고 서버에 알림 · 메일 링크로 연 강사 입점 문의 ‘2027 공개 모집’ 탭 · 카드 ‘접수 메일’ 줄 · 탭 오가기) · center 21/21 · onboard 34/34 · reactct 14/14 · reactpm 4/4 · 로컬 화면 사진 3장(가짜 지원자 · React PC 2장 · 휴대폰 1장 · 확인 9/9).
- **운영 배포 (2026-12-31 03:00 한국 시간 · 대표님 ‘배포해줘’ · main `4140d42` · READY · README 1건 함께)**: 일회성 작업 없음 · 운영 환경 변수 안 바꿈(결제수단 그대로). 로그인하지 않고 운영 확인: `admin.js` 에 ‘접수 메일’ 줄 · 탭 코드(`inqRcMailTx` · `INQ_TABS`) · `admin.css` 에 메일 줄 색 규칙 · `vod.js` 에 서버 메일 결과를 보고 화면이 다시 보낼지 정하는 코드와 새 마스터 링크 · 배포 뒤 서버 오류 0. 운영에서 지원서를 실제로 보내 보지는 않았어요(운영엔 쓰지 않아요) — 첫 지원서가 들어올 때 회사 메일함에 FormSubmit ‘Activate Form’ 확인 메일이 한 번 올 수 있어요.

## 새해 인사 배너 · 정식 오픈 배너 · 첫 화면 방향성 문구 · 부알남 ‘블로그 수익화 공식’ 오픈 (2027-01-01 · 대표님 요청)

- **요청 (운영 첫 화면 사진 · 새해 인사 분위기 참고 사진 · 유튜브 재생목록 사진 · 가격 예시 사진 + 방향성 문서 MD)**: ① ‘27년 1월 1일이야. 새해 인사 드려’ — 메인 배너 + ‘1월 1일 27년, 두고클래스가 오픈 되었다’ 배너 하나 더 ② 방향성 문서(‘세상의 모든 직업, 배움이 되다.’)에 맞게 수강생이 보는 첫 화면 ③ 부알남 강의 오픈 — 드라이브 상세 GIF 를 격차 상세처럼 깔끔하게 ④ 유튜브 일부 공개 21강을 차례대로 · 썸네일 영상은 대표 영상 `7NjnQiA4Buc` · 6개월 390,000원 / 12개월 490,000원 · 1:1 코칭권 150,000원 그대로 · 무료는 1강 · 2강까지만 · 나머지는 판매.
- **새해 인사 배너** (`vod.js nyBanner · nyInner · nySlide` · React `ui/store/HomePage.jsx NySlide` · `vod.css .vd-nysl · .vd-ny-*`): 한국 날짜 **1월 한 달** 첫 화면 배너 **맨 앞**(2월 1일부터 저절로 빠져요). 해 뜨는 하늘 · 산 · 구름 · 별은 SVG 그림(그림 파일 없음 · 참고 사진의 다른 회사 로고 · 그림은 쓰지 않음) · 글은 HTML 글자(검색 · 화면 읽기 프로그램이 읽어요): ‘HAPPY NEW YEAR · **2027** · 새해 복 많이 받으세요 · 지난 한 해 두고클래스와 함께해 주셔서 진심으로 감사합니다. 2027년에도 누군가의 경험이 당신의 새로운 시작이 되도록 곁에서 함께하겠습니다. · 두고클래스 구성원 일동 드림’ — 누르면 전체 클래스. PC · 태블릿(폭 640px 이상)은 ‘두고클래스 구성원 일동 드림’을 배너 맨 아래 가운데(해 아래 어두운 산 위)에 붙여요 — 처음 화면 사진에서 감사 두 줄 바로 밑에 두었더니 떠오르는 해와 겹쳐 안 보여 고쳤어요 · 휴대폰은 감사 두 줄 없이 ‘새해 복 많이 받으세요’ 바로 밑. 연도는 한국 날짜의 해(내년 1월엔 그 해 숫자) · 움직임 줄이기 설정이면 반짝임 없이. 마스터 › 스토어 팝업 › **‘첫 화면 배너 · 새해 인사’** 스위치(`popup.ny` · 처음 켜짐)로 꺼요.
- **정식 오픈 배너** (12-28 카운트다운 배너가 오픈 뒤 바뀌는 모양 · `vod.js cdBanner · cdSlide` · React `CdSlide`): 런칭 날짜 = 스토어 팝업 ‘런칭 날짜’(기본 **2027-01-01** — 예전 기본 12-31 에서 대표님 말씀대로 1월 1일로) 0시(한국 시간)가 지나면 그 자리에서 **‘GRAND OPEN · 2027.01.01 / 2027년 1월 1일, 두고클래스가 정식 오픈했어요 / 세상의 모든 직업, 배움이 되다. 지금 둘러보세요’** + 빨간 OPEN 도장 + 색종이(밝은 분홍 배너). 휴대폰에서 아래 줄이 한 줄에 안 들어가면 ‘세상의 모든 직업, 배움이 되다.’ / ‘지금 둘러보세요 →’ 로 나눠요(‘지금 둘러보세요 →’ 는 한 덩어리 `.vd-cd-more` — 처음엔 ‘지금’ 만 윗줄에 남고 화살표가 오른쪽에 따로 떠 있었어요). 새해 인사 배너 바로 다음 장 · 오픈 14일 뒤(1월 15일 0시) 저절로 빠져요. 팝업 런칭 티켓도 ‘1월 1일 (금) 정식 런칭합니다’ → 그날부터 ‘두고클래스가 정식 런칭했어요 · 새해에도 두고클래스에서 함께 배워요!’. 마스터 스위치 **‘첫 화면 배너 · 정식 오픈’**(`popup.cd`).
- **첫 화면 문구 — 방향성 문서 기준 (예전 화면 · React 같음)**:
  - **브랜드 줄 (새로 · 배너 위)**: ‘DOOGO CLASS / 세상의 모든 직업, **배움**이 되다. / 현직 전문가에게 배우는 온라인 클래스. 새로운 직업을 발견하고, 원하는 기술을 내 속도로 배워보세요.’ + ‘클래스 둘러보기’ · ‘강사진 보기’ 버튼 — 첫 화면의 제목(h1) (`vod.js BRAND · brandBand` · React `Brand` · `vod.css .vd-brand`).
  - **검색 칸**: ‘어떤 직업이나 기술이 궁금하세요?’ — 머리 검색 · 휴대폰 전체 메뉴 검색 모두. 전체 메뉴 맨 위 문구도 ‘세상의 모든 직업, 배움이 되다.’
  - **섹션 제목 기본값** (`RAIL_DEF`): 지금 시작할 수 있는 클래스(꼬리표 ‘추천’ — 확인된 판매 숫자 없이 ‘인기’라고 하지 않아요) · 관심 있는 분야를 찾아보세요 · 새로 열린 클래스 · 무료로 먼저 배워보기 · 배움이 이어지는 나만의 강의실 · 배우고 싶은 직업과 기술 · 강사진 설명 ‘현장에서 쌓은 경험을 나누는 전문가’.
  - **탭 제목 · 검색 · 공유 문구**: ‘두고클래스 DOOGO CLASS | 세상의 모든 직업, 배움이 되다’ (`index.html` title · description · og · twitter · JSON-LD 설명 · `vod.js STORE_TITLE · STORE_TAG · SITE_NAME` · React 화면 TITLE · 상세 제목은 `pagemeta.js` ‘○○ | 두고클래스 DOOGO CLASS’ · `manifest.webmanifest`). 네이버 · 구글 검색 결과에 바뀐 글이 보이기까지는 며칠 ~ 몇 주 걸릴 수 있어요.
  - **운영 저장값**: 운영 홈 섹션 12개는 제목을 따로 저장해 두지 않아 새 기본 문구가 바로 보여요. 저장된 배너 `vb1` 글만 일회성 **`2027-01-01-store-copy`** 가 예전 기본 글(‘돈 되는 노하우, 먼저 들어 보고 시작해요’) 그대로일 때 ‘배우고 싶은 직업, 먼저 들어 보고 시작해요’로 바꿔요 — 마스터가 고친 글 · 저장된 섹션 제목은 그대로 두고 결과에 적어요.
  - **이번에 안 바꾼 곳 (다음에)**: 회사 소개 화면 · 두고 파트너스 · 입점 지원 화면의 ‘돈 되는 노하우’ · ‘직접 해서 번’ 글, 마스터 ‘다루는 부업’ 칸 이름, 깨끗한 주소(SEO) 옮기기.
- **부알남 ‘부알남의 블로그 수익화 공식’** (v4 · 새 파일 `api/_lib/bualformula.js` · 일회성 **`2027-01-01-bual-formula`**):
  - **상세페이지**: 드라이브 파일 16장(GIF 15 · 사진 1)을 움직이는 WebP 로 바꿔 `assets/vod/bual/detail-01 ~ 16.webp`(폭 860 · 모두 합쳐 약 11MB — 가장 큰 1번 GIF 9.5MB 는 프레임 절반 · 품질 72 로 3.1MB) — **‘이미지만’(detailMode img)** 으로 가운데 860px 한 줄에 틈 없이 이어 붙여요(격차 상세처럼 · 커리큘럼 · 후기 · 강사 · FAQ 는 그대로 아래에). 이미지마다 width · height 를 적어 내려받기 전에도 자리를 잡고(화면이 덜컹이지 않아요) 1~2장만 바로 · 나머지는 화면에 다가오면 내려받아요(`vod.js dimgWH` — 예전 상세 이미지는 크기가 없어 그대로). **4번은 원본이 380px 폭**이라 PC 에선 흐릿할 수 있어요 — 860px 원본을 주시면 바꿔요.
  - **대표 영상**: `7NjnQiA4Buc` (상세 맨 위 · 썸네일 영상).
  - **가격**: 6개월 **390,000원**(정가 590,000원) · 12개월 **490,000원**(정가 790,000원) — 상세 큰 글씨는 12개월 ‘월 40,900원 · 38% · 총 490,000원 · 정가 790,000원’. **1:1 코칭권 150,000원 그대로**.
  - **수강권별 정가 (새로)**: 수강권마다 지운 줄 가격(정가)을 따로 정해요 — `plans[일수].list` · `shared/price.js plansOf`(화면 · 결제 서버 같은 규칙) · 마스터 › 클래스 편집 › 수강권 ‘정가’ 칸(예전 화면 `admin.js` · React `VdEditor`). 비우면 예전처럼 상품 정가 × 기간 배율(12개월 1.1)이고, 판매가보다 낮으면 판매가.
  - **커리큘럼**: 21강 ‘부알남의 블로그 수익화 공식 01강 ~ 21강’(재생목록 순서) · **무료 미리보기는 1강 · 2강만** — 나머지 19강은 산 사람만.
  - **영상 링크는 아직 비어 있어요**: 저장소가 공개라 유료 강의 일부 공개 링크를 코드에 넣지 않았어요 → **강사센터(부알남) 또는 마스터 › 클래스 편집 › 커리큘럼**에서 21개 링크를 붙여 넣어 주세요(12-26 ‘유튜브 일부 공개 링크로 쉽게’). 그 전에는 1강 · 2강 미리보기도 ‘영상을 준비하고 있어요’로 보여요. 강의 길이도 비어 있어요(재생목록 사진에 6개만 보여서).
  - **글**: 제목 · 부제 · 썸네일 글 · 훅 · 강사 소개 · 한마디 · FAQ 8개 — 11-30 기본 글 그대로일 때만 바꿔요(마스터가 고친 글은 그대로). 수익 보장 · 1위 · 수상 · 금액 같은 말 없음.
  - **일회성 작업 (배포 빌드가 운영 · 미리보기 DB 에)**: v4 가 부알남 클래스일 때만 — 가격 · 수강권 · 대표 영상은 언제나 맞추고 · 상세 이미지는 이미 넣은 이미지가 없을 때만 · 커리큘럼은 비었거나 예전 43강(영상 없음)일 때만 21강으로 · 결제 서버가 보는 가격표(`vcat`) v4 줄도 같이 맞춰요. 다시 돌아도 같아요.
- **운영 공개 데이터로 미리 돌려 봄 (쓰지 않음)**: v4 = 부알남 · 켜짐 · 예전 43강 · 영상 0 → 21강(미리보기 1 · 2강) · 상세 이미지 16장 · 가격 · 대표 영상 · 글 7칸 바꿈 · 홈 섹션 제목 저장값 없음 · `vb1` 예전 글 → 새 글.
- **테스트**: 서버 시험 `node scripts/vod-test.js` **1285개 통과 · 0개 실패**(새 확인: 새해 인사 배너 · 정식 오픈 배너 모양 · 첫 화면 문구 · 검색 칸 두 곳 · 탭 제목 · 부알남 일회성 작업 · 수강권별 정가 · 상세 이미지 크기) · 빌드 오류 0 · 경고 0. 브라우저 시험(e2e) 1차 store · react · routes · recruit · brand **160개 통과 · 5개 실패** → 4개는 시험이 아직 새 문구 · 1월 배너 순서를 몰라서(시험 고침), 1개는 **진짜 버그**(휴대폰 전체 메뉴 검색 칸이 예전 ‘어떤 부업을 배워 볼까요?’ 그대로 — 고침) → 2차 store 29/29 · react 47/47 · recruit 26/26(**102개 통과 · 0개 실패** · routes 51/51 · brand 12/12 는 1차에 통과) · 마지막 화면 손질 뒤 recruit 26/26 두 번 더. 일회성 두 개를 시험용 DB 복사본에 돌려 봄: `2027-01-01-bual-formula` 완료(글 7칸 · 가격 · 대표 영상 · 상세 16장 이미지만 · 43 → 21강 · 미리보기 1 · 2강 · 결제 가격표 v4 맞춤) · `2027-01-01-store-copy` 완료(`vb1` 예전 글 → 새 글 · 저장된 섹션 제목 없음). 로컬 화면 사진(React · 예전 화면 · PC 1280 · 태블릿 768 · 휴대폰 412) **26장 · 확인 23/23** — 1월엔 새해 인사 배너가 첫 장 · 정식 오픈 배너가 둘째 장 · 브랜드 줄 h1 · 탭 제목 · 새해 배너 글이 해와 안 겹침(PC · 태블릿 · 휴대폰) · v4 상세 이미지 16장(크기 적힘) · ‘월 40,900원 · 총 490,000원 · 정가 790,000원’ · 21강 중 미리보기 1강 · 2강만 · 화면 오류 없음. 화면 사진을 보고 고친 것 3가지: PC 새해 배너 서명이 해와 겹침 → 배너 맨 아래로 · 휴대폰 정식 오픈 배너 아래 줄(‘지금’ 만 윗줄 · 화살표 따로) → ‘지금 둘러보세요 →’ 한 덩어리 · PC 에서 ‘되다.’ 와 ‘지금’ 사이가 살짝 넓어진 것 → 보통 띄어쓰기만큼.
- **운영 배포 (2027-01-01 12:53 한국 시간 · 대표님 ‘배포해줘’ · main `31cbf32` · 12:55 READY)**: 일회성 두 개 완료 — `2027-01-01-bual-formula`(문서 2개 · 글 7칸 · 6개월 390,000원(정가 590,000원) / 12개월 490,000원(정가 790,000원) · 대표 영상 · 상세 16장 이미지만 · 43강 → 21강 · 미리보기 1 · 2강 · 결제 가격표 v4 맞춤) · `2027-01-01-store-copy`(문서 1개 · `vb1` ‘돈 되는 노하우,’ → ‘배우고 싶은 직업,’ · 저장된 섹션 제목 없음). 운영 공개 데이터: v4 켜짐(판매 중) · 21강 · 미리보기 2 · 영상 0(강사센터에서 넣기) · 상세 16장 · 대표 영상 있음. 운영 `vod.js` 새 코드(새해 인사 · 정식 오픈 · 방향성 문구 · 팝업 런칭 날 0시) 확인 · 결제수단 그대로(transfer · toss · card · vbank · 라이브 키 연결 확인) · 서버 오류 0(배포 뒤 1시간).

## 부알남 ‘블로그 수익화 공식’ 오늘 정식 오픈 — 오픈 아이콘 · 결제 · 메인 배너 (2027-01-01 · 대표님 요청)

- **요청**: ‘부알남 강의 오늘 정식 오픈했다고 · 아이콘 하나 만들어 주고 · 결제할 수 있게 · 결제 금액은 어제 세팅한 금액으로 · 메인 배너에 부알남 것 오늘 새롭게 오픈했다 배너까지’.
- **오픈 아이콘 (모든 클래스에 쓰는 규칙 · 예전 화면 · React 같음)** (`vod.js OPEN_DAYS · openTag · openOv · badgesOf` · React `ui/store/Card.jsx` · `vod.css .vd-ov-open · .vd-b-open`): 판매 중 클래스의 **오픈일**(마스터 › 클래스 편집 ‘오픈일’ 칸 — 오픈 예정 때 쓰던 칸 그대로) 기준 한국 날짜로 **오픈 당일 ‘오늘 오픈’ · 다음 날부터 13일 동안 ‘NEW OPEN’ · 14일째(이번엔 1월 15일)부터 저절로 사라져요**. 오픈일이 비었거나 · 앞날이거나 · 판매 중이 아니면(오픈 예정 · 숨김) 안 보여요.
  - **카드**: 썸네일 왼쪽 위 빨강 → 주황 알약 + 반짝이 그림 + 빛 한 줄 지나가기(움직임 줄이기 설정이면 빛 없이). 한 자리에 하나만 보여서 순서는 순위(BEST n) → 마감 → 품절 → **오픈** → 얼리버드 → 할인 D-day — 그래서 순위 줄(‘BEST n’) 카드엔 순위가 먼저 보여요.
  - **상세**: 배지 줄 맨 앞 ‘오늘 오픈’(그다음 NEW · 온라인).
  - **첫 화면 배너 별 스티커** (`vod.js slideOpen · openStk` · React `ui/store/HomePage.jsx` · `vod.css .vd-slide-open`): 그 클래스로 가는 **사진 배너**(배너의 연결 클래스가 그 클래스)에 ‘오늘 / 오픈!’ · ‘NEW / OPEN’ 별 — PC · 태블릿은 사진 오른쪽 위(얼굴 옆), **휴대폰(폭 640px 미만)은 사진 오른쪽 아래**. 3D 꾸밈 배너 · 별 문구가 따로 있는 배너 · 이미지 배너에는 안 붙여요(자리가 겹쳐요). 배너 글(‘새롭게 오픈했어요’)이 같은 뜻이라 화면 읽기 프로그램은 스티커를 읽지 않아요.
  - 마스터 ‘오픈일’ 칸 설명에 ‘판매 중이면 이 날부터 14일 동안 ‘오늘 오픈’ · ‘NEW OPEN’ 아이콘’을 적었어요(예전 `admin.js` · React `VdEditor`). 다른 강사 클래스도 오픈일만 넣으면 같은 아이콘이 붙어요.
- **결제 (어제 세팅한 금액 그대로)**: 6개월 **390,000원**(정가 590,000원) · 12개월 **490,000원**(정가 790,000원) · **1:1 코칭권 5회 +150,000원**. 결제 서버는 따로 저장한 가격표(`vcat`)를 보고 그 줄이 ‘판매 중’이어야 결제를 받아요 — 일회성 작업이 가격표 v4 줄을 클래스 값과 똑같이 맞춰요(마스터가 저장할 때와 같은 칸). **두잉고 강의실 · 1:1 코칭권 열림 칸(`dg`)과 ‘숨김’ 상태는 마스터 화면이 계산해 넣는 값이라 그대로 둬요**(`dg` 를 지우면 코칭권이 빠져요 — 시험 DB 에서 확인).
- **메인 배너 (저장된 배너 새로)**: ‘NEW · 부알남 / 블로그 수익화 공식, 새롭게 오픈했어요 / 개설부터 첫 수익까지 21강 · 1·2강 무료 →’ — 부알남 사진 · 짙은 초록 · 누르면 상세. 저장된 배너 맨 앞이라 **새해 인사 → 정식 오픈 → 부알남 오픈** 순서로 셋째 장. 기간 **1/1 ~ 1/31** — 마스터 › 첫 화면 배너에서 문구 · 기간 · 켜고 끔. 별 스티커는 코드가 1/14까지만 붙이고, 배너는 1/31까지 그대로.
- **일회성 작업 `2027-01-01-bual-open`** (배포 빌드가 운영 · 미리보기 DB 에 · `api/_lib/oneoff.js bualOpen`): v4 가 부알남 클래스이고 판매 중일 때만 — ① 오픈일이 비어 있으면 2027-01-01(운영 v4 는 비어 있어요 · 이미 있으면 그대로 두고 결과에 적어요) ② 가격표 v4 줄 맞춤(같으면 안 씀 · 다르면 바뀐 칸 이름만 결과에 · 줄이 없으면 새로 · 숨김이면 열지 않고 ‘결제 안 됨: 강사 스토어 노출이 꺼져 있어요’라고 적어요) ③ 배너 `vb-v4open` 맨 앞에(v4 로 가는 ‘오픈’ 배너가 이미 있으면 그대로). 다시 돌아도 같아요. 판매 중이 아니면 아무것도 안 바꾸고 결과에 적어요.
- **아직 대표님이 하실 것**: 21강 영상 링크가 비어 있어요(1강 · 2강 무료 미리보기도 ‘영상을 준비하고 있어요’) → 강사센터(부알남) 또는 마스터 › 클래스 편집 › 커리큘럼에 유튜브 일부 공개 링크를 붙여 넣어 주세요.
- **테스트**: 서버 시험 `node scripts/vod-test.js` **1293개 통과 · 0개 실패**(새 확인: 오픈 아이콘 날짜 규칙(1/1 오늘 · 1/2 · 1/14 NEW · 1/15 · 전날 없음 · 오픈 예정 · 숨김 · 빈 날짜 · ‘1월 1일’ 같은 글 · 시간 붙은 날짜) · 배너 스티커 HTML · 소스 · CSS · 마스터 설명 · 일회성 작업 경우 9가지(같은 줄 · 예전 줄 · 숨김 · 줄 없음 · 가격표 없음 · 이미 있는 오픈일 · 배너 · 이미지 배너 · 두 번 돌리기)) · 빌드 오류 0 · 경고 0. 처음엔 1개 실패 — 새 함수를 내보내는 줄에 끼운 자리가 ‘예전 카드 · React 카드가 같은 함수를 쓴다’는 기존 검사를 깨서 자리만 옮겼어요. 브라우저 시험(e2e) store 29/29 · react 47/47 · routes 51/51 · pay 16/16 · brand 12/12 · reactpm 4/4 (**159개 통과 · 0개 실패** — 별 스티커 자리를 옮긴 뒤 다시 빌드해서 한 번 더 돌린 결과).
- **로컬 화면 사진 21장 · 확인 21/21** (시험 DB 복사본에 일회성 3개(공식 → 첫 화면 문구 → 정식 오픈)를 차례로 돌린 뒤 · React · 예전 화면 · PC 1280 · 휴대폰 412 · 가짜 회원): 배너 셋째 장 · 별 스티커가 글과 안 겹침 · 누르면 상세 · 카드 ‘오늘 오픈’ · 상세 배지 · 수강권 가격 · 결제 화면 6개월 390,000원 · 12개월 490,000원 · 12개월 + 1:1 코칭권 640,000원(새 회원 가입 쿠폰 5,000원을 빼면 385,000 · 485,000 · 635,000원 · ‘N원 결제하기’ 버튼) · 시계를 1/5 로 돌리면 ‘NEW / OPEN’ · 1/15 엔 아이콘 · 스티커 없음(배너는 그대로) · 화면 오류 없음. **사진을 보고 고친 것**: 휴대폰에서 별 스티커를 사진 왼쪽 위에 두었더니 폭 320 ~ 430px 에서 ‘NEW · 부알남’ 글(320px 에선 제목까지)과 겹쳤어요 → 사진 오른쪽 아래로 옮기고 320 ~ 1440px 15가지 폭에서 재서 모두 글 · 얼굴과 안 겹침.
- **미리보기 (next `fc53210` · 14:05 READY)**: 시험용 DB 일회성 `2027-01-01-bual-open` 완료(문서 1개 · 오픈일 1/1 · 배너 9 → 10개 · 가격표 v4 이미 같음 · 코칭권 열림).
- **운영 배포 (2027-01-01 14:35 한국 시간 · 대표님 ‘배포해줘’ · main `fc53210` · 14:37 READY)**: 일회성 `2027-01-01-bual-open` 완료 — 문서 1개 · 오픈일 빈칸 → 2027-01-01 · 배너 `vb-v4open` 맨 앞(배너 9 → 10개 · 1/1 ~ 1/31) · 결제 가격표 v4 는 이미 같아서 안 씀(판매 중 · 180일 390,000원 · 365일 490,000원 · 두잉고 강의실 · 1:1 코칭권 열림). 운영 공개 데이터: v4 판매 중 · 오픈일 2027-01-01 · 6개월 390,000원(정가 590,000원) · 12개월 490,000원(정가 790,000원) · 21강 · 미리보기 2 · 영상 0(강사센터에서 넣기) · 배너 10개 중 첫째가 `vb-v4open`(켜짐) → 오늘(한국 1/1) ‘오늘 오픈’. 운영 `vod.js`(`OPEN_DAYS · openTag · slideOpen`) · `vod.css`(`.vd-slide-open` · 휴대폰 오른쪽 아래 · 반짝이) 새 코드 확인 · 결제수단 그대로(transfer · toss · card · vbank · 라이브 키 연결 확인) · 서버 오류 0(최근 1시간).

## 부알남 21강 영상 한 번에 넣기 · 짧은 링크 doogoclass.com/s/… (2027-01-01 · 대표님 요청)

- **요청**: ‘부알남 강의 1강부터 21강까지 유튜브 재생목록 링크를 강사센터(부알남)나 마스터 › 클래스 편집 › 커리큘럼에 붙여 넣어 줘 · 최종 부알남 URL 링크를 주고 링크를 축소해서 줄 수 있게 · 온드미디어 RS 할 때 축소 URL 을 만들 수 있는 기능 · 다른 사람들이 그 강의를 다른 사람들에게 URL 축소할 수 있게’.
- **21강 영상 링크는 코드로 넣지 않았어요 — 대표님이 아래 ‘재생목록으로 한 번에’로 한 번 붙여 넣기**: ① 이 작업 컴퓨터는 유튜브에 못 나가서 재생목록 안의 영상 주소를 읽을 수 없어요 ② 운영 사이트에 마스터 · 강사 · 체험 계정으로 로그인하지 않아요 ③ 이 저장소는 공개라, 유료 강의의 일부 공개 영상 주소 · 재생목록 ID 를 코드나 일회성 작업에 넣으면 누구나 볼 수 있어요. 그리고 받은 재생목록 링크는 목록 ID 가 13자리예요(직접 만든 재생목록은 보통 34자리) — 잘린 것 같아요 → 유튜브 재생목록 › 공유 › 복사로 다시 복사해 주세요.
- **재생목록 링크로 한 번에 불러오기** (예전 `admin.js vlbPlaylist · ytListByPlayer · ytListByServer` · 규칙 `db.js vidBulk.listId` · 서버 `api/public.js ytlist` · `admin.css .vlb-pl`): ‘영상 링크 한꺼번에 넣기’ 창 맨 위에 재생목록 칸 — **강사센터 › VOD 강의 · 수업 자료**와 **마스터 › 클래스 편집 › 커리큘럼**의 같은 창(예전 화면 · React 같음). 재생목록 링크를 붙여 넣고 ‘불러오기’(또는 Enter) → 영상 링크를 **재생목록 순서대로** 아래 칸에 한 줄씩 채우고 미리 보기(몇 강에 들어가는지) → **‘영상 21개 넣기’를 눌러야 저장**돼요(불러오기만으로는 안 바뀌어요). 넣는 방법(영상이 빈 강의만 · 처음부터 모두 바꾸기)은 예전 그대로.
  - 읽는 길: ① 대표님 브라우저에서 유튜브 공식 플레이어(IFrame Player API · youtube-nocookie)로 **목록만** 읽어요 — 영상은 재생하지 않고, API 키 · 저장되는 것 없음 · 숨은 플레이어는 바로 치워요 ② 못 읽으면(막힌 네트워크 · 15초) 서버가 재생목록 페이지를 한 번 읽어 봐요 — 강사 · 코치 · 마스터만 · IP 마다 15분에 30번(`YOUTUBE_API_KEY` 가 있으면 공식 API 먼저 · 지금은 없어요).
  - 잘린 것 같은 링크(`PL…` 인데 18 · 34자리가 아님): 그래도 읽어 보고, 읽히면 ‘영상 수가 맞는지 꼭 확인해 주세요’ · 못 읽으면 ‘링크가 잘린 것 같아요 — 재생목록 › 공유 › 복사’. 재생목록이 없는 영상 링크 · 자동 믹스 · 나중에 볼 동영상 · 좋아요 목록은 까닭을 알려 줘요. 비공개 재생목록 · 비공개 영상은 못 읽어요(공개 · 일부 공개만 — 일부 공개 영상도 재생목록에 넣어 두면 읽혀요).
- **짧은 링크 `doogoclass.com/s/<코드>`** (새 파일: 규칙 `api/_lib/shortlink.js` · 만들기 `api/short.js`(`pages/api/short.js`) · 이동 `app/s/[code]/route.js` · 로컬 서버 `scripts/dev-server.js` 도 같게):
  - 누르면 그 클래스 주소로 넘겨요 — 302 · 캐시 안 함 · 검색에 안 올림. 들어올 때 붙어 온 값(`utm_source` 같은 것)은 가는 곳에 더해요(가는 곳에 이미 있는 `rs` 는 그대로). 없는 코드 · 지운 별칭 · 서버 오류는 스토어 첫 화면.
  - 가는 곳은 **이 사이트 안 주소만**(`/` 로 시작 · `//` · 역빗금 · `/s/` · `/api/` · `/..//남의사이트` 같은 꼼수는 안 돼요) — 남의 사이트로 넘기는 데 못 써요. 넘길 때도 **상대 주소**(`Location: /vod/p/v4`)라 지금 연 주소(www · 미리보기 · 로컬) 그대로 열려요.
  - **자동 코드**: 가는 곳으로 늘 같은 6자리(헷갈리는 0 · 1 · l · o 를 뺀 32글자 · 겹치면 한 자리씩 늘림) — 같은 클래스 · 같은 RS 코드면 누가 몇 번 만들어도 **같은 짧은 링크**(문서가 쌓이지 않아요).
  - **누른 수 · 마지막으로 누른 때**: 사람이 누른 것만(카카오톡 · 네이버 · 라인 앱 안 브라우저는 세요 · 링크 미리보기 · 검색 로봇 · 명령줄 도구 · 헤드리스 브라우저 · HEAD 요청은 안 세요). **같은 곳(접속 주소)에서 같은 짧은 링크를 1분 안에 다시 누르면 한 번만** 세요 — 새로고침 · 두 번 누르기 · 한 곳에서 몰아 누르기가 누른 수와 DB 쓰기를 늘리지 않게(서버 한 대 안에서만 기억 · 최대 5000곳 · `shortlink.js fresh · ipOf` · 접속 주소는 Vercel 이 넣어 주는 `x-forwarded-for` 첫 칸). 응답을 먼저 보내고 센 수는 뒤에 저장해요(넘어가는 게 늦어지지 않게).
  - 저장: 서버 문서 `sl:<코드>` — 서버만 읽고 써요(화면 동기화 · 부트스트랩으로 안 나가요 · `access.js` 가 모르는 접두사).
  - 보이는 주소: 운영은 `https://doogoclass.com/s/<코드>`(짧게 · www 로 넘어가도 경로 그대로) · 미리보기 · 로컬은 그 주소.
- **누구나 — 클래스 상세 › 공유 창 ‘짧은 링크’** (예전 `vod.js shareShortRow · shareShort` · React `ui/store/ProductPage.jsx ShareModal`): 공유 창 맨 아래 ‘짧은 링크 만들기’ → 만들어 복사 · 칸에 보여요(다시 누르면 서버에 안 묻고 복사만). 스토어에 보이는 클래스만(판매 중 · 오픈 예정 · 숨긴 강사 클래스 빼고) · IP 마다 15분에 **새** 링크 120개까지(이미 있는 링크는 세지 않아요).
- **온드미디어 RS — 홍보 링크마다 ‘짧은 링크’** (예전 `admin.js mdShort · mdLinkRow · mdAccRow` · React `ui/center/MasterMedia.jsx`): **온드미디어 센터 › 홍보 링크**(채널 계정)와 **마스터 › 온드미디어 RS › 채널 성과 · 홍보 링크**(클래스별 보기) 줄마다 ‘짧은 링크’ 버튼 → `/s/<코드>` 를 만들어 복사 · 줄 아래에 보여요. 짧은 링크로 들어와도 가는 곳에 `?rs=<코드>` 가 그대로 붙어 **RS 가 그대로 쌓여요**. 사용 중인 계정의 RS 코드만(멈춘 계정 · 없는 코드는 안 돼요) · 종이책은 RS 대상이 아니라 안 돼요.
- **마스터 › 짧은 링크** (새 메뉴 · 두고클래스 › 온드미디어 RS 묶음 맨 아래 · 주소 `/center/master/vod-short` · 예전 `admin.js pageMasterShort` · React 는 같은 HTML 을 틀 안에(`Center.jsx`)): 모든 짧은 링크(별칭 · 온드미디어 · 클래스 공유) · 누른 수 합계 · 종류 탭 · 찾기(코드 · 주소 · 메모) · 복사 · 가는 곳 열기. **별칭 만들기**: 이름(소문자 · 숫자 · `-` 2 ~ 30자 · 대문자는 소문자로 · `api` · `admin` · `vod` 같은 사이트 주소 말은 안 돼요) + 클래스 고르기(또는 사이트 안 주소) + 메모 → 저장하면 복사. 별칭만 **고치기**(가는 곳 · 메모만 · 누른 수 그대로) · **지우기**(확인 창) — 자동 링크(공유 · 온드미디어)는 이미 퍼졌을 수 있어 고치기 · 지우기 버튼이 없어요.
- **부알남 짧은 링크 — 일회성 작업 `2027-01-01-bual-short`** (배포 빌드가 운영 · 미리보기 DB 에 · `api/_lib/oneoff.js bualShort`): v4 가 부알남 클래스일 때만 별칭 **`bual` → `/vod/p/v4`** 를 만들어요(메모 ‘부알남 블로그 수익화 공식 상세 페이지’). 이미 있으면 그대로 두고 결과에 적어요. v4 가 숨김이면 만들되 ‘판매 중으로 바꾸면 이 링크로 바로 열려요’라고 적어요. 다시 돌아도 같아요.
  - **최종 부알남 주소**: `https://www.doogoclass.com/vod/p/v4` · **짧은 링크**: `https://doogoclass.com/s/bual` (운영 배포 뒤부터 · 마스터 › 짧은 링크에서 가는 곳을 바꿔도 이 링크는 그대로).
- **테스트**: vod-test 1315/0(짧은 링크 규칙 · 누른 수 1분 안전장치 · 재생목록 규칙 · 상세 이미지 무손실) · 빌드 통과 · e2e 처음 `short` 7/15(Next 가 넘길 주소를 `localhost` 로 만들어 시험 주소와 달랐어요 → 넘길 때 상대 주소로 고침) → 15/15 · 관련 9묶음 216/0(routes 51 · store 29 · react 47 · reactct 14 · reactpm 4 · center 21 · logins 27 · ytlist 8 · short 15) · 안전장치 · 새 상세 이미지 넣은 뒤 short 15/15(같은 곳에서 다시 누름은 안 셈) · routes 51/51 · store 29/29 · react 47/47.
- **운영 배포** (2027-01-01 · main `70eab48` · Vercel 빌드 READY(약 85초) · 대표님 ‘운영 배포해줘’ · 배포 전 백업 문서 423개): 일회성 작업 `2027-01-01-bual-short` 완료(문서 1개 · `bual` 새로 만듦 → `/vod/p/v4`) · 새 주소 `/s/[code]` · `/api/short` 올라감 · 결제수단 그대로(transfer · toss · card · vbank) · 운영 화면 파일에 새 코드(공유 창 짧은 링크 · 재생목록 불러오기 · 마스터 › 짧은 링크) · 상세 이미지 5번이 무손실(VP8L)로 나감 · 서버 오류 0. 운영 `/s/bual` 은 누른 수가 올라가서 열어 보지 않았어요(대표님이 한 번 눌러 보시면 돼요).

## 부알남 상세 이미지 — 구글 드라이브 원본 화질 그대로 (2027-01-01 · 대표님 요청)

- **요청**: ‘부알남 상세페이지 중간 화질이 안 좋다 — 상세페이지 화질은 무조건 처음 구글 드라이브에 준 좋은 화질로’(사진 2장: 3번 맨 아래 ‘그 10만 원이 연 매출 25억 사업의 뿌리가 됐습니다’ · 4번 맨 위 ‘월 10만 원, 그 이후 지금은 얼마나 팔고 있을까요?’).
- **원인**: ① 처음 넣을 때 용량을 줄이려 **손실 압축(WebP 화질 80%)** 으로 바꿔 글자 테두리 · 노란 글씨가 조금씩 뭉개졌어요 ② 1번은 장면도 절반(108 → 54)으로 줄였어요 ③ **4번은 드라이브 원본 파일 자체가 가로 380px**(다른 장은 860px) — 넓은 화면에 펼치면 2배 넘게 늘어나 흐려요.
- **고침**: 16장 모두 드라이브 원본(GIF 15장 · JPG 1장 · 바이트 크기 드라이브와 같음)에서 **무손실 WebP** 로 다시 만들었어요 — 원본과 **픽셀 · 장면 · 장면 시간까지 똑같아요**(장면마다 그림을 비교 16/16 · `sharp` lossless · effort 6). 합계 28.6MB(전 11.0MB · 드라이브 원본 39.5MB) · 가장 큰 1번 8.3MB · 2번 4.9MB · 8번 4.9MB. 상세 이미지는 위 두 장만 바로 내려받고 나머지는 화면 가까이 올 때 내려받아요(그대로).
- **4번**: 원본 자체가 작아서 바꿔도 거의 같아요. AI 로 키우는 방법은 그림 속 **판매 금액 숫자가 바뀔 위험**이 있어 쓰지 않아요 → 디자이너님께 4번을 다른 장처럼 **가로 860px** 로 다시 저장해 달라고 하면(세로가 길어 한 장이 안 되면 위 · 아래 두 장) 같은 방법으로 바꿔요. 세로가 정확히 4096px 라 GIF 저장 도구가 세로 한도에 맞춰 가로까지 줄인 것 같아요.
- **운영 데이터**: 파일 주소 · 가로 · 세로가 그대로라 일회성 작업이 없어요 — 배포하면 바로 바뀌어요(정적 파일은 Vercel 기본 `max-age=0` · 매번 새로 확인).
- **시험**: vod-test 상세 이미지 검사를 ‘한 장 3.5MB 아래’ → ‘모든 그림 조각이 무손실(VP8L · 손실 조각 VP8 · ALPH 가 하나라도 있으면 실패) · 13번(사진) 빼고 움직임 그대로 · 한 장 10MB 아래’로 바꿨어요(`bualformula.js` 설명도).

## 부알남 커리큘럼 4개 파트 · 강 길이 ‘6분 48초’ · 1강 · 2강 미리보기 영상 · 첫 화면 브랜드 줄 자리 (2027-01-01 · 대표님 요청)

- **요청**: ① ‘1강 / 2강 / 3강’ 대신 신대표 클래스처럼 Part 1 · ‘1-1 / 1-2’로 나누고, 긴 강 제목 21개는 알맞게 줄여 줘 · 탈잉처럼 몇 분 몇 초까지 ② 유튜브 영상 — 1강 · 2강 미리보기를 붙이고, 나머지 21강까지 넣을 수 있게 ③ 첫 화면 ‘세상의 모든 직업, 배움이 되다’ 줄을 ‘배우고 싶은 직업과 기술’과 ‘강사진’ 사이로.
- **파트** (`api/_lib/bualformula.js PARTS` · 영상 속 슬라이드 ‘PART 01~04’ 그대로): Part 1. 블로그 수익화의 기초(1~4강) · Part 2. 돈이 되는 키워드(5~8강) · Part 3. 상위노출 글쓰기(9~18강) · Part 4. 발행 이후와 첫 수익(19~21강). ‘1-1.’ · ‘3-3.’ 번호는 화면이 자리로 붙여요(제목에는 번호를 넣지 않아요).
- **줄인 제목 21개** (`TITLES`): 뜻은 그대로, 한 줄에 들어가게 — 예: ‘블로그 수익화의 첫걸음과 학습 순서’ → ‘수익화 첫걸음과 학습 순서’ · ‘고객이 거절하기 어려운 제안 만들기’ → ‘거절하기 어려운 제안 만들기’. 마스터가 이미 고친 제목은 그대로(처음 자동 제목 ‘N강’ · 빈 제목만 바꿔요).
- **강 길이 분 · 초** (예전 `vod.js lLenKo · partLen · fullSec · totalMin` · `db.js vdur.fmtKo` · React `ui/store/ProductPage.jsx` · 강사센터 `ui/center/InsMore.jsx`): 강 줄 · 미리보기 창 목록은 ‘6분 48초’, 미리보기 카드 썸네일은 ‘6:48’. **파트 합계 · 전체 길이는 그 안의 모든 강 길이를 알 때만** 보여요 — 지금은 Part 1 ‘4개 · 26분 31초’ · Part 2 ‘4개 · 49분 20초’, Part 3 · 4 는 ‘10개’ · ‘3개’만(11~21강 길이를 모르는데 아는 것만 더하면 실제보다 짧아 보여서). 영상 링크가 붙으면 유튜브 플레이어가 실제 길이를 읽어 저절로 채우고(`vdur.fill`) 그때 합계도 나와요.
- **1~10강 길이**: 대표님이 보내 준 재생목록 화면의 길이(6:48 · 7:21 · 5:54 · 6:28 · 11:23 · 18:00 · 4:58 · 14:59 · 7:54 · 6:58)를 먼저 넣어 두고, 영상이 붙어 실제 길이를 읽으면 그 값으로 바꿔요.
- **1강 · 2강 미리보기 영상**: 누구나 보는 공개 미리보기라 영상 ID 두 개만 코드에 넣었어요(`PREVIEW_IDS` · 저장은 `https://youtu.be/<ID>` 모양). **재생목록 ID · `list=` · `index=` 는 어디에도 넣지 않아요** — 넣으면 잠긴 3~21강 목록까지 드러나요. 상세 ‘무료 미리보기 2개’ 카드 · 강 줄 ‘미리보기’ · 미리보기 창(youtube-nocookie · 1강 ↔ 2강 바꾸기 · ‘나머지 19개 강의는 수강신청 후 볼 수 있어요’).
- **3~21강 넣는 법** (코드로 넣지 않아요 — 일부 공개 영상이라 공개 저장소에 ID 를 두지 않아요): 강사센터(부알남) 또는 마스터 › 클래스 편집 › 커리큘럼 › ‘영상 링크 한꺼번에 넣기’ → 재생목록 링크 한 번(또는 영상 링크 여러 줄) → 기본 ‘영상이 빈 강의만 차례로 채우기’ 그대로 → ‘영상 19개 넣기’. **재생목록을 통째로(1~21번째) 붙여 넣어도 돼요** — 이미 넣은 영상 링크(1강 · 2강 미리보기)는 건너뛰고 3번째 영상부터 1-3강에 차례로 들어가요(`db.js vidBulk.plan`: 고치기 전에는 1·2강을 빈 강에서 빼기만 해서 1-3강에 1번째 영상이 들어가 두 칸씩 밀리고, 마스터 화면에선 남는 2개가 새 강의로 붙었어요 · 안내 ‘이미 넣은 영상 2개는 건너뛰어요’ · ‘모두 바꾸기’는 예전 그대로) · 제목은 줄인 제목 그대로(빈 제목만 채움) · 미리 넣어 둔 길이는 실제 길이를 읽을 때까지 그대로(`admin.js` 한꺼번에 넣기 `put`: 영상이 있던 강을 바꿀 때만 길이를 지워 다시 읽어요).
- **보안 — 잠긴 강의 영상 키** (`api/_lib/vodaccess.js lockedProduct`): 사지 않은 사람에게 가는 데이터에서 잠긴 강의는 영상 주소를 비우는데, 길이 확인용 키(`durKey` · 영상 ID 가 들어 있음)가 남아 있었어요 → 같이 빼요(길이 숫자 `durSec` 만 남김). 로컬 확인: 로그인 안 한 `/api/bootstrap` 에서 영상 · 키가 있는 강은 1강 · 2강뿐.
- **일회성 작업 `2027-01-01-bual-parts`** (`api/_lib/oneoff.js bualParts` · 배포 빌드가 운영 · 미리보기 DB 에): v4 가 부알남 클래스이고 커리큘럼이 `v4f-01 ~ 21` 21강 그대로일 때만 4개 파트로 다시 묶어요 — 강 id · 영상 · 자료 · 미리보기 표시는 그대로 옮기고, 제목(자동 · 빈 것만) · 1강 · 2강 영상(비어 있을 때만) · 1~10강 길이(모를 때만)를 넣어요. 이미 4개 파트 · 다른 강사 · 마스터가 강을 바꾼 커리큘럼이면 손대지 않고 까닭만 결과에 적어요. `meta` 문서 하나만 써요.
- **첫 화면 브랜드 줄 자리** (예전 `vod.js homeBlocks · brandBand` · React `ui/store/HomePage.jsx` · `vod.css .vd-brand-mid`): ‘DOOGO CLASS / 세상의 모든 직업, 배움이 되다. / 클래스 둘러보기 · 강사진 보기’ 줄을 머리 바로 밑에서 **‘배우고 싶은 직업과 기술’(찜 칩 칸) 바로 아래 · ‘강사진’ 바로 위**로. 찜 칩 칸이 꺼져 있거나 비면 강사진 바로 위 · 둘 다 없으면 맨 끝 — 마스터가 섹션 순서를 바꿔도 찜 칩 칸을 따라가요. 문구 · 버튼 · h1(화면에 하나) 그대로 · 위 여백 80px(휴대폰 56px).
- **운영 제목 미리 확인**: 운영 공개 데이터의 v4 21강 제목이 모두 처음 넣은 자동 제목(‘부알남의 블로그 수익화 공식 NN강’ · `AUTO_TITLE`)과 같아서(21/21), 배포하면 일회성 작업이 21개 모두 줄인 제목으로 바꿔요.
- **시험**: vod-test 1369/0(파트 · 제목 · 길이 규칙 · 일회성 작업 여러 경우 · 잠긴 강 키 · 한꺼번에 넣기 · 재생목록 21개 통째로 = 1·2강 건너뛰고 3강부터) · e2e ytlist 8/8 · center 21/21 · reactct 14/14 · 로컬 브라우저 확인 6/6(마스터 › v4 › 재생목록 21개 = 미리보기 2 + 가짜 19 → 1-3 ← 3번째 … 4-3 ← 21번째 · 새 강의 없음 · 페이지 오류 없음) · 빌드 통과 · e2e store 8-4(21강 = Part 1~4 · 1-1 번호 · ‘6분 48초’ · 합계는 다 알 때만 · 1강 · 2강만 미리보기 · 6개월 390,000원 · 12개월 490,000원) · 8-5(브랜드 줄 자리 · PC · 휴대폰 × 예전 · React) · 로컬 화면 확인 25/25 · 사진 8장(로컬은 유튜브에 못 나가서 썸네일 · 영상 자리는 회색 자리 표시).
- **운영 배포 결과 (main f54ac5f · 2027-01-01 대표님 승인)**: Vercel 빌드 READY 약 86초 · 배포 전 백업(문서 424개) · 일회성 작업 `2027-01-01-bual-parts` 완료(문서 1개). 운영 공개 데이터 전 · 뒤 비교: 파트 1개(‘부알남의 블로그 수익화 공식 · 21강’) → 4개(4 · 4 · 10 · 3강) · 강 id `v4f-01 ~ 21` 순서 그대로 · 자동 제목 21 → 줄인 제목 21 · 영상 붙은 강 0 → 2(1강 · 2강) · 길이 아는 강 0 → 10(1~10강 · 넣은 값 그대로) · 길이 확인 키도 1강 · 2강만 · 미리보기 표시 1강 · 2강 그대로 · `list=` · 재생목록 값 0 · 상품 18개 · 배너 9개 그대로. 운영 `db.js` · `admin.js` 가 로컬과 글자까지 같음 · 스토어 화면 새 표시(브랜드 줄 자리 · 분초 길이 · `vod.css .vd-brand-mid`) 확인 · 결제수단 그대로 · 서버 오류 0. 남은 일: 대표님이 3~21강 영상 링크 붙여 넣기(재생목록 링크는 다시 복사 — 받은 링크는 잘린 듯).

## 테스트 계정 — 결제 없이 모든 강의 보기 (2027-01-01 · 대표님 요청)

- **요청**: 운영 확인용 수강생 계정(카카오 로그인) 하나를 **모든 강의를 들을 수 있는 테스트 계정**으로 — 부알남 클래스가 정확하게 올라갔는지, 다른 강의들도 이 계정으로 모니터링.
- **켜는 법 (마스터만)**: 마스터 › 회원 · CRM › 회원 DB(개인정보 보기) › 회원 검색 › 회원 상세 › **‘테스트 계정 켜기’** → 확인 창 ‘테스트 계정으로 바꿀까요?’ → 바로 열려요. 끌 때는 같은 자리 **‘테스트 계정 끄기’**(일반 회원으로 되돌리기 — 실제로 산 강의만 남아요). 회원 상세 제목 옆 ‘테스트 계정’ · 회원 DB 목록 · CRM 목록 · 수강생 목록에 ‘테스트’ 표시 (예전 `admin.js` · React `ui/center/MasterCrm.jsx · MasterDc.jsx`).
- **저장**: 회원 문서 `vm:<회원 ID>.tester = { at, by }`(켠 시각 · 켠 마스터) · 끄면 칸을 지워요. 회원 본인에게 가는 문서(공개 데이터 `vodaccess.js selfOut` · 로그인 응답 `api/_lib/vod.js pub`)에는 **켠 시각만** 보내요 — 켠 직원 이름은 마스터 화면에만. 회원이 스스로 켜거나 끌 수 없어요(회원이 고칠 수 있는 칸은 정해져 있어요 · 가입 때 넣어도 버려요) · 탈퇴하면 같이 지워져요. 일회성 작업 없어요.
- **열리는 강의** (`shared/price.js testerOn · testerCan` · 서버 `api/_lib/vodaccess.js identity · testerPids`): **VOD 강의 · 전자책** 중 결제 가격표(vcat) 기준 **판매 중 · 오픈 예정**. 종이책(배송) · LIVE · 오프라인(입장 링크 · 자리) · 숨긴 강의 · **스토어에서 숨긴 강사의 강의**(가격표도 숨김)는 그대로 잠겨요. 이용 기간 제한은 없고, 끄면 바로 잠겨요. 화면도 서버가 잠근 강의(`locked`)는 테스트로 열지 않아요(서버와 같은 목록).
- **주문을 만들지 않아요**: 매출 · 정산 · 수강생 수 · 판매 수 · 얼리버드 남은 자리에 안 잡혀요. 테스트로 연 강의에는 **후기 · 다짐을 남길 수 없고**(서버가 저장하지 않아요) **1:1 코칭권 · TEA TIME 도 살 수 없어요**. 두잉고 강의실(들어가면 수강생 계정이 생겨 강사님 수강생 목록에 보여요)은 들어가지 않고 **스토어 강의 화면**(`#/vod/learn/<강의>`)에서 봐요 — 영상 · 자료 · 진도율은 그대로. 실제로 산 강의는 테스트 계정이어도 원래대로(후기 · 코칭권 · 두잉고 그대로).
- **수강생 화면** (예전 `vod.js` · React `ui/store/MyTabs.jsx · MyTabs2.jsx · ProductPage.jsx · LearnPage.jsx · CheckoutPage.jsx`): 마이페이지 ‘테스트로 열린 강의 N’ · ‘테스트로 열린 전자책 N’ + 안내 문구(오픈 예정은 뒤로) · 상세 오른쪽 ‘테스트 계정 · 결제 없이 열린 강의’ + 진도율 · 강의 화면 위 ‘테스트 계정으로 보는 중이에요 · 주문 · 매출 · 수강생 수에는 잡히지 않아요’ · 코칭권 결제 화면으로 가면 ‘테스트 계정으로 연 강의는 1:1 코칭권 · TEA TIME을 살 수 없어요.’
- **시험**: vod-test 1377/0(가격 규칙 · 서버 권한 · 공개 데이터 잠김/열림 · 가격표에서 숨긴 강의는 잠김 · 후기 · 다짐 저장 안 됨 · 두잉고 막기 · 회원이 스스로 못 켬 · 마스터 켜고 끄기 · 화면 코드) · e2e tester 16/16(예전 화면 · React: 마스터 켜기 · 목록 ‘테스트’ 표시 · 마이페이지 개수 = 서버가 연 강의 수 · 상세 · 강의 화면 영상 · 코칭권 막기 · 끄면 다시 잠김 · 다시 켜면 열림 · 주문 · 후기 0개) · 기존 e2e 173/0(store · react · reactct · center · pay · logins · report) · 빌드 통과.
- **운영 배포 결과 (main e77e4f9 · 2027-01-01 대표님 승인)**: Vercel 빌드 READY 약 80초 · 배포 전 백업(문서 424개) · 새로 할 일회성 작업 없음 · 빠진 기본값 채우기 ‘바뀐 것 없음’. 운영 `admin.js` · 스토어 화면 파일에 새 코드(테스트 계정 켜기 버튼 · 확인 창 · ‘테스트로 열린 강의 · 전자책’ · 서버 잠금 따르기) 로컬과 같은 개수 · 결제수단 그대로(퀵계좌이체 · 토스페이 · 카드 · 무통장 입금) · 배포 뒤 서버 오류 0. 켜기는 대표님이 마스터 화면에서 직접(운영 데이터는 코드로 바꾸지 않았어요).

## 리브랜딩 P0 — 2차 점검 지시서 반영 (2027-01-01 · 미리보기까지 · 운영 배포는 보고 뒤)

- **요청**: 2027 리브랜딩 마스터플랜 + 라이브 사이트 2차 점검 지시서의 P0(먼저 할 일). 회원 · 로그인 · 결제 · 강의 시청 · 정산 · 두잉고 · 관리자 화면 · 상품 ID 는 그대로 두었어요. 12개 분야 확장 · 직업 탐색 · 헤더 메뉴는 P1(따로 계획).
- **페이지별 검색 제목 · 설명 · 대표 주소** (공용 규칙 `shared/seo.js` → 예전 `vod.js` · React 화면 13개 `VOD().applyMeta` · 서버 `api/_lib/pagemeta.js storePage`): 홈 ‘두고클래스 DOOGO CLASS | 세상의 모든 직업, 배움이 되다’ · 전체 ‘전체 온라인 클래스 | 두고클래스’ · 분야 ‘{분야} 온라인 강의·클래스 | 두고클래스’ · 상세 ‘{클래스} | {강사} | 두고클래스’ · 강사 ‘{강사} — {분야} 전문가 | 두고클래스’ · 파트너스 ‘현직 전문가·강사 입점 지원 | 두고클래스’ · 소개 ‘두고클래스 소개 | 세상의 모든 직업, 배움이 되다’. 대표 주소(canonical)가 모두 홈을 가리키던 것을 각 주소로(`/vod/legal/<탭>` 은 `/<탭>`).
- **검색 제외 (noindex)**: 개인 화면(마이페이지 · 결제 · 강의실 · 로그인 · 강사센터 — `next.config.js` X-Robots-Tag 도) · 목록 키(오픈 예정 · BEST · 새로 열린 · 무료 · 강사별) · 검색 · 판매 중 클래스가 없는 분야 · 숨긴 상품 · 숨긴 강사(대표 주소 없이).
- **없는 주소**: 없는 클래스 · 분야 · 강사 주소는 **HTTP 404** + 검색 제외 + ‘페이지를 찾을 수 없어요’(두고클래스 홈 · 전체 클래스 보기 · React `ui/store/NotFoundPage.jsx`). React 시험 모드(기본 꺼짐)는 상태 200 + 검색 제외 + 같은 안내 화면. `/아무-주소`(스토어 밖)는 아직 홈 — 보고에 적었어요.
- **사이트맵**: 분야 `/vod/c/<분야>`(판매 중 클래스가 있는 분야만) · 강사 `/vod/teachers/<강사>` 추가 · 검색 제외 주소는 넣지 않아요. 검색 로봇용 본문(강사진 목록)의 강사 순서 = 화면 강사진 순서(문대표 → 첫 화면 강사진에서 고른 순서 → 나머지 — React 화면은 이 본문을 숨긴 채 화면 앞에 두어요).
- **소개 · 파트너스 · 지원서 문구**: 소개는 점검 지시서 권장 문구(숫자가 0이면 숨김 · 화면 예시 그림은 중립 문구). 파트너스는 ‘당신의 경험을, 세상의 배움으로.’ · 버튼 ‘강사 · 클래스 입점 지원하기’ · 모집 분야 13개 + 재테크(새 3D 분야 그림 6개 `assets/vod/cat/`) · ‘강의 경험이 없는 현직자도 신청할 수 있어요 · 승인 · 제작 조건은 개별 검토’. 지원서는 제목 · 안내 · 예시 글만 — **칸 이름 · 선택지 값 · 필수 · 동의 문구 · 접수 · 메일 · 계약 · 정산 · 서버 검사는 그대로**. 수입 · 개설 · 가격 약속 없음.
- **지난 날짜 ‘오픈 예정’** (`vod.js fmtOpen` — React 도 같은 함수): 오픈 예정일이 지났는데 아직 ‘오픈 예정’이면 지난 날짜 대신 **‘오픈 준비 중’**(한국 날짜 기준). 상태는 바꾸지 않고 **판매도 자동으로 시작하지 않아요** — 운영자가 마스터에서 상태 · 날짜를 확인해 바꿔요. ‘새로 열린 클래스’는 판매 중인 클래스만(확인).
- **관심 분야 칩**: 문구를 ‘찜이 많은 분야부터 **강사님을 먼저 찾아요**’로(클래스를 열어 준다는 약속 · ‘열리면 알려 드려요’ 빼기 — 예전 화면 · React `HomePage.jsx · MyTabs.jsx` 같게). 기본 칩 맨 앞에 직업 · 기술 9개(헤어커트 · 네일 · 피부미용 · 카메라 연기 · 보컬 · 요리 · 바리스타 · 목공 · 영상 촬영). 저장된 칩 목록은 **일회성 작업 `2027-01-01-topics-jobs`**: 맨 앞에 없는 것만 넣고 기존 칩 순서 · 찜 수 그대로 · 90개 한도를 넘으면 그대로 · 저장된 목록이 없으면 그대로(새 기본 칩). 마스터 › ‘첫 화면 부업 칩’에서 순서 · 숨김을 바꿀 수 있어요(마스터 화면은 안 건드림).
- **시험**: vod-test 1401/0 · e2e 1차 262/1(강사진 순서 1개 — 검색 로봇용 본문 순서를 화면과 맞춰 고침) · 다시 돌린 결과는 커밋 기록에.
- **대표님 결정 남은 것**: 공유 이미지(예전 문구) 새로 만들기 · ‘전자책’ → ‘전자책 · 도서’ · 관심 분야 칸을 배너 바로 아래로 · `/vod/recruit` 모집 문구 · 12개 분야 · 직업 탐색 · 헤더 메뉴(P1) · 화면 안 `#/` 링크를 진짜 주소로(P0-e, 다음 단계).
- **운영 배포 결과 (2027-01-02 · 리브랜딩 2 · 얼리버드 두 단계와 함께 main d2a0358)**: 일회성 `2027-01-01-topics-jobs` 완료(문서 1개 · 관심 칩 36 → 45개 · 맨 앞 직업 · 기술 9개 · 기존 칩 · 찜 수 그대로) · 운영 사이트맵 200(주소 45개 · 판매 중 분야 3개 · 강사 페이지 포함) · 배포 뒤 서버 오류 0.

## 계정 동그라미에 카카오 프로필 사진 (2026-12-29 · 대표님 요청)

- **요청**: ‘내 계정’ 창 사진에 동그라미 — 이름 첫 글자 대신 **카톡 프로필 사진**이 보이게.
- **보이는 곳 (예전 화면 · React 같은 모양)**: PC 머리 칩 · ‘내 계정’ 창 위 · 휴대폰 전체 메뉴 위 내 정보 · 마이페이지 프로필 — 예전 화면 `vod.js avHtml · avPic`, React `ui/store/Shell.jsx MeAv`(Shell 3곳 · `MyPage.jsx`), `vod.css .vd-me-av > img · .vd-me-av.pic`. 사진이 없거나 · 카카오 기본 사진(`is_default_image`)이거나 · 사진 주소가 깨지면(그 자리에서) **이름 첫 글자 그대로**. 카카오 연결이 없는 회원(이메일만)도 첫 글자.
- **받는 것 · 때**: 카카오 로그인 · 가입 · 이메일 회원에 카카오 연결 · 다시 로그인할 때 카카오가 준 **작은 사진(110×110) 주소만** 회원 정보에 저장(`kakaoPic`) — 사진 파일은 우리 서버에 받지 않아요. 카카오 사진 서버(https · kakaocdn.net · kakao.com · kakao.co.kr) 주소 · 500자까지만(`api/_lib/kakao.js picUrl` — http 는 https 로 · 따옴표 · `javascript:` · 비슷한 도메인 · 아이디 붙은 주소는 버림 · 화면도 같은 규칙으로 한 번 더 확인). 카카오 쪽 동의를 거두면(카카오가 사진을 안 주면) 다음 카카오 로그인 때 지워요.
- **개인정보처리방침 5차에 포함 · 시행일부터만**: 수집 항목 ‘(선택) 프로필 사진(내 계정 화면 표시용 · 마이페이지 ‘사진 빼기’나 카카오 연결 끊기로 바로 지움)’ · 개정 사유 · 2번 줄 · 개정 이력(`legal.js` R5 — 공지 2026-12-29 · 시행 2027-01-05 그대로). 서버는 **시행일(한국 날짜) 전에는 사진을 받지 않아요**(`kakao.js KPHOTO_FROM = "2027-01-05"` · 화면 설정 `vod-config` 의 `kpic` — 꺼져 있으면 ‘카카오 프로필 사진’ 줄도 안 보여요). **운영 배포가 12-29(한국 시간)보다 늦어지면** 사진 항목이 공지 7일을 채우도록 `KPHOTO_FROM` 을 배포일 + 7일로 옮겨요(5차의 다른 항목은 이미 12-29에 공지돼 날짜 그대로). `KAKAO_PIC_FROM` 환경 변수는 시험용이에요(운영엔 넣지 않아요).
- **이미 가입한 회원 — ‘사진 불러오기’** (마이페이지 › 회원 정보 수정 › 카카오 카드 아래 **‘카카오 프로필 사진’ 줄** · 예전 `vod.js kkPicRow · kakaoPic` · React `MyTabs2.jsx KkPic`): 노란 ‘사진 불러오기’ → `api/vod-auth?action=kakao&pic=1` → 카카오에서 같은 계정 확인 → 카카오가 ‘동의하면 줄 수 있어요’(`profile_image_needs_agreement`)라고 할 때만 **한 번 더** ‘프로필 사진’ 동의 화면(`scope=profile_image`) → 돌아오면 ‘카카오 프로필 사진을 불러왔어요’. 동의 화면에서 취소(`picdeny`) · 사진이 없음(`nopic`) · 지금 계정에 연결된 카카오가 아님(`picother` — 로그인 계정은 그대로)이면 알맞은 안내. 동의항목을 처음부터 보내지 않는 까닭: 카카오 콘솔에 설정하지 않은 동의항목을 보내면 카카오 로그인 자체가 실패해요(KOE205) — 그래서 카카오가 물어볼 수 있다고 답할 때만 · `profile_image` 하나만 보내요(`kakao.js authorizeUrl`).
- **‘사진 빼기’**: 사진이 보이면 같은 줄에 ‘사진 빼기’ → 바로 지우고 다음 카카오 로그인 때도 다시 받지 않아요(`kakaoPicOff` · `POST /api/vod-auth?action=kakao-pic-off` · 체험 계정은 못 바꿈). ‘사진 불러오기’를 다시 누르면 다시 받아요. **지우는 때**: 사진 빼기 · 카카오 연결 끊기(회원 화면) · 카카오 쪽 연결 끊기 알림(웹훅) · 회원 탈퇴(회원 정보를 통째로 바꿔요).
- **대표님 할 일 (카카오 디벨로퍼스)**: 내 애플리케이션 › 카카오 로그인 › **동의항목 › ‘프로필 사진’(profile_image) = ‘선택 동의’** · 동의 목적 예: ‘두고클래스 내 계정 화면에 프로필 사진 표시’. 아래 ‘카카오 1초 가입’의 2026-10-31 기록엔 ‘프로필 사진’이 **필수**로 적혀 있어요 — 처리방침엔 선택 항목으로 적었으니 **선택 동의로 바꿔 주세요**(이미 동의한 회원은 동의가 그대로 남아 1월 5일부터 다음 카카오 로그인 · ‘사진 불러오기’ 때 사진이 들어와요). 항목이 꺼져 있어도 로그인은 그대로 되고 사진만 안 보여요.
- **사진을 보고 고친 것**: 예전 화면에서 회원 정보 수정을 바로 열면(새로 고침) 화면 설정(`kpic`)이 화면보다 늦게 와서 사진 줄이 빠졌어요 → 설정이 오면 카카오 카드 아래에 줄만 끼워요(`vod.js kpicReflow` · 적던 칸 그대로).
- **테스트**: vod-test 1255개 통과 (새 확인 30개 — 시행일 전날 · 당일 · http → https · 큰 사진만 있을 때 · 기본 사진 · 다른 사이트 · 빈 값 · 이상한 주소 4가지 · 추가 동의 · 동의항목 허용 목록 · 가입 때 저장 · 사진 빼기 뒤 다시 로그인해도 빈칸 · 사진 불러오기(동의항목 없이 시작 → 추가 동의 필요하면 `profile_image` 로 한 번 더 → 불러옴 · 두 번째도 안 주면 nopic · 취소 picdeny · 다른 카카오 picother 세션 그대로) · 시행일 전엔 버튼 · 저장 없음 · 로그아웃 상태 · 이메일 회원 연결 · 연결 끊기 · 웹훅 — 사진 줄 고친 뒤 다시 돌려도 1255개) · e2e react 47/47 · logins 27/27 · store 28/28 · idle 16/16 (118개 통과 · 두 화면 모양 비교 포함).
- **로컬 화면 사진 25장** (확인 52/52 · 가짜 회원 3명 · 가짜 사진(그림 파일) · 진짜 카카오로는 가지 않음): PC 예전 · React, 휴대폰 예전 · React — 머리 칩 · 내 계정 창 · 전체 메뉴 · 마이페이지 프로필 · 사진 줄(사진 빼기 → 첫 글자 + 사진 불러오기) · 깨진 사진 주소 → 첫 글자 · 사진 없는 카카오 회원 → ‘사진 불러오기’ → 서버가 카카오 동의 화면 주소로 보냄(동의항목 없이).
- **운영 배포 (2026-12-29 09:03 한국 시간 · 대표님 ‘카톡 프사만 진행해줘’ · main `18f1a2c` · READY)**: 이 기능과 바로 앞 README 커밋만 올렸어요 — **얼리버드(next `5c2de1f`)는 빼고**(운영 화면 파일에 얼리버드 코드 없음 확인). 배포가 12-29(한국 시간)라 `KPHOTO_FROM` 2027-01-05 그대로(공지 7일 — 12-29 → 1-5). 운영 화면 설정 `kpic` 꺼짐(1월 5일부터 저절로 켜짐) · 화면 파일 `?v=18f1a2c9` · 운영 `vod.js` 에 사진 코드(`avPic` · `kkPicRow` · `kpicReflow` · `kakaoPicOff`) · `legal.js` 5차에 프로필 사진 항목 · 결제수단 그대로(transfer · toss · card · vbank) · 빌드 API 12개 · 일회성 작업 없음 · 서버 오류 0. 남은 것: 대표님 카카오 동의항목 ‘프로필 사진’ 선택 동의.

## 리브랜딩 2: 공유 이미지 · 스토어 그래픽 · 첫 화면(랜딩) — ‘세상의 모든 직업, 배움이 되다’ (2027-01-02 · 대표님 요청)

- **요청 (2027-01-02 대표님)**: ‘리브랜딩은 SEO 이미지랑 앱 아이콘, 그 외 MD 파일 준 것처럼 부업의 강의보다는 **세상의 모든 직업, 배움이 되다**라는 기업의 핵심 포인트를 갖고 만들어 주고, 두고클래스 랜딩페이지도 지금 있는 기업 방향성으로 변경해야 돼.’ 랜딩페이지 = doogoclass.com 첫 화면(스토어 홈 `/vod`).
- **공유 이미지 (OG 1200×630 · `scripts/og-image.js` doogoclass · `assets/home/og-doogoclass.jpg` 82KB)**: 왼쪽 큰 글 ‘세상의 모든 직업, / 배움이 되다.’ + ‘현직 전문가에게 배우는 온라인 클래스’ · 오른쪽 직업 3D 아이콘 9개(뷰티 · 연기 · 음악 · 요리 · 공예 · 디자인 · AI · 비즈니스 · 마케팅 — `assets/vod/cat/*.webp` 에 이미 있던 그림) · 공식 로고. 돈 · 동전 그림 · ‘부업’ 낱말 없음. 주소 끝 버전을 `?v=20270102` 로 올려 카카오 · 페이스북이 예전 그림을 붙잡지 않게 했어요(`index.html` og:image · og:image:secure_url · twitter:image · `nextlib/og-vod.js OG_DEFAULT` · 시험 두 곳). 이미 공유된 링크의 미리보기는 카카오 · 페이스북 캐시가 비워질 때까지 예전 그림이 보일 수 있어요(카카오 ‘공유 디버거’에서 초기화).
- **Play 스토어 그래픽 이미지 1024×500** (`mobile/store/play/feature.html` → `node make.js feature` → `feature-1024x500.png`): 같은 문구 · 아이콘 5개. **Play Console 에는 대표님이 새 파일을 올려 주셔야 해요**(스토어 등록정보 › 그래픽 이미지). 스크린샷 문구(`shots.json` 01 홈 · 04 분야 · 05 강사)도 새 방향으로 바꿨어요 — 휴대폰 스크린샷(`phone/*.png`)은 운영 배포 뒤 새 첫 화면으로 다시 찍어요.
- **앱 아이콘 · 시작 화면**: 공식 로고 그대로예요. 방향성 문서도 ‘로고 · 심볼은 그대로’이고, 48px 안팎의 작은 아이콘에 문구를 넣으면 읽히지 않아서요(문구는 그래픽 이미지 · 스크린샷 · 공유 이미지에).
- **첫 화면 브랜드 배너** (예전 `vod.js brandBanner · brandInner · brandSlide` · React `ui/store/HomePage.jsx BrandSlide`(같은 HTML `VOD.brandInner`) · `vod.css .vd-bdsl · .vd-bd-*`): 어두운 배경 + 빨간 빛 · 왼쪽 ‘DOOGO CLASS · 세상의 모든 직업, **배움**이 되다. · 현직 전문가에게 배우는 온라인 클래스 · 클래스 둘러보기 →’(글은 HTML · `BRAND` 같은 글) · 오른쪽 빨간 원 위 직업 3D 아이콘 9개(3 × 3 · 켜질 때 하나씩 톡). 누르면 전체 클래스. 자리 = **새해 인사(1월) → 정식 오픈(오픈 14일) → 브랜드 → 마스터 배너**(`heroBanners`) — 두 기간 배너가 끝나면 맨 앞. 휴대폰은 아이콘을 오른쪽 위로 작게 · 글은 아래 왼쪽. 크리스마스 트리 장식은 빼고 · ‘움직임 줄이기’ 설정이면 움직이지 않아요. **마스터 › 스토어 팝업 ‘첫 화면 배너 · 브랜드’ 스위치**(`popup.brand` · 처음엔 켜짐 · 예전 `admin.js vdPopCard · vda-pop-brand` — React 마스터도 같은 카드). 일회성 작업 없음 — 운영 마스터 배너 목록은 그대로예요.
- **첫 화면 ‘강사 참여’ 칸** (새 섹션 `k: "join"` · 강사진 바로 뒤 · 예전 `vod.js joinBand · JOIN` · React `HomePage.jsx Join` · `vod.css .vd-join*`): 방향성 문서 §5.3 ‘**당신의 경험이 누군가의 새로운 시작이 됩니다.**’ + ‘현장에서 쌓은 기술과 경험을 클래스로 나눠 보세요. 강의 경험이 없는 현직자도 지원할 수 있어요.’ · 버튼 **‘강사 지원하기’**(2027 공개 모집 지원서 `#/vod/recruit`) · **‘두고 파트너스 알아보기’**(`#/vod/partners`) · 3D 마이크 · 카메라(강사 모집 배너와 같은 그림). 수입 · 보장 약속 없음. 마스터 › 홈 첫 화면에서는 **고정 섹션**(켜기 · 순서 · 이름표 · 제목만 · 버튼은 그대로 · ‘처음 규칙으로’ 없음 · 예전 `admin.js hmEditor` · React `MasterStore.jsx`). 운영에 저장된 섹션 목록(12개)에는 없어서 저절로 **맨 뒤(강사진 다음)**에 붙어요 — 일회성 작업 없음.
- **시험**: vod-test 1417개 통과 · 0개 실패 (브랜드 배너 규칙 · 자리(1/1 · 1/14 · 2월 · 마스터가 끄면 없음) · 아이콘 파일 9개 · 예전 = React · 스위치 · 강사 참여 칸 글 · 버튼 주소 · 강사진 뒤 · 고정 섹션 · 그림 파일 · 부업 · 수입 문구 없음 · 11/23 일회성 작업 시험은 나중에 생긴 ‘join’을 비교에서 빼요 · 강사 참여 제목 흰 글자 규칙).
- **로컬 화면 확인 (시험 DB · 예전 화면 · React · PC 1280 · 휴대폰 390)**: 31개 모두 맞음 — 브랜드 배너 글 · 아이콘 9개 다 뜸 · 글과 아이콘 안 겹침 · 트리 장식 없음 · 순서(새해 → 정식 오픈 → 브랜드 → 마스터 배너) · 강사 참여 칸 제목 · 버튼 둘 · 강사진 바로 뒤 · 가로 넘침 없음 · ‘강사 지원하기’ → 지원서 화면 · 마스터 스위치 끄면 빠지고 켜면 돌아옴 · 홈 첫 화면 고정 섹션(예전 · React). 확인하다 찾은 것 하나를 고쳤어요: 강사 참여 제목은 글자가 하나씩 나타나는 효과를 쓰는데, 다 나타난 뒤 기본 글자색(짙은 회색)이라 검정 카드에서 ‘당신의 경험이’ · ‘이 됩니다.’가 거의 안 보였어요 → 흰 글자 · 포인트는 빨강(`vod.css .vd.mo .vd-join [data-eg]…`).
- **운영에 미치는 것**: 코드 · 그림만 — 운영 데이터 변경 · 일회성 작업 없음. 배포하면 첫 화면에 브랜드 배너 · 강사 참여 칸이 바로 보여요(끄려면 마스터 › 스토어 팝업 스위치 · 홈 첫 화면 섹션 끄기). 운영 배포 전 대표님 확인 필요.
- **운영 배포 결과 (2027-01-02 · 대표님 ‘배포해줘’ · main d2a0358 · 아래 절과 함께)**: READY(약 85초) · 운영 `vod.js` · `vod.css` · `admin.js` 새 코드 표시 개수가 로컬 빌드와 모두 같음(브랜드 배너 · 강사 참여 칸 · 흰 글자 규칙 · 마스터 스위치) · 공유 이미지 `og-doogoclass.jpg?v=20270102` 200 · 파일 크기 로컬과 같음 · 운영 홈 섹션 목록(12개)에 ‘join’이 없어 강사진 뒤에 저절로 붙음 · 일회성 `2027-01-01-topics-jobs`도 이번에 처음 돌아 관심 칩 36 → 45개(맨 앞 직업 · 기술 9개) · 결제수단 그대로(계좌이체 · 토스페이 · 카드 · 가상계좌) · 배포 뒤 서버 오류 0. 카카오톡은 예전에 공유된 링크의 사진을 한동안 기억해요(새로 보내는 링크부터 새 사진).

## 얼리버드 두 단계 · 수강권 실제 가격(6개월 · 12개월 + 월 금액) · 강사 카드 거르기 · 마스터 꽉 찬 화면 · ‘편집’ (2027-01-02 · 대표님 요청)

- **요청 (2027-01-02 대표님)**: ① ‘슈퍼얼리버드 / 얼리버드 2가지만’ · 관리자에서 강사를 누르면 그 강사의 클래스가 아래에 ② 관리자 화면 왼쪽 · 오른쪽이 잘리지 않게 꽉 찬 화면(다른 메뉴도) ③ ‘셋팅’ 대신 ‘편집’ · 메뉴 ‘VOD 강의 관리’ ④ 6개월 · 12개월 두 상품이니 ‘6개월 얼마 / 12개월 얼마’ 진짜 가격 + 월 기준 가격(패스트캠퍼스 목록 · 상세처럼) · ‘83,000원 · 50,000원’ 같은 혜택 금액 대신 ‘슈퍼얼리버드 — 6개월 수강권 / 12개월 수강권 · 가격 / 월 금액’ 모양.
- **가격 규칙** (`shared/price.js` — 화면 · 서버 같은 함수): **6개월 수강권 = 이 강의 정가(줄긋기) · 판매가**(할인 마감일 없음) · **12개월 수강권 = 따로 적은 정가 · 판매가**(`plans[365].price · list` — 판매가를 비우면 6개월 × 1.1 · 천 원 단위). 월 금액 = 판매가 ÷ 개월 수(100원 단위 올림 `perMonth`).
- **얼리버드 두 단계** (`TIERS` = 슈퍼 얼리버드 → 얼리버드 · `TIER_OLD` = 예전 하이퍼): 예전 ‘하이퍼 얼리버드’ 칸은 단계로 읽지 않아요(예전 주문 기록의 키로만 세요). 단계마다 **6개월 가격(`price`) + VOD 12개월 가격(`pp[365]`)을 그대로** 적어요(12개월을 비우면 6개월과 같은 비율). 서버 결제 금액(`api/_lib/vodprice.js` · `api/_lib/vod.js quote`)도 적은 값 그대로 · 순서가 어긋난 단계(슈퍼 얼리버드가 얼리버드보다 같거나 비싸거나 · 12개월 가격이 같거나 비싸거나 · 같은 날이나 더 늦게 끝나거나)는 빼요.
- **스토어 카드**(예전 `vod.js cardInfo` · React `Card.jsx` 같은 값): 6개월 수강권 **실제 가격을 크게** + 정가 줄긋기 · ‘6개월 수강권 · 월 OO원’. **상세 위 가격**(`headPrice · hpHtml` · React `PcHead`): 고른 수강권(처음엔 **12개월 ‘추천’**)의 ‘% · 월 OO원’ + ‘12개월 수강권 OO원을 12개월로 나눈 금액’ + 정가(줄긋기) · 할인 금액 · 실제로 내는 금액(슈퍼 얼리버드가 · 판매가) — 수강권을 바꾸면 같이 바뀌어요. **얼리버드 상자**(`tierView · tierBox` · React `TierBox`): ‘최대 혜택 · 줄어드는 혜택’ 대신 단계마다 ‘6개월 수강권 OO원 · 월 OO원 / 12개월 수강권 OO원 · 월 OO원’ · 무이자 · 할부 · 혜택 · 최대 낱말 없음(시험으로 확인). 글은 패스트캠퍼스에서 베끼지 않았어요(모양만 참고).
- **마스터 › 클래스 편집 2번** (예전 `admin.js vdPassFields · vdPassVals · vdPassLive · vdSync` · React `ui/center/VdEditor.jsx PassFields` · 같은 칸 이름 `pl-180 · pl-365`): 위 ‘정가 · 할인가’ 칸 대신 **‘수강권 가격’ 표**(수강권 · 정가(줄긋기 · 선택) · 판매가 · 월 금액 · 12개월 ‘추천’) — 적는 대로 월 금액 · 빈칸 안내(‘비우면 429,000원’)가 바뀌어요. 그 아래 ‘얼리버드 단계’ 두 줄(단계마다 6개월 · 12개월 가격 · 마지막 날 · 선착순 수량 · 다른 곳 판매 수). 저장 확인: 정가가 판매가보다 작으면 · 수강권을 모두 끄면 · 12개월 단계 가격이 12개월 판매가보다 같거나 비싸면 · 앞 단계가 더 비싸면 막아요. **고친 점**: 12개월 단계 가격을 같은 비율로 다시 계산한 값이 아니라 **적은 값 그대로** 견줘요(예전엔 맞는 값도 잘못 막을 수 있었어요). 예전 ‘할인 마감일’이 남은 강의는 ‘저장하면 없어진다’ · 예전 하이퍼 값이 남은 강의는 ‘저장하면 빠진다’ 안내.
- **강사 카드 거르기** (마스터 › VOD 강의 관리 · 예전 `admin.js vdInsCard · vdInsFilter · vdInsScroll` · React `MasterStore.jsx InsCard` · `admin.css .vda-ins-i.is-sel · .vda-ins-f`): 강사 카드(사진 · 이름)를 누르면 아래 표에 **그 강사의 클래스만** · 고른 카드 빨간 테두리 · ‘○○ 강사의 클래스 N개만 보고 있어요 · 전체 보기’ · 한 번 더 누르면 전체 · 표가 화면 아래 밖이면 표로 스크롤. 스위치는 예전처럼 스토어 노출만 바꿔요.
- **마스터 꽉 찬 화면** (`admin.js` · React `Shell.jsx` 의 `a-app-ms` · `admin.css .a-app-ms .a-page { max-width: none; }`): 마스터 화면만 가운데 1120px 제한을 없앴어요(강사센터 · 코치센터는 그대로). 표가 잘리던 곳도 정리: 정산 비율 표 칸 제목 줄바꿈 · 메모 칸 150 ~ 280px · CRM 막대 80px · 행 버튼 세로 가운데. 마스터 메뉴 43개 × 폭 1280 · 1440 · 1920px 에서 잘림 0 · 가로 넘침 0 (로컬 화면 재기).
- **이름 바꾸기**: 메뉴 ‘VOD 클래스 관리’ → **‘VOD 강의 관리’** · 행 버튼 ‘세팅’ → **‘편집’** · 편집 화면 ‘클래스 세팅’ → **‘클래스 편집’** (예전 화면 · React 같은 이름 · 안내 글 속 메뉴 이름도). ‘VOD 버전 세팅 순서’(강사 시작 안내) · ‘상담 후 플랫폼 세팅’(파트너스 단계)은 다른 뜻이라 그대로.
- **운영 데이터 옮기기 (일회성 작업 `2027-01-02-vod-tier2`)**: 얼리버드 단계가 있는 클래스만 새 규칙으로 — 클래스 정가 · 판매가 = 예전 6개월 수강권 정가 · 판매가 · 12개월 칸 = 예전에 보이던 가격 · 단계마다 예전에 보이던 수강권별 가격을 그대로 적어요. **하이퍼가 지금 열려 있으면 한 칸씩 당겨요**(하이퍼 → 슈퍼 얼리버드 · 슈퍼 → 얼리버드 · 예전 얼리버드 단계는 빠지고 결과에 값을 남겨요 · 하이퍼로 팔린 주문은 새 슈퍼 얼리버드가 같이 세요) → 지금 보이는 가격 · 남은 자리 · 마지막 날이 그대로. 하이퍼가 이미 끝났으면 하이퍼만 빼요. 새 값을 새 규칙으로 다시 계산해 예전에 보이던 금액과 모두 같을 때만 쓰고, 결제 가격표(vcat)의 같은 줄은 가격 칸만(dg · 숨김 그대로) · 주문(vo:*)은 읽기만 · 이미 새 모양이면 그대로.
- **시험**: 단위 시험 `vod-test` 1415개 통과 · 0개 실패(이 절 작업 때 · 리브랜딩 2를 더한 지금 1417개 · 0개 실패) (두 단계 · 단계마다 수강권 가격 · 순서 · 서버 가격표 · 결제 금액(12개월 139,000 · 6개월 129,000) · 얼리버드 상자 값 · HTML · 마스터 저장 확인 · 미리보기 · 수강권 칸 값 · HTML · 적는 대로 · 저장(가격표 B안) · 강사 카드 거르기 · 꽉 찬 화면 · 이름 · 일회성 작업(하이퍼 열림 · 매진 · 전자책 · 가격표 줄 없음 · 두 번 돌려도 그대로)).
- **운영에 미치는 것**: 운영 배포 전 대표님 확인 필요 — 일회성 작업이 운영 v4(부알남)의 가격 · 단계를 새 모양으로 옮겨요(보이는 금액은 그대로 · 정상가 시작은 3/29 → 3/1 로 당겨지고 예전 얼리버드 단계의 다른 곳 판매 수는 빠져요). 결제수단 · 정산 · 주문 기록은 그대로.
- **운영 배포 결과 (2027-01-02 · 대표님 ‘배포해줘’ · main d2a0358)**: 일회성 `2027-01-02-vod-tier2` 완료(문서 2개 · 클래스 1개 v4 · 결제 가격표 1줄 가격 칸만 · dg · 숨김 그대로) → 운영 v4 = 단계 두 개(슈퍼 얼리버드 ~1/28 · 얼리버드 ~2/28) · 하이퍼 칸 없음 · 6개월 390,000원 · 12개월 490,000원 그대로 · 정상가 시작 3/1. 운영 `admin.js` 새 코드 표시 개수(‘VOD 강의 관리’ · ‘편집’ · 브랜드 스위치) 로컬 빌드와 같음 · 결제수단 그대로 · 배포 뒤 서버 오류 0.

## 2027 메뉴 개편 — 휴대폰 전체 메뉴 5개 영역 · 직업 · 기술별 클래스 12개 아코디언 · 하단 메뉴 · PC 펼침 메뉴 · 마스터 카테고리 관리 · 분야별 SEO (2027-01-02 · 대표님 요청)

- **요청 (2027-01-02 대표님 · MD 지시서 + 화면 그림)**: 리브랜딩 기준으로 모바일 사이드바 · PC 카테고리 메뉴 · 모바일 하단 내비게이션 개편. 사이드바 5개 영역(클래스 탐색 · 직업 · 기술별 클래스 · 마이페이지 · DOOGO CLASS · 고객지원) · 대분류 12개 · 누르면 소분류가 펼쳐지는 아코디언 · 휴대폰과 PC가 같은 분야 데이터 · 강의 없는 분야는 ‘클래스 준비 중’ · 새 메뉴는 실제 기능이 있을 때만 · 마스터에서 대분류 · 소분류 추가 · 수정 · 노출 · 순서 · 기존 강의 · 분야 ID · 수강 권한 · 결제 · 회원 · 강사 · 정산은 그대로 · 분야별 SEO.
- **분야 데이터 한 곳** (새 파일 `shared/cats.js` = `window.DC_CATS` · 서버 `require` 같은 파일): 12개 순서 beauty · acting · music · food · craft · design · ai · marketing · commerce · biz · money · self (+ career 는 꺼진 채 그대로). **분야 key(주소 `/vod/c/<key>`)는 하나도 안 바꿨어요** — 기존 key 는 이름만 바꿈: ai ‘AI · 콘텐츠’ → ‘AI · IT’ · money ‘재테크’ → ‘재테크 · 금융’ · self ‘자기개발’ → ‘자기계발 · 커리어’(마스터가 다른 이름으로 바꿔 둔 경우는 그대로). 새 key 6개: beauty(미용 · 뷰티) · acting(연기 · 방송) · music(음악 · 보컬) · food(요리 · 외식) · craft(공예 · 전문기술) · design(디자인 · 사진 · 영상). marketing · commerce · biz 는 이름 · key 그대로. 분야마다 소분류(`subs: [{key, label, on}]`) 4~6개.
- **강의와 분야 연결**: 강의는 예전처럼 `p.cat`(분야 key) — 바뀌지 않아요. 소분류는 새 칸 `p.subCat`(선택 · 비어 있으면 그 분야 ‘전체’에만). 지금 강의들은 소분류가 비어 있어요 — 마스터 › 클래스 편집 ‘분야’ 옆 ‘소분류’ 칸에서 고르면 돼요.
- **운영 데이터 옮기기**: 일회성 `2027-01-02-cats-2027`(`api/_lib/oneoff.js cats2027` · `DC_CATS.upgrade`) — 없는 분야 6개 추가 · 이름 3개 · 소분류 넣기 · 마스터가 만든 다른 분야는 뒤에 그대로 · **강의(products)는 손대지 않음**(결과에 `productsSame` 으로 확인) · 두 번 돌려도 그대로. 화면도 데이터를 읽을 때 같은 `upgrade` 를 거쳐요(예전 `seedV`).
- **휴대폰 하단 메뉴**: 홈 · **카테고리**(전체 메뉴를 직업 · 기술별 칸이 펼쳐진 채로 열기) · 검색 · 내 강의실 · 마이. 예전 · React 같은 모양.
- **휴대폰 전체 메뉴 5개 영역** (예전 `vod.js drawerSecs` · React `ui/store/Shell.jsx`): ① 클래스 탐색(전체 클래스 · 신규 · 인기 · 무료 맛보기 등 실제 있는 화면만) ② 직업 · 기술별 클래스 — 분야 12개 **아코디언**(한 번에 하나만 펼침 · `aria-expanded` · 펼치면 ‘○○ 전체’ + 소분류 · 숫자는 지금 스토어에 보이는 강의 수 · 강의 없는 분야는 ‘준비 중’ · 가짜 강의 · 후기 · 숫자 없음) ③ 마이페이지 ④ DOOGO CLASS(소개 · **강사 지원** 그대로) ⑤ 고객지원. 공식 유튜브 메뉴는 채널 확인 전까지 숨김. 3D 아이콘 · 빨강/흰색 그대로(그림이 없는 새 분야는 기존 3D ‘기타’ 그림).
- **PC 펼침 메뉴** (`megaMain`): 왼쪽 분야 목록(준비 중 / 숫자) · 분야에 올리면 소분류. **분야 페이지**: 맨 위 소분류 칩(‘AI · IT 전체 | 생성형 AI | 코딩 | …’ · `?sub=<key>`) · 예전 `allView` · React `ui/store/ListPage.jsx` 같은 결과.
- **마스터 › 두고클래스 › 전시 ‘카테고리 관리’** (예전 `admin.js vdCatCard` · React `MasterStore.jsx` 가 같은 카드): 분야 이름 · 3D 아이콘 · 주소 · **보이기** · 위/아래 순서 · 지우기 · 분야 추가(이름 + 영문 주소 이름 선택 · 비우면 자동) · ‘소분류 N개 · 검색 설정’ 펼치면 소분류 이름 · 보이기 · 순서 · 추가 · 지우기 + 분야별 **검색 제목 · 검색 설명**. 분야마다 숫자 세 개: **연결 강의**(그 분야 key 의 모든 강의) · **판매 중** · **스토어 메뉴**(지금 손님에게 보이는 수 = 휴대폰 메뉴 숫자 · `VOD.catTree` 같은 규칙: 꺼 둔 판매 영역 · 숨긴 강사 · 지난 행사 빼기). **강의가 연결된 분야 · 소분류는 지울 수 없어요**(경고 문구 · 먼저 강의를 옮기거나 ‘보이기’ 끄기). 분야 key 는 저장 뒤 바뀌지 않아요.
- **분야별 SEO** (`shared/seo.js catDesc` · `api/_lib/pagemeta.js catMeta` · `ogvod.js`): 제목 ‘<분야> 온라인 강의·클래스 | 두고클래스’(마스터가 적은 검색 제목이 있으면 그것) · 설명은 소분류 이름으로 · 대표 주소 `/vod/c/<key>` · 강의 없는 분야는 검색 제외(noindex) · 사이트맵도 강의 있는 분야만.
- **시험**: vod-test 1418개 통과 · 0개 실패 (하단 메뉴 · 5개 영역 · self/career · 준비 중 · 스크립트 순서 · 일회성 순서 · 앱 아이콘 빨강) · `npm run build` 통과 · e2e react 48/48 · center 21/21 · store · routes · brand · center 114/114. e2e react 의 ‘흐르는 관심 분야 칩’ 누르기가 첫 칩이 화면 왼쪽 밖으로 흘러가면 ‘화면 밖’으로 멈추던 것(이 작업 전 22ab670 에서도 똑같이 멈춤 확인)은 칩에 바로 click 을 보내도록 시험만 고쳤어요.
- **로컬 화면 사진** (예전 · React 둘 다): 하단 메뉴 ‘홈 | 카테고리 | 검색 | 내 강의실 | 마이’ · 전체 메뉴 5개 영역 순서 · 아코디언 한 번에 하나(7번째를 열면 첫 번째가 닫힘) · AI · IT 페이지 제목 · 소분류 칩 · PC 펼침 메뉴 · 마스터 카테고리 카드(스토어 메뉴 숫자 = 휴대폰 메뉴 숫자).
- **운영에 미치는 것**: 운영 배포 뒤 일회성 `2027-01-02-cats-2027` 이 분야 목록만 바꿔요(강의 · 분야 key · 수강 · 결제 · 회원 · 강사 · 정산 · 주소 그대로). 아직 안 한 것: 강의별 소분류 고르기(마스터) · 관심 분야 칩(TOPICS) 그대로 · 공식 유튜브 메뉴 숨김.
- **운영 배포 결과 (2027-01-02 · 대표님 ‘운영 배포해줘’ · main 9cf0846)**: READY 약 93초 · 배포 전 백업 문서 424개 · 일회성 `2027-01-02-cats-2027` 완료(문서 1개 · 분야 7 → 13개(12개 + career 꺼짐) · 이름 바꾼 것 3 · 소분류 넣음 · productsSame) · 운영 강의 17개 그대로 · vod 다른 칸 그대로 · 결제수단 transfer · toss · card · vbank 그대로(라이브 키) · 새 코드(vod.js · admin.js · shared/cats.js · vod.css · admin.css) 로컬 빌드와 같음 · /vod/c/ai 새 제목 · noindex(강의 없음) · /vod/c/commerce index · 사이트맵 분야 all · commerce · marketing · self · 공유 이미지 `?v=20270102b` 200 · 서버 오류 0. 운영 휴대폰 화면(iPhone 13): 하단 메뉴 ‘홈 | 카테고리 | 검색 | 내 강의실 | 마이’ · 분야 12개 · 강의 있는 분야만 숫자(마케팅 · 브랜딩 2 · 쇼핑몰 · 커머스 2 · 자기계발 · 커리어 1), 나머지는 ‘준비 중’ · 한 번에 하나만 펼침(aria-expanded) · PC 쇼핑몰 · 커머스 분야 페이지 소분류(스마트스토어 · 쿠팡 · 해외구매대행 · 제조 · 유통) · 화면 오류 0. ‘부업 · 창업’이 ‘준비 중’인 까닭: 그 분야 판매 중 강의 3개가 모두 스토어에서 숨긴 강사(insOff) 강의라서예요(배포 전과 같은 설정). 처음 자동 브라우저 확인 때 Vercel 보안 검사(challenge)가 파일 몇 개를 403으로 막았지만, 다시 열었을 때는 89개 모두 200이었어요(사이트 문제 아님).

## 실사 리브랜딩 — 실제 사람 사진 · 준비 중은 아래로 · 새로 열린 클래스 하나로 · 검정 푸터 (2027-01-02 · 대표님 요청 10가지)

- **요청 (2027-01-02 대표님 · 화면 사진 20장)**: ‘실제 얼굴 · 실제 사람 느낌으로 많이 보여지면서 실사 느낌으로 보여지는 두고 클래스’ — 기존 틀은 그대로 두고 10가지를 고쳤어요. 예전 화면과 React(`ui/store/*.jsx`) 둘 다 같은 모양 · 같은 계산(`VOD()` 도우미)이에요.
- **1. 로고 · 문구 줄 맞추기**: DOOGOCLASS 로고와 ‘세상의 모든 직업, 배움이 되다’ 폭 · 줄을 PC · 휴대폰 · 메뉴에서 맞췄어요.
- **2. 강의 있는 분야 먼저 · ‘준비 중’은 아래로**: 휴대폰 메뉴 · PC 펼침 메뉴(‘준비 중인 분야’ 제목 아래 모음) · 첫 화면 사진 카드 · 직업 찾아보기(`#/vod/c/jobs` ‘준비 중인 분야 / 현직 전문가와 함께 클래스를 준비하고 있어요’) 모두 강의가 있는 분야가 앞이에요.
- **3. ‘새로 열린 클래스’ 하나로**: ‘곧 열리는 클래스 · 알림 받고 할인’(soon) 칸을 없애고 ‘새로 열린 클래스’에 오픈 예정 클래스도 함께(`newItems()` = 판매 중 + 오픈 예정 · VOD · 전자책 · 종이책 · 최근 올라온 순 · 숨김 빼고). 첫 화면 칸과 `#/vod/c/new` 화면이 같은 계산. 예전에 저장된 섹션 설정에 soon 이 있어도 그리지 않아요(`RAIL_DEF` 에서 빠짐). 오픈 예정 목록 `#/vod/c/soon` 은 그대로.
- **4. 사진 카드 4개 + 더보기**: 대분류 사진 카드는 처음 4개만(강의 있는 분야 먼저) · ‘더보기 +4’를 누르면 8개 다 · 다시 누르면 ‘접기’(`aria-expanded`).
- **5. 검정 푸터 + 빨강 포인트 (타이탄 클래스 느낌)**: CSS 만(`vod.css` 맨 끝 · `.vd-gf*` — 예전 화면 · React 같은 클래스). 바탕 `#0e0f12` · 칸 제목 아래 빨간 막대 · 고객센터 상자 위 빨간 줄 · 로그인 카드 어두운 바탕 · 글자 흰색/회색 · 키보드 초점 빨강.
- **6. 새해 배너 — 클릭 없음 · 고화질 실사 · 큰 글씨**: 누르면 어디로도 안 가요(`is-static` · 링크 없음 · 키보드 순서에서도 빠짐 · 마우스 모양 기본). 배경을 해돋이 실사 사진으로(`assets/vod/real/ny-sunrise-pc.webp` 1600×686 · `-m.webp` 900×514 · `<picture>`) · ‘새로운 배움 · 새로운 도전 · 새로운 시작’ 칩 · 글씨 크게. 다른 메인 배너 글씨도 키웠어요.
- **7. 시바쌤 강의 · 배너 숨기기 (강사진은 그대로)**: 일회성 `2027-01-02-shiba-hide`(`api/_lib/oneoff.js shibaHide`) — v14 숨김(예전 상태 `statusBefore` 보관) · 강사진 카드는 그대로(`teachKeep`) · v14 배너와 `vb-seller` 끔(지우지 않음) · 분야 칸에서 숨김. ‘지금 시작할 수 있는 클래스’는 v4(부알남) → v15 → v16(루덴스) 고정 · 분야별 ‘전체’ 탭 맨 앞 순서(`ALL_LEAD`)에서도 v14 뺌. 판매 중인 클래스가 없는 강사 페이지는 ‘○○의 클래스 보기’ 버튼을 안 보여요.
- **8. 아이콘 줄에 모든 직업 분야 + 좌우로 밀기**: 일회성 `2027-01-02-tiles-all`(`tilesAll` · `shared/cats.js tilesAll · catTiles`) — 첫 화면 바로가기가 대분류 8개 그대로(마스터가 안 고침)일 때만 보이는 세부 분야 전부로(꺼진 분야 · 대분류 빼고 · 분야 목록 순서 · 줄임 이름) · 예전 8개는 `tiles8Old` 로 보관 · 마스터가 고친 목록은 그대로. 새 아이콘 11개(`assets/vod/cat/*.webp`). PC 는 좌우 화살표 · 휴대폰은 2줄로 손가락으로 밀기.
- **9. 로그인 화면**: 그림을 실사 단체 사진으로(`assets/vod/real/auth-group.webp` · `VOD.authVisInner` 예전 · React 같은 글) · 글씨가 얼굴을 가리지 않게 위쪽.
- **10. 파트너스 · 첫 화면 안내 카드를 실제 사람 사진으로**: 파트너스 아이콘 그림 → 실사 사진(`assets/partners/real-hero · real-cheer · real-faq · real-avatar.webp` · `VOD.PT_PH`) · 첫 화면 안내 카드 3장(`assets/vod/real/exp-career · exp-jobs · exp-skill.webp`). 사진은 이미지 생성 서비스로 만든 실사풍 사진이라 실제 특정 인물이 아니에요. 움직임 줄이기 설정이면 애니메이션 없음.
- **운영 데이터 (배포 뒤 일회성 2개)**: `2027-01-02-shiba-hide` · `2027-01-02-tiles-all` — 두 번째 실행은 건너뛰고 · 데이터가 없으면 건너뛰어요. 강의 내용 · 결제 · 회원 · 두잉고 · 정산은 건드리지 않아요.
- **시험**: vod-test 1426개 통과 · 0개 실패(새 시험: shiba-hide · tiles-all 일회성 · 새해 배너 실사 · 새로 열린 클래스 합침 · 강사 버튼 · 분야 ‘전체’ 순서) · `npm run build` 통과 · e2e routes 51 · store 30 · brand 12 · react 48(Next.js 서버) · center 21 · recruit 14 — 모두 통과(store · react · recruit 시험은 시바쌤 숨김 · 브랜드 배너 맨 앞에 맞춰 기대값 고침: v14 배너 · 클래스 없음 · 숨긴 v14 상세는 검색 제외 · 새해 배너는 브랜드 배너 다음) · 로컬 화면 사진(PC 1280 · 휴대폰 390 · 예전 화면 · React)으로 푸터 · 사진 카드 · 더보기 · PC 메뉴 · 휴대폰 메뉴 · 직업 찾아보기 · 로그인 · 파트너스 확인(화면 오류 0).

## 2027 8개 대분류 — ‘세상의 모든 직업, 배움이 되다’ 로고 아래 문구 · 첫 브랜드 배너 · 대분류 8개(PC 펼침 메뉴 · 휴대폰 아코디언 · 홈 · 대분류 페이지) · 전체 직업 찾아보기 · 마스터 대분류 고르기 · 대분류 SEO (2027-01-02 · 대표님 요청)

- **요청 (2027-01-02 대표님 · `DOOGOCLASS_2027_8_Category_UI_MasterPlan` MD + 디자인 키트)**: 구글 앱 출시 전에 리브랜딩 마무리 — DOOGOCLASS 로고 아래 ‘세상의 모든 직업, 배움이 되다’ · 방향은 직업학교 + 자기계발 + 꿈을 위한 투자 · **지금 레이아웃은 그대로** 두고 분야를 8개 대분류 → 세부 분야 → 직업 · 기술 3단으로. 디자인 키트 그림은 참고만(로고 · 강사 · 가격 · 사업자 정보는 안 옮김 · 자격증 · 취업 보장 문구 없음).
- **대분류 데이터 한 곳** (`shared/cats.js` = `window.DC_CATS` · 서버도 같은 파일): `GROUPS` 8개 고정 순서 — 문화 · 예술 / 뷰티 · 라이프 / 기술 · 산업 / IT · 디지털 / 비즈니스 · 창업 / 부동산 · 금융 / 교육 · 자기계발 / 전문직 · 서비스. 대분류마다 설명 한 줄 · 대표 직업 · 사진(`assets/vod/job/<대분류>.webp`) · 3D 아이콘(`assets/vod/cat/<대분류>.webp`). 세부 분야(예전 분야 key)는 `group` 칸으로 대분류에 붙어요 · `GROUP_OF` 가 기본 매핑 · 마스터가 고른 대분류가 먼저 · 모르는 분야는 전문직 · 서비스.
- **매핑표**: 문화 · 예술 = 연기 · 방송(acting) · 음악 · 보컬(music) · 디자인 · 사진 · 영상(design) / 뷰티 · 라이프 = 미용 · 뷰티(beauty) · 요리 · 외식(food) / 기술 · 산업 = 공예 · 전문기술(craft) + 새 건설 · 건축(build) · 전기 · 설비(electric) · 자동차 · 정비(auto) · 제조 · 가공(make) / IT · 디지털 = AI · IT(ai) / 비즈니스 · 창업 = 부업 · 창업(biz) · 쇼핑몰 · 커머스(commerce) · 마케팅 · 브랜딩(marketing) / 부동산 · 금융 = 재테크 · 금융(money) + 새 부동산 · 중개(realty) / 교육 · 자기계발 = 자기계발 · 커리어(self) + 새 학습법 · 교육(study) · 시험 준비(exam) · (꺼진 career) / 전문직 · 서비스 = 새 회계 · 법률 실무(office) · 관광 · 호텔(travel) · 물류 · 유통 실무(logistics) · 고객 상담 · 서비스(cs).
- **바뀌지 않는 것**: 분야 key · 주소(`/vod/c/<key>`) · 강의(`p.cat` · `p.subCat`) · 수강 · 결제 · 회원 · 강사 · 정산. 대분류 주소는 새로 `/vod/c/<대분류 key>` · 전체 직업 찾아보기 `/vod/c/jobs` — 대분류 key 와 `jobs` 는 마스터가 분야 key 로 못 씀(`RESERVED`).
- **운영 데이터 옮기기 (일회성 `2027-01-02-cats-8g` · `api/_lib/oneoff.js cats8g`)**: 분야마다 대분류 · 새 세부 분야 11개(강의 없음 · 준비 중) · 첫 화면 바로가기 칸 = 대분류 8칸 · **예전 바로가기는 `tilesOld` 로 보관**(되돌리기) · `v28: 1` · 강의(products)는 손대지 않음(`productsSame`) · 두 번째 배포 땐 ‘바꿀 것 없음’.
- **되돌리기**: 코드는 이 절의 커밋 되돌리기 · 데이터는 `vod.tiles = vod.tilesOld` 로 바로가기 복구(분야의 `group` 칸은 예전 코드가 읽지 않아 그대로 둬도 됨 · 새 세부 분야 11개는 강의가 없어 예전 화면에서도 ‘준비 중’).
- **로고 아래 문구** (`VOD.LOGO_TAG` · 예전 · React 같은 글): PC 머리띠 로고 아래 작은 글씨 ‘세상의 모든 직업, 배움이 되다’ · 휴대폰 전체 메뉴 로고 아래도.
- **첫 화면 브랜드 배너** (`brandBanner` · `brandInner` · `BRAND_HERO` · 배너 맨 앞): 글씨는 그림이 아니라 HTML — ‘세상의 모든 직업, / 배움이 되다.’ · ‘직업에는 귀천이 없습니다. / 현직 전문가에게 배우고, 나만의 미래를 선택하세요.’ · 버튼 ‘직업 탐색하기’(→ 전체 직업 찾아보기). 배경은 PC(`brand-hero-pc.webp` 1600×711) · 휴대폰(`brand-hero-m.webp` 900×514) 따로 `<picture>`. 예전 배너(새해 · 정식 오픈 · 마스터 배너)는 그 뒤에 그대로.
- **홈**: 순서 그대로 + 대분류 아이콘 8칸 바로가기 · 작은 탐색 카드 3개 · ‘어떤 직업을 배우고 싶으세요?’ 사진 카드 8개(PC 4 × 2 · 휴대폰 2 × 4 · 강의 없는 대분류는 ‘클래스 준비 중’ · 숫자 없음) + ‘전체 직업 찾아보기 →’.
- **PC 펼침 메뉴** (`VOD.megaView` · 예전 `megaMain` · React `Shell.jsx MegaMain`): 왼쪽 ‘전체 클래스’ + 대분류 8개 + ‘전체 직업 찾아보기’ · 가운데 대분류 배너 · 대표 직업 · 세부 분야(강의 없으면 ‘준비 중’) · 그 대분류의 실제 클래스 또는 ‘클래스 준비 중’ · 오른쪽 바로가기 · 파트너스. **누르면 바뀜**(마우스만 올려서는 안 바뀜 · `aria-pressed`) · Esc · 바깥 누르기 · 닫기 버튼으로 닫힘 · 닫으면 ‘전체 카테고리’ 버튼으로 돌아감 · 안에서 스크롤. 대분류 화면에서 열면 그 대분류부터(`megaStart`).
- **휴대폰 전체 메뉴**: 로고 + 문구 · 검색 칸 ‘어떤 직업이나 기술이 궁금하세요?’ · 대분류 8개 아코디언(한 번에 하나 · 펼치면 ‘분야 전체 보기’ + 세부 분야 · 강의 없으면 ‘준비 중’) · 맨 아래 ‘전체 직업 찾아보기 >’ · 누르는 칸 44px 이상.
- **대분류 페이지** (`/vod/c/<대분류>` · 예전 `allView` · React `ListPage.jsx`): 제목 · 설명 · 대분류 칩 줄(`aria-label="대분류"` · 전체 + 8개) · 세부 분야 칩 줄(`aria-label="세부 분야"` · ‘○○ 전체’ + 세부 분야) · 그 대분류 강의 모두(세부 분야 강의 합) · 없으면 ‘클래스 준비 중’. **전체 직업 찾아보기** (`/vod/c/jobs`): 대분류 8개 카드 · 대표 직업 · 세부 분야 · 강의 수.
- **검색 칸 문구 한 가지**: 어디서나 ‘어떤 직업이나 기술이 궁금하세요?’ (예전 화면 두 곳 · React 머리띠 · 휴대폰 메뉴).
- **마스터 › 카테고리 관리** (예전 `admin.js vcGrpSel` · React 같은 카드): 세부 분야마다 ‘대분류’ 고르기(8개 고정 · 대분류 자체는 추가 · 삭제 없음). 분야 추가 때 대분류 key · `jobs` 는 못 씀.
- **대분류 SEO** (`shared/seo.js` · `api/_lib/pagemeta.js` 서버 · 화면 같은 규칙): 대분류마다 다른 제목 ‘<대분류> 온라인 강의·클래스 | 두고클래스’ · 대표 주소 `/vod/c/<대분류>` · 강의 없는 대분류는 검색 제외(noindex) · 전체 직업 찾아보기 ‘직업별 온라인 클래스 찾아보기 | 두고클래스’(색인) · 서버 본문에 대분류 목록(강의 없는 곳은 링크 없이 ‘클래스 준비 중’) · 사이트맵엔 강의 있는 대분류 + 전체 직업 찾아보기 · 예전 분야 주소 그대로 색인.
- **앱**: 앱은 운영 사이트를 그대로 열어서 **새 AAB 없이** 운영 배포만으로 앱에도 보여요.
- **시험**: vod-test 1424개 통과 · 0개 실패(8개 대분류 전용 5개 — 매핑 · upgrade · 일회성 · SEO · PC 메뉴) · `npm run build` 통과 · e2e routes 51/51 · store 30/30 · brand 12/12 · react 48/48 · center 21/21 (store · react 시험은 새 순서에 맞게 고침 — 첫 화면 ‘배우고 싶은 직업과 기술’ → 사진 카드 8개 → 브랜드 줄 → 강사진 · 전체 클래스 알약 줄은 대분류 ‘비즈니스 · 창업’ 을 고른 뒤 세부 분야 ‘쇼핑몰 · 커머스’) · 로컬 화면 사진(예전 · React · PC 1280 · 휴대폰 390) 30장 화면 오류 0 · 휴대폰 메뉴 누르는 칸 44px 미만 0개 · PC 펼침 메뉴 마우스만 올려서는 안 바뀜 · Esc 로 닫으면 ‘전체 카테고리’ 버튼으로 돌아감
- **미리보기에서 찾아 고친 것**: 강의 없는 대분류 페이지(예: 문화 · 예술)의 검색 로봇용 글 ‘분야:’ 줄에 다른 대분류 분야(쇼핑몰 · 마케팅 · 자기계발)가 섞여 나오던 것 → 그 대분류 안 분야만 + ‘전체 직업 찾아보기’ 링크(`api/_lib/pagemeta.js catLinks(keys)` · vod-test 에 확인 추가)
- **운영 배포 (2027-01-02 · main `5ee84ad` · 대표님 승인)**: READY 약 100초 · 일회성 `2027-01-02-cats-8g` 완료(문서 1개 · 분야 13 → 24개 · 새 세부 분야 11개 · 바로가기 13개 → 대분류 8개 · 예전 목록 tilesOld 보관) · 운영 `/vod/c/jobs` 제목 · index,follow · 비즈니스 · 창업 클래스 4개 · 교육 · 자기계발 1개 · 나머지 ‘클래스 준비 중’ · 화면 파일 `?v=5ee84ad4` · 결제수단 그대로(transfer · toss · card · vbank) · 서버 오류 0
- **화면 다듬기**: ‘전체 직업 찾아보기’ 위 여백을 대분류 페이지와 같게(PC · 휴대폰 · `.vd-jobs` 40px / 휴대폰 24px) · 휴대폰 첫 화면 대분류 아이콘 8개를 4칸 × 2줄로 화면 폭에 고르게(왼쪽 쏠림 없이 · 320 · 390px 가로 넘침 0)
- **남은 것 · 주의**: 바로가기 칸 이름은 띄어쓰기 없이(‘문화·예술’ · 칸이 좁아서) · 메뉴 · 페이지는 ‘문화 · 예술’. 예전부터 있던 ‘알려 드릴게요’ 글(전자책 탭 안내 · 관심 분야 찜 알림)은 새 빈 화면과 상관없어 그대로. 새 세부 분야 11개는 강의가 없어 ‘준비 중’ — 강의를 올리면 마스터 › 클래스 편집에서 분야를 고르면 돼요.

## 앱 아이콘 최종 — 빨간 바탕 + 흰 DOOGO / CLASS (2027-01-02 · 대표님 결정)

- **요청 (2027-01-02 대표님)**: ‘기존 로고가 더 나은 거 같다. 빨강색 배경에 흰색 로고로 이걸로 최종적으로 우리 로고로 가자. 검정색 배경은 안 어울린다.’
- **앱 아이콘** (`mobile/scripts/app-icons.js` · `BG = "#FF0037"` · `INK = "#FFFFFF"`): 아래 ‘블랙 그래픽’의 검정 바탕 + 빨간 글자 → **브랜드 빨강 바탕 + 흰 DOOGO / CLASS**(글자 폭 · 안전 원 그대로). 안드로이드 mipmap 전부 · 겹침 아이콘 바탕색 · iOS 1024 · Play 512 · capacitor 원본 다시 만듦. vod-test 가 바탕 #FF0037 · 흰 글자를 확인해요.
- **그대로 둔 것**: Play 그래픽 이미지 · 공유 이미지(검정 사진 바탕 · 흐릿한 사람들 — 가운데 로고 상자는 원래 빨강 + 흰 글자) · 사이트 아이콘(파비콘 · 홈 화면 · `web-icons.js` 흰 바탕 + 빨간 글자).
- **폰에 반영하려면**: 새 AAB 를 만들어 Play Console 에 올려야 폰의 앱 아이콘이 바뀌어요. 스토어 등록정보의 512 아이콘은 Play Console ‘기본 스토어 등록정보’에서 `mobile/store/play/icon-512.png` 로 바로 바꿀 수 있어요.
- **새 AAB v17 (2027-01-02 · 대표님 ‘새 AAB 만들기’)**: main `9cf0846` 운영 배포 때 Actions app-build 실행 17(push)이 저절로 돌아 세 가지(시험용 APK · 출시용 AAB · iOS 시뮬레이터) 모두 성공 — 새로 돌리지 않고 이 판을 써요. versionCode 17 · versionName 1.0 · 패키지 com.doogoclass.app · minSdk 24 · targetSdk 36 · 업로드 키 서명 `jar verified`(CN=DOOGO CLASS Upload Key) · ‘Firebase 설정: 들어 있음’ · 광고 ID(AD_ID) 권한 없음 · 16KB 페이지 정렬 OK. 빌드는 아이콘을 다시 만들지 않고(`npx cap sync android` 만) 커밋된 아이콘을 써요 — `9cf0846` 의 `ic_launcher_background` #FF0037 · xxxhdpi 아이콘 빨간 바탕 + 흰 DOOGO / CLASS 확인. 받는 곳: 실행 17 › Artifacts › `doogoclass-android-release-aab`(2027-02-01까지) → 압축 풀면 `doogoclass-v17.aab`. 이 세션 망에서는 Actions 파일 저장소(blob.core.windows.net)가 막혀 AAB 를 직접 내려받아 보지는 못했어요(로그 · 커밋으로 확인). Play 스토어 등록정보: 512 아이콘 `mobile/store/play/icon-512.png`(빨간 바탕) · 그래픽 이미지 `mobile/store/play/feature-1024x500.png`(블랙 사진 바탕 — 대표님 ‘지금 그대로 두기’).

## 블랙 그래픽 — Play 그래픽 이미지 · 공유 이미지 · 앱 아이콘 (2027-01-02 · 대표님 요청)

- **요청 (2027-01-02 대표님 · 참고 그림 첨부)**: ‘이미지를 블랙 계열로 … 내가 가장 좋아하는 이미지가 이거 … 로고도 이 색상과 비슷하게 · 블랙 계열 배경에 빨간색 글씨 … SEO 이미지도 이걸로 … 뒤에 사람이 흐릿하게 나오는 느낌으로’.
- **바탕** `class/assets/brand/jobs-black.jpg` (1672×941 · 약 95KB): 대표님이 보내 주신 그림에서 **가운데 로고 · 세로줄 · 제목 · 보조 문구 · 주소만 지운 것** — 검정 바탕 · 왼쪽 위 / 오른쪽 아래 빨간 사선 · 얇은 빨간 곡선 · 흑백으로 흐릿한 미용사 · 요리사 · 가수 · 음악 듣는 사람 · 기타 · 공예 사람은 그대로. 지운 자리는 바로 바깥 바탕색으로 부드럽게 채웠어요(새로 그린 그림 없음).
- **글자** (`mobile/store/play/feature.html` — 한 화면으로 둘 다): 참고 그림과 같은 자리 · 크기로 선명하게 다시 — 빨간 둥근 네모(#fc0235) 안 흰 두 줄 **DOOGO / CLASS**(새 파일 `class/assets/brand/doogo-class-stack.svg` = 앱 아이콘 글자 path 두 개를 잉크에 딱 맞춘 것) · 가는 세로줄 · 흰 제목 ‘세상의 모든 직업, / 배움이 되다.’ · ‘현직 전문가에게 배우는 온라인 클래스 | doogoclass.com’(빨간 세로줄). 좌표는 바탕 1672×941 기준 · 창 크기에 맞춰 꽉 차게(가운데 기준 · 위아래만 잘림) · 글자 묶음은 사람과 안 겹치게 1.06배.
- **Play 그래픽 이미지** `mobile/store/play/feature-1024x500.png` (`node mobile/store/play/make.js feature` · 24비트 RGB · 알파 없음).
- **공유 이미지** `class/assets/home/og-doogoclass.jpg` 1200×630 (`cd class && node scripts/og-image.js` — 이제 위 `feature.html` 을 그대로 읽어 찍어요 · 예전 흰 바탕 · 3D 분야 타일 틀은 지움 · 바탕 · 로고를 못 불러오거나 글자가 창 밖으로 잘리면 안 찍어요). 카카오톡 · 페이스북이 새 그림을 가져가게 `?v=20270102` → **`?v=20270102b`** (`index.html` og:image · og:image:secure_url · twitter:image · `nextlib/og-vod.js OG_DEFAULT`).
- **앱 아이콘** (`mobile/scripts/app-icons.js` · `const BG = "#111111"`): **흰 바탕 → 검정 바탕 + 빨간 DOOGO / CLASS**(글자 폭 84% 그대로 · 안드로이드 안전 원 안). 안드로이드 겹침 아이콘 바탕색 `values/ic_launcher_background.xml`(이제 스크립트가 같이 써요) · 안드로이드 7용 둥근 네모 · 동그라미 · iOS 1024 · Play 512 · capacitor 원본 모두 다시 만들었어요. **사이트 아이콘(파비콘 · 홈 화면 · `web-icons.js`)은 그대로 흰 바탕**.
- **앱에 반영하려면**: 아이콘은 앱 안에 들어가는 그림이라 **새 AAB 를 만들어 Play Console 에 올려야** 폰의 앱 아이콘이 바뀌어요(스토어 등록정보의 512 아이콘 · 그래픽 이미지는 Play Console ‘기본 스토어 등록정보’에서 바로 바꿀 수 있어요).
- **시험**: vod-test 1418개 통과 · 0개 실패 (새 시험 1개: 바탕 · 두 줄 로고 · 글 · 크기 · RGB · 공유 이미지가 같은 화면을 읽는지 · 아이콘 바탕 #111111 · ‘최고 · 1위 · 평점’ 없음) · `npm run build` 통과(새 `?v=` 가 빌드 결과에 들어감).
- **운영에 미치는 것**: 그림 · 메타 주소만 — 운영 데이터 · 일회성 작업 없음. 운영 배포 전에는 운영 사이트 공유 이미지는 예전 그대로예요.

## 상세 페이지 얼리버드 — 하이퍼 · 슈퍼 · 얼리버드 단계 (2027-01-01 다시 · 격차 상세처럼 · 2027-01-02부터 두 단계 — 위 절)

- **요청 (2027-01-01 대표님)**: ‘이전에 네가 격차랑 똑같이 해서 슈퍼 얼리버드 / 얼리버드 개발 … 우리 두고클래스도 이렇게 진행 가능할까? … 작업 시작하자’ + 격차 상세 휴대폰 사진 3장(‘얼리버드 마감’ 큰 남은 시간 · 아래 고정 줄 ‘얼리버드 마감까지’ · 단계별 혜택 막대 · 커리큘럼) + 두고클래스 브랜드 그림. 12-29 에 ‘얼리버드는 없이’로 되돌렸던 코드(next `5c2de1f` · 되돌림 `6421782`)를 **되돌림의 되돌림**(git revert `6421782`)으로 살리고, 상세 상자 · 휴대폰 아래 줄을 격차 사진처럼 새로 만들었어요. 격차 · 와디즈 사이트는 이 작업 환경 네트워크에서 열리지 않아 **사진만 보고** 맞췄고, 격차의 글 · 그림 · 평점(★) · ‘12개월 무이자 할부’ 약속 · 상담봇 줄은 넣지 않았어요. 12-29 미리보기 예시 일회성(`39c5028`)은 되살리지 않았어요.
- **단계** (`shared/price.js TIERS · tiersOf · tierOf · tierRows · tierSum` — 화면 · 서버 같은 함수): **하이퍼 얼리버드 → 슈퍼 얼리버드 → 얼리버드 → 정상가(판매가)**. 쓰고 싶은 단계만 적어요(얼리버드 하나만도 돼요). 먼저 끝나는 단계가 더 싸야 해요 — 순서가 어긋난 단계 · 판매가보다 비싼 단계는 화면 · 서버 모두 무시해요.
- **상세 페이지 얼리버드 상자** (격차 사진처럼 — 예전 `vod.js tierView · tierBox · tierCdHtml` · React `ui/store/ProductPage.jsx TierBox · TierCd` · `vod.css .vd-tier` · 두 화면 같은 모양): 가격 아래(예전 한 줄 마감 시계 자리) — ‘**슈퍼 얼리버드 마감** · 1월 3일 (일)’ → **검정 둥근 상자에 흰 큰 숫자 ‘1일 23시간 59분 30초’**(1초마다 · 0 아래로 안 내려가요) → ‘12개월 수강권 **최대 혜택 55,000원**’(빨강) + ‘정상가 197,000원 → 지금 142,000원’ → ‘1월 4일부터 혜택이 **33,000원** 줄어요’ → **단계 막대**(막대 길이 = 그 단계 혜택 ÷ 가장 큰 혜택 · 끝난 단계는 줄긋고 회색 ‘마감’ · 지금 단계는 굵게 + 빨강 ‘지금 신청 중’ · 검정 막대 · 빨간 혜택 금액 · 다음 단계 ‘~ 1월 10일’ · 정상가 ‘혜택 종료’). 휴대폰(폭 480px 이하)은 숫자를 조금 작게.
- **휴대폰 아래 고정 줄** (폭 860px 이하 · 예전 `vod.js fbarView · fbarHtml` · React `ProductPage.jsx Fbar` · 같은 모양): 맨 위에 ‘**슈퍼 얼리버드 마감까지** | 빨간 1일 23:59:30 ›’ 줄(누르면 얼리버드 상자로) · 가격 자리에 ‘슈퍼 얼리버드 적용 중 / 1월 3일까지’ + 검정 신청 버튼. 옵션 창을 열면 ‘마감까지’ 줄은 숨어요. PC 아래 줄은 그대로예요.
- **누구에게 보이나**: 판매 중 · 아직 안 산 · 재수강 할인이 아닌 회원에게만(퍼널 얼리버드 중이면 예전 마감 시계) · 상자가 있으면 예전 한 줄 마감 시계는 빼요. 가격 이름 · 뱃지 · 카드 · 수강권 상자 이름표도 지금 단계 이름(`ebName` — ‘하이퍼 얼리버드’ · ‘슈퍼 얼리버드’ · ‘얼리버드’).
- **마스터에서 정하기** (마스터 › 클래스 세팅 › 2번 ‘가격 · 수강 기간 · 정산’ — 판매가 · 할인 마감일 바로 아래 **‘얼리버드 단계’** 칸 · 예전 `admin.js VD_TIERS · vdTierFields · vdTierPrev · vdTierBad · vdSync` · React `ui/center/VdEditor.jsx TierFields`(같은 `VD_TIERS` 로 3단계) · 두 화면 같은 모양): 하이퍼 · 슈퍼 · 얼리버드마다 **가격 · 마지막 날**. 한 단계만 써도 되고 · 두 칸을 다 비우면 그 단계 없음 · 6칸 모두 비우면 단계가 지워져요(상품 `tiers`). 적는 동안 아래 미리보기에 ‘하이퍼 얼리버드 ~ 1월 7일(목) 109,000원 (12개월 120,000원) · 혜택 77,000원 **지금** → 슈퍼 얼리버드 ~ 1월 10일(일) 129,000원 (12개월 142,000원) · 혜택 55,000원 → 얼리버드 … → 1월 21일(목)부터 판매가 …’(혜택 = 12개월 수강권 정상가 − 단계 가격 · 끝난 단계는 줄긋기). **저장할 때 막는 것**(그 칸으로 커서): 가격만 · 날짜만 적은 단계 · 판매가보다 비싸거나 같은 가격 · 앞 단계가 바로 다음 단계보다 비싸거나 같을 때(‘‘하이퍼 얼리버드’ 가격은 ‘슈퍼 얼리버드’(129,000원)보다 낮아야 해요.’) · 늦거나 같은 날 끝날 때(‘… 마지막 날은 ‘슈퍼 얼리버드’ 마지막 날보다 빨라야 해요.’). 종이책(도서정가제)은 칸이 안 보이고, 종이책 · 0원 강의는 저장할 때 단계를 비워요. 마스터 클래스 목록에도 ‘슈퍼 얼리버드 · ○% 할인’.
- **가격 규칙** (`shared/price.js` — 화면 · 서버 같은 함수): 마감 빠른 단계부터 · 단계마다 마지막 날 **밤 12시(한국 시간)까지** 그 가격 → 다음 단계 → 다 끝나면 판매가(저절로). VOD 는 단계 가격 = **6개월 수강권** 가격 · 12개월도 같은 비율로 내려가요(129,000 → 12개월 142,000). 전자책은 단계 가격 그대로. 퍼널 얼리버드(`eb`)가 더 싸면 그쪽 · 재수강 할인은 지금 가격 위에 · **쿠폰은 얼리버드 가격에서** 빼요. `tierSum` = 상자에 쓰는 값(지금 단계 · 다음 단계 · 12개월 최대 혜택 · 다음 날 줄어드는 혜택 · 그날).
- **서버 금액** (`api/_lib/vod.js quote` · `vodprice.js`): 결제 금액도 같은 규칙 · 주문 줄에 단계 이름(`tier`)과 얼리버드가 아닐 때 가격(`reg`)을 남겨요 · 화면이 예전 가격을 보내면 ‘가격이 방금 바뀌었어요. 새로고침한 뒤 다시 결제해 주세요.’ 서버 가격표 칸에 `tiers` 를 넣었어요(`vod-pay.js P_KEYS` · 일회성 작업 가격표 칸 4곳(1/1 부알남 `VCAT_KEYS` 도 같이 — 이미 돈 작업은 다시 돌지 않아요) · 화면 저장 `CAT_P`) — 마스터가 저장하면 서버 가격표에도 같이 들어가요.
- **결제 화면 금액 내역** (격차 결제 화면처럼 — 예전 `vod.js pageCheckout · coEbOff · coMo` · React `ui/store/CheckoutPage.jsx` · 같은 글): 수강권(정가) → **할인**(정가 → 판매가) → **‘(슈퍼) 얼리버드 혜택’**(판매가 → 단계 가격 · 지금 단계 이름) → 쿠폰 → 포인트 → 최종 결제 금액 + **‘카드 12개월 할부 시 월 ○원’**(5만 원 이상 · 카드 결제가 열려 있을 때만 · ‘무이자 여부는 카드사마다 달라요’ — 무이자라고 약속하지 않아요). 예: 12개월 · 슈퍼 얼리버드 = 219,000 · -22,000 · -55,000 · 가입 쿠폰 -5,000 · 최종 137,000 · 월 11,500원.
- **글꼴 · 크기 · 자간** (격차 결제 화면 사진에서 잰 값): 결제 금액 줄 16px · 이름 #4F4F4F · 금액 굵게 · 숫자 폭 같게 · 구분선 #E8E8E8 · 최종 금액 28px · 800. 상세 제목은 이미 23px · 800 · 자간 -0.035em 이라 그대로 · 포인트 색은 우리 빨강(`--vd-pri`) 그대로예요.
- **테스트 (2027-01-01)**: vod-test 1334개 통과 · 0개 실패 (12-29 확인에 더해 — 하이퍼까지 3단계 · 순서가 안 맞는 단계는 빼기 · `tierSum`(12개월 최대 혜택 · 다음 날 줄어드는 혜택 · 그날) · 상세 상자 글을 1/5 · 1/11 기준으로 돌려 보기 · 1초마다 남은 시간 · 휴대폰 아래 줄(예전 · React) · 마스터 6칸 · 바로 다음 단계와 가격 · 날짜 비교 · 서버 가격표 칸 4곳이 마스터 저장 칸과 같음) · `npm run build` 통과 · e2e react 47/47 · reactct 14/14 · store 29/29 · pay 16/16 · routes 51/51 · short 15/15 (172개 통과 · 0개 실패).
- **로컬 화면 사진 13장** (확인 47/47 · 시험 DB 복사본의 한 강의를 가짜 제목 · 단계(하이퍼 끝남 · 슈퍼 지금 · 얼리버드 다음)로 바꿔서 · 가짜 회원 · 시험용 가짜 토스 키): 상세 얼리버드 상자(PC · 휴대폰 · 예전 · React 같은 모양 · 남은 시간이 1초씩 줄어드는 것 · 막대 시작점 맞춤) · 휴대폰 아래 고정 줄(‘마감까지’ 누르면 상자로 · PC 에는 없음) · 홈 카드 ‘슈퍼 얼리버드’ · 결제 금액(219,000 · -22,000 · 슈퍼 얼리버드 혜택 -55,000 · 가입 쿠폰 -5,000 · 137,000 · 월 11,500원) · 마스터 단계 칸(예전 · React · 끝난 단계 줄긋기 · 슈퍼보다 비싼 하이퍼 → 빨간 미리보기 · 저장 막기 · 늦게 끝나는 하이퍼 막기 · 고쳐 저장하면 상세에 바로 · 6칸 모두 지우면 상자 · 아래 줄도 사라지고 가격이 다시 보임).
- **운영에 미치는 것**: 코드만 올라가요 — 운영 상품에는 아직 단계(`tiers`)가 없어서 배포해도 화면은 그대로이고, 일회성 작업도 없어요. 마스터 › 클래스 세팅 › 2번 ‘얼리버드 단계’에 가격 · 마지막 날을 적고 저장하는 순간부터 그 클래스에만 보여요. 시험용(미리보기) DB 의 v1 에는 12-29 에 넣은 시험 단계(슈퍼 얼리버드 ~1/4 · 얼리버드 ~1/11)가 남아 있어 미리보기 사이트에서 새 상자를 볼 수 있어요.

## 얼리버드 선착순 수량 (와디즈식) · 다른 곳에서 판 수량 · 후기 옮겨 오기 (2027-01-01)

- **요청 (2027-01-01 대표님)**: ‘얼리버드를 날짜로도 할 수 있고, 그냥 와디즈처럼 수량으로 하고 싶은데 … 20개로 해 놓고, 관리자에서는 내가 18개가 미리 판매가 되었다고 해 놓고, 2개만 남는 형태로 … 리뷰도 마스터 관리자 페이지에서 아이디와 작성명 그리고 날짜를 써서 리뷰를 셋팅할 수 있게’ + ‘작업 완료되면 최종적으로 배포까지’.
- **정직하게 만든 부분 (법 때문에)**: ‘18개 판매’는 **다른 곳(와디즈 펀딩 · 현장 결제 등)에서 실제로 판 수량**으로만 적게 만들었어요 — 어디서 팔았는지 메모가 꼭 있어야 저장되고(메모는 마스터만 봐요), 입력 칸 아래에 ‘안 팔린 수량을 적으면 표시광고법 거짓 · 기만 광고(공정위 다크패턴 ‘거짓 낮은 재고 알림’)가 될 수 있어요 · 적게 팔고 싶으면 선착순 수량 자체를 작게(예: 5명)’ 안내가 있어요. 후기도 **다른 곳에서 실제로 받은 후기를 옮겨 오는 것**만 — 상세 페이지에 ‘○○에서 받은 후기’가 늘 붙고, 이름 · 아이디는 가려서 저장하고, ‘다른 곳에서 실제로 받은 후기예요’ 확인 칸을 눌러야 저장돼요. 지어낸 후기를 만드는 기능은 없어요.
- **선착순 수량 단계** (`shared/price.js qtyN · tierQty · tiersOf · tierOf` — 화면 · 서버 같은 함수): 하이퍼 · 슈퍼 · 얼리버드 단계마다 **마지막 날**과 **선착순 수량**(1 ~ 100,000명) 중 하나 또는 둘 다. 둘 다 있으면 **먼저 닿는 쪽**에서 다음 단계로. **남은 자리 = 수량 − (이 사이트 결제 완료 + 다른 곳에서 실제로 판 수량)**(0 아래로 안 내려가요). 날짜 없이 수량으로만 끝나는 단계 뒤에는 수량 단계만 둘 수 있어요(뒤에 날짜 단계가 오면 그 단계는 빼요). 예: 슈퍼 얼리버드 129,000 · 선착순 20명 · 다른 곳 18명 → ‘남은 자리 2 / 20’ → 2명이 더 사면 얼리버드 159,000 → 다 팔리면 판매가.
- **결제 금액 · 마지막 자리** (`api/_lib/vod.js quote · tierSold · tierFull` · `vodprice.js pricer(…, sold)` · `vod-pay.js prepare`): 수량 단계가 있는 강의는 서버가 주문을 세어(결제 완료 · 입금 대기 · 15분 안의 결제 대기 — 지금 결제하는 회원 자신의 결제 대기는 빼요) 가격을 정해요. 주문 줄에 단계 키(`tk`)를 남기고, 주문을 만든 바로 뒤 한 번 더 세어 **같은 순간 두 사람이 마지막 자리를 잡으면 먼저 만든 주문만** — 늦은 주문은 결제창을 열지 않고 ‘결제 실패(`TIER_FULL`)’로 남기고 ‘‘슈퍼 얼리버드’ 선착순 자리가 방금 모두 찼어요. 새로고침하면 바뀐 가격으로 결제할 수 있어요.’(409). 화면이 보던 단계가 다 찼을 때도 같은 안내.
- **공개 판매 수** (`api/_lib/vodaccess.js afterOrder · bumpStat` → `vstat.tier`): 결제 완료 +1 · 환불 −1(단계 키 있는 수강권 주문만). 화면은 이 수로 남은 자리를 그려요(예전 `vod.js tierSold` · 시안 화면은 그 화면의 결제 완료 주문). 스토어로 가는 데이터(`publicVod`)에서는 ‘어디서 팔았는지’ 메모(`extWhy`)를 빼요 — 수량(`ext`)은 남은 자리 계산에 그대로. 서버 가격표(`vcat`)는 손님 화면으로 가지 않는 서버 전용 문서예요.
- **스토어 화면** (예전 `vod.js tierBox · tierSeatHtml · fbarHtml · 카드 뱃지` · React `ui/store/ProductPage.jsx TierBox · Fbar` · `Card.jsx` · `vod.css .vd-tier-seat` · 같은 모양): 수량만 있는 단계는 큰 남은 시간 대신 ‘**슈퍼 얼리버드 선착순** · 20명 한정’ + ‘**남은 자리 2 / 20**’ 막대(팔린 만큼 참) · ‘남은 2자리가 다 팔리면 혜택이 33,000원 줄어요’. 날짜 + 수량이면 남은 시간 · 막대 둘 다 + ‘남은 N자리가 먼저 팔리면 그때 바로 줄어요’. 휴대폰 아래 줄 ‘슈퍼 얼리버드 남은 자리 **2자리** ›’ · 가격 자리 ‘슈퍼 얼리버드 적용 중 / 선착순 20명’ · 홈 카드 뱃지 ‘슈퍼 얼리버드 2자리 남음’.
- **마스터에서 정하기** (마스터 › 클래스 세팅 › 2번 ‘가격 · 수강 기간 · 정산’ › ‘얼리버드 단계’ · 예전 `admin.js vdTierFields · vdTierSold · vdTierBad · vdTierPrev · vdSync` · React `ui/center/VdEditor.jsx TierFields` · 같은 칸): 단계마다 가격 · 마지막 날 · **선착순 수량** · **다른 곳에서 실제로 판 수량** · **어디서 팔았나요(마스터만 봐요)** + ‘이 사이트 결제 완료 N명 · 다른 곳 N명 · 남은 자리 N / 수량’ 줄 · 미리보기 ‘슈퍼 얼리버드 선착순 20명(남은 2) 129,000원 …’. 막는 경우: 수량이 1 ~ 100,000 이 아님 · 날짜도 수량도 없음 · 다른 곳 판매 수가 수량보다 많음 · 판매처 메모 없음 · 수량 없이 다른 곳 판매 수 · 수량 단계 뒤 날짜 단계.
- **후기 옮겨 오기** (마스터 › 후기 · 다짐 · 문의 › 후기 탭 › ‘후기 옮겨 오기’ · 예전 `admin.js vdRvImpBar · vdRvImpForm · vdRvImpPrev · saveVodRvImp · vdRvWho` · React `ui/center/MasterDc.jsx` 같은 창 · 같은 HTML): 클래스 · 작성자 이름 · 아이디(선택) · 후기를 받은 날짜(2015년 ~ 오늘) · 별점 · 받은 후기 내용(10 ~ 2,000자) · 받은 곳(와디즈 · 스마트스토어 · 카카오톡 · 오프라인 수강생 설문 · 직접 입력) · ‘다른 곳에서 실제로 받은 후기예요’(늘 빈 칸으로 열려요). 이름은 ‘김OO’, 아이디는 앞 몇 글자 + 별표로 **가려서** 저장(원래 값은 저장하지 않아요) · 창 아래에 상세 페이지 모양 미리보기 · 표에 ‘옮겨 온 후기’ 표시 · 옮겨 온 후기만 고치기 · 지우기. 포인트는 주지 않아요.
- **서버 확인** (`api/_lib/vodaccess.js fixMasterReview` · 규칙은 `shared/price.js impReview` 같은 함수): 마스터도 **회원이 쓴 후기의 글 · 별점 · 이름 · 날짜는 못 고쳐요**(숨기기 · 베스트 · 답변만). 새 후기는 옮겨 온 후기 모양일 때만(서버가 이름 · 아이디를 한 번 더 가리고 · 회원 · 포인트 칸 없이). 회원은 옮겨 온 후기를 고치거나 지울 수 없고, 자기 후기에 ‘다른 곳에서 받은 후기’ 칸을 붙일 수 없어요.
- **상세 페이지 후기** (예전 `vod.js` · React `ProductPage.jsx` · `vod.css .vd-rv-src · .vd-rv-id · .vd-rv-impn · .vd-best-src`): 옮겨 온 후기에 ‘**와디즈에서 받은 후기**’ 표시 · 가린 아이디 · 별점 요약에 ‘다른 곳에서 받은 후기 N개 포함’ · 베스트 후기 카드에도 받은 곳.
- **마스터 판매 수 줄은 적는 대로** (`admin.js vdTierSoldIn` · 줄의 `data-tk` · `admin.css .vda-tier-sold`): 단계 아래 ‘이 사이트 결제 완료 N명 · 다른 곳 N명 · 남은 자리 N / 수량’ 줄을 칸을 고치는 동안(0.2초 뒤 · 미리보기와 같은 때) 적은 값으로 다시 그려요 — 저장 전에도 남은 자리가 바로 보여요(예전 화면 · React 같은 줄). 줄은 단계 칸 폭 전체를 써서 ‘남은 자리’가 중간에 끊기지 않아요.
- **시험**: 단위 시험 `vod-test` 1352/0 · 빌드 통과 · e2e 189/0 (react 47 · reactct 14 · store 29 · pay 16 · routes 51 · short 15 · report 17) · 판매 수 줄을 고친 뒤 reactct 14/14 다시 · 로컬 화면 확인 49/49 (사진 11장: 상세 남은 자리 PC 예전 · 휴대폰 React · 휴대폰 아래 줄 · 마스터 수량 칸 예전 · 잘못 적었을 때 · React · 후기 옮겨 오기 창 · 후기 표 예전 · React · 상세 후기 PC · 휴대폰).
- **운영에 미치는 것**: 코드만 (일회성 작업 없음 · 결제수단 그대로). 단계에 선착순 수량을 넣은 상품이 없고 옮겨 온 후기도 없어서, 마스터가 넣기 전까지 운영 화면 · 결제 금액은 지금과 같아요.
- **운영 배포** (2027-01-01 · main `9650046` · 격차식 얼리버드 `83f7cb3` 도 같이 · Vercel 빌드 READY(약 87초) · 대표님 ‘작업 완료되면 배포까지’): 빌드 기록 ‘새로 할 일회성 작업 없음’ · ‘빠진 기본값 채우기: 바뀐 것 없음’ · 운영 화면 파일이 로컬과 같음(`vod.css` `vd-tier-seat` 13 · `vd-rv-src` · `vd-rv-impn` · `vd-rv-id` · `vd-best-src` / `admin.js` `vdTierSoldIn` 4 · `vda-rv-imp` 23 · `extWhy` 5 · `TIER_LAW` 3 · `impReview` 2 / `admin.css` `.vda-tier-sold` 칸 폭 전체 · `vda-rv-imp` 11 / 스토어 스크립트 `impSrcTxt` 5 · `vd-tier-seat` · `vd-rv-impn` — 모두 로컬 개수와 같음) · 결제수단 그대로(transfer · toss · card · vbank) · 배포 뒤 서버 오류 0.

## 상세 오른쪽 구매 칸 — 격차처럼 깔끔하게 (2026-12-29 · 얼리버드 없이)

- **요청 (12-29 대표님)**: ‘얼리버드는 없이, 기존이 나은 것 같고, 다만 글꼴만 격차처럼 · 이런 식으로 깔끔하게’ + 격차 상세 화면 사진 4장(구매 칸 전체 · 혜택 줄 → 검정 버튼 → 쿠폰 줄 → 문의 줄 · 아이콘 네모에 동그라미). 격차 사이트는 이 개발 환경 네트워크에서 막혀 있어(403) **대표님 사진으로 크기를 재서** 맞췄어요. 격차의 글 · 그림 · 아이콘 · 강사 사진은 쓰지 않았고, **보여 주는 내용은 우리 것 그대로**(제목 · 부제 · 한눈에 보는 정보 · 가격 · 수강권 · 쿠폰 · 환불 · 문의 채널) — 없는 혜택 · 숫자를 새로 만들지 않았어요.
- **글꼴** (Pretendard 그대로 · 크기 · 굵기 · 자간 · 색만): 제목 28px 800 · 자간 −0.04em · #0a0a0a (휴대폰 24px · 폭 640px 이하 23px) · **부제(클래스 한 줄 소개 `p.sub`) 16px 400 #555 — 제목 바로 아래에 새로 보여요** · ✓ 줄 16px 400 #1f1f1f + 얇은 검정 체크 — **‘7강 · 1시간 50분 · 6개월 · 12개월’ 같은 숫자 + 단위만 빨간 굵은 글씨**(날짜 · 장소 · 배송 줄과 두잉고 강의실 줄은 그대로) · 가격 26px 800 · 다짐 · 후기 줄 15px 회색 + `>`.
- **순서**: 뱃지 → [제목 · 부제 · ✓ 줄 · 다짐 · 후기] → 얇은 선 → 가격 → 수강권 → 혜택 줄 → 다짐 쿠폰 → **검정 신청 버튼** · 미리보기 → 쿠폰 줄 → 카카오톡 문의 줄 → 찜 · 공유 → 환불 안내. 카운트다운 아래 있던 ✓ 줄은 제목 아래로 옮겼어요(한 번만 보여요). 칸은 테두리 · 그림자 없이 얇은 선(#ececec)으로만 나눠요 — 크리스마스 빨강 · 흰 줄무늬 띠도 뺐어요.
- **혜택 줄 (새 모양 · 같은 내용)**: 빨간 둥근 네모 아이콘 + ‘빨간 머리말 · 굵은 글 / 회색 설명’. 로그아웃이면 **켜져 있는 가입 쿠폰의 금액 · 기간 그대로**(지금 ‘가입 혜택 · 5,000원 할인 쿠폰 / 가입하면 바로 받아요 · 30일 동안 쓸 수 있어요’ · 전자책 · 종이책은 그 책에 쓰는 쿠폰 이름 + 쿠폰 적용가 · 마스터에서 가입 쿠폰을 끄면 줄이 없어요 — 예전엔 ‘5,000원’ 글자 고정). 쿠폰을 가진 회원 + 수강권 강의면 ‘쿠폰 혜택 · ‘쿠폰 이름’ 쿠폰 / 결제 화면에서 수강권에 적용돼요’. 그냥 가격 강의의 ‘쿠폰 적용가’ 줄 · 재수강 안내 · 산 강의 남은 기간은 그대로.
- **신청 버튼**: 검정(#111) 58px · 18px 800 — 휴대폰 아래 고정 줄 버튼도 검정. **빨강으로 돌리려면** `vod.css` 에서 ‘격차식’ 주석이 달린 `.vd-btn-p` 줄 두 곳(구매 칸 · 휴대폰 아래 줄)만 지우면 돼요.
- **쿠폰 줄**: 분홍 상자 대신 신청 버튼 아래 가운데 한 줄 ‘[빨간 네모] **쿠폰 N장** · 지금 받고 결제할 때 쓰기 >’ + 회색 ‘받은 쿠폰은 결제 화면에서 골라 쓸 수 있어요’ · 다 받은 뒤 ‘**받은 쿠폰 N장** · 결제할 때 적용돼요’ + ‘결제 1건에 쿠폰 1장 · 마이페이지 › 쿠폰에서 볼 수 있어요’. 누르면 예전처럼 쿠폰 받기 창(버튼 하나 그대로 — 받은 뒤 이 줄만 바꿔 끼워요). 마스터 쿠폰 편집의 ‘상세페이지에서 받게 하기’ 안내 글도 새 문구로.
- **카카오톡 문의 줄 (새)**: 노란 네모 + ‘결제 전에 카카오톡으로 물어보세요 / 수강 · 결제 · 환불 궁금한 점을 바로 물어볼 수 있어요 >’(무료 강의는 ‘신청 전에’) — 머리 ‘문의하기’와 같은 운영 카카오톡 채널. 이미 듣는 강의 · 오픈 예정에는 안 보여요.
- **예전 화면 = React**: 같은 함수(`headView` 의 글 조각 · `hiParts` · `pcPerks` · `askRow` · `dlCoupons`)로 같은 모양을 그려요(`vod.js` `pcHead` · `buyCard` · `cpDlBtn` = `ui/store/ProductPage.jsx` `PcHead` · `BuyCard` · `Perks` · `Ask` · `CpBtn`). 이름은 카드의 `perksHtml` · `.vd-perk`, 홈 분야 바로가기 `.vd-tile` 과 겹치지 않게 `pcPerks` · `.vd-bnf` · `.vd-sq` · `.vd-pc-lead` 를 새로 썼어요.
- **테스트**: vod-test 1261개 통과 · 0개 실패 (새 검사 6개: 숫자 조각 · 혜택 줄 경우별 · 혜택 줄 HTML · 카카오톡 문의 줄 · 예전 화면 = React 순서 · CSS 값) · 브라우저 시험 react 47/47 · store 28/28 · reactdg 38/38 (모두 113개 통과) · 빌드 성공 · 로컬 화면 사진 14/14 (손님 · 회원 · PC · 휴대폰 · 예전 화면 · React — 예전 화면과 React 는 같은 모양)
- **운영**: 2026-12-29 대표님 ‘운영 배포해줘’ 뒤 운영 배포 main bd59552 · Vercel READY (운영 주소 모두) · 운영 `vod.css` · `vod.js` · React 화면 코드에 새 구매 칸(혜택 줄 · 카카오톡 문의 줄 · 제목 묶음) 들어간 것 확인 · 상세 페이지 열림(200) · 배포 뒤 서버 오류 0 · 일회성 작업 없음 · 결제 코드와 결제수단 설정은 그대로(얼리버드 없음).

## 홈 팝업 — 화살표 카드 양옆 · 띠 카드 바로 밑 (2026-12-29 · 대표님 요청)

- **요청 (운영 휴대폰 화면 사진에 빨간 표시)**: ‘밑에 있는 화살표를 카드 오른쪽 · 왼쪽으로 · 그 밑 화살표 부분은 아예 없애고 · 그 바로 밑에 오늘 하루 보지 않기 / 닫기 · 이렇게 여백 만들지 말고 훨씬 깔끔하게’.
- **전 (운영 · 휴대폰 412px)**: 카드 아래에 ‹ · 점 두 개 · › 줄이 따로 있고, 그 밑에 띠가 떨어져 있었어요 — 카드와 띠 사이 **1장 58px · 2장 89px**(두 장 높이가 달라 넘길 때마다 틈이 바뀜) · 띠는 카드와 따로 둥근 상자.
- **후 (예전 화면 · React 같은 팝업 — `vod.js popCarHtml · popGo · popCarWire` · `vod.css .vd-pop-car · .vd-pcar-* · .vd-pop-bar`)**:
  - **아래 화살표 · 점 줄 없앰** → 장 번호는 카드 오른쪽 위 작은 알약 **‘1 / 2’**(넘기면 2 / 2 · 알약은 눈으로만 보는 표시이고, 화면 읽기 프로그램은 장마다 붙은 ‘1 / 2 슬라이드’ 안내를 예전처럼 읽어요).
  - **‹ ›** — 휴대폰: 흰 동그라미 32px 가 카드 왼쪽 · 오른쪽 가장자리 **세로 가운데에 반쯤 걸쳐요**(덮개 양옆 여백 24px 라 화면 밖으로 안 나가요 · 누르는 자리는 보이는 동그라미보다 7px 씩 넓게). PC: 예전처럼 카드 바깥 양옆 46px 유리 동그라미(카드 세로 가운데).
  - **‘오늘 하루 보지 않기 | 닫기’ 띠를 카드 바로 밑에 틈 없이** — 카드 위 모서리만 둥글고 띠 아래 모서리가 둥글어 **카드 + 띠가 한 덩어리**(그림자도 덩어리째) · 가운데 얇은 세로선 · ‘닫기’ 굵게.
  - **두 장 높이를 같게** — 강사 모집(정사각) · 런칭 티켓 중 큰 쪽에 맞춰 티켓 윗부분이 늘어나요 → 넘겨도 카드 크기 · 띠 자리가 안 움직여요. 좁은 휴대폰(≤480px)은 티켓 글이 화살표에 가리지 않게 왼쪽 여백 26px.
  - 마스터 › 스토어 팝업 안내 문구도 ‘카드 양옆 화살표 · 밀기로 넘기고(오른쪽 위에 1 / 2) · 카드 바로 밑 닫기 · 오늘 하루 보지 않기’로 (`admin.js`).
- **잰 값 (로컬 · 예전 화면 · React 같음)**: 휴대폰 412px — 카드 364 × 364 · **카드와 띠 틈 0**(1장 · 2장) · 띠 폭 = 카드 폭 · 화살표 가운데 = 카드 왼쪽 · 오른쪽 끝 · 세로 = 카드 가운데(405px) · 장 번호 1/2 → 2/2 · 점 줄 없음. 360px — 카드 312 × 323 · 틈 0. PC 1280px — 카드 440 × 440 · 띠 52px · 틈 0 · 화살표 카드 세로 가운데.
- **테스트**: vod-test **1262개 통과 · 0개 실패**(새 검사 1개 — 점 코드 없음 · 장 번호 · 화살표 자리 · 띠 붙임 · 두 장 높이 · 마스터 안내) · 브라우저 시험 **store 29/29 · react 47/47 (76개 통과 · 0개 실패)** — 슬라이드 팝업 검사에 장 번호 · 틈 0 · 같은 폭 · 두 장 높이 · 화살표 세로 가운데 + **새 휴대폰 412px 검사**(화살표가 카드 가장자리 · 화면 안 · 예전 화면 = React) · 마스터 스위치 검사(한 장이면 화살표 · 장 번호 없음) · 빌드 성공. 로컬 화면 사진 전/후 10장씩(휴대폰 412 · 작은 휴대폰 360 · PC 1280 · 예전 화면 · React · 1장 · 2장 — 잰 값 모두 맞음). 사진을 보고 고친 것: 휴대폰 화살표 34 → 32px · 좁은 휴대폰에서 런칭 티켓 글 · 달력을 안쪽으로(화살표와 안 겹치게).
- **운영**: 2026-12-29 대표님 ‘운영 배포해줘’ 뒤 운영 배포 main 79602b4 · Vercel READY (운영 주소 모두) · 운영 `vod.css` · `vod.js` 에 장 번호(`.vd-pcar-cnt`) 들어가고 점 코드 · 예전 휴대폰 화살표 자리(`calc(50% - 92px)`) 없어진 것 확인 · 첫 화면 열림(200 · 새 배포 · 스타일 주소 `?v=79602b47` 라 휴대폰도 새 파일을 받아요) · 배포 뒤 서버 오류 0 · 일회성 작업 없음 · 결제 코드와 결제수단 설정은 그대로. 함께 올라간 것: 지난 배포 결과 README 메모(b600345 · 설명 글만).

## 마스터 화면 편의

- 서버 자동 백업(데이터 관리)은 5개씩, 활동 기록(운영자 · 활동 기록)은 10개씩 ‹ 1 2 3 4 5 › 번호로 넘겨요.
- 두잉고 탭에도 오른쪽 분할 미리보기가 있어요: 대시보드 ‘두잉고 미리보기’ · 강사 플랫폼 관리 · 메뉴 · 색상 설정 ‘강의실 미리보기’ · 첫 화면 · 사업자 정보 ‘첫 화면 미리보기’. 위쪽에서 두잉고 소개 · 수강생 로그인 · 강사별 수강생 강의실 · 강의 소개 · 무료강의를 골라 봐요(강의실은 강사 미리보기와 같은 미리보기 세션이라 실제 수강생 기록은 바뀌지 않아요).

## 기수 · 일정 설계 (마스터 › 학사 관리 › 기수 · 일정 설계)

- 강사 탭을 고르고(모든 강사) 기수마다 **설계 · 수정** 창에서 기수 이름 · 1주차 강의일 · 커리큘럼 · **진행 주차**(기수마다 · 예: 1기 5주 · 2기 4주, `co.weeks` — 비우면 커리큘럼 전체) · 매주 강의 요일 · 시간 · 입장 링크 · 수강 신청 받기를 정해요. ‘새 기수 설계’로 새 기수도 열어요(마스터만).
- 같은 창의 **이 기수 특별 일정**에 무료 강의 · 오프라인 강의 · 온라인 강의 · 챌린지 · 라이브 Q&A · 보너스 강의 · 초청강사 · 행사 · 공지 날짜를 넣어요(장소나 입장 링크 선택). `content.schedule` 에 `scope: "cohort"` 로 저장돼 그 기수 수강생 홈 ‘다가오는 일정’ · 수업 캘린더에 그대로 보여요. 오른쪽에는 저장 전 수강생에게 보일 일정이 날짜순으로 나와요.
- **미리보기** · ‘저장하고 미리보기’는 오른쪽 분할 화면에 그 기수 수강생 대시보드 · 수업 캘린더를 열어요(미리보기 세션이라 실제 수강생 기록은 안 바뀌어요).
- 강사센터 ‘기수 관리’ 카드의 **일정 설계 · 수정**도 같은 창이에요(강사 · 코치는 있는 기수만 고치고, 새 기수 · 삭제는 마스터). ‘수업 캘린더 › 일정 추가’에도 무료 강의 · 오프라인 강의 종류와 장소 칸이 있어요.
- 기수 삭제: 실제 수강생이 있으면 막아요. 체험용 수강생만 있으면 남은 가장 최근 기수로 옮기고 지워요(체험 계정 유지).
- 바로가기: 전체 기수 일정 · 강사 플랫폼 관리 줄의 ‘기수 · 일정’. 담당자 권한은 ‘전체 기수 일정’을 맡으면 같이 가져요.

- **주차별 강의일 바꾸기 (2026-11-03)**: 설계 창 ‘주차별 강의일 바꾸기’에서 그 주차만 다른 날(예: 5주차는 수요일)을 골라요 — 비우면 매주 강의 요일대로. 기수에 `classDates: { "5": "2026-09-23" }` 로 기본과 다른 주차만 남아요(2주차부터 · 1주차 강의일 뒤). 바꾼 날이 원래 주차 시작보다 빠르면 그 날 주차가 열리고(수강생 강의 · 과제), 과제 마감은 원래 마감과 바꾼 날 중 늦은 날. 기수 카드 주차 칸에 ‘강의 9/23(수)’로 보여요 (`DB.classDate` · `weekOpen` · `weekDeadline` · `baseClassDate`).
- **문대표 기수 일정 (일회성 `2026-11-03-moon-cohort-dates`)**: 1기 1/24(토)~2/21(토) 5주 · 2기 8/29(토)~9/19(토) + 5주차 9/23(수) · 지금 4기(11/21 · c4)를 **3기**로 (4주 압축 과정 · 매주 토 12:00) + 3기 특별 일정 5주차 보너스 강의 12/15(화) · 챌린지 1~4회차 11/25 · 12/2 · 12/9 · 12/16(수). 예시였던 예전 3기(10/1 · c3)는 지우고 체험 수강생은 새 3기로(실제 수강생 · 이용료 기록이 있으면 ‘예전 3기’로 이름만). 처음 예시로 들어간 ‘모든 기수 반복’ 챌린지 · 보너스 강의 4개(예시 문구 그대로일 때만)도 지워요. 강사 소개 페이지 ‘4기 수강 신청하기’ → ‘3기 수강 신청하기’, 11/21 기수 이용료 기록 이름도 3기로. 강의 시간 · 특별 일정 시간은 설계 · 수정에서 넣어요.
- **메인 강사 강의를 주차마다 (2026-11-05)**: 메인 강사 강의는 주마다 날짜 · 시간 · 장소 · 방식이 다를 때가 많아서, 설계 창의 **메인 강사 강의** 표(예전 ‘주차별 강의일 바꾸기’ 자리)에서 주차마다 날짜 · 시작 ~ 끝 · 오프라인/온라인(줌) · 장소(또는 입장 링크) · 주제를 정해요. 비운 칸은 위 **기본 강의 시간(시작 ~ 끝)** · **기본 장소** · 강의 입장 링크 → 강사 기본 정보 순서로 채워요.
  - 저장: 날짜는 그대로 `classDates`(2주차부터 · 기본과 다른 날만), 나머지는 `co.classOver = { "1": { time, end, place, url, mode: "online", topic } }`(빈 칸은 빼고 · 장소 칸에 http 링크를 적으면 입장 링크) · 기수 기본값 `classEnd` · `classPlace`. 끝나는 시간은 시작 시간 뒤여야 하고, 그 주차만 시작을 바꾸고 끝을 비우면 끝은 비워요.
  - 수강생 일정: 주차 강의 제목은 ‘N주차 오프라인 강의 — 주제’(시간을 제목에 붙이지 않고 따로) · 온라인 주차는 ‘N주차 온라인 강의’(강의 날 같은 색 · 기본 장소 안 붙음) · 홈 ‘다가오는 일정’ · 일정 카드 · 이달 목록 · AI 조교 ‘다음 강의’ 답에 **13:30~18:30** · 장소. 계산은 `DB.lectureOf` · 시간 글씨는 `DB.evTime`(예전 화면 · React 같이).
  - 관리 화면: 기수 카드 요약(‘매주 토요일 12:00 · 주차별 따로’) · 주차 줄(‘강의 11/22(일) 09:00~13:30 · 3층’) · 일정 칩 · 강사센터 수업 캘린더 목록 · 표에 시작 ~ 끝.
  - 공개(로그인 전) 기수 정보에는 입장 링크를 빼요(기수 칸 · 주차별 강의 둘 다 · `publicCohorts`).
  - 칸 배치(배포 뒤 점검으로 고침): 한국어 브라우저는 날짜 · 시간을 ‘2026. 11. 21.’ · ‘오후 01:30’으로 써서 칸이 좁으면 글자가 잘렸어요(1024px 노트북 · 휴대폰). 줄 배치를 창 폭이 아니라 **왼쪽 칸 폭**(`.pl-left` `@container`)에 맞춰 바꿔요 — 넓은 PC: 특별 일정은 종류 · 날짜 · 시작 · 끝 한 줄, 메인 강사 강의는 날짜 · 시작 · 끝 · 방식 한 줄 · 중간: 종류 + 날짜 / 시작 · 끝, 날짜 · 시작 · 끝 / 방식 · 장소 · 휴대폰: 날짜 한 줄 · 시작 · 끝 나란히(320px 폰은 하나씩). 설계 창은 1180px까지 넓혀요. 재 본 필요한 폭: PC 글자 14px 날짜 132 · 시간 127, 휴대폰 글자 16px 날짜 149 · 시간 139(px).
- **모든 일정에 끝나는 시간 (2026-11-05)**: 챌린지 · 보너스 강의 · 초청강사 · 온라인 강의 등 특별 일정 줄(설계 창) · 강사센터 ‘수업 캘린더 › 일정 추가’에 끝나는 시간 칸 (`e.end` · 시작 시간이 있을 때만 · 시작 뒤). 수강생 화면엔 ‘19:00~22:00’, 달력 칸은 자리가 좁아 시작만.
- **LIVE 기수 정리 + 문대표 3기 강의 (일회성 `2026-11-05-live-lectures`)**: 문대표 말고는 아직 LIVE 기수가 없어서 다른 강사 기수(그 기수만의 특별 일정도)를 지워요 — 수강생(체험 계정 포함)이나 취소하지 않은 이용료 기록이 붙은 기수는 남기고 결과에 적어요(VOD 수강생은 기수가 따로라 그대로). 문대표는 1기 · 2기 · 3기만. 3기: 1주차 11/21(토) 13:30~18:30 3층 해외 건기식 OT · 2주차 11/22(일) 09:00~13:30 3층 브랜딩 · 3주차 12/5(토) 09:00~13:00 3층 자사몰 · 4주차 12/12(토) 09:00~13:30 2층 자동화 · 5주차 12/15(화) 19:00~22:00 ZOOM 라이브 광고의 모든것(커리큘럼 4주 밖이라 이 기수 특별 일정 ‘온라인 강의’ — 있던 5주차 일정을 고쳐요, 입장 링크 그대로).
## 강사별 정산 비율 · 정산 기준 (마스터 › 매출 · 정산 › 정산 비율 · 가격)

- 비율은 **강사 몫(%)** 이고 종류마다 따로예요: VOD 강의(수강권 · 1년 연장권) · 전자책 · LIVE · 오프라인 · 1:1 코칭권 · TEA TIME (+ 광고비 분담). 기본은 강사 50 : 플랫폼 50, 위 ‘기본 비율’에서 바꿔요. 예: 초이 TEA TIME 100% → TEA TIME 매출은 모두 강사님께.
- ‘비율 정하기’ 창의 **적용 시작일** 0시부터 결제한 주문에 새 비율을 써요. 그 전에 결제한 주문은 그때 비율 그대로(`VOD.rateAt`). 가장 나중에 확정한 비율이 그 시작일부터 앞 확정을 덮어요. 시작일이 아직 안 왔으면 표 · 강사 화면에 ‘예정’으로 보여요.
- 주문 한 건의 비율: 주문에 남은 비율 → 강의별 계약(클래스 수정의 ‘강사 정산 비율’) → 결제한 때의 강사 · 종류별 비율(`VOD.shareVal`). 무통장 입금 확인 때 남기는 비율도 같은 규칙이에요.
- **정산 규칙 (2026-11-03 · 하나로 고정)**: **정산 기준액 = 할인 전 판매가 − 온드미디어 RS − PG 결제 수수료**(결제수단별 `settings.pgFee`, 기본 카드 · 간편결제 3.3% · 계좌이체 2% · 가상계좌 건당 300원 · 무통장 0) → **정산액 = 정산 기준액 × 강사 비율(기본 50%)** − 그 달 광고비 강사 분담. 정산액은 부가세가 들어 있는 금액이에요. **사업자** 강사는 정산액 그대로 지급하고 강사님이 (주)두고홀딩스에 정산액(부가세 포함)으로 세금계산서를 발행해요. **개인(3.3%)** 강사는 정산액 ÷ 1.1(부가세 전 금액)에서 사업소득 3.3%를 떼고 지급해요. 예) 1,000만 원 판매 → RS · PG 빼고 500만 원 → 강사 250만 원 · 사업자 250만 원 지급(세금계산서 250만 원) · 개인 250만 ÷ 1.1 = 2,272,727원 − 3.3% 74,990원 = 2,197,737원 지급. `VOD.taxMode()` 는 늘 `"std"`(`VOD.insBase` · `VOD.pgFeeOf`), 마스터 › 정산 비율 · 가격의 ‘정산 기준’ 카드는 이 규칙과 예시를 보여 주기만 해요. 예전 방식(gross · net · supply)으로 확정한 명세서는 확정 때 숫자 그대로예요. 계약서 양식 제6조도 같은 규칙이에요. 체험 계정 주문(0원 · `demo`)은 정산에 넣지 않아요.
- 같은 탭 ‘강사별 가격’에서 강사를 고르면 그 강사 클래스의 정가 · 판매가 · 1:1 코칭권(가격 · 횟수) · TEA TIME(가격 · 시간)을 한 줄씩 바로 고쳐요. 수강권 기간별 가격 · 할인 마감은 클래스 수정에서.
- 강사가 많아도 길어지지 않게 ‘강사별 정산 비율’은 **5명씩**, ‘강사별 가격’은 **강의 5개씩** 번호(‹ 1 2 3 ›)로 넘겨요(다른 강사를 고르면 1쪽부터, 넘기면 그 목록 맨 위로). 휴대폰에서는 비율 칸마다 종류 이름(VOD 강의 · 전자책 · 종이책 · LIVE · 오프라인 · 1:1 코칭권 · TEA TIME · 광고비 분담)이 붙은 작은 칸 3개씩으로 보여요.
- 강사센터: DOOGO CLASS 대시보드 ‘내 수익 쉐어’ · 판매 정산 ‘내 정산 비율’에 같은 숫자가 보이고, **정산 달력**(메뉴 ‘정산 달력’)에서 날짜마다 VOD · 전자책 · LIVE · 코칭권 · TEA TIME 이 몇 개 팔려 정산 예정이 얼마인지 봐요(날짜를 누르면 주문 · 비율 · 정산액).
- TEA TIME 은 Zoom(온라인 화상)으로만 진행해요. 서버(`api/vod-pay`)도 신청을 늘 온라인으로 받아요.

## 코치 메뉴: LIVE 두잉고 / VOD 두잉고 (2026-11)

- 코치마다 **담당 두잉고**를 골라요: **LIVE 두잉고**(기수 · 주차 · 과제로 운영하는 프로그램) · **VOD 두잉고**(DOOGO CLASS에서 VOD를 산 수강생) · **둘 다**. 강사센터 › 코치 관리 › 코치 수정 창에서 담당을 고르면 그쪽 메뉴 묶음만 보여요(둘 다면 두 묶음). 담당이 아닌 쪽 메뉴는 체크해 두어도 열리지 않아요(저장할 때도 빼요).
- **LIVE 두잉고 메뉴**: 운영(수강생 관리 · 기수 관리 · 과제 검수 · 1:1 요청 답변) · 수강생 화면 콘텐츠 18개 · 홍보(무료강의 페이지 · 강사 소개 페이지). 빠른 선택: 과제 · 문의만 / 운영 전체 / 모두 선택 / 모두 해제.
- **VOD 두잉고 메뉴**: 운영(VOD 수강생 · 1:1 코칭 답변 · TEA TIME 신청) · **매출 (보기만)**(VOD 판매 내역 · 무료 LIVE · 온/오프라인 판매 · 판매 정산 · 정산 달력) · VOD 강의실 꾸미기(VOD 강의 · 수업 자료 · 기본 정보(LIVE와 함께 씀) · 메뉴 구성 · 시작 가이드 · 업데이트 소식 · FAQ · 실습 체크리스트 · 용어 사전 · 강의 자료함 · 응원 영상 · 1:1 상담 채널 · 제휴 혜택 · 추가 메뉴). 빠른 선택: 코칭 · TEA TIME만 / 운영 + 매출 / 모두 선택 / 모두 해제. VOD 강사가 직원을 코치로 두고 매출 확인 · TEA TIME 일정 확정 · 1:1 코칭 답변을 맡길 때 써요.
- VOD 강의실 꾸미기 메뉴는 LIVE 메뉴와 이름이 같아도 열쇠가 따로(`v-notices` …)라서, LIVE 코치는 VOD 강의실을, VOD 코치는 LIVE 강의실을 고치지 못해요. 서버도 같은 표로 문서 안에서 맡은 쪽만 받아요: `content` 는 LIVE 칸 / VOD 강의실(`vod` · `vodBy`), `ins` 는 LIVE 메뉴(`menu`) / VOD 메뉴(`menuVod` · `menuVodBy`).
- 코치센터: LIVE 코치는 두잉고 탭, VOD 코치는 DOOGO CLASS 탭으로 바로 열리고(탭 스위치 없음), 둘 다 맡은 코치만 탭을 오가요. 대시보드에 ‘내가 맡은 메뉴 · LIVE(VOD) 두잉고’ 카드(다른 탭 메뉴는 이름만). VOD 코치 대시보드 · 1:1 코칭 · TEA TIME 화면의 매출 숫자는 매출 메뉴를 맡았을 때만 보여요.
- **매출은 보기만**: 판매 정산 화면에서 코치는 정산 계좌 등록 칸 · ‘세금계산서 발행 완료’ 버튼이 없고(정산 유형만), 서버도 코치에게는 강사 계좌 · 사업자번호 · 이메일을 보내지 않아요(`access.js` coachIns). 정산 내역(`vpo:<강사>`)은 판매 정산 · 정산 달력을 맡은 코치만 읽고 고치지는 못해요. 계약 · 서류 · 코치 관리 · VOD 강의 연결은 강사님만.
- **TEA TIME 저장 고침**: 예전에는 강사가 TEA TIME 일정을 확정 · 진행 완료해도 그 강사 화면에만 남고 서버에 저장되지 않았어요. 이제 강사와 TEA TIME 코치가 자기 클래스 주문의 TEA TIME 칸만 저장해요(확정 날짜 · Zoom 링크 · 진행 완료 · 다시 잡기 — 금액 · 결제 · 회원 칸은 그대로, 취소 · 환불 요청은 강사만, `vodaccess.js` fixStaffTea). 같이 고친 것: VOD 강의 · 수업 자료를 맡은 코치는 그 강사 VOD 커리큘럼만 저장해요(전에는 코치가 고쳐도 서버에 안 갔어요). 1:1 코칭 답변만 맡은 코치도 답변이 저장돼요(전에는 서버가 막았어요).
- 주문 공개 범위: 그 강사 클래스 주문(이름 가림)은 강사와 VOD 쪽 메뉴(VOD 수강생 · 1:1 코칭 · TEA TIME · 매출)를 맡은 코치만 받아요. LIVE 코치에게는 VOD 주문 · 정산 문서가 내려가지 않아요.
- 예전 코치(담당 칸 없음): VOD 메뉴가 하나라도 있으면 ‘둘 다’, 없으면 ‘LIVE’로 읽어요(둘 다면 예전처럼 같은 이름의 VOD 강의실 메뉴도 열림). 문대표 코치들은 일회성 작업 `2026-11-03-moon-coaches-live` 로 LIVE 담당이 돼요(담당 칸이 빈 코치만 · 메뉴 체크는 그대로).
- 표는 `coach-perms.js` 한 곳(화면 `admin.js` · `db.js` 와 서버 `api/_lib/auth.js` · `access.js` · `vodaccess.js` 가 함께 씀 — `index.html` 에서 `db.js` 보다 먼저, 배포 함수 `includeFiles` 에도 들어 있어요). 테스트: `node scripts/vod-test.js` 22번.

## 강사 영역: LIVE 두잉고 / DOOGO CLASS(VOD) 나누기 (2026-11)

- 강사마다 열린 영역이 있어요(`ins.tracks` — `{ live, vod }`, 칸이 없으면 예전 강사라 둘 다 열림 · `DB.tracksOf`).
  - **VOD 강사**: 마스터 › 강사 입점 문의의 두고 파트너스 지원 → **‘VOD 강사로 등록’** (또는 강사 플랫폼 관리 › ‘VOD 강사 등록’) — 기수 · 1인 수강료 · 1기 시작일 없이 강사센터 계정(이름 + 전화번호 뒷자리)만 만들어요. DOOGO CLASS 탭만 열리고 두잉고(LIVE) 탭은 자물쇠.
  - **LIVE 강사**: 두잉고 첫 화면 ‘강사 입점 문의’ → **‘LIVE 플랫폼 만들기’** (또는 ‘새 강사 플랫폼 (LIVE)’) — 지금처럼 문대표 플랫폼 구성 · 1기 · 1인 수강료. 두잉고 탭만 열리고 DOOGO CLASS 탭은 자물쇠.
  - **둘 다**: 문대표처럼 두 탭이 다 열려요. 예전 강사(문대표 · 부알남 · 갓농부 · 초이)는 둘 다 열린 그대로예요. 마스터 › 강사 플랫폼 관리 › ‘수정’의 **열린 영역** 체크로 바로 열고 잠글 수 있고, 목록의 ‘열린 영역’ 칸에 보여요.
- 강사센터: 잠긴 탭은 자물쇠 아이콘(탭 아래 ‘… 입점 신청하기’ 버튼도). 누르면 그 영역 **입점 신청 팝업** — 두잉고(LIVE)는 두잉고 첫 화면 입점 문의와 같은 칸, DOOGO CLASS는 두고 파트너스 지원서의 핵심 칸(활동명 · 강의 분야 · 열고 싶은 클래스 · 클래스 주제 · 노하우 · 오픈 시기 · 판매가). 보내면 `POST /api/public { action: "track-apply" }`(로그인한 강사 본인만 · 처리 중인 같은 신청은 한 번만 · 이미 열린 영역은 거절)가 입점 문의(`inq:<id>`, `addTo` = 강사 · `want` = live | vod)로 저장하고 강사 계정에 ‘신청 중’(`trackReq`)을 남겨요. 잠긴 영역 메뉴를 주소로 열어도 자물쇠 안내 화면이에요(DOOGO CLASS 판매 메뉴 포함).
- 마스터 › 강사 입점 문의: ‘기존 강사 · LIVE 두잉고(DOOGO CLASS) 열기 신청’ 표시 → **‘열어 주기’**를 누르면 그 영역이 열리고 신청은 ‘계약 완료’, 5단계가 ‘… 열기’로 끝나요. ‘계약 안 됨’으로 바꾸면 강사님이 다시 신청할 수 있어요. 마스터가 강사센터를 대신 볼 때 자물쇠를 누르면 바로 열어 줄 수 있어요.
- 서버: 강사가 보내도 `tracks` · `trackReq` 는 서버 값 그대로(`access.js` INS_MASTER). 방문자 · 수강생이 받는 강사 계정에서는 연락처(`contact`) · 정산 정보(`vodSettle`) · 신청 표시를 빼요(전에는 정산 계좌가 공개 강사 계정에 들어 있었어요). 코치도 연락처는 안 받아요.
- LIVE 두잉고가 잠긴 강사(VOD 강사)는 수강생 로그인 강사 고르기 · 두잉고 첫 화면 강사진 · 강의 소개 · 무료강의 목록에 나오지 않아요(`DB.liveInstructors`). VOD 수강생은 DOOGO CLASS에서 들어와요.
- 코치: 강사님 영역이 잠긴 쪽은 코치 담당으로 고를 수 없어요(코치 수정 창에서 자물쇠). VOD 클래스 관리의 강사 고르기에는 ‘DOOGO CLASS 잠김’이 붙어요.
- 테스트: `node scripts/vod-test.js` 23번.

## 강사 입점 → 강사센터 계정 (2026-11-06)

- 흐름: 지원서(DOOGO CLASS ‘두고 파트너스’ = VOD · 두잉고 첫 화면 ‘강사 입점 문의’ = LIVE) → 마스터 › 강사 입점 문의에서 열람 · 상담 · **계약 완료** → 카드의 **‘VOD 강사로 등록’ / ‘LIVE 플랫폼 만들기’** → 지원서의 **이름 = 아이디**, **전화번호 뒷자리 4자리 = 비밀번호**로 강사센터 계정이 바로 열려요(사용 중). VOD 는 DOOGO CLASS 탭만(두잉고 LIVE 자물쇠), LIVE 는 두잉고 탭만(DOOGO CLASS 자물쇠). 등록이 끝나면 결과 창에 아이디 · 비밀번호와 **강사님께 보낼 안내**(강사센터 주소 · 아이디 · 열린 메뉴 — 비밀번호 숫자는 안 넣어요)가 나와요(‘안내 복사’).
- 처리할 일: 계약 완료인데 아직 계정을 안 만든 새 강사 문의도 ‘처리할 일’에 남아요(`inqTodo`) — 등록까지 끝나야 빠져요(예전엔 계약 완료로 바꾸는 순간 목록에서 빠져서 등록 버튼을 찾기 어려웠어요). 계약 완료로 바꾸면 토스트로 다음 할 일(등록)을 알려 줘요.
- 카드의 **강사센터 계정 칸**(`inqRegHtml` — 예전 화면 · React 같은 조각): 아이디 · 비밀번호(뒷자리) · 사용 중/멈춤 · 열린 영역 · 연결된 VOD 클래스(또는 LIVE 기수) · ‘로그인 안내’ · ‘강사 계정 수정’. 연결된 계정이 지워졌으면 ‘연결된 강사 계정을 찾지 못했어요’ + 다시 등록 버튼(예전엔 연결 표시 `iid` 만 보고 버튼을 숨겼어요). 진행 칸 5단계는 계정이 정말 있을 때만 끝(파트너센터는 예전처럼 `iid`).
- **스토어 클래스 연결**: 두잉고 계정 없이(강사 키 `ext:이름`) 먼저 올린 클래스(예: 셀러훈)를 그 강사 계정으로 옮겨요 — 등록 창(지원서 이름 · 활동명과 같으면 미리 체크)이나 계정 칸의 ‘스토어 클래스 연결’. 클래스 강사(`iid`)와 함께 `ext:이름` 키로 쓰던 스토어 노출(`insOff`) · 정산 비율(`insRates`) · 강사진 순서(`homeRails` teach) · 지급 기록 키도 새 계정으로 옮겨요. 이미 팔린 주문도 그 강사 정산에 들어가요(창에 건수). 마스터 저장 때 가격표(`vcat`)가 다시 올라가 VOD 수강생 강의실(`dg`)도 열려요. 두잉고 첫 화면의 VOD 강사 카드는 그대로(`home.js` vodOnly 가 VOD 강사 계정도 보여요) · 예전 강사 페이지 주소(`#/vod/teachers/ext:이름`)도 그 강사로 열려요. 마스터 › 강사 스토어 노출의 ‘두잉고 계정 없는 강사’에도 연결 안내가 붙어요.
- 겹침: 같은 이름(띄어쓰기 무시 — 서버 로그인 `auth.norm` 과 같게) + 같은 뒷자리로 로그인하는 강사 · 코치가 있으면 만들지 않아요(VOD 등록 · LIVE 만들기 · 강사 수정) — 겹치면 ‘강사’ 탭 로그인이 다른 계정으로 들어가요.
- 서버: 두잉고(LIVE)가 잠긴 강사(VOD 강사로만 등록)는 기수 수강 신청(`/api/public` signup)을 받지 않아요(예전 강사 · 칸 없음은 그대로).
- 테스트: `node scripts/vod-test.js` 23번 · 화면 `node scripts/e2e/run.js onboard`(지원서 → 계약 완료 → 등록 · 클래스 연결 → 강사 로그인 자물쇠 · LIVE 반대 · 겹침 · 지워진 계정 — 예전 화면 · `E2E_SERVER=next E2E_REACT=1` React 화면 모두).

- 스토어 머리띠(2026-11-06): 아래 줄 오른쪽 ‘DOOGO CLASS 소개 · 두잉고 · **강사센터** · 문의하기’ — 강사센터는 `#/center`(로그인 안 했으면 강사센터 로그인, 했으면 대시보드). 1023px 이하(휴대폰 · 태블릿)는 머리띠 오른쪽 줄이 숨고 ‘메뉴’(전체 메뉴) › DOOGO CLASS 묶음의 두잉고 바로 아래 ‘강사센터 (강사 · 코치 로그인)’ · 바닥 DOOGO CLASS 칸(두잉고 → 강사센터). (탭 줄 오른쪽 고정 버튼은 2026-11-06 써 보고 뺐어요) 태블릿(640~959px)은 머리띠 검색창이 눌려 ‘두고 파트너스’ 위로 겹쳐서 숨겨요(검색은 ‘전체 카테고리’ 맨 위). 예전 화면(`vod.js`) · React(`ui/store/Shell.jsx`) 같게.

- 두잉고 / 두고클래스 색 (2026-11-06): 고른 쪽 손잡이가 **두잉고 = 파란색**(`#2563eb` 그라데이션) · **두고클래스(DOOGO CLASS) = 빨간색**, 글자는 흰색. 스토어 · 두잉고 첫 화면 바꾸기(`.site-sw` · `vod.css`)와 강사센터 · 마스터 ‘관리 영역’(`.a-trk-sw` · `admin.css`) 모두 같게 — 문대표 NZ 테마도 DOOGO CLASS 는 빨간색(예전 네이비 손잡이 뺌). 맨 앞이 손잡이(`<i>`)라 글자 색은 `:first-of-type` 으로 잡아요.

- 로그인 · 로그아웃 손질 (2026-11-06): 두잉고 강의실 로그인(`/login`)의 두고클래스 탭 · 스토어 로그인(`/vod/login`)의 DOOGO CLASS 로고를 카드 가운데로. 두잉고 강의실 로그인 위쪽 큰 버튼은 고른 탭을 따라 ‘두잉고 홈페이지 이동하기’(`#/doinggo`) ↔ ‘두고클래스 홈페이지 이동하기’(`#/vod`) — 예전 화면은 `app.js` `homeBigTo` · 탭을 바꿀 때 `svcSwitch` 가 글자 · 주소를 바꿔요 · React 는 `ui/dg/Login.jsx`. **로그아웃은 어디서 하든 세 쿠키(`dc_s` 수강생 · `dc_a` 강사센터 · `dc_v` 회원)를 모두 풀어요**(`/api/auth` `{action:"logout", which:"all"}` — 강사센터 · 두잉고 강의실 · 스토어 로그아웃 모두 `"all"`). 예전에는 자기 쿠키만 풀어서, 같은 브라우저로 회원 로그인한 뒤 강사센터에서 로그아웃하면 스토어에 ‘체험회원님’이 남았어요. 테스트: `vod-test.js` 23번 · `e2e/run.js logins`(회원 + 강사센터 → 강사센터 로그아웃 → 스토어 ‘로그인’ · 두잉고 VOD 강의실 로그아웃 → 스토어 회원도 풀림).
- 강사센터 휴대폰 아래 탭 (2026-11-06): **전체(메뉴) 맨 왼쪽 · 가운데 동그란 ‘홈’ = 대시보드**(`#/center`) · 양옆에 나머지 탭 — LIVE ‘전체 · 수강생 · 홈 · 과제 검수 · 1:1’, VOD ‘전체 · VOD 수강생 · 홈 · 판매 · 코칭’. 동그란 홈은 두잉고(LIVE) 파랑 · 두고클래스(VOD) 빨강(`.bw-tr-live` / `.bw-tr-vod` · `home.css`). 권한으로 탭이 빠져도 홈이 가운데에 오게(짝수면 끝에 빈 칸 `.bw-tab-sp`). 예전 화면 `admin.js` · React `ui/center/Shell.jsx` 같게.
- 강사센터 머리띠 미리보기 버튼 (2026-11-06): 이름은 **‘수강생 화면’**(VOD 탭 PC 는 ‘VOD 수강생 화면’) — 휴대폰도 아이콘 + ‘수강생 화면’ 한 줄. 같은 날 다른 곳의 ‘수강생 화면 미리보기’ · ‘수강생 화면 보기’ 글자도 모두 ‘수강생 화면’으로(대시보드 · 메뉴 구성 · 사이드 카드 · 오른쪽 분할 제목 · 일정 미리보기 버튼).
- 메뉴 묶음 제목 (1차 카테고리 · 2026-11-06): 강사 · 코치 · 마스터 · 파트너 · 온드미디어 센터의 왼쪽 메뉴 묶음 제목(`.a-nav-label`)을 **진하게(13px · 800) + 왼쪽 색 막대 + 오른쪽 가는 선**으로. 막대 색은 관리 영역 탭을 따라 두잉고 파랑 · 두고클래스 빨강(`.a-side:has(.a-trk-sw.at-live/.at-vod)`), 탭이 없는 센터(파트너 · 온드미디어)는 센터 기본 색. 수강생 강의실(두잉고)은 묶음 제목이 없어서 **1차 메뉴를 진하게**(700 · 진한 글자 · 하위 메뉴는 500), 하위 메뉴가 열린 1차 메뉴는 왼쪽에 강사 색 막대(`styles.css`).
- 머리띠 로고 = 관리 영역 탭 (2026-11-06): 마스터 · 강사센터 · 코치센터에서 관리 영역 탭이 **DOOGO CLASS 면 머리띠 로고도 빨간 DOOGO CLASS 글자 로고**(`assets/brand/doogo-class-word.svg` · 누르면 `#/vod`), 두잉고면 두잉고 로고(`#/doinggo`). 마스터 옆 이름표는 두 탭 모두 ‘마스터 관리자’(로고가 영역을 보여 줘서). 좁은 폰(≤380px)은 로고를 조금 줄여 머리띠가 한 줄에 들어가요. 예전 화면 `admin.js` · React `ui/center/Shell.jsx`(`dcL`) 같게.
- 강사 플랫폼 관리 · 열린 영역 칩 (2026-11-06): ‘두잉고 LIVE’ = 파랑(`.a-pill.trk-dg`) · ‘DOOGO CLASS’ = 빨강(`.a-pill.trk-dc`) — 관리 영역 탭 · 첫 화면과 같은 색. 휴대폰 카드에서 긴 알약은 칸 안에서 줄을 바꾸고(‘처음 데이터 숫자 그대로’ 빨간 표시는 같은 날 뺐어요), 머리 버튼(강의실 미리보기 · VOD 강사 등록 · 새 강사 플랫폼 (LIVE))은 글자 길이대로 줄을 바꿔 채워요(예전엔 한 줄에 셋을 억지로 나눠 겹쳤어요 · `.a-head-actions` 휴대폰).
- 문구 (2026-11-06): 입점 카드 · 연결 창의 ‘스토어 클래스’를 ‘두고클래스’로 — ‘두고클래스 연결’ 버튼 · ‘두고클래스 강의를 ○○ 계정으로’ 창 · ‘두고클래스에 두잉고 계정 없이 올린 클래스’.
- **알림(토스트) 한 줄** (2026-11-07): 화면 아래 검은 알림을 한 줄로 — ① 문구: 알림 · 저장 안내(`toast` · `commit` · `notify` 등) 530여 개 중 긴 것 210여 개를 핵심만 남겨 줄였어요(예: ‘오래 사용하지 않아 안전을 위해 로그아웃했어요. 다시 로그인해 주세요.’ → ‘오래 사용하지 않아 로그아웃됐어요.’ · ‘…저장을 눌러야 반영돼요.’ → ‘…저장해 주세요.’). 예전 화면(`admin.js` · `app.js` · `vod.js` · `main.js`) · React(`ui/`) 같은 문구. ② 모양(`styles.css`): 휴대폰은 화면 폭에 맞춰 넓게 · 아래 탭 막대 위(84px) · 13px, 글자는 줄을 바꾸지 않고 넘치면 12px(`t-sm`), 그래도 넘치면 그때만 두 줄 — `icons.js` `toastFit`(#toast-root 에 붙는 알림을 지켜봐요). 측정: 지금 문구 전부를 360px · 390px 폰에서 띄워 보면 이름 자리에 세 글자를 넣어도 360px 에서 두 개만 두 줄(숫자가 들어가면 한 줄) · 390px 은 모두 한 줄.
- **DOOGO CLASS › 강사 관리** (`#/center/master/vod-ins` · 2026-11-06): DOOGO CLASS 탭 왼쪽 메뉴 ‘강사 · 크리에이터’ 묶음 맨 위. DOOGO CLASS에서 파는 강사(DOOGO CLASS 탭이 열렸거나 클래스가 있는 두잉고 계정)와 계정 없는 크리에이터(`ext:이름`)를 카드 한 장씩 — **한 쪽에 2명**, 아래 쪽 번호(1 · 2 · 3 …)로 넘겨요(강사가 많아도 가볍게):
  - 무엇을 파는지 — 종류별 클래스 수 · 클래스마다 판매 상태 · 가격 · 판매 수(4개까지 + 나머지는 VOD 클래스 관리) · 누적 / 이번 달 판매 · 지급일.
  - 정산 — 파는 종류의 강사 몫 비율 · 광고비 분담 · 계약 메모(‘정산 비율’ 버튼 = 정산 비율 · 가격의 같은 창) · 정산 유형 · 계좌 등록 여부 · 연락처.
  - 계정 · 정보 수정(`vins-edit`) — 강사 이름(아이디) · 전화번호 뒷자리(비밀번호) · 보이는 이름 · 연락처 · 이메일 · 상태(운영 중 / 로그인 중지) · 정산 유형(개인 3.3% / 사업자 — 정하면 ‘마스터가 정함’, 확정한 명세서는 그대로). 같은 이름 + 뒷자리 계정은 막아요(`loginTaken`).
  - 스토어 노출 끄기 · 켜기(`insOff` — 예전 ‘강사 스토어 노출’과 같은 스위치) · 강사센터 접속 · 정산 명세.
  - **강사 삭제**(`vins-del`): 클래스 · 주문이 있으면 지우지 않고 계정을 ‘삭제됨’(`status: "removed"`, `removedAt`)으로 — 강사센터 로그인 막힘(서버는 `active` 만 로그인) · 스토어 노출 끔(새로 못 삼) · 이미 산 회원은 내 강의실에서 계속 수강 · 강사님 VOD 두잉고 강의실은 닫힘 · 주문 · 정산 기록과 이번 달 판매분 정산은 그대로. 아래 ‘삭제한 강사’에서 되살리기(`vins-restore` · 로그인 · 스토어 노출 다시). 클래스 · 주문이 하나도 없으면 계정을 바로 지워요. 두잉고(LIVE) 기수 · 수강생도 있는 강사는 계정은 두고 DOOGO CLASS 탭만 닫고 스토어에서 내려요(플랫폼째 지우기는 두잉고 › 강사 플랫폼 관리 › 플랫폼 삭제). 삭제한 강사는 VOD 클래스 강사 고르기 목록에서 빠지고, 두잉고 강사 플랫폼 표에는 ‘삭제됨’으로 보여요.
  - 운영자 권한은 ‘강사 플랫폼 관리’(`master/instructors`)와 같아요. React 화면은 예전 본문을 React 틀 안에 그대로(`legacyPage`). 테스트: `e2e/run.js onboard` 5단계(메뉴 · 로고 · 카드 → 뒷자리 · 정산 유형 수정 → 새 뒷자리 로그인 → 삭제(로그인 막힘 · 스토어 숨김) → 되살리기).

## 강사 정산: 무엇이 팔렸는지 (상품 종류 탭 · 2026-11-03)

- 마스터 › 강사 정산 위에 **상품 종류 탭**(전체 · VOD 강의 · 전자책 · 종이책 · LIVE · 오프라인 · 1:1 코칭권 · TEA TIME, 숫자 = 그 달 건수)이 있어요. 탭을 고르면 그 종류를 판 강사만 남고, 위 요약 줄에 그 종류의 강사 수 · 건수 · 판매가 · 강사 정산액이 보여요.
- 강사 이름 아래에 종류별 칩(예: ‘전자책 1건 · 29,000원’), 판매가 아래에 PG 수수료, 세금 칸에 부가세 빼기 · 3.3%가 보여요. 명세서 창 · 강사센터 판매 정산 카드에도 **상품 종류 표**(건수 · 판매가 · 정산액)가 있어요. 예전에 확정한 명세서는 주문 목록(ids)으로 종류를 다시 계산해요. 명세 CSV 에 상품 종류 · 결제수단 · PG 수수료 · 정산 기준액 · 정산 비율 칸이 있어요.

## React 화면 (Next.js 전환 4-4 ~ 6단계 · 2026-11-04 시작)

화면을 하나씩 **React(Next.js)로 새로 만들고, 다 만든 화면만 켜요.** 꺼져 있으면 예전 화면(index.html) 그대로예요. 두고클래스 정식 홍보 전에 6단계(강사센터 · 마스터)까지 옮기는 게 목표예요.

- **어디에:** 화면 코드 `ui/`(저장소 맨 위) · 화면 틀 `app/(react)/layout.js` · 화면 고르기 `ui/App.jsx` · 주소 넘기기 `proxy.js` · 옮긴 화면 목록 `class/shared/screens.js`
- **어떻게 열려요:** 켜진 화면 주소(예: `/vod/my`)로 들어오면 `proxy.js` 가 React 화면 틀(`/n/vod/my` — 주소창은 그대로)을 보내요. 틀은 예전 index.html 과 같은 CSS · 같은 공용 스크립트(주소 · 데이터 · 아이콘 · 약관 · `main.js`)를 같은 순서로 받아요(빌드 때 만든 `public/index.html` 에서 목록을 읽어요).
- **나눠 맡기:** 서버 연결 · 로그인 맞추기 · 자동 로그아웃 · 다른 사람이 바꾼 내용 다시 그리기는 예전처럼 `main.js` 가 하고, **그리기만 React** 가 해요(`window.ReactApp.go`). 계산(가격 · 진도 · 쿠폰 · 배지 …)과 데이터 저장(db.js 동기화)은 예전 코드(`window.VOD` · `DB`)를 그대로 빌려 써서 결과가 어긋나지 않아요 — 화면을 다 옮기면 이 계산을 공용 모듈(`class/shared/`)로 옮겨요. React 화면 틀(`<body data-react>`)에서는 예전 스토어 화면 이벤트가 돌지 않아요.
- **오가기:** React 화면 ↔ 예전 화면으로 옮겨 가면 `main.js` 가 페이지를 새로 불러요(서버가 맞는 쪽을 보내요). 링크 · 주소 모양(`#/vod/…`)은 예전과 같아요.
- **아직 옮기지 않은 작은 조각:** 클래스 썸네일 그림(thumbArt)은 예전 코드 그대로 넣어요(`ui/lib/Raw.jsx` — 옮기면 지워요).
- **버튼 · 저장:** 쿠폰 등록 · 1:1 문의 · 회원 정보 저장 · 카카오 연결처럼 서버와 주고받는 일은 예전 처리 함수(`VOD.doCoupon` · `doInquiry` · `doAcct` · `kakaoLink` …)를 그대로 불러요. 돈이 걸린 주문 처리(입금 대기 주문 취소 `ordCancelDo` · 0원 신청 취소 `ordCancel0Do` · 환불 요청 `doRfReq` · 요청 취소 `rfUndoDo` · 바로 취소 `rfNowInfo` + `rfCancel` · 배송지 바꾸기 `doShipEdit`)는 예전 화면의 클릭 처리에서 함수로 빼서 예전 화면 · React 화면이 같은 함수를 써요. 폼 안 바꾸기(배송 요청사항 · 결제수단 · 동의)도 `VOD.formChange` 하나. 그 함수가 끝에 부르는 ‘다시 그리기’(`render`) · ‘팝업 닫기’(`closeModal`)는 React 화면 틀에서 React 로 넘어가요.
- **처음 그리기 전에:** 스토어 영역은 결제 · 로그인 설정(`/api/vod-config`)을 받은 뒤 그려요(`VOD.reactBoot` = 예전 `VodApp.mount` 와 같은 일). 받기 전에 그리면 쿠폰 받기 · 결제가 서버를 거치지 않는 시안 방식으로 처리돼요 — 4-4 시험에서 찾았고, 11/4 마스터 환불 버그와 같은 종류예요.
- **예전 HTML 칸의 바꾸기:** React 의 onChange 는 React 가 그린 칸에만 와서, 예전 HTML 로 넣은 칸(결제 화면의 수강권 줄 · 무통장 상자 · 배송지 칸)은 폼에 브라우저 change 를 직접 달아 `VOD.formChange` 로 보내요 — 4-4 시험에서 찾았어요(수강권을 바꿔도 금액이 그대로였어요).
- **새로 불러도 알림 그대로:** React 화면 ↔ 예전 화면 · 영역을 옮기려고 새로 부를 때 떠 있던 알림(로그아웃했어요 · 오래 사용하지 않아 로그아웃 …)을 새 페이지에서 이어서 보여 줘요(`main.js` `dc:toasts`).
- **켜고 끄기:**
  - 모두: Vercel 환경 변수 `DC_NEXT=all` · 몇 개만: `DC_NEXT=vod-my` (쉼표) · 하나만 끄기: `DC_NEXT_OFF=vod-my` — 바꾸면 다시 배포
  - 이 브라우저만: 아무 주소 뒤에 `?dc_next=all`(켜기) · `?dc_next=off`(모두 끄기) · `?dc_next=vod-my` — 쿠키 `dc_next` 로 90일 기억, 주소에서는 지워요
- **같은 모양인지 확인:** 화면 테스트 `react`(Next.js 서버에서만)가 같은 시험 DB · 같은 회원으로 예전 화면(`dc_next=off`)과 React 화면(`dc_next=all`)의 `#root` 구조(태그 · 속성 · 글자)를 PC · 휴대폰에서 줄마다 비교해요. 다르면 실패해요. 모든 화면 테스트를 React 화면을 켠 채로: `E2E_SERVER=next E2E_REACT=1 node scripts/e2e/run.js`
- **옮긴 화면:**

| 화면 키 | 주소 | 내용 | 상태 |
|---|---|---|---|
| `vod-my` | `/vod/my` · `/vod/my/<메뉴>` | 두고클래스 마이페이지 메뉴 전부 — 홈 · 내 강의실 · 무료강의 · VOD 강의 · 1:1 코칭 · TEA TIME · 전자책 · LIVE · 오프라인 · 오픈 알림 · 찜 · 관심 부업 · 결제 대기 · 주문 · 결제 내역(영수증 · 환불 규정 · 바로 취소 · 환불 요청 · 요청 취소) · 종이책 배송 조회(배송지 바꾸기 · 취소 · 반품 · 교환) · 쿠폰 · 포인트 · 내 수강 후기 · 다짐 한마디 · 내 배지 · 회원 정보 수정 · 기기 관리 · 고객센터 · 1:1 문의 (+ 머리띠 · 전체 카테고리 · 내 계정 메뉴 · 전체 메뉴 · 바닥 · 아래 메뉴) | 미리보기 · 운영은 꺼짐 |
| `vod-auth` | `/vod/login` · `/vod/signup` · `/vod/dg` | 두고클래스 로그인 · 회원가입(탭 [두잉고 · 두고클래스] · 두잉고 강사 고르기 · 카카오 · 비밀번호 찾기 · 자주 묻는 질문 · 봇 막기) · 두잉고 VOD 강의실 고르기 | 미리보기 · 운영은 꺼짐 |
| `vod-order` | `/vod/order/<번호>` | 주문 확인 (결제 · 신청 · 입금 대기 완료 · 휴대폰 결제에서 돌아오기) | 미리보기 · 운영은 꺼짐 |
| `vod-checkout` | `/vod/checkout/<클래스>` | 주문 · 결제 (수강권 · 코칭권 · TEA TIME · 종이책 · 무료 신청 — 금액 다시 계산 · 결제는 예전 함수 `coPaint` · `doPay` 그대로) | 미리보기 · 운영은 꺼짐 |
| `vod-learn` | `/vod/learn/<클래스>/<강의>` | VOD 강의실(영상 · 강의 노트 · 첨부 · 커리큘럼 · 완료하기 — 두잉고 강의실이 열린 VOD 는 두잉고로) · 전자책(표지 · 목차 · PDF) · LIVE · 오프라인 입장 안내(남은 시간) | 미리보기 · 운영은 꺼짐 |
| `vod-home` | `/` · `/vod` | 스토어 홈 (배너 — 끝에서 처음으로 같은 방향 · 5초마다 · 멈춤 · 밀기 / 카테고리 아이콘 / 홈 화면 섹션 — BEST · 학습 시스템 · 전자책 · 분야별 탭 · NEW · 무료 LIVE · 얼리버드 · 프리미엄 · 무료 · 오픈 예정 · 다루는 부업 찜 · 강사진 — PC · 휴대폰 모두 한 줄 슬라이드 · 좌우 화살표 · 끌기 · 밀기로만 넘어가요(자동으로 안 넘어가요)) · 공개 화면 | 미리보기 · 운영은 꺼짐 |
| `vod-product` | `/vod/p/<클래스>` | 클래스 상세 (배너 · 미리보기 창 · 별점 · 소개 · 강의 정보 · 추천 · 코멘트 / 가격 카드 — 수강권 · 코칭권 · 쿠폰 받기 창 · 수강신청 · 찜 · 공유 / 탭 · 소개 · 강사 · 수강권 · 커리큘럼 · 후기 쓰기 · 다짐 · 공감 · 강의 정보 · FAQ · 환불 규정 · 함께 보는 클래스 / 휴대폰 결제 막대 · 옵션 창) — 계산은 예전 `productView` · `buyView` · `planView` · `fbarView` · `ctaOf`, 쿠폰 · 후기 · 다짐은 `cpGet` · `doReview` · `doPledge` · `plUp` · `plDel` · 공개 화면 | 미리보기 · 운영은 꺼짐 |
| `vod-list` | `/vod/c/<분야 · all · soon · best · new · free>` · `/vod/search?q=` | 전체 클래스(종류 탭 · 분야 · 정렬 · 줄 넘기기) · 오픈 예정 · BEST · 새로 열린 · 무료 특강 · 검색 · 공개 화면 | 미리보기 · 운영은 꺼짐 |
| `vod-teachers` | `/vod/teachers` · `/vod/teachers/<강사>` | 강사진(이름 · 분야 · 초성 검색 — 다른 화면에 다녀와도 남아요) · 강사 페이지 · 공개 화면 | 미리보기 · 운영은 꺼짐 |
| `vod-about` | `/vod/about` | DOOGO CLASS 소개 (숫자 · 흐르는 줄 멈춤 · 슬라이드 · 강사진) · 공개 화면 | 미리보기 · 운영은 꺼짐 |
| `vod-partners` | `/vod/partners` · `?tab=family` · `/vod/partners/apply` | 패밀리 · 파트너스(위 탭 — 왼쪽 파트너스(기본) = 두고 파트너스 소개 · 오른쪽 패밀리 `FamilyTab.jsx`) · 지원서(섹션 5개 · 쓰던 내용 기억 · 확인 · 보내기는 예전 함수 `ptIssues` · `ptSubmit`) · 공개 화면 | 미리보기 · 운영은 꺼짐 |
| `vod-legal` | `/terms` · `/privacy` · `/refund` · `/vod/legal/<약관>` | 약관 및 정책 (목차 · 인쇄 · 사업자 정보) · 공개 화면 | 미리보기 · 운영은 꺼짐 |

| `dg-home` | `/home` | 두잉고 강의실 홈 — 기수(LIVE) 버전(인사 · 메인 강의 · 시작 가이드 · 오늘 LIVE · 응원 영상 · 성장 단계 · 이번 주 · 진행률 · 다가오는 일정 · 이어서 할 과제 · 공지 · 빠른 이동) · VOD 버전(이어서 학습 · 다른 강의 · 수강 기간 · 1:1 코칭 · TEA TIME) + 강의실 틀(머리띠 · 왼쪽 메뉴 · 막힐 땐 · 세계 시계 · AI 조교 · 아래 메뉴) · 5단계 | 미리보기 · 운영은 꺼짐 |
| `dg-learn` | `/curriculum` · `/curriculum/<강의>` · `/missions` · `/missions?kind=` · `/missions/<주차>` · `/missions/<주차>/<과제>` | 두잉고 강의(주차 카드 · 강의 한 편 — 시청 완료 · 메모) · 과제 목록(전체 · 종류별 · 주차 — 유형 · 진행 상태 탭 · 과제 양식) · 과제 하나(글 · 사진 · 링크 제출 · 자동검수 결과 · 제출 이력 · 다른 수강생 우수 과제) · 잠긴 주차 · 5단계 | 미리보기 · 운영은 꺼짐 |
| `dg-board` | `/schedule` · `/notices(/<공지>)` · `/qna` · `/qna/requests(/new · /<요청>)` | 일정(달력 — 앞뒤 달 · 날짜 고르기 · 오늘 · 이번 달 한눈에) · 공지(목록 · 본문 사진 · 영상 · 읽음 표시 · 모두 읽음) · Q&A(FAQ 분류 · 검색) · 1:1 요청 · VOD 1:1 코칭 질문(목록 · 쓰기 — 사진 첨부 · 등록 · 취소) · 5단계 | 미리보기 · 운영은 꺼짐 |
| `dg-lib` | `/docs` · `/library(/<분류>(/<자료>))` · `/library/file?tool=calculator` · `/bot` | 서류 준비(단계 체크) · 자료실(분류 · 전자책 · 자료 파일 · VOD · 시니어 가이드 · 수업 자료 모음 — 들어올 때 이용 안내 팝업 · 열람자 표시) · 마진 계산기(내 제품 마진표 — 저장 · 불러오기 · 지우기) · AI 조교 전체 화면 · 5단계 | 미리보기 · 운영은 꺼짐 |
| `dg-more` | `/motivation` · `/channels` · `/partners(?tab=)` · `/certificate` · `/replays(/<영상>)` · `/showcase` · `/notes` · `/glossary` · `/page/<메뉴>` | 동기부여(영상 고르면 그 자리 재생) · 1:1 소통채널 · 제휴채널(분류 탭) · 수료증(PDF · 강사 미리보기) · 라이브 다시보기(주차 칩 · 다 봤어요) · 모범 과제(사진 크게 보기) · 학습 노트(주차 회고 자동 저장 · 내려받기) · 용어 사전(분류 · 검색 · 초성 색인) · 추가 메뉴 · 5단계 | 미리보기 · 운영은 꺼짐 |
| `dg-vod` | `/vodclass` · `/vodclass/<강의>(/<회차>)(?t=초)` · `/vodclass/notes` | VOD 버전 강의 목록(진도 · 업데이트 · 기간 끝난 강의) · 극장형 강의실(영상은 한 번만 — 워터마크 · 전체 화면 / 목차 · 내 노트 · 자료 탭 · 노트 종류 · 영상 시간 · 거르기 · 고치기 · 할 일 · 지우기 · 코칭 질문 보내기 · 완료하고 다음 강의) · 내 노트 모음(검색 · 내려받기 · 복사 · PDF) · 5단계 | 미리보기 · 운영은 꺼짐 |
| `dg-login` | `/login(?tab=vod)` | 두잉고 강의실 로그인 — 강사 고르기(이름 · 분야 · 초성 검색) · 이름 + 전화번호 뒷자리 · 두고클래스 탭(VOD 회원 이메일 · 카카오 · 사람 확인) · 수강 신청 · 로그인 안내 · 약관 팝업 · 강사 바꾸기 · 5단계 | 미리보기 · 운영은 꺼짐 |
| `ct-login` | `/center/login` | 강사센터 로그인 — 탭(강사 · 코치 · 마스터 · 패밀리) · 번호 보기 · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-dash` | `/center` | 강사센터 틀(머리띠 · 왼쪽 메뉴 · 관리 영역 탭 · 휴대폰 아래 메뉴) + 대시보드(강사 · 코치 · VOD 두잉고) · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-ops` | `/center/students` · `cohorts` · `reviews` · `questions` · `billing` · `contract` | 수강생 관리 · 기수 관리 · 과제 검수 · 1:1 요청 답변 · 다음 기수 신청 · 계약 · 서류 · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-content` | `/center/brand` · `menus` · `pages` · `free` · `landing` · `curriculum` · `missions` · `schedule` · `notices` · `faq` · `guide` · `docs` · `channels` · `coaches` · `partners` · `library` · `motivation` · `replays` · `showcase` · `glossary` · `notes` | 기본 정보 · 메뉴 구성 · 추가 메뉴 · 수강생 화면 콘텐츠 편집 화면 · 코치 관리 · 무료강의 · 강사 소개 페이지 편집 · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-vod` | `/center/vod-students` · `vodlink` · `vod` · `vod-live` · `vod-cal` · `vod-settle` · `coaching` · `teatime` · `ops-notices` · `vodlessons` | VOD 수강생 · VOD 강의 연결 · VOD 판매 내역 · 무료 LIVE · 온/오프라인 판매 · 정산 달력 · 판매 정산 · 1:1 코칭 답변 · TEA TIME · 운영팀 공지 · VOD 강의 · 수업 자료 · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-master` | `/center/master` · `master/instructors` · `students` · `health` · `notices` · `site` · `data` · `calendar` · `sla` · `reports` · `plan` · `menus` · `billing` · `certs` · `contracts` · `staff` · `rs` · `partners` · DOOGO CLASS `dc` · `vod` · `vod-ship` · `vod-refund` · `vod-inquiries` · `vod-members` · `vod-sales` · `vod-rank` · `vod-ads` · `vod-settle` · `vod-rates` · `vod-crm` · `vod-crm/<회원>` · `vod-seg` · `vod-msg` · `vod-crm-rp` · `vod-classes` · `vod-classes/<클래스>` · `vod-home` · `vod-display` · `vod-media` · `vod-media-rs` · `vod-media-pay` · `vod-recruit` | 마스터 두잉고 · DOOGO CLASS 메뉴 · 회원 상세 · 클래스 세팅 · 운영자 계정(맡지 않은 버튼 · 링크는 숨김) · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-partner` | `/center/partner` · `partner/inquiries` · `refer` · `kit` · `notices` · `guide` · `instructors` · `earnings` · `payouts` · `settings` | 파트너센터 (영업 파트너 RS) · 6단계 | 미리보기 · 운영은 꺼짐 |
| `ct-media` | `/center/media` · `media/links` · `calendar` · `orders` · `payouts` · `guide` · `settings` | 온드미디어 센터 (YouTube 채널 팀 RS) · 6단계 | 미리보기 · 운영은 꺼짐 |

- **두잉고 강의실(5단계):** 화면 코드 `ui/dg/` · 계산 · 처리는 예전 app.js 를 그대로 빌려 써요(`window.DGA` — 상태 · 메뉴 구성 · 진행률 · 가이드 · AI 조교 `sendChat` …). 그리기 전에 예전 `render()` 처음에 하던 로그인 확인 · 꺼진 메뉴 · VOD 강의실 고르기 · 테마를 `DGA.prep` 으로 해요(`ui/App.jsx`) — 로그인 전이면 로그인 화면으로. React 화면 틀에서는 app.js 의 클릭 처리가 돌지 않고, app.js 가 부르는 다시 그리기(`render` · 대화 새로 고침)는 React 로 넘어가요. 테스트 `reactdg` 가 기수 · VOD 수강생으로 예전 화면과 모양을 비교해요.
- **강사센터 · 마스터(6단계):** 화면 코드 `ui/center/` · 계산 · 저장 · 처리는 예전 admin.js 그대로(`window.ADM`). 그리기 전 세션 · 로그인 · 역할별 주소 확인은 `ADM.prep`(예전 `render()` 처음과 같은 함수) — 결과는 `ADM.last`. 강의실과 달리 **버튼(data-action) · 폼 · 팝업은 admin.js 의 document 이벤트가 React 화면에서도 그대로 받아요**(처리 끝의 `render()` 가 React 에 다시 그리라고 알려요 · 팝업은 예전처럼 `#modal-root`). 그래서 admin.js 처리 코드에서 React 가 그린 칸의 내용을 직접 바꾸면 안 돼요 — 바꾸려면 `render()` 를 부르세요(예외: 예전 HTML 그대로 넣은 칸 `Isl` 안쪽 · 빈 오류 문구 칸 · 페이지 편집기의 ‘저장하지 않은 변경’ 글자 칸). 칸을 많이 적는 편집 화면(무료강의 · 강사 소개 페이지 · 클래스 세팅)은 적는 동안 다시 그리지 않고, 버튼으로 다시 그릴 때마다 칸을 지금 편집 중인 값으로 새로 그려요(예전 화면이 본문을 통째로 다시 그리던 것과 같은 결과). 운영자(스태프) 계정은 `staffStrip` 이 React 화면에서는 칸을 빼지 않고 숨겨요(`data-staff-cut` · 보이기 전에) — 그래서 운영자 계정 화면은 다시 그릴 때마다 본문을 새로 그려요. 화면은 모두 React 로 옮겼어요 — 마스터가 다른 탭 메뉴 주소로 온 때만 React 틀 안에 예전 본문 HTML 그대로(`ADM.legacyPage`). 테스트 `reactct` 가 강사 · 코치 · VOD 탭 · 마스터 화면을, `reactpm` 이 파트너센터 · 온드미디어 센터(마스터가 화면에서 만든 계정으로 로그인)를 예전 화면과 모양 · 누르기로 비교해요. 왼쪽 메뉴 숫자를 지울 때도 React 화면이면 `navBadgeGone` · `refreshInqBadges` 가 React 에 다시 그리라고만 해요.
- **공개 화면(검색 · 공유):** 목록에 `pub` 표시가 있는 화면은 React 화면 틀이 원래 주소로 예전과 같은 미리보기 정보(제목 · 설명 · 대표 주소 · 공유 그림 · 구조화 데이터 · 검색용 안내 글 `seo-static`)를 서버에서 넣어요(`api/_lib/pagemeta.js` 그대로). 회원 화면은 검색 제외(`noindex`). 테스트가 예전 화면과 같은 값인지 봐요.
- **그리기 전에 (스토어):** 예전 `render()` 가 그릴 때마다 처음에 하던 무료 LIVE 일정 맞추기(`VOD.syncFreeLive`)를 React 화면도 그리기 전에 해요(`ui/App.jsx`) — 안 하면 무료 LIVE 썸네일 날짜가 예전 화면과 달라져요 (React 화면만 켠 시험에서 찾음).
- **움직임:** 제목 글자 새김 · 스크롤 등장 · 숫자 올라가기는 `ui/lib/motion.jsx`(`<Eg>` · `useMotion`) — 예전 `egSplit` 이 만든 모양을 처음부터 React 가 그리고, 숫자는 글자 칸 값만 바꿔요(React 가 그린 글자를 갈아 끼우지 않아요). 주소를 옮겨 처음 그릴 때만 움직이고, 다시 그릴 때는 바로 보여요(예전과 같음).
- **긴 글 화면(소개 · 파트너스 · 학습 시스템 그림):** 예전 화면이 그린 출력을 JSX 로 바꿔 옮겼어요(손으로 옮겨 적다 틀리지 않게) — 데이터로 바뀌는 곳(숫자 · 강사 · 분야 · 날짜 · 카카오 주소)만 React 계산으로 바꿨어요.

## 결제 — 토스페이먼츠 (2026-11-11 포트원에서 바꿈)

포트원 연동 코드(`api/_lib/portone.js` · 포트원 결제창 · 포트원 웹훅)는 지웠어요. 결제 · 승인 · 조회 · 취소 · 웹훅은 `api/_lib/toss.js` + `api/vod-pay.js`, 결제창은 `vod.js` `pgReal` (React 결제 화면도 같은 함수).

| 환경 변수 | 값 |
| --- | --- |
| `TOSS_CLIENT_KEY` | 토스페이먼츠 개발자센터 › API 키 › 클라이언트 키 — 미리보기 `test_ck_…` · 운영 `live_ck_…` (공개 값 · 화면으로 가요) |
| `TOSS_SECRET_KEY` | 같은 화면의 시크릿 키 `test_sk_…` · `live_sk_…` (**비밀** · 클라이언트 키와 한 세트) |
| `TOSS_METHODS` | 결제 화면에 열 결제수단 (쉼표로 · 화면 순서는 늘 퀵계좌이체 → 토스페이 → 네이버페이 → 카카오페이 → 카드 → 가상계좌) — `transfer`(퀵계좌이체) · `toss`(토스페이) · `naver` · `kakao` · `card`(카드/간편결제) · `vbank`(가상계좌) · 비우면 `card,vbank` · **운영 지금 `transfer,toss,card,vbank`** (2026-12-14 운영 `/api/vod-config` · 네이버페이 · 카카오페이는 토스 실제 결제창에서 열리는 걸 `scripts/toss-pay-check.js` 로 본 뒤에 — 위 ‘네이버페이 · 카카오페이 ‘승인’ 연락 → 실제 토스 결제창 확인’) |
| `TOSS_VBANK_HOURS` | 가상계좌 입금 기한(시간 · 기본 72) |
| `TOSS_ESCROW` | `on` — 토스 에스크로(구매안전서비스) 신청 뒤: 종이책도 퀵계좌이체 · 에스크로 결제 배송 등록 (운영 2026-11-24 켬) |
| `TOSS_VARIANT` | 결제위젯 키(gck)일 때만 결제 UI variantKey (기본 `DEFAULT`) |

- **운영 라이브 (2026-11-24)**: 토스페이먼츠 계약 완료 — 상점아이디(MID) `doogoclass` · 계약 결제수단 **신용카드 · 계좌이체 · 토스페이** · 정산 월정산+4영업일 · 과세 ‘부분면세’. Vercel **Production** 에 `TOSS_CLIENT_KEY`(라이브 **API 개별 연동 키** `live_ck_…`) · `TOSS_SECRET_KEY`(`live_sk_…` · Sensitive) · `TOSS_METHODS=card`(카드/간편결제 창 — 토스페이 포함) → 같은 날 탈잉처럼 목록으로 `TOSS_METHODS=transfer,toss,card` 로 바꿨어요(다음 배포부터 · 미리보기는 화면 보기용 `card,transfer,vbank,naver,kakao,toss`). 가상계좌 · 네이버페이 · 카카오페이는 계약되면 `vbank` · `naver` · `kakao` 를 더해요(계약 안 된 수단을 열면 결제창 오류). 미리보기(시험용 DB)는 화면 보기용 임시 키 그대로 — 라이브 키를 미리보기에 넣지 않아요. 결제위젯 키(gck) · 보안 키 · 머트 키는 쓰지 않아요.
  - 토스 개발자센터 › 웹훅에 `https://www.doogoclass.com/api/vod-pay?hook=toss` (`PAYMENT_STATUS_CHANGED`) 등록 — 토스 상점관리자에서 직접 취소한 결제도 주문에 반영돼요.
  - 책(종이책 · 전자책) 면세 금액(`taxFreeAmount`)은 아직 보내지 않아요 — 지금은 모두 과세로 잡혀요(세무 확인 뒤 추가).
  - **탈잉처럼 결제수단 목록 (2026-11-24)**: 계약 결제수단에 맞춰 `TOSS_METHODS=transfer,toss,card` → 결제 화면 **퀵계좌이체 · 토스페이(toss pay 표시) · 카드/간편결제** 세로 목록 (처음엔 카드). 토스페이는 **간편결제 자체창**(`card.flowMode: DIRECT` · `easyPay: TOSSPAY`)이라 토스 앱 · 창이 바로 떠요 · 퀵계좌이체는 토스 계좌이체 창(`TRANSFER` — 은행 고르고 계좌 비밀번호 · 현금영수증은 결제창에서). 주문 결제수단은 `transfer` · `toss`(카드/간편결제 창에서 토스페이로 내도 `toss`) — 회원 바로 취소 · 마스터 환불은 토스 결제 취소로 계좌 · 토스페이에 바로 돌려줘요(환불 계좌 안 물어요).
    - **종이책(배송 상품)은 퀵계좌이체를 빼요** — 현금 결제(계좌이체)로 배송 상품을 팔면 구매안전서비스(에스크로)가 필요해서(전자상거래법). 화면 `payOpts(p)` 가 종이책이면 `transfer` 를 빼고, 서버 `vod-pay.js prepare` 도 배송 상품 + `transfer` 는 409 ‘종이책은 퀵계좌이체로 결제할 수 없어요’ (전자책 · VOD 는 그대로). → **에스크로를 켜면(`TOSS_ESCROW=on`) 종이책도 퀵계좌이체** (아래).
  - **토스 에스크로 (구매안전서비스 · 2026-11-24 대표님 신청)** — Vercel `TOSS_ESCROW=on` (상점관리자 › 이용 정보 › 결제·부가서비스 › 결제수단별 ‘에스크로’ 신청 뒤).
    - 켜면 종이책 결제 화면에도 퀵계좌이체가 나와요(`/api/vod-config` `toss.escrow` · 서버 prepare 도 같게). 결제창은 `useEscrow` 를 보내지 않아 **구매자가 토스 창에서 에스크로를 고르는** 기본 그대로예요(법: 소비자가 고를 수 있으면 돼요). 안내 문구 ‘현금영수증 · 에스크로(구매안전서비스)는 결제창에서 고를 수 있어요’.
    - 에스크로로 낸 결제는 승인 응답의 `useEscrow` · `escrowKey` 를 주문 `pg.escrow` · `pg.escrowKey` 에 남기고, **배송을 등록해야 자동확정 기한이 시작돼 정산돼요** (토스 v2 API `GET /v2/escrows/{escrowKey}` → `POST /v2/deliveries`):
      - 배송 없는 상품(VOD · 전자책 · 코칭권 — 구매자가 VOD 퀵계좌이체에서 에스크로를 고른 경우) → 결제 완료 때 바로 **직접 전달(DIRECT · 구매자 · 받은 시각)** 로 등록.
      - 종이책 → 마스터 ‘종이책 주문 · 배송’에서 **발송 처리 · 송장 엑셀 올리기**를 하면 저장 뒤 서버(`vod-pay escrowShip`)가 **택배(SHIPMENT · 택배사 코드 · 송장 · 발송 시각)** 로 등록 · 송장을 고치면 배송 수정. 택배사 이름 → 토스 코드: CJ대한통운 CJ · 우체국택배 PO · 한진택배 HJ · 롯데택배 LOTTE · 로젠택배 LG · 경동택배 KD · CU/GS25 편의점택배 CN (`toss.js CARRIER`).
      - 결과는 주문 `pg.escrowDlv { st: ok | err, how, ids, car, inv, at, err }` — 주문 카드에 ‘에스크로 결제’ 줄(발송 전 안내 · 등록됨 · 실패 이유)과 **‘토스에 다시 등록’ / ‘토스에 송장 등록’** 버튼(예전 화면 = React). 실패해도 결제 · 주문은 그대로.
    - 에스크로 거래는 구매확정 전 **부분 취소가 안 돼요**(토스 규칙) — 그 사이 환불은 전액 취소만 돼요(부분 환불을 누르면 토스 오류 문구가 그대로 보여요). 구매자 취소 요청 수락 · 구매확정 메일 재발송은 토스 상점관리자에서.
    - 테스트: `vod-test.js` 18) 에스크로 VOD 퀵계좌이체 → 직접 전달 등록 · 두 번 와도 한 번 · 등록 실패 → 결제 그대로 · 마스터 다시 등록 · 마스터만 / 19) TOSS_ESCROW → 종이책 퀵계좌이체 · 발송 전 409 · CJ 택배 등록(코드 · 송장 · 한국 시각) · 같은 송장 한 번 · 송장 수정 → 배송 수정 · 모르는 택배사 · 에스크로 아닌 주문 건너뜀.
    - **운영 배포 확인 (2026-11-24 · main `4486c38`)**: Vercel `TOSS_ESCROW=on`(운영 · 미리보기) · 빌드 기록 `[pay] 토스페이먼츠 연결 확인: 됐어요 … 결제수단: transfer, toss, card · 라이브 키` · 결제 대조 1건 맞음 · 운영 `/api/vod-config` = `methods: [transfer, toss, card] · escrow: true · test: false` · 운영 `vod.js` 에 에스크로 · 로고 코드 · `assets/vod/pay-tosspay.png` 200 · 서버 오류 0. 토스 에스크로 승인 전이면 결제창에 에스크로 선택이 안 보일 수 있어요(결제는 그대로 돼요).
  - **결제 수단 배지 · ‘준비 중’ 칸 (2026-11-24 · 탈잉처럼)**: 토스페이 · 네이버페이 · 카카오페이 배지를 모두 공식 그림으로 작게 — `vod.js PAY_BD`(그림 · 화면 가로 · 세로 px: 토스페이 15px · N Pay 17px · 카카오 pay 20px · React 결제 화면도 `X.PAY_BD`) · `assets/vod/pay-npay.png` · `pay-kakaopay.png`(대표님이 준 탈잉 그림을 다듬음). 토스에 추가 신청한 네이버페이 · 카카오페이(`PAY_SOON`)는 서버 `TOSS_METHODS` 에 아직 없으면 목록 **맨 아래에 흐리게 ‘준비 중’**(누를 수 없음 · 서버도 409) — 승인돼 `TOSS_METHODS` 에 넣으면 제자리(토스페이 다음)로 올라가요.
  - **토스페이 로고 (2026-11-24)**: 결제 수단 ‘토스페이’ 옆 배지를 공식 로고 그림(`assets/vod/pay-tosspay.png` · 대표님이 준 로고를 투명 배경 · 높이 19px 로 다듬음)으로 — 예전 화면 = React · e2e `pay` 가 그림이 실제로 뜨는지 확인.
    - 웹훅은 꼭 필요하진 않아요(카드 · 계좌이체 · 토스페이는 결제창에서 돌아올 때 바로 승인) — 다만 토스 상점관리자에서 직접 취소한 결제를 주문에 반영하려면 위 웹훅 주소(`PAYMENT_STATUS_CHANGED`)를 등록해 두면 좋아요.
    - **운영 배포 확인 (2026-11-24 · main `5643dd0`)**: 빌드 기록 `[pay] 토스페이먼츠 연결 확인: 됐어요 (시크릿 키 맞음) · 결제창(구버전 · 결제수단: transfer, toss, card) · 라이브 키` · 결제 대조 1건 맞음(대표님 시험 카드 결제 → 전액 환불 · 토스 CANCELED) · 운영 `/api/vod-config` = `methods: [transfer, toss, card] · test: false` · 운영 `vod.js` 에 새 목록(PAY_ORD · 종이책 퀵계좌이체 빼기 · TOSSPAY) · 서버 오류 0.
    - 네이버페이 · 카카오페이 · 삼성페이는 대표님이 토스에 추가 신청(2026-11-24) — 승인되면 `TOSS_METHODS=transfer,toss,naver,kakao,card` 로 바꾸고 배포(코드 그대로 · 삼성페이는 따로 버튼 없이 카드/간편결제 창 안에 나와요). → 2026-12-14 토스 ‘승인’ 연락 — 하지만 같은 날 실제 결제창 확인에서 둘 다 아직 ‘지원되지 않는 간편결제 수단’이라 운영은 그대로예요(위 ‘네이버페이 · 카카오페이 ‘승인’ 연락 → 실제 토스 결제창 확인’ · 열리면 그때 값은 가상계좌까지 `transfer,toss,naver,kakao,card,vbank`).
    - 테스트: `vod-test.js` 18) TOSS_METHODS 순서(운영 `transfer,toss,card`) · 퀵계좌이체 결제 → 결제수단 계좌이체 · 은행 이름 · 토스 조회 · 바로 취소 / 토스페이 버튼 결제 · 취소 / 19) 종이책 퀵계좌이체 409 · 토스페이 OK / 35) 화면 코드 모양 — e2e `pay` (퀵계좌이체 · 토스페이 · 네이버페이 · 카카오페이 · 카드 · 가상계좌 순서 · 배지 · 퀵계좌이체 안내 · 종이책엔 퀵계좌이체 없음 · TOSSPAY · TRANSFER 로 결제창 · 예전 화면 = React).
  - **운영 배포 확인 (2026-11-24 · main `b23fff9`)**: 빌드 기록 `[pay] 토스페이먼츠 연결 확인: 됐어요 (시크릿 키 맞음) · 결제창(구버전 · 결제수단: card) · 라이브 키` · 결제 대조 0건 · 운영 `/api/vod-config` = `mode: window · methods: [card] · test: false` · 서버 오류 0. 대표님 실제 결제 · 환불 시험 대기.

- **결제 화면 (탈잉처럼 · 2026-11-11):** 세로 목록 — 실시간 계좌이체 · 네이버페이(N Pay 표시) · 카카오페이(pay 표시) · 카드/간편결제 · 가상계좌 입금 · 무통장 입금, 처음엔 카드를 골라 둬요. 고른 수단 바로 아래 안내(카드: 할부 개월 수는 다음 결제창에서 · 무이자 ‘(무)’ 표시 / 가상계좌: 입금 계좌 · 기한). 네이버페이 · 카카오페이는 **간편결제 자체창**(`card.flowMode: DIRECT` · `easyPay: NAVERPAY | KAKAOPAY`)이라 그 앱 · 창이 바로 떠요. 네이버페이 · 카카오페이를 열면 카드 칸 이름이 ‘카드/간편결제’(통합결제창에서 토스페이 · 페이코 같은 다른 간편결제도).
- 키 종류에 따라 저절로: API 개별 연동 키(ck · sk) → 위처럼 우리 화면에서 고르기 / 결제위젯 연동 키(gck · gsk) → 토스 창 하나에서 고르기(결제수단 칸 하나 `tp`). **운영 사이트에 시험 키(test_)** 를 넣으면(토스 심사) 결제창은 열리지만 서버가 승인하지 않고 결제 화면에 ‘실제로 결제되지 않아요’ 안내.
- 흐름: `prepare`(서버가 금액 계산 · 결제 대기 주문 · 토스 orderId `pay_…`) → 결제창 → 첫 화면으로 돌아옴(`?paymentKey&orderId&amount`) → `complete` 가 금액을 확인하고 토스 **승인**(10분 안 · 멱등키) → 결제 완료(가상계좌는 입금 대기). 결제창을 닫으면 `failUrl` → 결제 대기 주문은 ‘결제 안 됨’.
- **웹훅** `https://www.doogoclass.com/api/vod-pay?hook=toss` (토스 개발자센터 › 웹훅 · `PAYMENT_STATUS_CHANGED` · `DEPOSIT_CALLBACK`) — 본문은 믿지 않고 토스에 다시 조회해 맞춰요. 가상계좌 입금은 승인 때 받은 `secret` 이 같아야 해요. 모르는 결제 키(조회 404)면 200 으로 받아 넘겨요.
- 주문 결제수단: 고른 수단(card · transfer · vbank · naver · kakao) — 카드/간편결제 창에서 토스페이로 내면 `toss`, 다른 간편결제면 `easy`(간편결제사 이름은 `pg.easy`). 주문 `pg` = `{ pv: "toss", st, paymentKey, payMethod, txId, receiptUrl, card, approveNo, easy, bank, issuedAt, cancel }` (카드 번호는 토스가 가린 값 그대로 · 웹훅 비밀값은 결제 묶음 `vpay:` 에만).
- 환불: 카드 · 간편결제 · 계좌이체 → 토스 결제 취소(부분 취소 `cancelAmount`) · 가상계좌 → 회원 환불 계좌(`refundReceiveAccount` · **토스 은행 코드 두 자리** `shared/refund.js` BANKS — 예전 영문 · 세 자리 코드도 바꿔 줘요)로 토스가 송금(‘환불 진행 중’ → 결제 조회에서 끝남으로) · 입금 전 가상계좌 취소 → 결제 취소로 계좌 닫기(멱등키 없이 — 토스는 같은 멱등키의 첫 응답을 오류까지 15일 동안 돌려줘요).
- 배포할 때마다 빌드 기록에 `[pay] 토스페이먼츠 연결 확인`(없는 결제를 한 번 조회해 시크릿 키가 맞는지 · 키 짝이 맞는지만 · 아무것도 바꾸지 않아요)과 **결제 대조**(`api/_lib/payaudit.js` — 최근 토스 결제 30건 ↔ 주문 상태 · 금액 합계 · 취소 금액 · 읽기만)가 남아요. ‘확인 필요’ 가 나오면 마스터 › 주문 · 결제 › 주문의 ‘토스 결제 조회’로 맞춰요.
- **무통장 입금 받기 (2026-11-11):** 마스터 › 전시 · 쿠폰 · 설정 › 정산 · 입금 설정의 ‘무통장 입금 받기’(`settings.bankMode`) — **자동**(기본: 토스 **라이브 키**가 들어가면 결제 화면에서 무통장이 사라지고 서버도 새 무통장 주문을 막아요 · 시험 키 · 키 없음이면 받아요) · **늘 받기** · **받지 않기**. 결제 화면 `vod.js bankOpen` · 서버 `_lib/bank.js open` 이 같은 규칙. 이미 들어온 무통장 주문(입금 확인 · 입금 전 취소 · 환불 송금)은 이 값과 상관없이 끝까지 처리돼요. 새 결제는 가상계좌로(입금 확인 · 현금영수증 · 환불을 토스가 해요).
- **무통장 현금영수증 신청 (2026-11-11):** 회원이 무통장 결제 때 고른 소득공제(휴대폰) · 지출증빙(사업자등록번호)은 주문 `cashRcpt` 에 남아요 → 마스터 주문 목록 **‘현금영수증’ 탭**(발급 대기 · 발급 취소 필요만 · 신청이 하나라도 있을 때 보여요) · 결제 칸 ‘현금영수증 발급 대기 / 발급 완료’ · 주문 상세(용도 · 번호 · 금액 = 같은 입금으로 함께 산 주문까지 · **‘현금영수증 발급 완료’** · 발급 뒤 환불하면 **‘현금영수증 취소 완료’**) · 주문 CSV(용도 · 번호 · 금액 · 상태) · 대시보드 오늘 할 일 ‘현금영수증 발급’. 발급은 홈택스에서 직접 해요 (예전에는 종이책 주문 화면에만 보였고 VOD · 전자책 무통장 주문의 신청은 마스터 화면에 안 보였어요).
- 결제창만 열고 끝내지 않은 주문(`ready`) · 결제가 안 된 주문(`failed`)은 회원 주문 내역 · 배송 조회에 보이지 않고, 마스터 주문 목록에는 ‘결제 안 끝남 · 결제 안 됨’ 으로 보여요.
- **PG 결제 주문의 환불은 늘 서버(토스 취소)를 거쳐요:** 마스터 환불은 ‘PG 결제인지’ 를 주문 기록(결제수단 · 결제 번호)으로 정해 `/api/vod-pay` 환불로 보내요. 서버도 막아요: PG 로 결제창을 연 주문은 화면 저장(sync)으로 상태 · 금액 · 환불 금액 · 결제 정보가 바뀌지 않아요(`api/_lib/vodaccess.js` `PG_LOCK`). 예전 포트원 시절 시험 결제 주문(토스 결제 키 없음)은 환불 기록만 남겨요.
- 개인정보처리방침 2차 개정(`legal.js` R2): 결제대행 위탁사 포트원 → 토스페이먼츠(카드 · 간편결제 · 계좌이체 · 가상계좌) · 가상계좌 항목 — **공지 2026-11-11 · 시행 2026-11-18** (한국 시간 0시에 저절로). 운영 배포가 늦어지면 `R2_*` 날짜 셋만 고쳐요(시행일 = 공지일 + 7일).
- 시험: `node scripts/vod-test.js` 의 가짜 토스 서버(승인 · 조회 · 취소 · 멱등키 · 가상계좌 · 웹훅) — 실제 토스 API 와 같은 모양(공식 문서 2026-11)으로 맞췄어요.
- (지난 기록) 2026-11-04 미리보기에서 포트원 시험 채널로 카드 5,000원 결제 → 4,290원 부분 환불을 눌렀을 때 마스터 화면이 결제 설정을 받기 전이라 주문만 ‘환불’ 로 저장된 일이 있었어요(결제 대조가 찾음) → 화면 · 서버 두 곳을 고쳤고 지금 토스에도 같은 규칙이에요.

## 화면 나눠 받기 (Next.js 전환 4단계 · 4-3 · 2026-11-04)

예전에는 어느 주소로 들어와도 모든 화면 파일(강사센터 `admin.js` 1.2MB 포함 · 압축 약 1MB)을 받았어요. 이제 영역마다 필요한 파일만 받아요. 화면 코드는 그대로예요.

| 영역 (주소) | 더 받는 파일 | 첫 방문 (압축) |
| --- | --- | --- |
| 스토어 `/` · `/vod/…` · 약관 / 두잉고 강의실 `/login` · `/home` · `/vodclass` … | `vod.js` · `app.js` | 약 542KB (47% ↓) |
| 강사센터 · 마스터 `/center/…` | `vod.js` · `admin.js` + `admin.css` | 약 848KB (18% ↓) |
| 강사 소개 · 무료강의 `/p/…` · `/free/…` | `landing.js` + `landing.css` · `doogo-free.css` | 약 320KB (69% ↓) |
| 두잉고 소개 `/doinggo` | `vod.js` · `guide-data.js` · `guide.js` · `home.js` + `guide.css` | 약 507KB (51% ↓) |

- 늘 받는 파일(index.html 에 그대로): 주소 · 데이터 · 공용 규칙 · 아이콘 · 약관 글 · `main.js` + `styles.css` · `home.css`(로고 · 로그인 화면도 씀) · `vod.css`.
- 규칙은 `areas.js` 한 곳 (영역 고르기도 여기 — `main.js` 가 같은 규칙을 써요). 스크립트는 예전 index.html 순서대로 실행하고, CSS 도 예전 자리에 끼워 넣어요.
- 처음 들어올 때: `<head>` 의 `areas.js` 가 그 영역 CSS 를 넣고 스크립트를 미리 받기 시작 → `main.js` 가 서버 연결과 함께 기다렸다가 그려요.
- 다른 영역으로 옮겨 가면 `main.js` 가 저장 중인 내용을 먼저 보내고 페이지를 새로 불러요 (오래 열어 둔 창에서도 화면 파일이 섞이지 않게). 스토어 ↔ 두잉고 강의실은 같은 파일이라 그대로 이어져요.
- 강사센터 · 수강생 강의실 둘 다 쓰던 ‘아래 탭 표시’는 `app.js` 맨 끝에서 `main.js` 로 옮겼어요 (강사센터에는 이제 `app.js` 가 없어서).
- 확인: 화면 테스트 `split`(주소마다 받는 파일 · 영역 옮기기 · 뒤로 가기 · 끄기) · 64개 화면(PC · 휴대폰)을 나눠 받기 전 · 후로 찍어 픽셀 비교 — 모두 같아요.
- **끄기:** Vercel 환경 변수 `DC_SPLIT_OFF=1` 로 다시 배포하면 `<html data-split="off">` → 예전처럼 모든 파일을 받아요. 이 브라우저만: `localStorage dc:split = off`.

## 로그인 보안 (Next.js 전환 4단계 · 4-1 · 2026-11-04)

강사센터 로그인은 이름 + 숫자 4자리라서, 이름이 공개되면 남는 비밀은 숫자 4자리뿐이에요.

| 바뀐 것 | 내용 |
| --- | --- |
| 공개 문서에서 로그인 이름 빼기 | 방문자 · 수강생이 받는 강사 문서(`api/_lib/access.js` publicIns)의 `name`(강사센터 로그인 이름) 자리에 수강생에게 보이는 이름(`displayName`)을 넣어요. 뒷자리 · 코치 목록 · 연락처 · 정산 정보는 예전부터 빠져 있어요. 그 강사 본인 · 마스터 · 그 강사의 코치는 예전처럼 다 봐요 |
| 하루 기준 잠금 | 15분에 8번 잠금은 그대로 두고, 같은 이름(아이디)으로 24시간 안에 30번 틀리면 그 24시간이 끝날 때까지 막아요(`locked-day` · 숫자 4자리를 하루 30번까지만). 성공하면 바로 풀려요. 강사센터 · 코치 · 두잉고 수강생 · 파트너 · 온드미디어 · 운영자 계정에 적용 — 마스터는 빼요(누가 일부러 틀려 주인이 하루 내내 못 들어오는 일을 막으려고) |
| 처음 데이터 숫자 표시 | (2026-11-06 운영자 요청으로 뺐어요) 예전에는 마스터 › 강사 플랫폼 관리에서 `data.js`(누구나 받을 수 있는 공개 파일 · 공개 저장소)의 이름 · 숫자를 그대로 쓰는 강사 · 코치에 빨간 표시가 붙었어요. 표시는 없어졌지만 그 숫자 그대로면 누구나 들어올 수 있는 건 같아요 — 수정(강사) · 강사센터 › 코치 관리(코치)에서 뒷자리를 바꿔 주세요 |

- 화면 안내: 수강생 로그인(app.js) · 강사센터 로그인(admin.js)에 하루 잠금 문구.
- 시험: 서버 시험 30) · 화면 테스트 routes(공개 문서에 로그인 이름 없음).

## 공유 · 검색 미리보기: 클래스 상세 · 강사 소개 · 무료강의 · 스토어 홈 · 두잉고 소개 · 약관 (Next.js 전환 3단계 · 2026-11-04)

카카오톡 · 검색 로봇은 자바스크립트를 돌리지 않아서, 예전에는 어느 클래스 주소를 보내도 같은 제목 · 설명 · 사진(index.html)만 보였어요.
이제 서버가 아래 주소에 그 페이지의 정보를 넣어 보내요. 들어온 뒤 화면은 예전 그대로(vod.js · landing.js)예요.

| 주소 | 제목 (화면이 그리는 제목과 같게) | 설명 · 사진 | 보이는 조건 |
| --- | --- | --- | --- |
| `/vod/p/<클래스>` | `클래스 제목 \| DOOGO CLASS — 돈 되는 클래스` | 한 줄 소개 · 훅 — 강사 / 클래스 사진 · 책 표지 / 가격 | 판매 중 · 오픈 예정 · 숨긴 강사면 따로 보이게 한 상품만 |
| `/p/<강사>` | `강의 이름 · 브랜드` | 헤드라인 · 소개 — 강사 / 첫 화면 사진 · 강사 소개 사진 · 프로필 | 이용 중 강사 · 공개한 강사 소개 페이지 |
| `/free/<강사>` | `강의 제목 · 강사 무료강의` | 일시(11월 17일 (화) 19:30) 무료 LIVE · 소개 / 진행 예정 강의 포스터 · 프로필 | 이용 중 강사 · 공개한 무료강의 페이지 |

클래스 상세는 아래처럼 넣어요 (강사 소개 · 무료강의도 같은 방식 · 무료강의는 일정 구조화 데이터(Event · 한국 시간)).

| 넣는 것 | 내용 |
| --- | --- |
| 제목 · `og:title` · 트위터 | 클래스 제목 (`… | DOOGO CLASS — 돈 되는 클래스`, 화면 제목과 같게) |
| 설명 · `og:description` | 한 줄 소개(sub) · 훅 — 강사 이름 (150자 · 같은 말은 한 번만) |
| 사진 · `og:image` | 클래스 사진(thumb) · 책 표지(cover) — **JPG · PNG · GIF 만** (카카오톡이 webp 를 못 읽어요). webp 는 빌드 때 만든 JPG(`<이름>.og.jpg`, `public/og-images.json` — 강사 사진 · 클래스 사진 · 책 표지 폴더 `assets/home` · `assets/vod` · `assets/landing`), 없거나 브라우저에만 있는 사진이면 기본 공유 사진 |
| 주소 · `canonical` · `og:url` | `https://www.doogoclass.com/vod/p/<클래스>` (`?rs=` · `utm_*` 는 빼고) |
| 구조화 데이터(JSON-LD) | 상품 · 강사 · 가격(결제와 같은 규칙 `shared/price.js` · 한국 시간, 수강권 6 · 12개월이면 최저 ~ 최고) |
| 로봇용 안내 글(`.seo-static`) | 제목 · 종류 · 강사 · 가격 · 소개 · 배우는 것 · 추천 대상 (화면이 뜨면 앱이 바로 바꿔요) |

- 규칙: `api/_lib/pagemeta.js` — 배포는 Next.js `app/vod/p/[id]` · `app/p/[id]` · `app/free/[id]` (`nextlib/page-route.js`), 로컬은 `scripts/dev-server.js` 가 같은 규칙을 써요. 강사 소개 · 무료강의 기본값은 화면과 같은 `shared/data-rules.js` landingOf · freeOf.
- 스토어에 보이지 않는 클래스(판매 중 · 오픈 예정이 아님, 강사 노출을 끈 강사의 상품 — 따로 보이게 한 상품(showOff)은 보여요), 없는 주소, 오류 → 예전 index.html 그대로.
- 캐시: 1분(`s-maxage=60`) — 클래스 정보를 바꾸면 1분 안에 공유 미리보기에 반영돼요 (카카오톡은 자기 캐시가 있어서 카카오 개발자 도구 › 공유 디버거에서 초기화하면 바로 바뀌어요).
- **끄기(스위치):** Vercel 환경 변수 `DC_SSR_OFF` 에 `vod-detail` · `landing` · `free` (여러 개는 쉼표)를 넣고 다시 배포하면 그 주소는 예전 index.html 그대로 나가요.

### 스토어 홈 · 두잉고 소개 · 약관 · 사이트맵 (3단계 · 2026-11-04)

예전에는 `/doinggo` · `/terms` · `/privacy` · `/refund` 도 검색 로봇에게 스토어 홈과 같은 제목 · 대표 주소(`/`)로 보여서, 검색에서 따로 잡히지 않았어요.

| 주소 | 제목 (화면이 그리는 제목과 같게) | 넣는 것 |
| --- | --- | --- |
| `/` 스토어 홈 | index.html 그대로 (`두고클래스 DOOGO CLASS \| 세상의 모든 직업, 배움이 되다` — 2027-01-01 바뀜 · 그전 `해 보면 달라져, 두고클래스! \| 실전 온라인 클래스`(2026-12-28) · `배움이 기회가 되는 곳, 두고클래스 \| 온라인 클래스`) | 로봇용 안내 글 끝에 **지금 보이는 클래스 목록** (상세 주소 링크 · 종류 · 강사 · 오픈 예정) |
| `/doinggo` | `단톡방·엑셀로 하던 강의 운영, 두잉고 하나로` (home.js · 2026-11-23 추천 ① — 예전 `두잉고 \| 강의는 강사님이, 운영은 두잉고가`) | 설명 · 두잉고 소개 배너(`assets/home/og-doinggo.jpg`, 1200×630) · 대표 주소 `/doinggo` · 소개 글 |
| `/terms` · `/privacy` · `/refund` | `이용약관 · 개인정보처리방침 · 환불정책 \| 두고클래스 DOOGO CLASS` (vod.js) | 설명 · 탭마다 대표 주소 · 시행일(개정 안내 기간에는 공지일 · 새 시행일) · 목차(글의 소제목 전부) |
| `/sitemap.xml` | — | 고정 주소(`sitemap.xml`) + 보이는 클래스 `/vod/p/…` · 공개한 강사 소개 `/p/…` · 무료강의 `/free/…` (화면에 보이는 것과 같은 기준) |

- 약관 글은 화면과 같은 `legal.js` 를 서버가 읽어요(글만 담은 파일이라 data.js 처럼 빈 window 에서). 마스터 설정으로 바뀌는 환불 표 · 분석 도구 목록은 서버가 넣지 않아요(화면에서만 보여요).
- `/doinggo` 소개 글은 두잉고 첫 화면(home.js hero) 문구에서 가져왔어요 — 첫 화면 문구를 크게 바꾸면 `api/_lib/pagemeta.js` DG 도 같이.
- 배포는 Next.js `app/route.js` · `app/doinggo` · `app/terms` · `app/privacy` · `app/refund` · `app/sitemap.xml` (`nextlib/page-route.js`). 빌드 때 `sitemap.xml` 은 public/ 으로 복사하지 않아요(`scripts/site.js` — 같은 주소의 파일이 둘이면 Next.js 가 막아요). 로컬은 `scripts/dev-server.js` 가 같은 규칙.
- `/doinggo/…`(사용법 영상) · `/vod` · `/vod/c/…` 같은 다른 주소는 예전 index.html 그대로예요.
- 캐시: 페이지 1분 · 사이트맵 1시간. 오류 → 예전 index.html(사이트맵은 고정 주소 목록) 그대로.
- **끄기:** `DC_SSR_OFF` 에 `store-home` · `doinggo` · `legal` · `sitemap`.

## 화면 · 서버 공용 규칙 (Next.js 전환 2단계 · 2026-11-03)

같은 규칙이 화면과 서버에 따로 있으면 한쪽만 고쳐 금액 · 날짜가 어긋나요. 규칙은 `shared/` 한 곳에 두고, 화면(`<script>` → `window.DCS`)과 서버(`require`)가 같은 파일을 써요. 다음 단계의 Next.js 화면도 이 모듈을 그대로 불러요.

| 파일 | 규칙 | 쓰는 곳 |
| --- | --- | --- |
| `shared/dates.js` | 날짜 글자("YYYY-MM-DD") 더하기 · 빼기 | db.js · schedule.js |
| `shared/data-rules.js` | 강사별 화면 색 · 수강생 메뉴(LIVE · VOD) · 새 강사 기본 콘텐츠 · 자주 찾는 페이지 기본 목록 · 과제 종류 · **처음 데이터 · 빠진 기본값 채우기(한 번만 하는 정리 포함) · 불러오기 순서** | db.js (`DB.THEMES` · `DB.template` · `DB.menuConfig` · `DB.load` …) · 서버 `api/_lib/seed.js` (처음 데이터 · 배포 때 기본값 채우기) |
| `shared/schedule.js` | 주차 강의일 · 주차 열림 · 과제 마감 · 기수 끝 · 상태 · 이번 주차 · ‘N주차 무슨 요일’ 일정 | db.js (`DB.classDate` · `DB.weekOpen` · `DB.currentWeek` …) |
| `shared/price.js` | 판매가 · 할인 마감 · 무료 LIVE 뒤 얼리버드 (날짜 · 시각은 화면 · 서버 모두 한국 시간 — `KST` 도우미, 2026-11-05: 뉴질랜드 등 다른 시간대 브라우저에서도 할인 마감일 · 얼리버드 마지막 날 결제 금액이 서버와 같아요) · 수강권(6 · 12개월) · 코칭권 · TEA TIME · 재수강 할인 · 쿠폰 · 종이책 배송비 | vod.js (화면 가격) · `api/_lib/vodprice.js` (결제 금액) |
| `shared/settle.js` | PG 수수료 · 온드미디어 RS(규칙 · 비율 · 코드) · 강사 정산액 · 환불 비율 · 명세서 지급액(사업자 · 개인 3.3%) | vod.js · admin.js (강사 정산 명세서) · `api/_lib/media.js` |

- 시간대는 쓰는 쪽이 넘겨요: 화면은 이 기기 시간대(예전 그대로), 서버(결제 금액)는 한국 시간 — `price.make(ctx)`.
- 옮길 때 예전 코드와 결과를 비교했어요: 일정 362,880건 · 가격 서버 20,602건 · 화면 22,543건 · 정산 120,000건 모두 같음 (한국 · 뉴질랜드 시간대) · 처음 데이터 · 정리는 서버 29가지 데이터 상태(시험용 DB 실제 문서 포함) · 화면 저장소 29가지 × 브라우저/서버 모두 같음. 화면 변화 없음.
- **서버는 화면 파일 db.js 를 더 이상 돌리지 않아요.** 처음 데이터 파일(data.js)만 읽고 규칙은 `shared/data-rules.js` 를 `require` 해요 (배포 함수에도 db.js 를 싣지 않아요). 규칙 코드는 db.js 에 있던 그대로 옮겼어요 — 지금 데이터 · 저장 · 저장소는 쓰는 쪽이 `make(ctx)` 로 넘겨요.
- 순서: `index.html` 에서 `shared/*.js` 를 `db.js` · `vod.js` 보다 먼저 읽어요 (`data-rules.js` 는 `dates.js` 다음). 서버가 읽는 화면 쪽 파일은 `api/_lib/seed.js` `CLIENT_FILES`(data.js 하나), 배포 함수에 싣는 목록은 `next.config.js` `INCLUDE`(`class/shared/*.js`).
- 데이터 정리를 고칠 때: 새 기본값 · 한 번만 하는 정리는 `shared/data-rules.js` loadFixups 에 (브라우저 · 서버 모두 적용), 운영 데이터를 바꾸는 요청은 지금처럼 `api/_lib/oneoff.js` 일회성 작업으로.

## Next.js 틀 (Next.js 전환 1단계 · 2026-11-03)

화면 · API · 데이터는 **그대로**이고, 내보내는 틀만 Next.js(16.4.6 · pages 라우터 — 2026-11-18 보안 업데이트로 16.4.3 → 16.4.6)로 바꿔요. 다음 단계에서 화면을 하나씩 Next.js 로 옮길 바탕이에요.

| 파일 | 하는 일 |
| --- | --- |
| `next.config.js` (저장소 맨 위) | 예전 `vercel.json` 과 같은 주소 규칙(점 없는 주소 → `index.html`, `/api/…` 는 그대로) · 보안 헤더 · `/api` no-store · `doinggo.doogoclass.com` → `/doinggo` · 서버 함수에 함께 실을 파일 |
| `pages/api/<이름>.js` | `/api/<이름>` → `class/api/<이름>.js` 그대로 (예전 `api/*.js` 자리) |
| `nextlib/legacy-api.js` | 서버 코드를 묶지(bundle) 않고 Node 가 바로 불러요 — `__dirname` 으로 읽는 처음 데이터 · AI 조교 자료 · `node:sqlite` · 모듈 상태가 예전 서버 함수와 같아요. 요청 본문도 Next.js 가 읽지 않아요(`bodyParser: false`) — 결제 웹훅 서명이 원래 본문 그대로 맞아요 |
| `class/scripts/site.js public` | 빌드 때 `class/` 의 화면 파일을 `public/` 으로 복사 (예전 `class/.site` 와 같은 내용 · `?v=<커밋>`) |
| `vercel.json` | `framework: nextjs` · 빌드 `db-build.js → site.js public → next build` |

- 서버 함수에 실을 파일은 예전 Vercel 과 같은 방법(nft)으로 `class/api/*.js` 를 따라가 찾고, 이름을 만들어서 읽는 파일(`data.js` · `db.js` · `coach-perms.js` · AI 조교 자료)은 `INCLUDE` 에 적어요 (`vod-test.js` 가 확인).
- 로컬: `node scripts/dev-server.js` 는 그대로 써요. Next.js 로 보려면 저장소 맨 위에서 `node class/scripts/site.js public && npx next build && CLASS_SQLITE=/tmp/x.db MASTER_PASSWORD=… npx next start`.
- 화면 테스트를 Next.js 서버로: `E2E_SERVER=next node scripts/e2e/run.js` (먼저 위처럼 빌드).
- 되돌리기: 운영 전환 뒤 문제가 생기면 Vercel › Deployments 에서 전환 직전 배포로 **Instant Rollback** (데이터 모양이 그대로라 DB는 손대지 않아요).

## 상시 화면 테스트 (Next.js 전환 0단계 · 2026-11-03)

- `node scripts/e2e/run.js` — 시험 DB(운영과 같은 순서로 만든 SQLite)로 테스트 서버를 띄워 브라우저로 주소 목록 · 역할별 로그인 · 구매(무통장 → 입금 확인 → 수강) · 과제 제출 → 검수 · 강사센터 저장 · 정산 · 자동 로그아웃을 확인해요. 운영 DB · 비밀 값은 넘기지 않아요. 자세한 것 · 주소 목록은 `scripts/e2e/README.md`.
- 전환 단계마다 이 테스트가 모두 통과해야 다음 단계로 넘어가요. 기준선(0단계)에서 운영 버그 2개를 찾아 고쳤어요 (켜 둔 강사센터 화면의 30분 자동 로그아웃 · 회원 로그아웃 때 진도 기록).
- 시험용 미리보기: 미리보기 환경에 시험용 DB를 따로 연결하고 `DB_ROLE=staging` 을 두면, 빌드가 시험용 표시가 있는 DB에만 처음 데이터 · 일회성 작업을 돌려요 (표시 없는 DB면 멈춰요).

## 자동 로그아웃 (2026-11-03)

- 로그인한 채로 창을 닫거나 내려 두면 다음에 열 때도 로그인이 남아 있던 문제를 막아요 (`main.js`).
- **강사센터 · 코치 · 마스터 · 파트너 · 온드미디어**: **60분**(2026-11-09: 30분 → 60분) 동안 아무 동작(누르기 · 키보드 · 휠 · 스크롤)이 없으면 로그아웃. 창을 켜 둔 채여도 1분마다 확인해요. 단, 강사센터 밖(수강생 화면 · VOD 영상)을 보고 있는 탭은 새로 고치지 않고, 강사센터 탭을 다시 보거나 다음에 열 때 로그아웃해요.
- **수강생(두잉고 강의실) · DOOGO CLASS 회원**: 화면을 보고 있는 동안은 그대로(영상 시청 중 끊지 않아요). 창을 닫거나 내리고 **60분**이 지나면 다음에 열 때 로그아웃.
- **저장하지 않은 작업은 지켜요 (2026-11-09)**: 강사센터에서 편집 창(강의 수정 등)에 적던 내용이 30분 뒤 로그아웃으로 날아갔어요 → 편집 창이 열려 있거나, 칸에 적고 아직 저장(제출)하지 않았거나, 무료강의 페이지 편집에 저장하지 않은 변경이 있으면 자동 로그아웃을 미뤄요. 저장하거나 창을 닫으면 그때부터 다시 60분을 세요(`main.js unsaved` — 검색 칸은 빼요).
- **강의 듣는 동안은 그대로 (2026-11-09)**: 수강생 · 회원이 강의 영상을 틀어 둔 동안(두잉고 강의 · 다시보기 · 응원 영상의 재생기, VOD 극장 · DOOGO CLASS 강의 · 미리보기 영상 — 영상 파일은 재생 중일 때만)은 창을 내려 두고 소리로 들어도, 휴대폰 화면이 꺼졌다 돌아와도 로그아웃하지 않아요(`main.js watching`). 상시 e2e `idle` 16개(편집 창 2시간 그대로 → 닫고 61분 뒤 로그아웃 · 영상 틀어 둔 채 2시간 그대로 · 영상 없이 61분 뒤 로그아웃).
- 서버 쿠키까지 지워요(`api/auth` logout · `api/vod-auth` logout). 로그아웃되면 “오래 사용하지 않아 안전을 위해 로그아웃했어요” 안내가 한 번 떠요. 마지막 동작 시각은 이 브라우저에 남겨 탭끼리 같이 써요(`doinggo:last-input` · `doinggo:last-seen` · 서버 로그인 표시 `doinggo:signed`). 저장하지 않은 편집이 있으면 기다려요.

## 정식 운영: 테스트 데이터 정리 (2026-11-03 · 일회성 작업)

- `oneoff.js` `launchTestClean` (작업 id `2026-11-03-launch-test-clean`, 배포 때 한 번): 정식 오픈 전에 만든 테스트 계정 · 기록을 지우고 **체험 계정은 하나씩만** 남겨요.
- 남겨요: 실제 강사 · 수강생 체험 계정 이수진(s1 · 2186) · 코치 체험 계정(문대표 강의 coach1) · DOOGO CLASS 체험 계정(vod@gmail.com / vod · demo) · 마스터.
- 지워요: 두잉고 수강생 중 비밀번호(전화 뒷자리) 0000 · 처음 예시 VOD 회원(vm-demo · vm-2 · vm-3)에 딸린 두잉고 기록(예시 코칭 질문 포함) · 중복 체험 계정 1기 · 2기 체험단 · 전화번호 010-0000-0000 테스트 회원(체험 계정 빼고, 실제 결제가 있으면 남김 — 이메일 · 카카오 연결 · 진도 · 주문 · 후기 · 문의 · 다짐까지) · 테스트 코치(초이 강의 coach-hana) · 예시 운영자 계정(manager · finance, 비밀번호가 예시 그대로일 때만). 진도 기록도 같이 지워요.
- 결과는 이름을 가려(김OO) 빌드 기록에 남아요. 배포 직전 자동 백업이 있어 마스터 › 데이터 백업에서 되돌릴 수 있어요.

## 팝업은 X 버튼으로만 닫혀요 (2026-11)

- 강사센터 · 코치센터 · 마스터 · 파트너센터(`admin.js` openModal), 수강생 화면(`app.js` openModal · AI 조교 떠 있는 창), DOOGO CLASS(`vod.js` modal), 두잉고 첫 화면 입점 문의 · 약관(`home.js`), 무료강의 질문(`landing.js`) 팝업은 **바깥 어두운 곳을 눌러도 · ESC 를 눌러도 닫히지 않아요**. 쓰던 내용이 실수로 날아가지 않게, 위 X 버튼(또는 팝업 안의 취소 · 닫기 · 확인 버튼)으로만 닫혀요.
- 예외: DOOGO CLASS 위쪽 **전체 메뉴 · 내 계정 메뉴**는 펼침 메뉴라 예전처럼 바깥을 누르거나 ESC 로 닫혀요(`vod.js` MENU_MODAL).
- 예외: 강사 페이지 **영상 팝업**(`vod.js tpPop` · 2026-12-10)은 쓰는 내용이 없어서 X · ESC · 뒤로 가기로 닫혀요. 바깥 어두운 곳은 눌러도 안 닫혀요(휴대폰에서 영상 위아래 검은 곳을 잘못 눌러 꺼지지 않게 · 2026-12-10 두 번째).

## 강사 전용 색 (강사센터 · 코치센터)

- 강의실 색이 그 강사 전용 색(`db.js` THEMES 의 `only` — 지금은 문대표 ‘뉴질랜드’)이면 강사센터 · 코치센터도 빨강 대신 그 색이에요(`body[data-ath="nz"]` · `admin.css` 맨 아래). 국기 네이비 #0B2A5B 포인트 · 맨 위 국기 띠(네이비 · 흰색 · 실버 펀 · 남십자성 레드) · 코치 화면의 초록 포인트도 네이비. 오류 · 경고 · 일요일 빨강은 그대로. 마스터 · 파트너 · 로그인 화면은 예전 레드.

## 여러 강의를 맡은 코치

- 같은 사람이 여러 강사님 강의의 코치일 수 있어요. 각 강사님이 ‘코치 관리’에서 **같은 이름 + 같은 전화번호 뒷자리**로 코치를 등록하면 같은 사람으로 봐요.
- 로그인: 맡은 강의가 하나면 바로 들어가고, 둘 이상이면 서버가 쿠키를 주지 않고 **강의 목록**만 돌려줘서 팝업에서 고르게 해요(강사 이름 · 강의 이름 · 맡은 메뉴 수). 고른 강의로 다시 확인한 뒤 들어가요. 멈춘 코치 자리는 목록에서 빠지고, 모두 멈추면 ‘사용 중지’ 안내. 서버 `api/auth` 의 `admin`(+ `iid`) · `coachSwitch`.
- 코치센터 위쪽 강사님 이름(⇄ 초이 ▾)이나 대시보드의 ‘다른 강의 코치센터’를 누르면 맡은 다른 강의로 옮겨요. 서버가 지금 코치 자리와 같은 이름 + 뒷자리인 자리로만 옮겨 주고, 새 강의 자료를 받도록 새로고침해요.
- 테스트: 김하나 / 1004 는 문대표 · 초이 두 강의의 코치예요(초이 쪽은 ‘테스트 코치’ 메모 · 초이 강사센터 › 코치 관리에서 지우면 끝).

## 로그인 카드 탭 (두잉고 ↔ 두고클래스)

- 두고클래스 로그인(`/vod/login` · `/vod/signup`)과 두잉고 수강생 로그인(`/login`) 카드 위 **[두잉고 | 두고클래스]** 탭은 페이지를 옮기지 않고 **그 자리에서 카드 내용만** 바꿔요. 왼쪽 · 오른쪽을 몇 번 눌러도 같은 화면이에요. 고른 탭은 주소(`?tab=dg` · `?tab=vod`)에 남아서 새로고침해도 그대로예요.
- 두고클래스 화면의 ‘두잉고’ 탭: 강사 고르기 → 이름 · 전화번호 뒷자리 → 두잉고 수강생 홈. 로그인은 두잉고 화면과 같은 코드(`app.js` 의 `DG_LOGIN`)라 결과가 똑같아요.
- 두잉고 화면의 ‘두고클래스’ 탭: 카카오 · 이메일로 DOOGO CLASS 회원 로그인 → 두잉고 VOD 강의실 안내(`/vod/dg`). 로그인은 `vod.js` 의 `VOD.authLogin`. 회원가입 · 비밀번호 찾기는 두고클래스 화면으로 가요.

## 매출 · 정산 (마스터 › 매출 · 정산)

DOOGO CLASS 관리 메뉴는 **주문 · 결제** · **환불 · 취소 관리**와, 따로 묶은 **매출 · 정산**(매출 리포트 · 판매 순위 · 광고비 · ROAS · 강사 정산 · 정산 비율 · 가격)으로 나눠요. 금액은 모두 부가세 포함이에요.

- **매출 리포트**: 달마다 결제 금액(그 달 결제, 나중에 환불된 주문 포함) − 환불(그 달 처리한 환불) = **순매출**, 여기서 강사 정산(명세서 정산액 합계 · 광고비 강사 분담 차감 뒤) · 광고비 집행 · PG 수수료(추정)를 빼서 **플랫폼 이익(추정)**. 진행 중인 달은 지난달 · 작년 같은 기간(1일 ~ 오늘)과 비교하고, 일별 순매출 · 연간 12달 표 · 결제수단별 · 상품 종류별 비중을 봐요. ‘월별 손익 CSV’로 한 해 표를 내려받아 세무사에게 넘겨요. PG 수수료율은 결제수단별 카드의 ‘수수료율’에서 계약서대로 고쳐요(`settings.pgFee`, 기본 카드 · 간편결제 3.3% · 계좌이체 2% · 가상계좌 건당 300원 · 무통장 0, 전액 환불한 주문은 0).
- **판매 순위**: 이번 달 · 지난달 · 최근 3개월 · 올해 · 전체 중 고르고 종류(VOD · 전자책 · LIVE · 오프라인) · 정렬(매출 · 판매 수)을 바꿔요. 1~3위는 시상대, 표에는 바로 앞 같은 길이 기간보다 순위가 오르고 내린 걸(▲ · ▼ · NEW) 보여 주고, 강사별 순위도 같이 나와요. 금액은 환불을 뺀 순매출.
- **광고비 · ROAS**: 집행일 · 강사 · 광고한 강의(선택) · 채널(메타 · 유튜브 · 네이버 · 구글 · 카카오 · 틱톡 · 기타) · 금액 · 메모를 적어요. 강사 분담(기본 50%, 강사별 비율의 ‘광고비 분담’)은 그 달 강사 정산에서 자동으로 빠지고 강사센터 › 판매 정산 · 정산 달력에 그대로 보여요. ROAS = 그 달 매출 ÷ 광고비(강사별 · 강의별 · 채널별 · 연간). **정산을 확정한 달**의 그 강사 광고비는 적거나 지울 수 없어요 — 강사 정산에서 확정을 취소한 뒤 고쳐요.
- **강사 정산**: 예전 ‘월별 정산’ 탭이에요. 매달 1일 ~ 말일 판매분을 다음 달 10일(주말 · 공휴일이면 다음 영업일)에 지급, 확정하면 명세서가 고정돼요. 확정 뒤 환불은 다음 달 정산에서 차감.

## 결제 수단 · 결제 상세 · 환불 (마스터 › 주문 · 결제 / 환불 · 취소 관리)

- 결제 수단 (토스페이먼츠 · 2026-11-11): **실시간 계좌이체** · **네이버페이** · **카카오페이** · 카드/간편결제 · **가상계좌** (`TOSS_METHODS` 로 연 것만) · 무통장 입금(우리 계좌). 켜는 법은 `scripts/VOD-LAUNCH.md` 3번 · 위 ‘결제 — 토스페이먼츠’.
- 가상계좌: 결제창에서 은행을 고르면 토스가 계좌를 발급(기본 72시간, `TOSS_VBANK_HOURS`)하고, 주문 완료 화면 · 마이페이지 주문 내역에 은행 · 계좌번호 · 입금 기한이 보여요. 회원이 입금하면 토스 웹훅(`DEPOSIT_CALLBACK`)으로 자동 결제 완료(마스터 ‘입금 확인’ 버튼 없음). 입금 전 취소하면 발급 계좌도 닫고 쿠폰 · 포인트를 돌려줘요.
- 주문 목록은 결제수단으로 거를 수 있고, **주문번호를 누르면 결제 상세**(금액 · 쿠폰 · 포인트 · 결제 · 정산 · 환불 기록)가 열려요. ‘토스 결제 조회’는 토스 상점관리자에 들어가지 않고 결제 상태 · 카드사 · 할부 · 승인 번호 · 영수증 · 가상계좌를 가져오고, 화면과 다르면(웹훅을 놓친 결제 완료 · 토스에서 직접 취소한 결제 · 끝난 가상계좌 환불) 주문을 맞춰 줘요.
- **회원 바로 취소 = 결제 후 7일 이내 · 한 번도 재생하지 않았으면 100% 환불 (2026-11-05)**: 규칙은 화면 · 서버가 같은 공용 모듈 `shared/refund.js` 하나(숫자는 환불 · 취소 관리의 규정). ‘재생’은 강의를 연 기록(seen) · 완료(done) · 수업 자료 내려받기(mat)이고, 서버 기록(`vp:`)으로 다시 확인해요.
  - **내 강의실** 카드에 ‘아직 재생 전이라 100% 환불할 수 있어요 · N일 남음’ + **‘환불하기’** — 7일이 지나거나 강의를 재생하면 버튼 · 안내가 없어져요(주문 · 결제 내역의 ‘결제 취소 · 100% 환불’도 같은 규칙). 그 뒤 환불은 ‘환불 요청’ → 마스터가 규정대로 처리.
  - 결제 방법별: 카드 · 간편결제(네이버페이 · 카카오페이 포함) · 계좌이체 → 토스 결제 바로 취소 / **가상계좌** → 팝업에 적은 환불 계좌로 토스가 돌려줌 / **무통장 입금** → 팝업에 환불 계좌를 적으면 주문은 바로 취소(수강 권한이 바로 사라짐)되고 환불 · 취소 관리 ‘계좌 송금 대기’(마스터 대시보드 ‘오늘 할 일 · 환불 계좌 송금’)에서 마스터가 송금 → ‘송금 완료’.
  - 같은 주문을 두 번 누르면 서버가 잠가서(`rfLock`, 2분) 토스 취소는 한 번만 · 토스 취소가 실패하면 주문은 결제 완료 그대로이고 잠금도 풀려 다시 시도할 수 있어요.
  - **강의 시작 안내**: 아직 환불할 수 있는 동안 강의를 처음 열면 영상 대신 ‘아직 강의를 재생하지 않았어요 — 시작하면 100% 환불 대상에서 빠져요(○월 ○일까지 · N일 남음)’ + 강의 시작하기 · 환불하기 (DOOGO CLASS 강의실 · 두잉고 강의실 VOD 버전 같이). 시작하면 그때 연 기록이 서버에도 남아요.
  - 재생 기록이 빠지지 않게: 두잉고 강의실로 바로 들어오면 서버 설정(vod-config)을 아직 안 받아 연 기록이 서버에 안 가던 것을 고쳤고(먼저 받고 보내요), 서버는 회원 화면이 저장한 기록(`vm:` 의 prog)도 함께 세요 — 어느 쪽에든 있으면 들은 강의(서버 기록은 회원이 지울 수 없어 수가 줄지 않아요).
- **강사센터 › 환불 · 취소 내역 (`#/center/vod-refunds`, 2026-11-05)**: 내 클래스의 환불된 주문(환불일 · 구매자 가림 · 결제 · 환불 금액 · 구분 · **정산 반영**) + 이번 달 환불 · 순매출(결제 − 환불) · 정산에서 빠진 내 몫 · 회원 바로 취소 수. 정산 반영: 그 달 정산 확정 전 환불은 그 달 정산에서 빠지고(부분 환불은 남은 금액만), 확정 뒤 환불은 환불한 달 정산에서 차감 — 판매 정산 계산(`vdStmt`)과 같은 규칙. ‘VOD 판매 내역’ · 마스터 ‘DOOGO CLASS 대시보드’에도 **이번 달 환불** 칸, 강사 VOD 대시보드 ‘내 수익 쉐어 › 이번 달 정산 예정’에 ‘환불 N건 (정산 - 금액)’. 마스터 ‘환불 · 취소 관리’ 환불 내역에는 **강사 정산 반영**(어느 강사 정산에서 얼마가 빠지는지) 칸. 코치는 ‘매출 (보기만)’ 권한에 같이 있어요.
- **배포 뒤 점검으로 고친 것 (2026-11-05)**:
  - 정산: 지난달 주문을 그 달 정산 **확정 전에 부분 환불**하면 확정 명세서에 이미 남은 금액만 들어가는데, 다음 달 정산에서 환불분을 한 번 더 빼던 것(오래된 문제) — 확정 명세서에 들어간 주문은 **확정한 뒤 환불된 것만** 환불한 달에서 차감(`vdRfLate`, 강사 정산 `vdStmt` · 온드미디어 RS 정산 `mdStmt` · 환불 내역 ‘정산 반영’ 같은 규칙).
  - 환불 숫자: 강사 VOD 대시보드 ‘이번 달 정산 예정’의 환불은 이번 달 정산에 실제로 반영되는 것만(지난달 결제분을 이번 달에 환불하면 지난달 정산에서 빠져요) · 환불 · 취소 내역 ‘이번 달 순매출’ = 이번 달 결제 − 이번 달 결제분 환불 · 같이 결제해 같이 환불된 부가 상품(코칭권)은 건수 1건으로.
  - 서버: 환불 뒤처리(판매 수 · 쿠폰 · 포인트 돌려주기)는 그 호출이 실제로 ‘결제 완료 → 환불’로 바꿨을 때만 — 토스 웹훅이 회원 취소보다 먼저 와도 한 번만, 회원 취소가 진행 중이면 웹훅 · ‘토스 결제 조회’도 ‘회원 바로 취소’로 기록하고 쿠폰 · 포인트를 돌려줘요(`syncCancelled`). 토스 취소 결과(`cancels[].cancelStatus`)가 ABORTED 면 환불로 바꾸지 않고(회원 · 마스터 둘 다), IN_PROGRESS · 가상계좌 환불(`refundStatus` PENDING)이면 환불로 기록하고 환불 · 취소 관리에 ‘환불 진행 중’.
  - 두잉고 강의실(VOD 버전): 강의 시작 안내 중에는 ‘완료하고 다음 강의’ 버튼을 숨겨요(DOOGO CLASS 강의실과 같게 — 누르면 경고 없이 100% 환불 대상에서 빠져요).
  - ‘환불 · 취소 내역’도 DOOGO CLASS 판매 메뉴라 DOOGO CLASS 가 잠긴 강사는 자물쇠 화면.
  - 스토어 홈 강사진 슬라이드: 태블릿 폭(640~860px)에서 화살표 한 번에 4장씩 넘겨 한 명을 건너뛰던 것(줄 안쪽 여백까지 폭으로 셌어요 → 3장) · 키보드 초점 테두리가 잘리던 것(안쪽에 그려요) · 마우스 버튼을 놓친 채 끌기가 계속되던 것(버튼이 안 눌린 움직임 · 창을 벗어나면 끝 · 끄는 동안 글자 선택 안 됨).
- **원클릭 환불**: 카드 · 간편결제 · 계좌이체는 환불 창 버튼 한 번이면 토스 결제 취소까지 끝나요(부분 환불 가능). 가상계좌는 환불받을 계좌(토스 은행 코드 · 계좌번호 · 예금주)를 같이 보내 토스가 송금해요. 무통장 입금은 회원이 환불 요청에 적은 계좌가 채워지고, ‘환불 처리 (송금 대기로)’ 뒤 환불 · 취소 관리의 **계좌 송금 대기**에서 직접 송금하고 ‘송금 완료’를 누르면 끝나요(메뉴 숫자 = 아직 송금 안 한 환불).

## 강사센터 판매 정산 · 정산 달력

- **PG 결제 수수료 7.5% (2026-11-15 확정 · 회사소개서와 같게)**: 강사 정산 기준액 = 할인 전 판매가 − 온드미디어 RS − **결제 수수료(고객 결제액의 7.5% · 결제수단 상관없이 · 무통장 포함)** → × 강사 비율. 2026-11-15(한국 시간) **결제분부터** 적용하고, 그 전에 결제한 주문은 예전처럼 결제수단별 실제 PG 수수료를 빼요(`shared/settle.js` `settleFeeOf` · `SETTLE_FEE_FROM`). 비율은 마스터 › 매출 리포트 › 수수료율 맨 위 칸(`meta.vod.settings.settleFee`, 비우면 7.5%)에서 바꿔요. 같은 창 아래의 결제수단별 수수료율(`settings.pgFee`)은 **실제 PG 수수료**라 매출 리포트의 PG 수수료 · 플랫폼 이익 계산에만 써요. 확정한 달의 명세서는 숫자가 고정돼 그대로예요. 온드미디어 RS의 PG 공제도 기본 7.5% (일회성 작업 `2026-11-15-pg-fee-75`: 저장된 값이 예전 기본값 5%면 7.5%로).
- 판매 정산 위쪽 두 카드: 지난달 판매분(확정 대기 · 확정 · 지급 완료)과 이번 달 판매분(집계 중) — 판매가 합계 → 내 정산액 → **광고비 분담**(그 달 광고비 × 내 분담 %) → 정산액 → 원천징수 3.3%(개인) → **받을 금액** · **받는 날**. 아래 ‘광고비 내역’에서 집행일 · 강의 · 채널 · 금액 · 내 분담을 봐요.
- 정산 달력: 날짜마다 팔린 개수 · 정산 예정, 그리고 **지급일 칸**(초록)에 ‘받을 돈 20,310원’처럼 그날 받을 금액(받은 뒤엔 ‘받음’)이 적혀 있어요. 누르면 ‘정산 − 광고비 분담 − 원천징수 = 지급’ 한 줄이 나오고, 아래 ‘지급 일정’ 표에 달마다 지급일 · 받을 금액 · 상태가 정리돼요.
- **정산 유형 · 개인 / 사업자 (2026-11-02)**: 마스터 › 강사 정산 › 명세서 창 위 ‘정산 유형’에서 **개인 · 3.3% 원천징수** / **사업자 · 부가세 · 세금계산서**를 골라요 — 고르면 아래 금액이 바로 다시 계산돼요(사업자는 3.3%를 떼지 않고, 세금계산서 금액은 정산 기준(판매가 · 정산액 · 공급가액)에 따라). 마스터가 고르면 `ins.vodSettle.typeBy = "master"` 로 남아 강사센터 ‘정산 받을 정보’의 유형 칸이 잠기고(“운영팀이 정했어요”), 서버도 강사 저장에서 그 유형을 지켜요(`access.js` `keepSettleType` — 강사가 스스로 ‘마스터가 정함’ 표시를 붙이지는 못해요). 마스터가 안 골랐으면 예전처럼 강사가 고른 유형(없으면 개인). 확정한 명세서는 확정할 때 유형으로 고정 — 바꾸려면 ‘확정 취소’ 뒤에. 강사 정산 목록의 정산 정보 칸은 계좌가 없어도 유형을 보여요(‘사업자 · 계좌 없음’).
- **이번 달 정산 명세서 (2026-11-02)**: 마스터가 지난달 판매분을 ‘정산 확정’하면 강사센터 › 판매 정산 맨 위에 **‘이번 달 정산 명세서가 나왔어요’**(판매 월 · 지급일 · 받을 금액 + ‘명세서 보기’, 사업자는 ‘세금계산서 발행 완료’)가 떠요. 확정 전(달이 끝난 뒤)에는 ‘운영팀이 확정하고 있어요’, 지급 뒤에는 ‘이번 달 정산을 지급했어요’. 메뉴 ‘판매 정산’ 옆에 1, 두잉고 쪽 화면이면 관리 영역 스위치의 DOOGO CLASS 버튼에 빨간 점 — 판매 정산을 열거나 명세서를 보면 사라져요(이 브라우저 기억 `dc:vs-seen:<강사>`). 위 숫자는 ‘이번 달 받을 금액’(지난달 판매분 · 이번 달 10일 지급) · ‘이번 달 판매 (집계 중)’(다음 달 10일 지급), 카드 제목은 ‘이번 달 명세서 · <지난달> 판매분’.

## 홈 꾸미기 (마스터 › DOOGO CLASS › 클래스 · 전시 › 홈 꾸미기)

스토어 첫 화면(PC · 휴대폰 같은 순서)을 마스터가 직접 꾸며요. 누르는 즉시 저장되고 스토어 홈에 바로 보여요(이름표 · 제목만 ‘저장’ 버튼).

- **섹션 순서**(왼쪽 · 휴대폰은 위): BEST · 학습 시스템 소개 · 전자책 · 분야별 · NEW · 무료 LIVE · 얼리버드 · LIVE · 오프라인 · 무료 특강 · 오픈 예정 · **다루는 부업** · **강사진** 12개를 ↑ ↓로 옮기고 스위치로 켜고 꺼요. 판매 영역이 꺼진 섹션은 줄을 그어 보여 주고 편집 화면에서 바로 켤 수 있어요. ‘전체 처음 상태로’는 순서 · 켜기 · 제목 · 고정 · 뺀 강의 · 탭 · 강사 순서를 모두 되돌려요.
- **섹션 편집**(오른쪽): 섹션을 누르면 지금 첫 화면에 보이는 순서 그대로 강의 줄이 나와요.
  - **맨 앞 · ↑ ↓**: 옮긴 자리까지 순서가 고정(빨간 표시)되고, 나머지와 새로 올라오는 강의는 원래 규칙(많이 팔린 순 · 최근 순 …)대로 그 뒤에 붙어요.
  - **빼기(×)**: 그 섹션에서만 빠지고 아래 ‘뺀 강의’에 남아요 → **다시 넣기**. 자동 규칙도 다시 넣지 않아요.
  - **강의 추가**: 스토어에 실제로 보일 수 있는 강의(판매 중 · 오픈 예정, 꺼진 판매 영역 · 지난 LIVE 제외)를 골라 넣어요.
  - **강의 고르는 방법**: 자동(기본 규칙) / 고정한 강의 먼저 + 나머지 자동 / 고른 강의만(바꾸는 순간 지금 보이던 강의를 그대로 골라 둬서 사라지는 강의가 없어요).
  - **분야별**: 분야 탭 순서 · 켜기를 정하고, 탭을 골라 탭 안 강의 순서 · 빼기를 해요(첫 화면 탭에는 6개, 나머지는 ‘전체보기’). 분야별 칸에는 VOD 강의만 나와요(2026-12-13 — 전자책 · 종이책 · LIVE · 오프라인은 빼요).
  - **강사진**: 강사 순서(첫 화면 강사진 · 강사진 메뉴에 같이 써요) · 빼기(첫 화면에서만 숨김). 첫 화면에는 8명까지.
  - **이 섹션 처음 규칙으로**: 그 섹션의 고정 · 뺀 강의 · 탭 순서만 지워요(이름표 · 제목 · 켜기는 그대로).
- 저장 모양: `VOD.homeRails` = `[{ k, on, tag, t, mode: auto|pin|only, picks, hide, cats: [{ k, on, picks, hide }] }]` — 예전에 저장한 값도 그대로 읽고, 없는 섹션(다루는 부업 · 강사진)은 맨 아래에 붙어요(지금 화면과 같은 자리). 운영자 권한은 ‘전시 · 쿠폰 · 설정’ 권한을 따라요. ‘전시 · 쿠폰 · 설정’에는 홈 꾸미기로 가는 버튼만 남겼어요.

## 카카오 1초 가입 (설정 · 회원 DB 분류)

- 서버 흐름은 이미 들어 있어요(`api/vod-auth?action=kakao` → 카카오 동의 화면 → `api/vod-kakao`): 가입 · 로그인 · 이메일 회원에 카카오 연결 · 카카오싱크 광고 동의 · 채널 친구 여부 · 탈퇴 때 카카오 쪽 연결 끊기(선택 환경 변수 `KAKAO_ADMIN_KEY` 가 있을 때만 — **2026-12-16 확인: 운영에 없어서 지금은 두고클래스에 저장한 연결 정보만 지워요** · 아래 ‘계정 삭제 안내’) · 카카오 쪽 연결 끊기 알림. 자세한 콘솔 설정은 `scripts/VOD-LAUNCH.md` › 2.
- Vercel(운영) 환경 변수 3개가 모두 있어야 켜져요: `KAKAO_REST_KEY`(2026-10-31 등록함) · `KAKAO_CLIENT_SECRET`(비밀 · 2026-10-31 등록함) · `KAKAO_REDIRECT_URI`(= `https://www.doogoclass.com/api/vod-kakao`, 2026-10-30 등록함). 동의항목(2026-10-31): 닉네임 · 프로필 사진 · 카카오계정(이메일) · 카카오톡 채널 추가 상태 = 필수, 이름 · 전화번호 = 심사 중(승인 뒤 필수로). 카카오 콘솔 필수 3가지(공식 문서): [카카오 로그인] › 사용 설정 ON(꺼져 있으면 KOE004) · [앱] › [플랫폼 키] › [REST API 키]의 ‘카카오 로그인 리다이렉트 URI’ · 같은 화면의 클라이언트 시크릿(기본 ON → 토큰 요청에 꼭 포함). 선택: `KAKAO_ADMIN_KEY`(비밀 · 연결 끊기) · `KAKAO_MKT_TAG`. 넣은 뒤 **다시 배포**해야 적용돼요. 없으면 버튼은 ‘곧 열려요’ 안내만 해요.
- 카카오 로그인은 언제나 `www.doogoclass.com` 에서 시작해요: 다른 주소(`doinggo.doogoclass.com` · `doogo-class.vercel.app`)에서 버튼을 누르면 `/api/vod-auth?action=kakao` 가 먼저 www 로 옮긴 뒤 카카오로 보내요(10분짜리 state 쿠키는 누른 주소에만 붙어서, 다른 주소에서 시작하면 돌아올 때 ‘로그인을 마치지 못했어요’가 됐을 것). `doogoclass.com` 은 원래 www 로 308 이동. JavaScript 키 · 네이티브 앱 키 · 어드민 키는 이 로그인에 쓰지 않아요(REST API 키 + 클라이언트 시크릿만).
- **이메일 회원에 카카오 연결(합치기)**: 마이페이지 › **회원 정보 수정** 맨 위 카드 ‘카카오 계정 연결’ › **카카오 연결하기** → 카카오 동의 → 그 계정에 카카오가 붙어요(`/api/vod-auth?action=kakao&link=1` → 돌아오면 `?vodlogin=linked`, ‘카카오를 연결했어요’). 그 뒤로는 이메일 · 비밀번호와 카카오 둘 다로 로그인돼요(강의 · 주문 · 쿠폰 · 포인트는 그대로). 연결된 회원은 카드에 ‘카카오 연결됨’ + **연결 끊기**(한 번 더 눌러 확인 · `action: "kakao-off"`, 카카오 쪽 연결도 끊어요). 카카오로 가입한 회원은 끊을 수 없어요(비밀번호가 없어 로그인할 방법이 사라져서). 막아 둔 경우: 그 카카오가 **다른 두고클래스 계정**에 이미 연결돼 있으면 연결하지 않고 ‘이미 다른 계정에 연결돼 있어요’(`taken` — 예전에는 그 계정으로 로그인이 바뀌어 버리던 빈틈을 막았어요), 이 계정에 **다른 카카오**가 이미 붙어 있으면 ‘연결을 끊은 뒤 다시’(`other`, 덮어쓰지 않음). 카카오로 시작했는데 같은 이메일의 이메일 회원이 있으면(`dup`) 자동으로 합치지 않고 로그인 화면으로 안내 → **이메일로 로그인하면 바로 ‘카카오도 연결할까요?’** 창이 떠요(한 번만 · 이 탭에서만).
- **마스터 › 회원 DB**: 목록 위 **전체 / 카카오 1초 가입 / 이메일 가입** 버튼(숫자 포함 · ‘가입 방식’ 드롭다운과 같이 움직여요). 카카오로 가입한 회원은 노란 말풍선 **‘카카오 1초 가입’** 표시 + 사진 옆 카카오 표시, 이메일로 가입한 뒤 카카오를 연결한 회원은 **‘카카오 연결’**, 카카오 쪽에서 연결을 끊은 회원은 ‘카카오 연결 끊김’. 회원 상세 · 내려받기(‘가입 방식’ 칸)도 같아요.

## 스토어 강사진 · 마이페이지 프로필

- **홈 강사진**(최대 8명): PC는 **처음 모델 그대로 4칸 카드**(카드 폭 약 285px · 색 모양 위 상반신 사진 · ‘클래스 N’ 표시 · 이름 · 소개 · 분야 · 동그란 SNS / 강사 페이지 버튼, 많으면 다음 줄로) — 잠깐 넣었던 큰 가로 슬라이드는 너무 커서 되돌렸어요. 휴대폰 · 태블릿은 가로로 밀어 보는 줄(두 장 반) + 아래 빨간 진행 막대.
- **강사진 메뉴**(`#/vod/teachers`): 위에 **강사 검색**(이름 · 소개 · 분야, 초성도 돼요 — ‘ㅁㄷㅍ’ → 문대표)과 **분야 버튼**(전체 + 강사들이 여는 분야). 고르면 ‘부업 · 창업 강사님 n명’처럼 결과 수가 보이고, 없으면 ‘찾는 강사님이 없어요 · 강사진 전체 보기’. 글자를 칠 때마다 다시 그리지 않고 카드만 숨겨서 입력이 끊기지 않고, 고른 분야 · 검색어는 다른 화면에 갔다 와도 남아요.
- **마이페이지 메뉴 이동**: 회원 정보 수정 → 기기 관리 → 고객센터처럼 마이페이지 안에서 메뉴만 바꿀 때는 **맨 위로 올라가지 않아요**. 메뉴 줄은 누른 자리 · 가로 위치 그대로, 새 내용이 화면 위로 지나가 있으면 메뉴 바로 아래부터 보이게 맞춰요(PC는 제목이 머리글 아래 보이게). 휴대폰 · 태블릿 메뉴 줄은 아래로 내려도 **머리글 바로 아래에 붙어 있어요**(붙으면 아래쪽 그림자), 다른 화면에서 들어오면 고른 메뉴가 줄 가운데 보이게 밀어 둬요.
- **마이페이지 프로필 카드**(휴대폰): 이름 아래 한 줄에 **포인트 · 내 프로필**을 나란히, 그 아래 진행중 강의 · 쿠폰 · 결제대기 · 배송중 숫자. 회원 정보 수정 폼은 클래스 이름을 `.vd-acctf` 로 바꿔 머리글 계정 버튼(`.vd-acct`) 모양이 섞여 잘리던 문제를 고쳤어요.

## 스토어 전체 메뉴 · 클래스 상세 탈잉형 (2026-11-07 · 탈잉 · 프레스런 벤치마킹)

- **전체 메뉴**(휴대폰 · 태블릿 아래 줄의 ‘메뉴’): 2026-11-08 사용자 요청으로 **예전 기본처럼 왼쪽에서 나오는 판**(넓은 화면 360px · 휴대폰 화면의 86% · 뒤는 어둡게)으로 되돌렸어요 — 하루 써 본 ‘화면 전체 덮기’는 뺐어요. 줄마다 **아이콘 + 글자는 프레스런 정도로 가볍게**: 글자 16px 보통 굵기(500) 검정, 아이콘은 바탕 없는 26px — 카테고리와 같은 **3D 그림**(전체 · VOD · 전자책 · LIVE · 무료 · 오픈 예정 · 분야 6개 — `assets/vod/cat/*.webp`), 그림이 없는 메뉴는 **색 선 아이콘**(돈되는 클래스 빨강 · 강사진 보라 · 내 강의실 파랑 · 찜 분홍 · 쿠폰 노랑 · 주문 초록 · 고객센터 하늘 · 소개 주황 · 파트너스 청록 · 두잉고 파랑 · 강사센터 회청 · 카카오톡 노랑). 묶음 사이는 8px 회색 띠. 무엇을 어떤 순서로 보여 줄지는 `vod.js drawerSecs` 한 곳(예전 화면 · React `ui/store/Shell.jsx` 같이 씀) — 꺼진 판매 영역(무료 LIVE · LIVE · 무료강의 · 전자책)은 예전처럼 빠져요.
  - **맨 위 (2026-11-08)**: ‘전체 메뉴’ 글자 대신 **두고클래스 로고**(누르면 메뉴가 닫히고 스토어 첫 화면) + 그 아래 회색 **검색 제목 문구 ‘배움이 기회가 되는 곳, 두고클래스’**(2026-12-28 부터 ‘해 보면 달라져, 두고클래스!’ · 2027-01-01 부터 방향성 문서 ‘세상의 모든 직업, 배움이 되다.’). 문구는 스토어 첫 화면 검색 제목(브라우저 탭 제목)과 같은 한 곳 `vod.js STORE_TITLE`(` | ` 앞부분 = `STORE_TAG`)에서 가져와요 — 서버가 보내는 `index.html` 의 `<title>` · 공유 제목을 바꾸면 여기도 같이 바꿔요. 화면 읽기 프로그램에는 창 이름 ‘전체 메뉴’가 그대로 읽혀요. 머리 내용은 `modal(title, body, cls, head)` / React `Modal` 의 `head` 로 넣어요.
- **클래스 상세 구성**(`/vod/p/<클래스>`):
  - **[PC]** 대표 영상이 없으면 맨 위 **넓은 썸네일(대표 배너 1200:420 · 예전 그대로)** → 아래 왼쪽: 베스트 후기 → 탭 → 본문 / 오른쪽: **따라오는 카드**(뱃지 · ‘미리보기 N개’ · 제목 · 별점 → 가격 → 한눈에 보는 정보 → 수강권 · 쿠폰 · 수강신청 · 찜 · 공유 · 환불 한 줄 — 화면보다 길면 카드 안에서 스크롤). **대표 영상이 있으면 탈잉 배치**(아래 ‘맨 위 대표 영상’): 왼쪽 위 16:9 영상 → 베스트 후기 → 탭 → 본문 / 오른쪽 카드는 영상과 같은 높이부터.
  - **[휴대폰 · 태블릿]** 썸네일(휴대폰은 화면 끝까지 16:10 · 예전 그대로) 또는 대표 영상(화면 끝까지 16:9) → 카드(같은 내용 · 뱃지 줄 오른쪽 ‘미리보기 N개’) → 베스트 후기(밀어서 넘김) → 탭 → 본문 → 아래 결제 막대(예전 그대로).
  - **가격은 제목 · 별점 바로 아래**(탈잉처럼): 수강권 강의는 12개월 기준 `정가(줄) · % · 월 가격` + ‘12개월 수강권 · 총 OOO원’, 그냥 가격은 `정가(줄) · % · 가격` + 할부 월 금액, 무료 · 오픈 예정가도 같은 자리. 할인 마감 시계도 그 아래. 카드 아래쪽의 큰 가격 · 정가/할인 금액 줄은 빼고(위와 겹쳐서) 쿠폰 적용가만 남겼어요. 계산: `vod.js headPrice · headView`.
  - **한눈에 보는 정보**(탈잉의 ‘VOD · 총 36강’ 줄): VOD 는 `VOD · 총 N강 · 시간` · 수강 기간 · PC/모바일 수강 · 강의 노트, 전자책 · 종이책 · LIVE · 오프라인은 각자 맞는 줄(`headInfo`). 예전 ‘구매하면 OOO 강사 두잉고 강의실이 열려요’ 상자는 **한 줄(빨간 아이콘)**로 줄였어요.
  - **뺀 것 · 옮긴 것**: 제목 아래 ‘고민 따옴표 소개 글’ · ‘이런 분들께 추천드려요’ 목록(소개 탭 안에 있는 것과 겹침) · ‘강의 정보’ 회색 상자 · 두잉고 강의실 큰 상자를 위에서 뺐어요. 강사 코멘트는 **강사 소개** 칸 아래로, 미리보기 카드는 **커리큘럼** 맨 위로, ‘수강권 · 1:1 코칭’ 안내는 **이용 안내**(강의 정보 다음)로 옮겼어요.
  - **탭 5개**(탈잉 · 프레스런처럼 한 페이지를 누르면 그 칸으로 내려가요): 클래스 소개 · 커리큘럼 · **다짐 · 후기 N**(2026-11-08 · 후기 + 다짐 한마디를 한 숫자로 · 숫자는 탈잉 ‘리뷰 613’처럼 빨간 글씨 · 0이면 숫자 없음 · 종이책은 ‘다짐 · 독자 후기’) · **강사 소개**(새로) · 이용 안내 — 고른 탭은 빨간 글자 + 밑줄, 탭 줄은 머리글 아래 붙어 따라와요. 화면 순서도 탭 순서 그대로(소개 → 커리큘럼 → 후기 · 다짐 → 강사 → 강의 정보 · 수강권 · FAQ · 환불).
  - 소개 탭 본문은 가볍게: 어두운 큰 띠 → 연회색 상자, 말풍선 색 번갈이 → 같은 연회색 카드, 왼쪽 정렬(CSS만 — 마스터가 쓰는 칸은 그대로).
- **맨 위 썸네일 (2026-11-08 예전으로 되돌림 → 같은 날 영상은 다시)**: 대표 영상이 없으면 대표 배너(썸네일 그림 · 마스터가 올린 배너 이미지) 그대로. 예전 썸네일 왼쪽 아래 있던 **‘미리보기 N개’** 버튼은 카드 뱃지 줄 오른쪽으로 옮겼어요(아래 ‘클래스 상세 맨 위 대표 영상’). 썸네일 HTML 은 `vod.js heroHtml` · React `ProductPage.jsx Hero` 같은 모양이에요.

## 클래스 상세 맨 위 대표 영상 · 베스트 후기 · ‘다짐 · 후기’ 탭 (2026-11-08 · 탈잉처럼)

- **맨 위 대표 영상**: 마스터 › DOOGO CLASS › 클래스 관리 › 세팅 › 3 썸네일의 **‘상세 맨 위 영상’**(유튜브 · 비메오 · mp4 주소)을 넣으면, 상세 맨 위에서 그 영상이 **소리 끈 채로 저절로 반복 재생**돼요(탈잉처럼). 비우면 예전 넓은 썸네일 그대로 — 2026-11-07 처럼 미리보기 강의 영상을 대신 틀지 않아요. ‘상세 맨 위 영상 잠깐 끄기’를 켜면 주소는 두고 썸네일만 보여요.
  - **배치(탈잉)**: [PC] 왼쪽 위 16:9 영상(본문 폭 · 둥근 모서리) → 베스트 후기 → 탭 → 본문 | 오른쪽 따라오는 카드는 영상과 같은 높이부터. [휴대폰] 영상이 화면 끝까지(16:9 · 모서리 없음) → 카드 → 베스트 후기 → 탭.
  - **재생**: 오른쪽 위 **⏸ 멈추기 버튼 · ‘소리 켜기 · 소리 끄기’**(탈잉 ‘음소거 해제’ 자리 · 실제로 돌 때만 보여요). **영상을 아무 데나 누르거나 ⏸ 버튼을 누르면 멈추고**(가운데 큰 ▶ · 유튜브는 대표 그림을 다시 덮어서 멈춘 화면의 유튜브 제목 · 다른 영상 안내가 안 보이게), 다시 누르거나 ▶ 버튼을 누르면 이어서 재생해요. 사람이 멈춘 영상은 화면 밖 · 미리보기 창에서 돌아와도 멈춘 그대로예요(`vod.js heroToggle` · React `HeroVid`). 주소에 시작 시각(`&t=1558s` · `t=25m58s` · `start=`)이 있으면 **그때부터** 재생하고, 영상이 끝나면 그 시각으로 돌아가 다시 돌아요(유튜브 반복은 0초부터라서 직접). 재생 전(불러오는 중)에는 유튜브 큰 썸네일이 보이다가 재생이 시작되면 걷혀요. 미리보기 창이 열려 있거나 영상이 화면 밖으로 지나가면 잠깐 멈추고, 돌아오면 — 우리가 멈춘 것만 — 다시 틀어요. 자동 재생이 막힌 휴대폰(저전력 모드 등)은 7초 · 12초 뒤 영상을 눌러서 재생할 수 있게, 데이터 절약 설정이면 저절로 틀지 않고 눌러서 재생(소리 켠 채). ‘동작 줄이기’(윈도우 애니메이션 효과 끔) PC 도 소리 없이 저절로 재생해요. 퍼가기가 막힌 영상이면 썸네일만 남아요.
  - **코드**: `vod.js heroOf`(주소 → 유튜브 · 비메오 · mp4 · 시작 초 `tStart`) · `heroVid`(영상 칸) · `heroWire`(그린 뒤 iframe · video 붙이기 · 유튜브 신호 주고받기) · `heroSnd` · `heroPause` — React `ProductPage.jsx HeroVid` 도 같은 함수를 써요. 비교 시험은 영상 칸 안쪽(iframe)과 재생 표시만 빼고 봐요(`e2e/lib.js`).
  - **AI 굿즈 클래스(v2)**: 사용자가 준 유튜브 주소(`…watch?v=j7TDQ-D1M1s&t=1558s` · 25분 58초부터)를 일회성 작업 `2026-11-08-v2-teaser` 가 배포 때 한 번 넣어요(영상 칸이 비어 있을 때만 · 미리보기는 시험용 DB 에 먼저). 바꾸려면 마스터 › 클래스 세팅에서 주소만 바꾸면 돼요.
- **찜 숫자 하트 (2026-11-08)**: 상세 제목 아래 ‘♥ 찜 수’ 하트는 **속까지 채운 빨간 하트**(CSS `.vd-pdt-rate > span > .icon`). 누르는 찜 버튼(가격 카드 ‘찜’ · 아래 막대 하트)은 예전처럼 찜했을 때만 채워져요.
- **숫자로 망설이지 않게 (2026-11-08 · 막 시작한 스토어라 ‘수강생 0명’ · ‘후기 0’ 이 오히려 구매를 망설이게 해서)**
  - **상세 제목 아래 줄**: ‘수강생 N명+’ · ‘판매 N권+’ 와 찜한 사람 얼굴을 뺐어요. 이제 **‘♥ 찜 수 | 💬 다짐 · 후기 N’**(누르면 다짐 · 후기 칸으로) — 0 인 숫자는 빼고, 둘 다 0 이면 줄이 없어요. 별점은 ‘다짐 · 후기’ 칸 안에서 보여요. 마스터의 ‘표시 수강생(base)’ 값은 그대로 남아 있지만 스토어에는 안 보여요. (BEST 카드의 ‘👥 100+’ 는 100명이 넘을 때만 보여서 그대로 뒀어요.)
  - **카드(홈 · 목록 · 검색 · 강사 페이지 · 함께 보는 클래스)**: 패스트캠퍼스처럼 **찜 수를 썸네일 오른쪽 위 ‘N ♡’ 알약**으로(반투명 검정 · 흰 글자 · 찜하면 빨간 하트 · 0 이면 숫자 없이 하트만 · 10 이상은 ‘120+’ 처럼 10단위 — `vod.js likeNum`). 카드 아래의 ‘♡ 찜 수 | ★ 별점 후기 N’ 줄은 뺐어요(강사 이름만). 후기 · 다짐은 클래스 상세(제목 아래 줄 · ‘다짐 · 후기 N’ 탭 · 베스트 후기 줄 · 다짐 쿠폰)에서 보여 줘요. (2026-11-19 부터 카드 아래 칩 · 가격 · 혜택은 ‘스토어 카드 썸네일 아래 보강’ 참고)
  - 가격 카드 ‘찜’ · 아래 막대 하트도 찜 0 이면 숫자 없이.
- **결제 쿠폰 자동 고르기 (React · 2026-11-08 고침)**: 결제 화면이 열린 뒤에 쿠폰이 들어오면(방금 다짐해서 받은 다짐 쿠폰 등) ‘사용 가능 1장’ 인데도 ‘쿠폰 쓰지 않기’ 로 남아 있었어요 — 쿠폰 목록이 바뀌면 고르기 칸을 다시 그려 가장 많이 깎이는 쿠폰을 골라 둬요(예전 화면과 같게 · `CheckoutPage.jsx` select `key`).
- **상단 영상 (2026-11-08 고침)**: 윈도우 ‘애니메이션 효과’를 끈 PC(동작 줄이기)에서는 일부러 자동 재생을 안 해서 유튜브 재생 버튼 · 제목이 보였어요 → 이제 탈잉처럼 이런 PC 에서도 소리 없이 저절로 재생(데이터 절약 설정만 눌러서 재생). ‘소리 켜기’ 알약은 영상이 실제로 돌 때만(`is-run`).
- **상단 영상 멈추기 (2026-11-08 고침)**: 영상 위를 눌러도 아무 일이 없었어요 — 유튜브 화면은 제목 · 다른 영상 안내가 눌리지 않게 막아 두었고(`pointer-events: none`), 버튼은 ‘소리 켜기’ 하나뿐이었어요. 이제 **영상을 누르거나 오른쪽 위 ⏸ 버튼**으로 멈추기 · 다시 재생(휴대폰도 같아요). 멈추면 가운데 큰 ▶, 버튼은 ▶ 로 바뀌어요. 사람이 멈춘 영상은 스크롤로 화면 밖에 다녀오거나 미리보기 창을 닫아도 저절로 다시 틀지 않아요(우리가 잠깐 멈춘 것만 다시 틀어요). 상시 e2e(react · 3) 클래스 상세)에 가짜 유튜브 플레이어로 ‘누르면 멈춤 → 화면 밖 다녀와도 그대로 → ▶ 로 다시 재생’ 확인을 넣었어요(예전 화면 · React · PC · 휴대폰).
- **‘미리보기 N개’ 버튼 자리**: 썸네일 · 영상 위(왼쪽 아래)에서 **카드 맨 위 뱃지 줄(NEW · 추천 · 온라인 …) 오른쪽**으로 — 영상과 겹치지 않게. 누르면 예전처럼 미리보기 창(그대로). `vod.js pcTag` · React `PcTag`.
- **베스트 후기**: 마스터 › DOOGO CLASS › **후기 · 다짐 · 문의** 의 후기 · 다짐 한마디 줄마다 **‘베스트로’ / ‘베스트 빼기’** — 고른 것(숨긴 것 빼고)이 그 클래스 상세 **탭 바로 위 ‘베스트 후기’ 가로 카드 줄**에 보여요(탈잉 ‘베스트 리뷰’처럼 · 후기 먼저, 그다음 다짐 · 최근 쓴 순 · 20개까지). 카드: 별점(다짐은 ‘다짐 한마디’ 표시) · 이름 · 글 4줄, 누르면 아래 그 칸으로. PC 는 오른쪽 위 좌우 화살표 · 마우스로 끌기, 휴대폰은 밀어서. 고른 게 없으면 이 줄은 없어요. 표시는 문서의 `best: true` — 서버는 마스터만 켜고 끌 수 있고(회원이 자기 후기 · 다짐을 고쳐도 그대로 · 새로 쓰면서 켤 수 없음), 한 건씩 표 `reviews.best` · `pledges.best` 열로도 보여요. `vod.js bestOf · bestHtml` · React `Best`.
- **운영 배포 (2026-11-08 · main `f088fed` · 520c915 에서 15개)**: 빌드 기록 — 배포 전 백업 문서 90개(240KB) · 2부 표 모양 바꿈 reviews 0줄 · pledges 0줄 · settings 4줄(새 열: 후기 글 · 베스트 · 숨김 · 상세 맨 위 영상) · B3 members 열 다시 4(회원 쿠폰 한 건씩 4줄) · B6 settings 한 건씩 59줄(배너 포함) · 영역 B2~B6 모두 ‘맞음’ · 표 37개 RLS · 일회성 `2026-11-08-v2-teaser` 완료(넣음 · 25:58) · READY · 운영 주소 /vod/p/v2 React 화면 200 · 서버 오류 0.
- **운영 배포 (2026-11-08 · main `c379246` · f088fed 에서 2개 — 상단 영상 멈추기 · 다시 재생)**: 빌드 기록 — 배포 전 백업 문서 90개(240KB) · 백업 표 13개 · 영역 B2~B6 모두 ‘맞음’(reviews 0줄 · pledges 0줄 · settings 한 건씩 59줄) · 새 일회성 작업 없음 · 빠진 기본값 바뀐 것 없음 · READY · 운영 주소 /vod/p/v2 200(화면 파일 `?v=c379246b`) · 서버 오류 0.
- **운영 배포 (2026-11-09 · main `cfa93e8` · c379246 에서 4개 — 두잉고 영상 비메오 · 자동 로그아웃 60분 · 주차 강의일 5일 전 열림 · 커리큘럼 기본값)**: 빌드 기록 — 배포 전 백업 문서 90개(241KB) · 백업 표 14개 · 표 37개 RLS · 영역 B2~B6 모두 ‘맞음’ · 새 일회성 작업 없음 · 빠진 기본값 바뀐 것 없음 · READY · 운영 주소 /center/login 200(화면 파일 `?v=cfa93e8d`) · 서버 오류 0.
- **운영 배포 (2026-11-09 · main `0ae97c6` — 수강생마다 커리큘럼 · 문대표 3기 → 5주 기본 과정)**: 빌드 기록 — 배포 전 백업(바뀐 데이터 없어 최근 백업 #22 그대로 · 문서 90개) · 영역 B2~B6 모두 ‘맞음’ · 일회성 `2026-11-09-moon3-cur-main` 완료(3기 c4: 4주 압축 과정 → 5주 기본 과정 · 자사몰셋팅 · 운영 3기에는 진행 주차 제한이 없어 **5주 전체**) · READY · 서버 오류 0.
- **운영 배포 (2026-11-09 · main `64668ef` · 0ae97c6 에서 4개 — 글 속 주소 파란 링크 · 수정 창 ‘복사’ · 과제 목록 카드 전체 클릭 · 메뉴 순서)**: main 에 올린 뒤 8분이 지나도 Vercel 이 운영 빌드를 시작하지 않아 같은 커밋(main 64668ef)으로 운영 빌드를 직접 시작했어요. 빌드 기록 — 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 `2026-11-09-menu-order` 완료(강사 5명 메뉴 순서 정리 · 그대로 0) · 빠진 기본값 없음. 사이트 200(새 `?v=64668ef1`) · 서버 오류 0.
- **운영 배포 (2026-11-09 · main `ca519ca` — 수강생 메뉴 = 강사센터 메뉴 구성 그대로)**: 이번엔 Vercel 이 main 에 올리자마자 운영 빌드를 시작했어요(지난번 64668ef 도 늦게나마 자동 빌드가 한 번 더 돌았지만 일회성 작업은 이미 끝나 있어 그대로). 빌드 기록 — 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 새 일회성 작업 없음 · 빠진 기본값 없음. 사이트 200(새 `?v=ca519ca6`) · 서버 오류 0.
- **운영 배포 (2026-11-14 · main `cbe6a5d` · 3dcee53 에서 — PG 결제 수수료 7.5% 확정 · 패밀리 문구 6a1985f 함께)**: Vercel 이 바로 운영 빌드(약 75초). 빌드 기록 — Supabase 접속(서울 · 6543) · 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 작업 `2026-11-15-pg-fee-75` 완료(저장된 RS PG 공제 값 없음 → 기본값 7.5% 그대로 · 바꾼 문서 0) · 빠진 기본값 없음. 운영 `shared/settle.js` 200(새 정산 규칙 · `SETTLE_FEE_DEF 7.5`) · 서버 오류 0. 강사 정산 공제 7.5%는 2026-11-15 결제분부터예요.
- **운영 배포 (2026-11-14 · main `35a63f8` · cbe6a5d 에서 — 패밀리 · 파트너스 한 화면 `/vod/partners` 위 탭 825bd69 · 마지막 안내 카카오 대신 소개서 버튼(새 창) · 체험 계정 바로 로그인 35a63f8)**: Vercel 이 바로 운영 빌드(약 77초). 빌드 기록 — Supabase 접속(서울 · 6543) · 배포 전 백업(바뀐 데이터 없어 최근 백업 #35 그대로 · 문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 작업 `2026-11-14-partners-tab-links` 완료(저장된 첫 화면 배너에 예전 주소 링크 없음 → 바꾼 문서 0) · 빠진 기본값 없음. 운영 `/vod/partners` 200(React · 화면 파일 `?v=35a63f8f`) · 운영 `vod.js` 와 React 묶음 모두 소개서 링크 3개 · 두 탭 마지막 안내에 카카오 버튼 0 · 서버 오류 0.
- **운영 배포 (2026-11-14 · main `7afb2f0` · 35a63f8 에서 — 파트너스 탭 왼쪽 · 기본 · 패밀리 첫 화면 연한 분홍 · 패밀리 마지막 안내 ‘카카오톡 패밀리 문의하기’ · 소개서 3개 DocSend · 바닥 DOOGO CLASS 칸 짧게 · 강사센터 로그인 바로가기 2개)**: Vercel 이 바로 운영 빌드(약 74초). 빌드 기록 — Supabase 접속(서울 · 6543) · 배포 전 백업(문서 90개 · 285KB) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 새 일회성 작업 없음 · 빠진 기본값 없음. 운영 `vod.js`(`?v=7afb2f0e`) — DocSend 링크 3개 · 탭 순서 파트너스 → 패밀리 · ‘카카오톡 패밀리 문의하기’ · 바닥 ‘두고클래스 소개’ (publitas 는 주석에만) · 서버 오류 0.
- **운영 배포 (2026-11-12 · main `3dcee53` · 94c4839 에서 — 두고 패밀리: 로그인 ‘마스터 · 패밀리’ 탭 · 영업 파트너 → 패밀리센터 · 체험 계정 partner / partner · owned / owned)**: Vercel 이 바로 운영 빌드. 빌드 기록 — 배포 전 백업(바뀐 데이터 없어 #34 그대로 · 문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 작업 `2026-11-12-family-demo` 완료(영업 패밀리 partner · 온드미디어 owned 만듦) · 서버 오류 0.
- **운영 배포 (2026-11-11 · main `ce47ef3` · dc8b871 에서 — 셀러훈 강사 사진: 안경 벗고 각시탈 쓴 사진으로 · 같은 파일 자리 `assets/home/sellerhoon-profile.webp` 라 강사진 · 첫 화면 배너 · 클래스 카드 · 클래스 상세가 모두 바뀜)**: Vercel 이 바로 운영 빌드(70초) · 서버 오류 0. 공유용 JPG(`.og.jpg`)도 빌드 때 새 사진으로 다시 만들어요. 마스터에서 강사 사진을 따로 올린 곳이 있으면 그 사진은 그대로예요.
- **운영 배포 (2026-11-11 · main `1316dec` · 5afd9ef 에서 — 포트원 → 토스페이먼츠 · 탈잉처럼 결제수단 목록 · 무통장 입금 받기 스위치 · 현금영수증 신청 마스터 표시 · 개인정보처리방침 2차 개정 공지)**: Vercel 이 바로 운영 빌드(71초). 빌드 기록 — 배포 전 백업(문서 90개) · Supabase 보기 6개 다시 만듦(‘PG 상태’ 열) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 새 일회성 작업 없음. 운영에는 토스 키가 아직 없어서(`/api/vod-config` toss null) 결제 화면은 전처럼 카드 ‘PG 심사 중’ + 무통장 입금(자동 · 라이브 키 전이라 받음). `/legal.js` 에 개인정보처리방침 개정 안내(공지 11/11 · 시행 11/18) 확인 · 서버 오류 0. 미리보기(Preview)에는 화면 보기용 임시 토스 값(`TOSS_CLIENT_KEY` · `TOSS_SECRET_KEY` · `TOSS_METHODS` — 진짜 키 아님 · 결제창은 안 열려요)을 넣어 뒀어요 — 대표님 토스 테스트 키로 바꾸면 시험 결제창이 열려요.
- **운영 배포 (2026-11-10 · main `5afd9ef` · 210aa10 에서 — 수업 캘린더(코치센터 · 강사센터) 맨 위에 수강생과 같은 한 달 달력)**: Vercel 이 바로 운영 빌드(58초). 빌드 기록 — 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 새로 할 일회성 작업 없음 · 빠진 기본값 없음. 운영 admin.js 200(새 달력 `schedCal` 들어감) · 서버 오류 0.
- **운영 배포 (2026-11-10 · main `210aa10` · 4f41718 에서 — 강의 목록 요약 · 자료 준비된 것 먼저(677561b · 먼저 배포) / 첫 책 1,000원 할인 쿠폰 / 코치센터 대시보드 · 모든 센터 로고 → 대시보드 · 운영팀 상담 버튼)**: Vercel 이 바로 운영 빌드. 빌드 기록 — 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 `book-coupon`(쿠폰 마스터 목록 · 결제 가격표에 추가 · 문대표 종이책 판매가 14,900원 → 없음(정가 15,900원) · 회원 6명에게 한 장씩 · 이미 가진 회원 0) · 빠진 기본값 없음. 책 상세 200(15,900원 · 쿠폰 적용 시 결제 18,400원) · 서버 오류 0.
- **운영 배포 (2026-11-10 · main `4f41718` · 2f286f9 에서 2개 — 수강생 상세 ‘체험(테스트) 계정’ 체크 칸 · 2주차 제목 ‘시장조사 3개’ / 문대표 종이책 최종 표지 · 14,900원 + 배송비 3,500원 · 목차 · 3기 5주차 12/15(화) 온라인 강의 · 녹화본 12/16 · 과제 마감 12/18)**: Vercel 이 바로 운영 빌드. 빌드 기록 — 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 `moon-w2-title-3`(4주 압축 과정 2주차 제목만) · `moon-book-final`(표지 · 상세 이미지 · 판매가 · 배송비 · 쪽수 · 판형 · 목차 · 소개 글 5칸 새 글 · 가격표 맞춤 — 마스터가 고친 글 없음) · `moon3-w5-online`(3기 c4 5주차 12/15 19:00~22:00 온라인 · 녹화본 12/16 · 마감 12/18 · 겹치던 12/15 특별 일정 1개 지움 · 입장 링크는 없었어요) · 빠진 기본값 없음. 책 상세 200(판매가 14,900원 · 새 표지 공유 이미지 · `?v=4f41718c`) · 서버 오류 0.
- **운영 배포 (2026-11-10 · main `2f286f9` · ca519ca 에서 3개 — 메뉴 구성 저장 · 응원 영상 썸네일 · ACI EXPRESS · 제휴사 13곳 · 제휴 혜택 여백 / 2주차 벤치마킹 · NZD 빼기 / 체험 계정 로그인 · 로그아웃마다 처음으로)**: Vercel 이 바로 운영 빌드. 빌드 기록 — 배포 전 백업(문서 90개) · 2부 영역 표 B2~B6 모두 ‘맞음’ · 일회성 `moon-aci-partners`(1:1 상담 ACI EXPRESS · 제휴 13곳 더함) · `moon-w2-benchmark`(기본 · 4주 압축 과정 2주차 시장조사 2개 · 이미 낸 제출 1개의 NZD 문구 지움) · `demo-reset`(문대표 체험 계정 1개 처음으로 · 끝난 기수 체험 계정 없음 — 다른 강사는 체험 계정 표시가 된 계정이 아직 없어요) · 빠진 기본값 없음. 사이트 200(새 `?v=2f286f93`) · 서버 오류 0.
- **시험**: 서버 시험 41번(베스트는 마스터만 · 표 열 · 일회성 · 화면 코드) · React 비교 시험(회원 다짐 → 마스터 ‘베스트로’ · 클래스 세팅 영상 주소 → 상세 PC · 휴대폰 예전 화면 = React → 되돌리기) · 가짜 유튜브 플레이어로 재생 · 소리 · 미리보기 창 · 화면 밖 멈춤 · 끝나면 시작 시각으로 · 동작 줄이기 · 대답 없는 플레이어(12초 뒤 눌러서 재생)를 예전 화면 · React 둘 다 확인.

## 다짐 쿠폰 (2026-11-08 · 클래스 상세 ‘나의 다짐 한마디’)

- **규칙**: 클래스 상세에서 다짐을 **20자 이상**(띄어쓰기 여러 개는 하나로, 앞뒤 빈칸 빼고 셈) 처음 남기면 **그 강의에만 쓰는 5,000원 쿠폰**(받은 날부터 30일)이 들어와요. 클래스마다 한 번(지우고 다시 써도 한 번), 이미 산 강의 · 무료 · 오픈 예정 · 종이책은 쿠폰 없이 다짐만. 20자보다 짧은 다짐은 화면 · 서버 모두 받지 않고, 고칠 때도 20자보다 짧으면 예전 글 그대로.
- **서버가 줘요**: 다짐 저장 뒤 `api/_lib/vodaccess.js after()` 가 회원 문서(`vm:`)에 쿠폰 · 받은 클래스(`plCps`)를 넣어요. 회원이 직접 고칠 수 있는 칸이 아니라 쿠폰을 꾸며 넣을 수 없어요. 규칙 숫자(5,000원 · 30일 · 20자)와 쿠폰 정의는 화면 · 서버 같은 공용 모듈 `shared/price.js`(`PLEDGE` · `pledgeLen` · `pledgeDef` · `pledgeable`) — 결제 금액 계산(`api/_lib/vod.js quote`)도 같은 정의로 그 강의(`pid`)에만 빼요. 마이페이지 쿠폰 · 결제 화면 · 마스터 회원 쿠폰 목록에 ‘다짐 쿠폰 · ‘강의 제목’ 전용’으로 보여요.
- **쓰게 만드는 장치**: 다짐 칸 위 쿠폰 띠(‘다짐 20자 이상 남기면 이 강의 5,000원 쿠폰’) · 예시 문장 3개(누르면 칸에 채워짐) · 글자 수 막대(20자가 되면 초록) · 버튼 ‘다짐 남기고 쿠폰 받기’(20자 전에는 꺼짐) · 가격 카드 쿠폰 아래 ‘다짐 쓰고 5,000원 쿠폰 받기’ 버튼(누르면 다짐 칸으로) · 로그인하러 갔다 와도 쓰던 글이 남아요(이 기기 · 클래스마다). 받은 뒤에는 초록 ‘쿠폰을 받았어요’ 띠(쓸 수 있는 날짜).

## 스토어 첫 화면 배너 (2026-11-08 탈잉형 카드 시험 → 되돌림)

- 탈잉처럼 정사각형 큰 카드(휴대폰 한 장 · PC 세 장)로 바꿔 미리보기에서 보여 드렸다가, 사용자 판단으로 **예전 배너(가운데 크게 · 양옆 살짝 · 24px 둥근 모서리 · 별 스티커)로 되돌렸어요** — PC · 휴대폰 모두. 이미지 배너도 예전처럼 PC(1672 × 736) · 모바일(1050 × 600) 이미지를 따로 올려요. 시험 때 시험용 DB 의 기본 이미지 배너에 들어간 정사각형 이미지 칸(`sq`) · `v24` 표시는 화면이 쓰지 않아 그대로 둬도 돼요(운영에는 안 들어갔어요).

## 휴대폰에서 PC 화면 보기 (?pc=1 · 2026-11-08)

- 주소 뒤에 **`?pc=1`** 을 붙여 열면(예: `/vod?pc=1`) 휴대폰에서도 화면을 **PC 폭 1280px** 로 그려서 PC 화면 그대로 작게 보여요(손가락으로 확대). 한 번 켜면 쿠키 `dc_pc=1` 로 그 브라우저에서 다른 화면으로 옮겨도 계속 PC 화면, **`?pc=0`** 으로 원래대로(쿠키 지움 · 브라우저 세션이 끝나도 지워져요).
- React 화면은 `app/(react)/layout.js generateViewport` 가 주소(`x-dc-path` 의 `?pc=`)와 쿠키를 보고 처음부터 `width=1280`(Next 기본 `initial-scale=1` 은 빼요 — 빼야 PC 화면 전체가 보이게 줄여서 시작) 을 내보내고, 머리 스크립트(HEAD_JS)가 쿠키를 켜고 꺼요. 예전 화면은 `class/index.html` 머리 스크립트가 같은 규칙으로 화면 폭 표시(meta viewport)를 바꿔요.
- 검색 · 공유에는 영향 없어요(대표 주소 canonical 은 `?pc=` 없는 주소 그대로). 마스터 · 강사가 휴대폰으로 PC 화면을 확인할 때 써요.

## 두잉고 사용법 영상 (/doinggo/guide)

- **들어가는 곳**: 두잉고 소개 화면 머리글 ‘사용법 영상’ · 바닥글 브랜드 칸의 **사용법 영상** 버튼(입점 문의하기 · 강사센터 옆) · 바닥글 ‘바로가기’의 **사용법 영상 · 강사 / 수강생**. 주소 `/doinggo/guide/ins/<영상>` · `/doinggo/guide/stu/<영상>`.
- **화면**: 압도마케팅 사용법 영상처럼 큰 제목 + **강사 버전 / 수강생 버전** 탭 → 큰 묶음별 목록(제목 · 길이) → 소리 없는 영상. 영상은 처음 카드(아이콘 · 제목 · 한 줄 설명) → 단계마다 실제 화면 위에서 **누를 곳으로 확대해 따라가고, 마우스가 움직여 누르고, 아래 자막**(빨간 강조 글자)이 바뀌어요 → 끝 카드(다시 보기 · 4초 뒤 다음 영상). 위쪽 단계 막대 · 아래 시간 막대(끌기) · 일시정지 · 전체 화면(아이폰은 화면 가득) · 키보드(스페이스 · ← → · F). 영상 아래 ‘강사센터에서 열기 / 수강생 화면 열기’.
- **고른 영상 (꼭 알아야 직접 세팅할 수 있는 것만)**: 강사 13편 — 첫 세팅(기본 정보 · 색상 · AI 조교, 수강생 메뉴 구성) · 기수 · 수강생(기수 일정 설계, 수강생 추가 · 승인, 다음 기수 신청) · 강의 · 과제(주차별 강의 올리기, 과제 만들기 · 자동 검수, 과제 검수 · 피드백, 시작 가이드 · 빠른 이동) · 홍보 페이지(무료강의 페이지, 강사 소개 페이지) · 소통(1:1 요청 답변, 코치 계정). 수강생 7편 — 로그인 · 홈 화면 · 주차별 강의 · 과제 내기 · 1:1 요청 · AI 조교 · 수업 캘린더. 로그아웃 · 단순 보기처럼 쉬운 메뉴는 뺐어요.
- **만드는 법**: `scripts/guide-capture.js` 가 개발 서버(새 데이터베이스)에서 실제 화면을 단계마다 찍어 `assets/guide/<영상>/NN.webp` 와 `guide-data.js` 를 만들어요 (강사 PC 1280×800 · 수강생 휴대폰 390×844, 실명은 찍기 전에 가려요). 화면이 바뀌면 그 파일의 단계(누를 곳 · 자막)만 고치고 `node scripts/guide-capture.js 4480 [영상 id]` 로 다시 찍어요. 운영 데이터베이스에는 절대 돌리지 마세요. 재생기는 `guide.js` · `guide.css`.
- **두잉고 첫 화면에서 들어가기 (2026-11-02)**: ‘3가지 보기’ 아래 검은 띠 ‘사용법 영상 · 이제 고민하지 마시고, 바로 시작하세요’를 누르면 `/doinggo/guide`. 바닥은 왼쪽 ‘사용법 영상’ 버튼 하나만 두고, ‘바로가기’ 칸의 ‘사용법 영상 · 강사 / 수강생’ 링크는 뺐어요. 마지막 문의 영역(‘다음 기수부터, 두잉고로 운영해 보세요’)에는 ‘입점 문의하기’ 옆에 흰 바탕 · 검정 글씨 **회사소개서** 버튼(DocSend `https://docsend.com/view/v7hxrurp8thb6qgf`, 새 창 — 주소는 `home.js` `DECK_URL`).

## DOOGO CLASS 전용 강사 이름 · 사진 (2026-11 · 2027-01-01 가상 강사는 지움)

- (예전 기록 · 2026-11) 초이 강사가 아직 DOOGO CLASS 정식 계약 전이라, 스토어(테스트 클래스)에서만 **가상 강사**(다른 이름 · AI로 만든 가상 인물 사진)로 보여 줬어요. 두잉고(강사 플랫폼 · 강사 카드 · 강사 소개 · 무료강의 페이지)는 초이 이름 · 사진 그대로였어요.
- **2027-01-01 대표님 요청으로 가상 강사를 DOOGO CLASS 에서 모두 지웠어요** — 아래 ‘가상 강사 정리’ 절을 보세요. 가상 인물 사진 파일도 지웠어요.
- 구조(지금도 남은 장치): `vod.js`의 `STORE_AS = { iid: { name, slug, photo, field } }` — 두잉고 강사 계정은 그대로 두고 스토어에서만 이름 · 사진 · 분야를 바꿔 보여 줄 수 있어요. 스토어는 그 강사의 두잉고 SNS · 경력 · 두잉고 무료강의/기수 페이지 링크 · ‘두잉고 기수 강의’ 안내를 쓰지 않아요. 지금은 **비어 있어요**(`STORE_AS = {}`).
- 마스터 › DOOGO CLASS 화면은 `STORE_AS` 이름이 있으면 그 이름, 없으면 두잉고 강사 이름으로 보여요(정산은 두잉고 계정 기준 그대로).
- 예전 일회성 작업 `2026-11-01-store-choi-to-yuna` 는 운영에서 이미 돌았고, 지금은 아무것도 바꾸지 않아요(새 시험 DB 에서도 가상 강사 이름이 생기지 않게). 화면 쪽 같은 단계(v22)도 아무것도 안 해요.

## 가상 강사 정리 (2027-01-01 · 대표님 요청)

대표님 요청: 가상으로 넣어 둔 스토어 강사(강사 choi 의 스토어 전용 이름)의 강의 · 강사진 · 메인 배너 등 DOOGO CLASS 데이터를 모두 지우기.
운영 DB 는 일회성 작업 `2027-01-01-choi-store-clean` (`api/_lib/oneoff.js` 의 `choiStoreClean`) 이 배포 때 한 번 정리해요 (배포 백업이 먼저 만들어져요).

- **지우는 것 (DOOGO CLASS 스토어 쪽만)**
  - 스토어 상품 중 강사 choi 의 것(시안 VOD · 오픈 예정 · LIVE · 무료 LIVE) — 결제 가격표(vcat)의 같은 줄 · 그 상품을 가리키는 ‘다음 추천(next)’ 칸도요.
  - 그 상품 또는 가상 강사 이름이 들어간 메인 배너 · 홈 진열 줄(picks · hide)의 그 상품 · 가상 강사 주소(choi · 예전 스토어 이름 주소).
  - 회원 태그 · 관심 태그(crm.tags)의 가상 강사 팬 태그, 스토어 강사 소개(tprof)의 choi · 예전 주소 칸.
  - 지운 상품의 좋아요 · 판매 수 칸(vstat), 후기(vr) · 다짐(vpl), 지운 상품 · 가상 강사 페이지로 가는 짧은 링크(sl).
  - 스토어 강사 노출 끔 목록(insOff)에 choi 를 더해요 — 강사진 카드 · 강사 페이지도 스토어에서 빠져요.
- **숨기기만 하는 것**: 지금 수강 권리가 있는 주문(결제 완료 — 0원 쿠폰 · 무료 신청 포함 · 입금 대기)이 있는 상품은 지우지 않고 `hidden` 으로 둬요. 산 회원은 내 강의실에서 그대로 들어요. 그 상품 글에 남은 가상 강사 이름은 두잉고 강사 이름(초이)으로 바꾸고, AI 사진 칸은 비워요. 결과에 ‘주문 N건 — 지우지 않고 숨김’으로 남아요.
  - 체험 계정(앱 심사용 0원 체험 주문 · `demo`)은 진짜 수강생이 아니라 세지 않아요 → 그 상품은 지워지고, 체험 계정 강의실에서도 빠져요.
  - 환불 · 철회 · 결제창만 열고 끝난 주문(ready · failed)도 수강 권리가 없어 세지 않아요.
- **그대로 두는 것**
  - 주문(vo:*)은 전자상거래법에 따라 5년 보관하는 거래 기록이라 지우지도 고치지도 않아요. 주문 안 상품 이름에 예전 이름이 남은 건수만 결과에 적어요(마스터 주문 목록에서만 보여요).
  - 두잉고 쪽: 강사 계정(ins:choi) · 콘텐츠(content:choi) · 기수 · 계약(meta.contracts) · 정산 비율(insRates) · 두잉고 소개 카드 순서(dgOrder) · 두잉고 주문.
- 코드 쪽: 스토어 씨앗 데이터의 가상 강사 배너 · 무료 LIVE · 팬 태그를 뺐고, `STORE_AS = {}` 예요. 가상 인물 사진 파일(assets/vod)도 지웠어요(두잉고 초이 사진은 그대로).
- 다시 돌려도 바뀌는 것이 없으면 ‘정리할 것 없음’으로 끝나요(한 번만 돌아요 · oplog).
- 시험: `scripts/vod-test.js` ‘가상 강사 정리’ 묶음(지움 · 숨김 · 체험 주문 · 주문 · 두잉고 그대로 · 다시 돌리기) + 맨 끝에서 결제 시험이 끝난 시험 DB 에 실제로 돌려 봐요(결제 · 환불 시험이 choi 상품을 써서 맨 끝으로 미뤄요). 화면 시험(e2e) 시험 DB 도 이 작업이 돌아서, 스토어 숨김 시험은 강사 farmer 로, React 같은 모양 비교의 ‘오픈 예정’ · 유료 LIVE 상세는 시험 안에서 잠깐 만든 클래스로 봐요. 시험 DB 강사진이 4명이 돼서 PC 너비(한 번에 4명)에선 넘칠 게 없어, 강사진 ‘다음 · 이전’ 넘김 시험은 그 칸만 좁은 PC 너비(1000px · 한 번에 3명)에서 봐요.
- 운영 배포 결과 (main 493a922 · 2027-01-01 대표님 승인): Vercel 빌드 READY 약 92초 · 일회성 작업 완료(문서 3개) — 스토어 상품 v2 · v5 · v9 · v12 · fl-choi 지움(23 → 18개 · 수강 권리가 있는 주문이 없어 숨김 없이 모두 지움) · 가격표 5줄 · 배너 1개(10 → 9개) · 홈 진열 3곳 · 회원 태그 1개 · 판매 수 칸 2개 · insOff moon → moon, choi · 후기 · 다짐 · 회원 · 짧은 링크 0 · 빠진 기본값 채우기 ‘바뀐 것 없음’. 운영 공개 데이터 정리 전 · 뒤 비교: 예전 이름이 나오는 문서 1 → 0개, 두잉고 카드 순서 · 계약 · 정산 비율 · ins:choi · content:choi · 초이 기수 · 다른 강사 문서 15개 · 다른 상품 18개 모두 그대로. 운영 스토어 화면 파일도 새 코드(예전 이름 0번 · 로컬과 같음) · 결제수단 transfer · toss · card · vbank 그대로 · 배포 뒤 서버 오류 0.

## 종이책 판매 · 배송 (스토어 ‘전자책’ 메뉴 · 마스터 › 종이책 주문 · 배송)

교보문고 주문 · 배송 방식(주문접수 → 결제완료 → 상품준비중 → 배송중 → 배송완료, 받은 뒤 반품 · 교환)을 작게 옮겼어요.

- **상품 종류 ‘종이책’**: 마스터 › VOD 클래스 관리 › 클래스 편집 › 상품 종류에서 ‘종이책’을 고르면 저자 · 출판사 · 쪽수 · 판형 · 출간일 · ISBN · **배송비**(주문마다 한 번, 0원이면 무료배송) · **재고**(비우면 제한 없음) · **표지 이미지** 칸이 열려요. 스토어 ‘전자책’ 메뉴 · 홈 전자책 줄에 전자책보다 먼저 보이고, 카드 · 상세 맨 위에는 표지 사진을 책으로 세워 보여요.
- **도서정가제**: 종이책 할인가는 정가의 90% 이상만 저장돼요(최대 10%). 종이책에는 쿠폰이 적용되지 않고(서버도 같은 규칙으로 금액을 다시 계산), 포인트는 결제 수단이라 쓸 수 있어요.
- **결제**: 수량(한 번에 10권까지 · 남은 재고까지) · 배송지(받는 분 · 휴대폰 · 우편번호 · 주소 · 상세 주소 · 배송 요청사항)를 받아요. ‘주소 찾기’는 다음(카카오) 우편번호 서비스를 화면 안에 열고, 불러오지 못하면 직접 적어요. 배송지 아래에 ‘택배사에 받는 분 정보를 전달(개인정보 처리 위탁)’ 안내가 있어요. 금액 = 판매가 × 수량 + 배송비 − 포인트.
- **현금영수증 (무통장 입금)**: 결제 화면에서 신청 안 함 · 소득공제용(휴대폰 번호) · 지출증빙용(사업자등록번호 10자리)을 골라요. 서버가 번호를 확인해 주문에 남기고, 마스터 주문 카드 · 주문 상세 · 주문 엑셀에 보여요. 홈택스(또는 PG)에서 발급한 뒤 카드의 ‘발급 완료로 표시’를 누르면 회원 화면에도 ‘발급 완료’로 보여요.
- **마스터 › 종이책 주문 · 배송**: 탭 순서 **입금 대기 → 신규 주문 → 배송 준비 → 배송 중 → 배송 완료 → 취소 · 반품 · 교환 → 전체**(휴대폰은 한 줄로 옆으로 넘겨요). 메뉴 숫자 = 처리할 주문(입금 대기 · 신규 · 배송 준비 · 요청).
  - 입금 대기: 입금자명 · 금액 · 기한을 보고 **입금 확인**(한 건 · 고른 여러 건) → 신규 주문으로. 기한 지난 주문은 한 번에 취소. 자동 입금 확인(페이액션)을 연결하면 이름 · 금액이 맞을 때 저절로 넘어가요.
  - 신규 주문: **택배 접수용 엑셀(.xlsx)** 을 내려받으면(주문번호 · 받는분 · 전화 · 우편번호 · 주소 · 품목 · 수량 · 배송메세지 + 빈 택배사 · 송장번호 칸) ‘배송 준비로 옮길까요?’를 물어요. 한 건씩 ‘배송 준비로’ · 카드에서 송장 넣고 발송도 돼요.
  - **송장 엑셀 올리기**: 택배사에서 받은 송장 파일(.xlsx · .csv) 또는 택배 접수용 엑셀의 송장번호 칸을 채운 파일을 올리면 ‘주문번호(고객주문번호)’ · ‘송장번호(운송장번호)’ · ‘택배사’ 칸을 찾아 맞춰요. 미리보기에서 반영할 줄과 건너뛸 줄(없는 주문 · 취소된 주문 · 입금 대기 · 송장 없음 · 이미 보냄 · 요청 처리 중)을 보여 주고 확인을 누르면 한 번에 ‘배송 중’. 송장의 ‘-’는 빼고, ‘우체국’ · ‘대한통운’ 같은 이름도 택배사로 맞춰요. 엑셀은 라이브러리 없이 브라우저에서 만들고(.xlsx · 머리글 고정 · 우편번호 · 전화 · 주문번호는 글자로) 읽어요(크롬 · 엣지 · 사파리 최신).
  - 배송 중 → 직접(한 건 · 여러 건) 또는 보낸 날부터 정한 날(기본 3일)이 지나면 자동으로 배송 완료.
  - **주문 엑셀**: 지금 탭(또는 고른 주문)의 주문 · 결제 · 받는 분 · 송장 · 취소 · 반품 · 교환 · 환불 금액 · 현금영수증을 한 파일로.
- **취소 · 반품 · 교환** (교보문고 규칙): 결제 완료면 회원이 바로 전액 취소 · 배송지 변경. 배송 준비부터는 ‘취소 요청’, 보낸 뒤에는 ‘반품 · 교환 신청’(반품 · 환불 / 같은 책으로 교환). 단순 변심 반품은 받은 날부터 7일 안 · 왕복 배송비(배송 설정)를 빼고 환불, 파손 · 파본 · 잘못 보낸 책은 30일 안 · 전액 환불 또는 교환. 단순 변심으로는 교환을 받지 않아요. 무통장 결제는 환불 계좌를 함께 받아요.
  - 마스터 ‘취소 · 반품 · 교환’ 탭: 취소 요청 → **취소 승인 · 환불**(전액) / 반품 요청 → **승인 · 수거 요청**(택배사 반품 접수 · 회수 송장 저장) → **책이 도착했어요 · 환불**(단순 변심이면 왕복 배송비를 뺀 금액 추천) / 교환 요청 → 승인 · 수거 → **교환 상품 보내기**(새 송장 · 다시 배송 중) / **반려**(사유를 고르거나 적으면 회원 화면에 보이고, 회원은 다시 신청할 수 있어요). 요청이 있는 주문은 송장 칸을 막아요.
  - 주문 문서: 회원 요청은 `refundReq{kind: cancel|return|exchange, why, text, acct}`, 승인 뒤 처리는 `claim{k, st: pick|done|no, rinv(회수 송장), oinv(교환 송장), note(반려 사유)}`. 서버는 배송 상태로 요청 종류를 정하고(보내기 전 = 취소), 수거 중에는 새 요청을 받지 않고, 회원은 `claim` · 현금영수증 발급 표시를 바꿀 수 없어요. 종이책 요청은 ‘환불 · 취소 관리’ 대신 이 화면에서 처리해요(대시보드 할 일에도 떠요).
- **회원 마이페이지**: 홈 맨 위 **주문 · 배송 조회**(입금 대기 · 결제 완료 · 상품 준비 중 · 배송 중 · 배송 완료 건수 + 취소 · 반품 · 교환), 프로필의 ‘배송중’ 숫자, **종이책 · 배송 조회**(단계별로 거르기 · 입금 대기면 입금 계좌 · 입금자명 · 금액 · 기한 · 단계 · 송장 · 배송 조회 · 요청 진행 · 회수 송장 · 반품 보낼 곳 · 환불 결과 · 현금영수증). 주문 내역에는 ‘종이책 n권’이 한 번만 보여요.
- **정산 · 매출**: 종이책은 정산 비율 종류 ‘종이책’(비우면 전자책 비율)으로 따로 정해요. 정산 기준은 책 값(배송비 제외)이고, 매출 리포트 · 판매 순위 · 강사 정산 달력에 ‘종이책’으로 따로 잡혀요. 판매 수는 권수로 세요.
- **강사 노출을 꺼 둔 강사의 상품**: 강의는 숨겨 두고 이 상품만 스토어에 보이고 싶으면 클래스 편집의 ‘이 상품만은 스토어에 보이기’를 켜요(문대표 종이책이 이 설정으로 보여요).
- **문대표 종이책**: 『내 인생의 추월차선은 내가 만든다』(OOO 지음 · 청춘미디어 · 정가 15,900원 · 첫 책 쿠폰 1,000원 · 배송비 3,500원 · 168쪽 · 152 × 225 mm · 재고 제한 없음). 표지 · 3D 목업 · 펼침면 이미지는 `assets/vod/book/moon-*2.webp` (2026-11-10 최종 표지). 운영 서버에는 배포할 때 일회성 작업 `2026-10-30-moon-paper-book`이 상품 · 가격표 · 배송 설정을 비어 있을 때만 넣어요(`api/_lib/books.js`). 쪽수 · ISBN · 출간일은 정해지면 클래스 편집에서 채워 주세요.

## 전자책 내려받기

- 전자책은 결제 후 마이페이지 › 전자책(또는 상세의 ‘전자책 열기’)에서 **PDF로 내려받아 평생 소장**해요(화면 안에서 읽는 뷰어는 없어요). 산 회원에게만 파일 주소가 보내져요(서버가 다른 사람에게는 주소를 지워서 보내요).
- 파일 올리기: 클래스 편집 › 전자책의 ‘PDF 파일 올리기’(정식 서버 3MB · 그 클래스를 산 회원만 받는 파일)로 올리거나, 더 큰 파일은 구글 드라이브 · 드롭박스 공유 링크를 ‘내려받기 파일 주소’에 넣어요(공유 링크는 링크를 아는 누구나 열 수 있으니 서버 파일을 권해요).
- 내려받으면 주문에 ‘내려받음’이 남고 그 뒤에는 바로 취소(100% 환불)가 막혀요(전자상거래법 제17조 제2항 제5호). 버튼을 거치지 않고 파일 주소로 받아도 서버가 기록해요.

## 수업 캘린더 맨 위에 수강생과 같은 달력 (코치센터 · 강사센터 · 2026-11-10)

- ‘수강생 화면 콘텐츠 › 수업 캘린더’ 맨 위(설명 글 바로 아래 · ‘추가한 일정’ 위)에 **수강생 ‘수업 캘린더’와 똑같은 한 달 달력**(`admin.js schedCal` · 칸 · 글씨 모양은 `styles.css .cal2` 그대로 · 칸 글씨는 `DB.calChip` — PC 는 길게, 휴대폰은 짧게)을 보여요. 코치 · 강사가 수강생 눈으로 일정을 확인해요.
- 기수 고르기(달력 머리글 · 아래 ‘기수별 전체 일정 미리보기’와 같은 기수) · ‹ 오늘 › 로 달 옮기기 · 칸을 누르면 달력 아래에 **그날 일정**(종류 · 주차 · 시간 · 장소). 처음 보는 달은 오늘이 그 기수 일정 안이면 이번 달, 아니면 그 기수 첫 일정 달.
- 강사 색(예: 문대표 뉴질랜드 네이비)은 이 카드 안에서만 수강생 화면 색으로(`schedCalVars`) — 강사센터 다른 화면 색은 그대로.
- 테스트: e2e `reactct` 2-2c (예전 화면 = React · 칸 글씨 = 수강생 달력 글씨).

## 코치센터 대시보드 · 모든 센터 로고 → 대시보드 · 운영팀 상담 버튼 (2026-11-10)

- **로고**: 강사 · 코치 · 마스터 · 파트너 · 온드미디어 센터 모두 왼쪽 위 로고를 누르면 **지금 탭의 대시보드**(왼쪽 메뉴 첫 칸 · `homeOf`)로 가요. 예전엔 두잉고 첫 화면(/doinggo · DOOGO CLASS 탭은 /vod)으로 갔어요. 마스터 DOOGO CLASS 탭은 그 탭 대시보드로. 수강생 강의실 로고는 예전처럼 내 강의실(#/home).
- **코치센터 머리글**: ‘코치센터 · 강사 이름’ 옆에 **맡은 강의 제목**(기본 정보의 강의 이름 · 길면 …) — PC.
- **코치 대시보드(두잉고 LIVE)**: ‘내가 맡은 메뉴 · LIVE 두잉고’ 칸을 빼고, 맨 위에 **핵심 업무 카드** — 기수 관리(이번 기수 · 몇 주차) · 수강생 관리(수강 중 · 승인 대기) · 과제 검수(검수 대기) · 1:1 요청 답변(답변 대기). 강사님이 열어 준 업무만 보여요. 아래에 검수를 기다리는 과제 · 답변을 기다리는 문의(나란히) · 승인 대기 · 주차 일정(기수 관리) · 수강생 진행 현황(수강생 관리). VOD 두잉고 탭 대시보드는 그대로.
- **운영팀 상담 (카카오톡)** 버튼: 왼쪽 메뉴 아래 노란 버튼을 한 줄 가득 · 글씨 가운데로 (강사 · 코치 · 파트너 · 온드미디어 센터).
- 테스트: `vod-test` 58) · e2e `reactdg` 1-21 (예전 화면 = React).

## 첫 책 1,000원 할인 쿠폰 — 회원마다 한 장 · 기한 없음 (2026-11-10)

- 책 값은 판매가로 깎지 않고(문대표 종이책 정가 **15,900원** 그대로) **쿠폰**으로 깎아요: 15,900원 − 쿠폰 1,000원 + 배송비 3,500원 = **18,400원**.
- 쿠폰 **‘첫 책 1,000원 할인’**(`cp-book1000` · `shared/price.js` BOOK_CP): 1,000원 · 전자책 · 종이책 · **기한 없음** · 가입하면 자동(auto: signup) · 회원마다 한 장(같은 쿠폰은 다시 못 받아요 · 쓰면 끝). 이미 가입한 회원은 배포 때 일회성 작업이 한 장씩 넣어요(탈퇴 회원 빼고 · 이미 가진 회원은 그대로). 상세페이지 ‘쿠폰 받기’로도 받을 수 있어요. 마스터 › 전시 · 쿠폰 · 설정에서 이름 · 금액 · 켜기/끄기를 바꿀 수 있어요.
- **도서정가제**: 종이책에는 ‘쓸 수 있는 상품’에 **종이책**을 고른 책 전용 쿠폰만 적용되고(가입 5,000원 쿠폰 같은 전체 쿠폰은 그대로 안 돼요), 판매가 할인과 쿠폰을 합쳐 **정가의 10%까지**만 깎아요(넘으면 10%에 맞춰 줄여요 · `couponOff` · 화면 = 서버 같은 규칙). 포인트는 결제 수단이라 그대로 쓸 수 있어요.
- 화면: 종이책 결제 화면에 쓸 수 있는 쿠폰이 있으면 ‘할인 · 쿠폰’ 칸(가장 큰 쿠폰이 미리 골라져요)과 결제 금액의 ‘쿠폰 할인’ 줄 · 로그인 전 책 상세에 ‘가입하면 바로 쓰는 ‘첫 책 1,000원 할인’ 쿠폰을 드려요 · 쿠폰 적용가 14,900원’ · 회원은 ‘쿠폰 적용가 14,900원’ · 도서 · 배송 안내와 FAQ 문구도 새 규칙으로 (예전 화면 = React).
- 일회성 `2026-11-10-book-coupon`: 쿠폰을 마스터 쿠폰 목록 · 결제 가격표에(없을 때만) · 문대표 종이책 판매가 14,900원 → 없음(마스터가 다른 값으로 바꿨으면 그대로) · 가입한 회원에게 한 장씩.
- 테스트: `vod-test` 57) · e2e `reactdg` 1-20 (예전 화면 · React 결제 화면 18,400원 · 서버 계산 18,400원).

## 강의 목록 설명은 요약만 · 자료 파일은 바로 쓸 수 있는 것 먼저 (2026-11-10)

- 주차별 강의 › 강의 영상(따라하기 영상) 목록: 설명을 **요약 두 줄(휴대폰 세 줄)** 만 보여 주고 끝은 ‘…’. 요약은 서식 기호(## 소제목 · - 목록 · > · ** · ---)와 [사진] 자리를 빼고 한 줄로 이어요(`DB.brief` · 소제목뿐이면 소제목). 요약이 60자를 넘으면 ‘자세히 보기 ›’ — 카드를 누르면 강의 화면에서 전체 글(서식 그대로)이 보여요. 예전 화면 = React.
- 강의 자료함 › 자료 파일: 바로 쓸 수 있는 자료(다운로드 주소 · 계산기)를 위로, ‘준비 중’은 아래로(같은 묶음 순서는 강사센터 순서 그대로 · `readyFirst`). 예전 화면 = React.
- 테스트: `vod-test` 56) · e2e `reactdg` 1-19.

## 문대표 종이책 최종 표지 · 판매가 14,900원 + 배송비 3,500원 · 목차 (2026-11-10)

- **최종 표지**(흰 표지 + 검정 띠지 · 대표님이 고른 시안): 표지 사진 `moon-cover2.webp`(앞표지 + 띠지) · 상세 이미지 `moon-mock2.webp`(3D 목업) · `moon-spread2.webp`(펼침면 — 날개의 개인 메일 주소는 지웠어요). 예전 노랑 · 검정 시안 이미지 3장은 지웠어요.
- **가격**: 정가 15,900원 → 판매가 **14,900원**(6% · 도서정가제 10% 안) + **배송비 3,500원**(주문마다 한 번 · 여러 권이어도 한 번). 처음 요청은 12,900원이었지만 정가의 18.9% 할인이라 도서정가제(할인 10% · 포인트 합쳐 15%) 한도를 넘어 대표님이 14,900원으로 정했어요.
- **책 소개**: 본문(받은 원고 PDF)은 올리지 않고, 상세페이지 글만 원고에 맞춰 다듬었어요 — 부제 ‘0원에서 시작하는 나만의 차선 변경법’ · POINT 4개 · 추천 대상 · 이 책의 사용법(5장 25꼭지 ‘나에게 묻기’ · 90일 차선 변경 계획) · **목차**(장 · 꼭지 제목과 쪽수만) · 168쪽 · 152 × 225 mm. 출간일 · ISBN은 정해지면 클래스 편집에서 채워요.
- 종이책 목차 화면: 장마다 쪽수 · 꼭지 아이콘은 책(자물쇠 아님) · ‘읽기 전과 후’ (예전 화면 = React).
- 일회성 `2026-11-10-moon-book-final`: 운영 상품 b1 의 표지 · 상세 이미지(마스터가 올린 사진은 뒤에 그대로) · 판매가 · 배송비 · 쪽수 · 판형 · 목차, 결제 가격표(vcat)의 가격 · 배송비. 소개 글은 처음 넣은 글 그대로일 때만 새 글로(마스터가 고친 글은 그대로).
- 테스트: `vod-test` 54).

## 문대표 3기 5주차 12/15(화) 온라인 강의 · 주차별 녹화본 업로드 · 과제 마감일 (2026-11-10)

- 원래 5주차 메인 강의는 토요일(12/19)이지만 **3기만** 12/15(화) 19:00~22:00 줌으로 해요 → 12/19 ‘5주차 오프라인 강의’는 달력에서 사라지고, **5주차 강의 녹화본 업로드 12/16**, **5주차 과제 마감 12/18**(4주차 과제 마감과 같은 날).
- 기수 설계(일정 설계 · 수정) › 메인 강사 강의 › 주차마다 **녹화본 업로드 · 과제 마감** 날짜 칸(비우면 기본 — 강의 N일 뒤 · 주차 마감). 강의일보다 앞선 날은 막아요. 저장 모양 `classOver[주차] = { …, replay, due }`. 과제 마감은 공용 일정 계산(`shared/schedule.js` weekDeadline)이 써서 과제 · 캘린더 · 미션 카드 · AI 조교 답이 모두 같은 날을 보여요. 기수 기간(끝나는 날)은 예전 규칙 그대로.
- 일회성 `2026-11-10-moon3-w5-online`: 3기 5주차 강의일 12/15 · 온라인 · 19:00~22:00 · ZOOM 라이브 · 광고의 모든것 · 녹화본 12/16 · 마감 12/18, 겹치는 12/15 ‘5주차 온라인 강의’ 특별 일정은 지우고 시간 · 장소 · 입장 링크는 5주차 강의로 옮겨요(챌린지 · 초청강사 · 다른 기수는 그대로). 3기가 11/21 시작 5주 과정이 아니면 건드리지 않아요.
- 테스트: `vod-test` 55) · e2e `reactdg` 1-18.

## 강사센터 수강생 상세 ‘체험(테스트) 계정’ 체크 칸 · 2주차 제목 ‘시장조사 3개’ (2026-11-10)

- 강사센터 › 수강생 관리 › 상세(수강생 창)에 **‘체험(테스트) 계정’** 체크 칸 — 켜면 그 수강생 기록에 `demo: true`, 끄면 칸을 지워요. 강사님마다 강의 시연용 테스트 계정을 직접 정해요(일정과 상관없이 모든 주차 열림 · 로그인 · 로그아웃마다 진도 기록 처음으로). 수강생 목록 이름 옆에 **‘체험’** 표시(예전 화면 = React). 서버는 예전처럼 강사 · ‘수강생 관리’ 권한 코치만 수강생 기록을 고칠 수 있어요(수강생 본인은 못 바꿔요).
- 일회성 `2026-11-10-moon-w2-title-3`: 문대표 2주차 과제 제목에 남은 ‘시장조사 10개’(4주 압축 과정 등) → ‘시장조사 3개’ (제목만).
- 테스트: `vod-test` 53) · e2e `reactdg` 1-17.

## 체험(테스트) 수강생 계정: 로그인 · 로그아웃마다 처음 상태로 (2026-11-09)

- 강의할 때 보여 주는 테스트 계정(수강생 기록 `demo: true` — 문대표 3기 체험 계정, 다른 강사의 체험 계정도)은 **로그인할 때 · 로그아웃할 때(자동 로그아웃 포함)** 진도 기록이 처음으로 돌아가요: 과제 제출 · 강사 검수(체크 완료) · 강의 시청 · 실무 체크리스트 · 질문 · 대화 · 노트 · 학습 노트 · 공지 읽음 · 시작 가이드. 계정(이름 · 비밀번호 · 기수 · 커리큘럼)은 그대로.
- 서버 `api/_lib/demoreset.js` — `api/auth.js` 수강생 로그인(쿠키 주기 전) · 로그아웃(쿠키 지우기 전)에서. 강사센터에서도 그 계정 기록이 처음으로 보여요.
- 이미 **끝난 기수**의 체험 계정(예: 1기 · 2기 체험단 — 수료증까지 보여 주는 계정)은 그대로 둬요.
- 체험 계정은 예전부터 **강의 일정과 상관없이 모든 주차**(주차별 강의 · 과제)가 열려요 (`app.js isOpen`).
- 배포 때 한 번 일회성 `2026-11-09-demo-reset`으로 지금 남아 있는 체크 완료 · 제출 기록도 처음으로 (모든 강사).
- 테스트: `vod-test` 52) · e2e `reactdg` 1-16 (기록 만들기 → 강사센터에서 보임 → 로그아웃 → 처음으로 → 다시 로그인해도 처음 · 모든 주차 열림 · 예전 화면 = React). e2e 체험 계정도 로그인 때마다 처음에서 시작해요.

## 문대표 2주차 시장조사 → 벤치마킹 과제 · NZD 자동검수 빼기 (2026-11-09)

- 실제 제조는 NZD로 하지만 상품은 한국 마켓에서 팔기 때문에, 2주차 시장조사는 **벤치마킹하고 싶은 브랜드를 찾고 → 공식몰(일반) 판매가 · 국내 최저 판매가를 찾는** 과제예요.
- 배포 때 한 번 일회성 `2026-11-09-moon-w2-benchmark` (문대표 모든 커리큘럼의 2주차 ‘시장조사’ 과제 — id `m2-1` 이거나 자동검수 단어에 NZD 가 있는 시장조사 과제):
  - 자동검수 ‘꼭 들어갈 단어’에서 **NZD 빼기** (‘원’은 그대로) → ‘NZD가 들어가도록 적어 주세요’ 안내가 더 이상 안 나와요.
  - 설명 · 진행 방법(이렇게 하세요 5단계)을 벤치마킹 과제로. 마지막 단계는 제출 방식에 맞게(글 작성이면 ‘아래 칸에 정리해 제출’).
  - 과제 양식: 받은 엑셀(시장조사 3개)의 모양 그대로 머리글만 — 품목(상품명) · 벤치마킹 브랜드 · 용량 · **공식몰 판매가(원)** · 최저 판매가(원) · 최저가 판매처 · 메모(링크 · 배송비 등). 원본은 `class/api/_lib/forms/moon-w2-benchmark.xlsx`, 배포 때 파일 저장소로 들어가요(내려받는 이름 ‘2주차_벤치마킹_시장조사_양식.xlsx’ · 같은 양식 번호).
  - 이미 낸 제출(`prog:moon:*`)의 자동검수 결과에 남은 ‘NZD’ 문구도 지우고, 그것 하나 때문에 보완이었던 제출은 통과로 (강사 검수 결과는 그대로).
  - 제목 · 과제 종류 · 제출 방식 · 최소 글자 수(120자)는 그대로. 다른 과제(공급처 비교 · 마진 계산의 NZD)는 그대로.
- 테스트: `vod-test` 51).

## 메뉴 구성 ‘저장’ 버튼 · 응원 영상 썸네일 · 1:1 상담 ACI EXPRESS · 제휴 혜택 13곳 (2026-11-09)

- **메뉴 구성 ‘저장’** (강사센터 › 메뉴 구성 · 마스터 › 메뉴 · 색상 설정, 예전 화면 = React): 더하기(+) · 빼기(−) · 순서 · 이름 · 자료함 칩 · 새 메뉴 · 메뉴 삭제는 먼저 화면 안의 **고친 안**에만 들어가고, 위 오른쪽 **저장**(수강생 화면 버튼 왼쪽)을 눌러야 수강생 화면에 반영돼요. 고친 게 있으면 ‘바꾼 메뉴가 아직 저장되지 않았어요’ 안내 줄 · **되돌리기** 버튼이 생기고, 저장 전엔 저장 버튼이 꺼져 있어요. 저장 전에 창을 닫으려 하면 브라우저가 묻고, 자동 로그아웃도 미뤄요(`window.__dirty`). 색상은 예전처럼 고르면 바로. React 조각(`RawOne`)이 값 없는 `disabled`를 ‘안 꺼짐’으로 읽던 것도 고쳤어요.
- **응원 영상 큰 화면**: 뉴질랜드(남색) · 두잉고 · 밝은 테마가 썸네일 위에 색을 덮어 파랗게 보이던 것 → 실제 유튜브 썸네일 그대로, 제목 글자는 아래 줄에만(styles.css 맨 끝 `.mv-player-wrap`).
- **1:1 상담**: 두고푸드 다음 칸에 **ACI EXPRESS · 뉴질랜드 배송대행지**(입고 · 재고 관리 · 카카오톡 채널 `pf.kakao.com/_DnnxlX` · ‘ACI EXPRESS 문의하기’).
- **제휴 혜택**: 두고그룹에 **ACI EXPRESS**(naver.me 링크), 제휴사에 Allo · 모아이스튜디오 · 포스트픽소 · 업라이트 · 리뷰허브 · 셀러라이프 · DAL 자동화 · 챗봇나우 · 리뷰에이드 · 킵그로우 1초 회원가입 · 화랑세무회계 · 캐치셀(네이버 카페 글 링크 · ‘제휴 혜택 보기’). 카페 글은 작업 환경에서 열 수 없어(네이버 카페 자동 접근 차단) 소개는 서비스 종류만 짧게, 혜택 · 할인 코드는 ‘카페 글에서 확인’. 리뷰에이드는 글 주소를 받지 못해 카페 첫 화면으로 — 강사센터 › 제휴 혜택에서 고칠 수 있어요. 배포 때 한 번 일회성 `2026-11-09-moon-aci-partners`(같은 id · 링크 · 이름이 있으면 건너뜀). 새 아이콘(트럭 · 챗봇 · 계산기 …)은 강사센터 아이콘 고르기에도 더했어요.
- **제휴 혜택 탭 아래 여백**: 스토어 ‘두고 파트너스’ 화면의 `.pt-sec { padding: 96px 0 }`(vod.css)이 같은 이름이라 탭 아래 · 섹션 사이가 126px 벌어졌어요 → 이 화면에서는 0 (`.pt-tabs ~ .pt-sec`).
- 테스트: `vod-test` 49) · 50) · e2e `reactdg` 1-15 (메뉴 저장 · 예전 화면 = React).

## 수강생 메뉴 = 강사센터 메뉴 구성 그대로 (두잉고 LIVE · 2026-11-09)

- 예전엔 **라이브 다시보기 · 모범 과제 · 용어 사전**은 메뉴 구성에서 켜 두어도 내용이 하나도 없으면 수강생 왼쪽 메뉴에서 숨겼어요 → 강사센터 메뉴 구성(·미리보기)과 수강생 화면이 달랐어요.
- 이제 두잉고 LIVE 수강생 왼쪽 메뉴(PC · 휴대폰 ‘전체’ · 예전 화면 = React)는 **메뉴 구성에서 켠 메뉴 · 이름 · 순서 그대로**예요. 내용이 아직 없으면 들어갔을 때 ‘아직 올라온 보충 강의(다시보기 영상)가 없어요’ · ‘아직 등록된 모범 과제가 없어요’ · ‘아직 등록된 용어가 없어요’로 안내해요. 수강생에게 안 보이게 하려면 메뉴 구성에서 빼기(−).
- AI 조교: ‘지난 라이브 다시 볼래요’ 추천 질문은 영상이 있을 때만, 물어보면 비어 있을 땐 ‘아직 올라온 영상이 없어요’.
- VOD 버전 강의실(자료함 · 실습 체크리스트 · 용어 사전)은 예전처럼 내용이 있을 때만 보여요.
- 테스트: `vod-test` 48) · e2e `reactdg` 1-14 (강의실 내용에서 셋을 비운 채로 열어 메뉴 = 메뉴 구성 · 빈 화면 안내 · 예전 화면 = React).

## 메뉴 순서: 주차별 강의 → 과제 · 미션 → 실무 체크리스트 → 라이브 다시보기 (2026-11-09)

- **수강생 왼쪽 메뉴**(두잉고 LIVE · 예전 화면 = React · 휴대폰 ‘전체’ 메뉴): 내 강의실 → **주차별 강의 → 과제 · 미션 → 실무 체크리스트** → 정규교육 다시보기(2026-11-23 이름 · 예전 라이브 다시보기 · 보충 강의) → 모범 과제 → 학습 노트 → … 기본 순서 `STUDENT_MENUS`(shared/data-rules.js).
- 강사마다 이미 저장된 메뉴 순서는 배포 때 한 번 일회성 `2026-11-09-menu-order`로 정리해요 — 과제 · 미션 · 실무 체크리스트 · 라이브 다시보기를 주차별 강의 바로 뒤로 모으고, 켜기 · 끄기 · 바꾼 이름 · 다른 메뉴 · 추가 메뉴 순서는 그대로. VOD 버전 메뉴는 그대로. (강사 · 마스터가 메뉴 구성에서 다시 바꿀 수 있어요)
- **강사센터 왼쪽 메뉴** ‘수강생 화면 콘텐츠’: 기본 정보 · 메뉴 구성 · 시작 가이드 다음 **주차별 강의 (커리큘럼) → 과제 · 미션 → 실무 체크리스트 → 라이브 다시보기** → 모범 과제 → 학습 노트 질문 → 수업 캘린더 → … (VOD 강의실 꾸미기는 예전 순서).
- 테스트: `vod-test` 47) · e2e `reactdg` 1-13.

## 과제 목록 카드는 어디를 눌러도 과제 상세 (2026-11-09)

- 수강생 과제 · 미션 › N주차 목록에서 예전엔 **제목만** 눌렸는데, 이제 카드의 설명 · 제출 방식 · 빈 곳 **어디를 눌러도** 그 과제 상세(제출 화면)로 넘어가요. 마우스를 올리면 제목에 밑줄.
- 방법: 제목 링크를 카드 전체로 늘려요(`.mcard h3 a::after` — CSS만, 예전 화면 = React 같은 모양). 카드 안의 **설명 속 주소(파란 링크 · 새 창) · 과제 양식 다운로드 · ‘과제 제출’ 버튼**은 그 위에 있어 따로 눌려요.
- 목록 카드 설명도 상세처럼 주소를 파란 링크로(`DB.linkify`).
- 테스트: e2e `reactdg` 1-11 (설명 · 제출 방식을 누르면 상세 · 주소와 제출 버튼은 따로 · 예전 화면 = React).

## 강사센터 수정 창 ‘복사’ (2026-11-09)

- 강사센터의 모든 수정 창(주차별 강의 · 과제 · 미션 · 실무 체크리스트 · 주차 · 공지 · FAQ · 일정 · 자료 등 같은 창을 쓰는 곳)에 **삭제 옆 ‘복사’** 버튼. 누르면 **지금 창에 보이는 내용 그대로**(아직 저장 안 한 고침 포함) ‘○○ 복사’ 창이 열리고, 제목 끝에 ‘(복사)’가 붙어요. 고쳐서 **‘복사본 저장’** 을 눌러야 생겨요(취소하면 아무것도 안 생겨요 · 원본은 그대로).
- 들어가는 자리: **원본 바로 아래**. 강의 · 과제는 ‘넣을 주차’를 고를 수 있고, 다른 주차를 고르면 그 주차 맨 끝. 주차를 복사하면 **맨 끝 주차**로 들어가고 그 주차의 강의 · 과제도 함께 복사돼요(화살표로 옮겨요).
- 화면에 없는 값(과제 자동검수 · 종류 · 양식, 주차의 강의 · 과제)도 그대로 복사하고, 강의 · 과제 · 첨부는 **새 번호**를 받아요(같은 번호면 수강생 진도 · 제출이 섞여요). 첨부 파일은 같은 파일을 가리켜요(서버 파일을 지우는 기능이 없어 안전).
- 테스트: `vod-test` 46) · e2e `reactdg` 1-12 (강의 · 과제(다른 주차) · 실무 체크리스트 · 주차 복사 → 수강생 화면(예전 = React) → 지우면 처음 그대로).

## 글 속 주소는 파란 링크 · 새 창 (2026-11-09)

- 강사가 적은 글에 `https://` · `http://` 주소가 있으면 **파란 밑줄 링크**로 바뀌고 누르면 **새 창**으로 열려요(`target="_blank" rel="noopener"` · `class="auto-link"`). 강사는 주소만 붙여 넣으면 돼요.
- 적용 화면(예전 화면 = React 같은 모양): 과제 상세 설명 · ‘이렇게 하세요’ 단계 · 주차 핵심 목표 · 강사 검수 의견(승인 · 보완 요청) · FAQ 답 · 1:1 요청 글과 답변 · VOD 강의 노트 · 홈 메인 강의 안내, 서식 글(`DB.rich` — 맞춤 페이지 등), 강사센터 검수 화면의 수강생이 적어 낸 글.
- 규칙(`DB.linkify` = 글자 이스케이프 → 주소만 링크): 주소 끝의 마침표 · 쉼표 · 닫는 괄호 · 따옴표는 링크에서 빼요. `<태그>`는 글자 그대로 보여서 스크립트가 들어갈 수 없어요. 블랙 모드(`html.th-night`)는 밝은 파랑.
- 테스트 `vod-test` 45).

## 수강생마다 커리큘럼 · 문대표 3기 → 5주 기본 과정 (2026-11-09)

- **수강생마다 커리큘럼**: 강사센터 › 수강생 관리 › 상세(수강생 창)에 **‘커리큘럼’** 칸(커리큘럼이 2개 이상일 때) — ‘기수 커리큘럼 그대로(3기 · … · 4주)’ 또는 다른 커리큘럼을 고르면 **이 수강생만** 그 커리큘럼 전체(진행 주차 제한 없음)를 봐요. 강의일 · 과제 마감 · 주차 열림(강의일 5일 전) 같은 일정은 기수 그대로. 기수와 같은 커리큘럼을 고르거나 비우면 지정이 지워져요. 저장은 수강생 기록 `curriculumId`(강사 · 코치만 고칠 수 있어요 — 서버 `access.js` stu). 수강생 강의실 · 강사센터 진행률 · 필수 통과 · 주차 막대 · 성장 단계 · 수료 확인도 그 커리큘럼으로(`DB.studentCohort`).
- **문대표 3기**: 3기가 ‘4주 압축 과정’을 써서 대표님이 고친 ‘5주 기본 과정’이 3기 수강생(테스트 계정 포함) 화면에 안 보였어요 → 배포 때 한 번 일회성 `2026-11-09-moon3-cur-main`으로 3기 커리큘럼을 **기본 커리큘럼(5주 기본 과정)** 으로. 진행 주차는 그대로 두는데, 운영 3기에는 진행 주차 제한이 없어 5주 기본 과정 **5주 전체**가 보여요(5주차 강의일 12/19 자동) — 4주만 진행하려면 기수 관리 › 3기 › 설계 › 진행 주차 4주. ‘4주 압축 과정’ 커리큘럼은 지우지 않아요.
- 상시 e2e `reactdg` 1-10 — 수강생 상세에서 다른 커리큘럼 → 수강생 주차별 강의가 그 커리큘럼(예전 화면 = React) → ‘기수 커리큘럼 그대로’ → 다시 기수 커리큘럼.

## 주차는 강의일 5일 전부터 열려요 · 강사센터 커리큘럼은 지금 기수가 쓰는 것부터 (2026-11-09)

- **주차 열림**: 수강생 강의실에서 주차(강의 · 과제)가 **그 주 강의일 5일 전부터** 열려요 — 예: 3기 1주차 강의 11/21(토) → **11/16(월)부터**(강의일 포함 6일 전), 2주차 11/22 → 11/17, 3주차 12/5 → 11/30, 4주차 12/12 → 12/7. 예전에는 주차 시작일(기수 시작일 + 7일씩)에 열려서, 첫 강의일을 시작일로 둔 3기는 강의 당일에야 1주차가 열렸어요. 원래 더 일찍 열리던 주차(예: 월요일 시작 · 일요일 강의)는 그대로 일찍 열려요 — 지금 보이는 주차가 늦어지는 일은 없어요. ‘N일부터 강의 내용이 공개됩니다’ · ‘N일에 1주차가 열려요’ · 과제 제출 기간 시작 · 강사센터 기수 주차 줄도 그 날로 보여요. 과제 마감 · 이번 주차 · ‘N주차 무슨 요일’ 일정은 예전 그대로. 체험(테스트) 계정은 예전처럼 모든 주차가 열려 있고, 강사 ‘수강생 화면’ 미리보기는 실제 일정 그대로예요. 계산은 `shared/schedule.js weekUnlock`(OPEN_BEFORE = 5) · 강의실 `app.js openOf`.
- **강사센터 커리큘럼**: 커리큘럼이 여러 개면(예: 1·2기 ‘5주 기본 과정’ · 3기 다른 커리큘럼) 예전에는 늘 기본 커리큘럼이 열려서, 3기는 다른 커리큘럼을 쓰는데 기본 커리큘럼을 고치고 ‘수강생 화면에 안 바뀐다’ 고 느꼈어요 → 이제 처음엔 **지금 기수(진행 중 → 모집 중)가 쓰는 커리큘럼**이 열리고, 다른 커리큘럼을 고르면 위에 ‘지금 3기(모집 중) 수강생 화면에는 ‘…’ 커리큘럼이 보여요. 여기서 고친 내용은 1기 · 2기 수강생 화면에만 보여요’ 안내와 **‘… 고치기’**(바로 그 커리큘럼으로) · **‘3기가 이 커리큘럼 쓰기’**(3기 설계 창을 이 커리큘럼으로 골라 둔 채 열기 — 저장해야 바뀌어요) 버튼이 떠요. 과제 화면도 같은 줄.
- 상시 e2e `reactdg` 1-8(커리큘럼 기본값 · 안내 · 설계 창 · 돌아가기) · 1-9(강사 ‘수강생 화면’ + 브라우저 시계: 3기 1주차 11/15 잠김 ‘11/16부터 공개’ → 11/16 열림 · 예전 화면 = React).

## 두잉고 영상 비메오 (2026-11-09 · 강의 · 라이브 다시보기 · 응원 영상 · 자료실 · 추가 메뉴)

- **강사센터**: 강의 수정 · 라이브 다시보기 · 응원 영상 · 자료실 영상 · 추가 메뉴의 영상 칸이 **‘영상 주소 (유튜브 · 비메오)’** — 유튜브 주소처럼 비메오 주소(`https://vimeo.com/1244973319`, 일부 공개 `vimeo.com/숫자/해시`, `player.vimeo.com/video/숫자?h=…`)를 그대로 붙여 넣으면 돼요. 예전에는 유튜브만 받아서 비메오 주소를 넣으면 ‘유튜브 주소를 확인해 주세요’ 가 떴어요. 잘못된 주소는 ‘영상 주소를 확인해 주세요 … 비메오(vimeo.com/…) 주소만 돼요’ 로 알려 줘요. 목록에는 ‘영상 연결됨’ 이 보이고, 길이(분)는 실제 영상 길이로 자동으로 채워져요(아래 ‘영상 실제 길이’ — 비메오 oEmbed).
- **저장 모양**: 칸 이름은 예전 그대로 `youtubeId` — 유튜브는 11자리 ID, 비메오는 주소 `https://vimeo.com/숫자[/해시]` (`DB.vidVal`). 수강생 화면은 `DB.vimeoSrc` 로 비메오 재생기 주소(`player.vimeo.com/video/숫자?h=해시&title=0&byline=0&portrait=0&dnt=1`)를 만들어요. 공개 데이터(결제 전 방문자)에는 예전처럼 영상 칸이 빠져요(`access.js` 강의는 정한 칸만).
- **수강생 화면**: 주차별 강의 · 라이브 다시보기 · 자료실 글 · 추가 메뉴에서 비메오 영상은 유튜브와 같은 카드(대표 그림 없이 · 제목 · ▶ · ‘비메오에서 보기’ · 실제 길이)로 보이고, 누르면 **그 자리에서 비메오 재생기**가 돌아요(‘재생이 안 되면 비메오에서 보기’ 링크도). 응원 영상은 고르면 바로 재생. 예전 화면 `app.js video · vmFrame` · React `ui/dg/bits.jsx Video · VmFrame` 같은 모양.
- **비메오 영상 설정**: 비메오에서 영상의 **퍼가기(임베드)를 허용**해야 재생돼요(‘어디서나’ 또는 퍼가기 허용 도메인에 www.doogoclass.com). 비공개(비밀번호 · 나만 보기) 영상은 재생되지 않을 수 있어요.
- **같이 고친 것**: 뉴질랜드 테마(문대표)의 영상 카드가 `position: relative` 때문에 위쪽 글자 높이만큼만 차고 아래가 비어 보였어요 → 기본처럼 영상 칸 전체를 채워요(유튜브 썸네일 카드도).
- 상시 e2e: `reactdg` 1-8 — 강사센터에서 비메오 주소 저장(잘못된 주소 안내 · 다시 열면 그 주소 · ‘영상 연결됨’) → 수강생 강의 화면 비메오 카드(예전 화면 = React · PC · 휴대폰) → 누르면 비메오 재생기(시험 환경은 가짜 재생기) → 원래 값으로 되돌리기.

## 영상 실제 길이 (비메오 · 유튜브)

- 강의 · 다시보기 · 응원 영상 · 영상 자료의 길이를 적어 둔 분이 아니라 **영상의 실제 재생 시간**(24:30 · 1:02:03)으로 보여 줘요. `DB.vdur` 가 영상 주소를 모아 `api/public` 의 `vdur` 에 묻고, 서버는 비메오 oEmbed(우리 도메인 Referer — 퍼가기 허용 도메인 영상도) · 유튜브(`YOUTUBE_API_KEY` 가 있으면 Data API, 없으면 영상 페이지의 재생 시간)로 받아 서버 문서 `vdur` 에 기억해요(못 찾은 영상은 하루 뒤 다시).
- 마스터 · 강사(코치)가 강사센터를 열면, 영상은 있는데 길이가 없거나 영상이 바뀐 강의에 실제 길이(`durSec`)를 조용히 저장하고 분 칸도 맞춰요. 그래서 결제 전이라 영상 주소가 가려진 방문자에게도 상세 페이지 커리큘럼 · 총 시간이 실제 길이로 보여요. 길이를 아직 모르면 적어 둔 분을 그대로 보여 줘요.
- Vercel 환경 변수(선택): `YOUTUBE_API_KEY` — 구글 클라우드 콘솔에서 ‘YouTube Data API v3’ 키를 만들어 넣으면 유튜브 길이를 더 안정적으로 받아요.

## 분석 · 마케팅 도구 · 기술 표시 (Wappalyzer)

Wappalyzer 같은 기술 탐지 도구는 **페이지가 실제로 불러오는 것**만 보여 줘요. 그래서 실제로 쓰는 도구만 보이게 했어요(쓰지 않는 기술 이름을 흉내 내지 않아요). 두고커넥트처럼 Next.js · React · Tailwind CSS · Framer Motion · Turbopack 으로 만든 사이트는 그 이름이 뜨지만, 이 사이트는 프레임워크 없이 만든 화면이라 뜨지 않아요. Cloudflare(CDN) · HTTP/3 은 도메인을 Cloudflare 프록시 뒤로 옮겨야 뜨는데, Vercel 앞에 프록시를 두는 건 권하지 않아 하지 않았어요.

- **바로 보이는 것 (배포만 하면)**: 네이버 · 구글 **소유 확인 태그**를 되살렸어요 — 2026-10-31 스토어를 첫 화면으로 올릴 때 `index.html` 머리말에서 실수로 빠졌던 것(네이버 서치어드바이저 · 구글 서치 콘솔 소유 확인이 다시 유지돼요 · Wappalyzer 는 이 태그를 ‘Naver Analytics’로 표시해요). 아이콘에 Lucide 공식 클래스(`lucide`) → **Lucide**. 첫 화면 큰 그림(두잉고 첫 화면 사진 · 스토어 머리글 로고 · 지금 보이는 배너 · 첫 로딩 로고)에 `fetchpriority="high"` → **Priority Hints**(먼저 받아 첫 화면이 빨리 떠요). 두잉고 바닥 · 스토어 머리글의 운영팀 **카카오톡 상담** 링크(새 창) → **Kakao**. 그 밖에 Google Font API · Open Graph · Vercel(서버 응답 머리글로 — 새로 고침(Ctrl+Shift+R)한 화면에서 보여요).
- **ID 를 넣으면 켜지는 것 (마스터 › 첫 화면 · 사업자 정보 › 분석 · 마케팅 도구)**: 네이버 애널리틱스 사이트 ID(wcslog.js — 실제 방문 통계), Google 애널리틱스 4 측정 ID(gtag.js → Google Analytics · Google Tag Manager), 메타 픽셀 ID(fbevents.js → Facebook Pixel · 광고 성과), Cloudflare 웹 분석 토큰(beacon — 도메인을 옮기지 않아도 돼요, 쿠키 없음), 카카오 JavaScript 키(카카오 공식 SDK 2.8.3 · integrity 고정 → Kakao 버전 표시 · ‘카카오톡 상담’ 링크를 카카오톡 채널 채팅으로 바로 열어요, 카카오 디벨로퍼스 › 플랫폼 › Web 사이트 도메인에 doogoclass.com 등록 필요), Vercel 웹 분석 켜기(Vercel 대시보드 › Analytics 에서 먼저 Enable). 값은 정해진 모양만 저장돼요(아니면 ‘모양을 확인해 주세요’) — 스크립트 주소에 들어가는 값이라 불러올 때 한 번 더 검사해요. 빈 칸 도구는 불러오지 않아요.
- **어디서 · 언제**: 정식 주소(doogoclass.com)에서만 불러요(미리보기 · 내 컴퓨터는 `localStorage dc:tags = "1"` 일 때만 — 확인용). 강사센터 · 마스터 · 파트너 · 온드미디어 화면(`#/center…`)은 처음 연 화면이면 불러오지 않고 페이지뷰도 보내지 않아요. 화면을 옮길 때마다 GA4 `page_view` · 메타 `PageView` · 네이버 `wcs_do()` 를 한 번씩(같은 주소는 한 번만), Cloudflare(spa) · Vercel 은 스스로 세요.
- **개인정보처리방침**: ‘9. 쿠키 등 자동 수집 장치’의 `[[분석도구]]` 자리가 켠 도구 목록으로 바뀌어요(`legal.js` → `tags.js` `lines()`). 아무것도 안 켰으면 예전 문장(‘광고나 행태 분석 목적의 제3자 쿠키는 사용하지 않습니다’) 그대로, 네이버 · GA · 메타 픽셀을 켜면 도구 · 목적 · 수집 항목 · 해외 처리 · 거부 방법을 보여 줘요. 광고 · 행태 분석 도구를 켜기 전에 문구를 한 번 검토해 주세요.
- **검색 · 공유 문구 (2026-11-02 · 2026-12-28 바뀜 → ‘2027 강사 공개 모집 · 슬라이드 팝업 …’ 절 6번)**: 제목 ‘배움이 기회가 되는 곳, 두고클래스 | 온라인 클래스’ · 설명 ‘새로운 배움이 새로운 기회가 되는 곳! …’ — `index.html` 머리말(title · description · og · twitter · 구조화 데이터 · 검색 로봇용 본문)과 스토어 첫 화면 탭 제목(`vod.js` `document.title`)을 함께 바꿔요. 클래스 상세 · 약관 화면은 각자 제목 그대로. 바꾼 뒤 네이버 서치어드바이저 ‘웹 페이지 수집 요청’ · 구글 서치 콘솔 ‘URL 검사 → 색인 생성 요청’ · 카카오 공유 디버거(캐시 초기화)를 쓰면 더 빨리 반영돼요.
- **공유 이미지 (2026-11-02)**: `assets/home/og-doogoclass.jpg`(1200×630) — 카카오톡 · 페이스북 미리보기는 보통 300~500px 너비로 줄어 보여서 작은 글씨(28px 이하)는 읽히지 않아요. 그래서 로고 · 큰 제목 ‘돈 되는 노하우, **두고클래스**에서’(112px · 아주 굵게) · 보조 문구 한 줄 ‘VOD · 전자책 · LIVE까지 한곳에서’(48px)만 남기고, 작은 이름표 · 두 번째 줄 · 아래 칩 3개는 뺐어요(오른쪽 빨간 원 · 아이콘 9칸은 그대로). 예전 이미지는 글꼴 이름이 달라(`Pretendard` ↔ 실제 이름 `Pretendard Variable`) 기본 글꼴로 찍혀 제목이 얇았어요. 다시 만들 때는 `node scripts/og-image.js`(playwright — 이 폴더를 잠깐 띄워 같은 주소에서 글꼴을 불러오고, 글꼴을 못 불러오면 찍지 않고 멈춰요). 이미지를 바꾸면 `index.html` 의 og:image · og:image:secure_url · twitter:image 끝 `?v=` 숫자도 바꿔요(지금 `?v=20261102`) — 그래야 카카오톡 · 페이스북이 예전 이미지 대신 새 이미지를 가져가요. 이미 공유된 링크는 카카오 공유 디버거(developers.kakao.com/tool/debugger/sharing) · 페이스북 공유 디버거에서 ‘캐시 초기화’ · ‘다시 가져오기’를 누르면 바로 바뀌어요.

## 자료 파일 · 주차 한 주씩 · 성장 단계 색 · 응원 영상 (2026-11-15)

- **문대표 자료 파일 6개** (대표님 요청 · 노션 ‘E셀러 필수 자료실 - 문서’와 같게): 마진 계산기(그대로) + 공동구매 제안서 · DM 메신저 템플릿(엑셀 2개) · E커머스 판매 가능 플랫폼 정리(PDF) · 플랫폼별 손익분기점 계산표(엑셀) · 대한민국 월별 이벤트 캘린더(PDF) · 프리랜서 용역 계약서. 예전 예시 4개(건강식품 리스트 150 · 키워드 리스트 · 상세페이지 템플릿 · CS 답변 템플릿)는 지움. 글은 처음 데이터 `data.js`(`resources.file` · id `f3` · `mf1`~`mf5`)에 — 노션 글을 쉬운 말로 다듬어 `## 소제목` · `- 목록` · `> 강조` 로.
- **수강생 화면** (예전 `app.js pageLibrary` = React `ui/dg/Lib.jsx`): 설명 글 · 첨부 파일이 있는 자료(`resDoc`)는 목록에 파일 형식 칩(XLSX · PDF …) + ‘**자료 받기**’(파일이 있을 때) / ‘자세히 보기’(글만) → 자료 화면 `#/library/file/<id>` = 맨 위 ‘**받을 자료**’(파일마다 다운로드 · 바로가기 주소가 있으면 버튼) + 아래 설명 글. 파일이 아직 없으면 ‘파일을 곧 올려 드릴게요’. 전자책 분류도 같은 규칙.
- **강사센터** (예전 = React 같은 편집 창): 강의 자료함 › 자료 파일 › 수정 = 자료 이름 · 형식 · 한 줄 설명 · **자료 파일 올리기**(휴지통으로 지우고 새로 올리면 ‘파일 바꾸기’) · **자세한 설명**(서식 버튼) · 바로가기 주소(선택). 서버에서는 고르는 즉시 `/api/file`(범위 `content:<강사>` — 그 강사 수강생 · 운영자만 받음 · 그 강사 콘텐츠를 고칠 수 있는 사람만 올림)에 올려요 · 파일 하나 3MB 까지 · 올리는 중엔 저장을 막아요. 목록 표시: 파일 N개 · 계산기 · 링크 · 설명만(파일 없음) · 준비 중.
- **Google Drive 링크 (2026-11-15 대표님 요청 — 자료 파일은 구글 드라이브로)**: 강사센터 수정 창 맨 위 칸 ‘**Google Drive 다운로드 링크**’(`url` · 공유 › ‘링크가 있는 모든 사용자’ 안내) — 첨부 ‘링크 추가’로 드라이브 파일을 하나씩 넣어도 돼요. 수강생 화면: 목록 칩 ‘Google Drive’(드라이브 로고) + ‘자료 받기’ → 자료 화면 ‘받을 자료’에 드라이브 로고 줄 + **‘Google Drive에서 받기’**(새 창) · 드라이브가 아닌 주소는 ‘다운로드 링크 열기’ · 링크가 있으면 ‘곧 올려 드릴게요’는 안 보여요(`app.js isDrive` · `resLinks` · `resTagHtml` · `resFilesTop` — React 같은 HTML). 강사센터 표시: ‘Google Drive 연결됨’ · ‘링크 연결됨’ · ‘설명만 · 링크 · 파일 없음’ · 대시보드 카드 작은 글 ‘Google Drive 다운로드 링크’.
- **대시보드 ‘자료 파일’ 카드**: 주차 일정 아래 — 수강생에게 보이는 자료 목록 그대로 + 상태 + ‘수정’(바로 편집 창) + ‘강의 자료함 →’(자료 파일 탭으로). `admin.js libDashCard` (React 대시보드도 같은 HTML).
- **파일을 운영에 넣는 법 (공개 저장소에 그대로 올리지 않기)**: 받은 엑셀 · PDF 5개는 **잠근 묶음** `api/_lib/packs/moon-lib-2026-11-15.enc`(AES-256-GCM · `api/_lib/filepack.js`)으로만 저장소에 있어요. 일회성 작업 ① `2026-11-15-moon-lib-items`(글 · 늘 돌아요) ② `2026-11-15-moon-lib-files`(Vercel 환경 변수 **`DC_FILES_KEY`** 가 있는 배포 때 묶음을 열어 첨부 → 서버가 비공개 파일 `content:moon` 으로 바꿈 · 강사센터에서 이미 올린 자료는 그대로 · 열쇠가 틀리면 기록하지 않고 다음 배포 때 다시). 열쇠를 넣지 않으면 ②는 대기 — 그때는 강사센터에서 직접 올리면 돼요. 새 묶음: `node scripts/files-pack.js --key-file <열쇠 파일> <묶음.enc> 이름표=<파일>=<보일 이름> …` (열쇠는 화면에 찍지 않아요).
- **주차별 강의 한 주씩** (모든 강사): `#/curriculum` = 이번 주 카드 하나 · 위 줄(이전 주차 · 주차 점 · 다음 주차) + 카드 양옆 화살표(1240px 아래는 위 줄만) · `#/curriculum?w=N`. 잠긴 주차는 점에 자물쇠 · ‘M/D (수)부터 강의 내용이 공개됩니다’.
- **주차 열림 규칙** (`shared/schedule.js` `weekUnlock` · `weekIsOpen` — 수강생 화면 · 강사센터 주차 일정 같이): **1주차는 늘 열림** · 2주차부터 **강의일 전 수요일 0시**(예: 3기 2주차 11/28(토) → 11/25(수) 0시). 같은 주에 강의가 두 번이면 같은 수요일에 같이 열려요(3기 4주차 12/12 · 5주차 12/15(화) → 둘 다 12/9). 체험 계정 · 강사 ‘수강생 화면’ 미리보기 규칙은 예전 그대로(체험 계정은 모두 열림). 시간은 보는 사람 기기 날짜 기준(예전과 같음).
- **성장 단계 색**: 강사센터 ‘기수 성장 단계 현황’ 막대 · 칩 = 그 강사가 고른 강의실 색(기본 정보 · 색상 — 수강생 화면 `--primary` 와 같은 값 · 지금 문대표 = 뉴질랜드 남색 #0b2a5b). `admin.js lvVarList` → body · 보드에 `--lv-c` · `--lv-on` · `--lv-pale` · `--lv-rgb` · 마스터 강사별 보드는 강사마다 · 색 정보 없으면 예전 연두.
- **오늘의 응원 영상**: 수강생 대시보드(`.home-mv`) 유튜브 썸네일은 원래 색 그대로(테마 덮개 · 고사리 무늬 · 제목 글자 없음 · 제목은 영상 아래).
- **운영 배포 3 (2026-11-15 · main de3acfb)**: 새 버전 안내 띠 휴대폰 줄바꿈 고침(가운데 · 최대 640px) · 서버 `ver` de3acfb6 · 배포 뒤 서버 오류 0.
- **운영 배포 2 (2026-11-15 · main 4f9fc86)**: Google Drive 링크 표시 + 새 버전 안내 띠(서버 bootstrap `ver` = index.html `?v=` = 4f9fc869 확인 · 이 배포 전에 열어 둔 화면은 예전 코드라 띠가 안 뜨고, 다음 배포부터 떠요) · 배포 뒤 서버 오류 0.
- **운영 배포 (2026-11-15 · main 2309953)**: 빌드 정상 · 일회성 `2026-11-15-moon-lib-items` 완료(문대표 자료 6개 · 예전 4개 지움) · `2026-11-15-moon-lib-files` 는 `DC_FILES_KEY` 가 아직 없어 대기 · 배포 뒤 15분 서버 오류 0.
- **테스트**: `node scripts/vod-test.js` 43) 주차 열림 · 60) 한 주씩 · 색 · 응원 영상 · 61) 자료 파일(처음 데이터 6개 · 수강생 화면 · 강사센터 · API 범위 · 묶음이 읽히지 않는지 · 열쇠 · 일회성 두 작업 · 문대표 200 / 다른 강사 403 / 수강생 200 / 방문자 403) / e2e `reactdg` 1-9(강의일 전 수요일 · 그날 0시 30분에 열림 — 시험 DB 날짜에 맞춰 계산).

## 파트너스 · 패밀리 따로 + 강사 입점 제안서 자동 메일 (2026-11-15)

수강생도 보는 스토어에 패밀리(온드미디어팀 · 두잉고 세일즈팀)가 보이지 않게, 탭을 풀고 서로 다른 랜딩으로 나눴어요 (예전 화면 `vod.js` = React `ui/store/PartnersPage.jsx` 같은 모양).

- **파트너스 `/vod/partners`** (주소 그대로): 강사 입점 랜딩만 · 위 탭 줄 없음 · **연한 분홍**(첫 화면 · 띠 · 자주 묻는 질문 바탕 · 마지막 안내 · 떠 있는 지원 상자 — `vod.css` `.pt-partners …` · 진한 글씨 · 포인트는 두고 빨강). 머리띠 링크 ‘**파트너스 지원**’ + 말풍선 ‘**파트너 강사로 지원하기**’(탈잉 ‘튜터 지원’처럼) · 바닥 ‘두고 파트너스’ · 전체 메뉴 ‘두고 파트너스 (강사 지원)’.
- **패밀리 `/vod/family`** (주소로만): 머리띠 · 바닥 · 전체 메뉴 · 사이트맵 어디에도 링크가 없어요. 검색 제외(`pagemeta.js` `HIDDEN` → `<meta name="robots" content="noindex, nofollow">`). 예전 주소 `/vod/partners?tab=family` 는 `/vod/family` 로 옮겨 줘요(기록 없이). React 화면 스위치는 같은 화면(`shared/screens.js` `vod-partners` = `/vod/(partners(/apply)?|family)`). 패밀리 소개서 2개(온드미디어 · 두잉고 세일즈 DocSend) · 카카오 문의 · 체험 계정은 그대로.
- **강사 입점 소개서 버튼은 화면에서 뺐어요**(진행 과정 아래 · 마지막 안내). 대신 진행 과정 아래 한 줄 ‘지원서를 보내면 **강사 입점 제안서**(시스템 구성 · 수익 구조)를 이메일로 먼저 보내 드려요’. DocSend 링크는 서버 `api/_lib/ptmail.js` `PT_DECK` 에만 있어요(화면 파일에 없음).
- **지원서를 보내면 자동 메일** (`api/public.js` `partnerApply` — `source: "partners"` 만): 지원서를 먼저 저장한 뒤 지원자가 적은 이메일로 ‘[두고클래스] 지원해 주셔서 감사합니다 · 강사 입점 제안서를 먼저 보내 드려요’ 한 통 — 감사 인사 · MD님이 연락드리기 앞서 시스템 구성 · 수익금이 어떻게 나뉘는지 먼저 빠르게 읽어 보시라는 안내 · ‘강사 입점 제안서 보기’ 버튼(DocSend) · 담긴 내용(시스템 구성 · 수익금 구조 · 런칭 방식) · 카카오톡 채널 안내. 정보성 메일이라 (광고) · 수신 거부 문구가 없고, **강사 정산 비율 숫자는 메일 본문에 쓰지 않아요**(소개서 안에서만). 보냈는지는 지원서 문서 `deckMail: { at, ok, id | why }`(why = off · timeout · error) · 답 `{ ok, mailed }`. 메일은 8초까지만 기다려요(늦거나 실패해도 접수는 그대로). 두잉고 강사 입점 문의(다른 출처)는 메일을 보내지 않아요.
- **접수 화면 ‘지원서가 접수됐어요’**: 보냈으면 분홍 상자 ‘**강사 입점 제안서를 메일로 먼저 보내 드렸어요** — MD님이 연락드리기 전에, 두고클래스의 시스템 구성과 수익 구조를 담은 강사 입점 제안서를 <이메일>(으)로 먼저 보내 드렸어요. 한번 확인해 주세요 (스팸함도)’ · 못 보냈으면(메일 연결 전 등) 회색 상자 ‘강사 입점 제안서는 MD님이 연락드릴 때 함께 보내 드려요’ (`vod.js ptDoneMailTx` — React `PartnerApply.jsx` 같은 글).
- **메일을 실제로 보내려면 (아직 운영에 없음)**: Vercel 환경 변수 `RESEND_API_KEY`(Resend › API Keys · 비밀) + `MAIL_FROM`(예: `두고클래스 <hello@doogoclass.com>`) — Resend 에서 보내는 도메인(doogoclass.com) DNS 인증이 먼저 필요해요. 둘이 없으면 메일 없이 접수만 되고 접수 화면은 ‘MD님이 연락드릴 때 함께’로 보여요. CRM 이메일 발송(`api/_lib/msg.js`)과 같은 연결을 써요(`msg.mail1` — 정보성 한 통).
- **테스트**: `node scripts/vod-test.js` 20) 지원서 → 메일 연결 전(보내지 않음 · deckMail off) · 연결 후(지원자에게 한 통 · DocSend 링크 · 광고 문구 없음 · 비율 숫자 없음 · deckMail 기록) · 다른 출처는 안 보냄 · 늦음/실패 / 59) 파트너스 · 패밀리 따로(주소 · 옮기기 · 링크 없음 · 사이트맵 · noindex · 연한 분홍 · 소개서 안내 한 줄 · 접수 화면 글) / e2e `routes`(/vod/partners · /vod/family · ?tab=family) · `react`(예전 화면 = React · 지원서 보내기까지). 마스터 지원서 카드에 ‘제안서 메일: 보냄 · 시각 / 못 보냄 · 이유 — 소개서를 직접 보내 주세요’ 한 줄(`admin.js inqDeckTx` = React `MasterInq.jsx`).

## 결제수단 네 가지 · 체험 주문 1시간 정리 · 정식 운영 전 테스트 주문 정리 (2026-11-15)

- **결제수단 = 네이버페이 · 카카오페이 · 카드/간편결제 · 가상계좌 입금** (탈잉처럼 · 대표님 요청): 퀵계좌이체(실시간 계좌이체) · 무통장 입금은 받지 않아요. → **2026-11-24 토스 계약(신용카드 · 계좌이체 · 토스페이)으로 퀵계좌이체를 다시 열고 토스페이 버튼을 더했어요** (위 ‘탈잉처럼 결제수단 목록 (2026-11-24)’ — 아래 줄들은 그때 기록).
  - 화면(`vod.js payOpts` — React 결제 화면도 같은 함수): 서버가 연 토스 결제수단만 위 순서로. 토스 키가 없으면 네 칸 모두 ‘결제 준비 중’으로 잠가요(누를 수 없음).
  - 서버: `api/_lib/toss.js ALL = naver · kakao · card · vbank`(TOSS_METHODS 에 transfer 가 있어도 안 열림 · 기본 card,vbank) · `api/_lib/bank.js openOf` = `settings.bankMode === "on"` 일 때만(예전 ‘자동’도 이제 닫힘 · 마스터 설정의 ‘무통장 입금 받기’ 스위치는 없애고 ‘받지 않아요’ 안내 한 줄). 이미 들어온 무통장 · 계좌이체 주문의 입금 확인 · 취소 · 환불 · 현금영수증은 그대로 처리돼요.
  - **운영에서 실제로 결제를 받으려면**: Vercel Production 에 `TOSS_CLIENT_KEY` · `TOSS_SECRET_KEY`(토스페이먼츠 라이브 키) + `TOSS_METHODS=card,vbank,naver,kakao`(네이버페이 · 카카오페이는 토스에서 승인된 뒤 · 2026-12-14 지금 운영은 `transfer,toss,card,vbank` — 네이버페이 · 카카오페이는 실제 결제창에서 열리는 걸 `scripts/toss-pay-check.js` 로 본 뒤에) — 키가 없는 동안은 결제할 방법이 없어요(무통장도 닫혀서). 토스 웹훅 주소(`/api/vod-pay?hook=toss`)도 등록.
- **체험 계정 주문 1시간 뒤 정리** (`api/_lib/demoorders.js` — 대표님 요청): 체험 계정(공개 체험 회원 · 회원 문서 demo: true)으로 한 주문은 1시간이 지나면 서버가 지워요 → 마스터 주문 · 결제 · 대시보드 · 매출 · 배송 · 현금영수증 목록에서 빠져요. 체험 주문 = 주문의 demo: true(결제 준비 때 붙여요) 또는 체험 회원의 주문. 지우는 때: 마스터 · 운영자 · 온드미디어가 불러올 때(bootstrap · 서버마다 5분에 한 번까지) · 체험 계정 로그인 때. 결제 묶음 · 체험 계정 주문 목록도 같이 지우고, 그 주문에 쓴 쿠폰 · 포인트는 체험 계정에 돌려놓아요. 일반 회원 주문 · 1시간이 안 된 체험 주문은 그대로. 화면 테스트(e2e) 서버만 `DC_DEMO_SWEEP=off`.
  - **체험 계정은 실제 결제를 할 수 없어요** (`vod-pay prepare`): 1시간 뒤 지워질 주문에 실제 돈이 걸리지 않게 — 토스 라이브 키가 들어간 뒤로는 체험 계정의 유료 결제를 막아요(‘체험 계정으로는 실제 결제를 할 수 없어요. 회원가입한 뒤 결제해 주세요.’) · 토스 시험 키 · 키 없는 시험 서버 · 0원(포인트 · 쿠폰 전액)은 그대로.
  - 체험 계정의 예전 0원 체험 주문(강의 6개)도 정리 대상이라, 정리된 뒤엔 체험 계정 ‘내 강의실’이 비어요.
- **일회성 `2026-11-15-launch-orders-clean`** (Vercel 배포 때만 — 로컬 화면 테스트 DB 는 그대로): ① 대표님이 알려 준 테스트 주문 3건(주문 번호로만 · 이름은 저장소에 없음)을 낸 회원들의 2026-11-16 0시 전 주문 전부 ② 체험 계정 주문 전부 — 주문 · 결제 묶음 · 회원 주문 목록 · 쓴 쿠폰 · 포인트 정리(회원 계정 · 후기 · 다짐은 그대로) ③ `settings.bankMode` 지우기. 결과엔 이름을 가려 남겨요. 배포 직전 자동 백업(마스터 › 데이터 백업)으로 되돌릴 수 있어요.
- **테스트**: `node scripts/vod-test.js` 1) 기본 결제수단 card,vbank · 결제 준비 중 / 가상계좌 · 네이버페이 칸(퀵계좌이체 409 · TOSS_METHODS 순서) / 35) 무통장 규칙(기본 · 자동 · 모르는 값 = 닫힘 · "on" 만 · 이미 들어온 주문 처리 · 화면 결제수단 · 마스터 안내) / 62) 체험 주문 정리(1시간 · 표시 없는 예전 주문 · 쿠폰 · 포인트 · 결제 묶음 · 5분 간격 · 마스터 bootstrap · 방문자는 안 함) · 체험 계정 결제(시험 키 = 시험 결제 · 라이브 키 = 403) · 일회성(주문 번호 회원의 11/16 전 주문 · 체험 주문 · 무통장 설정 · Vercel 에서만) / e2e `pay`(네 가지 순서 · 퀵계좌이체 · 무통장 409 · 예전 무통장 주문 현금영수증 처리).
- **운영 배포 (2026-11-15 · main `1483c58` — 파트너스 · 패밀리 따로 · 제안서 자동 메일 · 결제수단 네 가지 · 체험 주문 정리 · 썸네일 원래 색)**: 빌드 정상(2부 영역 표 B2~B6 맞음) · 일회성 `2026-11-15-launch-orders-clean` 완료 — 문서 15개 · 알려 준 테스트 주문 3건(그 회원 2명의 11/16 전 주문은 이 3건뿐) + 체험 계정 주문 6건 정리 · 무통장 설정은 원래 없었음(지울 것 없음) · 결과 기록은 이름을 가려 남김. `/vod/family` 검색 제외(noindex) 확인 · 서버 판 `1483c585` · 배포 뒤 서버 오류 0. 토스 라이브 키 · Resend 는 아직 없어서 결제 · 제안서 메일은 키를 넣은 뒤부터.

## Next.js 보안 업데이트 16.4.3 → 16.4.6 (2026-11-18)

- **왜**: `npm audit` · 빌드 경고 — Next.js 16.2.0 ~ 16.4.4 에 알려진 취약점 2개(보통 등급 · `'use cache'` 함수 캐시가 다른 값으로 새어 나갈 수 있음 · GHSA-mfr8-8qww-v76h · GHSA-vc7v-qv4w-wrv8). 우리 코드는 `'use cache'` · `unstable_cache` 를 쓰지 않지만 같은 16.4 계열 최신 안정판(16.4.6)으로 올렸어요.
- **바뀐 것**: `package.json` `next` 16.4.6(정확한 버전 고정) · `package-lock.json`(Next.js 패키지만 · npm 공식 저장소). 화면 · API 코드는 그대로. 업데이트 뒤 `npm audit` 0건.
- **테스트**: `next build` 정상(보안 경고 없음) · `node scripts/vod-test.js` 751개 · e2e 전체 266개 통과(reactpm · pay 는 테스트 기계 메모리 부족으로 브라우저가 꺼져 한 번 더 돌려 통과).
- **운영 배포 (2026-11-18 · main `b0da46f`)**: Vercel 빌드가 Next.js 16.4.6 으로 정상 · 새 일회성 작업 없음 · 사이트 · API 정상 · 서버 오류 0.

## 수강 기간 — 평생 또는 1~24개월 (2026-11-18)

- **강사센터 › 수강생 관리 › 수강생 추가 · 상세**: 기수 · 상태 아래 **‘수강 기간’**(평생 · 1개월 ~ 24개월) + **‘시작일’**(새 수강생은 오늘 · 예전 수강생은 신청일이 기본) — 바로 아래 안내 ‘**2026.12.18까지 들어올 수 있어요** (2026.11.18 시작 · 1개월)’가 고를 때마다 바뀌어요. 예: 11/18 시작 + 1개월 = 12/18까지(그 날 포함). 말일은 그 달 마지막 날로(1/31 + 1개월 = 2/28). 평생으로 돌리면 칸을 지워요. `admin.js accessField · accessNote · saveStudent`.
- **목록**: 상태 옆 칩 — `~12/18` · 7일 이하 남으면 `D-3`(주황) · 지나면 `기간 끝남`(빨강). `admin.js accessChip` = React `ui/center/Students.jsx` 같은 HTML. 평생이면 칩 없음.
- **막는 곳 (서버 · 한국 날짜 기준)**: 마지막 날(`accessUntil`)이 지나면 ① 수강생 로그인 → `{ error: "expired", until }` (`api/auth.js`) — 화면은 ‘수강 기간(2026.12.18까지)이 끝났어요. 다시 수강하려면 강사님께 문의해 주세요.’ (`app.js` · 두고클래스 로그인 카드의 두잉고 탭도 같은 함수) ② 이미 로그인해 둔 세션도 다음 요청부터 수강생으로 안 봐요 (`api/_lib/auth.js identify`) ③ VOD 구매 회원의 두잉고 강의실 들어가기도 막아요 (`api/vod-pay.js enterDg`). 기간을 늘리면 바로 다시 들어올 수 있어요.
- **데이터**: 수강생 `accessMonths`(개월) · `accessFrom`(시작일) · `accessUntil`(마지막 날 · 서버가 보는 값) — 없으면 평생. 날짜 계산은 `shared/dates.js addMonths · kstToday · accessExpired`(화면 · 서버 공용).
- **테스트**: `node scripts/vod-test.js` 67) 날짜 계산 · 로그인 막힘 · 세션 막힘 · 화면 문구. e2e `reactct · center · logins` 44개 통과.
- **운영 배포 (2026-11-18 · main `3b9f450`)**: 빌드 정상 · 새 일회성 작업 없음(명단 작업은 뺐어요) · 수강생 표 그대로 · 서버 오류 0. 기존 수강생은 모두 평생 — 기간은 강사센터에서 정할 때만 적용돼요.

## 문대표 3기 수강생 명단 (2026-11-18)

- 3기(11/21) 수강생은 대표님이 강사센터에서 **직접 등록**했어요 (온라인 · 오프라인은 메모). 명단을 넣는 일회성 작업은 만들었다가 중복 등록을 막으려고 **뺐어요** — 잠근 명단 파일 · 열쇠도 쓰지 않아요.

## 스토어 카드 썸네일 아래 보강 — 탈잉 · Class101 참고 (2026-11-19)

- **왜**: 휴대폰에서 카드 썸네일 아래가 ‘제목 · 강사 · 가격’ 뿐이라 비어 보였어요. 탈잉(실제 화면 확인)처럼 **종류 칩 + 정보 칩**, Class101 처럼 **할인율 + 월 가격 · 혜택 표시**를 넣었어요. (class101.net 은 이 작업 환경의 네트워크 설정에서 막혀 직접 열어 보지 못했고, 잘 알려진 카드 구성을 참고했어요.) **썸네일은 그대로**(그림 · 찜 수 알약 · BEST · 마감 · 얼리버드 표시).
- **카드 아래 순서**:
  1. **종류 칩**(진한 테두리 — 탈잉 [VOD] 처럼): `▶ VOD` · 전자책 · 종이책 · LIVE(분홍) · 오프라인 · 무료 특강 / 무료 LIVE(빨강) · 오픈 예정(주황). 두잉고 기수 카드는 분야 이름.
  2. **배지 칩 1개**: NEW · 업데이트(파랑) · HOT(주황) · 추천(초록).
  3. **보조 칩 3개까지**(회색 테두리): VOD = 난이도 · 총 N강 · 약 N시간 / 전자책 = PDF N쪽 · 평생 소장 / 종이책 = 쪽수 · 배송비 · 품절 / LIVE = 날짜 · 방식 · 잔여 석 / 오프라인 = 장소 · 날짜 · 잔여 석 / 오픈 예정 = 오픈 날짜. **한 줄만** — 칸이 모자라면 넘치는 칩은 통째로 숨겨요(반쯤 잘린 칩 없게).
  4. 제목 → 강사 | 분야.
  5. **가격**: 할인율(빨강) + 가격(진하게). 수강권(12개월) 강의는 클래스 상세와 같은 **‘월 OO원’** + 작은 안내 **‘12개월 수강권 · 총 OO원’**(할인율은 정가 대비). 수강권 없는 강의는 판매가 + 정가(취소선) + 시청 기간. 무료 = ‘무료’(빨강) · 오픈 예정 = ‘오픈 예정’ + 예정가 + ‘알림 받으면 오픈 할인’.
  6. **혜택 칩**(해당될 때만): 🎁 다짐 쿠폰 5,000원(다짐을 쓰면 받는 쿠폰 · `plgView`) · ✨ 두잉고 강의실 포함(`dgOpen`).
  7. ‘OO님이 찜했어요’(그대로).
- **넣지 않은 것**: 별점 · 후기 수 · 수강생 수 — 2026-11-08 결정 그대로(후기 · 다짐은 클래스 상세에서).
- **어디**: 계산은 `vod.js cardInfo` 하나 — 예전 화면 `ctagsHtml · cpriceHtml · perksHtml` = React `ui/store/Card.jsx` `CTags · CPrice · Perks`(같은 값 · 같은 HTML). CSS 는 `vod.css` 맨 끝 묶음(`.vd-ctags · .vd-ctag · .vd-cprice · .vd-cpr · .vd-perks`). 가격 줄 class 는 `vd-cpr` — 이미 있는 쿠폰 표 `.vd-cp`(테두리 상자)와 이름이 겹쳐 가격이 상자처럼 보이던 것을 피했어요. 쓰는 곳이 없어진 옛 한 줄 정보 함수(`cardMeta · cardMonth · cardMetaParts`)는 지웠어요.
- **크기**: 휴대폰 홈 카드 높이 358 → 408px · PC 441px(같은 줄 카드는 높이가 같아요).
- **테스트**: `node scripts/vod-test.js` 68) VOD 수강권(칩 · 월 가격 · 혜택) · 오픈 예정 · 무료 · 수강권 없는 VOD · 전자책 · 종이책 · LIVE · 오프라인 · HTML(이스케이프 · `vd-cpr`) · 예전 = React 같은 함수 · 별점/후기/수강생 수 없음 · 칩 한 줄 (756개 통과). `next build` 정상 · e2e `routes · store · react` 112개 통과(예전 화면 = React 같은 모양 포함). 로컬 화면에서 휴대폰 · 태블릿 · PC 홈 · 전체 클래스 · 오픈 예정 · 상품 아래 ‘함께 많이 보는 클래스’ 확인(화면 오류 0).
- **운영 배포 (2026-11-19 · main `e64a4b7`)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 새 일회성 작업 없음 · 사이트 · 화면 파일 판 `e64a4b76` · 운영 `vod.css` 에 새 카드 묶음 확인 · 배포 뒤 서버 오류 0.

## 두잉고(/doinggo) 홈 화면 · 북마크 아이콘 · 검색 정보 따로 (2026-11-22)

- **왜**: 두잉고 소개(`www.doogoclass.com/doinggo`)는 두고클래스와 같은 사이트 안의 주소라, 휴대폰 홈 화면 · 북마크에 저장하면 두 개 모두 DOOGO CLASS 아이콘이었어요. 검색어 · 공유 사이트 이름도 두고클래스 것이었어요. (제목 · 설명 · 공유 이미지 `og-doinggo.jpg` 는 2026-11-04 부터 이미 두잉고 것)
- **아이콘**: 흰 바탕 · 검정 ‘두잉고’ 글자 + 빨간 밑줄(두잉고 화면 머리 로고와 같은 글자) — 원본 `assets/brand/dg-app-icon.svg`, `node scripts/web-icons.js` 가 두고클래스 것과 같이 `dg-favicon.svg · dg-favicon.png(64) · dg-apple-touch-icon.png(180) · dg-icon-192 · dg-icon-512 · dg-icon-maskable-512` 를 만들어요. manifest 는 `doinggo.webmanifest`(이름 · 홈 화면 이름 ‘두잉고’ · 시작 주소 /doinggo). 예전 빨간 바탕 두잉고 아이콘(`assets/app/`)은 쓰는 곳이 없어 그대로 둬요.
- **서버(/doinggo 첫 HTML · `api/_lib/pagemeta.js dgHead`)**: 탭 · 아이폰 · 안드로이드 아이콘과 manifest 를 두잉고 것으로 · 아이폰 홈 화면 이름 `apple-mobile-web-app-title` ‘두잉고’ · 검색어 두잉고 판(`DG_KEYWORDS` — 강의 운영 플랫폼 · 기수제 강의 · 수강생 관리 · 과제 검수 …) · `og:site_name` ‘두잉고’ · WebPage 정보(공유 이미지 포함) · 첫 로딩 로고도 두잉고(`assets/brand/doinggo-word.svg`). 스토어 · 약관 · 다른 주소는 그대로 두고클래스.
- **화면 안에서 옮길 때**: `icons.js siteIcons` — `main.js go()` 가 두잉고 소개(영역 home)면 두잉고, 나머지는 두고클래스 아이콘으로 맞춰요(이미 맞으면 그대로 · React 화면 틀은 건드리지 않아요).
- **이미 저장한 홈 화면 · 북마크**: 브라우저가 저장할 때 받은 아이콘을 계속 써요 — 지우고 다시 저장하면 새 아이콘이 나와요. 카카오톡 공유 미리보기는 카카오가 예전 정보를 기억하고 있으면 카카오 공유 디버거에서 캐시를 지우면 바로 바뀌어요.
- **테스트**: `node scripts/vod-test.js` 69) 아이콘 파일 · 크기 · manifest · /doinggo 머리 정보 · 다른 페이지는 그대로 · 화면 이동 때 바꾸기 / 29) 두잉고 소개 화면 쪽 그대로(로딩 로고만).
- **운영 배포 (2026-11-22 · main `0ef124f` — 과제 검수와 같이)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 새 일회성 작업 없음 · 운영 `/doinggo` 첫 HTML 에 두잉고 아이콘(`dg-favicon.svg · dg-favicon.png · dg-apple-touch-icon.png`) · `doinggo.webmanifest` · 홈 화면 이름 ‘두잉고’ · 두잉고 검색어 · `og:site_name` ‘두잉고’ · WebPage 정보 · 두잉고 로딩 로고 확인 · `doinggo.webmanifest`(manifest 형식) · `dg-favicon.svg · png` 200 · 약관 등 다른 페이지는 두고클래스 아이콘 그대로 · 배포 뒤 서버 오류 0.

## 두잉고 공유 이미지 — 카카오톡 미리보기에서 읽히게 글씨 크게 (2026-11-22)

- **왜**: `/doinggo` 링크를 카카오톡에 보내면 미리보기 그림이 폭 300~650px 정도로 줄어 보여서, 보조 문구 · 알약(‘수강생은 무료’ 등) 글씨가 거의 안 보였어요(대표님 카톡 화면).
- **바꾼 것** (`assets/home/og-doinggo.jpg` 1200×630 — `node scripts/og-image.js doinggo` 로 다시 만들어요 · 두고클래스 이미지와 같은 방식): 같은 문구를 크게 — 제목 ‘강의는 강사님이, / 운영은 두잉고가’ 100px(예전 약 64px) · 보조 문구 ‘내 이름으로 된 강의 플랫폼’ 44px(예전 약 26px, 뒷부분은 줄임) · 알약 ‘수강생은 무료’ · ‘기수마다 1인 수강료 1명분’ 33px(예전 약 20px) · 로고도 크게. 오른쪽은 작은 화면 두 개(PC · 휴대폰) 대신 빨간 원 위 휴대폰 화면 하나(수강생 강의실 첫 화면 위쪽 — 이름은 OOO, AI 조교 사진은 안 보이게). 만드는 틀은 글씨가 휴대폰 화면에 닿거나 그림을 못 불러오면 찍지 않아요.
- **주소**: `api/_lib/pagemeta.js DG_OG_V` — og:image · twitter:image · WebPage 정보가 `og-doinggo.jpg?v=20261122` 로 바뀌어 카카오톡 · 페이스북이 새 이미지를 가져가요. 카카오톡은 같은 링크의 예전 미리보기를 한동안 기억해서, 바로 바꾸려면 카카오 공유 디버거에서 `https://www.doogoclass.com/doinggo` 캐시를 지우면 돼요. 마스터 화면의 ‘소개 배너(1200×630)’ 내려받기도 새 그림이에요.
- **테스트**: `node scripts/vod-test.js` 72) 크기 1200×630 · 틀의 글씨 크기 · 문구 · /doinggo 머리의 새 주소 / 29 · 70) 버전 붙은 주소로 (781개 통과).
- **운영 배포 (2026-11-22 · main `4464739`)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 새 일회성 작업 없음 · 운영 `/doinggo` 머리의 og:image · twitter:image · WebPage 정보 = `og-doinggo.jpg?v=20261122` · 새 이미지 200 (image/jpeg · 92,282바이트 = 새 파일) · 배포 뒤 서버 오류 0. SEO 제목 · 설명은 그대로(추천 3가지 중 고르면 바꿔요).
- **SEO 제목 · 설명 (2026-11-23 · 추천 3가지 중 ① 적용 — `api/_lib/pagemeta.js DG` · 화면 탭 제목 `home.js`)**: 제목 ‘두잉고 | 강의는 강사님이, 운영은 두잉고가’ → **‘단톡방·엑셀로 하던 강의 운영, 두잉고 하나로’** (이미지 안 슬로건과 겹치지 않게 강사님 불편을 바로 짚어요 · 검색어 ‘강의 운영’) · 설명 → **‘과제 검수·공지·일정·질문 응대까지 강사님 이름으로 된 강의 플랫폼에서 한 번에. 수강생은 무료, 수강생이 늘어도 이용료는 그대로예요.’** (카카오톡 미리보기에 보이는 앞 40자 안에 할 일 · 뒷부분은 두잉고 화면 문구 그대로). og · twitter · WebPage 정보 · 로봇용 소개 글 같게 · 이미지 설명(og:image:alt)은 이미지 안 글씨 ‘두잉고 — 강의는 강사님이, 운영은 두잉고가’(다른 페이지는 예전처럼 제목) · 로봇용 큰 제목(h1)은 슬로건 그대로. 테스트 72) (783개 통과).
- **운영 배포 (2026-11-23 · main `c95dada`)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 새 일회성 작업 없음 · 운영 `/doinggo` 머리 = 새 제목 · 설명(title · description · og · twitter · WebPage · 로봇용 소개 글) · og:image:alt ‘두잉고 — 강의는 강사님이, 운영은 두잉고가’ · 공유 이미지 `?v=20261122` 그대로 · 운영 `home.js` 탭 제목도 새 제목 · 배포 뒤 서버 오류 0.

## 두고클래스 스토어 연말 시즌 — 눈 · 크리스마스 꾸밈 (2026-11-30 · 대표님 요청)

- **언제**: 11/25 ~ 12/31 (한국 날짜) 자동 (처음엔 12/1부터 → 같은 날 "배포했는데 안 보인다"는 요청으로 11/25부터 · 운영 반영 바로 보임). 주소 뒤 `?season=xmas` 미리 보기 · `?season=off` 끄기 · `?season=auto` 날짜대로 (이 창에서만 기억 — `vod.js SEASON`). 켜지면 `<html class="dc-xmas">`.
- **무엇을** (`vod.css` 맨 아래 ‘연말 시즌’ · 화면 구조는 그대로 두고 `::before` · `::after` 꾸밈만 → 예전 화면 = React 모양 그대로 · 누르기 · 글자를 막지 않게 `pointer-events: none`):
  ① 첫 화면 배너 위 반짝이는 전구 줄(빨강 · 금색 · 초록 · 파랑) ② 배너 위로 천천히 내리는 눈 · 배너 아래 쌓인 눈 ③ 카테고리 아이콘 위에 쌓인 눈 ④ 섹션 머리말(BEST 등)에 눈송이 ⑤ DOOGO CLASS 로고에 작은 산타 모자 ⑥ ‘DOOGO CLASS VOD’ 칸에 호랑가시 장식 · 옅은 눈 ⑦ 배너 점(지금 배너) 빨강.
  그림은 모두 코드로 그린 SVG(외부 이미지 · 다른 사이트 그림 없음). ‘움직임 줄이기’ 설정이면 눈 · 반짝임이 멈춰 있어요. 휴대폰 · PC 크기별로 맞춤.
- 끄거나 기간을 바꾸려면 `vod.js SEASON` 한 곳(11/25 ~ 12/31 판단)만 고치면 돼요. 1월이 되면 저절로 꺼져요.
- **운영 배포 (2026-11-30 · main `5dcd6e4` · 대표님 "크리스마스 버전이 안 보인다 · 최종 배포")**: 원인은 자동 기간이 12/1부터라 11/30엔 꺼져 있던 것 → 11/25부터로. Vercel 빌드 정상 · 운영 화면 파일에 새 기간 확인 · 날짜별 판단 확인(11/24 23:59 꺼짐 · 11/25 0시 켜짐 · 1/1 0시 꺼짐) · e2e store 21 · vod-test 891 · 서버 오류 0.
- 테스트: e2e store · routes 72개 · (React) react · store 68개 · vod-test 891개 · 스크린샷(PC 1440 · 휴대폰 390 · 예전 화면 = React).
- **운영 배포 (2026-11-30 · main `9a36737` · 대표님 ‘최종 배포해줘’)**: Vercel 빌드 정상 · 새 일회성 작업 없음 · 운영 `vod.css`(dc-xmas 꾸밈 · 눈 · 전구) · `vod.js`(SEASON · 12월 판단 · ?season) 새 코드 확인 · 배포 뒤 서버 오류 0. 12/1 0시(한국)부터 자동으로 보여요 — 그 전엔 `https://www.doogoclass.com/vod?season=xmas` 로 미리 보기.
- **v2 (2026-11-30 같은 날 · 대표님 피드백 "전구 · 배너 흰 부분 빼고 눈 내리는 모션 · 아래 ON/OFF · 배너에 트리 · 모자 · 상세 · 마이페이지 · 메뉴도")**:
  - 뺀 것: 첫 화면 배너 위 전구 줄 · 배너 아래 흰 눈 띠 · 배너 위 CSS 눈(그리고 배너 위 여백 40px).
  - **화면 전체 눈 내리기**: `vod.js` `snow()` — 시즌일 때만 `<canvas class="xm-snow">`(fixed · 전체 화면 · `pointer-events: none` · z 55: 머리글 위 · 아래 메뉴 60 · 구매 바 70 · 팝업 110 아래)에 동그란 눈 · 육각 결정을 미리 그려 둔 그림으로 찍어요(흰 바탕에서도 보이게 옅은 파란 그림자 · 흔들리며 내려옴 · 화면 크기에 따라 40~90개 · 선명도 최대 1.5배). 창이 숨겨지면 멈추고, 스토어 화면(`.vd-top`)이 아니면(강의실 · 센터) 숨겨요(1초마다 확인).
  - **‘눈 내리기 ON/OFF’ 단추**: 왼쪽 아래 `<button class="xm-snowbtn" aria-pressed>`(빨간 눈송이 + ON / 회색 + OFF) · 누르면 바로 멈춤/다시 내림 · ~~고른 값은 이 브라우저에 기억(`localStorage dc-snow`) · 기기 ‘움직임 줄이기’면 처음엔 OFF~~ → **v2.1(같은 날 대표님 "처음 들어오면 무조건 ON")**: 방문마다 ON 으로 시작(움직임 줄이기 설정과 상관없이) · OFF 는 이번 방문(이 탭)에서만(`sessionStorage dc-snow`) · 예전에 기억한 localStorage OFF 는 지움 · 그림 · 영상이 다 받아질 때(load)까지 기다리지 않고 화면 틀(DOMContentLoaded)이 서면 바로 시작(운영 휴대폰에서 load 까지 9초 걸린 적이 있었어요) · 캔버스 z 55 → 140 으로 처음 뜨는 정식 런칭 팝업(z 130) 위에서도 눈이 보여요(누르기는 그대로 통과). → **v3(2026-12-10 대표님 "처음 들어올 때 무조건 OFF")**: 방문마다 OFF 로 시작 · 단추로 켜면 그 탭에서만 ON(`sessionStorage dc-snow = "on"` · 새로 고침해도 그 탭은 ON · 새 탭 · 다시 방문하면 OFF) · 예전에 남은 값(`"off"` · localStorage)은 모두 OFF 로 봐요.
    **운영 배포 (2026-11-30 · main `7c9dcca` · 대표님 ‘최종 배포해’)**: Vercel 빌드 정상(READY) · 운영 `vod.js` 새 규칙 확인 · 운영 브라우저 확인(읽기만): PC · 휴대폰 · 움직임 줄이기 켠 휴대폰 모두 ON 으로 시작 · 정식 런칭 팝업 위로 눈 · 화면 오류 0 · 배포 뒤 서버 오류 0. 휴대폰은 아래 메뉴 위(아이콘 + ON/OFF만 · 읽어 주기 글은 그대로) · 클래스 상세는 구매 바 위로 올라가요. 캔버스 · 단추 모두 `#root` 밖(body 끝)에 붙여서 예전 화면 = React 화면 구조 그대로.
  - **3D 크리스마스 그림 8개**(`assets/vod/xmas/xm-*.webp` · 이번에 새로 만든 그림 · 투명 배경 · 합계 약 125KB · 시즌일 때만 내려받음): 트리 · 눈사람 · 산타 · 선물 · 양말 · 오너먼트 · 산타 모자 · 지팡이 사탕.
  - 붙인 곳: ① 첫 화면 배너 오른쪽 아래(사진 배너 = 눈 덮인 트리 · 별 모양 배너 = 눈사람 · 이미지 배너 = 산타) + 배너 글 배지에 산타 모자 ② 로고 · BEST(카드 첫 배지) 산타 모자 ③ 메뉴 줄 이름 앞 작은 그림(돈되는 클래스 선물 · 전체 클래스 트리 · VOD 오너먼트 · 전자책 지팡이 사탕 · 강사진 모자 · 오픈 예정 양말 — 폭 1024~1199px 는 줄이 넘치지 않게 뺌) ④ 클래스 상세 배너 오른쪽 아래 트리 · 배너 글 배지 모자 · PC 결제 상자 위쪽 지팡이 사탕 줄무늬 ⑤ 메뉴 화면 머리말 오른쪽(전체 클래스 · VOD · 전자책 = 눈사람 · 트리 · 선물 / 강사진 = 산타 · 선물 / 오픈 예정 · 분야 목록 = 트리 · 선물) ⑥ 마이페이지 프로필 칸(연한 빨강 · 둥근 모서리) · 양말 · 아바타 산타 모자 · 제목 옆 선물 · 빈 화면 산타 ⑦ 그대로: 카테고리 아이콘 눈 모자 · 섹션 머리말 눈송이 · ‘왜 DOOGO CLASS’ 호랑가시 · 배너 점 빨강.
  - CSS는 `vod.css` 맨 아래 ‘연말 시즌’ 칸 하나(꾸밈만 `::before` · `::after`). 테스트: `vod-test.js` 92)(시즌 날짜 · 눈 코드가 #root 밖 · 기억 · 움직임 줄이기 · 전구/흰 띠 없음 · 그림 파일 8개) · 스크린샷(PC 1440 · 휴대폰 390 · 예전 화면 = React · 눈 끄기 → 새로고침해도 OFF → 다시 ON).
  - e2e 전체(예전 화면) 208개 + React react · store 68개 통과 · vod-test 894개.
  - **운영 배포 (2026-11-30 · main `4737e6c` · 대표님 ‘배포해줘’)**: Vercel 빌드 정상(READY · www.doogoclass.com) · 새 일회성 작업 없음 · 운영 `vod.css`(눈 단추 · 3D 그림 · 전구/흰 띠 없음) · `vod.js`(snow() · dc-snow · 11/25~ 판단) · `assets/vod/xmas/xm-tree.webp` 200 확인 · 배포 뒤 서버 오류 0.

## 두잉고 소개(/doinggo) — 연말 꾸밈 · 첫 런칭 팝업 · 메뉴 ON/OFF 미리보기 · 문대표 뉴질랜드 녹화 (2026-11-30 · 대표님 요청)
- **연말 꾸밈(두고클래스와 같게)**: 눈 내리기 캔버스 · ‘눈 내리기 ON/OFF’ 단추가 두잉고 소개(`.hm-top`)에서도 떠요(처음 들어오면 ON · OFF 는 이번 방문만 — 스토어와 같은 규칙 · 2026-12-10부터 처음 OFF · ON 은 그 탭에서만). `vod.css` 연말 칸 ⑧: 로고 · 강사진 ‘N주 과정’ 배지에 산타 모자 · 섹션 아이콘 위 눈 · 기능 그림 옆 선물 · 트리 · 맨 아래 ‘다음 기수부터, 두잉고로’ 옆 눈사람 · 선물 · 트리(PC 제목 옆 · 휴대폰 오른쪽 위) · 휴대폰 아래 바(수강생 로그인 · 입점 문의)가 뜨면 눈 단추를 그 위로.
- **두잉고 첫 런칭 팝업**: 스토어 팝업(토스페이먼츠 · 정식 런칭 안내)과 같은 틀 · 두잉고 색(검정 → 빨강) · ‘두잉고가 첫 런칭했습니다!’ · 두잉고 아이콘 · 버튼 ‘두잉고 둘러보기’. 기본 켜짐 · 두잉고 소개 첫 화면에서만(사용법 영상 · 입점 문의 팝업 주소는 빼요). X = 이번 방문 동안 안 뜸(`sessionStorage dg_pop_x`) · **‘오늘 하루 안보기’** = 오늘 하루 안 뜸(`localStorage dg_pop_until`). 마스터 › VOD 전시 · 쿠폰 · 설정 › ‘두잉고 팝업’ 카드(켜기/끄기 · 글 · 그림 · 버튼 주소 · 미리보기 `/doinggo?pop=1`, `meta.vod.dgPopup`).
- **두고클래스 팝업도 ‘오늘 하루 안보기’**(예전 ‘오늘 그만 보기’ → 같은 기능 · 새 이름). 두 팝업은 따로 기억해요. 자동 시험(e2e)은 두 팝업 모두 미리 닫아 두고, 팝업 시험만 `{ pop: true }` 로 열어요.
- **메뉴 ON/OFF 실시간 미리보기**(대표님 "메뉴를 OFF 하면 실제로 어디가 OFF 되는지 보여지게"): ‘강사센터 메뉴 27개’ 카드 옆(PC · 따라오는 판)·아래(휴대폰 · 한 줄로 붙어 있다가 메뉴를 누르면 2.8초 펼쳐 보여 주고 접힘 · 제목을 누르면 펼쳐 둔 채로)에 **수강생 화면 · 강사센터 · 코치 · 공개 페이지** 3칸 미리보기. 끄면 그 메뉴가 빨갛게 줄 그어지고 사라지고(공개 페이지는 ‘비공개 · 링크로 들어와도 안 보여요’), 다시 켜면 초록으로 돌아와요 · 안내 문구(‘제휴 혜택’ 끔 → 수강생 메뉴에서 빠졌어요) · ‘모두 켜기’. 메뉴 27개 모두 빠지는 곳이 있어요(`home.js` `PV_STU · PV_CTR · PV_PUB` · vod-test 93). 휴대폰에서 이 구역을 보는 동안엔 눈 단추를 잠깐 숨겨요(미리보기를 가리지 않게). 이름 ‘라이브 다시보기’ → ‘정규교육 다시보기’ 도 두잉고 소개에 맞춤.
- **녹화 영상 다시 찍기 — 문대표 뉴질랜드 버전**: 01 강의 소개 랜딩(`v-lp`) · 02 무료강의 전자책(`v-free`) · 03 커리큘럼 · 자동 검수(`v-care`) · 수강생 화면 8가지(`v-student`) · ON/OFF ‘메뉴 구성’(`v-menus`)을 예전 빨간 시연 색 · 예전 데이터 대신 **운영과 같은 데이터(시험 DB = 처음 데이터 + 일회성 작업 전부)**로 다시 찍었어요(Kia ora · 뉴질랜드 설산 · 남색 강의실). 새 녹화 도구 `scripts/demo-videos/record.js lp free care student menus`(시험 서버를 켜고 scenes.js 를 돌림 · 로그인 정보는 시험 DB 에서 읽어 환경 변수로만) · 색은 강사 색 그대로(`DEMO_THEME` 기본 none) · 활동명 ‘문대표’는 보이고 본명 · 수강생 이름은 OOO · 무료강의는 강의 전 날(11/12)로 찍어 카운트다운 · 선물 전자책이 하나씩 열리는 모습 · `menus` 장면 새로 만듦 · 수강생 화면 장 시각(`STUDENT_TABS at`) 새 녹화에 맞춤. 강사센터 영상(`v-admin`)은 이번엔 그대로.
- 시험: vod-test 900개 · e2e routes · brand · split · store 101개 통과.
- **운영 배포 (2026-11-30 · main `05418e8` · 대표님 ‘배포해줘’)**: Vercel 빌드 정상(READY · 1분 6초) · 새 일회성 작업 없음(두잉고 팝업은 코드 기본값으로 켜짐) · 운영 브라우저 확인(읽기만 · PC 1440 · 휴대폰 390): /doinggo 에 ‘두잉고가 첫 런칭했습니다!’ 팝업 · ‘오늘 하루 안보기’ → 새로고침해도 안 뜸 · 눈 내리기 + ON 단추 · 메뉴 미리보기(‘제휴 혜택’ 끔 → 수강생 메뉴에서 빠졌어요) · 새 영상(무료강의 · 수강생 화면 · 메뉴 구성) 재생 · 스토어 팝업 단추 ‘오늘 하루 안보기’ · 화면 오류 0 · 배포 뒤 서버 오류 0.

## 셀러훈 → 시바 강사 데뷔 (2026-11-30 · 대표님 요청)
- 대표님 "셀러훈 사진 두잉고도 두고클래스도 전부 변경 · 가면 사진인 강의도 전부 이 사진으로 · 강사명은 시바 · 중국구매대행 셀러 · 월매출 1억 · 최소 30% 마진 · 시바 강사로 데뷔" + 강사님께 받은 배너 문구(‘돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바!’ · ‘당신의 새로운 시작을 응원합니다’).
- **사진**: 새 `assets/home/shiba-profile.webp`(시바 가면 · 배경 투명 800×1000). 예전 자리 `sellerhoon-profile.webp` 도 같은 그림으로 바꿔서, 예전 주소를 쓰는 곳(캐시 · 공유 미리보기 · 다른 데이터)도 모두 시바 사진. `vod.js EXT_PH` 의 ‘시바’ · ‘셀러훈’ 모두 새 사진.
- **운영 데이터** 일회성 작업 `2026-11-30-seller-to-shiba`(`api/_lib/oneoff.js sellerToShiba`): 셀러훈 강사 계정(이름 · 활동명) · 그 강사의 클래스(크리에이터 이름이 셀러훈인 클래스 포함)를 찾아 — 크리에이터 ‘시바’ · 사진(비었거나 예전 사진일 때만) · 한 줄 소개 ‘중국 구매대행 셀러 · 월매출 1억’ · 훅 ‘늦긴 뭐가 늦어, 시바!’ · 강사 소개 · 상세 글의 ‘셀러훈’ → ‘시바’(조사까지 맞춤: 셀러훈이 → 시바가 · 셀러훈과 → 시바와 · 셀러훈은 → 시바는). 숨김 · 정산 비율 · 홈 순서의 `ext:셀러훈` → `ext:시바`(값은 그대로) · 수강생 태그 · 강사 계정 활동명 ‘시바’ · 브랜드(이름 · AI 조교 이름 · 로그인 문구 ‘늦긴 뭐가 늦어, 시바와 함께 시작해요’ · 사진). **강사센터 로그인 아이디(셀러훈)는 그대로**(활동명만 바뀜). 두 번째로 돌리면 바꿀 게 없어서 그냥 지나가요.
- **스토어 첫 화면 배너** `vb-seller`: ‘NEW · 돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바! / 중국 구매대행 월매출 1억’ · ‘최소 마진 30% · 상품 찾기부터 첫 판매까지’ · 검정 → 금색 · 다시 켬(귤 배너 바로 다음). 클래스가 판매 중일 때만 켜요. 처음 데이터(`vod.js seedV20 · sellerHoon()`)도 같은 글.
- 강사 이름 예시 글(‘예: 셀러훈’ → ‘예: 시바’): 마스터 VOD 강사 등록 · 클래스 편집(예전 화면 = React `ui/center/VdEditor.jsx`).
- 시험: vod-test 903개(94번 새: 가짜 DB 로 일회성 작업 · 배너 · 정산 비율 키 · 태그 · 브랜드 · 두 번째 실행 · 다른 강사 그대로 · 사진 파일) · e2e store · routes · brand 86개 통과(store 8번: 시바 배너가 귤 배너 바로 다음). 시험 서버 화면 확인(PC 1440 · 휴대폰 390): 스토어 배너 · 클래스 상세(사진 · ‘셀러훈’ 0번) · 강사진 · 두잉고 소개 강사 카드 · 화면 오류 0.
- **운영 배포 (2026-11-30 · main `c9348f6` · 대표님 ‘배포해줘’)**: Vercel 빌드 정상(READY · 1분 14초) · 일회성 `2026-11-30-seller-to-shiba` 완료(문서 3개 · 배너 새 문구로 켬 · 클래스 1 · 정산/숨김/순서 키 7 · 강사 1) · 진도 사건 기록 없음 · 운영 브라우저 확인(읽기만 · PC 1440 · 휴대폰 390): 스토어 배너 4/6번째 ‘NEW · 돈벌어 시바!’ · 클래스 상세 `/vod/p/v14`(시바 사진 · 월매출 1억 · 마진 30% · ‘셀러훈’ 0번 · 공유 설명 ‘늦긴 뭐가 늦어, 시바!’) · 강사진 시바 카드 · 두잉고 소개 강사 카드 · 화면 오류 0 · 예전 사진 주소도 새 그림과 같은 파일 · 배포 뒤 서버 오류 0.
- **이름 시바쌤 · 강사진 순서 (2026-11-30 같은 날 · 대표님 "강사명 시바 → 시바쌤 · 두고클래스는 시바랑 부알남 자리 바꾸기 · 두잉고는 문대표 - 초이 - 시바쌤 - 갓농부 - 부알남")**:
  - 일회성 작업 `2026-11-30-shiba-ssam-order`(`api/_lib/oneoff.js shibaSsam`): 이름 ‘시바’ → ‘시바쌤’ — 클래스 크리에이터 이름 · 강사 소개(시바쌤은 …) · 상세 글(시바쌤이 …) · 강사 계정 보이는 이름 · 브랜드 이름 · AI 조교(시바쌤 AI 조교) · 로그인 문구(시바쌤과 함께 시작해요) · 회원 태그 · 예전 키 `ext:시바`. 조사도 맞춤(가 → 이 · 는 → 은 · 와 → 과 …). **구호 ‘돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바!’(뒤에 ! 가 붙은 시바)는 그대로** · 로그인 아이디 그대로 · 이미 ‘시바쌤’이면 다시 안 바꿈.
  - 두고클래스 강사진(첫 화면 줄 · 강사진 메뉴 · /vod/about 슬라이드): 마스터 › 홈 꾸미기와 같은 저장(`homeRails` teach `picks`)에 **문대표 → 가상 강사(choi) → 갓농부 → 시바쌤 → 부알남**. 마스터가 이미 순서를 정해 뒀으면 시바쌤만 부알남 바로 앞으로.
  - 두잉고 소개 강사 카드: 새 저장 칸 `meta.vod.dgOrder`(강사 id · VOD 카드는 강사 키) — **문대표 → 초이 → 시바쌤 → 갓농부 → 부알남**. `home.js classes()` 가 저장된 순서대로 그리고, 목록에 없는 강사(새로 들어온 강사)는 그 뒤에 원래 순서대로 · 저장된 순서가 없으면 예전 규칙(문대표 → 초이 → 나머지 → VOD 카드). 마스터 화면에서 이 순서를 바꾸는 칸은 아직 없어요.
  - 처음 데이터(`vod.js` v14 · 시바쌤) · 이름 → 사진 표(`EXT_PH` 시바쌤 · 시바 · 셀러훈) · 마스터 예시 글 ‘예: 시바쌤’.
  - 시험: vod-test 908개(95번 새: 운영과 같은 모양 DB 로 이름 · 구호 그대로 · 순서 · 마스터가 정한 순서 · 계정 없는 클래스 키 · 두 번째 실행) · e2e store 24 · routes 51 · brand 12 통과(store 8-2: 강사진 갓농부 → 시바쌤 → 부알남 · 두잉고 문대표 → 시바쌤 → 갓농부 → 부알남 · 예전 화면 = React). 운영 공개 데이터 사본으로 미리 돌려 봄: 바뀌는 문서 3개(meta · 강사 · 콘텐츠) · 남은 ‘시바’는 구호 3곳뿐 · 두 번째는 할 일 없음.
  - **운영 배포 (2026-11-30 · main `08251b0` · 대표님 ‘배포해줘’)**: Vercel 빌드 정상(READY) · 일회성 `2026-11-30-shiba-ssam-order` 완료(문서 3개 · 클래스 1 · 이름 3곳 · 강사 1 · 스토어 순서 moon → choi → farmer → 시바쌤 → logic · 두잉고 순서 moon → choi → 시바쌤 → farmer → logic) · 진도 사건 기록 없음 · 운영 브라우저 확인(읽기만 · PC 1440 · 휴대폰 390): 스토어 첫 화면 강사진 · 강사진 메뉴 문대표 → 가상 강사(choi) → 갓농부 → 시바쌤 → 부알남 · 두잉고 소개 문대표 → 초이 → 시바쌤 → 갓농부 → 부알남 · 클래스 상세 ‘시바쌤’ 11번 · 구호 말고 ‘시바’만 남은 곳 0 · 공유 설명 ‘늦긴 뭐가 늦어, 시바! — 시바쌤’ · 화면 오류 0 · 배포 뒤 서버 오류 0.
- **두잉고 카드 순서 마스터 칸 · 시바쌤 새 소개 문구 (2026-11-30 같은 날 · 대표님 "두잉고 카드 순서도 마스터에서 바꾸게" · "월 매출 1억 이야기는 지우고 마진 40% 이상 제품 소싱하는 빠른 방법 · 아무도 모르는 소싱 비법 · 중국 구매대행 초보 입문 코스는 무조건 시바쌤")**:
  - **두잉고 소개 강사 카드 순서**: 마스터 › 강사 플랫폼 관리 표 아래 ‘두잉고 소개 강사 카드 순서’ 카드(예전 화면 = React 같은 HTML · `admin.js dgOrderCard` · React `Master.jsx` 가 `Isl` 로 그대로). 사진 · 이름 · 두잉고 LIVE / VOD 클래스 · ‘맨 앞’ · ↑ · ↓ = 누르면 바로 저장(`meta.vod.dgOrder`) · ‘두잉고 소개에서 보기’ · 저장한 순서가 있으면 ‘기본 순서로’(확인 창 → 저장 지우기 → 문대표 → 초이 → 나머지 LIVE → VOD 카드). 소개 목록 OFF 로 숨긴 강사는 저장된 자리를 지켜요(다시 켜면 그 자리) · 새로 들어온 강사는 맨 뒤.
  - 카드 줄 · 순서는 한 곳: `vod.js VOD.dgLineup()` (두잉고 소개 화면 `home.js classes()` 와 마스터 칸이 같이 씀 · 카드 제목과 같은 강사 이름) · vod.js 가 없을 때만 home.js 예전 규칙.
  - **시바쌤 소개 문구**: 일회성 작업 `2026-11-30-shiba-copy`(`oneoff.js shibaCopy` · `SSAM_COPY`) — ‘월매출 1억’ · ‘최소 마진 30%’가 들어간 곳만 새 문구로(마스터가 직접 고친 글은 그대로): 한 줄 소개(강사진 카드 · 두잉고 카드) ‘중국 구매대행 셀러 · 마진 40% 이상 소싱’ · 강사 소개(마진 40% 이상 나는 제품을 빠르게 찾아내는 현역 셀러 · 아무도 모르는 소싱 비법 · 중국 구매대행 초보 입문 코스는 무조건 시바쌤!) · 상세 글 · 첫 화면 배너 ‘늦긴 뭐가 늦어, 시바! / 초보 입문은 무조건 시바쌤’ + ‘마진 40% 이상 빠른 소싱법 · 아무도 모르는 소싱 비법’ · 두잉고 브랜드 분야. 구호 ‘돈벌어 시바!’ · ‘늦긴 뭐가 늦어, 시바!’는 그대로 · 처음 데이터(`vod.js`)도 같은 글.
  - 시험: vod-test 912개(95 · 96번: 문구 작업 · 마스터가 고친 글 그대로 · 두 번째 실행 · 처음 데이터 · 카드 순서 코드) · e2e store 26(8-3: 마스터 카드 = 두잉고 소개 같은 줄 · ‘뒤로’ 저장 → 두잉고 소개 그대로 · 숨긴 초이 자리 그대로 · React ‘맨 앞’ · ‘기본 순서로’) · routes 51 · brand 12 · center 15 통과. 운영 공개 데이터 사본으로 미리 돌려 봄: 5곳 바뀜 · 예전 문구 남은 곳 0 · 두 번째는 할 일 없음.
  - **운영 배포 (2026-11-30 · main `ddd5916` · 대표님 ‘배포해줘’)**: Vercel 빌드 정상(READY) · 일회성 `2026-11-30-shiba-copy` 완료(문서 2개 · v14 한 줄 소개 · 강사 소개 · 상세 글 · 배너 제목 · 아래 글 · 브랜드 분야) · 진도 사건 기록 없음 · 운영 브라우저 확인(읽기만 · PC 1440 · 휴대폰 390): 배너 ‘늦긴 뭐가 늦어, 시바! / 초보 입문은 무조건 시바쌤’ + ‘마진 40% 이상 빠른 소싱법 · 아무도 모르는 소싱 비법’(휴대폰 2줄) · 클래스 상세 ‘월매출 1억’ · ‘마진 30’ 0번 · 새 문구 보임 · 강사진 순서 그대로 · 두잉고 소개 문대표 → 초이 → 시바쌤 → 갓농부 → 부알남(새 `dgLineup` 으로 그대로) · 화면 오류 0 · 배포 뒤 서버 오류 0. (스토어 첫 화면 AI 조교 예시 대화의 ‘마진 30% 이상’은 시바쌤 문구가 아니라 그대로.)
- **갓농부 월매출 2억 · BEST 시바쌤 · 부알남 블로그 수익화 입문 · 첫 화면 배너 3D · 과제 검수 / 1:1 창 ‹ › (2026-11-30 같은 날 · 대표님 요청)**:
  - **갓농부 ‘월매출 10억’ → ‘월매출 2억’** (허위 · 과장 광고가 되지 않게): 일회성 `2026-11-30-farmer-2eok`(`oneoff.js farmer2eok` · `FARM_RE`) — 갓농부 클래스(제목 · 썸네일 글 · 한 줄 · 소개 · 상세 글 · 무료 LIVE) · 그 클래스 첫 화면 배너 · 두잉고 브랜드 강의 분야 · 결제 가격표(vcat) 상품 이름 · 그 클래스 주문에 남은 상품 이름(금액은 그대로)만. 다른 강사 글 · 주문은 건드리지 않아요 · 남은 ‘10억’은 결과에 어디인지만. 처음 데이터(`vod.js` v3 · 강사 코멘트 · `data.js` · `shared/data-rules.js` · 예전 작업 기본 문구)도 2억.
  - **BEST(가장 많이 듣는 클래스) 1번 = 시바쌤**: 일회성 `2026-11-30-best-shiba`(`bestShiba`) — 고정 순서 v14 → v3 → v4 → v8 (시바쌤 클래스가 판매 중일 때만 · BEST 에서 뺀 목록에 있었으면 빼고 넣어요). 마스터 › 홈 꾸미기에서 그대로 바꿀 수 있어요.
  - **부알남 v4 → ‘부알남의 블로그 수익화 입문, 상위노출부터 수익 채널까지’**: 일회성 `2026-11-30-bual-blog`(`bualBlog` · 내용은 `api/_lib/bualblog.js` 한 곳) — 강사님이 보낸 강의 자료(커리큘럼 · 슬라이드 글) 그대로 오프닝 · 정규 41강 · 클로징 = **43강**(파트 8개: 오프닝 · 블로그 기초 · 키워드 · 내부종합점수 ①② · 수익화 · 실전 글쓰기 · 고급 전략 · 클로징) · 강의 설명 · 한 줄 · 헤드라인 · 고민 3 · 상세 글(BONUS: 리뷰 혜택 3가지) · 전/후 · 추천 대상 · 배우는 것 · 강사 소개 · 코멘트 · FAQ 5개(‘수익은 보장하지 않아요’ 포함) · **수강권 6개월 590,000원 · 12개월 790,000원**(할인 없음 · `plans` · 결제 가격표도 같이). 수익 숫자를 약속하는 문구는 쓰지 않았어요. 영상 · 길이는 비워 둠(강사센터에서 영상을 올리면 길이가 자동으로) · 예전 ‘상세페이지’ 체크리스트 파일은 뺌 · v4 로 이어지는 무료 LIVE(fl-logic) 제목이 예전 그대로면 ‘블로그 상위노출 첫걸음’으로 · 두잉고 강의 분야가 비어 있으면 ‘네이버 블로그 상위노출 · 수익화’. 이미 블로그 커리큘럼(v4b-)이면 그대로.
  - **강의 길이를 모르면 ‘0분’ 대신 비워 둬요**: `vod.js lLen` · 새 `durSuf`(‘ · 총 N시간 M분’ 꼬리 · 0이면 빈 글자) — 클래스 상세 강의 정보 · 커리큘럼 머리 · 파트별 · 오른쪽 정보(React `ProductPage.jsx` 같이).
  - **첫 화면 배너**: 자동 넘김 **10초**(예전 5초의 2배 · `vod.js HERO_MS` · React `HomePage.jsx` 도 같은 값). **3D 꾸밈**(`vod.js HERO_ART` · 배너 칸 `art` · 마스터 › 첫 화면 배너 › 디자인 배너 › ‘3D 꾸밈’에서 고르기): `recruit` = 어두운 무대(빨간 빛 · 바닥 격자) + **3D 크롬 DOOGO CLASS 로고 · 강사 모집**(실제 로고 SVG · 프리텐다드 글자를 three.js 로 돌출 · 크롬 렌더 → `assets/vod/hero3d/recruit-3d.webp` · 바닥 반사) + 마이크 · 카메라 · 스티커 대신 · `farm`(귤 상자 · 귤 · 귤 조각) · `parcel`(택배 상자 · 금화 · 장바구니) · `goods`(홀로그램 스티커 · 아크릴 키링 · 붓) — 강사 사진 뒤 · 옆 · 앞에 떠 있어요(살짝 둥둥 · 움직임 줄이기 설정이면 멈춤 · 크리스마스 나무 · 눈사람은 3D 배너에선 빠짐 · 모자는 그대로). 그림은 모두 새로 만든 것(다른 사이트 그림 아님 · `assets/vod/hero3d/*.webp`). 일회성 `2026-11-30-hero-art-3d`(`heroArt3d`): 강사 모집 배너 → recruit · 갓농부 → farm · 시바쌤 → parcel · choi → goods (마스터가 이미 정한 배너는 그대로).
  - **마스터 배너 편집 버그**: ‘작은 글씨(위)’ 칸이 두 번 들어가 있어 디자인 배너를 저장하면 작은 글씨가 비워지던 문제 고침(칸 하나로).
  - **운영 배포 main fd9f43d (2026-12-01 · 대표님 승인)**: 빌드 READY · 일회성 4개 완료 — farmer-2eok(클래스 5곳 · 배너 · 가격표 1 · 브랜드 1 · 주문 0) · best-shiba(v14 → v3 → v4 → v8) · bual-blog(43강 · 590,000 / 790,000 · 무료 LIVE · 분야) · hero-art-3d(vb-v3 farm · vb-seller parcel · vb3 recruit · vb4 goods). 운영 공개 데이터 확인: ‘10억’ 0 · /vod/p/v4 제목 · 서버 오류 0.
  - **마이페이지 쿠폰 ‘시안 체험 코드: EBOOK20’ 안내**: 운영의 EBOOK20 쿠폰 마감일이 2026-11-30 이라 12/1(한국 시간)부터 등록하면 ‘기간이 끝난 쿠폰이에요’인데 안내는 계속 보이던 것 → 그 쿠폰이 켜져 있고 마감일 전일 때만 안내(`vod.js demoCp` · React `MyTabs2.jsx` 같이). 운영 쿠폰 자체(마감일 · 켜기)는 그대로 — 계속 쓰려면 마스터 › 쿠폰에서 마감일을 바꾸면 안내도 다시 보여요. 처음 데이터(`seedCoupons`)의 EBOOK20 은 마감일 없음(시험 DB 가 날짜 지나 깨지지 않게).
  - **과제 검수 · 1:1 요청 창 ‹ ›** (대표님 "다음 과제를 이전 과제를 바로바로 넘겨서"): 과제 검수 창 · 1:1 요청 창 양옆 큰 ‹ ›(넓은 화면) · 휴대폰 · 태블릿은 제목 옆 ‹ 1 / 14 › · 키보드 ← →(글 쓰는 칸에선 그대로). 순서는 창을 연 목록(과제 검수 표 · 대시보드 목록 · 1:1 요청 목록) 그대로 — 열 때 기억해 두고 승인 · 답변으로 목록이 바뀌어도 넘기던 순서는 유지. 넘겨도 쓰던 말(검수 코멘트 · 답변)은 그 항목에 남아요(저장하면 지움). 1:1 요청은 제목을 누르면 **크게 보기 창**(요청 글 · 사진 · 답변 스레드 · 답글 칸 · 창 안에서 답하면 창이 새로 그려짐). `admin.js mnavFrom` · `mnavPut` · `qModal` · `case "mnav"` · React `Questions.jsx` 제목 버튼 · `admin.css .a-mnav`.
  - 시험: vod-test 923개(97번 새: 작업 4개 · 다른 강사 글 그대로 · 두 번째 실행 · 수강권 가격 계산 · 처음 데이터 · 그림 파일 · 자동 넘김 · 길이 · 배너 편집 칸 · ‹ › 코드) · e2e store 27(8: BEST v14 → v3 → v4 → v8 · 8-4: 2억 · 10억 없음 · v4 블로그 43강 · 590,000 · 790,000 · ‘0분’ 없음 · 3D 배너 4개) · center 16(1-3e: 1:1 크게 보기 · ‹ › · → 키) · classroom 16 · routes 51 통과 · Next.js 빌드 통과. 운영 공개 데이터 사본으로 미리 돌려 봄: 갓농부 6곳 + 가격표 · 브랜드 → 남은 ‘10억’ 0 · BEST v14 → v3 → v4 → v8 · v4 43강 · 6개월 590,000 / 12개월 790,000 · 배너 4개 3D · 두 번째는 할 일 없음.

## 새 강사 루덴스 · VOD 클래스 ‘나혼자 AI 직원 30명 쓰는 시스템 구축, 자동화 성과 시스템!!’ (2026-12-09 · 대표님 요청)

- 요청: 루덴스 강사 계정(강사센터 · VOD 강사)에 지원서 내용으로 클래스를 만들어 넣기 · 프로필 사진(화이트보드 앞 사진 → 배경 지우고 BEST 썸네일처럼 오른쪽을 보는 모습) · 강사진 갓농부 자리 · 강사진 카드 ‘루덴스 / AI 마스터 / AI 업무자동화’.
- **강사 개인정보는 저장소에 없어요**: 실명 · 연락처 · 이메일 · 링크는 적지 않아요(vod-test 가 `api/_lib/ludens.js` 에 @ · 링크 · 전화번호 모양이 없는지 봐요). 계정은 배포 때 **보이는 이름(또는 아이디) ‘루덴스’**로 찾고, 보이는 이름을 실명으로 바꿔 뒀어도 활동명(또는 이름) ‘루덴스’인 두고 파트너스 지원서에서 만든 계정(마스터 ‘VOD 강사로 등록’ → 지원서 `iid`)이면 같이 찾아요.
- **프로필 사진** `assets/home/ludens-profile.webp` (처음 800 × 1000 → 같은 날 두 번째 작업에서 같은 파일 이름으로 고화질 새 사진 1200 × 1500 · 배경 없음) — 썸네일 · 상세 · 강사 소개 · 공유 사진(/og/vod/v16)이 써요. 강사진 · 두잉고 소개 카드도 처음엔 같은 사진이었고, 두 번째 작업부터 `assets/home/ludens-teach.webp` (아래 ‘루덴스 사진 고화질’).
- **클래스 v16** (`api/_lib/ludens.js LUDENS_CLASS`): VOD · 분야 AI(ai) · NEW · 카드 색 [#0d0b1f, #7c5cff] · 한 줄 소개 ‘AI 마스터’ · 강사진 아랫줄(field) ‘AI 업무자동화’ · 고민 · 한 문단 소개 · 배우는 것 · 전과 후 · 추천 대상 · 소개 글(VOD 12회 · 화면과 회사는 강의용 가상 예시 · 효과를 숫자로 약속하지 않음) · 강사 소개 한 문단(지원서의 경력 그대로) · FAQ 7 · 커리큘럼 5파트 12강(지원서의 0 ~ 11강 순서 그대로 — 스토어가 ‘Part 1.’ · ‘1-1.’ 번호를 붙이므로 수업 제목엔 번호를 넣지 않아요 · 영상 · 길이는 강사센터에서 올리면 채워져요).
- **오픈 예정 · 가격 미정 (`priceTbd`)**: 상태 오픈 예정(soon) · 가격 0 · 수강권 없음 + 클래스 칸 `priceTbd: true` → 상세 가격 자리 ‘오픈 때 공개’(‘무료’ 아님) · 수강 기간 ‘수강권 오픈 때 공개’ · 이용 안내 ‘오픈 때 수강권과 함께 공개해요’ · 평생 소장 아님 · 환불 규정 · 구매 카드 안내는 유료 VOD 규정(‘무료 강의’ 아님) · 썸네일 아래 글 비움 · 공유 사진도 같게 (`vod.js tbdOf` — 예전 화면 · React 같이 · `api/_lib/ogvod.js`). 마스터가 가격 · 수강권을 넣거나 판매 중으로 바꾸면 저절로 꺼져요(마스터 › DOOGO CLASS › VOD 클래스 관리 › 클래스 편집).
- **강사진 ‘갓농부 자리’**: 강사진 순서(homeRails teach.picks)에서 갓농부(farmer) **바로 앞**에 넣어요(갓농부는 한 칸 뒤로 · 빼지 않음) → 운영 순서 문대표 → 라이브 커머스 강사 → choi → 루덴스 → 갓농부 → 시바쌤 → 부알남. 갓농부가 없으면 맨 뒤 · 순서 저장이 없으면 자동 순서 그대로 · 강사 숨김 목록(insOff)에 있으면 빼요.
- **두잉고 소개(/doinggo)**: VOD 만 하는 강사 카드는 저장된 카드 순서(dgOrder) 뒤에 저절로 붙어서 루덴스는 맨 뒤예요(바꾸려면 마스터의 두잉고 카드 순서에서).
- **상세 ‘두잉고 기수 강의’ 상자는 LIVE 강사만**: ‘프리미엄강의 · 한정인원 모집 중 / ○○님과 함께하는 두잉고 기수 강의’ 링크는 두잉고 LIVE 기수를 여는 강사에게만 보여요(`vod.js crossIns` — 예전 화면 · React `ProductPage.jsx` 같이). 강사 계정 LIVE 칸(`tracks.live`)이 꺼진 VOD 만 하는 강사는 기수 강의가 없어서 빼요 — 그래서 시바쌤(v14) 상세의 같은 상자도 같이 빠져요. 칸이 없는 예전 강사는 그대로 보이고, 홈 OFF · 스토어 전용 이름 강사는 예전처럼 빠져요.
- **일회성 `2026-12-09-ludens-class`** (`oneoff.js ludensVod` · lc-plan-b 바로 뒤): 보이는 이름(또는 아이디)이 ‘루덴스’이거나 활동명 ‘루덴스’ 지원서로 만든 사용 중 강사 계정이 **딱 하나**일 때만 — v16 추가(같은 id 를 다른 클래스가 쓰거나 그 계정에 같은 제목 클래스가 있으면 그대로) · 강사진 순서 · insOff 빼기 · 강사 브랜드(`content:<계정>.brand`) 사진 · 분야는 비어 있을 때만 · 결제 가격표(vcat) 줄(soon · dg). 계정이 없거나 둘 이상이면 결과에 ‘그대로’만 적고 끝나요(다음 배포 때 다시 돌지 않아요 — 계정을 확인한 뒤 새 작업 id 로). 두 번째는 할 일 없음.
- 시험: vod-test 1023 통과(12-7번 새: 작업 결과 · 강사진 순서 · insOff · 브랜드 · 가격표 · 두 번째 · 계정 없음 · 멈춤 · 둘 · 지원서 활동명으로 찾기 · v16 자리 · 같은 제목 · 순서 저장 없음 · 갓농부 없음 · 가격 미정 표시 · 공유 사진 · 기수 강의 상자 · 개인정보 없음 · 사진 파일 / 실패 1개는 예전부터 있던 ‘체험 계정 기록’ 항목) · Next.js 빌드 · 시험 서버(fixture 사본 + 가짜 ‘루덴스’ 계정 → 진짜 실행기 `init.runPendingOps`)에서 예전 화면 · React(PC · 휴대폰) 강사진 · 카드 · 상세 · 커리큘럼 · 두잉고 소개 · 기수 강의 상자(갓농부 v3 있음 · v16 없음) 확인.
- 확인할 것: 강사 소개의 경력(거래액 · 회사 이름)은 지원서 글 그대로예요. 제목의 ‘AI 직원 30명’은 요청 그대로 두고 소개에 ‘효과를 숫자로 약속하지 않아요’를 넣었어요.
- **운영 배포 main 2171076 (2026-12-09 · 3b92fba 서명 시작일 없음 · 0979d5c 계약 비율 모든 종류 · aecda40 강사 비밀번호 바꾸기 함께)**: 빌드 READY · 배포 전 백업(문서 387개) · 일회성 `2026-12-09-ludens-class` 완료(문서 3개 — 계정 찾음 · v16 12강 오픈 예정 추가 · 강사진 문대표 → 라이브 커머스 강사 → choi → 루덴스 → 갓농부 → 시바쌤 → 부알남 · 브랜드 사진 · 분야 · 결제 가격표 soon) · `2026-12-09-plan-rate-all` 바꿀 것 없음(계약 방식 강사가 이미 계약 비율) · `2026-12-09-lc-plan-b` 완료(문서 1개 — 라이브 커머스 강사 B 방식 모든 종류 30% · 광고비 50% · 예전 비율은 기록으로 / 입점 지원서는 두잉고 ‘강사 입점 문의’에서 못 찾아 옮기지 않음 → 계정이 필요하면 크리에이터 카드의 ‘VOD 강사 등록’) · 운영 /vod/p/v16 제목 · 설명 · ‘오픈 예정’ 200 · 서버 오류 0.

### 루덴스 사진 고화질 — 강사진 카드는 키를 맞춘 사진 2 · 상세 · 썸네일 · 강사 소개 · 공유 사진은 사진 4 (2026-12-09 두 번째 · 대표님 요청)

- 요청: 대표님이 준 정장 전신 사진 중 **사진 2**로 강사진 카드를 다른 강사 3명과 머리 높이 · 크기를 맞춰 네 장이 어울리게, **사진 4**로 상세 상단을 더 고화질로, 나머지 루덴스 사진(강사 소개 · 썸네일 등)도 두 사진 중 어울리는 것으로 모두 고화질.
- **만든 방법**: 원본을 4K 로 키우고(업스케일) 배경 지우기 → 머리카락 둘레 흰 테두리 없애기(안쪽 색을 반투명 가장자리로 번지게 · 아주 옅은 반투명 점 지우기) → 다른 강사 사진과 같은 4:5 틀(머리 위 여백 · 얼굴 크기를 맞추고 두 주먹까지 보이게) → 투명 배경 WebP.
  - `assets/home/ludens-profile.webp` = **사진 4** (1200 × 1500 · 약 130KB) — **같은 파일 이름**에 새 사진이라 운영 데이터(강사 브랜드 사진 · 클래스 `creatorPhoto`)는 그대로 두고 썸네일 · 상세 상단 · 강사 소개 · 공유 사진 · 작은 동그라미 사진이 함께 바뀌어요. 사진 파일은 `max-age=0` + ETag 라 배포 뒤 바로 새 사진이고, 배포 중 예전 서버가 잠깐 같이 돌아도 깨진 그림이 없어요.
  - `assets/home/ludens-teach.webp` = **사진 2** (800 × 1000 · 약 80KB) — 강사진 카드(스토어 첫 화면 강사진 줄 · 강사진 메뉴 · DOOGO CLASS 소개 · 파트너스 지원) · 두잉고 소개 강사 카드.
- **강사진 사진 순서 바뀜** (`vod.js teachPh` — 예전 화면 · React 같이): 예전엔 두잉고 강사(강사센터 브랜드 사진이 있는 강사)는 브랜드 사진이 늘 먼저라 클래스 칸 `teachPhoto` 를 넣어도 안 나왔어요 → 이제 **클래스에 강사진 사진(teachPhoto)을 따로 넣었으면 그 사진이 먼저**, 없거나 ‘none’이면 예전처럼 브랜드 사진 → 강사 사진(creatorPhoto). 스토어 전용 이름 강사(STORE_AS)는 늘 스토어 사진. 썸네일 · 상세 · 강사 소개 · 공유 사진은 그대로 `phOf`(브랜드 사진 → creatorPhoto). 그래서 마스터 클래스 편집의 ‘강사진 · 두잉고 카드 사진’ 칸이 두잉고 강사에게도 안내 글대로 동작해요. 운영 공개 데이터로 확인: teachPhoto 가 있는 클래스는 라이브 커머스 강사(v15 · 계정 · 브랜드 사진 없음 → 그대로)와 v16 뿐이라 바뀌는 카드는 루덴스뿐이에요.
- **일회성 `2026-12-09-ludens-photo`** (`oneoff.js ludensTeachPhoto` · ludens-class 바로 뒤): v16 강사진 사진(teachPhoto)이 처음 값(`ludens-profile.webp`)일 때만 `ludens-teach.webp` 로 — 마스터가 바꿨거나 지웠으면 · v16 이 없으면 그대로 · 두 번째는 할 일 없음. 처음 데이터(`ludens.js LUDENS.teach` · ludens-class 작업)는 처음부터 새 값이라 새 DB 도 할 일 없음. 다음 배포 때 따로 할 일 없음.
- **공유 사진 주소 새로**: 같은 파일 이름이라 예전 공유 사진이 CDN 캐시(최대 30일)에 남지 않게 `api/_lib/ogvod.js OG_V` 1 → 2 — 모든 클래스 공유 사진 주소(`?v=`)가 한 번 새로 바뀌어요(그림 모양은 그대로). 카카오톡 · 페이스북에 이미 공유된 미리보기는 각 서비스가 따로 기억해서 바로 안 바뀔 수 있어요.
- 시험: vod-test 1025 통과(새: 작업 결과 · 다른 클래스 · 강사진 순서 · insOff 그대로 · 입력 안 바꿈 · 두 번째 · 마스터가 바꿈 · 지움 · v16 없음 · 데이터 없음 · 새 DB · 작업 순서 · teachPh 동작 · 사진 파일 크기 · 투명 배경 / 실패 1개는 예전부터 있던 ‘체험 계정 기록’ 항목) · Next.js 빌드 · 시험 서버(앞 작업까지 돈 DB → 새 작업만 한 번 · 두 번째 없음)에서 예전 화면 · React(PC · 휴대폰) 강사진 줄(운영 첫 줄과 같은 순서 · 휴대폰 가로 넘김) · 강사진 메뉴 · 카드 썸네일 · 상세 상단 · 강사 소개 · 두잉고 소개 · 공유 사진 확인.
- **운영 배포 main 386f496 (2026-12-09)**: 빌드 READY · 배포 전 백업(문서 387개) · 일회성 `2026-12-09-ludens-photo` 완료(문서 1개 — v16 강사진 · 두잉고 카드 사진 → `ludens-teach.webp`) · 운영 공개 데이터에서 v16 teachPhoto `ludens-teach.webp` · creatorPhoto `ludens-profile.webp`(같은 이름 새 사진) 확인 · 운영 /vod/p/v16 200 · 공유 사진 주소(`?v=`) 새 값 · 서버 오류 0.

### 루덴스 클래스 ‘AI 코딩’ 꾸밈 · 새 제목 · 상세 이미지 4장 (2026-12-10 · 대표님 요청)

- 요청: 보라색이 코딩 강의와 안 어울려 AI 코딩 느낌의 짙은 파란색으로 · 상세 상단의 연말 트리 대신 AI · 코딩 그림 · 제목을 다른 판매처의 같은 강의 페이지 느낌으로 · 상세페이지 1 ~ 4를 그 페이지처럼(중간의 다른 강사 사진은 빼고).
- **새 값** (`api/_lib/ludens.js LUDENS_CLASS`): 제목 ‘나혼자 AI 직원 30명 쓰는 자동화 성과 시스템! AI 에이전트 자동화’ · 썸네일 글 두 줄 ‘나혼자 AI 직원 30명 / 자동화 성과 시스템’(휴대폰 배너도 두 줄) · 한 줄 ‘AI 에이전트 자동화’ · 상세 머리글 · 카드 색 짙은 파랑 [#061a40, #3d8bff] · 꾸밈 `fx: "ai"` · 상세 이미지 4장(`detailMode: "img"`). 숫자로 효과를 약속하는 말(참고 페이지의 ‘700%’ 같은)은 허위 · 과장 광고가 되지 않게 넣지 않았어요(시험이 봐요).
- **꾸밈 `p.fx = "ai"`** (`vod.js fxOf` — 예전 화면 · React 같이 · 모르는 값은 꾸밈 없음): 썸네일 카드(`thumbArt` 일반형)와 상세 배너(`bannerArt`)에 점 격자 · 코드 줄 · `</>` 그림(`assets/vod/fx/ai-grid.svg`) · 상세 배너 오른쪽 아래 3D 로봇과 코드 창(`assets/vod/fx/ai-bot.webp` 640 × 629 · 사진은 조금 왼쪽으로). 상세 배너에 `has-fx` 가 붙으면 연말 시즌 트리를 안 그려요(마스터가 배너 이미지를 따로 올렸으면 예전 그대로). 다른 클래스는 그대로.
- **상세 이미지 4장** `assets/vod/ludens/detail-1~4.webp` (1290px 너비 — 첫 화면 · 이런 고민 · AI 직원 팀과 전과 후 · 커리큘럼 · 혜택 · 추천 · 마무리 / 짙은 파랑 · ‘화면과 회사는 강의용 가상 예시 · 효과를 숫자로 약속하지 않음’ 안내 포함): 이미지 모드라 글로 된 소개 칸(머리글 · 고민 · 배우는 것 · 전과 후 · 추천 · 소개 글)은 숨기고 커리큘럼 · 후기 · 강사 소개 · 이용 안내 · FAQ 는 그대로. 이미지는 HTML 로 만들어 찍었어요(저장소에는 이미지만).
- **일회성 `2026-12-10-ludens-ai`** (`oneoff.js ludensAi` · ludens-photo 바로 뒤): v16 의 제목 · 썸네일 글 · 한 줄 · 상세 머리글 · 색은 **처음 넣은 값(`LUDENS_V1`) 그대로인 칸만** 새 값으로(마스터 · 강사가 고친 칸은 그대로 두고 결과에 적어요) · 꾸밈은 비어 있으면 · 상세 이미지는 마스터가 올린 이미지가 없을 때만 · 결제 가격표(vcat) 제목도 처음 제목이면 새 제목으로. 두 번째 · 새 DB(처음부터 새 값)는 할 일 없음.
- 공유 사진(/og/vod/v16)도 새 제목 · 짙은 파랑이에요(주소 `?v=` 가 그림 내용으로 정해져 저절로 새 주소 · AI 그림은 공유 사진엔 없어요).
- **되돌림 (2026-12-10 두 번째 · 바로 아래)**: 꾸밈 `fx` · AI 그림 · 이 제목 · 상세 이미지 detail-1~4 는 아래 ‘강사님 문구’ 작업에서 없애거나 바꿨어요(이 줄 위 내용은 기록으로).

### 루덴스 클래스 강사님 문구 · 배너는 다른 강사와 같은 모양(색만 파랑) · AI 꾸밈 · DC 심볼 되돌림 (2026-12-10 두 번째 · 대표님 · 강사님 요청)

- 요청: ① 배너를 특별하게 만들라는 게 아니라 라이브 커머스 강사 · 시바쌤 배너처럼 **같은 색 톤에 색만 파랑**으로 ② 강사진 DC 심볼은 **예전 모양이 더 나아서 되돌리기** ③ 강사님이 원하는 제목 · 썸네일 글 · 부제 · 카테고리 · 강사 소개 둘째 단락으로.
- **되돌림** (`vod.js` · `vod.css` · `ui/store/ProductPage.jsx` 의 그 부분 = 4c70b21 그대로): 꾸밈 `fx`(`fxOf` · `has-fx` · `fx-ai`) · AI 그림 파일(`assets/vod/fx/ai-grid.svg` · `ai-bot.webp`) · 강사진 DC 심볼(`assets/brand/doogo-class-symbol.svg` · 연분홍 `#f8dfdc` · 흰 칸)을 모두 없애고 예전 모양으로 — 강사진 카드는 강사마다 색 도형 · 회색 칸, 강사 페이지 위쪽은 색 동그라미, 루덴스 상세 배너는 다른 강사처럼 연말 트리.
- **새 값** (`api/_lib/ludens.js LUDENS_CLASS`): 제목 ‘AI에게 묻지 말고 일을 맡기세요 — 메일·회의록·엑셀·문서, 코딩 없이 오늘부터’ · 썸네일 · 상세 머리글 두 줄 ‘AI에게 묻지 말고 / 일을 맡기세요’ · 부제 ‘메일 쓰고, 회의록 정리하고, 엑셀 붙잡고 있던 시간. 이제 AI가 먼저 해 오면 확인 후 승인하시면 됩니다.’(받은 글의 ‘승인 하시면’은 띄어쓰기만 고침) · 배지(한 줄) ‘코딩 없이 오늘부터’ · 카테고리 이름 ‘AI 업무자동화’ · 강사 소개 둘째 단락(이력)은 강사님 글 그대로(첫째 · 셋째 단락은 그대로) · 색 [#0a0f1f, #3d8bff] — 라이브 커머스 강사 [#17080f, #ff2d55] · 시바쌤 [#1c1c1e, #ff4d2e]처럼 **거의 검정 바탕(밝기 8%) + 강조색만 파랑**(시험이 다른 강사 바탕과 밝기 3% 안인지 봐요). 커리큘럼은 이번 요청에 없어서 그대로(12강).
- **카테고리 이름 칸 `catLabel`** (클래스마다 · 선택): 분야(`cat`)는 그대로 ‘AI’(분야 묶음 · 목록 · 필터 · 추천)이고 **보이는 이름만** 바꿔요 — `vod.js catLb(p)`(catLabel 이 있으면 그 이름, 없으면 분야 이름)로 스토어 카드 · 상세 위치(홈 › AI 업무자동화 › VOD 강의) · 상세 배너 작은 글(한 줄 소개가 없을 때) · 강사진 분야 · 내 강의실 · 알림 · React 상세(`productView` 의 `cat.label`) · React 내 강의실(`MyTabs.jsx`) · 공유 사진 작은 글(`ogvod.js` · 한 줄 소개가 없을 때). 검색은 분야 이름 · 카테고리 이름 둘 다로 찾아요. 마스터 클래스 편집(예전 화면 `admin.js vdEditor` · React `VdEditor.jsx`)에 ‘카테고리 이름 (선택 · 이 클래스만)’ 칸(16자) — 비우면 분야 이름. 같은 AI 분야의 다른 클래스는 그대로.
- **상세 이미지 4장 새로** `assets/vod/ludens/detail-v3-1~4.webp` (1290px · 새 제목 · 부제 · ‘AI 업무자동화 · VOD 클래스’ · ‘일을 맡기는 비서’ · 추천 첫 줄 ‘AI로 반복 업무를 줄이고 싶은 모든 분’): 캐시 때문에 새 파일 이름 · 예전 detail-1~4 는 지움. 상세 이미지 안 그림(아이콘 · 캐릭터)은 앞 작업 그대로예요.
- **일회성 `2026-12-10-ludens-copy`** (`oneoff.js ludensCopy` · ludens-ai 바로 뒤): v16 의 제목 · 부제 · 썸네일 글 · 배지 · 상세 머리글 · 색은 **앞 배포 값(`LUDENS_V2`) 그대로인 칸만** 새 값으로 · 꾸밈 fx 는 앞 값(‘ai’)이면 지움 · 카테고리 이름은 비어 있으면 · 상세 이미지는 앞 4장 그대로면 · 강사 소개는 앞 소개 그대로면 통째로, 마스터가 다른 곳을 고쳤어도 앞 이력 문장이 그대로 있으면 그 문장만 · 결제 가격표(vcat) 제목도 앞 제목이면 새 제목으로. 마스터 · 강사가 고친 칸은 그대로 두고 결과에 적어요 · 두 번째 · 새 DB(처음부터 새 값)는 할 일 없음.
- 앞 작업 `ludensAi` 는 앞 값(`LUDENS_V2`)에 묶어 두고 이미 새 제목이면 아무것도 안 해요(새 DB · 처음 값 DB 에서 ludens-ai → ludens-copy 순서로 돌아도 새 값).
- 시험: vod-test 1031 통과(12-7 · 12-8번 고침 — 앞 작업 V2 · 새 작업 결과 · 두 번째 · 마스터가 고친 칸 · 소개 이력 문장만 · v16 없음 · 데이터 없음 · 새 DB · V1 → ai → copy 순서 · 새 값 · 바탕 밝기 · 이미지 크기 · `catLb` 동작 · 쓰는 곳 · 마스터 칸 · 되돌림(fx · 심볼 코드 · 파일 없음)) · Next.js 빌드 · 시험 서버(운영과 같은 단계까지 돈 DB → 새 작업 한 번 · 두 번째 없음)에서 PC · 휴대폰 상세 배너 3개 비교(라이브 커머스 강사 · 시바쌤 · 루덴스) · 스토어 카드 줄 · 상세 위치 · 상세 이미지 4장 · 강사 소개 · 강사진 카드 확인 · 화면 오류 0.
- **운영 배포 main 7f928f0 (2026-12-10)**: 빌드 READY · 배포 전 백업(문서 388개) · 일회성 `2026-12-10-ludens-copy` 완료(문서 2개 — v16 제목 · 부제 · 썸네일 글 · 배지 · 상세 머리글 · 색 · 카테고리 이름 · 상세 이미지 · 강사 소개 · fx 지움 + 결제 가격표 제목 · 마스터가 고친 칸 없음) · 운영(PC · 휴대폰) /vod/p/v16 200 · 새 제목 · 상세 위치 ‘홈 › AI 업무자동화 › VOD 강의’ · 꾸밈 없음(다른 강사와 같은 배너 · 파랑) · 상세 이미지 4장(1290px) 모두 뜸 · 새 강사 소개 · 스토어 카드 ‘AI 업무자동화’ · 강사진 카드 7개 예전 모양(심볼 CSS 없음) · 새 이미지 200 · 지운 파일(detail-1 · AI 그림 2개 · 심볼 svg) 404 · 화면 · 서버 오류 0.

## 강사진 DOOGO CLASS 심볼 — 모든 강사 뒤에 같은 ‘DC’ 심볼 · 연분홍 (2026-12-10 · 대표님 요청)

- **되돌림 (2026-12-10 두 번째 · 대표님 요청)**: 예전 모양이 더 낫다고 하셔서 심볼 · 연분홍 · 흰 칸을 모두 없애고 예전(4c70b21) 모양으로 되돌렸어요 — 위 ‘강사님 문구’ 작업. 아래는 기록으로.

- 요청: 다른 클래스 판매처 강사진처럼 우리만의 심볼을 만들어 모든 강사 뒤에 넣고, 뒤 색은 그곳과 같은 연분홍으로 · 강사진 색 바꾸기(강사마다 색 · 모양이 달랐어요).
- **심볼** `assets/brand/doogo-class-symbol.svg`: 로고(`doogo-class-word.svg`)의 글자 D(왼쪽 위를 동그랗게 베어 문 모양 그대로) · C 를 붙인 ‘DC’ — 파일은 로고 빨강으로(다른 곳에서도 쓸 수 있게) · 화면은 CSS mask 로 색만 입혀요.
- **강사진 카드** (`vod.css` — 스토어 첫 화면 강사진 줄 · 강사진 메뉴 · DOOGO CLASS 소개 · 강사 페이지 아래 ‘다른 강사님’ · 예전 화면 = React 같은 칸): 강사마다 다르던 색 도형(`--c` · 모양 s1 ~ s3) 대신 모든 강사 뒤에 같은 심볼을 연분홍 `#f8dfdc` 로 · 칸은 흰색(회색 #f4f5f7 → #fff) · 심볼은 위 12%부터(머리 · 어깨 뒤) 칸보다 조금 넓게 → 양옆이 칸 끝에서 살짝 잘려요 · 마우스를 올리면 살짝 커져요. 사진 크기 · 위치 · 클래스 수 표 · 아래 빨간 줄은 그대로.
- **강사 페이지 위쪽**(#/vod/teachers/<강사>): 사진 뒤 색 동그라미도 같은 심볼 · 연분홍으로, ‘DOOGO CLASS 강사’ 글 · 경력 점 · 오른쪽 위 빛도 강사마다 다른 색 대신 연분홍 하나로.
- 그대로: 파트너스 지원 화면의 작은 강사 동그라미(`pt-vc-av`) · 두잉고 소개 강사 카드(`home.css`).
- 시험(위 루덴스 꾸밈과 같이): vod-test 1030 통과(12-8번 새: 일회성 결과 · 다른 클래스 · 순서 · 소개 글 그대로 · 두 번째 · 마스터가 고친 칸 · v16 없음 · 데이터 없음 · 새 DB · 작업 순서 · 새 값 · 이미지 크기 · ‘700’ 없음 · 꾸밈 규칙(예전 화면 = React) · 심볼 CSS · 강사 페이지 색 / 52번 ‘체험 계정 기록’은 고정 날짜(12-01 시작 기수)가 지나 ‘끝난 기수’가 돼 깨졌던 것 — 기수 날짜를 오늘 기준 · 먼 뒤로 바꿔 고쳤어요) · Next.js 빌드 · 시험 서버(앞 작업까지 돈 DB → 새 작업 한 번 · 두 번째 없음)에서 예전 화면 · React(PC · 휴대폰) 강사진 줄 · 강사진 메뉴 · 강사 페이지 · 루덴스 카드 · 상세 배너 · 상세 이미지 · 공유 사진 확인.
- **운영 배포 main 7c70f26 (2026-12-10)**: 빌드 READY · 배포 전 백업(문서 387개) · 일회성 `2026-12-10-ludens-ai` 완료(문서 2개 — v16 제목 · 썸네일 글 · 한 줄 · 상세 머리글 · 색 · 꾸밈 · 상세 이미지 · 이미지 모드 + 결제 가격표 제목 · 마스터가 고친 칸 없음) · 운영(PC · 휴대폰) /vod/p/v16 200 · 새 제목 · 상세 배너 `has-fx` · 상세 이미지 4장(1290px) 모두 뜸 · 스토어 루덴스 카드 `fx-ai` · 강사진 카드 7개 모두 심볼(mask) · 연분홍 `#f8dfdc` · 흰 칸 · 심볼 svg · AI 그림 2개 200 · 서버 오류 0.

## 문대표 강사진 카드 문구 — ‘두고홀딩스 총괄 대표이사’ · ‘브랜딩 · 해외 건기식’ (2026-12-09 · 대표님 요청)

- 요청: 스토어 강사진 카드(첫 화면 강사진 줄 · 강사진 메뉴)의 문대표 두 줄 ‘두고홀딩스 대표 · 청춘미디어’ / ‘부업 · 창업’ → **‘두고홀딩스 총괄 대표이사’ / ‘브랜딩 · 해외 건기식’**.
- **카드 두 줄이 오는 곳** (`vod.js teacherList` = React `TeachersPage.jsx TcCard`): 윗줄 = 스토어에 보이는 그 강사 상품 중 처음 나오는 클래스의 **‘강사 한 줄 소개’(tagline)** · 아랫줄 = 클래스 칸 **`field`**(없으면 분야 이름 — ‘부업 · 창업’은 분야 biz 이름이었어요). 운영은 문대표 강의를 스토어에서 숨겨 두고(insOff) 종이책 b1 만 `showOff` 로 보여서, 카드가 종이책의 한 줄 소개를 써요.
- **일회성 `2026-12-09-moon-card`** (`oneoff.js moonCard` · `MOON_CARD`): 문대표(iid moon) 상품 중 한 줄 소개가 예전 글 ‘두고홀딩스 대표 · 청춘미디어’ 그대로인 것만(종이책 b1 · 숨긴 결제 시험 책) → ‘두고홀딩스 총괄 대표이사’ · `field` 가 비어 있는 문대표 상품 모두 → ‘브랜딩 · 해외 건기식’(나중에 강의를 다시 보여도 아랫줄은 같게 · field 는 강사진 카드 · 강사진 검색에만 써요). 마스터가 고친 한 줄 · 다른 문대표 클래스의 ‘뉴질랜드 건기식 브랜드 대표’ · 다른 강사는 그대로 · 두 번째는 할 일 없음. 처음 데이터(`vod.js MOON_BOOK` = `api/_lib/books.js`)도 같은 글.
- 같은 한 줄 소개 칸이라 같이 바뀌는 곳: 종이책 상세 ‘저자 소개’ 작은 글 · 강사 페이지(/vod/teachers/moon) 이름 아래 글 · 종이책 공유 사진(/og/vod/b1) 작은 글. 출판사(청춘미디어)는 책 정보 칸에 그대로.
- 두잉고 소개(/doinggo) 문대표 카드는 강사센터 브랜드 ‘강의 분야’를 따로 써서 이번에 바꾸지 않았어요.
- 나중에 문대표 강의를 스토어에 다시 보이면 카드 윗줄은 처음 나오는 강의(v1)의 한 줄 소개 ‘뉴질랜드 건기식 브랜드 대표’가 돼요 — 그때도 같은 글을 원하면 그 클래스들의 ‘강사 한 줄 소개’도 바꿔 주세요(마스터 › DOOGO CLASS › VOD 클래스 관리 › 클래스 편집). 아랫줄(field)은 편집 칸이 없어요(일회성 작업 · 처음 데이터로).
- 시험: vod-test 993(12-5번 새) · e2e store(8-5번 새 — 운영처럼 문대표 강의 숨김 · 종이책만 보일 때 첫 화면 강사진 줄 · 강사진 메뉴 · 강사 페이지 · 예전 화면 = React).

## 제휴 혜택 ‘링크모음’ 탭 — 강의 중 일반 사이트로 빠르게 (2026-12-02 · 대표님 요청)

- 요청: 수강생 ‘제휴 혜택’ 탭(전체보기 · 두고그룹 · 제휴사) 옆에 **링크모음** — 네이버 카페 같은 제휴처가 아니라 www.naver.com · www.google.co.nz 같은 일반 사이트로 강의 중에 빠르게 이동하는 메뉴.
- **분류 하나 더** (`db.js PARTNER_GROUPS` 3번째 `{ key: "links", label: "링크모음", links: true }`): 같은 ‘제휴 혜택’ 목록(`content.partners`)에 분류만 링크모음으로. 링크모음이 하나도 없는 강사는 탭이 안 보여요(다른 강사 화면 그대로).
- **수강생 화면** (예전 화면 `app.js linkTile` = React `ui/dg/More.jsx LinkTile` 같은 모양): 큰 카드 대신 작은 칸(색 아이콘 · 이름 · 주소 naver.com · ↗) · 누르면 새 창 · PC 여러 칸 · 휴대폰 2칸. 전체보기에는 맨 아래 ‘링크모음 N개’. 주소는 `DB.linkOf`로 https:// 를 붙여 열어요(http · https 만 · javascript: · 따옴표 · 점 없는 말은 안 받음 → ‘링크를 준비하고 있어요’).
- **탭 4개가 휴대폰 한 줄에** (`styles.css .utabs.pt-tabs`): 글씨 · 여백 · 숫자를 조금 작게 · 남는 폭은 나눠 가짐 · 380px 이하 더 촘촘히 · 340px 이하 숫자 숨김 → 320 ~ 430px 모두 넘침 0. 밑줄은 안쪽 그림자(넘침이 생겨도 선택 탭 굵은 밑줄이 안 잘리게).
- **강사센터 › 제휴 혜택** (예전 화면 = React `Content2.jsx`): 머리 오른쪽 **‘링크 추가’**(분류 링크모음 · 지구 아이콘으로 시작) + ‘제휴처 추가’. 분류가 링크모음이면 ‘맨 위에 크게 · 작은 머리말 · 강조 항목 · 버튼 글자’ 칸을 숨기고(`showIf: "group!=links"` — `applyShowIf` 가 `!=` 도 읽어요) 주소는 www.naver.com 처럼 넣어도 https:// 를 붙여 저장 · 잘못된 주소는 ‘주소를 확인해 주세요 (예: www.naver.com)’. 목록에는 회색 ‘링크모음’ 표.
- **예시 2개**: 처음 데이터(`data.js` 문대표 partners 끝)와 일회성 **`2026-12-02-moon-links`**(`oneoff.js moonLinks`): 문대표 저장 목록에 네이버(https://www.naver.com) · 구글 뉴질랜드(https://www.google.co.nz) — 링크모음이 이미 있으면 그대로 · 저장 목록이 없으면(기본 구성) 처음 데이터에 들어 있어서 안 함. 강사센터에서 고치거나 지울 수 있어요.
- 시험: vod-test 949개(13번 새: 분류 · 주소 읽기 · 처음 데이터 · 일회성 작업 · 화면 코드) · e2e classroom 16 · reactdg 38(예전 = React 같은 모양 · `/partners?tab=links` 추가) · 시험 서버 화면 확인(예전 · React · PC · 휴대폰 320 ~ 430 · 강사센터 링크 추가 → 저장 → 수강생 화면에 바로).
- **운영 배포 main c60c37e (2026-12-02)**: 빌드 READY · 일회성 `2026-12-02-moon-links` 완료(문서 1개 · 네이버 https://www.naver.com · 구글 뉴질랜드 https://www.google.co.nz 추가) · 새 스타일(.pt-link) 운영에서 받아짐 · 서버 오류 0 (수강생 강의실은 로그인이 필요해 운영에서는 화면을 열어 보지 않았어요 — 작업 결과로 확인).

## 새 강사(라이브 커머스) · 새 클래스 ‘생초보도 가능한 라이브 커머스 수익화’ (2026-12-01 · 대표님 요청)

- 요청: 새 강사 추가(흑백 사진 → 컬러 · 두고클래스 프로필처럼 · 강사진 문대표 오른쪽 · 강사명 / 라이브 커머스 · 분야 쇼핑몰 · 라이브커머스) + 새 클래스(6개월 69만 · 12개월 99만 · 코칭권 5회 15만 · 썸네일 · 상세 페이지 · “생초보도 가능한 라이브 커머스 수익화”).
- **이름은 저장소에 없어요**: 강사 이름은 배포 때 Vercel 환경 변수 **`DC_LC_CREATOR`** 로 받아 일회성 작업이 채워요 (`api/_lib/livecls.js lcName` · 20자 · 꺾쇠 · 따옴표 · 줄바꿈 거절). 변수가 없으면 작업은 ‘아직 차례 아님’ — 넣고 다시 배포하면 그때 한 번.
- **프로필 사진** `assets/home/live-profile.webp` (800 × 1000 · 배경 없음 · 머리 위 5% 여백 · 다른 강사 사진과 같은 틀): 보내 주신 흑백 사진의 **밝기는 그대로**(얼굴 · 표정이 바뀌지 않게) 두고, AI 컬러 사진에서 **색만** 가져와 입혔어요(사진 맞춤 정렬 → LAB 색 옮기기) → 배경 지우기. 셔츠 남색 · 자연스러운 피부색.
- **클래스 v15** (`api/_lib/livecls.js LIVE_CLASS`): VOD · 분야 쇼핑몰 · 커머스(commerce) · NEW · 입문 · 초급 · 카드 색 [#17080f, #ff2d55] · 큰 글씨 ‘생초보도 가능한 / 라이브 커머스 수익화’ · 강조 띠 ‘카메라 앞이 처음이어도 괜찮아요’ · 한 줄 ‘라이브 커머스’ · 고민 3 · 소개 · 배우는 것 6 · 추천 대상 5 · 커리큘럼 6파트 18강(이해 · 첫 방송 준비 · 상품과 구성 · 방송 진행 · 시청자 모으기 · 방송 이후 — 영상 · 길이는 강사센터에서 올리면 채워져요) · FAQ 6(수입 보장 안 함 포함) · 수강권 6개월 690,000 · 12개월 990,000(할인 없이) · 코칭권 5회 · 180일 · 150,000. 썸네일 · 상세 위 큰 그림 · 공유 사진(/og/vod)은 색 · 글씨 · 강사 사진으로 저절로.
- **1:1 코칭권**은 두잉고 VOD 강의실이 열린(강사센터 계정이 있는) 클래스만 팔려요 → 마스터 › 강사 관리 › **VOD 강사 등록**(이름 + 전화번호 뒷자리)에서 이 크리에이터를 체크하면 클래스가 계정으로 옮겨지고(스토어 노출 · 정산 비율 · 강사진 순서 그대로) 그때부터 5회 150,000원이 결제 화면에 생겨요.
- **강사진 카드 아래 줄**(`vod.js teacherList` · React `TeachersPage.jsx`): 클래스 칸 `field`가 있으면 분야 이름 대신 그 글(이 강사: ‘쇼핑몰 · 라이브커머스’) · 강사진 검색에도 들어가요.
- **영상이 아직 없는 클래스**: 카드 · 상세 · 결제의 한 줄 정보가 ‘약 0분’ 대신 ‘총 18강’ (`vod.js lenTxt`).
- **일회성 `2026-12-02-live-commerce`** (`oneoff.js liveCommerce` · `when`: DC_LC_CREATOR 있을 때): 스토어 데이터에 v15(같은 id 가 있으면 그대로) · 강사진 순서(homeRails teach.picks) 문대표 바로 오른쪽 · 새로 올라온(고정 순서면) 맨 앞 · 강사 숨김 목록(insOff)에 있으면 빼기 · 결제 가격표(vcat) 줄(dg false). 두 번째는 할 일 없음. 이름이 없으면 `retry` (기록하지 않고 다음 배포 때 다시).
- **운영 배포 main 9e50c9d (2026-12-01) — 작업이 건너뛰어졌어요**: Vercel 환경 변수 DC_LC_CREATOR(운영) 넣고 배포 · 빌드 READY · 사진 파일 200 · 서버 오류 0 · 결제수단 종류별 설정 반영. 그런데 빌드 기록에 `2026-12-01-live-commerce … 완료 · 문서 0개 · {"skipped":"DC_LC_CREATOR 없음"}`. **원인**: 배포 작업 실행기(`init.runPendingOps`)는 `op.run(get, keys, ctx)` 로 부르는데 `liveCommerce` 가 세 번째 칸(ctx · 작업 도구)을 환경 변수로 읽어 이름을 못 찾았어요 (`when()` 은 진짜 환경 변수를 읽어서 통과 → 작업은 돌고, `retry` 가 없어 ‘완료’로 기록). 시험은 함수를 직접 `liveCommerce(get, keys, process.env)` 로 불러 통과했어요. **고침**: `liveCommerce(get, keys, ctx, env)` (이름은 process.env · 네 번째 칸은 시험용) · 이름 없으면 `retry: true` · 작업 id 를 `2026-12-02-live-commerce` 로 새로(운영에 2026-12-01 은 이미 기록돼서) · 시험에 실행기와 같은 모양(`op.run(get, keys, ctx)`)으로 부르는 검사 추가 + 시험 DB 에 진짜 실행기(`init.runPendingOps`)로 돌려 v15 · 강사진 순서 · 가격표 · 기록 · 두 번째 안 돎 · 이름 없으면 기록 안 함 확인. 다음 배포 때 한 번 돌아요.
- **운영 배포 main c60c37e (2026-12-02) — 고친 작업이 돌았어요**: 빌드 기록 `2026-12-02-live-commerce … 완료 · 문서 2개` — v15 추가(18강 · 6개월 690,000 · 12개월 990,000) · 강사진 문대표 바로 오른쪽 · 새로 올라온 맨 앞(고정 순서) · 결제 가격표 추가. 운영 공개 화면(로그인 없이 읽기만): /vod/p/v15 제목 · 690,000 · 990,000 · ‘총 18강’(‘약 0분’ 없음) · 공유 그림 /og/vod/v15 200 · 사이트맵에 v15 · 스토어 홈 강사진 2번째 = 새 강사 · 새로 올라온 첫 칸 v15 · 서버 오류 0.
- **오픈 예정으로 (2026-12-02 대표님 요청 · 영상 올리기 전)**: 일회성 **`2026-12-02-live-soon`** (`oneoff.js liveSoon` · 새 강사 작업 바로 뒤): v15 판매 상태 판매 중(on) → **오픈 예정(soon)** — 스토어 데이터 + 결제 가격표(vcat) 둘 다(서버가 결제를 받지 않아요). 판매 중일 때만 바꿔요(마스터가 숨김 · 오픈 예정으로 바꿨으면 그대로) · 새 클래스(사진 live-profile.webp)일 때만. 처음 데이터(`livecls.js LIVE_CLASS.status`)도 soon. 스토어에는 그대로 보이고 ‘오픈 예정’ 배지 · ‘오픈 예정가 690,000원’ · 오픈 알림 신청만. 되돌리기(영상을 다 올린 뒤): 마스터 › DOOGO CLASS › VOD 클래스 관리 › 판매 상태 ‘판매 중’(저장하면 가격표도 다시 올라가요). 시험: vod-test 950(12-2번 새) · 시험 DB 를 운영과 같은 상태(v15 판매 중 · 새 강사 작업 기록됨)로 만들어 진짜 실행기 → on → soon · 가격표 soon · 두 번째 안 돎 · 상세(예전 · React) 오픈 예정 · 알림 · 구매 단추 없음 · 홈 카드 오픈 예정 배지 · 결제 준비 409.
- **강사 사진 둘로 나누기 · 두잉고 카드 순서 (2026-12-03 대표님 요청)**: ① 강사진 · 두잉고 소개 카드 = 흰 니트 사진 **`assets/home/live-teach.webp`** (배경 지움 · 가장자리 회색 띠 정리 · 800 × 1000 · 2026-12-03 다시 맞춤: 머리만 크게 보여서 다른 남자 강사(문대표 · 갓농부)와 같게 머리 폭 31.5% · 머리 위 55px · 허리까지 · 몸이 오른쪽으로 쏠린 사진이라 머리 대신 몸 전체 무게중심을 가운데(x≈400)로 · 잘렸던 오른팔도 보이게 — 운영 이미지는 캐시 없음(no-store)이라 같은 파일 이름 그대로) — 클래스 새 칸 **`teachPhoto`** (`vod.js teachPh(p)`: teachPhoto → 없으면 강사 사진 · 처음엔 두잉고 강사는 늘 브랜드 사진이었고 2026-12-09 부터 두잉고 강사도 teachPhoto 가 먼저 · 스토어 전용 이름 강사는 늘 스토어 사진). 강사진(예전 = React `teacherList`) · 두잉고 소개 카드(`home.js vodCard`) · 마스터 강사 목록 · 두잉고 카드 순서 줄이 써요. ② 썸네일 · 상세 · 강사 소개 · 공유 그림 = 흑백 앉은 사진을 컬러로 **`assets/home/live-hero.webp`** (AI 컬러 사진을 원본에 정확히 맞춰(SIFT + RANSAC) 색만 가져오고 밝기는 원본 그대로 → 얼굴 · 표정이 바뀌지 않게 · 배경 지움 · 머리 폭 40%로 손 · 시계까지) — `creatorPhoto`. ③ 두잉고 소개 강사 카드 순서(`meta.vod.dgOrder`): 이 강사를 문대표 바로 오른쪽. 일회성 **`2026-12-03-live-photos`** (`oneoff.js livePhotos` · 오픈 예정 작업 바로 뒤): 처음 사진(live-profile.webp)일 때만 creatorPhoto → live-hero · teachPhoto 가 비어 있을 때만 live-teach · dgOrder 에서 강사 키(ext:크리에이터 이름 — 이름은 저장소에 없고 스토어 데이터에서)를 문대표 바로 뒤로(저장 순서가 없으면 [문대표, 강사]). 처음 데이터(`livecls.js`)도 같은 두 사진. 마스터 › VOD 클래스 관리 › 클래스 편집에 **‘강사진 · 두잉고 카드 사진’** 올리기 · 지우기 칸(예전 = React `VdEditor.jsx` · 비우면 위 강사 사진을 같이 써요). 시험: vod-test 952(12-3번 새 2개) · e2e store 27 · react 47(Next 빌드) · 시험 DB 를 운영과 같은 상태(v15 처음 사진 · 판매 중)로 만들어 진짜 실행기 → 오픈 예정 → 사진 · 순서 · 스토어(예전 · React) 강사진 = live-teach · 카드 · 상세 = live-hero · 두잉고 소개 문대표 → 새 강사 → 시바쌤 → 갓농부.
- **스토어 강사진 카드 사진을 두잉고 소개 카드와 같게 (2026-12-03 대표님 요청 ‘두잉고는 크고 두고클래스는 작아 보여요 — 똑같이’ · 모든 강사)**: 두잉고 카드(`home.css .hm-tc-photo`)는 회색 칸이 위에서 14% 아래부터 · 사진은 아래에 붙여 칸 높이의 106%(4% 내림) → 머리가 칸 위로 나오고 허리까지. 스토어 강사진(`vod.css .vd-tc-ph` · 홈 강사진 줄 · 강사진 페이지 · 예전 = React 같은 칸)도 같게: `::before` 회색 칸(top 14% · 둥글게 16px) · 사진 `bottom: 0; height: 106%; translate: 0 4%` · 칸 밖은 `clip-path: inset(-12% 0 0 0 round 0 0 16px 16px)`(아래 · 양옆은 자르고 위로 12%까지 나와도 됨) · 색 도형 · 클래스 수 표 · 빨간 줄 · 나타나기 움직임(8% → 4%)은 그대로. 시험 서버에서 PC 사진 높이 378px(칸 356) = 두잉고 374px(칸 353) · 휴대폰 · 강사진 페이지 화면 확인 · vod-test 952.
- 책 링크(교보 스마트스토어)는 이 작업 환경에서 열리지 않아 상세 문구는 라이브 커머스 입문 일반 내용으로 썼어요 — 책 소개 · 목차 · 강사 이력을 주시면 그대로 맞춰 고쳐요.
- 시험: vod-test 946개(12번 새: 실행기 모양 호출 · 이름 없으면 안 돎 · 클래스 칸 · 가격 · 코칭권(계정 전엔 안 팔림) · 순서 · 가격표 · 두 번째 · 사진) · e2e store · react 27 통과 · 시험 서버(React · PC · 휴대폰)에 작업을 돌려 강사진 ‘문대표 → (새 강사) → 가상 강사(choi) → 갓농부 → 시바쌤 → 부알남’ · 새로 올라온 v15 맨 앞 · 상세 · 결제(690,000 / 990,000 · VOD 라 가상계좌 없음) 확인.

## 결제수단을 상품 종류별로 — VOD 강의는 가상계좌 빼기 (2026-12-01 · 대표님 요청)

- 배경: 토스페이먼츠 안내 — 가상계좌는 서비스(수강) 기간이 6개월을 넘는 상품에는 줄 수 없어요(수강 기간 조정 또는 결제수단에서 가상계좌 삭제). 대표님: "종이책 · 전자책은 가상계좌 그대로, VOD는 가상계좌 빼고, 마스터에서 개별로 세팅".
- **마스터 › VOD 전시 · 쿠폰 · 설정 › ‘결제수단 · 상품 종류별’ 표**(예전 `admin.js vdPayCard` = React `MasterStore.jsx` 같은 HTML · 저장 `vda-paym-form` → `saveVodPayM`): 줄 = VOD 강의(수강권 · 코칭권 · TEA TIME) · 전자책 · 종이책 · LIVE · 오프라인, 칸 = 퀵계좌이체 · 토스페이 · 네이버페이 · 카카오페이 · 카드/간편결제 · 가상계좌. 체크한 수단만 그 종류 상품의 결제 화면에 보여요. 칸 이름 아래 ‘열림’(서버 TOSS_METHODS 에 있음) · ‘토스 미개통’(체크해 둬도 토스 승인 뒤 TOSS_METHODS 에 넣어야 열려요), 오른쪽 ‘지금 결제 화면’ 미리보기. 지금 열린 수단을 한 종류에서 모두 끄면 저장을 막아요. 서버 설정을 받기 전엔 ‘불러오는 중’(받으면 다시 그림). 환불 · 취소 관리 › 결제(PG) 연결 안내에도 이 표로 가는 링크.
- **기본값**(`shared/price.js PAY_OFF_DEF` — 마스터가 저장하기 전): ~~VOD 강의만 가상계좌 끔~~ → ~~2026-12-03 종이책만~~ → **2026-12-03(같은 날) 가상계좌는 전자책 · 종이책만 고정** (아래). 저장 값 `meta.vod.settings.payOff = { vod: ["vbank"], ebook: [], … }`(끈 수단 목록).
- **가상계좌는 종이책만 (2026-12-03 대표님 요청)**: 토스 가상계좌 심사가 VOD · 웨비나(LIVE) · 무료 강의 같은 강의 판매에는 나오지 않아요 → 기본값 `PAY_OFF_DEF = { vod: ["vbank"], ebook: ["vbank"], book: [], live: ["vbank"], offline: ["vbank"] }` (VOD · 전자책 · LIVE · 오프라인 가상계좌 끔 · 종이책만 받음). 일회성 **`2026-12-03-vbank-book-only`** (`oneoff.js vbankBookOnly`): 마스터가 결제수단을 저장해 둔 경우(스토어 데이터 `meta.vod.settings.payOff` · 결제 가격표 `vcat.settings.payOff`)에도 같게 — 다른 수단 설정은 그대로 · 저장이 없으면 안 건드림(기본값이 이미 종이책만). 마스터 결제수단 표 안내 문구도 바꿈. **운영에서 종이책 가상계좌가 실제로 보이려면**: Vercel `TOSS_METHODS` 에 `vbank` 가 있어야 해요(2026-12-03 운영 빌드 기록: transfer, toss, card) + 토스 개발자센터 웹훅 `https://www.doogoclass.com/api/vod-pay?hook=toss` 에 `DEPOSIT_CALLBACK`(입금 자동 확인). 시험: vod-test 953(기본값 · 일회성 작업) · e2e pay 16 · 시험 서버(가상계좌 열린 상태) 결제 화면: VOD v8 = 퀵계좌이체 · 토스페이 · 네이버페이 · 카카오페이 · 카드(가상계좌 없음) · 종이책 b1 = 토스페이 · 네이버페이 · 카카오페이 · 카드 · 가상계좌 (예전 = React).
- **가상계좌는 전자책 · 종이책만 고정 (2026-12-03 같은 날 대표님 요청 — "전자책하고 종이책은 무조건 가상계좌 · 다른 상품은 하지 말아 줘")**: `shared/price.js VBANK_ON = { ebook: 1, book: 1 }` — `payOffSet` 이 마스터 저장값과 상관없이 가상계좌를 전자책 · 종이책은 늘 켜고 VOD · LIVE · 오프라인은 늘 꺼요(다른 수단은 지금처럼 마스터 설정). 기본값 `PAY_OFF_DEF = { vod: ["vbank"], ebook: [], book: [], live: ["vbank"], offline: ["vbank"] }`. 마스터 결제수단 표: 가상계좌 칸 잠김(`disabled` · 흐리게 · 칸 이름 아래 ‘전자책 · 종이책 고정’ · 안내 문구) · 저장(`saveVodPayM`)도 가상계좌는 고정값으로. 서버 결제 준비(`quote().off` → 409)도 같은 함수라 VOD 가상계좌는 저장값이 켜 둬도 거절. 일회성 `2026-12-03-vbank-book-only` 도 전자책 · 종이책 켜기로 맞춤(운영에서는 이미 ‘저장된 설정 없음’으로 끝남 · 지금은 VBANK_ON 이 고정이라 정리용). **운영에서 실제로 보이려면** 위와 같이 Vercel `TOSS_METHODS` 에 `vbank` + 토스 웹훅 `DEPOSIT_CALLBACK`. 시험: vod-test 954(공용 규칙 고정 · 저장값이 VOD 가상계좌를 켜도 서버 409 · 가상계좌 결제 · 입금 · 취소 · 환불 흐름은 전자책 v10 으로) · e2e pay 16(마스터 표 가상계좌 칸 잠김 · 전자책 · 종이책 켜짐 · VOD 결제 화면엔 없음 · 가상계좌 결제는 종이책으로 — 배송지 적고).
- **같은 규칙 한 곳**(`shared/price.js payOff(p)` — 화면 · 서버): 결제 화면(`vod.js payOpts(p)` · React 결제 화면도 이 함수)이 끈 수단을 빼고(‘준비 중’ 네이버페이 · 카카오페이도 끄면 안 보임), 서버 결제 준비(`api/vod-pay.js prepare` · `quote().off`)가 같은 규칙으로 409 ‘이 상품은 가상계좌로 결제할 수 없어요’. 서버 가격표(vcat)가 설정 `payOff` 를 받아요(마스터 저장 1.5초 뒤 자동 · 그 김에 빠져 있던 재수강 할인 설정 `rebuy` 도 같이 받게 고침 — 마스터가 재수강 %를 바꿔도 서버가 기본 40%로 계산하던 어긋남).
- 운영 참고(2026-12-03 그때): 운영 TOSS_METHODS 는 transfer,toss,card 라 가상계좌는 아직 어느 상품에도 안 보였어요(→ 그 뒤 vbank 를 더해 2026-12-14 운영 `/api/vod-config` = transfer,toss,card,vbank). 토스 가상계좌 체크리스트 승인 뒤 TOSS_METHODS 에 vbank 를 더하면 전자책 · 종이책에만 열려요(VOD 는 표에서 켜지 않는 한 계속 빠짐). 결제창형 키(gck · 토스 창에서 고르기)는 이 표가 적용되지 않아요.
- 시험: vod-test 943개(11번 새 + 가상계좌 시험: 기본 VOD 가상계좌 409 · 공용 규칙 · 마스터 설정으로 다시 켜면 받음) · e2e pay 16(VOD 결제 화면에 가상계좌 없음 · 종이책엔 있음 · 서버 409 → 마스터 표에서 켜고 저장 → VOD 에 생김 → 가상계좌 결제창 값) · store · react 27 통과 · 시험 서버(예전 화면 · React): 표 모양 · 저장 · 모두 끄기 막힘 · 다시 끄면 서버도 409.

## 두잉고 영상 칸: 유튜브 · 비메오 말고 네이버 카페 등 바깥 링크도 (2026-12-01 · 대표님 요청)

- 요청: "유튜브랑 비메오만 설정하게 되어 있는데, 네이버 카페에 영상을 올려 둔 강의들이 있어서 다른 URL도 편하게".
- **강사센터** (강의 · 정규교육 다시보기 · 응원 영상 · 자료실 영상 · 추가 메뉴 페이지 — 영상 칸 모두): 이름 ‘영상 주소 (유튜브 · 비메오 · 네이버 카페 등 링크)’ · 안내 ‘유튜브 · 비메오는 바로 재생 · 다른 주소는 수강생 화면에 ‘네이버 카페에서 영상 보기’ 같은 버튼(새 창)’ · 예시 주소에 cafe.naver.com · 길이(분) 안내 ‘다른 링크는 직접 적어 주세요’(길이 자동 채우기는 유튜브 · 비메오만). 잘못된 주소는 ‘http(s)로 시작하는 주소를 붙여 넣어 주세요’. 목록에는 ‘영상 연결됨’.
- **저장 값**(`db.js vidVal` · 칸 이름은 예전 그대로 youtubeId): 유튜브 → 11자리 ID · 비메오 → https://vimeo.com/숫자[/해시] · **그 밖의 http(s) 주소 → 주소 그대로**(앞의 https:// 를 빼고 붙여도 붙여 줘요 · `extUrl`). 막는 주소: javascript: 등 http(s) 가 아닌 것 · 띄어쓰기 · 따옴표 · 꺾쇠 · 계정@ 이 든 주소 · 점 없는 호스트. 다른 사이트 주소에 `v=…` 가 있어도 유튜브로 보지 않게 `youtubeId` 는 유튜브 주소만 읽어요.
- **수강생 화면**(예전 `app.js video` = React `ui/dg/bits.jsx Video` — 강의 · 다시보기 · 응원 영상 · 자료실 · 추가 메뉴): 비메오 카드와 같은 모양(대표 그림 없이 제목 · 재생 표시 · 길이) → **카드를 누르면 그 사이트가 새 창**으로 열려요. 아래쪽 알약 ‘네이버 카페에서 영상 보기 ↗’ (사이트 이름: 네이버 카페 · 네이버 블로그 · 네이버TV · 네이버(naver.me 짧은 주소) · 구글 드라이브 · 인스타그램 · 카카오 · 그 밖엔 주소 이름 — `extSite`) + 한 줄 안내 ‘영상은 ○○에서 새 창으로 열려요. 로그인 · 가입이 필요하면 ○○ 안내에 따라 주세요.’ 시청 완료는 지금처럼 ‘시청 완료로 표시’ 버튼으로.
- 잠긴 주차 · 시청 기간 끝난 다시보기는 지금처럼 서버가 영상 칸(바깥 주소 포함)을 보내지 않아요.
- **운영 배포 main 7bbd9ee (2026-12-01 · 대표님 승인)**: 빌드 READY · 운영 파일(db.js extUrl · app.js · styles.css vp-link · admin.js 영상 칸 안내) 반영 · 운영 화면(강사센터 로그인 · 두잉고 첫 화면 · 스토어 홈 · 읽기만) 화면 오류 없음 · 서버 오류 0. React 화면 비교 e2e(reactdg 38 · reactct 14) · classroom 16 · center 16 통과.
- 시험: vod-test 940개(10번 새: 저장 값 · 막는 주소 · 사이트 이름 · 화면 · 강사센터 문구) · 시험 서버(예전 화면 · React 둘 다 · PC · 휴대폰): 강사센터 강의 수정 → javascript: 주소 거절 안내 → naver.me 주소 저장 ‘강의를 저장했어요’ · 목록 ‘영상 연결됨’ → 수강생 강의 화면 ‘네이버에서 영상 보기’ 카드 → 누르면 새 창(그 주소) · 화면 오류 없음.

## 카드 썸네일 강사 사진이 위 끝을 넘던 문제 고침 (2026-12-01 · 대표님 제보)

- 증상: 홈 BEST 등 VOD 카드 썸네일에서 강사 사진이 커져 머리가 썸네일 위 끝에 닿거나 넘음 ("키가 썸네일 위까지 닿으면 안 되는데").
- 원인: 11/30 첫 화면 배너 3D 꾸밈에서 만든 `.vd-art img { height: auto … }` · `.vd-art { pointer-events: none }` 규칙이 **카드 썸네일 그림(같은 `.vd-art` 이름)** 에도 걸려, 카드 강사 사진 높이 96% 가 auto(= 썸네일의 약 111%)로 덮였어요(그림자 · 회전 값도 같이 걸림 · LIVE 카드 · 책 표지 · 올린 썸네일 사진도 영향).
- 고침: 그 세 규칙을 `.vd-slide .vd-art …` 로 — 첫 화면 배너 안에서만 걸리게. 카드 사진은 원래대로 높이 96%(썸네일 위 끝에서 머리까지 약 9% 여백). 첫 화면 배너 3D 모양은 그대로. vod-test 가 다시 생기지 않게 검사.
- **운영 배포 main ae63622 (2026-12-01 · 대표님 승인)**: 빌드 READY · 운영 홈 카드 10개(PC · 휴대폰) 사진 상자 위 4%(+ 사진 속 여백 = 머리 위 약 9%) · 첫 화면 배너 3D 그림 그대로 · 화면 오류 없음 · 서버 오류 0.

## 종이책 카드 검정 · 갓농부 전자책 판매 중지 · AI 굿즈 배너 연한 분홍 (2026-12-01 · 대표님 요청)

- **문대표 종이책 카드 썸네일** ("황색이 별로 · 블랙이나 흰색 배경"): 스토어 카드(홈 전자책 줄 · 목록 · 검색 · 마이페이지)의 종이책 그림 바탕을 황색 종이 → **검정 + 은은한 금빛**(책 쪽 금빛 번짐 · 옅은 점 무늬)으로. 제목 흰색 · 둘째 줄 금색 · BOOK 라벨 금색 칩 · 표지 그림자 진하게 — 상세 맨 위 배너(이미 검정 + 금색)와 같은 톤이라 표지의 흰 윗면이 또렷해요. 종이책(`.vd-art-bk`)만 바뀌고 전자책 카드는 그대로. 공유 그림(`/og/vod/b1`)은 상세 배너와 같아서 그대로.
- **갓농부 전자책 『농산물 상세페이지 문장 템플릿 100』(v11) 판매 중지 · 숨김**: 일회성 작업 `2026-12-01-farmer-ebook-off`(`oneoff.js farmerEbookOff`) — 스토어 판매 상태 hidden(마스터 › VOD 클래스 관리 › 판매 상태 ‘숨김’과 같음) + 결제 가격표(vcat)도 hidden 이라 서버가 결제를 안 받아요. 홈 · 목록 · 검색 · 강사 페이지에서 빠지고 상세 주소는 ‘판매 중인 클래스가 아니에요’. **지우지 않음** — 이미 산 회원은 마이페이지 › 전자책에서 그대로 내려받아요. 갓농부 전자책일 때만 · 이미 숨김이면 그대로. 처음 데이터(`vod.js seedNew`)도 v11 숨김. 되돌리기: 마스터에서 판매 상태를 ‘판매 중’으로.
- **첫 화면 배너 ‘AI 굿즈’** ("살짝 더 연한 분홍 · 흰 글씨가 잘 안 보여 · 더 고퀄로"): 3D 꾸밈 `art-goods` 배너를 **파스텔 분홍**(배너 색 --a/--b 를 흰색에 옅게 섞음 · 사진 뒤 흰 빛) + **짙은 자주 검정 글씨**로. 사진 뒤 둥근 무대(분홍 원 + 흰 테두리) · 이름표는 진한 분홍 칩 · 아래 한 줄은 흰 알약 버튼 · 3D 그림 · 사진 그림자도 분홍빛. CSS 만(`vod.css .vd-slide.art-goods`) — 운영 데이터는 그대로이고 예전 화면 · React 모두 같은 모양. 마스터에서 배너 색을 바꾸면 그 색의 연한 버전으로 따라가요.
- **운영 배포 main 79ec8d6 (2026-12-01 · 대표님 승인)**: 빌드 READY · 일회성 farmer-ebook-off 완료(store on → hidden · 가격표 결제 막음) · 운영 화면(PC · 휴대폰 · 읽기만): AI 굿즈 배너 연한 분홍 + 짙은 제목 글씨 · 종이책 카드 검정 · 홈에 v11 링크 0 · /vod/p/v11 = 판매 중 아님 · 화면 오류 없음 · 서버 오류 0.
- 시험: vod-test 937개(9번 새: 작업이 v11 만 숨김 · 가격표 막기 · 두 번째 실행 그대로 · 다른 강사 전자책 그대로 · 처음 데이터 · 종이책 카드 CSS · AI 굿즈 배너 CSS) · 시험 서버 화면(PC · 휴대폰): 종이책 카드 검정 · AI 굿즈 배너 연한 분홍 + 짙은 글씨 · v11 상세 = 판매 중 아님 · 홈 전자책 줄에서 빠짐.

## 클래스 공유 사진 · 상세 공유하기 · 오늘 하루 전체 애니메이션 끄기 (2026-12-01 · 대표님 요청)

- **카카오톡 미리보기 = 상세 첫 화면 배너** ("seo 이미지를 상세페이지 썸네일이 나갈 수 있게"): 예전엔 /vod/p/<클래스> 를 보내면 사이트 공통 사진(og-doogoclass.jpg)이 나갔어요.
  - 이제 서버가 클래스마다 **상세 첫 화면 배너와 같은 그림(1200×630 PNG)** 을 그려요: `/og/vod/<클래스>?v=<판>` (`app/og/vod/[id]/route.js` → `nextlib/og-vod.js` · 무엇을 그릴지는 `class/api/_lib/ogvod.js view` — 화면 `vod.js bannerArt` 와 같은 규칙: 바탕 · 포인트 색 · 라벨(VOD클래스 · 6개월 · 12개월 수강권 / 종이책 · 배송비 / LIVE 날짜) · 강조 띠 · 큰 제목(마지막 줄 포인트 색 · 긴 줄은 글자를 줄여요) · 한 줄 소개 + 강사 · 강사 누끼 사진(포인트 색 원 위) · 종이책은 표지).
  - 미리보기 정보(`pagemeta.js vodDetail · vodImage`): 마스터가 올린 배너 그림(banner) · 썸네일 사진(thumb)이 JPG · PNG 면 그 사진, 아니면 공유 그림 — og:image · twitter:image · 상품 구조화 데이터 그림 · og:image:type png · 1200 × 630. 예전 화면 · React 화면 모두 같은 규칙(React 틀도 pagemeta.render 를 써요).
  - 판(v): 그림에 들어가는 값(제목 · 강조 띠 · 사진 · 색 …)이 바뀌면 주소가 바뀌어서 카카오톡이 새 그림을 가져가요(`ogvod.js ver` · 모양을 바꾸면 `OG_V` 를 올려요). 주소가 지금 판이면 오래 저장(브라우저 1일 · CDN 30일), 예전 판이면 짧게.
  - 글꼴: Pretendard 원본 WOFF 3개(`nextlib/og-fonts` · SIL OFL — `OFL.txt` · 이름 보호 글꼴이라 줄이지 않고 원본 그대로). 사진은 webp 를 그대로 못 그려서 sharp 로 PNG 로 바꿔 넣어요(강사 누끼 · 표지 파일은 빌드에 같이 · 그 밖의 사진은 사이트 주소로 받아요 — 이 사이트 파일만). 보여 줄 클래스가 아니거나 그리다 오류가 나면 기본 공유 사진으로 넘겨요(302).
  - **카카오톡이 예전 사진을 기억하는 경우**: 카카오톡은 같은 주소의 미리보기를 한동안 저장해요. 배포 뒤 이미 보낸 적 있는 주소가 예전 사진이면 카카오 개발자 ‘공유 디버거’에서 그 주소 캐시를 지우면 새 그림이 나와요.
- **상세 공유하기** (탈잉은 찜 옆 공유 아이콘 = 주소 복사만): 뱃지 줄(NEW · 온라인 …) 맨 오른쪽 둥근 공유 버튼 + 가격 카드 아래 ‘공유하기’ → 창: **카카오톡** · **링크 복사** · 주소 칸(복사). 카카오톡은 마스터 › 분석 · 마케팅 도구에 카카오 JavaScript 키가 있으면 카카오톡 공유 창(sendScrap — 위 공유 그림 카드), 키가 없으면 휴대폰은 기기 공유 창(카카오톡 고르기) · PC 는 주소 복사 + ‘카카오톡에 붙여 넣어 주세요’. 주소는 늘 `/vod/p/<클래스>`. `vod.js pcTag · shareBody · shareKakao · shareCopy` · React `ProductPage.jsx PcTag · ShareModal` · 아이콘 `icons.js share`.
- **눈 내리기 OFF → ‘오늘 하루 전체 애니메이션 끄기’** (대표님 "아이콘이 계속 따라다니는 게 안 좋아"): OFF 를 누르면 단추 위 말풍선(8초 · ✕). 누르면 오늘(한국 날짜) 하루 눈 · 단추 · 말풍선이 아예 안 붙고(localStorage `dc-anim-off` = 오늘 날짜) `html.dc-calm` — 화면 안 꾸밈 움직임(둥둥 · 반짝 · 맥박)은 한 번만, 흐르는 줄(칩 · 무료강의 띠 · 소개 띠)은 멈춰요. 다음 날 단추가 다시 보여요(눈은 2026-12-10부터 처음 OFF). 두고클래스 · 두잉고 소개 화면 같이(`vod.js snow calmShow · calmAll` · `vod.css .xm-calm · .dc-calm`).
- **화면 전체가 안 뜨는 실수 막기**: 맨 앞 `window.VOD = {…}` 내보내기에 넣은 이름이 그 아래에서 const 로 만들어지면 vod.js 가 멈춰요(이번 작업 중 shareCopy 로 시험 서버에서 실제로 났고 고침 · 운영엔 나가지 않음) → vod-test 가 그런 이름이 있는지 검사해요.
- **운영 배포 main ad2c130 (2026-12-01 · 대표님 승인)**: 빌드 READY · /vod/p/v4 og:image = `/og/vod/v4?v=4cc7ef65c1` (png 1200×630) · /og/vod/v4 · v14 · b1 = 200 PNG(약 3~5초 · 그다음은 CDN) · 없는 클래스 = 기본 사진 302 · 운영 화면(PC · 휴대폰) 오류 없음 · 공유 버튼 · 공유 창 · 눈 단추 있음 · 서버 오류 0.
- 시험: vod-test 933개(공유 그림 값 · 판 · 사이트 파일만 · 미리보기 태그 · 글꼴 · 공유 창 · 하루 끄기 · 내보내기 검사) · 시험 서버(Next)에서 /og/vod/v4 = PNG 1200×630 · 없는 클래스 = 기본 사진 302 · 공유 창(React · 예전 화면 · PC · 휴대폰: 카카오톡 · 링크 복사 · 클립보드 주소) · 하루 끄기(단추 · 눈 사라짐 · 새로 고침해도 그대로).

## 문대표 1:1 상담 — 두바디자인 · 패키지 로고 제작 (2026-11-30 · 대표님 요청)

- 수강생 화면 `#/channels`(1:1 상담) 순서: **STEP 1 두고바이오**(제조 상담) → **STEP 2 두바디자인 · 패키지 로고 제작**(새 카드) → **STEP 3 제조 입금 후 · 개별 카톡방** → 두고푸드 → ACI EXPRESS. PC 는 두 칸씩이라 1줄 두고바이오 · 두바디자인, 2줄 개별 카톡방 · 두고푸드, 3줄 ACI EXPRESS.
- 두바디자인 카드: 머리말 ‘STEP 2 · 디자인 제작’ · 분홍(#e1306c) 팔레트 아이콘 · 본문 ‘로고 · 패키지 · 상세페이지 제작을 수강생 특가로 진행해요. 뉴질랜드 두바디자인에 직접 맡기시면 패키지 제작을 특가로 받아보세요.’ · 카카오톡 채널 버튼 ‘두바디자인 상담하기’ → `https://pf.kakao.com/_xjxbuxeX`.
- 운영 데이터는 일회성 작업 `2026-11-30-moon-design-channel`(`api/_lib/oneoff.js moonDesignChannel`): 두고바이오 바로 다음에 넣고 개별 카톡방 머리말 ‘STEP 2 · 제조 입금 후’ → ‘STEP 3 · 제조 입금 후’. 같은 id · 같은 링크 카드가 이미 있거나 강사가 머리말을 고쳤으면 그대로. 처음 데이터(`data.js`)도 같은 순서 · 같은 카드. 강사센터 › 1:1 소통채널 아이콘 고르기에 ‘팔레트 (디자인)’ 추가(`db.js CHANNEL_ICONS` — 고쳐 저장해도 아이콘 그대로).
- 테스트: `node scripts/vod-test.js` 91) (891개 통과) · e2e classroom · center · routes 82개 · reactdg 38개. reactdg 의 학습 노트 · 주차별 강의 복사 확인은 ‘이번 주’ 주차만 펼쳐 보여 줘서 날짜가 지나면(11/30 · 이번 주 2주차) 멈추던 테스트 → 펼쳐진 주차 칸 · 복사한 주차(`#/curriculum?w=`)를 보도록 고침(화면 코드는 그대로).
- **운영 배포 (2026-11-30 · main `4922b5e` · 대표님 ‘준비되면 최종 배포까지’)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 일회성 `2026-11-30-moon-design-channel` 완료(두바디자인 더함 2번째 · 개별 카톡방 STEP 3) · 진도 사건 기록 없음 · 배포 뒤 서버 오류 0.

## 1:1 요청 목록 — 5개씩 페이지 나누기 (2026-11-26 · 대표님 요청)

- 수강생 화면 `#/qna/requests` 목록이 길어지면 한없이 내려가야 해서 **한 페이지 5개** · 아래에 **‹ 1 2 3 4 ›** 번호 줄(지금 페이지는 테마 색 동그라미 · 한 페이지뿐이면 번호 줄 없음). 7페이지 넘으면 `1 … 4 5 6 … 20` 처럼 줄여요. 번호는 예전처럼 전체 순서(번호 칸) · ‘총 N건’도 전체 수.
- 페이지를 넘겨도 화면 위치는 그대로(번호 줄이 손가락 아래 그대로 · 주차 칩과 같은 방식). 요청 상세에 들어갔다 뒤로 오면 보던 페이지 그대로, 다른 메뉴에 갔다 오면 1페이지 · 새 요청을 남기면 1페이지(새 글이 맨 위).
- 휴대폰은 번호 줄 아래 여백(96px) — 맨 아래까지 내리면 오른쪽 아래 AI 조교 버튼에 › 가 가리지 않아요 · 380px 이하는 버튼을 조금 작게(9칸도 한 줄).
- 코드: `app.js` `reqPaging` · `reqPager` · `reqPage`(목록 · 상세 사이에만 기억 — `reqPageKeep`를 `render` · `prep`에서) · 클릭 `req-page` = React `ui/dg/Board.jsx` `ReqPager`(같은 모양 · `DGA.reqPaging` · `DGA.reqPage`) · CSS `.req-pages` `.rp-btn` `.rp-gap`. VOD 1:1 코칭 질문 목록도 같은 화면이라 같이 나눠요.
- 테스트: e2e `center` 1-3d(요청 6개 → 1페이지 5줄 · 2페이지 1줄 · 상세 → 뒤로 = 2페이지 · 다른 메뉴 → 1페이지 · 예전 화면 = React) · `reactdg`(같은 모양).
- **운영 배포 (2026-11-26 · main `56a5d20`)**: Vercel 빌드 정상(READY) · 새 일회성 작업 없음(코드 · 화면만) · 운영 `styles.css`(.req-pages · .rp-btn · .rp-gap · 휴대폰 여백 96px) · `app.js`(reqPaging · reqPager · reqPageKeep · req-page) 새 코드 확인 · 배포 뒤 서버 오류 0.

## 1:1 요청 목록 — 휴대폰에서도 작성자 칸 (2026-11-26 · 대표님 요청)

- 수강생 화면 `#/qna/requests` 목록은 PC 에서만 ‘작성자’ 칸이 보이고 휴대폰(폭 720px 이하)에서는 숨겨져 있었어요 → 휴대폰도 **상태 · 제목 · 작성자 · 작성일** (번호 · 답변 수만 숨김).
- 작성자: 내 글은 내 이름, 다른 수강생 글은 예전처럼 **성 + OO** (예: 최OO · `DB.maskName`) — 제목 · 내용은 그대로 ‘(비공개)’ · 작성자와 강사님만 열 수 있어요.
- 칸 간격: 휴대폰에서 상태 · 작성자 · 작성일 칸은 글자 폭만큼(`width: 1%` · 줄바꿈 없음), 남는 폭은 제목 칸 · 칸 안쪽 여백 8px(양 끝 14px). 폭 480px 이하에서는 작성일을 **월-일**(11-26)만 — 연도는 `<span class="dt-y">` 로 감싸 숨겨요(PC 는 2026-11-26 그대로). 예전 화면 `app.js pageRequests` `reqDate` = React `ui/dg/Board.jsx` 같은 모양.
- 휴대폰 카드 안쪽 여백(`home.css .app .card` 18px 16px)은 이 표에서만 8px 0 — 표가 카드 폭을 다 쓰고 칸 안쪽 여백이 대신해요(360px 휴대폰에서도 ‘(비공개) RE’ 한 줄). 머리줄 ‘작성자’ · ‘작성일’ 글씨도 다른 머리줄과 같은 회색 12px 로 맞췄어요.
- 테스트: e2e `center` 1-3c(휴대폰 390px — 칸 4개 · 내 글 작성자 = 내 이름 · 작성일 월-일 · 가로로 안 넘침 · 예전 화면 = React) · `reactdg`(같은 모양).
- **운영 배포 (2026-11-26 · main `311d1f1` · 검수자 표시 · 진도 재발 방지 점검과 같이)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음 · 결제 대조 2건 맞음) · 새 일회성 작업 없음 · 빌드 기록 새 줄 ‘진도 지키기 사건 기록 (최근 7일): 없음’(진도 저장 보관함 배포 뒤 되살린 제출 · 막은 삭제 없음) · 운영 `styles.css`(dt-y · req-card · mcard-rv · rv-fbn) · `app.js`(reqDate · reviewerName · reviewLine · ‘피드백을 남겨 주셨어요’) 새 코드 확인 · 배포 뒤 서버 오류 0.

## 과제 검수: 수강생에게 누가 · 언제 검수했는지 (2026-11-26 · 대표님 요청)

- 과제 화면(`#/missions/<주차>/<과제>`): ‘강사님이 승인했어요’ 대신 **‘김OO 코치님이 승인했어요’ / ‘문대표님이 승인했어요’** · 그 아래 **‘11/25 15:08 · 검수 완료 · 통과’** · 피드백이 있으면 **‘김OO 코치님 피드백’** 제목과 내용. 보완 요청도 ‘누가 보완을 요청했어요’ · 검수 시각.
- 과제 목록 카드(주차 과제): ‘체크 완료’ 아래 **‘11/25 김OO 코치님 검수 완료 · 통과’**(보완이면 ‘보완 요청’) + 피드백을 남겼으면 **‘피드백을 남겨 주셨어요’**.
- 누가: 강사센터가 검수할 때 남기는 `review.by` · `role`(admin.js `actor`) — 강사는 수강생 화면에 보이는 이름(`displayName`, 예: 문대표님) · 코치는 ‘이름 코치님’ · 마스터 · 운영팀은 ‘두잉고 운영팀’ · 예전 기록(이름이 없던 때)은 강사로 봐요 (`app.js reviewerName` · `reviewLine` · React `ui/dg/Learn.jsx` `ResultBox` · `ReviewLine` — 예전 화면 = React 같은 모양).
- 테스트: e2e `classroom`(승인 뒤 과제 화면 · 카드 문구) · `reactdg`.

## 진도 재발 방지 점검 (2026-11-26 · 두 번째 뒤)

- 수강생 화면 저장 알림(`main.js onRemote`): 과제 · 진도가 서버에 닿지 못하면 **‘과제 · 진도가 아직 저장되지 않았어요. 인터넷이 연결되면 자동으로 저장돼요.’** 를 저장될 때까지 띄워 두고(사라지지 않음), 저장되면 ‘과제 · 진도가 저장됐어요.’ · 보관함에서 다시 저장되면 ‘지난번에 저장하지 못한 과제 · 진도를 이제 저장했어요.’
- 과제 · 주차 지우기(강사센터 커리큘럼 · `deleteItem`): 이미 낸 수강생이 있으면 **‘수강생 N명이 이 과제를 이미 냈어요’** 경고 — 지우고 새로 만들면 과제 id 가 바뀌어 낸 과제가 ‘미제출’로 보여요(내용만 바꿀 거면 고치기).
- 첨부 합계 한도(`app.js addFiles`): 한 번에 서버로 보내는 크기 한도(약 4.5MB)를 넘지 않게 PDF 첨부 합계 약 2MB까지 — 넘으면 이름만(저장이 계속 실패하던 길 막기).
- 배포 때마다 빌드 기록에 **진도 지키기 사건 기록(최근 7일)** 요약 · 최근 20개(`scripts/db-build.js` — 진행 기록 지키기 · 보관함 다시 저장 · 체험 처음으로 · 체험 표시 풀기 · 수강생 삭제 · 백업 되돌리기).
- 점검한 길과 지금 상태: ① 화면 저장이 제출을 빼는 것 — 서버가 막음(11/25) ② 코치 화면 지우기 — 막음(11/25) · 수강생 삭제도 진행 기록은 남김(11/26) ③ 서버에 못 닿은 저장 — 보관함 · 숨길 때 바로 저장 · 알림(11/26) ④ 체험 표시 잘못 — 12시간 넘게 걸친 제출이면 지우지 않음(11/26) ⑤ 백업 되돌리기 · 불러오기 — 진도는 합침(11/26) ⑥ 과제 지우고 새로 만들기 — 경고 ⑦ 큰 첨부 — 한도 ⑧ 같은 이름 · 뒷자리 계정 — 신청 · 저장 때 막고 있음(점검: 탈퇴한 두 계정뿐).

## 수강생 진도가 또 줄어든 일 — 어제 8개 → 오늘 4개 (2026-11-26 · 3기 수강생 한 분)

- **알려 온 것**: 3기 수강생 한 분이 1주차 과제 10개 중 8개를 냈는데 오늘 로그인하니 4개만 완료로 보여 다시 내는 중 (11/26 19:17 ⑩ 1주차 수강 후기 ‘1번째 제출’).
- **확인한 것**
  - 서버 저장(`api/sync.js`)은 11/25 뒤로 과제 제출을 빼는 저장을 받지 않아요(`guardProg` — 빠진 제출은 되돌려 넣음 · 통째 비우기는 합침). 그래서 화면 저장으로는 제출이 줄 수 없어요.
  - **Vercel 런타임 로그가 MCP 로 아예 조회되지 않아요** (이 프로젝트는 어떤 기간 · 배포 · 묶음으로 봐도 0건) — 11/25 · 11/26 아침 점검의 ‘막은 저장 0건’은 근거가 못 돼요. 그래서 이번부터 **서버 사건 기록을 DB(`oplog` 표 · id `ev:…` · 30일)**에 남기고, 배포 때 점검 작업이 빌드 기록에 보여 줘요(`store.logEvent` · `listEvents`).
  - 화면 저장 밖에서 진행 기록을 바꾸는 길: ① 체험 계정 처음으로(`_lib/demoreset.js` — 로그인 · 로그아웃마다 · 수강생 기록에 `demo: true`) ② 마스터 ‘백업 되돌리기’(모든 문서를 그 백업으로) ③ 마스터 ‘백업 파일 불러오기’ ④ 수강생 삭제(수강생 · 진행 기록을 같이 지움). 어느 쪽인지 가려내려고 점검 작업을 넣었어요(아래).
  - 3기 커리큘럼(기본 · 1주차 `m1-1`~`m1-10`)의 과제 id 는 그대로예요 — 커리큘럼이 바뀌어 제출이 안 보이는 일은 아니에요(운영 공개 데이터로 확인).
- **막기 (모든 강사)**
  - 체험 표시 잘못: 제출이 2개 이상이고 첫 제출 ~ 마지막 제출이 **12시간 넘게** 떨어져 있으면 실제 수강생으로 보고 처음으로 돌리지 않아요 — 체험 표시도 풀어요(만든 체험 계정 `demo1` · `demo2` · `s1` 은 늘 처음으로). 지운 경우 · 건너뛴 경우 모두 사건 기록(`demo-reset` · `demo-skip`).
  - 백업 되돌리기 · 백업 파일 불러오기: **진행 기록은 지금 것 그대로 + 백업(파일) 것을 더해요**(`DR.progUnion`) — 백업 뒤에 낸 과제 · 백업 뒤에 생긴 진행 기록이 사라지지 않아요(`init.restoreBackup` · `replaceAll(…, keepProg)`). ‘처음 상태로’(시험용 DB 초기화)는 예전처럼. 사건 기록(`restore`).
  - 수강생 삭제: 진행 기록은 **서버에 남기고** 보낸 화면에는 지워진 것으로 답해요(잘못 지운 수강생을 같은 id 로 되살리면 진도도 그대로). 누가 · 어느 화면에서 지웠는지 사건 기록(`stu-del` · `guard`).
  - 진행 기록 지키기(`guard`)도 런타임 로그 + 사건 기록 둘 다.
- **일회성 작업**
  - `2026-11-26-prog-diag-2` (`oneoff.js progDiag2` · 읽기만): ① 최근 8일 백업 목록과 이유 — 마스터 되돌리기 · 불러오기 · 직접 백업이 있었는지 ② 백업마다 + 지금, 제출 하나하나(과제 · 시각)를 앞 시점과 비교해 빠진 적이 있는 수강생 — 빠진 시점 · 과제 · 수강생 기록(상태 · 기수 · 커리큘럼 · 체험) 변화 · 지금 진행 기록 · 수강생 문서를 만든 · 바꾼 시각 · 지금 완료/보완 수 ③ 같은 이름 + 뒷자리 수강생 · 체험 표시 수강생 · 사건 기록. 빌드 기록에 `[db] 진도 점검 · …` 한 줄씩(이름 가림 · 제출 내용 안 남김).
  - `2026-11-26-prog-restore-3` (`progRestore` 그대로): 최근 7일 배포 전 백업에 있던 제출이 지금 없으면 더해요 · 아무것도 안 지움 · 며칠에 걸친 제출이 있는 체험 표시는 풀어요. **백업에 한 번도 담기지 않은 제출은 되살릴 수 없어요** (배포 전 백업은 배포할 때만 생겨요 — 11/25 17:49 · 11/26 19:45 등).
- 테스트: `node scripts/vod-test.js` 88번(수강생 삭제 때 진행 기록 남김) · 90번.
- **운영 배포 (2026-11-26 20:47 · main `d35d02e`) · 점검 2 결과**: 최근 8일 백업 24개 · **마스터 되돌리기 · 불러오기 · 직접 백업 없음** · 제출이 빠진 적 있는 수강생은 11/25 00:19 일(3명 — 이미 되살림)뿐 · **알려 온 수강생은 어느 백업 · 지금 사이에도 제출이 빠진 적이 없어요** · 체험 표시는 `s1` 하나 · 같은 이름+뒷자리는 탈퇴한 두 계정뿐 · 되살리기 3: 줄어든 수강생 없음(바꾼 것 없음).
  - 결론: 서버에서 지워진 게 아니라 **애초에 서버에 닿지 못한 제출**이에요 — 화면은 제출하자마자 ‘자동검수 통과’를 보여 주고(낙관적 저장) 0.25초 뒤 서버로 보내는데, 그 저장이 실패한 채(휴대폰 인터넷 끊김 · 창 닫기 · 앱 전환 · 로그인 풀림) 창이 닫히면 화면이 들고 있던 제출이 사라졌어요. 로그인이 풀려 ‘권한 없음’이 오면 화면은 그 내용을 저장된 것으로 치고 다시 보내지 않았어요.

### 진도 저장 보관함 (2026-11-26 · `db.js` · 모든 강사의 수강생)

- **운영 배포 (2026-11-26 21:53 · main `91b54ed`)**: Vercel 빌드 정상 · 새 일회성 작업 없음 · 운영 `db.js` 에 보관함(`doinggo:outbox` · `obRestore` · 체험 계정 빼기 · 숨길 때 `keepalive` 저장 · 로그인 풀림 안내)이 들어간 것 확인 · 배포 뒤 서버 오류 0.

- 수강생 **본인 진행 기록(prog)**은 서버에 보내기 전에 이 브라우저 `localStorage`(`doinggo:outbox`)에도 남기고, 서버가 받았다고 답하면 지워요(그새 더 고친 내용이 있으면 그대로).
  - **체험(테스트) 계정은 빼요** — 로그인 · 로그아웃마다 서버가 진도를 처음으로 돌리는데, 저장은 됐지만 답을 받기 전에 화면을 떠나 보관함에 남은 내용이 지운 과제를 다시 얹었어요(e2e `reactdg` 과제 제출 시험에서 찾음). e2e `outbox` 는 그 시험 DB 에서만 체험 표시를 풀고 돌려요(`spec.prep`).
- 못 보낸 채 남아 있으면 **다음에 강의실을 열 때**(`loadRemote` → `obRestore`) 서버 기록 위에 합쳐(`DR.progUnion` · 아무것도 지우지 않음) 다시 저장해요. 같은 브라우저의 다른 수강생 것은 그 사람이 들어올 때 · 14일 지난 것은 버려요.
- 로그인이 풀려 내 진행 기록이 ‘권한 없음’이면 “로그인이 풀려 과제가 아직 저장되지 않았어요. 다시 로그인하면 이어서 저장돼요.” — 보관함에 남아 다시 로그인하면 저장돼요.
- 휴대폰은 창을 내리거나 앱을 바꿀 때 `beforeunload` 가 오지 않아서, 화면이 숨겨질 때(`visibilitychange` hidden · `pagehide`) 기다리던 저장을 바로 보내요(`fetch keepalive` · 60KB 미만 — 큰 사진이 든 저장은 보관함이 다음에).
- 보관함에서 다시 보낸 저장은 표시(`ob`)를 달아, 서버가 제출이 늘었으면 사건 기록 `outbox`(“화면 보관함에서 다시 저장 · 제출 +N”)를 남겨요 — 다음 배포 점검에서 몇 명의 못 보낸 제출을 살렸는지 보여요.
- 테스트: e2e `outbox`(저장을 막고 제출 → 화면엔 통과 · 보관함에 남음 · 서버엔 없음 → 창 닫고 다시 열기 → 서버에 저장 · 보관함 비움) 2/2 · `classroom` 14 · `idle` 16 · `logins` 24 · `reactdg` 38(Next 서버 · 과제 제출 시험의 ‘제출 기록 비우기’는 다시 로그인(체험 계정 처음으로)으로 — 화면에서 제출을 지워 저장하는 방법은 11/25 서버 지키기로 막혔어요) · `vod-test` 888.

## 두고 파트너스 지원: 이미 VOD 강사인 문대표의 지원서 지우기 (2026-11-26)

- **확인**: 운영 공개 데이터(`/api/bootstrap`)에서 문대표 계정(`ins:moon`)은 로그인 사용 중 · `tracks` = LIVE · DOOGO CLASS 둘 다 열림 · 두고클래스 클래스 8개에 강사(`iid` moon)로 연결 — 이미 VOD 강사예요. (스토어 노출은 예전부터 꺼 둔 그대로 — `meta.vod.insOff` 에 moon · 책만 `showOff`.)
- **왜 지우나요**: 11/16 에 들어온 두고 파트너스 지원서(활동명 ‘문대표’)가 마스터 › DOOGO CLASS › 두고 파트너스 지원에 ‘열람’(다음 차례)으로 남아 있어, 누가 ‘계약 완료 → VOD 강사로 등록’을 누르면 같은 사람의 강사 계정이 하나 더 생겨 로그인 · 정산이 엉킬 수 있어요 (대표님 요청).
- **일회성 작업 `2026-11-26-moon-pt-inq-clear`** (`api/_lib/oneoff.js moonPtInqClear`): 두고클래스 쪽 지원(두고 파트너스 · 예전 DOOGO CLASS 강사 모집 · 강사센터 DOOGO CLASS 열기 신청)이면서 아직 처리 중(새 접수 · 열람 · 상담 중)이고 ① 활동명 ‘문대표’ ② 이름이 문대표 계정 이름과 같음(띄어쓰기 무시) ③ 문대표 계정의 DOOGO CLASS 열기 신청(`addTo` moon · `want` vod) 중 하나인 것만 지워요(`inq:<id>` = null). 문대표 계정에 남은 ‘DOOGO CLASS 열기 신청 중’(`trackReq.vod`) 표시도 지워요.
  - 그대로 두는 것: 계약 완료 · 계약 안 됨 · 보류 · 다른 사람 지원 · LIVE 문의 · 그 지원서로 따로 만든 강사 계정(`iid`)이 있는 지원(결과에만 적음).
  - 아무것도 안 하는 경우: 문대표가 VOD 강사가 아니면(계정 없음 · 로그인 중지 · DOOGO CLASS 잠김 · 연결된 클래스 없음) · 고른 지원서가 3건을 넘으면(확인 필요).
  - 빌드 기록의 결과에는 이름을 가려요(첫 글자 + OO · 활동명 · 상태 · 접수일). 지운 지원서는 배포 전 자동 백업(`backups`)에 그대로 있어요.
- 테스트: `node scripts/vod-test.js` 89번.
- **운영 배포 (2026-11-26 · main `df47b3d`)**: `vod-test` 883 통과 뒤 배포 · Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 일회성 작업 `2026-11-26-moon-pt-inq-clear` 완료 — VOD 강사 맞음(DOOGO CLASS 열림 · 클래스 8개) · 지운 지원서 1건(11/16 접수 · 열람 · 활동명 문대표) · 그대로 둔 것 0 · 열기 신청 중 표시는 원래 없음 · 배포 전 백업 문서 348개 · 배포 뒤 서버 오류 0.

## 수강생 진도가 통째로 사라진 일 — 막기 · 백업에서 되살리기 (2026-11-25)

- **일**: 문대표 3기 수강생 한 분이 전날 · 그날 낸 과제(마인드셋 · 수강 후기 포함) · 코치와 대화 · 공지 읽음이 ‘업데이트 뒤’ 모두 사라졌다고 알려 왔어요(코치 화면에서도 제출 없음).
- **찾은 위험한 길 (코드)**: 강의실 화면은 서버 진행 기록(`prog:<강사>:<수강생>`)을 받기 전이면 빈 기록으로 시작하고, 열자마자 시작 가이드 정리(`guideV`) · 첫 레벨을 저절로 저장했어요(`app.js startSession · checkLevelUp`). 서버 기록을 받지 못한 화면은 그 문서를 통째로(`put`) 보내고, 서버(`api/sync.js`)는 수강생의 통째 저장을 판 번호(base)와 상관없이 그대로 받아(강사 검수 · 답변만 서버 값으로 되돌림) **빈 기록이 서버 기록 전체를 덮을 수 있었어요.** 또 하나: 수강생에게 ‘체험(테스트) 계정’ 표시가 붙으면 로그인 · 로그아웃(자동 로그아웃 포함)마다 진도가 처음으로 돌아가요(`_lib/demoreset.js`). 어느 쪽이었는지는 아래 되살리기 작업 기록으로 확인해요.
- **막기**
  - 서버 `api/sync.js`: 진행 기록을 통째로 보냈는데 보낸 화면이 서버의 지금 판을 몰랐으면(base ≠ 지금 판) **바꾸지 않고 합쳐요** — 보낸 내용이 이기고 서버에만 있는 제출 · 질문 · 대화 · 읽음 · 시청 · 노트는 남아요(`shared/data-rules.js progUnion` · 아무것도 지우지 않음). 지금 판을 알고 보낸 통째 저장은 예전처럼 그대로(질문 지우기 등).
  - 서버 `access.js keepStaffFields`: 강사 검수 · 검수 기록을 지킬 때 같은 제출을 순서가 아니라 제출 시각(`at`)으로 찾아요(합친 기록은 순서가 바뀔 수 있어서).
  - 화면 `app.js`: 서버 진행 기록을 받기 전(`DB.progressLoaded` — `db.js`)에는 시작 가이드 정리 · 첫 레벨을 저절로 저장하지 않아요. 수강생이 직접 무언가 하면 저장돼요(그때도 서버가 합쳐요).
- **되살리기 (일회성 `2026-11-25-prog-restore` · 운영 배포 때 한 번)**: 배포 전 자동 백업(최근 7일 · `backups` 표)에 있던 과제 제출이 지금 진행 기록에 없는 수강생만 골라, 지금 기록은 그대로 두고 백업에 있던 제출 · 강사 검수 · 질문 · 코치 답변 · 대화 · 공지 읽음 · 시청 · 노트 · 마인드 기록을 더해요(지우지 않음 · 지운 수강생은 건너뜀). 체험 계정 표시가 붙은 수강생인데 백업에 서로 다른 날의 제출이 있으면 잘못 붙은 것으로 보고 표시를 풀어요(체험 계정은 로그인마다 처음으로 돌아가 며칠 치 제출이 쌓일 수 없어요 · 체험 계정으로 만든 `demo1 · demo2 · s1` 은 그대로). 빌드 기록에 이름을 가려 남겨요: 쓴 백업 · 되살린 수강생(지금 기록을 마지막으로 바꾼 시각 · 지금 남은 것 · 되살린 제출 수 · 되살린 뒤) · 체험 표시 수강생 · 같은 이름 수강생(계정이 둘인지).
  - 일회성 작업이 백업을 읽을 수 있게 `api/_lib/init.js runPendingOps` 가 작업에 도구(`ctx.backups(since, prefixes)` · `ctx.updated(k)`)를 넘기고 작업을 기다려요(`await op.run`) · `store.allDocRows` 에 `updated`.
- **테스트**: `node scripts/vod-test.js` 88) 합치기 규칙 · 서버 sync(판을 모르는 빈 통째 저장 → 제출 · 승인 · 답변 · 읽음 그대로 / 판을 아는 통째 저장은 그대로) · 화면 저절로 저장 막기 · 되살리기 작업(백업 두 개 합침 · 체험 표시 풀기 · 건너뛰기).
- **운영 배포 · 복구 결과 (2026-11-25 · main `5f3465f` · 대표님 승인)**: 빌드 정상 · 백업 #46~#66(11/18~11/25) 21개를 읽어 수강생 73명 확인 → **3명 되살림** (모두 문대표 3기 c4 · 체험 표시 아님 — 체험 표시 · 같은 이름 목록은 빌드 기록이 길어 잘림):
  - 알려 온 수강생(안OO): 지금 기록은 오늘 낸 ➎ 1개(승인)만 · 마지막 저장 11/25 15:07 → 백업 #57 · #61 · #63 에서 **제출 11개(과제 7개) 되살림** = 1주차 ➊ 사업자등록증 · ➋ 통신판매업 신고증 · ➌ 건강기능식품 교육수료증(검수 대기 · 4번 제출) · ➏ 쿠팡 윙 가입 · ➐ 사업용 통장 · 카드 · ➑ 자기소개(2번) · ➓ 1주차 수강 후기 (➌ 말고 모두 승인 그대로) + 오늘 ➎ = 과제 8개 · AI 조교 대화 6 · 공지 읽음 2.
  - 같은 기수 2명도 같은 일: 윤OO(기록이 11/25 11:19 에 비워짐 · ➌ 1개 · 대화 12 · 읽음 2 되살림) · 임OO(**진행 기록 문서가 11/25 00:10 에 지워짐**(값 없음) · ➑ 1개 · 질문 1 · 읽음 2 되살림).
  - 임OO 처럼 문서가 지워지는 건 수강생 화면으로는 안 돼요(수강생 저장은 지우기를 받지 않음) → 강사 · 코치 화면이 ‘진행 기록 지우기’를 보낸 것. 화면은 수강생 목록(`d.students`)에 없는 수강생의 진행 기록을 문서 목록에서 빼고(`db.js splitDb`), 빠진 문서는 지우기로 보내요 — 어떤 화면 동작에서 수강생이 잠깐 목록에서 빠지는지는 아직 못 찾았어요. 그래서 서버에서 막아요(아래).
- **서버 지키기 더하기 (2026-11-25 · 두 번째)**: ① 진행 기록 지우기(`del`)는 그 수강생(`stu`)이 남아 있으면 받지 않고 서버 기록을 돌려줘요 — 같은 저장에서 수강생도 지울 때(강사센터 ‘수강생 삭제’)만 지워요. ② 과제 제출은 지워지지 않아요(제출을 지우는 기능은 없음): 누가 보냈든 저장 결과에서 빠진 제출은 되돌려 넣고, 제출이 하나도 없는 기록으로 바뀌려 하면(통째로 비우기) 서버 기록 위에 합쳐요(`api/sync.js guardProg`). 질문 · 대화 하나씩 지우기는 그대로 돼요. ③ 같은 되살리기 작업을 한 번 더(`2026-11-25-prog-restore-2` — 그 사이 또 빠진 것이 있으면). 테스트 88) 878개 통과.
  - **운영 배포 (2026-11-25 · main `275fa04` · 대표님 승인)**: 빌드 정상 · `2026-11-25-prog-restore-2` 완료 — 수강생 73명 확인 · 첫 복구 뒤 또 빠진 제출 **없음** · 체험 표시는 체험 계정(s1)뿐(알려 온 수강생은 체험 표시가 아니었어요 → 원인은 체험 초기화가 아니라 빈 기록 덮어쓰기 · 진행 기록 지우기) · 같은 이름 계정은 탈퇴한 두 계정뿐 · 배포 뒤 서버 오류 0.
- **‘지우기’를 보낸 화면 찾기 · 고치기 (2026-11-25 · 세 번째)**: 화면(`db.js`)은 수강생 목록에 있는 수강생의 진행 기록만 문서로 만들고(`splitDb`), 문서 목록에서 빠진 문서는 ‘지우기’로 보내요. 그런데 **수강생 관리 권한이 없는 코치**(과제 검수 · 1:1 답변만) 화면은 수강생 지우기는 권한이 없어 보내지 않고(`canWrite(stu)` false) **진행 기록 지우기만 보냈어요**(코치는 과제 검수 권한으로 진행 기록을 고칠 수 있어서) → 서버는 수강생은 그대로 두고 진행 기록만 지웠어요 = 임OO 의 모습(수강생 그대로 · 진행 기록 문서만 값 없음). 시험 서버에서 재현: 그 코치 화면에서 수강생이 목록에서 빠지면 예전 코드(main `275fa04` 의 `db.js`)는 `prog DEL` 하나만 보내요(서버는 `275fa04` 부터 막아서 진행 기록은 남음) · 새 코드는 아무것도 안 보내요. 강의실 · 강사센터의 보통 동작(검수 · 일괄 승인 · 수강생 정보 저장 · 새로고침 · 수강생 다시 로그인 · 새 소식 받기)은 지우기 · 통째 저장을 보내지 않는 것도 확인했어요. 수강생이 코치 화면 목록에서 왜 빠졌는지(어떤 클릭인지)는 운영 기록으로 확인해요(아래 로그 · 경위 기록).
  - 화면 `db.js flush`: 수강생(stu)이 화면에 그대로 있으면 진행 기록 지우기를 보내지 않고, 수강생을 지울 권한이 없는 화면은 수강생이 목록에서 빠져도 진행 기록만 따로 지우지 않아요(기억만 지움). 수강생 삭제(같은 저장에서 수강생도 지움)일 때만 같이 지워요.
  - 화면 `db.js poll`: 이 화면이 문서로 기억하지 않은 진행 기록(수강생이 목록에 없던 동안)도 서버 것을 받아요 — 예전엔 ‘고치는 중’으로 보고 계속 건너뛰어 오래된 진행 기록이 남았다가 수강생이 다시 보이면 통째로 다시 저장됐어요(화면에만 있던 것은 그 위에 얹어 보내요).
  - 서버 `api/sync.js logGuard`: 진행 기록 지우기를 막거나 · 통째 비우기 · 빠진 제출 · 판 모르는 통째 저장을 합칠 때마다 Vercel 런타임 로그에 `[sync] 진행 기록 지키기 · 무엇 · 문서 · 역할:코치 id · 화면 주소 · PC/휴대폰/앱` (이름 · 내용 없음) — 다시 생기면 누가 어느 화면에서 보냈는지 바로 알아요.
  - 일회성 `2026-11-25-prog-diag`(읽기만): 최근 8일 백업마다 수강생 · 진행 기록 제출 수를 시간순으로 — 제출이 줄어든 적이 있는 수강생만 · 지금 문서를 만든 · 바뀐 시각(`ctx.row` · `store.allDocRows` 에 `created`). 테스트 88) 880개 통과.
  - **운영 배포 (2026-11-25 · main `8feef92` · 대표님 승인 · 최종)**: 빌드 정상 · 서버 오류 0 · `275fa04` 배포 뒤로 서버가 막은 저장 로그 0건. **경위 기록 결과**(백업 24개): 세 수강생(윤OO · 안OO · 임OO · 모두 3기 · 수강생 기록은 11/18 에 만든 뒤 한 번도 안 바뀜)의 **진행 기록이 한꺼번에 지워짐** — 백업 #63(11/24 22:42)엔 있었고 #64(11/25 00:19)엔 ‘진행 기록 지워짐’(임OO 문서 시각 11/25 00:10). 수강생 기록은 그대로라 = 수강생을 지울 권한이 없는 화면(수강생 관리 권한 없는 코치 등)이 진행 기록 지우기만 보낸 것과 같은 모습. 그 뒤 두 분은 강의실을 열어 빈 기록이 새로 생겼고(#65 제출 0), 복구로 되살아났어요(#67). 화면이 진행 기록을 문서로 기억하게 되는 길 하나 더: 새 소식 받기(poll)는 수강생이 그 화면 목록에 없어도 바뀐 진행 기록을 기억해(`R.snap`) 다음 저장 때 ‘지우기’가 나갔어요 — 이번 화면 고침(지울 권한 · 수강생 그대로 확인)으로 막혔어요.

## 앱 (iOS · 안드로이드) — 앱 모드 · Capacitor 껍데기 (2026-11-24 · 진행 중)

- **계획 · 결정**: 앱 출시 계획서(Claude 문서)의 ‘진행 기록’. 결정 1 계정 명의 = 회사 명의(D-U-N-S 신청 중) · 결정 2 앱 구성 = **앱 1개 + 아래 메뉴 ‘두잉고’ 탭** · 결정 3 (2026-11-25 대표님 · 같은 날 ‘앱 안 결제 없음’에서 바꿈) = **안드로이드 · iOS 앱 모두 지금 쓰는 토스페이먼츠로 결제** — 스토어 수수료가 더 붙어도 괜찮다고 하셨어요. 그래서 스토어 규정을 따라야 해요 (2026-11-25 확인 · 출시 직전에 다시 확인):
  - **iOS = Apple ‘대한민국 외부 결제(StoreKit External Purchase Entitlement · South Korea)’**: Apple 수수료 **26%(부가세 포함 결제 금액 기준)** + 토스 수수료 · 한국 App Store 에만 내는 **새 앱(한 번도 출시 안 한 번들 ID)** 으로 신청 · Apple 인앱 결제와 같이 못 씀 · **결제 화면은 웹뷰 안 됨 → 토스 iOS 네이티브 SDK 결제창**(서버 승인 · 웹훅 · 환불은 지금 토스 그대로) · 결제 전마다 Apple 안내 창(사용자가 ‘계속’ 누를 때까지 · 기기마다) · 매달 Apple 회계월 끝나고 15일 안에 판매 보고 · 45일 안에 수수료 납부 · 고객 지원 웹사이트 · 토스는 Apple 사전 승인 결제사. 참고: Apple 인앱 결제는 소규모 사업자 프로그램이면 15% 라 토스 쪽이 더 비싸요(대표님 확인함).
  - **안드로이드 = 구글 ‘대한민국 사용자 선택 결제’**: 토스로 결제된 건은 구글 수수료 4%p 깎인 금액(연 100만 달러까지 15% → **11%**) + 토스 수수료 · Play Console 에서 프로그램 등록 · Play Billing Library 의 대체 결제 API(안내 · 선택 화면은 구글이 보여 줘요) · **토스 결제 건은 24시간 안에 Google Play Developer API(externaltransactions)로 서버가 보고** · 한국은 구글 결제도 함께 고를 수 있어야 하는 방식으로 알려져 있어 출시 전 Play Console 에서 확인(그렇다면 구글 결제 상품 등록 · 영수증 확인도 필요).
  - 종이책(실물) · 오프라인 강의는 두 스토어 모두 수수료 없이 토스로 받을 수 있는 쪽이에요(Apple 3.1.3(e) · 구글 실물 상품) — 출시 전 다시 확인.
  - 결정 4(앱 VOD 가격 · 웹과 같게/다르게)와 스토어 수수료를 강사 정산에서 어떻게 나눌지는 다음 차례.
- **앱 모드 알아보기** (`class/index.html` 머리 스크립트 = React `app/(react)/layout.js HEAD_JS`): 앱은 사용자 에이전트 끝에 앱 표시(`mobile/capacitor.config.json appendUserAgent`)를 붙여요 → `window.DC_APP = 1` · `<html class="… dc-app">`. 브라우저에서 미리 보기는 주소 뒤 `?app=1`(쿠키 `dc_app` · 이 브라우저에서 계속) · 끄기 `?app=0`. 보통 웹 화면은 하나도 바뀌지 않아요.
- **앱에서만 달라지는 것**
  - 스토어 휴대폰 아래 메뉴: 메뉴 · **두잉고** · 홈 · 내 강의실 · 마이 (웹의 ‘찜’ 자리 · 찜은 마이페이지에 그대로). 두잉고 탭은 `#/login` — 로그인 전이면 두잉고 수강생 로그인, 로그인했으면 바로 강의실 홈. 목록은 `vod.js VD_TABS` 하나(React `ui/store/Shell.jsx` 도 이걸 써요).
  - 두잉고 강의실 머리띠: LIVE 수강생도 **두고클래스 ↗** 바로가기(스토어로 돌아갈 길 · 휴대폰에서는 짧은 글자 `.dc-back-s` · 예전 `app.js` = React `ui/dg/Shell.jsx`). 웹 휴대폰은 예전처럼 VOD 수강생만 · 큰 화면에서만.
- **`mobile/` (Capacitor 8 · Vercel 배포에서 빼요 `.vercelignore /mobile`)**: 앱 ID · 이름 두고클래스 · 운영 사이트 스토어 주소를 열어요(`server.url` — 사이트를 고치면 앱도 바로 바뀜) · 안에서 열리는 주소 `allowNavigation`(우리 도메인 · 토스페이먼츠 결제창) · 사이트를 못 열면 `www/offline.html`(인터넷 연결 확인 · 다시 시도). 안드로이드 프로젝트 `mobile/android`(`npx cap add android`) · iOS 프로젝트 `mobile/ios`(2026-12-16 · 아래).
  - 설치 · 맞추기: `cd mobile && npm install && npx cap sync`. 패키지 판은 고정(`package.json`).
  - 결제창 → 카드사 · 은행 · 간편결제 앱 (`android/.../MainActivity.java`): 결제창이 여는 앱 주소(intent:// · ispmobile:// 등)는 그 앱을 열고, 앱이 없으면 Play 스토어의 그 앱 화면으로 — 토스페이먼츠 문서 ‘웹뷰(WebView) 연동하기’ 방법 그대로. 웹 주소(http · https)는 Capacitor 기본 처리(우리 도메인 · 결제창은 앱 안 · 그 밖은 바깥 브라우저). 안드로이드 11+ 앱 목록 `AndroidManifest.xml <queries>`(토스페이먼츠 목록).
  - 상태바 · 아래 버튼 줄 (2026-11-24 · 시험판에서 머리띠가 상태바에 붙어 보이던 것): 사이트는 `viewport-fit=cover`(화면 끝까지)라 앱(안드로이드 15+ 화면 끝까지 그리기)에서 머리띠가 상태바 밑으로 들어갔어요. **진짜 앱(사용자 에이전트 앱 표시)일 때만 `viewport-fit=auto`** — React 는 서버 `generateViewport`, 예전 화면은 `index.html` 머리 스크립트 — 그러면 Capacitor(`plugins.SystemBars.insetsHandling: "css"`)가 상태바 · 아래 버튼 줄만큼 화면을 비워 줘요. 상태바 글자는 어둡게(`style: "LIGHT"` = 밝은 바탕용) · iOS 는 `ios.contentInset: "automatic"`. `@capacitor/status-bar` 는 빼고 Capacitor 8 기본 SystemBars 로. 사이트 쪽 고침이라 운영 배포가 돼야 앱에 보여요 → **운영 배포 main `85e8e2b`(2026-11-25)로 반영** — 이미 깐 시험판 APK 도 다시 열면 바로 적용(앱은 운영 사이트를 열어요).
  - 아이콘 · 스플래시: 스플래시는 사이트 앱 아이콘(`class/assets/brand/app-icon.svg`)으로 `mobile/assets/splash.png` → `npx capacitor-assets generate --android`. **아이콘은 `cd mobile && node scripts/app-icons.js`**(2026-12-18 · 아래 ‘앱 아이콘 로고 크게’) — capacitor-assets 는 아이콘도 같이 덮어써서(앞 그림 48dp · 16.7% 안쪽 여백 → 작고 흐림) 스플래시를 다시 만들었으면 그 뒤에 이 스크립트를 한 번 더 돌려요.
  - 안드로이드 시험판 빌드: 안드로이드 SDK(`platforms;android-36` · `build-tools;36.0.0` · `platform-tools`) + JDK 21 → `cd mobile/android && ./gradlew assembleDebug` (`local.properties` 의 `sdk.dir` · 저장소에는 안 올려요). 작업 환경 네트워크에 SDK 받는 주소(dl.google.com) 허용 필요 · Maven Central 이 요청 많다고(429) 거절하면 `--max-workers=1 -Dorg.gradle.internal.repository.max.tentatives=12 -Dorg.gradle.internal.repository.initial.backoff=3000` 으로 다시.
  - 아직 할 것: Apple 로그인 · 링크로 앱 열기 · 출시 서명(iOS TestFlight · 안드로이드 AAB 는 2026-12-16 · 아래) · 스토어 등록 정보(Google Play 그림은 2026-12-17 · 아래 · 후기 · 다짐 ‘신고’는 2026-12-17 · 위 ‘후기 · 다짐 신고’) · 결정 3(토스 결제)에 맞춘 스토어 연동 (푸시 알림 · iOS 프로젝트는 2026-12-16 · 아래) — 안드로이드: Play Billing Library 사용자 선택 결제 + 서버 24시간 보고 / iOS: 토스 네이티브 결제창 + Apple 안내 창 + 월별 판매 보고 표.
  - **앱 결제 표시 (2026-11-25 · 그 첫 단계)**: 서버 `vod-pay prepare` 가 사용자 에이전트의 앱 표시(DoogoClassApp/)를 보고 주문 · 결제 묶음에 `app: "android" | "ios"`(iPad 앱은 데스크톱 모양 사용자 에이전트라 Macintosh 도 ios) — 웹 주문은 표시 없음. 마스터 › DOOGO CLASS 주문 목록 결제수단 아래 ‘앱 · 안드로이드 / 앱 · iOS’(예전 화면 `admin.js` = React `MasterOrders.jsx`) · 결제 상세 ‘결제한 곳’ · 엑셀 ‘결제한 곳’ 칸. 스토어 판매 보고 · 수수료 계산이 이 표시를 써요. 테스트 87).
- **iOS 프로젝트 · 빌드 자동화 (2026-12-16 · next `a4295be`)**: Capacitor 8.7.1 로 판 고정 · `mobile/ios`(Swift Package Manager `CapApp-SPM` · 아이콘 · 스플래시 · `Info.plist` · 푸시 권한 `App.entitlements`) · 알림 부품 `@capacitor-firebase/messaging`(+ `firebase` 판 고정). 안드로이드는 알림 아이콘 `ic_stat_doogo` · 색 `#FF0037` · 기본 채널 `dc_default`(휴대폰 설정에 ‘두고클래스 알림’). Firebase 설정 파일(`google-services.json` · `GoogleService-Info.plist`)이 아직 없어서 **지금 앱은 알림 부품이 스스로 꺼진 채로 떠요**(안드로이드 `build.gradle` 은 파일이 있을 때만 google-services 를 켜요 · iOS `AppDelegate.swift` 도 파일이 없으면 Firebase 를 안 켜요).
  - GitHub Actions `.github/workflows/app-build.yml`: next · main 에 `mobile/` 이 바뀌면 **안드로이드 시험용 APK**(내려받기 이름 `doogoclass-android-debug-apk`) · **iOS 시뮬레이터 빌드**(서명 없이 · macOS · Xcode 26 이 있으면 26). 첫 실행 두 개 모두 성공. 손으로 돌리려면 Actions › app-build › Run workflow(브랜치 next). 이 작업 환경에는 안드로이드 SDK · Mac 이 없어서 앱 빌드는 여기서 해요. pull_request 로는 돌지 않아요(공개 저장소 · 다른 사람 코드가 비밀값에 닿지 않게).
  - **안드로이드 출시용 AAB (2026-12-16 · Play 업로드용)**: 같은 워크플로의 `android-release` 잡 — `./gradlew bundleRelease` → 로그에 서명 확인(`jarsigner -verify` · 인증서 이름 · SHA-256 지문) · 합쳐진 매니페스트(패키지 · versionCode · minSdk 24 · targetSdk 36 · debuggable 아님 · 광고 ID 권한 유무 · 권한 목록) · 네이티브 라이브러리(.so) 목록과 64비트 .so 의 16KB 페이지 정렬(Play 의 Android 15+ 요구 · `readelf` LOAD 정렬 0x4000 이상 · 안 맞으면 경고) → 내려받기 이름 `doogoclass-android-release-aab`(파일 `doogoclass-v<번호>.aab` · 30일).
    - 첫 실행(2026-12-16 · 비밀값 전이라 임시 키 · 실행 3 · 4): 성공 · AAB 약 4.3MB · versionCode 4 · 광고 ID 권한 없음 · 권한은 INTERNET · ACCESS_NETWORK_STATE · POST_NOTIFICATIONS · WAKE_LOCK · 푸시 수신(c2dm RECEIVE) · .so 는 androidx.datastore 의 `libdatastore_shared_counter.so` 하나(arm64 · x86_64 모두 16KB 정렬 OK).
    - 진짜 업로드 키로 첫 실행(2026-12-16 · 실행 5 · `e4a0343` · 손으로 실행): 성공 · `jar verified` · 서명자 `CN=DOOGO CLASS Upload Key, O=DOOGO CLASS, C=KR` · 업로드 키 인증서 SHA-256 `E3:6F:53:9C:6B:CE:AE:E8:14:F9:C6:09:49:7E:C7:0A:9C:0A:A6:16:F4:8B:3C:3B:3C:B3:05:57:9C:D8:03:CA`(첫 AAB 를 올린 뒤 Play Console › 앱 무결성 › 앱 서명의 ‘업로드 키 인증서’와 같아야 해요) · versionCode 5 · 광고 ID 권한 없음 · 16KB 정렬 OK · 내려받기 `doogoclass-android-release-aab`(zip 약 4.2MB · 30일). 이 작업 환경은 GitHub 내려받기 저장소(`*.blob.core.windows.net`)가 막혀 있어서 파일은 대표님이 실행 페이지 › Artifacts 에서 받아요. 같은 실행의 iOS 시뮬레이터 빌드는 처음에 GitHub 맥 빌드 서버가 모자라 15분 동안 시작도 못 하고 끝났어요(‘The job was not acquired by Runner … after multiple attempts’ — 코드 문제 아님). 그 작업만 다시 돌려 성공(2026-12-16).
    - 서명 키: GitHub 비밀값 **`ANDROID_UPLOAD_KEY_PEM`**(업로드 키 · PKCS8 개인 키 + 자체 서명 인증서 PEM 한 덩어리). 대표님이 GitHub 화면(Settings › Secrets and variables › Actions)에서 직접 넣어요 — 이 작업 환경은 GitHub 비밀값을 만들 수 없고, 키는 채팅을 거치지 않아요. 키는 claude.ai 페이지 ‘두고클래스 업로드 키’에서 만들어요(브라우저 WebCrypto · RSA 2048 · SHA-256 · 30년 · 어디로도 안 보냄 · 백업 파일 저장은 선택).
    - 실행 중에만 임시 폴더에서 PKCS12(별칭 `upload` · 실행마다 새 무작위 비밀번호 · 로그에서 가림)로 바꿔 `DC_UPLOAD_KEYSTORE` · `DC_UPLOAD_PASSWORD` 로 `mobile/android/app/build.gradle` 의 release 서명에 넘기고, 끝나면 지워요. 개인 키 · 인증서가 빠졌거나 짝이 안 맞으면 값은 보이지 않게 이유만 적고 멈춰요. 비밀값이 없으면 임시 키로 빌드만 확인하고 파일은 안 올려요.
    - versionCode = 워크플로 실행 번호(`github.run_number` → `DC_VERSION_CODE` · 시험용 APK 도 같음 · Play 는 더 큰 번호만 받아요 · 워크플로를 새로 만들면 1부터라 그때는 지난 번호보다 크게) · versionName 기본 1.0(`DC_VERSION_NAME`). 환경 변수가 없으면(직접 빌드) 1 · 1.0 · 서명 없음.
    - **패키지 이름**: Play Console 은 ‘앱 만들기’ 때 패키지 이름을 받아 정하고, 그 뒤에는 바꿀 수 없어요. 2026-12-16 처음 만든 앱이 패키지 이름 `www.doogoclass.com` 으로 등록돼 우리 AAB(`com.doogoclass.app`)를 받지 않았어요(업로드 오류) → 대표님이 `com.doogoclass.app` 으로 앱을 새로 만들고 같은 `doogoclass-v5.aab` 를 올려요(계획서 ‘Google Play 설정’ › 앱 다시 만들기 · 잘못 만든 앱은 지워도 돼요). 앱 파일 · 코드는 바꿀 것 없어요.
    - Play 앱 서명은 기본값(Google 이 만든 앱 서명 키) · 첫 AAB 는 Play Console 에서 손으로 올려요 · 업로드 키를 잃으면 Play Console 에서 업로드 키 재설정. 시험용 APK(디버그 키)와 서명이 달라서 Play 판을 깔기 전에 시험용 APK 를 지워야 해요. `mobile/android/.gitignore` 에 키 파일(`*.jks` · `*.keystore` · `*.p12` · `*.pem`) · `google-services.json` 추가(공개 저장소).
- **카카오 로그인 · 결제 중 카드사 화면을 앱 안에서 (2026-12-17 · next `deedc4c` · Play 판 versionCode 8)** — 내부 테스트 앱(v5)에서 카카오 로그인 화면이 바깥 브라우저로 열려, 로그인을 마쳐도 앱으로 돌아오지 않았어요(앱은 로그인 안 된 채). 커밋 제목의 ‘v6’ 은 순서 이름이고 실제 Play 판 번호는 8 이에요.
  - 고침: `mobile/capacitor.config.json allowNavigation` 에 `kauth.kakao.com` · `accounts.kakao.com`(카카오 로그인 · 카카오계정 화면은 앱 안에서). `NavRules.java`(+ `MainActivity.java`): 지금 화면이 우리 사이트가 아닐 때(토스 결제창 · 카카오 로그인 중) 가는 웹 주소는 앱 안에서 이어서 열어요 — 카드사 인증 같은 중간 화면이 바깥 브라우저로 빠지면 결제 · 로그인이 브라우저에서 끝나 버려서(토스페이먼츠 ‘웹뷰 연동하기’ 안내대로). Play 스토어 주소는 예외 · 우리 사이트에서 다른 주소로 가는 건 그대로(allowNavigation 이면 앱 안, 아니면 바깥 브라우저).
  - 시험: `NavRulesTest`(단위 시험 · app-build 출시용 잡의 `testReleaseUnitTest` 단계).
  - 빌드: Actions app-build 실행 8(손으로 · `deedc4c`): 안드로이드 시험용 APK · iOS 시뮬레이터 빌드 · 출시용 AAB 세 가지 모두 성공 · versionCode 8 · 단위 시험 통과 · `jar verified`. 같은 커밋의 실행 7(push)은 실행 8 이 같은 브랜치에서 시작해 취소됐어요(같은 브랜치는 마지막 것만). 다음 커밋(스토어 그림 · 아래)은 워크플로 파일을 바꿔서 실행 9 가 한 번 더 돌아요 — 앱 내용은 8 과 같아서 8 · 9 어느 쪽을 올려도 돼요(Play 는 지난번보다 큰 번호만 받아요). 실행 9(`bc4aebd` · push): 출시용 AAB(versionCode 9) · iOS 성공, 시험용 APK 는 Maven 서버가 ‘요청이 너무 많음(429)’으로 Gradle 내려받기를 막아 실패(코드 문제 아님) → 워크플로 Java 준비에 Gradle 캐시(`cache: gradle`)를 넣었어요(2026-12-17). 실행 10(`ec50640` · push): 시험용 APK · 출시용 AAB(versionCode 10 · 업로드 키 서명 `jar verified` · NavRules 단위 시험 통과) · iOS 시뮬레이터 빌드 세 가지 모두 성공 — 첫 캐시라 Gradle 파일을 Maven 에서 다시 받았지만 429 없이 지나갔고 캐시를 저장했어요. 새 Firebase 단계는 비밀값이 아직 없어 ‘비밀값이 아직 없어요’ 안내만 남겼고, AAB 확인은 ‘Firebase 설정: 없음’. 그때 Play 에 올릴 최신 판 = v10(실행 10 · Artifacts `doogoclass-android-release-aab` · 2027-01-16까지 받기 → 2026-12-18 부터는 v12 · 아래 ‘앱 아이콘 로고 크게’). Actions 경고: setup-java v4 · Node 20 기반 액션 지원이 곧 끝나요(지금은 Node 24 로 돌아 문제없음 · 나중에 v5 로 올리기).
  - **Firebase 설정 파일 넣기 (2026-12-17 · 앱 알림)**: 안드로이드 두 빌드(시험용 APK · 출시용 AAB)가 `npx cap sync android` 다음에 `mobile/scripts/firebase-config.js` 를 불러요. GitHub 비밀값 **`GOOGLE_SERVICES_JSON`**(Firebase 콘솔 › 프로젝트 설정 › 내 앱 › 안드로이드 앱 `com.doogoclass.app` 에서 받은 `google-services.json` 내용 전체 — 대표님이 GitHub 화면 Settings › Secrets and variables › Actions › New repository secret 에서 직접 넣어요)이 있으면 JSON · 프로젝트 · 패키지 이름 · 앱 ID · API 키 칸을 확인하고 `mobile/android/app/google-services.json`(읽기 권한 나만)으로 넣어요 → `app/build.gradle` 이 google-services 플러그인을 켜서 알림을 받을 수 있는 판이 돼요. 틀린 파일이면 어디가 틀렸는지만 적고 빌드를 멈춰요. 내용은 로그에 남기지 않고 저장소에도 안 올려요(`.gitignore`). 비밀값이 없으면 지금까지와 같은 ‘알림 없는 판’. AAB 확인 단계가 ‘Firebase 설정: 들어 있음 / 없음’을 적어요. 이 판을 일반 사용자에게 내보내는 건 처리방침 4차 개정 시행일(2026-12-24) 뒤로. 시험: vod-test 86(가짜 값으로 — 없음 · 맞음 · 다른 패키지 · JSON 아님 · 빈 칸, 로그에 값 없음, 두 빌드 모두 연결).
  - 앱 껍데기(안드로이드 코드 · 설정)가 바뀐 거라 **운영 배포가 아니라 새 AAB 를 Play 에 올려야** 휴대폰 앱이 바뀌어요: 실행 페이지 › Artifacts › `doogoclass-android-release-aab` 받기 → Play Console › 테스트 및 출시 › 내부 테스트 › 새 버전 만들기 › AAB 올리기 › 저장 · 검토 · 출시. 실제 휴대폰에서 카카오 로그인 · 결제창(카드사 앱 · 인증)은 아직 확인 전이에요(이 작업 환경에는 안드로이드 기기 · 에뮬레이터가 없어요).
- **앱 아이콘 로고 크게 (2026-12-18 · 대표님 ‘홈 화면 아이콘 로고가 너무 작아요, 옆 앱처럼 꽉 차게’)** — 내부 테스트 앱(v11 까지 모두 같은 아이콘)의 홈 화면 아이콘에서 DOOGO CLASS 글자가 보이는 아이콘 폭의 46% 였어요. 원인: capacitor-assets 가 안드로이드 겹침 아이콘(adaptive icon)의 앞 그림을 48dp 로 만들고 16.7% 안쪽 여백을 넣는데, 앞 그림 원본(`mobile/assets/icon-foreground.png`)을 ‘둥근 자르기에 안 잘리게 62%’로 미리 줄여 둬서 두 번 줄었어요(앞 그림이 1.5배 늘어나 조금 흐리기도 했어요). iOS · Play 아이콘은 74% 였어요.
  - 고침: 새 `mobile/scripts/app-icons.js` 가 원본 글자 path(`class/assets/brand/app-icon.svg`)를 크기마다 바로 그려요(mobile/node_modules 의 sharp · 선명). **글자 폭 = 보이는 아이콘 폭의 84%** — 안드로이드 8+ 는 앞 그림 108dp(81 · 108 · 162 · 216 · 324 · 432px · 투명) + 바탕 흰색(`@color/ic_launcher_background`) · 안쪽 여백 없음(`mipmap-anydpi-v26/ic_launcher(_round).xml` · 쓰지 않게 된 `mipmap-*/ic_launcher_background.png` 6개 지움). 휴대폰마다 동그라미 · 둥근 네모로 잘라도 안 잘리는 원(지름 66dp) 안에 글자 끝이 들어가는지 재서(84% 면 보이는 칸 폭의 0.453 · 한도 0.458) 넘으면 만들지 않고 멈춰요. 안드로이드 7 용 48dp(둥근 네모 `ic_launcher.png` · 동그라미 `ic_launcher_round.png`) · iOS `AppIcon-512@2x.png`(1024 · 알파 없음) · Play 아이콘 `mobile/store/play/icon-512.png`(512 · 32비트) · capacitor-assets 원본(`icon-only.png` · `icon-foreground.png`)도 같은 84%. 스토어 그림 스크립트 `make.js icon` 도 이 스크립트를 불러요 · 두 번 돌려도 같은 파일이에요.
  - 확인: 대표님 홈 화면 캡처(삼성 둥근 아이콘)에 새 아이콘을 넣어 본 비교 · 동그라미(픽셀) · 둥근 네모 모양에서도 글자 안 잘림 · 432px 앞 그림의 글자 폭 = 보이는 칸(288px)의 84% · 글자 끝 반지름 130.7px(안전 원 132px 이하). 시험: vod-test ‘앱 아이콘’(겹침 아이콘 xml · 밀도별 크기 · 바탕 그림 없음 · iOS 1024 · Play 512 · 84% · 안전 원 검사 · 스토어 스크립트 연결) → 1129개 통과.
  - 빌드: Actions app-build 실행 12(`bc8eb6c` · push): 시험용 APK · 출시용 AAB(versionCode 12 · 업로드 키 서명 `jar verified` · NavRules 단위 시험 통과 · 16KB 페이지 정렬 OK · ‘Firebase 설정: 없음’) · iOS 시뮬레이터 빌드 세 가지 모두 성공. **Play 에 올릴 최신 판 = v12**(실행 12 · Artifacts `doogoclass-android-release-aab` · 2027-01-17까지 받기) — v10 을 아직 안 올렸으면 건너뛰고 v12 만 올려도 돼요(Play 는 지난번보다 큰 번호만 받아요).
  - 휴대폰에 보이려면 **새 AAB 를 Play 내부 테스트에 올려야** 해요(웹 배포와 상관없음). 업데이트한 뒤에도 예전 아이콘이면 홈 화면이 그림을 기억하고 있는 거라 휴대폰을 다시 켜면 바뀌어요. Play 스토어 등록정보의 앱 아이콘도 새 `icon-512.png` 로 올려요.
  - **운영 배포 main `379496e` (2026-12-18 · 대표님 ‘최종 업데이트 해’)**: next 의 README 2개 + 앱 아이콘(`bc8eb6c`)만 — 웹 화면 파일은 없어요(`mobile/**` 는 `.vercelignore`). Vercel 운영 빌드 READY · www / doogoclass.com / doinggo 연결 · 운영 화면(PC · 휴대폰 · 로그아웃 · 읽기만): HTTP 200 · 화면 오류 0 · 5xx 0 · 배포 뒤 서버 오류 0. main 푸시라 app-build 실행 13(`379496e` · main)이 돌아 시험용 APK · 출시용 AAB(versionCode 13 · `jar verified` · NavRules 단위 시험 · 16KB 정렬 OK · ‘Firebase 설정: 없음’) · iOS 시뮬레이터 빌드 세 가지 모두 성공. **Play 에 올릴 최종 판 = v13**(실행 13 · main · Artifacts `doogoclass-android-release-aab` · 2027-01-17까지 받기) — v12 와 같은 앱(번호만 다름)이라 v12 를 이미 올렸으면 v13 은 안 올려도 돼요. 계획서 ‘Google Play 설정’ 탭의 받기 링크도 v13 으로 바꿨어요.
- **스토어 등록 그림 (2026-12-17 · Google Play · `mobile/store/play/`)** — Play Console › 스토어 등록정보 › 기본 스토어 등록정보 › 그래픽에 올리는 파일이에요. 앱 · 사이트에는 들어가지 않아요(`.vercelignore /mobile` · app-build 는 `mobile/store/` 만 바뀐 커밋에서 돌지 않아요).
  - `icon-512.png` 앱 아이콘: 512 × 512 · 32비트 PNG(알파) · 17KB — 휴대폰에 깔린 앱 아이콘과 같은 그림(`class/assets/brand/app-icon.svg` 글자 · 흰 바탕 + 빨간 DOOGO CLASS · 글자 폭 84% — 2026-12-18 크게 · `mobile/scripts/app-icons.js` 가 만들어요). Play 가 모서리를 둥글게 깎아 보여 줘서 정사각형 그대로예요.
  - `feature-1024x500.png` 그래픽 이미지: 1024 × 500 · 24비트 PNG(알파 없음) · 291KB — 빨강 바탕 + 흰 로고 · ‘배움이 기회가 되는 곳’ · VOD 강의 / 전자책 / LIVE 클래스 · 사이트 3D 아이콘(`class/assets/vod/cat/*.webp`).
  - `phone/01-home.png` ~ `06-menu.png` 휴대폰 스크린샷 6장: 1080 × 1920(9:16) · 24비트 PNG · 한 장 0.5~0.8MB — 위에 짧은 글 + 휴대폰 틀 속 실제 화면(앱처럼 연 운영 사이트): 홈 · 클래스 상세(미리보기 · 수강 신청) · 강의실 소개(‘강의로 끝나지 않고…’) · 분야별(마케팅 · 브랜딩) · 강사 소개 · 전체 메뉴.
  - Play 규격(만들 때 기준): 아이콘 512 × 512 · 32비트 PNG · 1MB 이하 / 그래픽 이미지 1024 × 500 · JPG 또는 24비트 PNG / 휴대폰 스크린샷 2~8장 · 16:9 또는 9:16 · 한 변 320~3840 · 긴 변은 짧은 변의 2배 이하 · 8MB 이하(추천 · 홍보 자리에 나오려면 4장 이상 · 1080 이상 권장).
  - 고른 원칙: 날짜 · 시즌이 지나면 틀려지는 것 빼기(크리스마스 꾸밈은 `?season=off` · 홈 팝업은 닫고 찍음) · 순위 · 인기 말 빼기(홈 ‘BEST · 지금 가장 많이 듣는 클래스’ 줄은 가림) · 별점 · 후기 수 · 수강생 수 없음 · 공개 활동명만 보이는 화면(실명이나 책 표지의 저자 이름이 보이는 화면은 빼고, 종이책 표지 칸은 가림) · 글은 사이트에 있는 말 위주(‘최고’ · ‘1위’ · ‘무료’ · ‘수익 보장’ · 날짜 같은 말 없음).
  - 다시 만들기: `node mobile/store/play/capture.js`(운영 사이트를 앱처럼 · 로그인 없이 · 읽기만 — GET 말고 다른 요청과 분석 태그는 막아요 · 360 × 740 · 3배 → `raw/` 1080 × 2220 · 저장소에는 안 올려요) → `node mobile/store/play/make.js`(전부 · 또는 `icon` · `feature` · `shots` 하나만). 화면 목록과 글은 `shots.json`, 틀은 `shots.html` · `feature.html`. Playwright + Python PIL 이 필요해요.
  - 아직 없는 것(선택): 태블릿(7 · 10인치) 스크린샷 · 홍보 영상(유튜브 주소).
- **푸시 알림 (2026-12-16 · 서버 · 화면 다 됨 · Firebase 설정 전이라 보내기는 꺼짐)** — 광고 알림은 보내지 않아요(할인 · 새 클래스 알림은 나중에 광고 수신 동의와 함께 따로).
  - **서버** `api/_lib/push.js` (새 API 파일 없이 `api/vod-auth.js` 에 `push-reg` 기기 등록 · `push-off` 이 기기 끄기 · `push-state` · `push-set` 받을 알림 · `push-test` 시험 알림): 구글 FCM HTTP v1 · 서비스 계정 키는 Vercel 환경 변수 **`FIREBASE_SA`**(Sensitive · 대표님이 직접 넣어요 · JSON 그대로 또는 base64 · 못 읽으면 값 없이 ‘못 읽었어요’만 로그). **키가 없으면 보내기만 꺼져요** — 기기 등록 · 알림 설정은 그대로 되고, 알림 설정 화면에 ‘보내는 서버를 준비하고 있어서…’ · 시험 알림 단추 없음. 구글 접속 토큰은 1시간 기억 · 401 이면 한 번 새로 · 구글이 3.5초 안에 답하지 않으면 포기(답변 · 입금 확인 저장이 늦어지지 않게 · 알림 실패가 저장을 막지 않아요).
  - 저장: `vpush:<회원>`(기기 5대까지 — 토큰 · 안드로이드/iOS · 앱 버전 · 등록 때 · 받지 않을 알림 종류) · `vpusht:<토큰 해시>`(같은 휴대폰에 다른 계정이 로그인하면 그 계정으로 옮겨요). 화면으로 보내는 bootstrap · sync 에는 안 나가요(마스터도). 앱을 지워 죽은 토큰(UNREGISTERED 등)은 보낼 때 지워요 · 로그에는 토큰 앞 6글자만(내용 없이 종류 · 결과만).
  - **보내는 때**(잠금 화면에는 내용 없이 짧게 · 누르면 그 화면): 1:1 문의에 **첫 답변**(‘1:1 문의에 답변이 왔어요’ → 고객센터 · 1:1 문의 · 답변 고치기는 다시 안 보내요) · 가상계좌 · 무통장 **입금 확인**(‘입금이 확인됐어요’ → 구매 내역) · 종이책 **발송 처리**(‘주문하신 책이 출발했어요’ → 종이책 · 배송) · **TEA TIME 일정 확정**(‘TEA TIME 일정이 확정됐어요’ → 1:1 코칭 · TEA TIME). 바로 끝나는 카드 결제 · 송장 번호만 고친 것은 안 보내요. 연결: `vodaccess.js after()`(1:1 문의 · 마스터 저장도 sync 로 지나가요) · `afterOrder()`(입금 확인 `bank.js` · 마스터 주문 처리).
  - 횟수 제한: 기기 등록 15분 30번 · 시험 알림 15분 5번. 로그아웃하면 이 기기 토큰을 함께 보내 서버에서 빼요(`vod.js logoutAll` — 다음 사람이 그 폰으로 내 알림을 받지 않게) · 회원 탈퇴하면 모두 지워요.
  - **화면** `class/app-push.js`(`index.html` 에서 `main.js` 앞 · React 화면도 같은 파일): **앱에서만 일해요 — 웹은 하나도 안 바뀌어요**. 로그인한 회원이 홈 · 마이에 오면 한 번 ‘앱 알림을 켜 둘까요?’(‘나중에’면 30일 뒤 · 결제 · 강의 보는 중엔 안 물어요) → ‘알림 받기’를 눌러야 휴대폰 권한 창. 권한이 이미 ‘허용’이면 조용히 등록(하루 한 번 · 토큰이 바뀌면 바로). 알림을 누르면 그 화면(앱 안 주소 `#/…` 만) · 앱을 보는 중 온 알림은 화면 위에 6초(안드로이드 · 아이폰은 휴대폰이 띄워요).
    - **알림을 받을 수 없는 앱 판**(Firebase 설정 파일을 넣기 전에 만든 판 — Play 내부 테스트 v5 · 2026-12-16): 앱을 켤 때 한 번 `getToken` 을 물어 ‘설정 없음’으로 거절하면(안드로이드 `FirebaseApp is not initialized` · 아이폰 `UNAVAILABLE`) **첫 안내 · 휴대폰 권한 창을 띄우지 않고**, 알림 설정 칸은 ‘이 앱 버전은 아직 알림을 받을 수 없어요. 다음 앱 업데이트부터 켤 수 있어요.’(켜기 단추 없음). 다른 거절(아이폰이 애플 기기 주소를 아직 못 받음 등)은 받을 수 있는 판으로 봐요 · 이때 받은 토큰은 서버에 보내지 않아요(등록은 권한 ‘허용’ 뒤에만). 앱은 이 일로 꺼지지 않아요 — 두 플랫폼 플러그인 모두 설정 파일이 없으면 호출을 거절만 해요(안드로이드 `FirebaseMessagingPlugin` 은 모든 호출을 `try/catch` · 아이폰은 `rejectCallAsUnavailable`).
  - **마이 › 알림 설정**(`#/vod/my/push` · 앱에서만 메뉴 · 기기 관리 다음): 이 기기 켜짐/꺼짐 · 끄기/켜기 · 받을 알림(1:1 문의 답변 / 주문 · 배송 · 일정) · 시험 알림(보내기가 켜진 뒤). 예전 화면 `vod.js` · React `ui/store/MyTabs2.jsx Push` 모두 빈 칸(`[data-dcp-mount]`)만 그리고 `app-push.js` 가 채워요. 웹에서 이 주소는 마이 홈.
  - **남은 일 (대표님 쪽 → 그다음 제가)**: Firebase 프로젝트에 안드로이드 · iOS 앱(`com.doogoclass.app`) 등록 → 설정 파일 2개(저장소가 공개라 올리지 않고 GitHub Actions 비밀 값으로 빌드 때 넣어요 — 안드로이드는 아래 ‘Firebase 설정 파일 넣기’ · iOS `GoogleService-Info.plist` 는 iOS 출시 때) · Apple 푸시 키(APNs) 올리기 · 서비스 계정 키를 Vercel `FIREBASE_SA` 로. 개인정보 처리방침 ‘앱 알림’ 항목은 2026-12-17 4차 개정으로 넣었어요(위 ‘개인정보처리방침 4차 개정’ — 알림 받는 앱 판 · `FIREBASE_SA` 는 시행일 뒤에).
- **계정 삭제 안내 · 탈퇴 때 기록까지 지우기 (2026-12-16 · 출시 준비 — Google Play 데이터 보안의 ‘계정 삭제 URL’ · App Store 계정 삭제 안내)** — 앱도 사이트 화면 그대로라 회원 탈퇴는 앱 안 마이 › 계정 › 회원 탈퇴에서 돼요.
  - **공개 안내 `www.doogoclass.com/delete-account`** (로그인 없이 · 자바스크립트 없이도 읽혀요): 약관 및 정책의 네 번째 탭 **‘계정 삭제’**(예전 화면 `vod.js LEGAL_TABS` = React `ui/store/LegalPage.jsx`). 글은 `legal.js DELETE` 하나(화면과 서버 글 `pagemeta.js legalFull` 이 같은 글) — 1) 앱 · 웹에서 직접 탈퇴하는 순서 + **‘회원 탈퇴 화면으로 가기’** 버튼(`#/vod/my/withdraw` · 로그인 전이면 로그인한 뒤 그 화면) 2) 로그인할 수 없을 때 이메일로 요청(10일 안) 3) 바로 지우는 데이터 4) 법에 따라 보관한 뒤 지우는 데이터 · 기간 5) 지우기 전에 알아 둘 것 6) 두잉고 수강생 · 강사 계정.
  - 연결: 배포 주소 `app/delete-account/route.js` · 사이트맵 · 바닥 링크(예전 화면 · React · 로봇용 글)에 ‘계정 삭제’ · 주소 규칙(`vod.js route` · `areas.js` — 빠지면 두잉고 수강생 영역이 열려요 · `shared/screens.js` · `ui/lib/legacy.js` · `scripts/dev-server.js`). 검색 · 공유 제목 ‘계정 삭제 | 두고클래스 DOOGO CLASS’ · 대표 주소 `/delete-account`(끝 빗금도 같은 글). 글만 쓰는 곳(`CLASS_LEGAL_HTML` · 약관 팝업 등)은 `[[탈퇴하기]]` 자리를 지워요. 휴대폰에서 탭 줄(4개)이 화면을 넘으면 지금 탭이 보이게 가운데로(`vod.js lgTabFocus` = React 같게).
  - **탈퇴하면 이제 더 지우는 것** (서버 `api/vod-auth.js forgetKeys` · 탈퇴 화면 안내 `vod.js wdInfo` · 공개 안내가 같은 목록 — 시험이 셋을 맞춰 봐요): 예전부터 지우던 회원 정보(이름 · 이메일 · 휴대폰 · 비밀번호 · 포인트 · 쿠폰 · 관심 분야 · 배송지 · 기기 목록 · 이메일 · 카카오 색인)에 더해 **수강 진도 `vp:`** · **수강 후기 `vr:`** · **수강 다짐 `vpl:`** · **두잉고 강의실 기록**(VOD 를 사고 들어간 수강생 `stu:` + 강의실 기록 `prog:` — 1:1 코칭 질문 · 붙인 사진 · 실습 체크 · 학습 노트 · AI 조교 대화) · 찜 · 관심 부업 숫자(집계 `vstat` 에서 한 번만 빼요) · 앱 알림 기기. **남기는 것**: 주문 · 결제 · 환불(5년) · 1:1 문의(3년) · 탈퇴 기록(회원번호 · 가입일 · 탈퇴일 · 고른 이유 — 이름 · 연락처 없이).
  - **순서**: 비밀번호 확인 → 기록 지우기(하나라도 실패하면 회원 정보 · 로그인은 그대로 두고 ‘탈퇴하지 못했어요. 잠시 뒤 다시 해 주세요.’(503) — 다시 누르면 남은 기록부터 이어서) → 카카오 → 회원 정보 · 색인 → 집계 → 알림 기기 → 로그아웃. 서버 없는 로컬 모드(이 브라우저 저장)는 진도 · 찜 · 후기 · 다짐 · 학습 기록을 이 브라우저에서 지워요(두잉고 강의실 기록은 서버에서만).
  - **카카오**: 카카오 쪽 ‘연결된 서비스’까지 끊는 건 선택 환경 변수 `KAKAO_ADMIN_KEY`(어드민 키 · Sensitive)가 있을 때만이에요. **2026-12-16 확인(이름만 봄): 운영에 없어요** → 지금은 두고클래스에 저장한 카카오 연결 정보만 지우고, 탈퇴 화면 · 공개 안내도 그 말만 해요(‘카카오 계정 설정에서 직접 끊을 수 있어요’). 대표님이 Vercel 에 넣고 다시 배포하면 카카오 쪽도 끊겨요(그때 안내 글도 같이 바꿔요).
  - **알고 있는 한계**: 강사 · 코치가 1:1 답변에 붙인 사진 파일은 저장소에 남아요(수강생 기록이 지워져 어디에도 안 보여요) · 보관 기간(5년 · 3년)이 지난 주문 · 문의를 지우는 자동 작업은 아직 없어요 · 서버 백업(최근 40개 돌려 쓰기)에 남은 것은 차례로 밀려 지워져요(공개 안내에 적었어요).
  - **로컬에서 볼 때**: `127.0.0.1` 은 깨끗한 주소 모드가 기본으로 꺼져 있어서(예전 화면) `/delete-account` 를 열면 스토어 첫 화면이 나와요 — 브라우저 저장소에 `dc:clean=1` 을 넣거나 `#/delete-account` 로 열어요. 운영 · 미리보기 주소는 그대로 돼요. 회원 로그인까지 보려면 서버를 `VOD_SERVER_AUTH=1` 로.
  - **시험**: `vod-test` 탈퇴 묶음 ‘기록까지 지우기’(진도 · 후기 · 다짐 · 강의실 기록 지움 · 다른 회원 것은 그대로 · 1:1 문의 · 주문 남김 · 집계는 한 번만 · 기록을 못 지우면 503 · 아무것도 안 바뀜) · 29) 계정 삭제 안내(서버 글 · 목차 대신 글 전체 · 버튼 · 주소 규칙 · 사이트맵 · 바닥 링크 · 서버 목록 = 공개 안내 = 탈퇴 화면 · 탭 줄 가운데) · 영역 `#/delete-account` = 스토어 → 1117개 통과. 화면 확인(로컬 · 예전 화면 · React × PC · 휴대폰): 계정 삭제 탭 · 버튼 → 로그인 전이면 로그인(돌아올 곳 탈퇴 화면) · 로그인했으면 탈퇴 화면 · 휴대폰 탭 줄에 ‘계정 삭제’가 보여요 · 페이지 오류 0. 운영 배포(2026-12-17 · 아래) 뒤 운영 주소 `www.doogoclass.com/delete-account` 가 안내 글을 보내요(제목 ‘계정 삭제 | 두고클래스 DOOGO CLASS’ · 대표 주소 `/delete-account` · 목차 1~6 · 탈퇴 화면 링크 · 사이트맵) — Google Play 데이터 보안의 ‘계정 삭제 URL’에 이 주소를 넣어요.
- **테스트**: `node scripts/vod-test.js` 86) 앱 알아보기(보통 브라우저 그대로 · 앱 사용자 에이전트 · ?app=1 · ?app=0 · 예전 = React 같은 코드) · 아래 메뉴(웹 그대로 · 앱 두잉고 탭) · 강의실 바로가기 · mobile 설정. 화면 확인: 앱 사용자 에이전트로 스토어 → 두잉고 탭(로그인) → 강의실(두고클래스 ↗) → 스토어 → 두잉고 탭(바로 강의실).
  - 앱 푸시 알림 (2026-12-16): `vod-test.js` ‘앱 푸시 알림’ — 가짜 구글 서버로 로그인 확인 · 키 없을 때(등록만 · 보내기 없음) · 화면에 안 나감 · 시험용 서비스 계정 서명 확인 · 기기 5대 · 다른 계정으로 옮김 · 1:1 첫 답변만 · 받을 알림 끄기 · 입금 확인 · 발송 · TEA TIME · 죽은 토큰 지우기(가린 로그) · 401 한 번 새로 · 시험 알림 횟수 제한 · 로그아웃 · 탈퇴 · 키 모양 3가지 · 화면 연결 · Firebase 설정 파일 없는 앱 판(안드로이드 · 아이폰 거절 모양 — 가짜 앱 화면 vm 에서 `app-push.js` 를 그대로 돌려요)은 첫 안내 · 권한 창 · 등록 없이 ‘다음 앱 업데이트부터’ · 설정 파일이 있으면(아이폰 기기 주소가 늦어도) 그대로 안내 → 켜기 → 등록. e2e `apppush`(앱처럼 열고 알림 부품은 가짜): 웹은 그대로 · 첫 안내 한 번 · 알림 받기 → 등록 · 알림 설정(저장 · 다시 열어도 그대로) · 알림 누르면 그 화면(밖 주소는 안 열어요) · 보는 중 알림 · 끄기/켜기(끈 기기는 저절로 다시 등록 안 함) · 예전 화면 = React 같은 모양 · 로그아웃 때 토큰 보냄.
- **운영 배포 (2026-12-17 두 번째 · 대표님 승인 · main `13a1861` · c48c8af 에서 8개 — 카카오 로그인 · 카드사 화면 앱 안에서 deedc4c · 홈 팝업 정식 런칭 티켓 76c55d7 · 스토어 등록 그림 bc4aebd · 후기 · 다짐 ‘신고’ b39b8cd · 처리방침 4차 개정 de90a17 · Firebase 설정 파일 단계 ec50640 · README 2개)**: Vercel 빌드 READY · 일회성 작업 없음(`oneoff.js` · `api/` 안 바뀜) · 운영 확인(로그인 없이 · 읽기만 — GET 말고 다른 요청 · 분석은 막음): 홈 팝업 새 티켓 · /privacy 4차 개정 안내 · 바닥 개정 예정 한 줄(기본 · 예전 화면 · React) · ‘신고’ 코드 들어감(운영엔 아직 공개된 후기 · 다짐이 없어 링크가 보일 자리는 없어요) · 결제수단 값 그대로(`transfer,toss,card,vbank` — 네이버페이 · 카카오페이 ‘준비 중’ 그대로 · 운영 `TOSS_METHODS` 안 바꿈) · 화면 오류 0 · 배포 뒤 서버 오류 없음. 자세한 건 위 팝업 · 신고 · 처리방침 4차 절의 ‘운영 반영’. **앱 껍데기 고침(카카오 로그인 · Firebase 단계)은 웹 배포로는 휴대폰에 들어가지 않아요** — Play 내부 테스트에 새 AAB 를 올려야 해요. main 에 올라가며 app-build 실행 11(push · `13a1861`)이 저절로 돌아 시험용 APK · 출시용 AAB(versionCode 11 · `jar verified` · ‘Firebase 설정: 없음’) · iOS 시뮬레이터 빌드(macOS 대기 약 10분) 세 가지 모두 성공했어요. v11 은 앱 내용이 v10 과 같아서 Play 에는 v10 · v11 어느 쪽을 올려도 돼요(나중에 올리는 판은 번호가 더 커야 해요).
- **운영 배포 (2026-12-17 · 대표님 승인 · main `c48c8af` · b749389 에서 9개 — iOS 프로젝트 · 빌드 자동화 a4295be · 푸시 알림 7d27f37 · 출시용 AAB 10f5b9d · a53c753 · 계정 삭제 안내 · 탈퇴 때 기록까지 지우기 d8a7ee0 · 알림 못 받는 앱 판 f43364e · README 3개)**: Vercel 빌드 READY(약 78초) · 일회성 작업 없음(`oneoff.js` 안 바뀜) · 운영 `/delete-account` 200 · 안내 글(제목 · 대표 주소 · 목차 1~6 · 탈퇴 화면 링크) · 사이트맵에 계정 삭제 · 운영 `app-push.js` 에 ‘다음 앱 업데이트부터’ 안내 · 첫 화면 · `/vod` · `/terms` · `/privacy` 200 · 결제수단 값 그대로(`transfer,toss,card,vbank` · 운영 키 · 네이버페이 · 카카오페이는 ‘준비 중’ 그대로 · 운영 `TOSS_METHODS` 안 바꿈) · 배포 뒤 서버 오류 없음. 웹에서 보이는 변화는 약관 및 정책의 ‘계정 삭제’ 탭 · 바닥 링크 · 탈퇴 화면의 지우는 목록이에요(앱 알림 · 알림 설정은 앱에서만 · `FIREBASE_SA` 가 없어 보내기는 꺼짐). 운영에서 실제 탈퇴는 해 보지 않았어요(미리보기 · 로컬 시험으로 확인).
- **운영 배포 (2026-11-25 · main `85e8e2b` · 770a99b 에서 3개 — 앱 모드 b2349cd · 안드로이드 껍데기 06034db · 상태바 여백 85e8e2b)**: 같은 날 Vercel 프로젝트가 일시정지(‘This deployment is temporarily paused’ · 무료 요금제 사용량 한도로 보여요)돼 다시 켰고, 대표님이 Pro 요금제로 바꾼 뒤 배포. Vercel 빌드 정상(약 72초 · `.vercelignore` 로 `mobile/` 77개 파일 빠짐) · 토스 연결 · 결제 대조 2건 맞음 · 배포 전 백업 · 2부 영역 표 B2~B6 맞음 · 새 일회성 작업 없음 · 빠진 기본값 바뀐 것 없음 · 운영 첫 HTML(React) 머리에 앱 알아보기 스크립트 · 보통 웹은 `viewport-fit=cover` 그대로 · 화면 파일 판 `85e8e2be` · 운영 `vod.js` 에 `VD_TABS` · `DC_APP` 확인 · 배포 뒤 서버 오류 0.

## 과제 검수 — 전체 선택 표시 · 중복 승인 막기 · 승인 취소(검수 대기로) (2026-11-22)

- **문제였던 것** (강사센터 › 과제 검수 · 운영은 React 화면): ① ‘전체 선택’을 누르면 개수(‘7개 선택’)만 바뀌고 줄마다 체크가 안 보였어요 — React 체크 칸이 처음 값만 쓰는 칸이라 다시 그려지지 않았어요(실제 선택과 화면이 달라 모르고 승인할 수 있었어요). ② 일괄 버튼이 탭마다 같아서 ‘승인’ 탭에서 이미 승인된 과제를 또 ‘선택 승인’할 수 있었어요(만든 기능이 아니라 상태를 안 가린 것 — 시각만 바뀜). ③ 실수로 승인하면 되돌릴 방법이 없었어요.
- **체크 표시**: 고른 상태가 바뀌면 체크 칸을 새로 그려요 — 전체 선택 · 해제가 줄마다 그대로 보여요 (`ui/center/Reviews.jsx` key).
- **탭마다 맞는 일괄 버튼** (`admin.js revBulkBtns` = React 같은 함수): 검수 대기 = 선택 보완 요청 · 선택 승인 / 보완 요청 = 선택 보완 요청 취소 · 선택 승인 / **승인 = 선택 보완 요청 · 선택 승인 취소**(‘선택 승인’ 없음) / 전체 = 보완 요청 · 승인. 이미 그 상태인 과제는 건너뛰고 창 · 알림에 개수를 알려 줘요(‘이미 승인된 3개는 그대로 둬요’). 고른 과제가 모두 이미 그 상태면 창 없이 알려 줘요.
- **승인 취소 = 검수 대기로 되돌리기**: 검수 창(과제 열기)에서 승인된 과제는 ‘승인’ 대신 **‘승인 취소’**, 보완 요청한 과제는 ‘보완 요청 취소’(+ ‘보완 요청 고치기’ · ‘승인’). 일괄은 승인 · 보완 요청 탭의 ‘선택 … 취소’. 모두 확인 창을 거쳐요. 되돌리면 강사 결과를 지워 **처음 제출했을 때처럼 ‘검수 대기’** — 수강생 화면의 ‘강사 승인’(또는 ‘보완 요청’) 표시가 사라지고 자동검수 결과만 보여요. 다시 승인 · 보완 요청할 수 있어요. 학생이 다시 해야 하면 ‘보완 요청’(사유 적기)을 쓰면 돼요.
- **중복 승인 막기**: 같은 과제를 두 번 승인하지 않아요(일괄 · 낱개 모두 — 다른 기기에서 먼저 승인했어도 ‘이미 승인된 과제예요’). 검수 결과를 쓰는 곳은 `setReview` 한 곳.
- **검수 기록**: 바꾸거나 되돌릴 때마다 예전 결과를 제출 기록의 `reviewLog`(최근 10개 · 결과 · 누가 · 언제 · 언제 누가 바꿨는지)에 남기고, 검수 창에 ‘검수 기록 n’으로 접어 보여 줘요. 수강생이 자기 기록을 저장해도 검수 결과 · 검수 기록은 서버 값 그대로예요(`api/_lib/access.js keepStaffFields`).
- **데이터**: 기존 제출 · 검수 형식 그대로(필드 하나 추가) · 일회성 작업 없음 — 진행 중인 기수 데이터는 손대지 않아요. 코치(과제 검수 권한)도 같은 버튼을 써요.
- **테스트**: `node scripts/vod-test.js` 70) 승인 → 다시 승인 안 됨 → 승인 취소(기록) → 보완 요청 · 고치기 → 기록 10개 · 탭별 버튼 · 검수 창 버튼 · React 같은 함수 · 서버(수강생은 못 바꿈 · 강사는 취소 저장) / e2e `classroom` 4~6단계(React 화면: 승인 탭 버튼 · 전체 선택 체크 · 승인 취소 → 검수 대기 · 수강생 화면에서 ‘강사 승인’ 사라짐) · `reactct`(예전 화면 = React 같은 모양).
- **운영 배포 (2026-11-22 · main `0ef124f`)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음 · 배포 전 백업) · 새 일회성 작업 없음(진행 중인 기수 데이터 그대로) · 화면 파일 판 `0ef124f9` · 운영 `admin.js` 에 `revBulkBtns · setReview · review-undo · rev-bulk-undo · reviewLog` 확인 · 배포 뒤 서버 오류 0.
- **‘검수자’ 칸 (2026-11-24 · 대표님 요청)**: 과제 검수 표 **과제 → 검수자 → 제출** 순서로 칸 하나 추가. 이 과제를 검수한 사람 이름을 보여 줘요 — 다시 낸 제출까지 모든 제출의 지금 검수 결과 + 검수 기록(`reviewLog` · 바뀌기 전 결과)에서 **먼저 검수한 사람부터, 같은 사람은 한 번만** ‘김OO · 이OO’(보통 1명). 표에는 이름만(‘ 코치’ · ‘ 강사’ · ‘ (운영팀)’ 뺌), 마우스를 올리면 전체(‘김OO 코치 · 이OO 강사’). 승인 취소만 한 사람은 넣지 않아요(검수 결과를 쓴 사람만) · 아직 아무도 검수 안 했거나 이름 없이 저장된 예전 검수는 —. `admin.js revWho · revWhoName · revWhoHtml` = React `ui/center/Reviews.jsx`(같은 `A.revWho`) · 스타일 `.a-rev-who`. 데이터 · 일회성 작업 없음(이미 저장된 `review.by` · `reviewLog` 로 바로 보여요). 테스트 85) · e2e `classroom`(검수 전 — · 승인 뒤 이름 · React 칸 순서).
- **수강생에게 보이는 곳** (바뀐 것 없음 · 참고): 과제 화면 제출 버튼 아래 결과 칸 맨 위에 **‘강사님이 승인했어요’ + 날짜 · 남긴 말**(강사 테마 색 상자) 또는 노란 상자 **‘강사님이 보완을 요청했어요’ + 남긴 말**(링크는 파란 글씨) · 그 아래 자동검수 결과(흐리게) · 오른쪽 ‘제출 이력’ 배지(강사 승인 / 보완 요청) · 과제 목록 카드 배지(‘강사 승인’ / ‘강사 보완 요청’) · 왼쪽 메뉴 ‘과제 · 미션’ 옆에 아직 안 본 보완 요청 개수. 코치가 검수해도 수강생 화면엔 ‘강사님이’로 보여요(검수자 이름은 수강생에게 안 보여요).
- **운영 배포 (2026-11-24 · main `0e75156` — 결제 수단 배지 `b6db2ef` 와 같이)**: Vercel 빌드 정상(약 1분 20초) · 새 일회성 작업 없음 · 운영 `admin.js` 에 `revWho · <th>검수자</th> · revWhoHtml` · `admin.css .a-rev-who` 확인 · 운영 `vod.js` 에 `PAY_SOON [naver, kakao]` · 배지 그림 `pay-npay.png · pay-kakaopay.png`(200) · `vod.css` 배지 높이(토스페이 15px · N Pay 17px · 카카오페이 20px · 준비 중 흐리게) 확인 · `/api/vod-config` 결제 수단 `transfer · toss · card` + 에스크로 on 그대로(네이버페이 · 카카오페이는 ‘준비 중’ · 눌리지 않음) · 배포 뒤 서버 오류 0.

## 로딩 화면 — 두잉고 쪽은 두잉고 로딩 · 두고클래스 쪽은 그대로 · 서비스를 옮기면 ‘OO로 이동중입니다’ (2026-11-22)

- **왜**: 두고클래스(스토어)에서 두잉고로 넘어갈 때 DOOGO CLASS 로딩 화면이 떠서 어느 서비스로 가는지 헷갈렸어요(대표님 휴대폰 화면). 로딩 화면이 그려지는 곳이 4곳(index.html 첫 화면 · main.js 영역 이동 · React 첫 화면 · React 영역 이동)인데 모두 DOOGO CLASS 로 고정돼 있었어요.
- **쪽 나누기** (`areas.js` — 영역 규칙 바로 옆): 두고클래스 = 스토어 · 회원 · 약관(영역 vod · `/vod/dg` 포함) / 두잉고 = 두잉고 소개(`/doinggo` · 사용법) · 강의실 · 강의실 로그인 · VOD 강의실 · 강사 소개(`/p`) · 무료강의(`/free`) / 강사센터는 두 서비스가 같이 써서 **머리 로고와 같은 쪽**(LIVE 강사 · 코치 · 패밀리 · 마스터 두잉고 탭 = 두잉고, VOD 트랙 · 마스터 두고클래스 탭 = 두고클래스 — `admin.js` · `ui/center/Shell.jsx` 가 그릴 때 쿠키 `dc_ct` 에 기억 · 처음 오면 정하지 않음 → 지금 쪽 그대로).
- **로딩 화면**: 그 쪽 글자 로고(두잉고 96×36 · DOOGO CLASS 156×20 그대로) + 진행 막대 + ‘로딩중입니다’. 다른 서비스로 옮겨 가면 **옮겨 갈 쪽 로고 + ‘두잉고로 이동중입니다’ / ‘두고클래스로 이동중입니다’**.
  - 첫 화면: 예전 화면은 index.html 첫 로딩 화면 바로 뒤 스크립트(`DC_AREA.bootFix`)가 그려지기 전에 바꿔요 · React 화면은 서버(`app/(react)/n/[[...path]]/page.js` → `shared/screens.js bootOf`)가 주소 · 쿠키로 정해 처음부터 맞게(서버 화면 = 브라우저 첫 화면 · 화면 맞추기 경고 없음).
  - 페이지를 새로 부르는 이동(스토어 ↔ 두잉고 소개 등 · `main.js moveArea`): 떠나기 전 화면에 안내 → 쿠키 `dc_boot`(‘쪽|m|주소’ · 20초 · 그 주소에서만 써요)로 **새 페이지 첫 로딩 화면도 같은 안내** → 새 페이지가 읽고 바로 지워요.
  - 새로 부르지 않고 바로 바뀌는 이동(React 스토어 ↔ 두잉고 강의실 · 강의실 로그인): 화면 위에 0.65초 같은 안내 덮개(`moveCover` · 누르기 · 스크롤은 막지 않고 정해진 시간 뒤 꼭 사라져요).
  - 같은 사이트 일반 링크(`#/…` 가 아닌 `/vod/my/classes` 등)로 다른 서비스 페이지를 열 때도 안내 + 쿠키 (새 창 · 내려받기 · 파일 · 같은 페이지 · 저장 안 한 편집은 건드리지 않음 · 뒤로 가기로 이 페이지가 돌아오면 덮개를 치워요).
  - 같은 서비스 안에서 옮기면 지금처럼 ‘로딩중입니다’(덮개 없음) · 서버 연결 실패 화면도 그 쪽 로고.
- **테스트**: `node scripts/vod-test.js` 71) 쪽 나누기(주소 16개) · 강사센터 기억(바뀔 때만 쿠키) · 문구 · 첫 로딩 쪽(쿠키는 그 주소에서만 · 깨진 쿠키 무시) · index.html bootFix · React 화면 27개 서버 규칙 = 예전 화면 규칙 · page.js · App.jsx · main.js · CSS (779개 통과). 시험 DB · Next.js 서버 · 휴대폰 화면으로 16가지 확인: 스토어 → 두잉고(떠나기 전 · 새 페이지 첫 로딩 모두 두잉고 로고 + ‘두잉고로 이동중입니다’) · 두잉고 → 스토어(DOOGO CLASS + ‘두고클래스로 이동중입니다’ · React 서버 화면도) · 바로 연 스토어(그대로) · 강의실 로그인(두잉고 ‘로딩중입니다’) · 바로 바뀌는 이동 덮개(0.65초 · 누르기 그대로 · 같은 쪽 이동엔 없음) · 일반 링크 · LIVE 강사 강사센터(두잉고 로딩) · 화면 오류 · React 경고 0. e2e(Next.js 서버) 전체 14개 묶음 273개 통과 + **새 상시 테스트 `brand`**(`scripts/e2e/specs/brand.js` · run.js 목록에 추가 — 첫 데이터를 잠깐 늦춰 로딩 화면을 확인) 12/12.
- **운영 배포 (2026-11-22 · main `d2096c2`)**: Vercel 빌드 정상(2부 영역 표 B2~B6 맞음 · 배포 전 백업) · 새 일회성 작업 없음 · 화면 파일 판 `d2096c28` · 운영 `areas.js` 에 쪽 나누기 · bootFix 확인 · 운영 `/login`(React 서버 화면) 첫 로딩 = 두잉고 로고 + ‘로딩중입니다’(서버가 넘긴 쪽 `dg`) · 배포 뒤 서버 오류 0.

## 메뉴 이름 ‘라이브 다시보기’ → ‘정규교육 다시보기’ — 강사센터 · 수강생 함께 (2026-11-23)

- **무엇**: 같은 메뉴(주소 `#/replays` · 키 `replays`)의 이름만 바꿨어요 — 기능 · 주소 · 올린 영상 · 수강생 ‘다 봤어요’ 기록은 그대로.
- **수강생**: 왼쪽 메뉴 · 휴대폰 ‘전체’ 메뉴 · 화면 제목 · AI 조교 답의 메뉴 이름이 **‘정규교육 다시보기’** (기본 이름 `shared/data-rules.js STUDENT_MENUS` 한 곳 — 예전 화면 = React 같은 값).
  - 강사마다 저장된 메뉴 구성에 예전 이름 ‘라이브 다시보기’ · ‘보충 강의’가 들어 있으면 읽을 때 지우고 새 기본 이름을 써요(`OLD_MENU_LABELS.replays` · 일회성 작업 없음). ‘보충 강의’는 예전 정리 코드(`mainLecV1`)가 문대표 메뉴에 자동으로 붙이던 이름이라 그 줄도 뺐어요. 강사님이 메뉴 구성에서 직접 바꾼 다른 이름은 그대로.
- **강사센터**: 왼쪽 메뉴 · 화면 제목 · 안내(‘수강생 ‘정규교육 다시보기’에 주차별로 모여요’) · 편집 창(‘정규교육 다시보기 추가 · 수정 · 복사’) · 코치 권한 목록 · VOD 버전 메뉴 구성 안내 · 시작 가이드 예시 (예전 화면 `admin.js` = React `ui/center/Content.jsx · Content2.jsx · Menus.jsx`).
- **그대로 둔 것**: 강사님이 쓴 공지 · FAQ 본문의 ‘라이브 다시보기’ 글(저장된 내용이라 손대지 않아요) · 화면 안내 문구(예: 메인 강의가 다른 강의실에 있는 강사는 ‘메인 강의 외에 … 보충 강의예요’ — 이 글은 아래 ‘정규교육 다시보기 화면 문구’에서 바꿨어요) · 편집 칸 이름(‘라이브 날짜’ 등). 새 강사 기본 FAQ · 체험 데이터 글만 새 이름으로.
- **테스트**: `node scripts/vod-test.js` 73) 강사센터 · 수강생 이름 · 보이는 글에 예전 이름 없음 · 저장된 예전 이름(라이브 다시보기 · 보충 강의) → 새 이름(직접 바꾼 이름은 그대로) (787개 통과) / e2e `reactdg` 1-13b) 수강생 · 강사센터 왼쪽 메뉴 · 화면 제목 = ‘정규교육 다시보기’ (예전 화면 · React 모두).
- **강사센터 로그인 바로가기 카드**: 같은 날 새 디자인(세로 타일) 시안을 만들었다가 대표님이 이전 디자인이 낫다고 하셔서 되돌렸어요 — 코드 변경 없음(2026-11-14 디자인 그대로).
- **운영 배포 (2026-11-23 · main `5c2a661`)**: e2e `reactdg` 38 · `reactct` 14 · `center` 6 통과 뒤 배포 · Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 새 일회성 작업 없음 · 빠진 기본값 채우기 ‘바뀐 것 없음’(저장된 데이터는 그대로) · 운영 `shared/data-rules.js`(기본 이름 · 예전 이름 목록) · `admin.js`(강사센터 메뉴 · 편집 창 · 화면 제목)에 새 이름 확인 · 로그인 바로가기는 예전 디자인 그대로 · 배포 뒤 서버 오류 0.

## 정규교육 다시보기 ‘볼 수 있는 마지막 날’ — 지나면 자물쇠 · 재생 안 됨 (2026-11-23)

- **왜**: 메인 강의를 아이비클래스에서도 듣지만 녹화본을 두잉고에도 올려요. 아이비클래스는 기수마다 정해진 날까지만 볼 수 있어서(예: 2기 6개월 · 원래 3개월) 두잉고도 같은 날까지만 보이게.
- **강사센터** (편집 창 = 예전 화면 · React 같은 창): 정규교육 다시보기 편집 창 ‘라이브 날짜’ 아래 **‘볼 수 있는 마지막 날 (선택)’** 날짜 칸(`until` · 그 날 포함) + 빠른 버튼 **라이브 날짜 + 3개월 · + 6개월 · 지우기 (기한 없음)**. 목록에 ‘~월.일까지’ / 지나면 ‘기간 끝남 · 잠김’ (`admin.js untilPill` = React `Content2.jsx`).
- **수강생** (예전 화면 `app.js` = React `ui/dg/More.jsx`): 목록 카드는 재생 표시 대신 **자물쇠** · 흐린 썸네일 · ‘시청 기간 끝남’, 남은 영상은 ‘~월.일까지’. 상세는 재생기 · 핵심 정리 · 자료 · ‘다 봤어요’ 대신 **‘시청 기간이 끝났어요 · 이 영상은 OOOO.OO.OO까지 볼 수 있었어요’**. 남은 영상 상세 제목 아래 ‘OOOO.OO.OO까지 볼 수 있어요’.
- **서버** (`api/_lib/access.js studentContent`): 수강생에게는 마지막 날이 지난 영상의 **영상 주소 · 핵심 정리 · 자료를 아예 보내지 않아요**(제목 · 주차 · 날짜 · 길이 · 마지막 날 + `locked`만) — 화면을 고쳐도 재생할 수 없어요. 강사 · 코치 · 마스터는 그대로 다 받아요. 날짜는 한국 날짜(`shared/dates.js untilPassed` — 서버 · 화면 같은 계산).
- **그대로**: 칸을 비운 영상(지금 올라간 영상 전부)은 지금처럼 계속 볼 수 있어요 · 일회성 작업 없음.
- **테스트**: `node scripts/vod-test.js` 75) 날짜 계산 · 서버가 빼는 칸 · 역할별 · 화면 계산 · 강사센터 · 수강생 (796개 통과) / e2e `center` 1-2) 빠른 버튼 · 지난 날짜 저장 → 강사센터 목록 · 수강생 목록 자물쇠 · 상세 잠김(예전 화면 · React) · 서버 응답에 영상 주소 없음 → 지우기.
- **운영 배포 (2026-11-23 · main `14426f5` — 아래 ‘두잉고 소개 강사 목록 ON/OFF’와 함께)**: e2e `center` 9 · `store` 14 · `logins` 24 · `routes` 51 · `reactdg` 38 · `reactct` 14 통과 뒤 배포 · Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 일회성 작업 `2026-11-23-choi-home-off` 완료(문서 1개 · `homeOff: true` · 운영 중 그대로) · 빠진 기본값 채우기 ‘바뀐 것 없음’ · 운영 bootstrap 버전 `14426f5f` · `ins:choi.homeOff` true 확인 · 배포 뒤 서버 오류 0.

## 두잉고 소개 강사 목록 ON/OFF — 강사 choi 는 OFF (2026-11-23)

- **스위치**: 마스터 › 강사 플랫폼 관리 › 수정 창에 **‘두잉고 소개 · 수강생 로그인 강사 목록에 보이기’** 체크 (강사 계정 `homeOff` — 체크를 빼면 `homeOff: true`). 표 상태 칸에 ‘소개 목록 OFF’ (예전 화면 `admin.js` = React `ui/center/Master.jsx`).
- **OFF 이면**: 두잉고 소개(`/doinggo`) ‘지금 두잉고로 강의하는 강사님’ 카드(LIVE 강사 · VOD 강사 카드 모두 · `home.js classes · vodOnly`) · 수강생 로그인 강사 고르기(예전 화면 · 두고클래스 로그인 카드의 두잉고 탭 · `app.js pickList`)에서만 빠져요.
- **그대로**: 계정 상태(운영 중) · 강사센터 · 콘텐츠 · 기수 · 주소로 들어오는 로그인(`#/login?ins=…`) · 스토어 클래스 · 이미 산 회원의 두잉고 VOD 강의실.
  - ‘운영 중지(paused)’는 쓰지 않았어요 — 그러면 이 계정에 연결된 스토어 클래스를 산 회원의 두잉고 VOD 강의실까지 막혀요(시험 e2e `store` 에서 확인).
- **강사 choi**: 일회성 작업 `2026-11-23-choi-home-off` 가 `homeOff: true` (이미 숨김이면 그대로 · 운영 배포 main `14426f5` 에서 완료). 운영 데이터: 두잉고 기수 0개(커리큘럼 4주만) · 스토어에 이 계정에 연결된 클래스 5개(스토어에선 다른 크리에이터 이름) — 스토어는 아래 ‘두고클래스 스토어 숨김’.
- **테스트**: `node scripts/vod-test.js` 74) homeOff 만 · 보이는 목록에서만 빠짐 · 마스터 체크 / 14) 배포 작업 실행 확인.
- **OFF 강사의 강사 소개 · 무료강의 페이지 (같은 날 추가 · 대표님: 지우지 말고 OFF 로)**: `homeOff` 이면 `/p/<강사>` · `/free/<강사>` 가 방문자에게 **‘준비 중인 페이지예요’** (`landing.js renderPage · renderFree`) — 내용은 지우지 않아요. 마스터 · 그 강사는 ‘두잉고 소개 목록 OFF 상태예요 …’ 안내 띠와 함께 그대로 봐요(`.lp-off` · `.fc-off`). 서버 공유 미리보기(`pagemeta.js landingPage · freePage`)를 만들지 않고 사이트맵에서도 빼요. 강의 둘러보기(`#/p`) 목록 · 스토어의 두잉고 무료 LIVE · 기수 강의 카드(`vod.js liveItems · premiumItems`) · 클래스 상세 ‘두잉고 기수 강의’ 링크(예전 화면 = React `ui/store/ProductPage.jsx`) · 수강생 로그인 ‘강사 소개 보기’(예전 화면 = React `ui/dg/Login.jsx`)에서도 빠져요. 체크를 다시 켜면 모두 그대로 돌아와요. 테스트: `vod-test` 78) / e2e `center` 1-4) 방문자 ‘준비 중’ · 마스터 OFF 안내 띠. **운영 배포 (2026-11-23 · main `1457128`)**: 사이트맵에서 `/p/choi` · `/free/choi` 빠짐 확인 (다른 강사 소개 · 무료강의 주소는 그대로).

## 버그: 마스터 › 강사 입점 문의 카드를 펼치면 화면 전체가 ‘This page couldn't load’ (2026-11-23)

- **증상**: 운영(React 화면)에서 두고 파트너스 지원서 카드(‘다음 차례’ 줄)를 누르면 페이지가 통째로 오류. 예전 화면은 정상.
- **원인**: React `ui/center/MasterInq.jsx` 가 예전 `admin.js` 의 ‘제안서 메일’ 칸 조각 `inqDeckTx` 를 `window.ADM` 으로 부르는데, admin.js 가 그 이름을 내보내지 않았어요. 운영은 메일 발송이 아직 연결 전이라 두고 파트너스 지원서마다 `deckMail`(못 보냄 · 메일 연결 전)이 남아 그 칸이 그려지면서 `n.inqDeckTx is not a function`.
- **고침**: `window.ADM` 에 `inqDeckTx` 추가 (화면 · 데이터는 그대로).
- **배포 전 임시 방법**: 그 브라우저 주소 뒤에 `?dc_next=off` → 그 브라우저만 예전 화면(정상). 배포 뒤 `?dc_next=` (빈 값)으로 원래대로.
- **다시 안 나게**: `vod-test` 81) React 화면(ui/)이 `A = ADM()` 로 부르는 이름이 모두 `window.ADM` 에 있는지 검사 (ui/App.jsx 가 실행 중에 채우는 `last` 만 예외) / e2e `center` 1-5) 두고 파트너스 지원서를 넣고 카드 펼치기 (예전 화면 = React · 페이지 오류 없음 · 제안서 메일 · 지원서 칸).
- **운영 배포 (2026-11-23 · main `1457128`)**: 운영 `admin.js` 에 `inqDeckTx` 가 내보내진 것 확인 · 서버 오류 0. 임시 방법(`?dc_next=off`)을 쓴 브라우저는 주소 뒤 `?dc_next=` 로 원래(React) 화면으로.

## 두고클래스 회원 탈퇴 — 마이페이지에서 스스로 (카카오 1초 가입 포함 · 2026-11-24)

- **왜**: 대표님 요청 — 카카오로 1초 가입한 회원이 탈퇴하고 싶다는데 화면에 탈퇴 메뉴가 없었어요 (서버 `vod-auth withdraw` 는 있었지만 누를 곳이 없었어요). 회원 정보 수정 쪽에 소비자 · 수강생이 원할 때 탈퇴할 수 있게.
- **어디서**: 마이페이지 › 계정 메뉴 **‘회원 탈퇴’** (`#/vod/my/withdraw`) + 회원 정보 수정 맨 아래 ‘가입일’ 줄 오른쪽 작은 ‘회원 탈퇴’ 링크 (예전 화면 `vod.js wdBody` = React `ui/store/MyTabs2.jsx Withdraw`).
- **탈퇴 화면**: ‘DOOGO CLASS를 떠나시나요?’ → 남는 것 · 지워지는 것 목록(수강 중인 강의 N개 · 쿠폰 · 포인트 · 결제 · 환불 기록 5년 보관 · 카카오 로그인 · 다시 가입 — 2026-12-16 부터 진도 · 찜 · 후기 · 다짐 · 강의실 코칭 질문 · 1:1 문의 3년, 카카오는 ‘두고클래스에 저장한 연결 정보를 지워요’) · 입금 대기 주문이 있으면 빨간 안내 · 환불은 탈퇴 전에 신청하라는 안내 →
  떠나는 이유(선택 · 정해 둔 6개 보기만 — 자유 글 · 개인정보는 받지 않아요) · **비밀번호 확인**(카카오로 가입해 비밀번호가 없는 계정은 확인 없이) · 동의 체크 → ‘회원 탈퇴’(빨강) · 취소. 체험 계정은 버튼이 꺼져 있어요.
- **탈퇴하면** (서버 `api/vod-auth.js withdraw`): 이름 · 이메일 · 휴대폰 · 비밀번호 · 포인트 · 쿠폰을 지우고 `탈퇴 회원 · withdrawnAt · withdrawWhy` 만 남겨요 · 이메일 · 카카오 색인을 지우고 카카오 쪽 연결 끊기(`KAKAO_ADMIN_KEY` 가 있을 때만 — 2026-12-16 운영에 없음) · 바로 로그아웃 → 스토어 첫 화면 · ‘탈퇴했어요’ 안내. 주문은 회원번호와 함께 그대로(전자상거래법 5년). **2026-12-16 부터 진도 · 후기 · 다짐 · 두잉고 강의실 기록도 지워요** — 위 ‘앱 출시’ › ‘계정 삭제 안내 · 탈퇴 때 기록까지 지우기’.
- **고친 버그** (`api/_lib/vod.js create`): 지운 색인이 빈 줄로 남아 있어 **탈퇴한 이메일 · 카카오로 다시 가입하면 ‘이미 가입한 이메일’로 막혔어요** (카카오 연결 끊기 뒤 다시 연결도 같은 문제). 이제 빈 줄은 다시 써요.
- **마스터**: 회원 간단 목록(후기 · 다짐 · 문의 › 회원) 상태 칸 **‘탈퇴 · 떠난 이유’** · 이용 중지 버튼 숨김 / 회원 DB 단계에 **‘탈퇴’** (맨 뒤 · 활성 회원 숫자에서 빼요) (예전 화면 `admin.js` = React `MasterDc.jsx · MasterCrm.jsx`).
- **테스트**: `vod-test` 탈퇴 묶음(비밀번호 틀림 · 탈퇴 · 로그아웃 · 다시 로그인 안 됨 · 마스터에 이유만 · 같은 이메일로 다시 가입 · 보기에 없는 이유는 버림 · 회원 수에서 빠짐 — SQLite · Postgres) · 84) 화면 연결 / e2e `store` 10) 회원 정보 수정 → 탈퇴 화면 → 동의 · 비밀번호 확인 → 탈퇴 → 마스터 목록 (예전 화면 · React).

## /vod/about 소개 화면 개편 — ‘회원’ 숫자 · 사진 슬라이드 · 강사진 한 줄 슬라이드 (2026-11-24)

- **왜**: 대표님 요청 — 맨 위 ‘누적 수강생’을 ‘회원’으로(더 후킹되게) · 01~03 슬라이드 카드를 이미지로 · 그 영역을 더 크게 · ‘강의를 듣고 나면’에도 이미지 · 아래 여백 줄이기 · 강사진 사진을 좌우로 넘기게.
- **‘회원 N명+’** (`vod.js aboutView members`): 회원 문서는 비공개라 화면이 셀 수 없어서, 서버가 처음 불러오기(`/api/bootstrap` · since 없음)에 `pub.members` 를 같이 보내요 — 탈퇴 · 이용 중지 · 체험 계정은 빼고 · 서버 인스턴스마다 10분 기억(`api/bootstrap.js pubStats`). 서버 없는 로컬은 이 기기 데이터로.
- **사진 슬라이드** (`AB_SLIDES` 6칸: 작은 글씨 · 큰 글씨 · 설명 · 사진 · 사진 설명 · 휴대폰 사진 위치): 연두 글자 카드 → **사진 카드**(PC 4:3 크게 · 왼쪽 글 5 : 오른쪽 카드 7 · 태블릿 16:10 · 휴대폰 4:5) · 아래쪽 어둡게 깔고 흰 큰 글씨 · 위 왼쪽 연두 ‘01 / 03’. 사진 3장을 다 깔고 지금 것만 보여 줘서 넘길 때 빈 화면이 없어요 (`abCard` = React `AbCard`).
- **‘강의를 듣고 나면’**: 제목 오른쪽에 사진(귤 · 상품 · 마진 계산 책상) · 아래 여백 96 → 60px(휴대폰 44px).
- **강사진**: 4명 고정 그리드 → **모든 강사 한 줄 슬라이드** (홈 강사진과 같은 장치: 좌우 화살표 · 마우스 끌기 · 휴대폰 밀기 · 아래 막대 · `id="ab-r-teach"`). React 부품 `Prog · TeachArrows` 는 `ui/store/Rail.jsx` 하나로 옮겨 홈 · 소개가 같이 써요.
- **사진**: `assets/vod/about-slide-1~3.webp · about-learn.webp` (AI로 만든 예시 이미지 · 각 35~67KB) — 사진 설명(alt)에 ‘AI 예시 이미지’.
- **테스트**: `vod-test` 84) 숫자 · 사진 파일 · 슬라이드 · 사진 · 강사진 슬라이드 연결(예전 화면 = React) · 서버 회원 수(가입 +1 · 탈퇴 −1 · since 때는 안 셈) / e2e `react` 소개 화면 비교(PC · 휴대폰 · 슬라이드 넘기기 — 예전 화면 = React) · `routes`.
- **운영 배포 (2026-11-24 · main `3d8abc2` · 회원 탈퇴와 함께)**: 대표님 ‘테스트 끝나면 스크린샷 보여주고 배포’ — 시험 vod-test 837(SQLite) · 842(Postgres) · e2e store 21 · react 47 · routes 51 · reactct 14 통과 뒤 배포. 운영 확인: 빌드 READY(icn1) · 판 `3d8abc20` · 공개 숫자 `pub.members = 26`(소개 화면 ‘26명+ 회원’) · 사진 4장 200 · `vod.css` · `vod.js` 새 코드 · 서버 오류 0. 운영 공개 데이터로 그린 화면: 회원 26 · 강사 5 · 클래스 8 · 강사진 5명 한 줄 슬라이드.

## 1:1 요청 답변 — 긴 답 전체 보이기 · 누가 답했는지 · 답글 여러 개 (2026-11-24)

- **왜**: 대표님 요청 — 강사센터 1:1 요청 답변이 길면 답변 칸(글 상자) 안에서 잘려 보이고, 누가 답했는지 강사 · 코치 · 수강생이 다 알 수 있게, 그리고 코치가 답한 뒤 강사가 한 번 더 쓰면 답글이 2개 · 3개로 이어지게.
- **데이터** (`db.js DB.qThread · qLastAt` — 화면 공용): 첫 답변은 예전 그대로(`answer · answeredBy · answeredAt · answeredById`, 고치면 `answerEditedAt · answerEditedBy`) · 그 아래 답글은 `replies: [{ id, body, at, by, byId, role, editedAt?, editedBy? }]`. 예전 답변은 그대로 첫 답변으로 보여요 (옮길 데이터 없음).
- **강사센터** (`admin.js qThreadHtml` — 1:1 요청 답변 · 마스터 강의실 1:1 문의 내역 · 1:1 코칭 답변 세 곳 공용, React `ui/center` Questions · Master2 · VodPages2 도 같은 HTML):
  - 답을 글 상자 대신 **글 그대로 전부** 보여 줘요(줄바꿈 · 주소 링크 그대로). 글마다 **쓴 사람(○○ 강사 · ○○ 코치 · 운영팀) · 답변/답글 · 시각 · 수정됨**.
  - 첫 답변이 없으면 ‘답변 등록’, 있으면 아래 칸이 **‘답글 달기’** — 다른 사람이 먼저 답했어도 덮어쓰지 않고 답글로 이어져요. 답글은 들여서 이어진 선과 함께.
  - **수정 · 지우기**: 글마다 ‘수정’(팝업에서 글 길이만큼 큰 칸) · 답글은 ‘지우기’도. 코치는 자기 글만, 강사 · 운영팀은 모두 고칠 수 있어요. 첫 답변은 지우지 않고 고치기만.
  - 답 쓰는 칸 · 고치기 칸 · 과제 검수 ‘수강생에게 남길 말’ 칸은 글 길이만큼 늘어나요(처음 열 때도 · 쓰는 동안도).
- **수강생 화면** (`app.js` 요청 상세 = React `ui/dg/Board.jsx`): ‘강사 답변’ 대신 ‘답변’(2개 이상이면 ‘답변 N개’) — 카드마다 쓴 사람 이름 · 시각 · 수정됨, 답글은 ‘답글’ 표시와 함께 들여서. 목록의 답변 수 = 답변 + 답글. 새 답글 · 고친 답도 ‘새 답변’ 표시(`qLastAt`).
- **서버** (`api/_lib/access.js ANSWER_KEYS`): 수강생은 답변 · 답글 · 고친 기록(`replies · answerEditedAt · answerEditedBy`)을 못 바꿔요 — 보낸 값은 버리고 서버 값 그대로 (읽음 표시는 수강생 것).
- **테스트**: `vod-test` 83) qThread · qLastAt · 서버 보호(수강생 위조 버림 · 강사 저장) · 세 곳 같은 스레드 · 수강생 화면 / e2e `center` 1-3b) 수강생 요청 → 강사 긴 답변(508자 그대로) → 마스터 강의실 1:1 문의 내역에서 답글 → 답글 고치기(수정됨) → 강사센터 · 수강생 화면 ‘답변 2개’ · 쓴 사람 · 시각 (예전 화면 = React · 시험 수강생은 체험 계정이라 한 번만 로그인한 창으로 확인).
- **운영 배포 (2026-11-24 · main `d18c7bf` + `0659526`)**: 대표님 ‘테스트 끝나면 바로 배포’ — 답글 글씨 색(수강생 화면 ‘RE’ 표시 모양과 겹침) 고침 `0659526` 까지 · 서버 오류 0.

## 두고클래스 스토어 팝업 — 정식 런칭 안내 (와디즈 메인 팝업처럼 · 2026-11-24)

- **2026-12-17 바뀜**: 지금 글 · 모양은 위 ‘스토어 팝업 — 12월 31일 (목) 정식 런칭 티켓’ 칸이에요(토스 그림 · 심사 안내 빠짐 · 마스터 카드 ‘달력 카드 · D-day 보이기’ · ‘런칭 날짜’). 아래는 처음 만든 때 기록.
- **왜**: 대표님 요청 — 스토어에 들어오면 ‘두고클래스 정식 런칭은 12월 중순 · 지금 토스페이먼츠와 PG 심사 중 · 더 좋은 모습으로 만나뵙겠습니다’를 와디즈 메인 팝업처럼 보여 주기 (토스페이먼츠 이미지 함께).
- **모양** (`vod.css .vd-pop*`): 화면 가운데 정사각 카드(남색 → 파랑) · 위 작은 머리말 ‘두고클래스 정식 런칭 안내’ · 큰 제목 ‘정식 런칭은 / 12월 중순에 시작됩니다’ · 설명 2줄 · 흰 버튼 ‘클래스 둘러보기’(누르면 닫혀요) · 오른쪽 아래 기울어진 토스페이먼츠 이미지(`assets/vod/pop-tosspayments.png`) · 오른쪽 위 X · 카드 아래 ‘오늘 그만 보기’. 휴대폰은 화면 폭에 맞게 줄어요 · 움직임 줄이기 설정이면 애니메이션 없이.
- **언제 뜨나** (`vod.js popCheck` — 예전 화면 `render()` · React `ui/store/Shell.jsx` 가 같이 불러요 · 본문 `#root` 바깥 `#vd-pop-root` 에 그려요): 스토어 홈 · 클래스 목록 · 검색 · 상세 · 강사진 · 소개 · 두잉고 클래스 고르기에서 **켜져 있고 노출 마지막 날 전**이면. 결제 · 로그인 · 마이페이지 · 강의실에는 안 떠요.
  - X · 버튼 · 바깥 누르기 · Esc = 이번 방문(브라우저 탭) 동안 안 떠요 (`sessionStorage dc_pop_x`) · ‘오늘 그만 보기’ = 오늘(한국 날짜) 하루 안 떠요 (`localStorage dc_pop_until`).
  - 주소 끝에 `?pop=1` 을 붙이면 꺼져 있어도 · 닫았어도 미리보기로 떠요 (예: `/vod?pop=1`).
- **마스터에서 끄기 · 문구 바꾸기**: 마스터 › DOOGO CLASS › **VOD 전시 · 쿠폰 · 설정** › ‘스토어 팝업’ 카드 — 켜기 스위치 · 작은 머리말 · 큰 제목 · 설명(줄바꿈 그대로) · 버튼 글자 · 노출 마지막 날(비우면 끌 때까지) · ‘토스페이먼츠 이미지 보이기’ · ‘팝업 미리보기’. 칸을 비우면 기본 문구(`vod.js POP_DEF`)로 떠요. 저장 위치 `meta.vod.popup` (예전 화면 · React 같은 카드 — `admin.js vdPopCard`).
- **일회성 작업 `2026-11-24-store-pop-on`** (`oneoff.js storePopOn`): 배포 때 `popup = { on: true }` (문구는 기본값). 마스터가 이미 팝업을 켜거나 꺼 뒀으면 그대로.
- **테스트**: `vod-test` 14) 배포 작업이 켬 · 82) 작업(처음 · 두 번째 · 마스터가 꺼 둔 것 · 데이터 없음) · 기본 문구 · 이미지 파일 · 안 뜨는 화면 · 예전 화면 = React 연결 · 마스터 카드 / e2e `store` 9) 첫 화면에 뜸(문구 · 이미지 · 오늘 그만 보기 · 뒤 화면 스크롤 막기) · X = 이번 방문 · Esc · ‘오늘 그만 보기’ = 오늘 하루 · 로그인 화면엔 안 뜸 · 마스터 스위치 끄면 안 뜨고 켜면 뜸 (예전 화면 = React). 다른 e2e 는 팝업이 화면을 가리지 않게 ‘오늘 그만 보기’ 상태로 시작해요 (`scripts/e2e/lib.js newPage({ pop: true })` 만 팝업이 떠요).
- **운영 배포 (2026-11-24 · main `e4e58f6`)**: 일회성 작업 `2026-11-24-store-pop-on` 완료 · 문서 1개(`popup = { on: true }` · 기본 문구) · 운영 `vod.css` 에 팝업 모양 확인 · 서버 오류 0.

## 두잉고 수강생 도움 카드 — ‘상담은 강사님 카카오 오픈채팅에서’ (2026-11-24)

- **왜**: 대표님 요청 — 수강생 두잉고에서는 1:1 문의만 받고, 상담은 강사님께 받은 카카오톡 오픈채팅에서 하도록. 지우지 말고 문구만 바꾸고 링크는 없게 (문대표뿐 아니라 모든 강사).
- **바뀐 것**: 수강생 화면 오른쪽 ‘막힐 땐’ 도움 카드의 ‘운영팀 상담(카카오톡)’ 버튼(운영팀 카카오 채널 링크) → 링크 없는 안내 **‘상담은 강사님 카카오 오픈채팅에서 · 여기서는 1:1 문의만 받아요 · 상담은 강사님께 받은 카카오톡 오픈채팅에서 진행해 주세요’** (`app.js helpCard` = React `ui/dg/Shell.jsx` · `styles.css .hc-ops-info`). 1:1 요청 버튼 · 다른 안내는 그대로.
- **테스트**: `vod-test` 82) 예전 화면 · React 둘 다 같은 문구 · 링크 · 버튼 없음 / e2e `reactdg` 화면 비교(예전 화면 = React).
- **운영 배포 (2026-11-24 · main `e4e58f6`)**: 스토어 팝업과 함께 배포 · 서버 오류 0.

## 두고클래스 첫 화면 배너 · 클래스 순서 — 중국 구매대행은 뒤로 (2026-11-23)

- **왜**: 대표님 요청 — 첫 화면 배너에서 중국 구매대행 클래스(v14)를 빼고 ‘귤 하나로 월매출 10억’(v3)을 올리고, 클래스 목록에서는 부알남 · 갓농부 · 문대표 클래스가 먼저 · 중국 구매대행은 맨 뒤로.
- **일회성 작업 `2026-11-23-store-home-order`** (`api/_lib/oneoff.js storeHomeOrder` — 코드 화면은 그대로 · 데이터만):
  - **배너**: `vb-seller`(v14) 는 `on: false` 로 끄고(지우지 않음 — 마스터 › DOOGO CLASS › 전시 › 배너에서 다시 켤 수 있어요) 그 자리에 `vb-v3` 배너(‘BEST · 강사 이름’ · 제목 두 줄 · 주황) — 운영 첫 화면 배너 3번째 자리.
  - **홈 섹션 순서** (마스터 › 홈 꾸미기와 같은 저장 `meta.vod.homeRails` · ‘고정한 강의 먼저 + 나머지 자동’):
    - 새로 올라온 클래스: v4(부알남) → v8 · v11 · v3(갓농부) → b1(문대표 책) → v2 · v5(choi 스토어 클래스) 고정 · 나머지 자동(최근 올라온 순) → v14 는 맨 뒤 (나중에 새 클래스가 올라오면 그 클래스는 v14 앞).
    - 지금 가장 많이 듣는 클래스: v3 · v4 · v8 고정 — 지금 보이는 순서 그대로. 판매 기록이 아직 거의 없어 이 섹션은 등록 순서로 줄을 서는데, 같은 날 다시 보이게 한 choi 스토어 클래스(v2)가 맨 앞에 끼지 않게.
  - 저장된 섹션 설정이 없으면 기본 섹션 순서(`vod.js RAIL_DEF`) 그대로 모두 저장해요 (저장된 섹션이 먼저 보이는 규칙이라 두 섹션만 저장하면 섹션 자리가 바뀌어요). 마스터가 이미 고친 섹션 · 마스터가 뺀 강의 · 없는 클래스는 건드리지 않아요.
- **그대로**: 클래스 데이터 · 판매 상태 · 분야별 탭(이미 중국 구매대행이 갓농부 뒤) · 강사진 순서(클래스 많은 순 — 이미 맨 뒤) · 전체 클래스 · ‘새로 올라온 클래스 › 전체보기’(최신순 목록).
- **바꾸기 · 되돌리기**: 마스터 › DOOGO CLASS › 클래스 · 전시 › **홈 꾸미기**에서 섹션마다 ‘맨 앞’ · ↑ ↓ · 빼기 · ‘이 섹션 처음 규칙으로’.
- **테스트**: `node scripts/vod-test.js` 80) 작업(배너 끄기 · 자리 · 섹션 순서 그대로 · 고정 · 두 번째 실행 · 마스터가 고친 섹션 · 없는 클래스) / 14) 배포 작업 실행 확인 / e2e `store` 8) 첫 화면 배너 · 새로 올라온 · 가장 많이 듣는 순서 (예전 화면 = React).
- **운영 배포 (2026-11-23 · main `1457128`)**: 일회성 작업 완료 · 문서 1개 — v14 배너 끔(지우지 않음) · v3 배너 넣음(배너 목록 3번째) · 새로 올라온 고정 v4 → v8 → v11 → v3 → b1 → v2 → v5 · 가장 많이 듣는 고정 v3 → v4 → v8 (섹션 순서 그대로 저장). 운영 첫 화면 배너는 DOOGO CLASS · 강의실 이미지 · 귤 하나로 월매출 10억 · TEACHER · choi 스토어 배너(다시 보임) 5장. 배포 전 테스트: `vod-test` 810 · e2e `store` 17 · `routes` 51 · `react` 47 · 서버 오류 0.

## 1:1 요청 답변 — 수강생 메모의 ‘오프라인’ · ‘온라인’ 표시 (2026-11-23)

- **왜**: 3기처럼 오프라인 · 온라인 수강생이 섞여 있을 때, 강사님이 수강생 메모에 적어 둔 수강 방식을 1:1 요청 답변에서 바로 보려고.
- **어디서**: 강사센터 › 1:1 요청 답변 카드의 ‘이름 · 기수 · 시각’ 줄에 **‘오프라인’(남색) · ‘온라인’(초록)** 작은 표시 (예전 화면 `admin.js studyTag` = React `ui/center/Questions.jsx`).
- **판정** (`db.js studyMode` — 화면 공용): 수강생 상세 ‘메모 (강사만 보여요)’ 칸에 ‘오프라인’ 또는 ‘온라인’이 들어 있으면 그 말(띄어쓰기 무시 · 둘 다 있으면 나중에 적은 쪽). 없으면 표시 안 함. 새 데이터 칸 · 일회성 작업 없음 — 이미 적어 둔 메모 그대로 보여요.
- **메모 칸 안내**: ‘‘오프라인’ · ‘온라인’을 적어 두면 1:1 요청 답변에도 함께 보여요.’
- **테스트**: `vod-test` 79) 메모 판정 · 예전 화면 = React / e2e `center` 1-3) 메모 ‘오프라인’ → 카드에 ‘오프라인’ · ‘온라인’ → ‘온라인’ · 비우면 없음 (예전 화면 · React).
- **운영 배포 (2026-11-23 · main `1457128`)**: 함께 배포 (가상 강사 ON · 첫 화면 배너 · 입점 문의 오류 고침) · 서버 오류 0.

## 강사 choi 두고클래스 스토어 숨김 — 지우지 않고 숨기기 (2026-11-23)

- **왜**: 아직 두잉고를 쓸지 정하는 중이라 미리 만들어 둔 클래스를 **지우지 않고** 스토어에서만 숨겨요. 다음 달에 쓰기로 하면 다시 켜요.
- **일회성 작업 `2026-11-23-choi-store-off`** (`api/_lib/oneoff.js choiStoreOff`): 스토어 숨김 목록 `meta.vod.insOff` 에 `choi` — 마스터 › DOOGO CLASS › 강사 관리 › 그 강사 카드의 **‘스토어에서 숨기기’와 같은 스위치**예요. 결제 가격표(`vcat`)에서도 그 강사 상품을 `status: "hidden"` 으로 바꿔 서버가 결제를 받지 않아요(마스터 화면이 저장할 때 올리는 가격표와 같은 모양). 이미 숨김이면 그대로 · `showOff`(이 상품만 보이기) 상품은 그대로.
- **숨기면**: 그 강사의 클래스(운영 v2 · v5 · v9 오픈 예정 · v12 · 무료 LIVE fl-choi) · 홈 배너(vb4 — v2 연결) · 강사진 카드가 스토어(홈 · 목록 · 검색 · 강사진 · 강사 페이지 · 소개 · 파트너스)에서 빠지고, 상세는 ‘판매 중인 클래스가 아니에요’ · 결제 화면은 홈으로 · 서버 결제 준비는 ‘지금 살 수 없는 클래스예요’(409). 스위치 하나(`vod.js insShown`)라 예전 화면 · React 같은 동작.
- **그대로**: 클래스 데이터 · 판매 상태 · 커리큘럼 · 이미 산 회원의 내 강의실 · 강사 계정(운영 중) · 강사센터.
- **되돌리기**: 마스터 › DOOGO CLASS › **VOD 클래스 관리 › ‘강사 스토어 노출’** 카드에서 그 강사(스토어 이름) 스위치를 켜거나, **강사 관리** › 그 강사 카드의 **‘스토어에 다시 보이기’**(카드는 한 쪽에 2개씩 · 판매 많은 순이라 뒤쪽 쪽에 있을 수 있어요) — 저장하면 가격표도 다시 올라가 원래 판매 상태로 돌아와요.
- **시험 DB**: 아래 ‘다시 보이기’ 작업까지 차례로 돌아 choi 상품이 보이는 상태예요(상품 모양 비교 e2e `react` · 결제 시험의 대표 상품). 숨김 동작은 문대표(`moon` · v1 ‘숨긴 클래스’)와 e2e `store` 7)로 확인해요.
- **테스트**: `node scripts/vod-test.js` 76) 작업(숨김 목록 · 가격표 hidden · showOff · 다른 강사 · 두 번째 실행 · 반쯤 된 상태) · 서버 결제 막기 · 화면 스위치 / 14) 배포 작업 실행 확인 / e2e `store` 7) 마스터 ‘스토어에서 숨기기’ → 스토어 홈 카드 · 강사진 · 상세 · 결제 서버 막힘(예전 화면 · React) → ‘스토어에 다시 보이기’로 그대로.
- **운영 배포 (2026-11-23 · main `0b3b14c` — 아래 ‘화면 문구’와 함께)**: `vod-test` 802 · e2e `store` 16 · `react` 47 · `reactdg` 38 · `routes` 51 · `logins` 24 · `reactct` 14 통과 뒤 배포(`reactdg` 는 사진 찍기와 같이 돌린 첫 번에 강의 화면 로딩 15초 시간 초과 — 혼자 다시 돌려 38/38) · Vercel 빌드 정상(2부 영역 표 B2~B6 맞음) · 일회성 작업 `2026-11-23-choi-store-off` 완료(문서 2개 · 숨김 목록 추가 · 상품 v2 · v5 · v9 · v12 · fl-choi · 가격표 5개 결제 막음) · 빠진 기본값 채우기 ‘바뀐 것 없음’ · 운영 bootstrap 버전 `0b3b14cd` · `meta.vod.insOff` = moon · choi · 상품 데이터 · 판매 상태 그대로 · 사이트맵에서 그 상품 주소 빠짐(강사 소개 `/p/choi` · 무료강의 `/free/choi` 는 그대로) · 배포 뒤 서버 오류 0.
- **같은 날 되돌림 — 가상 강사(스토어) ON**: 대표님이 스토어 쪽(가상 강사 이름의 클래스)은 켜 둬도 된다고 하셔서 일회성 작업 **`2026-11-23-choi-store-on`** (`choiStoreOn`) 이 숨김 목록에서 `choi` 를 빼고, 결제 가격표에서 hidden 으로 바꿨던 그 강사 상품을 스토어 데이터의 판매 상태(on · 오픈 예정)로 되돌려요(마스터가 상품 자체를 숨긴 것은 그대로 · 이미 보이면 그대로). 마스터 ‘강사 스토어 노출’ 스위치를 켠 것과 같아요. 두잉고 쪽(소개 강사 목록 · 로그인 강사 고르기 `homeOff`)은 OFF 그대로. 테스트: `vod-test` 76) 다시 보이기 · 14) 두 작업이 차례로 돌아 보이는 상태 (803개 통과) / e2e `store` 16. **운영 배포 (2026-11-23 · main `1457128`)**: 일회성 작업 완료 · 문서 2개 — 숨김 목록에서 choi 뺌 · 결제 가격표 v2 · v5 · v12 · fl-choi 판매 중 · v9 오픈 예정으로 되돌림 · 사이트맵에 그 클래스 5개 다시 · 첫 화면에 그 강사 배너(vb4) 다시 보여요 · 서버 오류 0.

## 정규교육 다시보기 화면 문구 — ‘보충 강의’ 설명 대신 (2026-11-23)

- **수강생 다시보기 화면** (예전 화면 `app.js` = React `ui/dg/More.jsx`): 메인 강의가 다른 강의실에 있는 강사(예: 문대표 · 아이비클래스)의 화면 위 설명 ‘메인 강의 외에 … 짧게 찍어 올린 보충 강의예요. 메인 강의 녹화본은 아이비클래스에서 봐요.’ → **‘아이비클래스에서 진행한 정규교육 라이브를 다시 볼 수 있어요. 영상마다 볼 수 있는 마지막 날이 있으면 그날까지만 볼 수 있어요.’**(강의실 이름은 강사센터 메인 강의 설정의 값). 진행 칸 ‘보충 강의 시청’ → **‘다시보기 시청’** · 빈 화면 ‘아직 올라온 보충 강의가 없어요.’ → ‘아직 올라온 다시보기 영상이 없어요.’ (다른 강사 설명은 그대로).
- **강사센터** 기본 정보 › 메인 강의 안내의 화면 이름 ‘보충 강의 화면’ → ‘정규교육 다시보기 화면’ (`admin.js` = React `ui/center/Brand.jsx`).
- **그대로**: 강사님이 쓴 메인 강의 안내 문구(수강생 홈 카드 · 저장된 내용) · 카드의 날짜 표시(‘업로드’ · ‘라이브’).
- **테스트**: `node scripts/vod-test.js` 77) / e2e `reactdg` 빈 화면 문구.

## 강의실 영상 카드 썸네일 원래 색 그대로 — 모든 강사 (2026-11-15)

- **무엇**: 두잉고 강의실에서 유튜브 영상을 누르기 전 카드(주차별 강의 · 강의 자료함 · 라이브 다시보기 · 대시보드 응원 영상 · 메뉴 페이지 · 공지)가 테마 색(뉴질랜드 남색 · 두잉고 분홍 · 밝은 테마 · 기본 어두운 바탕)에 썸네일을 옅게 깔아 파랗게/어둡게 보이던 것 → **썸네일 원래 색 그대로**. 썸네일 위 제목 글자 · 뉴질랜드 고사리 무늬도 숨겨요(제목은 화면 제목 · 영상 아래 줄에 있고, 읽기 프로그램은 ‘제목 재생’으로 읽어요). 재생 버튼 · ‘유튜브에서 보기’ · 길이 칸(어두운 칸 — 밝은 썸네일에서도 보이게)은 그대로.
- **어디**: `styles.css` 맨 끝 `.video[data-yid] …` 한 묶음(테마 규칙보다 뒤 — 모든 테마를 이겨요 · 예전 화면 = React 같은 CSS). 대시보드만 하던 `.home-mv .video[data-yid]` 규칙은 이 묶음으로 합쳤어요. 비메오 · 영상 준비 중 칸(썸네일 없음)은 테마 그대로.
- **테스트**: `node scripts/vod-test.js` 60) 규칙 · 테마 규칙보다 뒤. 로컬 화면에서 뉴질랜드 · 두잉고 · 레드 · 라임 테마 모두 썸네일 불투명도 1 · 섞기 없음 · 제목 숨김 · 고사리 없음 확인(PC · 휴대폰).
- **운영 배포 (2026-11-15 · main `fb07371` — 이것만 먼저)**: 빌드 정상 · 새 일회성 작업 없음 · 서버 오류 0.

## 강의 자료함 카테고리 — 시니어 기초 가이드부터 (2026-11-15)

- **수강생**: 자료함 분류(시니어 기초 가이드 등) 목록 위에 **‘전체 N · 카테고리 N’ 칩** — 누르면 그 카테고리 글만(`#/library/senior?cat=<카테고리>`). 글이 있는 카테고리만 칩으로 보여요(빈 카테고리는 숨김). ‘가이드 N’ 번호는 전체 순서 그대로. `app.js libCatBar · libCatSel` = React `ui/dg/Lib.jsx` 같은 HTML · 칩 색은 강의실 대표색(`styles.css .lib-cats`).
- **강사센터 › 강의 자료함**: 탭 아래 **‘카테고리’ 줄** — 칩(이름 · 글 수)을 누르면 이름 바꾸기 · **삭제**, ‘카테고리 추가’로 **만들기**(같은 이름은 막아요). 지우면 글은 그대로 남고 카테고리 없이 ‘전체’에만 보여요. 글 **수정 창에 ‘카테고리’ 고르기**(그 분류에 카테고리가 있을 때만 칸이 보여요) · 목록 줄에 카테고리 표시. 4개 분류(전자책 · 자료 파일 · VOD · 시니어) 모두 쓸 수 있어요. `admin.js libCatAdmin · libCatEdit · saveLibCat · deleteLibCat · libCatField` (React 센터 `Content2.jsx` 같은 HTML).
- **데이터**: 강사 콘텐츠 `libCats[분류] = [{ id, name }]` · 글 `cat = 카테고리 id` (`db.js DB.libCatsOf`).
- **일회성 `2026-11-15-moon-senior-cats`** (문대표 LIVE · 카테고리가 없을 때만): 보내 준 화면대로 **배송 · 쿠팡 · 상품등록 · 컴퓨터 · 빽형 건기식 AI 마스터툴 VOD · 기타 · 네이버** 7개 + 카테고리 없는 글은 제목으로 골라 넣기(쿠팡 → 배송 → 상품등록(누끼 · 상품 이미지) → 컴퓨터(챗GPT · 크롬 · 웨일 · 캡처 · 설치) → 네이버). 지금 운영 글 5개는 컴퓨터 4 · 상품등록 1이 될 거예요.
- **테스트**: `node scripts/vod-test.js` 65) · e2e `reactdg`(/library/senior · ?cat=lc-pc 예전 화면 = React) 37/37 · `reactct`(센터) 14/14. 로컬 화면: 칩 · 고르기 · 추가 · 이름 바꾸기 창 · 글 수정 창 카테고리 · 삭제(글은 남음) 확인.
- **운영 배포 (2026-11-15 · main `b28ef70`)**: 일회성 `2026-11-15-moon-senior-cats` 완료 — 카테고리 7개 · 운영 글 8개 중 7개 자동 분류(컴퓨터 4 · 상품등록 1 · 네이버 1 · 쿠팡 1) · 1개는 카테고리 없음(‘전체’에만 · 강사센터 ‘수정’에서 고르면 돼요) · 서버 오류 0.
- **빽형 카테고리 지우기 (2026-11-16 대표님 요청 · 일회성 `2026-11-16-moon-senior-drop-bb`)**: 문대표 시니어 기초 가이드 카테고리에서 ‘빽형 건기식 AI 마스터툴 VOD’ 삭제 → 배송 · 쿠팡 · 상품등록 · 컴퓨터 · 기타 · 네이버 6개. 그 카테고리를 고른 글이 있으면 글은 남기고 카테고리 없이(‘전체’에만) · 강사센터에서 이미 지웠으면 건너뜀. 처음 셋팅 목록(`SENIOR_CATS`)에서도 뺐어요. 테스트 66). **운영 배포 (2026-11-16 · main `6af1d96`)**: 일회성 완료 — 빽형 1개 지움 · 남은 6개 · 카테고리를 잃은 글 없음 · 서버 오류 0.
- 참고: 빌드 기록의 ‘orders 표 N’ 은 지운 문서(v 가 빈 줄 · 동기화용으로 남김)까지 센 숫자예요 — 테스트 주문 정리 뒤에도 9로 보이지만 9건 모두 지워진(빈) 줄이에요.

## 마스터 관리 영역 ‘두고클래스’ · ‘대시보드’ (2026-11-15)

- 마스터 왼쪽 위 관리 영역 탭: ‘두잉고 · DOOGO CLASS’ → **‘두잉고 · 두고클래스’**(`admin.js masterSwitch` — React 센터도 같은 함수). 두고클래스 탭 왼쪽 메뉴 첫 줄 · 첫 화면 제목: ‘DOOGO CLASS 대시보드’ → **‘대시보드’**(`admin.js masterDcNavRaw` · `pageDc` = React `MasterDc.jsx`). 메뉴 묶음 이름 ‘DOOGO CLASS 운영’ · 머리띠 로고 · 강사센터의 탭 · 메뉴는 그대로. 운영자 계정 메뉴 고르기 창에서는 ‘DOOGO CLASS 운영’ 묶음 아래 ‘대시보드’로 보여요.
- 테스트: `node scripts/vod-test.js` 64) · e2e `reactct`(마스터 · 센터 예전 화면 = React) 14/14.
- **운영 배포 (2026-11-15 · main `a273587`)**: 빌드 정상 · 운영 admin.js 에 새 글자 확인 · 서버 오류 0.

## 유튜브 썸네일 늘 최신 — 유튜브에서 바꾸면 우리 화면에도 (2026-11-15)

- **왜 안 바뀌었나**: 화면이 썸네일을 늘 같은 주소(`i.ytimg.com/vi/<영상>/hqdefault.jpg` · `mqdefault.jpg`)로 불러서, 유튜브에서 썸네일을 바꿔도 브라우저 · 유튜브 CDN 에 남은 예전 그림이 한동안 그대로 나왔어요(유튜브 쪽은 새 썸네일로 이미 바뀐 상태 — 주소가 같으니 새로 받지 않음). 영상 링크 · 저장 데이터 문제는 아니에요.
- **고침**: 썸네일 주소를 한 곳(`db.js DB.ytThumb(영상, 크기)`)에서 만들고, 끝에 **5분마다 바뀌는 판 표시 `?v=`** 를 붙여요 → 유튜브에서 바꾼 뒤 길어야 5분이면 새로 연 화면에 새 썸네일(같은 판 안에서는 다시 받지 않아 느려지지 않아요). 모든 강사 · 모든 화면: 두잉고 강의실(강의 카드 · 주차별 강의 목록 · 강의 자료함 · 응원 영상 · 라이브 다시보기 — 예전 화면 `app.js` = React `ui/dg`) · 강사 소개 페이지(`landing.js`) · 두고클래스 스토어 미리보기(`vod.js`).
- **테스트**: `node scripts/vod-test.js` 63) ytThumb(ID · 주소 · 크기 · 영상 아님) · 판 표시 없는 i.ytimg 주소가 남지 않음 · 화면 비교 e2e 는 `?v=` 를 빼고 비교(`scripts/e2e/lib.js domShape` — 두 화면을 찍는 사이 5분 경계). e2e `reactdg` 37/37 · `react` 47/47 · `routes` 51/51.
- **운영 배포 (2026-11-15 · main `c07e8fe`)**: 빌드 정상 · 새 일회성 작업 없음 · 운영 db.js 에 `ytThumb` 확인 · 서버 오류 0. 판 표시를 붙인 주소로 유튜브가 새 썸네일을 주는 것 확인(200 · 바꾼 그림과 같은 파일).

## 패밀리 · 파트너스 한 화면 (`/vod/partners` 위 탭 · 2026-11-14)

- **부르는 이름**: 온드미디어팀 · 두잉고 세일즈팀 = **패밀리** · 강사 = **파트너스**.
- **화면**: `/vod/partners` 맨 위(머리띠 바로 아래)에 탭 두 개 — 왼쪽 **파트너스**(기본 · `/vod/partners` = 예전 ‘두고 파트너스’ 강사 지원 소개 그대로) · 오른쪽 **패밀리**(`/vod/partners?tab=family`). 처음엔 패밀리가 왼쪽 · 기본이었는데 같은 날 대표님 요청으로 파트너스가 먼저예요(머리띠 ‘패밀리 · 파트너스’ → 파트너스 탭). 잠깐 쓰던 `?tab=partners` 주소도 파트너스 탭으로 열려요. 탭 줄은 스크롤해도 머리띠 아래에 붙어 있고, 탭을 바꾸면 새 탭의 맨 위에서 움직임과 함께 시작해요(주소 `?tab=` 만 바뀌어도). 주소로 바뀌니 공유 · 뒤로 가기 그대로. 지원서 `/vod/partners/apply` 는 탭 없이 그대로.
- **패밀리 탭** (온드미디어 · 두잉고 세일즈 소개서 내용): 히어로(‘알리고 연결하는 힘이, 새로운 수익이 돼요.’ · 카카오 합류 상담 · 두 팀 살펴보기) → 띠(가입비 0원 · 온드미디어 RS 10~20% · 두잉고 세일즈 20% · 매월 10일 정산) → **두 팀 카드**(온드미디어팀 빨강 · 두잉고 세일즈팀 파랑) → **온드미디어팀**(3단계 · RS 10%/20% · 기대 수익 예시 50만 원 × (1 − PG 7.5%) × RS율 → 46,250원 · 92,500원 · 하루 4건 · 채널 4종) → **두잉고 세일즈팀**(4단계 · 1기수 240만 원 × 20% = 48만 원 · A · B 강사님 1~3기 누적 막대 78만 · 156만 · 234만 · 소개 대상 · 일반 소개비와 비교표) → **센터 · 체험 계정**(온드미디어 센터 owned / owned · 패밀리센터 partner / partner — `familydemo.js` 공개 체험 계정 · 정산 순서 4단계) → 합류 절차 5단계(카카오톡 채널 @두고클래스) → 자주 묻는 질문 8개 → 마지막 안내(소개서 2개 · 카카오톡 패밀리 문의). 패밀리 RS 숫자는 소개서에 공개된 값이에요. 예시 숫자는 `familyView()`가 계산해요.
- **패밀리 첫 화면 색 (2026-11-14 대표님 요청)**: 파트너스 탭(진한 빨강 바탕 · 흰 글씨)과 탭이 바뀐 게 느껴지게 패밀리 탭 첫 화면은 **연한 분홍 바탕 + 진한 글씨**, 포인트(‘수익’ · 합류 상담 버튼 · 배지 · 두 팀 살펴보기 선)는 두고 빨강 그대로 (`vod.css` `.pt-hero.fm-hero`).
- **소개서 새 창 링크 (DocSend · 2026-11-14 publitas 에서 바꿈 — publitas 가 느려서)**: `PT_DECK` = 강사 입점 소개서(`docsend.com/view/mzd5wpkmsb2r7fzj`) → **파트너스 탭** 진행 과정 아래 · 마지막 안내. `FM_DECK.media` = 온드미디어 소개서(`docsend.com/view/3wjy9wd5uum33gsr`) · `FM_DECK.sales` = 두잉고 세일즈 소개서(`docsend.com/view/z5ggtz7kuk7b45vk`) → **패밀리 탭** 두 팀 카드 · 마지막 안내 (링크를 비우면 그 버튼은 안 그려요). 링크는 `vod.js` 이 세 줄뿐 — 예전 화면 · React 둘 다 여기서 받아요.
- **마지막 안내 (2026-11-14 · 대표님 요청)**: 패밀리 탭 = ‘온드미디어 소개서 보기’(빨강) · ‘두잉고 소개서 보기’(파랑) · 노란 **‘카카오톡 패밀리 문의하기’**(체험 계정 둘러보기는 위 센터 카드에 있어서 여기선 뺌) / 파트너스 탭 = ‘두고 파트너스 지원하기’ · ‘강사 입점 소개서 보기’(흰색 · 카카오 없음). 패밀리 탭 히어로 · 합류 절차 · 오른쪽 아래 상자의 카카오 합류 상담은 그대로.
- **센터 카드 ‘둘러보기’ = 바로 로그인**: `#/center/login?demo=owned`(온드미디어 센터 카드) · `?demo=partner`(패밀리센터 카드) → 강사센터 로그인 화면이 그려진 뒤 칸에 아이디 · 비밀번호를 채우고 그 공개 체험 계정(`familydemo.js` — 비밀번호 = 아이디)으로 손으로 누른 것과 같은 길(서버 로그인)로 들어가요 → 온드미디어 센터 · 패밀리센터. `owned` · `partner` 말고는 무시 · 이미 누가 로그인해 있으면 그대로 · 주소의 `?demo=` · `?tab=` 은 바로 지워요(`admin.js prep` · `demoLogin` — 예전 화면 · React 로그인 화면 같이). `?tab=family` 는 ‘마스터 · 패밀리’ 탭만 골라 줘요.
- **이름 바꾼 곳**: 바닥 ‘강사센터 로그인’ 설명 **강사 · 코치 · 패밀리**(예전 ‘파트너’) · 머리띠 링크 **패밀리 · 파트너스** + 말풍선 ‘패밀리 · 강사 모집 중’ · 전체 메뉴에 ‘두고 패밀리 (온드미디어 · 세일즈)’(→ 패밀리 탭) 더함. 바닥 DOOGO CLASS 칸은 짧게 **두고클래스 소개 · 두고 패밀리 · 두고 파트너스 · 두잉고 · 강사센터**(2026-11-14 대표님 요청 — 괄호 설명 뺌). 강사용 링크(‘두고 파트너스’ · 바닥 ‘두고 파트너스 · 입점 문의’ · 전체 카테고리 DOOGO PARTNERS 카드 · 첫 화면 ‘강사 모집’ 배너 · DOOGO CLASS 소개 ‘지원하기’ · 지원서 ‘소개 다시 보기’ · 마스터 ‘지원 페이지 열기’ · 예전 `/vod/recruit`)는 모두 `#/vod/partners`(파트너스 탭 · 기본).
- **코드**: 글 · 숫자 · 탭은 `vod.js`(`PF_TABS` · `pfTabOf` · `familyView` · `PT_DECK` · `FM_DECK`) 한 곳 → 예전 화면(`pagePartners` = 탭 + `pageFamily` / `ptBody`) · React(`ui/store/PartnersPage.jsx` 탭 · `FamilyTab.jsx` · 같이 쓰는 `ptKit.jsx`)가 같은 구조로 그려요. 화면 칸은 `.pf-tabs` · `.fm-*`(vod.css — 제휴 혜택 화면의 `.pt-tabs` 와 이름이 겹치지 않게).
- **테스트**: `node scripts/vod-test.js` 59) — 탭 고르기(기본 = 파트너스) · 탭 줄 순서 · 소개서 숫자(46,250 · 92,500 · 78만 · 234만) · 소개서 링크 3개(DocSend · publitas 없음) · 마지막 안내(패밀리 = 소개서 2 + 카카오 1 · 파트너스 = 카카오 없음 · 예전 화면 = React) · 체험 계정 = familydemo · `?tab=partners` 링크 남지 않음 · 바닥 칸 이름 · 패밀리 첫 화면 분홍 · 강사센터 로그인 바로가기 · 로그인 탭 · 바로 로그인 · 화면 스위치 / e2e `react`(두 탭 모양이 예전 화면과 같은지 · 머리띠 → 파트너스 → 패밀리 탭 → 파트너스 → 지원서) · `routes`(세 주소) · `logins`(`?demo=owned` → 온드미디어 센터 · `?demo=partner` → 패밀리센터 · 모르는 값은 로그인 화면) · `reactct`(강사센터 로그인 모양 = 예전 화면).

## 강사센터 로그인 왼쪽 아래 바로가기 (2026-11-14)

- `#/center/login` 왼쪽 아래(예전 ‘두잉고 페이지 바로가기’ 한 개) → 카드 두 개: **두잉고 페이지 바로가기**(파랑 · 작은 글 ‘강의 운영 시스템’ · `#/doinggo`) · **두고클래스 페이지 바로가기**(빨강 · ‘VOD · 전자책 클래스’ · `#/vod`). 색은 스토어 · 두잉고 위 메뉴 전환(`.site-sw`)과 같은 규칙(두잉고 = 파랑 · 두고클래스 = 빨강)과 같은 그라데이션 — 로그인 탭(강사 · 코치 · 마스터) 색과 상관없이 그대로. 그림 칩 · 옅은 그라데이션 바탕 · 올리면 살짝 떠오르고 화살표가 움직여요.
- 자리가 모자라면(1440px 아래 PC) 카드가 한 줄에 하나씩, 그 아래 © 줄. 아래가 높아져서 아래쪽 그림 타일(달력 · 톱니)은 카드 위로 올리고, 높이가 낮은 화면은 글과 겹치지 않게 숨겨요. 휴대폰(720px 아래)은 예전처럼 왼쪽 아래 줄을 안 보여요.
- 코드: `admin.js renderLogin` = `ui/center/Login.jsx`(같은 모양 — e2e `reactct` 비교) · `admin.css` `.a-login-go` · `.a-go*`.

## 두고 패밀리 (영업 · 온드미디어) · 체험 계정 (2026-11-12)

- **이름**: 강사 지원은 계속 ‘두고 파트너스(강사 지원)’, 강사님을 소개하는 **영업 파트너**와 **온드미디어**를 합쳐 ‘**패밀리**’라고 불러요 (코워크시티 패밀리처럼). 로그인 화면 탭 ‘**마스터 · 패밀리**’(제목 ‘마스터 · 패밀리 로그인’ · 안내 ‘관리자 · 두잉고 패밀리 · 온드미디어 계정으로…’), 영업 쪽 센터는 ‘**패밀리센터**’(머리글 · 메뉴 묶음 · 문서 제목 · DOINGGO FAMILY — 패밀리 = 두잉고를 홍보하는 마케팅 · 세일즈팀 · 온드미디어 = DOOGO CLASS VOD를 홍보하는 YouTube 팀), 위 사용자 표시 ‘영업 패밀리’, 마스터 메뉴 ‘영업 패밀리 관리’, 정산서 머리글 ‘패밀리 RS 정산서’ · 꼬리 ‘두고 패밀리’, 온드미디어 인사 카드 ‘DOOGO CLASS · 온드미디어 RS’. 역할 키(`partner` · `media`) · 주소(`#/center/partner` · `#/center/media`) · 저장 칸은 그대로예요. 예전 화면(`admin.js`)과 React(`ui/center/*`)가 같은 글자.
- **체험 계정** (`api/_lib/familydemo.js` — 이수진 체험 수강생처럼): 영업 패밀리 **partner / partner**(id `aff-family-demo` · 추천 코드 FAMDEMO · 담당 강사 없음) · 온드미디어 **owned / owned**(id `md-family-demo` · 링크 코드 `owndemo` · 비밀번호는 해시로만). 둘 다 `demo: true`.
  - **로그인할 때 · 로그아웃할 때(자동 로그아웃 포함)** 체험하는 사람이 고친 칸을 처음으로: 영업 패밀리 = 연락처 · 정산 계좌 · 공지 읽음 + 체험 계정이 ‘강사 추천하기’로 남긴 입점 문의는 지워요(마스터 › 강사 입점 문의에 쌓이지 않게) · 온드미디어 = 연락처 · 이메일 · 계좌 · 사업자 정보 · 공지 읽음. 마스터가 바꾼 칸(이름 · RS · 상태 · 담당 강사)은 되돌리지 않아요. 로그아웃은 쿠키를 지우기 전에 누구인지 봐요(`api/auth.js`).
  - **비밀번호는 못 바꿔요**: 서버가 무시(`access.js fixPartnerMeta` · `media.js fixSelf`) · 화면은 ‘체험 계정은 비밀번호를 바꿀 수 없어요’ 안내.
  - **체험 링크로 산 주문엔 RS 없음** (`media.js attach` — demo 계정 제외) · 체험 영업 패밀리는 담당 강사가 없어서 다른 강사님의 이용료 금액이 공개 비밀번호로 보이지 않아요.
  - **만들기**: 배포 때 일회성 작업 `2026-11-12-family-demo` (이미 있으면 그대로 · 아이디 partner/owned 또는 코드 owndemo 를 다른 계정이 쓰면 만들지 않고 결과에 적어요). 서버 없는 시안은 예전처럼 partner / partner(예시 하지원) · 온드미디어 예시 계정 아이디를 owned / owned 로.
  - **테스트**: `node scripts/media-test.js` 12번(19개 — 만들기 · 다시 돌리기 · 아이디 겹침 · 로그인 · 체험 중 바뀜 · 로그아웃 · 다음 로그인 · 비밀번호 · RS 없음 · 체험 아닌 계정은 그대로).
- **소개서 2권** (저장소 밖 · 대표님께 파일로): ‘DOOGO CLASS 온드미디어 소개서’(VOD 홍보 RS · 레드 · 20쪽) · ‘두잉고 패밀리 소개서’(두잉고 마케팅 · 세일즈 · 기수 이용료의 20% · 블루 · 22쪽) — 같은 틀, 색은 사이트와 같게(DOOGO CLASS 레드 · 두잉고 블루).

## 온드미디어 RS (YouTube 채널 팀 · 홍보 링크 · RS 정산)

회사소개서 정산 구조 그대로예요: **YouTube 링크로 산 주문만** RS · 구독자 10만 이상 **20%** · 미만 **10%** · 자연 유입 0% · RS = (링크 구매 매출 − 환불) × (1 − PG 7.5%) × RS율 · 정산 전에 먼저 빼고 남은 금액을 강사 : 두고클래스가 나눠요 · 매월 1일~말일 판매분을 다음 달 10일 지급.

- **계정 (마스터 › DOOGO CLASS › 온드미디어 RS › 온드미디어 계정)**: 마스터가 직접 만들어요 — 아이디 · 비밀번호 · YouTube 채널 이름 · 팀 · 채널 주소 · 구독자 수 · RS율 직접 정하기(비우면 구독자 수로 자동) · 링크 코드(자동 6자리, 판매가 생기면 잠김) · 연락처 · 개인/사업자 · 정산 계좌 · 운영 메모. 채널(팀)마다 계정 하나 → 계정마다 링크 코드가 달라서 **VOD마다 고유한 홍보 링크**가 생겨요(채널 10개면 계정 10개 · 링크 VOD × 10개). 아이디는 운영자 · 파트너 · 온드미디어끼리 겹치지 않게 막아요. 중지하면 바로 로그인이 막히고 그 링크로 새로 산 주문엔 RS가 붙지 않아요(쌓인 RS · 정산은 그대로). 위쪽 ‘RS 기준’에서 높은 % · 낮은 % · 구독자 기준 · 링크 유효 기간(기본 30일) · PG 공제(기본 7.5% · 2026-11-15 확정, 예전 기본값 5%)를 바꿔요(`meta.vod.settings.rs`, 그때부터 결제한 주문에 적용 · 이미 RS가 붙은 주문은 그때 비율 그대로).
- **비밀번호**: 서버에는 **scrypt 해시로만** 저장하고 누구에게도(마스터 포함) 보내지 않아요(마스터 화면은 ‘설정됨’만, 잊으면 ‘수정’에서 새 비밀번호). 마스터 화면이 새 비밀번호를 `pw` 칸에 담아 보내면 저장할 때 해시로 바꾸고, 화면이 모르는 해시는 서버 값을 지켜요(`api/_lib/media.js` `fixMaster`). 마스터처럼 한글 자판으로 친 비밀번호와 같은 자리 영문 글자를 같게 받아요.
- **첫 계정 doogomd**: 저장소가 공개라 비밀번호를 코드 · 설명서에 두지 않아요. Vercel 환경 변수 **`MEDIA_INIT_PW`** 가 있으면 배포 때 일회성 작업 `2026-11-01-media-doogomd` 가 `doogomd` 계정(두고미디어 YouTube · 주식회사 두고미디어 · 사업자)을 그 비밀번호의 해시로 만들어요. 환경 변수가 없으면 대기 목록에도 넣지 않고(`when`) 넣은 뒤 배포 때 돌아요. 이미 doogomd 가 있으면 건드리지 않아요. 만든 뒤에는 환경 변수를 지워도 돼요.
- **로그인**: 로그인 화면 ‘마스터 · 패밀리’ 탭에서 아이디 + 비밀번호 → **온드미디어 센터**(`#/center/media`, 쿠키 `dc_a` `{ r: "media", md }`). 메뉴: 대시보드(이번 달 판매 · 잠정 RS · 다음 지급 · 누적 지급 · 최근 6개월 막대 · 최근 판매) · **내 홍보 링크**(VOD별 링크 복사 · 열기 · 전체 복사 · 강의 찾기 · 링크별 판매 수 · RS) · **판매 달력**(날짜별 판매 수 · RS · 지급일 칸 · 날짜 누르면 주문) · 판매 내역(기간 탭 · CSV) · **RS 정산 · 지급**(월별 명세 · 명세서) · RS 안내 · 내 정보 · 정산 계좌(개인/사업자 · 은행 · 계좌 · 예금주 · 연락처 · 이메일 · 비밀번호 바꾸기).
- **볼 수 있는 범위** (`access.js` · `vodaccess.js` · `media.js`): 온드미디어는 meta 에서 자기 계정(비밀번호 · 운영 메모 빼고)과 자기 RS 지급 기록만, 주문은 **자기 링크로 들어온 주문만** 판매 · RS 칸(상품 · 판매가 · 상태 · 결제일 · 환불 · rs)으로 받아요 — 회원 · 연락처 · 결제 수단 · 쿠폰 · 강사 비율은 안 보여요. 고칠 수 있는 건 자기 연락처 · 계좌 · 사업자 정보 · 비밀번호뿐(RS율 · 링크 코드 · 채널 · 상태는 서버가 되돌려요). 파트너 · 온드미디어 화면은 meta 를 통째로 보내요(자기 계정만 보이는 목록이라 칸 번호가 서버와 달라서) — 서버는 자기 계정의 허락된 칸만 골라 받아요.
- **링크 추적**: 홍보 링크 `https://www.doogoclass.com/vod/p/<상품>?rs=<코드>` 로 들어오면 브라우저에 상품마다 `{ 코드, 누른 때 }`(`dc:rs`, 같은 상품은 마지막 링크가 이겨요)를 남기고, 주소의 `rs` 는 지우지 않아요(유튜브 앱 안 브라우저 → 다른 브라우저로 열기에도 이어지게). 그 상품을 기간 안에 **수강권으로** 결제하면 결제 준비(`api/vod-pay` prepare)에 함께 보내고, 서버가 코드(사용 중 계정) · 상품 · 기간 · 시각을 다시 확인해 주문에 `rs { mid, code, ch, rate, pg, at }` 를 남겨요. 종이책 · 무료 · 1:1 코칭권 · TEA TIME · 연장권 · 다른 강의 링크 · 기간 지난 링크는 RS 없음.
- **정산 계산** (`vod.js` `rsOf` · `insAmt`): RS = 판매가 × (1 − 주문에 남은 PG%) × 주문에 남은 RS% (10원 아래 버림 · 부분 환불은 남은 비율만큼). **강사 정산액 = (판매가 − RS) × 강사 비율**(공급가액 방식이면 RS 도 ÷ 1.1). RS% 는 결제한 때 값이 주문에 남아 나중에 구독자 수 · 기준을 바꿔도 지난 주문은 그대로예요. 예: 65,000원 VOD · RS 20% → RS 12,350원 · 강사 (65,000 − 12,350) × 50% = 26,320원.
- **마스터 › 채널 성과 · 홍보 링크**: 기간(이번 달 · 지난달 · 3개월 · 올해 · 전체)별 채널 순위(판매 · 판매가 · RS · 많이 판 VOD) · VOD별 채널 판매 · **홍보 링크 찾기**(채널을 고르면 VOD별 링크, VOD를 고르면 채널별 링크) · 링크 판매 CSV. **RS 정산**: 판매 월마다 채널별 명세(판매 · 판매가 · RS · 확정 뒤 환불 차감 · 이월 · 개인 3.3% · 지급액) → 확정(명세 고정 `meta.mdPayouts["<계정>:<YYYY-MM>"]`) → 지급 완료(계좌가 없으면 막아요) · 확정 취소 · 지급 취소. 왼쪽 메뉴 숫자 = 지난달 확정 · 지급할 채널 수.
- **강사 · 마스터 정산 화면**: 강사센터 판매 정산 카드에 ‘온드미디어 RS − 금액(나누기 전에 먼저 빼요)’ 줄, 월별 명세 · 마스터 강사 정산의 판매가 칸 아래 ‘온드 RS − 금액’, ‘온드 RS n’ 표시, 명세서 · 정산 CSV · 판매 내역 · 정산 달력 · 마스터 주문 목록 · 주문 상세에 ‘YouTube <채널> 링크 · RS 20% − 금액’. 매출 리포트의 플랫폼 이익 = 순매출 − 강사 정산 − **온드미디어 RS** − 광고비 − PG 수수료(월별 표 · 손익 CSV에 RS 칸).
- **월별 보기 · 채널 링크 · 기간 조회 (2026-11-02)**: 마스터 › 온드미디어 계정 위 ‹ 2026년 10월 › 로 달을 바꾸면 위 숫자(링크 판매 · RS)와 표의 ‘월’ 칸이 그 달 기준으로 바뀌어요(기본 이번 달 · 다음 달은 못 가요). 채널 칸에는 계정의 **채널 주소**가 YouTube 표시와 함께 링크로 보여요(`@핸들`은 한글로 풀어서 — 예: @돈맛스토리 · 비어 있으면 ‘채널 주소 미입력’), 홍보 링크 창 머리에도 같은 링크. **RS 정산 › 기간 조회**: 시작일 ~ 종료일(달력)과 빠른 선택(이번 달 · 지난달 · 최근 7일 · 최근 30일 · 올해)으로 결제일 기준 채널별 판매 · 판매가 · 환불 · RS 합계, 주문 목록 펼치기, 기간 CSV(`doogoclass-rs-<시작>_<끝>.csv`) — 보기 전용이라 월별 확정 · 지급과는 따로예요(날짜를 거꾸로 넣으면 바로잡아요). 일회성 작업 `2026-11-02-media-doogomd-channel` — doogomd 채널을 YouTube **돈맛스토리**(`https://www.youtube.com/@돈맛스토리`)로(채널 주소가 비어 있거나 채널 이름이 첫 계정 기본값 ‘두고미디어 YouTube’ 그대로일 때만, 팀 이름 ‘두고미디어’는 그대로). 새로 만드는 첫 계정도 이 채널로 만들어요.
- **시안(서버 없음)**: 예시 계정 2개(아이디 media · media2, 비밀번호는 아이디와 같음)와 예시 주문 몇 건에 링크 표시를 브라우저에만 만들어요(정식 서버에서는 만들지 않아요).
- **테스트**: `node scripts/media-test.js`(61개 — 해시 저장 · 로그인 · 범위 · RS 기록 조건 · 자기 정보 고치기 · 중지 · 규칙 변경 · 일회성 작업 · 파트너 저장).

## 2026-11 수강권 6 · 12개월 · 재수강 할인 · 최신성 업데이트 · 두고 파트너스

- **수강권 (6개월 · 12개월)**: 수강권은 6개월(180일) · 12개월(365일) 두 가지예요. 예전 3년 수강권 · 1년 연장권은 더 팔지 않아요(이미 산 주문은 그대로 유효). 상세 · 아래 구매 막대는 **‘월 X원’을 크게, ‘12개월 · 총 X원’을 작게** 보여요(탈잉처럼 월 가격 + 총액은 늘 함께). 운영 데이터의 FAQ 예전 문구 · 재수강 기본값은 일회성 작업 `2026-11-03-plans-6-12-rebuy` 가 배포 때 맞춰요.
- **재수강 할인 (자동 40%)**: 수강 기간이 **끝난** 회원이 같은 강의를 다시 사면 수강권 가격에서 자동으로 40% 빠져요 — 마스터 › DOOGO CLASS › 전시 · 쿠폰 · 설정 › ‘재수강 할인’에서 켜고 끄기 · % 바꾸기. 금액은 서버가 다시 계산해요(`api/_lib/vodprice.js` `rebuyFor`). 쿠폰과는 함께 못 쓰고 포인트는 써요. 주문에 `rebuy: { pct, was }` 가 남고 **정산 기준(sale)이 할인가**라서 강사 몫도 할인가 기준이에요(기본 5:5면 할인도 플랫폼 · 강사가 반씩). 마스터 주문 · 강사센터 판매 정산 · 정산 달력에 **‘재결제(재수강)’** 표시.
- **최신성 업데이트**: 마스터 › VOD 클래스 관리 · 강사센터 › 내 VOD · VOD 강의 · 수업 자료의 **‘최신성 업데이트’** → 다시 찍은 강의는 UPDATE, 새 강의는 파트마다 NEW(새 영상 링크도 여기서). 저장하면 상세 해시태그 아래에 **‘2026년 11월에 최신 내용으로 업데이트된 강의예요’** 띠, 커리큘럼 · 두잉고 강의실에 **NEW · UPDATE** 배지(1년)가 붙어요. 강사는 자기 클래스 기록만 저장돼요(`vodaccess.js` `cleanUpds`).
- **업데이트 알림톡**: 산 회원을 **수강 중 · 수강 끝남**으로 나눠 서로 다른 템플릿으로 보내요(`/api/vod-pay` `updNotify` · `api/_lib/vodupd.js`, 보낸 기록 `vupd` — 같은 업데이트를 다시 눌러도 받은 회원은 빼요). 템플릿 변수 `#{이름}` `#{강의명}` `#{업데이트월}` `#{업데이트}` `#{링크}`. **지금 운영 서버는 솔라피 키가 없어 ‘연결 전’ — 대상 수만 기록**해요. 카카오 템플릿 승인 → 마스터 › 메시지 · 자동화 › 채널 · 발송 규칙에서 ‘업데이트 알림’ 템플릿(수강 중 · 수강 끝남)을 고른 뒤 업데이트 기록의 ‘다시 보내기’.
- **상세 탭 4개**: 클래스 소개 · 커리큘럼 · 후기 · 이용 안내 (강사 소개는 소개 끝 · 수강권 앞). 강사 카드는 **클래스 수만**(수강생 수는 안 보여요).
- **PC 전체 카테고리 펼침 메뉴**: 머리띠 ‘전체 카테고리’를 누르면 아래로 넓은 창 — 왼쪽 분야(마우스를 올리면 바뀜) · 가운데 종류별 바로가기 + 인기 클래스 6개 · 오른쪽 바로가기 + 두고 파트너스. 바깥 · Esc · 페이지 이동이면 닫혀요. 1023px 이하(휴대폰 · 태블릿)는 예전 ‘전체 메뉴’.
- **두고 파트너스 (강사 모집 팝업 대신)**: 머리띠 위 줄 **‘두고 파트너스’ + 말풍선 ‘파트너 강사로 지원하기’**(PC), 소개 `/vod/partners` · 지원서 `/vod/partners/apply`(예전 `/vod/recruit` · ‘강사 모집’ 버튼도 여기로). 지원서는 서버 문서 `inq:<id>`(source `partners` · 지원서 칸 `form`, 서버가 칸 이름 · 길이를 정해 받아요)로 **마스터만** 봐요 → **마스터 › DOOGO CLASS › 크리에이터 › 두고 파트너스 지원**(상태 탭 · 메모 · 엑셀 내려받기 · ‘VOD 강사로 등록’). 쓰던 지원서는 그 탭에 잠깐 기억(sessionStorage), 보내면 지워요. 강사 정산 비율은 대외비라 공개 페이지에 쓰지 않아요(상담에서 안내).
- **두고 파트너스 소개 페이지 개편 (2026-11-02)**: 첫 화면은 빨간 바탕 + 캐릭터 **‘두디’**(빨간 D · 베어 문 자국 · 클래퍼보드와 연필, `assets/partners/mascot-hero.webp`)가 톡 튀어나온 뒤 둥실둥실 · 동전 · 재생 · 반짝 · 확성기 소품과 말풍선 칩이 서로 다른 박자로 떠다녀요(바탕 빛 띠도 천천히). 예전 첫 화면 강사 사진은 바로 아래 **‘지금 DOOGO CLASS에서 강의하고 있어요’ — 왼쪽 · 오른쪽 엇갈린 카드**(동그란 사진 · 분야 · 강사 소개 한 줄, 누르면 강사 페이지)로 옮겼고, 화면에 들어오면 양옆에서 미끄러져 들어와요. 이어서 응원하는 두디(`mascot-cheer.webp`) + ‘처음이라 막막해도 괜찮아요. 두고 파트너스가 끝까지 함께해요.’(글자가 한 자씩 새겨지는 첫 화면 제목 움직임). 분야는 첫 화면 ‘다루는 부업’처럼 두 줄이 서로 반대로 흘러요. **자주 묻는 질문은 가운데 정렬**(회색 바탕 · 위에 질문하는 두디 `mascot-faq.webp` · ‘Q.’ · 하나만 열림). **오른쪽 아래 떠 있는 지원 상자**(휴대폰은 아래 메뉴 막대 위 한 줄)는 첫 화면 · 마지막 안내 · 바닥이 보일 때는 숨어요. 기기의 ‘움직임 줄이기’가 켜져 있으면 떠다니는 움직임은 멈춰요. 캐릭터 그림을 바꾸면 `assets/partners/` 의 webp 세 개만 바꾸면 돼요.
- **두고 파트너스 2차 다듬기 (2026-11-02)**
  - **첫 화면 색**: 쨍한 빨강(#ff0037) → 채도를 낮춘 로즈 · 코랄 핑크(`linear-gradient(112deg, #e64f6c, #f0607b, #ff8c9f)`). 글씨가 있는 왼쪽은 조금 진하게(흰 글씨 대비), 캐릭터 쪽은 밝게.
  - **WHY 그림 칸 ‘하나씩 열리기’**: 그림 칸(`.pt-ft-vis[data-rv="open"]`)을 문 두 짝(::before · ::after)이 덮고 있다가 화면에 들어오면 양옆으로 열려요 → 하얀 카드가 튀어 오르고 → 안쪽 항목이 `--k` 순서대로(체크 · 막대 · 꼬리표 · 그래프). 여러 칸이 한꺼번에 보여도 0.45초 간격으로 하나씩(vod.js `motion()`). 칸을 잘라내는(clip-path) 방식은 화면 감지가 안 돼서 쓰지 않아요.
  - **지원서 = 구글폼 형식** (`#/vod/partners/apply`): 머리 그림 → 제목 카드(위 색 띠) → 진행 막대(따라 내려와요) → 섹션 5개를 한 장씩(다음 · 이전, Enter 도 ‘다음’). 질문마다 카드 하나 · 누르고 있는 카드는 왼쪽 색 띠 · 고르기는 동그라미(하나) / 네모(여러 개). ‘다음’에서 그 섹션의 * 질문을 확인하고 빈 카드는 빨갛게. 쓰던 내용 · 보던 섹션은 이 탭에 기억(sessionStorage `dc:pt-draft` · `dc:pt-sec`). 새 질문: 연락받기 편한 시간(`ctime`) · 강사 소개 · 걸어온 길(`career`, 줄바꿈 유지) · 채널 규모(`reach`) · 수강 대상(`target`) · 커리큘럼 초안(`curri`, 줄바꿈 유지) · 촬영 방식(`film`) · 생각하는 판매가(`price`). 서버 `api/public.js` FORM_TXT · FORM_LONG 에 같은 이름 · 길이로만 받아요. 개정 개인정보처리방침(11/10 시행) 선택 항목에도 같은 항목을 적었어요.
  - **마스터 › 두고 파트너스 지원 = 순서대로 처리**: 상태 `new` 새 접수 → `seen` 열람 → `contact` 상담 중 → `done` 계약 완료 / `fail` 계약 안 됨 / `hold` 보류. 첫 탭 ‘처리할 일’(새 접수 · 열람 · 상담 중)은 들어온 순서(오래된 것 먼저)로, 맨 위가 **다음 차례**. 줄(접수 번호 No. · 이름 · 분야 · 주제 · 상태 · 며칠째)을 누르면 지원서가 펼쳐지고 **처음 펼치면 자동 ‘열람’**. 아래 상태 버튼으로 바꾸면 처리 기록(누가 · 언제, `log[].by`)에 남고, 끝내면 ‘다음 차례는 ○○ 님’ 안내. 위 처리 단계 칸(건수)을 누르면 그 상태만. 엑셀에 접수 번호 · 열람 일시 · 마지막 처리 · 새 질문 · 처리 기록까지. 두잉고 ‘강사 입점 문의’도 같은 화면 · 같은 상태를 써요(파트너센터 진행 단계도 5칸: 접수 → 열람 → 상담 → 계약 → 오픈).
  - **저자 · 강사 소개 카드**: 숫자 상자(‘1 클래스’) 대신 이름 오른쪽 검정 알약(아이콘 · 클래스 · 빨강 숫자, 누르면 강사 페이지). 휴대폰은 분야 꼬리표 오른쪽.
  - **바닥 ‘개정 예정’ 빨간 배지 뺌**: 약관 제3조 · 개인정보처리방침 13번(시행 7일 전 화면 공지) 때문에 생긴 표시라 PG 와는 상관없어요. 배지 대신 저작권 줄 위에 회색 안내 한 줄(시행일 11/10 0시에 저절로 사라져요). 약관 · 방침 페이지 맨 위 개정 안내는 그대로.
- **웹 아이콘**: 앱 아이콘 2안 — 흰 바탕 · 빨강 DOOGO / CLASS 두 줄(원본 `assets/brand/app-icon.svg`, 1024 각진 흰 정사각형 · 글자 폭 760). 탭 아이콘은 둥근 흰 사각형에 글자를 크게(폭 900), 안드로이드 maskable 은 동그랗게 잘려도 안전하게 글자 폭 620. `node scripts/web-icons.js` 가 원본에서 `assets/brand/favicon.svg` · `favicon.png` · `apple-touch-icon.png`(180) · `icon-192/512` · `icon-maskable-512` 와 사이트 맨 위 `apple-touch-icon.png` 를 만들고, `manifest.webmanifest` 가 안드로이드 홈 화면 아이콘을 알려요. 아이콘을 바꾸면 `index.html` 아이콘 · manifest 주소와 `manifest.webmanifest` 아이콘 주소의 `?v=` 도 올려 주세요(지금 `20261102b`).
- **휴대폰 아래 구매 막대**: 긴 버튼 문구(재수강 할인 · 입금 대기 등)는 두 줄로, 400px 이하 화면은 미리보기 버튼을 빼서 ‘수강신청 하기’가 잘리지 않아요.
- **테스트**: `node scripts/vod-test.js` 19)~20) — 수강권 · 재수강 할인 금액 · 연장권 거절 · 업데이트 기록 저장 범위 · 알림톡(연결 전 · 템플릿 없음 · 보냄 · 다시 보내기) · 두고 파트너스 지원서 저장 · 칸 정리(구글폼 새 칸 · 줄바꿈 · 길이) · 공개 범위(마스터만).

## 두고클래스 서버 연결 (회원 · 주문 · 결제)

정식 서버에서는 두고클래스 데이터를 문서별로 나눠 저장해요 — 공개 정보(클래스 · 배너 · 쿠폰 설정)는 `meta.vod`, 회원 `vm:` · 주문 `vo:` · 후기 `vr:` · 다짐 `vpl:` · 1:1 문의 `vq:` · 정산 `vpo:` · 숫자 집계 `vstat`. `db.js` 가 화면의 `d.vod` 를 이 문서들로 나누고 합치며, 누가 보고 고칠지는 서버 `api/_lib/vodaccess.js` 가 정해요(유료 강의 영상 · 자료 · LIVE 링크는 산 회원에게만, 회원은 쿠폰 · 포인트 · 주문 상태를 못 고침, 후기 포인트 · 수강생 수 · 찜 수는 서버가). 주문 · 결제 · 환불 · 무통장 · 쿠폰 받기 · 두잉고 강의실 입장은 `api/vod-pay` 로만. 정식 서버에서 처음 만들 때는 시안용 체험 회원 · 주문 · 후기 · 가짜 수강생 수를 빼고 시작해요. 환경 변수(`VOD_SERVER_AUTH=1` · 포트원 · 카카오 · Cloudflare)와 출시 순서는 `scripts/VOD-LAUNCH.md`.

## 다음 단계

1. 실제 운영 전에 체험 계정(강사 · 코치 · 수강생) 정리와 마스터 비밀번호 변경
2. 수강생이 많아지면 강사센터 처음 불러오기를 나눠 받기(지금은 강사 플랫폼 전체를 한 번에 받음)
3. AI 조교: Vercel 환경 변수 `ANTHROPIC_API_KEY` 를 넣으면 Claude로 답해요(모델 이름은 `AI_TUTOR_MODEL`). 키가 없으면 학습 자료에서 찾은 답을 보여 줘요.

- **모바일 최적화**: 360·390px에서 수강생 · 강사센터 · 마스터 · 공개 페이지의 모든 메뉴(햄버거 메뉴로 두 번씩)와 버튼 · 팝업을 점검했습니다. 입력칸 글자 16px(아이폰 확대 방지), 버튼 · 링크 터치 영역 확대, 빵부스러기는 ‘‹ 바로 위 화면’ 한 줄, 공지 제목 두 줄, 휴대폰에서는 화면을 옮기면 AI봇 창이 닫힙니다.
- **로고**: 수강생 화면 · 로그인 · 수료증 · 강의 소개 페이지 왼쪽 위 로고는 검은 바탕에 강사마다 정한 색(기본 정보 · 색상)의 화면 + 재생 버튼입니다.
- **무료강의 대표 영상 · 뉴질랜드 테마 · 한국 시간 (2026-11-01)**: 첫 화면 바로 아래 **대표 영상** 칸(`freeClass.intro.youtube`, 모든 강사 공통 · 강사센터 › 무료강의 페이지 › ‘YouTube 영상’ 탭 맨 위, 비우면 숨김 · 탭의 보임 스위치가 대표 영상 · 좌우 영상을 같이 켜고 꺼요) — 썸네일과 큰 재생 버튼만 먼저 보이고 누르면 그 자리에서 재생돼요. 내용이 그대로면 페이지를 다시 그리지 않아 1초 카운트다운 · 서버 새 소식에도 보던 영상이 끊기지 않아요. **뉴질랜드 테마(문대표)**는 검정 대신 하늘색: 첫 화면 하늘 · 흐르는 흰 구름 · 남알프스 설산 · 초록 언덕 그림, ‘Kia ora! 뉴질랜드에서 인사드려요’ 국기 배지, 포스터 엽서 테두리와 ‘NEW ZEALAND · Aotearoa’ 우표, 첫 화면 아래 짙은 숲 초록 띠 **‘왜 지금, 뉴질랜드 건강식품일까요?’**(청정 원료 · MPI 기준 · 인기 품목 · 아시아 최초 공장 승인 · 소량 제조), 흰 카드 · 고사리 초록 버튼, 맨 아래 ‘Ka kite anō!’ 인사, 남색 바닥. 고사리 잎 · 산 그림은 직접 그린 SVG(관광청 로고 · 상표 문구는 쓰지 않아요). 다른 강사는 예전 검정 화면 그대로. **강의 · 전자책 시간은 언제나 한국 시간(KST)**으로 읽고 보여 줘요(예전에는 보는 사람 휴대폰 시간대로 계산돼 뉴질랜드에서 열면 카운트다운이 4시간 어긋났어요). 일회성 작업 `2026-11-01-moon-free-1117`: 무료강의 **2026-11-17(화) 19:30**, 대표 영상 `mPFHz1JQj3U`(강사가 넣은 게 있으면 그대로), 카카오톡 오픈채팅 → `https://m.site.naver.com/2iZFQ`, 선물 전자책 1편 지금 공개 · 2편 **11/9(월) 19:00** · 3편 **11/17(화) 19:00**(노션 링크), 포스터를 날짜만 고친 `assets/landing/moon-thumb-1117.jpg` 로(강사가 바꾼 썸네일은 그대로), 자주 묻는 질문 맨 위 ‘무료강의는 언제 시작되나요?’ · ‘5주 실전 클래스’ → ‘4주’.
- **무료강의 2차 (2026-11-01)**: 강사센터 › 무료강의 페이지 탭을 **대표 영상**(첫 화면 아래 큰 영상 · 자기 보임 스위치) · **좌우 영상 3개**(따로 끄고 켬) · **사전 미션 · 질문** · **참여자 혜택**으로 나눴어요. 제목에 `*별표*`로 감싼 글자는 강조색(예: ‘문대표의 *사전 미션*’ → ‘사전 미션’만 빨강). 새 칸 **참여자 전원 증정 혜택**(`freeClass.bonus` — 배지 ‘🎁 톡방 참여자 전원 공개 예정 🎁’ · 01, 02 … 번호 목록(자료 이름 + 한 줄 설명, 최대 12개) · 아래 안내, 모든 강사 공통 · 항목이 없으면 숨김)은 카카오톡 오픈채팅 바로 앞에 와요. 뉴질랜드 테마는 직접 그린 산 · 구름 · 고사리 그림을 빼고 **실제 풍경 사진**으로 바꿨어요: 첫 화면 마운트 쿡 · 푸카키 호수(`assets/landing/nz-hero.jpg`, 휴대폰은 세로 구도 `nz-hero-m.jpg`, 글씨 쪽만 흰 덧칠), ‘왜 뉴질랜드’ 띠 고사리 숲(`nz-forest.jpg` + 짙은 초록 덧칠), 맨 아래 ‘Ka kite anō!’ 밀포드 사운드(`nz-milford.jpg`). 칸 제목은 크게(PC 34~44px · 휴대폰 29~34px), 아이비클래스 로고는 작게(230px · 휴대폰 190px) · ‘무료 LIVE 강의 진행 플랫폼’ 글씨는 크게. 일회성 작업 `2026-11-01-moon-free-mission`: 좌우 영상 3개 끄기(대표 영상만 · 영상 목록은 남김), 질문 칸 → **‘문대표의 사전 미션’**(강의 전에 딱 1분 · 새 구글폼 링크 · ‘사전 미션 하러 가기 →’ · ‘구글폼으로 연결됩니다 · 약 1분 소요’ · 초록 강조 상자 숨김), 참여자 전원 증정 혜택 01~08(전자책 1~3편 제목 · 소개와 강의 내용으로 만든 목록 — 비어 있을 때만 넣고, 강사센터에서 고쳐요).
- **무료강의 3차 (2026-11-01)**: ‘진행 예정인 강의’ 카드의 **무료강의 날짜를 크게**(PC 21px · 휴대폰 18px, 연한 바탕 상자, 날짜 / 시간이 따로 줄바꿈 — `landing.js` `longParts`) 보여 주고, 위쪽 **강의 플랫폼 로고(아이비클래스)는 작게**(뉴질랜드 160px · 휴대폰 136px) 줄였어요. 스타일은 `doogo-free.css` 맨 아래에 있어요.
- **참여자 전원 증정 — 간단 카드 (2026-11-01)**: 길던 01~08 목록 칸을 **한 장짜리 카드**로 줄였어요 — 선물 아이콘 · 작은 글씨(배지, 이모지는 빼고) · 제목 · ‘자료 N가지 전원 무료’ · 노란 **오픈채팅에서 받기** 버튼(카카오톡 칸의 오픈채팅 링크). 자료 목록은 ‘자료 N가지 보기’를 눌러야 펼쳐져요(이름만 · 아래 안내). 강사센터 › 참여자 혜택 편집도 제목 · 작은 글씨 · 자료 이름 · 펼친 목록 아래 안내만 남겼고, 아예 숨기려면 ‘이 칸 페이지에 보이기’를 끄면 돼요.
- **무료강의 페이지 (올블랙 + 3D)**: 모든 강사 공통으로 검정 바탕입니다. 강사마다 다른 건 포인트 색(기본 정보 · 색상) · 썸네일 · 문구입니다. 첫 화면은 왼쪽 헤드라인 · 3D 키캡 카운트다운, 오른쪽 기울어진 3D 썸네일(썸네일이 없으면 제목으로 자동 포스터)과 떠다니는 타일, 아래 원근 바닥 그리드입니다. 버튼은 아래로 두께가 있는 3D 버튼, 선물 전자책은 3D 책 표지입니다. 강사 소개 · 맨 아래 신청하기 칸은 없앴고, 강의 플랫폼(아이비클래스) 로고는 ‘● LIVE 진행’ 칩 옆 검정 배지로 보입니다.
- **한국 · 뉴질랜드 시간 (문대표)**: 수강생 화면 위(넓은 화면은 헤더 가운데, 태블릿·휴대폰은 헤더 아래 띠)에 한국 · 뉴질랜드 현재 시간이 나옵니다. 브라우저 시간대 데이터로 계산해서 뉴질랜드 서머타임(9월 마지막 일요일 ~ 4월 첫 일요일, 한국보다 +4시간 / 그 외 +3시간)이 자동 반영되고 ‘서머타임 / 표준시’로 표시됩니다. 강사센터 ‘기본 정보’에서 켜고 끌 수 있습니다(기본: 문대표만 켜짐).
- **1:1 상담 (예전 1:1 소통채널)**: 모든 강사 공통 메뉴(응원 영상 아래). 강사센터 ‘1:1 상담 채널’에서 채널 이름 · 종류(카카오톡 채널 · 오픈채팅 · 채널톡 · 네이버 톡톡 · 인스타그램 DM · 이메일 · 전화 · 기타) · 설명 · 연결 주소 · 운영 시간 · 버튼 글자를 정합니다. 수강생은 자료실처럼 카드로 보고, 누르면 그 채널로 연결됩니다. 이메일은 주소만, 전화는 번호만 적어도 바로 열립니다. 주소가 빈 카드는 ‘준비 중’으로 보이고, 개별 카톡방처럼 공개 링크가 없는 채널은 ‘링크가 없을 때 보일 안내’에 적은 문구가 카드에 보입니다. 카드 맨 위 작은 머리말(예: STEP 1 · 제조 상담)도 넣을 수 있습니다. 카드마다 아이콘 · 색(아이콘 · 버튼 · 머리말 · 위쪽 띠)을 따로 고를 수 있어서, 같은 카카오톡 채널이 여러 개여도 구분됩니다. 문대표는 두고바이오(뉴질랜드 제조공장 · 파랑) · 제조 입금 후 개별 카톡방(보라) · 두고푸드 식품 전문 도매몰(주황) 3개입니다.
- **수료증**: 종이 질감 · 이중 테두리 · 수료 로제트 · 강사 직인 · 증서 번호가 들어간 A4 가로 디자인(인쇄 · PDF 저장 한 장). 휴대폰에서는 세로로 정리됩니다. 체험 계정(`demo: true`, 이수진 / 2186)은 모든 주차와 수료증이 ‘체험 계정’ 표시와 함께 열려 있고, 강사 미리보기에서는 잠긴 수료증을 ‘미리보기’로 열어 볼 수 있습니다. 과제 화면에서 ‘‹ 1주차’ · 뒤로 가기로 돌아오면 보던 자리 그대로 돌아갑니다. 네이버 카페 링크는 휴대폰에서는 모바일 카페(m.cafe.naver.com), PC 에서는 PC 카페로 열립니다(`main.js` 의 `cafeLink`).
- **제휴채널**: 모든 강사 공통 메뉴(1:1 소통채널 아래). 탭(전체보기 · 두고그룹 · 제휴사)으로 나뉘고, ‘맨 위에 크게’를 켠 곳(문대표: 두고 N카페, 문대표 수강생 전용)은 가장 위 큰 카드와 ‘제휴 혜택 · 할인 코드는 모두 두고 N카페에서 안내’ 띠로 보입니다. 두고그룹: 두고 N카페 · 두고커넥트 · 두고푸드 / 제휴사: 코워크시티(비상주) · 유트랜스퍼(해외송금, 카페 글로 연결). 강사센터 ‘제휴채널’에서 이름 · 분류 · 머리말 · 설명 · 강조 항목 · 주소 · 버튼 · 아이콘 · 색을 바꿉니다. 다른 강사는 따로 정하기 전까지 문대표 구성이 강사 이름으로 바뀌어 보입니다. 네이버 카페 주소에는 네이버 표시가 붙습니다.
- **카카오톡 표시**: 1:1 소통채널의 카카오톡 채널 · 오픈채팅 카드에는 카카오톡 채널 표시(Ch)가 아이콘 모서리 · 안내 줄 · 버튼(노란 ‘카카오톡’ 버튼)에 붙어, 누르면 카카오톡으로 연결된다는 걸 알 수 있습니다.
