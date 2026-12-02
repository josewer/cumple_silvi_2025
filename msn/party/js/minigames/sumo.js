// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MINIJUEGO: DUELO EN EL TÉMPANO (SUMO 3D MATE)
// ============================================================================

(function () {
  var sumoMinigame = {
    id: 'sumo',
    title: '🧊 Duelo en el Témpano 3D',
    desc: '¡Muévete y usa el EMPUJÓN para sacar a tu rival del hielo flotante! Gana +10 💰',
    reward: 10,
    duration: 20,
    speed: 6.8,

    createPlatform: function () {
      var group = new THREE.Group();

      var iceGeo = new THREE.CylinderGeometry(5.6, 4.8, 1.2, 32);
      var iceMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.9,
        metalness: 0
      });
      var iceMesh = new THREE.Mesh(iceGeo, iceMat);
      iceMesh.position.y = -0.6;
      iceMesh.receiveShadow = true;
      group.add(iceMesh);

      var rimGeo = new THREE.RingGeometry(5.15, 5.55, 36);
      rimGeo.rotateX(-Math.PI / 2);
      var rimMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide
      });
      var rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.y = 0.02;
      group.add(rim);

      // Mar debajo
      var seaGeo = new THREE.CylinderGeometry(14, 14, 1, 32);
      var seaMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.9, metalness: 0 });
      var sea = new THREE.Mesh(seaGeo, seaMat);
      sea.position.y = -5.0;
      group.add(sea);

      return group;
    },

    initPlayerState: function (st) {
      st.p1.score = 0;
      st.p2.score = 0;
      st.p1.x = -2.2;
      st.p1.y = 0;
      st.p1.z = 0;
      st.p2.x = 2.2;
      st.p2.y = 0;
      st.p2.z = 0;
      st.p1.fallen = false;
      st.p2.fallen = false;
    },

    triggerDash: function (st, playerIndex, p, other, dist, dx, dz) {
      if (p.fallen) return;
      p.dashVx += (dx / dist) * 9.5;
      p.dashVz += (dz / dist) * 9.5;
    },

    updateAI: function (st, dt, speed) {
      var p1 = st.p1;
      var p2 = st.p2;
      if (p2.fallen) return;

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
      p2.vx = (dx / d) * speed;
      p2.vz = (dz / d) * speed;

      if (Math.hypot(p1.x - p2.x, p1.z - p2.z) < 2.0 && Math.random() < 0.04) {
        window.PartyMinigames3D.triggerDash(1);
      }
    },

    updateLogic: function (st, dt) {
      var p1 = st.p1;
      var p2 = st.p2;

      // Colisión física entre ambos muñecos
      var dx = p2.x - p1.x;
      var dz = p2.z - p1.z;
      var dist = Math.hypot(dx, dz);
      var minDist = 1.32;

      if (dist < minDist && dist > 0.001 && !p1.fallen && !p2.fallen) {
        var nx = dx / dist;
        var nz = dz / dist;
        var overlap = minDist - dist;
        p1.x -= nx * overlap * 0.5;
        p1.z -= nz * overlap * 0.5;
        p2.x += nx * overlap * 0.5;
        p2.z += nz * overlap * 0.5;

        var force = 6.5;
        p1.dashVx -= nx * force;
        p1.dashVz -= nz * force;
        p2.dashVx += nx * force;
        p2.dashVz += nz * force;
        if (window.PartyAudio) window.PartyAudio.playBump();
      }

      // Inclinación del témpano
      var avgX = (p1.x + p2.x) * 0.5;
      var avgZ = (p1.z + p2.z) * 0.5;
      st.platform.rotation.z = -avgX * 0.025;
      st.platform.rotation.x = avgZ * 0.025;

      var r1 = Math.hypot(p1.x, p1.z);
      var r2 = Math.hypot(p2.x, p2.z);
      p1.score = Math.max(0, Math.round((5.6 - r1) * 20));
      p2.score = Math.max(0, Math.round((5.6 - r2) * 20));

      // Detección de caída al agua
      if (r1 > 5.65) {
        p1.fallen = true;
        p1.vy = (p1.vy || 0) - 16 * dt;
        p1.y = (p1.y || 0) + p1.vy * dt;
        if (p1.y < -3.0) {
          window.PartyMinigames3D.finishMinigame('chimpi', false);
        }
      }
      if (r2 > 5.65) {
        p2.fallen = true;
        p2.vy = (p2.vy || 0) - 16 * dt;
        p2.y = (p2.y || 0) + p2.vy * dt;
        if (p2.y < -3.0) {
          window.PartyMinigames3D.finishMinigame('pinchi', false);
        }
      }
    },

    onClientPredict: function (st, dt) {
      var avgX = (st.p1.x + st.p2.x) * 0.5;
      var avgZ = (st.p1.z + st.p2.z) * 0.5;
      st.platform.rotation.z = -avgX * 0.025;
      st.platform.rotation.x = avgZ * 0.025;
    },

    determineWinner: function (st) {
      var d1 = Math.hypot(st.p1.x, st.p1.z);
      var d2 = Math.hypot(st.p2.x, st.p2.z);
      return d1 <= d2 ? 'pinchi' : 'chimpi';
    }
  };

  if (window.PartyMinigames3D && typeof window.PartyMinigames3D.registerMinigame === 'function') {
    window.PartyMinigames3D.registerMinigame(sumoMinigame);
  } else {
    window._pendingPartyMinigames = window._pendingPartyMinigames || [];
    window._pendingPartyMinigames.push(sumoMinigame);
  }
})();
