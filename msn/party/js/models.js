// ============================================================================
// CHIMPI & PINCHI PARTY 3D - MODELOS 3D PROCEDURALES (ACABADO MATE SUAVE)
// ============================================================================

(function () {
  var PartyModels = {};

  // --------------------------------------------------------------------------
  // 1. PINCHI EL PINGÜINO 3D (🐧) - ESTILO MATE
  // --------------------------------------------------------------------------
  PartyModels.createPinchi3D = function () {
    var root = new THREE.Group();
    var bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    var blackMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9,
      metalness: 0
    });
    var whiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.9,
      metalness: 0
    });
    var orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.88,
      metalness: 0
    });
    var scarfMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.9,
      metalness: 0
    });
    var cheekMat = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

    // Torso ovoide
    var torsoGeo = new THREE.SphereGeometry(0.62, 24, 20);
    torsoGeo.scale(1, 1.22, 0.92);
    var torso = new THREE.Mesh(torsoGeo, blackMat);
    torso.position.y = 0.82;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Barriguita blanca
    var bellyGeo = new THREE.SphereGeometry(0.52, 20, 18);
    bellyGeo.scale(0.88, 1.08, 0.65);
    var belly = new THREE.Mesh(bellyGeo, whiteMat);
    belly.position.set(0, 0.78, 0.28);
    bodyGroup.add(belly);

    // Cabeza
    var headGeo = new THREE.SphereGeometry(0.5, 24, 20);
    var head = new THREE.Mesh(headGeo, blackMat);
    head.position.set(0, 1.58, 0);
    head.castShadow = true;
    bodyGroup.add(head);

    // Cara blanca frontal
    var faceGeo = new THREE.SphereGeometry(0.42, 18, 16);
    faceGeo.scale(0.92, 0.85, 0.6);
    var face = new THREE.Mesh(faceGeo, whiteMat);
    face.position.set(0, 1.56, 0.22);
    bodyGroup.add(face);

    // Ojos mates expresivos
    var eyeWhiteGeo = new THREE.SphereGeometry(0.11, 14, 14);
    var pupilGeo = new THREE.SphereGeometry(0.065, 12, 12);
    var pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    [-1, 1].forEach(function (side) {
      var eyeW = new THREE.Mesh(eyeWhiteGeo, whiteMat);
      eyeW.position.set(side * 0.18, 1.66, 0.42);
      bodyGroup.add(eyeW);

      var pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(side * 0.18, 1.66, 0.49);
      bodyGroup.add(pupil);

      // Mofletes rosados
      var cheekGeo = new THREE.SphereGeometry(0.075, 10, 10);
      cheekGeo.scale(1.2, 0.7, 0.5);
      var cheek = new THREE.Mesh(cheekGeo, cheekMat);
      cheek.position.set(side * 0.28, 1.52, 0.42);
      bodyGroup.add(cheek);
    });

    // Pico naranja mate
    var beakGeo = new THREE.ConeGeometry(0.14, 0.34, 14);
    beakGeo.rotateX(Math.PI / 2);
    var beak = new THREE.Mesh(beakGeo, orangeMat);
    beak.position.set(0, 1.54, 0.58);
    bodyGroup.add(beak);

    // Bufanda celeste mate
    var scarfTorus = new THREE.TorusGeometry(0.43, 0.09, 12, 24);
    scarfTorus.rotateX(Math.PI / 2);
    var scarf = new THREE.Mesh(scarfTorus, scarfMat);
    scarf.position.set(0, 1.22, 0.02);
    bodyGroup.add(scarf);

    var scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.08), scarfMat);
    scarfTail.position.set(0.24, 1.05, 0.44);
    scarfTail.rotation.z = -0.2;
    bodyGroup.add(scarfTail);

    // Gorrito de fiesta mate
    var hatMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.9, metalness: 0 });
    var hat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 12), hatMat);
    hat.position.set(0, 2.18, 0);
    bodyGroup.add(hat);
    var pompom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshBasicMaterial({ color: 0xec4899 }));
    pompom.position.set(0, 2.38, 0);
    bodyGroup.add(pompom);

    // Aletas
    var wingGeo = new THREE.SphereGeometry(0.22, 14, 12);
    wingGeo.scale(0.45, 1.65, 0.75);

    var leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.58, 1.05, 0);
    var leftWing = new THREE.Mesh(wingGeo, blackMat);
    leftWing.position.set(-0.08, -0.2, 0);
    leftWing.rotation.z = 0.25;
    leftWingPivot.add(leftWing);
    bodyGroup.add(leftWingPivot);

    var rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.58, 1.05, 0);
    var rightWing = new THREE.Mesh(wingGeo, blackMat);
    rightWing.position.set(0.08, -0.2, 0);
    rightWing.rotation.z = -0.25;
    rightWingPivot.add(rightWing);
    bodyGroup.add(rightWingPivot);

    // Patitas
    var footGeo = new THREE.BoxGeometry(0.26, 0.12, 0.42);
    var leftFoot = new THREE.Mesh(footGeo, orangeMat);
    leftFoot.position.set(-0.24, 0.08, 0.14);
    bodyGroup.add(leftFoot);

    var rightFoot = new THREE.Mesh(footGeo, orangeMat);
    rightFoot.position.set(0.24, 0.08, 0.14);
    bodyGroup.add(rightFoot);

    root.userData = {
      type: 'pinchi',
      bodyGroup: bodyGroup,
      leftWing: leftWingPivot,
      rightWing: rightWingPivot,
      leftFoot: leftFoot,
      rightFoot: rightFoot,
      animPhase: Math.random() * Math.PI * 2
    };

    return root;
  };

  // --------------------------------------------------------------------------
  // 2. CHIMPI EL CERDITO 3D (🐷) - ESTILO MATE
  // --------------------------------------------------------------------------
  PartyModels.createChimpi3D = function () {
    var root = new THREE.Group();
    var bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    var pinkMat = new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.9,
      metalness: 0
    });
    var snoutMat = new THREE.MeshStandardMaterial({
      color: 0xdb2777,
      roughness: 0.88,
      metalness: 0
    });
    var darkMat = new THREE.MeshBasicMaterial({ color: 0x47182b });
    var whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var bowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.9, metalness: 0 });

    // Cuerpo rechoncho rosado mate
    var torsoGeo = new THREE.SphereGeometry(0.66, 24, 20);
    torsoGeo.scale(1.06, 1.05, 0.98);
    var torso = new THREE.Mesh(torsoGeo, pinkMat);
    torso.position.y = 0.78;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Cabeza redonda
    var headGeo = new THREE.SphereGeometry(0.55, 24, 20);
    headGeo.scale(1.06, 0.98, 1.0);
    var head = new THREE.Mesh(headGeo, pinkMat);
    head.position.set(0, 1.54, 0.04);
    head.castShadow = true;
    bodyGroup.add(head);

    // Hocico 3D
    var snoutGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.22, 20);
    snoutGeo.rotateX(Math.PI / 2);
    snoutGeo.scale(1.22, 0.9, 1);
    var snout = new THREE.Mesh(snoutGeo, snoutMat);
    snout.position.set(0, 1.46, 0.54);
    bodyGroup.add(snout);

    // Orificios
    var nostrilGeo = new THREE.SphereGeometry(0.055, 10, 10);
    [-1, 1].forEach(function (side) {
      var nostril = new THREE.Mesh(nostrilGeo, darkMat);
      nostril.position.set(side * 0.1, 1.47, 0.64);
      bodyGroup.add(nostril);
    });

    // Ojos
    var eyeWhiteGeo = new THREE.SphereGeometry(0.11, 14, 14);
    var pupilGeo = new THREE.SphereGeometry(0.065, 12, 12);

    [-1, 1].forEach(function (side) {
      var eyeW = new THREE.Mesh(eyeWhiteGeo, whiteMat);
      eyeW.position.set(side * 0.22, 1.68, 0.44);
      bodyGroup.add(eyeW);

      var pupil = new THREE.Mesh(pupilGeo, darkMat);
      pupil.position.set(side * 0.22, 1.68, 0.51);
      bodyGroup.add(pupil);
    });

    // Orejitas
    var earGeo = new THREE.ConeGeometry(0.19, 0.34, 12);
    var leftEar = new THREE.Mesh(earGeo, snoutMat);
    leftEar.position.set(-0.36, 1.98, 0.08);
    leftEar.rotation.set(0.2, 0, 0.45);
    bodyGroup.add(leftEar);

    var rightEar = new THREE.Mesh(earGeo, snoutMat);
    rightEar.position.set(0.36, 1.98, 0.08);
    rightEar.rotation.set(0.2, 0, -0.45);
    bodyGroup.add(rightEar);

    // Pajarita amarilla mate
    var bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), bowMat);
    bowCenter.position.set(0, 1.15, 0.54);
    bodyGroup.add(bowCenter);

    [-1, 1].forEach(function (side) {
      var bowWing = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 10), bowMat);
      bowWing.rotation.z = side * Math.PI / 2;
      bowWing.position.set(side * 0.18, 1.15, 0.52);
      bodyGroup.add(bowWing);
    });

    // Bracitos
    var armGeo = new THREE.SphereGeometry(0.18, 12, 10);
    armGeo.scale(0.8, 1.4, 0.8);

    var leftArm = new THREE.Group();
    leftArm.position.set(-0.62, 0.95, 0.05);
    var lMesh = new THREE.Mesh(armGeo, pinkMat);
    lMesh.rotation.z = 0.35;
    leftArm.add(lMesh);
    bodyGroup.add(leftArm);

    var rightArm = new THREE.Group();
    rightArm.position.set(0.62, 0.95, 0.05);
    var rMesh = new THREE.Mesh(armGeo, pinkMat);
    rMesh.rotation.z = -0.35;
    rightArm.add(rMesh);
    bodyGroup.add(rightArm);

    // Patitas
    var footGeo = new THREE.CylinderGeometry(0.16, 0.2, 0.22, 12);
    var hoofMat = new THREE.MeshStandardMaterial({ color: 0x9d174d, roughness: 0.9, metalness: 0 });

    var leftFoot = new THREE.Mesh(footGeo, hoofMat);
    leftFoot.position.set(-0.28, 0.11, 0.08);
    bodyGroup.add(leftFoot);

    var rightFoot = new THREE.Mesh(footGeo, hoofMat);
    rightFoot.position.set(0.28, 0.11, 0.08);
    bodyGroup.add(rightFoot);

    // Colita rizada
    var tailGeo = new THREE.TorusGeometry(0.14, 0.05, 8, 16, Math.PI * 1.5);
    var tail = new THREE.Mesh(tailGeo, snoutMat);
    tail.position.set(0, 0.65, -0.68);
    tail.rotation.x = Math.PI / 4;
    bodyGroup.add(tail);

    root.userData = {
      type: 'chimpi',
      bodyGroup: bodyGroup,
      leftWing: leftArm,
      rightWing: rightArm,
      leftFoot: leftFoot,
      rightFoot: rightFoot,
      animPhase: Math.random() * Math.PI * 2
    };

    return root;
  };

  // --------------------------------------------------------------------------
  // 3. DADO 3D MATE
  // --------------------------------------------------------------------------
  function makeDiceFaceTexture(label, bgColor, borderColor, textColor) {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    // Fondo plano mate
    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, 256, 256);

    // Borde suave
    ctx.strokeStyle = borderColor || '#f97316';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 238, 238);

    // Número grande claro sin brillos
    ctx.font = '900 138px "Trebuchet MS", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1e293b';
    ctx.strokeText(String(label), 128, 136);

    ctx.fillStyle = textColor || '#facc15';
    ctx.fillText(String(label), 128, 136);

    var tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  PartyModels.createDice3D = function () {
    var group = new THREE.Group();
    var faces = [1, 2, 3, 4, 5, 6];
    var materials = faces.map(function (n) {
      return new THREE.MeshStandardMaterial({
        map: makeDiceFaceTexture(n, '#fffbeb', '#f97316', '#dc2626'),
        roughness: 0.9,
        metalness: 0
      });
    });

    var geo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
    var cube = new THREE.Mesh(geo, materials);
    cube.castShadow = true;
    group.add(cube);

    group.userData = {
      cube: cube,
      setDisplayedNumber: function (num, theme) {
        var bg = '#fffbeb';
        var border = '#f97316';
        var txt = '#dc2626';
        if (theme === 'ice') {
          bg = '#f0f9ff';
          border = '#0284c7';
          txt = '#0369a1';
        } else if (theme === 'gold') {
          bg = '#fefce8';
          border = '#eab308';
          txt = '#854d0e';
        }
        var tex = makeDiceFaceTexture(num, bg, border, txt);
        for (var i = 0; i < 6; i++) {
          cube.material[i].map = tex;
          cube.material[i].needsUpdate = true;
        }
      }
    };

    return group;
  };

  // --------------------------------------------------------------------------
  // 4. SUPER ESTRELLA DORADA MATE (⭐)
  // --------------------------------------------------------------------------
  PartyModels.createStarTrophy3D = function () {
    var group = new THREE.Group();

    var starShape = new THREE.Shape();
    var outerR = 0.72;
    var innerR = 0.34;
    var spikes = 5;
    for (var i = 0; i < spikes * 2; i++) {
      var r = i % 2 === 0 ? outerR : innerR;
      var angle = (i * Math.PI) / spikes - Math.PI / 2;
      var x = Math.cos(angle) * r;
      var y = -Math.sin(angle) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    var extrudeSettings = {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06
    };

    var starGeo = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
    starGeo.center();

    var starMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.88,
      metalness: 0
    });

    var starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.castShadow = true;
    group.add(starMesh);

    // Ojitos
    var eyeGeo = new THREE.SphereGeometry(0.06, 10, 10);
    eyeGeo.scale(0.8, 1.5, 0.5);
    var eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-1, 1].forEach(function (side) {
      var eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(side * 0.14, 0.05, 0.21);
      group.add(eye);
    });

    return group;
  };

  // --------------------------------------------------------------------------
  // 5. ANIMACIÓN CONTINUA DE PERSONAJES
  // --------------------------------------------------------------------------
  PartyModels.updateCharacterIdle = function (charGroup, dt, isMoving) {
    if (!charGroup || !charGroup.userData) return;
    var u = charGroup.userData;
    u.animPhase += dt * (isMoving ? 14 : 4.2);

    if (u.bodyGroup) {
      if (!isMoving) {
        u.bodyGroup.position.y = Math.abs(Math.sin(u.animPhase)) * 0.08;
        u.bodyGroup.rotation.z = Math.sin(u.animPhase * 0.5) * 0.04;
      }
    }
    if (u.leftWing && u.rightWing) {
      var flap = Math.sin(u.animPhase) * (isMoving ? 0.55 : 0.16);
      u.leftWing.rotation.z = flap;
      u.rightWing.rotation.z = -flap;
    }
  };

  window.PartyModels = PartyModels;
})();
