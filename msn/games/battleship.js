// =============================================================================
// MSN GAMES - HUNDIR LA FLOTA (BATALLA NAVAL RETRO: MODO INDIVIDUAL Y LIVE P2P)
// =============================================================================

(function () {
  const BOARD_SIZE = 10; // 10x10 = 100 casillas clásicas con diseño táctil adaptable
  const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const COLS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

  const SHIPS_SPEC = [
    { id: 'carrier', name: 'Portaaviones Real', size: 4, icon: '🛩️' },
    { id: 'flagship', name: 'Acorazado Insignia', size: 3, icon: '🚢' },
    { id: 'destroyer', name: 'Destructor Polar', size: 3, icon: '⛴️' },
    { id: 'cruiser', name: 'Fragata Veloz', size: 2, icon: '🛥️' },
    { id: 'patrol', name: 'Lancha Guardacostas', size: 2, icon: '🚤' },
    { id: 'sub', name: 'Submarino Espía', size: 1, icon: '⚓' }
  ];

  // Generar cuadrícula naval aleatoria con barcos y colchón de agua obligatorio (zona de seguridad 1 casilla en 8 direcciones)
  function tryGenerateRandomFleet() {
    const board = Array(BOARD_SIZE * BOARD_SIZE).fill(null);
    const ships = [];

    for (const spec of SHIPS_SPEC) {
      let placed = false;
      let attempts = 0;
      while (!placed && attempts < 150) {
        attempts++;
        const isHorizontal = Math.random() < 0.5;
        const maxR = isHorizontal ? BOARD_SIZE : BOARD_SIZE - spec.size + 1;
        const maxC = isHorizontal ? BOARD_SIZE - spec.size + 1 : BOARD_SIZE;
        if (maxR <= 0 || maxC <= 0) continue;

        const row = Math.floor(Math.random() * maxR);
        const col = Math.floor(Math.random() * maxC);

        const cells = [];
        let canPlace = true;

        for (let i = 0; i < spec.size; i++) {
          const r = isHorizontal ? row : row + i;
          const c = isHorizontal ? col + i : col;
          const idx = r * BOARD_SIZE + c;

          if (board[idx] !== null) {
            canPlace = false;
            break;
          }

          // Zona de seguridad de 1 casilla alrededor (horizontal, vertical y diagonal)
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
                const nIdx = nr * BOARD_SIZE + nc;
                if (board[nIdx] !== null) {
                  canPlace = false;
                  break;
                }
              }
            }
            if (!canPlace) break;
          }

          if (!canPlace) break;
          cells.push(idx);
        }

        if (canPlace) {
          cells.forEach(idx => (board[idx] = spec.id));
          ships.push({
            id: spec.id,
            name: spec.name,
            size: spec.size,
            icon: spec.icon,
            cells: cells,
            hits: []
          });
          placed = true;
        }
      }

      if (!placed) {
        return null; // Reiniciar intento completo de tablero para no quedar en callejón sin salida
      }
    }

    return { board, ships };
  }

  function getFallbackSafeFleet() {
    // Configuración determinista de emergencia 10x10 garantizada con colchón de agua total
    const board = Array(BOARD_SIZE * BOARD_SIZE).fill(null);
    const ships = [
      { id: 'carrier', name: 'Portaaviones Real', size: 4, icon: '🛩️', cells: [0, 1, 2, 3], hits: [] },
      { id: 'flagship', name: 'Acorazado Insignia', size: 3, icon: '🚢', cells: [9, 19, 29], hits: [] },
      { id: 'destroyer', name: 'Destructor Polar', size: 3, icon: '⛴️', cells: [31, 32, 33], hits: [] },
      { id: 'cruiser', name: 'Fragata Veloz', size: 2, icon: '🛥️', cells: [55, 56], hits: [] },
      { id: 'patrol', name: 'Lancha Guardacostas', size: 2, icon: '🚤', cells: [71, 81], hits: [] },
      { id: 'sub', name: 'Submarino Espía', size: 1, icon: '⚓', cells: [98], hits: [] }
    ];
    ships.forEach(s => s.cells.forEach(idx => (board[idx] = s.id)));
    return { board, ships, mineIdx: 63 };
  }

  function pickSeaMineCell(board) {
    const emptyCells = [];
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) emptyCells.push(i);
    }
    return emptyCells.length ? emptyCells[Math.floor(Math.random() * emptyCells.length)] : -1;
  }

  function generateRandomFleet() {
    for (let attempt = 0; attempt < 300; attempt++) {
      const fleet = tryGenerateRandomFleet();
      if (fleet) {
        fleet.mineIdx = pickSeaMineCell(fleet.board);
        return fleet;
      }
    }
    return getFallbackSafeFleet();
  }

  // Sonidos navales retro usando Web Audio API sintetizado
  function playSonarPing() {
    try {
      if (typeof playRetroTone === 'function') {
        playRetroTone(880, 'sine', 0.22);
        setTimeout(() => playRetroTone(1200, 'sine', 0.15), 180);
      }
    } catch (e) {}
  }

  function playWaterSplash() {
    try {
      if (typeof playRetroTone === 'function') {
        playRetroTone(190, 'sine', 0.12);
        setTimeout(() => playRetroTone(130, 'sine', 0.2), 70);
      }
    } catch (e) {}
  }

  function playExplosionHit() {
    try {
      if (typeof playRetroTone === 'function') {
        playRetroTone(140, 'triangle', 0.25);
        setTimeout(() => playRetroTone(90, 'sawtooth', 0.35), 80);
      }
      if (navigator.vibrate) try { navigator.vibrate([100, 50, 120]); } catch (e) {}
    } catch (e) {}
  }

  function playShipSunkFanfare() {
    try {
      if (typeof playRetroTone === 'function') {
        playRetroTone(300, 'triangle', 0.12);
        setTimeout(() => playRetroTone(420, 'triangle', 0.14), 100);
        setTimeout(() => playRetroTone(580, 'triangle', 0.28), 220);
      }
      if (navigator.vibrate) try { navigator.vibrate([120, 60, 180]); } catch (e) {}
    } catch (e) {}
  }

  function sendLiveMsg(data) {
    try {
      if (window._liveConnection && window._liveConnection.open) {
        window._liveConnection.send(data);
      }
    } catch (e) {
      console.warn('Error al transmitir datos de Batalla Naval por WebRTC:', e);
    }
  }

  function openBattleshipGame(forceSolo) {
    if (typeof closeGameModal === 'function') closeGameModal(true);

    var modal = window.gameModal || document.getElementById('gameModal');
    var title = window.gameTitle || document.getElementById('gameTitle');
    var content = window.gameContent || document.getElementById('gameContent');

    if (title) title.textContent = '🚢 MSN Games - Hundir la Flota: Batalla Naval';

    if (modal) {
      var win = modal.querySelector('.game-window');
      if (win) {
        win.style.maxWidth = '440px';
        win.style.width = '96vw';
      }
    }
    if (content) {
      content.style.padding = '8px 8px';
      content.style.gap = '4px';
      content.style.overflowY = 'auto';
      content.style.maxHeight = '88vh';
    }

    const isLive = !forceSolo && !!(window._liveConnection && window._liveConnection.open);
    const isChimpi = !!window._isChimpiMode;
    const myName = isChimpi ? 'Chimpi' : 'Pinchi';
    const mySymbol = isChimpi ? '🐷' : '🐧';
    const opponentName = isChimpi ? 'Pinchi' : 'Chimpi';
    const opponentSymbol = isChimpi ? '🐧' : '🐷';

    window._activeLiveGame = isLive ? 'Hundir la Flota' : null;

    // Estado del juego local
    let myFleet = generateRandomFleet();
    let myReady = false;
    let opponentReady = false;
    let gameStarted = false;
    let gameOver = false;
    let currentTurn = null; // Se sortea aleatoriamente al comenzar la batalla

    // Registro de cuadrículas de disparos
    // attackRadar[idx]: null | 'water' | 'hit' | 'sunk'
    const attackRadar = Array(BOARD_SIZE * BOARD_SIZE).fill(null);
    // defenseShotsReceived[idx]: null | 'water' | 'hit' | 'sunk'
    const defenseShotsReceived = Array(BOARD_SIZE * BOARD_SIZE).fill(null);

    // Torpedo especial en cruz (1 por ronda) + Sonar Escáner 3x3 (1 inicial +1 si hundes el Submarino de 1 casilla)
    let crossTorpedoesLeft = 1;
    let crossModeActive = false;
    let sonarUsesLeft = 1;
    let sonarModeActive = false;
    const sonarHints = {};
    const enemySunkIds = new Set();
    let defenseZoomed = false;

    // IA Offline (Chimpi el Cerdito)
    let aiFleet = isLive ? null : generateRandomFleet();
    let aiAttackPool = Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, i) => i);
    let aiTargetQueue = [];

    function renderMainLayout() {
      if (!content) return;

      content.innerHTML = `
        <style>
          @keyframes bs-fire-pulse {
            0% { transform: scale(1); filter: drop-shadow(0 0 2px #ffeb3b); }
            50% { transform: scale(1.08); filter: drop-shadow(0 0 6px #ff5722); }
            100% { transform: scale(1); filter: drop-shadow(0 0 2px #ff9800); }
          }
          @keyframes bs-sunk-pulse {
            0% { transform: scale(0.9); }
            50% { transform: scale(1.1); filter: drop-shadow(0 0 8px #ff1744); }
            100% { transform: scale(1); }
          }
          @keyframes bs-board-shake {
            0%, 100% { transform: translate(0, 0); }
            20% { transform: translate(-4px, 3px); }
            40% { transform: translate(4px, -3px); }
            60% { transform: translate(-3px, -2px); }
            80% { transform: translate(3px, 2px); }
          }
          @keyframes bs-cross-flash {
            0% { background: #fef08a !important; transform: scale(1.18); box-shadow: 0 0 12px #f59e0b; }
            60% { background: #f97316 !important; transform: scale(1.06); box-shadow: 0 0 8px #ef4444; }
            100% { transform: scale(1); }
          }
          .bs-board-card.bs-shake {
            animation: bs-board-shake 0.36s ease-in-out;
          }
          .bs-cell.cross-flash {
            animation: bs-cross-flash 0.42s ease-out;
          }
          .bs-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            max-width: 420px;
            margin: 0 auto;
            color: #111;
            font-family: inherit;
            box-sizing: border-box;
          }
          .bs-header {
            text-align: center;
            margin-bottom: 4px;
          }
          .bs-status-badge {
            font-size: 12px;
            font-weight: bold;
            padding: 4px 10px;
            border-radius: 6px;
            margin: 3px 0 6px 0;
            display: inline-block;
            transition: all 0.2s;
            box-shadow: 0 1px 3px rgba(0,0,0,0.08);
          }
          .bs-boards-wrapper {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 8px;
            width: 100%;
            margin: 2px 0;
          }
          .bs-board-card {
            background: #f8fbff;
            border: 1.5px solid #a4c9f5;
            border-radius: 8px;
            padding: 6px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.08);
            text-align: center;
            box-sizing: border-box;
            width: 100%;
            max-width: 400px;
          }
          .bs-board-card.bs-cross-armed {
            border-color: #ef4444;
            box-shadow: 0 0 12px rgba(239, 68, 68, 0.35);
            background: #fff5f5;
          }
          .bs-board-card.bs-sonar-armed {
            border-color: #0284c7;
            box-shadow: 0 0 12px rgba(2, 132, 199, 0.35);
            background: #f0f9ff;
          }
          .bs-board-title {
            font-size: 11px;
            font-weight: bold;
            color: #004a9f;
            margin-bottom: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
          }
          .bs-zoom-btn {
            background: #e0f2fe;
            border: 1px solid #7dd3fc;
            border-radius: 6px;
            padding: 1px 6px;
            font-size: 10px;
            cursor: pointer;
            color: #0369a1;
            font-weight: bold;
          }
          .bs-grid-wrap {
            display: inline-grid;
            grid-template-columns: 14px auto;
            grid-template-rows: 13px auto;
            gap: 2px;
            margin: 0 auto;
            align-items: center;
          }
          .bs-col-labels {
            grid-column: 2;
            grid-row: 1;
            display: grid;
            grid-template-columns: repeat(10, clamp(25px, 7.6vw, 31px));
            gap: 2px;
            font-size: 9px;
            font-weight: bold;
            color: #475569;
            text-align: center;
          }
          .bs-row-labels {
            grid-column: 1;
            grid-row: 2;
            display: grid;
            grid-template-rows: repeat(10, clamp(25px, 7.6vw, 31px));
            gap: 2px;
            font-size: 9px;
            font-weight: bold;
            color: #475569;
            align-items: center;
            text-align: center;
          }
          .bs-grid {
            grid-column: 2;
            grid-row: 2;
            display: grid;
            grid-template-columns: repeat(10, clamp(25px, 7.6vw, 31px));
            grid-template-rows: repeat(10, clamp(25px, 7.6vw, 31px));
            gap: 2px;
            background: #002b5c;
            padding: 3px;
            border-radius: 6px;
            box-shadow: inset 0 0 6px rgba(0,0,0,0.5);
            margin: 0 auto;
            width: fit-content;
          }
          .bs-grid.bs-grid-defense {
            grid-template-columns: repeat(10, 17px);
            grid-template-rows: repeat(10, 17px);
            gap: 1.5px;
            padding: 3px;
          }
          .bs-grid.bs-grid-defense.zoomed {
            grid-template-columns: repeat(10, clamp(23px, 7vw, 28px));
            grid-template-rows: repeat(10, clamp(23px, 7vw, 28px));
            gap: 2px;
          }
          .bs-grid.bs-grid-defense .bs-cell {
            font-size: 9px;
            border-radius: 2.5px;
            cursor: default;
          }
          .bs-grid.bs-grid-defense.zoomed .bs-cell {
            font-size: 12px;
          }
          .bs-grid.bs-grid-defense .bs-cell:hover {
            transform: none;
          }
          .bs-cell {
            background: #0f4c81;
            border-radius: 3.5px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            cursor: pointer;
            user-select: none;
            transition: background 0.15s, transform 0.1s;
          }
          .bs-cell.sonar-hint {
            background: #0369a1;
            border: 1px dashed #7dd3fc;
            color: #fef08a;
            font-size: 10px;
            font-weight: 900;
          }
          .bs-cell.sonar-hint.sonar-on-ship {
            background: #c2410c;
            border: 1.5px solid #fbbf24;
            color: #ffffff;
            box-shadow: inset 0 0 6px rgba(251, 191, 36, 0.55);
          }
          .bs-cell.mine-cell {
            background: #475569;
            border: 1px solid #94a3b8;
          }
          .bs-cell.mine-exploded {
            background: #7c2d12;
            border: 1px solid #f97316;
            cursor: default;
          }
          .bs-torpedo-bar {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
            margin: 4px 0 4px;
          }
          .bs-cross-btn, .bs-sonar-btn {
            border: none;
            border-radius: 999px;
            padding: 5px 10px;
            font-size: 10.5px;
            font-weight: bold;
            cursor: pointer;
            color: #fff;
            transition: transform 0.15s, opacity 0.15s;
          }
          .bs-cross-btn {
            background: linear-gradient(90deg, #dc2626, #ea580c);
            box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
          }
          .bs-sonar-btn {
            background: linear-gradient(90deg, #0284c7, #06b6d4);
            box-shadow: 0 2px 6px rgba(2, 132, 199, 0.35);
          }
          .bs-cross-btn.armed {
            background: linear-gradient(90deg, #b91c1c, #f59e0b);
            transform: scale(1.04);
            box-shadow: 0 0 12px rgba(245, 158, 11, 0.7);
          }
          .bs-sonar-btn.armed {
            background: linear-gradient(90deg, #0369a1, #22d3ee);
            transform: scale(1.04);
            box-shadow: 0 0 12px rgba(34, 211, 238, 0.7);
          }
          .bs-cross-btn:disabled, .bs-sonar-btn:disabled {
            background: #9ca3af;
            box-shadow: none;
            opacity: 0.7;
            cursor: default;
          }
          .bs-enemy-fleet-bar {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 4px;
            margin-top: 5px;
          }
          .bs-fleet-chip {
            font-size: 10px;
            padding: 2px 6px;
            border-radius: 999px;
            background: #e0f2fe;
            color: #0c4a6e;
            border: 1px solid #bae6fd;
            font-weight: bold;
          }
          .bs-fleet-chip.sunk {
            background: #fee2e2;
            color: #991b1b;
            border-color: #fecaca;
            text-decoration: line-through;
            opacity: 0.75;
          }
          .bs-cell:hover:not(.shot) {
            background: #196fba;
            transform: scale(1.05);
          }
          .bs-cell.water {
            background: #2574a9 !important;
            box-shadow: inset 0 0 3px rgba(0,0,0,0.2);
            cursor: default;
          }
          .bs-cell.hit {
            background: linear-gradient(135deg, #ff6b35, #e64a19) !important;
            box-shadow: 0 0 6px #ff5722, inset 0 0 3px rgba(0,0,0,0.3) !important;
            border: 1px solid #ffab91;
            animation: bs-fire-pulse 1s infinite alternate;
            cursor: default;
          }
          .bs-cell.sunk {
            background: linear-gradient(135deg, #b71c1c, #263238) !important;
            box-shadow: 0 0 8px rgba(255, 23, 68, 0.8), inset 0 0 4px rgba(0,0,0,0.6) !important;
            border: 1.5px solid #ff5252 !important;
            animation: bs-sunk-pulse 0.5s ease-out;
            cursor: default;
          }
          .bs-cell.ship {
            background: #2ecc71;
            box-shadow: inset 0 0 3px rgba(0,0,0,0.3);
          }
          .bs-actions {
            margin-top: 8px;
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center;
          }
          .bs-actions .msn-game-launch-btn {
            padding: 5px 12px !important;
            font-size: 12px !important;
          }
        </style>

        <div class="bs-container">
          <div class="bs-header">
            <div style="font-weight:bold;font-size:14px;">
              🚢 Hundir la Flota: Pinchi (🐧) vs Chimpi (🐷)
            </div>
            <div id="bsSubHeader" style="font-size:11px;color:#555;">
              ${isLive ? '<b style="color:#28a745;">🟢 ¡BATALLA NAVAL EN DIRECTO REAL!</b>' : '👤 Modo Entrenamiento vs Chimpi (IA)'}
            </div>
            <div id="bsStatusBadge" class="bs-status-badge" style="background:#eef6ff;color:#0078d7;border:1px solid #70a1ff;">
              ⚓ Fase 1: Posiciona tu flota naval
            </div>
          </div>

          <div id="bsSetupControls" style="margin-bottom:6px;text-align:center;">
            <div style="font-size:11px;color:#444;margin-bottom:4px;">
              Reorganiza tus 6 barcos (10×10) + 💣 1 Mina Naval o confirma:
            </div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
              <button id="bsRerollFleetBtn" class="msn-game-launch-btn" style="padding:5px 12px;font-size:11px;background:#17a2b8;">
                🎲 Barajar Flota
              </button>
              <button id="bsReadyBtn" class="msn-game-launch-btn" style="padding:6px 14px;font-size:12px;font-weight:bold;background:#28a745;">
                ⚓ ¡Zarpar a la Batalla!
              </button>
            </div>
          </div>

          <div class="bs-boards-wrapper">
            <!-- Tablero 1 (ARRIBA COMPACTO): Tu Flota Defensiva (Mini-Radar siempre visible) -->
            <div class="bs-board-card" id="bsDefenseCard">
              <div class="bs-board-title">
                <span>🛡️ Tu Flota (${myName} ${mySymbol})</span>
                <button id="bsZoomDefenseBtn" class="bs-zoom-btn" type="button">🔍 Ampliar</button>
              </div>
              <div class="bs-grid bs-grid-defense" id="bsDefenseGrid"></div>
              <div id="bsDefenseSubtext" style="font-size:10px;color:#666;margin-top:3px;">
                6 barcos + 💣 1 Mina Naval (15 casillas)
              </div>
            </div>

            <!-- Tablero 2 (ABAJO TÁCTIL): Radar de Ataque contra el enemigo -->
            <div class="bs-board-card" id="bsRadarCard" style="display:none;">
              <div class="bs-board-title">
                🎯 Radar de Ataque (${opponentName} ${opponentSymbol})
              </div>
              <div class="bs-torpedo-bar">
                <button id="bsSonarBtn" class="bs-sonar-btn" type="button">
                  📡 Sonar 3×3 (1)
                </button>
                <button id="bsCrossTorpedoBtn" class="bs-cross-btn" type="button">
                  🚀 Super Torpedo (1)
                </button>
              </div>
              <div class="bs-grid-wrap">
                <div class="bs-col-labels">${COLS.map(c => `<span>${c}</span>`).join('')}</div>
                <div class="bs-row-labels">${ROWS.map(r => `<span>${r}</span>`).join('')}</div>
                <div class="bs-grid" id="bsRadarGrid"></div>
              </div>
              <div id="bsRadarHelper" style="font-size:10px;color:#666;margin-top:4px;">
                Toca una casilla para disparar, escanea con Sonar o lanza el Super Torpedo 🚀
              </div>
              <div class="bs-enemy-fleet-bar" id="bsEnemyFleetBar"></div>
            </div>
          </div>

          <div class="bs-actions">
            <button class="msn-game-launch-btn" style="background:#6c757d;" onclick="if(window.restartLiveBattleshipGame) window.restartLiveBattleshipGame(); else openBattleshipGame();">
              Reiniciar Batalla 🔄
            </button>
            ${typeof hubBackBtnHtml === 'function' ? hubBackBtnHtml() : ''}
          </div>
        </div>
      `;

      bindSetupEvents();
      drawDefenseBoard();
    }

    function bindSetupEvents() {
      const rerollBtn = document.getElementById('bsRerollFleetBtn');
      if (rerollBtn) {
        rerollBtn.onclick = () => {
          if (myReady || gameStarted) return;
          myFleet = generateRandomFleet();
          drawDefenseBoard();
          playSonarPing();
        };
      }

      const readyBtn = document.getElementById('bsReadyBtn');
      if (readyBtn) {
        readyBtn.onclick = () => {
          if (myReady) return;
          myReady = true;
          readyBtn.disabled = true;
          readyBtn.style.opacity = '0.6';
          readyBtn.innerHTML = '✅ Flota Lista (Esperando)';
          playSonarPing();

          if (isLive) {
            // Notificar al rival vía WebRTC
            sendLiveMsg({ type: 'bs_ready' });
            updateLiveStatusBadge();
            checkBothReady();
          } else {
            // Modo solitario: IA siempre lista de inmediato
            opponentReady = true;
            checkBothReady();
          }
        };
      }

      const zoomBtn = document.getElementById('bsZoomDefenseBtn');
      if (zoomBtn) {
        zoomBtn.onclick = () => {
          defenseZoomed = !defenseZoomed;
          const grid = document.getElementById('bsDefenseGrid');
          if (grid) grid.classList.toggle('zoomed', defenseZoomed);
          zoomBtn.textContent = defenseZoomed ? '🔎 Minimizar' : '🔍 Ampliar';
        };
      }

      const sonarBtn = document.getElementById('bsSonarBtn');
      if (sonarBtn) {
        sonarBtn.onclick = () => {
          if (!gameStarted || gameOver || sonarUsesLeft <= 0) return;
          if (currentTurn !== mySymbol) {
            const helper = document.getElementById('bsRadarHelper');
            if (helper) helper.textContent = '⏳ Espera tu turno para usar el Sonar 3×3.';
            return;
          }
          sonarModeActive = !sonarModeActive;
          if (sonarModeActive) crossModeActive = false;
          updateWeaponsUI();
          playSonarPing();
        };
      }

      const crossBtn = document.getElementById('bsCrossTorpedoBtn');
      if (crossBtn) {
        crossBtn.onclick = () => {
          if (!gameStarted || gameOver || crossTorpedoesLeft <= 0) return;
          if (currentTurn !== mySymbol) {
            const helper = document.getElementById('bsRadarHelper');
            if (helper) helper.textContent = '⏳ Espera tu turno para armar el Super Torpedo.';
            return;
          }
          crossModeActive = !crossModeActive;
          if (crossModeActive) sonarModeActive = false;
          updateWeaponsUI();
          playSonarPing();
        };
      }
    }

    function getCrossCells(centerIdx) {
      const r = Math.floor(centerIdx / BOARD_SIZE);
      const c = centerIdx % BOARD_SIZE;
      const set = new Set();
      for (let col = 0; col < BOARD_SIZE; col++) {
        set.add(r * BOARD_SIZE + col);
      }
      for (let row = 0; row < BOARD_SIZE; row++) {
        set.add(row * BOARD_SIZE + c);
      }
      return Array.from(set);
    }

    function getSonarBoxCells(centerIdx) {
      const r = Math.floor(centerIdx / BOARD_SIZE);
      const c = centerIdx % BOARD_SIZE;
      const list = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            list.push(nr * BOARD_SIZE + nc);
          }
        }
      }
      return list;
    }

    function updateWeaponsUI() {
      const crossBtn = document.getElementById('bsCrossTorpedoBtn');
      const sonarBtn = document.getElementById('bsSonarBtn');
      const card = document.getElementById('bsRadarCard');
      const helper = document.getElementById('bsRadarHelper');

      if (card) {
        card.classList.toggle('bs-cross-armed', crossModeActive);
        card.classList.toggle('bs-sonar-armed', sonarModeActive);
      }

      if (sonarBtn) {
        if (sonarUsesLeft <= 0) {
          sonarBtn.disabled = true;
          sonarBtn.classList.remove('armed');
          sonarBtn.textContent = '📡 Sonar (0)';
        } else if (sonarModeActive) {
          sonarBtn.disabled = false;
          sonarBtn.classList.add('armed');
          sonarBtn.textContent = '📡 SONAR ACTIVO (Cancelar)';
        } else {
          sonarBtn.disabled = false;
          sonarBtn.classList.remove('armed');
          sonarBtn.textContent = `📡 Sonar 3×3 (${sonarUsesLeft})`;
        }
      }

      if (crossBtn) {
        if (crossTorpedoesLeft <= 0) {
          crossBtn.disabled = true;
          crossBtn.classList.remove('armed');
          crossBtn.textContent = '🚀 Super Torpedo (Usado)';
        } else if (crossModeActive) {
          crossBtn.disabled = false;
          crossBtn.classList.add('armed');
          crossBtn.textContent = '🎯 SUPER TORPEDO (Cancelar)';
        } else {
          crossBtn.disabled = false;
          crossBtn.classList.remove('armed');
          crossBtn.textContent = `🚀 Super Torpedo (${crossTorpedoesLeft})`;
        }
      }

      if (helper) {
        if (crossModeActive) {
          helper.textContent = '💥 ¡Super Torpedo armado! Arrasará TODA la fila y columna de punta a punta.';
        } else if (sonarModeActive) {
          helper.textContent = '📡 Toca una zona: escaneará 3×3 casillas y te dirá cuántos barcos hay.';
        } else {
          helper.textContent = 'Toca para disparar · Hunde el Submarino (1 casilla) para ganar +1 Sonar ⚓';
        }
      }
    }

    function drawEnemyFleetBar() {
      const bar = document.getElementById('bsEnemyFleetBar');
      if (!bar) return;
      bar.innerHTML = SHIPS_SPEC.map(s => {
        const isSunk = enemySunkIds.has(s.id);
        return `<span class="bs-fleet-chip ${isSunk ? 'sunk' : ''}">${s.icon} ${s.size}</span>`;
      }).join('');
    }

    function updateLiveStatusBadge() {
      const badge = document.getElementById('bsStatusBadge');
      if (!badge) return;

      if (!gameStarted) {
        if (myReady && !opponentReady) {
          badge.style.background = '#fff3cd';
          badge.style.color = '#856404';
          badge.style.borderColor = '#ffeeba';
          badge.innerHTML = `⏳ Esperando a que <b>${opponentName}</b> confirme su flota...`;
        } else if (!myReady && opponentReady) {
          badge.style.background = '#d1ecf1';
          badge.style.color = '#0c5460';
          badge.style.borderColor = '#bee5eb';
          badge.innerHTML = `🔔 ¡<b>${opponentName}</b> ya está listo! Confirma tu flota para zarpar.`;
        }
      } else {
        updateBattleTurnUI(false);
      }
    }

    function checkBothReady() {
      if (myReady && opponentReady && !gameStarted) {
        gameStarted = true;
        playSonarPing();

        // 1. Elección aleatoria de quién abre fuego (50% Pinchi 🐧 / 50% Chimpi 🐷)
        if (isLive) {
          if (!isChimpi) {
            // Pinchi (anfitriona) realiza el sorteo y lo transmite al rival por WebRTC
            currentTurn = Math.random() < 0.5 ? '🐧' : '🐷';
            sendLiveMsg({ type: 'bs_start_turn', firstTurn: currentTurn });
          }
        } else {
          // Modo offline vs IA
          currentTurn = Math.random() < 0.5 ? '🐧' : '🐷';
        }

        // Ocultar controles de preparación y mostrar radar de ataque
        const setupControls = document.getElementById('bsSetupControls');
        if (setupControls) setupControls.style.display = 'none';

        const radarCard = document.getElementById('bsRadarCard');
        if (radarCard) {
          radarCard.style.display = 'block';
          const statusBadge = document.getElementById('bsStatusBadge');
          const radarTitle = radarCard.querySelector('.bs-board-title');
          if (statusBadge && radarTitle) {
            statusBadge.style.margin = '4px 0 6px 0';
            radarCard.insertBefore(statusBadge, radarTitle.nextSibling);
          }
        }

        const defenseSubtext = document.getElementById('bsDefenseSubtext');
        if (defenseSubtext) defenseSubtext.textContent = 'Observa los torpedos del rival y tu 💣 Mina Naval aquí 🌊';

        drawRadarBoard();
        drawEnemyFleetBar();
        updateWeaponsUI();
        updateBattleTurnUI(true);

        // Si en solitario el sorteo favorece a Chimpi IA, Chimpi abre fuego
        if (!isLive && currentTurn === '🐷') {
          setTimeout(aiTakeTurn, 1200);
        }
      }
    }

    function updateBattleTurnUI(isInitial) {
      const badge = document.getElementById('bsStatusBadge');
      if (!badge || gameOver) return;

      if (!currentTurn) {
        badge.style.background = '#eef6ff';
        badge.style.color = '#0078d7';
        badge.style.borderColor = '#70a1ff';
        badge.innerHTML = `🎲 Sorteando turno de combate...`;
        return;
      }

      const isMyTurn = currentTurn === mySymbol;
      const starterPrefix = isInitial ? '🎲 <b>¡Sorteo inicial!</b> ' : '';

      if (isMyTurn) {
        badge.style.background = '#d4edda';
        badge.style.color = '#155724';
        badge.style.borderColor = '#c3e6cb';
        badge.innerHTML = `${starterPrefix}✨ <b>¡Tu turno de disparo, ${myName}!</b> Elige una coordenada en el radar 🎯`;
      } else {
        badge.style.background = '#f8f9fa';
        badge.style.color = '#6c757d';
        badge.style.borderColor = '#dee2e6';
        badge.innerHTML = `${starterPrefix}⏳ <b>Turno de ${opponentName} ${opponentSymbol}</b> (Apuntando sus torpedos...)`;
      }
    }

    // Dibujar tablero propio con barcos
    function drawDefenseBoard() {
      const grid = document.getElementById('bsDefenseGrid');
      if (!grid) return;
      grid.innerHTML = '';

      for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'bs-cell';
        const shipId = myFleet.board[i];
        const shotState = defenseShotsReceived[i];

        if (shotState === 'sunk') {
          cell.className += ' sunk';
          cell.innerHTML = '💥';
        } else if (shotState === 'hit') {
          cell.className += ' hit';
          cell.innerHTML = '🔥';
        } else if (shotState === 'mine') {
          cell.className += ' mine-exploded';
          cell.innerHTML = '💣';
        } else if (shotState === 'water') {
          cell.className += ' water';
          cell.innerHTML = '💧';
        } else if (shipId) {
          cell.className += ' ship';
          const spec = SHIPS_SPEC.find(s => s.id === shipId);
          cell.innerHTML = spec ? spec.icon : '⛵';
        } else if (i === myFleet.mineIdx) {
          cell.className += ' mine-cell';
          cell.innerHTML = '💣';
        } else {
          cell.innerHTML = '';
        }
        grid.appendChild(cell);
      }
    }

    // Dibujar radar de ataque
    function drawRadarBoard() {
      const grid = document.getElementById('bsRadarGrid');
      if (!grid) return;
      grid.innerHTML = '';

      for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'bs-cell';
        const shot = attackRadar[i];

        if (shot === 'sunk') {
          cell.className += ' sunk';
          cell.innerHTML = '💥';
        } else if (shot === 'hit') {
          cell.className += ' hit';
          cell.innerHTML = '🔥';
        } else if (shot === 'mine') {
          cell.className += ' mine-exploded';
          cell.innerHTML = '💣';
        } else if (shot === 'water') {
          cell.className += ' water';
          cell.innerHTML = '💧';
        } else {
          if (sonarHints[i] !== undefined) {
            const hint = typeof sonarHints[i] === 'object' ? sonarHints[i] : { count: sonarHints[i], onShip: false };
            cell.className += hint.onShip ? ' sonar-hint sonar-on-ship' : ' sonar-hint';
            cell.innerHTML = String(hint.count);
          } else {
            cell.innerHTML = '';
          }
          cell.addEventListener('click', () => handlePlayerShot(i));
        }
        grid.appendChild(cell);
      }
    }

    // Procesar disparo del jugador local
    function handlePlayerShot(idx) {
      if (!gameStarted || gameOver) return;
      if (currentTurn !== mySymbol) return;

      if (sonarModeActive && sonarUsesLeft > 0) {
        sonarUsesLeft--;
        sonarModeActive = false;
        updateWeaponsUI();
        const boxCells = getSonarBoxCells(idx);
        if (isLive) {
          sendLiveMsg({
            type: 'bs_shot',
            cellIdx: idx,
            isSonar: true,
            cells: boxCells,
            shooter: mySymbol
          });
        } else {
          evaluateSonarOnAiFleet(idx, boxCells);
        }
        return;
      }

      if (crossModeActive && crossTorpedoesLeft > 0) {
        const crossCells = getCrossCells(idx).filter(c => attackRadar[c] === null);
        if (crossCells.length === 0) return;

        crossTorpedoesLeft = 0;
        crossModeActive = false;
        updateWeaponsUI();

        animateSuperTorpedoCross(idx, () => {
          if (isLive) {
            sendLiveMsg({
              type: 'bs_shot',
              cellIdx: idx,
              isCross: true,
              cells: crossCells,
              shooter: mySymbol
            });
          } else {
            evaluateCrossShotAgainstAiFleet(crossCells);
          }
        });
        return;
      }

      if (attackRadar[idx] !== null) return;

      if (isLive) {
        // Enviar disparo al rival por WebRTC
        sendLiveMsg({
          type: 'bs_shot',
          cellIdx: idx,
          shooter: mySymbol
        });
      } else {
        // Modo offline contra Chimpi IA
        evaluateShotAgainstAiFleet(idx);
      }
    }

    function animateSuperTorpedoCross(centerIdx, onDone) {
      const grid = document.getElementById('bsRadarGrid');
      const card = document.getElementById('bsRadarCard');
      const cells = grid ? grid.children : null;
      const cr = Math.floor(centerIdx / BOARD_SIZE);
      const cc = centerIdx % BOARD_SIZE;

      if (card) {
        card.classList.remove('bs-shake');
        void card.offsetWidth;
        card.classList.add('bs-shake');
      }
      if (navigator.vibrate) try { navigator.vibrate([70, 30, 110, 30, 160]); } catch (e) {}

      let maxDist = Math.max(cr, BOARD_SIZE - 1 - cr, cc, BOARD_SIZE - 1 - cc);
      for (let d = 0; d <= maxDist; d++) {
        setTimeout(() => {
          const ring = [];
          if (d === 0) {
            ring.push(centerIdx);
          } else {
            if (cr - d >= 0) ring.push((cr - d) * BOARD_SIZE + cc);
            if (cr + d < BOARD_SIZE) ring.push((cr + d) * BOARD_SIZE + cc);
            if (cc - d >= 0) ring.push(cr * BOARD_SIZE + (cc - d));
            if (cc + d < BOARD_SIZE) ring.push(cr * BOARD_SIZE + (cc + d));
          }
          ring.forEach(i => {
            if (cells && cells[i]) {
              cells[i].classList.add('cross-flash');
              if (attackRadar[i] === null) cells[i].innerHTML = '🔥';
            }
          });
          try {
            if (typeof playRetroTone === 'function') {
              playRetroTone(220 + d * 45, 'sawtooth', 0.08);
            }
          } catch (e) {}
        }, d * 36);
      }

      setTimeout(() => {
        if (card) card.classList.remove('bs-shake');
        if (typeof onDone === 'function') onDone();
      }, (maxDist + 2) * 36);
    }

    function registerSunkShip(sunkShipId) {
      if (!sunkShipId) return false;
      enemySunkIds.add(sunkShipId);
      drawEnemyFleetBar();
      if (sunkShipId === 'sub') {
        sonarUsesLeft++;
        updateWeaponsUI();
        return true;
      }
      return false;
    }

    function applySonarHint(centerIdx, count, onShip) {
      sonarHints[centerIdx] = { count, onShip: !!onShip };
      drawRadarBoard();
      playSonarPing();
      const badge = document.getElementById('bsStatusBadge');
      if (badge && !gameOver) {
        if (onShip) {
          badge.style.background = '#ffedd5';
          badge.style.color = '#9a3412';
          badge.style.borderColor = '#fdba74';
          badge.innerHTML = `📡🎯 <b>¡SONAR 3×3 SOBRE OBJETIVO!</b> ¡Justo encima de un barco! (<b>${count}</b> casilla(s) en la zona). ¡Sigue siendo tu turno!`;
        } else {
          badge.style.background = '#e0f2fe';
          badge.style.color = '#0369a1';
          badge.style.borderColor = '#7dd3fc';
          badge.innerHTML = count > 0
            ? `📡 <b>¡SONAR 3×3!</b> Detectadas <b>${count}</b> casilla(s) de barco en esa zona. ¡Sigue siendo tu turno!`
            : `📡 <b>¡SONAR 3×3!</b> Zona despejada (0 barcos alrededor). ¡Sigue siendo tu turno!`;
        }
      }
    }

    function evaluateSonarOnAiFleet(centerIdx, boxCells) {
      let count = 0;
      boxCells.forEach(c => {
        if (aiFleet.board[c] !== null && attackRadar[c] === null) count++;
      });
      const onShip = aiFleet.board[centerIdx] !== null && attackRadar[centerIdx] === null;
      applySonarHint(centerIdx, count, onShip);
    }

    function applyCrossOutcomesOnRadar(outcomes) {
      let hits = 0;
      let sunks = 0;
      let lastSunkName = null;
      let bonusSonar = false;

      outcomes.forEach(o => {
        if (o.result === 'sunk') {
          sunks++;
          lastSunkName = o.sunkShipName || lastSunkName;
          if (registerSunkShip(o.sunkShipId)) bonusSonar = true;
          if (Array.isArray(o.sunkShipCells)) {
            o.sunkShipCells.forEach(c => (attackRadar[c] = 'sunk'));
          } else {
            attackRadar[o.cellIdx] = 'sunk';
          }
        } else if (o.result === 'hit') {
          hits++;
          attackRadar[o.cellIdx] = 'hit';
        } else if (o.result === 'mine') {
          attackRadar[o.cellIdx] = 'mine';
        } else {
          attackRadar[o.cellIdx] = 'water';
        }
      });

      drawRadarBoard();

      const badge = document.getElementById('bsStatusBadge');
      const bonusMsg = bonusSonar ? ' 📡 <b>(+1 Sonar por Submarino!)</b>' : '';
      if (sunks > 0) {
        playShipSunkFanfare();
        if (badge && !gameOver) {
          badge.style.background = '#f8d7da';
          badge.style.color = '#721c24';
          badge.style.borderColor = '#f5c6cb';
          badge.innerHTML = `🚀💥 <b>¡SUPER TORPEDO DEVASTADOR!</b> ¡Hundiste ${sunks > 1 ? sunks + ' barcos' : 'el ' + (lastSunkName || 'barco')}!${bonusMsg} Pasa el turno.`;
        }
      } else if (hits > 0) {
        playExplosionHit();
        if (badge && !gameOver) {
          badge.style.background = '#fff3cd';
          badge.style.color = '#856404';
          badge.style.borderColor = '#ffeeba';
          badge.innerHTML = `🚀🔥 <b>¡SUPER TORPEDO!</b> ¡${hits} impacto(s) directo(s)! Pasa el turno.`;
        }
      } else {
        playWaterSplash();
        if (badge && !gameOver) {
          badge.style.background = '#eef6ff';
          badge.style.color = '#0056b3';
          badge.style.borderColor = '#b8daff';
          badge.innerHTML = `🚀💧 <b>¡SUPER TORPEDO AL AGUA!</b> Ningún barco en esa fila ni columna. Pasa el turno.`;
        }
      }
      return sunks > 0 || hits > 0;
    }

    function evaluateCrossShotAgainstAiFleet(cells) {
      const outcomes = [];
      cells.forEach(idx => {
        if (attackRadar[idx] !== null) return;
        const shipId = aiFleet.board[idx];
        let result = 'water';
        let sunkShipId = null;
        let sunkShipName = null;
        let sunkShipCells = null;

        if (shipId) {
          result = 'hit';
          attackRadar[idx] = 'hit';
          const shipObj = aiFleet.ships.find(s => s.id === shipId);
          if (shipObj) {
            shipObj.hits.push(idx);
            if (shipObj.hits.length === shipObj.size) {
              result = 'sunk';
              sunkShipId = shipObj.id;
              sunkShipName = shipObj.name;
              sunkShipCells = shipObj.cells;
              shipObj.cells.forEach(c => (attackRadar[c] = 'sunk'));
            }
          }
        } else {
          attackRadar[idx] = 'water';
        }
        outcomes.push({ cellIdx: idx, result, sunkShipId, sunkShipName, sunkShipCells });
      });

      applyCrossOutcomesOnRadar(outcomes);

      const allSunk = aiFleet.ships.every(s => s.hits.length === s.size);
      if (allSunk) {
        handleGameOver('🐧');
        return;
      }

      // Al usar el Super Torpedo, siempre pasa el turno aunque haya habido impacto
      currentTurn = '🐷';
      updateBattleTurnUI(false);
      setTimeout(aiTakeTurn, 1000);
    }

    // Evaluación en modo offline
    function evaluateShotAgainstAiFleet(idx) {
      const shipId = aiFleet.board[idx];
      let result = 'water';
      let sunkShipId = null;
      let sunkShipName = null;
      let sunkShipCells = null;

      if (shipId) {
        result = 'hit';
        attackRadar[idx] = 'hit';
        const shipObj = aiFleet.ships.find(s => s.id === shipId);
        if (shipObj) {
          shipObj.hits.push(idx);
          if (shipObj.hits.length === shipObj.size) {
            result = 'sunk';
            sunkShipId = shipObj.id;
            sunkShipName = shipObj.name;
            sunkShipCells = shipObj.cells;
            // Todas las casillas del barco pasan a estado 'sunk'
            shipObj.cells.forEach(c => (attackRadar[c] = 'sunk'));
          }
        }
      } else {
        attackRadar[idx] = 'water';
      }

      applyShotResultOnRadar(idx, result, sunkShipName, sunkShipCells, sunkShipId);

      // Comprobar fin de partida offline
      const allSunk = aiFleet.ships.every(s => s.hits.length === s.size);
      if (allSunk) {
        handleGameOver('🐧');
        return;
      }

      // Si fue agua, pasa el turno a Chimpi IA; si fue tocado/hundido, el jugador repite disparo
      if (result === 'water') {
        currentTurn = '🐷';
        updateBattleTurnUI(false);
        setTimeout(aiTakeTurn, 1000);
      }
    }

    function applyShotResultOnRadar(idx, result, sunkShipName, sunkShipCells, sunkShipId) {
      let bonusSonar = false;
      if (result === 'sunk') {
        bonusSonar = registerSunkShip(sunkShipId);
        if (Array.isArray(sunkShipCells)) {
          sunkShipCells.forEach(c => (attackRadar[c] = 'sunk'));
        } else {
          attackRadar[idx] = 'sunk';
        }
      } else if (result === 'hit') {
        attackRadar[idx] = 'hit';
      } else if (result === 'mine') {
        attackRadar[idx] = 'mine';
      } else {
        attackRadar[idx] = 'water';
      }

      drawRadarBoard();

      if (result === 'mine') {
        playExplosionHit();
      } else if (result === 'water') {
        playWaterSplash();
        const badge = document.getElementById('bsStatusBadge');
        if (badge && !gameOver) {
          badge.style.background = '#eef6ff';
          badge.style.color = '#0056b3';
          badge.style.borderColor = '#b8daff';
          badge.innerHTML = `💧 ¡Agua! El torpedo cayó al mar. Pasa el turno.`;
        }
      } else if (result === 'sunk') {
        playShipSunkFanfare();
        const badge = document.getElementById('bsStatusBadge');
        const bonusMsg = bonusSonar ? ' 📡 <b>(+1 Sonar por Submarino!)</b>' : '';
        if (badge && !gameOver) {
          badge.style.background = '#f8d7da';
          badge.style.color = '#721c24';
          badge.style.borderColor = '#f5c6cb';
          badge.innerHTML = `💥 ¡HUNDIDO! ¡Has destruido el <b>${sunkShipName || 'barco'}</b> enemigo!${bonusMsg} 🚀 Repites turno.`;
        }
      } else {
        playExplosionHit();
        const badge = document.getElementById('bsStatusBadge');
        if (badge && !gameOver) {
          badge.style.background = '#fff3cd';
          badge.style.color = '#856404';
          badge.style.borderColor = '#ffeeba';
          badge.innerHTML = `🔥 ¡TOCADO! ¡Fuego en un barco enemigo! 🚀 Repites turno.`;
        }
      }
    }

    // Turno de la IA en solitario (Chimpi 🐷)
    function aiTakeTurn() {
      if (gameOver) return;

      let targetIdx = -1;
      if (aiTargetQueue.length > 0) {
        targetIdx = aiTargetQueue.shift();
      } else {
        const randomPos = Math.floor(Math.random() * aiAttackPool.length);
        targetIdx = aiAttackPool.splice(randomPos, 1)[0];
      }

      if (targetIdx === undefined || defenseShotsReceived[targetIdx] !== null) {
        if (aiAttackPool.length > 0) aiTakeTurn();
        return;
      }

      const shipId = myFleet.board[targetIdx];
      let result = 'water';
      let sunkShipName = null;

      if (shipId) {
        result = 'hit';
        defenseShotsReceived[targetIdx] = 'hit';

        const shipObj = myFleet.ships.find(s => s.id === shipId);
        if (shipObj) {
          shipObj.hits.push(targetIdx);
          if (shipObj.hits.length === shipObj.size) {
            result = 'sunk';
            sunkShipName = shipObj.name;
            // Marcar todas las casillas del barco hundido como 'sunk'
            shipObj.cells.forEach(c => (defenseShotsReceived[c] = 'sunk'));
            playShipSunkFanfare();
          } else {
            playExplosionHit();
          }
        } else {
          playExplosionHit();
        }

        // Si acierta, busca en las 4 direcciones vecinas
        const r = Math.floor(targetIdx / BOARD_SIZE);
        const c = targetIdx % BOARD_SIZE;
        const neighbors = [
          r > 0 ? (r - 1) * BOARD_SIZE + c : null,
          r < BOARD_SIZE - 1 ? (r + 1) * BOARD_SIZE + c : null,
          c > 0 ? r * BOARD_SIZE + (c - 1) : null,
          c < BOARD_SIZE - 1 ? r * BOARD_SIZE + (c + 1) : null
        ].filter(n => n !== null && defenseShotsReceived[n] === null);

        aiTargetQueue.push(...neighbors);
      } else {
        if (targetIdx === myFleet.mineIdx) {
          defenseShotsReceived[targetIdx] = 'mine';
          myFleet.mineIdx = -1;
          playExplosionHit();
          drawDefenseBoard();
          const badge = document.getElementById('bsStatusBadge');
          if (badge && !gameOver) {
            badge.style.background = '#fef3c7';
            badge.style.color = '#92400e';
            badge.style.borderColor = '#fcd34d';
            badge.innerHTML = '💣💥 <b>¡MINA NAVAL DETONADA!</b> Chimpi pierde turno y uno de sus barcos recibe un impacto.';
          }
          // Contraataque automático garantizado sobre una casilla intacta de un barco enemigo
          const enemyShipCells = [];
          for (let k = 0; k < BOARD_SIZE * BOARD_SIZE; k++) {
            if (aiFleet.board[k] !== null && attackRadar[k] === null) enemyShipCells.push(k);
          }
          currentTurn = '🐧';
          if (enemyShipCells.length > 0) {
            const hitCellIdx = enemyShipCells[Math.floor(Math.random() * enemyShipCells.length)];
            setTimeout(() => {
              if (!gameOver) evaluateShotAgainstAiFleet(hitCellIdx);
            }, 650);
          } else {
            updateBattleTurnUI(false);
          }
          return;
        }
        playWaterSplash();
      }

      drawDefenseBoard();

      // Comprobar si toda la flota del jugador ha sido destruida
      const myAllSunk = myFleet.ships.every(s =>
        s.cells.every(c => defenseShotsReceived[c] === 'sunk' || defenseShotsReceived[c] === 'hit')
      );

      if (myAllSunk) {
        handleGameOver('🐷');
        return;
      }

      if (result === 'hit' || result === 'sunk') {
        const badge = document.getElementById('bsStatusBadge');
        if (badge && !gameOver) {
          if (result === 'sunk') {
            badge.style.background = '#f8d7da';
            badge.style.color = '#721c24';
            badge.style.borderColor = '#f5c6cb';
            badge.innerHTML = `💥 ¡Chimpi ha hundido tu <b>${sunkShipName || 'barco'}</b>! 🐷 Chimpi repite turno...`;
          } else {
            badge.style.background = '#fff3cd';
            badge.style.color = '#856404';
            badge.style.borderColor = '#ffeeba';
            badge.innerHTML = `🔥 ¡Chimpi ha tocado uno de tus barcos! 🐷 Chimpi repite turno...`;
          }
        }
        // La IA repite turno al acertar o hundir
        setTimeout(aiTakeTurn, 1000);
      } else {
        // Vuelve el turno a Pinchi
        currentTurn = '🐧';
        updateBattleTurnUI(false);
      }
    }

    // Fin de partida
    function handleGameOver(winnerSymbol) {
      if (gameOver) return;
      gameOver = true;
      window._activeLiveGame = null;

      const badge = document.getElementById('bsStatusBadge');
      const isWinner = winnerSymbol === mySymbol;

      if (badge) {
        badge.style.display = 'block';
        if (isWinner) {
          badge.style.background = '#d4edda';
          badge.style.color = '#155724';
          badge.style.borderColor = '#c3e6cb';
          badge.innerHTML = `🏆 <b>¡VICTORIA NAVAL!</b> Has hundido toda la flota enemiga 🎉`;
        } else {
          badge.style.background = '#f8d7da';
          badge.style.color = '#721c24';
          badge.style.borderColor = '#f5c6cb';
          badge.innerHTML = `⚓ <b>¡FLOTA HUNDIDA!</b> ${opponentName} ha salido victorioso en esta batalla.`;
        }
      }

      // REGLA CRÍTICA: Confeti ÚNICAMENTE para quien gana, jamás para quien pierde
      if (isWinner) {
        if (typeof lanzarConfetiVariasVeces === 'function') lanzarConfetiVariasVeces();
        if (navigator.vibrate) try { navigator.vibrate([100, 50, 100, 50, 300]); } catch (e) {}
      } else {
        if (typeof playRetroTone === 'function') playRetroTone(180, 'sine', 0.35);
      }
      if (typeof window.reportTournamentMatchResult === 'function') {
        window.reportTournamentMatchResult(winnerSymbol === '🐧' ? 'pinchi' : 'chimpi');
      }
    }

    // Escuchadores de eventos WebRTC entrantes para Battleship
    window._handleRemoteBattleshipReady = function () {
      opponentReady = true;
      updateLiveStatusBadge();
      checkBothReady();
    };

    window._handleRemoteBattleshipStartTurn = function (data) {
      if (data && data.firstTurn) {
        currentTurn = data.firstTurn;
        updateBattleTurnUI(true);
      }
    };

    window._handleRemoteBattleshipShot = function (data) {
      if (!gameStarted || gameOver) return;

      if (data.isSonar) {
        const boxCells = Array.isArray(data.cells) ? data.cells : getSonarBoxCells(data.cellIdx);
        let count = 0;
        boxCells.forEach(c => {
          if (myFleet.board[c] !== null && defenseShotsReceived[c] === null) count++;
        });
        const onShip = myFleet.board[data.cellIdx] !== null && defenseShotsReceived[data.cellIdx] === null;
        playSonarPing();
        sendLiveMsg({
          type: 'bs_shot_result',
          isSonar: true,
          cellIdx: data.cellIdx,
          sonarCount: count,
          sonarOnShip: onShip
        });
        return;
      }

      if (data.isCross) {
        const targetCells = Array.isArray(data.cells) ? data.cells : getCrossCells(data.cellIdx);
        const outcomes = [];
        let anyHit = false;
        let anySunk = false;
        let mineTriggered = false;

        targetCells.forEach(idx => {
          if (defenseShotsReceived[idx] !== null) return;
          const shipId = myFleet.board[idx];
          let result = 'water';
          let sunkShipId = null;
          let sunkShipName = null;
          let sunkShipCells = null;

          if (shipId) {
            anyHit = true;
            result = 'hit';
            defenseShotsReceived[idx] = 'hit';
            const shipObj = myFleet.ships.find(s => s.id === shipId);
            if (shipObj) {
              shipObj.hits.push(idx);
              if (shipObj.hits.length === shipObj.size) {
                result = 'sunk';
                anySunk = true;
                sunkShipId = shipObj.id;
                sunkShipName = shipObj.name;
                sunkShipCells = shipObj.cells;
                shipObj.cells.forEach(c => (defenseShotsReceived[c] = 'sunk'));
              }
            }
          } else {
            if (idx === myFleet.mineIdx) {
              defenseShotsReceived[idx] = 'mine';
              myFleet.mineIdx = -1;
              mineTriggered = true;
              result = 'mine';
            } else {
              defenseShotsReceived[idx] = 'water';
            }
          }
          outcomes.push({ cellIdx: idx, result, sunkShipId, sunkShipName, sunkShipCells });
        });

        if (anySunk) playShipSunkFanfare();
        else if (anyHit || mineTriggered) playExplosionHit();
        else playWaterSplash();

        drawDefenseBoard();

        const allMySunk = myFleet.ships.every(s =>
          s.cells.every(c => defenseShotsReceived[c] === 'sunk' || defenseShotsReceived[c] === 'hit')
        );
        // Al usar el Super Torpedo, siempre pasa el turno al defensor aunque acierte
        const nextTurn = mySymbol;
        currentTurn = nextTurn;

        sendLiveMsg({
          type: 'bs_shot_result',
          isCross: true,
          outcomes: outcomes,
          mineTriggered: mineTriggered,
          allSunk: allMySunk,
          nextTurn: nextTurn
        });

        if (allMySunk) {
          handleGameOver(opponentSymbol);
        } else {
          updateBattleTurnUI(false);
        }
        return;
      }

      const idx = data.cellIdx;
      const shipId = myFleet.board[idx];
      let result = 'water';
      let sunkShipId = null;
      let sunkShipName = null;
      let sunkShipCells = null;
      let mineTriggered = false;

      if (shipId) {
        result = 'hit';
        defenseShotsReceived[idx] = 'hit';
        const shipObj = myFleet.ships.find(s => s.id === shipId);
        if (shipObj) {
          shipObj.hits.push(idx);
          if (shipObj.hits.length === shipObj.size) {
            result = 'sunk';
            sunkShipId = shipObj.id;
            sunkShipName = shipObj.name;
            sunkShipCells = shipObj.cells;
            shipObj.cells.forEach(c => (defenseShotsReceived[c] = 'sunk'));
            playShipSunkFanfare();
          } else {
            playExplosionHit();
          }
        } else {
          playExplosionHit();
        }
      } else {
        if (idx === myFleet.mineIdx) {
          defenseShotsReceived[idx] = 'mine';
          myFleet.mineIdx = -1;
          mineTriggered = true;
          result = 'mine';
          playExplosionHit();
        } else {
          defenseShotsReceived[idx] = 'water';
          playWaterSplash();
        }
      }

      drawDefenseBoard();

      const allMySunk = myFleet.ships.every(s =>
        s.cells.every(c => defenseShotsReceived[c] === 'sunk' || defenseShotsReceived[c] === 'hit')
      );

      // Siguiente turno: si acierta repite el tirador; si falla o pisa mina, pasa al defensor
      const nextTurn = (result === 'water' || result === 'mine') ? mySymbol : opponentSymbol;
      currentTurn = nextTurn;

      // Responder al tirador con el resultado del impacto
      sendLiveMsg({
        type: 'bs_shot_result',
        cellIdx: idx,
        result: result,
        sunkShipId: sunkShipId,
        sunkShipName: sunkShipName,
        sunkShipCells: sunkShipCells,
        mineTriggered: mineTriggered,
        allSunk: allMySunk,
        nextTurn: nextTurn
      });

      if (allMySunk) {
        handleGameOver(opponentSymbol);
      } else {
        updateBattleTurnUI(false);
      }
    };

    window._handleRemoteBattleshipShotResult = function (data) {
      if (!gameStarted || gameOver) return;

      // Rebote de mina naval enemiga: el dueño de la mina recibe el golpe revelado sobre nuestro radar
      if (data.isMineRebound) {
        applyShotResultOnRadar(data.cellIdx, data.result, data.sunkShipName, data.sunkShipCells, data.sunkShipId);
        const badge = document.getElementById('bsStatusBadge');
        if (badge && !gameOver) {
          badge.style.background = '#fef3c7';
          badge.style.color = '#92400e';
          badge.style.borderColor = '#fcd34d';
          badge.innerHTML = '💣💥 <b>¡TU MINA NAVAL ALCANZÓ UN BARCO ENEMIGO!</b> ¡Tu turno!';
        }
        if (data.allSunk) handleGameOver(mySymbol);
        return;
      }

      if (data.isSonar) {
        applySonarHint(data.cellIdx, data.sonarCount || 0, !!data.sonarOnShip);
        return;
      }
      if (data.isCross && Array.isArray(data.outcomes)) {
        applyCrossOutcomesOnRadar(data.outcomes);
      } else {
        applyShotResultOnRadar(data.cellIdx, data.result, data.sunkShipName, data.sunkShipCells, data.sunkShipId);
      }

      if (data.mineTriggered) {
        // Quien pisa la mina pierde el turno y sufre 1 impacto aleatorio en un barco propio
        const myIntactShipCells = [];
        for (let k = 0; k < BOARD_SIZE * BOARD_SIZE; k++) {
          if (myFleet.board[k] !== null && defenseShotsReceived[k] === null) myIntactShipCells.push(k);
        }
        if (myIntactShipCells.length > 0) {
          const rIdx = myIntactShipCells[Math.floor(Math.random() * myIntactShipCells.length)];
          const sId = myFleet.board[rIdx];
          let rRes = 'hit';
          let rSunkId = null;
          let rSunkName = null;
          let rSunkCells = null;
          defenseShotsReceived[rIdx] = 'hit';
          const sObj = myFleet.ships.find(s => s.id === sId);
          if (sObj) {
            sObj.hits.push(rIdx);
            if (sObj.hits.length === sObj.size) {
              rRes = 'sunk';
              rSunkId = sObj.id;
              rSunkName = sObj.name;
              rSunkCells = sObj.cells;
              sObj.cells.forEach(c => (defenseShotsReceived[c] = 'sunk'));
            }
          }
          drawDefenseBoard();
          const allMineLost = myFleet.ships.every(s =>
            s.cells.every(c => defenseShotsReceived[c] === 'sunk' || defenseShotsReceived[c] === 'hit')
          );
          sendLiveMsg({
            type: 'bs_shot_result',
            isMineRebound: true,
            cellIdx: rIdx,
            result: rRes,
            sunkShipId: rSunkId,
            sunkShipName: rSunkName,
            sunkShipCells: rSunkCells,
            allSunk: allMineLost
          });
          if (allMineLost) {
            handleGameOver(opponentSymbol);
            return;
          }
        }

        const badge = document.getElementById('bsStatusBadge');
        if (badge && !gameOver) {
          badge.style.background = '#fef3c7';
          badge.style.color = '#92400e';
          badge.style.borderColor = '#fcd34d';
          badge.innerHTML = '💣💥 <b>¡PISASTE UNA MINA NAVAL!</b> Pierdes el turno y un barco tuyo fue dañado.';
        }
        currentTurn = opponentSymbol;
        return;
      }

      if (data.allSunk) {
        handleGameOver(mySymbol);
      } else {
        currentTurn = data.nextTurn;
        updateBattleTurnUI(false);
      }
    };

    // Renderizar e iniciar la interfaz del juego
    renderMainLayout();

    // HACER VISIBLE EL MODAL DE JUEGO (CRÍTICO)
    if (modal) modal.style.display = 'flex';
  }

  // Reiniciar duelo sincronizando a ambos en directo
  window.restartLiveBattleshipGame = function () {
    const isLive = !!(window._liveConnection && window._liveConnection.open);
    if (isLive) {
      sendLiveMsg({ type: 'open_game', game: 'battleship' });
    }
    openBattleshipGame();
  };

  window.openBattleshipGame = openBattleshipGame;
})();
