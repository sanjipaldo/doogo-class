"use client";
/* DOOGO CLASS VOD 학습 시스템 그림 (예전 vod.js sysMock — 사진 대신 CSS 로 그린 작은 화면 · 흑백 + 레드 포인트)
 * 홈 ‘실행까지 함께하는 VOD’ · 소개 화면이 같이 써요. 예전 화면이 그린 모양 그대로 옮겼어요 (예전 화면 출력을 JSX 로) */

/** k: room · files · note · ai · coach */
export default function SysMock({ k }) {
  if (k === "room") return (
    <>
      <div className="mk-win">
        <div className="mk-bar"><i /><i /><i /><span>두잉고 강의실</span></div>
        <div className="mk-room">
          <div className="mk-video"><span className="mk-play" /><span className="mk-wm">김OO · VOD 수강생</span><span className="mk-seek"><u /></span></div>
          <div className="mk-list"><p className="done"><i />1-1 시작 전 체크리스트</p><p className="done"><i />1-2 기본기 익히기</p><p className="cur"><i />2-1 실습 따라 하기</p><p><i />2-2 실전에 적용하기</p></div>
        </div>
        <div className="mk-prog"><span>전체 진도</span><b>67%</b><span className="mk-pbar"><u /></span></div>
      </div>
    </>
  );
  if (k === "files") return (
    <>
      <div className="mk-win">
        <div className="mk-bar"><i /><i /><i /><span>수업 자료</span></div>
        <div className="mk-files">
          <p style={{ "--k": "0" }}><em className="t-pdf">PDF</em><b>실전 교재</b><small>42쪽</small><span className="mk-dl" /></p>
          <p style={{ "--k": "1" }}><em className="t-xlsx">XLSX</em><b>실습 워크시트</b><small>엑셀</small><span className="mk-dl" /></p>
          <p style={{ "--k": "2" }}><em className="t-pdf">PDF</em><b>단계별 체크리스트</b><small>12항목</small><span className="mk-dl" /></p>
          <p style={{ "--k": "3" }}><em className="t-zip">ZIP</em><b>실습 템플릿</b><small>5종</small><span className="mk-dl" /></p>
        </div>
      </div>
    </>
  );
  if (k === "note") return (
    <>
      <div className="mk-win">
        <div className="mk-bar"><i /><i /><i /><span>강의 노트</span></div>
        <div className="mk-notes">
          <p style={{ "--k": "0" }}><time>03:12</time><span>기본 동작부터 천천히 → 속도는 나중에</span></p>
          <p style={{ "--k": "1" }}><time>12:40</time><span>자주 하는 실수 3가지 꼭 확인</span></p>
          <p style={{ "--k": "2" }}><time>21:05</time><span>오늘 실습은 10분씩 세 번 반복</span></p>
          <span className="mk-pen">+ 메모하기</span>
        </div>
      </div>
    </>
  );
  if (k === "ai") return (
    <>
      <div className="mk-win">
        <div className="mk-bar"><i /><i /><i /><span>AI 조교 · 24시간</span></div>
        <div className="mk-chat">
          <p className="me">처음엔 무엇부터 연습해야 해요?</p>
          <p className="bot">강의에서 말한 순서 세 가지를 먼저 보세요. ① 기본기 ② 자주 쓰는 도구 ③ 짧은 실습 반복이에요.</p>
          <p className="me">실습 자료는 어디서 받아요?</p>
          <p className="bot typing"><i /><i /><i /></p>
        </div>
      </div>
    </>
  );
  if (k === "coach") return (
    <>
      <div className="mk-win">
        <div className="mk-bar"><i /><i /><i /><span>1:1 코칭 · TEA TIME</span></div>
        <div className="mk-coach">
          <p className="q"><small>내 코칭 질문 · 남은 코칭 2회</small>실습 과제를 해 봤는데, 이 순서가 맞을까요?</p>
          <p className="a"><i className="mk-av">강</i><span><b>강사님 답변</b>2단계를 먼저 충분히 연습해 보세요. 익숙해지면 그때 3단계로 넘어가요.</span></p>
          <p className="tea"><em>TEA TIME</em><span>11/12 (수) 19:00 · 강남</span><u>확정</u></p>
        </div>
      </div>
    </>
  );
  return null;
}
