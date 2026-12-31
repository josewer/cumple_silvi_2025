// =============================================================================
// MSN GAMES - ORQUESTADOR PRINCIPAL (PINCHI & CHIMPI)
// =============================================================================

// Elementos compartidos del modal de juegos
var gameModal = document.getElementById('gameModal');
var gameTitle = document.getElementById('gameTitle');
var gameContent = document.getElementById('gameContent');
var closeGameBtn = document.getElementById('closeGameBtn');

window.gameModal = gameModal;
window.gameTitle = gameTitle;
window.gameContent = gameContent;
window.closeGameBtn = closeGameBtn;

function syncChristmasFxForGames() {
  if (!window.ChristmasFX || typeof window.ChristmasFX.setPaused !== 'function') return;
  var modal = window.gameModal || document.getElementById('gameModal');
  var modalOpen = !!(modal && modal.style.display && modal.style.display !== 'none');
  var partyOpen = !!document.getElementById('party3dFullscreenOverlay');
  window.ChristmasFX.setPaused(modalOpen || partyOpen);
}

// Cierre y limpieza de bucles/timers activos de cualquier minijuego
function closeGameModal(isRemoteClose) {
  // Asegurar que solo sea remoto si el argumento es estrictamente true booleano
  // (evita que eventos MouseEvent de onclick se confundan con remoto)
  var isRemote = (isRemoteClose === true) || !!window._switchingTournamentView;
  var modal = window.gameModal || document.getElementById('gameModal');
  if (modal && !window._switchingTournamentView) {
    modal.style.display = 'none';
    var win = modal.querySelector('.game-window');
    if (win) {
      win.style.maxWidth = '';
      win.style.maxHeight = '';
    }
  }
  var hudEl = document.getElementById('msnTournamentHud');
  if (hudEl && hudEl.parentNode) hudEl.parentNode.removeChild(hudEl);
  var barEl = document.getElementById('msnTournamentRoundBar');
  if (barEl && barEl.parentNode) barEl.parentNode.removeChild(barEl);

  var content = window.gameContent || document.getElementById('gameContent');
  if (content) {
    content.style.padding = '';
    content.style.gap = '';
    content.style.overflowY = '';
    content.style.maxHeight = '';
  }

  // Si se abandona una partida o torneo activo por parte del usuario local:
  if (!isRemote && (window._activeLiveGame || (typeof window.isTournamentActive === 'function' && window.isTournamentActive()))) {
    var abandonedGame = window._activeLiveGame || 'Torneo MSN';
    window._activeLiveGame = null;
    if (typeof window.clearTournamentState === 'function') window.clearTournamentState();
    if (typeof window.sendLiveGameAbandon === 'function') {
      window.sendLiveGameAbandon(abandonedGame);
    }
  } else if (isRemote) {
    window._activeLiveGame = null;
  }

  if (window._gameInterval) {
    clearInterval(window._gameInterval);
    window._gameInterval = null;
  }
  if (window._spawnTimer) {
    clearInterval(window._spawnTimer);
    window._spawnTimer = null;
  }
  if (window._animFrame) {
    cancelAnimationFrame(window._animFrame);
    window._animFrame = null;
  }

  // Hook global de limpieza para módulos con timers o animación propios
  if (typeof window._activeGameCleanup === 'function') {
    try {
      window._activeGameCleanup();
    } catch (e) {
      console.warn('Error en _activeGameCleanup:', e);
    }
    window._activeGameCleanup = null;
  }
  syncChristmasFxForGames();
}
window.closeGameModal = closeGameModal;

// Sintetizador de sonido retro (Web Audio API - 100% offline y sin librerías)
var retroAudioCtx = null;
function playRetroTone(freq, type, duration) {
  type = type || 'sine';
  duration = duration || 0.15;
  try {
    if (!retroAudioCtx) retroAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (retroAudioCtx.state === 'suspended') retroAudioCtx.resume();
    var osc = retroAudioCtx.createOscillator();
    var gain = retroAudioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, retroAudioCtx.currentTime);
    gain.gain.setValueAtTime(0.18, retroAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, retroAudioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(retroAudioCtx.destination);
    osc.start();
    osc.stop(retroAudioCtx.currentTime + duration);
  } catch (e) {}
}
window.playRetroTone = playRetroTone;

// Botón estándar para regresar al Salón de Juegos desde cualquier minijuego
function hubBackBtnHtml() {
  return '<button class="msn-back-hub-btn" onclick="openGamesHub()">🔙 Volver a la Sala de Juegos</button>';
}
window.hubBackBtnHtml = hubBackBtnHtml;

// -----------------------------------------------------------------------------
// LANZADOR A PANTALLA COMPLETA: CHIMPI & PINCHI PARTY 3D
// -----------------------------------------------------------------------------
function openParty3DLauncher(opts) {
  closeGameModal(true);
  playRetroTone(523.25, 'triangle', 0.12);
  setTimeout(function () { playRetroTone(659.25, 'triangle', 0.12); }, 100);
  setTimeout(function () { playRetroTone(783.99, 'triangle', 0.22); }, 200);

  var existing = document.getElementById('party3dFullscreenOverlay');
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }

  var isOnlineMatch = opts && typeof opts === 'object' && opts.online === true;
  var turns = (opts && typeof opts === 'object' && opts.turns) ? opts.turns : 5;
  var starTile = (opts && typeof opts === 'object' && opts.starTile) ? opts.starTile : 8;
  var myRole = window._isChimpiMode ? 'chimpi' : 'pinchi';

  if (isOnlineMatch) {
    window._activeLiveGame = 'Chimpi & Pinchi Party 3D';
  }

  var overlay = document.createElement('div');
  overlay.id = 'party3dFullscreenOverlay';
  overlay.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:999999;background:#0a1931;border:none;margin:0;padding:0;overflow:hidden;';

  var query = '?rol=' + encodeURIComponent(myRole);
  if (isOnlineMatch) {
    query += '&online=1&turns=' + encodeURIComponent(turns) + '&star=' + encodeURIComponent(starTile);
  }

  var iframe = document.createElement('iframe');
  iframe.id = 'party3dIframe';
  iframe.src = './party/index.html' + query;
  iframe.setAttribute('allow', 'fullscreen; autoplay');
  iframe.style.cssText = 'width:100%;height:100%;border:none;display:block;';
  overlay.appendChild(iframe);
  document.body.appendChild(overlay);
  syncChristmasFxForGames();

  try {
    if (overlay.requestFullscreen) {
      overlay.requestFullscreen().catch(function () {});
    } else if (overlay.webkitRequestFullscreen) {
      overlay.webkitRequestFullscreen();
    }
  } catch (e) {}
}
window.openParty3DLauncher = openParty3DLauncher;

function closeParty3DLauncher(isRemoteClose) {
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    }
  } catch (e) {}

  if (!isRemoteClose && window._activeLiveGame === 'Chimpi & Pinchi Party 3D') {
    window._activeLiveGame = null;
    if (typeof window.sendLiveGameAbandon === 'function') {
      window.sendLiveGameAbandon('Chimpi & Pinchi Party 3D');
    }
  } else if (isRemoteClose) {
    window._activeLiveGame = null;
  }

  var overlay = document.getElementById('party3dFullscreenOverlay');
  if (overlay && overlay.parentNode) {
    overlay.parentNode.removeChild(overlay);
  }
  syncChristmasFxForGames();
  if (!isRemoteClose) {
    openGamesHub();
  }
}
window.closeParty3DLauncher = closeParty3DLauncher;

window._handleRemotePartyNet = function (data) {
  var iframe = document.getElementById('party3dIframe');
  if (iframe && iframe.contentWindow) {
    iframe.contentWindow.postMessage(data, '*');
  }
};

window.addEventListener('message', function (e) {
  if (!e || !e.data) return;
  if (e.data.type === 'CLOSE_PARTY_3D') {
    closeParty3DLauncher(false);
  } else if (e.data.type === 'PARTY_NET_SEND') {
    var conn = (window.liveChimpi && window.liveChimpi.conn && window.liveChimpi.conn.open)
      ? window.liveChimpi.conn
      : (window._liveConnection && window._liveConnection.open ? window._liveConnection : null);
    if (conn && e.data.packet) {
      try {
        conn.send(e.data.packet);
      } catch (err) {}
    }
  }
});

// -----------------------------------------------------------------------------
// CATÁLOGO DE MINIJUEGOS MSN
// -----------------------------------------------------------------------------
var MSN_GAMES_CATALOG = [
  {
    id: 'party3d',
    title: '👑 Chimpi & Pinchi Party 3D',
    desc: '¡JUEGO COMPLETO EN 3D! Tablero de islas, dados mágicos, Super Estrellas ⭐ y minijuegos 3D a pantalla completa',
    icon: '🎲',
    fn: 'openParty3DLauncher',
    featured3D: true
  },
  {
    id: 'tournament',
    title: '🏆 Modo Torneo MSN',
    desc: 'Al mejor de 3, 5 o 7 juegos online aleatorios 🐧 vs 🐷',
    icon: '🏆',
    fn: 'openTournamentGame'
  },
  {
    id: 'penguin',
    title: 'Guerra de Pingüinos',
    desc: 'Duelo de bolas de nieve a contrarreloj',
    icon: '🐧',
    fn: 'openPenguinGame'
  },
  {
    id: 'memory',
    title: 'Reto de Memoria',
    desc: 'Duelo en directo 🐧 vs 🐷 o modo individual',
    icon: '🧠',
    fn: 'openMemoryGame'
  },
  {
    id: 'runner',
    title: 'Salto Antártico',
    desc: '¡Salta témpanos y atrapa 10 corazones!',
    icon: '🛷',
    fn: 'openRunnerGame'
  },
  {
    id: 'catcher',
    title: 'Lluvia de Regalos',
    desc: 'Desliza la cesta y atrapa los regalos',
    icon: '🎁',
    fn: 'openCatcherGame'
  },
  {
    id: 'scratch',
    title: 'Rasca y Gana de Cumple',
    desc: 'Rasca la nieve para descubrir tu sorpresa',
    icon: '✨',
    fn: 'openScratchGame'
  },
  {
    id: 'wheel',
    title: 'La Ruleta Millennial',
    desc: 'Gira y gana tus vales de regalo reales',
    icon: '🎡',
    fn: 'openWheelGame'
  },
  {
    id: 'tictactoe',
    title: 'Tres en Raya MSN',
    desc: 'Duelo oficial: Pinchi 🐧 vs Chimpi 🐷',
    icon: '❌⭕',
    fn: 'openTicTacToeGame'
  },
  {
    id: 'puzzle',
    title: 'Puzzle Deslizante',
    desc: 'Modo libre o Carrera online (3 puzzles) 🐧 vs 🐷',
    icon: '🧩',
    fn: 'openPuzzleGame'
  },
  {
    id: 'simon',
    title: 'Simón Dice MSN',
    desc: 'Secuencia de luces y ritmo porcino',
    icon: '🎶',
    fn: 'openSimonGame'
  },
  {
    id: 'feedpig',
    title: 'Alimenta a Chimpi',
    desc: 'Lanza bellotas y jamón al cerdito',
    icon: '🍖',
    fn: 'openFeedPigGame'
  },
  {
    id: 'brick',
    title: 'Rompe-Ladrillos MSN',
    desc: 'Rebota bolas de nieve y rompe los bloques',
    icon: '🧱',
    fn: 'openBrickGame'
  },
  {
    id: 'hangman',
    title: 'Ahorcado Romántico',
    desc: '¡Salva la tarta antes de que Chimpi la coma!',
    icon: '🔤',
    fn: 'openHangmanGame'
  },
  {
    id: 'bubbles',
    title: 'Burbujas del Amor',
    desc: '¡Explota 20 burbujas antes de que escapen!',
    icon: '🫧',
    fn: 'openBubblePopGame'
  },
  {
    id: 'quiz',
    title: 'Test de Pareja',
    desc: '¿Quién conoce mejor a quién? Preguntas cómicas',
    icon: '💑',
    fn: 'openCoupleQuizGame'
  },
  {
    id: 'battleship',
    title: 'Hundir la Flota',
    desc: 'Batalla naval 10×10: Radar, torpedos y barcos en vivo',
    icon: '🚢',
    fn: 'openBattleshipGame'
  },
  {
    id: 'connect4',
    title: 'Conecta 4 MSN',
    desc: 'Antártida vs Porqueriza: 4 en raya 🔴🔵',
    icon: '🔴🔵',
    fn: 'openConnect4Game'
  },
  {
    id: 'buzzduel',
    title: 'Duelo de Zumbidos',
    desc: '¿Quién zumba primero? Reflejos al mejor de 5 ⚡',
    icon: '⚡',
    fn: 'openBuzzDuelGame'
  },
  {
    id: 'whiteboard',
    title: 'Pizarra MSN',
    desc: 'Pizarra NetMeeting: Dibuja y adivina 40 palabras 🎨',
    icon: '🎨',
    fn: 'openWhiteboardGame'
  },
  {
    id: 'snowbattle',
    title: 'Guerra de Nieve',
    desc: 'Batalla táctica por turnos tras el iglú ❄️',
    icon: '❄️',
    fn: 'openSnowBattleGame',
    hidden: true
  },
  {
    id: 'tugofwar',
    title: 'Zampabollos MSN',
    desc: 'Machaca el botón en 12s para ganar la tarta 🎂',
    icon: '🎂',
    fn: 'openTugOfWarGame'
  },
  {
    id: 'synctest',
    title: 'Desafío Telepático',
    desc: 'Test sincronizado en secreto con diploma 🔮',
    icon: '🔮',
    fn: 'openSyncTestGame'
  },
  {
    id: 'rebus',
    title: 'Jeroglífico MSN',
    desc: 'Adivina canciones y frases con emojis retro 😎',
    icon: '😎',
    fn: 'openRebusGame'
  },
  {
    id: 'airhockey',
    title: 'Air Hockey MSN',
    desc: 'Mesa de hielo polar: Primero a 5 goles 🏒',
    icon: '🏒',
    fn: 'openAirHockeyGame'
  },
  {
    id: 'sharedwheel',
    title: 'Ruleta de Pareja',
    desc: 'Gira y sella vales y compromisos en el chat 🎡',
    icon: '🎡',
    fn: 'openSharedWheelGame'
  },
  {
    id: 'worms',
    title: 'Worms: Pinchi vs Chimpi',
    desc: 'Duelo balístico 1 vs 1 con terreno destructible 💥',
    icon: '💥',
    fn: 'openWormsGame',
    hidden: true
  },
  {
    id: 'minesflags',
    title: 'Buscaminas: Caza de Minas',
    desc: 'Clásico MSN: ¡Encuentra 11 minas antes que tu rival! 💣',
    icon: '💣',
    fn: 'openMinesFlagsGame'
  },
  {
    id: 'minesrace',
    title: 'Buscaminas Turbo 1v1',
    desc: 'Carrera paralela 9×9: despeja el tablero antes que nadie ⚡',
    icon: '⚡',
    fn: 'openMinesRaceGame'
  },
  {
    id: 'guitarhero',
    title: 'Guitar Hero MSN',
    desc: 'Toca canciones al ritmo real (3 o 4 carriles) 🎸',
    icon: '🎸',
    fn: 'openGuitarHeroGame'
  },
  {
    id: 'tetris',
    title: 'Tetris MSN',
    desc: 'Bloques clásicos 10×20 y duelo 1v1 con regalitos 🧱',
    icon: '🧱',
    fn: 'openTetrisGame'
  },
  {
    id: 'stacktower',
    title: 'Stack Tower MSN',
    desc: 'Apila bloques al milímetro en solitario o duelo 1v1 🏗️',
    icon: '🏗️',
    fn: 'openStackTowerGame'
  }
];

function isPartyDevUnlocked() {
  try {
    var urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('dev') === '1' || urlParams.get('party') === '1') return true;
    if (window.sessionStorage && window.sessionStorage.getItem('party3d_dev_unlocked') === '1') return true;
  } catch (e) {}
  return false;
}
window.isPartyDevUnlocked = isPartyDevUnlocked;

// -----------------------------------------------------------------------------
// SALÓN DE JUEGOS MSN (HUB CENTRAL)
// -----------------------------------------------------------------------------
var HUB_GAME_CATEGORIES = {
  penguin: 'arcade',
  runner: 'arcade',
  catcher: 'arcade',
  feedpig: 'arcade',
  brick: 'arcade',
  bubbles: 'arcade',
  buzzduel: 'arcade',
  tugofwar: 'arcade',
  airhockey: 'arcade',
  snowbattle: 'arcade',
  worms: 'arcade',
  memory: 'board',
  tictactoe: 'board',
  puzzle: 'board',
  simon: 'board',
  hangman: 'board',
  battleship: 'board',
  connect4: 'board',
  rebus: 'board',
  minesflags: 'board',
  minesrace: 'board',
  guitarhero: 'arcade',
  tetris: 'arcade',
  stacktower: 'arcade',
  scratch: 'special',
  wheel: 'special',
  quiz: 'special',
  whiteboard: 'special',
  synctest: 'special',
  sharedwheel: 'special',
  tournament: 'special'
};

function getHubFavorites() {
  try {
    var raw = localStorage.getItem('msn_games_favorites');
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function toggleHubFavorite(gameId) {
  var favs = getHubFavorites();
  var idx = favs.indexOf(gameId);
  if (idx === -1) favs.unshift(gameId);
  else favs.splice(idx, 1);
  try { localStorage.setItem('msn_games_favorites', JSON.stringify(favs)); } catch (e) {}
  return favs;
}

function getHubRecentGames() {
  try {
    var raw = localStorage.getItem('msn_games_recent');
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function recordHubRecentGame(gameId) {
  if (!gameId || gameId === 'party3d') return;
  var recent = getHubRecentGames().filter(function(id) { return id !== gameId; });
  recent.unshift(gameId);
  if (recent.length > 3) recent = recent.slice(0, 3);
  try { localStorage.setItem('msn_games_recent', JSON.stringify(recent)); } catch (e) {}
}

function ensureHubOrganizeStyles() {
  if (document.getElementById('msnGamesHubOrganizeCss')) return;
  var style = document.createElement('style');
  style.id = 'msnGamesHubOrganizeCss';
  style.textContent =
    '.hub-toolbar{display:flex;flex-direction:column;gap:7px;margin-bottom:9px;}' +
    '.hub-search-wrap{position:relative;display:flex;align-items:center;}' +
    '.hub-search-input{width:100%;box-sizing:border-box;padding:7px 28px 7px 10px;border:1.5px solid #93c5fd;border-radius:8px;font-size:12.5px;background:#fff;color:#1e293b;outline:none;}' +
    '.hub-search-input:focus{border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,0.15);}' +
    '.hub-search-clear{position:absolute;right:7px;background:none;border:none;color:#64748b;font-size:13px;cursor:pointer;padding:2px 4px;display:none;}' +
    '.hub-cat-bar{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;}' +
    '.hub-cat-btn{border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:999px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.15s;}' +
    '.hub-cat-btn:hover{background:#e2e8f0;}' +
    '.hub-cat-btn.active{background:#0284c7;color:#fff;border-color:#0369a1;box-shadow:0 1px 4px rgba(2,132,199,0.28);}' +
    '.hub-recent-strip{background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:6px 8px;margin-bottom:8px;}' +
    '.hub-recent-title{font-size:10.5px;font-weight:800;color:#0369a1;margin-bottom:5px;display:flex;align-items:center;gap:4px;}' +
    '.hub-recent-list{display:flex;gap:6px;flex-wrap:wrap;}' +
    '.hub-recent-chip{display:inline-flex;align-items:center;gap:4px;background:#fff;border:1px solid #7dd3fc;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;color:#0f172a;cursor:pointer;transition:transform 0.1s,background 0.15s;}' +
    '.hub-recent-chip:hover{background:#e0f2fe;transform:translateY(-1px);}' +
    '.game-hub-card{position:relative;}' +
    '.hub-fav-btn{position:absolute;top:5px;left:6px;background:rgba(255,255,255,0.82);border:1px solid #e2e8f0;border-radius:999px;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:11px;line-height:1;cursor:pointer;padding:0;color:#94a3b8;z-index:2;transition:transform 0.12s;}' +
    '.hub-fav-btn:hover{transform:scale(1.15);}' +
    '.hub-fav-btn.is-fav{color:#f59e0b;border-color:#fcd34d;background:#fef3c7;}' +
    '.hub-empty-msg{grid-column:1 / -1;text-align:center;padding:18px 10px;color:#64748b;font-size:12.5px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;}';
  document.head.appendChild(style);
}

function openGamesHub() {
  closeGameModal();
  ensureHubOrganizeStyles();

  var modal = window.gameModal || document.getElementById('gameModal');
  var title = window.gameTitle || document.getElementById('gameTitle');
  var content = window.gameContent || document.getElementById('gameContent');

  if (title) title.textContent = '🎮 MSN Games - Salón de Juegos Retro';

  var liveGameIds = ['party3d', 'tournament', 'tictactoe', 'memory', 'battleship', 'connect4', 'buzzduel', 'whiteboard', 'snowbattle', 'tugofwar', 'synctest', 'rebus', 'airhockey', 'sharedwheel', 'puzzle', 'minesflags', 'minesrace', 'guitarhero', 'tetris', 'stacktower'];
  var visibleCatalog = MSN_GAMES_CATALOG.filter(function(g) { return !g.hidden; });
  var unlocked3D = isPartyDevUnlocked();

  var activeCategory = 'all';
  var searchQuery = '';

  function launchCatalogGame(g) {
    if (g.id === 'party3d' && !isPartyDevUnlocked()) {
      window._partyClickCount = (window._partyClickCount || 0) + 1;
      if (window._partyClickCount >= 10) {
        try { window.sessionStorage.setItem('party3d_dev_unlocked', '1'); } catch (e) {}
        playRetroTone(587.33, 'triangle', 0.12);
        setTimeout(function() { playRetroTone(880, 'triangle', 0.28); }, 120);
        openGamesHub();
        var activeP2P = (window.liveChimpi && window.liveChimpi.conn && window.liveChimpi.conn.open) ? window.liveChimpi.conn : (window._liveConnection && window._liveConnection.open ? window._liveConnection : null);
        if (activeP2P && liveGameIds.indexOf(g.id) !== -1) {
          showLiveGameChoice(g);
        } else {
          openParty3DLauncher();
        }
      } else {
        playRetroTone(150, 'sine', 0.05);
      }
      return;
    }

    playRetroTone(440, 'triangle', 0.08);
    recordHubRecentGame(g.id);

    var conn = (window.liveChimpi && window.liveChimpi.conn && window.liveChimpi.conn.open) ? window.liveChimpi.conn : (window._liveConnection && window._liveConnection.open ? window._liveConnection : null);
    if (conn && liveGameIds.indexOf(g.id) !== -1 && g.id !== 'tournament') {
      showLiveGameChoice(g);
      return;
    }

    if (typeof window[g.fn] === 'function') {
      window[g.fn]();
    } else if (typeof window[g.fn] !== 'undefined') {
      window[g.fn]();
    } else {
      console.warn('Función no encontrada:', g.fn);
    }
  }

  function renderHubGrid() {
    if (!content) return;
    var favs = getHubFavorites();
    var recents = getHubRecentGames();
    var q = searchQuery.trim().toLowerCase();

    var recentContainer = document.getElementById('hubRecentContainer');
    if (recentContainer) {
      var recentGames = recents
        .map(function(id) { return visibleCatalog.find(function(g) { return g.id === id; }); })
        .filter(Boolean);
      if (activeCategory === 'all' && !q && recentGames.length > 0) {
        recentContainer.innerHTML =
          '<div class="hub-recent-strip">' +
            '<div class="hub-recent-title">🕒 Jugados recientemente</div>' +
            '<div class="hub-recent-list">' +
              recentGames.map(function(g) {
                return '<button type="button" class="hub-recent-chip" data-recent-id="' + g.id + '">' + g.icon + ' ' + g.title + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
        recentGames.forEach(function(g) {
          var chip = recentContainer.querySelector('[data-recent-id="' + g.id + '"]');
          if (chip) chip.addEventListener('click', function() { launchCatalogGame(g); });
        });
      } else {
        recentContainer.innerHTML = '';
      }
    }

    var filtered = visibleCatalog.filter(function(g) {
      if (q) {
        var hay = (g.title + ' ' + g.desc).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (activeCategory === 'favs') return favs.indexOf(g.id) !== -1;
      if (activeCategory === 'live') return liveGameIds.indexOf(g.id) !== -1;
      if (activeCategory === 'arcade' || activeCategory === 'board' || activeCategory === 'special') {
        return HUB_GAME_CATEGORIES[g.id] === activeCategory;
      }
      return true;
    });

    var gridEl = document.getElementById('hubGamesGrid');
    if (!gridEl) return;

    if (filtered.length === 0) {
      gridEl.innerHTML =
        '<div class="hub-empty-msg">' +
          (activeCategory === 'favs'
            ? '⭐ Todavía no tienes favoritos. Pulsa la estrella ☆ en cualquier juego para guardarlo aquí.'
            : '🔍 No se encontraron juegos con ese filtro.') +
        '</div>';
      return;
    }

    gridEl.innerHTML = filtered.map(function(g) {
      if (g.featured3D) {
        if (!unlocked3D) {
          return (
            '<div class="game-hub-card" data-game-id="' + g.id + '" style="grid-column: 1 / -1; background: linear-gradient(135deg, #1e2430 0%, #161a22 100%); border: 1px dashed #4b5563; opacity: 0.85; padding: 11px 14px; position: relative; cursor: pointer;">' +
              '<span style="position:absolute;top:6px;right:8px;background:#374151;color:#9ca3af;font-size:9px;font-weight:900;padding:2px 7px;border-radius:10px;text-transform:uppercase;letter-spacing:0.4px;">🔒 Próximamente</span>' +
              '<div class="game-hub-icon" style="font-size:26px;opacity:0.7;">🔒</div>' +
              '<div class="game-hub-info">' +
                '<b style="color:#d1d5db;font-size:13px;">Nueva Sorpresa de Cumpleaños</b>' +
                '<span style="color:#9ca3af;font-size:11px;display:block;margin-top:2px;">Zona en preparación para el gran día... 🚧</span>' +
              '</div>' +
            '</div>'
          );
        }
        return (
          '<div class="game-hub-card" data-game-id="' + g.id + '" style="grid-column: 1 / -1; background: linear-gradient(135deg, #0b1d3a 0%, #2a1252 60%, #4a0e4e 100%); border: 2px solid #ffd700; box-shadow: 0 4px 14px rgba(255, 215, 0, 0.35); padding: 12px 14px; position: relative;">' +
            '<span style="position:absolute;top:6px;right:8px;background:linear-gradient(90deg,#ffd700,#ff8800);color:#220b00;font-size:9px;font-weight:900;padding:2px 7px;border-radius:10px;text-transform:uppercase;letter-spacing:0.4px;">⭐ MODO DEV • ONLINE 3D</span>' +
            '<div class="game-hub-icon" style="font-size:34px;filter:drop-shadow(0 2px 6px rgba(255,215,0,0.6));">🐧🎲🐷</div>' +
            '<div class="game-hub-info">' +
              '<b style="color:#ffe600;font-size:14px;text-shadow:0 1px 3px rgba(0,0,0,0.8);">' + g.title + '</b>' +
              '<span style="color:#e0f2fe;font-size:11px;display:block;margin-top:2px;">' + g.desc + '</span>' +
            '</div>' +
          '</div>'
        );
      }
      var isLiveSupported = liveGameIds.indexOf(g.id) !== -1;
      var liveBadge = isLiveSupported ? '<span class="game-hub-badge-live">🟢 En línea</span>' : '';
      var isFav = favs.indexOf(g.id) !== -1;
      var favBtn = '<button type="button" class="hub-fav-btn' + (isFav ? ' is-fav' : '') + '" data-fav-id="' + g.id + '" title="' + (isFav ? 'Quitar de favoritos' : 'Añadir a favoritos') + '">' + (isFav ? '★' : '☆') + '</button>';
      return (
        '<div class="game-hub-card" data-game-id="' + g.id + '">' +
          favBtn +
          liveBadge +
          '<div class="game-hub-icon">' + g.icon + '</div>' +
          '<div class="game-hub-info">' +
            '<b>' + g.title + '</b>' +
            '<span>' + g.desc + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    filtered.forEach(function(g) {
      var card = gridEl.querySelector('[data-game-id="' + g.id + '"]');
      if (card) {
        card.addEventListener('click', function() { launchCatalogGame(g); });
      }
      var favBtn = gridEl.querySelector('[data-fav-id="' + g.id + '"]');
      if (favBtn) {
        favBtn.addEventListener('click', function(ev) {
          ev.stopPropagation();
          toggleHubFavorite(g.id);
          renderHubGrid();
        });
      }
    });
  }

  if (content) {
    var categories = [
      { id: 'all', label: 'Todos' },
      { id: 'favs', label: '⭐ Favoritos' },
      { id: 'live', label: '🟢 En línea' },
      { id: 'arcade', label: '🕹️ Arcade' },
      { id: 'board', label: '🧠 Mesa' },
      { id: 'special', label: '🎁 Pareja' }
    ];

    content.innerHTML =
      '<div style="font-size:13px;color:#333;margin-bottom:8px;text-align:center;">' +
        '¡Elige a qué minijuego quieres jugar! 🐧🐷✨' +
      '</div>' +
      '<div class="hub-toolbar">' +
        '<div class="hub-search-wrap">' +
          '<input id="hubSearchInput" class="hub-search-input" type="text" placeholder="🔍 Buscar juego..." autocomplete="off" />' +
          '<button id="hubSearchClear" class="hub-search-clear" type="button" title="Limpiar">✕</button>' +
        '</div>' +
        '<div class="hub-cat-bar" id="hubCatBar">' +
          categories.map(function(c) {
            return '<button type="button" class="hub-cat-btn' + (c.id === activeCategory ? ' active' : '') + '" data-cat="' + c.id + '">' + c.label + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div id="hubRecentContainer"></div>' +
      '<div class="games-hub-grid" id="hubGamesGrid"></div>';

    var searchInput = document.getElementById('hubSearchInput');
    var clearBtn = document.getElementById('hubSearchClear');
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        searchQuery = searchInput.value;
        if (clearBtn) clearBtn.style.display = searchQuery ? 'block' : 'none';
        renderHubGrid();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        searchQuery = '';
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        clearBtn.style.display = 'none';
        renderHubGrid();
      });
    }

    var catBar = document.getElementById('hubCatBar');
    if (catBar) {
      catBar.querySelectorAll('.hub-cat-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          activeCategory = btn.getAttribute('data-cat') || 'all';
          catBar.querySelectorAll('.hub-cat-btn').forEach(function(b) {
            b.classList.toggle('active', b === btn);
          });
          renderHubGrid();
        });
      });
    }

    renderHubGrid();
  }

  if (modal) modal.style.display = 'flex';
}
window.openGamesHub = openGamesHub;

function selectPzLiveSize(size, btn) {
  window.selectedPzLiveGridSize = size;
  var container = document.getElementById('pzLiveSizeSelector');
  if (container) {
    var btns = container.querySelectorAll('.pz-mode-btn');
    btns.forEach(function(b) { b.classList.remove('active'); });
  }
  if (btn) btn.classList.add('active');
}
window.selectPzLiveSize = selectPzLiveSize;

function selectPartyLiveTurns(turns, btn) {
  window.selectedPartyLiveTurns = turns;
  var container = document.getElementById('partyLiveTurnsSelector');
  if (container) {
    var btns = container.querySelectorAll('.pz-mode-btn');
    btns.forEach(function(b) { b.classList.remove('active'); });
  }
  if (btn) btn.classList.add('active');
}
window.selectPartyLiveTurns = selectPartyLiveTurns;

function showLiveGameChoice(g) {
  var content = window.gameContent || document.getElementById('gameContent');
  var title = window.gameTitle || document.getElementById('gameTitle');
  if (title) title.textContent = g.icon + ' ' + g.title;

  var isChimpi = !!window._isChimpiMode;
  var opponent = isChimpi ? 'Pinchi 🐧' : 'Chimpi 🐷';

  window.selectedPzLiveGridSize = window.selectedPzLiveGridSize || 3;
  window.selectedPartyLiveTurns = window.selectedPartyLiveTurns || 5;

  var extraSelectorHtml = '';
  if (g.id === 'puzzle') {
    extraSelectorHtml =
      '<div style="margin:4px auto 14px;text-align:center;">' +
        '<div style="font-size:11px;font-weight:bold;color:#444;margin-bottom:6px;">Dificultad de la carrera:</div>' +
        '<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;" id="pzLiveSizeSelector">' +
          '<button type="button" class="pz-mode-btn ' + (window.selectedPzLiveGridSize === 3 ? 'active' : '') + '" onclick="selectPzLiveSize(3, this)">3 × 3 (Fácil)</button>' +
          '<button type="button" class="pz-mode-btn ' + (window.selectedPzLiveGridSize === 4 ? 'active' : '') + '" onclick="selectPzLiveSize(4, this)">4 × 4 (Normal)</button>' +
          '<button type="button" class="pz-mode-btn ' + (window.selectedPzLiveGridSize === 5 ? 'active' : '') + '" onclick="selectPzLiveSize(5, this)">5 × 5 (Reto)</button>' +
        '</div>' +
      '</div>';
  } else if (g.id === 'party3d') {
    extraSelectorHtml =
      '<div style="margin:4px auto 14px;text-align:center;">' +
        '<div style="font-size:11px;font-weight:bold;color:#444;margin-bottom:6px;">Duración de la Fiesta 3D:</div>' +
        '<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;" id="partyLiveTurnsSelector">' +
          '<button type="button" class="pz-mode-btn ' + (window.selectedPartyLiveTurns === 5 ? 'active' : '') + '" onclick="selectPartyLiveTurns(5, this)">⚡ 5 Turnos</button>' +
          '<button type="button" class="pz-mode-btn ' + (window.selectedPartyLiveTurns === 10 ? 'active' : '') + '" onclick="selectPartyLiveTurns(10, this)">🎲 10 Turnos</button>' +
          '<button type="button" class="pz-mode-btn ' + (window.selectedPartyLiveTurns === 15 ? 'active' : '') + '" onclick="selectPartyLiveTurns(15, this)">👑 15 Turnos</button>' +
        '</div>' +
      '</div>';
  }

  if (content) {
    content.innerHTML =
      '<div style="text-align:center;padding:16px 8px;">' +
        '<div style="font-size:42px;margin-bottom:8px;">' + g.icon + '</div>' +
        '<div style="font-weight:bold;font-size:16px;color:#004a9f;margin-bottom:6px;">' + g.title + '</div>' +
        '<div style="font-size:13px;color:#444;margin-bottom:' + ((g.id === 'puzzle' || g.id === 'party3d') ? '8px' : '18px') + ';max-width:300px;margin-left:auto;margin-right:auto;">' +
          '🟢 ¡Estás conectado en directo con <b>' + opponent + '</b>! ¿Cómo quieres jugar?' +
        '</div>' +
        extraSelectorHtml +
        '<div style="display:flex;flex-direction:column;gap:10px;max-width:270px;margin:0 auto;">' +
          '<button class="msn-game-launch-btn" style="background:#28a745;padding:10px 14px;font-size:13px;font-weight:bold;" onclick="closeGameModal(); if(typeof window.sendLiveGameInvite === \'function\') window.sendLiveGameInvite(\'' + g.id + '\', { gridSize: window.selectedPzLiveGridSize || 3, partyTurns: window.selectedPartyLiveTurns || 5 });">' +
            '📨 Enviar Invitación Online a ' + opponent +
          '</button>' +
          '<button class="msn-game-launch-btn" style="background:#6c757d;padding:8px 12px;font-size:12px;" onclick="window[\'' + g.fn + '\'](true);">' +
            '👤 Jugar en Solitario / Local' +
          '</button>' +
        '</div>' +
        '<div style="margin-top:16px;">' +
          hubBackBtnHtml() +
        '</div>' +
      '</div>';
  }
}
window.showLiveGameChoice = showLiveGameChoice;

// Inicialización de botones y eventos
function initGamesHubOrchestrator() {
  window.gameModal = document.getElementById('gameModal');
  window.gameTitle = document.getElementById('gameTitle');
  window.gameContent = document.getElementById('gameContent');
  window.closeGameBtn = document.getElementById('closeGameBtn');

  var btn = document.getElementById('gamesHubBtn');
  if (btn) {
    btn.onclick = function(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      playRetroTone(400, 'sine', 0.1);
      openGamesHub();
    };
  }

  var closeBtn = window.closeGameBtn || document.getElementById('closeGameBtn');
  if (closeBtn) {
    closeBtn.onclick = function(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      closeGameModal(false);
    };
  }

  if (window.gameModal && typeof MutationObserver === 'function' && !window.gameModal._xmasPauseObserver) {
    var obs = new MutationObserver(function() {
      syncChristmasFxForGames();
    });
    obs.observe(window.gameModal, { attributes: true, attributeFilter: ['style'] });
    window.gameModal._xmasPauseObserver = obs;
  }

  if (window.gameModal && !window.gameModal._noContextMenuBound) {
    window.gameModal._noContextMenuBound = true;
    window.gameModal.addEventListener('contextmenu', function(e) {
      var tag = e.target && e.target.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !(e.target && e.target.isContentEditable)) {
        e.preventDefault();
      }
    });
    window.gameModal.addEventListener('touchstart', function(e) {
      var t = e.target;
      if (t && t.closest && (t.closest('.tt-btn') || t.closest('.gh-pad-btn') || t.tagName === 'CANVAS')) {
        e.preventDefault();
      }
    }, { passive: false });
  }
}

// Cerrar con Escape
window.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && window.gameModal && window.gameModal.style.display === 'flex') {
    closeGameModal();
  }
});

// Arrancar en cuanto el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGamesHubOrchestrator);
} else {
  initGamesHubOrchestrator();
}
