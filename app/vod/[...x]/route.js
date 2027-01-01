/* 스토어 화면 /vod/<화면> (2027-01 리브랜딩) — 전체 클래스 · 분야 · 강사진 · 강사 · 소개 · 파트너스 · 지원서 · 강사 모집 · 검색 · 약관 예전 주소는 그 화면의 제목 · 설명 · 대표 주소,
 * 개인 화면(마이페이지 · 결제 · 주문 · 강의실 · 로그인 · 가입)은 검색 제외, 없는 스토어 주소는 ‘페이지를 찾을 수 없어요’(404).
 * 클래스 상세(app/vod/p/[id]) · 패밀리(app/vod/family)는 따로 있어요. React 화면이 켜진 주소는 proxy.js 가 먼저 /n/… 로 넘겨요.
 * 처리는 nextlib/page-route.js · 규칙 class/api/_lib/pagemeta.js */
import { pageGET } from "../../../nextlib/page-route.js";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const GET = pageGET;
