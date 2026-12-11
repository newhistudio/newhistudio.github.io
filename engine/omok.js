// 오목 규칙 + 약한 AI + 판 그리기(게임마다 돌 모양만 config로 바꿈)
(function () {
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];

  function Omok(n) {
    this.n = n;
    this.cells = Array.from({ length: n }, () => Array(n).fill(0)); // 0 빈칸, 1 나, 2 AI
    this.last = null;
    this.winLine = null;
  }
  Omok.prototype.inside = function (x, y) { return x >= 0 && y >= 0 && x < this.n && y < this.n; };
  Omok.prototype.place = function (x, y, s) {
    if (!this.inside(x, y) || this.cells[y][x]) return false;
    this.cells[y][x] = s; this.last = [x, y];
    const line = this.fiveAt(x, y, s);
    if (line) this.winLine = line;
    return true;
  };
  // (x,y)에 s가 있다고 보고 다섯 줄이 되면 그 칸들
  Omok.prototype.fiveAt = function (x, y, s) {
    for (const [dx, dy] of DIRS) {
      const pts = [[x, y]];
      for (let k = 1; this.inside(x + dx * k, y + dy * k) && this.cells[y + dy * k][x + dx * k] === s; k++) pts.push([x + dx * k, y + dy * k]);
      for (let k = 1; this.inside(x - dx * k, y - dy * k) && this.cells[y - dy * k][x - dx * k] === s; k++) pts.unshift([x - dx * k, y - dy * k]);
      if (pts.length >= 5) return pts;
    }
    return null;
  };
  Omok.prototype.full = function () { return this.cells.every(r => r.every(c => c)); };
  // 빈칸 (x,y)에 s를 두면 방향마다 [이어진 수, 열린 끝 수]
  Omok.prototype.runs = function (x, y, s) {
    return DIRS.map(([dx, dy]) => {
      let len = 1, open = 0, k;
      for (k = 1; this.inside(x + dx * k, y + dy * k) && this.cells[y + dy * k][x + dx * k] === s; k++) len++;
      if (this.inside(x + dx * k, y + dy * k) && !this.cells[y + dy * k][x + dx * k]) open++;
      for (k = 1; this.inside(x - dx * k, y - dy * k) && this.cells[y - dy * k][x - dx * k] === s; k++) len++;
      if (this.inside(x - dx * k, y - dy * k) && !this.cells[y - dy * k][x - dx * k]) open++;
      return [len, open];
    });
  };

  // 약한 AI: 이길 수 있으면 이김, 다섯 직전은 막음, 열린 셋은 blockRate 확률로만 막음, 나머지는 대충 이어 두기
  Omok.prototype.aiMove = function (blockRate, fourRate) {
    const n = this.n, c = (n - 1) / 2;
    let best = null, bestScore = -1;
    const blockThree = Math.random() < blockRate;
    const blockFour = Math.random() < (fourRate ?? 1);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (this.cells[y][x]) continue;
      const mine = this.runs(x, y, 2), his = this.runs(x, y, 1);
      let s = 0;
      for (const [l, o] of mine) {
        if (l >= 5) s = Math.max(s, 100000);
        else s = Math.max(s, l * l * 6 + o * 4);
      }
      for (const [l, o] of his) {
        if (l >= 5 && blockFour) s = Math.max(s, 50000);          // 다섯 직전 막기(fourRate 확률)
        else if (l === 4 && o === 2 && blockThree) s = Math.max(s, 20000);   // 열린 셋 → 열린 넷이 될 자리(확률로만)
        else if (l === 4 && o === 1 && blockThree) s = Math.max(s, 900);
        else if (l === 3 && o === 2 && blockThree) s = Math.max(s, 600);
      }
      // 판 가운데 · 돌 근처 선호 + 흔들기
      let near = 0;
      for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (this.inside(xx, yy) && this.cells[yy][xx]) near++;
      if (near === 0) s -= 30;
      s += 8 - (Math.abs(x - c) + Math.abs(y - c)) + Math.random() * 22;
      if (s > bestScore) { bestScore = s; best = [x, y]; }
    }
    // 「넷 막기」는 다 막지 않음: 열린 넷이 되기 전 셋을 놓치면 플레이어가 이김(대부분 이기게)
    return best;
  };

  // ---------- 그리기 ----------
  const STONES = {
    gift(ctx, r, alt) {   // 선물상자
      ctx.fillStyle = alt ? "#2f8f4e" : "#e23b3b";
      ctx.beginPath(); ctx.roundRect(-r * .78, -r * .62, r * 1.56, r * 1.42, r * .18); ctx.fill();
      ctx.fillStyle = "#ffd23f";
      ctx.fillRect(-r * .14, -r * .62, r * .28, r * 1.42);
      ctx.fillRect(-r * .78, -r * .02, r * 1.56, r * .26);
      ctx.beginPath(); ctx.ellipse(-r * .3, -r * .72, r * .3, r * .18, -.5, 0, 7); ctx.ellipse(r * .3, -r * .72, r * .3, r * .18, .5, 0, 7); ctx.fill();
    },
    bell(ctx, r) {   // 루돌프냥: 빨간 코 방울
      ctx.fillStyle = "#7a4a2a";
      ctx.beginPath(); ctx.arc(0, r * .05, r * .82, 0, 7); ctx.fill();
      ctx.fillStyle = "#5a3418";
      ctx.beginPath(); ctx.moveTo(-r * .55, -r * .55); ctx.lineTo(-r * .85, -r * 1.0); ctx.lineTo(-r * .3, -r * .72); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * .55, -r * .55); ctx.lineTo(r * .85, -r * 1.0); ctx.lineTo(r * .3, -r * .72); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-r * .3, -r * .12, r * .14, 0, 7); ctx.arc(r * .3, -r * .12, r * .14, 0, 7); ctx.fill();
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-r * .28, -r * .1, r * .07, 0, 7); ctx.arc(r * .32, -r * .1, r * .07, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff2a2a"; ctx.beginPath(); ctx.arc(0, r * .3, r * .24, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(-r * .07, r * .22, r * .07, 0, 7); ctx.fill();
    },
    sheep(ctx, r) {   // 새해 양 돌(다음 게임용)
      for (const [col, rr] of [["#7a6a5a", .45], ["#fff", .38]]) {   // 갈색 테두리 → 흰 털(밝은 판에서도 보이게)
        ctx.fillStyle = col;
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; ctx.beginPath(); ctx.arc(Math.cos(a) * r * .5, Math.sin(a) * r * .5, r * rr, 0, 7); ctx.fill(); }
      }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, r * .55, 0, 7); ctx.fill();
      ctx.fillStyle = "#3a2a2a"; ctx.beginPath(); ctx.ellipse(0, r * .1, r * .36, r * .44, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-r * .14, 0, r * .07, 0, 7); ctx.arc(r * .14, 0, r * .07, 0, 7); ctx.fill();
    },
    pouch(ctx, r) {   // 복주머니
      ctx.fillStyle = "#c8283a";
      ctx.beginPath(); ctx.moveTo(-r * .42, -r * .45); ctx.quadraticCurveTo(-r * .95, r * .2, -r * .55, r * .72); ctx.lineTo(r * .55, r * .72); ctx.quadraticCurveTo(r * .95, r * .2, r * .42, -r * .45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e14b5a"; ctx.beginPath(); ctx.moveTo(-r * .5, -r * .45); ctx.lineTo(-r * .62, -r * .85); ctx.lineTo(r * .62, -r * .85); ctx.lineTo(r * .5, -r * .45); ctx.fill();
      ctx.fillStyle = "#ffcf4a"; ctx.fillRect(-r * .5, -r * .5, r, r * .14);
      ctx.beginPath(); ctx.arc(0, r * .18, r * .26, 0, 7); ctx.fill();
      ctx.fillStyle = "#c8283a"; ctx.font = `${r * .34}px Pre, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("福", 0, r * .2);
    },
    stone(ctx, r, alt) { ctx.fillStyle = alt ? "#fff" : "#222"; ctx.beginPath(); ctx.arc(0, 0, r * .85, 0, 7); ctx.fill(); },
  };

  function Renderer(canvas, game, cfg) {
    this.cv = canvas; this.g = game; this.cfg = cfg; this.pop = {}; this.t0 = performance.now();
  }
  Renderer.prototype.geom = function () {
    const W = this.cv.width, n = this.g.n, pad = W * .07;
    return { W, pad, step: (W - pad * 2) / (n - 1) };
  };
  Renderer.prototype.cellAt = function (px, py) {
    const { pad, step } = this.geom();
    const x = Math.round((px - pad) / step), y = Math.round((py - pad) / step);
    return this.g.inside(x, y) ? [x, y] : null;
  };
  Renderer.prototype.draw = function (now) {
    const ctx = this.cv.getContext("2d"), { W, pad, step } = this.geom(), n = this.g.n, cfg = this.cfg;
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = cfg.colors.board; ctx.beginPath(); ctx.roundRect(0, 0, W, W, W * .04); ctx.fill();
    ctx.strokeStyle = cfg.colors.line; ctx.lineWidth = Math.max(1, W / 300);
    for (let i = 0; i < n; i++) {
      ctx.beginPath(); ctx.moveTo(pad, pad + i * step); ctx.lineTo(W - pad, pad + i * step); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad + i * step, pad); ctx.lineTo(pad + i * step, W - pad); ctx.stroke();
    }
    const r = step * .46;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const s = this.g.cells[y][x]; if (!s) continue;
      const key = x + "," + y, born = this.pop[key] || 0, k = Math.min(1, (now - born) / 180);
      const sc = born ? (k < 1 ? 0.4 + 0.75 * k : 1) : 1;
      ctx.save(); ctx.translate(pad + x * step, pad + y * step); ctx.scale(sc, sc);
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(0, r * .78, r * .7, r * .2, 0, 0, 7); ctx.fill();
      STONES[s === 1 ? cfg.stones.player : cfg.stones.ai](ctx, r, s === 2);
      ctx.restore();
    }
    if (this.g.last && !this.g.winLine) {
      const [x, y] = this.g.last; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = W / 160;
      ctx.beginPath(); ctx.arc(pad + x * step, pad + y * step, r * 1.08, 0, 7); ctx.stroke();
    }
    if (this.g.winLine) {
      const a = this.g.winLine[0], b = this.g.winLine[this.g.winLine.length - 1];
      const glow = 0.6 + 0.4 * Math.sin(now / 90);
      ctx.strokeStyle = `rgba(255,230,90,${glow})`; ctx.lineWidth = r * .55; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(pad + a[0] * step, pad + a[1] * step); ctx.lineTo(pad + b[0] * step, pad + b[1] * step); ctx.stroke();
    }
  };

  window.NyangOmok = { Omok, Renderer, STONES };
})();
