import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { buildFerrariCar } from '../three/buildFerrariCar';
import { buildShowroomEnvironment } from '../three/buildShowroom';

export default function FerrariCanvas({
  model,
  paint,
  wheel,
  caliper,
  environment,
  cameraPreset,
  lightsOn,
  aeroDeployed,
  turntableOn,
  rollingWheels,
  showAeroFlow,
  engineRunning,
  rpmRatio,
  presetTrigger,
}) {
  const containerRef = useRef(null);
  const sceneStateRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    carRig: null,
    showroom: null,
    carContainer: null,
    props: {
      turntableOn,
      rollingWheels,
      showAeroFlow,
      envId: environment.id,
      engineRunning,
      rpmRatio,
    },
  });

  // Keep live animation props synced for the RAF loop
  useEffect(() => {
    sceneStateRef.current.props = {
      turntableOn,
      rollingWheels,
      showAeroFlow,
      envId: environment.id,
      engineRunning,
      rpmRatio,
    };
  }, [turntableOn, rollingWheels, showAeroFlow, environment.id, engineRunning, rpmRatio]);

  // Initialize Three.js WebGLRenderer, Scene, RoomEnvironment, Showroom & RAF Loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Generate crisp studio HDRI-like reflections using RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...cameraPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.target.set(...cameraPreset.target);
    controls.minDistance = 2.6;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.035;
    controls.minPolarAngle = 0.12;
    controls.enablePan = false;
    controls.autoRotate = turntableOn;
    controls.autoRotateSpeed = 1.05;

    const showroom = buildShowroomEnvironment(scene);
    showroom.updateTheme(environment);

    const carContainer = new THREE.Group();
    scene.add(carContainer);

    sceneStateRef.current.scene = scene;
    sceneStateRef.current.camera = camera;
    sceneStateRef.current.renderer = renderer;
    sceneStateRef.current.controls = controls;
    sceneStateRef.current.showroom = showroom;
    sceneStateRef.current.carContainer = carContainer;

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const { props, carRig } = sceneStateRef.current;

      controls.autoRotate = props.turntableOn;
      controls.update();

      // CFD Aero Wind Tunnel particles
      const windActive = props.showAeroFlow || props.envId === 'wind-tunnel';
      showroom.updateWindTunnel(delta, windActive);

      if (carRig) {
        // Rolling wheel motion
        if (props.rollingWheels) {
          const spinSpeed = delta * (4.8 + props.rpmRatio * 10);
          carRig.rollingWheels.forEach(({ group, flip }) => {
            group.rotation.x += spinSpeed * flip;
          });
        }

        // Subtle engine vibration & exhaust heat glow
        if (props.engineRunning) {
          const vibeAmp = 0.0012 + props.rpmRatio * 0.0028;
          carRig.root.position.y = Math.sin(elapsed * 58) * vibeAmp;
          carRig.materials.exhaustGlowMat.emissiveIntensity = 0.35 + props.rpmRatio * 2.8;
        } else {
          carRig.root.position.y = THREE.MathUtils.lerp(carRig.root.position.y, 0, 0.12);
          carRig.materials.exhaustGlowMat.emissiveIntensity = THREE.MathUtils.lerp(
            carRig.materials.exhaustGlowMat.emissiveIntensity,
            0,
            0.12
          );
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild Car Mesh when Selected Model changes
  useEffect(() => {
    const { carContainer } = sceneStateRef.current;
    if (!carContainer) return;

    while (carContainer.children.length > 0) {
      const child = carContainer.children[0];
      carContainer.remove(child);
    }

    const carRig = buildFerrariCar(model, paint, wheel, caliper.hex);
    sceneStateRef.current.carRig = carRig;

    // Apply current light & wing states immediately
    carRig.materials.drlMat.emissiveIntensity = lightsOn ? 3.4 : 0.25;
    carRig.materials.tailLightMat.emissiveIntensity = lightsOn ? 3.8 : 0.4;

    if (!carRig.hasFixedWing) {
      carRig.wingGroup.position.y = aeroDeployed ? carRig.wingBaseY + 0.14 : carRig.wingBaseY;
      carRig.wingGroup.rotation.x = aeroDeployed ? 0.22 : 0;
    }

    carContainer.add(carRig.root);

    // GSAP smooth entrance animation
    carRig.root.scale.setScalar(0.95);
    gsap.to(carRig.root.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.75,
      ease: 'power3.out',
    });
  }, [model.id]);

  // Smoothly update Paint, Wheel, Caliper colors without rebuilding geometry
  useEffect(() => {
    const { carRig } = sceneStateRef.current;
    if (!carRig) return;

    const targetBody = new THREE.Color(paint.hex);
    gsap.to(carRig.materials.bodyPaintMat.color, {
      r: targetBody.r,
      g: targetBody.g,
      b: targetBody.b,
      duration: 0.55,
      ease: 'power2.out',
    });
    carRig.materials.bodyPaintMat.metalness = paint.metalness;
    carRig.materials.bodyPaintMat.roughness = paint.roughness;
    carRig.materials.bodyPaintMat.clearcoat = paint.clearcoat;

    const targetWheel = new THREE.Color(wheel.hex);
    gsap.to(carRig.materials.wheelMat.color, {
      r: targetWheel.r,
      g: targetWheel.g,
      b: targetWheel.b,
      duration: 0.45,
    });
    carRig.materials.wheelMat.metalness = wheel.metalness;
    carRig.materials.wheelMat.roughness = wheel.roughness;

    const targetCaliper = new THREE.Color(caliper.hex);
    gsap.to(carRig.materials.caliperMat.color, {
      r: targetCaliper.r,
      g: targetCaliper.g,
      b: targetCaliper.b,
      duration: 0.45,
    });
  }, [paint, wheel, caliper]);

  // Update Headlights & Taillights
  useEffect(() => {
    const { carRig } = sceneStateRef.current;
    if (!carRig) return;
    gsap.to(carRig.materials.drlMat, {
      emissiveIntensity: lightsOn ? 3.5 : 0.2,
      duration: 0.35,
    });
    gsap.to(carRig.materials.tailLightMat, {
      emissiveIntensity: lightsOn ? 4.0 : 0.35,
      duration: 0.35,
    });
  }, [lightsOn]);

  // Update Active Rear Aero Wing
  useEffect(() => {
    const { carRig } = sceneStateRef.current;
    if (!carRig) return;

    if (carRig.hasFixedWing) {
      // Subtle flap tilt even on fixed wing
      gsap.to(carRig.wingGroup.rotation, {
        x: aeroDeployed ? 0.12 : 0,
        duration: 0.65,
        ease: 'power3.inOut',
      });
    } else {
      gsap.to(carRig.wingGroup.position, {
        y: aeroDeployed ? carRig.wingBaseY + 0.14 : carRig.wingBaseY,
        duration: 0.75,
        ease: 'power3.inOut',
      });
      gsap.to(carRig.wingGroup.rotation, {
        x: aeroDeployed ? 0.22 : 0,
        duration: 0.75,
        ease: 'power3.inOut',
      });
    }
  }, [aeroDeployed]);

  // Update Showroom Environment Theme
  useEffect(() => {
    const { showroom } = sceneStateRef.current;
    if (!showroom) return;
    showroom.updateTheme(environment);
  }, [environment]);

  // Cinematic GSAP Camera Preset Fly-to
  useEffect(() => {
    const { camera, controls } = sceneStateRef.current;
    if (!camera || !controls) return;

    gsap.to(camera.position, {
      x: cameraPreset.position[0],
      y: cameraPreset.position[1],
      z: cameraPreset.position[2],
      duration: 1.25,
      ease: 'power3.inOut',
    });

    gsap.to(controls.target, {
      x: cameraPreset.target[0],
      y: cameraPreset.target[1],
      z: cameraPreset.target[2],
      duration: 1.25,
      ease: 'power3.inOut',
    });
  }, [cameraPreset, presetTrigger]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D Ferrari Showcase Viewport"
    />
  );
}
