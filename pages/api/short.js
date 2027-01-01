/* 두고 클래스 API (/api/short) — 짧은 링크 만들기 · 마스터 목록 · 별칭 (실제 코드는 class/api/short.js) */
import { legacyApi } from "../../nextlib/legacy-api.js";

export const config = { api: { bodyParser: false, responseLimit: false, externalResolver: true }, maxDuration: 30 };
export default legacyApi("short");
