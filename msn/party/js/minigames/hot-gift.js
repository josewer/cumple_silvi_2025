// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: EL REGALO EXPLOSIVO (PATATA CALIENTE 3D)
// ============================================================================

(function () {
  var hotGiftMinigame = {
    id: 'hot-gift',
    title: '💣 El Regalo Explosivo 3D',
    desc: '¡Quien tenga el regalo cuando explote pierde! Pásaselo a tu rival tocándole. Gana +10 💰',
    reward: 10,
    duration: 20,
    speed: 6.5,

    createPlatform: function () {
      var group = new THREE.Group();

      // Pista circular mate
      var floorGeo = new THREE.CylinderGeometry(5.4, 5.0, 0.8, 32);
      var floorMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.9, metalness: 0 });
      var floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.y = -0.4;
      floor.receiveShadow = true;
      group.add(floor);

      // Borde de la pista
      var rimGeo = new THREE.RingGeometry(5.0, 5.35, 32);
      rimGeo.rotateX(-Math.PI / 2);
      var rimMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
      var rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.y = 0.02;
      group.add(rim);

      // 4 Pilares de obstáculos
      var pilarGeo = new THREE.BoxGeometry(1.2, 1.8, 1.2);
      var pilarMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.9, metalness: 0 });
      var pilarPos = [
        { x: -2.2, z: -2.2 },
        { x: 2.2, z: -2.2 },
        { x: -2.2, z: 2.2 },
        { x: 2.2, z: 2.2 }
      ];
      pilarPos.forEach(function (pos) {
        var p = new THREE.Mesh(pilarGeo, pilarMat);
        p.position.set(pos.x, 0.9, pos.z);
        p.castShadow = true;
        group.add(p);
      });

      // Modelo 3D del Regalo-Bomba mate
      var giftBox = new THREE.Group();
      var boxMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.8, 0.8),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.88, metalness: 0 })
      );
      var ribbonMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.85, 0.25),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.88, metalness: 0 })
      );
      var fuse = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0 })
      );
      fuse.position.y = 0.55;
      var spark = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      spark.position.y = 0.78;

      giftBox.add(boxMesh, ribbonMesh, fuse, spark);
      giftBox.position.set(0, 1.85, 0);
      group.add(giftBox);

      group.userData = { giftBox: giftBox, spark: spark };
      return group;
    },

    initPlayerState: function (st) {
      st.holder = Math.random() < 0.5 ? 0 : 1;
      st.transferCooldown = 0.6;
      st.p1.score = (st.holder === 0 ? 0 : 1);
      st.p2.score = (st.holder === 1 ? 0 : 1);
      st.p1.x = -2.2;
      st.p1.z = 0;
      st.p2.x = 2.2;
      st.p2.z = 0;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      p.dashVx += (dx / dist) * 8.5;
      p.dashVz += (dz / dist) * 8.5;
    },

    updateAI: function (st, dt, speed) {
      var p1 = st.p1;
      var p2 = st.p2;
      var dx = p1.x - p2.x;
      var dz = p1.z - p2.z;
      var dist = Math.hypot(dx, dz) || 1;

      var aiSpeed = st.holder === 1 ? speed * 1.15 : speed * 0.95;

      if (st.holder === 1) {
        // Chimpi tiene la bomba: persigue a Pinchi
        p2.vx = (dx / dist) * aiSpeed;
        p2.vz = (dz / dist) * aiSpeed;
      } else {
        // Chimpi huye de Pinchi
        var escapeX = -dx;
        var escapeZ = -dz;
        if (Math.hypot(p2.x, p2.z) > 3.8) {
          escapeX = -p2.x;
          escapeZ = -p2.z;
        }
        var escapeDist = Math.hypot(escapeX, escapeZ) || 1;
        p2.vx = (escapeX / escapeDist) * aiSpeed;
        p2.vz = (escapeZ / escapeDist) * aiSpeed;
      }
    },

    updateLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;
      var giftBox = st.platform.userData.giftBox;
      var spark = st.platform.userData.spark;

      if (st.transferCooldown > 0) {
        st.transferCooldown -= dt;
      }

      // Limitar a la arena circular (radio 4.4)
      [p1, p2].forEach(function (p) {
        var r = Math.hypot(p.x, p.z);
        if (r > 4.4) {
          p.x = (p.x / r) * 4.4;
          p.z = (p.z / r) * 4.4;
          p.vx = 0;
          p.vz = 0;
        }
      });

      // Transferencia al chocar
      var dx = p2.x - p1.x;
      var dz = p2.z - p1.z;
      var dist = Math.hypot(dx, dz);

      if (dist < 1.35 && st.transferCooldown <= 0) {
        st.holder = (st.holder === 0 ? 1 : 0);
        st.transferCooldown = 0.85;
        if (window.PartyAudio) window.PartyAudio.playBump();
      }

      // La bomba siempre sigue sobre la cabeza del portador
      var carrier = st.holder === 0 ? p1 : p2;
      giftBox.position.x = carrier.x;
      giftBox.position.z = carrier.z;
      giftBox.position.y = (carrier.y || 0) + 1.85 + Math.sin(Date.now() * 0.008) * 0.08;
      giftBox.rotation.y += dt * 3.0;

      if (spark) {
        spark.visible = Math.sin(Date.now() * 0.03) > 0;
      }

      p1.score = (st.holder === 0 ? 0 : 1);
      p2.score = (st.holder === 1 ? 0 : 1);
    },

    determineWinner: function (st) {
      return st.holder === 0 ? 'chimpi' : 'pinchi';
    }
  };

  if (window.PartyMinigames3D && typeof window.PartyMinigames3D.registerMinigame === 'function') {
    window.PartyMinigames3D.registerMinigame(hotGiftMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(hotGiftMinigame);
  }
})();
