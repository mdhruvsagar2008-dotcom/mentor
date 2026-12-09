import * as THREE from 'three';

/**
 * Procedural 3D Ferrari Supercar Builder
 * Generates sculptural mid-engine bodywork, flared haunches, tinted glass canopy,
 * visible V8/V12 engine bay, forged multi-spoke wheels, Brembo calipers,
 * LED DRLs & taillights, active aero wing, and model-specific geometry details.
 */

function createSideProfileShape(roofStyle = 'coupe') {
  const shape = new THREE.Shape();
  // Coordinates: x = longitudinal (-2.28 rear to +2.32 front), y = vertical height
  shape.moveTo(-2.24, 0.24);
  // Rear diffuser underside sweep
  shape.lineTo(-1.82, 0.2);
  shape.lineTo(1.85, 0.18);
  // Front splitter lip
  shape.lineTo(2.34, 0.21);
  // Low Ferrari nose & hood slope
  shape.bezierCurveTo(2.36, 0.34, 2.24, 0.44, 1.92, 0.54);
  shape.bezierCurveTo(1.55, 0.64, 1.25, 0.69, 0.92, 0.72);
  // Steep raked windshield
  shape.bezierCurveTo(0.62, 0.92, 0.35, 1.12, 0.05, 1.16);
  // Roofline variation
  if (roofStyle === 'targa') {
    shape.lineTo(-0.35, 1.16);
    shape.lineTo(-0.42, 1.05);
    shape.bezierCurveTo(-0.85, 1.01, -1.45, 0.93, -2.05, 0.87);
  } else if (roofStyle === 'fastback') {
    shape.bezierCurveTo(-0.35, 1.17, -0.82, 1.06, -1.35, 0.92);
    shape.lineTo(-2.14, 0.84);
  } else {
    shape.bezierCurveTo(-0.32, 1.17, -0.68, 1.11, -1.08, 0.95);
    shape.bezierCurveTo(-1.45, 0.87, -1.85, 0.86, -2.18, 0.85);
  }
  // Kammback tail drop
  shape.lineTo(-2.26, 0.66);
  shape.lineTo(-2.24, 0.24);
  return shape;
}

function createFenderArchShape(isFront = true) {
  const shape = new THREE.Shape();
  if (isFront) {
    shape.moveTo(0.72, 0.22);
    shape.lineTo(0.98, 0.22);
    // Wheel arch cutout
    shape.absarc(1.38, 0.34, 0.41, Math.PI * 1.06, -0.06, true);
    shape.lineTo(1.86, 0.2);
    shape.lineTo(2.26, 0.24);
    shape.bezierCurveTo(2.22, 0.46, 1.88, 0.66, 1.48, 0.72);
    shape.bezierCurveTo(1.15, 0.74, 0.88, 0.66, 0.72, 0.62);
    shape.closePath();
  } else {
    shape.moveTo(-2.22, 0.26);
    shape.lineTo(-1.76, 0.22);
    // Rear wheel arch cutout
    shape.absarc(-1.32, 0.37, 0.44, Math.PI * 1.04, -0.04, true);
    shape.lineTo(-0.76, 0.2);
    shape.lineTo(-0.48, 0.22);
    // Muscular rear hip curve
    shape.bezierCurveTo(-0.62, 0.56, -0.95, 0.84, -1.36, 0.9);
    shape.bezierCurveTo(-1.74, 0.92, -2.06, 0.86, -2.22, 0.8);
    shape.closePath();
  }
  return shape;
}

function createExtrudedCentered(shape, depth, bevelSize = 0.045, bevelThickness = 0.045) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 2,
    bevelSize,
    bevelThickness,
    curveSegments: 28,
  });
  geo.translate(0, 0, -depth / 2);
  // Rotate so X is left-right, Y is up, Z is front (+Z is forward)
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createWheel(wheelMat, caliperMat, tireMat, rotorMat, isFront = true) {
  const wheelGroup = new THREE.Group();
  const radius = isFront ? 0.34 : 0.365;
  const width = isFront ? 0.26 : 0.32;

  // Sculpted Tire (Toroidal + sidewall)
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 40, 1, false);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheelGroup.add(tire);

  // Outer rubber shoulder bevel rings
  const rimRadius = radius * 0.72;
  [-1, 1].forEach((side) => {
    const lipGeo = new THREE.TorusGeometry(radius - 0.025, 0.032, 14, 40);
    lipGeo.rotateY(Math.PI / 2);
    lipGeo.translate(side * (width * 0.44), 0, 0);
    const lip = new THREE.Mesh(lipGeo, tireMat);
    wheelGroup.add(lip);
  });

  // Inner barrel
  const barrelGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.86, 36, 1, true);
  barrelGeo.rotateZ(Math.PI / 2);
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0x15171c,
    metalness: 0.7,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  wheelGroup.add(new THREE.Mesh(barrelGeo, barrelMat));

  // Outer alloy lip ring
  const outerLipGeo = new THREE.TorusGeometry(rimRadius, 0.018, 12, 40);
  outerLipGeo.rotateY(Math.PI / 2);
  outerLipGeo.translate(width * 0.42, 0, 0);
  const outerLip = new THREE.Mesh(outerLipGeo, wheelMat);
  wheelGroup.add(outerLip);

  // 5 Twin-Spoke Ferrari Star Rim
  const spokeGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    [-0.14, 0.14].forEach((offset) => {
      const spokeGeo = new THREE.BoxGeometry(0.024, rimRadius * 0.94, 0.026);
      spokeGeo.translate(width * 0.38, rimRadius * 0.47, 0);
      const spoke = new THREE.Mesh(spokeGeo, wheelMat);
      spoke.rotation.x = baseAngle + offset;
      spoke.castShadow = true;
      spokeGroup.add(spoke);
    });
  }
  wheelGroup.add(spokeGroup);

  // Yellow Ferrari Center Cap
  const capGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.035, 24);
  capGeo.rotateZ(Math.PI / 2);
  capGeo.translate(width * 0.4, 0, 0);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xf5c400,
    metalness: 0.4,
    roughness: 0.25,
  });
  wheelGroup.add(new THREE.Mesh(capGeo, capMat));

  // Drilled Ceramic Brake Rotor
  const rotorGeo = new THREE.CylinderGeometry(rimRadius * 0.82, rimRadius * 0.82, 0.028, 36);
  rotorGeo.rotateZ(Math.PI / 2);
  rotorGeo.translate(width * 0.14, 0, 0);
  const rotor = new THREE.Mesh(rotorGeo, rotorMat);
  wheelGroup.add(rotor);

  // Brembo Caliper (fixed relative to wheel hub, slightly angled)
  const caliperGeo = new THREE.BoxGeometry(0.075, 0.17, 0.095);
  const caliper = new THREE.Mesh(caliperGeo, caliperMat);
  caliper.position.set(width * 0.16, 0.08, isFront ? -0.17 : 0.17);
  caliper.rotation.x = isFront ? 0.35 : -0.35;

  // Return rolling part + static hub caliper separately
  const assembly = new THREE.Group();
  const rollingGroup = new THREE.Group();
  rollingGroup.add(wheelGroup);
  assembly.add(rollingGroup);
  assembly.add(caliper);

  return { assembly, rollingGroup };
}

export function buildFerrariCar(modelConfig, paintConfig, wheelConfig, caliperHex) {
  const root = new THREE.Group();
  const profile = modelConfig.geometryProfile;

  // Shared materials (updated dynamically without rebuilding entire mesh when colors change)
  const bodyPaintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(paintConfig.hex),
    metalness: paintConfig.metalness,
    roughness: paintConfig.roughness,
    clearcoat: paintConfig.clearcoat,
    clearcoatRoughness: 0.05,
    reflectivity: 1.0,
    envMapIntensity: 1.45,
  });

  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x16181d,
    metalness: 0.35,
    roughness: 0.32,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.1,
  });

  const matteTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0d0e12,
    metalness: 0.25,
    roughness: 0.72,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090c12,
    metalness: 0.1,
    roughness: 0.04,
    transmission: 0.55,
    transparent: true,
    opacity: 0.88,
    ior: 1.5,
    reflectivity: 0.95,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
  });

  const wheelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(wheelConfig.hex),
    metalness: wheelConfig.metalness,
    roughness: wheelConfig.roughness,
    envMapIntensity: 1.4,
  });

  const caliperMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(caliperHex),
    metalness: 0.3,
    roughness: 0.22,
    clearcoat: 0.9,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x121316,
    metalness: 0.05,
    roughness: 0.85,
  });

  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x5c6068,
    metalness: 0.85,
    roughness: 0.38,
  });

  const drlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xeef6ff,
    emissiveIntensity: 3.2,
  });

  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xff1111,
    emissive: 0xff0808,
    emissiveIntensity: 3.6,
  });

  const exhaustGlowMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    emissive: 0xff3b00,
    emissiveIntensity: 0.0,
    metalness: 0.9,
    roughness: 0.25,
  });

  // 1. Central Chassis & Fuselage Spine
  const centerShape = createSideProfileShape(profile.roofStyle);
  const centerBodyGeo = createExtrudedCentered(centerShape, 1.18, 0.075, 0.065);
  const centerBody = new THREE.Mesh(centerBodyGeo, bodyPaintMat);
  centerBody.castShadow = true;
  centerBody.receiveShadow = true;
  root.add(centerBody);

  // Contrasting Nero Roof (for SF90 XX & Daytona SP3)
  if (modelConfig.id !== '296-gtb') {
    const roofGeo = new THREE.BoxGeometry(0.98, 0.055, 0.88);
    const roof = new THREE.Mesh(roofGeo, carbonMat);
    roof.position.set(0, 1.175, -0.22);
    roof.rotation.x = -0.05;
    root.add(roof);
  }

  // 2. Flared Front & Rear Fenders (Left & Right)
  const frontFenderGeo = createExtrudedCentered(createFenderArchShape(true), 0.34, 0.05, 0.045);
  const rearFenderGeo = createExtrudedCentered(createFenderArchShape(false), 0.38, 0.055, 0.05);

  [-1, 1].forEach((side) => {
    const ff = new THREE.Mesh(frontFenderGeo, bodyPaintMat);
    ff.position.x = side * 0.74;
    ff.castShadow = true;
    ff.receiveShadow = true;
    root.add(ff);

    const rf = new THREE.Mesh(rearFenderGeo, bodyPaintMat);
    rf.position.x = side * 0.76;
    rf.castShadow = true;
    rf.receiveShadow = true;
    root.add(rf);

    // Sculpted Side Door Panel + Deep Air Intake Scoop
    const doorGeo = new THREE.BoxGeometry(0.24, 0.44, 1.25);
    const door = new THREE.Mesh(doorGeo, bodyPaintMat);
    door.position.set(side * 0.72, 0.46, 0.05);
    door.rotation.y = side * -0.04;
    door.castShadow = true;
    root.add(door);

    // Carbon Side Intake Blade
    const intakeBladeGeo = new THREE.BoxGeometry(0.08, 0.36, 0.34);
    const intakeBlade = new THREE.Mesh(intakeBladeGeo, carbonMat);
    intakeBlade.position.set(side * 0.83, 0.52, -0.58);
    intakeBlade.rotation.y = side * 0.16;
    root.add(intakeBlade);

    // Inner Intake Cavity (dark)
    const cavityGeo = new THREE.BoxGeometry(0.14, 0.32, 0.46);
    const cavity = new THREE.Mesh(cavityGeo, matteTrimMat);
    cavity.position.set(side * 0.76, 0.52, -0.52);
    root.add(cavity);

    // Side Aero Skirt
    const skirtGeo = new THREE.BoxGeometry(0.16, 0.06, 1.92);
    const skirt = new THREE.Mesh(skirtGeo, carbonMat);
    skirt.position.set(side * 0.88, 0.17, 0.02);
    root.add(skirt);

    // Aerodynamic Wing Mirror
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.045), carbonMat);
    mirrorStem.position.set(side * 0.86, 0.82, 0.48);
    mirrorStem.rotation.z = side * 0.25;
    root.add(mirrorStem);

    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.075, 0.11), bodyPaintMat);
    mirrorCap.position.set(side * 0.96, 0.86, 0.46);
    root.add(mirrorCap);

    // Scuderia Ferrari Yellow Shield Badge on Front Fender
    const shieldGeo = new THREE.BoxGeometry(0.015, 0.085, 0.065);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0xf7ca00,
      metalness: 0.4,
      roughness: 0.25,
    });
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    shield.position.set(side * 0.945, 0.62, 0.88);
    root.add(shield);
  });

  // 3. Carbon Underbody, Front Splitter & Rear Diffuser
  const floorGeo = new THREE.BoxGeometry(1.74, 0.05, 4.32);
  const floor = new THREE.Mesh(floorGeo, matteTrimMat);
  floor.position.set(0, 0.17, 0.02);
  root.add(floor);

  const splitterWidth = 1.9 * profile.frontSplitterScale;
  const splitterGeo = new THREE.BoxGeometry(splitterWidth, 0.045, 0.55);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.175, 2.16);
  root.add(splitter);

  // Front Splitter Endplates (SF90 XX / SP3)
  if (profile.intakeAggressive) {
    [-1, 1].forEach((side) => {
      const canard = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.34), carbonMat);
      canard.position.set(side * (splitterWidth / 2), 0.23, 2.12);
      root.add(canard);
    });
  }

  // Front S-Duct / Hood Vent
  const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.32), matteTrimMat);
  hoodVent.position.set(0, 0.66, 1.46);
  hoodVent.rotation.x = 0.22;
  root.add(hoodVent);

  // Front Grille Intake Mesh
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.17, 0.14), matteTrimMat);
  frontGrille.position.set(0, 0.29, 2.26);
  root.add(frontGrille);

  // Rear Multi-Fin Carbon Diffuser
  const diffuserBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 0.38), carbonMat);
  diffuserBase.position.set(0, 0.27, -2.14);
  diffuserBase.rotation.x = -0.22;
  root.add(diffuserBase);

  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.24, 0.42), carbonMat);
    fin.position.set(i * 0.22, 0.25, -2.16);
    fin.rotation.x = -0.18;
    root.add(fin);
  }

  // Central F1 Rain Light in Diffuser
  const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.04), tailLightMat);
  rainLight.position.set(0, 0.26, -2.32);
  root.add(rainLight);

  // 4. Tinted Glass Cockpit Canopy & Interior
  const windshieldGeo = new THREE.BoxGeometry(1.14, 0.03, 0.92);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 0.96, 0.56);
  windshield.rotation.x = 0.55;
  root.add(windshield);

  [-1, 1].forEach((side) => {
    const sideGlassGeo = new THREE.BoxGeometry(0.03, 0.27, 0.96);
    const sideGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    sideGlass.position.set(side * 0.61, 0.95, 0.02);
    sideGlass.rotation.z = side * 0.22;
    root.add(sideGlass);

    // Interior Sport Bucket Seats
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x221012, roughness: 0.7 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.26), seatMat);
    seat.position.set(side * 0.28, 0.66, -0.08);
    seat.rotation.x = -0.22;
    root.add(seat);
  });

  // 5. Rear Engine Bay & Iconic Ferrari Red Intake Plenums
  const engineBayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.92), matteTrimMat);
  engineBayFloor.position.set(0, 0.78, -1.16);
  root.add(engineBayFloor);

  const plenumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd00000,
    metalness: 0.4,
    roughness: 0.45,
    clearcoat: 0.5,
  });
  [-0.2, 0.2].forEach((xPos) => {
    const plenum = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.68), plenumMat);
    plenum.position.set(xPos, 0.87, -1.18);
    root.add(plenum);
  });

  // Engine Carbon Cross-Brace
  const brace1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.025, 0.04), carbonMat);
  brace1.position.set(0, 0.96, -1.14);
  brace1.rotation.y = 0.45;
  root.add(brace1);

  const brace2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.025, 0.04), carbonMat);
  brace2.position.set(0, 0.96, -1.14);
  brace2.rotation.y = -0.45;
  root.add(brace2);

  // Rear Glass Engine Louvre Cover
  const engineGlass = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.025, 0.94), glassMat);
  engineGlass.position.set(0, 0.99, -1.16);
  engineGlass.rotation.x = -0.14;
  root.add(engineGlass);

  // Flying Buttresses (Rear C-Pillar Aero Channels)
  [-1, 1].forEach((side) => {
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 1.02), bodyPaintMat);
    buttress.position.set(side * 0.56, 0.98, -1.12);
    buttress.rotation.x = -0.16;
    buttress.castShadow = true;
    root.add(buttress);
  });

  // 6. Signature Ferrari LED Headlights & Taillights
  [-1, 1].forEach((side) => {
    // Sleek L-shaped DRL Blade
    const drlMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.08), drlMat);
    drlMain.position.set(side * 0.68, 0.52, 2.04);
    drlMain.rotation.y = side * -0.35;
    drlMain.rotation.z = side * 0.14;
    root.add(drlMain);

    const drlHook = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.09, 0.08), drlMat);
    drlHook.position.set(side * 0.82, 0.48, 1.98);
    root.add(drlHook);

    // Rear Signature Twin Light Bars / Rings
    const tailOuter = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.052, 0.06), tailLightMat);
    tailOuter.position.set(side * 0.66, 0.68, -2.26);
    root.add(tailOuter);

    const tailInner = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.052, 0.06), tailLightMat);
    tailInner.position.set(side * 0.38, 0.68, -2.26);
    root.add(tailInner);
  });

  // Rear Mesh Fascia & Chrome Cavallino Emblem
  const rearFascia = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.24, 0.06), matteTrimMat);
  rearFascia.position.set(0, 0.64, -2.24);
  root.add(rearFascia);

  const badgeMat = new THREE.MeshStandardMaterial({
    color: 0xe6e8ee,
    metalness: 0.95,
    roughness: 0.12,
  });
  const rearBadge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), badgeMat);
  rearBadge.position.set(0, 0.67, -2.28);
  root.add(rearBadge);

  // 7. Model-Specific Exhaust Pipes
  const addExhaustPipe = (x, y, z, radius = 0.062) => {
    const pipeGeo = new THREE.CylinderGeometry(radius, radius, 0.18, 24);
    pipeGeo.rotateX(Math.PI / 2);
    const pipe = new THREE.Mesh(pipeGeo, badgeMat);
    pipe.position.set(x, y, z);
    root.add(pipe);

    const innerGeo = new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.19, 20);
    innerGeo.rotateX(Math.PI / 2);
    const inner = new THREE.Mesh(innerGeo, exhaustGlowMat);
    inner.position.set(x, y, z - 0.005);
    root.add(inner);
  };

  if (profile.exhaustLayout === 'center-single') {
    addExhaustPipe(-0.1, 0.56, -2.28, 0.075);
    addExhaustPipe(0.1, 0.56, -2.28, 0.075);
  } else if (profile.exhaustLayout === 'twin-high') {
    addExhaustPipe(-0.32, 0.58, -2.27, 0.066);
    addExhaustPipe(0.32, 0.58, -2.27, 0.066);
  } else {
    addExhaustPipe(-0.18, 0.52, -2.28, 0.06);
    addExhaustPipe(0.18, 0.52, -2.28, 0.06);
  }

  // 8. Active / Fixed Aero Wing Group
  const wingGroup = new THREE.Group();
  const wingBaseY = 0.88;
  wingGroup.position.set(0, wingBaseY, -2.02);

  if (profile.hasFixedWing) {
    // SF90 XX High-Mount Carbon Wing with Swan-Neck Pylons
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.04, 0.28), carbonMat);
    wingBlade.position.set(0, 0.22, -0.06);
    wingBlade.rotation.x = 0.12;
    wingBlade.castShadow = true;
    wingGroup.add(wingBlade);

    [-1, 1].forEach((side) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.14), carbonMat);
      pylon.position.set(side * 0.42, 0.11, -0.04);
      pylon.rotation.x = -0.18;
      wingGroup.add(pylon);

      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.34), bodyPaintMat);
      endplate.position.set(side * 0.89, 0.22, -0.06);
      wingGroup.add(endplate);
    });
  } else {
    // Active Retractable Aero Spoiler
    const activeWing = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.032, 0.24), carbonMat);
    activeWing.castShadow = true;
    wingGroup.add(activeWing);

    [-1, 1].forEach((side) => {
      const actuator = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.06), matteTrimMat);
      actuator.position.set(side * 0.44, -0.07, 0);
      wingGroup.add(actuator);
    });
  }
  root.add(wingGroup);

  // 9. Four Staggered Forged Wheels + Brembo Brakes
  const wheelScale = profile.wheelScale;
  const wheelCoords = [
    { x: 0.84, y: 0.34, z: 1.38, front: true, flip: 1 },
    { x: -0.84, y: 0.34, z: 1.38, front: true, flip: -1 },
    { x: 0.88, y: 0.365, z: -1.32, front: false, flip: 1 },
    { x: -0.88, y: 0.365, z: -1.32, front: false, flip: -1 },
  ];

  const rollingWheels = [];
  wheelCoords.forEach((wc) => {
    const { assembly, rollingGroup } = createWheel(wheelMat, caliperMat, tireMat, rotorMat, wc.front);
    assembly.position.set(wc.x, wc.y, wc.z);
    assembly.scale.setScalar(wheelScale);
    if (wc.flip === -1) {
      assembly.rotation.y = Math.PI;
    }
    root.add(assembly);
    rollingWheels.push({ group: rollingGroup, flip: wc.flip });
  });

  // 10. Ground Contact Shadow Plane (soft dark oval under chassis)
  const shadowGeo = new THREE.PlaneGeometry(2.35, 4.95);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 512;
  const sCtx = shadowCanvas.getContext('2d');
  const grad = sCtx.createRadialGradient(128, 256, 30, 128, 256, 220);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 256, 512);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const contactShadow = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  contactShadow.position.y = 0.008;
  root.add(contactShadow);

  return {
    root,
    wingGroup,
    wingBaseY,
    hasFixedWing: profile.hasFixedWing,
    rollingWheels,
    materials: {
      bodyPaintMat,
      wheelMat,
      caliperMat,
      drlMat,
      tailLightMat,
      exhaustGlowMat,
    },
  };
}
