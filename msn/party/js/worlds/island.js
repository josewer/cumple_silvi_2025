// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MUNDO 1: ISLA CUMPLEAÑOS (ACABADO MATE)
// ============================================================================

(function () {
  window.PartyWorlds = window.PartyWorlds || {};

  function createCentralCakeMonument() {
    var cakeGroup = new THREE.Group();
    var basePedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 4.0, 0.9, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0 })
    );
    basePedestal.position.y = 0.45;
    basePedestal.receiveShadow = true;
    cakeGroup.add(basePedestal);

    var tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.6, 1.35, 24),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.9, metalness: 0 })
    );
    tier1.position.y = 1.55;
    tier1.castShadow = true;
    cakeGroup.add(tier1);

    var tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.85, 1.15, 24),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9, metalness: 0 })
    );
    tier2.position.y = 2.75;
    tier2.castShadow = true;
    cakeGroup.add(tier2);

    var frosting = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.22, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0 })
    );
    frosting.rotation.x = Math.PI / 2;
    frosting.position.y = 3.32;
    cakeGroup.add(frosting);

    var candlePositions = [
      { x: -0.65, z: 0.35 },
      { x: 0.65, z: 0.35 },
      { x: 0, z: -0.65 }
    ];
    candlePositions.forEach(function (pos) {
      var candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.95, 12),
        new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9, metalness: 0 })
      );
      candle.position.set(pos.x, 3.8, pos.z);
      cakeGroup.add(candle);

      var flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.42, 10),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      flame.position.set(pos.x, 4.45, pos.z);
      cakeGroup.add(flame);
    });

    return cakeGroup;
  }

  function createLowPolyTree(x, z, isSnowy) {
    var tree = new THREE.Group();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.32, 1.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, metalness: 0 })
    );
    trunk.position.y = 0.55;
    trunk.castShadow = true;
    tree.add(trunk);

    var leavesColor = isSnowy ? 0x22c55e : 0x16a34a;
    var crown1 = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: leavesColor, roughness: 0.9, metalness: 0 })
    );
    crown1.position.y = 1.6;
    crown1.castShadow = true;
    tree.add(crown1);

    var crown2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 1.35, 12),
      new THREE.MeshStandardMaterial({ color: isSnowy ? 0xe0f2fe : 0x4ade80, roughness: 0.9, metalness: 0 })
    );
    crown2.position.y = 2.45;
    crown2.castShadow = true;
    tree.add(crown2);

    tree.position.set(x, 0, z);
    return tree;
  }

  var islandWorld = {
    id: 'island',
    name: 'Isla Cumpleaños',
    skyColor: 0x0f172a,
    seaColor: 0x0284c7,
    islandColor: 0x4ade80,
    contrastColor: 0xe0f2fe,
    cloudColor: 0xffffff,

    buildEnvironment: function (worldGroup) {
      var sea = new THREE.Mesh(
        new THREE.CylinderGeometry(65, 65, 1.5, 48),
        new THREE.MeshStandardMaterial({ color: this.seaColor, roughness: 0.9, metalness: 0 })
      );
      sea.position.y = -1.1;
      sea.receiveShadow = true;
      worldGroup.add(sea);

      var island = new THREE.Mesh(
        new THREE.CylinderGeometry(19.5, 22.0, 1.2, 40),
        new THREE.MeshStandardMaterial({ color: this.islandColor, roughness: 0.9, metalness: 0 })
      );
      island.position.y = -0.55;
      island.receiveShadow = true;
      worldGroup.add(island);

      var snowCap = new THREE.Mesh(
        new THREE.CylinderGeometry(18.8, 19.6, 0.18, 36, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: this.contrastColor, roughness: 0.9, metalness: 0 })
      );
      snowCap.position.y = 0.04;
      snowCap.receiveShadow = true;
      worldGroup.add(snowCap);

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

      var monument = createCentralCakeMonument();
      worldGroup.add(monument);

      return {
        centralMonument: monument
      };
    }
  };

  window.PartyWorlds['island'] = islandWorld;
})();
