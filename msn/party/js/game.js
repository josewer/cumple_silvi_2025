// ============================================================================
// CHIMPI & PINCHI PARTY 3D DELUXE - BUCLE PRINCIPAL DEL JUEGO
// ============================================================================

(function () {
  var urlParams = new URLSearchParams(window.location.search);
  var startOnlineFromUrl = urlParams.get('online') === '1';
  var initialRol = urlParams.get('role') || 'pinchi';
  var urlStarTile = parseInt(urlParams.get('starTile'), 10);
  if (isNaN(urlStarTile)) urlStarTile = 11;
  var urlTurns = parseInt(urlParams.get('turns'), 10);
  if (isNaN(urlTurns) || urlTurns <= 0) urlTurns = 5;

  var SHOP_ITEMS = [
    {
      id: 'double_dice',
      name: 'Dado Doble Mágico',
      icon: '🎲',
      desc: 'Tira dos dados a la vez (de 2 a 12 casillas).',
      price: 5,
      theme: 'gold',
      faces: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    },
    {
      id: 'exact_dice',
      name: 'Dado Exacto 6',
      icon: '🎯',
      desc: 'Garantiza una tirada perfecta de 6 casillas doradas.',
      price: 8,
      theme: 'gold',
      faces: [6, 6, 6, 6]
    },
    {
      id: 'coin_magnet',
      name: 'Imán Roba-Monedas',
      icon: '🧲',
      desc: 'Roba hasta 8 monedas directamente a tu rival.',
      price: 10,
      isInstantSteal: true
    },
    {
      id: 'ice_trap',
      name: 'Placa de Hielo Pinchi',
      icon: '🧊',
      desc: 'Coloca una trampa de hielo en tu casilla. Quien la pise pierde 6 💰.',
      price: 5,
      isTrap: true,
      trapType: 'ice'
    },
    {
      id: 'mud_trap',
      name: 'Charco de Barro Chimpi',
      icon: '🐷',
      desc: 'Coloca barro en tu casilla. Quien lo pise avanza a mitad de velocidad (1-3 pasos).',
      price: 7,
      isTrap: true,
      trapType: 'mud'
    },
    {
      id: 'rocket_star',
      name: 'Cohete a la Estrella',
      icon: '🚀',
      desc: '¡Vuela en cohete 3D directamente hasta la casilla previa a la Estrella!',
      price: 15,
      isRocket: true
    }
  ];

  var BIRTHDAY_VOUCHERS = [
    { title: '🍿 SESIÓN DE CINE & PALOMITAS', text: 'Vale por elegir la película de hoy + bol gigante de palomitas sin rechistar.' },
    { title: '🍕 CENA DE LUJO A LA CARTA', text: 'Vale por elegir qué cenamos hoy (hamburguesa, pizza o sushi favorito).' },
    { title: '💆 MASAJE RELAJANTE 15 MIN', text: 'Vale por una sesión de mimos y masaje de hombros/espalda con música zen.' },
    { title: '🧽 LIBRARSE DE FREGAR', text: 'Pase VIP para saltarse el turno de fregar y recoger la cocina por hoy.' },
    { title: '🍦 HELADO O POSTRE FAVORITO', text: 'Vale por un helado doble o merienda especial en la pastelería.' },
    { title: '🎮 TARDE DE JUEGOS Y RISA', text: 'Vale por 1 hora de partidas juntos a lo que el ganador elija.' },
    { title: '☕ DESAYUNO EN LA CAMA', text: 'Vale por un desayuno especial servido en la camita con zumo y café/colacao.' },
    { title: '💖 ABRAZO DE OSO GIGANTE', text: 'Vale por un mega abrazo de 3 minutos + cumplidos ilimitados durante todo el día.' }
  ];

  var scene, camera, renderer, clock;
  var boardObj, pinchiMesh, chimpiMesh, dice3D;
  var currentWorldTheme = 'island';

  var gameState = {
    mode: 'menu',
    isTwoPlayer: false,
    isOnline: false,
    myRole: initialRol,
    myPlayerIdx: initialRol === 'chimpi' ? 1 : 0,
    maxTurns: urlTurns,
    currentTurn: 1,
    activePlayerIdx: 0,
    cameraMode: 'follow',
    activeDiceItem: null,
    minigameQueueIdx: 0,
    mgVoteOptions: null,
    mgVotes: { 0: null, 1: null },
    pendingTurnSeed: null,
    pendingStarResumeCb: null,
    pendingShopDoneCb: null,
    pendingForkChoiceCb: null,
    pendingDuelDoneCb: null,
    pendingBooDoneCb: null,
    homestretchTriggered: false,
    selectedDuelBet: 5,
    mgReadyFlags: { 0: false, 1: false },
    activeMgCfg: null,
    players: [
      {
        id: 'pinchi',
        name: 'Pinchi',
        icon: '🐧',
        tileIndex: 0,
        coins: 10,
        stars: 0,
        minigamesWon: 0,
        totalCoinsEarned: 10,
        item: null,
        mesh: null,
        isMoving: false,
        mudDebuff: false,
        chosenForkPath: null
      },
      {
        id: 'chimpi',
        name: 'Chimpi',
        icon: '🐷',
        tileIndex: 0,
        coins: 10,
        stars: 0,
        minigamesWon: 0,
        totalCoinsEarned: 10,
        item: null,
        mesh: null,
        isMoving: false,
        mudDebuff: false,
        chosenForkPath: null
      }
    ]
  };

  var camTargetPos = new THREE.Vector3(0, 16, 22);
  var camLookAt = new THREE.Vector3(0, 1, 0);
  var currentLookAt = new THREE.Vector3(0, 1, 0);

  var inputState = {
    p1: { x: 0, z: 0 },
    p2: { x: 0, z: 0 }
  };
  var keysPressed = {};

  // --------------------------------------------------------------------------
  // PUENTE DE RED WEBRTC P2P (SINCRONIZACIÓN 2 MÓVILES)
  // --------------------------------------------------------------------------
  function sendPartyNet(action, payload) {
    if (!gameState.isOnline) return;
    var packet = {
      type: 'PARTY_NET',
      action: action,
      payload: payload || {},
      fromIdx: gameState.myPlayerIdx
    };
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'PARTY_NET_SEND', packet: packet }, '*');
    }
  }

  window.addEventListener('message', function (e) {
    if (!e || !e.data || e.data.type !== 'PARTY_NET') return;
    handleIncomingPartyNet(e.data.action, e.data.payload || {});
  });

  function handleIncomingPartyNet(action, payload) {
    if (!gameState.isOnline) return;

    if (action === 'USE_ITEM') {
      var activeP = gameState.players[gameState.activePlayerIdx];
      activatePlayerItem(activeP, null, true);
    } else if (action === 'ROLL_DICE') {
      gameState.pendingTurnSeed = payload;
      executeDiceRollVisual(payload.value, payload.theme, true);
    } else if (action === 'STAR_DECISION') {
      document.getElementById('starModal').style.display = 'none';
      var activePlayer = gameState.players[gameState.activePlayerIdx];
      var resume = gameState.pendingStarResumeCb;
      gameState.pendingStarResumeCb = null;
      if (payload.bought) {
        completeStarPurchase(activePlayer, payload.newStarTile, resume, true);
      } else if (typeof resume === 'function') {
        resume();
      }
    } else if (action === 'SHOP_DECISION') {
      document.getElementById('shopModal').style.display = 'none';
      var shopPlayer = gameState.players[gameState.activePlayerIdx];
      var shopDone = gameState.pendingShopDoneCb;
      gameState.pendingShopDoneCb = null;
      if (payload.itemId) {
        var boughtItem = SHOP_ITEMS.find(function (it) { return it.id === payload.itemId; });
        if (boughtItem) {
          shopPlayer.coins = Math.max(0, shopPlayer.coins - boughtItem.price);
          shopPlayer.item = boughtItem;
          if (window.PartyAudio) window.PartyAudio.playCoinGain();
          updateHUD();
          showBanner(boughtItem.icon, '¡OBJETO COMPRADO!', shopPlayer.name + ' ha comprado ' + boughtItem.name, 1500, shopDone);
          return;
        }
      }
      if (typeof shopDone === 'function') shopDone();
    } else if (action === 'FORK_CHOICE') {
      document.getElementById('forkModal').style.display = 'none';
      var forkPlayer = gameState.players[gameState.activePlayerIdx];
      forkPlayer.chosenForkPath = payload.choice;
      var cb = gameState.pendingForkChoiceCb;
      gameState.pendingForkChoiceCb = null;
      if (typeof cb === 'function') cb(payload.choice);
    } else if (action === 'DUEL_ROLL') {
      resolveDuelFromData(payload.bet, payload.winnerIdx, payload.p1Roll, payload.p2Roll);
    } else if (action === 'BOO_ACTION') {
      document.getElementById('booModal').style.display = 'none';
      var booCb = gameState.pendingBooDoneCb;
      gameState.pendingBooDoneCb = null;
      applyBooResult(payload.actionType, payload.amount, booCb);
    } else if (action === 'PARTY_EMOTE') {
      triggerEmoteVisual(payload.playerIdx, payload.emoteType);
    } else if (action === 'MG_POLL_OPTIONS') {
      var catalog = window.PartyMinigames3D.getCatalog();
      var picks = payload.optionIds.map(function (id) {
        return catalog.find(function (m) { return m.id === id; });
      }).filter(Boolean);
      if (picks.length < 2) picks = getRandomDistinctMinigames(2);
      openMinigameVoteModal(picks);
    } else if (action === 'MG_VOTE') {
      gameState.mgVotes[payload.playerIdx] = payload.optionId;
      checkBothPlayersVoted();
    } else if (action === 'MG_READY') {
      gameState.mgReadyFlags[payload.playerIdx] = true;
      checkBothPlayersReadyForMg();
    } else if (action === 'MG_INPUT' || action === 'MG_STATE' || action === 'MG_FINISH') {
      window.PartyMinigames3D.handleNetworkPacket(action, payload);
    }
  }

  function isMyOnlineTurn() {
    if (!gameState.isOnline) return true;
    return gameState.activePlayerIdx === gameState.myPlayerIdx;
  }

  // --------------------------------------------------------------------------
  // MOTOR 3D THREE.JS
  // --------------------------------------------------------------------------
  function init3DEngine() {
    var container = document.getElementById('canvas-container');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b2545);
    scene.fog = new THREE.FogExp2(0x0b2545, 0.012);

    camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 160);
    camera.position.set(0, 18, 25);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    var hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e3a8a, 0.85);
    scene.add(hemiLight);

    var dirLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    dirLight.position.set(16, 28, 18);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 70;
    var d = 22;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    buildBoardTheme(currentWorldTheme);

    pinchiMesh = window.PartyModels.createPinchi3D();
    chimpiMesh = window.PartyModels.createChimpi3D();
    scene.add(pinchiMesh);
    scene.add(chimpiMesh);

    gameState.players[0].mesh = pinchiMesh;
    gameState.players[1].mesh = chimpiMesh;

    dice3D = window.PartyModels.createDice3D();
    dice3D.visible = false;
    scene.add(dice3D);

    placePlayersOnBoard();
    pickNewStarTile(true, urlStarTile);

    clock = new THREE.Clock();

    window.addEventListener('resize', onWindowResize);
    setupInputListeners();

    if (startOnlineFromUrl) {
      gameState.isOnline = true;
      gameState.isTwoPlayer = true;
      gameState.maxTurns = urlTurns;
      startMatch(urlStarTile);
    } else {
      checkParentLiveConnectionForMenu();
    }

    requestAnimationFrame(animateLoop);
  }

  function buildBoardTheme(theme) {
    if (boardObj && boardObj.worldGroup) {
      scene.remove(boardObj.worldGroup);
    }
    boardObj = window.PartyBoard.buildWorld(scene, theme);
    if (theme === 'chocolate') {
      scene.background.setHex(0x2b1704);
      scene.fog.color.setHex(0x2b1704);
    } else if (theme === 'msn') {
      scene.background.setHex(0x050d1a);
      scene.fog.color.setHex(0x050d1a);
    } else {
      scene.background.setHex(0x0b2545);
      scene.fog.color.setHex(0x0b2545);
    }
  }

  function checkParentLiveConnectionForMenu() {
    try {
      if (window.parent && window.parent !== window) {
        var pWin = window.parent;
        var conn = (pWin.liveChimpi && pWin.liveChimpi.conn && pWin.liveChimpi.conn.open)
          ? pWin.liveChimpi.conn
          : (pWin._liveConnection && pWin._liveConnection.open ? pWin._liveConnection : null);
        var onlineInviteBtn = document.getElementById('menuOnlineInviteBtn');
        if (conn && onlineInviteBtn) {
          onlineInviteBtn.style.display = 'block';
        }
      }
    } catch (e) {}
  }

  function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (window.PartyMinigames3D && typeof window.PartyMinigames3D.handleResize === 'function') {
      window.PartyMinigames3D.handleResize();
    }
  }

  // --------------------------------------------------------------------------
  // BUCLE DE RENDER Y CÁMARA
  // --------------------------------------------------------------------------
  function animateLoop() {
    requestAnimationFrame(animateLoop);
    var dt = clock.getDelta();
    var elapsed = clock.getElapsedTime();

    if (boardObj && typeof boardObj.update === 'function') {
      boardObj.update(dt, elapsed);
    }

    syncKeyboardToInputState();

    if (gameState.mode === 'minigame' || gameState.mode === 'free_minigame') {
      var mgInput = {
        p1: inputState.p1,
        p2: gameState.isOnline ? inputState.p1 : inputState.p2
      };
      window.PartyMinigames3D.update(dt, mgInput);
      updateMinigameHUD();
      var mgScn = window.PartyMinigames3D.getMinigameScene();
      var mgCam = window.PartyMinigames3D.getMinigameCamera();
      if (mgScn && mgCam) {
        renderer.render(mgScn, mgCam);
      }
    } else {
      if (gameState.mode === 'board') {
        updateBoardCamera();
      }
      currentLookAt.lerp(camLookAt, 0.08);
      camera.lookAt(currentLookAt);
      renderer.render(scene, camera);
    }
  }

  function updateBoardCamera() {
    var activeP = gameState.players[gameState.activePlayerIdx];
    if (gameState.cameraMode === 'overview') {
      camTargetPos.set(0, 30, 26);
      camLookAt.set(0, 1.5, 0);
    } else {
      if (activeP && activeP.mesh) {
        var px = activeP.mesh.position.x;
        var pz = activeP.mesh.position.z;
        camTargetPos.set(px * 0.75, 14.5, pz * 0.75 + 13.5);
        camLookAt.set(px, 1.2, pz);
      }
    }
    camera.position.lerp(camTargetPos, 0.06);
  }

  // --------------------------------------------------------------------------
  // LÓGICA DE PARTIDA Y POSICIONAMIENTO
  // --------------------------------------------------------------------------
  function startMatch(forcedStarTile) {
    document.getElementById('mainMenuModal').style.display = 'none';
    document.getElementById('freeMinigamesModal').style.display = 'none';
    document.getElementById('podiumModal').style.display = 'none';
    document.getElementById('hudBottomBar').style.display = 'flex';

    gameState.mode = 'board';
    gameState.cameraMode = 'follow';
    gameState.currentTurn = 1;
    gameState.activePlayerIdx = 0;
    gameState.activeDiceItem = null;
    gameState.homestretchTriggered = false;

    gameState.players.forEach(function (p) {
      p.tileIndex = 0;
      p.coins = 10;
      p.stars = 0;
      p.minigamesWon = 0;
      p.totalCoinsEarned = 10;
      p.item = null;
      p.mudDebuff = false;
      p.chosenForkPath = null;
    });

    placePlayersOnBoard();
    pickNewStarTile(true, forcedStarTile);
    updateHUD();
    if (window.PartySpeakers) window.PartySpeakers.say('game_start');

    var title = '¡COMIENZA LA FIESTA!';
    var sub = gameState.isOnline
      ? 'Modo Online en directo a 2 móviles'
      : (gameState.isTwoPlayer ? 'Modo 2 Jugadores en el mismo móvil' : 'Pinchi 🐧 vs Chimpi IA 🐷');
    showBanner('🎉', title, sub, 2000, function () {
      beginPlayerTurn();
    });
  }

  function placePlayersOnBoard() {
    var p0 = gameState.players[0];
    var p1 = gameState.players[1];
    var t0 = boardObj.tiles[p0.tileIndex];
    var t1 = boardObj.tiles[p1.tileIndex];

    if (p0.tileIndex === p1.tileIndex) {
      p0.mesh.position.set(t0.position.x - 0.45, t0.position.y, t0.position.z);
      p1.mesh.position.set(t1.position.x + 0.45, t1.position.y, t1.position.z);
    } else {
      p0.mesh.position.copy(t0.position);
      p1.mesh.position.copy(t1.position);
    }
  }

  function pickNewStarTile(isInitial, forcedIndex) {
    var currentIdx = boardObj.getStarTileIndex();
    var newIdx;
    if (typeof forcedIndex === 'number' && forcedIndex >= 0) {
      newIdx = forcedIndex;
    } else {
      newIdx = generateRandomStarTileIndex(isInitial, currentIdx);
    }
    boardObj.setStarTile(newIdx);
  }

  function generateRandomStarTileIndex(isInitial, excludeIdx) {
    // Casillas exteriores elegibles (excluye salida y tiendas)
    var candidates = [1, 2, 5, 7, 9, 11, 12, 14, 16, 20, 22, 23];
    var valid = candidates.filter(function (idx) {
      return idx !== excludeIdx;
    });
    return valid[Math.floor(Math.random() * valid.length)];
  }

  function updateHUD() {
    var p0 = gameState.players[0];
    var p1 = gameState.players[1];

    document.getElementById('pinchiStars').textContent = p0.stars;
    document.getElementById('pinchiCoins').textContent = p0.coins;
    document.getElementById('pinchiItemSlot').textContent = p0.item ? (p0.item.icon + ' ' + p0.item.name) : (p0.mudDebuff ? '🐷 ¡FANGO!' : 'Sin objeto');

    document.getElementById('chimpiStars').textContent = p1.stars;
    document.getElementById('chimpiCoins').textContent = p1.coins;
    document.getElementById('chimpiItemSlot').textContent = p1.item ? (p1.item.icon + ' ' + p1.item.name) : (p1.mudDebuff ? '🐷 ¡FANGO!' : 'Sin objeto');

    var cardP = document.getElementById('hudCardPinchi');
    var cardC = document.getElementById('hudCardChimpi');
    if (gameState.activePlayerIdx === 0) {
      cardP.classList.add('active-turn');
      cardC.classList.remove('active-turn');
    } else {
      cardP.classList.remove('active-turn');
      cardC.classList.add('active-turn');
    }

    var turnText = 'TURNO ' + gameState.currentTurn + ' / ' + gameState.maxTurns;
    if (gameState.currentTurn >= gameState.maxTurns - 1) {
      turnText += ' 🔥 ¡FINAL!';
    }
    document.getElementById('turnBadgeText').textContent = turnText;

    var helper = document.getElementById('boardHelperText');
    var starIdx = boardObj.getStarTileIndex();
    helper.innerHTML = '⭐ Super Estrella en la casilla <b>#' + (starIdx + 1) + '</b> (cuesta 20 💰)';

    var activeP = gameState.players[gameState.activePlayerIdx];
    var itemBar = document.getElementById('itemUseBar');
    itemBar.innerHTML = '';
    if (activeP.item && (!gameState.isOnline || isMyOnlineTurn())) {
      var useBtn = document.createElement('button');
      useBtn.className = 'use-item-btn';
      useBtn.innerHTML = '<span>' + activeP.item.icon + '</span> Usar ' + activeP.item.name;
      useBtn.onclick = function () {
        activatePlayerItem(activeP);
      };
      itemBar.appendChild(useBtn);
    }
  }

  var activeBannerTimer = null;

  function showBanner(icon, title, subtitle, durationMs, onDone) {
    var banner = document.getElementById('partyBanner');
    document.getElementById('bannerIcon').textContent = icon || '🎲';
    document.getElementById('bannerTitle').textContent = title || '';
    document.getElementById('bannerSub').textContent = subtitle || '';
    banner.style.display = 'block';
    banner.style.pointerEvents = 'auto';
    banner.style.cursor = 'pointer';

    if (activeBannerTimer) {
      clearTimeout(activeBannerTimer);
      activeBannerTimer = null;
    }

    var completed = false;
    function finishBanner() {
      if (completed) return;
      completed = true;
      if (activeBannerTimer) {
        clearTimeout(activeBannerTimer);
        activeBannerTimer = null;
      }
      banner.style.display = 'none';
      banner.onclick = null;
      if (typeof onDone === 'function') onDone();
    }

    // Ritmo familiar más legible: al menos 2100 ms salvo indicación superior, pero saltable al tocar
    var effectiveDuration = Math.max(durationMs || 2100, 2100);
    banner.onclick = finishBanner;
    activeBannerTimer = setTimeout(finishBanner, effectiveDuration);
  }

  // --------------------------------------------------------------------------
  // EVENTO HOMESTRETCH (ÚLTIMOS 2 TURNOS)
  // --------------------------------------------------------------------------
  function checkHomestretchEvent(onContinue) {
    if (!gameState.homestretchTriggered && gameState.currentTurn === Math.max(2, gameState.maxTurns - 1)) {
      gameState.homestretchTriggered = true;
      if (boardObj && typeof boardObj.setHomestretchMode === 'function') {
        boardObj.setHomestretchMode(true);
      }
      if (window.PartyAudio) window.PartyAudio.playEventSurprise();
      if (window.PartySpeakers) window.PartySpeakers.say('homestretch');
      var banner = document.getElementById('homestretchBanner');
      banner.style.display = 'flex';
      setTimeout(function () {
        banner.style.display = 'none';
        onContinue();
      }, 2600);
    } else {
      onContinue();
    }
  }

  // --------------------------------------------------------------------------
  // BUCLE DE TURNOS DEL TABLERO
  // --------------------------------------------------------------------------
  function beginPlayerTurn() {
    checkHomestretchEvent(function () {
      executePlayerTurnStart();
    });
  }

  function executePlayerTurnStart() {
    var activeP = gameState.players[gameState.activePlayerIdx];
    var rollBtn = document.getElementById('rollDiceBtn');
    gameState.activeDiceItem = null;
    activeP.chosenForkPath = null;

    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    rollBtn.disabled = true;

    var subtitle = '¡Lanza el dado 3D!';
    if (isAI) {
      subtitle = '¡Chimpi 🐷 está pensando su jugada!';
    } else if (gameState.isOnline) {
      subtitle = isMyOnlineTurn()
        ? '¡Es tu turno! Toca el botón para lanzar el dado 3D'
        : 'Viéndolo en directo desde el móvil de ' + activeP.name + ' ' + activeP.icon;
    }

    showBanner(activeP.icon, '¡TURNO DE ' + activeP.name.toUpperCase() + '!', subtitle, 1400, function () {
      updateHUD();
      if (isAI) {
        if (activeP.item) {
          setTimeout(function () {
            activatePlayerItem(activeP, function () {
              setTimeout(triggerDiceRoll, 650);
            }, false);
          }, 500);
        } else {
          setTimeout(triggerDiceRoll, 650);
        }
      } else if (!gameState.isOnline || isMyOnlineTurn()) {
        rollBtn.disabled = false;
        rollBtn.innerHTML = '🎲 ¡TIRAR DADO (' + activeP.name.toUpperCase() + ')!';
      }
    });
  }

  function activatePlayerItem(player, afterCb, fromNetwork) {
    if (!player.item) {
      if (afterCb) afterCb();
      return;
    }
    var item = player.item;
    player.item = null;

    if (!fromNetwork && gameState.isOnline) {
      sendPartyNet('USE_ITEM', { itemId: item.id });
    }

    if (item.isInstantSteal) {
      var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];
      var stolen = Math.min(8, rival.coins);
      rival.coins -= stolen;
      player.coins += stolen;
      player.totalCoinsEarned += stolen;
      if (window.PartyAudio) window.PartyAudio.playCoinGain();
      updateHUD();
      showBanner('🧲', '¡IMÁN ROBA-MONEDAS!', player.name + ' le ha robado ' + stolen + ' 💰 a ' + rival.name, 1600, afterCb);
    } else if (item.isTrap) {
      // Colocar trampa 3D en la casilla actual
      if (boardObj && typeof boardObj.setTileTrap === 'function') {
        boardObj.setTileTrap(player.tileIndex, item.trapType, player.id);
      }
      if (window.PartyAudio) window.PartyAudio.playTrapTrigger();
      if (window.PartySpeakers) window.PartySpeakers.say('trap_hit', { player: player.name });
      updateHUD();
      showBanner(item.icon, '¡TRAMPA COLOCADA!', player.name + ' ha puesto ' + item.name + ' en la casilla #' + (player.tileIndex + 1), 1600, afterCb);
    } else if (item.isRocket) {
      // Cohete directo a la estrella
      if (window.PartyAudio) window.PartyAudio.playRocketFly();
      flyRocketToStar(player, afterCb);
    } else {
      gameState.activeDiceItem = item;
      if (window.PartyAudio) window.PartyAudio.playEventSurprise();
      updateHUD();
      showBanner(item.icon, '¡' + item.name.toUpperCase() + ' ACTIVADO!', item.desc, 1400, afterCb);
    }
  }

  function flyRocketToStar(player, doneCb) {
    var starIdx = boardObj.getStarTileIndex();
    var targetIdx = (starIdx - 1 + 24) % 24;
    var toTile = boardObj.tiles[targetIdx];

    var startPos = player.mesh.position.clone();
    var endPos = toTile.position.clone();
    var progress = 0;

    showBanner('🚀', '¡VUELO EN COHETE!', player.name + ' vuela a toda velocidad hacia la Super Estrella ⭐', 1800, function () {
      function animateRocket() {
        progress += 0.04;
        if (progress >= 1) {
          player.tileIndex = targetIdx;
          player.mesh.position.copy(endPos);
          placePlayersOnBoard();
          updateHUD();
          if (doneCb) doneCb();
        } else {
          player.mesh.position.lerpVectors(startPos, endPos, progress);
          player.mesh.position.y += Math.sin(progress * Math.PI) * 5.0; // Gran parábola 3D
          player.mesh.rotation.y += 0.2;
          requestAnimationFrame(animateRocket);
        }
      }
      animateRocket();
    });
  }

  function triggerDiceRoll() {
    var rollBtn = document.getElementById('rollDiceBtn');
    rollBtn.disabled = true;
    document.getElementById('itemUseBar').innerHTML = '';

    var activeP = gameState.players[gameState.activePlayerIdx];
    var diceItem = gameState.activeDiceItem;
    var possibleFaces = diceItem && diceItem.faces ? diceItem.faces : [1, 2, 3, 4, 5, 6];

    // Si tiene debuff de barro, tirada limitada a 1-3
    if (activeP.mudDebuff) {
      possibleFaces = [1, 2, 3];
      activeP.mudDebuff = false;
    }

    var theme = diceItem ? diceItem.theme : 'normal';
    var finalValue = possibleFaces[Math.floor(Math.random() * possibleFaces.length)];

    var seed = {
      value: finalValue,
      theme: theme,
      eventRoll: Math.floor(Math.random() * 4),
      duelP1Roll: Math.floor(Math.random() * 6) + 1,
      duelP2Roll: Math.floor(Math.random() * 6) + 1
    };
    gameState.pendingTurnSeed = seed;

    if (gameState.isOnline) {
      sendPartyNet('ROLL_DICE', seed);
    }

    executeDiceRollVisual(finalValue, theme, false);
  }

  function executeDiceRollVisual(finalValue, theme, fromNetwork) {
    var rollBtn = document.getElementById('rollDiceBtn');
    rollBtn.disabled = true;
    document.getElementById('itemUseBar').innerHTML = '';

    var activeP = gameState.players[gameState.activePlayerIdx];
    var diceItem = gameState.activeDiceItem;
    var possibleFaces = diceItem && diceItem.faces ? diceItem.faces : [1, 2, 3, 4, 5, 6];

    dice3D.visible = true;
    dice3D.position.set(
      activeP.mesh.position.x,
      activeP.mesh.position.y + 3.1,
      activeP.mesh.position.z
    );

    var spinDuration = 1.0;
    var elapsed = 0;
    var tickTimer = 0;

    function spinStep() {
      elapsed += 0.03;
      tickTimer += 0.03;
      dice3D.rotation.x += 0.36;
      dice3D.rotation.y += 0.42;
      dice3D.rotation.z += 0.25;

      if (tickTimer >= 0.09) {
        tickTimer = 0;
        var previewNum = possibleFaces[Math.floor(Math.random() * possibleFaces.length)];
        dice3D.userData.setDisplayedNumber(previewNum, theme);
        if (window.PartyAudio) window.PartyAudio.playDiceTick();
      }

      if (elapsed < spinDuration) {
        requestAnimationFrame(spinStep);
      } else {
        dice3D.rotation.set(0, 0, 0);
        dice3D.userData.setDisplayedNumber(finalValue, theme);
        if (window.PartyAudio) window.PartyAudio.playDiceHit(finalValue);
        if (window.PartySpeakers) {
          if (finalValue >= 5) window.PartySpeakers.say('dice_high', { player: activeP.name, roll: finalValue });
          else if (finalValue <= 2) window.PartySpeakers.say('dice_low', { player: activeP.name, roll: finalValue });
        }

        dice3D.scale.set(1.35, 1.35, 1.35);
        setTimeout(function () {
          dice3D.scale.set(1, 1, 1);
        }, 180);

        setTimeout(function () {
          dice3D.visible = false;
          movePlayerSteps(activeP, finalValue);
        }, 800);
      }
    }

    spinStep();
  }

  // --------------------------------------------------------------------------
  // AVANCE CASILLA POR CASILLA Y BIFURCACIONES
  // --------------------------------------------------------------------------
  function getNextTileIndex(currentIdx, chosenFork) {
    // Si está en el cruce de la casilla 6
    if (currentIdx === 6) {
      return chosenFork === 'shortcut' ? 24 : 7;
    }
    // Si está en el puente atajo: 24 -> 25 -> 26 -> 17
    if (currentIdx === 24) return 25;
    if (currentIdx === 25) return 26;
    if (currentIdx === 26) return 17;
    // Anillo exterior normal
    return (currentIdx + 1) % 24;
  }

  function movePlayerSteps(player, remainingSteps) {
    var counterEl = document.getElementById('stepsCounterFloating');
    counterEl.style.display = 'block';
    counterEl.textContent = remainingSteps;
    player.isMoving = true;

    function hopNextTile() {
      if (remainingSteps <= 0) {
        counterEl.style.display = 'none';
        player.isMoving = false;
        placePlayersOnBoard();
        resolveLandedTile(player);
        return;
      }

      // Si está en el cruce 6 y tiene pasos para seguir, consultar bifurcación si no ha decidido
      if (player.tileIndex === 6 && !player.chosenForkPath && remainingSteps > 0) {
        promptForkChoice(player, function (choice) {
          player.chosenForkPath = choice;
          doSingleHop();
        });
        return;
      }

      doSingleHop();
    }

    function doSingleHop() {
      var nextIndex = getNextTileIndex(player.tileIndex, player.chosenForkPath);
      var toTile = boardObj.tiles[nextIndex];

      var startPos = player.mesh.position.clone();
      var endPos = toTile.position.clone();
      player.mesh.lookAt(endPos.x, player.mesh.position.y, endPos.z);

      var hopProgress = 0;
      function animateHop() {
        hopProgress += 0.088;
        if (hopProgress >= 1) {
          player.tileIndex = nextIndex;
          player.mesh.position.copy(endPos);
          remainingSteps--;
          counterEl.textContent = remainingSteps > 0 ? remainingSteps : '✨';
          if (window.PartyAudio) window.PartyAudio.playStepHop(nextIndex);

          // Comprobar trampa rival en esta casilla intermedia
          if (checkSteppedOnTrap(player, function () { hopNextTile(); })) {
            return;
          }

          // Compra de estrella si pasa por ella
          if (player.tileIndex === boardObj.getStarTileIndex() && player.coins >= 20) {
            promptStarPurchase(player, function () {
              setTimeout(hopNextTile, 160);
            });
            return;
          }

          setTimeout(hopNextTile, 90);
        } else {
          player.mesh.position.lerpVectors(startPos, endPos, hopProgress);
          player.mesh.position.y += Math.sin(hopProgress * Math.PI) * 1.15;
          requestAnimationFrame(animateHop);
        }
      }

      animateHop();
    }

    hopNextTile();
  }

  function promptForkChoice(player, onChoice) {
    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    if (isAI) {
      // La IA toma el atajo si la estrella está en el cuadrante del atajo
      var starIdx = boardObj.getStarTileIndex();
      var aiChoice = (starIdx >= 16 && starIdx <= 22) ? 'shortcut' : (Math.random() < 0.5 ? 'shortcut' : 'main');
      onChoice(aiChoice);
      return;
    }

    gameState.pendingForkChoiceCb = onChoice;
    var modal = document.getElementById('forkModal');
    var waitMsg = document.getElementById('forkOnlineWaitMsg');
    var mainBtn = document.getElementById('forkMainPathBtn');
    var shortBtn = document.getElementById('forkShortcutBtn');

    if (gameState.isOnline && !isMyOnlineTurn()) {
      waitMsg.style.display = 'block';
      mainBtn.style.display = 'none';
      shortBtn.style.display = 'none';
      modal.style.display = 'flex';
      return;
    }

    waitMsg.style.display = 'none';
    mainBtn.style.display = 'block';
    shortBtn.style.display = 'block';
    modal.style.display = 'flex';
  }

  function checkSteppedOnTrap(player, nextStepCb) {
    if (!boardObj || typeof boardObj.removeTileTrap !== 'function') return false;
    var tile = boardObj.tiles[player.tileIndex];
    if (tile && tile.trapData && tile.trapData.owner !== player.id) {
      var trap = boardObj.removeTileTrap(player.tileIndex);
      var owner = gameState.players.find(function (p) { return p.id === trap.owner; });

      if (window.PartyAudio) window.PartyAudio.playTrapTrigger();
      if (window.PartySpeakers) window.PartySpeakers.say('trap_hit', { player: player.name });

      if (trap.type === 'ice') {
        var lost = Math.min(6, player.coins);
        player.coins -= lost;
        if (owner) {
          owner.coins += lost;
          owner.totalCoinsEarned += lost;
        }
        updateHUD();
        showBanner('🧊', '¡RESBALÓN EN EL HIELO!', player.name + ' ha pisado la trampa de hielo y pierde ' + lost + ' 💰', 1800, nextStepCb);
        return true;
      } else if (trap.type === 'mud') {
        player.mudDebuff = true;
        var lostMud = Math.min(3, player.coins);
        player.coins -= lostMud;
        updateHUD();
        showBanner('🐷', '¡ATASCADO EN EL BARRO!', player.name + ' pisa barro de Chimpi: -' + lostMud + ' 💰 y su próximo dado solo dará 1-3', 1800, nextStepCb);
        return true;
      }
    }
    return false;
  }

  // --------------------------------------------------------------------------
  // COMPRA DE SUPER ESTRELLA
  // --------------------------------------------------------------------------
  function promptStarPurchase(player, resumeCb) {
    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    if (isAI) {
      var nextStar = generateRandomStarTileIndex(false);
      completeStarPurchase(player, nextStar, resumeCb, false);
      return;
    }

    gameState.pendingStarResumeCb = resumeCb;
    var modal = document.getElementById('starModal');
    document.getElementById('starBuyerName').textContent = player.icon + ' ' + player.name;

    var confirmBtn = document.getElementById('buyStarConfirmBtn');
    var skipBtn = document.getElementById('buyStarSkipBtn');

    if (gameState.isOnline && !isMyOnlineTurn()) {
      confirmBtn.style.display = 'none';
      skipBtn.style.display = 'none';
      document.getElementById('starOnlineWaitMsg').style.display = 'block';
      modal.style.display = 'flex';
      return;
    }

    confirmBtn.style.display = 'block';
    skipBtn.style.display = 'block';
    document.getElementById('starOnlineWaitMsg').style.display = 'none';
    modal.style.display = 'flex';

    confirmBtn.onclick = function () {
      modal.style.display = 'none';
      gameState.pendingStarResumeCb = null;
      var newStarIdx = generateRandomStarTileIndex(false);
      sendPartyNet('STAR_DECISION', { bought: true, newStarTile: newStarIdx });
      completeStarPurchase(player, newStarIdx, resumeCb, false);
    };
    skipBtn.onclick = function () {
      modal.style.display = 'none';
      gameState.pendingStarResumeCb = null;
      sendPartyNet('STAR_DECISION', { bought: false });
      if (resumeCb) resumeCb();
    };
  }

  function completeStarPurchase(player, newStarTileIdx, resumeCb) {
    player.coins -= 20;
    player.stars += 1;
    if (window.PartyAudio) window.PartyAudio.playStarFanfare();
    if (window.PartySpeakers) window.PartySpeakers.say('star_bought', { player: player.name });
    updateHUD();

    showBanner(
      '⭐',
      '¡¡SUPER ESTRELLA CONSEGUIDA!!',
      player.icon + ' ' + player.name + ' suma +1 Estrella Dorada. ¡La Estrella vuela a otra casilla!',
      2300,
      function () {
        pickNewStarTile(false, newStarTileIdx);
        updateHUD();
        if (resumeCb) resumeCb();
      }
    );
  }

  // --------------------------------------------------------------------------
  // RESOLUCIÓN DE CASILLA AL CAER
  // --------------------------------------------------------------------------
  function resolveLandedTile(player) {
    var tile = boardObj.tiles[player.tileIndex];
    var multiplier = (gameState.currentTurn >= gameState.maxTurns - 1) ? 2 : 1;

    if (tile.type === 'blue' || tile.type === 'start') {
      var gain = 3 * multiplier;
      player.coins += gain;
      player.totalCoinsEarned += gain;
      if (window.PartyAudio) window.PartyAudio.playCoinGain();
      updateHUD();
      showBanner('🔵', '+' + gain + ' MONEDAS PARA ' + player.name.toUpperCase(), '¡Casilla Azul con fortuna!', 1350, endPlayerTurn);
    } else if (tile.type === 'red') {
      var loss = Math.min(3 * multiplier, player.coins);
      player.coins -= loss;
      if (window.PartyAudio) window.PartyAudio.playCoinLoss();
      updateHUD();
      showBanner('🔴', '-' + loss + ' MONEDAS...', '¡Casilla Roja de castigo!', 1350, endPlayerTurn);
    } else if (tile.type === 'event') {
      triggerRandomBoardEvent(player);
    } else if (tile.type === 'shop') {
      openShopForPlayer(player, endPlayerTurn);
    } else if (tile.type === 'duel') {
      openInteractiveDuelModal(player, endPlayerTurn);
    } else if (tile.type === 'boo') {
      openInteractiveBooModal(player, endPlayerTurn);
    } else {
      endPlayerTurn();
    }
  }

  function triggerRandomBoardEvent(player) {
    if (window.PartyAudio) window.PartyAudio.playEventSurprise();
    var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];
    var roll = (gameState.pendingTurnSeed && typeof gameState.pendingTurnSeed.eventRoll === 'number')
      ? gameState.pendingTurnSeed.eventRoll
      : Math.floor(Math.random() * 4);

    if (roll === 0) {
      player.coins += 8;
      player.totalCoinsEarned += 8;
      updateHUD();
      showBanner('🎁', '¡TESORO DE CUMPLEAÑOS!', player.name + ' encuentra un cofre secreto con +8 💰', 1800, endPlayerTurn);
    } else if (roll === 1) {
      var steal = Math.min(5, rival.coins);
      rival.coins -= steal;
      player.coins += steal;
      player.totalCoinsEarned += steal;
      updateHUD();
      showBanner('⚡', '¡ZUMBIDO MSN SÍSMICO!', player.name + ' sacude el tablero y le quita ' + steal + ' 💰 a ' + rival.name, 1900, endPlayerTurn);
    } else if (roll === 2) {
      // Trineo Exprés con salto parabólico suave
      flyRocketToStar(player, endPlayerTurn);
    } else {
      player.coins += 5;
      rival.coins += 5;
      player.totalCoinsEarned += 5;
      rival.totalCoinsEarned += 5;
      updateHUD();
      showBanner('🎂', '¡LLUVIA DULCE DE CUMPLE!', '¡Pinchi 🐧 y Chimpi 🐷 reciben +5 💰 cada uno!', 1800, endPlayerTurn);
    }
  }

  // --------------------------------------------------------------------------
  // CASILLA DE DUELO INTERACTIVO
  // --------------------------------------------------------------------------
  function openInteractiveDuelModal(player, doneCb) {
    if (window.PartyAudio) window.PartyAudio.playDuelClash();
    if (window.PartySpeakers) window.PartySpeakers.say('duel_start');
    var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];
    gameState.pendingDuelDoneCb = doneCb;

    var modal = document.getElementById('duelModal');
    var arena = document.getElementById('duelDiceArena');
    var waitMsg = document.getElementById('duelOnlineWaitMsg');
    var rollBtn = document.getElementById('duelRollBtn');
    arena.style.display = 'none';

    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    if (isAI) {
      setTimeout(function () {
        PartyGameUI.executeDuelRoll();
      }, 700);
      return;
    }

    if (gameState.isOnline && !isMyOnlineTurn()) {
      waitMsg.style.display = 'block';
      rollBtn.style.display = 'none';
      modal.style.display = 'flex';
      return;
    }

    waitMsg.style.display = 'none';
    rollBtn.style.display = 'block';
    modal.style.display = 'flex';
  }

  function resolveDuelFromData(bet, winnerIdx, p1Roll, p2Roll) {
    var modal = document.getElementById('duelModal');
    var arena = document.getElementById('duelDiceArena');
    arena.style.display = 'block';
    arena.innerHTML = '🐧 Dado Pinchi: ' + p1Roll + ' &nbsp;|&nbsp; 🐷 Dado Chimpi: ' + p2Roll;

    var p0 = gameState.players[0];
    var p1 = gameState.players[1];
    var winner = winnerIdx === 0 ? p0 : p1;
    var loser = winnerIdx === 0 ? p1 : p0;

    var actualPot = Math.min(bet, loser.coins);
    loser.coins -= actualPot;
    winner.coins += actualPot + 2;
    winner.totalCoinsEarned += actualPot + 2;

    if (window.PartyAudio) window.PartyAudio.playStarFanfare();
    if (window.PartySpeakers) window.PartySpeakers.say('star_bought', { player: player.name });
    updateHUD();

    setTimeout(function () {
      modal.style.display = 'none';
      var doneCb = gameState.pendingDuelDoneCb;
      gameState.pendingDuelDoneCb = null;
      showBanner('⚔️', '¡' + winner.name.toUpperCase() + ' GANA EL DUELO!', '¡Se lleva +' + (actualPot + 2) + ' 💰 del bote!', 1900, doneCb);
    }, 1800);
  }

  // --------------------------------------------------------------------------
  // CASILLA FANTASMA ZUMBIDO (ROBO)
  // --------------------------------------------------------------------------
  function openInteractiveBooModal(player, doneCb) {
    if (window.PartyAudio) window.PartyAudio.playEventSurprise();
    gameState.pendingBooDoneCb = doneCb;

    var modal = document.getElementById('booModal');
    var waitMsg = document.getElementById('booOnlineWaitMsg');
    var starBtn = document.getElementById('booStealStarBtn');

    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    if (isAI) {
      var rival = gameState.players[0];
      if (player.coins >= 30 && rival.stars > 0) {
        PartyGameUI.executeBooAction('star');
      } else {
        PartyGameUI.executeBooAction('coins');
      }
      return;
    }

    if (gameState.isOnline && !isMyOnlineTurn()) {
      waitMsg.style.display = 'block';
      modal.style.display = 'flex';
      return;
    }

    waitMsg.style.display = 'none';
    starBtn.disabled = (player.coins < 30);
    modal.style.display = 'flex';
  }

  function applyBooResult(actionType, amount, doneCb) {
    var activeP = gameState.players[gameState.activePlayerIdx];
    var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];

    if (actionType === 'coins') {
      var stolen = Math.min(amount, rival.coins);
      rival.coins -= stolen;
      activeP.coins += stolen;
      activeP.totalCoinsEarned += stolen;
      if (window.PartyAudio) window.PartyAudio.playCoinGain();
      updateHUD();
      showBanner('👻', '¡ROBO DEL FANTASMA!', activeP.name + ' le arrebata ' + stolen + ' 💰 a ' + rival.name, 1900, doneCb);
    } else if (actionType === 'star') {
      activeP.coins -= 30;
      if (rival.stars > 0) {
        rival.stars -= 1;
        activeP.stars += 1;
        if (window.PartyAudio) window.PartyAudio.playStarFanfare();
        updateHUD();
        showBanner('⭐👻', '¡¡ESTRELLA ROBADA!!', activeP.name + ' le roba 1 Super Estrella a ' + rival.name, 2200, doneCb);
      } else {
        updateHUD();
        showBanner('👻', '¡OH NO!', rival.name + ' no tenía estrellas, pero perdiste 30 💰', 1800, doneCb);
      }
    } else {
      if (doneCb) doneCb();
    }
  }

  // --------------------------------------------------------------------------
  // TIENDA DE OBJETOS
  // --------------------------------------------------------------------------
  function openShopForPlayer(player, doneCb) {
    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    if (isAI) {
      var affordable = SHOP_ITEMS.filter(function (it) { return player.coins >= it.price; });
      if (affordable.length > 0 && !player.item) {
        var pick = affordable[Math.floor(Math.random() * affordable.length)];
        player.coins -= pick.price;
        player.item = pick;
        if (window.PartyAudio) window.PartyAudio.playCoinGain();
        updateHUD();
        showBanner('🏪', 'TIENDA DE OBJETOS', 'Chimpi 🐷 ha comprado ' + pick.icon + ' ' + pick.name, 1650, doneCb);
      } else {
        doneCb();
      }
      return;
    }

    gameState.pendingShopDoneCb = doneCb;
    var modal = document.getElementById('shopModal');
    var grid = document.getElementById('shopItemsGrid');
    var closeBtn = document.getElementById('closeShopBtn');
    document.getElementById('shopCustomerTitle').textContent =
      '🏪 Tienda de ' + player.icon + ' ' + player.name + ' (' + player.coins + ' 💰)';

    if (gameState.isOnline && !isMyOnlineTurn()) {
      grid.innerHTML =
        '<div style="grid-column:1/-1;padding:18px;color:#fef08a;font-weight:bold;">⏳ ' +
        player.icon + ' ' + player.name + ' está eligiendo en su móvil...</div>';
      closeBtn.style.display = 'none';
      modal.style.display = 'flex';
      return;
    }

    closeBtn.style.display = 'block';
    grid.innerHTML = '';
    SHOP_ITEMS.forEach(function (item) {
      var canBuy = player.coins >= item.price;
      var card = document.createElement('div');
      card.className = 'shop-item-card' + (canBuy ? '' : ' disabled');
      card.innerHTML =
        '<div class="shop-item-icon">' + item.icon + '</div>' +
        '<div class="shop-item-name">' + item.name + '</div>' +
        '<div class="shop-item-desc">' + item.desc + '</div>' +
        '<div class="shop-item-price">' + item.price + ' 💰</div>';

      if (canBuy) {
        card.onclick = function () {
          player.coins -= item.price;
          player.item = item;
          if (window.PartyAudio) window.PartyAudio.playCoinGain();
          modal.style.display = 'none';
          gameState.pendingShopDoneCb = null;
          sendPartyNet('SHOP_DECISION', { itemId: item.id });
          updateHUD();
          showBanner(item.icon, '¡OBJETO COMPRADO!', player.name + ' guarda ' + item.name + ' para su próximo turno', 1500, doneCb);
        };
      }
      grid.appendChild(card);
    });

    closeBtn.onclick = function () {
      modal.style.display = 'none';
      gameState.pendingShopDoneCb = null;
      sendPartyNet('SHOP_DECISION', { itemId: null });
      doneCb();
    };

    modal.style.display = 'flex';
  }

  function endPlayerTurn() {
    if (gameState.activePlayerIdx === 0) {
      gameState.activePlayerIdx = 1;
      beginPlayerTurn();
    } else {
      launchEndOfRoundMinigame();
    }
  }

  // --------------------------------------------------------------------------
  // SELECTOR DE 3 MINIJUEGOS Y FIN DE RONDA (2 REALES + 1 MISTERIOSO 🎲)
  // --------------------------------------------------------------------------
  function getRandomDistinctMinigames(count) {
    var catalog = window.PartyMinigames3D.getCatalog().slice();
    // Barajado Fisher-Yates para asegurar aleatoriedad real y sin sesgos
    for (var i = catalog.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = catalog[i];
      catalog[i] = catalog[j];
      catalog[j] = temp;
    }
    return catalog.slice(0, count);
  }

  function launchEndOfRoundMinigame() {
    if (gameState.isOnline) {
      if (gameState.myPlayerIdx === 0) {
        var picks = getRandomDistinctMinigames(2);
        var optionIds = [picks[0].id, picks[1].id];
        sendPartyNet('MG_POLL_OPTIONS', { optionIds: optionIds });
        openMinigameVoteModal(picks);
      }
    } else {
      var picks = getRandomDistinctMinigames(2);
      openMinigameVoteModal(picks);
    }
  }

  function openMinigameVoteModal(picks) {
    if (window.PartyAudio) window.PartyAudio.playRouletteTick();
    if (window.PartySpeakers) window.PartySpeakers.say('mg_vote');
    document.getElementById('hudBottomBar').style.display = 'none';

    var modal = document.getElementById('minigameVoteModal');
    var container = document.getElementById('mgVoteCardsContainer');
    var statusText = document.getElementById('mgVoteStatusText');
    container.innerHTML = '';
    statusText.textContent = '';

    gameState.mgVoteOptions = [
      picks[0],
      picks[1],
      {
        id: 'random_mystery',
        title: '¡Minijuego Sorpresa!',
        desc: '¡La ruleta decidirá uno al azar entre todos los juegos!',
        icon: '🎲'
      }
    ];
    gameState.mgVotes = { 0: null, 1: null };

    // Solo esperamos al otro móvil si hay un canal WebRTC real conectado y abierto Y estamos jugando a 2 jugadores
    var isLivePeerConnected = gameState.isTwoPlayer && gameState.isOnline &&
      window.parent &&
      window.parent !== window &&
      window.parent.liveChimpi &&
      window.parent.liveChimpi.conn &&
      window.parent.liveChimpi.conn.open;

    var hasVoted = false;
    var voteSafetyTimer = null;

    function handleCardSelection(opt, card, displayTitle, isMystery) {
      if (hasVoted) return;
      hasVoted = true;

      var allCards = container.querySelectorAll('.mg-vote-card');
      allCards.forEach(function (c) { c.classList.remove('selected'); });
      card.classList.add('selected');

      if (window.PartyAudio && typeof window.PartyAudio.playClick === 'function') {
        try {
          window.PartyAudio.playClick();
        } catch (err) {
          // Ignorar errores de audio para no bloquear la selección del minijuego
        }
      }

      if (isLivePeerConnected) {
        statusText.textContent = '⏳ Voto registrado. Esperando al otro móvil...';
        gameState.mgVotes[gameState.myPlayerIdx] = opt.id;
        sendPartyNet('MG_VOTE', { playerIdx: gameState.myPlayerIdx, optionId: opt.id });

        // Temporizador de seguridad de 2.5s: si el otro móvil no responde, arrancar de inmediato
        voteSafetyTimer = setTimeout(function () {
          if (modal.style.display !== 'none') {
            statusText.textContent = '⚡ ¡Arrancando ' + displayTitle + '!';
            setTimeout(function () {
              modal.style.display = 'none';
              resolveChosenMinigameOption(opt);
            }, 300);
          }
        }, 2500);

        checkBothPlayersVoted();
      } else {
        statusText.textContent = isMystery
          ? '🎲 ¡Sorteando minijuego sorpresa...!'
          : '🚀 ¡A jugar: ' + displayTitle + '!';
        setTimeout(function () {
          modal.style.display = 'none';
          resolveChosenMinigameOption(opt);
        }, 180);
      }
    }

    gameState.mgVoteOptions.forEach(function (opt, idx) {
      var card = document.createElement('button');
      card.type = 'button';
      var isMystery = (opt.id === 'random_mystery');
      card.className = 'mg-vote-card' + (isMystery ? ' mystery' : '');
      card.setAttribute('aria-label', opt.title || ('Opción ' + (idx + 1)));

      var icon = isMystery ? '🎲' : (opt.icon || '🕹️');
      var displayTitle = isMystery ? opt.title : (opt.title || 'Minijuego');

      var tagHtml = isMystery
        ? '<span class="mg-vote-tag mystery-tag">❓ SORPRESA</span>'
        : '<span class="mg-vote-tag">🕹️ OPCIÓN ' + (idx + 1) + '</span>';

      card.innerHTML =
        '<div class="mg-vote-icon">' + icon + '</div>' +
        '<div class="mg-vote-title">' + displayTitle + '</div>' +
        '<div class="mg-vote-desc">' + opt.desc + '</div>' +
        tagHtml;

      function onTrigger(e) {
        if (e) {
          if (e.preventDefault) e.preventDefault();
          if (e.stopPropagation) e.stopPropagation();
        }
        handleCardSelection(opt, card, displayTitle, isMystery);
      }

      card.onclick = onTrigger;
      card.addEventListener('touchend', onTrigger, { passive: false });

      container.appendChild(card);
    });

    modal.style.display = 'flex';
  }

  function checkBothPlayersVoted() {
    if (gameState.mgVotes[0] && gameState.mgVotes[1]) {
      var modal = document.getElementById('minigameVoteModal');
      var statusText = document.getElementById('mgVoteStatusText');

      var vote0 = gameState.mgVotes[0];
      var vote1 = gameState.mgVotes[1];
      var chosenOptionId = vote0;

      if (vote0 === vote1) {
        statusText.textContent = '✨ ¡Ambos habéis coincidido en el voto!';
      } else {
        var coinToss = Math.random() < 0.5;
        chosenOptionId = coinToss ? vote0 : vote1;
        var chosenPlayerName = coinToss ? gameState.players[0].name : gameState.players[1].name;
        statusText.textContent = '⚔️ Desempate: ¡La suerte favorece el voto de ' + chosenPlayerName + '!';
      }

      var chosenOpt = gameState.mgVoteOptions.find(function (o) { return o.id === chosenOptionId; });
      if (!chosenOpt) {
        var catalog = window.PartyMinigames3D.getCatalog();
        chosenOpt = catalog.find(function (m) { return m.id === chosenOptionId; }) || catalog[0];
      }

      setTimeout(function () {
        modal.style.display = 'none';
        resolveChosenMinigameOption(chosenOpt);
      }, 700);
    }
  }

  function resolveChosenMinigameOption(opt) {
    var catalog = window.PartyMinigames3D.getCatalog();
    if (opt.id === 'random_mystery') {
      var mysteryPick = catalog[Math.floor(Math.random() * catalog.length)];
      playMinigameRoulette(mysteryPick, function () {
        // Al terminar el sorteo de la ruleta, inicia el juego directamente
        runMinigameSession(mysteryPick, false);
      });
    } else {
      var directMg = catalog.find(function (m) { return m.id === opt.id; }) || opt;
      // Inicia directamente el minijuego elegido sin pantalla intermedia innecesaria
      runMinigameSession(directMg, false);
    }
  }

  function playMinigameRoulette(targetMg, onComplete) {
    var catalog = window.PartyMinigames3D.getCatalog();
    var overlay = document.getElementById('mgRouletteOverlay');
    var titleEl = document.getElementById('mgRouletteTitle');
    overlay.style.display = 'flex';

    var count = 0;
    var maxSpins = 14;
    var interval = 75;

    function spin() {
      count++;
      var randomMg = catalog[Math.floor(Math.random() * catalog.length)];
      titleEl.textContent = randomMg.title;
      if (window.PartyAudio) window.PartyAudio.playRouletteTick();

      if (count < maxSpins) {
        interval += 10;
        setTimeout(spin, interval);
      } else {
        titleEl.textContent = targetMg.title;
        titleEl.style.color = '#ffe600';
        if (window.PartyAudio) window.PartyAudio.playMinigameStart();
        setTimeout(function () {
          overlay.style.display = 'none';
          titleEl.style.color = '#fff';
          onComplete();
        }, 900);
      }
    }

    spin();
  }

  function openMinigameIntroModal(mgCfg, isFreePlay) {
    if (window.PartyAudio) window.PartyAudio.playMinigameStart();
    document.getElementById('hudBottomBar').style.display = 'none';

    gameState.activeMgCfg = mgCfg;
    gameState.mgReadyFlags = { 0: false, 1: false };

    var modal = document.getElementById('minigameIntroModal');
    document.getElementById('mgIntroTitle').textContent = mgCfg.title;
    document.getElementById('mgIntroDesc').textContent = mgCfg.desc;

    var startBtn = document.getElementById('startMgNowBtn');
    startBtn.disabled = false;
    startBtn.textContent = gameState.isOnline && !isFreePlay
      ? '🚀 ¡ESTOY LISTO!'
      : '🚀 ¡A JUGAR!';

    modal.style.display = 'flex';

    startBtn.onclick = function () {
      if (gameState.isOnline && !isFreePlay) {
        startBtn.disabled = true;
        startBtn.textContent = '⏳ Esperando al otro móvil...';
        gameState.mgReadyFlags[gameState.myPlayerIdx] = true;
        sendPartyNet('MG_READY', { playerIdx: gameState.myPlayerIdx });
        checkBothPlayersReadyForMg();
      } else {
        modal.style.display = 'none';
        runMinigameSession(mgCfg, isFreePlay);
      }
    };
  }

  function checkBothPlayersReadyForMg() {
    if (gameState.mgReadyFlags[0] && gameState.mgReadyFlags[1] && gameState.activeMgCfg) {
      var mg = gameState.activeMgCfg;
      gameState.activeMgCfg = null;
      document.getElementById('minigameIntroModal').style.display = 'none';
      runMinigameSession(mg, false);
    }
  }

  var lastCountdownBeepVal = -1;
  var countdownGoHideTimer = null;

  function showMinigameCountdown(mgCfg) {
    var overlay = document.getElementById('mgCountdownOverlay');
    var titleEl = document.getElementById('mgCountdownTitle');
    var tipEl = document.getElementById('mgCountdownTip');
    var numEl = document.getElementById('mgCountdownNumber');
    if (!overlay || !numEl) return;

    if (countdownGoHideTimer) {
      clearTimeout(countdownGoHideTimer);
      countdownGoHideTimer = null;
    }

    titleEl.textContent = mgCfg.title || '🕹️ Minijuego';
    tipEl.textContent = mgCfg.desc || '¡Prepárate para competir!';
    numEl.className = 'mg-countdown-number';
    numEl.textContent = '3';
    lastCountdownBeepVal = 3;
    overlay.style.display = 'flex';
    if (window.PartyAudio && typeof window.PartyAudio.playCountdownBeep === 'function') {
      try { window.PartyAudio.playCountdownBeep(false); } catch (e) {}
    }
  }

  function showMinigameSummaryModal(mgCfg, result, isFreePlay) {
    var modal = document.getElementById('minigameSummaryModal');
    if (!modal) {
      if (isFreePlay) {
        document.getElementById('freeMinigamesModal').style.display = 'flex';
      } else {
        advanceToNextRoundOrFinish();
      }
      return;
    }

    var badgeEl = document.getElementById('mgSumGameBadge');
    var iconEl = document.getElementById('mgSumWinnerIcon');
    var titleEl = document.getElementById('mgSumWinnerTitle');
    var subEl = document.getElementById('mgSumWinnerSub');
    var p1Card = document.getElementById('mgSumP1Card');
    var p2Card = document.getElementById('mgSumP2Card');
    var p1ScoreEl = document.getElementById('mgSumP1Score');
    var p2ScoreEl = document.getElementById('mgSumP2Score');
    var p1RewardEl = document.getElementById('mgSumP1Reward');
    var p2RewardEl = document.getElementById('mgSumP2Reward');
    var standingsEl = document.getElementById('mgSumStandings');
    var continueBtn = document.getElementById('mgSumContinueBtn');
    var replayBtn = document.getElementById('mgSumReplayBtn');

    badgeEl.textContent = result.minigameTitle || mgCfg.title || '🕹️ Resultado del Minijuego';
    p1Card.classList.remove('winner');
    p2Card.classList.remove('winner');

    var p1Win = result.winner === 'pinchi';
    var p2Win = result.winner === 'chimpi';
    var reward = result.reward || 10;

    var p1Reward = p1Win ? reward : (p2Win ? 0 : 5);
    var p2Reward = p2Win ? reward : (p1Win ? 0 : 5);

    if (p1Win) {
      p1Card.classList.add('winner');
      iconEl.textContent = '🐧🏆';
      titleEl.textContent = '¡PINCHI GANA EL MINIJUEGO!';
      subEl.textContent = isFreePlay
        ? '¡Victoria fantástica de Pinchi!'
        : 'Pinchi se lleva +' + reward + ' 💰 de premio';
    } else if (p2Win) {
      p2Card.classList.add('winner');
      iconEl.textContent = '🐷🏆';
      titleEl.textContent = '¡CHIMPI GANA EL MINIJUEGO!';
      subEl.textContent = isFreePlay
        ? '¡Victoria fantástica de Chimpi!'
        : 'Chimpi se lleva +' + reward + ' 💰 de premio';
    } else {
      p1Card.classList.add('winner');
      p2Card.classList.add('winner');
      iconEl.textContent = '🤝✨';
      titleEl.textContent = '¡EMPATE ÉPICO!';
      subEl.textContent = isFreePlay
        ? '¡Los dos habéis estado igualados!'
        : 'Ambos jugadores reciben +5 💰';
    }

    var s1 = typeof result.p1Score === 'number' ? result.p1Score : 0;
    var s2 = typeof result.p2Score === 'number' ? result.p2Score : 0;
    if (s1 === 0 && s2 === 0 && (result.p1Fallen || result.p2Fallen)) {
      p1ScoreEl.textContent = result.p1Fallen ? '💥 Eliminada' : '✅ En pie';
      p2ScoreEl.textContent = result.p2Fallen ? '💥 Eliminado' : '✅ En pie';
    } else {
      p1ScoreEl.textContent = s1 + ' pts';
      p2ScoreEl.textContent = s2 + ' pts';
    }

    if (isFreePlay) {
      p1RewardEl.textContent = p1Win ? '🥇 1.º Puesto' : (p2Win ? '🥈 2.º Puesto' : '🤝 Empate');
      p2RewardEl.textContent = p2Win ? '🥇 1.º Puesto' : (p1Win ? '🥈 2.º Puesto' : '🤝 Empate');
      standingsEl.style.display = 'none';
      continueBtn.textContent = '🔙 Elegir otro juego';
      replayBtn.style.display = 'block';
    } else {
      p1RewardEl.textContent = '+' + p1Reward + ' 💰';
      p2RewardEl.textContent = '+' + p2Reward + ' 💰';
      standingsEl.style.display = 'block';
      standingsEl.innerHTML =
        '<b>📊 Marcador de la Fiesta (Ronda ' + gameState.currentTurn + '/' + gameState.maxTurns + ')</b><br>' +
        '🐧 Pinchi: <b>' + gameState.players[0].stars + ' ⭐</b> · ' + gameState.players[0].coins + ' 💰<br>' +
        '🐷 Chimpi: <b>' + gameState.players[1].stars + ' ⭐</b> · ' + gameState.players[1].coins + ' 💰';
      continueBtn.textContent = gameState.currentTurn >= gameState.maxTurns
        ? '👑 Ver Ceremonia Final'
        : '▶️ Continuar a la Ronda ' + (gameState.currentTurn + 1);
      replayBtn.style.display = 'none';
    }

    continueBtn.onclick = function () {
      if (window.PartyAudio && typeof window.PartyAudio.playClick === 'function') {
        try { window.PartyAudio.playClick(); } catch (e) {}
      }
      modal.style.display = 'none';
      if (isFreePlay) {
        document.getElementById('freeMinigamesModal').style.display = 'flex';
      } else {
        advanceToNextRoundOrFinish();
      }
    };

    replayBtn.onclick = function () {
      if (window.PartyAudio && typeof window.PartyAudio.playClick === 'function') {
        try { window.PartyAudio.playClick(); } catch (e) {}
      }
      modal.style.display = 'none';
      runMinigameSession(mgCfg, true);
    };

    modal.style.display = 'flex';
  }

  function runMinigameSession(mgCfg, isFreePlay) {
    // Cerrar forzosamente cualquier modal u overlay previo para dejar el escenario 3D 100% visible
    [
      'minigameVoteModal', 'minigameIntroModal', 'minigameSummaryModal', 'freeMinigamesModal', 'mainMenuModal',
      'podiumModal', 'hudBottomBar', 'mgRouletteOverlay', 'shopModal', 'starModal',
      'forkModal', 'duelModal', 'booModal'
    ].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    gameState.mode = isFreePlay ? 'free_minigame' : 'minigame';
    gameState.cameraMode = 'minigame';

    document.getElementById('minigameHud').style.display = 'flex';
    document.getElementById('minigameControlsOverlay').style.display = 'flex';
    if (window.PartySpeakers) window.PartySpeakers.hide();
    showMinigameCountdown(mgCfg);

    window.PartyMinigames3D.startMinigame(
      mgCfg.id,
      {
        isTwoPlayer: gameState.isTwoPlayer,
        isOnline: gameState.isOnline && !isFreePlay,
        myPlayerIdx: gameState.myPlayerIdx,
        sendNet: sendPartyNet
      },
      function (result) {
        document.getElementById('minigameHud').style.display = 'none';
        document.getElementById('minigameControlsOverlay').style.display = 'none';
        var cdOverlay = document.getElementById('mgCountdownOverlay');
        if (cdOverlay) cdOverlay.style.display = 'none';

        if (isFreePlay) {
          gameState.mode = 'menu';
          if (window.PartyAudio && typeof window.PartyAudio.playStarFanfare === 'function') {
            try { window.PartyAudio.playStarFanfare(); } catch (e) {}
          }
          showMinigameSummaryModal(mgCfg, result, true);
          return;
        }

        gameState.mode = 'board';
        gameState.cameraMode = 'follow';

        var activeP = gameState.players[gameState.activePlayerIdx];
        if (activeP && activeP.mesh) {
          var px = activeP.mesh.position.x;
          var pz = activeP.mesh.position.z;
          camTargetPos.set(px * 0.75, 14.5, pz * 0.75 + 13.5);
          camLookAt.set(px, 1.2, pz);
          currentLookAt.set(px, 1.2, pz);
          camera.position.set(px * 0.75, 14.5, pz * 0.75 + 13.5);
          camera.lookAt(px, 1.2, pz);
        }

        if (result.winner === 'pinchi') {
          gameState.players[0].coins += result.reward;
          gameState.players[0].totalCoinsEarned += result.reward;
          gameState.players[0].minigamesWon += 1;
          if (window.PartySpeakers) window.PartySpeakers.say('mg_win', { player: 'Pinchi 🐧' });
        } else if (result.winner === 'chimpi') {
          gameState.players[1].coins += result.reward;
          gameState.players[1].totalCoinsEarned += result.reward;
          gameState.players[1].minigamesWon += 1;
          if (window.PartySpeakers) window.PartySpeakers.say('mg_win', { player: 'Chimpi 🐷' });
        } else {
          gameState.players[0].coins += 5;
          gameState.players[1].coins += 5;
          if (window.PartySpeakers) window.PartySpeakers.say('mg_tie');
        }

        if (window.PartyAudio) window.PartyAudio.playStarFanfare();
        updateHUD();
        showMinigameSummaryModal(mgCfg, result, false);
      }
    );
  }

  function updateMinigameHUD() {
    var timerEl = document.getElementById('mgTimerText');
    var scoreEl = document.getElementById('mgScoreText');
    if (!timerEl || !scoreEl || !window.PartyMinigames3D) return;

    var st = window.PartyMinigames3D.getState();
    if (!st) return;

    var cdOverlay = document.getElementById('mgCountdownOverlay');
    var cdNumEl = document.getElementById('mgCountdownNumber');
    if (cdOverlay && cdNumEl) {
      if (st.countdown > 0) {
        var ceilVal = Math.ceil(st.countdown);
        if (ceilVal !== lastCountdownBeepVal && ceilVal >= 1) {
          lastCountdownBeepVal = ceilVal;
          cdNumEl.className = 'mg-countdown-number';
          cdNumEl.textContent = String(ceilVal);
          if (window.PartyAudio && typeof window.PartyAudio.playCountdownBeep === 'function') {
            try { window.PartyAudio.playCountdownBeep(false); } catch (e) {}
          }
        }
      } else if (lastCountdownBeepVal !== 0 && cdOverlay.style.display !== 'none') {
        lastCountdownBeepVal = 0;
        cdNumEl.className = 'mg-countdown-number go';
        cdNumEl.textContent = '¡YA!';
        if (window.PartyAudio && typeof window.PartyAudio.playCountdownBeep === 'function') {
          try { window.PartyAudio.playCountdownBeep(true); } catch (e) {}
        }
        countdownGoHideTimer = setTimeout(function () {
          cdOverlay.style.display = 'none';
        }, 550);
      }
    }

    timerEl.textContent = '⏱️ ' + Math.max(0, Math.ceil(st.timeLeft)) + 's';
    scoreEl.textContent = '🐧 ' + st.p1.score + '  vs  ' + st.p2.score + ' 🐷';
  }

  function advanceToNextRoundOrFinish() {
    if (gameState.currentTurn >= gameState.maxTurns) {
      triggerFinalBonusCeremony();
    } else {
      gameState.currentTurn += 1;
      gameState.activePlayerIdx = 0;
      document.getElementById('hudBottomBar').style.display = 'flex';
      updateHUD();
      beginPlayerTurn();
    }
  }

  // --------------------------------------------------------------------------
  // CEREMONIA FINAL, PODIO Y COFRE DE VALES
  // --------------------------------------------------------------------------
  function triggerFinalBonusCeremony() {
    gameState.mode = 'gameover';
    document.getElementById('hudBottomBar').style.display = 'none';

    var p0 = gameState.players[0];
    var p1 = gameState.players[1];
    var bonusLog = [];

    if (p0.minigamesWon > p1.minigamesWon) {
      p0.stars += 1;
      bonusLog.push('🕹️ <b>Estrella de Minijuegos (+1 ⭐):</b> Pinchi 🐧 (' + p0.minigamesWon + ' victorias)');
    } else if (p1.minigamesWon > p0.minigamesWon) {
      p1.stars += 1;
      bonusLog.push('🕹️ <b>Estrella de Minijuegos (+1 ⭐):</b> Chimpi 🐷 (' + p1.minigamesWon + ' victorias)');
    } else {
      p0.stars += 1;
      p1.stars += 1;
      bonusLog.push('🕹️ <b>Estrella de Minijuegos (+1 ⭐ a ambos):</b> ¡Empate en minijuegos!');
    }

    if (p0.totalCoinsEarned >= p1.totalCoinsEarned) {
      p0.stars += 1;
      bonusLog.push('💰 <b>Estrella Millonaria (+1 ⭐):</b> Pinchi 🐧 (' + p0.totalCoinsEarned + ' 💰 acumuladas)');
    } else {
      p1.stars += 1;
      bonusLog.push('💰 <b>Estrella Millonaria (+1 ⭐):</b> Chimpi 🐷 (' + p1.totalCoinsEarned + ' 💰 acumuladas)');
    }

    updateHUD();
    if (window.PartyAudio) window.PartyAudio.playStarFanfare();
    if (window.PartySpeakers) window.PartySpeakers.say('podium');

    var winner = p0;
    var isTie = false;
    if (p1.stars > p0.stars || (p1.stars === p0.stars && p1.coins > p0.coins)) {
      winner = p1;
    } else if (p0.stars === p1.stars && p0.coins === p1.coins) {
      isTie = true;
    }

    var podiumModal = document.getElementById('podiumModal');
    document.getElementById('podiumWinnerIcon').textContent = isTie ? '🐧💖🐷' : (winner.icon + '👑');
    document.getElementById('podiumWinnerTitle').textContent = isTie
      ? '¡¡SUPER EMPATE ROMÁNTICO!!'
      : '¡¡' + winner.name.toUpperCase() + ' ES LA SUPERESTRELLA DE CUMPLE!!';

    document.getElementById('podiumBonusList').innerHTML = bonusLog.join('<br><br>');
    document.getElementById('podiumFinalTable').innerHTML =
      '🐧 <b>Pinchi:</b> ' + p0.stars + ' ⭐ | ' + p0.coins + ' 💰<br>' +
      '🐷 <b>Chimpi:</b> ' + p1.stars + ' ⭐ | ' + p1.coins + ' 💰';

    // Reiniciar cofre de vales
    document.getElementById('openChestBtn').style.display = 'block';
    document.getElementById('chestVoucherDisplay').style.display = 'none';

    podiumModal.style.display = 'flex';
  }

  // --------------------------------------------------------------------------
  // REACCIONES Y EMOTES EN TIEMPO REAL
  // --------------------------------------------------------------------------
  function triggerEmoteVisual(playerIdx, emoteType) {
    var p = gameState.players[playerIdx];
    var isPinchi = playerIdx === 0;
    var bubbleId = isPinchi ? 'emoteBubblePinchi' : 'emoteBubbleChimpi';
    var bubble = document.getElementById(bubbleId);
    if (!bubble) return;

    var textMap = {
      pio: isPinchi ? '¡Pío pío! 🐧' : '¡Pío! 🐧',
      oink: !isPinchi ? '¡Oink oink! 🐷' : '¡Oink! 🐷',
      laugh: '¡Jajajaja! 😂',
      noo: '¡¡Noooo!! 😱'
    };

    if (window.PartyAudio) {
      if (emoteType === 'pio') window.PartyAudio.playEmotePio();
      else if (emoteType === 'oink') window.PartyAudio.playEmoteOink();
      else if (emoteType === 'laugh') window.PartyAudio.playEmoteLaugh();
      else if (emoteType === 'noo') window.PartyAudio.playEmoteNoo();
    }

    // Pequeño salto del muñeco 3D
    if (p.mesh) {
      var origY = p.mesh.position.y;
      p.mesh.position.y += 0.9;
      setTimeout(function () {
        p.mesh.position.y = origY;
      }, 300);
    }

    bubble.textContent = textMap[emoteType] || '✨';
    bubble.style.display = 'block';
    bubble.style.animation = 'none';
    void bubble.offsetWidth;
    bubble.style.animation = 'popEmote 1.8s ease-out forwards';
    setTimeout(function () {
      bubble.style.display = 'none';
    }, 1800);
  }

  // --------------------------------------------------------------------------
  // CONTROLES Y JOYSTICK VIRTUAL
  // --------------------------------------------------------------------------
  function setupInputListeners() {
    window.addEventListener('keydown', function (e) {
      keysPressed[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        window.PartyMinigames3D.triggerDash(0);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        window.PartyMinigames3D.triggerDash(gameState.isTwoPlayer ? 1 : 0);
      }
    });

    window.addEventListener('keyup', function (e) {
      keysPressed[e.code] = false;
      syncKeyboardToInputState();
    });

    // Joystick Virtual 360°
    var zone = document.getElementById('joystickZone');
    var base = document.getElementById('joystickBase');
    var knob = document.getElementById('joystickKnob');
    var activeTouchId = null;
    var baseCenter = { x: 0, y: 0 };
    var maxRadius = 46;

    function handleJoystickStart(e) {
      var touch = e.changedTouches ? e.changedTouches[0] : e;
      activeTouchId = touch.identifier !== undefined ? touch.identifier : 'mouse';
      var rect = base.getBoundingClientRect();
      baseCenter.x = rect.left + rect.width / 2;
      baseCenter.y = rect.top + rect.height / 2;
      base.classList.add('active');
      handleJoystickMove(e);
    }

    function handleJoystickMove(e) {
      if (activeTouchId === null) return;
      var touch = null;
      if (e.changedTouches) {
        for (var i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === activeTouchId) {
            touch = e.changedTouches[i];
            break;
          }
        }
      } else {
        touch = e;
      }
      if (!touch) return;

      var dx = touch.clientX - baseCenter.x;
      var dy = touch.clientY - baseCenter.y;
      var dist = Math.hypot(dx, dy);

      var clampedDist = Math.min(dist, maxRadius);
      var nx = dist > 0.001 ? (dx / dist) * clampedDist : 0;
      var ny = dist > 0.001 ? (dy / dist) * clampedDist : 0;

      knob.style.transform = 'translate3d(' + nx.toFixed(1) + 'px,' + ny.toFixed(1) + 'px,0)';

      var normalizedX = maxRadius > 0 ? (nx / maxRadius) : 0;
      var normalizedZ = maxRadius > 0 ? (ny / maxRadius) : 0;

      inputState.p1.x = normalizedX;
      inputState.p1.z = normalizedZ;
    }

    function handleJoystickEnd(e) {
      activeTouchId = null;
      base.classList.remove('active');
      knob.style.transform = 'translate3d(0px,0px,0)';
      inputState.p1.x = 0;
      inputState.p1.z = 0;
    }

    zone.addEventListener('touchstart', handleJoystickStart, { passive: false });
    window.addEventListener('touchmove', handleJoystickMove, { passive: false });
    window.addEventListener('touchend', handleJoystickEnd, { passive: false });
    window.addEventListener('touchcancel', handleJoystickEnd, { passive: false });

    // Botón de acción táctil
    var actionBtn = document.getElementById('mgActionBtn');
    function triggerActionTouch(e) {
      if (e) e.preventDefault();
      window.PartyMinigames3D.triggerDash(gameState.myPlayerIdx);
    }
    actionBtn.addEventListener('touchstart', triggerActionTouch, { passive: false });
    actionBtn.addEventListener('mousedown', triggerActionTouch);

    document.getElementById('rollDiceBtn').onclick = triggerDiceRoll;

    document.getElementById('cameraToggleBtn').onclick = function () {
      if (window.PartyAudio) window.PartyAudio.playClick();
      gameState.cameraMode = gameState.cameraMode === 'follow' ? 'overview' : 'follow';
      this.textContent = gameState.cameraMode === 'overview' ? '🎯 Jugador' : '🗺️ Mapa';
    };

    document.getElementById('audioToggleBtn').onclick = function () {
      var enabled = window.PartyAudio.toggle();
      document.getElementById('audioToggleBtn').textContent = enabled ? '🔊' : '🔇';
    };

    document.getElementById('exitToMsnBtn').onclick = function () {
      exitToMSN();
    };
  }

  function syncKeyboardToInputState() {
    var kx1 = 0;
    var kz1 = 0;
    var allowArrowsOnP1 = !gameState.isTwoPlayer || gameState.isOnline;
    if (keysPressed['KeyA'] || (allowArrowsOnP1 && keysPressed['ArrowLeft'])) kx1 -= 1;
    if (keysPressed['KeyD'] || (allowArrowsOnP1 && keysPressed['ArrowRight'])) kx1 += 1;
    if (keysPressed['KeyW'] || (allowArrowsOnP1 && keysPressed['ArrowUp'])) kz1 -= 1;
    if (keysPressed['KeyS'] || (allowArrowsOnP1 && keysPressed['ArrowDown'])) kz1 += 1;

    if (kx1 !== 0 || kz1 !== 0) {
      inputState.p1.x = kx1;
      inputState.p1.z = kz1;
    }

    if (gameState.isTwoPlayer && !gameState.isOnline) {
      var kx2 = 0;
      var kz2 = 0;
      if (keysPressed['ArrowLeft']) kx2 -= 1;
      if (keysPressed['ArrowRight']) kx2 += 1;
      if (keysPressed['ArrowUp']) kz2 -= 1;
      if (keysPressed['ArrowDown']) kz2 += 1;
      inputState.p2.x = kx2;
      inputState.p2.z = kz2;
    }
  }

  function exitToMSN() {
    if (window.PartyAudio) window.PartyAudio.playClick();
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    } catch (e) {}

    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'CLOSE_PARTY_3D' }, '*');
    } else {
      window.location.href = '../index.html';
    }
  }

  // --------------------------------------------------------------------------
  // INTERFAZ GLOBAL PARA EL DOM
  // --------------------------------------------------------------------------
  window.PartyGameUI = {
    selectWorldTheme: function (theme, btn) {
      if (window.PartyAudio) window.PartyAudio.playClick();
      currentWorldTheme = theme;
      var buttons = btn.parentNode.querySelectorAll('.setup-opt-btn');
      buttons.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      buildBoardTheme(theme);
      placePlayersOnBoard();
    },
    selectPlayerMode: function (is2P, btn) {
      if (window.PartyAudio) window.PartyAudio.playClick();
      gameState.isOnline = false;
      gameState.isTwoPlayer = is2P;
      var buttons = btn.parentNode.querySelectorAll('.setup-opt-btn');
      buttons.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
    },
    selectTurnCount: function (turns, btn) {
      if (window.PartyAudio) window.PartyAudio.playClick();
      gameState.maxTurns = turns;
      var buttons = btn.parentNode.querySelectorAll('.setup-opt-btn');
      buttons.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
    },
    startPartyGame: function () {
      gameState.isOnline = false;
      try {
        var docEl = document.documentElement;
        if (docEl.requestFullscreen && !document.fullscreenElement) {
          docEl.requestFullscreen().catch(function () {});
        }
      } catch (e) {}
      startMatch();
    },
    inviteOnlineFromMenu: function () {
      if (window.parent && window.parent !== window && typeof window.parent.sendLiveGameInvite === 'function') {
        window.parent.sendLiveGameInvite('party3d', { partyTurns: gameState.maxTurns || 5, theme: currentWorldTheme });
        exitToMSN();
      }
    },
    openFreeMinigamesMenu: function () {
      if (window.PartyAudio) window.PartyAudio.playClick();
      document.getElementById('mainMenuModal').style.display = 'none';
      var modal = document.getElementById('freeMinigamesModal');
      var list = document.getElementById('freeMgList');
      list.innerHTML = '';

      window.PartyMinigames3D.getCatalog().forEach(function (mg) {
        var btn = document.createElement('button');
        btn.className = 'party-secondary-btn';
        btn.style.textAlign = 'left';
        btn.style.padding = '12px 16px';
        btn.innerHTML =
          '<div style="font-size:16px;font-weight:900;color:#ffe600;margin-bottom:3px;">' + mg.title + '</div>' +
          '<div style="font-size:12px;color:#e2e8f0;font-weight:600;">' + mg.desc + '</div>';
        btn.onclick = function () {
          modal.style.display = 'none';
          runMinigameSession(mg, true);
        };
        list.appendChild(btn);
      });

      modal.style.display = 'flex';
    },
    backToMainMenu: function () {
      if (window.PartyAudio) window.PartyAudio.playClick();
      document.getElementById('freeMinigamesModal').style.display = 'none';
      document.getElementById('podiumModal').style.display = 'none';
      document.getElementById('mainMenuModal').style.display = 'flex';
      gameState.mode = 'menu';
      checkParentLiveConnectionForMenu();
    },
    chooseForkPath: function (path) {
      document.getElementById('forkModal').style.display = 'none';
      sendPartyNet('FORK_CHOICE', { choice: path });
      var cb = gameState.pendingForkChoiceCb;
      gameState.pendingForkChoiceCb = null;
      if (typeof cb === 'function') cb(path);
    },
    selectDuelBet: function (bet, btn) {
      if (window.PartyAudio) window.PartyAudio.playClick();
      var buttons = btn.parentNode.querySelectorAll('.setup-opt-btn');
      buttons.forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      gameState.selectedDuelBet = bet;
    },
    executeDuelRoll: function () {
      var bet = gameState.selectedDuelBet;
      var activeP = gameState.players[gameState.activePlayerIdx];
      var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];

      var betAmount = 5;
      if (bet === 'all') {
        betAmount = Math.max(1, Math.min(activeP.coins, rival.coins));
      } else {
        betAmount = parseInt(bet, 10) || 5;
      }

      var seed = gameState.pendingTurnSeed || {};
      var p1Roll = typeof seed.duelP1Roll === 'number' ? seed.duelP1Roll : (Math.floor(Math.random() * 6) + 1);
      var p2Roll = typeof seed.duelP2Roll === 'number' ? seed.duelP2Roll : (Math.floor(Math.random() * 6) + 1);
      while (p1Roll === p2Roll) {
        p2Roll = Math.floor(Math.random() * 6) + 1;
      }
      var winnerIdx = p1Roll > p2Roll ? 0 : 1;

      var duelData = {
        bet: betAmount,
        winnerIdx: winnerIdx,
        p1Roll: p1Roll,
        p2Roll: p2Roll
      };

      if (gameState.isOnline) {
        sendPartyNet('DUEL_ROLL', duelData);
      }

      resolveDuelFromData(betAmount, winnerIdx, p1Roll, p2Roll);
    },
    executeBooAction: function (actionType) {
      document.getElementById('booModal').style.display = 'none';
      var amount = actionType === 'coins' ? (Math.floor(Math.random() * 6) + 7) : 0;
      if (gameState.isOnline) {
        sendPartyNet('BOO_ACTION', { actionType: actionType, amount: amount });
      }
      var cb = gameState.pendingBooDoneCb;
      gameState.pendingBooDoneCb = null;
      applyBooResult(actionType, amount, cb);
    },
    sendEmote: function (emoteType) {
      triggerEmoteVisual(gameState.myPlayerIdx, emoteType);
      if (gameState.isOnline) {
        sendPartyNet('PARTY_EMOTE', { playerIdx: gameState.myPlayerIdx, emoteType: emoteType });
      }
    },
    openWinnerChest: function () {
      if (window.PartyAudio) window.PartyAudio.playChestOpen();
      document.getElementById('openChestBtn').style.display = 'none';

      var voucher = BIRTHDAY_VOUCHERS[Math.floor(Math.random() * BIRTHDAY_VOUCHERS.length)];
      var card = document.getElementById('chestVoucherDisplay');
      card.innerHTML =
        '<div class="voucher-title">🎁 VALE DE CUMPLEAÑOS CANJEABLE 🎁</div>' +
        '<div class="voucher-text">' + voucher.title + '</div>' +
        '<div class="voucher-sub">' + voucher.text + '</div>' +
        '<button class="party-secondary-btn" style="margin-top:10px;font-size:12px;padding:6px;" onclick="PartyGameUI.openWinnerChest()">🎲 Sacar otro vale</button>';
      card.style.display = 'block';
    },
    exitToMSN: exitToMSN
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init3DEngine);
  } else {
    init3DEngine();
  }
})();
