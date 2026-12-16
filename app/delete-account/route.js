/* 계정 삭제 안내 /delete-account (2026-12-16 · 앱 출시 — Google Play ‘계정 삭제 URL’) — 화면과 같은 제목 · 대표 주소 + 삭제 방법 글 전체
 * (자바스크립트 없이 여는 앱 마켓 검토 · 검색 로봇도 읽게 · 처리는 nextlib/page-route.js · 규칙 class/api/_lib/pagemeta.js legalPage) */
import { pageGET } from "../../nextlib/page-route.js";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const GET = pageGET;
