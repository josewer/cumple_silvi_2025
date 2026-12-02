// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MUNDO 3: CIBERESPACIO MSN RETRO 2005 (MATE)
// ============================================================================

(function () {
  window.PartyWorlds = window.PartyWorlds || {};

  function createMsnTotemMonument() {
    var totemGroup = new THREE.Group();

    var cube = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.0, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0 })
    );
    cube.position.y = 0.5;
    totemGroup.add(cube);

    var pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.1, 3.2, 16),
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.88,
        metalness: 0
      })
    );
    pillar.position.y = 2.4;
    totemGroup.add(pillar);

    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.12, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ring.rotation.x = Math.PI / 3;
    ring.position.y = 2.6;
    totemGroup.add(ring);
    totemGroup.userData = { ring: ring };

    var msnOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.88,
        metalness: 0
      })
    );
    msnOrb.position.y = 4.4;
    totemGroup.add(msnOrb);

    return totemGroup;
  }

  function createHoloCrystal(x, z, isMagenta) {
    var group = new THREE.Group();
    var crystalGeo = new THREE.OctahedronGeometry(isMagenta ? 0.9 : 1.3, 0);
    var crystalMat = new THREE.MeshStandardMaterial({
      color: isMagenta ? 0xdb2777 : 0x0284c7,
      roughness: 0.9,
      metalness: 0
    });
    var crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystal.position.y = 1.6;
    group.add(crystal);
    group.position.set(x, 0, z);
    return group;
  }

  var msnWorld = {
    id: 'msn',
    name: 'Ciberespacio MSN',
    skyColor: 0x030712,
    seaColor: 0x030712,
    islandColor: 0x0f172a,
    contrastColor: 0x1e293b,
    cloudColor: 0x0284c7,

    buildEnvironment: function (worldGroup) {
      var sea = new THREE.Mesh(
        new THREE.CylinderGeometry(65, 65, 1.5, 48),
        new THREE.MeshStandardMaterial({ color: this.seaColor, roughness: 0.9, metalness: 0 })
      );
      sea.position.y = -1.1;
      sea.receiveShadow = true;
      worldGroup.add(sea);

      var gridHelper = new THREE.GridHelper(60, 30, 0x0284c7, 0x1e3a8a);
      gridHelper.position.y = -0.3;
      worldGroup.add(gridHelper);

      var island = new THREE.Mesh(
        new THREE.CylinderGeometry(19.5, 22.0, 1.2, 40),
        new THREE.MeshStandardMaterial({ color: this.islandColor, roughness: 0.9, metalness: 0 })
      );
      island.position.y = -0.55;
      island.receiveShadow = true;
      worldGroup.add(island);

      var cap = new THREE.Mesh(
        new THREE.CylinderGeometry(18.8, 19.6, 0.18, 36, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: this.contrastColor, roughness: 0.9, metalness: 0 })
      );
      cap.position.y = 0.04;
      cap.receiveShadow = true;
      worldGroup.add(cap);

      var crystalCoords = [
        { x: -6.2, z: -5.5, magenta: true },
        { x: 6.4, z: -5.2, magenta: true },
        { x: -7.0, z: 5.0, magenta: false },
        { x: 6.8, z: 5.4, magenta: false },
        { x: -17.5, z: -10.5, magenta: true },
        { x: 17.5, z: -10.2, magenta: true },
        { x: -17.2, z: 10.2, magenta: false },
        { x: 17.2, z: 10.5, magenta: false }
      ];
      crystalCoords.forEach(function (c) {
        worldGroup.add(createHoloCrystal(c.x, c.z, c.magenta));
      });

      var monument = createMsnTotemMonument();
      worldGroup.add(monument);

      return {
        centralMonument: monument
      };
    }
  };

  window.PartyWorlds['msn'] = msnWorld;
})();
