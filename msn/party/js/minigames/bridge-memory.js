// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: PUENTE DE CRISTAL 3D (MATE)
// ============================================================================

(function () {
  var bridgeMemoryMinigame = {
    id: 'bridge-memory',
    title: '🌉 El Puente de Cristal 3D',
    desc: '¡Memoriza el camino seguro antes de que se apague! Si pisas el falso, caes al agua. Gana +10 💰',
    reward: 10,
    duration: 22,
    speed: 5.5,

    createPlatform: function () {
      var group = new THREE.Group();

      var startGeo = new THREE.BoxGeometry(3.6, 0.6, 2.2);
      var endGeo = new THREE.BoxGeometry(3.6, 0.6, 2.2);
      var solidMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0 });

      var startPlatform = new THREE.Mesh(startGeo, solidMat);
      startPlatform.position.set(0, -0.3, 4.2);
      group.add(startPlatform);

      var endPlatform = new THREE.Mesh(endGeo, solidMat);
      endPlatform.position.set(0, -0.3, -4.2);
      group.add(endPlatform);

      var arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.4, 0.12, 8, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.9, metalness: 0 })
      );
      arch.position.set(0, 0.5, -4.2);
      group.add(arch);

      var steps = 6;
      var tiles = [];
      var glassGeo = new THREE.BoxGeometry(1.4, 0.22, 1.0);

      var correctSides = [];
      for (var s = 0; s < steps; s++) {
        correctSides.push(Math.random() < 0.5 ? 0 : 1);
      }

      for (var r = 0; r < steps; r++) {
        var z = 2.8 - r * 1.15;
        for (var side = 0; side < 2; side++) {
          var x = side === 0 ? -0.85 : 0.85;
          var isSafe = (correctSides[r] === side);

          var mat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            roughness: 0.9,
            metalness: 0,
            transparent: true,
            opacity: 0.85
          });
          var mesh = new THREE.Mesh(glassGeo, mat);
          mesh.position.set(x, -0.11, z);
          mesh.receiveShadow = true;
          group.add(mesh);

          tiles.push({
            mesh: mesh,
            row: r,
            side: side,
            isSafe: isSafe,
            x: x,
            z: z,
            broken: false
          });
        }
      }

      var sea = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 14, 1, 32),
        new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.9, metalness: 0 })
      );
      sea.position.y = -5.0;
      group.add(sea);

      group.userData = { tiles: tiles, correctSides: correctSides };
      return group;
    },

    initPlayerState: function (st) {
      st.previewTimer = 3.5;
      st.p1.x = -0.7;
      st.p1.y = 0;
      st.p1.z = 4.2;
      st.p2.x = 0.7;
      st.p2.y = 0;
      st.p2.z = 4.2;
      st.p1.progress = 0;
      st.p2.progress = 0;
      st.p1.score = 0;
      st.p2.score = 0;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      p.dashVx += (dx / dist) * 7.5;
      p.dashVz += (dz / dist) * 7.5;
    },

    updateAI: function (st, dt, speed) {
      if (st.previewTimer > 0) return;
      var p2 = st.p2;

      var targetRow = Math.min(5, Math.floor((4.2 - p2.z) / 1.15));
      var correctSide = st.platform.userData.correctSides[targetRow];
      var targetX = (correctSide === 0 ? -0.85 : 0.85);
      var targetZ = 2.8 - targetRow * 1.15;

      if (targetRow >= 6) {
        targetZ = -4.2;
        targetX = 0;
      }

      var dx = targetX - p2.x;
      var dz = targetZ - p2.z;
      p2.vx = dx * 3.5;
      p2.vz = dz * 3.5;
    },

    updateLogic: function (st, dt) {
      var tiles = st.platform.userData.tiles;
      var p1 = st.p1;
      var p2 = st.p2;

      if (st.previewTimer > 0) {
        st.previewTimer -= dt;
        for (var i = 0; i < tiles.length; i++) {
          var t = tiles[i];
          if (t.isSafe) {
            t.mesh.material.color.setHex(0x10b981);
          }
        }
        p1.vx = 0;
        p1.vz = 0;
        p2.vx = 0;
        p2.vz = 0;
        return;
      } else {
        for (var j = 0; j < tiles.length; j++) {
          var t2 = tiles[j];
          if (!t2.broken) {
            t2.mesh.material.color.setHex(0x38bdf8);
          }
        }
      }

      [ { p: p1, key: 'pinchi', startX: -0.7 }, { p: p2, key: 'chimpi', startX: 0.7 } ].forEach(function (entry) {
        var p = entry.p;
        for (var k = 0; k < tiles.length; k++) {
          var tile = tiles[k];
          if (Math.abs(p.x - tile.x) < 0.65 && Math.abs(p.z - tile.z) < 0.5) {
            if (!tile.isSafe) {
              tile.broken = true;
              tile.mesh.position.y = -5;
              p.x = entry.startX;
              p.z = 4.2;
              p.vx = 0;
              p.vz = 0;
              if (window.PartyAudio) window.PartyAudio.playCoinLoss();
            } else {
              p.progress = Math.max(p.progress || 0, tile.row + 1);
            }
          }
        }

        if (p.z < -3.8) {
          p.progress = 10;
          window.PartyMinigames3D.finishMinigame(entry.key, false);
        }
      });

      p1.score = p1.progress || 0;
      p2.score = p2.progress || 0;
    },

    determineWinner: function (st) {
      if ((st.p1.progress || 0) > (st.p2.progress || 0)) return 'pinchi';
      if ((st.p2.progress || 0) > (st.p1.progress || 0)) return 'chimpi';
      return 'tie';
    }
  };

  if (window.PartyMinigames3D && typeof window.PartyMinigames3D.registerMinigame === 'function') {
    window.PartyMinigames3D.registerMinigame(bridgeMemoryMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(bridgeMemoryMinigame);
  }
})();
