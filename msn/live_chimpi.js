// =============================================================================
// MSN MESSENGER - MODO REAL P2P (PINCHI & CHIMPI EN DIRECTO VIA WEBRTC / PEERJS)
// =============================================================================

(function () {
  // ID fija de la sala para Pinchi
  const PINCHI_PEER_ID = 'pinchi-silvi-cumple-2025-msn';

  // Detectar si estamos en modo Chimpi (a través de URL ?rol=chimpi o localStorage)
  const urlParams = new URLSearchParams(window.location.search);
  const isChimpiMode = urlParams.get('rol') === 'chimpi' || urlParams.get('chimpi') === '1';

  let peer = null;
  let activeConn = null;
  let connectInterval = null;
  let heartbeatInterval = null;

  window._liveConnection = null;
  window.liveChimpi = {
    get conn() { return (activeConn && activeConn.open) ? activeConn : (window._liveConnection && window._liveConnection.open ? window._liveConnection : null); }
  };
  window._isChimpiMode = isChimpiMode;
  window._botSilenced = true; // Por defecto cuando está en vivo, el bot nosti está silenciado

  // Esperar a que PeerJS esté disponible en el navegador
  function ensurePeerLoaded(callback) {
    if (typeof Peer !== 'undefined') {
      callback();
    } else {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (typeof Peer !== 'undefined') {
          clearInterval(interval);
          callback();
        } else if (attempts > 60) {
          clearInterval(interval);
          console.warn('PeerJS no disponible tras 15 segundos.');
        }
      }, 250);
    }
  }

  const p2pLogs = [];
  function recordP2PLog(msg) {
    const time = new Date().toLocaleTimeString();
    p2pLogs.push(`[${time}] ${msg}`);
    if (p2pLogs.length > 25) p2pLogs.shift();
  }
  let lastPinchiError = '';

  // Crear o actualizar la barra de estado en directo en la parte superior
  let lastWasConnected = false;

  function updateLiveUI(status, isConnected, errorDetail) {
    if (errorDetail) lastPinchiError = String(errorDetail);

    if (isConnected && !lastWasConnected) {
      lastWasConnected = true;
      const partnerName = isChimpiMode ? 'Pinchi 🐧' : 'Chimpi 🐷';
      const partnerAvatar = isChimpiMode ? './resources/pinchi_1.png' : './resources/chimpi_1.png';
      const partnerSubEl = document.querySelector('.mobile-contact-status');
      const partnerSub = partnerSubEl ? partnerSubEl.textContent : '';
      if (typeof window.showMsnPresenceToast === 'function') {
        window.showMsnPresenceToast({
          isOnline: true,
          name: partnerName,
          avatar: partnerAvatar,
          subnick: partnerSub
        });
      }
      if (activeConn && activeConn.open && typeof window.getMySubnick === 'function') {
        try {
          activeConn.send({ type: 'subnick_update', subnick: window.getMySubnick() });
        } catch (e) {}
      }
    } else if (!isConnected && lastWasConnected) {
      lastWasConnected = false;
      const partnerName = isChimpiMode ? 'Pinchi 🐧' : 'Chimpi 🐷';
      const partnerAvatar = isChimpiMode ? './resources/pinchi_1.png' : './resources/chimpi_1.png';
      if (typeof window.showMsnPresenceToast === 'function') {
        window.showMsnPresenceToast({
          isOnline: false,
          name: partnerName,
          avatar: partnerAvatar
        });
      }
    }
    const statusBadge = document.querySelector('.mobile-contact-name .status-badge');
    if (statusBadge) {
      statusBadge.textContent = isConnected ? 'En línea' : 'No está en línea';
      statusBadge.classList.toggle('online', !!isConnected);
      statusBadge.classList.toggle('offline', !isConnected);
    }

    const oldBanner = document.getElementById('liveStatusBanner');
    if (oldBanner && oldBanner.parentNode) {
      oldBanner.parentNode.removeChild(oldBanner);
    }
  }

  // Credenciales TURN: prioriza archivo local de desarrollo (turn_config.local.js)
  // o los marcadores inyectados automáticamente por GitHub Actions al desplegar
  const TURN_INJECTED_USER = '__EXPRESSTURN_USERNAME__';
  const TURN_INJECTED_PASS = '__EXPRESSTURN_CREDENTIAL__';

  const turnUsername = (window.LOCAL_TURN_CONFIG && window.LOCAL_TURN_CONFIG.username)
    ? window.LOCAL_TURN_CONFIG.username
    : (!TURN_INJECTED_USER.startsWith('__') ? TURN_INJECTED_USER : '');

  const turnCredential = (window.LOCAL_TURN_CONFIG && window.LOCAL_TURN_CONFIG.credential)
    ? window.LOCAL_TURN_CONFIG.credential
    : (!TURN_INJECTED_PASS.startsWith('__') ? TURN_INJECTED_PASS : '');

  const iceServersList = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:stun.relay.metered.ca:80' }
  ];

  if (turnUsername && turnCredential) {
    iceServersList.push(
      {
        urls: 'turn:europe.relay.metered.ca:80',
        username: turnUsername,
        credential: turnCredential
      },
      {
        urls: 'turn:europe.relay.metered.ca:80?transport=tcp',
        username: turnUsername,
        credential: turnCredential
      },
      {
        urls: 'turn:europe.relay.metered.ca:443',
        username: turnUsername,
        credential: turnCredential
      },
      {
        urls: 'turns:europe.relay.metered.ca:443?transport=tcp',
        username: turnUsername,
        credential: turnCredential
      }
    );
  }

  const hasTurnConfigured = !!(turnUsername && turnCredential);
  console.log(`[MSN Live P2P] Servidores ICE configurados con STUN + Metered Europe. TURN activo: ${hasTurnConfigured ? 'SÍ' : 'NO'}`);

  const PEER_CONFIG = {
    debug: 1,
    pingInterval: 3000,
    config: {
      iceServers: iceServersList,
      iceCandidatePoolSize: 10
    }
  };

  // Inicialización de la red P2P
  function initP2P() {
    ensurePeerLoaded(() => {
      try {
        if (isChimpiMode) {
          setupChimpiMode();
        } else {
          setupPinchiMode();
        }
      } catch (err) {
        console.warn('Nota P2P:', err);
      }
    });
  }

  // Destrucción segura: PeerJS emite 'disconnected' DENTRO de destroy() antes de marcar
  // el peer como destruido. Si nuestro handler llamaba a reconnect() en ese momento,
  // el peer "moribundo" resucitaba como fantasma reteniendo la ID de Pinchi en el servidor.
  // Marcamos el peer ANTES de destruirlo para que todos los handlers lo ignoren.
  function safeDestroyPeer(p) {
    if (!p) return;
    p._intentionalDestroy = true;
    if (!p.destroyed) {
      try { p.destroy(); } catch (e) {}
    }
  }

  // Liberar ID inmediatamente si se cierra o recarga la pestaña
  window.addEventListener('beforeunload', () => {
    safeDestroyPeer(peer);
  });

  let pinchiRetryTimeout = null;
  let pinchiRetryCount = 0;
  const PINCHI_RESTART_ERRORS = ['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed', 'disconnected'];

  function schedulePinchiRestart() {
    clearTimeout(pinchiRetryTimeout);
    const delays = [3000, 6000, 10000, 15000];
    const delay = delays[Math.min(pinchiRetryCount, delays.length - 1)];
    pinchiRetryCount++;
    recordP2PLog(`Reintento programado en ${delay / 1000}s (intento ${pinchiRetryCount})`);
    console.log(`Pinchi: reintentando registro P2P en ${delay / 1000}s (intento ${pinchiRetryCount})...`);
    pinchiRetryTimeout = setTimeout(() => {
      if (!activeConn || !activeConn.open) {
        setupPinchiMode();
      }
    }, delay);
  }

  // --- MODO PINCHI (ESCUCHA CONEXIÓN) ---
  function setupPinchiMode() {
    clearTimeout(pinchiRetryTimeout);
    updateLiveUI('connecting', false);
    recordP2PLog('Iniciando registro de Pinchi con ID...');

    safeDestroyPeer(peer);
    peer = null;

    let myPeer;
    try {
      myPeer = new Peer(PINCHI_PEER_ID, PEER_CONFIG);
    } catch (e) {
      console.warn('Pinchi: Error al instanciar Peer:', e);
      recordP2PLog(`Fallo al instanciar Peer: ${e.message || e}`);
      updateLiveUI('error', false, e.message || 'error-instancia');
      schedulePinchiRestart();
      return;
    }
    peer = myPeer;

    // Ignorar eventos de peers antiguos o destruidos a propósito
    const isStale = () => myPeer !== peer || myPeer._intentionalDestroy;

    myPeer.on('open', (id) => {
      if (isStale()) return;
      pinchiRetryCount = 0;
      lastPinchiError = '';
      recordP2PLog(`Pinchi registrado OK (ID: ${id})`);
      console.log('Pinchi lista para recibir a Chimpi. ID:', id);
      updateLiveUI('waiting', false);
    });

    myPeer.on('connection', (conn) => {
      if (isStale()) {
        try { conn.close(); } catch (e) {}
        return;
      }
      conn.serialization = 'json';
      recordP2PLog('Conexión entrante de Chimpi detectada');
      console.log('Pinchi: Conexión entrante de Chimpi detectada...');
      setupConnectionDataHandlers(conn);

      const attachIceMonitor = () => {
        const pc = conn.peerConnection;
        if (pc && !conn._iceMonitored) {
          conn._iceMonitored = true;
          pc.addEventListener('icecandidate', (e) => {
            if (e.candidate) {
              console.log(`[WebRTC ICE Pinchi Cand]: tipo=${e.candidate.type} | proto=${e.candidate.protocol} | ip=${e.candidate.address || e.candidate.ip}`);
            }
          });
          pc.addEventListener('icecandidateerror', (e) => {
            console.warn(`[WebRTC ICE Pinchi Err]: code=${e.errorCode} url=${e.url} text=${e.errorText}`);
          });
          pc.addEventListener('iceconnectionstatechange', () => {
            console.log(`[WebRTC ICE Pinchi]: ${pc.iceConnectionState}`);
            recordP2PLog(`Estado ICE Pinchi: ${pc.iceConnectionState}`);
          });
        }
      };
      attachIceMonitor();
      setTimeout(attachIceMonitor, 50);
      setTimeout(attachIceMonitor, 250);

      const markReady = () => {
        recordP2PLog('¡Canal P2P abierto con Chimpi!');
        console.log('Pinchi: ¡Canal P2P abierto y listo con Chimpi!');
        if (activeConn && activeConn !== conn) {
          try { activeConn.close(); } catch (e) {}
        }
        activeConn = conn;
        window._liveConnection = conn;
        updateLiveUI('connected', true);
      };

      if (conn.open) {
        markReady();
      } else {
        conn.on('open', markReady);
      }

      // Verificación defensiva para iOS Safari (si dataChannel.readyState pasa a open sin disparar evento)
      const pinchiCheckInterval = setInterval(() => {
        if (activeConn === conn && conn.open) {
          clearInterval(pinchiCheckInterval);
          return;
        }
        if (conn.open || (conn.dataChannel && conn.dataChannel.readyState === 'open')) {
          clearInterval(pinchiCheckInterval);
          markReady();
        }
      }, 200);
      setTimeout(() => clearInterval(pinchiCheckInterval), 15000);

      conn.on('close', () => {
        recordP2PLog('Conexión con Chimpi cerrada');
        console.log('Pinchi: Conexión con Chimpi cerrada.');
        if (activeConn === conn) {
          activeConn = null;
          window._liveConnection = null;
          updateLiveUI('waiting', false);
        }
      });

      conn.on('error', (err) => {
        recordP2PLog(`Error en canal de conexión: ${err.type || err}`);
        console.warn('Pinchi: Error en conexión:', err);
      });
    });

    myPeer.on('error', (err) => {
      if (isStale()) return;
      const errType = err ? (err.type || err.message || String(err)) : 'desconocido';
      recordP2PLog(`Error Pinchi: ${errType}`);
      console.warn('Pinchi Peer error:', err.type, err);
      // Solo reiniciar el peer completo ante errores de servidor/red.
      // Errores sueltos de una conexión WebRTC (p. ej. 'webrtc') no deben tumbar el registro.
      if (PINCHI_RESTART_ERRORS.includes(err.type)) {
        updateLiveUI('error', false, errType);
        schedulePinchiRestart();
      }
    });

    myPeer.on('disconnected', () => {
      if (isStale()) return;
      recordP2PLog('Pinchi desconectado del servidor de señalización');
      console.log('Pinchi Peer desconectado del servidor de señalización. Reconectando...');
      updateLiveUI('error', false, 'disconnected');
      // reconnect() conserva la misma ID; si falla, el handler de error programará un reinicio completo
      try { myPeer.reconnect(); } catch (e) { schedulePinchiRestart(); }
    });
  }

  // --- MODO CHIMPI (CONECTA A PINCHI) ---
  let pendingConn = null;
  let isConnecting = false;
  let chimpiReconnectTimeout = null;

  function setupChimpiMode() {
    updateLiveUI('waiting', false);
    adaptUIToChimpi();

    if (pendingConn && !pendingConn.open) {
      try { pendingConn.close(); } catch (e) {}
      pendingConn = null;
    }
    isConnecting = false;

    safeDestroyPeer(peer);
    peer = null;

    let myPeer;
    try {
      myPeer = new Peer(PEER_CONFIG);
    } catch (e) {
      console.warn('Chimpi: Error al instanciar Peer:', e);
      clearTimeout(chimpiReconnectTimeout);
      chimpiReconnectTimeout = setTimeout(setupChimpiMode, 3000);
      return;
    }
    peer = myPeer;

    const isStale = () => myPeer !== peer || myPeer._intentionalDestroy;

    myPeer.on('open', (id) => {
      if (isStale()) return;
      console.log('Chimpi Peer abierto. ID propia:', id);
      connectToPinchi();
    });

    myPeer.on('error', (err) => {
      if (isStale()) return;
      console.warn('Chimpi Peer error:', err.type, err);
      isConnecting = false;
      if (err.type === 'peer-unavailable') {
        // Pinchi aún no está registrada: el intervalo volverá a intentarlo
        updateLiveUI('waiting', false);
      } else if (err.type === 'unavailable-id' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'socket-closed') {
        clearTimeout(chimpiReconnectTimeout);
        chimpiReconnectTimeout = setTimeout(setupChimpiMode, 3000);
      }
    });

    myPeer.on('disconnected', () => {
      if (isStale()) return;
      try { myPeer.reconnect(); } catch (e) {}
    });

    function connectToPinchi() {
      if (activeConn && activeConn.open) return;
      if (isConnecting) return;
      if (!peer || peer.destroyed) {
        setupChimpiMode();
        return;
      }
      if (peer.disconnected) {
        try { peer.reconnect(); } catch (e) {}
        return;
      }
      if (!peer.open) return;

      // Descartar conexión pendiente anterior si no llegó a abrirse
      if (pendingConn && !pendingConn.open) {
        try { pendingConn.close(); } catch (e) {}
        pendingConn = null;
      }

      isConnecting = true;
      const connectTimeout = setTimeout(() => {
        isConnecting = false;
        if (pendingConn && !pendingConn.open) {
          console.log('Chimpi: Timeout de negociación WebRTC/TURN (15s). Preparando nuevo intento...');
          try { pendingConn.close(); } catch (e) {}
          pendingConn = null;
        }
      }, 15000);

      console.log('Chimpi intentando conectar a Pinchi (vía STUN/TURN ExpressTURN)...');
      try {
        const conn = peer.connect(PINCHI_PEER_ID, {
          reliable: true,
          serialization: 'json'
        });
        pendingConn = conn;

        // Monitorización de estado ICE en Chimpi para diagnóstico
        const attachIceMonitor = () => {
          const pc = conn.peerConnection;
          if (pc && !conn._iceMonitored) {
            conn._iceMonitored = true;
            pc.addEventListener('icecandidate', (e) => {
              if (e.candidate) {
                console.log(`[WebRTC ICE Chimpi Cand]: tipo=${e.candidate.type} | proto=${e.candidate.protocol} | ip=${e.candidate.address || e.candidate.ip}`);
              }
            });
            pc.addEventListener('icecandidateerror', (e) => {
              console.warn(`[WebRTC ICE Chimpi Err]: code=${e.errorCode} url=${e.url} text=${e.errorText}`);
            });
            pc.addEventListener('iceconnectionstatechange', () => {
              console.log(`[WebRTC ICE Chimpi]: ${pc.iceConnectionState}`);
              if (pc.iceConnectionState === 'failed') {
                console.warn('ICE falló en Chimpi. Reiniciando intento...');
                clearTimeout(connectTimeout);
                isConnecting = false;
                if (pendingConn === conn) pendingConn = null;
                try { conn.close(); } catch (e) {}
              }
            });
          }
        };
        attachIceMonitor();
        setTimeout(attachIceMonitor, 50);
        setTimeout(attachIceMonitor, 250);

        setupConnectionDataHandlers(conn);

        const markChimpiReady = () => {
          clearTimeout(connectTimeout);
          isConnecting = false;
          pendingConn = null;
          console.log('¡Chimpi conectado con éxito a Pinchi!');
          activeConn = conn;
          window._liveConnection = conn;
          updateLiveUI('connected', true);
        };

        if (conn.open) {
          markChimpiReady();
        } else {
          conn.on('open', markChimpiReady);
        }

        // Verificación defensiva para iOS Safari (si dataChannel.readyState pasa a open sin evento)
        const chimpiCheckInterval = setInterval(() => {
          if (activeConn === conn && conn.open) {
            clearInterval(chimpiCheckInterval);
            return;
          }
          if (conn.open || (conn.dataChannel && conn.dataChannel.readyState === 'open')) {
            clearInterval(chimpiCheckInterval);
            markChimpiReady();
          }
        }, 200);
        setTimeout(() => clearInterval(chimpiCheckInterval), 15000);

        conn.on('close', () => {
          clearTimeout(connectTimeout);
          isConnecting = false;
          if (pendingConn === conn) pendingConn = null;
          console.log('Conexión con Pinchi cerrada.');
          if (activeConn === conn) {
            activeConn = null;
            window._liveConnection = null;
            updateLiveUI('disconnected', false);
          }
        });

        conn.on('error', (err) => {
          clearTimeout(connectTimeout);
          isConnecting = false;
          if (pendingConn === conn) pendingConn = null;
          console.warn('Error en conexión con Pinchi:', err);
        });
      } catch (e) {
        clearTimeout(connectTimeout);
        isConnecting = false;
        pendingConn = null;
        console.warn('Excepción al conectar con Pinchi:', e);
      }
    }

    if (connectInterval) clearInterval(connectInterval);
    connectInterval = setInterval(() => {
      if (!activeConn || !activeConn.open) {
        connectToPinchi();
      }
    }, 6000);
  }

  function adaptUIToChimpi() {
    document.title = 'MSN Messenger - [MODO CHIMPI EN VIVO 🐷]';

    const mobileName = document.querySelector('.mobile-contact-name');
    if (mobileName) {
      mobileName.innerHTML = lastWasConnected
        ? `Pinchi 🐧 <span class="status-badge online">En línea</span>`
        : `Pinchi 🐧 <span class="status-badge offline">No está en línea</span>`;
    }
    const mobileStatus = document.querySelector('.mobile-contact-status');
    if (mobileStatus) {
      mobileStatus.textContent = `💖 Cumpleañera favorita`;
    }
    const chimpiAvatarHeader = document.querySelector('.mobile-avatar-chimpi');
    if (chimpiAvatarHeader) {
      chimpiAvatarHeader.style.backgroundImage = `url('./resources/pinchi_1.png')`;
    }
    const pinchiAvatarInput = document.querySelector('.mobile-avatar-pinchi');
    if (pinchiAvatarInput) {
      pinchiAvatarInput.style.backgroundImage = `url('./resources/chimpi_1.png')`;
    }
  }

  // Manejo de datos WebRTC
  function setupConnectionDataHandlers(conn) {
    let lastDataReceived = Date.now();

    // Heartbeat periódico bidireccional (ping/pong) para mantener vivo el canal y detectar zombis
    if (heartbeatInterval) clearInterval(heartbeatInterval);
    heartbeatInterval = setInterval(() => {
      if (conn && conn.open) {
        try { conn.send({ type: 'ping' }); } catch (e) {}

        // Si pasan más de 18 segundos sin recibir ningún dato ni pong del rival, cerrar canal zombi
        if (Date.now() - lastDataReceived > 18000) {
          console.warn('P2P Heartbeat timeout (>18s sin respuesta). Cerrando canal zombi...');
          try { conn.close(); } catch (e) {}
        }
      }
    }, 5000);

    // Monitoreo de estado ICE de WebRTC si está disponible
    if (conn.peerConnection) {
      try {
        let iceDisconnectGraceTimer = null;
        conn.peerConnection.addEventListener('iceconnectionstatechange', () => {
          const state = conn.peerConnection ? conn.peerConnection.iceConnectionState : null;
          if (state === 'disconnected') {
            console.log('ICE WebRTC disconnected temporalmente. Esperando 10s por si se estabiliza...');
            clearTimeout(iceDisconnectGraceTimer);
            iceDisconnectGraceTimer = setTimeout(() => {
              if (conn.peerConnection && conn.peerConnection.iceConnectionState === 'disconnected') {
                console.warn('ICE sigue disconnected tras 10s. Cerrando conexión...');
                try { conn.close(); } catch (e) {}
              }
            }, 10000);
          } else if (state === 'connected' || state === 'completed') {
            clearTimeout(iceDisconnectGraceTimer);
          } else if (state === 'failed') {
            clearTimeout(iceDisconnectGraceTimer);
            console.warn('ICE WebRTC failed. Cerrando conexión para reintento...');
            try { conn.close(); } catch (e) {}
          }
        });
      } catch (e) {}
    }

    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      lastDataReceived = Date.now();

      switch (data.type) {
        case 'ping':
          try { conn.send({ type: 'pong' }); } catch (e) {}
          break;

        case 'pong':
          // Canal confirmado como activo
          break;

        case 'chat':
          handleIncomingChatMessage(data);
          break;

        case 'chat_reaction':
          if (typeof window.applyMessageReaction === 'function') {
            window.applyMessageReaction(data.msgId, data.emoji, !!data.active, data.by, true);
          }
          break;

        case 'subnick_update':
          if (typeof window.applyRemoteSubnick === 'function') {
            window.applyRemoteSubnick(data.subnick);
          }
          break;

        case 'buzz':
          handleIncomingBuzz(data);
          break;

        case 'typing':
          handleIncomingTyping(data);
          break;

        case 'video_overlay':
          handleIncomingVideo(data);
          break;

        case 'ttt_move':
          handleIncomingTicTacToeMove(data);
          break;

        case 'memory_init':
          if (typeof window._handleRemoteMemoryInit === 'function') {
            window._handleRemoteMemoryInit(data);
          }
          break;

        case 'memory_flip':
          if (typeof window._handleRemoteMemoryFlip === 'function') {
            window._handleRemoteMemoryFlip(data.index);
          }
          break;

        case 'game_invite':
          handleIncomingGameInvite(data);
          break;

        case 'game_invite_response':
          handleIncomingGameInviteResponse(data);
          break;

        case 'game_abandon':
          handleIncomingGameAbandon(data);
          break;

        case 'tournament_invite':
          handleIncomingTournamentInvite(data);
          break;
        case 'tournament_invite_response':
          handleIncomingTournamentInviteResponse(data);
          break;
        case 'tournament_start_round':
          if (typeof window._handleRemoteTournamentStartRound === 'function') window._handleRemoteTournamentStartRound(data);
          break;
        case 'tournament_sync':
          if (typeof window._handleRemoteTournamentSync === 'function') window._handleRemoteTournamentSync(data);
          break;
        case 'tournament_round_result':
          if (typeof window._handleRemoteTournamentRoundResult === 'function') window._handleRemoteTournamentRoundResult(data);
          break;
        case 'tournament_show_bracket':
          if (typeof window._handleRemoteTournamentShowBracket === 'function') window._handleRemoteTournamentShowBracket(data);
          break;
        case 'tournament_abandon':
          if (typeof window._handleRemoteTournamentAbandon === 'function') window._handleRemoteTournamentAbandon(data);
          break;
        case 'tournament_chat_announce':
          if (data && data.text && typeof addMessage === 'function') {
            addMessage(data.text, 'aviso', null, null, null, true);
          }
          break;

        case 'bs_ready':
          if (typeof window._handleRemoteBattleshipReady === 'function') {
            window._handleRemoteBattleshipReady(data);
          }
          break;

        case 'bs_start_turn':
          if (typeof window._handleRemoteBattleshipStartTurn === 'function') {
            window._handleRemoteBattleshipStartTurn(data);
          }
          break;

        case 'bs_shot':
          if (typeof window._handleRemoteBattleshipShot === 'function') {
            window._handleRemoteBattleshipShot(data);
          }
          break;

        case 'bs_shot_result':
          if (typeof window._handleRemoteBattleshipShotResult === 'function') {
            window._handleRemoteBattleshipShotResult(data);
          }
          break;

        case 'mf_init':
          if (typeof window._handleRemoteMinesFlagsInit === 'function') {
            window._handleRemoteMinesFlagsInit(data);
          }
          break;
        case 'mf_move':
          if (typeof window._handleRemoteMinesFlagsMove === 'function') {
            window._handleRemoteMinesFlagsMove(data);
          }
          break;

        case 'mr_init':
          if (typeof window._handleRemoteMinesRaceInit === 'function') {
            window._handleRemoteMinesRaceInit(data);
          }
          break;
        case 'mr_progress':
          if (typeof window._handleRemoteMinesRaceProgress === 'function') {
            window._handleRemoteMinesRaceProgress(data);
          }
          break;
        case 'mr_fog':
          if (typeof window._handleRemoteMinesRaceFog === 'function') {
            window._handleRemoteMinesRaceFog(data);
          }
          break;
        case 'mr_win':
          if (typeof window._handleRemoteMinesRaceWin === 'function') {
            window._handleRemoteMinesRaceWin(data);
          }
          break;
        case 'gh_start':
          if (typeof window._handleRemoteGuitarHeroStart === 'function') {
            window._handleRemoteGuitarHeroStart(data);
          } else {
            window._pendingGuitarHeroStart = data;
          }
          break;
        case 'gh_score':
          if (typeof window._handleRemoteGuitarHeroScore === 'function') {
            window._handleRemoteGuitarHeroScore(data);
          }
          break;
        case 'gh_finish':
          if (typeof window._handleRemoteGuitarHeroFinish === 'function') {
            window._handleRemoteGuitarHeroFinish(data);
          }
          break;
        case 'tetris_state':
          if (typeof window._handleRemoteTetrisState === 'function') {
            window._handleRemoteTetrisState(data);
          }
          break;
        case 'tetris_garbage':
          if (typeof window._handleRemoteTetrisGarbage === 'function') {
            window._handleRemoteTetrisGarbage(data);
          }
          break;
        case 'tetris_finish':
          if (typeof window._handleRemoteTetrisFinish === 'function') {
            window._handleRemoteTetrisFinish(data);
          }
          break;
        case 'tetris_rematch':
          if (typeof window._handleRemoteTetrisRematch === 'function') {
            window._handleRemoteTetrisRematch(data);
          }
          break;
        case 'tetris_attack':
          if (typeof window._handleRemoteTetrisAttack === 'function') {
            window._handleRemoteTetrisAttack(data);
          }
          break;
        case 'stack_state':
          if (typeof window._handleRemoteStackState === 'function') {
            window._handleRemoteStackState(data);
          }
          break;
        case 'stack_finish':
          if (typeof window._handleRemoteStackFinish === 'function') {
            window._handleRemoteStackFinish(data);
          }
          break;
        case 'stack_rematch':
          if (typeof window._handleRemoteStackRematch === 'function') {
            window._handleRemoteStackRematch(data);
          }
          break;

        // --- EXPANSIONES MULTIJUGADOR MSN ---
        case 'C4_DROP':
          if (typeof window._handleRemoteConnect4Drop === 'function') window._handleRemoteConnect4Drop(data);
          break;
        case 'C4_RESTART':
          if (typeof window._handleRemoteConnect4Restart === 'function') window._handleRemoteConnect4Restart();
          break;

        case 'BUZZ_PREPARE':
          if (typeof window._handleRemoteBuzzPrepare === 'function') window._handleRemoteBuzzPrepare(data);
          break;
        case 'BUZZ_HIT':
          if (typeof window._handleRemoteBuzzHit === 'function') window._handleRemoteBuzzHit(data);
          break;
        case 'BUZZ_FOUL':
          if (typeof window._handleRemoteBuzzFoul === 'function') window._handleRemoteBuzzFoul(data);
          break;

        case 'WB_DRAW':
          if (typeof window._handleRemoteWhiteboardDraw === 'function') window._handleRemoteWhiteboardDraw(data);
          break;
        case 'WB_CLEAR':
          if (typeof window._handleRemoteWhiteboardClear === 'function') window._handleRemoteWhiteboardClear();
          break;
        case 'WB_GUESS':
          if (typeof window._handleRemoteWhiteboardGuess === 'function') window._handleRemoteWhiteboardGuess(data);
          break;
        case 'WB_GUESS_CORRECT':
          if (typeof window._handleRemoteWhiteboardCorrect === 'function') window._handleRemoteWhiteboardCorrect(data);
          break;
        case 'WB_ROUND':
          if (typeof window._handleRemoteWhiteboardRound === 'function') window._handleRemoteWhiteboardRound(data);
          break;

        case 'SNOW_ACTION':
          if (typeof window._handleRemoteSnowAction === 'function') window._handleRemoteSnowAction(data);
          break;

        case 'TUG_PULSE':
          if (typeof window._handleRemoteTugPulse === 'function') window._handleRemoteTugPulse(data);
          break;

        case 'SYNC_VOTE':
          if (typeof window._handleRemoteSyncVote === 'function') window._handleRemoteSyncVote(data);
          break;

        case 'REBUS_SEND':
          if (typeof window._handleRemoteRebusSend === 'function') window._handleRemoteRebusSend(data);
          break;

        case 'HOCKEY_PADDLE':
          if (typeof window._handleRemoteHockeyPaddle === 'function') window._handleRemoteHockeyPaddle(data);
          break;
        case 'HOCKEY_STATE':
          if (typeof window._handleRemoteHockeyState === 'function') window._handleRemoteHockeyState(data);
          break;

        case 'WHEEL_SPIN':
          if (typeof window._handleRemoteWheelSpin === 'function') window._handleRemoteWheelSpin(data);
          break;

        case 'PZ_PROGRESS':
          if (typeof window._handleRemotePuzzleProgress === 'function') window._handleRemotePuzzleProgress(data);
          break;
        case 'PZ_ROUND_CLEAR':
          if (typeof window._handleRemotePuzzleRoundClear === 'function') window._handleRemotePuzzleRoundClear(data);
          break;
        case 'PZ_MATCH_WON':
          if (typeof window._handleRemotePuzzleMatchWon === 'function') window._handleRemotePuzzleMatchWon(data);
          break;
        case 'PZ_REMATCH':
          if (typeof window._handleRemotePuzzleRematch === 'function') window._handleRemotePuzzleRematch(data);
          break;

        case 'WORMS_MOVE':
          if (typeof window._handleRemoteWormsMove === 'function') window._handleRemoteWormsMove(data);
          break;
        case 'WORMS_SHOT':
          if (typeof window._handleRemoteWormsShot === 'function') window._handleRemoteWormsShot(data);
          break;
        case 'WORMS_RESTART':
          if (typeof window._handleRemoteWormsRestart === 'function') window._handleRemoteWormsRestart();
          break;

        case 'PARTY_NET':
          if (typeof window._handleRemotePartyNet === 'function') window._handleRemotePartyNet(data);
          break;

        case 'open_game':
          if (data.game === 'tictactoe' && typeof openTicTacToeGame === 'function') openTicTacToeGame();
          else if (data.game === 'memory' && typeof openMemoryGame === 'function') openMemoryGame(data.deckItemIds, data.startingTurn, true);
          else if (data.game === 'battleship' && typeof openBattleshipGame === 'function') openBattleshipGame();
          else if (data.game === 'connect4' && typeof openConnect4Game === 'function') openConnect4Game();
          else if (data.game === 'buzzduel' && typeof openBuzzDuelGame === 'function') openBuzzDuelGame();
          else if (data.game === 'whiteboard' && typeof openWhiteboardGame === 'function') openWhiteboardGame();
          else if (data.game === 'snowbattle' && typeof openSnowBattleGame === 'function') openSnowBattleGame();
          else if (data.game === 'tugofwar' && typeof openTugOfWarGame === 'function') openTugOfWarGame();
          else if (data.game === 'synctest' && typeof openSyncTestGame === 'function') openSyncTestGame();
          else if (data.game === 'rebus' && typeof openRebusGame === 'function') openRebusGame();
          else if (data.game === 'airhockey' && typeof openAirHockeyGame === 'function') openAirHockeyGame();
          else if (data.game === 'sharedwheel' && typeof openSharedWheelGame === 'function') openSharedWheelGame();
          else if (data.game === 'minesflags' && typeof openMinesFlagsGame === 'function') openMinesFlagsGame();
          else if (data.game === 'minesrace' && typeof openMinesRaceGame === 'function') openMinesRaceGame();
          else if (data.game === 'guitarhero' && typeof openGuitarHeroGame === 'function') openGuitarHeroGame();
          else if (data.game === 'tetris' && typeof openTetrisGame === 'function') openTetrisGame();
          else if (data.game === 'stacktower' && typeof openStackTowerGame === 'function') openStackTowerGame();
          else if (data.game === 'tournament' && typeof openTournamentGame === 'function') openTournamentGame();
          else if (data.game === 'worms' && typeof openWormsGame === 'function') openWormsGame();
          else if (data.game === 'puzzle' && typeof openPuzzleGame === 'function') openPuzzleGame(data.raceConfig || null, !!data.raceConfig);
          else if (typeof openGamesHub === 'function') openGamesHub();
          break;

        case 'set_bot':
          window._botSilenced = !!data.silenced;
          break;
      }
    });

    conn.on('close', () => {
      console.log('Data connection cerrada.');
      if (window._activeLiveGame) {
        const game = window._activeLiveGame;
        window._activeLiveGame = null;
        if (typeof closeGameModal === 'function') closeGameModal(true);
        const chat = document.getElementById('chat');
        if (chat) {
          const container = document.createElement('div');
          container.className = 'message-container aviso';
          container.innerHTML = `
            <div class="message aviso" style="color:#c0392b;font-weight:bold;font-size:12px;padding:5px 9px;max-width:85%;">
              🚪 Conexión perdida durante la partida de <b>${game}</b>. Partida finalizada.
            </div>
          `;
          chat.appendChild(container);
          chat.scrollTop = chat.scrollHeight;
        }
      }
      if (activeConn === conn) {
        updateLiveUI('closed', false);
        activeConn = null;
        window._liveConnection = null;
      }
      if (heartbeatInterval) clearInterval(heartbeatInterval);
    });
  }

  // Retransmitir mensaje a la otra persona cuando el usuario local envía algo
  window.broadcastLiveMessage = function (text, sender, msgId) {
    if (!activeConn || !activeConn.open) {
      console.log('Mensaje no transmitido: conexión P2P no abierta actualmente.');
      if (isChimpiMode) {
        const chat = document.getElementById('chat');
        if (chat) {
          const warn = document.createElement('div');
          warn.className = 'message-container aviso';
          warn.innerHTML = `<div class="message aviso" style="color:#d35400;font-size:11px;">⚠️ Esperando conexión: Pinchi debe tener abierta la web en su móvil para recibirlo.</div>`;
          chat.appendChild(warn);
          chat.scrollTop = chat.scrollHeight;
        }
      }
      return;
    }
    try {
      activeConn.send({
        type: 'chat',
        text: text,
        sender: sender,
        msgId: msgId || null
      });
      activeConn.send({
        type: 'typing',
        isTyping: false
      });
    } catch (e) {
      console.warn('Error al transmitir mensaje P2P:', e);
    }
  };

  window.sendLiveReaction = function (msgId, emoji, active, by) {
    if (activeConn && activeConn.open) {
      try {
        activeConn.send({
          type: 'chat_reaction',
          msgId: msgId,
          emoji: emoji,
          active: !!active,
          by: by
        });
      } catch (e) {}
    }
  };

  window.sendLiveSubnick = function (subnick) {
    if (activeConn && activeConn.open) {
      try {
        activeConn.send({
          type: 'subnick_update',
          subnick: subnick
        });
      } catch (e) {}
    }
  };

  function handleIncomingChatMessage(data) {
    if (typeof addMessage === 'function') {
      const sender = data.sender || 'chimpy';
      // Pasamos isRemote = true para que no rebote de vuelta
      addMessage(data.text, sender, null, null, null, true, data.msgId || null);
    }
    const sound = document.getElementById('soundNotification');
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }
  }

  let lastBuzzSent = 0;
  window.sendLiveBuzz = function () {
    const now = Date.now();
    if (now - lastBuzzSent < 1500) return;
    lastBuzzSent = now;
    if (activeConn && activeConn.open) {
      activeConn.send({ type: 'buzz', time: now });
    }
  };

  let lastBuzzReceived = 0;
  function handleIncomingBuzz(data) {
    const now = Date.now();
    if (now - lastBuzzReceived < 1500) return;
    lastBuzzReceived = now;

    if (typeof window.agitarPantalla === 'function') {
      window.agitarPantalla();
    }
    const container = document.createElement('div');
    container.className = 'message-container aviso';
    const msg = document.createElement('div');
    msg.className = 'message aviso';
    msg.textContent = '¡Has recibido un zumbido! 🔊';
    container.appendChild(msg);
    const chat = document.getElementById('chat');
    if (chat) {
      chat.appendChild(container);
      chat.scrollTop = chat.scrollHeight;
    }
  }

  function handleIncomingTyping(data) {
    if (typeof showTyping === 'function' && typeof hideTyping === 'function') {
      if (data.isTyping) {
        showTyping();
      } else {
        hideTyping();
      }
    }
  }

  function handleIncomingVideo(data) {
    if (typeof addVideo === 'function' && data.src) {
      addVideo(data.src, data.duration || 10);
    }
  }

  function handleIncomingTicTacToeMove(data) {
    if (typeof window._handleRemoteTicTacToe === 'function') {
      window._handleRemoteTicTacToe(data.index);
    }
  }

  // Funciones para sincronizar el Reto de Memoria en vivo
  window.sendLiveMemoryInit = function (deckItemIds, startingTurn) {
    if (!activeConn || !activeConn.open) return;
    activeConn.send({
      type: 'memory_init',
      deckItemIds: deckItemIds,
      startingTurn: startingTurn || '🐧'
    });
  };

  window.sendLiveMemoryFlip = function (cardIndex) {
    if (!activeConn || !activeConn.open) return;
    activeConn.send({
      type: 'memory_flip',
      index: cardIndex
    });
  };

  // ---------------------------------------------------------------------------
  // SISTEMA DE INVITACIONES A JUEGOS EN MODO LIVE (ESTILO MSN MESSENGER RETRO)
  // ---------------------------------------------------------------------------
  window.sendLiveGameInvite = function (gameId, extraOptions) {
    if (!activeConn || !activeConn.open) {
      if (gameId === 'party3d' && typeof openParty3DLauncher === 'function') openParty3DLauncher(true);
      else if (gameId === 'tictactoe' && typeof openTicTacToeGame === 'function') openTicTacToeGame();
      else if (gameId === 'memory' && typeof openMemoryGame === 'function') openMemoryGame();
      else if (gameId === 'battleship' && typeof openBattleshipGame === 'function') openBattleshipGame();
      else if (gameId === 'minesflags' && typeof openMinesFlagsGame === 'function') openMinesFlagsGame();
      else if (gameId === 'minesrace' && typeof openMinesRaceGame === 'function') openMinesRaceGame();
      else if (gameId === 'guitarhero' && typeof openGuitarHeroGame === 'function') openGuitarHeroGame();
      else if (gameId === 'tetris' && typeof openTetrisGame === 'function') openTetrisGame();
      else if (gameId === 'stacktower' && typeof openStackTowerGame === 'function') openStackTowerGame();
      else if (gameId === 'puzzle' && typeof openPuzzleGame === 'function') openPuzzleGame();
      return;
    }

    const chosenGridSize = (extraOptions && extraOptions.gridSize) ? extraOptions.gridSize : 3;
    const chosenPartyTurns = (extraOptions && extraOptions.partyTurns) ? extraOptions.partyTurns : 5;

    const gameMap = {
      party3d: { title: `Chimpi & Pinchi Party 3D (${chosenPartyTurns} Turnos)`, icon: '👑🎲' },
      tictactoe: { title: 'Tres en Raya MSN', icon: '❌⭕' },
      memory: { title: 'Reto de Memoria', icon: '🧠' },
      battleship: { title: 'Hundir la Flota', icon: '🚢' },
      connect4: { title: 'Conecta 4 MSN', icon: '🔴🔵' },
      buzzduel: { title: 'Duelo de Zumbidos', icon: '⚡' },
      whiteboard: { title: 'Pizarra MSN', icon: '🎨' },
      snowbattle: { title: 'Guerra de Nieve', icon: '❄️' },
      tugofwar: { title: 'Zampabollos MSN', icon: '🎂' },
      synctest: { title: 'Desafío Telepático', icon: '🔮' },
      rebus: { title: 'Jeroglífico MSN', icon: '😎' },
      airhockey: { title: 'Air Hockey MSN', icon: '🏒' },
      sharedwheel: { title: 'Ruleta de Pareja', icon: '🎡' },
      minesflags: { title: 'Buscaminas: Caza de Minas', icon: '💣' },
      minesrace: { title: 'Buscaminas Turbo 1v1', icon: '⚡' },
      guitarhero: { title: 'Guitar Hero MSN 1v1', icon: '🎸' },
      tetris: { title: 'Tetris MSN 1v1', icon: '🧱' },
      stacktower: { title: 'Stack Tower MSN 1v1', icon: '🏗️' },
      puzzle: { title: `Carrera de Puzzles ${chosenGridSize}×${chosenGridSize} (3 Rondas)`, icon: '🧩🏁' }
    };
    const g = gameMap[gameId] || { title: 'Juego MSN', icon: '🎮' };
    const inviteId = 'inv_' + Date.now();
    const myName = isChimpiMode ? 'Chimpi' : 'Pinchi';
    const mySymbol = isChimpiMode ? '🐷' : '🐧';
    const opponentName = isChimpiMode ? 'Pinchi' : 'Chimpi';

    let deckItemIds = null;
    if (gameId === 'memory' && typeof window.generateMemoryDeckIds === 'function') {
      deckItemIds = window.generateMemoryDeckIds();
    }
    window._lastInviteDeck = deckItemIds;

    let puzzleRaceConfig = null;
    if (gameId === 'puzzle' && typeof window.generatePuzzleRaceConfig === 'function') {
      puzzleRaceConfig = window.generatePuzzleRaceConfig(chosenGridSize);
    }
    window._lastPuzzleConfig = puzzleRaceConfig;

    let partyConfig = null;
    if (gameId === 'party3d') {
      const validStarTiles = [5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20];
      const randomStar = validStarTiles[Math.floor(Math.random() * validStarTiles.length)];
      partyConfig = {
        online: true,
        turns: chosenPartyTurns,
        starTile: randomStar
      };
    }
    window._lastPartyConfig = partyConfig;

    // 1. Enviar paquete WebRTC a la otra persona con la baraja o configuración idéntica
    try {
      activeConn.send({
        type: 'game_invite',
        inviteId: inviteId,
        gameId: gameId,
        gameTitle: g.title,
        gameIcon: g.icon,
        from: myName,
        fromSymbol: mySymbol,
        deckItemIds: deckItemIds,
        puzzleRaceConfig: puzzleRaceConfig,
        partyConfig: partyConfig
      });
    } catch (e) {
      console.warn('Error enviando invitación WebRTC:', e);
    }

    // 2. Notificar en el chat del remitente
    const chat = document.getElementById('chat');
    if (chat) {
      const container = document.createElement('div');
      container.className = 'message-container aviso';
      container.innerHTML = `
        <div class="message aviso" id="invite-box-${inviteId}" style="max-width:85%;font-size:12px;padding:4px 8px;">
          📨 Invitando a <b>${opponentName}</b> a <b>${g.icon} ${g.title}</b>... ⏳
        </div>
      `;
      chat.appendChild(container);
      chat.scrollTop = chat.scrollHeight;
    }

    if (typeof playRetroTone === 'function') playRetroTone(400, 'sine', 0.1);
  };

  function handleIncomingGameInvite(data) {
    const chat = document.getElementById('chat');
    if (!chat) return;

    if (data.gameId === 'memory' && Array.isArray(data.deckItemIds)) {
      window._incomingInviteDeck = data.deckItemIds;
    }
    if (data.gameId === 'puzzle' && data.puzzleRaceConfig) {
      window._incomingPuzzleConfig = data.puzzleRaceConfig;
    }
    if (data.gameId === 'party3d' && data.partyConfig) {
      window._incomingPartyConfig = data.partyConfig;
    }

    // Sonido clásico de notificación de MSN
    const sound = document.getElementById('soundNotification');
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }
    if (navigator.vibrate) try { navigator.vibrate([100, 60, 100]); } catch (e) {}

    const container = document.createElement('div');
    container.className = 'message-container aviso';
    container.innerHTML = `
      <div class="message msn-invite-bubble" id="incoming-invite-${data.inviteId}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="font-size:12px;color:#004a9f;">
            ${data.gameIcon} <b>${data.from}</b> te invita a <b>${data.gameTitle}</b>
          </div>
          <div style="display:flex;gap:6px;margin-left:auto;" id="invite-btns-${data.inviteId}">
            <button type="button" class="msn-invite-btn accept" onclick="window.respondToGameInvite('${data.inviteId}', '${data.gameId}', true)">
              ✅ Aceptar
            </button>
            <button type="button" class="msn-invite-btn decline" onclick="window.respondToGameInvite('${data.inviteId}', '${data.gameId}', false)">
              ❌ Rechazar
            </button>
          </div>
        </div>
      </div>
    `;
    chat.appendChild(container);
    chat.scrollTop = chat.scrollHeight;
  }

  window.respondToGameInvite = function (inviteId, gameId, accepted) {
    const btnsElem = document.getElementById(`invite-btns-${inviteId}`);
    const myName = isChimpiMode ? 'Chimpi' : 'Pinchi';

    if (btnsElem) {
      if (accepted) {
        btnsElem.innerHTML = `<span style="color:#28a745;font-weight:bold;font-size:11px;">✅ ¡Aceptado! Abriendo... 🚀</span>`;
      } else {
        btnsElem.innerHTML = `<span style="color:#777;font-style:italic;font-size:11px;">❌ Rechazado</span>`;
      }
    }

    if (activeConn && activeConn.open) {
      try {
        activeConn.send({
          type: 'game_invite_response',
          inviteId: inviteId,
          gameId: gameId,
          accepted: accepted,
          deckItemIds: window._incomingInviteDeck || null,
          puzzleRaceConfig: window._incomingPuzzleConfig || null,
          partyConfig: window._incomingPartyConfig || null,
          from: myName
        });
      } catch (e) {}
    }

    if (accepted) {
      window._pendingGuitarHeroStart = null;
      if (typeof playRetroTone === 'function') playRetroTone(550, 'triangle', 0.15);
      setTimeout(() => {
        if (gameId === 'party3d' && typeof openParty3DLauncher === 'function') openParty3DLauncher(window._incomingPartyConfig || { online: true, turns: 5, starTile: 8 });
        else if (gameId === 'tictactoe' && typeof openTicTacToeGame === 'function') openTicTacToeGame();
        else if (gameId === 'memory' && typeof openMemoryGame === 'function') openMemoryGame(window._incomingInviteDeck, '🐧', true);
        else if (gameId === 'battleship' && typeof openBattleshipGame === 'function') openBattleshipGame();
        else if (gameId === 'connect4' && typeof openConnect4Game === 'function') openConnect4Game();
        else if (gameId === 'buzzduel' && typeof openBuzzDuelGame === 'function') openBuzzDuelGame();
        else if (gameId === 'whiteboard' && typeof openWhiteboardGame === 'function') openWhiteboardGame();
        else if (gameId === 'snowbattle' && typeof openSnowBattleGame === 'function') openSnowBattleGame();
        else if (gameId === 'tugofwar' && typeof openTugOfWarGame === 'function') openTugOfWarGame();
        else if (gameId === 'synctest' && typeof openSyncTestGame === 'function') openSyncTestGame();
        else if (gameId === 'rebus' && typeof openRebusGame === 'function') openRebusGame();
        else if (gameId === 'airhockey' && typeof openAirHockeyGame === 'function') openAirHockeyGame();
        else if (gameId === 'sharedwheel' && typeof openSharedWheelGame === 'function') openSharedWheelGame();
        else if (gameId === 'minesflags' && typeof openMinesFlagsGame === 'function') openMinesFlagsGame();
        else if (gameId === 'minesrace' && typeof openMinesRaceGame === 'function') openMinesRaceGame();
        else if (gameId === 'guitarhero' && typeof openGuitarHeroGame === 'function') openGuitarHeroGame();
        else if (gameId === 'tetris' && typeof openTetrisGame === 'function') openTetrisGame();
        else if (gameId === 'stacktower' && typeof openStackTowerGame === 'function') openStackTowerGame();
        else if (gameId === 'puzzle' && typeof openPuzzleGame === 'function') openPuzzleGame(window._incomingPuzzleConfig || (typeof generatePuzzleRaceConfig === 'function' ? generatePuzzleRaceConfig() : null), true);
      }, 400);
    }
  };

  function handleIncomingGameInviteResponse(data) {
    const inviteBox = document.getElementById(`invite-box-${data.inviteId}`);
    if (data.accepted) {
      window._pendingGuitarHeroStart = null;
      if (inviteBox) {
        inviteBox.innerHTML = `
          <span style="color:#28a745;font-weight:bold;font-size:11px;">
            🎉 ¡<b>${data.from}</b> ha aceptado! ¡A jugar! 🚀
          </span>
        `;
      }
      if (typeof playRetroTone === 'function') playRetroTone(620, 'triangle', 0.2);
      if (navigator.vibrate) try { navigator.vibrate([80, 50, 80]); } catch (e) {}

      setTimeout(() => {
        if (data.gameId === 'party3d' && typeof openParty3DLauncher === 'function') openParty3DLauncher(data.partyConfig || window._lastPartyConfig || { online: true, turns: 5, starTile: 8 });
        else if (data.gameId === 'tictactoe' && typeof openTicTacToeGame === 'function') openTicTacToeGame();
        else if (data.gameId === 'memory' && typeof openMemoryGame === 'function') openMemoryGame(data.deckItemIds || window._lastInviteDeck, '🐧', false);
        else if (data.gameId === 'battleship' && typeof openBattleshipGame === 'function') openBattleshipGame();
        else if (data.gameId === 'connect4' && typeof openConnect4Game === 'function') openConnect4Game();
        else if (data.gameId === 'buzzduel' && typeof openBuzzDuelGame === 'function') openBuzzDuelGame();
        else if (data.gameId === 'whiteboard' && typeof openWhiteboardGame === 'function') openWhiteboardGame();
        else if (data.gameId === 'snowbattle' && typeof openSnowBattleGame === 'function') openSnowBattleGame();
        else if (data.gameId === 'tugofwar' && typeof openTugOfWarGame === 'function') openTugOfWarGame();
        else if (data.gameId === 'synctest' && typeof openSyncTestGame === 'function') openSyncTestGame();
        else if (data.gameId === 'rebus' && typeof openRebusGame === 'function') openRebusGame();
        else if (data.gameId === 'airhockey' && typeof openAirHockeyGame === 'function') openAirHockeyGame();
        else if (data.gameId === 'sharedwheel' && typeof openSharedWheelGame === 'function') openSharedWheelGame();
        else if (data.gameId === 'minesflags' && typeof openMinesFlagsGame === 'function') openMinesFlagsGame();
        else if (data.gameId === 'minesrace' && typeof openMinesRaceGame === 'function') openMinesRaceGame();
        else if (data.gameId === 'guitarhero' && typeof openGuitarHeroGame === 'function') openGuitarHeroGame();
        else if (data.gameId === 'tetris' && typeof openTetrisGame === 'function') openTetrisGame();
        else if (data.gameId === 'stacktower' && typeof openStackTowerGame === 'function') openStackTowerGame();
        else if (data.gameId === 'puzzle' && typeof openPuzzleGame === 'function') openPuzzleGame(data.puzzleRaceConfig || window._lastPuzzleConfig, true);
      }, 400);
    } else {
      if (inviteBox) {
        inviteBox.innerHTML = `
          <span style="color:#c0392b;font-style:italic;font-size:11px;">
            🥺 <b>${data.from}</b> no puede jugar ahora
          </span>
        `;
      }
      if (typeof playRetroTone === 'function') playRetroTone(220, 'sine', 0.15);
    }
  }

  // Notificar abandono voluntario de partida activa
  window.sendLiveGameAbandon = function (gameName) {
    const myName = isChimpiMode ? 'Chimpi' : 'Pinchi';
    const mySymbol = isChimpiMode ? '🐷' : '🐧';

    if (activeConn && activeConn.open) {
      try {
        activeConn.send({
          type: 'game_abandon',
          game: gameName,
          from: myName,
          fromSymbol: mySymbol
        });
      } catch (e) {}
    }

    const chat = document.getElementById('chat');
    if (chat) {
      const container = document.createElement('div');
      container.className = 'message-container aviso';
      container.innerHTML = `
        <div class="message aviso" style="color:#c0392b;font-size:12px;padding:4px 8px;max-width:85%;">
          🚪 Has abandonado la partida de <b>${gameName}</b>.
        </div>
      `;
      chat.appendChild(container);
      chat.scrollTop = chat.scrollHeight;
    }
  };

  // Procesar abandono del rival
  function handleIncomingGameAbandon(data) {
    if (typeof closeParty3DLauncher === 'function' && document.getElementById('party3dFullscreenOverlay')) {
      closeParty3DLauncher(true);
    }
    if (typeof window.clearTournamentState === 'function') {
      window.clearTournamentState();
    }
    if (typeof closeGameModal === 'function') {
      closeGameModal(true); // Cerrar juego sin reenviar abandono
    }
    window._activeLiveGame = null;

    if (typeof playRetroTone === 'function') playRetroTone(220, 'sine', 0.25);
    if (navigator.vibrate) try { navigator.vibrate([80, 50, 80]); } catch (e) {}

    const chat = document.getElementById('chat');
    if (chat) {
      const container = document.createElement('div');
      container.className = 'message-container aviso';
      container.innerHTML = `
        <div class="message aviso" style="color:#c0392b;font-weight:bold;font-size:12px;padding:5px 9px;max-width:85%;">
          🚪 <b>${data.from} ${data.fromSymbol}</b> ha abandonado la partida de <b>${data.game || 'juego'}</b>. Partida finalizada.
        </div>
      `;
      chat.appendChild(container);
      chat.scrollTop = chat.scrollHeight;
    }
  }

  // Interceptar escritura en tiempo real para indicador "Escribiendo..."
  const inputElem = document.getElementById('input');
  if (inputElem) {
    let typingTimeout = null;
    inputElem.addEventListener('input', () => {
      if (!activeConn || !activeConn.open) return;
      try {
        activeConn.send({ type: 'typing', isTyping: true });
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
          if (activeConn && activeConn.open) {
            activeConn.send({ type: 'typing', isTyping: false });
          }
        }, 1400);
      } catch (e) {}
    });
  }

  // Interceptar botones de vídeos
  const pigBtn = document.getElementById('pig');
  if (pigBtn) {
    pigBtn.addEventListener('click', () => {
      if (activeConn && activeConn.open) {
        try {
          activeConn.send({
            type: 'video_overlay',
            src: './resources/msn-pig-dance.mp4',
            duration: 10
          });
        } catch (e) {}
      }
    }, true);
  }

  const angryBtn = document.getElementById('angry');
  if (angryBtn) {
    angryBtn.addEventListener('click', () => {
      if (activeConn && activeConn.open) {
        try {
          activeConn.send({
            type: 'video_overlay',
            src: './resources/msn-guitarra.mp4',
            duration: 9
          });
        } catch (e) {}
      }
    }, true);
  }

  window.sendLiveTicTacToeMove = function (cellIndex) {
    if (activeConn && activeConn.open) {
      try {
        activeConn.send({
          type: 'ttt_move',
          index: cellIndex
        });
      } catch (e) {}
    }
  };

  window.sendLiveTournamentInvite = function (plan) {
    if (!activeConn || !activeConn.open || !plan) return;
    const inviteId = 'tinv_' + Date.now();
    const myName = isChimpiMode ? 'Chimpi' : 'Pinchi';
    const mySymbol = isChimpiMode ? '🐷' : '🐧';
    const opponentName = isChimpiMode ? 'Pinchi' : 'Chimpi';
    window._outgoingTournamentPlan = plan;

    try {
      activeConn.send({
        type: 'tournament_invite',
        inviteId: inviteId,
        from: myName,
        fromSymbol: mySymbol,
        plan: plan
      });
    } catch (e) {}

    const chat = document.getElementById('chat');
    if (chat) {
      const container = document.createElement('div');
      container.className = 'message-container aviso';
      container.innerHTML = `
        <div class="message aviso" id="invite-box-${inviteId}" style="max-width:85%;font-size:12px;padding:4px 8px;">
          🏆 Invitando a <b>${opponentName}</b> al <b>Torneo MSN (${plan.bestOf} partidas aleatorias)</b>... ⏳
        </div>
      `;
      chat.appendChild(container);
      chat.scrollTop = chat.scrollHeight;
    }
    if (typeof playRetroTone === 'function') playRetroTone(440, 'sine', 0.1);
  };

  function handleIncomingTournamentInvite(data) {
    const chat = document.getElementById('chat');
    if (!chat || !data || !data.plan) return;
    window._incomingTournamentPlan = data.plan;

    const sound = document.getElementById('soundNotification');
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {});
    }
    if (navigator.vibrate) try { navigator.vibrate([100, 60, 100]); } catch (e) {}

    const container = document.createElement('div');
    container.className = 'message-container aviso';
    container.innerHTML = `
      <div class="message msn-invite-bubble" id="incoming-invite-${data.inviteId}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="font-size:12px;color:#004a9f;">
            🏆 <b>${data.from}</b> te invita a un <b>Torneo MSN (Al mejor de ${data.plan.bestOf})</b>
          </div>
          <div style="display:flex;gap:6px;margin-left:auto;" id="invite-btns-${data.inviteId}">
            <button type="button" class="msn-invite-btn accept" onclick="window.respondToTournamentInvite('${data.inviteId}', true)">
              ✅ Aceptar
            </button>
            <button type="button" class="msn-invite-btn decline" onclick="window.respondToTournamentInvite('${data.inviteId}', false)">
              ❌ Rechazar
            </button>
          </div>
        </div>
      </div>
    `;
    chat.appendChild(container);
    chat.scrollTop = chat.scrollHeight;
  }

  window.respondToTournamentInvite = function (inviteId, accepted) {
    const btnsElem = document.getElementById(`invite-btns-${inviteId}`);
    const myName = isChimpiMode ? 'Chimpi' : 'Pinchi';

    if (btnsElem) {
      btnsElem.innerHTML = accepted
        ? `<span style="color:#28a745;font-weight:bold;font-size:11px;">✅ ¡Aceptado! Abriendo Torneo... 🏆</span>`
        : `<span style="color:#777;font-style:italic;font-size:11px;">❌ Rechazado</span>`;
    }

    if (activeConn && activeConn.open) {
      try {
        activeConn.send({
          type: 'tournament_invite_response',
          inviteId: inviteId,
          accepted: accepted,
          from: myName
        });
      } catch (e) {}
    }

    if (accepted && window._incomingTournamentPlan && typeof window.startTournamentFromInvite === 'function') {
      if (typeof playRetroTone === 'function') playRetroTone(550, 'triangle', 0.15);
      setTimeout(() => {
        window.startTournamentFromInvite(window._incomingTournamentPlan, false);
      }, 350);
    }
  };

  function handleIncomingTournamentInviteResponse(data) {
    const inviteBox = document.getElementById(`invite-box-${data.inviteId}`);
    if (data.accepted) {
      window._pendingGuitarHeroStart = null;
      if (inviteBox) {
        inviteBox.innerHTML = `<span style="color:#28a745;font-weight:bold;font-size:11px;">🏆 ¡<b>${data.from}</b> aceptó el Torneo! ¡A por la copa! 🚀</span>`;
      }
      if (typeof playRetroTone === 'function') playRetroTone(620, 'triangle', 0.2);
      if (window._outgoingTournamentPlan && typeof window.startTournamentFromInvite === 'function') {
        setTimeout(() => {
          window.startTournamentFromInvite(window._outgoingTournamentPlan, true);
        }, 350);
      }
    } else {
      window._outgoingTournamentPlan = null;
      if (typeof window.clearTournamentState === 'function') window.clearTournamentState();
      if (inviteBox) {
        inviteBox.innerHTML = `<span style="color:#c0392b;font-style:italic;font-size:11px;">🥺 <b>${data.from}</b> rechazó el torneo</span>`;
      }
    }
  }

  // Reconexión inteligente al cambiar de red (Wi-Fi <-> 4G/5G) o volver a primer plano
  let wakeupDebounce = null;

  function restartP2P(reason) {
    if (activeConn && activeConn.open) return; // Nunca interrumpir una sesión en directo activa
    console.log(`Reiniciando P2P (${reason})...`);
    clearTimeout(pinchiRetryTimeout);
    clearTimeout(chimpiReconnectTimeout);
    pinchiRetryCount = 0;
    safeDestroyPeer(peer);
    peer = null;
    initP2P();
  }

  function isPeerDown() {
    return !peer || peer.destroyed || peer.disconnected || !peer.open;
  }

  // Cambio real de red: la IP ha cambiado, el socket anterior puede ser un zombi → reinicio completo
  window.addEventListener('online', () => {
    clearTimeout(wakeupDebounce);
    wakeupDebounce = setTimeout(() => restartP2P('red online / cambio de red'), 1500);
  });

  // Vuelta a primer plano: solo reiniciar si el peer está realmente caído
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    clearTimeout(wakeupDebounce);
    wakeupDebounce = setTimeout(() => {
      if (isPeerDown()) restartP2P('vuelta a primer plano con peer caído');
    }, 1000);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initP2P);
  } else {
    initP2P();
  }
})();
