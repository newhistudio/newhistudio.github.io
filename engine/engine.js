// 미니게임 공통 틀: 시작 → 30초 플레이 → 결과 카드(1080×1350) · 공유 · 구글 플레이 단추
// 게임마다 games/이름/config.js 에 window.GAME = {...} 만 바꿔 끼움
(function () {
  const SITE = window.NYANG_SITE, CFG = window.GAME, ROOT = "../../";
  const $ = s => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const SRC = (params.get("src") || "web").replace(/[^a-z0-9_-]/gi, "").slice(0, 20) || "web";

  // ---------- 그림 ----------
  const IMG = {};
  function loadImg(key, path) {
    return new Promise(res => { const i = new Image(); i.onload = () => { IMG[key] = i; res(); }; i.onerror = () => res(); i.src = ROOT + path; });
  }
  // 모자(임시 도형, 나중에 그림으로 바꾸면 config.art.hero만 교체)
  const HATS = {
    santa(ctx, w) {
      ctx.save(); ctx.translate(w * .53, w * .2); ctx.rotate(-.18);
      ctx.fillStyle = "#e0262c";
      ctx.beginPath(); ctx.moveTo(-w * .26, w * .06); ctx.quadraticCurveTo(-w * .02, -w * .3, w * .3, -w * .2); ctx.lineTo(w * .26, w * .06); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.roundRect(-w * .3, w * .02, w * .6, w * .1, w * .05); ctx.fill();
      ctx.beginPath(); ctx.arc(w * .31, -w * .2, w * .06, 0, 7); ctx.fill();
      ctx.restore();
    },
    none() {},
  };
  function drawHero(ctx, w, key) {
    const im = IMG[key] || IMG.hero;
    if (im) ctx.drawImage(im, 0, 0, w, w * im.height / im.width);
    else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(w / 2, w / 2, w * .35, 0, 7); ctx.fill(); }
    (HATS[CFG.hat] || HATS.none)(ctx, w);
  }

  // ---------- 소리(기본 꺼짐) ----------
  let audio = null, soundOn = false;
  function beep(f, d, type) {
    if (!soundOn) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type || "triangle"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
  }
  const SFX = {
    me() { beep(660, .12); }, ai() { beep(392, .12, "sine"); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25), i * 110)); },
    lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, .3, "sine"), i * 150)); },
  };

  // ---------- 화면 ----------
  function show(id) { document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === id)); }
  function toast(t, ms) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); setTimeout(() => el.classList.remove("on"), ms || 900); }

  function snow(cv) {
    if (!CFG.snow) return;
    const ctx = cv.getContext("2d"), flakes = Array.from({ length: 40 }, () => [Math.random(), Math.random(), .5 + Math.random() * 1.5]);
    (function tick() {
      cv.width = cv.clientWidth; cv.height = cv.clientHeight;
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for (const f of flakes) { f[1] += .0012 * f[2]; if (f[1] > 1) { f[1] = 0; f[0] = Math.random(); } ctx.beginPath(); ctx.arc(f[0] * cv.width, f[1] * cv.height, f[2] * 1.6, 0, 7); ctx.fill(); }
      requestAnimationFrame(tick);
    })();
  }

  // ---------- 한 판 ----------
  let game, rend, timeLeft, timer, busy, moves, startAt, raf;
  function startGame() {
    game = new NyangOmok.Omok(CFG.board || 9);
    const cv = $("#board"); cv.width = cv.height = 900;
    rend = new NyangOmok.Renderer(cv, game, CFG);
    timeLeft = CFG.timeLimit || 30; moves = 0; busy = false; startAt = performance.now();
    $("#turn").textContent = CFG.text.yourTurn;
    if ($("#bubble")) $("#bubble").textContent = CFG.text.startBubble || "가자냥!";
    show("play");
    cancelAnimationFrame(raf);
    (function loop(now) { rend.draw(now); raf = requestAnimationFrame(loop); })(performance.now());
    clearInterval(timer);
    timer = setInterval(() => {
      timeLeft = Math.max(0, (CFG.timeLimit || 30) - (performance.now() - startAt) / 1000);
      $("#timebar").style.width = (timeLeft / (CFG.timeLimit || 30) * 100) + "%";
      $("#timetxt").textContent = Math.ceil(timeLeft) + "초";
      if (timeLeft <= 0) finish("timeout");
    }, 100);
  }
  function onTap(ev) {
    if (busy || !game || game.winLine) return;
    const cv = $("#board"), r = cv.getBoundingClientRect();
    const cell = rend.cellAt((ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height);
    if (!cell || !game.place(cell[0], cell[1], 1)) return;
    moves++; rend.pop[cell.join(",")] = performance.now(); SFX.me();
    if (CFG.cheer) $("#bubble").textContent = CFG.cheer[(moves - 1) % CFG.cheer.length];
    if (game.winLine) return finish("win");
    if (game.full()) return finish("draw");
    busy = true; $("#turn").textContent = CFG.text.aiTurn;
    setTimeout(() => {
      if (!game || game.winLine || timeLeft <= 0) return;
      const m = game.aiMove(CFG.aiBlockRate ?? .25, CFG.aiFourRate ?? .7);
      game.place(m[0], m[1], 2); rend.pop[m.join(",")] = performance.now(); SFX.ai();
      busy = false; $("#turn").textContent = CFG.text.yourTurn;
      if (game.winLine) return finish("lose");
      if (game.full()) finish("draw");
    }, 380);
  }

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  let lastResult = null;
  function finish(kind) {
    if (lastResult && lastResult.live) return;
    clearInterval(timer);
    const used = Math.min(CFG.timeLimit || 30, (performance.now() - startAt) / 1000);
    let title;
    if (kind === "win") title = (CFG.titles.find(t => moves <= t.maxMoves) || CFG.titles[CFG.titles.length - 1]).text;
    else title = CFG.otherTitles[kind];
    lastResult = { live: true, kind, moves, used, title, line: pick(CFG.lines[kind] || CFG.lines.lose) };
    if (CFG.fortune) lastResult.fortune = CFG.fortune.compute(lastResult);   // 운세 게임: 생일 넣었을 때만
    busy = true;
    if (kind === "win") { SFX.win(); toast(CFG.text.winToast, 1100); }
    else { SFX.lose(); toast(CFG.text[kind + "Toast"] || CFG.text.loseToast, 1100); }
    setTimeout(() => { lastResult.live = false; showResult(); }, 1400);
  }

  // ---------- 결과 카드 1080×1350 ----------
  function wrapText(ctx, text, x, y, maxW, lh) {
    const words = text.split(" "); let line = "", lines = [];
    for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line); lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return lines.length;
  }
  function drawCard() {
    const R = lastResult, cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350;
    const ctx = cv.getContext("2d"), C = CFG.colors;
    const grd = ctx.createLinearGradient(0, 0, 0, 1350); grd.addColorStop(0, C.cardTop); grd.addColorStop(1, C.cardBottom);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 1080, 1350);
    if (CFG.snow || CFG.cardDots) { ctx.fillStyle = CFG.cardDots || "rgba(255,255,255,.55)"; for (let i = 0; i < 70; i++) { ctx.beginPath(); ctx.arc((i * 337) % 1080, (i * 571) % 1350, 3 + (i % 4) * 2, 0, 7); ctx.fill(); } }
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillStyle = C.accent; ctx.font = "64px Pre"; ctx.fillText(CFG.card.header, 540, 46);
    if (R.fortune) CFG.fortune.draw(ctx, R, { drawHero, wrapText, C });
    else {
    ctx.fillStyle = "#fff"; ctx.font = "40px Pre"; ctx.fillText(CFG.title, 540, 128);
    // 기사냥
    ctx.save(); ctx.translate(540 - 220, 232); drawHero(ctx, 440, R.kind === "win" ? "win" : "hero"); ctx.restore();
    // 말풍선
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(110, 690, 860, 120, 40); ctx.fill();
    ctx.beginPath(); ctx.moveTo(500, 690); ctx.lineTo(540, 650); ctx.lineTo(580, 690); ctx.fill();
    ctx.fillStyle = "#2a1440"; ctx.font = "44px Pre"; ctx.fillText(R.line, 540, 727);
    // 칭호 · 기록
    ctx.fillStyle = C.accent; ctx.font = "40px Pre"; ctx.fillText(CFG.card.titleLabel, 540, 850);
    ctx.fillStyle = "#fff"; ctx.font = "84px Pre"; wrapText(ctx, R.title, 540, 905, 960, 96);
    ctx.font = "40px Pre"; ctx.fillStyle = "rgba(255,255,255,.9)";
    const rec = R.kind === "win" ? CFG.card.winRecord.replace("{moves}", R.moves).replace("{sec}", R.used.toFixed(1)) : CFG.card.otherRecord;
    ctx.fillText(rec, 540, 1090);
    }
    // 아래 띠
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(0, 1180, 1080, 170);
    ctx.fillStyle = "#fff"; ctx.font = "40px Pre"; ctx.fillText(`구글 플레이에서 「${SITE.game}」 검색`, 540, 1210);
    ctx.font = "28px Pre"; ctx.fillStyle = "rgba(255,255,255,.75)";
    const d = new Date(); ctx.fillText(`${SITE.studio} · ${SITE.game} · ${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, 540, 1280);
    return cv;
  }
  let cardBlob = null;
  async function showResult() {
    try { await document.fonts.load("40px Pre"); } catch (e) {}
    const cv = drawCard();
    $("#cardimg").src = cv.toDataURL("image/png");
    cardBlob = await new Promise(r => cv.toBlob(r, "image/png"));
    show("result");
  }
  async function share() {
    if (!cardBlob) return;
    const file = new File([cardBlob], `${CFG.id}_결과.png`, { type: "image/png" });
    const text = (lastResult.fortune && lastResult.fortune.shareText) || `${CFG.title} — 「${lastResult.title}」!`;
    const full = `${text} 너도 해 봐 👉 ${location.origin}${location.pathname}`;
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: full }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(cardBlob); a.download = file.name; a.click();
    toast("이미지 저장!", 900);
  }
  function storeHref() {
    const ref = `utm_source=${SRC}&utm_medium=minigame&utm_campaign=${CFG.id}`;
    return `${SITE.storeUrl}&referrer=${encodeURIComponent(ref)}`;
  }

  // ---------- 시작 ----------
  async function boot() {
    document.title = `${CFG.title} | ${SITE.game}`;
    const st = document.documentElement.style;
    st.setProperty("--bg", CFG.colors.bg); st.setProperty("--accent", CFG.colors.accent);
    $("#title").textContent = CFG.title; $("#sub").textContent = CFG.subtitle;
    $("#vs-me").textContent = CFG.text.me; $("#vs-ai").textContent = CFG.text.ai;
    $("#promo").textContent = `진짜 전쟁은 ${SITE.game}에서!`;
    $("#store").href = storeHref();
    $("#foot").textContent = `${SITE.studio} · ${SITE.game} — 1월 1일 출시 · 구글 플레이 사전등록 중`;
    await Promise.all([loadImg("hero", CFG.art.hero), CFG.art.win ? loadImg("win", CFG.art.win) : null, loadImg("logo", "assets/logo.png")]);
    if (IMG.logo) $("#logo").src = IMG.logo.src;
    for (const id of ["#hero", "#hero2"]) { const hc = $(id); if (!hc) continue; hc.width = 480; hc.height = 480; drawHero(hc.getContext("2d"), 480); }
    document.querySelectorAll(".snow").forEach(snow);
    $("#startbtn").onclick = () => { beep(880, .08); startGame(); };
    $("#board").addEventListener("pointerdown", onTap);
    $("#sharebtn").onclick = share;
    $("#again").onclick = startGame;
    const sb = $("#soundbtn"); sb.onclick = () => { soundOn = !soundOn; sb.textContent = soundOn ? "🔊 소리 켬" : "🔇 소리 끔"; if (soundOn) beep(880, .08); };
    if (SITE.cfBeaconToken) {
      const s = document.createElement("script"); s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
      s.setAttribute("data-cf-beacon", JSON.stringify({ token: SITE.cfBeaconToken })); document.head.appendChild(s);
    }
    if (CFG.fortune) CFG.fortune.setup({ $, startGame, toast, beep });
    show("start");
    if (params.has("shot")) shot(params.get("shot"));
  }
  // 홍보 자료 캡처용(?shot=play | win | lose, b=1991-3-15 생일, m=수, s=초) — 화면을 고정 상태로 만듦
  function shot(kind) {
    const b = (params.get("b") || "").split("-").map(Number);
    if (CFG.fortune && b.length === 3) CFG.fortune.setBirth(b[0], b[1], b[2]);
    startGame();
    const P = [[2,4],[3,4],[4,4],[5,4]], A = [[4,3],[5,5],[3,5],[6,3]];
    P.forEach((c, i) => { game.place(c[0], c[1], 1); game.place(A[i][0], A[i][1], 2); });
    clearInterval(timer);
    if (kind === "play") {
      $("#timebar").style.width = "68%"; $("#timetxt").textContent = "21초";
      $("#bubble").textContent = (CFG.cheer && CFG.cheer[3]) || "한 줄만 더냥!"; return;
    }
    moves = +params.get("m") || 5; startAt = performance.now() - (+params.get("s") || 3.2) * 1000;
    finish(kind === "win" ? "win" : "lose");
    const wait = setInterval(() => { if (!$("#result").classList.contains("on")) return; clearInterval(wait);
      if (params.has("cardonly")) { const src = $("#cardimg").src; document.body.innerHTML = ""; document.body.style.cssText = "margin:0;display:block;overflow:hidden"; const im = new Image(); im.src = src; im.style.cssText = "display:block;width:100vw"; document.body.appendChild(im); }
    }, 100);
  }
  if (params.has("debug")) window.NYANG_DEBUG = () => game;   // 검사용(?debug)
  window.addEventListener("DOMContentLoaded", boot);
})();
