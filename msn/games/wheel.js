// ==========================================
// MSN GAMES - LA RULETA MILLENNIAL
// ==========================================

function openWheelGame() {
  closeGameModal();
  gameTitle.textContent = '🎡 MSN Games - La Ruleta Millennial';

  const prizes = [
    { label: '🍽️ Vale por una comida', desc: '¡Una comida donde tú elijas, paga Chimpi!' },
    { label: '📱 iPhone 17', desc: '¡El último iPhone recién salido del horno!' },
    { label: '🍿 Peli + Manta', desc: '¡Sesión de peli favorita con palomitas y mimos!' },
    { label: '💩 Una caca', desc: '¡Premio sorpresa marrón! Qué mala pata 😂' },
    { label: '💆‍♀️ Súper Masaje', desc: '¡Vale por un masaje relajante garantizado!' },
    { label: '🏝️ Viaje a Maldivas', desc: '¡Aguas cristalinas y coco en mano!' },
    { label: '👑 Tú Mandas 24h', desc: '¡Vale por 24h en las que tienes el control absoluto!' },
    { label: '🧽 Fregar 1 mes', desc: '¡Te toca encargarte de los platos todo el mes!' },
    { label: '✈️ Escapada juntos', desc: '¡Plan de finde especial para desconectar!' },
    { label: '🎁 Regalo Especial', desc: '¡El regalo secreto de cumpleaños que te espera!' }
  ];

  const today = new Date();
  const isBirthdayDec2 = (today.getMonth() === 11 && today.getDate() === 2);
  // El 2 de diciembre: 1º Comida, 2º Tú Mandas 24h, 3º Escapada juntos
  const guaranteedOrder = [
    prizes.findIndex((p) => p.label.indexOf('Vale por una comida') !== -1),
    prizes.findIndex((p) => p.label.indexOf('Tú Mandas 24h') !== -1),
    prizes.findIndex((p) => p.label.indexOf('Escapada juntos') !== -1)
  ];
  const wonBirthdayPrizes = [];

  const colors = [
    '#ff6b6b', '#0ea5e9', '#4ecdc4', '#78350f', '#f472b6',
    '#14b8a6', '#ff9f1c', '#64748b', '#1a535c', '#eab308'
  ];

  gameContent.innerHTML = `
    <div style="font-weight:bold;font-size:15px;color:#111;">¡Gira la ruleta y descubre tu vale de regalo!</div>
    ${isBirthdayDec2 ? '<div id="wheelBirthdayBadge" style="margin:6px auto 2px;display:inline-block;background:linear-gradient(90deg,#ff6b6b,#ff9f1c);color:#fff;font-size:12px;font-weight:bold;padding:4px 12px;border-radius:999px;box-shadow:0 2px 6px rgba(0,0,0,0.18);">🎂 ¡Especial Cumpleaños! Tienes 3 tiradas (1 de 3)</div>' : ''}
    <div style="position:relative;width:280px;height:280px;margin:8px auto;display:flex;align-items:center;justify-content:center;">
      <div style="position:absolute;top:-8px;left:50%;transform:translateX(-50%);font-size:26px;z-index:10;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🔻</div>
      <canvas id="wheelCanvas" width="280" height="280" style="border-radius:50%;box-shadow:0 6px 18px rgba(0,0,0,0.25);"></canvas>
      <div style="position:absolute;width:44px;height:44px;background:#ffffff;border:3px solid #333;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
        🐷
      </div>
    </div>
    <button id="spinWheelBtn" class="msn-game-launch-btn" style="padding:10px 24px;font-size:16px;">
      🎡 ¡GIRAR RULETA!
    </button>
    <div id="wheelResult" style="font-size:14px;color:#333;min-height:36px;font-weight:bold;margin-top:4px;"></div>
    ${hubBackBtnHtml()}
  `;

  gameModal.style.display = 'flex';

  const canvas = document.getElementById('wheelCanvas');
  const ctx = canvas.getContext('2d');
  const spinBtn = document.getElementById('spinWheelBtn');
  const resultElem = document.getElementById('wheelResult');

  let currentAngle = 0;
  let isSpinning = false;
  let spinCount = 0;
  const numSegments = prizes.length;
  const arcSize = (2 * Math.PI) / numSegments;

  function drawWheel(angle) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = cx - 4;

    for (let i = 0; i < numSegments; i++) {
      const segAngle = angle + i * arcSize;
      ctx.beginPath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, segAngle, segAngle + arcSize);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(segAngle + arcSize / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 10px sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.7)";
      ctx.shadowBlur = 3;
      ctx.fillText(prizes[i].label, radius - 9, 3);
      ctx.restore();
    }
  }

  drawWheel(currentAngle);

  function finishSpin() {
    isSpinning = false;
    spinBtn.disabled = false;
    spinCount++;

    const normalizedAngle = (1.5 * Math.PI - (currentAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const winningIndex = Math.floor(normalizedAngle / arcSize);
    const prize = prizes[winningIndex];

    if (isBirthdayDec2 && spinCount <= guaranteedOrder.length) {
      wonBirthdayPrizes.push(prize);
      const badge = document.getElementById('wheelBirthdayBadge');
      if (badge) {
        if (spinCount < guaranteedOrder.length) {
          badge.textContent = `🎂 ¡Especial Cumpleaños! Siguiente tirada (${spinCount + 1} de 3)`;
        } else {
          badge.textContent = '🎉 ¡3 de 3 tiradas de cumpleaños completadas!';
          badge.style.background = 'linear-gradient(90deg,#16a34a,#15803d)';
        }
      }
    }

    let summaryHtml = '';
    if (isBirthdayDec2 && wonBirthdayPrizes.length === guaranteedOrder.length) {
      summaryHtml = `
        <div style="margin-top:8px;background:#fffbeb;border:2px dashed #f59e0b;border-radius:8px;padding:8px;text-align:left;font-size:12px;color:#78350f;">
          <div style="font-weight:bold;text-align:center;margin-bottom:4px;">🎁 ¡Tus 3 Regalos de Cumpleaños! 🎁</div>
          ${wonBirthdayPrizes.map((p, idx) => `<div>${idx + 1}. <b>${p.label}</b></div>`).join('')}
        </div>
      `;
    }

    resultElem.innerHTML = `
      <div style="background:#e8f7ee;border:2px solid #2e8b57;border-radius:8px;padding:8px;animation:popIn 0.3s ease;">
        <div style="color:#2e8b57;font-size:16px;">🎉 ¡PREMIO: ${prize.label}! 🎉</div>
        <div style="font-size:13px;color:#333;margin-top:2px;">${prize.desc}</div>
      </div>
      ${summaryHtml}
    `;
    if (navigator.vibrate) try { navigator.vibrate([100, 50, 100, 50, 200]); } catch (e) {}
    if (typeof lanzarConfetiVariasVeces === 'function') lanzarConfetiVariasVeces();
  }

  spinBtn.onclick = () => {
    if (isSpinning) return;
    isSpinning = true;
    spinBtn.disabled = true;
    resultElem.textContent = '¡La ruleta está girando...!';

    // Solo el 2 de diciembre: las 3 primeras tiradas siguen el orden especial de cumpleaños
    if (isBirthdayDec2 && spinCount < guaranteedOrder.length) {
      const targetIndex = guaranteedOrder[spinCount];
      const targetNormalized = (targetIndex + 0.5) * arcSize + (Math.random() - 0.5) * arcSize * 0.45;
      const desiredMod = (1.5 * Math.PI - targetNormalized + 2 * Math.PI) % (2 * Math.PI);
      const startAngle = currentAngle;
      const startMod = ((startAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const deltaToTarget = (desiredMod - startMod + 2 * Math.PI) % (2 * Math.PI);
      const targetAngle = startAngle + 5 * (2 * Math.PI) + deltaToTarget;
      const durationMs = 3600;
      let startTime = null;
      let lastTickAngle = startAngle;

      function animFirst(ts) {
        if (!startTime) startTime = ts;
        const t = Math.min(1, (ts - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3.5);
        currentAngle = startAngle + (targetAngle - startAngle) * eased;
        drawWheel(currentAngle);

        if (currentAngle - lastTickAngle > 0.22) {
          lastTickAngle = currentAngle;
          playRetroTone(420 + Math.random() * 260, 'sine', 0.03);
          if (navigator.vibrate && Math.random() < 0.25) {
            try { navigator.vibrate(10); } catch (e) {}
          }
        }

        if (t < 1) {
          requestAnimationFrame(animFirst);
        } else {
          currentAngle = targetAngle;
          drawWheel(currentAngle);
          finishSpin();
        }
      }
      requestAnimationFrame(animFirst);
      return;
    }

    let speed = 0.35 + Math.random() * 0.25;
    const friction = 0.987;

    function anim() {
      currentAngle += speed;
      speed *= friction;
      drawWheel(currentAngle);

      playRetroTone(400 + Math.random() * 300, 'sine', 0.03);
      if (navigator.vibrate && Math.random() < 0.2) {
        try { navigator.vibrate(10); } catch (e) {}
      }

      if (speed > 0.002) {
        requestAnimationFrame(anim);
      } else {
        finishSpin();
      }
    }
    requestAnimationFrame(anim);
  };
}
window.openWheelGame = openWheelGame;
