// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: AVALANCHA POLAR 3D (MATE)
// ============================================================================

(function () {
  var avalancheMinigame = {
    id: 'avalanche',
    title: '⛄ Avalancha Polar 3D',
    desc: '¡Esquiva las bolas de nieve gigantes que bajan rodando y atrapa monedas doradas! Gana +10 💰',
    reward: 10,
    duration: 20,
    speed: 7.2,

    createPlatform: function () {
      var group = new THREE.Group();

      var slopeGeo = new THREE.BoxGeometry(10.5, 0.8, 13.5);
      var slopeMat = new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.9,
        metalness: 0
      });
      var slope = new THREE.Mesh(slopeGeo, slopeMat);
      slope.position.y = -0.4;
      slope.receiveShadow = true;
      group.add(slope);

      var railMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.9, metalness: 0 });
      [-5.3, 5.3].forEach(function (rx) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.6, 13.5), railMat);
        rail.position.set(rx, 0.3, 0);
        group.add(rail);
      });

      return group;
    },

    buildHazardMesh: function (type, radius) {
      if (type === 'coin') {
        var mCoin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.48, 0.48, 0.16, 16),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.88, metalness: 0 })
        );
        mCoin.rotation.z = Math.PI / 2;
        return mCoin;
      } else {
        return new THREE.Mesh(
          new THREE.SphereGeometry(radius || 0.85, 16, 14),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0 })
        );
      }
    },

    initPlayerState: function (st) {
      st.p1.score = 10;
      st.p2.score = 10;
      st.p1.x = -2.0;
      st.p1.y = 0;
      st.p1.z = 3.5;
      st.p2.x = 2.0;
      st.p2.y = 0;
      st.p2.z = 3.5;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      var len = Math.hypot(p.vx, p.vz);
      if (len > 0.1) {
        p.dashVx += (p.vx / len) * 9.0;
        p.dashVz += (p.vz / len) * 9.0;
      }
    },

    updateAI: function (st, dt, speed) {
      var p2 = st.p2;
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
    },

    updateLogic: function (st, dt) {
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
        var mesh = this.buildHazardMesh(tp, radius);
        mesh.position.set((Math.random() - 0.5) * 8.4, 0.7, -6.4);
        st.arenaRoot.add(mesh);
        st.hazards.push({
          uid: window.PartyMinigames3D.getNextHazardUid(),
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

    determineWinner: function (st) {
      if (st.p1.score > st.p2.score) return 'pinchi';
      if (st.p2.score > st.p1.score) return 'chimpi';
      return 'tie';
    }
  };

  if (window.PartyMinigames3D && typeof window.PartyMinigames3D.registerMinigame === 'function') {
    window.PartyMinigames3D.registerMinigame(avalancheMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(avalancheMinigame);
  }
})();
