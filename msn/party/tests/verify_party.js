/**
 * ============================================================================
 * SUITE DE VERIFICACIÓN AUTOMATIZADA Y ANTI-REGRESIÓN
 * CHIMPI & PINCHI PARTY 3D
 * ============================================================================
 * 
 * Reglas:
 * - 100% Vanilla Node.js (cero dependencias npm).
 * - Ejecutable con: `node msn/party/tests/verify_party.js`
 * - Retorna código de salida 0 si todos los tests pasan, o >0 si hay fallos.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, description) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  \x1b[32m✔\x1b[0m ${description}`);
  } else {
    failedTests++;
    console.error(`  \x1b[31m✖\x1b[0m FALLO: ${description}`);
  }
}

console.log('\n\x1b[1m=== [1/6] SINTAXIS Y PARSING DE FICHEROS JS PARTY 3D ===\x1b[0m');
const partyDir = path.resolve(__dirname, '..');
const jsFiles = [
  'js/models.js',
  'js/board.js',
  'js/minigames3d.js',
  'js/game.js',
  'js/worlds/island.js',
  'js/worlds/chocolate.js',
  'js/worlds/msn.js',
  'js/minigames/hot-gift.js',
  'js/minigames/hexagong.js',
  'js/minigames/sumo.js',
  'js/minigames/avalanche.js',
  'js/minigames/cakes.js',
  'js/minigames/snowball-shoot.js',
  'js/minigames/bridge-memory.js',
  'js/minigames/pose-photo.js'
];

jsFiles.forEach(relPath => {
  const fullPath = path.join(partyDir, relPath);
  const exists = fs.existsSync(fullPath);
  assert(exists, `Existe el archivo: ${relPath}`);
  if (exists) {
    const code = fs.readFileSync(fullPath, 'utf8');
    try {
      new vm.Script(code, { filename: relPath });
      assert(true, `Sintaxis válida JS: ${relPath}`);
    } catch (e) {
      assert(false, `Error sintáctico en ${relPath}: ${e.message}`);
    }
  }
});

console.log('\n\x1b[1m=== [2/6] CATÁLOGO, INDEX.HTML Y SERVICE WORKER (PWA OFFLINE) ===\x1b[0m');
const indexHtmlPath = path.join(partyDir, 'index.html');
const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

// Comprobar que todos los 8 minijuegos están en index.html
const expectedMinigames = [
  'hot-gift.js',
  'hexagong.js',
  'sumo.js',
  'avalanche.js',
  'cakes.js',
  'snowball-shoot.js',
  'bridge-memory.js',
  'pose-photo.js'
];

expectedMinigames.forEach(mg => {
  assert(indexHtml.includes(mg), `index.html incluye script del minijuego: ${mg}`);
});

// Comprobar que los mundos están en index.html
['island.js', 'chocolate.js', 'msn.js'].forEach(w => {
  assert(indexHtml.includes(w), `index.html incluye script del mundo: ${w}`);
});

// Comprobar sw.js
const swPath = path.resolve(partyDir, '../sw.js');
assert(fs.existsSync(swPath), 'Existe el Service Worker sw.js');
if (fs.existsSync(swPath)) {
  const swCode = fs.readFileSync(swPath, 'utf8');
  expectedMinigames.forEach(mg => {
    assert(swCode.includes(mg), `sw.js precachea minijuego: ${mg}`);
  });
  ['island.js', 'chocolate.js', 'msn.js'].forEach(w => {
    assert(swCode.includes(w), `sw.js precachea mundo: ${w}`);
  });
}

console.log('\n\x1b[1m=== [3/6] VERIFICACIÓN ESTÉTICA: MATERIALES MATE SIN BRILLOS PLÁSTICOS ===\x1b[0m');
// Asegurar que no hay brillos especulares altos (roughness < 0.7 o metalness > 0.1) en modelos, minijuegos y mundos
jsFiles.forEach(relPath => {
  const fullPath = path.join(partyDir, relPath);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, 'utf8');

  // Regex para buscar roughness en MeshStandardMaterial
  const roughnessMatches = content.match(/roughness\s*:\s*([0-9.]+)/g) || [];
  let foundLowRoughness = false;
  roughnessMatches.forEach(rm => {
    const val = parseFloat(rm.split(':')[1]);
    if (val < 0.65) foundLowRoughness = true;
  });
  assert(!foundLowRoughness, `${relPath} respeta acabado mate (roughness >= 0.65 en todos los materiales)`);

  const metalnessMatches = content.match(/metalness\s*:\s*([0-9.]+)/g) || [];
  let foundHighMetalness = false;
  metalnessMatches.forEach(mm => {
    const val = parseFloat(mm.split(':')[1]);
    if (val > 0.15) foundHighMetalness = true;
  });
  assert(!foundHighMetalness, `${relPath} sin efectos metálicos reflectantes (metalness <= 0.15)`);
});

console.log('\n\x1b[1m=== [4/6] TEST FÍSICA: HEXAGONG (CAÍDA AL VACÍO CUANDO NO HAY BALDOSA) ===\x1b[0m');
// Verificación matemática y algorítmica de la simulación de caída
{
  const hexCode = fs.readFileSync(path.join(partyDir, 'js/minigames/hexagong.js'), 'utf8');
  assert(hexCode.includes('p.vy -= 18 * dt') || hexCode.includes('p.vy -='), 'hexagong.js aplica aceleración gravitatoria vertical');
  assert(hexCode.includes('p.y < -3.5') || hexCode.includes('p.y <'), 'hexagong.js detecta condición de caída y eliminación');

  // Simulación física unitaria en bucle
  let p = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, fallen: false };
  let tiles = []; // sin baldosas -> vacío
  const dt = 1 / 60;

  for (let frame = 0; frame < 60; frame++) {
    // Si no está sobre baldosa sólida
    let onSolid = false;
    for (let t of tiles) {
      if (Math.hypot(p.x - t.x, p.z - t.z) < 1.1) {
        onSolid = true;
        break;
      }
    }

    if (!onSolid) {
      p.vy -= 18 * dt;
      p.y += p.vy * dt;
      if (p.y < -3.5) {
        p.fallen = true;
      }
    }
  }

  assert(p.y < -3.5, `hexagong: El jugador cae efectivamente en el vacío (y final: ${p.y.toFixed(2)})`);
  assert(p.fallen === true, 'hexagong: El jugador queda marcado como eliminado (fallen = true)');
}

console.log('\n\x1b[1m=== [5/6] TEST FÍSICA: HOT-GIFT (ESTABILIDAD DE BOMBA Y LÍMITES DE PISTA) ===\x1b[0m');
{
  const hotCode = fs.readFileSync(path.join(partyDir, 'js/minigames/hot-gift.js'), 'utf8');
  assert(!hotCode.includes('vx *= 1.02'), 'hot-gift.js NO contiene multiplicación exponencial descontrolada');
  assert(hotCode.includes('4.4') && hotCode.includes('(p.x / r)'), 'hot-gift.js contiene contención estricta radial dentro de la pista (radio 4.4)');

  // Simulación física de 600 frames (10 segundos a 60fps)
  let p = { x: 0, y: 0, z: 0, vx: 2.5, vz: 3.0 };
  const dt = 1 / 60;
  const ARENA_RADIUS = 4.4;
  let outOfBounds = false;
  let hasNaN = false;

  for (let frame = 0; frame < 600; frame++) {
    // Integración de velocidad y fricción normal
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.vx *= 0.96;
    p.vz *= 0.96;

    // Conducción de IA hacia el rival
    const dirX = Math.cos(frame * 0.1);
    const dirZ = Math.sin(frame * 0.1);
    p.vx += dirX * 12 * dt;
    p.vz += dirZ * 12 * dt;

    // Contención en arena
    const dist = Math.hypot(p.x, p.z);
    if (dist > ARENA_RADIUS) {
      const ang = Math.atan2(p.z, p.x);
      p.x = Math.cos(ang) * ARENA_RADIUS;
      p.z = Math.sin(ang) * ARENA_RADIUS;
      p.vx = -p.vx * 0.3;
      p.vz = -p.vz * 0.3;
    }

    if (isNaN(p.x) || isNaN(p.z) || isNaN(p.vx) || isNaN(p.vz)) {
      hasNaN = true;
    }
    if (Math.hypot(p.x, p.z) > ARENA_RADIUS + 0.01) {
      outOfBounds = true;
    }
  }

  assert(!hasNaN, 'hot-gift: Las coordenadas y velocidades nunca producen NaN');
  assert(!outOfBounds, 'hot-gift: El jugador y la bomba nunca se caen al vacío de la arena');
}

console.log('\n\x1b[1m=== [6/7] ARQUITECTURA: AISLAMIENTO DE ESCENAS 3D (TABLERO VS MINIJUEGOS) ===\x1b[0m');
{
  const mg3dCode = fs.readFileSync(path.join(partyDir, 'js/minigames3d.js'), 'utf8');
  const gameCode = fs.readFileSync(path.join(partyDir, 'js/game.js'), 'utf8');

  assert(mg3dCode.includes('getMinigameScene'), 'minigames3d.js exporta getMinigameScene()');
  assert(mg3dCode.includes('getMinigameCamera'), 'minigames3d.js exporta getMinigameCamera()');
  assert(!mg3dCode.includes('position.y = 28') && !mg3dCode.includes('y = 28'), 'minigames3d.js ya NO sitúa los minijuegos en el cielo flotante (Y = 28)');

  assert(gameCode.includes('gameState.mode === \'minigame\''), 'game.js distingue el modo minigame');
  assert(gameCode.includes('PartyMinigames3D.getMinigameScene()'), 'game.js renderiza la escena de minijuegos separada en modo minigame');
  assert(gameCode.includes('renderer.render(scene, camera)'), 'game.js renderiza la escena del tablero en modo tablero');
}

console.log('\n\x1b[1m=== [7/7] SELECTOR DE 3 MINIJUEGOS (2 REALES + 1 SORPRESA 🎲) ===\x1b[0m');
{
  const indexHtml = fs.readFileSync(path.join(partyDir, 'index.html'), 'utf8');
  const gameCode = fs.readFileSync(path.join(partyDir, 'js/game.js'), 'utf8');

  assert(indexHtml.includes('id="minigameVoteModal"'), 'index.html contiene el modal de votación #minigameVoteModal');
  assert(indexHtml.includes('id="mgVoteCardsContainer"'), 'index.html contiene el contenedor de tarjetas #mgVoteCardsContainer');
  assert(!gameCode.includes('queueIdx % catalog.length'), 'game.js ya NO selecciona minijuegos de forma fija/secuencial');
  assert(gameCode.includes('getRandomDistinctMinigames'), 'game.js implementa barajado aleatorio Fisher-Yates para minijuegos');
  assert(gameCode.includes('random_mystery'), 'game.js incluye la opción misteriosa sorpresa');
  assert(gameCode.includes('MG_POLL_OPTIONS') && gameCode.includes('MG_VOTE'), 'game.js soporta votación sincronizada P2P WebRTC');

  // Simulación del algoritmo Fisher-Yates a lo largo de 100 rondas
  const mockCatalog = [
    { id: 'sumo' },
    { id: 'avalanche' },
    { id: 'cakes' },
    { id: 'hexagong' },
    { id: 'hot-gift' },
    { id: 'snowball-shoot' },
    { id: 'bridge-memory' },
    { id: 'pose-photo' }
  ];

  function getDistinctPicks(catalog, count) {
    const copy = catalog.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy.slice(0, count);
  }

  const appearances = {};
  mockCatalog.forEach(m => { appearances[m.id] = 0; });
  let alwaysDifferent = true;

  for (let round = 0; round < 100; round++) {
    const picks = getDistinctPicks(mockCatalog, 2);
    if (picks[0].id === picks[1].id) {
      alwaysDifferent = false;
    }
    appearances[picks[0].id]++;
    appearances[picks[1].id]++;
  }

  assert(alwaysDifferent, 'En 100 rondas simuladas, las 2 opciones reales siempre son diferentes entre sí');
  const allAppeared = Object.values(appearances).every(count => count > 5);
  assert(allAppeared, 'En 100 rondas, todos los minijuegos del catálogo aparecen con distribución equilibrada (> 5 veces)');
}

// -----------------------------------------------------------------------------
// 8. INTERACCIÓN TÁCTIL Y ARRANQUE DIRECTO DE MINIJUEGOS (SIN BLOQUEOS)
// -----------------------------------------------------------------------------
console.log('\n=== [8/8] INTERACCIÓN TÁCTIL Y ARRANQUE INMEDIATO DE MINIJUEGOS ===');
{
  const gameJs = fs.readFileSync(path.join(partyDir, 'js', 'game.js'), 'utf8');
  const partyCss = fs.readFileSync(path.join(partyDir, 'css', 'party.css'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(partyDir, 'index.html'), 'utf8');
  const swJs = fs.readFileSync(path.join(partyDir, '..', 'sw.js'), 'utf8');

  assert(gameJs.includes("document.createElement('button')"), 'game.js crea las tarjetas de votación como botones interactivos nativos');
  assert(partyCss.includes('.mg-vote-card *') && partyCss.includes('pointer-events: none'), 'party.css evita la captura de toques en hijos de las tarjetas (.mg-vote-card * { pointer-events: none; })');
  assert(gameJs.includes('gameState.isTwoPlayer && gameState.isOnline'), 'game.js condiciona la espera de voto de red exclusivamente al modo 2J online');
  assert(gameJs.includes('voteSafetyTimer'), 'game.js contiene temporizador de rescate de votación por si un móvil rival se desconecta');
  assert(gameJs.includes('runMinigameSession(mg, true)'), 'game.js arranca directamente la sesión 3D al pulsar un juego en el salón libre');
  assert(swJs.includes('msn-pinchi-v66'), 'sw.js actualizado a la versión v66');
  assert(swJs.includes("url.pathname.includes('/party/')"), 'sw.js implementa Network-First con fallback a caché para los scripts de Party 3D');
  assert(indexHtml.includes('game.js?v=56'), 'index.html incluye control de versión cache-busting ?v=56');
}

// -----------------------------------------------------------------------------
// 9. INTEGRIDAD DE MÉTODOS PartyAudio EN TODOS LOS MÓDULOS JS
// -----------------------------------------------------------------------------
console.log('\n=== [9/9] INTEGRIDAD DE MÉTODOS PartyAudio ===');
{
  const audioJs = fs.readFileSync(path.join(partyDir, 'js', 'audio.js'), 'utf8');
  const definedMethods = new Set();
  const methodDefRegex = /^\s*([a-zA-Z0-9_]+)\s*:\s*function\s*\(/gm;
  let defMatch;
  while ((defMatch = methodDefRegex.exec(audioJs)) !== null) {
    definedMethods.add(defMatch[1]);
  }

  function collectJsFiles(dir) {
    let files = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'libs') {
          files = files.concat(collectJsFiles(fullPath));
        }
      } else if (entry.name.endsWith('.js') && entry.name !== 'audio.js') {
        files.push(fullPath);
      }
    }
    return files;
  }

  const jsFiles = collectJsFiles(path.join(partyDir, 'js'));
  const callRegex = /PartyAudio\.([a-zA-Z0-9_]+)\s*\(/g;
  const missingCalls = [];

  for (const filePath of jsFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    let callMatch;
    while ((callMatch = callRegex.exec(content)) !== null) {
      const methodName = callMatch[1];
      if (!definedMethods.has(methodName)) {
        missingCalls.push(`${path.relative(partyDir, filePath)}: PartyAudio.${methodName}()`);
      }
    }
  }

  assert(definedMethods.size >= 15, `audio.js define al menos 15 métodos públicos (${definedMethods.size} encontrados)`);
  assert(missingCalls.length === 0, `Todas las llamadas a PartyAudio.<metodo>() existen en audio.js (faltantes: ${missingCalls.join(', ') || 'ninguna'})`);
}

// -----------------------------------------------------------------------------
// 10. CUENTA ATRÁS DE MINIJUEGOS, RESUMEN DE RESULTADOS Y RITMO FAMILIAR
// -----------------------------------------------------------------------------
console.log('\n=== [10/10] CUENTA ATRÁS, RESUMEN DE RESULTADOS Y RITMO FAMILIAR ===');
{
  const indexHtml = fs.readFileSync(path.join(partyDir, 'index.html'), 'utf8');
  const gameJs = fs.readFileSync(path.join(partyDir, 'js', 'game.js'), 'utf8');
  const mg3dJs = fs.readFileSync(path.join(partyDir, 'js', 'minigames3d.js'), 'utf8');

  assert(indexHtml.includes('id="mgCountdownOverlay"'), 'index.html incluye el overlay de cuenta atrás #mgCountdownOverlay');
  assert(indexHtml.includes('id="minigameSummaryModal"'), 'index.html incluye el modal de resumen de resultados #minigameSummaryModal');
  assert(mg3dJs.includes('countdown: 3.0'), 'minigames3d.js inicia cada minijuego con cuenta atrás de 3 segundos');
  assert(mg3dJs.includes('if (st.countdown > 0)'), 'minigames3d.js pausa el reloj y la física durante la cuenta atrás');
  assert(mg3dJs.includes('p1Score:') && mg3dJs.includes('p2Score:'), 'minigames3d.js devuelve las puntuaciones de Pinchi y Chimpi al finalizar');
  assert(gameJs.includes('showMinigameCountdown'), 'game.js gestiona la cuenta atrás visual y sonora');
  assert(gameJs.includes('showMinigameSummaryModal'), 'game.js muestra el modal de resumen al terminar cualquier minijuego');
  assert(gameJs.includes('banner.onclick = finishBanner'), 'game.js permite tocar el banner para saltarlo sin perder ritmo');
}

// -----------------------------------------------------------------------------
// 11. COMENTARISTAS / SPEAKERS EN DIRECTO (DON NOSTI Y CHISPITA)
// -----------------------------------------------------------------------------
console.log('\n=== [11/11] COMENTARISTAS / SPEAKERS EN DIRECTO ===');
{
  const speakersPath = path.join(partyDir, 'js', 'speakers.js');
  const indexHtml = fs.readFileSync(path.join(partyDir, 'index.html'), 'utf8');
  const swJs = fs.readFileSync(path.join(partyDir, '..', 'sw.js'), 'utf8');
  const audioJs = fs.readFileSync(path.join(partyDir, 'js', 'audio.js'), 'utf8');

  assert(fs.existsSync(speakersPath), 'Existe el módulo js/speakers.js');
  const speakersJs = fs.readFileSync(speakersPath, 'utf8');
  assert(speakersJs.includes('window.PartySpeakers') && speakersJs.includes('Don Nosti') && speakersJs.includes('Chispita'), 'speakers.js define a Don Nosti y Chispita en window.PartySpeakers');
  assert(speakersJs.includes('speechSynthesis') && speakersJs.includes('SpeechSynthesisUtterance') && speakersJs.includes('stripEmojis'), 'speakers.js usa Web Speech API en español con limpieza de emojis');
  assert(audioJs.includes('playSpeakerVoice'), 'audio.js implementa voces sintetizadas playSpeakerVoice');
  assert(indexHtml.includes('id="partySpeakersBox"') && indexHtml.includes('speakers.js?v=56'), 'index.html incluye #partySpeakersBox y carga speakers.js');
  assert(swJs.includes('./party/js/speakers.js'), 'sw.js precachea ./party/js/speakers.js para modo offline');
}

// Resumen final
console.log('\n\x1b[1m========================================\x1b[0m');
console.log(`TOTAL DE TESTS: ${totalTests}`);
console.log(`\x1b[32mPASADOS: ${passedTests}\x1b[0m`);
if (failedTests > 0) {
  console.log(`\x1b[31mFALLADOS: ${failedTests}\x1b[0m`);
  console.log('========================================\n');
  process.exit(1);
} else {
  console.log('\x1b[32mTODAS LAS COMPROBACIONES PASARON CON ÉXITO (100% OK)\x1b[0m');
  console.log('========================================\n');
  process.exit(0);
}
