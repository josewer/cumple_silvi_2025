// ============================================================================
// MSN GAMES - TETRIS MSN (MODO INDIVIDUAL Y DUELO ONLINE 1v1 P2P)
// ============================================================================
(function () {
  'use strict';

  const COLS = 10;
  const ROWS = 20;
  const BEST_KEY = 'msn_tetris_best';

  const SHAPES = {
    I: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    O: [
      [1, 1],
      [1, 1]
    ],
    T: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    S: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    Z: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    J: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    L: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ]
  };

  const COLORS = {
    I: { fill: '#38bdf8', light: '#bae6fd', dark: '#0284c7' },
    O: { fill: '#facc15', light: '#fef08a', dark: '#ca8a04' },
    T: { fill: '#a855f7', light: '#e9d5ff', dark: '#7e22ce' },
    S: { fill: '#4ade80', light: '#bbf7d0', dark: '#16a34a' },
    Z: { fill: '#f43f5e', light: '#fecdd3', dark: '#be123c' },
    J: { fill: '#3b82f6', light: '#bfdbfe', dark: '#1d4ed8' },
    L: { fill: '#fb923c', light: '#fed7aa', dark: '#c2410c' },
    G: { fill: '#64748b', light: '#94a3b8', dark: '#334155' }
  };

  const PIECE_KEYS = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  function injectStyles() {
    if (document.getElementById('msnTetrisStyles')) return;
    const style = document.createElement('style');
    style.id = 'msnTetrisStyles';
    style.textContent = `
      .tt-wrap {
        width: 100%;
        max-width: 440px;
        margin: 0 auto;
        color: #f8fafc;
        background: linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%);
        border: 2px solid #38bdf8;
        border-radius: 12px;
        padding: 10px;
        box-sizing: border-box;
        font-family: Tahoma, Arial, sans-serif;
        user-select: none;
        -webkit-user-select: none;
      }
      .tt-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 8px;
        font-size: 12px;
      }
      .tt-live-pill {
        background: rgba(34, 197, 94, 0.2);
        border: 1px solid #4ade80;
        color: #bbf7d0;
        border-radius: 999px;
        padding: 2px 9px;
        font-size: 11px;
        font-weight: 800;
      }
      .tt-stats-row {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        margin-bottom: 8px;
      }
      .tt-stat {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.3);
        border-radius: 8px;
        padding: 4px;
        text-align: center;
      }
      .tt-stat small {
        display: block;
        font-size: 9px;
        color: #94a3b8;
        text-transform: uppercase;
      }
      .tt-stat b {
        font-size: 13px;
        color: #fde047;
      }
      .tt-main-area {
        display: flex;
        justify-content: center;
        align-items: flex-start;
        gap: 10px;
      }
      .tt-board-canvas {
        background: #020617;
        border: 2px solid #475569;
        border-radius: 6px;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
        display: block;
        width: 210px;
        height: 420px;
        max-height: 54vh;
        object-fit: contain;
        touch-action: none;
      }
      .tt-side-col {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 84px;
        flex-shrink: 0;
      }
      .tt-mini-box {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 8px;
        padding: 5px;
        text-align: center;
      }
      .tt-mini-box small {
        display: block;
        font-size: 9.5px;
        font-weight: 700;
        color: #cbd5e1;
        margin-bottom: 4px;
        text-transform: uppercase;
      }
      .tt-mini-box canvas {
        display: block;
        margin: 0 auto;
        background: #020617;
        border-radius: 4px;
      }
      .tt-garbage-alert {
        min-height: 16px;
        font-size: 11px;
        font-weight: 800;
        color: #fb7185;
        text-align: center;
        margin: 4px 0 2px;
      }
      .tt-mini-box.touchable {
        cursor: pointer;
        border-color: rgba(251, 191, 36, 0.55);
      }
      .tt-mini-box.touchable:active {
        transform: scale(0.96);
        border-color: #facc15;
      }
      .tt-controls {
        display: flex;
        align-items: stretch;
        justify-content: space-between;
        gap: 10px;
        margin-top: 8px;
      }
      .tt-dpad {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        flex: 1.35;
      }
      .tt-actions-pad {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        flex: 1;
      }
      .tt-btn {
        background: linear-gradient(180deg, #334155 0%, #1e293b 100%);
        border: 1.5px solid #64748b;
        border-radius: 10px;
        color: #f8fafc;
        font-size: 16px;
        font-weight: 900;
        padding: 13px 4px;
        cursor: pointer;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }
      .tt-btn:active {
        transform: scale(0.95);
        background: #475569;
      }
      .tt-btn.primary {
        background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%);
        border-color: #38bdf8;
      }
      .tt-btn.drop {
        background: linear-gradient(180deg, #9333ea 0%, #6b21a8 100%);
        border-color: #c084fc;
      }
      .tt-btn.hold {
        background: linear-gradient(180deg, #d97706 0%, #b45309 100%);
        border-color: #fbbf24;
        font-size: 12px;
      }
      .tt-overlay-card {
        background: rgba(15, 23, 42, 0.96);
        border: 2px solid #facc15;
        border-radius: 12px;
        padding: 14px;
        text-align: center;
        margin-top: 8px;
      }
      .tt-play-btn {
        background: linear-gradient(90deg, #facc15 0%, #fb923c 100%);
        color: #0f172a;
        border: none;
        border-radius: 999px;
        padding: 8px 18px;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
      }
      .tt-footer-actions {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-top: 8px;
        flex-wrap: wrap;
      }
    `;
    document.head.appendChild(style);
  }

  function getBestScore() {
    try {
      return parseInt(localStorage.getItem(BEST_KEY), 10) || 0;
    } catch (e) { return 0; }
  }

  function saveBestScore(score) {
    try {
      if (score > getBestScore()) {
        localStorage.setItem(BEST_KEY, String(score));
        return true;
      }
    } catch (e) {}
    return false;
  }

  function openTetrisGame(forceSolo) {
    if (typeof window._activeGameCleanup === 'function') {
      try { window._activeGameCleanup(); } catch (e) {}
      window._activeGameCleanup = null;
    }
    injectStyles();

    const isForceSolo = forceSolo === true;
    const isLive = !isForceSolo && !!(window._liveConnection && window._liveConnection.open);
    const isChimpi = !!window._isChimpiMode;
    const mySymbol = isChimpi ? '🐷' : '🐧';
    const oppSymbol = isChimpi ? '🐧' : '🐷';
    const myName = isChimpi ? 'Chimpi' : 'Pinchi';
    const oppName = isChimpi ? 'Pinchi' : 'Chimpi';

    window._activeLiveGame = isLive ? 'Tetris MSN' : null;

    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');

    if (title) title.textContent = '🧱 Tetris MSN';
    if (modal) {
      const win = modal.querySelector('.game-window');
      if (win) win.style.maxWidth = '460px';
    }

    function sendLive(payload) {
      if (isLive && window._liveConnection && window._liveConnection.open) {
        try { window._liveConnection.send(payload); } catch (e) {}
      }
    }

    // Sonido retro ligero con Web Audio API
    let audioCtx = null;
    function playSfx(freq, dur, type, vol) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol || 0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.08));
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + (dur || 0.08));
      } catch (e) {}
    }

    let rafId = null;
    let gameOver = false;
    let stopped = false;

    function createEmptyBoard() {
      return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    }

    let board = createEmptyBoard();
    let bag = [];
    let current = null;
    let nextKey = null;
    let holdKey = null;
    let holdUsed = false;
    let score = 0;
    let lines = 0;
    let level = 1;
    let combo = 0;
    let dropAccum = 0;
    let lastTime = 0;
    let pendingGarbage = 0;

    let oppBoardStr = '';
    let oppScore = 0;
    let oppLines = 0;
    let oppFinished = false;
    let oppFinalScore = 0;

    function refillBag() {
      bag = PIECE_KEYS.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = bag[i];
        bag[i] = bag[j];
        bag[j] = tmp;
      }
    }

    function pullKey() {
      if (bag.length === 0) refillBag();
      return bag.pop();
    }

    function cloneMatrix(m) {
      return m.map(row => row.slice());
    }

    function rotateMatrixCW(m) {
      const N = m.length;
      const res = Array.from({ length: N }, () => Array(N).fill(0));
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          res[c][N - 1 - r] = m[r][c];
        }
      }
      return res;
    }

    function collides(matrix, offX, offY) {
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (!matrix[r][c]) continue;
          const x = offX + c;
          const y = offY + r;
          if (x < 0 || x >= COLS || y >= ROWS) return true;
          if (y >= 0 && board[y][x]) return true;
        }
      }
      return false;
    }

    function spawnPiece(keyOverride) {
      const key = keyOverride || nextKey || pullKey();
      if (!keyOverride) {
        nextKey = pullKey();
      }
      const matrix = cloneMatrix(SHAPES[key]);
      const x = Math.floor((COLS - matrix[0].length) / 2);
      const y = key === 'I' ? -1 : 0;
      current = { key, matrix, x, y };
      holdUsed = false;

      if (collides(current.matrix, current.x, current.y)) {
        triggerGameOver(false);
      }
    }

    function encodeBoard() {
      return board.map(row => row.map(c => (c ? c : '0')).join('')).join('');
    }

    function addGarbageLines(count) {
      if (count <= 0 || gameOver) return;
      for (let i = 0; i < count; i++) {
        board.shift();
        const hole = Math.floor(Math.random() * COLS);
        const row = Array(COLS).fill('G');
        row[hole] = null;
        board.push(row);
      }
      if (current && collides(current.matrix, current.x, current.y)) {
        current.y -= count;
        if (collides(current.matrix, current.x, current.y)) {
          triggerGameOver(false);
        }
      }
      playSfx(160, 0.14, 'sawtooth', 0.06);
    }

    function lockPiece() {
      if (!current) return;
      let toppedOut = false;
      for (let r = 0; r < current.matrix.length; r++) {
        for (let c = 0; c < current.matrix[r].length; c++) {
          if (!current.matrix[r][c]) continue;
          const bx = current.x + c;
          const by = current.y + r;
          if (by < 0) {
            toppedOut = true;
          } else if (by < ROWS && bx >= 0 && bx < COLS) {
            board[by][bx] = current.key;
          }
        }
      }

      if (toppedOut) {
        triggerGameOver(false);
        return;
      }

      let cleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r].every(cell => cell !== null)) {
          board.splice(r, 1);
          board.unshift(Array(COLS).fill(null));
          cleared++;
          r++;
        }
      }

      if (cleared > 0) {
        combo++;
        const ptsTable = [0, 100, 300, 500, 800];
        score += (ptsTable[cleared] || 800) * level + (combo > 1 ? (combo - 1) * 50 : 0);
        lines += cleared;
        level = Math.floor(lines / 10) + 1;

        if (cleared === 4) {
          playSfx(784, 0.16, 'triangle', 0.08);
          setTimeout(() => playSfx(1046.5, 0.2, 'triangle', 0.08), 80);
        } else {
          playSfx(587.3, 0.12, 'triangle', 0.06);
        }

        if (isLive) {
          let garbage = cleared === 4 ? 4 : (cleared === 3 ? 2 : (cleared === 2 ? 1 : 0));
          if (combo >= 3) garbage += 1;
          if (garbage > 0) {
            sendLive({ type: 'tetris_garbage', lines: garbage });
          }
        }
      } else {
        combo = 0;
        playSfx(220, 0.04, 'sine', 0.03);
      }

      if (pendingGarbage > 0) {
        addGarbageLines(pendingGarbage);
        pendingGarbage = 0;
        updateGarbageAlert();
      }

      if (isLive) {
        sendLive({
          type: 'tetris_state',
          board: encodeBoard(),
          score: score,
          lines: lines
        });
      }

      syncStatsUI();
      if (!gameOver) {
        spawnPiece();
        drawSideCanvases();
      }
    }

    function movePiece(dx, dy) {
      if (gameOver || !current) return false;
      if (!collides(current.matrix, current.x + dx, current.y + dy)) {
        current.x += dx;
        current.y += dy;
        return true;
      }
      return false;
    }

    function rotatePiece() {
      if (gameOver || !current || current.key === 'O') return;
      const rotated = rotateMatrixCW(current.matrix);
      const kicks = [0, -1, 1, -2, 2];
      for (let i = 0; i < kicks.length; i++) {
        if (!collides(rotated, current.x + kicks[i], current.y)) {
          current.matrix = rotated;
          current.x += kicks[i];
          playSfx(440, 0.04, 'sine', 0.03);
          return;
        }
      }
    }

    function hardDrop() {
      if (gameOver || !current) return;
      let dropped = 0;
      while (movePiece(0, 1)) dropped++;
      score += dropped * 2;
      playSfx(180, 0.07, 'triangle', 0.05);
      lockPiece();
      dropAccum = 0;
    }

    function holdPiece() {
      if (gameOver || !current || holdUsed) return;
      const curKey = current.key;
      if (!holdKey) {
        holdKey = curKey;
        spawnPiece();
      } else {
        const swapKey = holdKey;
        holdKey = curKey;
        spawnPiece(swapKey);
      }
      holdUsed = true;
      playSfx(330, 0.05, 'sine', 0.04);
      drawSideCanvases();
    }

    function getGhostY() {
      if (!current) return 0;
      let gy = current.y;
      while (!collides(current.matrix, current.x, gy + 1)) gy++;
      return gy;
    }

    function renderUI() {
      if (!content) return;
      const best = getBestScore();
      content.innerHTML = `
        <div class="tt-wrap">
          <div class="tt-top-bar">
            <span>${mySymbol} <b>${myName}</b>${isLive ? ` vs ${oppSymbol} <b>${oppName}</b>` : ''}</span>
            ${isLive ? `<span class="tt-live-pill">🟢 Online 1v1</span>` : `<span style="color:#94a3b8;font-size:11px;">Récord: <b id="ttBestVal" style="color:#fde047;">${best}</b></span>`}
          </div>

          <div class="tt-stats-row">
            <div class="tt-stat"><small>Puntos</small><b id="ttScoreVal">0</b></div>
            <div class="tt-stat"><small>Líneas</small><b id="ttLinesVal">0</b></div>
            <div class="tt-stat"><small>Nivel</small><b id="ttLevelVal">1</b></div>
            <div class="tt-stat"><small>${isLive ? oppName : 'Combo'}</small><b id="ttFourthVal">${isLive ? '0' : '×0'}</b></div>
          </div>

          <div id="ttGarbageAlert" class="tt-garbage-alert"></div>

          <div class="tt-main-area">
            <canvas id="ttBoardCanvas" class="tt-board-canvas" width="210" height="420"></canvas>
            <div class="tt-side-col">
              <div class="tt-mini-box">
                <small>Siguiente</small>
                <canvas id="ttNextCanvas" width="68" height="56"></canvas>
              </div>
              <div id="ttHoldBox" class="tt-mini-box touchable" title="Pulsa para guardar o cambiar pieza">
                <small>📦 Reserva</small>
                <canvas id="ttHoldCanvas" width="68" height="56"></canvas>
              </div>
              ${isLive ? `
              <div class="tt-mini-box">
                <small>${oppSymbol} Rival</small>
                <canvas id="ttOppCanvas" width="60" height="120"></canvas>
              </div>` : ''}
            </div>
          </div>

          <div id="ttResultBox"></div>

          <div class="tt-controls">
            <div class="tt-dpad">
              <button type="button" id="ttBtnLeft" class="tt-btn">◀</button>
              <button type="button" id="ttBtnDown" class="tt-btn">▼</button>
              <button type="button" id="ttBtnRight" class="tt-btn">▶</button>
            </div>
            <div class="tt-actions-pad">
              <button type="button" id="ttBtnRotate" class="tt-btn primary">↻</button>
              <button type="button" id="ttBtnDrop" class="tt-btn drop">⏬</button>
            </div>
          </div>

          <div class="tt-footer-actions">
            <button type="button" id="ttRestartBtn" class="msn-game-launch-btn" style="background:#475569;padding:6px 12px;font-size:11.5px;">🔄 Reiniciar</button>
            ${typeof hubBackBtnHtml === 'function' ? hubBackBtnHtml() : ''}
          </div>
        </div>
      `;
    }

    function syncStatsUI() {
      const sEl = document.getElementById('ttScoreVal');
      const lEl = document.getElementById('ttLinesVal');
      const lvEl = document.getElementById('ttLevelVal');
      const fEl = document.getElementById('ttFourthVal');
      if (sEl) sEl.textContent = score.toLocaleString();
      if (lEl) lEl.textContent = String(lines);
      if (lvEl) lvEl.textContent = String(level);
      if (fEl) fEl.textContent = isLive ? oppScore.toLocaleString() : `×${combo}`;
    }

    function updateGarbageAlert() {
      const al = document.getElementById('ttGarbageAlert');
      if (!al) return;
      al.textContent = pendingGarbage > 0 ? `⚠️ ¡+${pendingGarbage} líneas basura entrantes!` : '';
    }

    function drawBlock(ctx, x, y, size, colorKey, alpha) {
      const col = COLORS[colorKey] || COLORS.G;
      ctx.save();
      if (alpha !== undefined) ctx.globalAlpha = alpha;
      ctx.fillStyle = col.fill;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      ctx.fillStyle = col.light;
      ctx.fillRect(x + 1, y + 1, size - 2, 3);
      ctx.fillStyle = col.dark;
      ctx.fillRect(x + 1, y + size - 4, size - 2, 3);
      ctx.restore();
    }

    function drawMiniPiece(canvasId, key) {
      const cv = document.getElementById(canvasId);
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!key || !SHAPES[key]) return;
      const m = SHAPES[key];
      const cell = 13;
      const ox = Math.floor((cv.width - m[0].length * cell) / 2);
      const oy = Math.floor((cv.height - m.length * cell) / 2);
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (m[r][c]) drawBlock(ctx, ox + c * cell, oy + r * cell, cell, key);
        }
      }
    }

    function drawOppRadar() {
      const cv = document.getElementById('ttOppCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!oppBoardStr || oppBoardStr.length < ROWS * COLS) return;
      const cell = 6;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = oppBoardStr[r * COLS + c];
          if (ch && ch !== '0') {
            const col = COLORS[ch] || COLORS.G;
            ctx.fillStyle = col.fill;
            ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
          }
        }
      }
    }

    function drawSideCanvases() {
      drawMiniPiece('ttNextCanvas', nextKey);
      drawMiniPiece('ttHoldCanvas', holdKey);
      if (isLive) drawOppRadar();
    }

    function drawBoard() {
      const cv = document.getElementById('ttBoardCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const cell = 21;

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, cv.width, cv.height);

      // Rejilla sutil
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cell, 0);
        ctx.lineTo(c * cell, cv.height);
        ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * cell);
        ctx.lineTo(cv.width, r * cell);
        ctx.stroke();
      }

      // Bloques fijados
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c]) {
            drawBlock(ctx, c * cell, r * cell, cell, board[r][c]);
          }
        }
      }

      if (current && !gameOver) {
        // Pieza fantasma
        const gy = getGhostY();
        for (let r = 0; r < current.matrix.length; r++) {
          for (let c = 0; c < current.matrix[r].length; c++) {
            if (current.matrix[r][c] && gy + r >= 0) {
              drawBlock(ctx, (current.x + c) * cell, (gy + r) * cell, cell, current.key, 0.24);
            }
          }
        }
        // Pieza activa
        for (let r = 0; r < current.matrix.length; r++) {
          for (let c = 0; c < current.matrix[r].length; c++) {
            if (current.matrix[r][c] && current.y + r >= 0) {
              drawBlock(ctx, (current.x + c) * cell, (current.y + r) * cell, cell, current.key);
            }
          }
        }
      }
    }

    function triggerGameOver(wonByOpponentTopOut) {
      if (gameOver) return;
      gameOver = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      const isNewBest = !isLive && saveBestScore(score);
      if (isLive && !wonByOpponentTopOut) {
        sendLive({ type: 'tetris_finish', score: score, lines: lines });
      }

      playSfx(wonByOpponentTopOut ? 659.25 : 196, 0.25, 'triangle', 0.08);

      const box = document.getElementById('ttResultBox');
      if (box) {
        let heading = '💥 ¡Fin de la partida!';
        if (isLive) {
          heading = wonByOpponentTopOut
            ? `🏆 ¡GANA ${myName.toUpperCase()} ${mySymbol}!`
            : `💥 ${oppName} ${oppSymbol} ha ganado el duelo`;
        } else if (isNewBest) {
          heading = '🏆 ¡NUEVO RÉCORD!';
        }

        box.innerHTML = `
          <div class="tt-overlay-card">
            <div style="font-size:15px;font-weight:900;color:#fde047;margin-bottom:4px;">${heading}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">
              Puntos: <b>${score.toLocaleString()}</b> · Líneas: <b>${lines}</b>
              ${isLive && oppFinished ? `<br>${oppSymbol} ${oppName}: <b>${oppFinalScore.toLocaleString()}</b>` : ''}
            </div>
            <button type="button" id="ttPlayAgainBtn" class="tt-play-btn">🔁 ${isLive ? 'Revancha' : 'Jugar otra vez'}</button>
          </div>
        `;
        const againBtn = document.getElementById('ttPlayAgainBtn');
        if (againBtn) {
          againBtn.addEventListener('click', () => {
            if (isLive) sendLive({ type: 'tetris_rematch' });
            resetAndStart();
          });
        }
      }
      drawBoard();
    }

    function loop(now) {
      if (stopped || gameOver) return;
      const dt = lastTime ? Math.min(100, now - lastTime) : 16;
      lastTime = now;

      const dropInterval = Math.max(95, 780 - (level - 1) * 68);
      dropAccum += dt;
      if (dropAccum >= dropInterval) {
        dropAccum = 0;
        if (!movePiece(0, 1)) {
          lockPiece();
        }
      }

      drawBoard();
      rafId = requestAnimationFrame(loop);
    }

    function resetAndStart() {
      if (rafId) cancelAnimationFrame(rafId);
      board = createEmptyBoard();
      bag = [];
      nextKey = null;
      holdKey = null;
      holdUsed = false;
      score = 0;
      lines = 0;
      level = 1;
      combo = 0;
      dropAccum = 0;
      lastTime = 0;
      pendingGarbage = 0;
      gameOver = false;
      oppBoardStr = '';
      oppScore = 0;
      oppLines = 0;
      oppFinished = false;
      oppFinalScore = 0;

      const box = document.getElementById('ttResultBox');
      if (box) box.innerHTML = '';
      updateGarbageAlert();
      spawnPiece();
      syncStatsUI();
      drawSideCanvases();
      drawBoard();
      rafId = requestAnimationFrame(loop);
    }

    // Handlers remotos P2P
    window._handleRemoteTetrisState = function (data) {
      if (!data) return;
      if (typeof data.board === 'string') oppBoardStr = data.board;
      if (typeof data.score === 'number') oppScore = data.score;
      if (typeof data.lines === 'number') oppLines = data.lines;
      syncStatsUI();
      drawOppRadar();
    };

    window._handleRemoteTetrisGarbage = function (data) {
      if (!data || !data.lines || gameOver) return;
      pendingGarbage += Math.min(6, Math.max(1, data.lines));
      updateGarbageAlert();
      playSfx(140, 0.1, 'sawtooth', 0.05);
    };

    window._handleRemoteTetrisFinish = function (data) {
      if (!data) return;
      oppFinished = true;
      oppFinalScore = data.score || 0;
      if (!gameOver) {
        triggerGameOver(true);
      }
    };

    window._handleRemoteTetrisRematch = function () {
      resetAndStart();
    };

    renderUI();

    function bindHoldButton(btnId, fn, repeatMs) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      let timer = null;
      const stopRep = () => {
        if (timer) { clearInterval(timer); timer = null; }
      };
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        fn();
        drawBoard();
        if (repeatMs) {
          stopRep();
          timer = setInterval(() => { fn(); drawBoard(); }, repeatMs);
        }
      });
      btn.addEventListener('pointerup', stopRep);
      btn.addEventListener('pointercancel', stopRep);
      btn.addEventListener('pointerleave', stopRep);
    }

    bindHoldButton('ttBtnLeft', () => movePiece(-1, 0), 115);
    bindHoldButton('ttBtnRight', () => movePiece(1, 0), 115);
    bindHoldButton('ttBtnDown', () => { if (movePiece(0, 1)) score += 1; syncStatsUI(); }, 70);
    bindHoldButton('ttBtnRotate', rotatePiece, 0);
    bindHoldButton('ttBtnDrop', hardDrop, 0);

    const holdBox = document.getElementById('ttHoldBox');
    if (holdBox) {
      holdBox.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        holdPiece();
        drawBoard();
      });
    }

    // Gestos táctiles directos sobre el tablero (tap = rotar, swipe = mover/bajar, flick abajo = caer)
    const boardCanvas = document.getElementById('ttBoardCanvas');
    if (boardCanvas) {
      let gPointerId = null;
      let gStartX = 0;
      let gStartY = 0;
      let gLastX = 0;
      let gLastY = 0;
      let gStartTime = 0;
      let gMoved = false;

      boardCanvas.addEventListener('pointerdown', (e) => {
        if (stopped || gameOver || gPointerId !== null) return;
        e.preventDefault();
        gPointerId = e.pointerId;
        gStartX = gLastX = e.clientX;
        gStartY = gLastY = e.clientY;
        gStartTime = Date.now();
        gMoved = false;
      });

      boardCanvas.addEventListener('pointermove', (e) => {
        if (stopped || gameOver || e.pointerId !== gPointerId) return;
        const dx = e.clientX - gLastX;
        const dy = e.clientY - gLastY;
        if (Math.abs(e.clientX - gStartX) > 10 || Math.abs(e.clientY - gStartY) > 10) {
          gMoved = true;
        }
        const stepX = 22;
        while (e.clientX - gLastX >= stepX) {
          movePiece(1, 0);
          gLastX += stepX;
        }
        while (e.clientX - gLastX <= -stepX) {
          movePiece(-1, 0);
          gLastX -= stepX;
        }
        const stepY = 24;
        if (dy >= stepY && Math.abs(dx) < 28) {
          while (e.clientY - gLastY >= stepY) {
            if (movePiece(0, 1)) {
              score += 1;
              syncStatsUI();
            }
            gLastY += stepY;
          }
        }
        drawBoard();
      });

      const endBoardGesture = (e) => {
        if (e.pointerId !== gPointerId) return;
        gPointerId = null;
        if (stopped || gameOver) return;
        const elapsed = Date.now() - gStartTime;
        const totalDx = e.clientX - gStartX;
        const totalDy = e.clientY - gStartY;
        if (!gMoved && elapsed < 250 && Math.abs(totalDx) < 10 && Math.abs(totalDy) < 10) {
          rotatePiece();
        } else if (totalDy > 55 && Math.abs(totalDx) < 40 && elapsed < 220) {
          hardDrop();
        }
        drawBoard();
      };
      boardCanvas.addEventListener('pointerup', endBoardGesture);
      boardCanvas.addEventListener('pointercancel', (e) => {
        if (e.pointerId === gPointerId) gPointerId = null;
      });
    }

    const restartBtn = document.getElementById('ttRestartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        if (isLive) sendLive({ type: 'tetris_rematch' });
        resetAndStart();
      });
    }

    const onKeyDown = (e) => {
      if (stopped || gameOver) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowLeft') movePiece(-1, 0);
      else if (e.code === 'ArrowRight') movePiece(1, 0);
      else if (e.code === 'ArrowDown') { if (movePiece(0, 1)) { score += 1; syncStatsUI(); } }
      else if (e.code === 'ArrowUp') rotatePiece();
      else if (e.code === 'Space') hardDrop();
      else if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') holdPiece();
      drawBoard();
    };
    window.addEventListener('keydown', onKeyDown);

    window._activeGameCleanup = function () {
      stopped = true;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      window.removeEventListener('keydown', onKeyDown);
      if (audioCtx) { try { audioCtx.close(); } catch (e) {} audioCtx = null; }
    };

    resetAndStart();
    if (modal) modal.style.display = 'flex';
  }

  window.openTetrisGame = openTetrisGame;
})();
