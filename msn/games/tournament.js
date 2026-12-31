// =============================================================================
// MODO TORNEO MSN ONLINE (AL MEJOR DE 3, 5 O 7 JUEGOS ALEATORIOS)
// =============================================================================

(function () {
  const TOURNAMENT_POOL = [
    { id: 'tictactoe', title: 'Tres en Raya', icon: '❌⭕' },
    { id: 'connect4', title: 'Conecta 4', icon: '🔴🔵' },
    { id: 'buzzduel', title: 'Duelo de Zumbidos', icon: '⚡' },
    { id: 'tugofwar', title: 'Zampabollos', icon: '🎂' },
    { id: 'airhockey', title: 'Air Hockey', icon: '🏒' },
    { id: 'stacktower', title: 'Stack Tower', icon: '🏗️' },
    { id: 'memory', title: 'Reto de Memoria', icon: '🧠' },
    { id: 'puzzle', title: 'Carrera de Puzzles 3×3', icon: '🧩' },
    { id: 'minesrace', title: 'Buscaminas Turbo', icon: '💣' },
    { id: 'minesflags', title: 'Caza de Minas', icon: '🚩' },
    { id: 'tetris', title: 'Tetris MSN', icon: '🧱' },
    { id: 'battleship', title: 'Hundir la Flota', icon: '🚢' },
    { id: 'guitarhero', title: 'Guitar Hero (45s)', icon: '🎸' }
  ];

  let selectedBestOf = 5;
  let state = null;
  let chatResultPostedForId = null;
  let autoReturnTimer = null;

  function getConn() {
    if (window.liveChimpi && window.liveChimpi.conn && window.liveChimpi.conn.open) return window.liveChimpi.conn;
    if (window._liveConnection && window._liveConnection.open) return window._liveConnection;
    return null;
  }

  function getMyRole() {
    return window._isChimpiMode ? 'chimpi' : 'pinchi';
  }

  function sendTournamentMsg(payload) {
    const conn = getConn();
    if (!conn) return;
    try { conn.send(payload); } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById('msnTournamentStyles')) return;
    const style = document.createElement('style');
    style.id = 'msnTournamentStyles';
    style.textContent = `
      .tr-wrap {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
        border-radius: 12px;
        background: linear-gradient(160deg, #0f172a 0%, #1e1b4b 58%, #311042 100%);
        border: 2px solid #f59e0b;
        color: #f8fafc;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.45);
        text-align: center;
      }
      .tr-hero-badge {
        display: inline-block;
        margin: 0 auto;
        padding: 3px 10px;
        border-radius: 999px;
        background: linear-gradient(90deg, #f59e0b, #fbbf24);
        color: #1f1300;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.6px;
        text-transform: uppercase;
      }
      .tr-title {
        font-size: 18px;
        font-weight: 900;
        color: #fde047;
        text-shadow: 0 2px 6px rgba(0,0,0,0.45);
      }
      .tr-sub {
        font-size: 12px;
        color: #cbd5e1;
        line-height: 1.4;
      }
      .tr-bestof-row {
        display: flex;
        gap: 8px;
        justify-content: center;
        flex-wrap: wrap;
        margin: 4px 0;
      }
      .tr-bestof-btn {
        flex: 1 1 85px;
        max-width: 110px;
        padding: 9px 8px;
        border-radius: 10px;
        border: 2px solid #475569;
        background: rgba(15, 23, 42, 0.72);
        color: #e2e8f0;
        cursor: pointer;
        font-weight: 800;
        font-size: 13px;
        transition: all 0.15s;
      }
      .tr-bestof-btn small {
        display: block;
        font-size: 10px;
        font-weight: 600;
        color: #94a3b8;
        margin-top: 2px;
      }
      .tr-bestof-btn.active {
        border-color: #fbbf24;
        background: linear-gradient(180deg, rgba(245, 158, 11, 0.28), rgba(217, 119, 6, 0.18));
        color: #fef08a;
        box-shadow: 0 0 12px rgba(251, 191, 36, 0.28);
      }
      .tr-bestof-btn.active small { color: #fde68a; }
      .tr-scoreboard {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 8px;
        padding: 10px;
        border-radius: 10px;
        background: rgba(2, 6, 23, 0.65);
        border: 1px solid rgba(148, 163, 184, 0.25);
      }
      .tr-player-box {
        padding: 6px 4px;
        border-radius: 8px;
      }
      .tr-player-box.leading {
        background: rgba(250, 204, 21, 0.14);
        border: 1px solid rgba(250, 204, 21, 0.45);
      }
      .tr-player-score {
        font-size: 26px;
        font-weight: 900;
        color: #fde047;
        line-height: 1.1;
      }
      .tr-vs-pill {
        font-size: 11px;
        font-weight: 900;
        color: #94a3b8;
        padding: 4px 8px;
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
      }
      .tr-rounds-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 225px;
        overflow-y: auto;
        text-align: left;
      }
      .tr-round-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 8px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.22);
        font-size: 12px;
      }
      .tr-round-item.current {
        border-color: #38bdf8;
        background: rgba(14, 165, 233, 0.18);
        box-shadow: 0 0 10px rgba(56, 189, 248, 0.2);
      }
      .tr-round-item.done-pinchi {
        border-color: rgba(56, 189, 248, 0.45);
        background: rgba(14, 116, 144, 0.22);
      }
      .tr-round-item.done-chimpi {
        border-color: rgba(244, 114, 182, 0.45);
        background: rgba(131, 24, 67, 0.22);
      }
      .tr-round-item.done-draw {
        border-color: rgba(251, 191, 36, 0.35);
        background: rgba(120, 53, 15, 0.2);
      }
      .tr-primary-btn {
        width: 100%;
        padding: 11px 14px;
        border-radius: 10px;
        border: none;
        background: linear-gradient(90deg, #22c55e, #16a34a);
        color: #fff;
        font-size: 14px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(34, 197, 94, 0.35);
      }
      .tr-primary-btn.gold {
        background: linear-gradient(90deg, #f59e0b, #eab308);
        color: #1f1300;
        box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35);
      }
      .tr-secondary-btn {
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid #475569;
        background: rgba(30, 41, 59, 0.85);
        color: #cbd5e1;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .tr-hud-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 5px 10px;
        background: linear-gradient(90deg, #1e1b4b, #312e81);
        border-bottom: 1.5px solid #f59e0b;
        color: #fef08a;
        font-size: 11.5px;
        font-weight: 800;
        flex-shrink: 0;
      }
      .tr-round-finish-bar {
        position: fixed;
        left: 50%;
        bottom: 14px;
        transform: translateX(-50%);
        width: min(92vw, 440px);
        z-index: 10050;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 11px 14px;
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.97), rgba(30, 27, 75, 0.97));
        border: 2px solid #fbbf24;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.7);
        color: #f8fafc;
        text-align: center;
      }
    `;
    document.head.appendChild(style);
  }

  function buildRoundConfig(gameId) {
    const cfg = {};
    if (gameId === 'memory' && typeof window.generateMemoryDeckIds === 'function') {
      cfg.deckItemIds = window.generateMemoryDeckIds();
      cfg.startingTurn = Math.random() < 0.5 ? '🐧' : '🐷';
    } else if (gameId === 'puzzle' && typeof window.generatePuzzleRaceConfig === 'function') {
      cfg.raceConfig = window.generatePuzzleRaceConfig(3);
    } else if (gameId === 'guitarhero') {
      const charts = window.GH_CHARTS ? Object.keys(window.GH_CHARTS) : ['complicated'];
      const chosenId = charts[Math.floor(Math.random() * charts.length)] || 'complicated';
      cfg.ghConfig = {
        chartId: chosenId,
        diffKey: 'easy',
        durationSec: 45,
        autoStart: true
      };
    }
    return cfg;
  }

  function pickRandomRound(usedIds, roundIdx, isSuddenDeath) {
    let available = TOURNAMENT_POOL.filter(g => usedIds.indexOf(g.id) === -1);
    if (available.length === 0) available = TOURNAMENT_POOL.slice();
    const chosen = available[Math.floor(Math.random() * available.length)];
    return {
      index: roundIdx,
      gameId: chosen.id,
      title: chosen.title,
      icon: chosen.icon,
      winner: null,
      suddenDeath: !!isSuddenDeath,
      config: buildRoundConfig(chosen.id)
    };
  }

  function generateTournamentPlan(bestOf, hostRole) {
    const used = [];
    const rounds = [];
    for (let i = 0; i < bestOf; i++) {
      const r = pickRandomRound(used, i, false);
      used.push(r.gameId);
      rounds.push(r);
    }
    return {
      id: 'tour_' + Date.now(),
      active: false,
      finished: false,
      champion: null,
      hostRole: hostRole,
      bestOf: bestOf,
      targetWins: Math.ceil(bestOf / 2),
      scorePinchi: 0,
      scoreChimpi: 0,
      roundIndex: 0,
      inRound: false,
      roundScored: false,
      rounds: rounds,
      usedGameIds: used
    };
  }

  function clearAutoReturnTimer() {
    if (autoReturnTimer) {
      clearTimeout(autoReturnTimer);
      autoReturnTimer = null;
    }
  }

  function removeHudBars() {
    clearAutoReturnTimer();
    const hud = document.getElementById('msnTournamentHud');
    if (hud && hud.parentNode) hud.parentNode.removeChild(hud);
    const bar = document.getElementById('msnTournamentRoundBar');
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
  }

  function showRoundHud() {
    removeHudBars();
    if (!state || !state.active || !state.inRound) return;
    const modal = window.gameModal || document.getElementById('gameModal');
    const win = modal ? modal.querySelector('.game-window') : null;
    const content = window.gameContent || document.getElementById('gameContent');
    if (!win || !content) return;

    const round = state.rounds[state.roundIndex];
    if (!round) return;
    const hud = document.createElement('div');
    hud.id = 'msnTournamentHud';
    hud.className = 'tr-hud-bar';
    const roundLabel = round.suddenDeath
      ? '⚡ DESEMPATE'
      : `Ronda ${state.roundIndex + 1}/${state.bestOf}`;
    hud.innerHTML = `
      <span>🏆 Torneo · ${roundLabel}</span>
      <span>${round.icon} ${round.title}</span>
      <span>🐧 ${state.scorePinchi} - ${state.scoreChimpi} 🐷</span>
    `;
    if (typeof win.insertBefore === 'function') {
      win.insertBefore(hud, content);
    }
  }

  function showRoundFinishBar(roundResult) {
    if (!state || !state.active) return;
    const modal = window.gameModal || document.getElementById('gameModal');
    const win = modal ? modal.querySelector('.game-window') : null;
    const mountTarget = document.body || win;
    if (!mountTarget) return;

    let bar = document.getElementById('msnTournamentRoundBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'msnTournamentRoundBar';
      bar.className = 'tr-round-finish-bar';
      if (typeof mountTarget.appendChild === 'function') {
        mountTarget.appendChild(bar);
      }
    }

    const effectiveWinner = state.lastRoundWinner || roundResult;
    let msg = '⏳ Sincronizando resultado de la ronda...';
    if (effectiveWinner === 'pinchi') msg = '🐧 ¡Punto para Pinchi!';
    else if (effectiveWinner === 'chimpi') msg = '🐷 ¡Punto para Chimpi!';
    else if (effectiveWinner === 'draw') msg = '🤝 ¡Empate en esta ronda! Ningún punto sumado.';

    const isHost = getMyRole() === state.hostRole;
    const btnText = state.finished ? '🏆 Ver Campeón del Torneo' : '📊 Volver al Torneo ahora';

    const goBackToBracket = () => {
      clearAutoReturnTimer();
      sendTournamentMsg({
        type: 'tournament_show_bracket',
        tournamentId: state.id,
        state: isHost ? state : null
      });
      renderBracketScreen();
    };

    bar.innerHTML = `
      <div style="font-size:13px;font-weight:900;color:#fde047;">${msg} · Marcador: 🐧 ${state.scorePinchi} - ${state.scoreChimpi} 🐷</div>
      <div style="font-size:11px;color:#cbd5e1;">${isHost ? 'Volviendo al cuadro del torneo en 2,5 s...' : 'Esperando regreso al cuadro del torneo...'}</div>
      <div style="display:flex;gap:8px;justify-content:center;">
        <button type="button" id="trContinueBtn" class="tr-primary-btn gold" style="padding:8px 14px;font-size:12.5px;">${btnText}</button>
      </div>
    `;
    const btn = document.getElementById('trContinueBtn');
    if (btn) {
      btn.addEventListener('click', goBackToBracket);
    }

    if (isHost) {
      clearAutoReturnTimer();
      autoReturnTimer = setTimeout(() => {
        if (state && state.active && state.inRound) {
          goBackToBracket();
        }
      }, 2600);
    }
  }

  function clearGameVisualsOnly() {
    window._switchingTournamentView = true;
    try {
      if (typeof window.closeGameModal === 'function') window.closeGameModal(true);
    } finally {
      window._switchingTournamentView = false;
    }
    removeHudBars();
  }

  function launchRoundGame(round) {
    if (!round) return;
    state.inRound = true;
    state.roundScored = false;
    clearGameVisualsOnly();
    const cfg = round.config || {};
    const isHost = getMyRole() === state.hostRole;

    window._switchingTournamentView = true;
    try {
      if (round.gameId === 'tictactoe' && typeof openTicTacToeGame === 'function') openTicTacToeGame();
      else if (round.gameId === 'connect4' && typeof openConnect4Game === 'function') openConnect4Game();
      else if (round.gameId === 'buzzduel' && typeof openBuzzDuelGame === 'function') openBuzzDuelGame();
      else if (round.gameId === 'tugofwar' && typeof openTugOfWarGame === 'function') openTugOfWarGame();
      else if (round.gameId === 'airhockey' && typeof openAirHockeyGame === 'function') openAirHockeyGame();
      else if (round.gameId === 'stacktower' && typeof openStackTowerGame === 'function') openStackTowerGame();
      else if (round.gameId === 'minesrace' && typeof openMinesRaceGame === 'function') openMinesRaceGame();
      else if (round.gameId === 'minesflags' && typeof openMinesFlagsGame === 'function') openMinesFlagsGame();
      else if (round.gameId === 'tetris' && typeof openTetrisGame === 'function') openTetrisGame();
      else if (round.gameId === 'battleship' && typeof openBattleshipGame === 'function') openBattleshipGame();
      else if (round.gameId === 'memory' && typeof openMemoryGame === 'function') {
        openMemoryGame(cfg.deckItemIds, cfg.startingTurn || '🐧', !isHost);
      } else if (round.gameId === 'puzzle' && typeof openPuzzleGame === 'function') {
        openPuzzleGame(cfg.raceConfig, true);
      } else if (round.gameId === 'guitarhero' && typeof openGuitarHeroGame === 'function') {
        openGuitarHeroGame(false, cfg.ghConfig || { chartId: 'complicated', diffKey: 'easy', durationSec: 45, autoStart: true });
      }
    } finally {
      window._switchingTournamentView = false;
    }

    window._activeLiveGame = `Torneo MSN: ${round.title}`;
    showRoundHud();
  }

  function postChampionToChat() {
    if (!state || !state.finished || !state.champion) return;
    if (chatResultPostedForId === state.id) return;
    chatResultPostedForId = state.id;

    if (getMyRole() === state.hostRole) {
      const champName = state.champion === 'pinchi' ? 'Pinchi 🐧' : 'Chimpi 🐷';
      const text = `🏆 ¡${champName} SE PROCLAMA CAMPEÓN DEL TORNEO MSN! (${state.scorePinchi} - ${state.scoreChimpi}, al mejor de ${state.bestOf})`;
      if (typeof addMessage === 'function') {
        addMessage(text, 'aviso', null, null, null, true);
      }
      sendTournamentMsg({ type: 'tournament_chat_announce', text: text, tournamentId: state.id });
    }
  }

  function renderBracketScreen() {
    injectStyles();
    clearGameVisualsOnly();
    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');
    if (!state || !content) return;

    state.inRound = false;
    window._activeLiveGame = state.finished ? null : 'Torneo MSN';

    if (title) title.textContent = '🏆 Torneo MSN 1v1';
    if (modal) modal.style.display = 'flex';

    const myRole = getMyRole();
    const isHost = myRole === state.hostRole;
    const hostLabel = state.hostRole === 'pinchi' ? 'Pinchi 🐧' : 'Chimpi 🐷';
    const nextRound = !state.finished ? state.rounds[state.roundIndex] : null;

    if (state.finished) {
      const iWon = state.champion === myRole;
      if (iWon && typeof lanzarConfetiVariasVeces === 'function') {
        lanzarConfetiVariasVeces();
      }
      if (typeof playRetroTone === 'function') {
        playRetroTone(iWon ? 659.25 : 261.63, 'triangle', 0.25);
      }
      postChampionToChat();
    }

    const roundsHtml = state.rounds.map((r, idx) => {
      let cls = '';
      let badge = '<span style="color:#64748b;">⏳ Pendiente</span>';
      if (r.winner === 'pinchi') {
        cls = 'done-pinchi';
        badge = '<span style="color:#38bdf8;font-weight:800;">🐧 Pinchi</span>';
      } else if (r.winner === 'chimpi') {
        cls = 'done-chimpi';
        badge = '<span style="color:#f472b6;font-weight:800;">🐷 Chimpi</span>';
      } else if (r.winner === 'draw') {
        cls = 'done-draw';
        badge = '<span style="color:#fbbf24;font-weight:800;">🤝 Empate</span>';
      } else if (!state.finished && idx === state.roundIndex) {
        cls = 'current';
        badge = '<span style="color:#38bdf8;font-weight:900;">▶ SIGUIENTE</span>';
      }
      const rLabel = r.suddenDeath ? '⚡ Desempate' : `Ronda ${idx + 1}`;
      return `
        <div class="tr-round-item ${cls}">
          <span><b>${rLabel}:</b> ${r.icon} ${r.title}</span>
          ${badge}
        </div>
      `;
    }).join('');

    const headerBanner = state.finished
      ? `<div class="tr-hero-badge">👑 CAMPEÓN DEL MSN</div>
         <div class="tr-title">${state.champion === 'pinchi' ? '🐧 ¡PINCHI ES CAMPEONA!' : '🐷 ¡CHIMPI ES CAMPEÓN!'}</div>
         <div class="tr-sub">Marcador final al mejor de ${state.bestOf} partidas aleatorias</div>`
      : `<div class="tr-hero-badge">Al mejor de ${state.bestOf} (primero a ${state.targetWins})</div>
         <div class="tr-title">🏆 Cuadro del Torneo</div>
         <div class="tr-sub">${nextRound ? `Siguiente juego: <b>${nextRound.icon} ${nextRound.title}</b>` : ''}</div>`;

    const actionHtml = state.finished
      ? `<button type="button" id="trNewTourBtn" class="tr-primary-btn gold">🔁 Nuevo Torneo</button>
         <button type="button" id="trExitHubBtn" class="tr-secondary-btn">🔙 Volver a la Sala de Juegos</button>`
      : (isHost
        ? `<button type="button" id="trPlayNextBtn" class="tr-primary-btn">▶️ Empezar ${nextRound && nextRound.suddenDeath ? 'Desempate' : `Ronda ${state.roundIndex + 1}`}</button>
           <button type="button" id="trAbortBtn" class="tr-secondary-btn">🚪 Cancelar Torneo</button>`
        : `<div style="padding:10px;border-radius:8px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);font-size:12px;color:#bae6fd;">
             ⏳ Esperando a que <b>${hostLabel}</b> pulse <b>Empezar Ronda</b>...
           </div>
           <button type="button" id="trAbortBtn" class="tr-secondary-btn">🚪 Abandonar Torneo</button>`);

    content.innerHTML = `
      <div class="tr-wrap">
        ${headerBanner}
        <div class="tr-scoreboard">
          <div class="tr-player-box ${state.scorePinchi > state.scoreChimpi ? 'leading' : ''}">
            <div style="font-size:12px;font-weight:800;">🐧 Pinchi</div>
            <div class="tr-player-score">${state.scorePinchi}</div>
          </div>
          <div class="tr-vs-pill">VS</div>
          <div class="tr-player-box ${state.scoreChimpi > state.scorePinchi ? 'leading' : ''}">
            <div style="font-size:12px;font-weight:800;">🐷 Chimpi</div>
            <div class="tr-player-score">${state.scoreChimpi}</div>
          </div>
        </div>
        <div class="tr-rounds-list">${roundsHtml}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${actionHtml}
        </div>
      </div>
    `;

    const playNextBtn = document.getElementById('trPlayNextBtn');
    if (playNextBtn && nextRound) {
      playNextBtn.addEventListener('click', () => {
        if (!getConn()) {
          alert('Se ha perdido la conexión P2P.');
          return;
        }
        if (typeof playRetroTone === 'function') playRetroTone(660, 'triangle', 0.14);
        sendTournamentMsg({ type: 'tournament_start_round', tournamentId: state.id, roundIndex: state.roundIndex, round: nextRound, state: state });
        launchRoundGame(nextRound);
      });
    }

    const abortBtn = document.getElementById('trAbortBtn');
    if (abortBtn) {
      abortBtn.addEventListener('click', () => {
        if (typeof window.closeGameModal === 'function') window.closeGameModal(false);
      });
    }

    const newTourBtn = document.getElementById('trNewTourBtn');
    if (newTourBtn) {
      newTourBtn.addEventListener('click', () => {
        state = null;
        openTournamentGame();
      });
    }

    const exitHubBtn = document.getElementById('trExitHubBtn');
    if (exitHubBtn) {
      exitHubBtn.addEventListener('click', () => {
        state = null;
        if (typeof openGamesHub === 'function') openGamesHub();
      });
    }
  }

  function openTournamentGame(forceSolo) {
    injectStyles();
    if (typeof closeGameModal === 'function') closeGameModal(true);

    // Si ya hay un torneo activo sin acabar, abrir su cuadro
    if (state && state.active && !state.finished) {
      renderBracketScreen();
      return;
    }

    state = null;
    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');
    if (title) title.textContent = '🏆 Modo Torneo MSN';

    const conn = getConn();
    const isConnected = !!conn && forceSolo !== true;
    const opponent = window._isChimpiMode ? 'Pinchi 🐧' : 'Chimpi 🐷';

    if (content) {
      const renderSetup = () => {
        content.innerHTML = `
          <div class="tr-wrap">
            <div class="tr-hero-badge">Nuevo Modo Online 1v1</div>
            <div class="tr-title">🏆 Modo Torneo MSN</div>
            <div class="tr-sub">
              Elige cuántas partidas queréis jugar. Se sortearán <b>juegos online aleatorios sin repetir</b> hasta coronar al mejor jugador del MSN.
            </div>
            <div class="tr-bestof-row" id="trBestOfRow">
              <button type="button" class="tr-bestof-btn ${selectedBestOf === 3 ? 'active' : ''}" data-best="3">
                ⚡ 3 Partidas<small>Primero a 2</small>
              </button>
              <button type="button" class="tr-bestof-btn ${selectedBestOf === 5 ? 'active' : ''}" data-best="5">
                🏆 5 Partidas<small>Primero a 3</small>
              </button>
              <button type="button" class="tr-bestof-btn ${selectedBestOf === 7 ? 'active' : ''}" data-best="7">
                👑 7 Partidas<small>Primero a 4</small>
              </button>
            </div>
            <div style="font-size:11px;color:#94a3b8;background:rgba(2,6,23,0.5);padding:7px 9px;border-radius:8px;line-height:1.45;">
              🎲 Incluye: Tres en Raya, Conecta 4, Memoria, Hundir la Flota, Air Hockey, Tetris, Stack Tower, Buscaminas, Puzzles, Zampabollos, Zumbidos y Guitar Hero (45s).
            </div>
            ${isConnected
              ? `<button type="button" id="trSendInviteBtn" class="tr-primary-btn gold">📨 Invitar a ${opponent} al Torneo (${selectedBestOf})</button>`
              : `<div style="padding:9px;border-radius:8px;background:rgba(239,68,68,0.18);border:1px solid rgba(248,113,113,0.4);font-size:12px;color:#fecaca;">
                   🔴 Conéctate en vivo (<b>🟢 En línea</b>) con ${opponent} para iniciar un Torneo 1v1.
                 </div>`
            }
            <button type="button" id="trBackHubBtn" class="tr-secondary-btn">🔙 Volver a la Sala de Juegos</button>
          </div>
        `;

        content.querySelectorAll('[data-best]').forEach(btn => {
          btn.addEventListener('click', () => {
            selectedBestOf = Number(btn.getAttribute('data-best')) || 5;
            if (typeof playRetroTone === 'function') playRetroTone(480, 'sine', 0.06);
            renderSetup();
          });
        });

        const inviteBtn = document.getElementById('trSendInviteBtn');
        if (inviteBtn) {
          inviteBtn.addEventListener('click', () => {
            const plan = generateTournamentPlan(selectedBestOf, getMyRole());
            state = plan;
            window._pendingOutgoingTournament = plan;
            if (typeof window.closeGameModal === 'function') window.closeGameModal(true);
            if (typeof window.sendLiveTournamentInvite === 'function') {
              window.sendLiveTournamentInvite(plan);
            }
          });
        }

        const backBtn = document.getElementById('trBackHubBtn');
        if (backBtn) {
          backBtn.addEventListener('click', () => {
            if (typeof openGamesHub === 'function') openGamesHub();
          });
        }
      };

      renderSetup();
    }

    if (modal) modal.style.display = 'flex';
  }

  window.reportTournamentMatchResult = function (winner) {
    if (!state || !state.active || !state.inRound || state.finished || state.roundScored) return;
    const round = state.rounds[state.roundIndex];
    if (!round || round.winner !== null) return;

    state.roundScored = true;
    const normalized = (winner === 'pinchi' || winner === 'chimpi') ? winner : 'draw';
    const isHost = getMyRole() === state.hostRole;

    if (isHost) {
      if (round.winner !== null) return; // Deduplicar ronda ya puntuada
      round.winner = normalized;
      state.lastRoundWinner = normalized;
      if (normalized === 'pinchi') state.scorePinchi += 1;
      else if (normalized === 'chimpi') state.scoreChimpi += 1;

      if (state.scorePinchi >= state.targetWins) {
        state.finished = true;
        state.champion = 'pinchi';
      } else if (state.scoreChimpi >= state.targetWins) {
        state.finished = true;
        state.champion = 'chimpi';
      } else {
        const nextIdx = state.roundIndex + 1;
        if (nextIdx >= state.rounds.length) {
          if (state.scorePinchi > state.scoreChimpi) {
            state.finished = true;
            state.champion = 'pinchi';
          } else if (state.scoreChimpi > state.scorePinchi) {
            state.finished = true;
            state.champion = 'chimpi';
          } else {
            // Empate tras todas las rondas -> Ronda extra de Muerte Súbita
            const sdRound = pickRandomRound(state.usedGameIds, state.rounds.length, true);
            state.usedGameIds.push(sdRound.gameId);
            state.rounds.push(sdRound);
            state.roundIndex = nextIdx;
          }
        } else {
          state.roundIndex = nextIdx;
        }
      }

      sendTournamentMsg({
        type: 'tournament_sync',
        tournamentId: state.id,
        lastResult: normalized,
        state: state
      });
    } else {
      sendTournamentMsg({
        type: 'tournament_round_result',
        tournamentId: state.id,
        roundIndex: state.roundIndex,
        winner: normalized
      });
    }

    showRoundFinishBar(normalized);
  };

  window._handleRemoteTournamentRoundResult = function (data) {
    if (!data || !state || data.tournamentId !== state.id) return;
    if (getMyRole() !== state.hostRole || state.roundScored) return;
    if (typeof data.roundIndex === 'number' && data.roundIndex !== state.roundIndex) return;
    window.reportTournamentMatchResult(data.winner);
  };

  window.isTournamentActive = function () {
    return !!(state && state.active && !state.finished);
  };

  window.clearTournamentState = function () {
    state = null;
    removeHudBars();
    window._activeLiveGame = null;
  };

  window.startTournamentFromInvite = function (plan, isHost) {
    if (!plan) return;
    state = plan;
    state.active = true;
    chatResultPostedForId = null;
    renderBracketScreen();
  };

  window._handleRemoteTournamentStartRound = function (data) {
    if (!data || !state || data.tournamentId !== state.id) return;
    if (data.state) state = data.state;
    state.roundIndex = typeof data.roundIndex === 'number' ? data.roundIndex : state.roundIndex;
    const round = data.round || state.rounds[state.roundIndex];
    if (round) {
      state.rounds[state.roundIndex] = round;
      launchRoundGame(round);
    }
  };

  window._handleRemoteTournamentSync = function (data) {
    if (!data || !data.state) return;
    if (!state || data.tournamentId !== state.id) {
      state = data.state;
    } else {
      state = data.state;
    }
    const bar = document.getElementById('msnTournamentRoundBar');
    if (bar || state.inRound) {
      showRoundFinishBar(data.lastResult || 'draw');
    } else {
      renderBracketScreen();
    }
  };

  window._handleRemoteTournamentShowBracket = function (data) {
    if (!data || !state || data.tournamentId !== state.id) return;
    const isHost = getMyRole() === state.hostRole;
    if (!isHost && data.state) {
      state = data.state;
    }
    renderBracketScreen();
    if (isHost && !data.state) {
      sendTournamentMsg({
        type: 'tournament_sync',
        tournamentId: state.id,
        lastResult: state.lastRoundWinner || 'draw',
        state: state
      });
    }
  };

  window._handleRemoteTournamentAbandon = function (data) {
    if (!state) return;
    state = null;
    removeHudBars();
    window._switchingTournamentView = true;
    try {
      if (typeof window.closeGameModal === 'function') window.closeGameModal(true);
    } finally {
      window._switchingTournamentView = false;
    }
    window._activeLiveGame = null;
  };

  window.openTournamentGame = openTournamentGame;
})();
