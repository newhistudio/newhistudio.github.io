// 산타냥 선물 오목 (12/18 ~ 12/25)
window.GAME = {
  id: "santa",
  title: "산타냥 선물 오목",
  subtitle: "루돌프냥보다 먼저 선물상자 5개를 한 줄로! (30초)",
  board: 9,
  timeLimit: 30,
  aiBlockRate: 0.25,         // 열린 셋을 막을 확률(낮을수록 쉬움)
  aiFourRate: 0.7,           // 다섯 직전(넷)을 막을 확률 — 12-11 모의 2,000판: 이김 약 75% · 이긴 판 수 중간값 7
  snow: true,
  hat: "none",               // 12-11 산타 기사냥 원화(코스튬) 사용 → 도형 모자 안 씀
  art: { hero: "assets/santa_knight.png", win: "assets/santa_knight_cheer.png" },
  stones: { player: "gift", ai: "bell" },
  colors: { bg: "#b3262b", accent: "#ffd23f", board: "#f7e6c4", line: "#c9a46a", cardTop: "#c22f33", cardBottom: "#6e1018" },
  text: {
    me: "🎁 기사냥(나)", ai: "루돌프냥 🔴",
    yourTurn: "내 차례! 선물상자를 놓아요", aiTurn: "루돌프냥이 생각 중…",
    startBubble: "선물 배달 가자냥!",
    winToast: "배달 완료!", loseToast: "선물을 뺏겼다!", timeoutToast: "시간 끝!", drawToast: "무승부!",
  },
  cheer: ["좋아, 하나 더냥!", "루돌프냥 코를 조심해!", "줄이 보인다냥!", "거의 다 왔다냥!", "썰매 출발 준비냥!"],
  titles: [
    { maxMoves: 5, text: "전설의 선물 배달냥" },
    { maxMoves: 7, text: "썰매 에이스냥" },
    { maxMoves: 10, text: "믿음직한 산타 조수냥" },
    { maxMoves: 99, text: "포장은 끝낸 견습 산타냥" },
  ],
  otherTitles: { lose: "루돌프냥에게 선물 뺏긴 냥", timeout: "포장하다 크리스마스 지나간 냥", draw: "선물 나눠 가진 냥" },
  lines: {
    win: ["메리 냥스마스! 배달 완료냥!", "올해 선물은 내가 다 배달했다냥!", "루돌프냥, 내년에 다시 덤벼라냥!"],
    lose: ["내년엔 꼭 배달할 거다냥…", "루돌프냥 코가 너무 빨갛다냥…"],
    timeout: ["포장지가 안 뜯어진다냥!"],
    draw: ["선물은 나눌수록 좋다냥!"],
  },
  card: {
    header: "메리 냥스마스! 🎄",
    titleLabel: "나의 칭호",
    winRecord: "{moves}수 · {sec}초 만에 배달 완료",
    otherRecord: "다시 하면 이길 수 있다냥!",
  },
};
