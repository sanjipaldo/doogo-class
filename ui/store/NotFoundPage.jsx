"use client";
/* 없는 주소 (2027-01 리브랜딩) — 예전 vod.js pageNotFound 와 같은 모양
 *  · 서버가 ‘없는 주소’로 본 주소(<html data-nf="1"> · VOD.nfNow())를 처음 연 동안 스토어 화면 대신 그려요 (ui/App.jsx)
 *  · 다른 화면으로 옮긴 뒤 같은 주소에 다시 오면 그 화면이 자기 빈 화면을 그려요 (예전 화면과 같은 규칙) */
import { useEffect } from "react";
import Shell from "./Shell.jsx";
import { EmptyBox } from "./TeachersPage.jsx";
import { VOD } from "../lib/legacy.js";

export default function NotFoundPage({ n, moved }) {
  useEffect(() => {
    if (VOD().applyMeta) VOD().applyMeta(); // 제목 · 검색 제외 (shared/seo.js NF)
    if (window.applyStudentTheme) window.applyStudentTheme(null);
    try { sessionStorage.setItem("dc:last", window.ROUTE.hash); } catch (e) { /* 기억만 못 해요 */ }
    if (moved) window.scrollTo(0, 0);
  }, [n, moved]);
  return (
    <Shell nav="" tab="" n={n}>
      <div className="vd-wrap vd-nf">
        <EmptyBox ic="search" t="페이지를 찾을 수 없어요" p="주소가 바뀌었거나 없는 페이지예요. 두고클래스에서 다른 클래스를 찾아보세요.">
          <a className="vd-btn vd-btn-p" href="#/vod">두고클래스 홈</a>{" "}<a className="vd-btn vd-btn-o" href="#/vod/c/all">전체 클래스 보기</a>
        </EmptyBox>
      </div>
    </Shell>
  );
}
