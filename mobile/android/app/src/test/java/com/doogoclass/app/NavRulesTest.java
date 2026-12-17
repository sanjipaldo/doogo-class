package com.doogoclass.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** NavRules — 결제 · 카카오 로그인 중 다음 화면을 앱 안에서 이어서 여는지 (자동 빌드에서 실행해요) */
public class NavRulesTest {

    @Test
    public void hostOf_readsHostOnly() {
        assertEquals("www.doogoclass.com", NavRules.hostOf("https://www.doogoclass.com/#/vod"));
        assertEquals("kauth.kakao.com", NavRules.hostOf("https://kauth.kakao.com/oauth/authorize?client_id=x&redirect_uri=y"));
        assertEquals("pay.toss.im", NavRules.hostOf("https://user:pw@Pay.Toss.im:443/path"));
        assertEquals("a.example.com", NavRules.hostOf("http://a.example.com?x=1"));
        assertEquals("a.example.com", NavRules.hostOf("https://a.example.com#frag"));
        assertNull(NavRules.hostOf("intent://pay#Intent;scheme=ispmobile;end"));
        assertNull(NavRules.hostOf("about:blank"));
        assertNull(NavRules.hostOf(null));
        assertNull(NavRules.hostOf("https://"));
    }

    @Test
    public void ourSite_keepsCapacitorDefault() {
        // 우리 사이트에서 나가는 주소는 Capacitor 기본 처리(allowNavigation 이면 앱 안, 아니면 바깥 브라우저)
        assertFalse(NavRules.stayInApp("https://www.doogoclass.com/#/vod", "https://www.instagram.com/x"));
        assertFalse(NavRules.stayInApp("https://doogoclass.com/", "https://kauth.kakao.com/oauth/authorize"));
        assertFalse(NavRules.stayInApp("https://doinggo.doogoclass.com/room", "https://youtube.com/watch?v=1"));
        assertTrue(NavRules.isOurHost("www.doogoclass.com"));
        assertTrue(NavRules.isOurHost("doogoclass.com"));
        assertFalse(NavRules.isOurHost("doogoclass.com.evil.example"));
        assertFalse(NavRules.isOurHost("notdoogoclass.com"));
    }

    @Test
    public void paymentAndLogin_continueInApp() {
        // 토스 결제창 안에서 카드사 인증 화면으로
        assertTrue(NavRules.stayInApp("https://pay.toss.im/checkout", "https://card.example.co.kr/auth"));
        // 카드사 화면에서 다시 다른 인증 화면으로
        assertTrue(NavRules.stayInApp("https://card.example.co.kr/auth", "https://acs.example.com/step2"));
        // 결제가 끝나 우리 사이트로 돌아오기
        assertTrue(NavRules.stayInApp("https://pay.toss.im/checkout", "https://www.doogoclass.com/pay/success?x=1"));
        // 카카오 계정 로그인 화면에서 동의 화면으로
        assertTrue(NavRules.stayInApp("https://accounts.kakao.com/login", "https://kauth.kakao.com/oauth/authorize"));
    }

    @Test
    public void storeAndAppLinks_notKeptInApp() {
        // 앱 설치 화면은 Play 스토어 앱으로
        assertFalse(NavRules.stayInApp("https://pay.toss.im/checkout", "https://play.google.com/store/apps/details?id=x"));
        // 앱 주소(intent · ispmobile)는 MainActivity 가 따로 열어요
        assertFalse(NavRules.stayInApp("https://pay.toss.im/checkout", "intent://pay#Intent;scheme=ispmobile;end"));
        assertFalse(NavRules.stayInApp("https://pay.toss.im/checkout", "ispmobile://TID=1"));
        // 지금 화면을 모르면 기본 처리
        assertFalse(NavRules.stayInApp(null, "https://card.example.co.kr/auth"));
        assertFalse(NavRules.stayInApp("about:blank", "https://card.example.co.kr/auth"));
    }
}
