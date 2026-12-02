// ============================================================================
// CHIMPI & PINCHI PARTY 3D - GENERADOR DE TABLERO Y CASILLAS 3D
// ============================================================================

(function () {
  var PartyBoard = {};

  // Circuito de 24 casillas exteriores + 3 casillas del puente atajo central
  var TILE_BLUEPRINT = [
    { type: 'start', label: 'SALIDA',   icon: '🏁', color: '#10b981' }, // 0
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 1
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 2
    { type: 'event', label: 'EVENTO',   icon: '❓', color: '#2ec4b6' }, // 3
    { type: 'shop',  label: 'TIENDA',   icon: '🏪', color: '#9b5de5' }, // 4
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 5
    { type: 'blue',  label: 'CRUCE 🔀',  icon: '🔀', color: '#0ea5e9' }, // 6: Cruce con Atajo
    { type: 'red',   label: '-3 💰',    icon: '🔴', color: '#ef233c' }, // 7
    { type: 'duel',  label: 'DUELO',    icon: '⚔️', color: '#f77f00' }, // 8
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 9
    { type: 'boo',   label: 'FANTASMA', icon: '👻', color: '#6c5ce7' }, // 10: Casilla Ladrón / Zumbido
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 11
    { type: 'red',   label: '-3 💰',    icon: '🔴', color: '#ef233c' }, // 12
    { type: 'shop',  label: 'TIENDA',   icon: '🏪', color: '#9b5de5' }, // 13
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 14
    { type: 'event', label: 'EVENTO',   icon: '❓', color: '#2ec4b6' }, // 15
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 16
    { type: 'blue',  label: 'CONFLUYE', icon: '🔵', color: '#0078d7' }, // 17: Confluencia del Atajo
    { type: 'duel',  label: 'DUELO',    icon: '⚔️', color: '#f77f00' }, // 18
    { type: 'boo',   label: 'FANTASMA', icon: '👻', color: '#6c5ce7' }, // 19
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 20
    { type: 'event', label: 'EVENTO',   icon: '❓', color: '#2ec4b6' }, // 21
    { type: 'red',   label: '-3 💰',    icon: '🔴', color: '#ef233c' }, // 22
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }, // 23
    // --- Casillas del Atajo Central ---
    { type: 'event', label: 'EVENTO',   icon: '❓', color: '#2ec4b6' }, // 24
    { type: 'duel',  label: 'DUELO',    icon: '⚔️', color: '#f77f00' }, // 25
    { type: 'blue',  label: '+3 💰',    icon: '🔵', color: '#0078d7' }  // 26 -> conecta a 17
  ];

  // Textura superior de cada casilla 3D
  function createTileTopTexture(cfg, isStarTile, index, isHomestretch) {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    var bgColor = isStarTile ? '#ffb703' : cfg.color;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 16;
    ctx.strokeStyle = isStarTile ? '#fff3b0' : '#ffffff';
    ctx.stroke();

    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '72px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.fillText(isStarTile ? '⭐' : cfg.icon, 128, 102);

    ctx.font = '900 30px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    var text = isStarTile ? 'ESTRELLA' : cfg.label;
    if (isHomestretch && cfg.type === 'blue') text = '+6 💰';
    if (isHomestretch && cfg.type === 'red') text = '-6 💰';
    ctx.strokeText(text, 128, 178);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 128, 178);

    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('#' + (index + 1), 128, 214);

    var tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  // Modelado 3D de trampa sobre una casilla
  function createTrap3D(trapType, owner) {
    var g = new THREE.Group();
    if (trapType === 'ice') {
      var iceBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.5, 0.85),
        new THREE.MeshStandardMaterial({
          color: 0x90e0ef,
          transparent: true,
          opacity: 0.85,
          roughness: 0.85,
          metalness: 0
        })
      );
      iceBox.position.y = 0.25;
      g.add(iceBox);
      for (var k = 0; k < 3; k++) {
        var spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.85, metalness: 0 }));
        spike.position.set(-0.25 + k * 0.25, 0.6, (k % 2 === 0 ? 0.15 : -0.15));
        g.add(spike);
      }
    } else {
      var mudMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9, metalness: 0 });
      var mudBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.22, 12), mudMat);
      mudBase.position.y = 0.11;
      g.add(mudBase);
      var printMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.9, metalness: 0 });
      var print = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 8), printMat);
      print.position.y = 0.23;
      g.add(print);
    }
    g.userData = { trapType: trapType, owner: owner };
    return g;
  }

  PartyBoard.buildWorld = function (scene, theme) {
    theme = theme || 'island';
    var worldMod = (window.PartyWorlds && window.PartyWorlds[theme])
      ? window.PartyWorlds[theme]
      : (window.PartyWorlds ? window.PartyWorlds['island'] : null);

    var worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Construcción del entorno específico del mundo (mar, isla, decoraciones, monumento)
    var envResult = worldMod ? worldMod.buildEnvironment(worldGroup) : {};
    var centralMonument = envResult.centralMonument || null;

    // 2. Nubes temáticas flotantes en el cielo
    var clouds = [];
    var cloudColor = (worldMod && worldMod.cloudColor) ? worldMod.cloudColor : 0xffffff;
    var cloudMat = new THREE.MeshStandardMaterial({ color: cloudColor, roughness: 0.9, metalness: 0 });
    for (var c = 0; c < 8; c++) {
      var cg = new THREE.Group();
      var ang = (c / 8) * Math.PI * 2;
      var dist = 25 + (c % 2) * 5;
      var p1 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12), cloudMat);
      var p2 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 12), cloudMat);
      p2.position.set(1.1, -0.2, 0.2);
      var p3 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 12), cloudMat);
      p3.position.set(-1.1, -0.25, -0.1);
      cg.add(p1, p2, p3);
      cg.position.set(Math.cos(ang) * dist, 7.5 + (c % 3) * 1.4, Math.sin(ang) * dist);
      worldGroup.add(cg);
      clouds.push({ mesh: cg, angle: ang, dist: dist, speed: 0.04 + (c % 3) * 0.015 });
    }

    // 3. Generación de las Casillas 3D: 24 exteriores + 3 del atajo central
    var tiles = [];
    var totalOuter = 24;

    for (var i = 0; i < TILE_BLUEPRINT.length; i++) {
      var cfg = TILE_BLUEPRINT[i];
      var x, y, z;

      if (i < totalOuter) {
        var t = (i / totalOuter) * Math.PI * 2;
        var rx = 13.6 + Math.sin(t * 2) * 1.6;
        var rz = 11.4 + Math.cos(t * 3) * 1.3;
        x = Math.cos(t) * rx;
        z = Math.sin(t) * rz;
        y = Math.sin(t * 4) * 0.18;
      } else {
        var progress = (i - 23) / 4;
        var t6 = (6 / totalOuter) * Math.PI * 2;
        var t17 = (17 / totalOuter) * Math.PI * 2;
        var p6x = Math.cos(t6) * (13.6 + Math.sin(t6 * 2) * 1.6);
        var p6z = Math.sin(t6) * (11.4 + Math.cos(t6 * 3) * 1.3);
        var p17x = Math.cos(t17) * (13.6 + Math.sin(t17 * 2) * 1.6);
        var p17z = Math.sin(t17) * (11.4 + Math.cos(t17 * 3) * 1.3);

        x = p6x + (p17x - p6x) * progress;
        z = p6z + (p17z - p6z) * progress;
        y = 0.35 + Math.sin(progress * Math.PI) * 0.45;
      }

      var tileGroup = new THREE.Group();
      tileGroup.position.set(x, y, z);

      var sideMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
      var topMat = new THREE.MeshStandardMaterial({
        map: createTileTopTexture(cfg, false, i, false),
        roughness: 0.9,
        metalness: 0
      });
      var bottomMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0 });

      var cylinderGeo = new THREE.CylinderGeometry(1.12, 1.22, 0.36, 28);
      var tileMesh = new THREE.Mesh(cylinderGeo, [sideMat, topMat, bottomMat]);
      tileMesh.position.y = 0.18;
      tileMesh.castShadow = true;
      tileMesh.receiveShadow = true;
      tileMesh.rotation.y = -Math.PI / 2;
      tileGroup.add(tileMesh);

      worldGroup.add(tileGroup);

      tiles.push({
        index: i,
        type: cfg.type,
        label: cfg.label,
        icon: cfg.icon,
        color: cfg.color,
        position: new THREE.Vector3(x, y + 0.36, z),
        group: tileGroup,
        mesh: tileMesh,
        topMat: topMat,
        cfg: cfg,
        trapMesh: null,
        trapData: null
      });
    }

    // 4. Conectores / Puentes luminosos
    var connectorMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.15,
      roughness: 0.9,
      metalness: 0
    });

    for (var j = 0; j < totalOuter; j++) {
      var curr = tiles[j].position;
      var next = tiles[(j + 1) % totalOuter].position;
      var mid = new THREE.Vector3().addVectors(curr, next).multiplyScalar(0.5);
      var distBetween = curr.distanceTo(next);
      var bridgeGeo = new THREE.BoxGeometry(0.42, 0.12, Math.max(0.4, distBetween - 1.9));
      var bridge = new THREE.Mesh(bridgeGeo, connectorMat);
      bridge.position.set(mid.x, mid.y - 0.18, mid.z);
      bridge.lookAt(next.x, mid.y - 0.18, next.z);
      worldGroup.add(bridge);
    }

    // Puente Atajo Central: 6 -> 24 -> 25 -> 26 -> 17
    var shortcutPath = [6, 24, 25, 26, 17];
    var shortcutMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.2,
      roughness: 0.9,
      metalness: 0
    });
    for (var k = 0; k < shortcutPath.length - 1; k++) {
      var pCurr = tiles[shortcutPath[k]].position;
      var pNext = tiles[shortcutPath[k + 1]].position;
      var pMid = new THREE.Vector3().addVectors(pCurr, pNext).multiplyScalar(0.5);
      var pDist = pCurr.distanceTo(pNext);
      var sBridge = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, Math.max(0.4, pDist - 1.9)), shortcutMat);
      sBridge.position.set(pMid.x, pMid.y - 0.18, pMid.z);
      sBridge.lookAt(pNext.x, pMid.y - 0.18, pNext.z);
      worldGroup.add(sBridge);
    }

    // 5. Trofeo Estrella 3D + Haz de luz dorado
    var starTrophy = window.PartyModels.createStarTrophy3D();
    var beamGeo = new THREE.CylinderGeometry(0.65, 0.95, 6.5, 20, 1, true);
    var beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe600,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    var starBeam = new THREE.Mesh(beamGeo, beamMat);
    starBeam.position.y = 3.2;

    var starMarkerGroup = new THREE.Group();
    starTrophy.position.y = 1.65;
    starMarkerGroup.add(starTrophy);
    starMarkerGroup.add(starBeam);
    worldGroup.add(starMarkerGroup);

    var currentStarTileIndex = -1;
    var homestretchActive = false;

    function setStarTile(newIndex) {
      if (currentStarTileIndex >= 0 && tiles[currentStarTileIndex]) {
        var oldT = tiles[currentStarTileIndex];
        oldT.topMat.map = createTileTopTexture(oldT.cfg, false, oldT.index, homestretchActive);
        oldT.topMat.needsUpdate = true;
      }
      currentStarTileIndex = newIndex;
      var targetTile = tiles[newIndex];
      targetTile.topMat.map = createTileTopTexture(targetTile.cfg, true, targetTile.index, homestretchActive);
      targetTile.topMat.needsUpdate = true;
      starMarkerGroup.position.copy(targetTile.position);
    }

    function setHomestretchMode(enabled) {
      homestretchActive = !!enabled;
      tiles.forEach(function (t) {
        var isStar = (t.index === currentStarTileIndex);
        t.topMat.map = createTileTopTexture(t.cfg, isStar, t.index, homestretchActive);
        t.topMat.needsUpdate = true;
      });
    }

    function setTileTrap(tileIndex, trapType, owner) {
      var tile = tiles[tileIndex];
      if (!tile) return;
      if (tile.trapMesh) {
        tile.group.remove(tile.trapMesh);
      }
      var trapMesh = createTrap3D(trapType, owner);
      trapMesh.position.y = 0.36;
      tile.group.add(trapMesh);
      tile.trapMesh = trapMesh;
      tile.trapData = { type: trapType, owner: owner };
    }

    function removeTileTrap(tileIndex) {
      var tile = tiles[tileIndex];
      if (!tile || !tile.trapMesh) return null;
      var oldData = tile.trapData;
      tile.group.remove(tile.trapMesh);
      tile.trapMesh = null;
      tile.trapData = null;
      return oldData;
    }

    return {
      theme: theme,
      worldGroup: worldGroup,
      tiles: tiles,
      starMarkerGroup: starMarkerGroup,
      starTrophy: starTrophy,
      clouds: clouds,
      centralMonument: centralMonument,
      setStarTile: setStarTile,
      setHomestretchMode: setHomestretchMode,
      setTileTrap: setTileTrap,
      removeTileTrap: removeTileTrap,
      getStarTileIndex: function () {
        return currentStarTileIndex;
      },
      update: function (dt, elapsed) {
        if (starTrophy) {
          starTrophy.rotation.y += dt * 2.2;
          starTrophy.position.y = 1.65 + Math.sin(elapsed * 3.2) * 0.22;
        }
        if (centralMonument) {
          if (centralMonument.userData && centralMonument.userData.ring) {
            centralMonument.userData.ring.rotation.z += dt * 1.5;
          }
          centralMonument.rotation.y = Math.sin(elapsed * 0.5) * 0.15;
        }
        clouds.forEach(function (c) {
          c.angle += c.speed * dt;
          c.mesh.position.x = Math.cos(c.angle) * c.dist;
          c.mesh.position.z = Math.sin(c.angle) * c.dist;
        });
      }
    };
  };

  window.PartyBoard = PartyBoard;
})();
