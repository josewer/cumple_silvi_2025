// =============================================================================
// MSN GAMES - BUSCAMINAS TURBO: CARRERA 1v1 PARALELA (MODO IA Y LIVE P2P)
// =============================================================================

(function () {
  const SIZE = 9;
  const TOTAL_MINES = 12;
  const TOTAL_SAFE = SIZE * SIZE - TOTAL_MINES;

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

  // PRNG determinista (Mulberry32) para generar exactamente el mismo tablero en ambos móviles
  function createSeededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildBoardFromSeed(seed) {
    const rng = createSeededRng(seed);
    const mines = Array(SIZE * SIZE).fill(false);
    let placed = 0;
    while (placed < TOTAL_MINES) {
      const idx = Math.floor(rng() * (SIZE * SIZE));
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
      console.warn('Error WebRTC en Buscaminas Turbo:', e);
    }
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function openMinesRaceGame(forceSolo, initialSoloMode) {
    if (typeof window._stopMinesRaceTimers === 'function') {
      window._stopMinesRaceTimers();
      window._stopMinesRaceTimers = null;
    }
    if (typeof closeGameModal === 'function') closeGameModal(true);

    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');

    if (title) title.textContent = '⚡ MSN Games - Buscaminas Turbo 1v1';

    if (modal) {
      const win = modal.querySelector('.game-window');
      if (win) {
        win.style.maxWidth = '420px';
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

    window._activeLiveGame = isLive ? 'Buscaminas Turbo' : null;

    let seed = Math.floor(Math.random() * 1000000);
    let boardData = buildBoardFromSeed(seed);
    let opened = Array(SIZE * SIZE).fill(false);
    let flagged = Array(SIZE * SIZE).fill(false);
    let openedSafeCount = 0;
    let rivalPct = 0;
    let flagMode = false;
    let frozenUntil = 0;
    let fogUntil = 0;
    let gameOver = false;
    let waitingInit = isLive && isChimpi;
    let soloMode = !isLive && (initialSoloMode === undefined ? true : !!initialSoloMode);
    let soloStartMs = null;
    let aiInterval = null;
    let uiInterval = null;

    function getBestSoloRecord() {
      try {
        const val = parseInt(localStorage.getItem('msn_minesrace_best_sec'), 10);
        return isNaN(val) ? null : val;
      } catch (e) { return null; }
    }

    function saveBestSoloRecord(sec) {
      try {
        const prev = getBestSoloRecord();
        if (prev === null || sec < prev) {
          localStorage.setItem('msn_minesrace_best_sec', String(sec));
          return true;
        }
      } catch (e) {}
      return false;
    }

    function clearTimers() {
      if (aiInterval) {
        clearInterval(aiInterval);
        aiInterval = null;
      }
      if (uiInterval) {
        clearInterval(uiInterval);
        uiInterval = null;
      }
    }
    window._stopMinesRaceTimers = clearTimers;
    const closeBtn = document.getElementById('closeGameBtn');
    if (closeBtn) closeBtn.addEventListener('click', clearTimers, { once: true });

    function openSafeCascade(startIdx) {
      let openedNow = 0;
      const queue = [startIdx];
      while (queue.length > 0) {
        const idx = queue.shift();
        if (opened[idx] || flagged[idx] || boardData.mines[idx]) continue;
        opened[idx] = true;
        openedSafeCount++;
        openedNow++;
        if (boardData.counts[idx] === 0) {
          getNeighbors(idx).forEach(n => {
            if (!opened[n] && !flagged[n] && !boardData.mines[n]) {
              queue.push(n);
            }
          });
        }
      }
      return openedNow;
    }

    function triggerFogEffect() {
      fogUntil = Date.now() + 2200;
      const gridWrap = document.getElementById('mrGridWrapper');
      if (gridWrap) gridWrap.classList.add('foggy');
      const badge = document.getElementById('mrStatusBadge');
      if (badge && !gameOver) {
        badge.style.background = '#e0f2fe';
        badge.style.color = '#0369a1';
        badge.style.borderColor = '#7dd3fc';
        badge.innerHTML = `❄️ <b>¡VENTISCA!</b> ${opponentName} lanzó nieve sobre tu tablero (2s)`;
      }
      setTimeout(() => {
        const w = document.getElementById('mrGridWrapper');
        if (w && Date.now() >= fogUntil) {
          w.classList.remove('foggy');
          if (!gameOver) updateStatusBanner();
        }
      }, 2250);
    }

    function handleCellClick(idx) {
      if (gameOver || waitingInit) return;
      if (Date.now() < frozenUntil) return;
      if (opened[idx]) return;

      if (soloMode && soloStartMs === null) {
        soloStartMs = Date.now();
      }

      if (flagMode) {
        flagged[idx] = !flagged[idx];
        try { if (typeof playRetroTone === 'function') playRetroTone(480, 'sine', 0.05); } catch (e) {}
        renderGrid();
        return;
      }

      if (flagged[idx]) return;

      if (boardData.mines[idx]) {
        // Pisar una mina: congelado 3.5 segundos
        frozenUntil = Date.now() + 3500;
        try {
          if (typeof playRetroTone === 'function') {
            playRetroTone(140, 'sawtooth', 0.25);
          }
          if (navigator.vibrate) navigator.vibrate([120, 50, 120]);
        } catch (e) {}
        updateStatusBanner();
        return;
      }

      const newlyOpened = openSafeCascade(idx);
      try { if (typeof playRetroTone === 'function') playRetroTone(320 + newlyOpened * 12, 'sine', 0.06); } catch (e) {}

      const myPct = Math.min(100, Math.round((openedSafeCount / TOTAL_SAFE) * 100));
      if (isLive) {
        sendLiveMsg({ type: 'mr_progress', pct: myPct });
      }

      // Si abre una cascada grande (>= 8 casillas), manda Niebla al rival (solo en modo 1v1)
      if (newlyOpened >= 8 && !soloMode) {
        if (isLive) {
          sendLiveMsg({ type: 'mr_fog' });
        }
        const badge = document.getElementById('mrStatusBadge');
        if (badge && !gameOver) {
          badge.style.background = '#e0f2fe';
          badge.style.color = '#0369a1';
          badge.style.borderColor = '#7dd3fc';
          badge.innerHTML = '🌫️ <b>¡COMBO DE CASCADA!</b> ¡Enviaste Niebla de 2s al rival!';
        }
      }

      renderGrid();
      updateBars();

      if (openedSafeCount >= TOTAL_SAFE) {
        if (isLive) sendLiveMsg({ type: 'mr_win', winner: mySymbol });
        finishGame(mySymbol);
      }
    }

    function finishGame(winnerSymbol) {
      if (gameOver) return;
      gameOver = true;
      clearTimers();
      window._activeLiveGame = null;
      const gridWrap = document.getElementById('mrGridWrapper');
      if (gridWrap) gridWrap.classList.remove('foggy');
      renderGrid();

      const isWinner = winnerSymbol === mySymbol;
      const badge = document.getElementById('mrStatusBadge');
      if (badge) {
        if (soloMode && isWinner) {
          const elapsedSec = soloStartMs ? Math.max(1, Math.round((Date.now() - soloStartMs) / 1000)) : 1;
          const isNewRecord = saveBestSoloRecord(elapsedSec);
          const bestEl = document.getElementById('mrSoloRecord');
          if (bestEl) bestEl.textContent = `🏆 Récord: ${formatSeconds(getBestSoloRecord())}`;
          badge.style.background = '#dcfce7';
          badge.style.color = '#166534';
          badge.style.borderColor = '#86efac';
          badge.innerHTML = isNewRecord
            ? `🏆 <b>¡NUEVO RÉCORD PERSONAL!</b> Tablero despejado en <b>${formatSeconds(elapsedSec)}</b> 🎉`
            : `✅ <b>¡TABLERO COMPLETADO!</b> Tiempo: <b>${formatSeconds(elapsedSec)}</b> 🎉`;
        } else if (isWinner) {
          badge.style.background = '#dcfce7';
          badge.style.color = '#166534';
          badge.style.borderColor = '#86efac';
          badge.innerHTML = `🏆 <b>¡VICTORIA TURBO!</b> ¡Despejaste todo el tablero antes que ${opponentName}! 🎉`;
        } else {
          badge.style.background = '#fee2e2';
          badge.style.color = '#991b1b';
          badge.style.borderColor = '#fca5a5';
          badge.innerHTML = `⚡ <b>¡FIN DE CARRERA!</b> ${opponentName} ${opponentSymbol} completó el tablero primero.`;
        }
      }

      if (isWinner) {
        if (typeof lanzarConfetiVariasVeces === 'function') lanzarConfetiVariasVeces();
        if (navigator.vibrate) try { navigator.vibrate([100, 50, 120, 50, 220]); } catch (e) {}
      } else {
        if (typeof playRetroTone === 'function') playRetroTone(180, 'sine', 0.32);
      }
      if (isLive && typeof window.reportTournamentMatchResult === 'function') {
        window.reportTournamentMatchResult(winnerSymbol === '🐧' ? 'pinchi' : 'chimpi');
      }
    }

    function updateBars() {
      const myPct = Math.min(100, Math.round((openedSafeCount / TOTAL_SAFE) * 100));
      const myBar = document.getElementById('mrMyBar');
      const myTxt = document.getElementById('mrMyPct');
      const rivalBar = document.getElementById('mrRivalBar');
      const rivalTxt = document.getElementById('mrRivalPct');

      if (myBar) myBar.style.width = myPct + '%';
      if (myTxt) myTxt.textContent = `${mySymbol} ${myPct}%`;
      if (rivalBar) rivalBar.style.width = rivalPct + '%';
      if (rivalTxt) rivalTxt.textContent = `${opponentSymbol} ${rivalPct}%`;
    }

    function updateStatusBanner() {
      const badge = document.getElementById('mrStatusBadge');
      if (!badge || gameOver) return;

      if (waitingInit) {
        badge.style.background = '#fef3c7';
        badge.style.color = '#92400e';
        badge.style.borderColor = '#fcd34d';
        badge.innerHTML = '⏳ Sincronizando carrera con Pinchi...';
        return;
      }

      const freezeLeft = Math.ceil((frozenUntil - Date.now()) / 1000);
      if (freezeLeft > 0) {
        badge.style.background = '#fee2e2';
        badge.style.color = '#991b1b';
        badge.style.borderColor = '#fca5a5';
        badge.innerHTML = `🧊 <b>¡MINA PISADA!</b> Congelado ${freezeLeft}s...`;
        return;
      }

      badge.style.background = '#dcfce7';
      badge.style.color = '#166534';
      badge.style.borderColor = '#86efac';
      if (flagMode) {
        badge.innerHTML = '🚩 <b>MODO BANDERA:</b> Marca donde sospeches que hay mina';
      } else if (soloMode) {
        badge.innerHTML = '👤 <b>MODO SOLITARIO:</b> Despeja todo el tablero en el menor tiempo posible';
      } else {
        badge.innerHTML = '⚡ <b>¡CORRE!</b> Despeja todas las casillas seguras antes que el rival';
      }
    }

    function renderGrid() {
      const grid = document.getElementById('mrGrid');
      if (!grid) return;
      grid.innerHTML = '';

      for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'mr-cell';

        if (opened[i]) {
          cell.classList.add('open');
          const c = boardData.counts[i];
          if (c > 0) {
            cell.textContent = String(c);
            cell.style.color = NUM_COLORS[c] || '#111';
          }
          cell.disabled = true;
        } else if (gameOver) {
          const hasMine = !!boardData.mines[i];
          const hasFlag = !!flagged[i];
          if (hasMine && hasFlag) {
            cell.classList.add('mine-ok');
            cell.textContent = '🚩';
          } else if (hasMine && !hasFlag) {
            cell.classList.add('mine-missed');
            cell.textContent = '💣';
          } else if (!hasMine && hasFlag) {
            cell.classList.add('flag-wrong');
            cell.textContent = '🚩';
          } else {
            cell.classList.add('closed');
          }
          cell.disabled = true;
        } else {
          cell.classList.add('closed');
          if (flagged[i]) {
            cell.textContent = '🚩';
            cell.classList.add('flagged');
          }
          cell.onclick = () => handleCellClick(i);
        }
        grid.appendChild(cell);
      }
    }

    function startRivalSimulationIfSolo() {
      if (isLive) return;
      aiInterval = setInterval(() => {
        if (gameOver) return;
        const step = Math.random() < 0.16 ? 0 : (Math.random() < 0.25 ? 6 : 3);
        rivalPct = Math.min(100, rivalPct + step);
        updateBars();
        if (rivalPct >= 100) {
          finishGame(opponentSymbol);
        }
      }, 1150);
    }

    function renderLayout() {
      if (!content) return;
      content.innerHTML = `
        <style>
          .mr-wrap {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            max-width: 380px;
            margin: 0 auto;
            color: #111;
            box-sizing: border-box;
          }
          .mr-bars {
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 4px;
            background: #f1f5f9;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 6px 8px;
            margin-bottom: 6px;
            box-sizing: border-box;
          }
          .mr-bar-row {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 11px;
            font-weight: bold;
          }
          .mr-bar-track {
            flex: 1;
            height: 10px;
            background: #e2e8f0;
            border-radius: 999px;
            overflow: hidden;
          }
          .mr-bar-fill {
            height: 100%;
            width: 0%;
            transition: width 0.25s ease;
          }
          .mr-status {
            width: 100%;
            text-align: center;
            font-size: 11px;
            font-weight: bold;
            padding: 5px 8px;
            border-radius: 6px;
            border: 1px solid #cbd5e1;
            margin-bottom: 6px;
            box-sizing: border-box;
          }
          .mr-mode-bar {
            display: flex;
            gap: 8px;
            margin-bottom: 6px;
          }
          .mr-mode-btn {
            border: 1.5px solid #cbd5e1;
            background: #f8fafc;
            color: #334155;
            border-radius: 999px;
            padding: 4px 12px;
            font-size: 11.5px;
            font-weight: bold;
            cursor: pointer;
          }
          .mr-mode-btn.active {
            background: #0284c7;
            border-color: #0369a1;
            color: #fff;
          }
          .mr-grid-wrap {
            position: relative;
            overflow: hidden;
            border-radius: 8px;
          }
          .mr-grid-wrap .mr-grid {
            transition: filter 0.25s ease;
          }
          .mr-grid-wrap.foggy .mr-grid {
            filter: blur(4.5px) brightness(0.92) saturate(0.7);
            pointer-events: none;
          }
          .mr-blizzard-overlay {
            display: none;
            position: absolute;
            inset: 0;
            z-index: 5;
            pointer-events: none;
            background: radial-gradient(circle at 50% 50%, rgba(224,242,254,0.45), rgba(186,230,253,0.72));
            backdrop-filter: blur(1px);
            align-items: center;
            justify-content: center;
            flex-direction: column;
          }
          .mr-grid-wrap.foggy .mr-blizzard-overlay {
            display: flex;
          }
          .mr-snow-flake {
            position: absolute;
            color: #ffffff;
            text-shadow: 0 0 6px rgba(56,189,248,0.9);
            opacity: 0.92;
            animation: mrSnowBlow 1.15s linear infinite;
          }
          @keyframes mrSnowBlow {
            0% { transform: translate(-18px, -18px) rotate(0deg); opacity: 0.2; }
            25% { opacity: 0.95; }
            100% { transform: translate(34px, 46px) rotate(160deg); opacity: 0.1; }
          }
          .mr-blizzard-pill {
            position: relative;
            z-index: 2;
            background: rgba(15, 23, 42, 0.86);
            color: #e0f2fe;
            border: 1.5px solid #7dd3fc;
            border-radius: 12px;
            padding: 8px 14px;
            text-align: center;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
          }
          .mr-blizzard-pill b {
            display: block;
            font-size: 13px;
            color: #ffffff;
          }
          .mr-blizzard-pill span {
            font-size: 10.5px;
            color: #7dd3fc;
          }
          .mr-grid {
            display: grid;
            grid-template-columns: repeat(9, clamp(30px, 9.2vw, 37px));
            grid-template-rows: repeat(9, clamp(30px, 9.2vw, 37px));
            gap: 2.5px;
            background: #475569;
            padding: 4px;
            border-radius: 8px;
            box-shadow: inset 0 2px 6px rgba(0,0,0,0.35);
          }
          .mr-cell {
            border: none;
            padding: 0;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 15px;
            font-weight: 900;
            user-select: none;
            font-family: inherit;
          }
          .mr-cell.closed {
            background: linear-gradient(145deg, #e2e8f0, #cbd5e1);
            box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #94a3b8;
            cursor: pointer;
          }
          .mr-cell.closed.flagged {
            background: #fef3c7;
          }
          .mr-cell.mine-ok {
            background: #bbf7d0;
            border: 1.5px solid #16a34a;
            cursor: default;
          }
          .mr-cell.mine-missed {
            background: #fed7aa;
            border: 1.5px solid #ea580c;
            cursor: default;
          }
          .mr-cell.flag-wrong {
            background: #fecaca;
            border: 1.5px solid #dc2626;
            text-decoration: line-through;
            cursor: default;
          }
          .mr-cell.open {
            background: #f8fafc;
            cursor: default;
          }
          .mr-actions {
            margin-top: 8px;
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center;
          }
          .mr-actions .msn-game-launch-btn {
            padding: 5px 12px !important;
            font-size: 12px !important;
          }
        </style>
        <div class="mr-wrap">
          <div style="font-size:11px;color:#475569;margin-bottom:4px;text-align:center;">
            ${isLive ? '<b style="color:#16a34a;">🟢 ¡CARRERA 1v1 EN DIRECTO!</b>' : (soloMode ? '👤 Modo Solitario Contrarreloj' : '🐷 Carrera vs Chimpi IA')} · Tablero 9×9 (${TOTAL_MINES} 💣)
          </div>
          ${!isLive ? `
            <div class="mr-mode-bar" style="margin-bottom:6px;">
              <button id="mrSwitchSoloBtn" class="mr-mode-btn ${soloMode ? 'active' : ''}" type="button">👤 Solitario</button>
              <button id="mrSwitchAiBtn" class="mr-mode-btn ${!soloMode ? 'active' : ''}" type="button">🐷 vs Chimpi IA</button>
            </div>
          ` : ''}
          <div class="mr-bars">
            <div class="mr-bar-row">
              <span id="mrMyPct" style="width:52px;color:#1d4ed8;">${mySymbol} 0%</span>
              <div class="mr-bar-track"><div id="mrMyBar" class="mr-bar-fill" style="background:#3b82f6;"></div></div>
            </div>
            <div class="mr-bar-row" id="mrRivalRow" style="${soloMode ? 'display:none;' : ''}">
              <span id="mrRivalPct" style="width:52px;color:#be185d;">${opponentSymbol} 0%</span>
              <div class="mr-bar-track"><div id="mrRivalBar" class="mr-bar-fill" style="background:#ec4899;"></div></div>
            </div>
            ${soloMode ? `
              <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;color:#334155;margin-top:2px;">
                <span id="mrSoloClock" style="display:inline-block;font-variant-numeric:tabular-nums;">⏱️ 00:00</span>
                <span id="mrSoloRecord">🏆 Récord: ${getBestSoloRecord() !== null ? formatSeconds(getBestSoloRecord()) : '--:--'}</span>
              </div>
            ` : ''}
          </div>
          <div id="mrStatusBadge" class="mr-status"></div>
          <div class="mr-mode-bar">
            <button id="mrModeDigBtn" class="mr-mode-btn active" type="button">👆 Destapar</button>
            <button id="mrModeFlagBtn" class="mr-mode-btn" type="button">🚩 Bandera</button>
          </div>
          <div id="mrGridWrapper" class="mr-grid-wrap">
            <div class="mr-grid" id="mrGrid"></div>
            <div id="mrBlizzardOverlay" class="mr-blizzard-overlay">
              <span class="mr-snow-flake" style="top:8%;left:12%;font-size:18px;animation-delay:0s;">❄️</span>
              <span class="mr-snow-flake" style="top:18%;left:45%;font-size:14px;animation-delay:0.2s;">❅</span>
              <span class="mr-snow-flake" style="top:10%;left:78%;font-size:20px;animation-delay:0.4s;">❄️</span>
              <span class="mr-snow-flake" style="top:42%;left:8%;font-size:15px;animation-delay:0.3s;">❆</span>
              <span class="mr-snow-flake" style="top:48%;left:82%;font-size:18px;animation-delay:0.1s;">❄️</span>
              <span class="mr-snow-flake" style="top:72%;left:20%;font-size:19px;animation-delay:0.5s;">❅</span>
              <span class="mr-snow-flake" style="top:68%;left:55%;font-size:15px;animation-delay:0.15s;">❄️</span>
              <span class="mr-snow-flake" style="top:78%;left:78%;font-size:17px;animation-delay:0.35s;">❆</span>
              <div class="mr-blizzard-pill">
                <b>❄️ ¡VENTISCA DE ${opponentName.toUpperCase()}!</b>
                <span>Combo de cascada · 2s</span>
              </div>
            </div>
          </div>
          <div class="mr-actions">
            <button class="msn-game-launch-btn" style="background:#6c757d;" onclick="if(window.restartLiveMinesRaceGame) window.restartLiveMinesRaceGame(); else openMinesRaceGame();">
              Reiniciar 🔄
            </button>
            ${typeof hubBackBtnHtml === 'function' ? hubBackBtnHtml() : ''}
          </div>
        </div>
      `;

      const switchSoloBtn = document.getElementById('mrSwitchSoloBtn');
      const switchAiBtn = document.getElementById('mrSwitchAiBtn');
      if (switchSoloBtn) {
        switchSoloBtn.onclick = () => {
          clearTimers();
          openMinesRaceGame(forceSolo, true);
        };
      }
      if (switchAiBtn) {
        switchAiBtn.onclick = () => {
          clearTimers();
          openMinesRaceGame(forceSolo, false);
        };
      }

      const digBtn = document.getElementById('mrModeDigBtn');
      const flagBtn = document.getElementById('mrModeFlagBtn');
      if (digBtn && flagBtn) {
        digBtn.onclick = () => {
          flagMode = false;
          digBtn.classList.add('active');
          flagBtn.classList.remove('active');
          updateStatusBanner();
        };
        flagBtn.onclick = () => {
          flagMode = true;
          flagBtn.classList.add('active');
          digBtn.classList.remove('active');
          updateStatusBanner();
        };
      }

      renderGrid();
      updateBars();
      updateStatusBanner();
    }

    // Escuchadores WebRTC
    window._handleRemoteMinesRaceInit = function (data) {
      if (!data || typeof data.seed !== 'number') return;
      seed = data.seed;
      boardData = buildBoardFromSeed(seed);
      opened = Array(SIZE * SIZE).fill(false);
      flagged = Array(SIZE * SIZE).fill(false);
      openedSafeCount = 0;
      rivalPct = 0;
      waitingInit = false;
      gameOver = false;
      renderGrid();
      updateBars();
      updateStatusBanner();
    };

    window._handleRemoteMinesRaceProgress = function (data) {
      if (!data || typeof data.pct !== 'number') return;
      rivalPct = data.pct;
      updateBars();
    };

    window._handleRemoteMinesRaceFog = function () {
      triggerFogEffect();
    };

    window._handleRemoteMinesRaceWin = function (data) {
      if (data && data.winner) {
        finishGame(data.winner);
      }
    };

    renderLayout();

    uiInterval = setInterval(() => {
      if (gameOver) return;
      if (soloMode && soloStartMs !== null) {
        const clk = document.getElementById('mrSoloClock');
        const nextTxt = `⏱️ ${formatSeconds((Date.now() - soloStartMs) / 1000)}`;
        if (clk && clk.textContent !== nextTxt) clk.textContent = nextTxt;
      }
      if (Date.now() < frozenUntil + 1000) {
        updateStatusBanner();
      }
    }, 250);

    if (isLive && !isChimpi) {
      sendLiveMsg({ type: 'mr_init', seed: seed });
    } else if (!isLive && !soloMode) {
      startRivalSimulationIfSolo();
    }

    if (modal) modal.style.display = 'flex';
  }

  window.restartLiveMinesRaceGame = function () {
    const isLive = !!(window._liveConnection && window._liveConnection.open);
    if (isLive) {
      sendLiveMsg({ type: 'open_game', game: 'minesrace' });
    }
    const isCurrentlySolo = !!document.getElementById('mrSwitchSoloBtn')?.classList.contains('active');
    openMinesRaceGame(false, isCurrentlySolo);
  };

  window.openMinesRaceGame = openMinesRaceGame;
})();
