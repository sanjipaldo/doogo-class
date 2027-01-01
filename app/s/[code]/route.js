/* 짧은 링크 /s/<코드> → 그 클래스 주소로 (2027-01-01 · 규칙 class/api/_lib/shortlink.js · 만들기 /api/short)
 *  · 302 로 넘겨요 (별칭은 가는 곳을 바꿀 수 있어요 · 누른 수를 세요) · 캐시하지 않아요 · 검색에 올리지 않아요
 *  · 들어올 때 붙어 온 값(utm_source 같은 것)은 가는 곳에 더해요 (가는 곳에 이미 있는 rs 같은 값은 그대로)
 *  · 누른 수는 응답을 보낸 뒤에 세요 (after) — 링크 미리보기 로봇 · HEAD 요청은 세지 않아요
 *  · 없는 코드 · 지운 별칭 · 서버 오류는 스토어 첫 화면으로 */
import { after } from "next/server";
import { legacyLib } from "../../../nextlib/legacy-api.js";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

// 가는 곳은 늘 이 사이트 안 주소(/…)라 그대로 보내요 — 브라우저가 지금 연 주소(www · 미리보기 · 로컬) 기준으로 열어요 (req.url 의 호스트를 믿지 않아요)
function go(dest) {
  const loc = /^\/(?![/\\])/.test(String(dest || "")) ? String(dest) : "/";
  return new Response(null, { status: 302, headers: { Location: loc, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
async function handle(req, ctx, count) {
  const url = new URL(req.url);
  let link = null, SL = null;
  try {
    const p = (await ctx.params) || {};
    SL = legacyLib("api/_lib/shortlink.js");
    link = await SL.get(decodeURIComponent(String(p.code || "")));
  } catch (e) { console.error("[short]", url.pathname, e && e.message); }
  if (!link) return go("/");
  if (count && SL.counts(req.headers.get("user-agent")) && SL.fresh(link.code, SL.ipOf((n) => req.headers.get(n)))) after(() => SL.hit(link.code).catch((e) => console.error("[short] hit", e && e.message)));
  return go(SL.target(link.to, url.searchParams));
}
export function GET(req, ctx) { return handle(req, ctx, true); }
export function HEAD(req, ctx) { return handle(req, ctx, false); }
