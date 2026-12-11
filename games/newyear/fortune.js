// 2027 정미년 띠 + 생일 운세 (재미용)
// - 생일은 이 화면 안에서만 계산, 어디에도 보내거나 저장하지 않음
// - 같은 생일이면 언제 해도 같은 별점 · 문구(진짜 같게), 오목 결과는 「행운」 별 보너스로만
(function () {
  const ZODIAC = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
  // 띠별 2027 총운(정미년 = 양의 해) — 띠마다 두 줄 중 생일로 하나
  const YEAR_LINE = {
    "쥐": ["작은 틈에서 큰 복을 찾는 해냥!", "부지런히 모은 간식이 두 배로 불어나는 해냥!"],
    "소": ["천천히 가도 끝까지 가는 해, 결국 내가 이긴다냥!", "묵묵히 한 일이 상반기에 칭찬받는 해냥!"],
    "호랑이": ["망설이지 말고 앞발부터 내밀면 되는 해냥!", "용기 낸 만큼 길이 열리는 해냥!"],
    "토끼": ["귀를 쫑긋! 좋은 소식이 먼저 찾아오는 해냥!", "새 친구가 행운을 물고 오는 해냥!"],
    "용": ["크게 꿈꾼 만큼 크게 이뤄지는 해냥!", "하반기에 하늘로 쭉 오르는 해냥!"],
    "뱀": ["조용히 준비한 것이 빛을 보는 해냥!", "생각한 대로 착착 풀리는 해냥!"],
    "말": ["상반기엔 달리고 하반기엔 낮잠 자는 해냥!", "가고 싶던 곳에 드디어 가는 해냥!"],
    "양": ["내 띠의 해! 복이 줄을 서서 들어온다냥!", "본띠 해, 무리하지 않으면 다 잘 된다냥!"],
    "원숭이": ["재주가 통하는 해, 하는 일마다 박수받는다냥!", "번뜩이는 생각이 돈이 되는 해냥!"],
    "닭": ["일찍 일어나는 냥이가 복을 잡는 해냥!", "꾸준함이 큰 상으로 돌아오는 해냥!"],
    "개": ["믿음직한 내 곁에 좋은 사람이 모이는 해냥!", "지켜 온 것이 더 단단해지는 해냥!"],
    "돼지": ["먹을 복 · 재물 복이 넉넉한 해냥!", "느긋하게 웃다 보면 복이 굴러오는 해냥!"],
  };
  const KINDS = [
    { key: "money", icon: "💰", name: "재물" },
    { key: "love", icon: "❤️", name: "사랑" },
    { key: "health", icon: "💪", name: "건강" },
    { key: "luck", icon: "🍀", name: "행운" },
  ];
  const COLORS = ["빨강", "주황", "노랑", "연두", "초록", "하늘", "파랑", "보라", "분홍", "금색", "은색", "하양"];

  let birth = null;   // { y, m, d } — 메모리에만

  function zodiacOf(y, m, d) {
    // 띠는 입춘(2월 4일) 기준: 1월 1일 ~ 2월 3일생은 앞 해 띠
    const yy = (m < 2 || (m === 2 && d < 4)) ? y - 1 : y;
    return ZODIAC[((yy - 4) % 12 + 12) % 12];
  }
  function rng(seed) {   // 생일로 정해지는 난수(같은 생일 = 같은 결과)
    let h = 2166136261 >>> 0;
    for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    return () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  }

  function compute(R) {
    if (!birth) return null;
    const { y, m, d } = birth, z = zodiacOf(y, m, d), r = rng(`2027-${y}-${m}-${d}`);
    const stars = {};
    for (const k of KINDS) stars[k.key] = 2 + Math.floor(r() * 4);          // 2~5
    stars.luck = Math.min(5, Math.max(2, stars.luck - 1) + (R.kind === "win" ? (R.moves <= 7 ? 2 : 1) : 0));   // 오목 보너스
    const line = YEAR_LINE[z][Math.floor(r() * 2)];
    const color = COLORS[Math.floor(r() * COLORS.length)], num = 1 + Math.floor(r() * 9);
    return { zodiac: z, stars, line, color, num, shareText: `${z}띠냥의 2027 운세 「${line}」` };
  }

  function starStr(n) { return "★".repeat(n) + "☆".repeat(5 - n); }
  function draw(ctx, R, { drawHero, wrapText, C }) {
    const F = R.fortune;
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillStyle = "#fff"; ctx.font = "50px Pre"; ctx.fillText(`${F.zodiac}띠 기사냥의 2027 운세`, 540, 132);
    ctx.save(); ctx.translate(540 - 170, 200); drawHero(ctx, 340, R.kind === "win" ? "win" : "hero"); ctx.restore();
    // 총운 말풍선
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(80, 560, 920, 150, 40); ctx.fill();
    ctx.beginPath(); ctx.moveTo(500, 560); ctx.lineTo(540, 525); ctx.lineTo(580, 560); ctx.fill();
    ctx.fillStyle = "#2a1440"; ctx.font = "42px Pre";
    ctx.textBaseline = "middle";
    const n = (() => { ctx.save(); ctx.globalAlpha = 0; const k = wrapText(ctx, F.line, 540, 0, 840, 54); ctx.restore(); return k; })();
    wrapText(ctx, F.line, 540, 635 - (n - 1) * 27, 840, 54);
    ctx.textBaseline = "top";
    // 별점 2×2
    KINDS.forEach((k, i) => {
      const x0 = i % 2 ? 580 : 120, yy = 745 + Math.floor(i / 2) * 72;
      ctx.textAlign = "left";
      ctx.fillStyle = "#fff"; ctx.font = "40px Pre"; ctx.fillText(`${k.icon} ${k.name}`, x0, yy);
      ctx.fillStyle = C.accent; ctx.font = "42px Pre"; ctx.fillText(starStr(F.stars[k.key]), x0 + 160, yy - 2);
      ctx.textAlign = "center";
    });
    ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.font = "36px Pre";
    ctx.fillText(`행운의 색 ${F.color} · 행운의 숫자 ${F.num}`, 540, 900);
    // 오목 칭호 · 기록
    ctx.fillStyle = C.accent; ctx.font = "34px Pre"; ctx.fillText("오목 칭호", 540, 970);
    ctx.fillStyle = "#fff"; ctx.font = "60px Pre"; ctx.fillText(R.title, 540, 1012);
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "30px Pre";
    const rec = R.kind === "win" ? `${R.moves}수 · ${R.used.toFixed(1)}초 만에 승리 · 행운 별 +${R.moves <= 7 ? 2 : 1}` : "오목에서 이기면 행운 별이 올라가요";
    ctx.fillText(rec, 540, 1090);
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "24px Pre"; ctx.fillText("※ 재미로 보는 운세예요", 540, 1140);
  }

  // 시작 화면: 생일 고르기(건너뛰기 가능)
  function setup({ $, startGame, toast, beep }) {
    const box = document.createElement("div"); box.className = "birth";
    const opt = (a, b, sfx, sel) => { let h = `<option value="">${sel}</option>`; for (let i = a; b >= a ? i <= b : i >= b; i += b >= a ? 1 : -1) h += `<option value="${i}">${i}${sfx}</option>`; return h; };
    box.innerHTML = `
      <div class="birth-q">생일을 넣으면 <b>띠별 2027 운세</b>가 나와요</div>
      <div class="birth-row">
        <select id="by">${opt(2020, 1940, "년", "태어난 해")}</select>
        <select id="bm">${opt(1, 12, "월", "월")}</select>
        <select id="bd">${opt(1, 31, "일", "일")}</select>
      </div>
      <div class="birth-note">생일은 저장하지 않아요 · 이 화면에서만 계산해요</div>`;
    $("#startbtn").before(box);
    $("#startbtn").textContent = "운세 보러 가기!";
    const skip = document.createElement("button"); skip.className = "skip"; skip.textContent = "생일 없이 그냥 할래요";
    $("#startbtn").after(skip);
    $("#startbtn").onclick = () => {
      const y = +$("#by").value, m = +$("#bm").value, d = +$("#bd").value;
      if (!y || !m || !d) { toast("생일을 골라 주세요", 1000); return; }
      birth = { y, m, d }; beep(880, .08); startGame();
    };
    skip.onclick = () => { birth = null; beep(880, .08); startGame(); };
  }

  window.GAME.fortune = { compute, draw, setup, _zodiacOf: zodiacOf };
})();
