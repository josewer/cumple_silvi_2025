      // ========================================================
      // CONTROL DE PANTALLA DE BIENVENIDA Y MENSAJE LIMPIO
      // ========================================================
      (function initMsnSplash() {
        const splash = document.getElementById('msnSplashScreen');
        const splashWindow = document.getElementById('msnSplashWindow');
        const loveScreen = document.getElementById('msnLoveScreen');
        if (!splash) return;

        // En fechas navideñas (8 dic - 7 ene), cambiar el mensaje intermedio en color negro
        const nowSplash = new Date();
        const isXmasSplash = (nowSplash.getMonth() === 11 && nowSplash.getDate() >= 8) || (nowSplash.getMonth() === 0 && nowSplash.getDate() <= 7);
        if (isXmasSplash && loveScreen) {
          const loveTextEl = loveScreen.querySelector('.msn-love-text');
          if (loveTextEl) {
            loveTextEl.textContent = '🎄 ¡Feliz Navidad! Chimpi te quiere ❤️';
            loveTextEl.style.color = '#000000';
          }
        }

        // Acorde sutil retro con Web Audio API (no intrusivo / sin romper si el navegador bloquea autoplay)
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) {
            const ctx = new AudioContextClass();
            const playTone = (freq, start, duration) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
              gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
              gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + start + 0.03);
              gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(ctx.currentTime + start);
              osc.stop(ctx.currentTime + start + duration);
            };
            // Acorde de inicio nostálgico
            playTone(523.25, 0.05, 0.35); // C5
            playTone(659.25, 0.18, 0.35); // E5
            playTone(783.99, 0.32, 0.45); // G5
            playTone(1046.50, 0.46, 0.60); // C6
          }
        } catch (e) {
          /* Ignorar bloqueo de autoplay */
        }

        // Tiempos de la secuencia
        const SPLASH_DURATION_MS = 2500;
        const LOVE_DURATION_MS = 1500;
        const FADE_DURATION_MS = 500;

        let isDismissed = false;
        function dismissToChat() {
          if (isDismissed) return;
          isDismissed = true;
          splash.classList.add('splash-fade-out');
          setTimeout(() => {
            if (splash && splash.parentNode) {
              splash.parentNode.removeChild(splash);
            }
          }, FADE_DURATION_MS);
        }

        // 1. Al terminar los 2.5s de la ventana de apertura retro:
        setTimeout(() => {
          if (isDismissed) return;
          if (splashWindow) {
            splashWindow.style.display = 'none';
          }
          if (loveScreen) {
            loveScreen.classList.add('active');
            // Al hacer clic en cualquier parte de la pantalla limpia se avanza al chat
            loveScreen.onclick = () => dismissToChat();
          }

          // 2. Duración del mensaje limpio "Chimpi te quiere" (~2.0s) antes de dar paso al chat
          setTimeout(() => {
            dismissToChat();
          }, LOVE_DURATION_MS);
        }, SPLASH_DURATION_MS);
      })();

      const soundNotification = document.getElementById('soundNotification');
      const chat = document.getElementById('chat');
      const input = document.getElementById('input');
      const sendBtn = document.getElementById('send');
      const buzzBtn = document.getElementById('buzz');
      const pigBtn = document.getElementById('pig');
      const angryBtn = document.getElementById('angry');
      const chatWindow = document.getElementById('chatWindow');
      const buzzSound = document.getElementById('buzzSound');

      const fontSelect = document.getElementById('fontSelect');
      const fontSize = document.getElementById('fontSize');
      const colorPicker = document.getElementById('colorPicker');
      const boldToggle = document.getElementById('boldToggle');
      const themeSelect = document.getElementById('themeSelect');

      document.querySelector(".dropbtn").addEventListener("click", () => {
        document.querySelector(".dropdown").classList.toggle("open");
      });

      // Cerrar el menú al hacer click fuera
      document.addEventListener("click", function (e) {
        const dropdown = document.querySelector(".dropdown");
        const button = document.querySelector(".dropbtn");
        const content = document.querySelector(".dropdown-content");

        // Si haces click FUERA del botón y del panel → cerrar
        if (!dropdown.contains(e.target)) {
          dropdown.classList.remove("open");
        }
      });

      let isPlayPig = false;
      let isPlayAudio = false;
      let currentAudio = null;
      let lastSender = '';
      let lastMessagePinchi = '';
      let numResponses = 0;
      let pruebasSuperadas = 0;

      const themes = {
        verde: {
          '--accent': '#5fcf91',
          '--accent-dark': '#2e8b57',
          '--bg': '#e6f9ef',
          '--card': '#f4f9f6',
          '--text': '#111',
          '--pinchi-bg': 'linear-gradient(180deg, #dff6e8, #c4ecd5)',
          '--chimpy-bg': '#ffffff'
        },
        original: {
          '--accent': '#0078d7',
          '--accent-dark': '#004a9f',
          '--bg': '#e5f0ff',
          '--card': '#ffffff',
          '--text': '#000',
          '--pinchi-bg': '#f0f0f0',
          '--chimpy-bg': '#ffffff'
        },
        navidad: {
          '--accent': '#1d4ed8',
          '--accent-dark': '#0b192c',
          '--bg': '#0f2544',
          '--card': '#ffffff',
          '--text': '#0f172a',
          '--pinchi-bg': '#eff6ff',
          '--chimpy-bg': '#ffffff'
        }
      };

      function isChristmasDates() {
        const now = new Date();
        const m = now.getMonth();
        const d = now.getDate();
        return (m === 11 && d >= 8) || (m === 0 && d <= 7);
      }

      function applyTheme(name) {
        const theme = themes[name] || themes.original;
        for (const varName in theme) {
          document.documentElement.style.setProperty(varName, theme[varName]);
        }
        document.body.classList.toggle('theme-navidad', name === 'navidad');
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
          metaTheme.setAttribute('content', theme['--accent-dark'] || theme['--accent'] || '#0078d7');
        }
        const favIcon = document.querySelector('link[rel="icon"]');
        if (favIcon) {
          favIcon.setAttribute('href', name === 'navidad' ? './resources/msn_navidad_logo.png' : './resources/msn_logo.png');
        }
        if (themeSelect && themeSelect.value !== name) {
          themeSelect.value = name;
        }
        if (window.ChristmasFX && typeof window.ChristmasFX.setActive === 'function') {
          window.ChristmasFX.setActive(name === 'navidad');
        }
      }
      const defaultTheme = isChristmasDates() ? 'navidad' : 'original';
      applyTheme(defaultTheme);
      themeSelect.addEventListener('change', e => applyTheme(e.target.value));

      const NICKS = { pinchi: 'Pinchi', chimpy: 'Chimpi' };
      const respuestas = [
        "Te quiero un montón 💖",
        "Mi chica presiosa. ✨",
        "Contigo todo es mejor 🌟",
        "Eres lo más bonito que me ha pasado 💖",
        "Gracias por estar siempre a mi lado 💙",
        "Me haces feliz solo con tu sonrisa 🐧😊",
        "Eres mi compañera de aventuras favorita 🐧✨"
      ];

      const mensajesGuitarra = [
        "AY AAAY AAAAAAY! 😫 Me están pegando en el jamoncito!!",
        "¡Socorrooo!"
      ];

      const mensajesBaile = [
        "Te gusta como muevo la cintura?",
        "Ten cuidado! A ver si te voy a conquistar con mis bailes 😏"
      ];

      const mensajesZumbidos = [
        "Que te pasa???",
        "Pero seras cansina!!",
        "Dejate ya los zumbidos!!"
      ];

      // Registro de Service Worker para PWA (iOS Safari y Android) con caché offline completa
      function showPwaUpdateBanner() {
        if (document.getElementById('pwaUpdateToast')) return;
        const toast = document.createElement('div');
        toast.id = 'pwaUpdateToast';
        toast.className = 'pwa-update-toast';
        toast.innerHTML =
          '<span>✨ Nueva versión disponible</span>' +
          '<button type="button" id="pwaUpdateBtn">Actualizar</button>' +
          '<button type="button" class="pwa-update-close" id="pwaUpdateClose" title="Cerrar">&times;</button>';
        document.body.appendChild(toast);

        const updateBtn = document.getElementById('pwaUpdateBtn');
        const closeBtn = document.getElementById('pwaUpdateClose');
        if (updateBtn) updateBtn.addEventListener('click', () => window.location.reload());
        if (closeBtn) closeBtn.addEventListener('click', () => toast.remove());
      }

      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          const hadController = !!navigator.serviceWorker.controller;
          let bannerShown = false;

          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (hadController && !bannerShown) {
              bannerShown = true;
              showPwaUpdateBanner();
            }
          });

          navigator.serviceWorker.register('./sw.js', { scope: './' })
            .then(reg => {
              if (reg.waiting && hadController && !bannerShown) {
                bannerShown = true;
                showPwaUpdateBanner();
              }
              reg.addEventListener('updatefound', () => {
                const newWorker = reg.installing;
                if (!newWorker) return;
                newWorker.addEventListener('statechange', () => {
                  if (newWorker.state === 'installed' && hadController && !bannerShown) {
                    bannerShown = true;
                    showPwaUpdateBanner();
                  }
                });
              });
              if (reg.update) reg.update();
            })
            .catch(err => {
              console.log('SW registration note:', err);
            });
        });
      }

      // Preservar la experiencia a pantalla completa en iOS Safari Standalone
      if (('standalone' in window.navigator) && window.navigator.standalone) {
        document.addEventListener('click', (e) => {
          let target = e.target;
          while (target && target.nodeName !== 'A' && target.nodeName !== 'HTML') {
            target = target.parentNode;
          }
          if (target && target.nodeName === 'A' && target.href && !target.href.startsWith('mailto') && target.origin === window.location.origin) {
            e.preventDefault();
            window.location.href = target.href;
          }
        }, false);
      }

      // Desbloquear audio en el primer toque/clic válido (iOS/Android requieren touchstart o click)
      let audioUnlocked = false;
      function unlockMobileAudio() {
        if (audioUnlocked) return;
        audioUnlocked = true;
        ['touchstart', 'click', 'keydown'].forEach(evt => {
          document.removeEventListener(evt, unlockMobileAudio, true);
        });
        if (buzzSound) buzzSound.load();
        if (soundNotification) soundNotification.load();
        const onlineSound = document.getElementById('onlineSound');
        if (onlineSound) {
          onlineSound.load();
          try {
            onlineSound.muted = true;
            const p = onlineSound.play();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                onlineSound.pause();
                onlineSound.currentTime = 0;
                onlineSound.muted = false;
              }).catch(() => {
                onlineSound.muted = false;
                audioUnlocked = false;
              });
            } else {
              onlineSound.muted = false;
            }
          } catch (e) { onlineSound.muted = false; }
        }
      }
      ['touchstart', 'click', 'keydown'].forEach(evt => {
        document.addEventListener(evt, unlockMobileAudio, { capture: true, passive: true });
      });

      const typingIndicator = document.getElementById('typingIndicator');
      function showTyping() {
        if (typingIndicator) typingIndicator.style.display = 'flex';
        chat.scrollTop = chat.scrollHeight;
      }
      function hideTyping() {
        if (typingIndicator) typingIndicator.style.display = 'none';
      }

      function parseEmoticons(str) {
        if (!str || typeof str !== 'string') return str || '';
        return str
          .replace(/\(L\)/gi, '💖')
          .replace(/\(H\)/gi, '😎')
          .replace(/\(K\)/gi, '💋')
          .replace(/\(P\)/gi, '🐧')
          .replace(/:-?\)/g, '😊')
          .replace(/:-?D/g, '😀')
          .replace(/;-?\)/g, '😉')
          .replace(/:-?P/gi, '😋')
          .replace(/:-?\(/g, '😢');
      }

      let nivelesHecho = [];

      const REACTION_EMOJIS = ['❤️', '😂', '😊', '😢', '😡', '🐧', '🐷'];
      const messageReactionsMap = new Map(); // msgId -> Map(emoji -> Set(actor))

      function getLocalActorKey() {
        return window._isChimpiMode ? 'chimpi' : 'pinchi';
      }

      function renderMessageReactions(msgId) {
        const container = chat.querySelector(`.message-container[data-msg-id="${msgId}"]`);
        if (!container) return;
        const bar = container.querySelector('.msg-reactions');
        if (!bar) return;
        const emojiMap = messageReactionsMap.get(msgId);
        bar.innerHTML = '';
        if (!emojiMap) return;
        const me = getLocalActorKey();
        emojiMap.forEach((actors, emoji) => {
          if (!actors || actors.size === 0) return;
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'msg-react-pill' + (actors.has(me) ? ' mine' : '');
          pill.textContent = actors.size > 1 ? `${emoji} ${actors.size}` : emoji;
          pill.addEventListener('click', () => {
            const willActivate = !actors.has(me);
            applyMessageReaction(msgId, emoji, willActivate, me, false);
          });
          bar.appendChild(pill);
        });
      }

      const CHAT_HISTORY_KEY = window.location.search.includes('rol=chimpi')
        ? 'msn_chat_history_chimpi'
        : 'msn_chat_history_pinchi';
      const MAX_CHAT_HISTORY = 40;
      try { localStorage.removeItem('msn_chat_history'); } catch (e) {}

      function loadChatHistory() {
        try {
          const raw = localStorage.getItem(CHAT_HISTORY_KEY);
          const arr = raw ? JSON.parse(raw) : [];
          return Array.isArray(arr) ? arr : [];
        } catch (e) { return []; }
      }

      function saveChatHistory(list) {
        try {
          localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(list.slice(-MAX_CHAT_HISTORY)));
        } catch (e) {}
      }

      function appendChatHistoryItem(item) {
        if (!item || !item.msgId) return;
        const list = loadChatHistory();
        if (list.some(it => it && it.msgId === item.msgId)) return;
        list.push(item);
        saveChatHistory(list);
      }

      function syncChatHistoryReactions(msgId) {
        const emojiMap = messageReactionsMap.get(msgId);
        const list = loadChatHistory();
        const idx = list.findIndex(it => it && it.msgId === msgId);
        if (idx === -1) return;
        const serialized = {};
        if (emojiMap) {
          emojiMap.forEach((actors, em) => {
            if (actors && actors.size > 0) serialized[em] = Array.from(actors);
          });
        }
        list[idx].reactions = serialized;
        saveChatHistory(list);
      }

      function applyMessageReaction(msgId, emoji, active, by, isRemote, skipHistorySync) {
        if (!msgId || !emoji) return;
        const actor = by || getLocalActorKey();
        let emojiMap = messageReactionsMap.get(msgId);
        if (!emojiMap) {
          emojiMap = new Map();
          messageReactionsMap.set(msgId, emojiMap);
        }
        let actors = emojiMap.get(emoji);
        if (!actors) {
          actors = new Set();
          emojiMap.set(emoji, actors);
        }
        if (active) {
          // Máximo 1 reacción por persona en el mismo mensaje (reemplaza la anterior)
          emojiMap.forEach((set, em) => {
            if (em !== emoji) set.delete(actor);
          });
          actors.add(actor);
        } else {
          actors.delete(actor);
        }
        renderMessageReactions(msgId);
        if (!skipHistorySync) syncChatHistoryReactions(msgId);

        if (!isRemote && typeof window.sendLiveReaction === 'function') {
          window.sendLiveReaction(msgId, emoji, !!active, actor);
        }
      }
      window.applyMessageReaction = applyMessageReaction;

      function addMessage(text, sender, link, img, action, isRemote, msgId, customTime, isHistoryRestore) {
        if (sender === 'chimpy') {
          hideTyping();
        }

        const finalMsgId = msgId || ('m_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
        if (chat.querySelector(`.message-container[data-msg-id="${finalMsgId}"]`)) {
          return;
        }
        const msgTimeStr = customTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Si es un mensaje local y hay conexión en directo P2P activa, retransmitir
        if (!isRemote && !isHistoryRestore && typeof window.broadcastLiveMessage === 'function') {
          window.broadcastLiveMessage(text, sender, finalMsgId);
        }

        if (!isHistoryRestore && !link && !img && !action && typeof text === 'string' && text.trim()) {
          appendChatHistoryItem({
            msgId: finalMsgId,
            text: text,
            sender: sender,
            time: msgTimeStr,
            reactions: {}
          });
        }

        const container = document.createElement('div');
        container.className = 'message-container ' + sender;
        container.setAttribute('data-msg-id', finalMsgId);

        const nick = document.createElement('div');
        nick.className = 'nick';
        nick.textContent = NICKS[sender];

        const msg = document.createElement('div');
        msg.className = 'message ' + sender;

        msg.style.color = colorPicker.value;
        msg.style.fontFamily = fontSelect.value;
        msg.style.fontSize = fontSize.value + 'px';
        msg.style.fontWeight = boldToggle.checked ? 'bold' : 'normal';

        if (action === 'pinguinos') {
          const introSpan = document.createElement('span');
          introSpan.textContent = parseEmoticons(text) || 'Guerra de Pingüinos';
          msg.appendChild(introSpan);

          const btn = document.createElement('button');
          btn.className = 'msn-game-launch-btn';
          btn.type = 'button';
          btn.innerHTML = '🎮 ¡JUGAR: GUERRA DE PINGÜINOS! 🐧';
          btn.onclick = () => openPenguinGame();
          msg.appendChild(document.createElement('br'));
          msg.appendChild(btn);

          if (link) {
            const fallbackLink = document.createElement('a');
            fallbackLink.href = link;
            fallbackLink.target = '_blank';
            fallbackLink.style.display = 'block';
            fallbackLink.style.fontSize = '11px';
            fallbackLink.style.marginTop = '6px';
            fallbackLink.style.color = '#777';
            fallbackLink.textContent = '(o descargar versión PC .exe)';
            msg.appendChild(fallbackLink);
          }
        } else if (action === 'memoria') {
          const introSpan = document.createElement('span');
          introSpan.textContent = parseEmoticons(text) || 'Tus peores sueños';
          msg.appendChild(introSpan);

          const btn = document.createElement('button');
          btn.className = 'msn-game-launch-btn';
          btn.type = 'button';
          btn.innerHTML = '🎮 ¡JUGAR: RETO DE MEMORIA! 🧠💖';
          btn.onclick = () => openMemoryGame();
          msg.appendChild(document.createElement('br'));
          msg.appendChild(btn);

          if (link) {
            const fallbackLink = document.createElement('a');
            fallbackLink.href = link;
            fallbackLink.target = '_blank';
            fallbackLink.style.display = 'block';
            fallbackLink.style.fontSize = '11px';
            fallbackLink.style.marginTop = '6px';
            fallbackLink.style.color = '#777';
            fallbackLink.textContent = '(o descargar versión PC .exe)';
            msg.appendChild(fallbackLink);
          }
        } else if (link) {
          const a = document.createElement('a');
          a.href = link;
          a.target = '_blank';
          a.textContent = parseEmoticons(text);
          msg.appendChild(a);
        } else if (img) {
          const image = document.createElement('img');
          image.src = img;
          image.alt = text || '';
          image.style.maxWidth = "200px";
          image.style.maxHeight = "200px";
          image.onload = () => {
            chat.scrollTop = chat.scrollHeight;
          };
          msg.appendChild(image);
        } else {
          msg.textContent = parseEmoticons(text);
        }

        const timeSpan = document.createElement('span');
        timeSpan.className = 'msg-time';
        timeSpan.textContent = msgTimeStr;
        msg.appendChild(timeSpan);

        if (sender === 'chimpy') {
          if (!isHistoryRestore) {
            soundNotification.currentTime = 0;
            soundNotification.play().catch(e => console.log(e));
          }
          msg.style.fontFamily = 'Comic Sans MS';
          msg.style.fontStyle = 'italic';
          msg.style.fontWeight = 'bold';
          msg.style.color = 'orange';
        } else {
          lastMessagePinchi = text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        }

        if (lastSender !== sender) {
          container.appendChild(nick);
        }

        lastSender = sender;

        const rowWrap = document.createElement('div');
        rowWrap.className = 'msg-row-wrap';
        rowWrap.appendChild(msg);

        const picker = document.createElement('div');
        picker.className = 'msg-react-picker';
        REACTION_EMOJIS.forEach(em => {
          const opt = document.createElement('button');
          opt.type = 'button';
          opt.className = 'msg-react-opt';
          opt.textContent = em;
          opt.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const me = getLocalActorKey();
            const emojiMap = messageReactionsMap.get(finalMsgId);
            const already = !!(emojiMap && emojiMap.get(em) && emojiMap.get(em).has(me));
            applyMessageReaction(finalMsgId, em, !already, me, false);
            picker.classList.remove('open');
          });
          picker.appendChild(opt);
        });

        function openReactionPicker() {
          try {
            const sel = window.getSelection && window.getSelection();
            if (sel) sel.removeAllRanges();
          } catch (e) {}
          chat.querySelectorAll('.msg-react-picker.open').forEach(p => {
            if (p !== picker) p.classList.remove('open');
          });
          picker.classList.add('open');
          const rect = msg.getBoundingClientRect();
          const pRect = picker.getBoundingClientRect();
          const margin = 8;
          const left = Math.max(
            margin,
            Math.min(window.innerWidth - pRect.width - margin, rect.left + (rect.width / 2) - (pRect.width / 2))
          );
          const topAbove = rect.top - pRect.height - 6;
          const top = topAbove >= margin ? topAbove : Math.min(window.innerHeight - pRect.height - margin, rect.bottom + 6);
          picker.style.left = `${Math.round(left)}px`;
          picker.style.top = `${Math.round(top)}px`;
        }

        let longPressTimer = null;
        let longPressTriggered = false;
        let pressStartX = 0;
        let pressStartY = 0;
        let lastTapAt = 0;
        const cancelLongPress = () => {
          if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
          }
        };

        function toggleHeartReaction() {
          const me = getLocalActorKey();
          const emojiMap = messageReactionsMap.get(finalMsgId);
          const already = !!(emojiMap && emojiMap.get('❤️') && emojiMap.get('❤️').has(me));
          applyMessageReaction(finalMsgId, '❤️', !already, me, false);
        }

        msg.addEventListener('pointerdown', (ev) => {
          if (ev.button && ev.button !== 0) return;
          longPressTriggered = false;
          pressStartX = ev.clientX;
          pressStartY = ev.clientY;
          cancelLongPress();
          longPressTimer = setTimeout(() => {
            longPressTimer = null;
            longPressTriggered = true;
            openReactionPicker();
          }, 420);
        });
        msg.addEventListener('pointermove', (ev) => {
          if (!longPressTimer) return;
          if (Math.abs(ev.clientX - pressStartX) > 10 || Math.abs(ev.clientY - pressStartY) > 10) {
            cancelLongPress();
          }
        });
        msg.addEventListener('pointerup', (ev) => {
          const wasWaiting = !!longPressTimer;
          cancelLongPress();
          if (ev.pointerType === 'touch' && wasWaiting && !longPressTriggered && Math.abs(ev.clientX - pressStartX) <= 10 && Math.abs(ev.clientY - pressStartY) <= 10) {
            const nowTap = Date.now();
            if (nowTap - lastTapAt < 300) {
              lastTapAt = 0;
              toggleHeartReaction();
            } else {
              lastTapAt = nowTap;
            }
          }
        });
        msg.addEventListener('pointercancel', cancelLongPress);
        msg.addEventListener('dblclick', (ev) => {
          ev.stopPropagation();
          toggleHeartReaction();
        });
        msg.addEventListener('contextmenu', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          openReactionPicker();
        });

        rowWrap.appendChild(picker);

        const reactionsBar = document.createElement('div');
        reactionsBar.className = 'msg-reactions';

        container.appendChild(rowWrap);
        container.appendChild(reactionsBar);
        chat.appendChild(container);
        chat.scrollTop = chat.scrollHeight;
      }

      function addVideo(src, time) {
        if (isPlayPig) return;
        isPlayPig = true;
        const video = document.createElement('video');
        video.src = src;
        video.autoplay = true;
        video.playsInline = true;
        video.className = 'msn-overlay-video';
        document.body.appendChild(video);
        setTimeout(() => {
          if (video.parentNode) {
            document.body.removeChild(video);
          }
          isPlayPig = false;
        }, time * 1000);
      }

      function addAudio(src, time) {
        if (isPlayAudio) return;
        isPlayAudio = true;

        currentAudio = document.createElement('audio');
        currentAudio.src = src;
        currentAudio.autoplay = true;
        currentAudio.style.display = 'none';
        document.body.appendChild(currentAudio);

        currentAudio._timeout = setTimeout(() => {
          stopAudio();
        }, time * 1000);
      }

      function stopAudio() {
        if (!currentAudio) return;

        clearTimeout(currentAudio._timeout);
        currentAudio.pause();
        currentAudio.currentTime = 0;
        if (currentAudio.parentNode) {
          document.body.removeChild(currentAudio);
        }

        currentAudio = null;
        isPlayAudio = false;
      }

      function enviar() {
        const text = input.innerText.trim();
        if (!text) return;

        const isChimpi = window._isChimpiMode;
        const sender = isChimpi ? 'chimpy' : 'pinchi';
        addMessage(text, sender);
        input.innerText = '';
        input.classList.add('empty');

        // Si estamos en modo Chimpi o conectados en vivo, NO salta el bot
        const isLive = window._isChimpiMode || (window._liveConnection && window._liveConnection.open && window._botSilenced !== false);
        if (isLive) {
          hideTyping();
          return;
        }

        showTyping();
        setTimeout(() => {
          respuestaChimpi();
        }, 500);
      }

      fontSelect.value = 'Comic Sans MS';
      fontSize.value = 16;
      colorPicker.value = '#A020F0';

      function actualizarEstilosInput() {
        input.style.color = colorPicker.value;
        input.style.fontFamily = fontSelect.value;
        input.style.fontSize = fontSize.value + 'px';
        input.style.fontWeight = boldToggle.checked ? 'bold' : 'normal';
      }

      fontSelect.addEventListener('change', actualizarEstilosInput);
      fontSize.addEventListener('input', actualizarEstilosInput);
      colorPicker.addEventListener('input', actualizarEstilosInput);
      boldToggle.addEventListener('change', actualizarEstilosInput);
      actualizarEstilosInput();

      sendBtn.addEventListener('click', enviar);
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          enviar();
        }
      });
      input.addEventListener('input', () => {
        if (input.innerText.trim().length === 0) {
          input.classList.add('empty');
        } else {
          input.classList.remove('empty');
        }
      });

      function agitarPantalla() {
        if (navigator.vibrate) {
          try { navigator.vibrate([100, 50, 100, 50, 200, 50, 300]); } catch(e){}
        }
        if (buzzSound) {
          buzzSound.currentTime = 0;
          buzzSound.play().catch(e => console.log(e));
        }

        let count = 0;
        const interval = setInterval(() => {
          const x = count % 2 === 0 ? 10 : -10;
          chatWindow.style.transform = `translateX(${x}px)`;
          count++;
          if (count > 12) {
            clearInterval(interval);
            chatWindow.style.transform = 'translateX(0)';
          }
        }, 35);
      }
      window.agitarPantalla = agitarPantalla;

      let lastZumbidoSent = 0;
      function zumbido() {
        const now = Date.now();
        if (now - lastZumbidoSent < 1500) return;
        lastZumbidoSent = now;

        agitarPantalla();

        const container = document.createElement('div');
        container.className = 'message-container aviso';
        const msg = document.createElement('div');
        msg.className = 'message aviso';
        msg.textContent = '¡Has mandado un zumbido! 🔊';
        container.appendChild(msg);
        chat.appendChild(container);
        chat.scrollTop = chat.scrollHeight;

        // Si hay conexión P2P activa, retransmitir el zumbido
        if (typeof window.sendLiveBuzz === 'function') {
          window.sendLiveBuzz();
        }

        // Si estamos en modo Chimpi o conectados en vivo, NO salta el bot nosti
        const isLive = window._isChimpiMode || (window._liveConnection && window._liveConnection.open && window._botSilenced !== false);
        if (isLive) {
          return;
        }

        setTimeout(() => {
          showTyping();
          setTimeout(() => {
            enviarMensaje(mensajesZumbidos);
          }, 800);
        }, 1200);
      }

      function pigDance() {
        if (isPlayPig) return;
        const videoSrc = './resources/msn-pig-dance.mp4';
        addVideo(videoSrc, 11);

        const isLive = window._isChimpiMode || (window._liveConnection && window._liveConnection.open && window._botSilenced !== false);
        if (!isLive) {
          enviarMensaje(mensajesBaile);
        }
      }

      function videoGuitar() {
        if (isPlayPig) return;
        const videoSrc = './resources/msn-guitarra.mp4';
        addVideo(videoSrc, 5);

        const isLive = window._isChimpiMode || (window._liveConnection && window._liveConnection.open && window._botSilenced !== false);
        if (!isLive) {
          enviarMensaje(mensajesGuitarra);
        }
      }

      function enviarMensaje(lista) {
        const index = Math.floor(Math.random() * lista.length);
        addMessage(lista[index], 'chimpy');
      }

      function lanzarConfeti() {
        const container = document.getElementById('confetti-container');
        const colors = ['#ff0', '#f0f', '#0ff', '#f00', '#0f0', '#00f'];

        for (let i = 0; i < 50; i++) { // cantidad de confeti
          const confeti = document.createElement('div');
          const size = Math.random() * 10 + 5; // tamaño aleatorio
          confeti.style.position = 'absolute';
          confeti.style.width = size + 'px';
          confeti.style.height = size + 'px';
          confeti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
          confeti.style.left = Math.random() * window.innerWidth + 'px';
          confeti.style.top = '-20px';
          confeti.style.opacity = Math.random();
          confeti.style.borderRadius = '50%';
          confeti.style.pointerEvents = 'none';
          container.appendChild(confeti);

          const fallDuration = 2000 + Math.random() * 2000; // 2-4 segundos
          const swing = (Math.random() - 0.5) * 200; // desplazamiento horizontal aleatorio
          const rotate = Math.random() * 360; // rotación inicial

          // Animación usando requestAnimationFrame
          const start = performance.now();
          function anim(time) {
            const progress = (time - start) / fallDuration;
            if (progress < 1) {
              confeti.style.top = progress * window.innerHeight + 'px';
              confeti.style.left = (parseFloat(confeti.style.left) + swing * 0.01) + 'px';
              confeti.style.transform = `rotate(${rotate + progress * 360}deg)`;
              requestAnimationFrame(anim);
            } else {
              container.removeChild(confeti);
            }
          }
          requestAnimationFrame(anim);
        }
      }

      function lanzarConfetiVariasVeces() {
        if (navigator.vibrate) {
          try { navigator.vibrate([100, 60, 150]); } catch(e){}
        }
        for (let i = 0; i < 15; i++) {
          setTimeout(() => {
            lanzarConfeti();
          }, i * 300); // intervalo entre cada confeti
        }
      }


      // Event listeners para botones
      buzzBtn.addEventListener('click', zumbido);
      pigBtn.addEventListener('click', pigDance);
      angryBtn.addEventListener('click', videoGuitar);


      function respuestaChimpi() {
        if (window._isChimpiMode || (window._liveConnection && window._liveConnection.open && window._botSilenced !== false)) {
          hideTyping();
          return;
        }

        if (numResponses <= 1) {
          numResponses++;
          initMessages();
        } else if (pruebaActual == 0) {
          selectGame();
        }

        if (pruebaActual == 1) {
          prueba_1();
        }

        if (pruebaActual == 2) {
          prueba_2();
        }

        if (pruebaActual == 3) {
          prueba_3();
        }

        if (pruebaActual == 4) {
          prueba_4();
        }

        if (pruebaActual == 5) {
          addMessage(respuestas[Math.floor(Math.random() * respuestas.length)], 'chimpy');
        }
      }

      const pruebas = [];
      let pruebaActual = 0;

      function initMessages() {
        const mensajes_init_1 = [
          'Hola mi pinchiguina 🐧',
          'Veo que ya has superado el parque de bolas jajaja',
          'Pero es que este año te he preparado algo muy especial…',
          'Y hemos viajado de vuelta a la época del MSN... la época en la que tú y yo pasábamos horas hablando de cosas indescrifrables que solo nosotros entendíamos en ese momento jajaja',
          'Como has conseguido el ticket de oro... vas a poder participar en el primer concurso oficial de nostalgia millenial!! 😁',
          'Yo haré de nosti 🤭',
          'Espero que puedas volver a sentir que has vuelto átras durante un ratito y que te guste 😊',
          'Si estas lista.. álla vamos!!'
        ];

        const mensajes_init_2 = [
          'Que sepas... que esto cada vez se va a ir poniendo más nostagico',
          'Puedes elegir entre estas pruebas que te he preparado:',
          '1. Desafío Musical 🎵 ',
          '2. ¿Quién lo dijo y quién es?',
          '3. Guerra de Pingüinos 🐧🪖',
          'Escribe el número de la prueba por la que quieres empezar... te dejo elegir 🙃',
        ];

        const mensajes = numResponses == 1 ? mensajes_init_1 : mensajes_init_2;

        mensajes.forEach((mensaje, index) => {
          setTimeout(() => {
            showTyping();
          }, index * 1300);

          setTimeout(() => {
            addMessage(mensaje, 'chimpy');
          }, index * 1300 + 650);
        });
      }


      function selectGame() {

        if (pruebasSuperadas == 3) {
          pruebaActual = 4;
        } else if (pruebasSuperadas == 4) {
          pruebaActual = 5;
        } else if (lastMessagePinchi.includes("1")) {

          if (nivelesHecho.includes(1)) {
            addMessage("La prueba 1 ya la tiene hecha!", 'chimpy');
            return;
          }

          pruebaActual = 1;
        } else if (lastMessagePinchi.includes("2")) {

          if (nivelesHecho.includes(2)) {
            addMessage("La prueba 2 ya la tiene hecha!", 'chimpy');
            return;
          }

          pruebaActual = 2;
        } else if (lastMessagePinchi.includes("3")) {

          if (nivelesHecho.includes(3)) {
            addMessage("La prueba 3 ya la tiene hecha!", 'chimpy');
            return;
          }

          pruebaActual = 3;
        } else {
          addMessage("Tienes que poner el número de la prueba que quieras!", 'chimpy');
          return;
        }
      }


      let i = 0;

      const prueba_1_preguntas = new Map([
        [++i, { pregunta: `${i}) ¿Quien es esta cantante?`, respuesta: "julieta", msg: "¡Bien visto!", pista: "Limon y sal", img: './resources/julieta-venegas.jpg' }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "safriduo", msg: "¡Esta era fácil!", pista: "Tambores.", audio: './resources/safriduo.mp3', timeInit: 2, addTime: 2, timeMax: 60 }],
        [++i, { pregunta: `${i}) Adivina el año en la que sonó esta canción`, respuesta: "2004", msg: "¡Correcto!", pista: "Principios de los 2000. Canción popular: 'Gasolina'." , audio: './resources/daddy_yankee.mp3', timeInit: 1, addTime: 2, timeMax: 60  }],
        [++i, { pregunta: `${i}) Continúa la canción: Tu saliva en… 🎶`, respuesta: "saliva", msg: "¡Correcto!", pista: "babas" }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "juanes", msg: "¡Bien visto!", pista: "Cantante colombiano muy famoso." , audio: './resources/juanes.mp3', timeInit: 15, addTime: 2, timeMax: 60 }],
        [++i, { pregunta: `${i}) Adivina el año`, respuesta: "2007", msg: "¡Correcto!", pista: "Año del éxito 'Umbrella'." , audio: './resources/rihanna.mp3', timeInit: 2, addTime: 2, timeMax: 60}],
        [++i, { pregunta: `${i}) ¿Como se llama?`, respuesta: "raul", msg: "¡Bien visto!", pista: "Tu cuñado...", img: './resources/raul_fuentes.jpg' }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "boys", msg: "¡Muy bien!", pista: "Grupo pop británico de los 90." , audio: './resources/backstreet_boys.mp3', timeInit: 10, addTime: 2, timeMax: 60 }],
        [++i, { pregunta: `${i}) ¿Quien canta: '…baby, baby, baby ooooh' 🎶?`, respuesta: "bieber", msg: "¡Correcto!", pista: "Cantante canadiense muy famoso." }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "amaral", msg: "¡Correcto!", pista: "Dúo español muy famoso de los 2000." , audio: './resources/amaral.mp3', timeInit: 2, addTime: 2, timeMax: 60 }],
        [++i, { pregunta: `${i}) ¿Quién canta 'Pobre diabla, se dice que se te ve la rabia'? 🎶`, respuesta: "omar", msg: "¡Bien ahí, clásico!", pista: "Cantante de reggaetón antiguo.."}],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "transilvania", msg: "¡Correcto!", pista: "Pajarería…" , audio: './resources/pajararia_transilvania.mp3', timeInit: 7, addTime: 2, timeMax: 60}],
        [++i, { pregunta: `${i}) ¿Como se llama?`, respuesta: "dani", msg: "¡Bien visto!", pista: "Zapatillas...", img: './resources/dani_martinez.jpg' }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "oreja", msg: "¡Correcto!", pista: "Te gusta mucho…" , audio: './resources/oreja.mp3', timeInit: 3, addTime: 2, timeMax: 60}],
        [++i, { pregunta: `${i}) ¿Como se llama el grupo?`, respuesta: "girls", msg: "¡Bien visto!", pista: "Victoria..", img: './resources/spice-girls.jpg' }],
        [++i, { pregunta: `${i}) ¿Qué grupo canta 'La flaca'? 🎶`, respuesta: "jarabe", msg: "¡Correcto!", pista: "Pau Donés." }],
        [++i, { pregunta: `${i}) Continúa la canción: cuando tú vas, yo vengo… 🎶`, respuesta: "alli", msg: "¡Correcto!", pista: "Rima con 'aquí'." }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "cascada", msg: "¡Correcto!", pista: "Dance/pop europeo muy famoso en los 2000." , audio: './resources/cascada.mp3', timeInit: 7, addTime: 2, timeMax: 60 }],
        [++i, { pregunta: `${i}) Continúa la canción: 'Sobreviviré… 🎶'`, respuesta: "hogar", msg: "¡Correcto!", pista: "Monica naranjo." }],
        [++i, { pregunta: `${i}) ¿De qué grupo es este cantante?`, respuesta: "boys", msg: "¡Bien visto!", pista: "Grupo de chicos guapos", img: './resources/nick-carter.jpg' }],
        [++i, { pregunta: `${i}) Continúa la canción: 'Me muero por conocerte.… 🎶'`, respuesta: "saber", msg: "¡Bien!", pista: "Álex Ubago." }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "musical", msg: "¡Correcto!", pista: "Un rubito guapo…" , audio: './resources/high_school.mp3', timeInit: 2, addTime: 2, timeMax: 60 }],
        [++i, { pregunta: `${i}) ¿Quién canta 'Corazón partío'? 🎶`, respuesta: "sanz", msg: "¡Bien!", pista: "Alejandro..." }],
        [++i, { pregunta: `${i}) Continúa la canción: “Soy una taza… 🎶"`, respuesta: "tetera", msg: "¡Correcto!", pista: "Para poner té." }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "hina", msg: "¡Correcto!", pista: "Love…" , audio: './resources/love_hina.mp3', timeInit: 2, addTime: 2, timeMax: 60}],
        [++i, { pregunta: `${i}) ¿Que grupo es?`, respuesta: "pereza", msg: "¡Bien visto!", pista: "Estoy muy cansado...", img: './resources/pereza.jpg' }],
        [++i, { pregunta: `${i}) ¿Qué suena?`, respuesta: "avril", msg: "¡Correcto!", pista: "Mad Cool…" , audio: './resources/avril_avigne.mp3', timeInit: 60, addTime: 2, timeMax: 60}]
      ]);


      let preguntaActualPrueba1 = 0;

      function prueba_1() {

        // Si NO es la primera vez (ya hubo una pregunta), validamos respuesta
        if (preguntaActualPrueba1 > 0) {

          const preguntaObj = prueba_1_preguntas.get(preguntaActualPrueba1);
          const respuestaUsuario = lastMessagePinchi.toLowerCase();

          stopAudio();

          if (!respuestaUsuario.includes(preguntaObj.respuesta.toLowerCase())) {

            if (preguntaObj.audio) {

              preguntaObj.timeInit = preguntaObj.timeInit + preguntaObj.addTime;

              if (preguntaObj.timeInit >= preguntaObj.timeMax) {
                addMessage(preguntaObj.pista, 'chimpy');
                preguntaObj.timeInit = preguntaObj.timeMax;
              } else {
                addMessage(`Te doy ${preguntaObj.timeInit} segundos de tiempo`, 'chimpy');
              }

              addAudio(preguntaObj.audio, preguntaObj.timeInit);

            } else {
              addMessage(preguntaObj.pista, 'chimpy');
            }

            return;
          } else {
            addMessage(preguntaObj.msg, 'chimpy');
          }
        }

        // Pasamos a la siguiente pregunta
        preguntaActualPrueba1++;

        const obj = prueba_1_preguntas.get(preguntaActualPrueba1);

        // Si ya no hay más preguntas → prueba superada
        if (!obj) {
          setTimeout(() => {
            addMessage("¡Felicidades! 🎉 Has superado el desafio musical y ahora puedes recibir tu premio.", 'chimpy');
            lanzarConfetiVariasVeces();
            nivelesHecho.push(1);
            pruebaActual = 0;
            pruebasSuperadas++;
            changeAvatar();

            if (pruebasSuperadas < 3) {
              addMessage("Luego pon el siguiente número la próxima prueba.", 'chimpy');
            } else {
              addMessage("Ya superastes todas las pruebas!! Que te ha parecido??.", 'chimpy');
            }
          }, 800);
          return;
        }


        // Si es la primera pregunta → mensajes de inicio
        const mensajes = preguntaActualPrueba1 === 1
          ? [
            { msg: "Muy bien! Has elegido el desafío musical... me lo imaginaba..." },
            { msg: "En esta prueba tendrás que ir adivinando qué cantante o grupo es... y alguna otra cosa más" },
            { msg: "Empezamos por la primera.." },
            { msg: obj.pregunta, link: obj.link, img: obj.img }
          ]
          : [
            { msg: "Vayamos a por la siguiente!" },
            { msg: obj.pregunta, link: obj.link, img: obj.img, audio: obj.audio, timeInit: obj.timeInit }
          ];

        // Enviar mensajes con delay
        mensajes.forEach((mensaje, index) => {
          setTimeout(() => {

            if (mensaje.msg && !mensaje.link) {
              addMessage(mensaje.msg, 'chimpy');
            }
            if (mensaje.link) {
              addMessage(mensaje.msg, 'chimpy', mensaje.link);
            }
            if (mensaje.img) {
              addMessage(mensaje.msg, 'chimpy', null, mensaje.img);
            }

            if (mensaje.audio) {
              addAudio(mensaje.audio, mensaje.timeInit);
            }

          }, index * 800);
        });
      }

      let i_2 = 0;

      const prueba_2_preguntas = new Map([
        [++i_2, { pregunta: `${i_2}) ¿Quién dijo: '¡Eso es todo, amigos!'?`, respuesta: "bunny", msg: "¡Correcto!", pista: "Personaje animado famoso de los Looney Tunes." }],
        [++i_2, { pregunta: `${i_2}) ¿Qué personaje Disney dice mientras tiende su mano: '¿Confías en mí?'`, respuesta: "alad", msg: "¡Bien!", pista: "Princesa y príncipe en una historia de oriente." }],
        [++i_2, { pregunta: `${i_2}) ¿Qué película Disney tiene como frase famosa: 'Recuerda quién eres'?`, respuesta: "leon", msg: "¡Correcto!", pista: "Simba debe encontrar su lugar en la sabana." }],
        [++i_2, { pregunta: `${i_2}) ¿Quién dice 'Multiplícate por cero'?`, respuesta: "bart", msg: "¡Correcto!", pista: "Los Simpson." }],
        [++i_2, { pregunta: `${i_2}) ¿Cómo se llama su personaje en la serie de los protegidos?`, respuesta: "chispitas", msg: "¡Esta estaba chupada!", pista: "Saltan las chispas.", img: './resources/chispitas.webp' }],
        [++i_2, { pregunta: `${i_2}) ¿Cómo se llama la serie donde aparece?`, respuesta: "principe", msg: "¡Esta estaba chupada!", pista: "Tio Phil.", img: './resources/principe_bel.jpg' }],
        [++i_2, { pregunta: `${i_2}) ¿Quién dice 'A mediodía alegría'?`, respuesta: "leticia", msg: "¡Correcto!", pista: "Con mucha marcha." }],
        [++i_2, { pregunta: `${i_2}) ¿Qué personaje dice 'Mejor afuera que adentro, siempre lo he dicho.'?`, respuesta: "shrek", msg: "¡Correcto!", pista: "Es un ogro." }],
        [++i_2, { pregunta: `${i_2}) Nomre de la serie`, respuesta: "serrano", msg: "¡Esta estaba chupada!", pista: "1 + 1 son 7", img: './resources/serrano.jpeg' }],
        [++i_2, { pregunta: `${i_2}) 'La vida no es un deporte de mirones: si pasas el tiempo observando, verás tu vida pasar…' ¿Qué película es?`, respuesta: "jorobado", msg: "¡Bien!", pista: "Quasimodo en París." }],
        [++i_2, { pregunta: `${i_2}) 'La flor que florece en la adversidad es la más rara y hermosa de todas.' ¿Qué película?`, respuesta: "mulan", msg: "¡Correcto!", pista: "La dice el padre de Mulan." }],
        [++i_2, { pregunta: `${i_2}) 'Algunas veces el camino correcto no es el más fácil.' ¿De qué película?`, respuesta: "pocahontas", msg: "¡Bien!", pista: "Palabra de la Abuela Sauce." }],
        [++i_2, { pregunta: `${i_2}) ¿Cómo se llama?`, respuesta: "simba", msg: "¡Esta estaba chupada!", pista: "Del rey leon", img: './resources/simba.webp' }],
        [++i_2, { pregunta: `${i_2}) 'Un héroe verdadero no lo es por el tamaño de sus músculos, sino por el de su corazón.' ¿De qué película?`, respuesta: "hercules", msg: "¡Bien!", pista: "Héroe mitológico con fuerza y buen corazón." }],
        [++i_2, { pregunta: `${i_2}) 'Debo dejar de pretender ser algo que no soy.' ¿Qué película?`, respuesta: "alad", msg: "¡Correcto!", pista: "Lámpara mágica y alfombra voladora." }],
        [++i_2, { pregunta: `${i_2}) ¿Quién dice 'Un poquito de por favor'?`, respuesta: "emilio", msg: "¡Correcto!", pista: "Un poquito de por favor." }],
        [++i_2, { pregunta: `${i_2}) ¿Cómo se llaman?`, respuesta: "benito", msg: "¡Esta estaba chupada!", pista: "Manos a la obra.", img: './resources/manolo.jpg' }],
        [++i_2, { pregunta: `${i_2}) 'Hasta el infinito y más allá!' ¿De qué película de Pixar es?`, respuesta: "toy", msg: "¡Bien!", pista: "Vaquero y guardián espacial." }],
        [++i_2, { pregunta: `${i_2}) ¿Cómo se llaman?`, respuesta: "oompa", msg: "¡Esta estaba chupada!", pista: "Fabrica de chocolate", img: './resources/Oompa_Loompa.webp' }],

      ]);



      let preguntaActualPrueba2 = 0;

      function prueba_2() {

        // Si NO es la primera vez (ya hubo una pregunta), validamos respuesta
        if (preguntaActualPrueba2 > 0) {

          const preguntaObj = prueba_2_preguntas.get(preguntaActualPrueba2);

          // Normalizamos
          const respuestaUsuario = lastMessagePinchi.toLowerCase();

          if (!respuestaUsuario.includes(preguntaObj.respuesta.toLowerCase())) {
            addMessage(preguntaObj.pista, 'chimpy');
            return; // NO pasamos a la siguiente
          } else {
            addMessage(preguntaObj.msg, 'chimpy');
          }
        }

        // Pasamos a la siguiente pregunta
        preguntaActualPrueba2++;


        const obj = prueba_2_preguntas.get(preguntaActualPrueba2);

        // Si ya no hay más preguntas → prueba superada
        if (!obj) {
          setTimeout(() => {
            addMessage("¡Felicidades! 🎉 Has superado ¿Quién lo dijo y quién es? y ahora puedes recibir tu premio.", 'chimpy');
            lanzarConfetiVariasVeces();
            pruebaActual = 0;
            nivelesHecho.push(2);
            pruebasSuperadas++;
            changeAvatar();

            if (pruebasSuperadas < 3) {
              addMessage("Luego pon el siguiente número la próxima prueba.", 'chimpy');
            } else {
              addMessage("Ya superastes todas las pruebas!! Que te ha parecido??.", 'chimpy');
            }

          }, 800);
          return;
        }

        // Si es la primera pregunta → mensajes de inicio
        const mensajes = preguntaActualPrueba2 === 1
          ? [
            { msg: "Muy bien! Has elegido el desafio de ¿Quién lo dijo y quién es?... veremos a ver que es lo que sabes..." },
            { msg: "En esta prueba tendrás que ir adivinando qué cantante o grupo es... y alguna otra cosa más" },
            { msg: "Empezamos por la primera.." },
            { msg: obj.pregunta, link: obj.link, img: obj.img }
          ]
          : [
            { msg: "Vayamos a por la siguiente!" },
            { msg: obj.pregunta, link: obj.link, img: obj.img }
          ];

        // Enviar mensajes con delay
        mensajes.forEach((mensaje, index) => {
          setTimeout(() => {

            if (mensaje.msg) {
              addMessage(mensaje.msg, 'chimpy');
            }
            if (mensaje.link) {
              addMessage(mensaje.msg, 'chimpy', mensaje.link);
            }
            if (mensaje.img) {
              addMessage(mensaje.msg, 'chimpy', null, mensaje.img);
            }

          }, index * 800);
        });
      }




      let preguntaActualPrueba3 = 0;

      function prueba_3() {
        const mensajes = [
          { msg: "Muy bien! Has elegido la batalla de pinguinos... estas acabada jujuju." },
          { msg: "En esta prueba tendrás que ganarme en un duelo táctil... ¡o dime la palabra 'gane' si lo logras!" },
          { msg: "Guerra de pingüinos", action: "pinguinos", link: "./resources/ConquerAntarctica.exe" }
        ];

        const respuestaUsuario = lastMessagePinchi.toLowerCase();

        if (preguntaActualPrueba3 != 0) {
          if (respuestaUsuario.includes("gane")) {
            addMessage("¡Felicidades! 🎉 Has superado la batalla de pinguinos y ahora puedes recibir tu premio.", 'chimpy');
            lanzarConfetiVariasVeces();
            pruebaActual = 0;
            nivelesHecho.push(3);
            pruebasSuperadas++;
            changeAvatar();

            if (pruebasSuperadas < 3) {
              addMessage("Luego pon el siguiente número la próxima prueba.", 'chimpy');
            } else {
              addMessage("Ya superastes todas las pruebas!! Que te ha parecido??.", 'chimpy');
            }
          } else {
            addMessage('A que esperas a ganarme...?', 'chimpy');
          }

          return;
        }

        preguntaActualPrueba3++;

        mensajes.forEach((mensaje, index) => {
          setTimeout(() => {
            showTyping();
          }, index * 1000);

          setTimeout(() => {
            if (mensaje.action) {
              addMessage(mensaje.msg, 'chimpy', mensaje.link, null, mensaje.action);
            } else if (mensaje.link) {
              addMessage(mensaje.msg, 'chimpy', mensaje.link);
            } else if (mensaje.img) {
              addMessage(mensaje.msg, 'chimpy', null, mensaje.img);
            } else if (mensaje.msg) {
              addMessage(mensaje.msg, 'chimpy');
            }
          }, index * 1000 + 500);
        });
      }

      let preguntaActualPrueba4 = 0;

      function prueba_4() {
        const mensajes = [
          { msg: "Jajajajaja pensabas que esto era todo?? Aun te queda el reto más dificil..." },
          { msg: "Supera este reto de memoria con nuestros momentazos... o dime la palabra 'gane' si lo consigues." },
          { msg: "Tus peores sueños", action: "memoria", link: "./resources/CumplePinchi2025.exe" }
        ];

        const respuestaUsuario = lastMessagePinchi.toLowerCase();

        if (preguntaActualPrueba4 != 0) {
          if (respuestaUsuario.includes("gane")) {
            addMessage("¡Felicidades! 🎉 Has superado tus peores sueños y ahora puedes recibir tu premio... ¿Que hay más nostalgico que tu en la casa?", 'chimpy');

            for (let i = 0; i < 10; i++) {
              setTimeout(() => {
                lanzarConfetiVariasVeces();
              }, i * 2000);
            }

            addVideo("./resources/madagascar.mp4", 20);
            pruebaActual = 0;
            pruebasSuperadas++;

          } else {
            addMessage('A que esperas a ganarme...?', 'chimpy');
          }

          return;
        }

        preguntaActualPrueba4++;

        mensajes.forEach((mensaje, index) => {
          setTimeout(() => {
            showTyping();
          }, index * 1000);

          setTimeout(() => {
            if (mensaje.action) {
              addMessage(mensaje.msg, 'chimpy', mensaje.link, null, mensaje.action);
            } else if (mensaje.link) {
              addMessage(mensaje.msg, 'chimpy', mensaje.link);
            } else if (mensaje.img) {
              addMessage(mensaje.msg, 'chimpy', null, mensaje.img);
            } else if (mensaje.msg) {
              addMessage(mensaje.msg, 'chimpy');
            }
          }, index * 1000 + 500);
        });
      }

      function changeAvatar() {
        const avatarTop = document.querySelector('.avatar-top');
        const avatarBottom = document.querySelector('.avatar-bottom');
        const mobileAvatarChimpi = document.querySelector('.mobile-avatar-chimpi');
        const mobileAvatarPinchi = document.querySelector('.mobile-avatar-pinchi');

        let chimpiImg = './resources/chimpi_1.png';
        let pinchiImg = './resources/pinchi_1.png';

        if (pruebasSuperadas == 1) {
          chimpiImg = './resources/chimpi_2.jpg';
          pinchiImg = './resources/pinchi_2.jpg';
        } else if (pruebasSuperadas == 2) {
          chimpiImg = './resources/chimpi_3.png';
          pinchiImg = './resources/pinchi_3.jpg';
        } else if (pruebasSuperadas >= 3) {
          chimpiImg = './resources/chimpi.jpg';
          pinchiImg = './resources/pinchi.jpg';
        }

        if (avatarTop) avatarTop.style.backgroundImage = `url('${chimpiImg}')`;
        if (avatarBottom) avatarBottom.style.backgroundImage = `url('${pinchiImg}')`;
        if (mobileAvatarChimpi) mobileAvatarChimpi.style.backgroundImage = `url('${chimpiImg}')`;
        if (mobileAvatarPinchi) mobileAvatarPinchi.style.backgroundImage = `url('${pinchiImg}')`;
      }

      // Ampliar avatar al hacer clic/toque
      (function initAvatarLightbox() {
        const lightbox = document.getElementById('avatarLightbox');
        const lightboxImg = document.getElementById('avatarLightboxImg');
        const lightboxLabel = document.getElementById('avatarLightboxLabel');
        const closeBtn = document.getElementById('avatarLightboxClose');

        function openAvatarLightbox(el, label) {
          if (!el || !lightbox || !lightboxImg) return;
          const bg = getComputedStyle(el).backgroundImage;
          const match = bg && bg.match(/url\(["']?([^"')]+)["']?\)/);
          if (!match || !match[1]) return;
          lightboxImg.src = match[1];
          if (lightboxLabel) lightboxLabel.textContent = label || '';
          lightbox.style.display = 'flex';
        }

        function closeAvatarLightbox() {
          if (lightbox) lightbox.style.display = 'none';
        }

        const chimpiEl = document.querySelector('.mobile-avatar-chimpi');
        const pinchiEl = document.querySelector('.mobile-avatar-pinchi');
        if (chimpiEl) {
          chimpiEl.title = 'Pulsa para ampliar';
          chimpiEl.addEventListener('click', () => openAvatarLightbox(chimpiEl, 'Chimpi 🐷'));
        }
        if (pinchiEl) {
          pinchiEl.title = 'Pulsa para ampliar';
          pinchiEl.addEventListener('click', () => openAvatarLightbox(pinchiEl, 'Pinchi 🐧'));
        }
        if (closeBtn) closeBtn.addEventListener('click', closeAvatarLightbox);
        if (lightbox) {
          lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeAvatarLightbox();
          });
        }
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && lightbox && lightbox.style.display === 'flex') {
            closeAvatarLightbox();
          }
        });
      })();

      // Estado / Subnick en vivo sincronizado por P2P
      (function initSubnickFeature() {
        const SUBNICK_KEY = 'msn_my_subnick';
        const DEFAULT_SUBNICK = '🎵 Escuchando: Avril Lavigne - Complicated';

        function getMySubnick() {
          try {
            return localStorage.getItem(SUBNICK_KEY) || DEFAULT_SUBNICK;
          } catch (e) {
            return DEFAULT_SUBNICK;
          }
        }
        window.getMySubnick = getMySubnick;

        window.applyRemoteSubnick = function (subnick) {
          const clean = typeof subnick === 'string' ? subnick.trim() : '';
          if (!clean) return;
          const el = document.querySelector('.mobile-contact-status');
          if (el) el.textContent = clean;
          const toastSub = document.querySelector('#msnPresenceToast.show .msn-presence-sub');
          if (toastSub) toastSub.textContent = clean;
        };

        const editBtn = document.getElementById('subnickEditBtn');
        const modal = document.getElementById('subnickModal');
        const closeBtn = document.getElementById('subnickCloseBtn');
        const previewEl = document.getElementById('subnickMyPreview');
        const inputEl = document.getElementById('subnickInput');
        const saveBtn = document.getElementById('subnickSaveBtn');

        function updatePreview() {
          if (previewEl) {
            previewEl.textContent = `Estado actual: ${getMySubnick()}`;
          }
        }

        function saveAndBroadcastSubnick(val) {
          const clean = (val || '').trim();
          if (!clean) return;
          try { localStorage.setItem(SUBNICK_KEY, clean); } catch (e) {}
          updatePreview();
          if (typeof window.sendLiveSubnick === 'function') {
            window.sendLiveSubnick(clean);
          }
          if (modal) modal.style.display = 'none';
        }

        if (editBtn && modal) {
          editBtn.addEventListener('click', () => {
            updatePreview();
            if (inputEl) inputEl.value = getMySubnick();
            modal.style.display = 'flex';
          });
        }
        if (closeBtn && modal) {
          closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
        }
        if (modal) {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
          });
          modal.querySelectorAll('.subnick-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              saveAndBroadcastSubnick(btn.getAttribute('data-subnick'));
            });
          });
        }
        if (saveBtn && inputEl) {
          saveBtn.addEventListener('click', () => saveAndBroadcastSubnick(inputEl.value));
          inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveAndBroadcastSubnick(inputEl.value);
          });
        }

        const clearHistoryBtn = document.getElementById('clearChatHistoryBtn');
        if (clearHistoryBtn) {
          clearHistoryBtn.addEventListener('click', () => {
            try { localStorage.removeItem(CHAT_HISTORY_KEY); } catch (e) {}
            messageReactionsMap.clear();
            chat.querySelectorAll('.message-container').forEach(el => el.remove());
            lastSender = null;
            const dropdown = document.querySelector('.dropdown');
            if (dropdown) dropdown.classList.remove('open');
          });
        }

        // Restaurar últimos mensajes guardados al cargar
        (function restoreChatHistory() {
          const history = loadChatHistory();
          if (!history.length) return;
          const seenIds = new Set();
          history.forEach(item => {
            if (!item || !item.text) return;
            if (item.msgId) {
              if (seenIds.has(item.msgId)) return;
              seenIds.add(item.msgId);
            }
            addMessage(item.text, item.sender || 'pinchi', null, null, null, true, item.msgId, item.time || '', true);
            if (item.reactions && typeof item.reactions === 'object') {
              Object.entries(item.reactions).forEach(([em, actors]) => {
                if (Array.isArray(actors)) {
                  actors.forEach(actor => applyMessageReaction(item.msgId, em, true, actor, true, true));
                }
              });
            }
          });
          if (numResponses < 2) numResponses = 2;
        })();

        // Cerrar pickers de reacción al tocar fuera o hacer scroll
        document.addEventListener('click', () => {
          chat.querySelectorAll('.msg-react-picker.open').forEach(p => p.classList.remove('open'));
        });
        chat.addEventListener('scroll', () => {
          chat.querySelectorAll('.msg-react-picker.open').forEach(p => p.classList.remove('open'));
        }, { passive: true });
      })();

      // Ventanita clásica MSN de conexión / desconexión
      (function initMsnPresenceToast() {
        let hideTimer = null;

        window.showMsnPresenceToast = function (opts) {
          if (!opts || typeof document === 'undefined') return;
          const isOnline = !!opts.isOnline;
          const name = opts.name || 'Contacto';
          const avatar = opts.avatar || './resources/chimpi_1.png';
          const subnick = opts.subnick || '';

          let toast = document.getElementById('msnPresenceToast');
          if (!toast) {
            toast = document.createElement('div');
            toast.id = 'msnPresenceToast';
            toast.className = 'msn-presence-toast';
            document.body.appendChild(toast);
          }

          toast.innerHTML = `
            <div class="msn-presence-bar">
              <span class="msn-presence-bar-title">
                <img src="./resources/msn_logo.png" alt="MSN"> MSN Messenger
              </span>
              <button type="button" class="msn-presence-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="msn-presence-body">
              <div class="msn-presence-avatar" style="background-image:url('${avatar}');"></div>
              <div class="msn-presence-text">
                <strong>${name}</strong>
                ${isOnline && subnick ? `<div class="msn-presence-sub">${subnick}</div>` : ''}
                <span>${isOnline ? 'Ha iniciado sesión' : 'Se ha desconectado'}</span>
              </div>
            </div>
          `;

          const closeBtn = toast.querySelector('.msn-presence-close');
          if (closeBtn) {
            closeBtn.addEventListener('click', () => {
              toast.classList.remove('show');
              clearTimeout(hideTimer);
            });
          }

          if (isOnline) {
            const onlineAudio = document.getElementById('onlineSound');
            if (onlineAudio) {
              onlineAudio.muted = false;
              onlineAudio.volume = 1;
              if (onlineAudio.readyState === 0) onlineAudio.load();
              onlineAudio.currentTime = 0;
              const playPromise = onlineAudio.play();
              if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                  const retryOnTap = () => {
                    onlineAudio.muted = false;
                    onlineAudio.currentTime = 0;
                    onlineAudio.play().catch(() => {});
                  };
                  document.addEventListener('touchstart', retryOnTap, { once: true, capture: true, passive: true });
                  document.addEventListener('click', retryOnTap, { once: true, capture: true });
                });
              }
            }
          } else {
            try {
              const AudioCtx = window.AudioContext || window.webkitAudioContext;
              if (AudioCtx) {
                const ctx = new AudioCtx();
                const playOffNote = (freq, start, dur) => {
                  const osc = ctx.createOscillator();
                  const gain = ctx.createGain();
                  osc.type = 'triangle';
                  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
                  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
                  gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + start + 0.02);
                  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
                  osc.connect(gain);
                  gain.connect(ctx.destination);
                  osc.start(ctx.currentTime + start);
                  osc.stop(ctx.currentTime + start + dur);
                };
                playOffNote(783.99, 0.02, 0.16); // G5
                playOffNote(523.25, 0.14, 0.24); // C5
                setTimeout(() => { try { ctx.close(); } catch (e) {} }, 600);
              }
            } catch (e) {}
          }

          clearTimeout(hideTimer);
          requestAnimationFrame(() => toast.classList.add('show'));
          hideTimer = setTimeout(() => {
            toast.classList.remove('show');
          }, 4500);
        };
      })();



