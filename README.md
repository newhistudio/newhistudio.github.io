# 냥냥오목전쟁 미니게임 (홍보용 웹, 정적 HTML)

뉴히스튜디오 · 냥냥오목전쟁 홍보용 30초 미니게임 모음. 서버 · 빌드 도구 없음 → GitHub Pages(newhistudio)에 그대로 올림.
게임 본편 코드와 **다른 저장소**(본편은 공개하지 않음).

## 구조
```
index.html            게임 목록(스레드 · 인스타 프로필 링크용)
engine/site.js        사이트 공통(스토어 주소 · 통계 토큰)
engine/engine.css     공통 화면
engine/engine.js      시작 → 30초 플레이 → 결과 카드(1080×1350) · 공유 · 구글 플레이 단추
engine/omok.js        오목 규칙 · 약한 AI · 판/돌 그리기(돌 모양: gift · bell · sheep · stone)
games/santa/          산타냥 선물 오목(config.js만 바꾸면 새 게임)
assets/               기사냥 · 로고 · 글꼴(프리텐다드, OFL)
tools/serve.js        내 컴퓨터에서 열어 보기
```

## 새 게임 만들기
1. `games/santa` 폴더를 통째로 복사 → 이름 바꾸기
2. `config.js`에서 id · 제목 · 색 · 돌 모양 · 칭호 · 대사만 바꾸기
3. `index.html` 목록에 한 줄 추가

## 내 컴퓨터에서 열어 보기
```
node tools/serve.js
```
→ 브라우저에서 http://localhost:5173 (파일을 더블클릭하면 결과 카드 저장이 막힘 — 꼭 서버로)

## 유입 표시
- 링크 뒤에 `?src=threads` · `?src=insta` · `?src=tiktok` 붙이기 → 구글 플레이 단추에 `utm_source`로 넘어감(플레이 콘솔 획득 보고서에서 확인)
- 검사: `?debug=1`이면 콘솔에서 `NYANG_DEBUG()`로 판 상태 보기

## AI 세기
config의 `aiBlockRate`(열린 셋 막을 확률) · `aiFourRate`(넷 막을 확률). 12-11 모의 2,000판(대충 두는 사람): 0.25 / 0.7 → 이김 약 75%, 이긴 판 수 중간값 7.
