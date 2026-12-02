// ============================================================================
// CHIMPI & PINCHI PARTY 3D - SINTETIZADOR WEB AUDIO API (100% OFFLINE)
// ============================================================================

(function () {
  var audioCtx = null;
  var soundEnabled = true;

  function getCtx() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        var AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    } catch (e) {}
    return audioCtx;
  }

  function vibrate(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
  }

  function playNote(freq, type, duration, delay, vol) {
    var ctx = getCtx();
    if (!ctx) return;
    delay = delay || 0;
    vol = vol || 0.16;
    type = type || 'triangle';
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var start = ctx.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch (e) {}
  }

  var PartyAudio = {
    isEnabled: function () {
      return soundEnabled;
    },
    toggle: function () {
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        this.playClick();
      } else if (typeof window !== 'undefined' && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      return soundEnabled;
    },
    playClick: function () {
      playNote(520, 'sine', 0.08, 0, 0.15);
      playNote(780, 'triangle', 0.09, 0.04, 0.12);
    },
    playDiceTick: function () {
      var f = 320 + Math.random() * 420;
      playNote(f, 'square', 0.045, 0, 0.09);
    },
    playDiceHit: function (num) {
      vibrate([30, 30, 60]);
      playNote(392, 'triangle', 0.12, 0, 0.22);
      playNote(523.25, 'triangle', 0.12, 0.08, 0.22);
      playNote(659.25 + num * 35, 'sine', 0.28, 0.16, 0.25);
    },
    playStepHop: function (stepIndex) {
      vibrate(12);
      var base = 360 + (stepIndex % 6) * 45;
      playNote(base, 'sine', 0.11, 0, 0.18);
      playNote(base * 1.25, 'triangle', 0.08, 0.04, 0.12);
    },
    playCoinGain: function () {
      vibrate([20, 30, 20]);
      playNote(987.77, 'sine', 0.09, 0, 0.2);   // B5
      playNote(1318.51, 'sine', 0.26, 0.08, 0.22); // E6
    },
    playCoinLoss: function () {
      vibrate([60, 40, 80]);
      playNote(392, 'sawtooth', 0.16, 0, 0.15);
      playNote(349.23, 'sawtooth', 0.16, 0.14, 0.15);
      playNote(293.66, 'sawtooth', 0.3, 0.28, 0.16);
    },
    playEventSurprise: function () {
      vibrate([25, 25, 25, 25, 50]);
      var notes = [440, 554.37, 659.25, 880, 659.25, 880];
      for (var i = 0; i < notes.length; i++) {
        playNote(notes[i], 'triangle', 0.11, i * 0.075, 0.18);
      }
    },
    playStarFanfare: function () {
      vibrate([50, 40, 50, 40, 120]);
      // Fanfarria triunfal estilo Mario Party
      var melody = [
        { f: 523.25, d: 0.12, t: 0.00 }, // C5
        { f: 659.25, d: 0.12, t: 0.12 }, // E5
        { f: 783.99, d: 0.12, t: 0.24 }, // G5
        { f: 1046.50, d: 0.22, t: 0.36 }, // C6
        { f: 783.99, d: 0.14, t: 0.60 }, // G5
        { f: 1046.50, d: 0.48, t: 0.76 }  // C6
      ];
      melody.forEach(function (n) {
        playNote(n.f, 'triangle', n.d, n.t, 0.24);
        playNote(n.f * 0.5, 'sine', n.d, n.t, 0.14);
      });
    },
    playMinigameStart: function () {
      vibrate([40, 50, 90]);
      playNote(440, 'square', 0.12, 0.0, 0.14);
      playNote(587.33, 'square', 0.12, 0.13, 0.14);
      playNote(880, 'triangle', 0.35, 0.26, 0.22);
    },
    playBump: function () {
      vibrate(35);
      playNote(160, 'sawtooth', 0.12, 0, 0.22);
      playNote(110, 'sine', 0.15, 0.03, 0.25);
    },
    playCountdownBeep: function (finalGo) {
      if (finalGo) {
        vibrate(70);
        playNote(880, 'triangle', 0.32, 0, 0.26);
        playNote(1318.5, 'sine', 0.32, 0, 0.18);
      } else {
        vibrate(25);
        playNote(440, 'sine', 0.15, 0, 0.2);
      }
    },
    playEmotePio: function () {
      vibrate(25);
      playNote(1200, 'sine', 0.08, 0, 0.22);
      playNote(1600, 'sine', 0.14, 0.06, 0.25);
    },
    playEmoteOink: function () {
      vibrate(35);
      playNote(180, 'sawtooth', 0.12, 0, 0.25);
      playNote(140, 'sawtooth', 0.16, 0.1, 0.28);
    },
    playEmoteLaugh: function () {
      vibrate([15, 20, 15, 20]);
      [600, 750, 600, 800].forEach(function (f, i) {
        playNote(f, 'triangle', 0.08, i * 0.08, 0.2);
      });
    },
    playEmoteNoo: function () {
      vibrate([40, 50]);
      playNote(450, 'sawtooth', 0.18, 0, 0.2);
      playNote(300, 'sawtooth', 0.3, 0.15, 0.22);
    },
    playRocketFly: function () {
      vibrate([20, 30, 40, 60]);
      for (var i = 0; i < 6; i++) {
        playNote(200 + i * 150, 'sine', 0.1, i * 0.08, 0.18);
      }
    },
    playTrapTrigger: function () {
      vibrate([80, 50, 100]);
      playNote(220, 'sawtooth', 0.25, 0, 0.3);
      playNote(150, 'square', 0.35, 0.12, 0.25);
    },
    playRouletteTick: function () {
      playNote(850 + Math.random() * 200, 'triangle', 0.035, 0, 0.12);
    },
    playDiceRoll: function () {
      this.playDiceTick();
    },
    playDuelClash: function () {
      vibrate([60, 40, 90]);
      playNote(520, 'sawtooth', 0.2, 0, 0.25);
      playNote(260, 'square', 0.3, 0.08, 0.28);
    },
    playChestOpen: function () {
      vibrate([30, 30, 40, 40, 100]);
      [523, 659, 784, 1046, 1318].forEach(function (f, i) {
        playNote(f, 'sine', 0.2, i * 0.09, 0.24);
      });
    },
    playSpeakerVoice: function (speakerId) {
      var isChispita = speakerId === 'chispita';
      var baseFreq = isChispita ? 620 : 290;
      var wave = isChispita ? 'sine' : 'triangle';
      for (var i = 0; i < 4; i++) {
        var jitter = (Math.random() - 0.35) * (isChispita ? 160 : 90);
        playNote(baseFreq + jitter, wave, 0.055, i * 0.065, 0.09);
      }
    }
  };

  window.PartyAudio = PartyAudio;
})();

