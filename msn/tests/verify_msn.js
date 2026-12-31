// =============================================================================
// SUITE DE VERIFICACIÓN INTEGRAL - MSN MESSENGER, MINIJUEGOS, GUITAR HERO Y PWA
// Ejecutar con: node msn/tests/verify_msn.js (sin dependencias externas ni npm)
// =============================================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const MSN_DIR = path.resolve(__dirname, '..');
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ ${name}: ${err.message}`);
    failed++;
  }
}

function listJsRecursive(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests' || entry.name === 'party') continue;
      out.push(...listJsRecursive(full));
    } else if (entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

console.log('\n[1/5] Sintaxis JS de msn/ y minijuegos');
const jsFiles = listJsRecursive(MSN_DIR);
for (const file of jsFiles) {
  const rel = path.relative(MSN_DIR, file);
  test(`Sintaxis válida: ${rel}`, () => {
    const code = fs.readFileSync(file, 'utf8');
    new vm.Script(code, { filename: rel });
  });
}

console.log('\n[2/5] Integridad PWA (index.html, manifest.json, sw.js)');
const indexHtml = fs.readFileSync(path.join(MSN_DIR, 'index.html'), 'utf8');
const swCode = fs.readFileSync(path.join(MSN_DIR, 'sw.js'), 'utf8');

test('manifest.json es JSON válido y sus iconos existen en disco', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(MSN_DIR, 'manifest.json'), 'utf8'));
  assert(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'Faltan iconos en manifest.json');
  for (const icon of manifest.icons) {
    const p = path.join(MSN_DIR, icon.src.replace(/^\.\//, ''));
    assert(fs.existsSync(p), `Icono no encontrado: ${icon.src}`);
  }
});

test('Todos los recursos en CORE_ASSETS de sw.js existen en disco', () => {
  const matches = [...swCode.matchAll(/'(\.\/[^']+)'/g)];
  assert(matches.length > 20, 'CORE_ASSETS parece vacío');
  for (const m of matches) {
    const rel = m[1].replace(/^\.\//, '');
    if (!rel) continue;
    const full = path.join(MSN_DIR, rel);
    assert(fs.existsSync(full), `Falta en disco: ${m[1]}`);
  }
});

test('Todos los scripts/estilos locales de index.html existen y están en sw.js', () => {
  const refs = [...indexHtml.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1]);
  const uniqueRefs = [...new Set(refs)].filter(r => r !== './turn_config.local.js');
  for (const ref of uniqueRefs) {
    const full = path.join(MSN_DIR, ref.replace(/^\.\//, ''));
    assert(fs.existsSync(full), `Referencia rota en index.html: ${ref}`);
    assert(swCode.includes(`'${ref}'`), `No precacheado en sw.js: ${ref}`);
  }
});

console.log('\n[3/5] Catálogo de Minijuegos y enrutado P2P');
const minigamesCode = fs.readFileSync(path.join(MSN_DIR, 'minigames.js'), 'utf8');
const liveCode = fs.readFileSync(path.join(MSN_DIR, 'live_chimpi.js'), 'utf8');

test('MSN_GAMES_CATALOG y HUB_GAME_CATEGORIES válidos y completos', () => {
  const ctx = { window: { addEventListener: () => {} }, document: { getElementById: () => null }, localStorage: { getItem: () => null } };
  vm.createContext(ctx);
  vm.runInContext(minigamesCode, ctx);
  const catalog = ctx.MSN_GAMES_CATALOG;
  const cats = ctx.HUB_GAME_CATEGORIES;
  assert(Array.isArray(catalog) && catalog.length >= 25, 'Catálogo incompleto');
  for (const g of catalog) {
    assert(g.id && g.title && g.fn, `Entrada incompleta: ${JSON.stringify(g)}`);
    if (!g.featured3D) {
      assert(cats[g.id], `Juego sin categoría en HUB_GAME_CATEGORIES: ${g.id}`);
    }
  }
  const gh = catalog.find(g => g.id === 'guitarhero');
  assert(gh && gh.fn === 'openGuitarHeroGame', 'guitarhero mal registrado en catálogo');
});

test('Guitar Hero y minijuegos Live enrutados en live_chimpi.js', () => {
  assert(minigamesCode.includes("'guitarhero'"), 'guitarhero falta en liveGameIds');
  assert(liveCode.includes("data.game === 'guitarhero'"), 'Falta case open_game para guitarhero');
  assert(liveCode.includes("gameId === 'guitarhero'"), 'Falta accept invite para guitarhero');
  assert(liveCode.includes("data.gameId === 'guitarhero'"), 'Falta handleIncomingGameInviteResponse para guitarhero');
  assert(liveCode.includes("case 'gh_start':"), 'Falta handler gh_start');
  assert(liveCode.includes("case 'gh_score':"), 'Falta handler gh_score');
  assert(liveCode.includes("case 'gh_finish':"), 'Falta handler gh_finish');
});

console.log('\n[4/5] Validación de los 5 Charts de Guitar Hero');
const chartCtx = { window: {} };
vm.createContext(chartCtx);
const chartFiles = fs.readdirSync(path.join(MSN_DIR, 'games', 'charts')).filter(f => f.endsWith('.js'));
assert(chartFiles.length >= 5, 'Se esperaban al menos 5 charts');
for (const cf of chartFiles) {
  vm.runInContext(fs.readFileSync(path.join(MSN_DIR, 'games', 'charts', cf), 'utf8'), chartCtx);
}

for (const [id, chart] of Object.entries(chartCtx.window.GH_CHARTS)) {
  test(`Chart "${id}" (${chart.artist} - ${chart.title}) válido`, () => {
    const audioPath = path.join(MSN_DIR, chart.audio.replace(/^\.\//, ''));
    assert(fs.existsSync(audioPath), `Audio no encontrado: ${chart.audio}`);
    assert(chart.duration > 30 && chart.bpm > 40, 'Metadatos inválidos');
    assert(Array.isArray(chart.beats) && chart.beats.length > 40, `Falta mapa de beats en ${id}`);
    for (let bi = 1; bi < chart.beats.length; bi++) {
      assert(chart.beats[bi] > chart.beats[bi - 1], `Beats desordenados en ${id}`);
    }

    function beatPos(t) {
      const b = chart.beats, n = b.length;
      if (t <= b[0]) return (t - b[0]) / (b[1] - b[0]);
      if (t >= b[n - 1]) return (n - 1) + (t - b[n - 1]) / (b[n - 1] - b[n - 2]);
      let lo = 0, hi = n - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (b[m] <= t) lo = m; else hi = m; }
      return lo + (t - b[lo]) / (b[lo + 1] - b[lo]);
    }
    function beatTime(u) {
      const b = chart.beats, n = b.length;
      if (u <= 0) return b[0] + u * (b[1] - b[0]);
      if (u >= n - 1) return b[n - 1] + (u - (n - 1)) * (b[n - 1] - b[n - 2]);
      const k = Math.floor(u);
      return b[k] + (u - k) * (b[k + 1] - b[k]);
    }

    const expectedLanes = { easy: 3, medium: 3, hard: 4 };
    const expectedDiv = { easy: 2, medium: 2, hard: 4 };
    for (const [dk, lanes] of Object.entries(expectedLanes)) {
      const d = chart.difficulties[dk];
      assert(d, `Falta dificultad ${dk}`);
      assert.strictEqual(d.lanes, lanes, `${id}.${dk} debe tener ${lanes} carriles`);
      assert(Array.isArray(d.notes) && d.notes.length > 50, `${id}.${dk} tiene muy pocas notas`);

      let prevT = -1;
      const seen = new Set();
      const div = expectedDiv[dk];
      for (const n of d.notes) {
        assert(typeof n.t === 'number' && n.t >= 0 && n.t < chart.duration, `Nota fuera de rango t=${n.t}`);
        assert(Number.isInteger(n.lane) && n.lane >= 0 && n.lane < lanes, `Carril inválido lane=${n.lane}`);
        assert(n.t >= prevT, `Notas desordenadas en ${id}.${dk}: ${n.t} < ${prevT}`);
        prevT = n.t;
        const key = `${n.t}_${n.lane}`;
        assert(!seen.has(key), `Nota duplicada en ${id}.${dk}: ${key}`);
        seen.add(key);
        const u = Math.round(beatPos(n.t) * div) / div;
        const gridErr = Math.abs(n.t - beatTime(u));
        assert(gridErr <= 0.025, `Nota fuera de rejilla en ${id}.${dk} t=${n.t} (err=${(gridErr * 1000).toFixed(1)}ms)`);
      }

      // Agrupar por evento temporal para auditar ergonomía (acordes, notas largas y rachas)
      const events = [];
      for (const n of d.notes) {
        const last = events[events.length - 1];
        if (last && Math.abs(last.t - n.t) < 1e-4) last.notes.push(n);
        else events.push({ t: n.t, notes: [n] });
      }

      let sameStreak = 1;
      for (let ei = 0; ei < events.length; ei++) {
        const ev = events[ei];
        assert(ev.notes.length <= 2, `Acorde de 3+ dedos prohibido en ${id}.${dk} t=${ev.t}`);
        if (dk === 'easy') assert.strictEqual(ev.notes.length, 1, `Acorde doble en Fácil en ${id} t=${ev.t}`);

        if (ev.notes.length === 2) {
          const prevGap = ei > 0 ? ev.t - events[ei - 1].t : 99;
          const nextGap = ei + 1 < events.length ? events[ei + 1].t - ev.t : 99;
          assert(prevGap >= 0.25 && nextGap >= 0.25, `Acorde doble demasiado pegado en ${id}.${dk} t=${ev.t}`);
          sameStreak = 0;
        } else if (ei > 0 && events[ei - 1].notes.length === 1) {
          if (ev.notes[0].lane === events[ei - 1].notes[0].lane) {
            sameStreak++;
            assert(sameStreak <= 3, `Más de 3 notas seguidas en mismo carril en ${id}.${dk} t=${ev.t}`);
          } else {
            sameStreak = 1;
          }
        } else {
          sameStreak = 1;
        }

        for (const n of ev.notes) {
          if (n.dur) {
            const endT = n.t + n.dur;
            for (let ej = ei + 1; ej < events.length && events[ej].t < endT + 0.04; ej++) {
              assert.fail(`Solapamiento de nota larga en ${id}.${dk} t=${n.t}..${endT.toFixed(2)} con t=${events[ej].t}`);
            }
          }
        }
      }
    }
  });
}

console.log('\n[5/5] Pruebas funcionales de Guitar Hero (Solitario + Live P2P)');
function createMockDom() {
  const elements = new Map();
  function makeEl(tag, id) {
    const listeners = {};
    return {
      tagName: tag,
      id: id || '',
      style: {},
      classList: {
        _set: new Set(),
        toggle(c, force) { if (force === undefined) { this._set.has(c) ? this._set.delete(c) : this._set.add(c); } else if (force) this._set.add(c); else this._set.delete(c); },
        contains(c) { return this._set.has(c); }
      },
      _innerHTML: '',
      set innerHTML(v) { this._innerHTML = String(v); },
      get innerHTML() { return this._innerHTML; },
      textContent: '',
      value: '',
      querySelector: () => ({ style: {}, insertBefore: () => {}, appendChild: () => {} }),
      querySelectorAll: () => [],
      addEventListener: (ev, fn) => { listeners[ev] = listeners[ev] || []; listeners[ev].push(fn); },
      removeEventListener: () => {},
      getContext: () => ({
        createLinearGradient: () => ({ addColorStop: () => {} }),
        fillRect: () => {}, strokeRect: () => {}, beginPath: () => {}, closePath: () => {},
        moveTo: () => {}, lineTo: () => {}, ellipse: () => {}, arc: () => {},
        fill: () => {}, stroke: () => {}, save: () => {}, restore: () => {},
        translate: () => {}, scale: () => {}, fillText: () => {}
      }),
      getBoundingClientRect: () => ({ left: 0, width: 360 })
    };
  }
  const modal = makeEl('div', 'gameModal');
  const title = makeEl('span', 'gameTitle');
  const content = makeEl('div', 'gameContent');
  const closeBtn = makeEl('button', 'closeGameBtn');
  elements.set('gameModal', modal);
  elements.set('gameTitle', title);
  elements.set('gameContent', content);
  elements.set('closeGameBtn', closeBtn);

  return {
    modal, title, content,
    document: {
      head: { appendChild: () => {} },
      createElement: (t) => makeEl(t),
      getElementById: (id) => elements.get(id) || null,
      querySelector: () => null,
      addEventListener: () => {}
    }
  };
}

test('openGuitarHeroGame(true) abre en Solitario y renderiza bandas/canciones', () => {
  const dom = createMockDom();
  const win = {
    GH_CHARTS: chartCtx.window.GH_CHARTS,
    gameModal: dom.modal,
    gameTitle: dom.title,
    gameContent: dom.content,
    addEventListener: () => {},
    removeEventListener: () => {}
  };
  const ctx = {
    window: win,
    document: dom.document,
    localStorage: { getItem: () => null, setItem: () => {} },
    Audio: function () { return { play: () => Promise.resolve(), pause: () => {}, addEventListener: () => {}, currentTime: 0 }; },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    console
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(MSN_DIR, 'games', 'guitarhero.js'), 'utf8'), ctx);

  win.openGuitarHeroGame(true);
  assert(dom.content.innerHTML.includes('ghBandSelect'), 'No se renderizó selector de bandas');
  assert(dom.content.innerHTML.includes('Avril Lavigne'), 'Falta Avril Lavigne');
  assert(dom.content.innerHTML.includes('System of a Down'), 'Falta System of a Down');
  assert(dom.content.innerHTML.includes('Sum 41'), 'Falta Sum 41');
  assert(dom.content.innerHTML.includes('Linkin Park'), 'Falta Linkin Park');
  assert(dom.content.innerHTML.includes('The Killers'), 'Falta The Killers');
  assert(!dom.content.innerHTML.includes('Duelo Online 1v1'), 'No debe mostrar banner Live en modo Solitario');
});

test('openGuitarHeroGame() en modo Live P2P registra handlers y envía/recibe eventos', () => {
  const dom = createMockDom();
  const sent = [];
  const win = {
    GH_CHARTS: chartCtx.window.GH_CHARTS,
    gameModal: dom.modal,
    gameTitle: dom.title,
    gameContent: dom.content,
    _liveConnection: { open: true, send: (p) => sent.push(p) },
    _isChimpiMode: false,
    addEventListener: () => {},
    removeEventListener: () => {}
  };
  const ctx = {
    window: win,
    document: dom.document,
    localStorage: { getItem: () => null, setItem: () => {} },
    Audio: function () { return { play: () => Promise.resolve(), pause: () => {}, addEventListener: () => {}, currentTime: 0 }; },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    console
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(MSN_DIR, 'games', 'guitarhero.js'), 'utf8'), ctx);

  win.openGuitarHeroGame();
  assert(dom.content.innerHTML.includes('Duelo Online 1v1'), 'Debe mostrar banner de Duelo Online 1v1');
  assert.strictEqual(typeof win._handleRemoteGuitarHeroStart, 'function');
  assert.strictEqual(typeof win._handleRemoteGuitarHeroScore, 'function');
  assert.strictEqual(typeof win._handleRemoteGuitarHeroFinish, 'function');

  // Simular inicio remoto y puntuación remota
  win._handleRemoteGuitarHeroStart({ chartId: 'the_killers', diffKey: 'hard' });
  assert(dom.content.innerHTML.includes('ghLiveDuelBar'), 'Debe renderizar marcador en vivo ghLiveDuelBar');
  win._handleRemoteGuitarHeroScore({ score: 1500, combo: 12, tier: 1 });
  win._stopGuitarHeroSession();

  // Simular gh_start en buffer antes de abrir openGuitarHeroGame
  win._pendingGuitarHeroStart = { chartId: 'sum_41', diffKey: 'medium', durationSec: 30 };
  win.openGuitarHeroGame();
  assert(dom.content.innerHTML.includes('ghLiveDuelBar'), 'Debe consumir _pendingGuitarHeroStart al abrir');
  win._stopGuitarHeroSession();
});

test('Modo Torneo MSN registra juegos aleatorios y sincroniza marcador/muerte súbita', () => {
  assert(minigamesCode.includes("'tournament'"), 'tournament falta en liveGameIds');
  assert(liveCode.includes("case 'tournament_invite':"), 'Falta handler tournament_invite');
  assert(liveCode.includes("case 'tournament_start_round':"), 'Falta handler tournament_start_round');
  assert(liveCode.includes("case 'tournament_sync':"), 'Falta handler tournament_sync');

  const dom = createMockDom();
  const sent = [];
  const win = {
    gameModal: dom.modal,
    gameTitle: dom.title,
    gameContent: dom.content,
    _liveConnection: { open: true, send: (p) => sent.push(p) },
    _isChimpiMode: false,
    addEventListener: () => {},
    sendLiveGameAbandon: () => { win._abandoned = true; },
    GH_CHARTS: chartCtx.window.GH_CHARTS,
    generateMemoryDeckIds: () => Array.from({ length: 12 }, (_, i) => i),
    generatePuzzleRaceConfig: (g) => ({ gridSize: g, rounds: ['a', 'b', 'c'] })
  };
  const openStub = (passArgs) => {
    win.closeGameModal(passArgs);
    win._opened = (win._opened || 0) + 1;
  };
  const ctx = {
    window: win,
    document: dom.document,
    localStorage: { getItem: () => null, setItem: () => {} },
    console,
    Math,
    setTimeout: () => 999,
    clearTimeout: () => {},
    openTicTacToeGame: () => openStub(true),
    openConnect4Game: () => openStub(true),
    openBuzzDuelGame: () => openStub(true),
    openTugOfWarGame: () => openStub(true),
    openAirHockeyGame: () => openStub(true),
    openStackTowerGame: () => openStub(true),
    openMemoryGame: () => openStub(true),
    openPuzzleGame: () => openStub(undefined),
    openMinesRaceGame: () => openStub(true),
    openMinesFlagsGame: () => openStub(true),
    openTetrisGame: () => openStub(true),
    openBattleshipGame: () => openStub(true),
    openGuitarHeroGame: () => openStub(true)
  };
  vm.createContext(ctx);
  vm.runInContext(minigamesCode, ctx);
  vm.runInContext(fs.readFileSync(path.join(MSN_DIR, 'games', 'tournament.js'), 'utf8'), ctx);

  win.openTournamentGame();
  assert(dom.content.innerHTML.includes('Modo Torneo MSN'), 'Debe renderizar el selector de torneo');
  assert(dom.content.innerHTML.includes('3 Partidas') && dom.content.innerHTML.includes('5 Partidas') && dom.content.innerHTML.includes('7 Partidas'), 'Faltan opciones 3/5/7');
  assert.strictEqual(typeof win.reportTournamentMatchResult, 'function');

  // Simular torneo al mejor de 3 con empate 1-1 -> Muerte Súbita -> Campeona Pinchi
  const plan = {
    id: 'tour_test',
    active: true,
    finished: false,
    champion: null,
    hostRole: 'pinchi',
    bestOf: 3,
    targetWins: 2,
    scorePinchi: 0,
    scoreChimpi: 0,
    roundIndex: 0,
    inRound: true,
    rounds: [
      { index: 0, gameId: 'tictactoe', title: 'Tres en Raya', icon: '❌⭕', winner: null, suddenDeath: false, config: {} },
      { index: 1, gameId: 'connect4', title: 'Conecta 4', icon: '🔴🔵', winner: null, suddenDeath: false, config: {} },
      { index: 2, gameId: 'puzzle', title: 'Puzzle', icon: '🧩', winner: null, suddenDeath: false, config: {} }
    ],
    usedGameIds: ['tictactoe', 'connect4', 'puzzle']
  };
  win.startTournamentFromInvite(plan, true);
  win._handleRemoteTournamentStartRound({ tournamentId: 'tour_test', roundIndex: 0, round: plan.rounds[0], state: plan });
  assert.strictEqual(win._opened, 1, 'Debe abrir el juego de la ronda');
  assert.strictEqual(win.isTournamentActive(), true, 'closeGameModal(true) del juego no debe borrar el torneo');
  assert(!win._abandoned, 'No debe enviar abandono al abrir ronda');
  win.reportTournamentMatchResult('pinchi');
  // Segunda llamada duplicada dentro de la misma ronda no debe sumar 2-0
  win.reportTournamentMatchResult('pinchi');
  const sync1 = sent.find(p => p.type === 'tournament_sync');
  assert(sync1 && sync1.state.scorePinchi === 1 && sync1.state.roundIndex === 1, 'Debe sumar exactamente 1 punto a Pinchi');

  // Ronda 2 empate, Ronda 3 (puzzle llama a closeGameModal sin args) gana Chimpi -> Empate global 1-1 -> genera Ronda 4 Muerte Súbita
  win._handleRemoteTournamentStartRound({ tournamentId: 'tour_test', roundIndex: 1, round: plan.rounds[1], state: sync1.state });
  win.reportTournamentMatchResult('draw');
  win._handleRemoteTournamentStartRound({ tournamentId: 'tour_test', roundIndex: 2, round: plan.rounds[2], state: sent[sent.length - 1].state });
  assert.strictEqual(win.isTournamentActive(), true, 'closeGameModal() en puzzle no debe cancelar torneo');
  assert(!win._abandoned, 'No debe enviar abandono cuando puzzle llama closeGameModal()');
  win.reportTournamentMatchResult('chimpi');
  const sync3 = sent[sent.length - 1];
  assert.strictEqual(sync3.state.rounds.length, 4, 'Debe añadir ronda de Muerte Súbita tras empate 1-1');
  assert.strictEqual(sync3.state.rounds[3].suddenDeath, true);

  // Ronda 4 gana Pinchi -> Campeona
  win._handleRemoteTournamentStartRound({ tournamentId: 'tour_test', roundIndex: 3, round: sync3.state.rounds[3], state: sync3.state });
  win.reportTournamentMatchResult('pinchi');
  const sync4 = sent[sent.length - 1];
  assert.strictEqual(sync4.state.finished, true);
  assert.strictEqual(sync4.state.champion, 'pinchi');

  // Simular reporte desde invitado (tournament_round_result) cuando anfitrión aún no lo procesó
  const planGuest = {
    id: 'tour_guest_test',
    active: true,
    finished: false,
    champion: null,
    hostRole: 'pinchi',
    bestOf: 3,
    targetWins: 2,
    scorePinchi: 0,
    scoreChimpi: 0,
    roundIndex: 0,
    inRound: true,
    rounds: [
      { index: 0, gameId: 'stacktower', title: 'Stack Tower', icon: '🏗️', winner: null, suddenDeath: false, config: {} },
      { index: 1, gameId: 'connect4', title: 'Conecta 4', icon: '🔴🔵', winner: null, suddenDeath: false, config: {} },
      { index: 2, gameId: 'puzzle', title: 'Puzzle', icon: '🧩', winner: null, suddenDeath: false, config: {} }
    ],
    usedGameIds: ['stacktower', 'connect4', 'puzzle']
  };
  win.startTournamentFromInvite(planGuest, true);
  win._handleRemoteTournamentStartRound({ tournamentId: 'tour_guest_test', roundIndex: 0, round: planGuest.rounds[0], state: planGuest });
  sent.length = 0;
  win._handleRemoteTournamentRoundResult({ tournamentId: 'tour_guest_test', roundIndex: 0, winner: 'chimpi' });
  const syncGuest = sent.find(p => p.type === 'tournament_sync');
  assert(syncGuest && syncGuest.state.scoreChimpi === 1, 'Anfitrión debe aceptar tournament_round_result del invitado');
});

console.log(`\n=============================================`);
console.log(`Resultado: ${passed} pasados, ${failed} fallidos`);
console.log(`=============================================\n`);
if (failed > 0) process.exit(1);
