// ============================================================================
// MSN GAMES - STACK TOWER MSN (MODO INDIVIDUAL Y DUELO ONLINE 1v1 P2P)
// ============================================================================
(function () {
  'use strict';

  const BEST_KEY = 'msn_stack_best';
  const SOUND_KEY = 'msn_stack_sound';

  const CANVAS_W = 320;
  const CANVAS_H = 420;
  const BASE_Y = 360;
  const BLOCK_H = 24;
  const INITIAL_W = 166;
  const PERFECT_TOLERANCE = 5;

  const SCALE_NOTES = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  function injectStyles() {
    if (document.getElementById('msnStackStyles')) return;
    const style = document.createElement('style');
    style.id = 'msnStackStyles';
    style.textContent = `
      .st-wrap {
        width: 100%;
        max-width: 420px;
        margin: 0 auto;
        color: #f8fafc;
        background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
        border: 2px solid #38bdf8;
        border-radius: 12px;
        padding: 10px;
        box-sizing: border-box;
        font-family: Tahoma, Arial, sans-serif;
        user-select: none;
        -webkit-user-select: none;
      }
      .st-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
        font-size: 12px;
      }
      .st-mini-btn {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid #64748b;
        color: #f8fafc;
        border-radius: 999px;
        padding: 3px 8px;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .st-live-pill {
        background: rgba(34, 197, 94, 0.2);
        border: 1px solid #4ade80;
        color: #bbf7d0;
        border-radius: 999px;
        padding: 2px 8px;
        font-size: 10.5px;
        font-weight: 800;
      }
      .st-stats-row {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        margin-bottom: 8px;
      }
      .st-stat {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.3);
        border-radius: 8px;
        padding: 5px;
        text-align: center;
      }
      .st-stat small {
        display: block;
        font-size: 9px;
        color: #94a3b8;
        text-transform: uppercase;
      }
      .st-stat b {
        font-size: 14px;
        color: #fde047;
      }
      .st-canvas-wrap {
        position: relative;
        width: 100%;
        display: flex;
        justify-content: center;
      }
      .st-canvas {
        width: 100%;
        max-width: 340px;
        height: auto;
        aspect-ratio: 320 / 420;
        border: 2px solid #475569;
        border-radius: 10px;
        display: block;
        touch-action: none;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
      }
      .st-hint {
        text-align: center;
        font-size: 11px;
        color: #cbd5e1;
        margin-top: 6px;
      }
      .st-result-card {
        background: rgba(15, 23, 42, 0.96);
        border: 2px solid #facc15;
        border-radius: 12px;
        padding: 12px;
        text-align: center;
        margin-top: 8px;
      }
      .st-play-btn {
        background: linear-gradient(90deg, #facc15 0%, #fb923c 100%);
        color: #0f172a;
        border: none;
        border-radius: 999px;
        padding: 8px 18px;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function getBestScore() {
    try {
      return parseInt(localStorage.getItem(BEST_KEY), 10) || 0;
    } catch (e) { return 0; }
  }

  function saveBestScore(val) {
    try {
      if (val > getBestScore()) {
        localStorage.setItem(BEST_KEY, String(val));
        return true;
      }
    } catch (e) {}
    return false;
  }

  function openStackTowerGame(forceSolo) {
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

    window._activeLiveGame = isLive ? 'Stack Tower MSN' : null;

    const modal = window.gameModal || document.getElementById('gameModal');
    const title = window.gameTitle || document.getElementById('gameTitle');
    const content = window.gameContent || document.getElementById('gameContent');

    if (title) title.textContent = '🏗️ Stack Tower MSN';
    if (modal) {
      const win = modal.querySelector('.game-window');
      if (win) win.style.maxWidth = '440px';
    }

    function sendLive(payload) {
      if (isLive && window._liveConnection && window._liveConnection.open) {
        try { window._liveConnection.send(payload); } catch (e) {}
      }
    }

    let audioCtx = null;
    let soundEnabled = true;
    try {
      if (localStorage.getItem(SOUND_KEY) === '0') soundEnabled = false;
    } catch (e) {}

    function playTone(freq, dur, type, vol, delaySec) {
      if (!soundEnabled) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const t0 = audioCtx.currentTime + (delaySec || 0);
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(vol || 0.14, t0);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.14));
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + (dur || 0.14));
      } catch (e) {}
    }

    function playSeq(notes, type, vol) {
      let off = 0;
      notes.forEach(([f, d]) => {
        if (f > 0) playTone(f, d, type, vol, off);
        off += d * 0.72;
      });
    }

    let rafId = null;
    let stopped = false;
    let gameOver = false;
    let started = false;
    let lastTime = 0;

    let baseHue = Math.floor(Math.random() * 360);
    let blocks = [];
    let active = null;
    let fallingSlices = [];
    let perfectRings = [];
    let floatingTexts = [];
    let score = 0;
    let perfectCombo = 0;
    let cameraY = 0;
    let targetCameraY = 0;
    let shakeAmt = 0;

    let oppScore = 0;
    let oppWidthRatio = 1;
    let oppFinished = false;
    let oppFinalScore = 0;
    let localFinished = false;

    function blockHue(idx) {
      return (baseHue + idx * 9) % 360;
    }

    function renderUI() {
      if (!content) return;
      const best = getBestScore();
      content.innerHTML = `
        <div class="st-wrap">
          <div class="st-top-bar">
            <span>${mySymbol} <b>${myName}</b>${isLive ? ` vs ${oppSymbol} <b>${oppName}</b>` : ''}</span>
            <div style="display:flex;align-items:center;gap:5px;">
              <button type="button" id="stSoundBtn" class="st-mini-btn">${soundEnabled ? '🔊 Sonido' : '🔇 Silencio'}</button>
              <button type="button" id="stRestartBtn" class="st-mini-btn">🔄 Reiniciar</button>
              <button type="button" id="stHubBtn" class="st-mini-btn">🔙 Sala</button>
              ${isLive ? `<span class="st-live-pill">🟢 1v1</span>` : ''}
            </div>
          </div>

          <div class="st-stats-row">
            <div class="st-stat"><small>Pisos</small><b id="stScoreVal">0</b></div>
            <div class="st-stat"><small>Combo</small><b id="stComboVal">×0</b></div>
            <div class="st-stat"><small>${isLive ? oppName : 'Récord'}</small><b id="stThirdVal">${isLive ? '0' : best}</b></div>
          </div>

          <div class="st-canvas-wrap">
            <canvas id="stCanvas" class="st-canvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
          </div>

          <div id="stResultBox"></div>
          <div class="st-hint">Toca el tablero (o pulsa <b>Espacio</b>) para soltar el bloque</div>
        </div>
      `;
    }

    function syncStats() {
      const sEl = document.getElementById('stScoreVal');
      const cEl = document.getElementById('stComboVal');
      const tEl = document.getElementById('stThirdVal');
      if (sEl) sEl.textContent = String(score);
      if (cEl) cEl.textContent = `×${perfectCombo}`;
      if (tEl) tEl.textContent = isLive ? String(oppScore) : String(getBestScore());
    }

    function spawnActive() {
      const top = blocks[blocks.length - 1];
      const fromLeft = blocks.length % 2 === 1;
      const startX = fromLeft ? -top.w + 18 : CANVAS_W - 18;
      const speed = Math.min(280, 128 + score * 3.8);
      active = {
        x: startX,
        y: top.y - BLOCK_H,
        w: top.w,
        h: BLOCK_H,
        dir: fromLeft ? 1 : -1,
        speed: speed,
        hue: blockHue(blocks.length)
      };
    }

    function renderDuelResult() {
      const box = document.getElementById('stResultBox');
      if (!box) return;
      if (!isLive) {
        const isNewBest = saveBestScore(score);
        if (isNewBest) {
          playSeq([[523.25, 0.09], [659.25, 0.09], [783.99, 0.09], [1046.5, 0.28]], 'triangle', 0.16);
        }
        box.innerHTML = `
          <div class="st-result-card">
            <div style="font-size:15px;font-weight:900;color:#fde047;margin-bottom:4px;">${isNewBest ? 'NUEVO RÉCORD' : 'FIN DE LA TORRE'}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">Altura alcanzada: <b>${score} pisos</b> · Récord: <b>${getBestScore()}</b></div>
            <button type="button" id="stPlayAgainBtn" class="st-play-btn">🔁 Jugar otra vez</button>
          </div>
        `;
      } else if (!oppFinished) {
        box.innerHTML = `
          <div class="st-result-card">
            <div style="font-size:14px;font-weight:900;color:#fde047;margin-bottom:4px;">¡Torre terminada! (${score} pisos)</div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">Esperando a ${oppSymbol} ${oppName}...</div>
          </div>
        `;
      } else {
        let heading = 'EMPATE';
        let trWinner = 'draw';
        if (score > oppFinalScore) {
          heading = `GANA ${myName.toUpperCase()} ${mySymbol}`;
          trWinner = isChimpi ? 'chimpi' : 'pinchi';
        } else if (oppFinalScore > score) {
          heading = `GANA ${oppName.toUpperCase()} ${oppSymbol}`;
          trWinner = isChimpi ? 'pinchi' : 'chimpi';
        }
        if (typeof window.reportTournamentMatchResult === 'function') {
          window.reportTournamentMatchResult(trWinner);
        }
        box.innerHTML = `
          <div class="st-result-card">
            <div style="font-size:15px;font-weight:900;color:#fde047;margin-bottom:4px;">${heading}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">
              ${mySymbol} ${myName}: <b>${score} pisos</b> · ${oppSymbol} ${oppName}: <b>${oppFinalScore} pisos</b>
            </div>
            <button type="button" id="stPlayAgainBtn" class="st-play-btn">🔁 Revancha</button>
          </div>
        `;
      }
      const again = document.getElementById('stPlayAgainBtn');
      if (again) {
        again.addEventListener('click', () => {
          if (isLive) sendLive({ type: 'stack_rematch' });
          resetAndStart();
        });
      }
      syncStats();
    }

    function finishLocalGame() {
      if (gameOver) return;
      gameOver = true;
      localFinished = true;
      playSeq([[330, 0.11], [261.63, 0.12], [196, 0.28]], 'sawtooth', 0.11);
      if (isLive) {
        sendLive({ type: 'stack_finish', score: score });
      }
      renderDuelResult();
    }

    function dropBlock() {
      if (stopped || gameOver || !active) return;
      started = true;
      const top = blocks[blocks.length - 1];
      const diff = active.x - top.x;
      const absDiff = Math.abs(diff);

      // Si no solapa nada, cae el bloque entero y termina
      if (absDiff >= top.w) {
        fallingSlices.push({
          x: active.x,
          y: active.y,
          w: active.w,
          h: active.h,
          vx: active.dir * 45,
          vy: -40,
          rot: 0,
          vRot: active.dir * 2.2,
          hue: active.hue
        });
        active = null;
        finishLocalGame();
        return;
      }

      let placedX = active.x;
      let placedW = active.w;
      const isPerfect = absDiff <= PERFECT_TOLERANCE;

      if (isPerfect) {
        placedX = top.x;
        placedW = top.w;
        perfectCombo++;
        perfectRings.push({
          x: placedX,
          y: active.y,
          w: placedW,
          h: BLOCK_H,
          life: 0.42,
          maxLife: 0.42
        });

        let msgText = 'PERFECTO!';
        if (perfectCombo >= 3 && perfectCombo % 3 === 0 && placedW < INITIAL_W) {
          const grow = Math.min(12, INITIAL_W - placedW);
          placedW += grow;
          placedX -= grow / 2;
          msgText = '+ANCHO!';
        } else if (perfectCombo >= 2) {
          msgText = `COMBO x${perfectCombo}`;
        }
        floatingTexts.push({
          text: msgText,
          x: placedX + placedW / 2,
          y: active.y - 8,
          color: '#fef08a',
          size: 16,
          life: 0.85,
          maxLife: 0.85
        });
        const noteIdx = Math.min(SCALE_NOTES.length - 1, perfectCombo - 1);
        const baseFreq = SCALE_NOTES[noteIdx];
        if (msgText === '+ANCHO!') {
          playSeq([[baseFreq, 0.09], [baseFreq * 1.25, 0.09], [baseFreq * 1.5, 0.2]], 'triangle', 0.17);
        } else {
          playSeq([[baseFreq, 0.11], [baseFreq * 1.25, 0.18]], 'triangle', 0.16);
        }
      } else {
        perfectCombo = 0;
        const overlap = top.w - absDiff;
        const sliceW = absDiff;
        let sliceX;
        if (diff > 0) {
          // Sobresale por la derecha
          placedX = active.x;
          placedW = overlap;
          sliceX = top.x + top.w;
        } else {
          // Sobresale por la izquierda
          placedX = top.x;
          placedW = overlap;
          sliceX = active.x;
        }
        fallingSlices.push({
          x: sliceX,
          y: active.y,
          w: sliceW,
          h: BLOCK_H,
          vx: diff > 0 ? 55 : -55,
          vy: -35,
          rot: 0,
          vRot: diff > 0 ? 2.8 : -2.8,
          hue: active.hue
        });
        shakeAmt = Math.max(shakeAmt, 2.5);
        const baseCut = 210 + Math.min(220, score * 4);
        playSeq([[baseCut, 0.06], [baseCut * 0.72, 0.08]], 'triangle', 0.14);
      }

      blocks.push({
        x: placedX,
        y: active.y,
        w: placedW,
        h: BLOCK_H,
        hue: active.hue
      });

      score++;
      targetCameraY = Math.max(0, (blocks.length - 6) * BLOCK_H);
      syncStats();

      if (isLive) {
        sendLive({
          type: 'stack_state',
          score: score,
          widthRatio: placedW / INITIAL_W
        });
        if (oppFinished && score > oppFinalScore) {
          gameOver = true;
          localFinished = true;
          active = null;
          sendLive({ type: 'stack_finish', score: score });
          playSeq([[523.25, 0.09], [659.25, 0.09], [783.99, 0.09], [1046.5, 0.28]], 'triangle', 0.16);
          renderDuelResult();
          return;
        }
      }

      spawnActive();
    }

    function drawBlock3D(ctx, x, y, w, h, hue) {
      ctx.fillStyle = `hsl(${hue}, 72%, 52%)`;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = `hsl(${hue}, 82%, 68%)`;
      ctx.fillRect(x, y, w, 5);
      ctx.fillStyle = `hsl(${hue}, 68%, 35%)`;
      ctx.fillRect(x, y + h - 4, w, 4);
      ctx.strokeStyle = `hsl(${hue}, 80%, 78%)`;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }

    function drawFrame() {
      const cv = document.getElementById('stCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');

      const bgHue1 = (baseHue + score * 4 + 190) % 360;
      const bgHue2 = (bgHue1 + 42) % 360;
      const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bg.addColorStop(0, `hsl(${bgHue1}, 42%, 14%)`);
      bg.addColorStop(1, `hsl(${bgHue2}, 48%, 24%)`);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.save();
      if (shakeAmt > 0.2) {
        ctx.translate((Math.random() - 0.5) * shakeAmt * 2, (Math.random() - 0.5) * shakeAmt * 2);
      }
      ctx.translate(0, cameraY);

      // Bloques apilados
      const minVisY = -cameraY - 40;
      const maxVisY = -cameraY + CANVAS_H + 40;
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        if (b.y > maxVisY || b.y + b.h < minVisY) continue;
        drawBlock3D(ctx, b.x, b.y, b.w, b.h, b.hue);
      }

      // Anillos de brillo por PERFECTO!
      for (let i = 0; i < perfectRings.length; i++) {
        const pr = perfectRings[i];
        const ratio = Math.max(0, pr.life / pr.maxLife);
        const expand = (1 - ratio) * 14;
        ctx.save();
        ctx.globalAlpha = ratio;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.strokeRect(pr.x - expand / 2, pr.y - expand / 2, pr.w + expand, pr.h + expand);
        ctx.restore();
      }

      // Bloque en movimiento
      if (active && !gameOver) {
        drawBlock3D(ctx, active.x, active.y, active.w, active.h, active.hue);
      }

      // Trozos cortados cayendo
      for (let i = 0; i < fallingSlices.length; i++) {
        const sl = fallingSlices[i];
        ctx.save();
        ctx.translate(sl.x + sl.w / 2, sl.y + sl.h / 2);
        ctx.rotate(sl.rot);
        drawBlock3D(ctx, -sl.w / 2, -sl.h / 2, sl.w, sl.h, sl.hue);
        ctx.restore();
      }

      // Textos flotantes (sin emoticonos)
      for (let i = 0; i < floatingTexts.length; i++) {
        const ft = floatingTexts[i];
        const ratio = Math.max(0, ft.life / ft.maxLife);
        ctx.save();
        ctx.globalAlpha = Math.min(1, ratio * 1.4);
        ctx.font = `900 ${ft.size}px Tahoma, Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#020617';
        ctx.strokeText(ft.text, ft.x, ft.y - (1 - ratio) * 26);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y - (1 - ratio) * 26);
        ctx.restore();
      }

      ctx.restore();

      // Barra lateral de altura del rival en Online 1v1
      if (isLive) {
        const barX = CANVAS_W - 14;
        const barTop = 26;
        const barH = CANVAS_H - 52;
        const maxRef = Math.max(10, score, oppScore) + 2;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.fillRect(barX, barTop, 8, barH);
        const oppFillH = Math.min(barH, (oppScore / maxRef) * barH);
        ctx.fillStyle = oppFinished ? '#f43f5e' : '#38bdf8';
        ctx.fillRect(barX, barTop + barH - oppFillH, 8, oppFillH);
        ctx.font = 'bold 11px Tahoma, Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(`${oppSymbol} ${oppScore}`, barX - 4, barTop + barH - oppFillH + 4);
      }

      // Número gigante de pisos sutil arriba
      ctx.save();
      ctx.font = '900 32px Tahoma, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillText(String(score), CANVAS_W / 2, 40);
      ctx.restore();
    }

    function loop(now) {
      if (stopped) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      if (active && !gameOver) {
        active.x += active.dir * active.speed * dt;
        const minX = -active.w + 18;
        const maxX = CANVAS_W - 18;
        if (active.x <= minX) { active.x = minX; active.dir = 1; }
        if (active.x >= maxX) { active.x = maxX; active.dir = -1; }
      }

      cameraY += (targetCameraY - cameraY) * Math.min(1, dt * 6);
      if (shakeAmt > 0.1) shakeAmt *= 0.82;
      else shakeAmt = 0;

      for (let i = fallingSlices.length - 1; i >= 0; i--) {
        const sl = fallingSlices[i];
        sl.x += sl.vx * dt;
        sl.y += sl.vy * dt;
        sl.vy += 420 * dt;
        sl.rot += sl.vRot * dt;
        if (sl.y > -cameraY + CANVAS_H + 120) fallingSlices.splice(i, 1);
      }
      for (let i = perfectRings.length - 1; i >= 0; i--) {
        perfectRings[i].life -= dt;
        if (perfectRings[i].life <= 0) perfectRings.splice(i, 1);
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        floatingTexts[i].life -= dt;
        if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
      }

      drawFrame();
      rafId = requestAnimationFrame(loop);
    }

    function resetAndStart() {
      if (rafId) cancelAnimationFrame(rafId);
      baseHue = Math.floor(Math.random() * 360);
      blocks = [{
        x: (CANVAS_W - INITIAL_W) / 2,
        y: BASE_Y,
        w: INITIAL_W,
        h: BLOCK_H,
        hue: blockHue(0)
      }];
      fallingSlices = [];
      perfectRings = [];
      floatingTexts = [];
      score = 0;
      perfectCombo = 0;
      cameraY = 0;
      targetCameraY = 0;
      shakeAmt = 0;
      gameOver = false;
      localFinished = false;
      started = false;
      lastTime = 0;
      oppScore = 0;
      oppWidthRatio = 1;
      oppFinished = false;
      oppFinalScore = 0;

      const box = document.getElementById('stResultBox');
      if (box) box.innerHTML = '';
      syncStats();
      spawnActive();
      rafId = requestAnimationFrame(loop);
    }

    // Handlers remotos P2P
    window._handleRemoteStackState = function (data) {
      if (!data) return;
      if (typeof data.score === 'number') oppScore = data.score;
      if (typeof data.widthRatio === 'number') oppWidthRatio = data.widthRatio;
      syncStats();
    };

    window._handleRemoteStackFinish = function (data) {
      if (!data) return;
      oppFinished = true;
      oppFinalScore = data.score || 0;
      oppScore = oppFinalScore;
      if (localFinished) {
        renderDuelResult();
      } else if (score > oppFinalScore) {
        gameOver = true;
        localFinished = true;
        active = null;
        sendLive({ type: 'stack_finish', score: score });
        playSeq([[523.25, 0.09], [659.25, 0.09], [783.99, 0.09], [1046.5, 0.28]], 'triangle', 0.16);
        renderDuelResult();
      } else {
        syncStats();
      }
    };

    window._handleRemoteStackRematch = function () {
      resetAndStart();
    };

    renderUI();

    const cv = document.getElementById('stCanvas');
    if (cv) {
      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dropBlock();
      });
    }

    const soundBtn = document.getElementById('stSoundBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        try { localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0'); } catch (e) {}
        soundBtn.textContent = soundEnabled ? '🔊 Sonido' : '🔇 Silencio';
      });
    }

    const restartBtn = document.getElementById('stRestartBtn');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        if (isLive) sendLive({ type: 'stack_rematch' });
        resetAndStart();
      });
    }

    const hubBtn = document.getElementById('stHubBtn');
    if (hubBtn) {
      hubBtn.addEventListener('click', () => {
        if (typeof window.openGamesHub === 'function') window.openGamesHub();
      });
    }

    const onKeyDown = (e) => {
      if (stopped || gameOver) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        dropBlock();
      }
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

  window.openStackTowerGame = openStackTowerGame;
})();
