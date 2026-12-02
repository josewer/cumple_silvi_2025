// ============================================================================
// CHIMPI & PINCHI PARTY 3D - ORQUESTADOR DE MINIJUEGOS (ESCENA INDEPENDIENTE)
// ============================================================================

(function () {
  var catalogList = [];
  var catalogMap = {};
  var activeState = null;
  var nextHazardUid = 1;

  var mgScene = null;
  var mgCamera = null;

  function initMinigame3DScene() {
    if (mgScene) return;
    mgScene = new THREE.Scene();
    mgScene.background = new THREE.Color(0x0a1128);

    var aspect = window.innerWidth / window.innerHeight;
    mgCamera = new THREE.PerspectiveCamera(46, aspect, 0.1, 100);
    mgCamera.position.set(0, 11, 13);
    mgCamera.lookAt(0, 0, 0);

    // Iluminación mate suave sin brillos plásticos
    var hemi = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.75);
    mgScene.add(hemi);

    var dirLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
    dirLight.position.set(6, 16, 10);
    dirLight.castShadow = true;
    mgScene.add(dirLight);
  }

  var PartyMinigames3D = {
    registerMinigame: function (def) {
      if (!def || !def.id) return;
      if (!catalogMap[def.id]) {
        catalogMap[def.id] = def;
        catalogList.push(def);
      } else {
        catalogMap[def.id] = def;
        for (var i = 0; i < catalogList.length; i++) {
          if (catalogList[i].id === def.id) {
            catalogList[i] = def;
            break;
          }
        }
      }
    },

    getCatalog: function () {
      return catalogList;
    },

    getMinigame: function (id) {
      return catalogMap[id] || catalogList[0] || null;
    },

    getState: function () {
      return activeState;
    },

    getMinigameScene: function () {
      initMinigame3DScene();
      return mgScene;
    },

    getMinigameCamera: function () {
      initMinigame3DScene();
      return mgCamera;
    },

    handleResize: function () {
      if (mgCamera) {
        mgCamera.aspect = window.innerWidth / window.innerHeight;
        mgCamera.updateProjectionMatrix();
      }
    },

    getNextHazardUid: function () {
      return nextHazardUid++;
    },

    startMinigame: function (mgId, context, onComplete) {
      initMinigame3DScene();
      var mod = this.getMinigame(mgId);
      if (!mod) {
        console.warn('Minijuego 3D no encontrado:', mgId);
        return null;
      }

      // Limpiar elementos de partidas anteriores en la escena del minijuego
      if (activeState && activeState.arenaRoot) {
        mgScene.remove(activeState.arenaRoot);
      }

      var arenaRoot = new THREE.Group();
      arenaRoot.position.set(0, 0, 0);
      mgScene.add(arenaRoot);

      var platform = (typeof mod.createPlatform === 'function') ? mod.createPlatform() : new THREE.Group();
      arenaRoot.add(platform);

      // Muñecos dedicados exclusivos para la arena de minijuegos (sin tocar el tablero)
      var pinchiMesh = window.PartyModels.createPinchi3D();
      var chimpiMesh = window.PartyModels.createChimpi3D();
      arenaRoot.add(pinchiMesh);
      arenaRoot.add(chimpiMesh);

      pinchiMesh.position.set(-2.2, 0, 1.5);
      chimpiMesh.position.set(2.2, 0, 1.5);

      activeState = {
        cfg: mod,
        minigameModule: mod,
        arenaRoot: arenaRoot,
        platform: platform,
        pinchiMesh: pinchiMesh,
        chimpiMesh: chimpiMesh,
        timeLeft: mod.duration || 20,
        countdown: 3.0,
        finished: false,
        onComplete: onComplete,
        isTwoPlayer: context.isTwoPlayer,
        isOnline: !!context.isOnline,
        myPlayerIdx: context.myPlayerIdx || 0,
        sendNet: context.sendNet || null,
        netSyncClock: 0,
        remoteP2Input: { x: 0, z: 0 },
        p1: {
          x: -2.2,
          y: 0,
          z: 1.5,
          vx: 0,
          vy: 0,
          vz: 0,
          dashVx: 0,
          dashVz: 0,
          score: 0,
          dashCooldown: 0,
          stun: 0,
          fallen: false
        },
        p2: {
          x: 2.2,
          y: 0,
          z: 1.5,
          vx: 0,
          vy: 0,
          vz: 0,
          dashVx: 0,
          dashVz: 0,
          score: 0,
          dashCooldown: 0,
          stun: 0,
          fallen: false
        },
        hazards: [],
        spawnClock: 0
      };

      if (typeof mod.initPlayerState === 'function') {
        mod.initPlayerState(activeState);
      }

      // Resetear posición de cámara
      mgCamera.position.set(0, 11, 13);
      mgCamera.lookAt(0, 0, 0);

      return activeState;
    },

    triggerDash: function (playerIndex, fromNetwork) {
      if (!activeState || activeState.finished || activeState.countdown > 0) return;
      var st = activeState;

      if (st.isOnline && st.myPlayerIdx === 1 && !fromNetwork && playerIndex === 1) {
        if (st.sendNet) {
          st.sendNet('MG_INPUT', {
            x: st.remoteP2Input.x,
            z: st.remoteP2Input.z,
            dash: true
          });
        }
      }

      var p = playerIndex === 0 ? st.p1 : st.p2;
      var other = playerIndex === 0 ? st.p2 : st.p1;
      if (p.dashCooldown > 0 || p.stun > 0 || p.fallen) return;

      p.dashCooldown = 0.85;
      if (window.PartyAudio) window.PartyAudio.playBump();

      var dx = other.x - p.x;
      var dz = other.z - p.z;
      var dist = Math.hypot(dx, dz) || 1;

      if (st.minigameModule && typeof st.minigameModule.triggerDash === 'function') {
        st.minigameModule.triggerDash(st, playerIndex, p, other, dist, dx, dz);
      } else {
        p.dashVx += (dx / dist) * 8.5;
        p.dashVz += (dz / dist) * 8.5;
      }
    },

    handleNetworkPacket: function (action, payload) {
      if (!activeState || activeState.finished) return;
      var st = activeState;

      if (action === 'MG_INPUT' && st.myPlayerIdx === 0) {
        st.remoteP2Input.x = payload.x || 0;
        st.remoteP2Input.z = payload.z || 0;
        if (payload.dash) {
          this.triggerDash(1, true);
        }
      } else if (action === 'MG_STATE' && st.myPlayerIdx === 1) {
        st.timeLeft = payload.t;
        if (payload.p1) {
          st.p1.x = payload.p1[0];
          st.p1.y = payload.p1[1];
          st.p1.z = payload.p1[2];
          st.p1.vx = payload.p1[3];
          st.p1.vz = payload.p1[4];
          st.p1.score = payload.p1[5];
        }
        if (payload.p2) {
          st.p2.x = payload.p2[0];
          st.p2.y = payload.p2[1];
          st.p2.z = payload.p2[2];
          st.p2.vx = payload.p2[3];
          st.p2.vz = payload.p2[4];
          st.p2.score = payload.p2[5];
        }
        if (Array.isArray(payload.hz)) {
          this._syncClientHazards(st, payload.hz);
        }
      } else if (action === 'MG_FINISH') {
        this.finishMinigame(payload.winner, true);
      }
    },

    _syncClientHazards: function (st, remoteList) {
      var mod = st.minigameModule;
      var seenUids = {};
      remoteList.forEach(function (rh) {
        seenUids[rh.u] = true;
        var existing = st.hazards.find(function (h) { return h.uid === rh.u; });
        if (!existing) {
          var mesh = (mod && typeof mod.buildHazardMesh === 'function')
            ? mod.buildHazardMesh(rh.tp, rh.r)
            : new THREE.Mesh(new THREE.SphereGeometry(rh.r || 0.5, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 }));
          mesh.position.set(rh.x, rh.y, rh.z);
          st.arenaRoot.add(mesh);
          st.hazards.push({
            uid: rh.u,
            type: rh.tp,
            mesh: mesh
          });
        } else {
          existing.mesh.position.set(rh.x, rh.y, rh.z);
        }
      });

      for (var i = st.hazards.length - 1; i >= 0; i--) {
        if (!seenUids[st.hazards[i].uid]) {
          st.arenaRoot.remove(st.hazards[i].mesh);
          st.hazards.splice(i, 1);
        }
      }
    },

    update: function (dt, inputState) {
      if (!activeState || activeState.finished) return;
      var st = activeState;
      var mod = st.minigameModule;

      // Cuenta atrás previa al inicio real (3... 2... 1... ¡YA!)
      if (st.countdown > 0) {
        st.countdown = Math.max(0, st.countdown - dt);
        window.PartyModels.updateCharacterIdle(st.pinchiMesh, dt, false);
        window.PartyModels.updateCharacterIdle(st.chimpiMesh, dt, false);
        return;
      }

      // CLIENTE ONLINE
      if (st.isOnline && st.myPlayerIdx === 1) {
        var myInp = inputState.p1;
        st.remoteP2Input.x = myInp.x;
        st.remoteP2Input.z = myInp.z;

        st.netSyncClock += dt;
        if (st.netSyncClock >= 0.045 && st.sendNet) {
          st.netSyncClock = 0;
          st.sendNet('MG_INPUT', {
            x: myInp.x,
            z: myInp.z,
            dash: false
          });
        }

        st.p1.x += (st.p1.vx + st.p1.dashVx) * dt;
        st.p1.z += (st.p1.vz + st.p1.dashVz) * dt;
        st.p2.x += (st.p2.vx + st.p2.dashVx) * dt;
        st.p2.z += (st.p2.vz + st.p2.dashVz) * dt;

        st.p1.dashVx *= 0.88;
        st.p1.dashVz *= 0.88;
        st.p2.dashVx *= 0.88;
        st.p2.dashVz *= 0.88;

        if (Math.hypot(st.p1.vx, st.p1.vz) > 0.3) {
          st.pinchiMesh.rotation.y = Math.atan2(st.p1.vx, st.p1.vz);
        }
        if (Math.hypot(st.p2.vx, st.p2.vz) > 0.3) {
          st.chimpiMesh.rotation.y = Math.atan2(st.p2.vx, st.p2.vz);
        }

        if (mod && typeof mod.onClientPredict === 'function') {
          mod.onClientPredict(st, dt);
        }

        window.PartyModels.updateCharacterIdle(st.pinchiMesh, dt, Math.hypot(st.p1.vx, st.p1.vz) > 0.4);
        window.PartyModels.updateCharacterIdle(st.chimpiMesh, dt, Math.hypot(st.p2.vx, st.p2.vz) > 0.4);

        st.pinchiMesh.position.set(st.p1.x, st.p1.y || 0, st.p1.z);
        st.chimpiMesh.position.set(st.p2.x, st.p2.y || 0, st.p2.z);
        return;
      }

      // HOST ONLINE O MODO LOCAL
      st.timeLeft -= dt;

      var speed = (mod && mod.speed) ? mod.speed : 6.8;
      var p1 = st.p1;
      var p2 = st.p2;

      if (p1.dashCooldown > 0) p1.dashCooldown -= dt;
      if (p2.dashCooldown > 0) p2.dashCooldown -= dt;
      if (p1.stun > 0) p1.stun -= dt;
      if (p2.stun > 0) p2.stun -= dt;

      // 1. Control Jugador 1 (Pinchi 🐧)
      if (p1.stun <= 0 && !p1.fallen) {
        var ix1 = inputState.p1.x;
        var iz1 = inputState.p1.z;
        p1.vx = ix1 * speed;
        p1.vz = iz1 * speed;
      }

      // 2. Control Jugador 2 (Chimpi 🐷)
      if (p2.stun <= 0 && !p2.fallen) {
        if (st.isOnline) {
          var rx = st.remoteP2Input.x;
          var rz = st.remoteP2Input.z;
          p2.vx = rx * speed;
          p2.vz = rz * speed;
        } else {
          var hasP2ManualInput = Math.abs(inputState.p2.x) > 0.05 || Math.abs(inputState.p2.z) > 0.05;
          if (st.isTwoPlayer && hasP2ManualInput) {
            p2.vx = inputState.p2.x * speed;
            p2.vz = inputState.p2.z * speed;
          } else if (mod && typeof mod.updateAI === 'function') {
            mod.updateAI(st, dt, speed);
          }
        }
      }

      // Fricción suave en impulsos de empujón
      p1.dashVx *= 0.88;
      p1.dashVz *= 0.88;
      p2.dashVx *= 0.88;
      p2.dashVz *= 0.88;

      // Aplicar movimiento integrado
      p1.x += (p1.vx + p1.dashVx) * dt;
      p1.z += (p1.vz + p1.dashVz) * dt;
      p2.x += (p2.vx + p2.dashVx) * dt;
      p2.z += (p2.vz + p2.dashVz) * dt;

      if (Math.hypot(p1.vx, p1.vz) > 0.3) {
        st.pinchiMesh.rotation.y = Math.atan2(p1.vx, p1.vz);
      }
      if (Math.hypot(p2.vx, p2.vz) > 0.3) {
        st.chimpiMesh.rotation.y = Math.atan2(p2.vx, p2.vz);
      }

      window.PartyModels.updateCharacterIdle(st.pinchiMesh, dt, Math.hypot(p1.vx, p1.vz) > 0.4);
      window.PartyModels.updateCharacterIdle(st.chimpiMesh, dt, Math.hypot(p2.vx, p2.vz) > 0.4);

      if (mod && typeof mod.updateLogic === 'function') {
        mod.updateLogic(st, dt);
      }

      if (st.finished) return;

      st.pinchiMesh.position.set(p1.x, p1.y || 0, p1.z);
      st.chimpiMesh.position.set(p2.x, p2.y || 0, p2.z);

      if (st.isOnline && st.myPlayerIdx === 0 && st.sendNet) {
        st.netSyncClock += dt;
        if (st.netSyncClock >= 0.045) {
          st.netSyncClock = 0;
          var hzPayload = st.hazards.map(function (h) {
            return {
              u: h.uid,
              tp: h.type,
              r: h.radius || 0.8,
              x: Number(h.mesh.position.x.toFixed(2)),
              y: Number(h.mesh.position.y.toFixed(2)),
              z: Number(h.mesh.position.z.toFixed(2))
            };
          });
          st.sendNet('MG_STATE', {
            t: Number(st.timeLeft.toFixed(1)),
            p1: [Number(p1.x.toFixed(2)), Number((p1.y || 0).toFixed(2)), Number(p1.z.toFixed(2)), Number(p1.vx.toFixed(2)), Number(p1.vz.toFixed(2)), p1.score],
            p2: [Number(p2.x.toFixed(2)), Number((p2.y || 0).toFixed(2)), Number(p2.z.toFixed(2)), Number(p2.vx.toFixed(2)), Number(p2.vz.toFixed(2)), p2.score],
            hz: hzPayload
          });
        }
      }

      if (st.timeLeft <= 0 && !st.finished) {
        var winner = 'tie';
        if (mod && typeof mod.determineWinner === 'function') {
          winner = mod.determineWinner(st);
        } else {
          if (p1.score > p2.score) winner = 'pinchi';
          else if (p2.score > p1.score) winner = 'chimpi';
        }
        this.finishMinigame(winner, false);
      }
    },

    finishMinigame: function (winner, fromNetwork) {
      if (!activeState || activeState.finished) return;
      activeState.finished = true;
      var st = activeState;

      if (st.isOnline && st.myPlayerIdx === 0 && !fromNetwork && st.sendNet) {
        st.sendNet('MG_FINISH', { winner: winner });
      }

      if (mgScene && st.arenaRoot) {
        mgScene.remove(st.arenaRoot);
      }

      var cb = st.onComplete;
      var cfg = st.cfg;
      activeState = null;

      if (typeof cb === 'function') {
        cb({
          winner: winner,
          reward: cfg.reward,
          minigameId: cfg.id,
          minigameTitle: cfg.title,
          minigameIcon: cfg.icon || '🏆',
          minigameDesc: cfg.desc || '',
          p1Score: st.p1 ? st.p1.score : 0,
          p2Score: st.p2 ? st.p2.score : 0,
          p1Fallen: st.p1 ? !!st.p1.fallen : false,
          p2Fallen: st.p2 ? !!st.p2.fallen : false
        });
      }
    }
  };

  if (Array.isArray(window._pendingPartyMinigames)) {
    window._pendingPartyMinigames.forEach(function (def) {
      PartyMinigames3D.registerMinigame(def);
    });
    window._pendingPartyMinigames = [];
  }

  window.PartyMinigames3D = PartyMinigames3D;
})();
