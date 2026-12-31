// =============================================================================
// MSN GAMES - BUSCAMINAS: CAZA DE MINAS (MINESWEEPER FLAGS 1v1 - MODO IA Y LIVE P2P)
// =============================================================================

(function () {
  const SIZE = 10;
  const TOTAL_MINES = 21; // Impar para evitar empates; gana quien consiga 11
  const TARGET_SCORE = 11;

  const NUM_COLORS = {
    1: '#1d4ed8',
    2: '#15803d',
    3: '#b91c1c',
    4: '#6d28d9',
    5: '#9a3412',
    6: '#0e7490',
    7: '#111827',
    8: '#4b5563'
  };

  function getNeighbors(idx) {
    const r = Math.floor(idx / SIZE);
    const c = idx % SIZE;
    const list = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
          list.push(nr * SIZE + nc);
        }
      }
    }
    return list;
  }

  function createBoardData() {
    const mines = Array(SIZE * SIZE).fill(false);
    let placed = 0;
    while (placed < TOTAL_MINES) {
      const idx = Math.floor(Math.random() * (SIZE * SIZE));
      if (!mines[idx]) {
        mines[idx] = true;
        placed++;
      }
    }

    const counts = Array(SIZE * SIZE).fill(0);
    for (let i = 0; i < SIZE * SIZE; i++) {
      if (mines[i]) continue;
      let c = 0;
      getNeighbors(i).forEach(n => {
        if (mines[n]) c++;
      });
      counts[i] = c;
    }

    return { mines, counts };
  }

  function sendLiveMsg(data) {
    try {
      if (window._liveConnection && window._liveConnection.open) {
        window._liveConnection.send(data);
      }
    } catch (e) {
      console.warn('Error WebRTC en Caza de Minas:', e);
    }
  }

  function playMineFoundSound() {
    try {
      if (typeof playRetroTone === 'function') {
        playRetroTone(520, 'triangle', 0.1);
        setTimeout(() => playRetroTone(780, 'triangle', 0.16), 90);
      }
      if (navigator.vibrate) try { navigator.vibrate([50, 30, 80]); } catch (e) {}
    } catch (e) {}
  }

  function playSafeOpenSound() {
    try {
      if (typeof playRetroTone === 'function') {
        playRetroTone(280, 'sine', 0.07);
      }
    } catch (e) {}
  }

  function openMinesFlagsGame(forceSolo) {
    if (typeof closeGameModal === 'function') closeGameModal(true);

    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');

    if (title) title.textContent = '💣 MSN Games - Buscaminas: Caza de Minas';

    if (modal) {
      const win = modal.querySelector('.game-window');
      if (win) {
        win.style.maxWidth = '430px';
        win.style.width = '96vw';
      }
    }
    if (content) {
      content.style.padding = '8px 10px';
      content.style.gap = '6px';
      content.style.overflowY = 'auto';
      content.style.maxHeight = '88vh';
    }

    const isLive = !forceSolo && !!(window._liveConnection && window._liveConnection.open);
    const isChimpi = !!window._isChimpiMode;
    const mySymbol = isChimpi ? '🐷' : '🐧';
    const opponentSymbol = isChimpi ? '🐧' : '🐷';
    const myName = isChimpi ? 'Chimpi' : 'Pinchi';
    const opponentName = isChimpi ? 'Pinchi' : 'Chimpi';

    window._activeLiveGame = isLive ? 'Buscaminas: Caza de Minas' : null;

    let boardData = createBoardData();
    // revealed[i]: null | { type: 'safe', count: N } | { type: 'mine', owner: '🐧' | '🐷' }
    let revealed = Array(SIZE * SIZE).fill(null);
    let scores = { '🐧': 0, '🐷': 0 };
    let currentTurn = '🐧';
    let gameOver = false;
    let waitingInit = isLive && isChimpi; // En P2P, Pinchi (host) envía el tablero inicial

    function revealSafeCascade(startIdx) {
      const queue = [startIdx];
      while (queue.length > 0) {
        const idx = queue.shift();
        if (revealed[idx] !== null || boardData.mines[idx]) continue;
        const cnt = boardData.counts[idx];
        revealed[idx] = { type: 'safe', count: cnt };
        if (cnt === 0) {
          getNeighbors(idx).forEach(n => {
            if (revealed[n] === null && !boardData.mines[n]) {
              queue.push(n);
            }
          });
        }
      }
    }

    function applyMove(idx, playerSymbol, fromRemote) {
      if (gameOver || waitingInit) return;
      if (playerSymbol !== currentTurn) return;
      if (revealed[idx] !== null) return;

      if (isLive && !fromRemote) {
        sendLiveMsg({ type: 'mf_move', cellIdx: idx, player: mySymbol });
      }

      if (boardData.mines[idx]) {
        revealed[idx] = { type: 'mine', owner: playerSymbol };
        scores[playerSymbol]++;
        playMineFoundSound();
        // Al encontrar mina, el jugador repite turno
      } else {
        revealSafeCascade(idx);
        playSafeOpenSound();
        // Casilla segura: pasa el turno
        currentTurn = playerSymbol === '🐧' ? '🐷' : '🐧';
      }

      renderBoard();
      updateScoreAndStatus();

      if (scores['🐧'] >= TARGET_SCORE) {
        finishGame('🐧');
        return;
      }
      if (scores['🐷'] >= TARGET_SCORE) {
        finishGame('🐷');
        return;
      }

      if (!isLive && currentTurn === '🐷' && !gameOver) {
        setTimeout(aiTakeTurn, 720);
      }
    }

    function pickAiMove() {
      // 1. Buscar una mina segura deducible por lógica clásica:
      // Si una casilla abierta tiene número N y (minas ya halladas + sin abrir) === N, todas las sin abrir vecinas son minas!
      const deducedMines = [];
      for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = revealed[i];
        if (!cell || cell.type !== 'safe' || cell.count === 0) continue;
        const neigh = getNeighbors(i);
        let foundMines = 0;
        const unrevealed = [];
        neigh.forEach(n => {
          if (revealed[n] && revealed[n].type === 'mine') foundMines++;
          else if (revealed[n] === null) unrevealed.push(n);
        });
        if (unrevealed.length > 0 && foundMines + unrevealed.length === cell.count) {
          deducedMines.push(...unrevealed);
        }
      }

      if (deducedMines.length > 0) {
        return deducedMines[Math.floor(Math.random() * deducedMines.length)];
      }

      // 2. Si no hay mina deducible obvia, elegir una casilla sin abrir al azar
      const pool = [];
      for (let i = 0; i < SIZE * SIZE; i++) {
        if (revealed[i] === null) pool.push(i);
      }
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : -1;
    }

    function aiTakeTurn() {
      if (gameOver || currentTurn !== '🐷') return;
      const idx = pickAiMove();
      if (idx === -1) return;
      applyMove(idx, '🐷', false);
    }

    function finishGame(winnerSymbol) {
      if (gameOver) return;
      gameOver = true;
      window._activeLiveGame = null;
      renderBoard();
      const isWinner = winnerSymbol === mySymbol;
      const badge = document.getElementById('mfStatusBadge');
      if (badge) {
        if (isWinner) {
          badge.style.background = '#dcfce7';
          badge.style.color = '#166534';
          badge.style.borderColor = '#86efac';
          badge.innerHTML = `🏆 <b>¡VICTORIA!</b> Has cazado ${scores[mySymbol]} minas antes que ${opponentName} 🎉`;
        } else {
          badge.style.background = '#fee2e2';
          badge.style.color = '#991b1b';
          badge.style.borderColor = '#fca5a5';
          badge.innerHTML = `💣 <b>¡FIN DE PARTIDA!</b> ${opponentName} ${opponentSymbol} alcanzó las ${TARGET_SCORE} minas.`;
        }
      }

      if (isWinner) {
        if (typeof lanzarConfetiVariasVeces === 'function') lanzarConfetiVariasVeces();
        if (navigator.vibrate) try { navigator.vibrate([100, 50, 120, 50, 220]); } catch (e) {}
      } else {
        if (typeof playRetroTone === 'function') playRetroTone(180, 'sine', 0.32);
      }
      if (typeof window.reportTournamentMatchResult === 'function') {
        window.reportTournamentMatchResult(winnerSymbol === '🐧' ? 'pinchi' : 'chimpi');
      }
    }

    function updateScoreAndStatus() {
      const p1El = document.getElementById('mfScoreP1');
      const p2El = document.getElementById('mfScoreP2');
      const remEl = document.getElementById('mfRemaining');
      const badge = document.getElementById('mfStatusBadge');

      if (p1El) p1El.textContent = `🐧 ${scores['🐧']}/${TARGET_SCORE}`;
      if (p2El) p2El.textContent = `🐷 ${scores['🐷']}/${TARGET_SCORE}`;
      if (remEl) remEl.textContent = `💣 Restan ${TOTAL_MINES - scores['🐧'] - scores['🐷']}`;

      if (!badge || gameOver) return;
      if (waitingInit) {
        badge.style.background = '#fef3c7';
        badge.style.color = '#92400e';
        badge.style.borderColor = '#fcd34d';
        badge.innerHTML = '⏳ Sincronizando tablero con Pinchi...';
        return;
      }

      if (currentTurn === mySymbol) {
        badge.style.background = '#dcfce7';
        badge.style.color = '#166534';
        badge.style.borderColor = '#86efac';
        badge.innerHTML = `🎯 <b>¡Tu turno, ${myName}!</b> Encuentra una mina (si aciertas, repites)`;
      } else {
        badge.style.background = '#f1f5f9';
        badge.style.color = '#475569';
        badge.style.borderColor = '#cbd5e1';
        badge.innerHTML = `⏳ <b>Turno de ${opponentName} ${opponentSymbol}</b> buscando minas...`;
      }
    }

    function renderBoard() {
      const grid = document.getElementById('mfGrid');
      if (!grid) return;
      grid.innerHTML = '';

      for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'mf-cell';
        const state = revealed[i];

        if (state === null) {
          if (gameOver && boardData.mines[i]) {
            cell.classList.add('mine-missed');
            cell.textContent = '💣';
            cell.disabled = true;
          } else {
            cell.classList.add('closed');
            cell.onclick = () => {
              if (currentTurn === mySymbol && !waitingInit && !gameOver) {
                applyMove(i, mySymbol, false);
              }
            };
          }
        } else if (state.type === 'mine') {
          cell.classList.add('mine', state.owner === '🐧' ? 'owner-p1' : 'owner-p2');
          cell.textContent = state.owner === '🐧' ? '🐧' : '🐷';
          cell.disabled = true;
        } else {
          cell.classList.add('open');
          if (state.count > 0) {
            cell.textContent = String(state.count);
            cell.style.color = NUM_COLORS[state.count] || '#111';
          }
          cell.disabled = true;
        }
        grid.appendChild(cell);
      }
    }

    function renderLayout() {
      if (!content) return;
      content.innerHTML = `
        <style>
          .mf-wrap {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            max-width: 390px;
            margin: 0 auto;
            color: #111;
            box-sizing: border-box;
          }
          .mf-scoreboard {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            background: #f1f5f9;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 6px 10px;
            font-size: 12px;
            font-weight: bold;
            box-sizing: border-box;
            margin-bottom: 6px;
          }
          .mf-status {
            width: 100%;
            text-align: center;
            font-size: 11.5px;
            font-weight: bold;
            padding: 5px 8px;
            border-radius: 6px;
            border: 1px solid #cbd5e1;
            margin-bottom: 8px;
            box-sizing: border-box;
          }
          .mf-grid {
            display: grid;
            grid-template-columns: repeat(10, clamp(28px, 8.4vw, 34px));
            grid-template-rows: repeat(10, clamp(28px, 8.4vw, 34px));
            gap: 2px;
            background: #64748b;
            padding: 4px;
            border-radius: 8px;
            box-shadow: inset 0 2px 6px rgba(0,0,0,0.35);
          }
          .mf-cell {
            border: none;
            padding: 0;
            border-radius: 3px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: 900;
            user-select: none;
            font-family: inherit;
          }
          .mf-cell.closed {
            background: linear-gradient(145deg, #e2e8f0, #cbd5e1);
            box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #94a3b8;
            cursor: pointer;
          }
          .mf-cell.closed:active {
            transform: scale(0.93);
          }
          .mf-cell.open {
            background: #f8fafc;
            cursor: default;
          }
          .mf-cell.mine.owner-p1 {
            background: #dbeafe;
            border: 1.5px solid #2563eb;
          }
          .mf-cell.mine.owner-p2 {
            background: #fce7f3;
            border: 1.5px solid #db2777;
          }
          .mf-cell.mine-missed {
            background: #fef3c7;
            border: 1.5px solid #f59e0b;
            opacity: 0.92;
            cursor: default;
          }
          .mf-actions {
            margin-top: 8px;
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center;
          }
          .mf-actions .msn-game-launch-btn {
            padding: 5px 12px !important;
            font-size: 12px !important;
          }
        </style>
        <div class="mf-wrap">
          <div style="font-size:11px;color:#475569;margin-bottom:4px;text-align:center;">
            ${isLive ? '<b style="color:#16a34a;">🟢 ¡CAZA DE MINAS EN DIRECTO!</b>' : '👤 Modo Solitario vs Chimpi IA'} · Primero a <b>11 minas</b>
          </div>
          <div class="mf-scoreboard">
            <span id="mfScoreP1" style="color:#1d4ed8;">🐧 0/${TARGET_SCORE}</span>
            <span id="mfRemaining" style="color:#334155;">💣 Restan ${TOTAL_MINES}</span>
            <span id="mfScoreP2" style="color:#be185d;">🐷 0/${TARGET_SCORE}</span>
          </div>
          <div id="mfStatusBadge" class="mf-status">Cargando tablero...</div>
          <div class="mf-grid" id="mfGrid"></div>
          <div class="mf-actions">
            <button class="msn-game-launch-btn" style="background:#6c757d;" onclick="if(window.restartLiveMinesFlagsGame) window.restartLiveMinesFlagsGame(); else openMinesFlagsGame();">
              Nueva Partida 🔄
            </button>
            ${typeof hubBackBtnHtml === 'function' ? hubBackBtnHtml() : ''}
          </div>
        </div>
      `;

      renderBoard();
      updateScoreAndStatus();
    }

    // Escuchadores WebRTC
    window._handleRemoteMinesFlagsInit = function (data) {
      if (!data || !Array.isArray(data.mines) || !Array.isArray(data.counts)) return;
      boardData = { mines: data.mines, counts: data.counts };
      revealed = Array(SIZE * SIZE).fill(null);
      scores = { '🐧': 0, '🐷': 0 };
      currentTurn = data.firstTurn || '🐧';
      waitingInit = false;
      gameOver = false;
      renderBoard();
      updateScoreAndStatus();
    };

    window._handleRemoteMinesFlagsMove = function (data) {
      if (!data || typeof data.cellIdx !== 'number') return;
      applyMove(data.cellIdx, data.player, true);
    };

    renderLayout();

    // En modo P2P, Pinchi (host) genera la partida y la envía al rival
    if (isLive && !isChimpi) {
      currentTurn = Math.random() < 0.5 ? '🐧' : '🐷';
      sendLiveMsg({
        type: 'mf_init',
        mines: boardData.mines,
        counts: boardData.counts,
        firstTurn: currentTurn
      });
      updateScoreAndStatus();
    } else if (!isLive) {
      currentTurn = Math.random() < 0.5 ? '🐧' : '🐷';
      updateScoreAndStatus();
      if (currentTurn === '🐷') {
        setTimeout(aiTakeTurn, 900);
      }
    }

    if (modal) modal.style.display = 'flex';
  }

  window.restartLiveMinesFlagsGame = function () {
    const isLive = !!(window._liveConnection && window._liveConnection.open);
    if (isLive) {
      sendLiveMsg({ type: 'open_game', game: 'minesflags' });
    }
    openMinesFlagsGame();
  };

  window.openMinesFlagsGame = openMinesFlagsGame;
})();
