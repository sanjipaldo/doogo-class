package com.doogoclass.app;

/**
 * 웹뷰 안에서 열지, Capacitor 기본 처리에 맡길지 정하는 규칙.
 * 안드로이드 기능을 쓰지 않아서 단위 시험(NavRulesTest)으로 확인해요.
 *
 * 앱은 우리 사이트(*.doogoclass.com)를 보여 줘요. 우리 사이트에서 다른 주소로 갈 때는 Capacitor 기본 처리 그대로예요.
 * capacitor.config.json 의 allowNavigation(토스 결제창 · 카카오 로그인)은 앱 안에서, 그 밖은 바깥 브라우저로 열려요.
 *
 * 그런데 결제창 · 카카오 로그인 화면 안에서 카드사 인증 같은 다른 주소로 넘어갈 때 그 화면이 바깥 브라우저로 열리면,
 * 결제 · 로그인이 브라우저에서 끝나고 앱으로 돌아오지 않아요.
 * 그래서 지금 화면이 우리 사이트가 아닐 때(= 결제 · 로그인 중) 가는 웹 주소는 앱 안에서 이어서 열어요.
 * (토스페이먼츠 문서 ‘웹뷰(WebView) 연동하기’: 웹 주소는 웹뷰가 그대로 열고, 앱 주소만 따로 처리 · 2026-12-17)
 * Play 스토어 웹 주소는 예외예요 — 앱 설치 화면은 Play 스토어 앱이 여는 게 맞아요.
 */
final class NavRules {
    private NavRules() {}

    /** http · https 주소인지 */
    static boolean isWeb(String url) {
        if (url == null) return false;
        String u = url.toLowerCase();
        return u.startsWith("https://") || u.startsWith("http://");
    }

    /** 주소의 호스트(소문자). 웹 주소가 아니거나 읽을 수 없으면 null */
    static String hostOf(String url) {
        if (!isWeb(url)) return null;
        int s = url.indexOf("://") + 3;
        int e = s;
        while (e < url.length() && "/?#\\".indexOf(url.charAt(e)) < 0) e++;
        String auth = url.substring(s, e);
        int at = auth.lastIndexOf('@');
        if (at >= 0) auth = auth.substring(at + 1);
        if (auth.startsWith("[")) return null; // IPv6 주소는 쓰지 않아요
        int colon = auth.indexOf(':');
        if (colon >= 0) auth = auth.substring(0, colon);
        return auth.isEmpty() ? null : auth.toLowerCase();
    }

    /** 우리 사이트(doogoclass.com · www · doinggo 등 하위 주소)인지 */
    static boolean isOurHost(String host) {
        if (host == null) return false;
        return host.equals("doogoclass.com") || host.endsWith(".doogoclass.com");
    }

    /** Play 스토어 웹 주소인지 (앱 설치 화면은 Play 스토어 앱으로) */
    static boolean isStoreHost(String host) {
        if (host == null) return false;
        return host.equals("play.google.com") || host.equals("market.android.com");
    }

    /**
     * 결제 · 로그인 화면 안에서 이어지는 웹 주소면 true (앱 안에서 열기).
     * false 면 Capacitor 기본 처리(allowNavigation 이면 앱 안, 아니면 바깥 브라우저)예요.
     *
     * @param currentUrl 지금 웹뷰에 떠 있는 화면 주소 (WebView.getUrl())
     * @param targetUrl  가려는 주소
     */
    static boolean stayInApp(String currentUrl, String targetUrl) {
        if (!isWeb(targetUrl)) return false;
        String cur = hostOf(currentUrl);
        if (cur == null || isOurHost(cur)) return false;
        String to = hostOf(targetUrl);
        if (to == null || isStoreHost(to)) return false;
        return true;
    }
}
