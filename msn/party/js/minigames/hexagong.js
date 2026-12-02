// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: EL SUELO SE ROMPE (HEX-A-GONE 3D)
// ============================================================================

(function () {
  var hexagongMinigame = {
    id: 'hexagong',
    title: '🧊 El Suelo se Rompe 3D',
    desc: '¡Las baldosas de hielo caen al pisarlas! No te quedes quieto y no caigas al agua. Gana +10 💰',
    reward: 10,
    duration: 22,
    speed: 5.8,

    createPlatform: function () {
      var group = new THREE.Group();
      var tiles = [];

      var rows = 7;
      var cols = 7;
      var hexRadius = 0.95;
      var spacingX = hexRadius * 1.732;
      var spacingZ = hexRadius * 1.5;

      var tileGeo = new THREE.CylinderGeometry(hexRadius, hexRadius, 0.4, 6);

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var x = (c - cols / 2 + 0.5) * spacingX + (r % 2 === 1 ? spacingX * 0.5 : 0);
          var z = (r - rows / 2 + 0.5) * spacingZ;
          if (Math.hypot(x, z) > 5.5) continue;

          var mat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            roughness: 0.9,
            metalness: 0
          });
          var mesh = new THREE.Mesh(tileGeo, mat);
          mesh.position.set(x, -0.2, z);
          mesh.receiveShadow = true;
          group.add(mesh);

          tiles.push({
            mesh: mesh,
            x: x,
            z: z,
            state: 'safe', // 'safe', 'warning', 'falling', 'gone'
            timer: 0,
            fallY: -0.2
          });
        }
      }

      // Mar debajo mate
      var sea = new THREE.Mesh(
        new THREE.CylinderGeometry(14, 14, 1, 32),
        new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.9, metalness: 0 })
      );
      sea.position.y = -6;
      group.add(sea);

      group.userData = { tiles: tiles };
      return group;
    },

    initPlayerState: function (st) {
      st.p1.score = 100;
      st.p2.score = 100;
      st.p1.fallen = false;
      st.p2.fallen = false;
      st.p1.x = -1.8;
      st.p1.y = 0;
      st.p1.z = 0;
      st.p1.vy = 0;
      st.p2.x = 1.8;
      st.p2.y = 0;
      st.p2.z = 0;
      st.p2.vy = 0;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      if (p.fallen) return;
      p.dashVx += (dx / dist) * 8.5;
      p.dashVz += (dz / dist) * 8.5;
      if (p.y <= 0.05) {
        p.vy = 6.2; // Salto vertical
      }
    },

    updateAI: function (st, dt, speed) {
      var p2 = st.p2;
      if (p2.fallen) return;
      var tiles = st.platform.userData.tiles;

      var bestTile = null;
      var bestDist = 999;
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        if (t.state === 'safe') {
          var d = Math.hypot(t.x - p2.x, t.z - p2.z);
          if (d < bestDist) {
            bestDist = d;
            bestTile = t;
          }
        }
      }

      if (bestTile) {
        var dx = bestTile.x - p2.x;
        var dz = bestTile.z - p2.z;
        var len = Math.hypot(dx, dz) || 1;
        p2.vx = (dx / len) * speed * 0.95;
        p2.vz = (dz / len) * speed * 0.95;
      }
    },

    updateLogic: function (st, dt) {
      var tiles = st.platform.userData.tiles;
      var p1 = st.p1;
      var p2 = st.p2;

      // Actualizar estado de las baldosas
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        if (t.state === 'gone') continue;

        if (t.state === 'falling') {
          t.fallY -= 12 * dt;
          t.mesh.position.y = t.fallY;
          if (t.fallY < -8) {
            t.state = 'gone';
            t.mesh.visible = false;
          }
          continue;
        }

        var d1 = Math.hypot(p1.x - t.x, p1.z - t.z);
        var d2 = Math.hypot(p2.x - t.x, p2.z - t.z);
        var stood = (d1 < 0.95 && !p1.fallen && p1.y <= 0.2) || (d2 < 0.95 && !p2.fallen && p2.y <= 0.2);

        if (stood && t.state === 'safe') {
          t.state = 'warning';
          t.timer = 0.7;
          t.mesh.material.color.setHex(0xf59e0b);
        } else if (t.state === 'warning') {
          t.timer -= dt;
          t.mesh.position.x = t.x + (Math.random() - 0.5) * 0.06;
          t.mesh.position.z = t.z + (Math.random() - 0.5) * 0.06;
          if (t.timer <= 0) {
            t.state = 'falling';
            t.mesh.material.color.setHex(0xef4444);
          }
        }
      }

      // Físicas y comprobación de suelo para ambos jugadores
      [ { p: p1, key: 'pinchi' }, { p: p2, key: 'chimpi' } ].forEach(function (entry) {
        var p = entry.p;

        if (p.fallen) {
          // Si ya está cayendo, aplicar aceleración de gravedad
          p.vy -= 18 * dt;
          p.y += p.vy * dt;
          if (p.y < -3.5) {
            window.PartyMinigames3D.finishMinigame(entry.key === 'pinchi' ? 'chimpi' : 'pinchi', false);
          }
          return;
        }

        // Si está en el aire por salto
        if (p.y > 0.01) {
          p.vy -= 16 * dt;
          p.y = Math.max(0, p.y + p.vy * dt);
        } else {
          p.y = 0;
          p.vy = 0;
        }

        // Comprobar si hay baldosa sólida debajo
        var onSolid = false;
        for (var k = 0; k < tiles.length; k++) {
          var t2 = tiles[k];
          if ((t2.state === 'safe' || t2.state === 'warning') && Math.hypot(p.x - t2.x, p.z - t2.z) < 0.95) {
            onSolid = true;
            break;
          }
        }

        if (!onSolid && p.y <= 0.08) {
          p.fallen = true;
          p.vy = -4.0;
          p.vx = 0;
          p.vz = 0;
          if (window.PartyAudio) window.PartyAudio.playCoinLoss();
        }
      });
    },

    determineWinner: function (st) {
      if (st.p1.fallen && !st.p2.fallen) return 'chimpi';
      if (st.p2.fallen && !st.p1.fallen) return 'pinchi';
      return 'tie';
    }
  };

  if (window.PartyMinigames3D && typeof window.PartyMinigames3D.registerMinigame === 'function') {
    window.PartyMinigames3D.registerMinigame(hexagongMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(hexagongMinigame);
  }
})();
