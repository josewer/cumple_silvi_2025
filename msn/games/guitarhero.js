// =============================================================================
// MSN GAMES - GUITAR HERO MSN (MOTOR MODULAR DE RITMO)
// -----------------------------------------------------------------------------
// - Lee charts modulares desde window.GH_CHARTS[chartId]
// - Sincronización en tiempo real con audio.currentTime (+ calibración offsetMs)
// - Soporta 3 (Fácil), 4 (Medio) y 5 (Difícil) carriles
// - Soporta notas simples, notas largas (sustain) y acordes dobles
// - Multitáctil real (pointer events) en móvil + teclado en escritorio
// - Modo Solitario total (sin CPU), con hooks limpios listos para futuro P2P
// =============================================================================
(function () {
  'use strict';

  const LANE_PALETTES = {
    3: [
      { main: '#22c55e', light: '#86efac', dark: '#15803d', glow: 'rgba(34,197,94,0.75)' },
      { main: '#eab308', light: '#fef08a', dark: '#a16207', glow: 'rgba(234,179,8,0.75)' },
      { main: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8', glow: 'rgba(59,130,246,0.75)' }
    ],
    4: [
      { main: '#22c55e', light: '#86efac', dark: '#15803d', glow: 'rgba(34,197,94,0.75)' },
      { main: '#ef4444', light: '#fca5a5', dark: '#b91c1c', glow: 'rgba(239,68,68,0.75)' },
      { main: '#eab308', light: '#fef08a', dark: '#a16207', glow: 'rgba(234,179,8,0.75)' },
      { main: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8', glow: 'rgba(59,130,246,0.75)' }
    ],
    5: [
      { main: '#22c55e', light: '#86efac', dark: '#15803d', glow: 'rgba(34,197,94,0.75)' },
      { main: '#ef4444', light: '#fca5a5', dark: '#b91c1c', glow: 'rgba(239,68,68,0.75)' },
      { main: '#eab308', light: '#fef08a', dark: '#a16207', glow: 'rgba(234,179,8,0.75)' },
      { main: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8', glow: 'rgba(59,130,246,0.75)' },
      { main: '#f97316', light: '#fdba74', dark: '#c2410c', glow: 'rgba(249,115,22,0.75)' }
    ]
  };

  function injectStyles() {
    if (document.getElementById('ghMsnStyles')) return;
    const style = document.createElement('style');
    style.id = 'ghMsnStyles';
    style.textContent = `
      .gh-wrap {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 8px;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        -webkit-tap-highlight-color: transparent;
      }
      .gh-menu-card {
        background: radial-gradient(circle at 50% 0%, #3b0764 0%, #1e1b4b 45%, #090d1a 100%);
        color: #f8fafc;
        border-radius: 14px;
        padding: 15px 13px;
        border: 2px solid rgba(236, 72, 153, 0.65);
        box-shadow: 0 0 26px rgba(168, 85, 247, 0.42), inset 0 0 24px rgba(236, 72, 153, 0.14);
        text-align: center;
      }
      .gh-song-title {
        font-size: 20px;
        font-weight: 900;
        color: #fef08a;
        margin: 0;
        letter-spacing: 0.4px;
        text-shadow: 0 0 12px rgba(250, 204, 21, 0.75), 0 2px 4px rgba(0, 0, 0, 0.9);
      }
      .gh-song-meta {
        font-size: 12px;
        color: #cbd5e1;
        margin: 3px 0 12px;
      }
      .gh-diff-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
        margin-bottom: 12px;
      }
      .gh-diff-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        border: 1.5px solid rgba(255, 255, 255, 0.18);
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.65);
        color: #f1f5f9;
        padding: 9px 12px;
        cursor: pointer;
        text-align: left;
        transition: transform 0.12s, border-color 0.15s, background 0.15s;
      }
      .gh-diff-btn:hover { transform: translateY(-1px); border-color: #38bdf8; }
      .gh-diff-btn.selected {
        border-color: #facc15;
        background: rgba(250, 204, 21, 0.16);
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.25);
      }
      .gh-diff-left b { font-size: 13.5px; display: block; }
      .gh-diff-left span { font-size: 11px; color: #cbd5e1; }
      .gh-diff-right { text-align: right; font-size: 11px; color: #fde047; font-weight: 800; }
      .gh-offset-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        padding: 6px 8px;
        margin-bottom: 12px;
        font-size: 11.5px;
        color: #e2e8f0;
      }
      .gh-offset-row button {
        width: 26px;
        height: 24px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(30, 41, 59, 0.9);
        color: #fff;
        font-weight: 900;
        cursor: pointer;
      }
      .gh-play-btn {
        position: relative;
        overflow: hidden;
        width: 100%;
        border: 2px solid #fef08a;
        border-radius: 11px;
        padding: 12px 16px;
        font-size: 15.5px;
        font-weight: 900;
        color: #1e1b4b;
        background: linear-gradient(90deg, #facc15 0%, #fb923c 50%, #f43f5e 100%);
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.55), 0 4px 12px rgba(0, 0, 0, 0.45);
        cursor: pointer;
        letter-spacing: 0.5px;
        text-transform: uppercase;
      }
      .gh-play-btn::after {
        content: "";
        position: absolute;
        top: 0;
        left: -60%;
        width: 45%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent);
        transform: skewX(-22deg);
        animation: ghShine 2.4s infinite;
      }
      @keyframes ghShine {
        0% { left: -60%; }
        45%, 100% { left: 130%; }
      }
      .gh-play-btn:active { transform: scale(0.97); }
      .gh-legend {
        margin-top: 8px;
        font-size: 10.5px;
        color: #94a3b8;
        line-height: 1.35;
      }
      .gh-hud {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        background: linear-gradient(90deg, #090d1a 0%, #2e1065 50%, #090d1a 100%);
        color: #fff;
        border-radius: 10px;
        padding: 6px 10px;
        border: 1.5px solid rgba(236, 72, 153, 0.55);
        box-shadow: 0 0 14px rgba(168, 85, 247, 0.3);
      }
      .gh-hud.overdrive {
        border-color: #facc15;
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.65);
      }
      .gh-hud.overdrive-2 {
        border-color: #fb7185;
        background: linear-gradient(90deg, #1e052b 0%, #581c87 50%, #1e052b 100%);
        box-shadow: 0 0 22px rgba(244, 63, 94, 0.75);
      }
      .gh-hud.overdrive-3 {
        border-color: #fef08a;
        background: linear-gradient(90deg, #3b0764 0%, #b45309 50%, #3b0764 100%);
        box-shadow: 0 0 26px rgba(250, 204, 21, 0.95), 0 0 12px rgba(236, 72, 153, 0.8);
      }
      .gh-hud.overdrive-4 {
        border-color: #ffffff;
        background: linear-gradient(90deg, #701a75 0%, #ca8a04 35%, #0e7490 65%, #701a75 100%);
        box-shadow: 0 0 30px rgba(254, 240, 138, 1), 0 0 18px rgba(56, 189, 248, 0.95), 0 0 10px rgba(236, 72, 153, 0.9);
      }
      .gh-hud.overdrive-5 {
        border-color: #fef08a;
        background: linear-gradient(90deg, #ec4899 0%, #facc15 25%, #38bdf8 50%, #a855f7 75%, #ec4899 100%);
        background-size: 200% 100%;
        animation: ghChaosHud 0.9s linear infinite;
        box-shadow: 0 0 36px rgba(255, 255, 255, 1), 0 0 26px rgba(236, 72, 153, 0.95), 0 0 22px rgba(56, 189, 248, 0.95);
      }
      @keyframes ghChaosHud {
        0% { background-position: 0% 50%; }
        100% { background-position: 200% 50%; }
      }
      .gh-mascots.legend span {
        filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.95));
      }
      .gh-mascots.rockgod span {
        filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.95)) drop-shadow(0 0 14px rgba(250, 204, 21, 0.95));
        animation: ghGodPulse 0.45s ease-in-out infinite alternate;
      }
      .gh-mascots.supreme span {
        filter: drop-shadow(0 0 12px #fff) drop-shadow(0 0 16px #ec4899) drop-shadow(0 0 16px #38bdf8);
        animation: ghSupremeChaos 0.22s ease-in-out infinite alternate;
      }
      .gh-opt-row {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
      }
      .gh-opt-btn {
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.45);
        color: #cbd5e1;
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
      }
      .gh-opt-btn.active {
        background: rgba(34, 197, 94, 0.22);
        border-color: #4ade80;
        color: #bbf7d0;
      }
      .gh-wrap.gh-optimized .gh-mascots span,
      .gh-wrap.gh-optimized .gh-mascots.legend span,
      .gh-wrap.gh-optimized .gh-mascots.rockgod span,
      .gh-wrap.gh-optimized .gh-mascots.supreme span {
        filter: none !important;
      }
      .gh-wrap.gh-optimized .gh-hud {
        box-shadow: none !important;
      }
      .gh-wrap.gh-optimized .gh-hud.chaos,
      .gh-wrap.gh-optimized .gh-mascots.rockgod span,
      .gh-wrap.gh-optimized .gh-mascots.supreme span {
        animation: none !important;
      }
      @keyframes ghGodPulse {
        0% { transform: scale(1) rotate(-6deg); }
        100% { transform: scale(1.18) rotate(6deg); }
      }
      @keyframes ghSupremeChaos {
        0% { transform: scale(1.05) rotate(-14deg) translateY(-1px); }
        100% { transform: scale(1.3) rotate(14deg) translateY(1px); }
      }
      .gh-hud-stat { display: flex; flex-direction: column; align-items: center; min-width: 58px; }
      .gh-hud-stat small { font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }
      .gh-hud-stat b { font-size: 15px; font-weight: 900; color: #fef08a; line-height: 1.1; }
      .gh-hud-mid { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; }
      .gh-rock-bar {
        width: 100%;
        max-width: 140px;
        height: 8px;
        background: #1e293b;
        border-radius: 999px;
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.2);
      }
      .gh-rock-fill {
        height: 100%;
        width: 55%;
        background: linear-gradient(90deg, #ef4444, #facc15, #22c55e);
        transition: width 0.12s;
      }
      .gh-mascots { font-size: 14px; display: flex; align-items: center; gap: 6px; }
      .gh-stage {
        position: relative;
        width: 100%;
        background: #050814;
        border-radius: 12px;
        overflow: hidden;
        border: 2px solid #475569;
        box-shadow: 0 0 22px rgba(88, 28, 135, 0.55), inset 0 0 24px rgba(88, 28, 135, 0.4);
      }
      .gh-canvas {
        display: block;
        width: 100%;
        height: 300px;
        touch-action: none;
      }
      .gh-pad-bar {
        display: grid;
        gap: 3px;
        padding: 6px 2px 10px;
        background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
        border-top: 2px solid #334155;
        touch-action: none;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
      }
      .gh-pad-btn {
        position: relative;
        height: 112px;
        border-radius: 12px;
        border: 2px solid rgba(255,255,255,0.45);
        border-bottom-width: 6px;
        color: #fff;
        font-weight: 900;
        font-size: 15px;
        text-shadow: 0 1px 3px rgba(0,0,0,0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        cursor: pointer;
        touch-action: none;
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
        box-shadow: inset 0 2px 4px rgba(255,255,255,0.35), 0 3px 8px rgba(0,0,0,0.55);
        transition: transform 0.05s, filter 0.05s, box-shadow 0.05s;
      }
      .gh-pad-btn span {
        pointer-events: none;
      }
      .gh-pad-btn.active {
        transform: translateY(2px) scale(0.95);
        border-bottom-width: 2px;
        filter: brightness(1.45);
        box-shadow: 0 0 20px rgba(255,255,255,0.85), inset 0 0 10px rgba(255,255,255,0.5);
      }
      .gh-top-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        color: #334155;
      }
      .gh-mini-btn {
        border: 1px solid #94a3b8;
        background: #f1f5f9;
        color: #0f172a;
        border-radius: 6px;
        padding: 3px 8px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .gh-progress-track {
        flex: 1;
        height: 6px;
        background: #cbd5e1;
        border-radius: 999px;
        overflow: hidden;
      }
      .gh-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #a855f7, #ec4899, #facc15);
      }
      .gh-result-rank {
        width: 68px;
        height: 68px;
        margin: 6px auto 10px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 36px;
        font-weight: 900;
        border: 3px solid #fef08a;
        background: radial-gradient(circle, #facc15 0%, #ea580c 100%);
        color: #1e1b4b;
        box-shadow: 0 0 20px rgba(250, 204, 21, 0.5);
      }
      .gh-stats-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        margin: 10px 0 12px;
      }
      .gh-stat-box {
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(255,255,255,0.14);
        border-radius: 8px;
        padding: 7px 4px;
      }
      .gh-stat-box small { font-size: 9.5px; color: #94a3b8; display: block; }
      .gh-stat-box b { font-size: 14px; color: #f8fafc; }
      .gh-btn-row { display: flex; gap: 8px; }
      .gh-btn-row button { flex: 1; }
      .gh-live-banner {
        display: inline-block;
        background: rgba(22, 163, 74, 0.22);
        border: 1px solid #4ade80;
        color: #bbf7d0;
        font-size: 11.5px;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        margin-bottom: 8px;
      }
      .gh-live-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(74, 222, 128, 0.45);
        border-radius: 8px;
        padding: 5px 10px;
        font-size: 12px;
        font-weight: 800;
        color: #f8fafc;
      }
      .gh-duel-players {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin: 10px 0 12px;
      }
      .gh-duel-card {
        background: rgba(15, 23, 42, 0.78);
        border: 1.5px solid rgba(148, 163, 184, 0.35);
        border-radius: 10px;
        padding: 8px 6px;
      }
      .gh-duel-card.winner {
        border-color: #facc15;
        background: rgba(250, 204, 21, 0.14);
        box-shadow: 0 0 14px rgba(250, 204, 21, 0.3);
      }
    `;
    document.head.appendChild(style);
  }

  function storageKeyBest(chartId, diffKey) {
    return `msn_gh_best_${chartId}_${diffKey}`;
  }

  function getBestRecord(chartId, diffKey) {
    try {
      const raw = localStorage.getItem(storageKeyBest(chartId, diffKey));
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveBestRecord(chartId, diffKey, rec) {
    try {
      const prev = getBestRecord(chartId, diffKey);
      if (!prev || rec.score > prev.score) {
        localStorage.setItem(storageKeyBest(chartId, diffKey), JSON.stringify(rec));
        return true;
      }
    } catch (e) {}
    return false;
  }

  function clearLegacySavedOffset() {
    try { localStorage.removeItem('msn_gh_offset_ms'); } catch (e) {}
  }

  function getSavedOptimized() {
    try { return localStorage.getItem('msn_gh_optimized') === '1'; } catch (e) { return false; }
  }

  function saveOptimized(val) {
    try { localStorage.setItem('msn_gh_optimized', val ? '1' : '0'); } catch (e) {}
  }

  function calcRank(accuracy) {
    if (accuracy >= 92) return 'S';
    if (accuracy >= 80) return 'A';
    if (accuracy >= 65) return 'B';
    return 'C';
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function countChords(notes) {
    const map = new Map();
    notes.forEach(n => map.set(n.t, (map.get(n.t) || 0) + 1));
    let c = 0;
    map.forEach(v => { if (v >= 2) c++; });
    return c;
  }

  function stopActiveSession() {
    if (typeof window._stopGuitarHeroSession === 'function') {
      window._stopGuitarHeroSession();
      window._stopGuitarHeroSession = null;
    }
  }

  function openGuitarHeroGame(forceSolo, chartId) {
    stopActiveSession();
    injectStyles();

    function getActiveLiveConn() {
      if (window.liveChimpi && window.liveChimpi.conn && window.liveChimpi.conn.open) return window.liveChimpi.conn;
      if (window._liveConnection && window._liveConnection.open) return window._liveConnection;
      return null;
    }

    const ghOpts = (chartId && typeof chartId === 'object') ? chartId : null;
    const isForceSolo = forceSolo === true;
    const initialChartId = ghOpts ? ghOpts.chartId : (typeof forceSolo === 'string' ? forceSolo : chartId);
    const isLive = !isForceSolo && !!getActiveLiveConn();
    const isChimpi = !!window._isChimpiMode;
    const mySymbol = isChimpi ? '🐷' : '🐧';
    const opponentSymbol = isChimpi ? '🐧' : '🐷';
    const myName = isChimpi ? 'Chimpi' : 'Pinchi';
    const opponentName = isChimpi ? 'Pinchi' : 'Chimpi';
    window._activeLiveGame = isLive ? 'Guitar Hero MSN' : null;

    function sendLiveMsg(payload) {
      const conn = isLive ? getActiveLiveConn() : null;
      if (conn) {
        try { conn.send(payload); } catch (e) {}
      }
    }

    const allCharts = window.GH_CHARTS ? Object.values(window.GH_CHARTS) : [];
    let activeChartId = (initialChartId && window.GH_CHARTS && window.GH_CHARTS[initialChartId])
      ? initialChartId
      : (allCharts[0] ? allCharts[0].id : 'complicated');

    if (typeof closeGameModal === 'function') closeGameModal(true);

    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');

    if (title) title.textContent = '🎸 Guitar Hero MSN';

    if (modal) {
      const win = modal.querySelector('.game-window');
      if (win) {
        win.style.maxWidth = '460px';
        win.style.width = '99vw';
        win.style.maxHeight = '96vh';
      }
    }
    if (content) {
      content.style.padding = '6px 4px';
      content.style.overflowY = 'auto';
      content.style.maxHeight = '96vh';
    }

    if (allCharts.length === 0) {
      if (content) {
        content.innerHTML = '<div style="padding:20px;text-align:center;color:#b91c1c;">No se ha encontrado ningún chart de canción.</div>';
      }
      if (modal) modal.style.display = 'flex';
      return;
    }

    clearLegacySavedOffset();
    let selectedDiff = (ghOpts && ghOpts.diffKey) ? ghOpts.diffKey : 'easy';
    let offsetMs = 0;
    let optimizedMode = getSavedOptimized();
    let customDurationSec = (ghOpts && typeof ghOpts.durationSec === 'number') ? ghOpts.durationSec : 0; // 0 = Completa

    // Limpiar sesión al cerrar el modal desde la X
    const closeBtn = document.getElementById('closeGameBtn');
    const onModalClose = () => stopActiveSession();
    if (closeBtn) closeBtn.addEventListener('click', onModalClose, { once: true });

    function getActiveChart() {
      return (window.GH_CHARTS && window.GH_CHARTS[activeChartId]) || allCharts[0];
    }

    function renderMenu() {
      stopActiveSession();
      const chart = getActiveChart();
      const diffs = ['easy', 'medium', 'hard'];

      // Agrupar canciones por grupo / banda (chart.artist)
      const artists = [];
      allCharts.forEach(c => {
        if (artists.indexOf(c.artist) === -1) artists.push(c.artist);
      });
      const bandCharts = allCharts.filter(c => c.artist === chart.artist);

      const bandSelectorHtml = `
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px;">
          <select id="ghBandSelect" style="width:100%;padding:7px 10px;border-radius:8px;border:1.5px solid rgba(56,189,248,0.65);background:rgba(15,23,42,0.92);color:#bae6fd;font-size:13px;font-weight:800;outline:none;cursor:pointer;">
            ${artists.map(a => {
              const cnt = allCharts.filter(c => c.artist === a).length;
              return `<option value="${a}" ${a === chart.artist ? 'selected' : ''}>🎸 Grupo: ${a}${cnt > 1 ? ` (${cnt})` : ''}</option>`;
            }).join('')}
          </select>
          ${bandCharts.length > 1 ? `
            <select id="ghSongSelect" style="width:100%;padding:7px 10px;border-radius:8px;border:1.5px solid rgba(250,204,21,0.55);background:rgba(15,23,42,0.92);color:#fef08a;font-size:13px;font-weight:800;outline:none;cursor:pointer;">
              ${bandCharts.map(c => `<option value="${c.id}" ${c.id === chart.id ? 'selected' : ''}>🎵 ${c.title} (${formatTime(c.duration)})</option>`).join('')}
            </select>
          ` : ''}
        </div>
      `;

      const diffHtml = diffs.map(dk => {
        const d = chart.difficulties[dk];
        const best = getBestRecord(chart.id, dk);
        const longs = d.notes.filter(n => n.dur && n.dur > 0).length;
        const chords = countChords(d.notes);
        return `
          <button type="button" class="gh-diff-btn ${dk === selectedDiff ? 'selected' : ''}" data-diff="${dk}">
            <div class="gh-diff-left">
              <b>${d.label} · ${d.lanes} carriles</b>
              <span>${d.notes.length} notas · ${longs} largas · ${chords} acordes</span>
            </div>
            <div class="gh-diff-right">
              ${best ? `🏆 ${best.score}<br><span style="color:#a5b4fc;font-size:10px;">Rango ${best.rank}</span>` : 'Sin récord'}
            </div>
          </button>
        `;
      }).join('');

      if (content) {
        content.innerHTML = `
          <div class="gh-wrap">
            <div class="gh-menu-card">
              <div style="font-size:28px;margin-bottom:4px;">🐧🎸🐷</div>
              ${isLive ? `<div class="gh-live-banner">🟢 Duelo Online 1v1 vs ${opponentName} ${opponentSymbol}</div>` : ''}
              ${bandSelectorHtml}
              <h3 class="gh-song-title">${chart.title}</h3>
              <div class="gh-song-meta">${chart.artist} · ${formatTime(chart.duration)} · ${chart.bpm} BPM</div>
              <div class="gh-diff-list">${diffHtml}</div>
              <div class="gh-offset-row">
                <span>⏱️ Calibración audio:</span>
                <button type="button" id="ghOffsetMinus">−</button>
                <b id="ghOffsetVal" title="Pulsa para restablecer a 0 ms" style="min-width:54px;color:#fde047;cursor:pointer;">${offsetMs >= 0 ? '+' : ''}${offsetMs} ms</b>
                <button type="button" id="ghOffsetPlus">+</button>
              </div>
              <div class="gh-offset-row">
                <span>⏳ Duración:</span>
                <button type="button" id="ghDurMinus">−</button>
                <b id="ghDurVal" style="min-width:68px;color:#38bdf8;">${(customDurationSec > 0 && customDurationSec < chart.duration) ? formatTime(customDurationSec) : 'Completa'}</b>
                <button type="button" id="ghDurPlus">+</button>
              </div>
              <div class="gh-opt-row">
                <button type="button" id="ghOptBtn" class="gh-opt-btn${optimizedMode ? ' active' : ''}">⚡ Optimizado: ${optimizedMode ? 'ON' : 'OFF'}</button>
              </div>
              <button type="button" id="ghStartBtn" class="gh-play-btn">${isLive ? '🎸 ¡LANZAR DUELO!' : '🎸 ¡A TOCAR!'}</button>
              <div class="gh-legend">
                Móvil: toca los botones de abajo (multitáctil para acordes).<br>
                PC: <b>Fácil</b> A/S/D · <b>Medio</b> A/S/D · <b>Difícil</b> D/F/J/K
              </div>
            </div>
          </div>
        `;

        const bandSel = document.getElementById('ghBandSelect');
        if (bandSel) {
          bandSel.addEventListener('change', () => {
            const firstOfBand = allCharts.find(c => c.artist === bandSel.value);
            if (firstOfBand) {
              activeChartId = firstOfBand.id;
              if (customDurationSec >= firstOfBand.duration) customDurationSec = 0;
            }
            renderMenu();
          });
        }

        const songSel = document.getElementById('ghSongSelect');
        if (songSel) {
          songSel.addEventListener('change', () => {
            activeChartId = songSel.value;
            const nextCh = getActiveChart();
            if (nextCh && customDurationSec >= nextCh.duration) customDurationSec = 0;
            renderMenu();
          });
        }

        content.querySelectorAll('.gh-diff-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedDiff = btn.getAttribute('data-diff') || 'medium';
            content.querySelectorAll('.gh-diff-btn').forEach(b => b.classList.toggle('selected', b === btn));
          });
        });

        const offVal = document.getElementById('ghOffsetVal');
        const renderOffVal = () => {
          if (offVal) offVal.textContent = `${offsetMs >= 0 ? '+' : ''}${offsetMs} ms`;
        };
        const updateOff = delta => {
          const next = offsetMs + delta;
          if ((offsetMs < 0 && next > 0) || (offsetMs > 0 && next < 0)) {
            offsetMs = 0;
          } else {
            offsetMs = Math.max(-200, Math.min(200, next));
          }
          renderOffVal();
        };
        const mBtn = document.getElementById('ghOffsetMinus');
        const pBtn = document.getElementById('ghOffsetPlus');
        if (mBtn) mBtn.addEventListener('click', () => updateOff(-15));
        if (pBtn) pBtn.addEventListener('click', () => updateOff(15));
        if (offVal) offVal.addEventListener('click', () => { offsetMs = 0; renderOffVal(); });

        const durValEl = document.getElementById('ghDurVal');
        const maxCustomDur = Math.floor(Math.max(0, (chart.duration || 60) - 1) / 30) * 30;
        if (customDurationSec >= (chart.duration || 60)) customDurationSec = 0;
        const stepDur = dir => {
          if (maxCustomDur < 30) {
            customDurationSec = 0;
          } else if (dir > 0) {
            customDurationSec = customDurationSec === 0 ? 30 : (customDurationSec + 30 > maxCustomDur ? 0 : customDurationSec + 30);
          } else {
            customDurationSec = customDurationSec === 0 ? maxCustomDur : (customDurationSec - 30 < 30 ? 0 : customDurationSec - 30);
          }
          if (durValEl) durValEl.textContent = customDurationSec > 0 ? formatTime(customDurationSec) : 'Completa';
        };
        const durMinus = document.getElementById('ghDurMinus');
        const durPlus = document.getElementById('ghDurPlus');
        if (durMinus) durMinus.addEventListener('click', () => stepDur(-1));
        if (durPlus) durPlus.addEventListener('click', () => stepDur(1));

        const optBtn = document.getElementById('ghOptBtn');
        if (optBtn) {
          optBtn.addEventListener('click', () => {
            optimizedMode = !optimizedMode;
            saveOptimized(optimizedMode);
            optBtn.classList.toggle('active', optimizedMode);
            optBtn.textContent = `⚡ Optimizado: ${optimizedMode ? 'ON' : 'OFF'}`;
          });
        }

        const startBtn = document.getElementById('ghStartBtn');
        if (startBtn) {
          startBtn.addEventListener('click', () => {
            if (isLive) {
              sendLiveMsg({ type: 'gh_start', chartId: chart.id, diffKey: selectedDiff, durationSec: customDurationSec });
            }
            startSong(selectedDiff);
          });
        }
      }

      if (modal) modal.style.display = 'flex';
    }

    let remoteState = { score: 0, combo: 0, tier: 0 };
    let remoteFinal = null;
    let localFinal = null;

    function updateLiveDuelBar(localScore) {
      const bar = document.getElementById('ghLiveDuelBar');
      if (!bar || !isLive) return;
      const myLead = localScore > remoteState.score;
      const oppLead = remoteState.score > localScore;
      bar.innerHTML = `
        <span style="color:${myLead ? '#fde047' : '#e2e8f0'};">${mySymbol} ${myName}: <b>${localScore.toLocaleString()}</b></span>
        <span style="color:#94a3b8;font-size:10.5px;">VS</span>
        <span style="color:${oppLead ? '#fde047' : '#e2e8f0'};">${opponentSymbol} ${opponentName}: <b>${remoteState.score.toLocaleString()}</b></span>
      `;
    }

    function renderLiveDuelResult(chart, diff, lanes) {
      if (!content || !localFinal) return;
      const myPts = localFinal.score;
      const oppPts = remoteFinal ? remoteFinal.score : null;
      let statusBanner = `<div style="margin:6px 0;font-size:12.5px;color:#fde047;font-weight:800;">⏳ Esperando resultado final de ${opponentName} ${opponentSymbol}...</div>`;
      let myWin = false;
      let oppWin = false;
      if (oppPts !== null) {
        if (myPts > oppPts) {
          myWin = true;
          statusBanner = `<div style="margin:6px 0;font-size:15px;color:#4ade80;font-weight:900;">🏆 ¡GANA ${myName.toUpperCase()} ${mySymbol}!</div>`;
        } else if (oppPts > myPts) {
          oppWin = true;
          statusBanner = `<div style="margin:6px 0;font-size:15px;color:#fb7185;font-weight:900;">🏆 ¡GANA ${opponentName.toUpperCase()} ${opponentSymbol}!</div>`;
        } else {
          statusBanner = `<div style="margin:6px 0;font-size:15px;color:#fde047;font-weight:900;">🤝 ¡EMPATE ÉPICO!</div>`;
        }
        if (typeof window.reportTournamentMatchResult === 'function') {
          const myRole = isChimpi ? 'chimpi' : 'pinchi';
          const oppRole = isChimpi ? 'pinchi' : 'chimpi';
          window.reportTournamentMatchResult(myPts > oppPts ? myRole : (oppPts > myPts ? oppRole : 'draw'));
        }
      }
      content.innerHTML = `
        <div class="gh-wrap">
          <div class="gh-menu-card">
            <div style="font-size:12px;color:#cbd5e1;font-weight:700;">🟢 Duelo 1v1 · ${chart.title} · ${diff.label} (${lanes} carriles)</div>
            ${statusBanner}
            <div class="gh-duel-players">
              <div class="gh-duel-card ${myWin ? 'winner' : ''}">
                <div style="font-size:13px;font-weight:800;">${mySymbol} ${myName}</div>
                <div style="font-size:20px;font-weight:900;color:#fef08a;margin:4px 0;">${localFinal.score.toLocaleString()}</div>
                <div style="font-size:11px;color:#cbd5e1;">Rango ${localFinal.rank} · ${localFinal.accuracy}% · Combo ${localFinal.maxCombo}</div>
              </div>
              <div class="gh-duel-card ${oppWin ? 'winner' : ''}">
                <div style="font-size:13px;font-weight:800;">${opponentSymbol} ${opponentName}</div>
                <div style="font-size:20px;font-weight:900;color:#fef08a;margin:4px 0;">${remoteFinal ? remoteFinal.score.toLocaleString() : '...'}</div>
                <div style="font-size:11px;color:#cbd5e1;">${remoteFinal ? `Rango ${remoteFinal.rank} · ${remoteFinal.accuracy}% · Combo ${remoteFinal.maxCombo}` : 'Tocando...'}</div>
              </div>
            </div>
            <div class="gh-btn-row">
              <button type="button" id="ghRetryBtn" class="gh-play-btn">🔁 Revancha</button>
              <button type="button" id="ghMenuBtn" class="gh-mini-btn" style="font-size:13px;padding:10px;">📋 Menú</button>
            </div>
          </div>
        </div>
      `;
      const rBtn = document.getElementById('ghRetryBtn');
      const mBtn = document.getElementById('ghMenuBtn');
      if (rBtn) rBtn.addEventListener('click', () => {
        const dKey = Object.keys(chart.difficulties).find(k => chart.difficulties[k] === diff) || 'easy';
        sendLiveMsg({ type: 'gh_start', chartId: chart.id, diffKey: dKey, durationSec: customDurationSec });
        startSong(dKey);
      });
      if (mBtn) mBtn.addEventListener('click', () => renderMenu());
    }

    window._handleRemoteGuitarHeroStart = function (data) {
      if (!data) return;
      if (data.chartId && window.GH_CHARTS && window.GH_CHARTS[data.chartId]) {
        activeChartId = data.chartId;
      }
      if (data.diffKey) selectedDiff = data.diffKey;
      if (typeof data.durationSec === 'number') customDurationSec = data.durationSec;
      startSong(selectedDiff);
    };

    window._handleRemoteGuitarHeroScore = function (data) {
      if (!data) return;
      remoteState = {
        score: data.score || 0,
        combo: data.combo || 0,
        tier: data.tier || 0
      };
      updateLiveDuelBar(window._ghCurrentLocalScore || 0);
    };

    window._handleRemoteGuitarHeroFinish = function (data) {
      if (!data) return;
      remoteFinal = data;
      if (localFinal) {
        const ch = getActiveChart();
        const df = ch.difficulties[selectedDiff];
        renderLiveDuelResult(ch, df, df.lanes);
      }
    };

    function startSong(diffKey) {
      stopActiveSession();
      selectedDiff = diffKey;
      remoteState = { score: 0, combo: 0, tier: 0 };
      remoteFinal = null;
      localFinal = null;
      window._ghCurrentLocalScore = 0;
      const chart = getActiveChart();
      const diff = chart.difficulties[diffKey];
      const lanes = diff.lanes;
      const palette = LANE_PALETTES[lanes] || LANE_PALETTES[4];
      const scrollTime = diff.scrollTime;
      const hitPerfect = diff.hitPerfect;
      const hitGreat = diff.hitGreat;
      const totalOffsetSec = (chart.offsetMs || 0) / 1000 + offsetMs / 1000;

      const effectiveDuration = (customDurationSec > 0 && customDurationSec < (chart.duration || 60))
        ? customDurationSec
        : (chart.duration || 60);

      // Clonar notas con estado runtime (filtradas si hay duración personalizada)
      const notes = diff.notes
        .filter(n => n.t <= effectiveDuration)
        .map((n, idx) => ({
          id: idx,
          t: n.t,
          lane: n.lane,
          dur: n.dur || 0,
          state: 'pending', // 'pending' | 'holding' | 'hit' | 'missed'
          holdScoreAccum: 0
        }));

      // Detectar acordes (mismo timestamp) para dibujar barra de unión visual
      const chordCounts = new Map();
      notes.forEach(n => chordCounts.set(n.t, (chordCounts.get(n.t) || 0) + 1));

      const firstNoteT = notes.length > 0 ? notes[0].t : 0;
      const introSkipTarget = Math.max(0, firstNoteT - 3.0);
      const hasLongIntro = firstNoteT > 5.0 && introSkipTarget < (effectiveDuration - 5);

      if (content) {
        const padsHtml = palette.map((col, i) => `
          <button type="button" class="gh-pad-btn" data-lane="${i}"
            style="background:linear-gradient(180deg, ${col.main}, ${col.dark});border-color:${col.light};">
            <span>${diff.keyLabels[i] || (i + 1)}</span>
          </button>
        `).join('');

        content.innerHTML = `
          <div class="gh-wrap${optimizedMode ? ' gh-optimized' : ''}">
            <div class="gh-top-actions">
              <button type="button" id="ghBackBtn" class="gh-mini-btn">← Salir</button>
              ${(!isLive && hasLongIntro) ? '<button type="button" id="ghSkipIntroBtn" class="gh-mini-btn">⏭️ Saltar intro</button>' : ''}
              <div class="gh-progress-track"><div id="ghProgressFill" class="gh-progress-fill"></div></div>
              <span id="ghTimeText" style="font-weight:700;min-width:34px;text-align:right;">0:00</span>
            </div>
            ${isLive ? `<div id="ghLiveDuelBar" class="gh-live-bar"><span>${mySymbol} ${myName}: <b>0</b></span><span style="color:#94a3b8;font-size:10.5px;">VS</span><span>${opponentSymbol} ${opponentName}: <b>0</b></span></div>` : ''}
            <div class="gh-hud">
              <div class="gh-hud-stat">
                <small>Puntos</small>
                <b id="ghScoreText">0</b>
              </div>
              <div class="gh-hud-mid">
                <div class="gh-mascots">
                  <span id="ghPinchi">🐧</span>
                  <span id="ghMultText" style="font-size:13px;font-weight:900;color:#38bdf8;">×1</span>
                  <span id="ghChimpi">🐷</span>
                </div>
                <div class="gh-rock-bar"><div id="ghRockFill" class="gh-rock-fill"></div></div>
              </div>
              <div class="gh-hud-stat">
                <small>Combo</small>
                <b id="ghComboText" style="color:#4ade80;">0</b>
              </div>
            </div>
            <div class="gh-stage" style="position:relative;">
              <canvas id="ghCanvas" class="gh-canvas" width="400" height="300"></canvas>
              <button type="button" id="ghAudioUnlockBtn" style="display:none;position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:25;background:linear-gradient(90deg,#f59e0b,#eab308);color:#1f1300;border:2px solid #fef08a;border-radius:999px;padding:7px 14px;font-size:12px;font-weight:900;box-shadow:0 4px 14px rgba(0,0,0,0.55);cursor:pointer;">🔊 Toca aquí para activar la música</button>
              <div id="ghPadBar" class="gh-pad-bar" style="grid-template-columns:repeat(${lanes}, 1fr);">
                ${padsHtml}
              </div>
            </div>
          </div>
        `;
      }

      const canvas = document.getElementById('ghCanvas');
      const ctx = canvas ? canvas.getContext('2d') : null;
      const scoreEl = document.getElementById('ghScoreText');
      const comboEl = document.getElementById('ghComboText');
      const multEl = document.getElementById('ghMultText');
      const rockEl = document.getElementById('ghRockFill');
      const progEl = document.getElementById('ghProgressFill');
      const timeEl = document.getElementById('ghTimeText');
      const pinchiEl = document.getElementById('ghPinchi');
      const chimpiEl = document.getElementById('ghChimpi');
      const padBar = document.getElementById('ghPadBar');
      const backBtn = document.getElementById('ghBackBtn');
      const skipIntroBtn = document.getElementById('ghSkipIntroBtn');

      const audio = new Audio(chart.audio);
      audio.preload = 'auto';
      const unlockBtn = document.getElementById('ghAudioUnlockBtn');
      window._activeGameCleanup = stopActiveSession;

      let fallbackClockStartMs = null;
      let fallbackClockOffsetSec = 0;
      let audioNeedsUnlock = false;

      function getPlayTime() {
        if (!audio.paused && !audioNeedsUnlock && audio.currentTime > 0) {
          return audio.currentTime;
        }
        if (songStarted && fallbackClockStartMs !== null) {
          return fallbackClockOffsetSec + (performance.now() - fallbackClockStartMs) / 1000;
        }
        return audio.currentTime || 0;
      }

      function tryStartAudio(seekSec) {
        const targetSec = typeof seekSec === 'number' ? seekSec : 0;
        fallbackClockOffsetSec = targetSec;
        fallbackClockStartMs = performance.now();
        if (targetSec > 0) {
          if (audio.readyState >= 1) {
            try { audio.currentTime = targetSec; } catch (e) {}
          } else {
            audio.addEventListener('loadedmetadata', () => {
              if (!stopped && !ended) {
                try { audio.currentTime = getPlayTime(); } catch (e) {}
              }
            }, { once: true });
          }
        }
        try {
          const p = audio.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audioNeedsUnlock = false;
              if (unlockBtn) unlockBtn.style.display = 'none';
            }).catch(() => {
              audioNeedsUnlock = true;
              if (unlockBtn) unlockBtn.style.display = 'inline-block';
            });
          }
        } catch (e) {
          audioNeedsUnlock = true;
          if (unlockBtn) unlockBtn.style.display = 'inline-block';
        }
      }

      function unlockAudioFromGesture() {
        if (!audioNeedsUnlock && !audio.paused) return;
        const syncTime = songStarted ? getPlayTime() : 0;
        if (syncTime > 0 && audio.readyState >= 1) {
          try { audio.currentTime = syncTime; } catch (e) {}
        }
        try {
          const p = audio.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audioNeedsUnlock = false;
              if (unlockBtn) unlockBtn.style.display = 'none';
            }).catch(() => {});
          }
        } catch (e) {}
      }

      if (unlockBtn) {
        unlockBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          unlockAudioFromGesture();
        });
      }

      audio.addEventListener('playing', () => {
        if (!songStarted || stopped || ended || fallbackClockStartMs === null) return;
        const expected = fallbackClockOffsetSec + (performance.now() - fallbackClockStartMs) / 1000;
        if (Math.abs((audio.currentTime || 0) - expected) > 0.6) {
          try { audio.currentTime = expected; } catch (e) {}
        }
      });

      let rafId = null;
      let stopped = false;
      let ended = false;
      let score = 0;
      let combo = 0;
      let maxCombo = 0;
      let rock = 55;
      let perfectCount = 0;
      let greatCount = 0;
      let goodCount = 0;
      let missCount = 0;
      let lastFrameTime = 0;

      // Estado de pulsación por carril
      const laneDown = new Array(lanes).fill(false);
      const laneFlash = new Array(lanes).fill(0);
      const laneMissFlash = new Array(lanes).fill(0);
      const lanePointers = new Map(); // pointerId -> lane
      const particles = [];
      const popups = [];
      const shockwaves = [];
      const bgSparks = [];
      const speedLines = [];
      const eqBars = new Array(10).fill(0.15);
      let shakeAmt = 0;
      let stageFlash = 0;
      let mascotHitBoost = 0;
      let prevOverdriveTier = 0;
      const hudEl = document.querySelector('.gh-hud');
      const mascotsEl = document.querySelector('.gh-mascots');

      function getMultiplier() {
        if (combo >= 50) return 6;
        if (combo >= 40) return 5;
        if (combo >= 30) return 4;
        if (combo >= 20) return 3;
        if (combo >= 10) return 2;
        return 1;
      }

      function getOverdriveTier() {
        if (combo >= 50) return 5;
        if (combo >= 40) return 4;
        if (combo >= 30) return 3;
        if (combo >= 20) return 2;
        if (combo >= 10) return 1;
        return 0;
      }

      let lastSentScoreMs = 0;
      let lastSentTier = 0;

      function syncHud() {
        const mult = getMultiplier();
        const tier = getOverdriveTier();
        window._ghCurrentLocalScore = score;
        if (scoreEl) scoreEl.textContent = String(score);
        if (comboEl) comboEl.textContent = String(combo);
        if (multEl) {
          if (tier === 5) multEl.textContent = `☄️×${mult}`;
          else if (tier === 4) multEl.textContent = `🤘×${mult}`;
          else if (tier === 3) multEl.textContent = `👑×${mult}`;
          else if (tier === 2) multEl.textContent = `🔥×${mult}`;
          else if (tier === 1) multEl.textContent = `⚡×${mult}`;
          else multEl.textContent = `×${mult}`;

          multEl.style.color = tier >= 4 ? '#ffffff' : tier === 3 ? '#fef08a' : tier === 2 ? '#fb7185' : mult >= 3 ? '#facc15' : mult === 2 ? '#4ade80' : '#38bdf8';
          multEl.style.textShadow = tier === 5
            ? '0 0 14px #fff, 0 0 16px #ec4899, 0 0 16px #38bdf8'
            : tier === 4
              ? '0 0 14px rgba(56,189,248,0.95), 0 0 10px rgba(250,204,21,1)'
              : tier >= 1 ? '0 0 12px rgba(250,204,21,0.9)' : 'none';
        }
        if (hudEl) {
          hudEl.classList.toggle('overdrive', tier === 1);
          hudEl.classList.toggle('overdrive-2', tier === 2);
          hudEl.classList.toggle('overdrive-3', tier === 3);
          hudEl.classList.toggle('overdrive-4', tier === 4);
          hudEl.classList.toggle('overdrive-5', tier === 5);
        }
        if (mascotsEl) {
          mascotsEl.classList.toggle('legend', tier === 3);
          mascotsEl.classList.toggle('rockgod', tier === 4);
          mascotsEl.classList.toggle('supreme', tier === 5);
        }
        if (rockEl) rockEl.style.width = `${Math.max(0, Math.min(100, rock))}%`;
        if (isLive) {
          updateLiveDuelBar(score);
          const nowMs = Date.now();
          if (nowMs - lastSentScoreMs >= 350 || tier !== lastSentTier) {
            lastSentScoreMs = nowMs;
            lastSentTier = tier;
            sendLiveMsg({ type: 'gh_score', score, combo, tier });
          }
        }
        if (window._ghCallbacks && typeof window._ghCallbacks.onScore === 'function') {
          window._ghCallbacks.onScore({ score, combo, mult, rock, overdriveTier: tier });
        }
      }

      function spawnSparks(x, y, color, count) {
        if (optimizedMode) return;
        for (let i = 0; i < count; i++) {
          const ang = -Math.PI + Math.random() * Math.PI * 2;
          const spd = 65 + Math.random() * 145;
          particles.push({
            x, y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45,
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.6,
            r: 2.2 + Math.random() * 2.5,
            color
          });
        }
      }

      function showPopup(text, color, opts) {
        const life = (opts && opts.life) ? opts.life : 0.55;
        const yRatio = (opts && opts.yRatio) ? opts.yRatio : 0.58;
        const fontSize = (opts && opts.fontSize) ? opts.fontSize : 22;
        popups.push({ text, color, life, maxLife: life, yRatio, fontSize });
      }

      // Geometría en perspectiva del mástil
      function getGeom() {
        const w = canvas ? canvas.width : 400;
        const h = canvas ? canvas.height : 330;
        const topY = 18;
        const hitY = h - 42;
        const topW = w * 0.38;
        const botW = w * 0.96;
        return { w, h, topY, hitY, topW, botW };
      }

      function project(laneFloat, p) {
        const g = getGeom();
        const y = g.topY + (g.hitY - g.topY) * p;
        const rowW = g.topW + (g.botW - g.topW) * p;
        const left = (g.w - rowW) / 2;
        const x = left + (rowW / lanes) * laneFloat;
        const laneW = rowW / lanes;
        return { x, y, laneW };
      }

      function pressLane(lane) {
        if (stopped || ended || lane < 0 || lane >= lanes) return;
        if (songStarted && audioNeedsUnlock) unlockAudioFromGesture();
        laneDown[lane] = true;
        laneFlash[lane] = 1;
        const padBtn = padBar ? padBar.querySelector(`[data-lane="${lane}"]`) : null;
        if (padBtn) padBtn.classList.add('active');

        const songT = getPlayTime() - totalOffsetSec;
        // Buscar la nota pendiente más cercana en ese carril dentro de la ventana hitGreat
        let bestNote = null;
        let bestDiff = Infinity;
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];
          if (n.lane !== lane || n.state !== 'pending') continue;
          const d = Math.abs(n.t - songT);
          if (d <= hitGreat && d < bestDiff) {
            bestDiff = d;
            bestNote = n;
          }
        }

        if (bestNote) {
          const isPerfect = bestDiff <= hitPerfect;
          const isGreat = !isPerfect && bestDiff <= hitGreat * 0.72;
          combo++;
          if (combo > maxCombo) maxCombo = combo;
          const mult = getMultiplier();
          const pts = (isPerfect ? 100 : (isGreat ? 60 : 30)) * mult;
          score += pts;
          rock = Math.min(100, rock + (isPerfect ? 4 : (isGreat ? 2.5 : 1.5)));
          if (isPerfect) {
            perfectCount++;
            showPopup('¡PERFECTO!', '#fef08a');
          } else if (isGreat) {
            greatCount++;
            showPopup('¡GENIAL!', '#7dd3fc');
          } else {
            goodCount++;
            showPopup('¡BIEN!', '#4ade80');
          }

          if (bestNote.dur > 0) {
            bestNote.state = 'holding';
          } else {
            bestNote.state = 'hit';
          }

          const pt = project(lane + 0.5, 1);
          const tier = getOverdriveTier();
          spawnSparks(pt.x, pt.y, palette[lane].light, (isPerfect ? 18 : 10) + tier * 5);
          shockwaves.push({ x: pt.x, y: pt.y, color: tier >= 3 ? '#fef08a' : palette[lane].light, life: 0.34, maxLife: 0.34, r: 16 });
          for (let b = 0; b < eqBars.length; b++) {
            eqBars[b] = Math.min(1, Math.max(eqBars[b], 0.45 + Math.random() * 0.55));
          }
          if (tier > prevOverdriveTier) {
            prevOverdriveTier = tier;
            stageFlash = tier === 5 ? 1.2 : tier === 4 ? 0.9 : 0.55;
            shakeAmt = tier === 5 ? 11 : tier === 4 ? 8 : 6;
            const gNow = getGeom();
            shockwaves.push({ x: gNow.w / 2, y: gNow.hitY, color: tier >= 4 ? '#38bdf8' : '#fef08a', life: 0.55, maxLife: 0.55, r: 30 });
            if (tier === 5) {
              shockwaves.push({ x: gNow.w / 2, y: gNow.hitY, color: '#ec4899', life: 0.72, maxLife: 0.72, r: 22 });
              shockwaves.push({ x: gNow.w / 2, y: gNow.hitY, color: '#fef08a', life: 0.88, maxLife: 0.88, r: 12 });
              showPopup('☄️ ¡DIOS SUPREMO!', '#ffffff', { life: 1.8, yRatio: 0.24, fontSize: 25 });
            } else if (tier === 4) {
              shockwaves.push({ x: gNow.w / 2, y: gNow.hitY, color: '#fef08a', life: 0.72, maxLife: 0.72, r: 18 });
              showPopup('🤘 ¡DIOS DEL ROCK!', '#ffffff', { life: 1.6, yRatio: 0.24, fontSize: 24 });
            } else if (tier === 3) {
              showPopup('👑 ¡MODO LEYENDA!', '#fef08a', { life: 1.5, yRatio: 0.24, fontSize: 23 });
            } else if (tier === 2) {
              showPopup('🔥 ¡SÚPER SUBIDÓN!', '#fb7185', { life: 1.4, yRatio: 0.24, fontSize: 22 });
            } else if (tier === 1) {
              showPopup('⚡ ¡SUBIDÓN!', '#facc15', { life: 1.35, yRatio: 0.24, fontSize: 22 });
            }
          } else if (isPerfect && (tier >= 1 || (chordCounts.get(bestNote.t) || 0) >= 2)) {
            shakeAmt = Math.min(tier === 5 ? 9 : 6, shakeAmt + (tier === 5 ? 5.5 : tier >= 4 ? 4.5 : tier >= 2 ? 3.5 : 2.5));
            if (tier >= 3) stageFlash = Math.max(stageFlash, tier === 5 ? 0.6 : tier === 4 ? 0.42 : 0.28);
          }
          if (combo === 25 || combo === 75 || (combo >= 100 && combo % 50 === 0)) {
            const gNow = getGeom();
            spawnSparks(gNow.w / 2, gNow.hitY - 24, '#fef08a', 28);
            shockwaves.push({ x: gNow.w / 2, y: gNow.hitY, color: '#fef08a', life: 0.52, maxLife: 0.52, r: 24 });
            showPopup(`🌟 ¡RACHA x${combo}!`, '#fef08a');
            stageFlash = Math.max(stageFlash, 0.45);
          }
          mascotHitBoost = 1;
          syncHud();
        }
      }

      function releaseLane(lane) {
        if (lane < 0 || lane >= lanes) return;
        laneDown[lane] = false;
        const padBtn = padBar ? padBar.querySelector(`[data-lane="${lane}"]`) : null;
        if (padBtn) padBtn.classList.remove('active');
        // Finalizar notas largas que se estaban manteniendo en este carril
        notes.forEach(n => {
          if (n.lane === lane && n.state === 'holding') {
            n.state = 'hit';
          }
        });
      }

      // Controles táctiles/ratón multitáctiles
      function laneFromClientX(clientX) {
        if (!padBar) return -1;
        const rect = padBar.getBoundingClientRect();
        const rel = (clientX - rect.left) / rect.width;
        const lane = Math.floor(rel * lanes);
        return Math.max(0, Math.min(lanes - 1, lane));
      }

      function onPadPointerDown(ev) {
        ev.preventDefault();
        const lane = laneFromClientX(ev.clientX);
        if (lane >= 0) {
          lanePointers.set(ev.pointerId, lane);
          pressLane(lane);
        }
      }

      function onPadPointerUp(ev) {
        if (lanePointers.has(ev.pointerId)) {
          const lane = lanePointers.get(ev.pointerId);
          lanePointers.delete(ev.pointerId);
          // Solo soltar si no hay otro dedo en ese mismo carril
          let stillHeld = false;
          lanePointers.forEach(l => { if (l === lane) stillHeld = true; });
          if (!stillHeld) releaseLane(lane);
        }
      }

      function preventIosLongPress(ev) {
        ev.preventDefault();
      }

      if (padBar) {
        padBar.addEventListener('pointerdown', onPadPointerDown);
        padBar.addEventListener('touchstart', preventIosLongPress, { passive: false });
        padBar.addEventListener('touchmove', preventIosLongPress, { passive: false });
        padBar.addEventListener('contextmenu', preventIosLongPress);
        window.addEventListener('pointerup', onPadPointerUp);
        window.addEventListener('pointercancel', onPadPointerUp);
      }
      if (canvas) {
        canvas.addEventListener('touchstart', preventIosLongPress, { passive: false });
        canvas.addEventListener('touchmove', preventIosLongPress, { passive: false });
        canvas.addEventListener('contextmenu', preventIosLongPress);
      }

      // Controles de teclado
      function laneFromKey(key) {
        const k = key.toLowerCase();
        const idx1 = diff.keys.indexOf(k);
        if (idx1 !== -1) return idx1;
        const idx2 = diff.altKeys ? diff.altKeys.indexOf(k) : -1;
        return idx2;
      }

      function onKeyDown(ev) {
        if (ev.repeat) return;
        const lane = laneFromKey(ev.key);
        if (lane !== -1) {
          ev.preventDefault();
          pressLane(lane);
        }
      }

      function onKeyUp(ev) {
        const lane = laneFromKey(ev.key);
        if (lane !== -1) {
          ev.preventDefault();
          releaseLane(lane);
        }
      }

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      function cleanup() {
        stopped = true;
        if (rafId) cancelAnimationFrame(rafId);
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (e) {}
        if (padBar) {
          padBar.removeEventListener('pointerdown', onPadPointerDown);
          padBar.removeEventListener('touchstart', preventIosLongPress);
          padBar.removeEventListener('touchmove', preventIosLongPress);
          padBar.removeEventListener('contextmenu', preventIosLongPress);
        }
        if (canvas) {
          canvas.removeEventListener('touchstart', preventIosLongPress);
          canvas.removeEventListener('touchmove', preventIosLongPress);
          canvas.removeEventListener('contextmenu', preventIosLongPress);
        }
        window.removeEventListener('pointerup', onPadPointerUp);
        window.removeEventListener('pointercancel', onPadPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      }

      window._stopGuitarHeroSession = cleanup;
      if (backBtn) backBtn.addEventListener('click', () => renderMenu());

      function finishSong() {
        if (ended || stopped) return;
        ended = true;
        cleanup();

        const totalJudged = perfectCount + greatCount + goodCount + missCount;
        const accuracy = totalJudged > 0
          ? Math.round(((perfectCount + greatCount * 0.65 + goodCount * 0.4) / totalJudged) * 100)
          : 0;
        const rank = calcRank(accuracy);
        const isRecord = saveBestRecord(chart.id, diffKey, { score, accuracy, rank, maxCombo });
        localFinal = { score, accuracy, rank, maxCombo, perfectCount, greatCount, goodCount, missCount };

        if (window._ghCallbacks && typeof window._ghCallbacks.onFinish === 'function') {
          window._ghCallbacks.onFinish(localFinal);
        }

        if (isLive) {
          sendLiveMsg({ type: 'gh_finish', ...localFinal });
          renderLiveDuelResult(chart, diff, lanes);
          return;
        }

        if (content) {
          content.innerHTML = `
            <div class="gh-wrap">
              <div class="gh-menu-card">
                <div style="font-size:12px;color:#cbd5e1;font-weight:700;">${chart.title} · ${diff.label} (${lanes} carriles)</div>
                <div class="gh-result-rank">${rank}</div>
                <div style="font-size:24px;font-weight:900;color:#fef08a;">${score.toLocaleString()} pts</div>
                ${isRecord ? '<div style="margin-top:4px;font-size:12px;color:#4ade80;font-weight:800;">🏆 ¡NUEVO RÉCORD LOCAL!</div>' : ''}
                <div class="gh-stats-grid">
                  <div class="gh-stat-box"><small>Precisión</small><b>${accuracy}%</b></div>
                  <div class="gh-stat-box"><small>Combo máx</small><b>${maxCombo}</b></div>
                  <div class="gh-stat-box"><small>Notas</small><b>${notes.length}</b></div>
                  <div class="gh-stat-box"><small>Perfecto</small><b style="color:#fef08a;">${perfectCount}</b></div>
                  <div class="gh-stat-box"><small>Genial</small><b style="color:#7dd3fc;">${greatCount}</b></div>
                  <div class="gh-stat-box"><small>Bien</small><b style="color:#4ade80;">${goodCount}</b></div>
                  <div class="gh-stat-box" style="grid-column:1 / -1;"><small>Fallo</small><b style="color:#f87171;">${missCount}</b></div>
                </div>
                <div class="gh-btn-row">
                  <button type="button" id="ghRetryBtn" class="gh-play-btn">🔁 Reintentar</button>
                  <button type="button" id="ghMenuBtn" class="gh-mini-btn" style="font-size:13px;padding:10px;">📋 Dificultad</button>
                </div>
              </div>
            </div>
          `;
          const rBtn = document.getElementById('ghRetryBtn');
          const mBtn = document.getElementById('ghMenuBtn');
          if (rBtn) rBtn.addEventListener('click', () => startSong(diffKey));
          if (mBtn) mBtn.addEventListener('click', () => renderMenu());
        }
      }

      audio.addEventListener('ended', finishSong);

      let countdownLeft = 3.0;
      let songStarted = false;
      let cachedNeckGrad = null;
      let cachedNeckKey = '';

      if (skipIntroBtn) {
        skipIntroBtn.addEventListener('click', () => {
          if (stopped || ended) return;
          if (!songStarted) {
            songStarted = true;
            countdownLeft = 0;
            tryStartAudio(introSkipTarget);
            showPopup('¡LISTO!', '#fef08a', { life: 0.75, yRatio: 0.42, fontSize: 32 });
          } else if (getPlayTime() < introSkipTarget) {
            fallbackClockOffsetSec = introSkipTarget;
            fallbackClockStartMs = performance.now();
            try { audio.currentTime = introSkipTarget; } catch (e) {}
          }
          skipIntroBtn.style.display = 'none';
        });
      }

      function renderFrame(now) {
        if (stopped || ended || !ctx || !canvas) return;
        if (optimizedMode && lastFrameTime && (now - lastFrameTime) < 15.5) {
          rafId = requestAnimationFrame(renderFrame);
          return;
        }
        const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
        lastFrameTime = now;

        if (!songStarted) {
          countdownLeft -= dt;
          if (countdownLeft <= 0) {
            songStarted = true;
            countdownLeft = 0;
            const startSeek = (isLive && hasLongIntro) ? introSkipTarget : 0;
            tryStartAudio(startSeek);
            showPopup('¡LISTO!', '#fef08a', { life: 0.75, yRatio: 0.42, fontSize: 32 });
          }
        }

        const curPlayTime = songStarted ? getPlayTime() : 0;

        if (skipIntroBtn && skipIntroBtn.style.display !== 'none' && songStarted && curPlayTime >= introSkipTarget) {
          skipIntroBtn.style.display = 'none';
        }

        const songT = songStarted ? (curPlayTime - totalOffsetSec) : (-countdownLeft - totalOffsetSec);
        const dur = effectiveDuration;

        if (songStarted && curPlayTime >= effectiveDuration) {
          finishSong();
          return;
        }

        if (progEl) progEl.style.width = `${Math.min(100, (Math.max(0, curPlayTime) / dur) * 100)}%`;
        if (timeEl) timeEl.textContent = formatTime(curPlayTime);

        // Actualizar notas (misses y puntos de sustain)
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];
          if (n.state === 'pending' && songT - n.t > hitGreat) {
            n.state = 'missed';
            missCount++;
            combo = 0;
            prevOverdriveTier = 0;
            laneMissFlash[n.lane] = 1;
            rock = Math.max(0, rock - 6);
            showPopup('¡FALLO!', '#f87171');
            syncHud();
          } else if (n.state === 'holding') {
            if (laneDown[n.lane] && songT <= n.t + n.dur) {
              n.holdScoreAccum += dt * 120 * getMultiplier();
              if (!optimizedMode && Math.random() < dt * 28) {
                const hPt = project(n.lane + 0.5, 1);
                particles.push({
                  x: hPt.x + (Math.random() - 0.5) * 14,
                  y: hPt.y - 2,
                  vx: (Math.random() - 0.5) * 55,
                  vy: -75 - Math.random() * 85,
                  life: 0.22 + Math.random() * 0.16,
                  maxLife: 0.38,
                  r: 2 + Math.random() * 2,
                  color: Math.random() > 0.35 ? palette[n.lane].light : '#ffffff'
                });
              }
              if (n.holdScoreAccum >= 10) {
                const add = Math.floor(n.holdScoreAccum);
                score += add;
                n.holdScoreAccum -= add;
                rock = Math.min(100, rock + dt * 5);
                syncHud();
              }
            } else {
              n.state = 'hit';
            }
          }
        }

        // Dibujar escena con shake sutil en golpes fuertes
        const g = getGeom();
        const mult = getMultiplier();
        const tier = getOverdriveTier();
        const overdrive = tier >= 1;
        const beatPeriod = 60 / (chart.bpm || 77.75);
        const phaseSec = chart.phaseSec !== undefined ? chart.phaseSec : 0.21;
        let beatPhase = (((songT - phaseSec) % beatPeriod) + beatPeriod) % beatPeriod / beatPeriod;
        const chartBeats = Array.isArray(chart.beats) && chart.beats.length >= 2 ? chart.beats : null;
        if (chartBeats && songT >= chartBeats[0] && songT <= chartBeats[chartBeats.length - 1]) {
          let lo = 0, hi = chartBeats.length - 1;
          while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            if (chartBeats[mid] <= songT) lo = mid; else hi = mid;
          }
          beatPhase = (songT - chartBeats[lo]) / Math.max(0.05, chartBeats[hi] - chartBeats[lo]);
        }
        const beatPulse = Math.max(0, 1 - beatPhase * 2.2);

        if (mascotHitBoost > 0) mascotHitBoost = Math.max(0, mascotHitBoost - dt * 9);
        const mScale = 1 + beatPulse * (0.08 + tier * 0.025) + mascotHitBoost * 0.22;
        const mTilt = Math.sin(songT * Math.PI * 2 / beatPeriod) * (4 + tier * 1.5);
        if (pinchiEl) pinchiEl.style.transform = `scale(${mScale.toFixed(3)}) rotate(${(-mTilt).toFixed(1)}deg)`;
        if (chimpiEl) chimpiEl.style.transform = `scale(${mScale.toFixed(3)}) rotate(${mTilt.toFixed(1)}deg)`;

        ctx.save();
        if (shakeAmt > 0.1) {
          ctx.translate((Math.random() - 0.5) * shakeAmt * 2, (Math.random() - 0.5) * shakeAmt * 2);
          shakeAmt *= 0.84;
        } else {
          shakeAmt = 0;
        }

        if (optimizedMode) {
          ctx.fillStyle = tier === 5 ? '#1f0b38'
            : tier === 4 ? '#16092c'
            : tier === 3 ? '#26083b'
            : tier === 2 ? '#1e0a30'
            : tier === 1 ? '#140b29'
            : '#0a0f21';
        } else {
          const bgGrad = ctx.createLinearGradient(0, 0, 0, g.h);
          if (tier === 5) {
            const h1 = Math.floor((songT * 190) % 360);
            const h2 = (h1 + 120) % 360;
            const h3 = (h1 + 240) % 360;
            bgGrad.addColorStop(0, `hsl(${h1}, 90%, 24%)`);
            bgGrad.addColorStop(0.5, `hsl(${h2}, 92%, 22%)`);
            bgGrad.addColorStop(1, `hsl(${h3}, 88%, 14%)`);
          } else if (tier === 4) {
            const h1 = Math.floor((songT * 75) % 360);
            const h2 = (h1 + 55) % 360;
            bgGrad.addColorStop(0, `hsl(${h1}, 75%, 18%)`);
            bgGrad.addColorStop(0.5, `hsl(${h2}, 82%, 24%)`);
            bgGrad.addColorStop(1, '#0c041a');
          } else if (tier === 3) {
            bgGrad.addColorStop(0, '#2e0249');
            bgGrad.addColorStop(0.5, '#7e1249');
            bgGrad.addColorStop(1, '#110622');
          } else if (tier === 2) {
            bgGrad.addColorStop(0, '#220636');
            bgGrad.addColorStop(0.55, '#581c87');
            bgGrad.addColorStop(1, '#12081c');
          } else if (tier === 1) {
            bgGrad.addColorStop(0, '#1b0636');
            bgGrad.addColorStop(0.55, '#3b0764');
            bgGrad.addColorStop(1, '#090d1a');
          } else {
            bgGrad.addColorStop(0, '#050816');
            bgGrad.addColorStop(0.6, '#141132');
            bgGrad.addColorStop(1, '#090d1a');
          }
          ctx.fillStyle = bgGrad;
        }
        ctx.fillRect(0, 0, g.w, g.h);

        // Chispas ascendentes de escenario (en Dios Supremo: lluvia caótica)
        const maxBgSparks = optimizedMode ? 0 : (tier === 5 ? 85 : tier === 4 ? 52 : tier === 3 ? 34 : 18);
        if (tier >= 2 && bgSparks.length < maxBgSparks) {
          const spawnCount = tier === 5 ? 3 : 1;
          for (let sc = 0; sc < spawnCount && bgSparks.length < maxBgSparks; sc++) {
            bgSparks.push({
              x: Math.random() * g.w,
              y: g.h + 6,
              vy: 45 + Math.random() * 110 + tier * 32,
              r: 1.5 + Math.random() * (tier === 5 ? 3.5 : 2.5),
              color: tier === 5
                ? ['#fef08a', '#38bdf8', '#ec4899', '#4ade80', '#ffffff', '#fb923c'][Math.floor(Math.random() * 6)]
                : tier === 4
                  ? ['#fef08a', '#38bdf8', '#f472b6', '#ffffff'][Math.floor(Math.random() * 4)]
                  : tier === 3
                    ? (Math.random() > 0.5 ? '#fef08a' : '#f472b6')
                    : '#fb923c'
            });
          }
        }
        for (let i = bgSparks.length - 1; i >= 0; i--) {
          const sp = bgSparks[i];
          sp.y -= sp.vy * dt;
          if (sp.y < -10 || tier < 2) {
            bgSparks.splice(i, 1);
            continue;
          }
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = tier === 5 ? 0.92 : tier === 4 ? 0.85 : 0.65;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // Líneas de velocidad (hyperspace) en Overdrive 2+
        const maxSpeedLines = optimizedMode
          ? (tier >= 3 ? 6 : 3)
          : (tier === 5 ? 38 : tier === 4 ? 22 : tier === 3 ? 14 : 8);
        if (tier >= 2 && speedLines.length < maxSpeedLines) {
          const slSpawn = tier === 5 ? 2 : 1;
          for (let sc = 0; sc < slSpawn && speedLines.length < maxSpeedLines; sc++) {
            const isLeft = Math.random() > 0.5;
            speedLines.push({
              x: isLeft ? Math.random() * g.w * 0.24 : g.w * 0.76 + Math.random() * g.w * 0.24,
              y: -15,
              len: 22 + Math.random() * (tier === 5 ? 52 : 34),
              vy: 280 + tier * 115 + Math.random() * 140,
              color: tier === 5
                ? ['#fef08a', '#38bdf8', '#ec4899', '#ffffff'][Math.floor(Math.random() * 4)]
                : tier === 4 ? '#fef08a' : tier === 3 ? '#38bdf8' : '#fb7185'
            });
          }
        }
        for (let i = speedLines.length - 1; i >= 0; i--) {
          const sl = speedLines[i];
          sl.y += sl.vy * dt;
          if (sl.y - sl.len > g.h || tier < 2) {
            speedLines.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.strokeStyle = sl.color;
          ctx.globalAlpha = tier === 5 ? 0.68 : tier === 4 ? 0.45 : 0.28;
          ctx.lineWidth = tier === 5 ? 2.4 : 1.6;
          ctx.beginPath();
          ctx.moveTo(sl.x, sl.y);
          ctx.lineTo(sl.x, sl.y - sl.len);
          ctx.stroke();
          ctx.restore();
        }

        // Focos de escenario animados al ritmo del BPM (4 focos en Dios Supremo)
        const beamHue = tier === 5 ? '236,72,153' : tier === 4 ? '56,189,248' : tier === 3 ? '254,240,138' : tier === 2 ? '244,63,94' : mult === 4 ? '250,204,21' : mult === 3 ? '249,115,22' : mult === 2 ? '34,197,94' : '168,85,247';
        const beamAlpha = Math.min(0.36, 0.08 + beatPulse * 0.12 + tier * 0.045);
        const sway = Math.sin(songT * (1.4 + tier * 0.55)) * (38 + tier * 10);
        ctx.fillStyle = `rgba(${beamHue}, ${beamAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(g.w * 0.2, 0);
        ctx.lineTo(g.w * 0.02 + sway, g.h);
        ctx.lineTo(g.w * 0.42 + sway, g.h);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = tier >= 2 ? `rgba(250,204,21, ${(beamAlpha * 0.9).toFixed(3)})` : `rgba(${beamHue}, ${beamAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(g.w * 0.8, 0);
        ctx.lineTo(g.w * 0.58 - sway, g.h);
        ctx.lineTo(g.w * 0.98 - sway, g.h);
        ctx.closePath();
        ctx.fill();

        if (tier === 5) {
          const sway2 = Math.cos(songT * 3.8) * 90;
          ctx.fillStyle = `rgba(56,189,248, ${(beamAlpha * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(g.w * 0.5, 0);
          ctx.lineTo(g.w * 0.22 + sway2, g.h);
          ctx.lineTo(g.w * 0.58 + sway2, g.h);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = `rgba(255,255,255, ${(beamAlpha * 0.65).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(g.w * 0.5, 0);
          ctx.lineTo(g.w * 0.42 - sway2, g.h);
          ctx.lineTo(g.w * 0.78 - sway2, g.h);
          ctx.closePath();
          ctx.fill();
        }

        // Ecualizador reactivo en los laterales
        for (let b = 0; b < eqBars.length; b++) {
          eqBars[b] = Math.max(tier === 4 ? 0.35 : 0.12, eqBars[b] - dt * 1.9);
          const bh = eqBars[b] * (90 + tier * 16) + beatPulse * 16;
          const by = g.h - 20 - bh;
          const leftX = 8 + b * 6;
          const rightX = g.w - 14 - b * 6;
          ctx.fillStyle = tier === 4
            ? `hsla(${(songT * 180 + b * 36) % 360}, 95%, 68%, 0.62)`
            : tier === 3 ? 'rgba(254,240,138,0.5)' : tier === 2 ? 'rgba(244,63,94,0.45)' : overdrive ? 'rgba(250,204,21,0.38)' : 'rgba(56,189,248,0.28)';
          ctx.fillRect(leftX, by, 4, bh);
          ctx.fillRect(rightX, by, 4, bh);
        }

        // Fondo del mástil en perspectiva
        const tl = project(0, 0);
        const tr = project(lanes, 0);
        const bl = project(0, 1.15);
        const br = project(lanes, 1.15);

        ctx.beginPath();
        ctx.moveTo(tl.x, tl.y);
        ctx.lineTo(tr.x, tr.y);
        ctx.lineTo(br.x, br.y);
        ctx.lineTo(bl.x, bl.y);
        ctx.closePath();
        if (optimizedMode) {
          const neckKey = `${g.topY}_${g.h}`;
          if (!cachedNeckGrad || cachedNeckKey !== neckKey) {
            cachedNeckGrad = ctx.createLinearGradient(0, g.topY, 0, g.h);
            cachedNeckGrad.addColorStop(0, '#0f172a');
            cachedNeckGrad.addColorStop(1, '#1e293b');
            cachedNeckKey = neckKey;
          }
          ctx.fillStyle = cachedNeckGrad;
        } else {
          const neckGrad = ctx.createLinearGradient(0, g.topY, 0, g.h);
          neckGrad.addColorStop(0, '#0f172a');
          neckGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = neckGrad;
        }
        ctx.fill();
        ctx.save();
        if (tier === 4) {
          if (!optimizedMode) { ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 22; }
          ctx.strokeStyle = beatPulse > 0.45 ? '#ffffff' : '#fef08a';
          ctx.lineWidth = 4.4;
        } else if (tier === 3) {
          const hue = Math.floor((songT * 220) % 360);
          if (!optimizedMode) { ctx.shadowColor = `hsl(${hue}, 95%, 65%)`; ctx.shadowBlur = 18; }
          ctx.strokeStyle = `hsl(${hue}, 95%, 72%)`;
          ctx.lineWidth = 3.8;
        } else if (tier === 2) {
          if (!optimizedMode) { ctx.shadowColor = '#fb7185'; ctx.shadowBlur = 16; }
          ctx.strokeStyle = beatPulse > 0.5 ? '#fef08a' : '#fb7185';
          ctx.lineWidth = 3.4;
        } else if (tier === 1) {
          if (!optimizedMode) { ctx.shadowColor = '#facc15'; ctx.shadowBlur = 14; }
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3;
        } else {
          ctx.strokeStyle = 'rgba(168,85,247,0.75)';
          ctx.lineWidth = 2.5;
        }
        ctx.stroke();
        ctx.restore();

        // Relámpagos eléctricos en los bordes del mástil (Modo Leyenda y Dios del Rock)
        if (tier >= 3) {
          ctx.save();
          ctx.strokeStyle = tier === 4 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(254, 240, 138, 0.85)';
          ctx.lineWidth = tier === 4 ? 2.4 : 1.8;
          if (!optimizedMode) {
            ctx.shadowColor = tier === 4 ? '#38bdf8' : '#facc15';
            ctx.shadowBlur = tier === 4 ? 12 : 8;
          }
          [0, lanes].forEach(edgeLane => {
            ctx.beginPath();
            for (let s = 0; s <= 6; s++) {
              const ep = s / 6;
              const ept = project(edgeLane, ep);
              const jx = (s === 0 || s === 6) ? 0 : (Math.random() - 0.5) * (tier === 4 ? 13 : 9);
              if (s === 0) ctx.moveTo(ept.x, ept.y);
              else ctx.lineTo(ept.x + jx, ept.y);
            }
            ctx.stroke();
          });
          // Segundo rayo dorado y rayo horizontal en la línea de golpeo en Dios del Rock y Dios Supremo
          if (tier >= 4) {
            ctx.strokeStyle = tier === 5 ? '#ffffff' : 'rgba(250, 204, 21, 0.92)';
            ctx.shadowColor = tier === 5 ? '#ec4899' : '#facc15';
            ctx.lineWidth = tier === 5 ? 3 : 2;
            const hl = project(0, 1);
            const hr = project(lanes, 1);
            ctx.beginPath();
            for (let s = 0; s <= 8; s++) {
              const f = s / 8;
              const hx = hl.x + (hr.x - hl.x) * f;
              const hy = hl.y + ((s === 0 || s === 8) ? 0 : (Math.random() - 0.5) * (tier === 5 ? 16 : 9));
              if (s === 0) ctx.moveTo(hx, hy);
              else ctx.lineTo(hx, hy);
            }
            ctx.stroke();
          }
          // Tormenta de arcos eléctricos cruzando la parte superior en Dios Supremo
          if (tier === 5) {
            for (let arc = 0; arc < 2; arc++) {
              ctx.strokeStyle = arc === 0 ? 'rgba(56,189,248,0.9)' : 'rgba(250,204,21,0.95)';
              ctx.shadowColor = arc === 0 ? '#38bdf8' : '#facc15';
              ctx.lineWidth = 2.2;
              const pArc = 0.18 + Math.random() * 0.55;
              const al = project(0, pArc);
              const ar = project(lanes, pArc);
              ctx.beginPath();
              for (let s = 0; s <= 7; s++) {
                const f = s / 7;
                const ax = al.x + (ar.x - al.x) * f;
                const ay = al.y + ((s === 0 || s === 7) ? 0 : (Math.random() - 0.5) * 18);
                if (s === 0) ctx.moveTo(ax, ay);
                else ctx.lineTo(ax, ay);
              }
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // Flash de escenario al subir de nivel o clavar Perfecto en Modo Leyenda
        if (stageFlash > 0.01) {
          ctx.fillStyle = `rgba(254, 240, 138, ${(stageFlash * 0.28).toFixed(3)})`;
          ctx.fillRect(0, 0, g.w, g.h);
          stageFlash *= 0.86;
        }

        // Líneas de pulso siguiendo el mapa real de beats (o BPM constante como fallback)
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.2;
        if (chartBeats) {
          const minBt = songT - 0.5;
          const maxBt = songT + scrollTime;
          let lo = 0, hi = chartBeats.length - 1;
          while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (chartBeats[mid] < minBt) lo = mid + 1; else hi = mid;
          }
          for (let bi = lo; bi < chartBeats.length && chartBeats[bi] <= maxBt; bi++) {
            const p = 1 - (chartBeats[bi] - songT) / scrollTime;
            if (p < 0 || p > 1.05) continue;
            const pL = project(0, p);
            const pR = project(lanes, p);
            ctx.beginPath();
            ctx.moveTo(pL.x, pL.y);
            ctx.lineTo(pR.x, pR.y);
            ctx.stroke();
          }
        } else {
          const firstBeat = Math.floor((songT - 0.5) / beatPeriod) * beatPeriod + phaseSec;
          for (let bt = firstBeat; bt <= songT + scrollTime; bt += beatPeriod) {
            const p = 1 - (bt - songT) / scrollTime;
            if (p < 0 || p > 1.05) continue;
            const pL = project(0, p);
            const pR = project(lanes, p);
            ctx.beginPath();
            ctx.moveTo(pL.x, pL.y);
            ctx.lineTo(pR.x, pR.y);
            ctx.stroke();
          }
        }

        // Separadores de carriles y flash de pulsación / fallo
        for (let l = 0; l < lanes; l++) {
          if (laneFlash[l] > 0) laneFlash[l] = Math.max(0, laneFlash[l] - dt * 5);
          if (laneMissFlash[l] > 0) laneMissFlash[l] = Math.max(0, laneMissFlash[l] - dt * 4.5);
          if (laneDown[l] || laneFlash[l] > 0 || laneMissFlash[l] > 0) {
            const c0 = project(l, 0);
            const c1 = project(l + 1, 0);
            const d0 = project(l, 1.15);
            const d1 = project(l + 1, 1.15);
            ctx.beginPath();
            ctx.moveTo(c0.x, c0.y);
            ctx.lineTo(c1.x, c1.y);
            ctx.lineTo(d1.x, d1.y);
            ctx.lineTo(d0.x, d0.y);
            ctx.closePath();
            if (laneMissFlash[l] > 0) {
              ctx.fillStyle = `rgba(239,68,68,${(laneMissFlash[l] * 0.34).toFixed(2)})`;
              ctx.fill();
            }
            if (laneDown[l] || laneFlash[l] > 0) {
              const a = laneDown[l] ? 0.28 : laneFlash[l] * 0.32;
              ctx.fillStyle = palette[l].glow.replace('0.75', a.toFixed(2));
              ctx.fill();
            }
          }

          if (l > 0) {
            const topP = project(l, 0);
            const botP = project(l, 1.15);
            ctx.beginPath();
            ctx.moveTo(topP.x, topP.y);
            ctx.lineTo(botP.x, botP.y);
            ctx.strokeStyle = 'rgba(203,213,225,0.22)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // Receptores en la línea de golpeo
        for (let l = 0; l < lanes; l++) {
          const r = project(l + 0.5, 1);
          const col = palette[l];
          const isHoldingLane = notes.some(m => m.lane === l && m.state === 'holding');
          const pulseScale = laneDown[l] ? 1.07 : 1;
          const rx = Math.max(15, r.laneW * 0.36) * pulseScale;
          const ry = rx * 0.48;
          ctx.save();
          if (!optimizedMode && (laneDown[l] || isHoldingLane)) {
            ctx.shadowColor = isHoldingLane ? '#ffffff' : col.light;
            ctx.shadowBlur = isHoldingLane ? 16 : 10;
          }
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, rx, ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = laneMissFlash[l] > 0.35 ? 'rgba(239,68,68,0.65)' : laneDown[l] ? col.main : 'rgba(15,23,42,0.85)';
          ctx.fill();
          ctx.lineWidth = laneDown[l] ? 3.5 : 2.5;
          ctx.strokeStyle = laneMissFlash[l] > 0.35 ? '#fca5a5' : (laneDown[l] ? col.light : col.main);
          ctx.stroke();
          if (isHoldingLane) {
            ctx.beginPath();
            ctx.ellipse(r.x, r.y, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
          }
          ctx.restore();
        }

        // Barra sutil conectando acordes dobles
        const drawnChordBar = new Set();
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];
          if (n.state !== 'pending' || (chordCounts.get(n.t) || 0) < 2) continue;
          if (drawnChordBar.has(n.t)) continue;
          const p = 1 - (n.t - songT) / scrollTime;
          if (p < 0 || p > 1.1) continue;
          const pair = notes.filter(m => m.t === n.t && m.state === 'pending');
          if (pair.length >= 2) {
            drawnChordBar.add(n.t);
            const lMin = Math.min(...pair.map(m => m.lane));
            const lMax = Math.max(...pair.map(m => m.lane));
            const a = project(lMin + 0.5, p);
            const b = project(lMax + 0.5, p);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(255,255,255,0.45)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
        }

        // Dibujar colas de notas largas y cabezas de nota
        for (let i = 0; i < notes.length; i++) {
          const n = notes[i];
          if (n.state === 'hit' || n.state === 'missed') continue;
          const col = palette[n.lane];
          const pHead = n.state === 'holding' ? 1 : (1 - (n.t - songT) / scrollTime);
          if (pHead > 1.15 && n.dur <= 0) continue;

          // Cola sustain
          if (n.dur > 0) {
            const tailT = n.t + n.dur;
            const pTail = Math.max(0, Math.min(1.12, 1 - (tailT - songT) / scrollTime));
            const pStart = Math.max(0, Math.min(1.02, pHead));
            if (pStart > pTail && pStart > 0 && pTail < 1.1) {
              const sPt = project(n.lane + 0.5, pStart);
              const tPt = project(n.lane + 0.5, pTail);
              const sw = Math.max(6, sPt.laneW * 0.24);
              const tw = Math.max(4, tPt.laneW * 0.2);
              ctx.beginPath();
              ctx.moveTo(tPt.x - tw / 2, tPt.y);
              ctx.lineTo(tPt.x + tw / 2, tPt.y);
              ctx.lineTo(sPt.x + sw / 2, sPt.y);
              ctx.lineTo(sPt.x - sw / 2, sPt.y);
              ctx.closePath();
              ctx.fillStyle = n.state === 'holding' ? col.light : col.glow;
              ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.6)';
              ctx.lineWidth = 1;
              ctx.stroke();
              if (n.state === 'holding') {
                ctx.beginPath();
                ctx.moveTo(tPt.x - tw * 0.22, tPt.y);
                ctx.lineTo(tPt.x + tw * 0.22, tPt.y);
                ctx.lineTo(sPt.x + sw * 0.22, sPt.y);
                ctx.lineTo(sPt.x - sw * 0.22, sPt.y);
                ctx.closePath();
                ctx.fillStyle = 'rgba(255,255,255,0.82)';
                ctx.fill();
              }
            }
          }

          if (pHead < 0 || pHead > 1.12) continue;
          const pt = project(n.lane + 0.5, pHead);
          const rx = Math.max(10, pt.laneW * 0.35);
          const ry = rx * 0.46;
          const isChord = (chordCounts.get(n.t) || 0) >= 2;

          ctx.save();
          if (!optimizedMode && (isChord || pHead > 0.88)) {
            ctx.shadowColor = isChord ? '#fef08a' : col.light;
            ctx.shadowBlur = isChord ? 12 : 8;
          }

          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y + 3.5, rx, ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = col.dark;
          ctx.fill();

          let gemFill = col.main;
          if (!optimizedMode) {
            const gemGrad = ctx.createRadialGradient(pt.x - rx * 0.2, pt.y - ry * 0.25, rx * 0.08, pt.x, pt.y, rx);
            gemGrad.addColorStop(0, '#ffffff');
            gemGrad.addColorStop(0.28, col.light);
            gemGrad.addColorStop(0.72, col.main);
            gemGrad.addColorStop(1, col.dark);
            gemFill = gemGrad;
          }

          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, rx, ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = gemFill;
          ctx.fill();
          ctx.lineWidth = isChord ? 2.6 : 2;
          ctx.strokeStyle = isChord ? '#fef08a' : '#ffffff';
          ctx.stroke();
          ctx.restore();

          ctx.beginPath();
          ctx.ellipse(pt.x - rx * 0.16, pt.y - ry * 0.22, rx * 0.28, ry * 0.22, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fill();
        }

        // Aviso visual en la intro antes de que llegue la primera nota
        const firstNoteT = notes.length > 0 ? notes[0].t : 0;
        if (firstNoteT > 3 && songT < firstNoteT - scrollTime) {
          const secsLeft = Math.max(1, Math.ceil(firstNoteT - scrollTime - songT));
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
          ctx.fillRect(g.w * 0.14, g.h * 0.36, g.w * 0.72, 46);
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(g.w * 0.14, g.h * 0.36, g.w * 0.72, 46);
          ctx.font = '900 13px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fef08a';
          ctx.fillText(`🎸 ¡Prepárate! El ritmo entra en ${secsLeft}s...`, g.w / 2, g.h * 0.36 + 28);
          ctx.restore();
        }

        // Ondas expansivas en receptores al acertar
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.life -= dt;
          if (sw.life <= 0) {
            shockwaves.splice(i, 1);
            continue;
          }
          const prog = 1 - sw.life / sw.maxLife;
          const rx = sw.r + prog * 28;
          const ry = rx * 0.48;
          ctx.save();
          ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(sw.x, sw.y, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Partículas de chispas
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.life -= dt;
          if (pt.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 260 * dt;
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // Popups de juicio con zoom y glow neón
        for (let i = popups.length - 1; i >= 0; i--) {
          const pop = popups[i];
          pop.life -= dt;
          if (pop.life <= 0) {
            popups.splice(i, 1);
            continue;
          }
          const ratio = pop.life / pop.maxLife;
          const scale = ratio > 0.78 ? 1.25 : 1.0;
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, ratio * 1.4));
          ctx.translate(g.w / 2, g.h * (pop.yRatio || 0.58) - (1 - ratio) * 16);
          ctx.scale(scale, scale);
          ctx.font = `900 ${pop.fontSize || 22}px Arial, sans-serif`;
          ctx.textAlign = 'center';
          if (!optimizedMode) {
            ctx.shadowColor = pop.color;
            ctx.shadowBlur = 12;
          }
          ctx.fillStyle = '#000';
          ctx.fillText(pop.text, 1.5, 1.5);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, 0, 0);
          ctx.restore();
        }

        // Cuenta atrás inicial 3 -> 2 -> 1 antes de arrancar la canción
        if (!songStarted && countdownLeft > 0) {
          const num = Math.ceil(countdownLeft);
          const frac = countdownLeft - Math.floor(countdownLeft);
          const cScale = 1 + frac * 0.35;
          ctx.save();
          ctx.translate(g.w / 2, g.h * 0.44);
          ctx.scale(cScale, cScale);
          ctx.font = '900 56px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 18;
          ctx.fillStyle = '#000';
          ctx.fillText(String(num), 2, 2);
          ctx.fillStyle = '#fef08a';
          ctx.fillText(String(num), 0, 0);
          ctx.restore();
        }

        ctx.restore();
        rafId = requestAnimationFrame(renderFrame);
      }

      syncHud();
      rafId = requestAnimationFrame(renderFrame);
    }

    if (window._pendingGuitarHeroStart) {
      const pendingStart = window._pendingGuitarHeroStart;
      window._pendingGuitarHeroStart = null;
      if (modal) modal.style.display = 'flex';
      window._handleRemoteGuitarHeroStart(pendingStart);
    } else if (ghOpts && ghOpts.autoStart) {
      if (modal) modal.style.display = 'flex';
      startSong(selectedDiff);
    } else {
      renderMenu();
    }
  }

  window.openGuitarHeroGame = openGuitarHeroGame;
})();
