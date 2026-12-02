// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MUNDO 2: VOLCÁN DE CHOCOLATE Y CHUCHES (MATE)
// ============================================================================

(function () {
  window.PartyWorlds = window.PartyWorlds || {};

  function createChocolateVolcanoMonument() {
    var volcanoGroup = new THREE.Group();

    var cone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 4.5, 3.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.9, metalness: 0 })
    );
    cone.position.y = 1.75;
    cone.castShadow = true;
    volcanoGroup.add(cone);

    var lava = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 0.2, 20),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9, metalness: 0 })
    );
    lava.position.y = 3.5;
    volcanoGroup.add(lava);

    var cascade = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 3.2, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9, metalness: 0 })
    );
    cascade.position.set(0, 1.8, 2.5);
    cascade.rotation.x = 0.35;
    volcanoGroup.add(cascade);

    for (var f = 0; f < 4; f++) {
      var ang = (f / 4) * Math.PI * 2;
      var berry = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.9, metalness: 0 })
      );
      berry.position.set(Math.cos(ang) * 1.6, 3.6, Math.sin(ang) * 1.6);
      volcanoGroup.add(berry);
    }

    return volcanoGroup;
  }

  function createCandyDecor(x, z, isLollipop) {
    var group = new THREE.Group();
    if (isLollipop) {
      var stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0 })
      );
      stick.position.y = 1.1;
      var candy = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 0.3, 16),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.9, metalness: 0 })
      );
      candy.rotation.x = Math.PI / 2;
      candy.position.y = 2.2;
      group.add(stick, candy);
    } else {
      var stick2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 2.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.9, metalness: 0 })
      );
      stick2.position.y = 1.25;
      var hook = new THREE.Mesh(
        new THREE.TorusGeometry(0.4, 0.14, 8, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0 })
      );
      hook.position.set(0.4, 2.5, 0);
      group.add(stick2, hook);
    }
    group.position.set(x, 0, z);
    return group;
  }

  var chocolateWorld = {
    id: 'chocolate',
    name: 'Volcán Dulce',
    skyColor: 0x271406,
    seaColor: 0x3e1f0a,
    islandColor: 0xfbcfe8,
    contrastColor: 0xf9a8d4,
    cloudColor: 0xfce7f3,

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

      var glaze = new THREE.Mesh(
        new THREE.CylinderGeometry(18.8, 19.6, 0.18, 36, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: this.contrastColor, roughness: 0.9, metalness: 0 })
      );
      glaze.position.y = 0.04;
      glaze.receiveShadow = true;
      worldGroup.add(glaze);

      var decorCoords = [
        { x: -6.2, z: -5.5, lollipop: true },
        { x: 6.4, z: -5.2, lollipop: true },
        { x: -7.0, z: 5.0, lollipop: false },
        { x: 6.8, z: 5.4, lollipop: false },
        { x: -17.5, z: -10.5, lollipop: true },
        { x: 17.5, z: -10.2, lollipop: true },
        { x: -17.2, z: 10.2, lollipop: false },
        { x: 17.2, z: 10.5, lollipop: false }
      ];
      decorCoords.forEach(function (c) {
        worldGroup.add(createCandyDecor(c.x, c.z, c.lollipop));
      });

      var monument = createChocolateVolcanoMonument();
      worldGroup.add(monument);

      return {
        centralMonument: monument
      };
    }
  };

  window.PartyWorlds['chocolate'] = chocolateWorld;
})();
