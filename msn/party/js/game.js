// ============================================================================
// CHIMPI & PINCHI PARTY 3D - ORQUESTADOR PRINCIPAL (SOLITARIO, 2J Y ONLINE P2P)
// ============================================================================

(function () {
  var SHOP_ITEMS = [
    {
      id: 'ice_dice',
      name: 'Dado Helado ❄️',
      desc: 'Solo caras pares altas: 4, 6 u 8 pasos',
      icon: '❄️',
      price: 5,
      theme: 'ice',
      faces: [4, 4, 6, 6, 8, 8]
    },
    {
      id: 'acorn_dice',
      name: 'Dado Bellota 🌰',
      desc: 'Todo o nada: ¡saca 0 o vuela con 8, 9 o 10!',
      icon: '🌰',
      price: 5,
      theme: 'acorn',
      faces: [0, 7, 8, 9, 10, 10]
    },
    {
      id: 'double_dice',
      name: 'Super Dado Dorado ⚡',
      desc: 'Avanza entre 5 y 12 casillas de golpe',
      icon: '⚡',
      price: 8,
      theme: 'gold',
      faces: [5, 6, 8, 9, 11, 12]
    },
    {
      id: 'magnet',
      name: 'Imán Roba-Monedas 🧲',
      desc: 'Roba 5 💰 directamente a tu rival antes de tirar',
      icon: '🧲',
      price: 6,
      theme: 'normal',
      isInstantSteal: true
    }
  ];

  var urlParams = new URLSearchParams(window.location.search);
  var initialRol = urlParams.get('rol') === 'chimpi' ? 'chimpi' : 'pinchi';
  var startOnlineFromUrl = urlParams.get('online') === '1';
  var urlTurns = parseInt(urlParams.get('turns') || '5', 10) || 5;
  var urlStarTile = parseInt(urlParams.get('star') || '8', 10) || 8;

  var scene, camera, renderer, clock;
  var boardObj, pinchiMesh, chimpiMesh, dice3D;

  var gameState = {
    mode: 'menu', // 'menu', 'board', 'minigame', 'free_minigame', 'gameover'
    isTwoPlayer: false,
    isOnline: false,
    myRole: initialRol,
    myPlayerIdx: initialRol === 'chimpi' ? 1 : 0,
    maxTurns: urlTurns,
    currentTurn: 1,
    activePlayerIdx: 0, // 0 = Pinchi, 1 = Chimpi
    cameraMode: 'follow', // 'follow', 'overview', 'minigame'
    activeDiceItem: null,
    minigameQueueIdx: 0,
    pendingTurnSeed: null,
    pendingStarResumeCb: null,
    pendingShopDoneCb: null,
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
        isMoving: false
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
        isMoving: false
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
  // PUENTE DE RED WEBRTC P2P (CONEXIÓN ENTRE LOS 2 MÓVILES)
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

    boardObj = window.PartyBoard.buildWorld(scene);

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

    // Si se ha abierto directamente desde una Invitación Online aceptada en el MSN:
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

  function checkParentLiveConnectionForMenu() {
    try {
      if (window.parent && window.parent !== window) {
        var pWin = window.parent;
        var conn = (pWin.liveChimpi && pWin.liveChimpi.conn && pWin.liveChimpi.conn.open)
          ? pWin.liveChimpi.conn
          : (pWin._liveConnection && pWin._liveConnection.open ? pWin._liveConnection : null);
        var onlineInviteBtn = document.getElementById('menuOnlineInviteBtn');
        if (conn && onlineInviteBtn) {
          var opp = pWin._isChimpiMode ? 'Pinchi 🐧' : 'Chimpi 🐷';
          onlineInviteBtn.style.display = 'block';
          onlineInviteBtn.innerHTML = '🟢 ¡INVITAR A ' + opp.toUpperCase() + ' (ONLINE 2 MÓVILES)!';
        }
      }
    } catch (e) {}
  }

  function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function placePlayersOnBoard() {
    gameState.players.forEach(function (p, idx) {
      var tile = boardObj.tiles[p.tileIndex];
      var offsetAngle = idx === 0 ? -0.45 : 0.45;
      var ox = Math.cos(offsetAngle) * 0.46 * (idx === 0 ? -1 : 1);
      var oz = Math.sin(offsetAngle) * 0.35;
      p.mesh.position.set(tile.position.x + ox, tile.position.y, tile.position.z + oz);

      var nextTile = boardObj.tiles[(p.tileIndex + 1) % boardObj.tiles.length];
      p.mesh.lookAt(nextTile.position.x, p.mesh.position.y, nextTile.position.z);
    });
  }

  function generateRandomStarTileIndex(isInitial) {
    var currentStar = boardObj ? boardObj.getStarTileIndex() : -1;
    var candidates = [];
    for (var i = 2; i < boardObj.tiles.length; i++) {
      if (i !== currentStar && boardObj.tiles[i].type !== 'shop') {
        if (!isInitial || i >= 5) {
          candidates.push(i);
        }
      }
    }
    return candidates[Math.floor(Math.random() * candidates.length)] || 7;
  }

  function pickNewStarTile(isInitial, forcedIndex) {
    var chosen = typeof forcedIndex === 'number' ? forcedIndex : generateRandomStarTileIndex(isInitial);
    boardObj.setStarTile(chosen);
  }

  // --------------------------------------------------------------------------
  // BUCLE DE ANIMACIÓN 3D (60 FPS)
  // --------------------------------------------------------------------------
  function animateLoop() {
    requestAnimationFrame(animateLoop);
    var dt = Math.min(clock.getDelta(), 0.1);
    var elapsed = clock.getElapsedTime();

    if (boardObj) {
      boardObj.update(dt, elapsed);
    }

    if (gameState.mode === 'minigame' || gameState.mode === 'free_minigame') {
      syncKeyboardToInputState();
      window.PartyMinigames3D.update(dt, inputState);
      updateMinigameHUD();
    } else {
      gameState.players.forEach(function (p) {
        window.PartyModels.updateCharacterIdle(p.mesh, dt, p.isMoving);
      });
    }

    updateCameraPosition(dt, elapsed);
    renderer.render(scene, camera);
  }

  function updateCameraPosition(dt, elapsed) {
    if (gameState.mode === 'menu') {
      var angle = elapsed * 0.22;
      camTargetPos.set(Math.cos(angle) * 23, 13.5, Math.sin(angle) * 23);
      camLookAt.set(0, 1.8, 0);
    } else if (gameState.mode === 'minigame' || gameState.mode === 'free_minigame') {
      camTargetPos.set(0, 38.2, 11.2);
      camLookAt.set(0, 28.2, 0.5);
    } else if (gameState.cameraMode === 'overview') {
      camTargetPos.set(0, 27.5, 22.5);
      camLookAt.set(0, 0.5, 0);
    } else {
      var activeP = gameState.players[gameState.activePlayerIdx];
      if (activeP && activeP.mesh) {
        var pos = activeP.mesh.position;
        var radial = new THREE.Vector3(pos.x, 0, pos.z);
        if (radial.length() < 0.1) radial.set(0, 0, 1);
        radial.normalize();

        camTargetPos.set(
          pos.x + radial.x * 7.8,
          pos.y + 6.4,
          pos.z + radial.z * 7.8 + 2.2
        );
        camLookAt.set(pos.x, pos.y + 1.2, pos.z);
      }
    }

    camera.position.lerp(camTargetPos, Math.min(1, dt * 4.5));
    currentLookAt.lerp(camLookAt, Math.min(1, dt * 6.0));
    camera.lookAt(currentLookAt);
  }

  // --------------------------------------------------------------------------
  // GESTIÓN DE LA INTERFAZ Y FLUJO DE PARTIDA
  // --------------------------------------------------------------------------
  function updateHUD() {
    var p0 = gameState.players[0];
    var p1 = gameState.players[1];

    document.getElementById('pinchiStars').textContent = p0.stars;
    document.getElementById('pinchiCoins').textContent = p0.coins;
    document.getElementById('chimpiStars').textContent = p1.stars;
    document.getElementById('chimpiCoins').textContent = p1.coins;

    var p0ItemEl = document.getElementById('pinchiItemSlot');
    var p1ItemEl = document.getElementById('chimpiItemSlot');
    p0ItemEl.textContent = p0.item ? (p0.item.icon + ' ' + p0.item.name) : 'Sin objeto';
    p1ItemEl.textContent = p1.item ? (p1.item.icon + ' ' + p1.item.name) : 'Sin objeto';

    var card0 = document.getElementById('hudCardPinchi');
    var card1 = document.getElementById('hudCardChimpi');
    card0.classList.toggle('active-turn', gameState.activePlayerIdx === 0);
    card1.classList.toggle('active-turn', gameState.activePlayerIdx === 1);

    var onlineTag = '';
    if (gameState.isOnline) {
      onlineTag = ' • 🟢 ' + (gameState.myPlayerIdx === 0 ? 'ERES PINCHI 🐧' : 'ERES CHIMPI 🐷');
    }
    document.getElementById('turnBadgeText').textContent =
      'TURNO ' + gameState.currentTurn + ' / ' + gameState.maxTurns + onlineTag;

    var starIdx = boardObj ? boardObj.getStarTileIndex() : 0;
    var activeP = gameState.players[gameState.activePlayerIdx];
    var distToStar = (starIdx - activeP.tileIndex + boardObj.tiles.length) % boardObj.tiles.length;

    if (gameState.isOnline && !isMyOnlineTurn()) {
      document.getElementById('boardHelperText').innerHTML =
        '⏳ Esperando a que <b>' + activeP.icon + ' ' + activeP.name + '</b> juegue desde su móvil... (Estrella a ' + distToStar + ' pasos)';
    } else {
      document.getElementById('boardHelperText').innerHTML =
        '⭐ La Super Estrella está en la <b>Casilla #' + (starIdx + 1) + '</b> (a <b>' + distToStar + '</b> pasos de ' + activeP.name + ')';
    }

    var itemUseBar = document.getElementById('itemUseBar');
    itemUseBar.innerHTML = '';

    var canControlTurn = gameState.isOnline
      ? isMyOnlineTurn()
      : (gameState.activePlayerIdx === 0 || gameState.isTwoPlayer);

    if (canControlTurn && activeP.item && !activeP.isMoving && !gameState.activeDiceItem) {
      var btn = document.createElement('button');
      btn.className = 'use-item-btn';
      btn.textContent = '✨ Usar ' + activeP.item.icon + ' ' + activeP.item.name;
      btn.onclick = function () {
        sendPartyNet('USE_ITEM', {});
        activatePlayerItem(activeP, null, false);
      };
      itemUseBar.appendChild(btn);
    }
  }

  function showBanner(icon, title, subtitle, duration, cb) {
    var banner = document.getElementById('partyBanner');
    document.getElementById('bannerIcon').textContent = icon;
    document.getElementById('bannerTitle').textContent = title;
    document.getElementById('bannerSub').textContent = subtitle || '';
    banner.classList.add('show');

    setTimeout(function () {
      banner.classList.remove('show');
      if (typeof cb === 'function') setTimeout(cb, 220);
    }, duration || 1650);
  }

  function startMatch(forcedStarTile) {
    if (window.PartyAudio) window.PartyAudio.playStarFanfare();
    document.getElementById('mainMenuModal').style.display = 'none';
    document.getElementById('hudBottomBar').style.display = 'flex';

    gameState.mode = 'board';
    gameState.currentTurn = 1;
    gameState.activePlayerIdx = 0;
    gameState.cameraMode = 'follow';
    gameState.activeDiceItem = null;
    gameState.minigameQueueIdx = 0;

    gameState.players.forEach(function (p) {
      p.tileIndex = 0;
      p.coins = 10;
      p.stars = 0;
      p.minigamesWon = 0;
      p.totalCoinsEarned = 10;
      p.item = null;
      p.isMoving = false;
    });

    placePlayersOnBoard();
    pickNewStarTile(true, forcedStarTile);
    updateHUD();
    beginPlayerTurn();
  }

  function beginPlayerTurn() {
    var activeP = gameState.players[gameState.activePlayerIdx];
    gameState.activeDiceItem = null;
    gameState.pendingTurnSeed = null;
    gameState.cameraMode = 'follow';
    updateHUD();

    var rollBtn = document.getElementById('rollDiceBtn');
    rollBtn.disabled = true;

    var isAI = !gameState.isOnline && gameState.activePlayerIdx === 1 && !gameState.isTwoPlayer;
    var subtitle = '¡Prepárate para lanzar el dado 3D!';
    if (isAI) {
      subtitle = '¡Chimpi 🐷 está pensando su jugada!';
    } else if (gameState.isOnline) {
      subtitle = isMyOnlineTurn()
        ? '¡Es tu turno! Toca el botón para lanzar el dado 3D'
        : 'Viéndolo en directo desde el móvil de ' + activeP.name + ' ' + activeP.icon;
    }

    showBanner(activeP.icon, '¡TURNO DE ' + activeP.name.toUpperCase() + '!', subtitle, 1450, function () {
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

  function activatePlayerItem(player, afterCb) {
    if (!player.item) {
      if (afterCb) afterCb();
      return;
    }
    var item = player.item;
    player.item = null;

    if (item.isInstantSteal) {
      var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];
      var stolen = Math.min(5, rival.coins);
      rival.coins -= stolen;
      player.coins += stolen;
      player.totalCoinsEarned += stolen;
      if (window.PartyAudio) window.PartyAudio.playCoinGain();
      updateHUD();
      showBanner('🧲', '¡IMÁN ROBA-MONEDAS!', player.name + ' le ha robado ' + stolen + ' 💰 a ' + rival.name, 1600, afterCb);
    } else {
      gameState.activeDiceItem = item;
      if (window.PartyAudio) window.PartyAudio.playEventSurprise();
      updateHUD();
      showBanner(item.icon, '¡' + item.name.toUpperCase() + ' ACTIVADO!', item.desc, 1400, afterCb);
    }
  }

  function triggerDiceRoll() {
    var rollBtn = document.getElementById('rollDiceBtn');
    rollBtn.disabled = true;
    document.getElementById('itemUseBar').innerHTML = '';

    var diceItem = gameState.activeDiceItem;
    var possibleFaces = diceItem && diceItem.faces ? diceItem.faces : [1, 2, 3, 4, 5, 6];
    var theme = diceItem ? diceItem.theme : 'normal';
    var finalValue = possibleFaces[Math.floor(Math.random() * possibleFaces.length)];

    // Semilla determinista para eventos o duelos de este turno en modo Online
    var seed = {
      value: finalValue,
      theme: theme,
      eventRoll: Math.floor(Math.random() * 4),
      duelWin: Math.random() < 0.55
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

    var spinDuration = 1.05;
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

        dice3D.scale.set(1.35, 1.35, 1.35);
        setTimeout(function () {
          dice3D.scale.set(1, 1, 1);
        }, 180);

        setTimeout(function () {
          dice3D.visible = false;
          if (finalValue === 0) {
            showBanner('🌰', '¡OH NO! ¡UN CERO!', activeP.name + ' se distrajo comiendo bellotas y no avanza', 1700, function () {
              endPlayerTurn();
            });
          } else {
            movePlayerSteps(activeP, finalValue);
          }
        }, 850);
      }
    }

    spinStep();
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

      var nextIndex = (player.tileIndex + 1) % boardObj.tiles.length;
      var toTile = boardObj.tiles[nextIndex];

      var startPos = player.mesh.position.clone();
      var endPos = toTile.position.clone();
      player.mesh.lookAt(endPos.x, player.mesh.position.y, endPos.z);

      var hopProgress = 0;
      function animateHop() {
        hopProgress += 0.085;
        if (hopProgress >= 1) {
          player.tileIndex = nextIndex;
          player.mesh.position.copy(endPos);
          remainingSteps--;
          counterEl.textContent = remainingSteps > 0 ? remainingSteps : '✨';
          if (window.PartyAudio) window.PartyAudio.playStepHop(nextIndex);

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

  function resolveLandedTile(player) {
    var tile = boardObj.tiles[player.tileIndex];

    if (tile.type === 'blue' || tile.type === 'start') {
      player.coins += 3;
      player.totalCoinsEarned += 3;
      if (window.PartyAudio) window.PartyAudio.playCoinGain();
      updateHUD();
      showBanner('🔵', '+3 MONEDAS PARA ' + player.name.toUpperCase(), '¡Casilla Azul de la suerte!', 1350, endPlayerTurn);
    } else if (tile.type === 'red') {
      var lost = Math.min(3, player.coins);
      player.coins -= lost;
      if (window.PartyAudio) window.PartyAudio.playCoinLoss();
      updateHUD();
      showBanner('🔴', '-' + lost + ' MONEDAS...', '¡Casilla Roja resbaladiza!', 1350, endPlayerTurn);
    } else if (tile.type === 'event') {
      triggerRandomBoardEvent(player);
    } else if (tile.type === 'shop') {
      openShopForPlayer(player, endPlayerTurn);
    } else if (tile.type === 'duel') {
      triggerQuickDuel(player, endPlayerTurn);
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
      player.coins += 7;
      player.totalCoinsEarned += 7;
      updateHUD();
      showBanner('🎁', '¡TESORO DE CUMPLEAÑOS!', player.name + ' encuentra un cofre secreto con +7 💰', 1800, endPlayerTurn);
    } else if (roll === 1) {
      var steal = Math.min(4, rival.coins);
      rival.coins -= steal;
      player.coins += steal;
      player.totalCoinsEarned += steal;
      updateHUD();
      showBanner('⚡', '¡ZUMBIDO MSN SÍSMICO!', player.name + ' sacude el tablero y le quita ' + steal + ' 💰 a ' + rival.name, 1900, endPlayerTurn);
    } else if (roll === 2) {
      var starIdx = boardObj.getStarTileIndex();
      var targetIdx = (starIdx - 2 + boardObj.tiles.length) % boardObj.tiles.length;
      player.tileIndex = targetIdx;
      placePlayersOnBoard();
      updateHUD();
      showBanner('🛷', '¡TRINEO EXPRÉS!', '¡Un atajo polar deja a ' + player.name + ' a solo 2 casillas de la Estrella!', 1950, endPlayerTurn);
    } else {
      player.coins += 4;
      rival.coins += 4;
      player.totalCoinsEarned += 4;
      rival.totalCoinsEarned += 4;
      updateHUD();
      showBanner('🎂', '¡LLUVIA DULCE DE CUMPLE!', '¡Pinchi 🐧 y Chimpi 🐷 reciben +4 💰 cada uno!', 1800, endPlayerTurn);
    }
  }

  function triggerQuickDuel(player, doneCb) {
    if (window.PartyAudio) window.PartyAudio.playEventSurprise();
    var rival = gameState.players[gameState.activePlayerIdx === 0 ? 1 : 0];
    var pWins = (gameState.pendingTurnSeed && typeof gameState.pendingTurnSeed.duelWin === 'boolean')
      ? gameState.pendingTurnSeed.duelWin
      : (Math.random() < 0.55);
    var winner = pWins ? player : rival;
    var loser = pWins ? rival : player;
    var pot = Math.min(5, loser.coins);

    loser.coins -= pot;
    winner.coins += pot + 2;
    winner.totalCoinsEarned += pot + 2;
    updateHUD();

    showBanner(
      '⚔️',
      '¡DUELO CARA A CARA!',
      winner.icon + ' ' + winner.name + ' gana el duelo relámpago y se lleva +' + (pot + 2) + ' 💰',
      2000,
      doneCb
    );
  }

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
        player.icon + ' ' + player.name + ' está eligiendo un objeto en su móvil...</div>';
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
  // MINIJUEGOS 3D DE FIN DE RONDA Y SINCRONIZACIÓN DE SALIDA
  // --------------------------------------------------------------------------
  function launchEndOfRoundMinigame() {
    var catalog = window.PartyMinigames3D.getCatalog();
    var chosenMg = catalog[gameState.minigameQueueIdx % catalog.length];
    gameState.minigameQueueIdx++;

    openMinigameIntroModal(chosenMg, false);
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

  function runMinigameSession(mgCfg, isFreePlay) {
    gameState.mode = isFreePlay ? 'free_minigame' : 'minigame';
    gameState.cameraMode = 'minigame';

    document.getElementById('minigameHud').style.display = 'flex';
    document.getElementById('minigameControlsOverlay').style.display = 'flex';

    window.PartyMinigames3D.startMinigame(
      mgCfg.id,
      {
        scene: scene,
        pinchiMesh: pinchiMesh,
        chimpiMesh: chimpiMesh,
        isTwoPlayer: gameState.isTwoPlayer,
        isOnline: gameState.isOnline && !isFreePlay,
        myPlayerIdx: gameState.myPlayerIdx,
        sendNet: sendPartyNet
      },
      function (result) {
        document.getElementById('minigameHud').style.display = 'none';
        document.getElementById('minigameControlsOverlay').style.display = 'none';

        if (isFreePlay) {
          gameState.mode = 'menu';
          placePlayersOnBoard();
          var winTxt = result.winner === 'pinchi' ? '¡Gana Pinchi 🐧!' : (result.winner === 'chimpi' ? '¡Gana Chimpi 🐷!' : '¡Empate épico!');
          showBanner('🏆', winTxt, result.minigameTitle, 2000, function () {
            document.getElementById('freeMinigamesModal').style.display = 'flex';
          });
          return;
        }

        gameState.mode = 'board';
        gameState.cameraMode = 'follow';

        var titleMsg = '¡EMPATE EN EL MINIJUEGO!';
        var subMsg = 'Ambos jugadores reciben +5 💰';
        if (result.winner === 'pinchi') {
          gameState.players[0].coins += result.reward;
          gameState.players[0].totalCoinsEarned += result.reward;
          gameState.players[0].minigamesWon += 1;
          titleMsg = '🐧 ¡PINCHI GANA EL MINIJUEGO!';
          subMsg = 'Pinchi se lleva el premio de +' + result.reward + ' 💰';
        } else if (result.winner === 'chimpi') {
          gameState.players[1].coins += result.reward;
          gameState.players[1].totalCoinsEarned += result.reward;
          gameState.players[1].minigamesWon += 1;
          titleMsg = '🐷 ¡CHIMPI GANA EL MINIJUEGO!';
          subMsg = 'Chimpi se lleva el premio de +' + result.reward + ' 💰';
        } else {
          gameState.players[0].coins += 5;
          gameState.players[1].coins += 5;
        }

        if (window.PartyAudio) window.PartyAudio.playStarFanfare();
        updateHUD();

        showBanner('🏆', titleMsg, subMsg, 2200, function () {
          advanceToNextRoundOrFinish();
        });
      }
    );
  }

  function updateMinigameHUD() {
    var timerEl = document.getElementById('mgTimerText');
    var scoreEl = document.getElementById('mgScoreText');
    if (!timerEl || !scoreEl || !window.PartyMinigames3D) return;

    var st = window.PartyMinigames3D.getState();
    if (!st) return;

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
  // CEREMONIA FINAL DE SUPERESTRELLAS Y PODIO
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

    podiumModal.style.display = 'flex';
  }

  // --------------------------------------------------------------------------
  // CONTROLES TÁCTILES Y TECLADO
  // --------------------------------------------------------------------------
  function setupInputListeners() {
    window.addEventListener('keydown', function (e) {
      keysPressed[e.code] = true;
      if (e.code === 'Space') {
        var idx = gameState.isOnline ? gameState.myPlayerIdx : 0;
        window.PartyMinigames3D.triggerDash(idx, false);
      } else if (e.code === 'Enter') {
        window.PartyMinigames3D.triggerDash(1, false);
      }
    });

    window.addEventListener('keyup', function (e) {
      keysPressed[e.code] = false;
    });

    // Joystick Analógico Virtual 360° para pantalla táctil y ratón
    var joystickZone = document.getElementById('joystickZone');
    var joystickBase = document.getElementById('joystickBase');
    var joystickKnob = document.getElementById('joystickKnob');

    if (joystickZone && joystickBase && joystickKnob) {
      var isDraggingJoy = false;
      var joyTouchId = null;
      var maxRadius = 42;

      var processJoystickMove = function (clientX, clientY) {
        var rect = joystickBase.getBoundingClientRect();
        var centerX = rect.left + rect.width / 2;
        var centerY = rect.top + rect.height / 2;

        var dx = clientX - centerX;
        var dy = clientY - centerY;
        var dist = Math.hypot(dx, dy);

        var clampedDist = Math.min(dist, maxRadius);
        var angle = Math.atan2(dy, dx);

        var knobX = Math.cos(angle) * clampedDist;
        var knobY = Math.sin(angle) * clampedDist;

        joystickKnob.style.transform = 'translate3d(' + knobX.toFixed(1) + 'px, ' + knobY.toFixed(1) + 'px, 0)';

        var norm = clampedDist / maxRadius;
        inputState.p1.x = Number((Math.cos(angle) * norm).toFixed(3));
        inputState.p1.z = Number((Math.sin(angle) * norm).toFixed(3));
      };

      var resetJoystick = function () {
        isDraggingJoy = false;
        joyTouchId = null;
        joystickBase.classList.remove('active');
        joystickKnob.style.transition = 'transform 0.15s ease-out';
        joystickKnob.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(function () {
          if (!isDraggingJoy && joystickKnob) {
            joystickKnob.style.transition = '';
          }
        }, 160);
        inputState.p1.x = 0;
        inputState.p1.z = 0;
      };

      // Eventos táctiles para móviles iOS y Android
      joystickZone.addEventListener('touchstart', function (ev) {
        ev.preventDefault();
        if (isDraggingJoy) return;
        var touch = ev.changedTouches[0];
        joyTouchId = touch.identifier;
        isDraggingJoy = true;
        joystickKnob.style.transition = '';
        joystickBase.classList.add('active');
        processJoystickMove(touch.clientX, touch.clientY);
      }, { passive: false });

      window.addEventListener('touchmove', function (ev) {
        if (!isDraggingJoy) return;
        for (var i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === joyTouchId) {
            ev.preventDefault();
            processJoystickMove(ev.changedTouches[i].clientX, ev.changedTouches[i].clientY);
            break;
          }
        }
      }, { passive: false });

      window.addEventListener('touchend', function (ev) {
        if (!isDraggingJoy) return;
        for (var i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === joyTouchId) {
            resetJoystick();
            break;
          }
        }
      });

      window.addEventListener('touchcancel', function (ev) {
        if (!isDraggingJoy) return;
        for (var i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === joyTouchId) {
            resetJoystick();
            break;
          }
        }
      });

      // Compatibilidad con ratón para pruebas en escritorio
      joystickZone.addEventListener('mousedown', function (ev) {
        ev.preventDefault();
        isDraggingJoy = true;
        joyTouchId = null;
        joystickKnob.style.transition = '';
        joystickBase.classList.add('active');
        processJoystickMove(ev.clientX, ev.clientY);
      });

      window.addEventListener('mousemove', function (ev) {
        if (!isDraggingJoy || joyTouchId !== null) return;
        processJoystickMove(ev.clientX, ev.clientY);
      });

      window.addEventListener('mouseup', function () {
        if (isDraggingJoy && joyTouchId === null) {
          resetJoystick();
        }
      });
    }

    var dashBtn = document.getElementById('mgActionBtn');
    if (dashBtn) {
      var onDash = function (ev) {
        if (ev) ev.preventDefault();
        var myIdx = gameState.isOnline ? gameState.myPlayerIdx : 0;
        window.PartyMinigames3D.triggerDash(myIdx, false);
      };
      dashBtn.addEventListener('touchstart', onDash, { passive: false });
      dashBtn.addEventListener('mousedown', onDash);
    }

    document.getElementById('rollDiceBtn').onclick = function () {
      triggerDiceRoll();
    };

    document.getElementById('cameraToggleBtn').onclick = function () {
      if (window.PartyAudio) window.PartyAudio.playClick();
      gameState.cameraMode = gameState.cameraMode === 'follow' ? 'overview' : 'follow';
      document.getElementById('cameraToggleBtn').textContent =
        gameState.cameraMode === 'overview' ? '🎥 Seguir' : '🗺️ Mapa';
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

  window.PartyGameUI = {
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
        window.parent.sendLiveGameInvite('party3d', { partyTurns: gameState.maxTurns || 5 });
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
          openMinigameIntroModal(mg, true);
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
    exitToMSN: exitToMSN
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init3DEngine);
  } else {
    init3DEngine();
  }
})();
