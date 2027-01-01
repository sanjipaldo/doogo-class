/* 스토어 예전 주소 /vod — 스토어 홈과 같은 미리보기 정보 · 대표 주소는 / (처리는 nextlib/page-route.js · 규칙 class/api/_lib/pagemeta.js) */
import { pageGET } from "../../nextlib/page-route.js";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const GET = pageGET;
