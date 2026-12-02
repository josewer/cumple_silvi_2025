// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: ¡FOTO DE CUMPLEAÑOS! 3D (MATE)
// ============================================================================

(function () {
  var posePhotoMinigame = {
    id: 'pose-photo',
    title: '📸 ¡Foto de Cumpleaños! 3D',
    desc: '¡Colócate en el foco de la cámara cuando salte el flash! Empuja a tu rival. Gana +10 💰',
    reward: 10,
    duration: 21,
    speed: 6.0,

    createPlatform: function () {
      var group = new THREE.Group();

      var floorGeo = new THREE.CylinderGeometry(5.4, 5.0, 0.7, 32);
      var floorMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.9, metalness: 0 });
      var floor = new THREE.Mesh(floorGeo, floorMat);
      floor.position.y = -0.35;
      floor.receiveShadow = true;
      group.add(floor);

      var spotGeo = new THREE.RingGeometry(0.1, 1.6, 32);
      spotGeo.rotateX(-Math.PI / 2);
      var spotMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      var spotlight = new THREE.Mesh(spotGeo, spotMat);
      spotlight.position.set(0, 0.02, 0);
      group.add(spotlight);

      group.userData = { spotlight: spotlight };
      return group;
    },

    initPlayerState: function (st) {
      st.p1.score = 0;
      st.p2.score = 0;
      st.photoTimer = 6.0;
      st.photosTaken = 0;
      st.spotX = 0;
      st.spotZ = 0;
      st.targetSpotX = 0;
      st.targetSpotZ = 0;
      st.p1.x = -1.8;
      st.p1.y = 0;
      st.p1.z = 0;
      st.p2.x = 1.8;
      st.p2.y = 0;
      st.p2.z = 0;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      p.dashVx += (dx / dist) * 8.5;
      p.dashVz += (dz / dist) * 8.5;
    },

    updateAI: function (st, dt, speed) {
      var p2 = st.p2;
      var dx = st.spotX - p2.x;
      var dz = st.spotZ - p2.z;
      var dist = Math.hypot(dx, dz) || 1;
      p2.vx = (dx / dist) * speed;
      p2.vz = (dz / dist) * speed;

      if (st.photoTimer < 1.5 && Math.hypot(st.p1.x - p2.x, st.p1.z - p2.z) < 1.8) {
        window.PartyMinigames3D.triggerDash(1);
      }
    },

    updateLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;
      var spotlight = st.platform.userData.spotlight;

      st.photoTimer -= dt;

      if (!st.targetSpotX || Math.hypot(st.targetSpotX - st.spotX, st.targetSpotZ - st.spotZ) < 0.2) {
        var ang = Math.random() * Math.PI * 2;
        var r = 1.0 + Math.random() * 2.6;
        st.targetSpotX = Math.cos(ang) * r;
        st.targetSpotZ = Math.sin(ang) * r;
      }
      st.spotX += (st.targetSpotX - st.spotX) * 2.2 * dt;
      st.spotZ += (st.targetSpotZ - st.spotZ) * 2.2 * dt;

      spotlight.position.x = st.spotX;
      spotlight.position.z = st.spotZ;

      // Colisión
      var dx = p2.x - p1.x;
      var dz = p2.z - p1.z;
      var dist = Math.hypot(dx, dz);
      if (dist < 1.3 && dist > 0.001) {
        var nx = dx / dist;
        var nz = dz / dist;
        p1.dashVx -= nx * 4.5;
        p1.dashVz -= nz * 4.5;
        p2.dashVx += nx * 4.5;
        p2.dashVz += nz * 4.5;
        if (window.PartyAudio) window.PartyAudio.playBump();
      }

      // Parpadeo en los últimos 1.5s
      if (st.photoTimer < 1.5) {
        spotlight.material.color.setHex(Math.sin(Date.now() * 0.02) > 0 ? 0xffffff : 0xf59e0b);
      } else {
        spotlight.material.color.setHex(0xfacc15);
      }

      // Flash de la foto
      if (st.photoTimer <= 0) {
        st.photosTaken++;
        st.photoTimer = 6.0;

        var d1 = Math.hypot(p1.x - st.spotX, p1.z - st.spotZ);
        var d2 = Math.hypot(p2.x - st.spotX, p2.z - st.spotZ);

        var pts1 = d1 <= 1.6 ? Math.round((1.6 - d1) * 60) + 20 : 0;
        var pts2 = d2 <= 1.6 ? Math.round((1.6 - d2) * 60) + 20 : 0;

        p1.score += pts1;
        p2.score += pts2;

        if (window.PartyAudio) window.PartyAudio.playCountdownBeep(true);

        if (st.photosTaken >= 3) {
          window.PartyMinigames3D.finishMinigame(p1.score >= p2.score ? 'pinchi' : 'chimpi', false);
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
    window.PartyMinigames3D.registerMinigame(posePhotoMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(posePhotoMinigame);
  }
})();
