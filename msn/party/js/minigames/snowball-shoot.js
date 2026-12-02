// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: CAÑONAZO POLAR 3D (MATE)
// ============================================================================

(function () {
  var snowballShootMinigame = {
    id: 'snowball-shoot',
    title: '❄️ Cañonazo Polar 3D',
    desc: '¡Dispara bolas de nieve con ACCIÓN! Tienes 3 vidas. Cúbrete tras los bloques. Gana +10 💰',
    reward: 10,
    duration: 25,
    speed: 5.8,

    createPlatform: function () {
      var group = new THREE.Group();

      var floorGeo = new THREE.BoxGeometry(11, 0.6, 9);
      var floorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0 });
      var floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.y = -0.3;
      floor.receiveShadow = true;
      group.add(floor);

      var blocks = [];
      var blockMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9, metalness: 0 });
      var bGeo = new THREE.BoxGeometry(0.9, 1.2, 0.9);
      var bCoords = [
        { x: -1.6, z: 0 },
        { x: 1.6, z: 0 },
        { x: 0, z: -1.8 },
        { x: 0, z: 1.8 }
      ];
      bCoords.forEach(function (c) {
        var m = new THREE.Mesh(bGeo, blockMat);
        m.position.set(c.x, 0.6, c.z);
        m.castShadow = true;
        group.add(m);
        blocks.push(m);
      });

      var bullets = [];
      var bulletGeo = new THREE.SphereGeometry(0.24, 10, 10);
      var bulletMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });

      group.userData = { blocks: blocks, bullets: bullets, bulletGeo: bulletGeo, bulletMat: bulletMat, group: group };
      return group;
    },

    initPlayerState: function (st) {
      st.p1.lives = 3;
      st.p2.lives = 3;
      st.p1.score = 3;
      st.p2.score = 3;
      st.p1.shootCooldown = 0;
      st.p2.shootCooldown = 0;
      st.bullets = [];

      st.p1.x = -3.8;
      st.p1.y = 0;
      st.p1.z = 0;
      st.p2.x = 3.8;
      st.p2.y = 0;
      st.p2.z = 0;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      if (p.shootCooldown && p.shootCooldown > 0) return;
      p.shootCooldown = 0.45;

      var dirX = dx / dist;
      var dirZ = dz / dist;
      if (Math.abs(dirX) < 0.05 && Math.abs(dirZ) < 0.05) {
        dirX = playerIndex === 0 ? 1 : -1;
        dirZ = 0;
      }

      var bMesh = new THREE.Mesh(st.platform.userData.bulletGeo, st.platform.userData.bulletMat);
      bMesh.position.set(p.x + dirX * 0.7, 0.5, p.z + dirZ * 0.7);
      st.arenaRoot.add(bMesh);

      st.bullets.push({
        mesh: bMesh,
        owner: playerIndex,
        x: p.x + dirX * 0.7,
        z: p.z + dirZ * 0.7,
        vx: dirX * 11,
        vz: dirZ * 11,
        life: 1.8
      });

      if (window.PartyAudio) window.PartyAudio.playDiceTick();
    },

    updateAI: function (st, dt, speed) {
      var p1 = st.p1;
      var p2 = st.p2;

      var targetX = 3.6;
      var targetZ = p1.z + (Math.sin(Date.now() * 0.003) * 2.2);
      var dx = targetX - p2.x;
      var dz = targetZ - p2.z;
      p2.vx = dx * 2.5;
      p2.vz = dz * 2.5;

      p2.shootCooldown = (p2.shootCooldown || 0) - dt;
      if (p2.shootCooldown <= 0) {
        window.PartyMinigames3D.triggerDash(1);
        p2.shootCooldown = 0.8 + Math.random() * 0.6;
      }
    },

    updateLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;

      if (p1.shootCooldown > 0) p1.shootCooldown -= dt;
      if (p2.shootCooldown > 0) p2.shootCooldown -= dt;

      [p1, p2].forEach(function (p) {
        p.x = Math.max(-5.0, Math.min(5.0, p.x));
        p.z = Math.max(-4.0, Math.min(4.0, p.z));
      });

      for (var i = st.bullets.length - 1; i >= 0; i--) {
        var b = st.bullets[i];
        b.life -= dt;
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        b.mesh.position.set(b.x, 0.5, b.z);

        var hitTarget = false;
        if (b.owner === 1 && Math.hypot(b.x - p1.x, b.z - p1.z) < 0.75) {
          p1.lives--;
          hitTarget = true;
          if (window.PartyAudio) window.PartyAudio.playCoinLoss();
        } else if (b.owner === 0 && Math.hypot(b.x - p2.x, b.z - p2.z) < 0.75) {
          p2.lives--;
          hitTarget = true;
          if (window.PartyAudio) window.PartyAudio.playCoinGain();
        }

        if (b.life <= 0 || hitTarget || Math.abs(b.x) > 6 || Math.abs(b.z) > 5) {
          st.arenaRoot.remove(b.mesh);
          st.bullets.splice(i, 1);
        }
      }

      p1.score = Math.max(0, p1.lives);
      p2.score = Math.max(0, p2.lives);

      if (p1.lives <= 0) {
        window.PartyMinigames3D.finishMinigame('chimpi', false);
      } else if (p2.lives <= 0) {
        window.PartyMinigames3D.finishMinigame('pinchi', false);
      }
    },

    determineWinner: function (st) {
      if (st.p1.lives > st.p2.lives) return 'pinchi';
      if (st.p2.lives > st.p1.lives) return 'chimpi';
      return 'tie';
    }
  };

  if (window.PartyMinigames3D && typeof window.PartyMinigames3D.registerMinigame === 'function') {
    window.PartyMinigames3D.registerMinigame(snowballShootMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(snowballShootMinigame);
  }
})();
