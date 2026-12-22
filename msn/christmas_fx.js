/* ============================================================================
   CHRISTMAS_FX.JS - Noche Fría de Invierno & Navidad (8 de diciembre - 7 de enero)
   Copos-estrella blancos, estrellas titilantes, carámbanos y nieve estática
   ============================================================================ */
(function () {
  'use strict';

  function isChristmasSeason() {
    var now = new Date();
    var m = now.getMonth(); // 0 = Enero, 11 = Diciembre
    var d = now.getDate();
    return (m === 11 && d >= 8) || (m === 0 && d <= 7);
  }

  var rootEl = null;
  var garlandAnchor = null;
  var canvas = null;
  var ctx = null;
  var flakes = [];
  var stars = [];
  var comet = null;
  var cometParticles = [];
  var nextCometAt = Date.now() + 3000;
  var shootingStar = null;
  var nextShootingAt = Date.now() + 1800;
  var trailFlakes = [];
  var lastTrailAt = 0;
  var animId = null;
  var active = false;
  var paused = false;
  var FLAKES_COUNT = 50;
  var STARS_COUNT = 26;

  function injectStyles() {
    if (document.getElementById('xmasFxStyles')) return;
    var style = document.createElement('style');
    style.id = 'xmasFxStyles';
    style.textContent =
      '.xmas-fx-root{position:fixed;inset:0;pointer-events:none;z-index:9990;overflow:hidden;}' +
      '.xmas-fx-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}' +
      '.xmas-top-frost{position:absolute;top:0;left:0;right:0;height:20px;pointer-events:none;opacity:0.78;}' +
      '.xmas-top-frost svg{width:100%;height:100%;display:block;}' +
      '.xmas-garland-anchor{position:sticky;top:-12px;left:0;width:100%;height:0;overflow:visible;pointer-events:none;z-index:6;}' +
      '.xmas-top-rope{position:absolute;top:0;left:0;right:0;height:18px;pointer-events:none;z-index:3;}' +
      '.xmas-ornaments-bar{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:flex-start;padding:0 6px;pointer-events:none;z-index:4;}' +
      '.xmas-ornament{display:flex;flex-direction:column;align-items:center;transform-origin:top center;animation:xmasSway 3.4s ease-in-out infinite alternate;}' +
      '.xmas-ornament:nth-child(2n){animation-duration:4.1s;animation-delay:0.5s;}' +
      '.xmas-ornament:nth-child(3n){animation-duration:3.8s;animation-delay:1.1s;}' +
      '.xmas-ornament-string{width:1.5px;background:rgba(253,224,71,0.85);}' +
      '.xmas-ornament-cap{width:6px;height:3.5px;background:linear-gradient(90deg,#d97706,#fde047,#b45309);border-radius:1px;}' +
      '.xmas-ornament-ball{border-radius:50%;position:relative;box-shadow:0 2px 6px rgba(0,0,0,0.38),inset -2.5px -2.5px 4px rgba(0,0,0,0.28);}' +
      '.xmas-ornament-ball::after{content:"";position:absolute;top:2.5px;left:3px;width:3.5px;height:3.5px;border-radius:50%;background:rgba(255,255,255,0.7);}' +
      '@keyframes xmasSway{0%{transform:rotate(-3.2deg);}100%{transform:rotate(3.2deg);}}' +
      '.xmas-wire-svg{position:absolute;bottom:14px;left:0;width:100%;height:22px;pointer-events:none;z-index:2;}' +
      '.xmas-lights-bar{position:absolute;bottom:4px;left:0;right:0;height:24px;display:flex;justify-content:space-around;align-items:flex-start;pointer-events:none;padding:0 28px;z-index:3;}' +
      '.xmas-bulb-wrap{display:flex;flex-direction:column;align-items:center;}' +
      '.xmas-bulb-cap{width:6px;height:4px;background:#1e293b;border-radius:1px;}' +
      '.xmas-bulb{width:9px;height:13px;border-radius:50% 50% 60% 60%;opacity:0.92;animation:xmasTwinkle 1.3s infinite alternate ease-in-out;}' +
      '.xmas-bulb-wrap:nth-child(4n+1) .xmas-bulb{background:#ff3b30;box-shadow:0 2px 12px rgba(255,59,48,0.95);animation-delay:0s;}' +
      '.xmas-bulb-wrap:nth-child(4n+2) .xmas-bulb{background:#ffd60a;box-shadow:0 2px 12px rgba(255,214,10,0.95);animation-delay:0.35s;}' +
      '.xmas-bulb-wrap:nth-child(4n+3) .xmas-bulb{background:#30d158;box-shadow:0 2px 12px rgba(48,209,88,0.95);animation-delay:0.7s;}' +
      '.xmas-bulb-wrap:nth-child(4n+4) .xmas-bulb{background:#38bdf8;box-shadow:0 2px 12px rgba(56,189,248,0.95);animation-delay:1.05s;}' +
      '@keyframes xmasTwinkle{0%{opacity:0.32;transform:scale(0.88);filter:brightness(0.75);}100%{opacity:1;transform:scale(1.08);filter:brightness(1.25);}}' +
      '.xmas-snow-ground{position:absolute;left:0;right:0;bottom:0;height:30px;pointer-events:none;}' +
      '.xmas-snow-ground svg{width:100%;height:100%;display:block;}' +
      '.xmas-corner-deco{position:absolute;bottom:6px;font-size:18px;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35));opacity:0.92;}' +
      '.xmas-corner-left{left:8px;}' +
      '.xmas-corner-right{right:8px;}';
    document.head.appendChild(style);
  }

  function createFlake(startTop) {
    var w = window.innerWidth || 360;
    var h = window.innerHeight || 640;
    return {
      x: Math.random() * w,
      y: startTop ? -14 - Math.random() * 40 : Math.random() * h,
      size: 3.5 + Math.random() * 5.0,
      vy: 0.45 + Math.random() * 1.05,
      vx: (Math.random() - 0.5) * 0.4,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.025,
      swayOffset: Math.random() * Math.PI * 2,
      alpha: 0.62 + Math.random() * 0.35
    };
  }

  function createStars() {
    var w = window.innerWidth || 360;
    var h = window.innerHeight || 640;
    stars = [];
    for (var i = 0; i < STARS_COUNT; i++) {
      stars.push({
        x: Math.random() * w,
        y: 22 + Math.random() * (h * 0.55),
        r: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function drawSnowStar(x, y, size, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 255, 255, ' + alpha.toFixed(2) + ')';
    ctx.lineWidth = Math.max(1, size * 0.19);
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
    ctx.shadowBlur = 4;

    // 3 ejes cruzados formando estrella cristalina de 6 puntas
    for (var k = 0; k < 3; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(size, 0);
      ctx.stroke();

      // Pequeñas puntas de cristal en los copos medianos/grandes
      if (size > 5.2) {
        var b = size * 0.48;
        var tip = size * 0.3;
        ctx.beginPath();
        ctx.moveTo(b, 0);
        ctx.lineTo(b + tip, -tip * 0.85);
        ctx.moveTo(b, 0);
        ctx.lineTo(b + tip, tip * 0.85);
        ctx.moveTo(-b, 0);
        ctx.lineTo(-b - tip, -tip * 0.85);
        ctx.moveTo(-b, 0);
        ctx.lineTo(-b - tip, tip * 0.85);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth || 360;
    canvas.height = window.innerHeight || 640;
    createStars();
  }

  function loop() {
    if (!active || !ctx || !canvas) return;
    if (document.hidden) {
      animId = requestAnimationFrame(loop);
      return;
    }

    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    var nowTick = Date.now() * 0.0014;

    // 1. Estrellas invernales titilando suavemente de fondo
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      var a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(nowTick * 1.8 + st.phase));
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 242, 254, ' + a.toFixed(2) + ')';
      ctx.fill();
    }

    // 2A. Estrella fugaz rápida y fina
    var nowMs = Date.now();
    if (!shootingStar && nowMs >= nextShootingAt) {
      var sFromLeft = Math.random() < 0.6;
      shootingStar = {
        x: sFromLeft ? -20 : w + 20,
        y: 18 + Math.random() * (h * 0.25),
        vx: sFromLeft ? (12 + Math.random() * 4) : -(12 + Math.random() * 4),
        vy: 3.8 + Math.random() * 2.2,
        len: 48 + Math.random() * 28
      };
    }

    if (shootingStar) {
      var sTailX = shootingStar.x - shootingStar.vx * 3.5;
      var sTailY = shootingStar.y - shootingStar.vy * 3.5;
      var sGrad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, sTailX, sTailY);
      sGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      sGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.strokeStyle = sGrad;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shootingStar.x, shootingStar.y);
      ctx.lineTo(sTailX, sTailY);
      ctx.stroke();
      ctx.restore();

      shootingStar.x += shootingStar.vx;
      shootingStar.y += shootingStar.vy;
      if (shootingStar.x < -90 || shootingStar.x > w + 90 || shootingStar.y > h * 0.7) {
        shootingStar = null;
        nextShootingAt = nowMs + 4000 + Math.random() * 4500;
      }
    }

    // 2B. Cometa realista (coma radial + doble cola de polvo e iónica + partículas estelares)
    if (!comet && nowMs >= nextCometAt) {
      var cFromLeft = Math.random() < 0.55;
      comet = {
        x: cFromLeft ? -45 : w + 45,
        y: 34 + Math.random() * (h * 0.22),
        vx: cFromLeft ? 2.0 : -2.0,
        vy: 0.68
      };
    }

    if (comet) {
      // Polvo estelar desprendiéndose de la cola
      if (Math.random() < 0.65 && cometParticles.length < 40) {
        cometParticles.push({
          x: comet.x + (Math.random() - 0.5) * 6,
          y: comet.y + (Math.random() - 0.5) * 6,
          vx: -comet.vx * (0.2 + Math.random() * 0.35) + (Math.random() - 0.5) * 0.4,
          vy: -comet.vy * (0.2 + Math.random() * 0.35) + (Math.random() - 0.5) * 0.4,
          r: 0.8 + Math.random() * 1.6,
          alpha: 0.75
        });
      }

      ctx.save();
      // Cola iónica (recta, fina, azulada)
      var ionEndX = comet.x - comet.vx * 52;
      var ionEndY = comet.y - comet.vy * 52;
      var ionGrad = ctx.createLinearGradient(comet.x, comet.y, ionEndX, ionEndY);
      ionGrad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      ionGrad.addColorStop(0.4, 'rgba(56, 189, 248, 0.35)');
      ionGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = ionGrad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(comet.x, comet.y);
      ctx.lineTo(ionEndX, ionEndY);
      ctx.stroke();

      // Cola de polvo (ancha, ligeramente curvada, blanco-cálida)
      var dustEndX = comet.x - comet.vx * 40;
      var dustEndY = comet.y - comet.vy * 40 - 14;
      var dustCtrlX = comet.x - comet.vx * 18;
      var dustCtrlY = comet.y - comet.vy * 18 - 3;
      var dustGrad = ctx.createLinearGradient(comet.x, comet.y, dustEndX, dustEndY);
      dustGrad.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
      dustGrad.addColorStop(0.35, 'rgba(254, 249, 195, 0.38)');
      dustGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.strokeStyle = dustGrad;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(comet.x, comet.y);
      ctx.quadraticCurveTo(dustCtrlX, dustCtrlY, dustEndX, dustEndY);
      ctx.stroke();

      // Coma radial difusa y núcleo brillante
      var coma = ctx.createRadialGradient(comet.x, comet.y, 1, comet.x, comet.y, 16);
      coma.addColorStop(0, 'rgba(255, 255, 255, 1)');
      coma.addColorStop(0.3, 'rgba(224, 242, 254, 0.75)');
      coma.addColorStop(0.65, 'rgba(125, 211, 252, 0.25)');
      coma.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = coma;
      ctx.beginPath();
      ctx.arc(comet.x, comet.y, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(comet.x, comet.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();

      comet.x += comet.vx;
      comet.y += comet.vy;
      if (comet.x < -200 || comet.x > w + 200 || comet.y > h * 0.78) {
        comet = null;
        nextCometAt = nowMs + 12000 + Math.random() * 8000;
      }
    }

    // Partículas de polvo del cometa
    for (var cp = cometParticles.length - 1; cp >= 0; cp--) {
      var p = cometParticles[cp];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.02;
      if (p.alpha <= 0) {
        cometParticles.splice(cp, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 242, 254, ' + p.alpha.toFixed(2) + ')';
      ctx.fill();
    }

    // 3. Copos con forma de estrella blanca cayendo y girando
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy;
      f.x += f.vx + Math.sin(nowTick + f.swayOffset) * 0.38;
      f.rot += f.vRot;

      if (f.y > h + 14) {
        flakes[i] = createFlake(true);
        continue;
      }
      if (f.x < -14) f.x = w + 10;
      else if (f.x > w + 14) f.x = -10;

      drawSnowStar(f.x, f.y, f.size, f.rot, f.alpha);
    }

    // 4. Estela de nieve al mover el ratón o el dedo
    for (var t = trailFlakes.length - 1; t >= 0; t--) {
      var tf = trailFlakes[t];
      tf.x += tf.vx;
      tf.y += tf.vy;
      tf.rot += tf.vRot;
      tf.alpha -= 0.022;
      if (tf.alpha <= 0) {
        trailFlakes.splice(t, 1);
        continue;
      }
      if (tf.isStar) {
        drawSnowStar(tf.x, tf.y, tf.size, tf.rot, tf.alpha);
      } else {
        ctx.beginPath();
        ctx.arc(tf.x, tf.y, tf.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, ' + tf.alpha.toFixed(2) + ')';
        ctx.fill();
      }
    }

    if (!active || paused) {
      animId = null;
      return;
    }
    animId = requestAnimationFrame(loop);
  }

  function buildDom() {
    if (rootEl) return;
    injectStyles();

    rootEl = document.createElement('div');
    rootEl.className = 'xmas-fx-root';
    rootEl.id = 'xmasFxRoot';

    canvas = document.createElement('canvas');
    canvas.className = 'xmas-fx-canvas';
    rootEl.appendChild(canvas);
    ctx = canvas.getContext('2d');

    // Nieve estática y carámbanos en el borde superior
    var topFrost = document.createElement('div');
    topFrost.className = 'xmas-top-frost';
    topFrost.innerHTML =
      '<svg viewBox="0 0 1200 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M0,0 L1200,0 L1200,12 C1130,22 1080,8 1010,20 C940,32 880,10 810,18 C740,26 680,10 600,22 C520,34 450,10 380,18 C310,26 240,8 170,20 C100,32 45,12 0,18 Z" fill="rgba(224,242,254,0.68)"/>' +
      '</svg>';
    rootEl.appendChild(topFrost);

    // Cuerda ondulada continua + muchas bolas de Navidad:
    // Si estamos en el chat MSN (.chat-box), cuelgan justo debajo de la cabecera sobre el cielo del chat
    var garlandHost = document.getElementById('chat') || rootEl;
    garlandAnchor = document.createElement('div');
    garlandAnchor.id = 'xmasGarlandAnchor';
    garlandAnchor.className = 'xmas-garland-anchor';
    if (garlandHost === rootEl) {
      garlandAnchor.style.position = 'absolute';
      garlandAnchor.style.top = '0';
    }

    var topRope = document.createElement('div');
    topRope.className = 'xmas-top-rope';
    topRope.innerHTML =
      '<svg viewBox="0 0 1200 22" preserveAspectRatio="none" style="width:100%;height:100%;display:block;" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M0,3 Q60,15 120,3 T240,3 T360,3 T480,3 T600,3 T720,3 T840,3 T960,3 T1080,3 T1200,3" fill="none" stroke="#ca8a04" stroke-width="2.4"/>' +
      '<path d="M0,3 Q60,15 120,3 T240,3 T360,3 T480,3 T600,3 T720,3 T840,3 T960,3 T1080,3 T1200,3" fill="none" stroke="#fef08a" stroke-width="0.9" stroke-dasharray="4 4"/>' +
      '</svg>';
    garlandAnchor.appendChild(topRope);

    var ornamentsBar = document.createElement('div');
    ornamentsBar.className = 'xmas-ornaments-bar';
    var ballColors = [
      'radial-gradient(circle at 35% 30%, #f87171, #b91c1c)',
      'radial-gradient(circle at 35% 30%, #fde047, #ca8a04)',
      'radial-gradient(circle at 35% 30%, #7dd3fc, #0284c7)',
      'radial-gradient(circle at 35% 30%, #4ade80, #15803d)',
      'radial-gradient(circle at 35% 30%, #f472b6, #be185d)'
    ];
    var ornCount = Math.max(11, Math.min(24, Math.floor((window.innerWidth || 360) / 32)));
    for (var o = 0; o < ornCount; o++) {
      var ballColor = ballColors[o % ballColors.length];
      var ballSize = [13, 11, 14, 12, 15][o % 5];
      var ropeDrop = [6, 11, 8, 13, 7, 10][o % 6];
      var orn = document.createElement('div');
      orn.className = 'xmas-ornament';
      orn.innerHTML =
        '<div class="xmas-ornament-string" style="height:' + ropeDrop + 'px;"></div>' +
        '<div class="xmas-ornament-cap"></div>' +
        '<div class="xmas-ornament-ball" style="width:' + ballSize + 'px;height:' + ballSize + 'px;background:' + ballColor + ';"></div>';
      ornamentsBar.appendChild(orn);
    }
    garlandAnchor.appendChild(ornamentsBar);
    if (garlandHost === rootEl) {
      garlandHost.appendChild(garlandAnchor);
    } else {
      garlandHost.insertBefore(garlandAnchor, garlandHost.firstChild);
    }

    // Guirnalda superior de luces navideñas con cable curvo y bombillas parpadeantes
    var wireSvg = document.createElement('div');
    wireSvg.className = 'xmas-wire-svg';
    wireSvg.innerHTML =
      '<svg viewBox="0 0 1200 30" preserveAspectRatio="none" style="width:100%;height:100%;display:block;" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M0,4 Q75,16 150,4 T300,4 T450,4 T600,4 T750,4 T900,4 T1050,4 T1200,4" fill="none" stroke="#1e293b" stroke-width="2.5"/>' +
      '</svg>';
    rootEl.appendChild(wireSvg);

    var lightsBar = document.createElement('div');
    lightsBar.className = 'xmas-lights-bar';
    var bulbCount = Math.max(10, Math.min(22, Math.floor((window.innerWidth || 360) / 36)));
    for (var b = 0; b < bulbCount; b++) {
      var wrap = document.createElement('div');
      wrap.className = 'xmas-bulb-wrap';
      wrap.innerHTML = '<div class="xmas-bulb-cap"></div><div class="xmas-bulb"></div>';
      lightsBar.appendChild(wrap);
    }
    rootEl.appendChild(lightsBar);

    // Manto de nieve acumulada estática en el borde inferior
    var ground = document.createElement('div');
    ground.className = 'xmas-snow-ground';
    ground.innerHTML =
      '<svg viewBox="0 0 1200 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M0,26 C140,8 260,36 400,20 C540,6 670,34 820,18 C960,4 1080,32 1200,18 L1200,60 L0,60 Z" fill="rgba(186,230,253,0.58)"/>' +
      '<path d="M0,38 C170,22 320,46 500,32 C680,18 860,44 1050,28 C1120,22 1165,30 1200,34 L1200,60 L0,60 Z" fill="rgba(255,255,255,0.88)"/>' +
      '</svg>';
    rootEl.appendChild(ground);

    var decoLeft = document.createElement('div');
    decoLeft.className = 'xmas-corner-deco xmas-corner-left';
    decoLeft.textContent = '🎄';
    rootEl.appendChild(decoLeft);

    var decoRight = document.createElement('div');
    decoRight.className = 'xmas-corner-deco xmas-corner-right';
    decoRight.textContent = '⛄';
    rootEl.appendChild(decoRight);

    document.body.appendChild(rootEl);

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function spawnTrail(clientX, clientY) {
      if (!active || paused) return;
      var now = Date.now();
      if (now - lastTrailAt < 28 || trailFlakes.length >= 65) return;
      lastTrailAt = now;
      var count = 2;
      for (var c = 0; c < count; c++) {
        var isStar = Math.random() < 0.45;
        trailFlakes.push({
          x: clientX + (Math.random() - 0.5) * 14,
          y: clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.85,
          vy: 0.65 + Math.random() * 1.1,
          size: isStar ? (2.6 + Math.random() * 2.2) : (1.2 + Math.random() * 1.6),
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.08,
          isStar: isStar,
          alpha: 0.85
        });
      }
    }

    window.addEventListener('mousemove', function (e) {
      spawnTrail(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) {
        spawnTrail(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    flakes = [];
    for (var i = 0; i < FLAKES_COUNT; i++) {
      flakes.push(createFlake(false));
    }
  }

  function syncPlayback() {
    var shouldRun = active && !paused;
    if (shouldRun) {
      buildDom();
      if (rootEl) rootEl.style.display = 'block';
      if (garlandAnchor) garlandAnchor.style.display = 'block';
      if (!animId) animId = requestAnimationFrame(loop);
    } else {
      if (rootEl) rootEl.style.display = 'none';
      if (garlandAnchor) garlandAnchor.style.display = 'none';
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    }
  }

  function setActive(enabled) {
    active = !!enabled;
    syncPlayback();
  }

  function setPaused(isPaused) {
    paused = !!isPaused;
    syncPlayback();
  }

  window.ChristmasFX = {
    setActive: setActive,
    setPaused: setPaused,
    isActive: function () { return active; },
    isPaused: function () { return paused; }
  };

  function autoInit() {
    var themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
      setActive(themeSelect.value === 'navidad' || document.body.classList.contains('theme-navidad'));
    } else {
      setActive(isChristmasSeason());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
})();
