import * as THREE from 'three';

/**
 * Builds the 3D Ferrari Showroom Environment:
 * - Reflective architectural studio floor
 * - Illuminated Maranello turntable ring
 * - Overhead softbox light frames for crisp clearcoat highlights
 * - Animated CFD Wind Tunnel airflow streamlines
 */
export function buildShowroomEnvironment(scene) {
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  // 1. Reflective Studio Floor
  const floorGeo = new THREE.CircleGeometry(28, 72);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0a0b0f,
    metalness: 0.78,
    roughness: 0.24,
    envMapIntensity: 0.85,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.receiveShadow = true;
  envGroup.add(floor);

  // Subtle architectural grid / radial ring lines on floor
  const ringTexCanvas = document.createElement('canvas');
  ringTexCanvas.width = 1024;
  ringTexCanvas.height = 1024;
  const ctx = ringTexCanvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 512;
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  [180, 260, 340, 420, 495].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Subtle radial ticks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r1 = i % 6 === 0 ? 310 : 326;
    const r2 = 340;
    ctx.strokeStyle = i % 6 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  const ringOverlayTex = new THREE.CanvasTexture(ringTexCanvas);
  const ringOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: ringOverlayTex,
      transparent: true,
      depthWrite: false,
    })
  );
  ringOverlay.position.y = 0.004;
  envGroup.add(ringOverlay);

  // 2. Glowing Turntable Halo Ring
  const haloGeo = new THREE.RingGeometry(2.96, 3.04, 96);
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xdc0000,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const haloRing = new THREE.Mesh(haloGeo, haloMat);
  haloRing.position.y = 0.006;
  envGroup.add(haloRing);

  // Outer softer bloom ring
  const outerGlowGeo = new THREE.RingGeometry(2.85, 3.25, 96);
  outerGlowGeo.rotateX(-Math.PI / 2);
  const outerGlowMat = new THREE.MeshBasicMaterial({
    color: 0xdc0000,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outerGlowRing = new THREE.Mesh(outerGlowGeo, outerGlowMat);
  outerGlowRing.position.y = 0.005;
  envGroup.add(outerGlowRing);

  // 3. Suspended Overhead Studio Softboxes (for sleek clearcoat reflections)
  const softboxGroup = new THREE.Group();
  const softboxMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
  });

  const stripPositions = [
    { x: 0, y: 4.5, z: 0, w: 1.8, l: 6.2 },
    { x: -2.4, y: 4.1, z: 0, w: 0.35, l: 5.5, rotZ: 0.25 },
    { x: 2.4, y: 4.1, z: 0, w: 0.35, l: 5.5, rotZ: -0.25 },
  ];

  stripPositions.forEach((p) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.l).rotateX(Math.PI / 2), softboxMat);
    mesh.position.set(p.x, p.y, p.z);
    if (p.rotZ) mesh.rotation.z = p.rotZ;
    softboxGroup.add(mesh);
  });
  envGroup.add(softboxGroup);

  // 4. Architectural Light Arches in background
  const archGroup = new THREE.Group();
  const archMat = new THREE.MeshBasicMaterial({
    color: 0xff2a1a,
    transparent: true,
    opacity: 0.16,
  });
  [-6.5, 0, 6.5].forEach((zPos, idx) => {
    const archGeo = new THREE.TorusGeometry(6.8 + idx * 0.4, 0.025, 8, 64, Math.PI);
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(0, 0, zPos - 2);
    archGroup.add(arch);
  });
  envGroup.add(archGroup);

  // 5. Studio Lighting Rig
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(4.5, 7.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 4.5;
  keyLight.shadow.camera.bottom = -4.5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xaec8ff, 0.95);
  fillLight.position.set(-6, 3.5, 2.5);
  scene.add(fillLight);

  const rimLight = new THREE.SpotLight(0xff2a1a, 18, 18, Math.PI / 4, 0.65, 1.4);
  rimLight.position.set(-3.5, 3.2, -5.8);
  scene.add(rimLight);

  const underGlowLight = new THREE.PointLight(0xdc0000, 1.5, 7);
  underGlowLight.position.set(0, 0.35, 0);
  scene.add(underGlowLight);

  // 6. CFD Wind Tunnel Streamlines (Aero Flow Ribbons)
  const windTunnelGroup = new THREE.Group();
  windTunnelGroup.visible = false;
  envGroup.add(windTunnelGroup);

  const streamlineCurves = [];
  const laneOffsets = [-0.85, -0.52, -0.22, 0.22, 0.52, 0.85];
  laneOffsets.forEach((xOff) => {
    const isCenter = Math.abs(xOff) < 0.4;
    const peakY = isCenter ? 1.32 : 0.98;
    const pts = [
      new THREE.Vector3(xOff, 0.28, 3.8),
      new THREE.Vector3(xOff, 0.42, 2.4),
      new THREE.Vector3(xOff * 0.96, isCenter ? 0.85 : 0.78, 1.1),
      new THREE.Vector3(xOff * 0.92, peakY, 0.0),
      new THREE.Vector3(xOff * 0.96, isCenter ? 1.12 : 0.96, -1.25),
      new THREE.Vector3(xOff, 1.05, -2.35),
      new THREE.Vector3(xOff * 1.08, 0.88, -3.9),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    streamlineCurves.push(curve);

    // Faint static guide tube
    const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.006, 6, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.22,
    });
    windTunnelGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
  });

  // Moving glowing aero tracer particles along the curves
  const tracerCount = streamlineCurves.length * 4;
  const tracers = [];
  const tracerGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const tracerMat = new THREE.MeshBasicMaterial({ color: 0x6ef7ff });

  streamlineCurves.forEach((curve, cIdx) => {
    for (let k = 0; k < 4; k++) {
      const mesh = new THREE.Mesh(tracerGeo, tracerMat);
      windTunnelGroup.add(mesh);
      tracers.push({
        mesh,
        curve,
        progress: (k / 4 + cIdx * 0.07) % 1,
        speed: 0.52 + (cIdx % 2) * 0.08,
      });
    }
  });

  function updateTheme(envConfig) {
    scene.background = new THREE.Color(envConfig.bgHex);
    scene.fog = new THREE.FogExp2(envConfig.bgHex, 0.045);

    floorMat.color.set(envConfig.floorColor);
    haloMat.color.set(envConfig.ringColor);
    outerGlowMat.color.set(envConfig.ringColor);
    archMat.color.set(envConfig.ringColor);

    keyLight.color.set(envConfig.accentLight);
    rimLight.color.set(envConfig.rimLight);
    underGlowLight.color.set(envConfig.ringColor);
  }

  function updateWindTunnel(delta, active) {
    windTunnelGroup.visible = active;
    if (!active) return;
    tracers.forEach((t) => {
      t.progress = (t.progress + delta * t.speed) % 1;
      const pos = t.curve.getPointAt(t.progress);
      t.mesh.position.copy(pos);
    });
  }

  return {
    envGroup,
    haloRing,
    ringOverlay,
    updateTheme,
    updateWindTunnel,
  };
}
