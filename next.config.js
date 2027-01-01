/* Next.js 전환 1단계 — Next.js 가 지금 화면과 API 를 그대로 내보내요 (눈에 보이는 변화 없음)
 *  · 화면: class/ 의 브라우저 파일을 빌드 때 public/ 으로 복사 (class/scripts/site.js public) → 점(.)이 없는 주소는 모두 index.html
 *  · API: pages/api/<이름>.js → class/api/<이름>.js 그대로 (nextlib/legacy-api.js)
 *  · 주소 · 보안 헤더 · doinggo.doogoclass.com 넘기기는 예전 vercel.json 과 같아요 */
"use strict";
const fs = require("fs");
const path = require("path");
const { PHASE_PRODUCTION_BUILD } = require("next/constants");

const SECURITY = [
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" }
];

// 검색 제외(X-Robots-Tag) 개인 화면 — 강사센터 · 두잉고 강의실(홈 · 로그인 · 커리큘럼 · 과제 …) · 두고클래스 마이페이지 · 결제 · 주문 · 강의실 · 로그인 · 가입 · 두잉고 연결
//  공개 화면(스토어 · 클래스 상세 · 강사 소개 /p · 무료강의 /free · 두잉고 소개 · 약관 · 파트너스 /vod/partners)은 빼지 않아요 — /partners(강의실 제휴 혜택)와 /vod/partners 는 달라요
const PRIVATE_PATHS = "/:p((?:center|home|login|vodclass|curriculum|replays|showcase|notes|glossary|missions|schedule|notices|qna|docs|bot|library|motivation|channels|certificate|page|partners|vod/(?:my|checkout|order|learn|login|signup|dg))(?:/.*)?)";

// 서버 코드가 파일 이름을 만들어서 읽는 것 (처음 데이터 data.js · AI 조교 자료) + 공용 규칙 — 화면 파일 db.js 는 서버가 이제 쓰지 않아요 (2단계)
const INCLUDE = ["class/data.js", "class/coach-perms.js", "class/shared/*.js", "class/api/_lib/tutor/*.md", "class/api/_lib/tutor/*.json", "class/api/_lib/tutor/*/*.md", "class/api/_lib/tutor/*/*/*.md"];

/** 서버 코드(class/api/*.js)가 require 하는 파일 — 예전 Vercel 서버 함수와 같은 방법(nft)으로 찾아요 */
async function traceApi() {
  const { nodeFileTrace } = require("next/dist/compiled/@vercel/nft");
  const dir = path.join(__dirname, "class", "api");
  const files = fs.readdirSync(dir).filter((f) => /^[a-z-]+\.js$/.test(f)).map((f) => path.join("class", "api", f)).concat([path.join("class", "api", "_lib", "pagemeta.js")]); // 3단계: 미리보기 페이지 · 사이트맵
  const { fileList } = await nodeFileTrace(files, { base: __dirname, processCwd: __dirname });
  return [...fileList].filter((f) => !/^node_modules\/(next|react|react-dom|scheduler)\//.test(f)).sort();
}

module.exports = async (phase) => {
  const traced = phase === PHASE_PRODUCTION_BUILD ? await traceApi() : [];
  // 3단계 미리보기 페이지 · 사이트맵: 서버 코드 + 약관 글(legal.js) · 고정 주소 목록(sitemap.xml) + 화면 틀 index.html · 공유 사진 목록(빌드 때 public/ 으로)
  const PAGE = traced.concat(INCLUDE, ["class/legal.js", "class/sitemap.xml"]).map((f) => "./" + f).concat(["./public/index.html", "./public/og-images.json"]);
  return {
    poweredByHeader: false,
    reactStrictMode: true,
    // 예전처럼 /vod/ 같은 끝 빗금을 다른 주소로 넘기지 않아요 (화면이 알아서 읽어요)
    skipTrailingSlashRedirect: true,
    outputFileTracingRoot: __dirname,
    outputFileTracingIncludes: {
      "/api/*": traced.concat(INCLUDE).map((f) => "./" + f),
      // 3단계: 미리보기 페이지 (app/route.js 스토어 홈 · app/vod/p · app/p · app/free · app/doinggo · 약관 3개) · 사이트맵 (app/sitemap.xml)
      // 키는 ‘함수 이름에 이 글자가 들어 있으면’(contains) 이라서 "/" 는 모든 함수에 들어가요 — 스토어 홈(/)만 따로 고를 키가 없어서예요 (API 함수에는 작은 글 파일 몇 개가 더 들어갈 뿐)
      "/": PAGE,
      // 클래스 공유 사진 /og/vod/<클래스> (2026-12-01): 글꼴(Pretendard 원본 WOFF) + 강사 누끼 사진 · 종이책 표지 (없는 사진은 사이트 주소로 받아요)
      "/og/": ["./nextlib/og-fonts/*.woff", "./class/assets/home/*-profile.webp", "./class/assets/vod/book/*.webp"]
    },
    async headers() {
      return [
        { source: "/:path*", headers: SECURITY },
        { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
        // 개인 화면은 검색에서 빼요 (2027-01 리브랜딩) — 예전 화면 · React 화면 모두 (화면 안 meta 와 같은 뜻)
        { source: PRIVATE_PATHS, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }
      ];
    },
    async redirects() {
      return [{ source: "/:path*", has: [{ type: "host", value: "doinggo.doogoclass.com" }], destination: "https://www.doogoclass.com/doinggo", permanent: false }];
    },
    async rewrites() {
      // 파일 · API 를 먼저 찾고(fallback), 없으면 점(.)이 없는 주소는 화면(index.html)으로 — /vod/p/v5 · /doinggo · /center/… (예전 vercel.json 과 같음)
      return { fallback: [{ source: "/:path((?!api/)[^.]*)", destination: "/index.html" }] };
    }
  };
};
module.exports.INCLUDE = INCLUDE; // 서버 시험(class/scripts/vod-test.js)이 확인해요
module.exports.PRIVATE_PATHS = PRIVATE_PATHS; // 검색 제외 개인 화면 규칙 — 서버 시험이 확인해요
