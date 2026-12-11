// 2027 새해 운세 오목 (12/29 ~ 1/5) — 정미년(양의 해)
window.GAME = {
  id: "newyear",
  title: "2027 새해 운세 오목",
  subtitle: "양 돌 5개를 한 줄로! 이기면 2027 고양이 운세가 나와요 (30초)",
  board: 9,
  timeLimit: 30,
  aiBlockRate: 0.25,
  aiFourRate: 0.7,
  snow: false,
  cardDots: "rgba(255,207,74,.55)",   // 결과 카드 금빛 점
  hat: "none",
  art: { hero: "assets/seol_knight_full.png", win: "assets/seol_knight_cheer.png" },   // 설빔 장군 기사냥(사전등록 선물 옷)
  stones: { player: "sheep", ai: "pouch" },
  colors: { bg: "#1f2a5c", accent: "#ffcf4a", board: "#fbf1dc", line: "#c9a46a", cardTop: "#25336e", cardBottom: "#5a1f4f" },
  text: {
    me: "🐑 기사냥(나)", ai: "운세 도사냥 🧧",
    yourTurn: "내 차례! 양을 놓아요", aiTurn: "운세 도사냥이 점치는 중…",
    startBubble: "올해 운을 시험하자냥!",
    winToast: "운수 대통!", loseToast: "도사냥 승!", timeoutToast: "시간 끝!", drawToast: "무승부!",
  },
  cheer: ["복이 굴러온다냥!", "양이 줄을 선다냥!", "운이 보인다냥!", "한 줄만 더냥!", "새해엔 이긴다냥!"],
  // 이긴 수가 적을수록 좋은 운
  titles: [
    { maxMoves: 5, text: "운수 대박 대길냥" },
    { maxMoves: 7, text: "복 터진 대길냥" },
    { maxMoves: 10, text: "차곡차곡 중길냥" },
    { maxMoves: 99, text: "느긋한 소길냥" },
  ],
  otherTitles: { lose: "늦게 피는 대기만성냥", timeout: "천천히 가도 잘 되는냥", draw: "복을 나눠 가진 냥" },
  // 운세 12개(누구나 하나 받음 — 져도 카드는 새해 인사로 쓸 수 있게)
  lines: (() => {
    const f = [
      "올해는 다섯 줄 운이 들어온다냥!", "간식이 끊이지 않는 한 해다냥!", "낮잠 운 최고, 푹 쉬어도 된다냥!",
      "귀인이 츄르를 들고 온다냥!", "하는 일마다 한 줄로 풀린다냥!", "지갑이 캣닢처럼 두둑해진다냥!",
      "건강 운 만점, 꼬리까지 튼튼냥!", "좋은 친구가 줄줄이 생긴다냥!", "막혀도 다시 뚫리는 한 해냥!",
      "새로 시작하면 다 잘 된다냥!", "웃을 일이 다섯 배 많아진다냥!", "소원 하나가 꼭 이루어진다냥!",
    ];
    return { win: f, lose: f, timeout: f, draw: f };
  })(),
  card: {
    header: "새해 복 많이 받으라냥!",
    titleLabel: "나의 2027 운세",
    winRecord: "{moves}수 · {sec}초 만에 운세 뽑기 성공",
    otherRecord: "운은 다시 뽑을 수 있다냥!",
  },
};
