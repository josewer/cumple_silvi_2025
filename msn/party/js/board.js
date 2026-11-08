// ============================================================================
// CHIMPI & PINCHI PARTY 3D - GENERADOR DEL MUNDO Y TABLERO 3D
// ============================================================================

(function () {
  var PartyBoard = {};

  // Definición de las 24 casillas del circuito 3D alrededor de la Isla de Cumpleaños
  var TILE_BLUEPRINT = [
    { type: 'start',  label: 'SALIDA', icon: '🏁', color: '#10b981' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'event',  label: 'EVENTO', icon: '❓', color: '#2ec4b6' },
    { type: 'shop',   label: 'TIENDA', icon: '🏪', color: '#9b5de5' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'red',    label: '-3 💰',  icon: '🔴', color: '#ef233c' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'duel',   label: 'DUELO',  icon: '⚔️', color: '#f77f00' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'event',  label: 'EVENTO', icon: '❓', color: '#2ec4b6' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'red',    label: '-3 💰',  icon: '🔴', color: '#ef233c' },
    { type: 'shop',   label: 'TIENDA', icon: '🏪', color: '#9b5de5' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'event',  label: 'EVENTO', icon: '❓', color: '#2ec4b6' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'red',    label: '-3 💰',  icon: '🔴', color: '#ef233c' },
    { type: 'duel',   label: 'DUELO',  icon: '⚔️', color: '#f77f00' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' },
    { type: 'event',  label: 'EVENTO', icon: '❓', color: '#2ec4b6' },
    { type: 'red',    label: '-3 💰',  icon: '🔴', color: '#ef233c' },
    { type: 'blue',   label: '+3 💰',  icon: '🔵', color: '#0078d7' }
  ];

  // Textura superior de cada casilla 3D
  function createTileTopTexture(cfg, isStarTile, index) {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    var bgColor = isStarTile ? '#ffb703' : cfg.color;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    // Borde circular brillante
    ctx.lineWidth = 16;
    ctx.strokeStyle = isStarTile ? '#fff3b0' : '#ffffff';
    ctx.stroke();

    // Anillo interior
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.stroke();

    // Icono y texto
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '72px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.fillText(isStarTile ? '⭐' : cfg.icon, 128, 102);

    ctx.font = '900 32px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    var text = isStarTile ? 'ESTRELLA' : cfg.label;
    ctx.strokeText(text, 128, 178);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 128, 178);

    // Número de casilla discreto
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('#' + (index + 1), 128, 214);

    var tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  // Monumento Central: Gran Tarta 3D de Cumpleaños de Pinchi & Chimpi
  function createCentralCakeMonument() {
    var cakeGroup = new THREE.Group();

    // Pedestal de piedra/hielo
    var basePedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 4.0, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    basePedestal.position.y = 0.45;
    basePedestal.receiveShadow = true;
    cakeGroup.add(basePedestal);

    // Piso 1 de tarta (fresa/rosa Chimpi)
    var tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.6, 1.35, 24),
      new THREE.MeshStandardMaterial({ color: 0xff85a1, roughness: 0.35 })
    );
    tier1.position.y = 1.55;
    tier1.castShadow = true;
    cakeGroup.add(tier1);

    // Piso 2 de tarta (vainilla/hielo Pinchi)
    var tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.85, 1.15, 24),
      new THREE.MeshStandardMaterial({ color: 0x90e0ef, roughness: 0.3 })
    );
    tier2.position.y = 2.75;
    tier2.castShadow = true;
    cakeGroup.add(tier2);

    // Cobertura de nata superior
    var frosting = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.22, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    );
    frosting.rotation.x = Math.PI / 2;
    frosting.position.y = 3.32;
    cakeGroup.add(frosting);

    // 3 Velas encendidas en la cima
    var candlePositions = [
      { x: -0.65, z: 0.35 },
      { x: 0.65, z: 0.35 },
      { x: 0, z: -0.65 }
    ];
    candlePositions.forEach(function (pos) {
      var candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.95, 12),
        new THREE.MeshStandardMaterial({ color: 0xfff8e7 })
      );
      candle.position.set(pos.x, 3.8, pos.z);
      cakeGroup.add(candle);

      var flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.42, 10),
        new THREE.MeshBasicMaterial({ color: 0xffbe0b })
      );
      flame.position.set(pos.x, 4.45, pos.z);
      cakeGroup.add(flame);
    });

    return cakeGroup;
  }

  // Árboles decorativos Low-Poly (Pinos nevados y Árboles de Bellota)
  function createLowPolyTree(x, z, isSnowy) {
    var tree = new THREE.Group();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.32, 1.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.7 })
    );
    trunk.position.y = 0.55;
    trunk.castShadow = true;
    tree.add(trunk);

    var leavesColor = isSnowy ? 0x38b000 : 0x52b788;
    var crown1 = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: leavesColor, roughness: 0.5 })
    );
    crown1.position.y = 1.6;
    crown1.castShadow = true;
    tree.add(crown1);

    var crown2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 1.35, 12),
      new THREE.MeshStandardMaterial({ color: isSnowy ? 0xe0fbfc : 0x74c69d, roughness: 0.4 })
    );
    crown2.position.y = 2.45;
    crown2.castShadow = true;
    tree.add(crown2);

    tree.position.set(x, 0, z);
    return tree;
  }

  PartyBoard.buildWorld = function (scene) {
    var worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Mar estilizado brillante
    var seaGeo = new THREE.CylinderGeometry(65, 65, 1.5, 48);
    var seaMat = new THREE.MeshStandardMaterial({
      color: 0x0077b6,
      roughness: 0.25,
      metalness: 0.15
    });
    var sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.y = -1.1;
    sea.receiveShadow = true;
    worldGroup.add(sea);

    // 2. Isla Principal (Mitad Pradera de Chimpi / Mitad Glaciar de Pinchi)
    var islandGeo = new THREE.CylinderGeometry(19.5, 22.0, 1.2, 40);
    var islandMat = new THREE.MeshStandardMaterial({
      color: 0x80ed99,
      roughness: 0.65
    });
    var island = new THREE.Mesh(islandGeo, islandMat);
    island.position.y = -0.55;
    island.receiveShadow = true;
    worldGroup.add(island);

    // Zona glaciar nevada en la mitad norte de la isla
    var snowCapGeo = new THREE.CylinderGeometry(18.8, 19.6, 0.18, 36, 1, false, 0, Math.PI);
    var snowCapMat = new THREE.MeshStandardMaterial({
      color: 0xe0f7fa,
      roughness: 0.35
    });
    var snowCap = new THREE.Mesh(snowCapGeo, snowCapMat);
    snowCap.position.y = 0.04;
    snowCap.receiveShadow = true;
    worldGroup.add(snowCap);

    // 3. Monumento Central (Tarta de Cumpleaños)
    var cakeMonument = createCentralCakeMonument();
    worldGroup.add(cakeMonument);

    // 4. Decoración de árboles y nubes flotantes
    var treeCoords = [
      { x: -6.2, z: -5.5, snow: true },
      { x: 6.4, z: -5.2, snow: true },
      { x: -7.0, z: 5.0, snow: false },
      { x: 6.8, z: 5.4, snow: false },
      { x: -17.5, z: -10.5, snow: true },
      { x: 17.5, z: -10.2, snow: true },
      { x: -17.2, z: 10.2, snow: false },
      { x: 17.2, z: 10.5, snow: false }
    ];
    treeCoords.forEach(function (tc) {
      worldGroup.add(createLowPolyTree(tc.x, tc.z, tc.snow));
    });

    // Nubes esponjosas en el cielo
    var clouds = [];
    var cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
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

    // 5. Generación de las 24 Casillas 3D en circuito escénico con curvas suaves
    var tiles = [];
    var total = TILE_BLUEPRINT.length;

    for (var i = 0; i < total; i++) {
      var t = (i / total) * Math.PI * 2;
      // Circuito ovalado con ondulación suave estilo isla Mario Party
      var rx = 13.6 + Math.sin(t * 2) * 1.6;
      var rz = 11.4 + Math.cos(t * 3) * 1.3;
      var x = Math.cos(t) * rx;
      var z = Math.sin(t) * rz;
      var y = Math.sin(t * 4) * 0.18;

      var cfg = TILE_BLUEPRINT[i];
      var tileGroup = new THREE.Group();
      tileGroup.position.set(x, y, z);

      // Cuerpo cilíndrico de la casilla
      var sideMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.3,
        metalness: 0.1
      });
      var topMat = new THREE.MeshStandardMaterial({
        map: createTileTopTexture(cfg, false, i),
        roughness: 0.25
      });
      var bottomMat = new THREE.MeshStandardMaterial({ color: 0x334155 });

      var cylinderGeo = new THREE.CylinderGeometry(1.12, 1.22, 0.36, 28);
      var tileMesh = new THREE.Mesh(cylinderGeo, [sideMat, topMat, bottomMat]);
      tileMesh.position.y = 0.18;
      tileMesh.castShadow = true;
      tileMesh.receiveShadow = true;
      // Girar cara superior para que se lea de frente a la cámara (hacia +Z)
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
        cfg: cfg
      });
    }

    // 6. Senderos / Puentes luminosos conectando casilla con casilla
    var connectorMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.25,
      roughness: 0.4
    });

    for (var j = 0; j < tiles.length; j++) {
      var curr = tiles[j].position;
      var next = tiles[(j + 1) % tiles.length].position;
      var mid = new THREE.Vector3().addVectors(curr, next).multiplyScalar(0.5);
      var distBetween = curr.distanceTo(next);

      var bridgeGeo = new THREE.BoxGeometry(0.42, 0.12, Math.max(0.4, distBetween - 1.9));
      var bridge = new THREE.Mesh(bridgeGeo, connectorMat);
      bridge.position.set(mid.x, mid.y - 0.18, mid.z);
      bridge.lookAt(next.x, mid.y - 0.18, next.z);
      worldGroup.add(bridge);
    }

    // 7. Trofeo Estrella 3D + Haz de luz dorado en la casilla de la Estrella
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

    function setStarTile(newIndex) {
      // Restaurar casilla anterior
      if (currentStarTileIndex >= 0 && tiles[currentStarTileIndex]) {
        var oldT = tiles[currentStarTileIndex];
        oldT.topMat.map = createTileTopTexture(oldT.cfg, false, oldT.index);
        oldT.topMat.needsUpdate = true;
      }
      currentStarTileIndex = newIndex;
      var targetTile = tiles[newIndex];
      targetTile.topMat.map = createTileTopTexture(targetTile.cfg, true, targetTile.index);
      targetTile.topMat.needsUpdate = true;

      starMarkerGroup.position.copy(targetTile.position);
    }

    return {
      worldGroup: worldGroup,
      tiles: tiles,
      starMarkerGroup: starMarkerGroup,
      starTrophy: starTrophy,
      clouds: clouds,
      cakeMonument: cakeMonument,
      setStarTile: setStarTile,
      getStarTileIndex: function () {
        return currentStarTileIndex;
      },
      update: function (dt, elapsed) {
        if (starTrophy) {
          starTrophy.rotation.y += dt * 2.2;
          starTrophy.position.y = 1.65 + Math.sin(elapsed * 3.2) * 0.22;
        }
        if (cakeMonument) {
          cakeMonument.rotation.y = Math.sin(elapsed * 0.5) * 0.15;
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

