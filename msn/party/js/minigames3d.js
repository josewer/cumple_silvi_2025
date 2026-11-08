// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MOTOR DE MINIJUEGOS 3D (LOCAL + ONLINE 2 MÓVILES)
// ============================================================================

(function () {
  var CATALOG = [
    {
      id: 'sumo',
      title: '🧊 Duelo en el Témpano 3D',
      desc: '¡Muévete y usa el EMPUJÓN para sacar a tu rival del hielo flotante! Gana +10 💰',
      reward: 10,
      duration: 20
    },
    {
      id: 'avalanche',
      title: '⛄ Avalancha Polar 3D',
      desc: '¡Esquiva las bolas de nieve gigantes que bajan rodando y atrapa monedas doradas! Gana +10 💰',
      reward: 10,
      duration: 20
    },
    {
      id: 'cakes',
      title: '🎂 Fiebre de Tartas 3D',
      desc: '¡Corre por la pista 3D para atrapar las tartas que caen del cielo y esquiva las bombas! Gana +10 💰',
      reward: 10,
      duration: 20
    }
  ];

  var activeState = null;
  var nextHazardUid = 1;

  function createArenaPlatform(type) {
    var group = new THREE.Group();

    if (type === 'sumo') {
      var iceGeo = new THREE.CylinderGeometry(5.6, 4.8, 1.2, 32);
      var iceMat = new THREE.MeshStandardMaterial({
        color: 0xcaf0f8,
        roughness: 0.18,
        metalness: 0.15
      });
      var iceMesh = new THREE.Mesh(iceGeo, iceMat);
      iceMesh.position.y = -0.6;
      iceMesh.receiveShadow = true;
      group.add(iceMesh);

      var rimGeo = new THREE.RingGeometry(5.15, 5.55, 36);
      rimGeo.rotateX(-Math.PI / 2);
      var rimMat = new THREE.MeshBasicMaterial({
        color: 0xffbe0b,
        side: THREE.DoubleSide
      });
      var rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.y = 0.02;
      group.add(rim);
    } else if (type === 'avalanche') {
      var slopeGeo = new THREE.BoxGeometry(10.5, 0.8, 13.5);
      var slopeMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.35
      });
      var slope = new THREE.Mesh(slopeGeo, slopeMat);
      slope.position.y = -0.4;
      slope.receiveShadow = true;
      group.add(slope);

      var railMat = new THREE.MeshStandardMaterial({ color: 0x0077b6 });
      [-5.3, 5.3].forEach(function (rx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.6, 13.5), railMat);
        rail.position.set(rx, 0.3, 0);
        group.add(rail);
      });
    } else {
      var stageGeo = new THREE.CylinderGeometry(6.2, 6.5, 1.0, 36);
      var stageMat = new THREE.MeshStandardMaterial({
        color: 0xffd166,
        roughness: 0.35
      });
      var stage = new THREE.Mesh(stageGeo, stageMat);
      stage.position.y = -0.5;
      stage.receiveShadow = true;
      group.add(stage);

      var innerCircle = new THREE.Mesh(
        new THREE.CylinderGeometry(5.5, 5.5, 0.06, 32),
        new THREE.MeshStandardMaterial({ color: 0x06d6a0, roughness: 0.4 })
      );
      innerCircle.position.y = 0.02;
      innerCircle.receiveShadow = true;
      group.add(innerCircle);
    }

    return group;
  }

  function buildHazardMesh(type, radius) {
    if (type === 'coin') {
      var mCoin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.5, roughness: 0.2 })
      );
      mCoin.rotation.z = Math.PI / 2;
      return mCoin;
    } else if (type === 'snowball') {
      return new THREE.Mesh(
        new THREE.SphereGeometry(radius || 0.85, 16, 14),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.3 })
      );
    } else if (type === 'bomb') {
      return new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 14, 14),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
      );
    } else {
      var col = type === 'goldcake' ? 0xffea00 : 0xff6b8b;
      return new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.52, 0.45, 16),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
      );
    }
  }

  var PartyMinigames3D = {
    getCatalog: function () {
      return CATALOG;
    },

    getState: function () {
      return activeState;
    },

    startMinigame: function (mgId, context, onComplete) {
      var cfg = CATALOG.find(function (c) { return c.id === mgId; }) || CATALOG[0];
      var scene = context.scene;
      var pinchiMesh = context.pinchiMesh;
      var chimpiMesh = context.chimpiMesh;

      var arenaRoot = new THREE.Group();
      arenaRoot.position.set(0, 28, 0);
      scene.add(arenaRoot);

      var platform = createArenaPlatform(cfg.id);
      arenaRoot.add(platform);

      var savedPinchiPos = pinchiMesh.position.clone();
      var savedPinchiRot = pinchiMesh.rotation.clone();
      var savedChimpiPos = chimpiMesh.position.clone();
      var savedChimpiRot = chimpiMesh.rotation.clone();

      arenaRoot.add(pinchiMesh);
      arenaRoot.add(chimpiMesh);

      pinchiMesh.position.set(-2.3, 0, 1.5);
      pinchiMesh.rotation.set(0, 0, 0);
      chimpiMesh.position.set(2.3, 0, 1.5);
      chimpiMesh.rotation.set(0, 0, 0);

      activeState = {
        cfg: cfg,
        arenaRoot: arenaRoot,
        platform: platform,
        pinchiMesh: pinchiMesh,
        chimpiMesh: chimpiMesh,
        savedPinchiPos: savedPinchiPos,
        savedPinchiRot: savedPinchiRot,
        savedChimpiPos: savedChimpiPos,
        savedChimpiRot: savedChimpiRot,
        parentScene: scene,
        timeLeft: cfg.duration,
        finished: false,
        onComplete: onComplete,
        isTwoPlayer: context.isTwoPlayer,
        isOnline: !!context.isOnline,
        myPlayerIdx: context.myPlayerIdx || 0,
        sendNet: context.sendNet || null,
        netSyncClock: 0,
        remoteP2Input: { x: 0, z: 0 },
        p1: {
          x: -2.3,
          z: 1.5,
          vx: 0,
          vz: 0,
          score: cfg.id === 'avalanche' ? 10 : 0,
          dashCooldown: 0,
          stun: 0
        },
        p2: {
          x: 2.3,
          z: 1.5,
          vx: 0,
          vz: 0,
          score: cfg.id === 'avalanche' ? 10 : 0,
          dashCooldown: 0,
          stun: 0
        },
        hazards: [],
        spawnClock: 0
      };

      return activeState;
    },

    triggerDash: function (playerIndex, fromNetwork) {
      if (!activeState || activeState.finished) return;
      var st = activeState;

      // Si estamos en modo Online y Chimpi (cliente, idx 1) pulsa su botón local de Empujón:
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
      if (p.dashCooldown > 0 || p.stun > 0) return;

      p.dashCooldown = 0.85;
      if (window.PartyAudio) window.PartyAudio.playBump();

      var dx = other.x - p.x;
      var dz = other.z - p.z;
      var dist = Math.hypot(dx, dz) || 1;

      if (st.cfg.id === 'sumo') {
        p.vx += (dx / dist) * 9.5;
        p.vz += (dz / dist) * 9.5;
      } else {
        var len = Math.hypot(p.vx, p.vz);
        if (len > 0.1) {
          p.vx = (p.vx / len) * 10;
          p.vz = (p.vz / len) * 10;
        }
      }
    },

    handleNetworkPacket: function (action, payload) {
      if (!activeState || activeState.finished) return;
      var st = activeState;

      if (action === 'MG_INPUT' && st.myPlayerIdx === 0) {
        // El Host (Pinchi) recibe el movimiento en vivo desde el móvil de Chimpi
        st.remoteP2Input.x = payload.x || 0;
        st.remoteP2Input.z = payload.z || 0;
        if (payload.dash) {
          this.triggerDash(1, true);
        }
      } else if (action === 'MG_STATE' && st.myPlayerIdx === 1) {
        // El Cliente (Chimpi) recibe la foto autoritativa desde el móvil de Pinchi
        st.timeLeft = payload.t;
        if (payload.p1) {
          st.p1.x = payload.p1[0];
          st.p1.z = payload.p1[1];
          st.p1.vx = payload.p1[2];
          st.p1.vz = payload.p1[3];
          st.p1.score = payload.p1[4];
        }
        if (payload.p2) {
          st.p2.x = payload.p2[0];
          st.p2.z = payload.p2[1];
          st.p2.vx = payload.p2[2];
          st.p2.vz = payload.p2[3];
          st.p2.score = payload.p2[4];
        }
        if (Array.isArray(payload.hz)) {
          this._syncClientHazards(st, payload.hz);
        }
      } else if (action === 'MG_FINISH') {
        this.finishMinigame(payload.winner, true);
      }
    },

    _syncClientHazards: function (st, remoteList) {
      var seenUids = {};
      remoteList.forEach(function (rh) {
        seenUids[rh.u] = true;
        var existing = st.hazards.find(function (h) { return h.uid === rh.u; });
        if (!existing) {
          var mesh = buildHazardMesh(rh.tp, rh.r);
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

      // MODO CLIENTE ONLINE (Móvil de Chimpi 🐷): envía su D-Pad y renderiza interpolado
      if (st.isOnline && st.myPlayerIdx === 1) {
        var myInp = inputState.p1; // El D-Pad en pantalla escribe en inputState.p1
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

        // Predicción suave entre paquetes
        st.p1.x += st.p1.vx * dt * 0.6;
        st.p1.z += st.p1.vz * dt * 0.6;
        st.p2.x += st.p2.vx * dt * 0.6;
        st.p2.z += st.p2.vz * dt * 0.6;

        if (Math.hypot(st.p1.vx, st.p1.vz) > 0.3) {
          st.pinchiMesh.rotation.y = Math.atan2(st.p1.vx, st.p1.vz);
        }
        if (Math.hypot(st.p2.vx, st.p2.vz) > 0.3) {
          st.chimpiMesh.rotation.y = Math.atan2(st.p2.vx, st.p2.vz);
        }

        if (st.cfg.id === 'sumo') {
          var avgX = (st.p1.x + st.p2.x) * 0.5;
          var avgZ = (st.p1.z + st.p2.z) * 0.5;
          st.platform.rotation.z = -avgX * 0.035;
          st.platform.rotation.x = avgZ * 0.035;
        }

        window.PartyModels.updateCharacterIdle(st.pinchiMesh, dt, Math.hypot(st.p1.vx, st.p1.vz) > 0.4);
        window.PartyModels.updateCharacterIdle(st.chimpiMesh, dt, Math.hypot(st.p2.vx, st.p2.vz) > 0.4);

        st.pinchiMesh.position.set(st.p1.x, 0, st.p1.z);
        st.chimpiMesh.position.set(st.p2.x, 0, st.p2.z);
        return;
      }

      // MODO HOST ONLINE (Móvil de Pinchi 🐧) O MODO LOCAL
      st.timeLeft -= dt;

      var speed = st.cfg.id === 'sumo' ? 6.8 : 7.5;
      var p1 = st.p1;
      var p2 = st.p2;

      if (p1.dashCooldown > 0) p1.dashCooldown -= dt;
      if (p2.dashCooldown > 0) p2.dashCooldown -= dt;
      if (p1.stun > 0) p1.stun -= dt;
      if (p2.stun > 0) p2.stun -= dt;

      // 1. Control Jugador 1 (Pinchi 🐧)
      if (p1.stun <= 0) {
        var ix1 = inputState.p1.x;
        var iz1 = inputState.p1.z;
        if (st.cfg.id === 'sumo') {
          p1.vx += ix1 * 18 * dt;
          p1.vz += iz1 * 18 * dt;
        } else {
          p1.vx = ix1 * speed;
          p1.vz = iz1 * speed;
        }
      }

      // 2. Control Jugador 2 (Chimpi 🐷: Online desde su móvil, 2P teclado o IA)
      if (p2.stun <= 0) {
        if (st.isOnline) {
          var rx = st.remoteP2Input.x;
          var rz = st.remoteP2Input.z;
          if (st.cfg.id === 'sumo') {
            p2.vx += rx * 18 * dt;
            p2.vz += rz * 18 * dt;
          } else {
            p2.vx = rx * speed;
            p2.vz = rz * speed;
          }
        } else {
          var hasP2ManualInput = Math.abs(inputState.p2.x) > 0.05 || Math.abs(inputState.p2.z) > 0.05;
          if (st.isTwoPlayer && hasP2ManualInput) {
            if (st.cfg.id === 'sumo') {
              p2.vx += inputState.p2.x * 18 * dt;
              p2.vz += inputState.p2.z * 18 * dt;
            } else {
              p2.vx = inputState.p2.x * speed;
              p2.vz = inputState.p2.z * speed;
            }
          } else {
            this._updateChimpiAI(st, dt, speed);
          }
        }
      }

      if (st.cfg.id === 'sumo') {
        p1.vx *= 0.92;
        p1.vz *= 0.92;
        p2.vx *= 0.92;
        p2.vz *= 0.92;
      }

      p1.x += p1.vx * dt;
      p1.z += p1.vz * dt;
      p2.x += p2.vx * dt;
      p2.z += p2.vz * dt;

      if (Math.hypot(p1.vx, p1.vz) > 0.3) {
        st.pinchiMesh.rotation.y = Math.atan2(p1.vx, p1.vz);
      }
      if (Math.hypot(p2.vx, p2.vz) > 0.3) {
        st.chimpiMesh.rotation.y = Math.atan2(p2.vx, p2.vz);
      }

      window.PartyModels.updateCharacterIdle(st.pinchiMesh, dt, Math.hypot(p1.vx, p1.vz) > 0.4);
      window.PartyModels.updateCharacterIdle(st.chimpiMesh, dt, Math.hypot(p2.vx, p2.vz) > 0.4);

      if (st.cfg.id === 'sumo') {
        this._updateSumoLogic(st, dt);
      } else if (st.cfg.id === 'avalanche') {
        this._updateAvalancheLogic(st, dt);
      } else if (st.cfg.id === 'cakes') {
        this._updateCakesLogic(st, dt);
      }

      if (st.finished) return;

      st.pinchiMesh.position.set(p1.x, 0, p1.z);
      st.chimpiMesh.position.set(p2.x, 0, p2.z);

      // Si estamos en Online y somos el Host (Pinchi), emitir estado a Chimpi a ~22Hz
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
            p1: [Number(p1.x.toFixed(2)), Number(p1.z.toFixed(2)), Number(p1.vx.toFixed(2)), Number(p1.vz.toFixed(2)), p1.score],
            p2: [Number(p2.x.toFixed(2)), Number(p2.z.toFixed(2)), Number(p2.vx.toFixed(2)), Number(p2.vz.toFixed(2)), p2.score],
            hz: hzPayload
          });
        }
      }

      if (st.timeLeft <= 0 && !st.finished) {
        var winner = 'tie';
        if (st.cfg.id === 'sumo') {
          var d1 = Math.hypot(p1.x, p1.z);
          var d2 = Math.hypot(p2.x, p2.z);
          winner = d1 <= d2 ? 'pinchi' : 'chimpi';
        } else {
          if (p1.score > p2.score) winner = 'pinchi';
          else if (p2.score > p1.score) winner = 'chimpi';
        }
        this.finishMinigame(winner, false);
      }
    },

    _updateChimpiAI: function (st, dt, speed) {
      var p1 = st.p1;
      var p2 = st.p2;

      if (st.cfg.id === 'sumo') {
        var distCenter = Math.hypot(p2.x, p2.z);
        var targetX = p1.x * 0.65;
        var targetZ = p1.z * 0.65;
        if (distCenter > 3.6) {
          targetX = 0;
          targetZ = 0;
        }
        var dx = targetX - p2.x;
        var dz = targetZ - p2.z;
        var d = Math.hypot(dx, dz) || 1;
        p2.vx += (dx / d) * 15 * dt;
        p2.vz += (dz / d) * 15 * dt;

        if (Math.hypot(p1.x - p2.x, p1.z - p2.z) < 2.1 && Math.random() < 0.04) {
          this.triggerDash(1);
        }
      } else if (st.cfg.id === 'avalanche') {
        var dangerX = 0;
        var coinTarget = null;
        st.hazards.forEach(function (h) {
          var dz = h.mesh.position.z - p2.z;
          var dx = h.mesh.position.x - p2.x;
          if (h.type === 'snowball' && dz < 0 && dz > -4.8 && Math.abs(dx) < 1.7) {
            dangerX += dx >= 0 ? -1 : 1;
          } else if (h.type === 'coin' && dz < 1.5 && dz > -5.5) {
            coinTarget = h.mesh.position;
          }
        });
        if (dangerX !== 0) {
          p2.vx = Math.sign(dangerX) * speed * 0.92;
        } else if (coinTarget) {
          var cdx = coinTarget.x - p2.x;
          p2.vx = Math.sign(cdx) * speed * 0.75;
        } else {
          p2.vx = -p2.x * 1.2;
        }
        p2.vz = (2.2 - p2.z) * 2.0;
      } else if (st.cfg.id === 'cakes') {
        var bestTarget = null;
        var bestDist = 999;
        st.hazards.forEach(function (h) {
          if (h.type === 'bomb') return;
          var d = Math.hypot(h.mesh.position.x - p2.x, h.mesh.position.z - p2.z);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = h.mesh.position;
          }
        });
        if (bestTarget) {
          var tx = bestTarget.x - p2.x;
          var tz = bestTarget.z - p2.z;
          var len = Math.hypot(tx, tz) || 1;
          p2.vx = (tx / len) * speed * 0.84;
          p2.vz = (tz / len) * speed * 0.84;
        } else {
          p2.vx *= 0.8;
          p2.vz *= 0.8;
        }
      }
    },

    _updateSumoLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;

      var dx = p2.x - p1.x;
      var dz = p2.z - p1.z;
      var dist = Math.hypot(dx, dz);
      var minDist = 1.32;

      if (dist < minDist && dist > 0.001) {
        var nx = dx / dist;
        var nz = dz / dist;
        var overlap = minDist - dist;
        p1.x -= nx * overlap * 0.5;
        p1.z -= nz * overlap * 0.5;
        p2.x += nx * overlap * 0.5;
        p2.z += nz * overlap * 0.5;

        var force = 6.2;
        p1.vx -= nx * force;
        p1.vz -= nz * force;
        p2.vx += nx * force;
        p2.vz += nz * force;
        if (window.PartyAudio) window.PartyAudio.playBump();
      }

      var avgX = (p1.x + p2.x) * 0.5;
      var avgZ = (p1.z + p2.z) * 0.5;
      st.platform.rotation.z = -avgX * 0.035;
      st.platform.rotation.x = avgZ * 0.035;

      var r1 = Math.hypot(p1.x, p1.z);
      var r2 = Math.hypot(p2.x, p2.z);
      p1.score = Math.max(0, Math.round((5.6 - r1) * 20));
      p2.score = Math.max(0, Math.round((5.6 - r2) * 20));

      if (r1 > 5.65) {
        this.finishMinigame('chimpi', false);
      } else if (r2 > 5.65) {
        this.finishMinigame('pinchi', false);
      }
    },

    _updateAvalancheLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;

      p1.x = Math.max(-4.5, Math.min(4.5, p1.x));
      p1.z = Math.max(-4.5, Math.min(5.2, p1.z));
      p2.x = Math.max(-4.5, Math.min(4.5, p2.x));
      p2.z = Math.max(-4.5, Math.min(5.2, p2.z));

      st.spawnClock += dt;
      if (st.spawnClock >= 0.48) {
        st.spawnClock = 0;
        var isCoin = Math.random() < 0.35;
        var tp = isCoin ? 'coin' : 'snowball';
        var radius = isCoin ? 0.48 : (0.72 + Math.random() * 0.35);
        var mesh = buildHazardMesh(tp, radius);
        mesh.position.set((Math.random() - 0.5) * 8.4, 0.7, -6.4);
        st.arenaRoot.add(mesh);
        st.hazards.push({
          uid: nextHazardUid++,
          type: tp,
          radius: radius,
          mesh: mesh,
          speed: 6.8 + Math.random() * 3.2
        });
      }

      for (var i = st.hazards.length - 1; i >= 0; i--) {
        var h = st.hazards[i];
        h.mesh.position.z += h.speed * dt;
        h.mesh.rotation.x += 5 * dt;

        var hitP1 = Math.hypot(h.mesh.position.x - p1.x, h.mesh.position.z - p1.z) < 1.15;
        var hitP2 = Math.hypot(h.mesh.position.x - p2.x, h.mesh.position.z - p2.z) < 1.15;

        if (hitP1 || hitP2) {
          if (h.type === 'coin') {
            if (hitP1) p1.score += 3;
            if (hitP2) p2.score += 3;
            if (window.PartyAudio) window.PartyAudio.playCoinGain();
          } else {
            if (hitP1) {
              p1.score = Math.max(0, p1.score - 2);
              p1.stun = 0.45;
            }
            if (hitP2) {
              p2.score = Math.max(0, p2.score - 2);
              p2.stun = 0.45;
            }
            if (window.PartyAudio) window.PartyAudio.playBump();
          }
          st.arenaRoot.remove(h.mesh);
          st.hazards.splice(i, 1);
          continue;
        }

        if (h.mesh.position.z > 6.8) {
          st.arenaRoot.remove(h.mesh);
          st.hazards.splice(i, 1);
        }
      }
    },

    _updateCakesLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;

      [p1, p2].forEach(function (p) {
        var r = Math.hypot(p.x, p.z);
        if (r > 5.2) {
          p.x = (p.x / r) * 5.2;
          p.z = (p.z / r) * 5.2;
        }
      });

      st.spawnClock += dt;
      if (st.spawnClock >= 0.55) {
        st.spawnClock = 0;
        var roll = Math.random();
        var itemType = roll < 0.22 ? 'bomb' : (roll < 0.42 ? 'goldcake' : 'cake');
        var mesh = buildHazardMesh(itemType, 0.5);

        var angle = Math.random() * Math.PI * 2;
        var dist = Math.random() * 4.5;
        mesh.position.set(Math.cos(angle) * dist, 6.2, Math.sin(angle) * dist);
        st.arenaRoot.add(mesh);

        st.hazards.push({
          uid: nextHazardUid++,
          type: itemType,
          mesh: mesh,
          life: 4.5
        });
      }

      for (var i = st.hazards.length - 1; i >= 0; i--) {
        var h = st.hazards[i];
        if (h.mesh.position.y > 0.35) {
          h.mesh.position.y = Math.max(0.35, h.mesh.position.y - 5.5 * dt);
        } else {
          h.life -= dt;
        }
        h.mesh.rotation.y += 3 * dt;

        if (h.mesh.position.y < 1.3) {
          var d1 = Math.hypot(h.mesh.position.x - p1.x, h.mesh.position.z - p1.z);
          var d2 = Math.hypot(h.mesh.position.x - p2.x, h.mesh.position.z - p2.z);

          if (d1 < 1.1 || d2 < 1.1) {
            var catcher = d1 <= d2 ? p1 : p2;
            if (h.type === 'bomb') {
              catcher.score = Math.max(0, catcher.score - 2);
              catcher.stun = 0.6;
              if (window.PartyAudio) window.PartyAudio.playCoinLoss();
            } else {
              catcher.score += h.type === 'goldcake' ? 3 : 1;
              if (window.PartyAudio) window.PartyAudio.playCoinGain();
            }
            st.arenaRoot.remove(h.mesh);
            st.hazards.splice(i, 1);
            continue;
          }
        }

        if (h.life <= 0) {
          st.arenaRoot.remove(h.mesh);
          st.hazards.splice(i, 1);
        }
      }
    },

    finishMinigame: function (winner, fromNetwork) {
      if (!activeState || activeState.finished) return;
      activeState.finished = true;
      var st = activeState;

      if (st.isOnline && st.myPlayerIdx === 0 && !fromNetwork && st.sendNet) {
        st.sendNet('MG_FINISH', { winner: winner });
      }

      st.parentScene.add(st.pinchiMesh);
      st.parentScene.add(st.chimpiMesh);
      st.pinchiMesh.position.copy(st.savedPinchiPos);
      st.pinchiMesh.rotation.copy(st.savedPinchiRot);
      st.chimpiMesh.position.copy(st.savedChimpiPos);
      st.chimpiMesh.rotation.copy(st.savedChimpiRot);

      st.parentScene.remove(st.arenaRoot);

      var cb = st.onComplete;
      var cfg = st.cfg;
      activeState = null;

      if (typeof cb === 'function') {
        cb({
          winner: winner,
          reward: cfg.reward,
          minigameTitle: cfg.title
        });
      }
    }
  };

  window.PartyMinigames3D = PartyMinigames3D;
})();
