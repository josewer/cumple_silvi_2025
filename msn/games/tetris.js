// ============================================================================
// MSN GAMES - TETRIS MSN (MODO INDIVIDUAL Y DUELO ONLINE 1v1 P2P)
// ============================================================================
(function () {
  'use strict';

  const COLS = 10;
  const ROWS = 20;
  const BEST_KEY = 'msn_tetris_best';
  const MUSIC_KEY = 'msn_tetris_music';
  const GHOST_KEY = 'msn_tetris_ghost';

  // Melodía chiptune estilo Tetris clásico ampliada (~3x duración: Partes A + B + C + A')
  const TETRIS_MELODY = [
    // Parte A
    [659.25, 2, 164.81], [493.88, 1, 0], [523.25, 1, 0], [587.33, 2, 196.00], [523.25, 1, 0], [493.88, 1, 0],
    [440.00, 2, 110.00], [440.00, 1, 0], [523.25, 1, 0], [659.25, 2, 164.81], [587.33, 1, 0], [523.25, 1, 0],
    [493.88, 3, 123.47], [523.25, 1, 0], [587.33, 2, 146.83], [659.25, 2, 164.81],
    [523.25, 2, 130.81], [440.00, 2, 110.00], [440.00, 4, 110.00],
    // Parte B
    [0, 1, 0], [587.33, 2, 146.83], [698.46, 1, 0], [880.00, 2, 220.00], [783.99, 1, 0], [698.46, 1, 0],
    [659.25, 3, 164.81], [523.25, 1, 0], [659.25, 2, 164.81], [587.33, 1, 0], [523.25, 1, 0],
    [493.88, 2, 123.47], [493.88, 1, 0], [523.25, 1, 0], [587.33, 2, 146.83], [659.25, 2, 164.81],
    [523.25, 2, 130.81], [440.00, 2, 110.00], [440.00, 4, 110.00],
    // Parte C (puente lírico clásico)
    [659.25, 4, 164.81], [523.25, 4, 130.81],
    [587.33, 4, 146.83], [493.88, 4, 123.47],
    [523.25, 4, 130.81], [440.00, 4, 110.00],
    [415.30, 4, 103.83], [493.88, 4, 123.47],
    [659.25, 4, 164.81], [523.25, 4, 130.81],
    [587.33, 4, 146.83], [493.88, 4, 123.47],
    [523.25, 2, 130.81], [659.25, 2, 164.81], [880.00, 4, 220.00],
    [830.61, 6, 207.65], [0, 2, 0],
    // Parte A' (variación octava alta + cierre energético)
    [1318.51, 2, 164.81], [987.77, 1, 0], [1046.50, 1, 0], [1174.66, 2, 196.00], [1046.50, 1, 0], [987.77, 1, 0],
    [880.00, 2, 110.00], [880.00, 1, 0], [1046.50, 1, 0], [1318.51, 2, 164.81], [1174.66, 1, 0], [1046.50, 1, 0],
    [987.77, 3, 123.47], [1046.50, 1, 0], [1174.66, 2, 146.83], [1318.51, 2, 164.81],
    [1046.50, 2, 130.81], [880.00, 2, 110.00], [880.00, 2, 110.00], [0, 2, 0],
    // Puente final de retorno
    [587.33, 2, 146.83], [698.46, 1, 0], [880.00, 2, 220.00], [783.99, 1, 0], [698.46, 1, 0],
    [659.25, 3, 164.81], [523.25, 1, 0], [659.25, 2, 164.81], [587.33, 1, 0], [523.25, 1, 0],
    [493.88, 2, 123.47], [523.25, 1, 0], [587.33, 1, 0], [659.25, 2, 164.81], [493.88, 2, 123.47],
    [523.25, 2, 130.81], [440.00, 2, 110.00], [440.00, 4, 110.00],
    // Parte D (interludio rítmico en menor con arpegios rápidos)
    [440.00, 1, 110.00], [523.25, 1, 0], [659.25, 1, 0], [523.25, 1, 0],
    [440.00, 1, 110.00], [523.25, 1, 0], [659.25, 2, 164.81],
    [493.88, 1, 123.47], [587.33, 1, 0], [783.99, 1, 0], [587.33, 1, 0],
    [493.88, 1, 123.47], [587.33, 1, 0], [783.99, 2, 196.00],
    [523.25, 1, 130.81], [659.25, 1, 0], [880.00, 1, 0], [659.25, 1, 0],
    [523.25, 1, 130.81], [659.25, 1, 0], [880.00, 2, 220.00],
    [830.61, 2, 207.65], [783.99, 2, 196.00], [698.46, 2, 174.61], [659.25, 2, 164.81],
    // Parte E (variación energética en armonía de terceras/quintas)
    [659.25, 1, 164.81], [659.25, 1, 0], [783.99, 2, 196.00], [880.00, 2, 220.00], [783.99, 2, 196.00],
    [698.46, 1, 174.61], [698.46, 1, 0], [659.25, 2, 164.81], [587.33, 2, 146.83], [523.25, 2, 130.81],
    [587.33, 1, 146.83], [659.25, 1, 0], [698.46, 2, 174.61], [783.99, 2, 196.00], [698.46, 2, 174.61],
    [659.25, 2, 164.81], [587.33, 2, 146.83], [523.25, 2, 130.81], [493.88, 2, 123.47],
    [440.00, 1, 110.00], [523.25, 1, 0], [659.25, 2, 164.81], [880.00, 2, 220.00], [659.25, 2, 164.81],
    [698.46, 1, 174.61], [783.99, 1, 0], [880.00, 2, 220.00], [987.77, 2, 246.94], [880.00, 2, 220.00],
    [830.61, 4, 207.65], [987.77, 4, 246.94],
    // Parte C' (puente lírico una octava más aguda)
    [1318.51, 4, 164.81], [1046.50, 4, 130.81],
    [1174.66, 4, 146.83], [987.77, 4, 123.47],
    [1046.50, 4, 130.81], [880.00, 4, 110.00],
    [830.61, 4, 103.83], [987.77, 4, 123.47],
    [1318.51, 4, 164.81], [1046.50, 4, 130.81],
    [1174.66, 4, 146.83], [987.77, 4, 123.47],
    [1046.50, 2, 130.81], [1318.51, 2, 164.81], [1760.00, 4, 220.00],
    [1661.22, 4, 207.65], [1318.51, 2, 164.81], [0, 2, 0],
    // Cadencia final antes de reiniciar el bucle
    [880.00, 2, 220.00], [783.99, 2, 196.00], [698.46, 2, 174.61], [659.25, 2, 164.81],
    [587.33, 2, 146.83], [523.25, 2, 130.81], [493.88, 2, 123.47], [440.00, 4, 110.00]
  ];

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

  // 10 escenarios distintos; cada 10 niveles se reinicia el ciclo conservando el rango de prestigio
  const LEVEL_THEMES = [
    { name: 'Noche Azul', wrap: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)', border: '#38bdf8', board: '#020617', grid: 'rgba(56,189,248,0.09)' },
    { name: 'Esmeralda', wrap: 'linear-gradient(180deg, #042f2e 0%, #064e3b 100%)', border: '#34d399', board: '#021a14', grid: 'rgba(52,211,153,0.09)' },
    { name: 'Púrpura Neón', wrap: 'linear-gradient(180deg, #2e1065 0%, #3b0764 100%)', border: '#c084fc', board: '#140624', grid: 'rgba(192,132,252,0.10)' },
    { name: 'Atardecer Ámbar', wrap: 'linear-gradient(180deg, #451a03 0%, #78350f 100%)', border: '#fbbf24', board: '#1c1004', grid: 'rgba(251,191,36,0.09)' },
    { name: 'Volcán Carmesí', wrap: 'linear-gradient(180deg, #4c0519 0%, #7f1d1d 100%)', border: '#fb7185', board: '#1f050b', grid: 'rgba(251,113,133,0.10)' },
    { name: 'Glacial Cian', wrap: 'linear-gradient(180deg, #083344 0%, #164e63 100%)', border: '#22d3ee', board: '#031720', grid: 'rgba(34,211,238,0.10)' },
    { name: 'Galaxia Índigo', wrap: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 100%)', border: '#818cf8', board: '#090822', grid: 'rgba(129,140,248,0.10)' },
    { name: 'Synthwave Rosa', wrap: 'linear-gradient(180deg, #500724 0%, #701a75 100%)', border: '#f472b6', board: '#1c0416', grid: 'rgba(244,114,182,0.10)' },
    { name: 'Dorado Real', wrap: 'linear-gradient(180deg, #3b2f0b 0%, #422006 100%)', border: '#fde047', board: '#141003', grid: 'rgba(253,224,71,0.10)' },
    { name: 'Obsidiana Élite', wrap: 'linear-gradient(180deg, #09090b 0%, #27272a 100%)', border: '#f8fafc', board: '#050507', grid: 'rgba(248,250,252,0.10)' }
  ];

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
        padding: 8px;
        box-sizing: border-box;
        font-family: Tahoma, Arial, sans-serif;
        user-select: none;
        -webkit-user-select: none;
        transition: background 0.6s ease, border-color 0.6s ease, box-shadow 0.6s ease;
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
        aspect-ratio: 1 / 2;
        height: min(420px, 46vh);
        width: auto;
        max-width: calc(100% - 92px);
        touch-action: none;
        transition: border-color 0.6s ease, box-shadow 0.6s ease;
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
      .tt-power-btn {
        width: 100%;
        background: rgba(15, 23, 42, 0.72);
        border: 1px dashed rgba(148, 163, 184, 0.45);
        border-radius: 8px;
        color: #94a3b8;
        font-size: 10px;
        font-weight: 800;
        padding: 6px 4px;
        cursor: pointer;
        text-align: center;
        line-height: 1.2;
      }
      .tt-power-btn.def-ready {
        background: rgba(16, 185, 129, 0.24);
        border: 1.5px solid #34d399;
        color: #d1fae5;
      }
      .tt-power-btn.atk-ready {
        background: rgba(244, 63, 94, 0.24);
        border: 1.5px solid #fb7185;
        color: #ffe4e6;
      }
      .tt-wrap.tt-inverted {
        border-color: #ef4444 !important;
        box-shadow: 0 0 18px rgba(239, 68, 68, 0.7) !important;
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
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        flex: 1.5;
      }
      .tt-dpad-down {
        grid-column: span 2;
        min-height: 48px !important;
        padding: 10px 6px !important;
      }
      .tt-actions-pad {
        display: flex;
        flex: 1;
      }
      .tt-actions-pad .tt-btn {
        width: 100%;
        height: 100%;
        font-size: 28px;
      }
      .tt-btn {
        background: linear-gradient(180deg, #334155 0%, #1e293b 100%);
        border: 2px solid #64748b;
        border-radius: 12px;
        color: #f8fafc;
        font-size: 21px;
        font-weight: 900;
        min-height: 62px;
        padding: 16px 6px;
        cursor: pointer;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      .tt-top-mini-btn {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid #64748b;
        color: #f8fafc;
        border-radius: 999px;
        padding: 3px 8px;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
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
      if (win) {
        win.style.maxWidth = '460px';
        win.style.maxHeight = '96vh';
      }
    }
    if (content) {
      content.style.padding = '6px 4px';
      content.style.maxHeight = '90vh';
    }

    function showModeSelector() {
      if (!content) return;
      const best = getBestScore();
      content.innerHTML = `
        <div class="tt-wrap" style="text-align:center;padding:18px 14px;">
          <div style="font-size:32px;margin-bottom:6px;">🧱</div>
          <div style="font-size:16px;font-weight:900;color:#fde047;margin-bottom:4px;">Tetris MSN</div>
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:14px;">Récord personal: <b style="color:#fde047;">${best.toLocaleString()}</b></div>
          <div style="display:flex;flex-direction:column;gap:10px;max-width:260px;margin:0 auto;">
            <button type="button" id="ttModeSoloBtn" class="tt-play-btn" style="padding:11px 16px;font-size:14px;">👤 Solitario</button>
            <button type="button" id="ttModeBotBtn" class="tt-play-btn" style="padding:11px 16px;font-size:14px;background:linear-gradient(90deg,#38bdf8 0%,#818cf8 100%);color:#0f172a;">🤖 vs ${oppName} IA</button>
          </div>
          <div style="margin-top:14px;">
            <button type="button" id="ttSelHubBtn" class="tt-top-mini-btn">🔙 Sala de Juegos</button>
          </div>
        </div>
      `;
      if (modal) modal.style.display = 'flex';
      const sBtn = document.getElementById('ttModeSoloBtn');
      const bBtn = document.getElementById('ttModeBotBtn');
      const hBtn = document.getElementById('ttSelHubBtn');
      if (sBtn) sBtn.addEventListener('click', () => startTetrisMatch(false));
      if (bBtn) bBtn.addEventListener('click', () => startTetrisMatch(true));
      if (hBtn) hBtn.addEventListener('click', () => {
        if (typeof window.openGamesHub === 'function') window.openGamesHub();
      });
    }

    function startTetrisMatch(botMode) {
      const vsBot = !!botMode && !isLive;
      const isDuel = isLive || vsBot;
      const rivalName = vsBot ? `${oppName} IA` : oppName;
      const rivalSymbol = vsBot ? '🤖' : oppSymbol;

    function sendLive(payload) {
      if (isLive && window._liveConnection && window._liveConnection.open) {
        try { window._liveConnection.send(payload); } catch (e) {}
      }
    }

    // Sonido retro y música chiptune con Web Audio API
    let audioCtx = null;
    let musicEnabled = true;
    try {
      const savedMusic = localStorage.getItem(MUSIC_KEY);
      if (savedMusic === '0') musicEnabled = false;
    } catch (e) {}
    let ghostEnabled = true;
    try {
      const savedGhost = localStorage.getItem(GHOST_KEY);
      if (savedGhost === '0') ghostEnabled = false;
    } catch (e) {}
    let musicTimer = null;
    let musicStep = 0;

    function getAudioCtx() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    function playSfx(freq, dur, type, vol, delaySec) {
      try {
        const ctx = getAudioCtx();
        if (!ctx || !freq) return;
        const t0 = ctx.currentTime + (delaySec || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(vol || 0.07, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.08));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + (dur || 0.08));
      } catch (e) {}
    }

    function playSeq(notes, type, vol) {
      let off = 0;
      notes.forEach(([f, d]) => {
        if (f > 0) playSfx(f, d, type, vol, off);
        off += d * 0.72;
      });
    }

    function stopMusic() {
      if (musicTimer) {
        clearTimeout(musicTimer);
        musicTimer = null;
      }
    }

    function scheduleMusicStep() {
      if (!musicEnabled || stopped || gameOver) {
        musicTimer = null;
        return;
      }
      const ctx = getAudioCtx();
      if (!ctx) return;
      const [freq, beats, bass] = TETRIS_MELODY[musicStep % TETRIS_MELODY.length];
      musicStep++;
      const stepMs = Math.max(105, 175 - (level - 1) * 7);
      const durSec = (beats * stepMs) / 1000;
      if (ctx.state === 'running') {
        if (freq > 0) playSfx(freq, durSec * 0.85, 'square', 0.032);
        if (bass > 0) playSfx(bass, durSec * 0.9, 'triangle', 0.045);
      }
      musicTimer = setTimeout(scheduleMusicStep, beats * stepMs);
    }

    function startMusicIfEnabled() {
      if (!musicEnabled || stopped || gameOver) return;
      getAudioCtx();
      if (!musicTimer) scheduleMusicStep();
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
    let defPower = null;
    let atkPower = null;
    let shieldActive = false;
    let slowLeft = 0;
    let invertLeft = 0;
    let fogLeft = 0;
    let turboLeft = 0;
    let clearFlashes = [];
    let fxParticles = [];
    let dropTrails = [];
    let floatingTexts = [];
    let ambientStars = [];
    let shakeAmt = 0;

    function getLevelTheme() {
      return LEVEL_THEMES[(level - 1) % LEVEL_THEMES.length];
    }

    function getPrestigeTier() {
      return Math.floor((level - 1) / 10);
    }

    function applyLevelTheme() {
      const theme = getLevelTheme();
      const tier = getPrestigeTier();
      const wrap = content ? content.querySelector('.tt-wrap') : null;
      if (wrap) {
        wrap.style.background = theme.wrap;
        wrap.style.borderColor = theme.border;
        wrap.style.boxShadow = tier > 0 ? `0 0 ${10 + tier * 6}px ${theme.border}` : 'none';
      }
      const cv = document.getElementById('ttBoardCanvas');
      if (cv) {
        cv.style.borderColor = tier > 0 ? theme.border : '#475569';
        cv.style.boxShadow = tier > 0
          ? `0 0 ${10 + tier * 5}px ${theme.border}, 0 6px 18px rgba(0,0,0,0.55)`
          : '0 6px 18px rgba(0, 0, 0, 0.55)';
      }
    }

    let oppBoardStr = '';
    let oppScore = 0;
    let oppLines = 0;
    let oppLevel = 1;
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

    const DEF_LABELS = { clear3: 'LIMPIAR 3', slow: 'LENTO 6s', shield: 'ESCUDO' };
    const ATK_LABELS = { bomb: 'BOMBA 3x3', invert: 'INVERTIR', fog: 'NIEBLA 5s', turbo: 'TURBO 6s' };

    function pushFloating(text, y, color, size, life) {
      floatingTexts.push({ text, y, color, size: size || 16, life: life || 0.9, maxLife: life || 0.9 });
    }

    function updatePowerButtons() {
      const dBtn = document.getElementById('ttDefBtn');
      if (dBtn) {
        if (defPower) {
          dBtn.textContent = DEF_LABELS[defPower] || 'DEFENSA';
          dBtn.classList.add('def-ready');
        } else {
          dBtn.textContent = shieldActive ? 'ESCUDO ON' : 'DEFENSA (x2)';
          dBtn.classList.toggle('def-ready', shieldActive);
        }
      }
      const aBtn = document.getElementById('ttAtkBtn');
      if (aBtn) {
        if (atkPower) {
          aBtn.textContent = ATK_LABELS[atkPower] || 'ATAQUE';
          aBtn.classList.add('atk-ready');
        } else {
          aBtn.textContent = 'ATAQUE (x3+)';
          aBtn.classList.remove('atk-ready');
        }
      }
      const wrap = content ? content.querySelector('.tt-wrap') : null;
      if (wrap) wrap.classList.toggle('tt-inverted', invertLeft > 0);
    }

    function useDefPower() {
      if (gameOver || !defPower) return;
      const p = defPower;
      defPower = null;
      if (p === 'clear3') {
        for (let r = ROWS - 3; r < ROWS; r++) {
          clearFlashes.push({ row: r, life: 0.35, maxLife: 0.35, isTetris: false });
          for (let c = 0; c < COLS; c++) {
            const colObj = COLORS[board[r][c]] || COLORS.S;
            fxParticles.push({
              x: c * 21 + 10.5,
              y: r * 21 + 10.5,
              vx: (Math.random() - 0.5) * 140,
              vy: -60 - Math.random() * 90,
              size: 2.5,
              color: colObj.fill,
              life: 0.5,
              maxLife: 0.5
            });
          }
        }
        board.splice(ROWS - 3, 3);
        for (let i = 0; i < 3; i++) board.unshift(Array(COLS).fill(null));
        shakeAmt = Math.max(shakeAmt, 4);
        pushFloating('LIMPIAR 3!', 320, '#34d399', 18, 0.9);
        playSeq([[523.25, 0.07], [659.25, 0.07], [783.99, 0.14]], 'triangle', 0.1);
      } else if (p === 'slow') {
        slowLeft = 6.0;
        pushFloating('LENTO 6s!', 180, '#38bdf8', 17, 0.9);
        playSeq([[587.33, 0.08], [440, 0.14]], 'sine', 0.09);
      } else if (p === 'shield') {
        shieldActive = true;
        pushFloating('ESCUDO ACTIVO', 180, '#4ade80', 15, 0.95);
        playSeq([[440, 0.06], [659.25, 0.12]], 'triangle', 0.09);
      }
      updatePowerButtons();
      updateGarbageAlert();
      drawBoard();
    }

    function useAtkPower() {
      if (gameOver || !atkPower || !isDuel) return;
      const p = atkPower;
      atkPower = null;
      if (isLive) {
        sendLive({ type: 'tetris_attack', kind: p });
      } else if (vsBot) {
        applyAttackToBot(p);
      }
      pushFloating(`${ATK_LABELS[p] || 'ATAQUE'}!`, 160, '#fb7185', 16, 0.85);
      playSeq([[659.25, 0.06], [880, 0.12]], 'sawtooth', 0.07);
      updatePowerButtons();
    }

    // --- SIMULACIÓN DE BOT IA (tablero real 10x20) ---
    let botTimer = null;
    let botBoard = createEmptyBoard();
    let botBag = [];
    let botScore = 0;
    let botLines = 0;
    let botLevel = 1;
    let botPendingGarbage = 0;
    let botTurboUntil = 0;

    function stopBot() {
      if (botTimer) {
        clearTimeout(botTimer);
        botTimer = null;
      }
    }

    function botCollides(b, matrix, ox, oy) {
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (!matrix[r][c]) continue;
          const x = ox + c;
          const y = oy + r;
          if (x < 0 || x >= COLS || y >= ROWS) return true;
          if (y >= 0 && b[y][x]) return true;
        }
      }
      return false;
    }

    function botPullKey() {
      if (botBag.length === 0) {
        botBag = PIECE_KEYS.slice();
        for (let i = botBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = botBag[i]; botBag[i] = botBag[j]; botBag[j] = tmp;
        }
      }
      return botBag.pop();
    }

    function applyAttackToBot(kind) {
      if (!vsBot || gameOver) return;
      if (kind === 'bomb') {
        const cx = 1 + Math.floor(Math.random() * (COLS - 2));
        const cy = 9 + Math.floor(Math.random() * (ROWS - 10));
        for (let r = cy - 1; r <= cy + 1; r++) {
          for (let c = cx - 1; c <= cx + 1; c++) {
            if (r >= 0 && r < ROWS && c >= 0 && c < COLS) botBoard[r][c] = null;
          }
        }
      } else if (kind === 'turbo') {
        botTurboUntil = Date.now() + 6000;
      } else if (kind === 'invert' || kind === 'fog') {
        botPendingGarbage += 1;
      }
      oppBoardStr = botBoard.map(row => row.map(c => (c ? c : '0')).join('')).join('');
      drawOppRadar();
    }

    function evaluateBotBoard(b) {
      let cleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (b[r].every(cell => cell !== null)) cleared++;
      }
      const heights = Array(COLS).fill(0);
      let holes = 0;
      for (let c = 0; c < COLS; c++) {
        let seen = false;
        for (let r = 0; r < ROWS; r++) {
          if (b[r][c]) {
            if (!seen) { heights[c] = ROWS - r; seen = true; }
          } else if (seen) {
            holes++;
          }
        }
      }
      const aggHeight = heights.reduce((a, h) => a + h, 0);
      const maxH = Math.max.apply(null, heights);
      let bumpiness = 0;
      for (let c = 0; c < COLS - 1; c++) bumpiness += Math.abs(heights[c] - heights[c + 1]);
      return cleared * 140 - maxH * 2.2 - aggHeight * 0.65 - holes * 16 - bumpiness * 1.3 + (Math.random() - 0.5) * 10;
    }

    function botStep() {
      if (!vsBot || stopped || gameOver) return;
      const key = botPullKey();
      let mat = cloneMatrix(SHAPES[key]);
      let bestScore = -1e9;
      let bestPlacement = null;

      for (let rot = 0; rot < 4; rot++) {
        if (rot > 0) mat = rotateMatrixCW(mat);
        for (let x = -2; x < COLS + 1; x++) {
          let y = -1;
          if (botCollides(botBoard, mat, x, y)) continue;
          while (!botCollides(botBoard, mat, x, y + 1)) y++;
          const copy = botBoard.map(r => r.slice());
          let out = false;
          for (let r = 0; r < mat.length; r++) {
            for (let c = 0; c < mat[r].length; c++) {
              if (!mat[r][c]) continue;
              const bx = x + c, by = y + r;
              if (by < 0) { out = true; break; }
              if (by < ROWS && bx >= 0 && bx < COLS) copy[by][bx] = key;
            }
          }
          if (out) continue;
          const sc = evaluateBotBoard(copy);
          if (sc > bestScore) {
            bestScore = sc;
            bestPlacement = { mat: mat.map(r => r.slice()), x, y };
          }
        }
      }

      if (!bestPlacement) {
        oppFinished = true;
        oppFinalScore = botScore;
        triggerGameOver(true);
        return;
      }

      for (let r = 0; r < bestPlacement.mat.length; r++) {
        for (let c = 0; c < bestPlacement.mat[r].length; c++) {
          if (!bestPlacement.mat[r][c]) continue;
          const bx = bestPlacement.x + c, by = bestPlacement.y + r;
          if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) botBoard[by][bx] = key;
        }
      }

      let bCleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (botBoard[r].every(cell => cell !== null)) {
          botBoard.splice(r, 1);
          botBoard.unshift(Array(COLS).fill(null));
          bCleared++;
          r++;
        }
      }

      if (bCleared > 0) {
        const ptsTable = [0, 100, 300, 500, 800];
        botScore += (ptsTable[bCleared] || 800) * botLevel;
        botLines += bCleared;
        botLevel = Math.floor(botLines / 5) + 1;

        if (bCleared >= 2) {
          const g = bCleared === 4 ? 4 : (bCleared === 3 ? 2 : 1);
          if (typeof window._handleRemoteTetrisGarbage === 'function') {
            window._handleRemoteTetrisGarbage({ lines: g });
          }
        }
        if (bCleared >= 3) {
          const atkPool = ['bomb', 'invert', 'fog', 'turbo'];
          const kind = atkPool[Math.floor(Math.random() * atkPool.length)];
          if (typeof window._handleRemoteTetrisAttack === 'function') {
            window._handleRemoteTetrisAttack({ kind });
          }
        }
      }

      if (botPendingGarbage > 0) {
        for (let i = 0; i < botPendingGarbage; i++) {
          botBoard.shift();
          const hole = Math.floor(Math.random() * COLS);
          const row = Array(COLS).fill('G');
          row[hole] = null;
          botBoard.push(row);
        }
        botPendingGarbage = 0;
      }

      oppBoardStr = botBoard.map(row => row.map(c => (c ? c : '0')).join('')).join('');
      oppScore = botScore;
      oppLines = botLines;
      oppLevel = botLevel;
      syncStatsUI();
      drawOppRadar();

      const delay = Date.now() < botTurboUntil
        ? 450
        : Math.max(520, 1180 - (botLevel - 1) * 55);
      botTimer = setTimeout(botStep, delay);
    }

    function startBot() {
      stopBot();
      if (!vsBot) return;
      botBoard = createEmptyBoard();
      botBag = [];
      botScore = 0;
      botLines = 0;
      botLevel = 1;
      botPendingGarbage = 0;
      botTurboUntil = 0;
      botTimer = setTimeout(botStep, 900);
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

      current = null;

      let cleared = 0;
      const clearedRows = [];
      for (let r = ROWS - 1; r >= 0; r--) {
        if (board[r].every(cell => cell !== null)) {
          clearedRows.push({ y: r, cols: board[r].slice() });
          board.splice(r, 1);
          board.unshift(Array(COLS).fill(null));
          cleared++;
          r++;
        }
      }

      if (cleared > 0) {
        combo++;
        const prevLevel = level;
        const ptsTable = [0, 100, 300, 500, 800];
        const gained = (ptsTable[cleared] || 800) * level + (combo > 1 ? (combo - 1) * 50 : 0);
        score += gained;
        lines += cleared;
        level = Math.floor(lines / 5) + 1;

        // Flash horizontal y explosión de partículas por cada fila limpiada
        clearedRows.forEach(info => {
          clearFlashes.push({
            row: info.y,
            life: 0.34,
            maxLife: 0.34,
            isTetris: cleared === 4
          });
          for (let c = 0; c < COLS; c++) {
            const colObj = COLORS[info.cols[c]] || COLORS.I;
            const px = c * 21 + 10.5;
            const py = info.y * 21 + 10.5;
            const count = cleared === 4 ? 4 : 2;
            for (let k = 0; k < count; k++) {
              const ang = Math.random() * Math.PI * 2;
              const spd = 45 + Math.random() * (cleared === 4 ? 175 : 115);
              fxParticles.push({
                x: px,
                y: py,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 45,
                size: 2.2 + Math.random() * 2.8,
                color: Math.random() > 0.25 ? colObj.fill : '#ffffff',
                life: 0.42 + Math.random() * 0.28,
                maxLife: 0.7
              });
            }
          }
        });

        const avgRow = clearedRows.reduce((acc, it) => acc + it.y, 0) / clearedRows.length;
        const label = cleared === 4 ? 'TETRIS! x4'
          : cleared === 3 ? 'TRIPLE!'
          : cleared === 2 ? 'DOBLE!'
          : `+${gained}`;
        const labelColor = cleared === 4 ? '#facc15'
          : cleared === 3 ? '#c084fc'
          : cleared === 2 ? '#38bdf8'
          : '#4ade80';
        floatingTexts.push({
          text: label,
          y: Math.max(48, avgRow * 21 + 10),
          color: labelColor,
          size: cleared === 4 ? 22 : (cleared >= 2 ? 18 : 15),
          life: 0.9,
          maxLife: 0.9
        });
        if (combo > 1) {
          floatingTexts.push({
            text: `COMBO x${combo}`,
            y: Math.max(72, avgRow * 21 + 30),
            color: '#fb923c',
            size: 13,
            life: 0.8,
            maxLife: 0.8
          });
        }
        if (cleared >= 3) {
          shakeAmt = cleared === 4 ? 7 : 4;
        }

        if (cleared === 4) {
          playSeq([[523.25, 0.09], [659.25, 0.09], [783.99, 0.09], [1046.5, 0.22]], 'triangle', 0.11);
        } else {
          playSeq([[523.25, 0.07], [659.25, 0.08], [783.99, 0.12]], 'triangle', 0.09);
        }
        if (level > prevLevel) {
          const newTier = getPrestigeTier();
          const prevTier = Math.floor((prevLevel - 1) / 10);
          floatingTexts.push({
            text: `NIVEL ${level}!`,
            y: 120,
            color: '#fde047',
            size: 19,
            life: 1.05,
            maxLife: 1.05
          });
          if (newTier > prevTier) {
            floatingTexts.push({
              text: `VUELTA ${newTier + 1}!`,
              y: 146,
              color: '#38bdf8',
              size: 15,
              life: 1.25,
              maxLife: 1.25
            });
          }
          applyLevelTheme();
          setTimeout(() => playSeq([[659.25, 0.08], [880, 0.08], [1174.66, 0.18]], 'square', 0.07), 180);
        }

        if (cleared === 2 && !defPower) {
          const defPool = isDuel ? ['clear3', 'slow', 'shield'] : ['clear3', 'slow'];
          defPower = defPool[Math.floor(Math.random() * defPool.length)];
          pushFloating(DEF_LABELS[defPower], Math.max(96, avgRow * 21 + 48), '#34d399', 13, 0.95);
          updatePowerButtons();
        } else if (cleared >= 3 && isDuel && !atkPower) {
          const atkPool = ['bomb', 'invert', 'fog', 'turbo'];
          atkPower = atkPool[Math.floor(Math.random() * atkPool.length)];
          pushFloating(ATK_LABELS[atkPower], Math.max(96, avgRow * 21 + 48), '#fb7185', 13, 0.95);
          updatePowerButtons();
        }

        if (isDuel) {
          let garbage = cleared === 4 ? 4 : (cleared === 3 ? 2 : (cleared === 2 ? 1 : 0));
          if (combo >= 3) garbage += 1;
          if (garbage > 0) {
            if (isLive) sendLive({ type: 'tetris_garbage', lines: garbage });
            else if (vsBot) botPendingGarbage += garbage;
          }
        }
      } else {
        combo = 0;
        playSfx(240, 0.045, 'sine', 0.045);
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
          lines: lines,
          level: level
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
      const effDx = invertLeft > 0 ? -dx : dx;
      if (!collides(current.matrix, current.x + effDx, current.y + dy)) {
        current.x += effDx;
        current.y += dy;
        if (dx !== 0) playSfx(310, 0.03, 'sine', 0.04);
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
          playSeq([[520, 0.035], [640, 0.045]], 'sine', 0.06);
          return;
        }
      }
    }

    function hardDrop() {
      if (gameOver || !current) return;
      const startY = current.y;
      let dropped = 0;
      while (movePiece(0, 1)) dropped++;
      if (dropped > 1) {
        const colObj = COLORS[current.key] || COLORS.I;
        for (let r = 0; r < current.matrix.length; r++) {
          for (let c = 0; c < current.matrix[r].length; c++) {
            if (current.matrix[r][c]) {
              dropTrails.push({
                x: (current.x + c) * 21,
                y1: Math.max(0, (startY + r) * 21),
                y2: (current.y + r) * 21 + 21,
                color: colObj.fill,
                life: 0.16,
                maxLife: 0.16
              });
            }
          }
        }
        shakeAmt = Math.max(shakeAmt, 2.5);
      }
      score += dropped * 2;
      playSeq([[190, 0.045], [115, 0.07]], 'triangle', 0.09);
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
      playSeq([[392, 0.045], [523.25, 0.06]], 'sine', 0.06);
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
          <div class="tt-top-bar" style="flex-wrap:wrap;">
            <span>${mySymbol} <b>${myName}</b>${isDuel ? ` vs ${rivalSymbol} <b>${rivalName}</b>` : ` · <span style="color:#94a3b8;font-size:11px;">Récord: <b id="ttBestVal" style="color:#fde047;">${best}</b></span>`}</span>
            <div style="display:flex;align-items:center;gap:5px;">
              <button type="button" id="ttMusicBtn" class="tt-top-mini-btn">${musicEnabled ? '🔊 Música' : '🔇 Silencio'}</button>
              <button type="button" id="ttGhostBtn" class="tt-top-mini-btn" title="Mostrar u ocultar sombra de caída">${ghostEnabled ? '👻 Sombra' : '🚫 Sombra'}</button>
              <button type="button" id="ttRestartBtn" class="tt-top-mini-btn" title="Reiniciar partida">🔄 Reiniciar</button>
              <button type="button" id="ttHubBackBtn" class="tt-top-mini-btn" title="Volver a la Sala de Juegos">🔙 Sala</button>
              ${isLive ? `<span class="tt-live-pill">🟢 1v1</span>` : ''}
            </div>
          </div>

          <div class="tt-stats-row">
            <div class="tt-stat"><small>Puntos</small><b id="ttScoreVal">0</b></div>
            <div class="tt-stat"><small>Líneas</small><b id="ttLinesVal">0</b></div>
            <div class="tt-stat"><small>Nivel</small><b id="ttLevelVal">1</b></div>
            <div class="tt-stat"><small>${isDuel ? rivalName : 'Combo'}</small><b id="ttFourthVal">${isDuel ? '0' : '×0'}</b></div>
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
              <button type="button" id="ttDefBtn" class="tt-power-btn">DEFENSA (x2)</button>
              ${isDuel ? `<button type="button" id="ttAtkBtn" class="tt-power-btn">ATAQUE (x3+)</button>` : ''}
              ${isDuel ? `
              <div class="tt-mini-box">
                <small>${rivalSymbol} <span id="ttOppLevelVal">Nv 1</span></small>
                <canvas id="ttOppCanvas" width="60" height="120"></canvas>
              </div>` : ''}
            </div>
          </div>

          <div id="ttResultBox"></div>

          <div class="tt-controls">
            <div class="tt-dpad">
              <button type="button" id="ttBtnLeft" class="tt-btn">◀</button>
              <button type="button" id="ttBtnRight" class="tt-btn">▶</button>
              <button type="button" id="ttBtnDown" class="tt-btn tt-dpad-down">▼</button>
            </div>
            <div class="tt-actions-pad">
              <button type="button" id="ttBtnRotate" class="tt-btn primary">↻</button>
            </div>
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
      const tier = getPrestigeTier();
      const starsBadge = tier === 0 ? '' : (tier <= 3 ? ` ${'★'.repeat(tier)}` : ` ★×${tier}`);
      if (lvEl) lvEl.textContent = `${level}${starsBadge}`;
      if (fEl) fEl.textContent = isDuel ? oppScore.toLocaleString() : `×${combo}`;
      const olEl = document.getElementById('ttOppLevelVal');
      if (olEl) olEl.textContent = `Nv ${oppLevel}`;
    }

    function updateGarbageAlert() {
      const al = document.getElementById('ttGarbageAlert');
      if (!al) return;
      const parts = [];
      if (pendingGarbage > 0) parts.push(`+${pendingGarbage} REGALITOS`);
      if (shieldActive) parts.push('ESCUDO ON');
      if (slowLeft > 0) parts.push(`LENTO ${Math.ceil(slowLeft)}s`);
      if (invertLeft > 0) parts.push(`INVERTIDO ${Math.ceil(invertLeft)}s`);
      if (fogLeft > 0) parts.push(`NIEBLA ${Math.ceil(fogLeft)}s`);
      if (turboLeft > 0) parts.push(`TURBO ${Math.ceil(turboLeft)}s`);
      al.textContent = parts.join(' | ');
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
      if (isDuel) drawOppRadar();
    }

    function drawBoard() {
      const cv = document.getElementById('ttBoardCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const cell = 21;

      ctx.save();
      if (shakeAmt > 0.2) {
        ctx.translate((Math.random() - 0.5) * shakeAmt * 2, (Math.random() - 0.5) * shakeAmt * 2);
      }

      const theme = getLevelTheme();
      const tier = getPrestigeTier();
      ctx.fillStyle = theme.board;
      ctx.fillRect(0, 0, cv.width, cv.height);

      // Estrellas ambientales persistentes a partir del Nivel 11 (Prestigio >= 1)
      if (tier > 0) {
        const nowT = Date.now() * 0.001;
        for (let i = 0; i < ambientStars.length; i++) {
          const st = ambientStars[i];
          ctx.save();
          ctx.globalAlpha = st.alpha;
          ctx.fillStyle = tier >= 3 ? `hsl(${(nowT * 60 + i * 28) % 360}, 90%, 72%)` : theme.border;
          if (tier >= 3 && i % 3 === 0) {
            // Destellos en cruz (✦) para Vuelta 3+ (niveles 31+)
            const r = st.size + 2;
            ctx.fillRect(st.x - r, st.y, r * 2 + 1, 1.5);
            ctx.fillRect(st.x, st.y - r, 1.5, r * 2 + 1);
          } else {
            ctx.fillRect(st.x, st.y, st.size, st.size);
          }
          // Estelas fugaces para Vuelta 2+ (niveles 21+)
          if (tier >= 2 && i % 4 === 0) {
            ctx.globalAlpha = st.alpha * 0.45;
            ctx.strokeStyle = tier >= 3 ? `hsl(${(nowT * 60 + i * 28) % 360}, 90%, 72%)` : theme.border;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(st.x - 8, st.y + 14);
            ctx.stroke();
          }
          ctx.restore();
        }
        // Pulso luminoso / aura en el borde interior del tablero para Vuelta 2+
        if (tier >= 2) {
          const pulse = 0.14 + 0.1 * Math.sin(nowT * 3.2);
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = tier >= 3 ? `hsl(${(nowT * 75) % 360}, 95%, 68%)` : theme.border;
          ctx.lineWidth = tier >= 3 ? 4 : 2.5;
          ctx.strokeRect(1.5, 1.5, cv.width - 3, cv.height - 3);
          ctx.restore();
        }
      }

      // Rejilla sutil
      ctx.strokeStyle = theme.grid;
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

      // Estelas de caída rápida
      for (let i = 0; i < dropTrails.length; i++) {
        const tr = dropTrails[i];
        const a = Math.max(0, tr.life / tr.maxLife) * 0.28;
        const grad = ctx.createLinearGradient(0, tr.y1, 0, tr.y2);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, tr.color);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = grad;
        ctx.fillRect(tr.x + 2, tr.y1, cell - 4, Math.max(0, tr.y2 - tr.y1));
        ctx.restore();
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
        // Pieza fantasma (sombra)
        if (ghostEnabled) {
          const gy = getGhostY();
          for (let r = 0; r < current.matrix.length; r++) {
            for (let c = 0; c < current.matrix[r].length; c++) {
              if (current.matrix[r][c] && gy + r >= 0) {
                drawBlock(ctx, (current.x + c) * cell, (gy + r) * cell, cell, current.key, 0.24);
              }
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

      // Niebla sobre las 9 filas inferiores cuando el rival te la lanza
      if (fogLeft > 0) {
        const fogTop = (ROWS - 9) * cell;
        const fg = ctx.createLinearGradient(0, fogTop - 16, 0, cv.height);
        fg.addColorStop(0, 'rgba(15, 23, 42, 0)');
        fg.addColorStop(0.28, 'rgba(15, 23, 42, 0.92)');
        fg.addColorStop(1, 'rgba(2, 6, 23, 0.98)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, fogTop - 16, cv.width, cv.height - (fogTop - 16));
      }

      // Flashes horizontales al limpiar filas
      for (let i = 0; i < clearFlashes.length; i++) {
        const fl = clearFlashes[i];
        const ratio = Math.max(0, fl.life / fl.maxLife);
        const expand = (1 - ratio) * 8;
        ctx.save();
        ctx.globalAlpha = ratio * 0.92;
        if (fl.isTetris) {
          const g = ctx.createLinearGradient(0, 0, cv.width, 0);
          g.addColorStop(0, '#facc15');
          g.addColorStop(0.5, '#ffffff');
          g.addColorStop(1, '#38bdf8');
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = '#ffffff';
        }
        ctx.fillRect(0, fl.row * cell - expand / 2, cv.width, cell + expand);
        ctx.restore();
      }

      // Partículas de bloques destruidos
      for (let i = 0; i < fxParticles.length; i++) {
        const pt = fxParticles[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        ctx.restore();
      }

      // Textos flotantes arcade (sin emoticonos)
      for (let i = 0; i < floatingTexts.length; i++) {
        const ft = floatingTexts[i];
        const ratio = Math.max(0, ft.life / ft.maxLife);
        const scale = ratio > 0.78 ? 1.2 : 1.0;
        ctx.save();
        ctx.globalAlpha = Math.min(1, ratio * 1.5);
        ctx.translate(cv.width / 2, ft.y - (1 - ratio) * 24);
        ctx.scale(scale, scale);
        ctx.font = `900 ${ft.size}px Tahoma, Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#020617';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    }

    function triggerGameOver(wonByOpponentTopOut) {
      if (gameOver) return;
      gameOver = true;
      stopMusic();
      stopBot();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      const isNewBest = !isLive && saveBestScore(score);
      if (isLive && !wonByOpponentTopOut) {
        sendLive({ type: 'tetris_finish', score: score, lines: lines });
      }
      if (isLive && typeof window.reportTournamentMatchResult === 'function') {
        const myRole = isChimpi ? 'chimpi' : 'pinchi';
        const oppRole = isChimpi ? 'pinchi' : 'chimpi';
        window.reportTournamentMatchResult(wonByOpponentTopOut ? myRole : oppRole);
      }

      if (wonByOpponentTopOut) {
        playSeq([[523.25, 0.09], [659.25, 0.09], [783.99, 0.09], [1046.5, 0.25]], 'triangle', 0.10);
      } else {
        playSeq([[392, 0.12], [329.63, 0.12], [261.63, 0.28]], 'triangle', 0.09);
      }

      const box = document.getElementById('ttResultBox');
      if (box) {
        let heading = '💥 ¡Fin de la partida!';
        if (isDuel) {
          heading = wonByOpponentTopOut
            ? `🏆 ¡GANA ${myName.toUpperCase()} ${mySymbol}!`
            : `💥 ${rivalName} ${rivalSymbol} ha ganado el duelo`;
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
      const dtSec = dt / 1000;
      lastTime = now;

      if (shakeAmt > 0.1) {
        shakeAmt *= 0.82;
      } else {
        shakeAmt = 0;
      }
      for (let i = clearFlashes.length - 1; i >= 0; i--) {
        clearFlashes[i].life -= dtSec;
        if (clearFlashes[i].life <= 0) clearFlashes.splice(i, 1);
      }
      for (let i = dropTrails.length - 1; i >= 0; i--) {
        dropTrails[i].life -= dtSec;
        if (dropTrails[i].life <= 0) dropTrails.splice(i, 1);
      }
      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const pt = fxParticles[i];
        pt.life -= dtSec;
        if (pt.life <= 0) {
          fxParticles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dtSec;
        pt.y += pt.vy * dtSec;
        pt.vy += 290 * dtSec;
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        floatingTexts[i].life -= dtSec;
        if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
      }

      const tierNow = getPrestigeTier();
      const targetStars = tierNow > 0 ? Math.min(36, 10 + tierNow * 8) : 0;
      if (ambientStars.length < targetStars) {
        ambientStars.push({
          x: Math.random() * 210,
          y: Math.random() * 420,
          vy: 14 + Math.random() * (18 + tierNow * 8),
          size: Math.random() > 0.65 ? 2.5 : 1.5,
          alpha: 0.28 + Math.random() * 0.4
        });
      }
      for (let i = ambientStars.length - 1; i >= 0; i--) {
        const st = ambientStars[i];
        st.y -= st.vy * dtSec;
        if (st.y < -4) {
          st.y = 424;
          st.x = Math.random() * 210;
        }
      }

      const prevAlertSec = `${Math.ceil(slowLeft)}_${Math.ceil(invertLeft)}_${Math.ceil(fogLeft)}_${Math.ceil(turboLeft)}`;
      if (slowLeft > 0) slowLeft = Math.max(0, slowLeft - dtSec);
      if (invertLeft > 0) {
        invertLeft = Math.max(0, invertLeft - dtSec);
        if (invertLeft === 0) updatePowerButtons();
      }
      if (fogLeft > 0) fogLeft = Math.max(0, fogLeft - dtSec);
      if (turboLeft > 0) turboLeft = Math.max(0, turboLeft - dtSec);
      const nextAlertSec = `${Math.ceil(slowLeft)}_${Math.ceil(invertLeft)}_${Math.ceil(fogLeft)}_${Math.ceil(turboLeft)}`;
      if (nextAlertSec !== prevAlertSec) updateGarbageAlert();

      let dropInterval = Math.max(95, Math.round(780 * Math.pow(0.89, level - 1)));
      if (slowLeft > 0) dropInterval *= 1.65;
      if (turboLeft > 0) dropInterval = Math.max(65, dropInterval * 0.45);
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
      defPower = null;
      atkPower = null;
      shieldActive = false;
      slowLeft = 0;
      invertLeft = 0;
      fogLeft = 0;
      turboLeft = 0;
      clearFlashes = [];
      fxParticles = [];
      dropTrails = [];
      floatingTexts = [];
      ambientStars = [];
      shakeAmt = 0;
      gameOver = false;
      oppBoardStr = '';
      oppScore = 0;
      oppLines = 0;
      oppLevel = 1;
      oppFinished = false;
      oppFinalScore = 0;

      const box = document.getElementById('ttResultBox');
      if (box) box.innerHTML = '';
      updateGarbageAlert();
      updatePowerButtons();
      spawnPiece();
      syncStatsUI();
      applyLevelTheme();
      drawSideCanvases();
      drawBoard();
      musicStep = 0;
      stopMusic();
      stopBot();
      startMusicIfEnabled();
      startBot();
      rafId = requestAnimationFrame(loop);
    }

    // Handlers remotos P2P
    window._handleRemoteTetrisState = function (data) {
      if (!data) return;
      if (typeof data.board === 'string') oppBoardStr = data.board;
      if (typeof data.score === 'number') oppScore = data.score;
      if (typeof data.lines === 'number') oppLines = data.lines;
      if (typeof data.level === 'number') oppLevel = data.level;
      syncStatsUI();
      drawOppRadar();
    };

    window._handleRemoteTetrisGarbage = function (data) {
      if (!data || !data.lines || gameOver) return;
      if (shieldActive) {
        shieldActive = false;
        pushFloating('BLOQUEADO!', 190, '#4ade80', 17, 0.9);
        playSeq([[659.25, 0.06], [880, 0.1]], 'triangle', 0.09);
        updatePowerButtons();
        updateGarbageAlert();
        return;
      }
      pendingGarbage += Math.min(6, Math.max(1, data.lines));
      updateGarbageAlert();
      playSfx(130, 0.12, 'sawtooth', 0.08);
    };

    window._handleRemoteTetrisAttack = function (data) {
      if (!data || !data.kind || gameOver) return;
      if (shieldActive) {
        shieldActive = false;
        pushFloating('BLOQUEADO!', 190, '#4ade80', 17, 0.9);
        playSeq([[659.25, 0.06], [880, 0.1]], 'triangle', 0.09);
        updatePowerButtons();
        updateGarbageAlert();
        return;
      }
      const k = data.kind;
      if (k === 'bomb') {
        const cx = 1 + Math.floor(Math.random() * (COLS - 2));
        const cy = 9 + Math.floor(Math.random() * (ROWS - 10));
        for (let r = cy - 1; r <= cy + 1; r++) {
          for (let c = cx - 1; c <= cx + 1; c++) {
            if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
              if (board[r][c]) {
                const colObj = COLORS[board[r][c]] || COLORS.Z;
                fxParticles.push({
                  x: c * 21 + 10.5,
                  y: r * 21 + 10.5,
                  vx: (Math.random() - 0.5) * 180,
                  vy: -70 - Math.random() * 110,
                  size: 3,
                  color: colObj.fill,
                  life: 0.55,
                  maxLife: 0.55
                });
              }
              board[r][c] = null;
            }
          }
        }
        shakeAmt = Math.max(shakeAmt, 7);
        pushFloating('BOMBA!', cy * 21, '#fb7185', 20, 0.95);
        playSeq([[140, 0.1], [90, 0.2]], 'sawtooth', 0.1);
      } else if (k === 'invert') {
        invertLeft = 6.0;
        pushFloating('INVERTIDO!', 170, '#ef4444', 18, 0.95);
        playSeq([[440, 0.08], [311.13, 0.14]], 'sawtooth', 0.08);
      } else if (k === 'fog') {
        fogLeft = 5.0;
        pushFloating('NIEBLA!', 170, '#cbd5e1', 18, 0.95);
        playSeq([[261.63, 0.1], [196, 0.18]], 'triangle', 0.08);
      } else if (k === 'turbo') {
        turboLeft = 6.0;
        pushFloating('TURBO!', 170, '#fb923c', 19, 0.95);
        playSeq([[587.33, 0.06], [783.99, 0.06], [1046.5, 0.12]], 'square', 0.08);
      }
      updatePowerButtons();
      updateGarbageAlert();
      drawBoard();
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

    const ttWrap = content ? content.querySelector('.tt-wrap') : null;
    if (ttWrap) {
      ttWrap.addEventListener('pointerdown', () => {
        startMusicIfEnabled();
      }, { passive: true });
    }

    const musicBtn = document.getElementById('ttMusicBtn');
    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        musicEnabled = !musicEnabled;
        try { localStorage.setItem(MUSIC_KEY, musicEnabled ? '1' : '0'); } catch (e) {}
        musicBtn.textContent = musicEnabled ? '🔊 Música' : '🔇 Silencio';
        if (musicEnabled) {
          startMusicIfEnabled();
        } else {
          stopMusic();
        }
      });
    }

    const ghostBtn = document.getElementById('ttGhostBtn');
    if (ghostBtn) {
      ghostBtn.addEventListener('click', () => {
        ghostEnabled = !ghostEnabled;
        try { localStorage.setItem(GHOST_KEY, ghostEnabled ? '1' : '0'); } catch (e) {}
        ghostBtn.textContent = ghostEnabled ? '👻 Sombra' : '🚫 Sombra';
        drawBoard();
      });
    }

    function bindHoldButton(btnId, fn, repeatMs) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      let timer = null;
      const stopRep = () => {
        if (timer) { clearInterval(timer); timer = null; }
      };
      btn.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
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
    bindHoldButton('ttBtnRotate', rotatePiece, 0);

    const downBtn = document.getElementById('ttBtnDown');
    if (downBtn) {
      let downTimer = null;
      let lastDownTapAt = 0;
      const stopDown = () => {
        if (downTimer) { clearInterval(downTimer); downTimer = null; }
      };
      downBtn.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
      downBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const nowTap = Date.now();
        if (nowTap - lastDownTapAt < 280) {
          lastDownTapAt = 0;
          stopDown();
          hardDrop();
          drawBoard();
          return;
        }
        lastDownTapAt = nowTap;
        if (movePiece(0, 1)) { score += 1; syncStatsUI(); }
        drawBoard();
        stopDown();
        downTimer = setInterval(() => {
          if (movePiece(0, 1)) { score += 1; syncStatsUI(); }
          drawBoard();
        }, 70);
      });
      downBtn.addEventListener('pointerup', stopDown);
      downBtn.addEventListener('pointercancel', stopDown);
      downBtn.addEventListener('pointerleave', stopDown);
    }

    const holdBox = document.getElementById('ttHoldBox');
    if (holdBox) {
      holdBox.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
      holdBox.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        holdPiece();
        drawBoard();
      });
    }

    const defBtn = document.getElementById('ttDefBtn');
    if (defBtn) {
      defBtn.addEventListener('click', (e) => {
        e.preventDefault();
        useDefPower();
      });
    }

    const atkBtn = document.getElementById('ttAtkBtn');
    if (atkBtn) {
      atkBtn.addEventListener('click', (e) => {
        e.preventDefault();
        useAtkPower();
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

      boardCanvas.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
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

    const hubBtn = document.getElementById('ttHubBackBtn');
    if (hubBtn) {
      hubBtn.addEventListener('click', () => {
        if (typeof window.openGamesHub === 'function') window.openGamesHub();
      });
    }

    let lastKeyDownMs = 0;
    const onKeyDown = (e) => {
      if (stopped || gameOver) return;
      startMusicIfEnabled();
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowLeft') movePiece(-1, 0);
      else if (e.code === 'ArrowRight') movePiece(1, 0);
      else if (e.code === 'ArrowDown') {
        const now = Date.now();
        if (!e.repeat && (now - lastKeyDownMs) < 260) {
          lastKeyDownMs = 0;
          hardDrop();
        } else {
          if (!e.repeat) lastKeyDownMs = now;
          if (movePiece(0, 1)) { score += 1; syncStatsUI(); }
        }
      }
      else if (e.code === 'ArrowUp') rotatePiece();
      else if (e.code === 'Space') hardDrop();
      else if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') holdPiece();
      drawBoard();
    };
    window.addEventListener('keydown', onKeyDown);

    window._activeGameCleanup = function () {
      stopped = true;
      stopMusic();
      stopBot();
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      window.removeEventListener('keydown', onKeyDown);
      if (audioCtx) { try { audioCtx.close(); } catch (e) {} audioCtx = null; }
    };

    resetAndStart();
    if (modal) modal.style.display = 'flex';
    }

    if (isLive) {
      startTetrisMatch(false);
    } else {
      showModeSelector();
    }
  }

  window.openTetrisGame = openTetrisGame;
})();
