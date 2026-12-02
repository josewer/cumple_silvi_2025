// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: FIEBRE DE TARTAS 3D (MATE)
// ============================================================================

(function () {
  var cakesMinigame = {
    id: 'cakes',
    title: '🎂 Fiebre de Tartas 3D',
    desc: '¡Atrapa las tartas que caen del cielo y esquiva las bombas! Gana +10 💰',
    reward: 10,
    duration: 20,
    speed: 7.0,

    createPlatform: function () {
      var group = new THREE.Group();

      var stageGeo = new THREE.CylinderGeometry(5.8, 6.2, 0.9, 36);
      var stageMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        roughness: 0.9,
        metalness: 0
      });
      var stage = new THREE.Mesh(stageGeo, stageMat);
      stage.position.y = -0.45;
      stage.receiveShadow = true;
      group.add(stage);

      var innerCircle = new THREE.Mesh(
        new THREE.CylinderGeometry(5.2, 5.2, 0.05, 32),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.9, metalness: 0 })
      );
      innerCircle.position.y = 0.02;
      innerCircle.receiveShadow = true;
      group.add(innerCircle);

      return group;
    },

    buildHazardMesh: function (type, radius) {
      if (type === 'bomb') {
        return new THREE.Mesh(
          new THREE.SphereGeometry(0.5, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0 })
        );
      } else {
        var col = type === 'goldcake' ? 0xfacc15 : 0xf43f5e;
        return new THREE.Mesh(
          new THREE.CylinderGeometry(0.48, 0.52, 0.45, 16),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.88, metalness: 0 })
        );
      }
    },

    initPlayerState: function (st) {
      st.p1.score = 0;
      st.p2.score = 0;
      st.p1.x = -2.0;
      st.p1.y = 0;
      st.p1.z = 0;
      st.p2.x = 2.0;
      st.p2.y = 0;
      st.p2.z = 0;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      var len = Math.hypot(p.vx, p.vz);
      if (len > 0.1) {
        p.dashVx += (p.vx / len) * 8.5;
        p.dashVz += (p.vz / len) * 8.5;
      }
    },

    updateAI: function (st, dt, speed) {
      var p2 = st.p2;
      var bestTarget = null;
      var bestDist = 999;
      var danger = false;

      st.hazards.forEach(function (h) {
        var d = Math.hypot(h.mesh.position.x - p2.x, h.mesh.position.z - p2.z);
        if (h.type === 'bomb' && d < 1.8 && h.mesh.position.y < 3.2) {
          danger = true;
          var escX = p2.x - h.mesh.position.x;
          var escZ = p2.z - h.mesh.position.z;
          var escD = Math.hypot(escX, escZ) || 1;
          p2.vx = (escX / escD) * speed;
          p2.vz = (escZ / escD) * speed;
        } else if (h.type !== 'bomb' && !danger && d < bestDist && h.mesh.position.y < 5.5) {
          bestDist = d;
          bestTarget = h.mesh.position;
        }
      });

      if (!danger && bestTarget) {
        var tdx = bestTarget.x - p2.x;
        var tdz = bestTarget.z - p2.z;
        var td = Math.hypot(tdx, tdz) || 1;
        p2.vx = (tdx / td) * speed * 0.9;
        p2.vz = (tdz / td) * speed * 0.9;
      }
    },

    updateLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;

      // Limitar al círculo
      [p1, p2].forEach(function (p) {
        var r = Math.hypot(p.x, p.z);
        if (r > 4.8) {
          p.x = (p.x / r) * 4.8;
          p.z = (p.z / r) * 4.8;
        }
      });

      st.spawnClock += dt;
      if (st.spawnClock >= 0.52) {
        st.spawnClock = 0;
        var roll = Math.random();
        var tp = roll < 0.25 ? 'bomb' : (roll < 0.45 ? 'goldcake' : 'cake');
        var mesh = this.buildHazardMesh(tp, 0.5);
        var ang = Math.random() * Math.PI * 2;
        var distSpawn = Math.random() * 4.2;
        mesh.position.set(Math.cos(ang) * distSpawn, 7.8, Math.sin(ang) * distSpawn);
        st.arenaRoot.add(mesh);
        st.hazards.push({
          uid: window.PartyMinigames3D.getNextHazardUid(),
          type: tp,
          mesh: mesh,
          speed: 4.8 + Math.random() * 2.2
        });
      }

      for (var i = st.hazards.length - 1; i >= 0; i--) {
        var h = st.hazards[i];
        h.mesh.position.y -= h.speed * dt;
        h.mesh.rotation.y += 2.5 * dt;

        var dP1 = Math.hypot(h.mesh.position.x - p1.x, h.mesh.position.z - p1.z);
        var dP2 = Math.hypot(h.mesh.position.x - p2.x, h.mesh.position.z - p2.z);
        var caught = false;

        if (h.mesh.position.y <= 0.8) {
          if (dP1 < 1.15) {
            caught = true;
            if (h.type === 'bomb') {
              p1.score = Math.max(0, p1.score - 2);
              p1.stun = 0.5;
              if (window.PartyAudio) window.PartyAudio.playBump();
            } else {
              p1.score += (h.type === 'goldcake' ? 3 : 1);
              if (window.PartyAudio) window.PartyAudio.playCoinGain();
            }
          }
          if (dP2 < 1.15) {
            caught = true;
            if (h.type === 'bomb') {
              p2.score = Math.max(0, p2.score - 2);
              p2.stun = 0.5;
              if (window.PartyAudio) window.PartyAudio.playBump();
            } else {
              p2.score += (h.type === 'goldcake' ? 3 : 1);
              if (window.PartyAudio) window.PartyAudio.playCoinGain();
            }
          }
        }

        if (caught || h.mesh.position.y < -0.4) {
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
    window.PartyMinigames3D.registerMinigame(cakesMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(cakesMinigame);
  }
})();
