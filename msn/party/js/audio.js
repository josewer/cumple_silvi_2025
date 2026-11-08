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
      if (soundEnabled) this.playClick();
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
    }
  };

  window.PartyAudio = PartyAudio;
})();

