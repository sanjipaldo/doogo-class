/* 앱에서 파는 상품 (2026-12-24 · Google Play 결제 정책) — 화면(예전 화면 · React)과 서버(api/vod-pay.js)가 같은 규칙을 써요.
 *  두고클래스 앱(사용자 에이전트 DoogoClassApp/ → html.dc-app · window.DC_APP)은 구글 결제(결제 선택) 연동 전까지 디지털 상품을 팔지 않아요.
 *   · 앱에서 파는 것: 종이책(배송 상품) · 오프라인 클래스(현장 수업) 수강권 — 구글 정책상 실물 상품 · 현장 서비스는 구글 결제 대상이 아니에요
 *   · 앱에서 안 파는 것: VOD · 전자책 · LIVE(온라인) 수강권과 1:1 코칭권 · TEA TIME(온라인) — 구매 · 장바구니 · 선물 버튼과 가격을 숨겨요
 *   · 그대로: 이미 산 강의 보기 · 0원(무료) 신청 · 쿠폰 · 포인트 전액 주문 · 웹사이트(브라우저) 화면 전부
 *   · 앱 안에 ‘웹에서 사세요’ 같은 안내 · 링크는 넣지 않아요 (구글 정책: 다른 결제 수단으로 이끄는 안내 금지)
 *  브라우저: <script src="shared/appsell.js"> → window.DCS.appsell · Node: require("./shared/appsell")
 *  브라우저에서 앱 화면 미리 보기: 주소에 ?app=1 (쿠키 dc_app · ?app=0 이면 끔 — class/index.html 머리 스크립트) */
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make();
  else (root.DCS = root.DCS || {}).appsell = make();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  /** 앱에서 팔 수 있는 상품 종류 (shared/price.js TYPES 이름) */
  const PHYS = { book: 1, offline: 1 };
  /** 앱에서 이 상품 종류 · 주문 칸 종류들(kind: course · coach · tea …)을 팔 수 있는지 — 수강권(course)만, 코칭권 · TEA TIME 은 안 돼요 */
  const sellable = (type, kinds) => !!PHYS[type] && (kinds && kinds.length ? kinds : ["course"]).every((k) => (k || "course") === "course");
  /** 앱에서 이 상품(객체)을 팔 수 있는지 */
  const productOk = (p) => !!p && !!PHYS[p.type];
  /** 지금 앱 안인지 (브라우저 · 서버에서는 늘 false) */
  const inApp = () => typeof window !== "undefined" && !!window.DC_APP;
  /** 앱 안에서 이 상품의 구매 · 가격을 숨길지 — 디지털 상품이면 숨겨요 (무료 · 이미 산 강의인지는 화면이 따로 봐요) */
  const hide = (p) => inApp() && !productOk(p);
  /** 앱 안에서 1:1 코칭권 · TEA TIME 같은 추가 상품(디지털 서비스)을 숨길지 */
  const hideAddon = () => inApp();
  return { PHYS, sellable, productOk, inApp, hide, hideAddon };
});
