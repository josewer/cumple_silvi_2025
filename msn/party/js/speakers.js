/* ============================================================================
   SPEAKERS.JS - Comentaristas en Directo (Don Nosti 📺 y Chispita ✨)
   Narración dinámica 100% offline estilo LEGO Party / Mario Party
   ============================================================================ */
(function () {
  'use strict';

  var SPEAKERS = {
    nosti: {
      id: 'nosti',
      name: 'Don Nosti',
      avatar: '📺',
      role: 'Presentador'
    },
    chispita: {
      id: 'chispita',
      name: 'Chispita',
      avatar: '✨',
      role: 'Comentarista'
    }
  };

  var LINES = {
    game_start: [
      { who: 'nosti', text: '¡Bienvenidos a Chimpi & Pinchi Party 3D! ¡Que comience el espectáculo!' },
      { who: 'chispita', text: '¡Atención a las trampas y a las Super Estrellas! Aquí nadie regala nada.' }
    ],
    turn_start: [
      { who: 'nosti', text: '¡Turno para {player}! ¿Qué nos deparará el dado hoy?' },
      { who: 'chispita', text: 'Vamos {player}, ¡a ver si sacas un buen número y agitas el tablero!' }
    ],
    dice_high: [
      { who: 'nosti', text: '¡Tremendo {roll} de {player}! ¡Eso es avanzar con estilo!' },
      { who: 'chispita', text: '¡Uff, un {roll}! ¡Cuidado que {player} viene con turbo!' }
    ],
    dice_low: [
      { who: 'chispita', text: 'Un {roll}... Bueno {player}, pasito a pasito se hace el camino.' },
      { who: 'nosti', text: '¡Ay, un {roll}! A veces ir despacio te salva de una trampa.' }
    ],
    star_bought: [
      { who: 'nosti', text: '¡¡{player} consigue una Super Estrella!! ¡El público enloquece!' },
      { who: 'chispita', text: '¡Brillante jugada de {player}! Ahora la presión es máxima.' }
    ],
    trap_hit: [
      { who: 'chispita', text: '¡ZASCA! {player} ha caído de lleno en la trampa. ¡Qué dolor!' },
      { who: 'nosti', text: '¡Oh no, {player}! Hay que mirar bien dónde se pisa en este tablero.' }
    ],
    duel_start: [
      { who: 'nosti', text: '¡¡DUELO CARA A CARA!! ¡Sacad las palomitas que esto se pone serio!' },
      { who: 'chispita', text: '¡Me encantan los duelos! Monedas en juego y cero piedad.' }
    ],
    boo_steal: [
      { who: 'chispita', text: '¡El Fantasma Zumbido entra en acción! ¡Nadie tiene sus bolsillos a salvo!' },
      { who: 'nosti', text: '¡Qué travesura nocturna! Esto puede dar la vuelta al marcador.' }
    ],
    homestretch: [
      { who: 'nosti', text: '¡¡ÚLTIMOS 2 TURNOS!! ¡Las casillas valen el DOBLE, todo puede cambiar!' },
      { who: 'chispita', text: '¡Recta final! ¡Es el momento de quemar todos los objetos!' }
    ],
    mg_vote: [
      { who: 'nosti', text: '¡Fin de ronda! Elegid el minijuego… ¡o dejad que decida el azar!' },
      { who: 'chispita', text: '¿Iréis a lo seguro o os atrevéis con la opción sorpresa?' }
    ],
    mg_win: [
      { who: 'nosti', text: '¡Victoria impecable para {player} en el minijuego! ¡Qué reflejos!' },
      { who: 'chispita', text: '¡{player} se lleva el botín! El rival ya está pensando en la revancha.' }
    ],
    mg_tie: [
      { who: 'nosti', text: '¡Empate total! ¡No se podía estar más igualado!' },
      { who: 'chispita', text: '¡Reparto de puntos! La próxima vez habrá que desempatar.' }
    ],
    podium: [
      { who: 'nosti', text: '¡¡Y TENEMOS CAMPEÓN DE LA FIESTA!! ¡Qué partidazo inolvidable!' },
      { who: 'chispita', text: '¡Aplausos para los dos! ¿Listos para abrir el cofre del ganador?' }
    ]
  };

  var hideTimer = null;
  var lastEventTime = 0;
  var lastLineText = '';
  var enabled = true;
  var cachedVoices = [];

  function refreshVoices() {
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function') {
        cachedVoices = window.speechSynthesis.getVoices() || [];
      }
    } catch (e) {}
  }

  if (typeof window !== 'undefined' && window.speechSynthesis) {
    refreshVoices();
    if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  function stripEmojis(str) {
    return String(str || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function pickSpanishVoice(speakerId) {
    if (!cachedVoices.length) refreshVoices();
    var esVoices = cachedVoices.filter(function (v) {
      return v.lang && v.lang.toLowerCase().indexOf('es') === 0;
    });
    if (!esVoices.length) return null;

    if (speakerId === 'chispita') {
      return esVoices.find(function (v) {
        return /helena|laura|monica|mónica|paulina|sabina|lucia|lucía|sofia|sofía|female|mujer/i.test(v.name);
      }) || esVoices[Math.min(1, esVoices.length - 1)];
    }

    return esVoices.find(function (v) {
      return /pablo|jorge|diego|carlos|raul|raúl|enrique|male|hombre/i.test(v.name);
    }) || esVoices[0];
  }

  function speakText(text, speakerId) {
    if (window.PartyAudio && typeof window.PartyAudio.isEnabled === 'function' && !window.PartyAudio.isEnabled()) {
      return;
    }

    var cleanText = stripEmojis(text);
    if (!cleanText) return;

    if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
      try {
        window.speechSynthesis.cancel();
        var utter = new window.SpeechSynthesisUtterance(cleanText);
        utter.lang = 'es-ES';
        var voice = pickSpanishVoice(speakerId);
        if (voice) utter.voice = voice;

        if (speakerId === 'chispita') {
          utter.pitch = 1.22;
          utter.rate = 1.08;
        } else {
          utter.pitch = 0.86;
          utter.rate = 1.0;
        }
        utter.volume = 1.0;
        window.speechSynthesis.speak(utter);
        return;
      } catch (e) {}
    }

    // Fallback si el navegador no soporta Web Speech API
    if (window.PartyAudio && typeof window.PartyAudio.playSpeakerVoice === 'function') {
      try {
        window.PartyAudio.playSpeakerVoice(speakerId);
      } catch (e) {}
    }
  }

  function formatTemplate(tpl, ctx) {
    if (!ctx) return tpl;
    return tpl
      .replace(/\{player\}/g, ctx.player || 'Jugador')
      .replace(/\{roll\}/g, ctx.roll != null ? String(ctx.roll) : '');
  }

  var PartySpeakers = {
    isEnabled: function () {
      return enabled;
    },

    setEnabled: function (val) {
      enabled = !!val;
      if (!enabled) this.hide();
    },

    hide: function () {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      var box = document.getElementById('partySpeakersBox');
      if (box) box.style.display = 'none';
    },

    say: function (eventKey, ctx) {
      if (!enabled) return;
      var pool = LINES[eventKey];
      if (!pool || !pool.length) return;

      var now = Date.now();
      // Pequeño enfriamiento para eventos repetitivos de turno
      if (eventKey === 'turn_start' && now - lastEventTime < 4500) return;
      lastEventTime = now;

      var candidates = pool.filter(function (entry) {
        return formatTemplate(entry.text, ctx) !== lastLineText;
      });
      var pick = (candidates.length ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))];
      var speaker = SPEAKERS[pick.who] || SPEAKERS.nosti;
      var text = formatTemplate(pick.text, ctx);
      lastLineText = text;

      var box = document.getElementById('partySpeakersBox');
      var avatarEl = document.getElementById('speakerAvatar');
      var nameEl = document.getElementById('speakerName');
      var textEl = document.getElementById('speakerText');
      if (!box || !avatarEl || !nameEl || !textEl) return;

      box.setAttribute('data-speaker', speaker.id);
      avatarEl.textContent = speaker.avatar;
      nameEl.textContent = speaker.name;
      textEl.textContent = text;
      box.style.display = 'flex';

      speakText(text, speaker.id);

      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        box.style.display = 'none';
        hideTimer = null;
      }, 4500);
    }
  };

  window.PartySpeakers = PartySpeakers;
})();

