import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Camera,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Lightbulb,
  Wind,
  RotateCw,
  ChevronUp,
} from 'lucide-react';
import FerrariCanvas from './components/FerrariCanvas';
import ConfiguratorPanel from './components/ConfiguratorPanel';
import TachometerWidget from './components/TachometerWidget';
import {
  FERRARI_MODELS,
  PAINT_FINISHES,
  WHEEL_FINISHES,
  CALIPER_COLORS,
  SHOWROOM_ENVIRONMENTS,
  CAMERA_PRESETS,
} from './data/ferrariModels';
import { engineAudio } from './audio/engineSound';

export default function App() {
  const [selectedModel, setSelectedModel] = useState(FERRARI_MODELS[0]);
  const [selectedPaint, setSelectedPaint] = useState(
    PAINT_FINISHES.find((p) => p.id === FERRARI_MODELS[0].defaultPaint) || PAINT_FINISHES[0]
  );
  const [selectedWheel, setSelectedWheel] = useState(WHEEL_FINISHES[0]);
  const [selectedCaliper, setSelectedCaliper] = useState(CALIPER_COLORS[0]);
  const [selectedEnv, setSelectedEnv] = useState(SHOWROOM_ENVIRONMENTS[0]);
  const [cameraPreset, setCameraPreset] = useState(CAMERA_PRESETS[0]);
  const [presetTrigger, setPresetTrigger] = useState(0);

  const [lightsOn, setLightsOn] = useState(true);
  const [aeroDeployed, setAeroDeployed] = useState(false);
  const [turntableOn, setTurntableOn] = useState(true);
  const [rollingWheels, setRollingWheels] = useState(false);
  const [showAeroFlow, setShowAeroFlow] = useState(false);

  const [engineRunning, setEngineRunning] = useState(false);
  const [currentRpm, setCurrentRpm] = useState(0);
  const [isRevving, setIsRevving] = useState(false);

  const [cleanHud, setCleanHud] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileConfigOpen, setMobileConfigOpen] = useState(false);

  const headerRef = useRef(null);
  const heroTitleRef = useRef(null);

  // GSAP initial UI reveal
  useEffect(() => {
    if (headerRef.current) {
      gsap.fromTo(
        headerRef.current,
        { y: -24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }
      );
    }
    if (heroTitleRef.current) {
      gsap.fromTo(
        heroTitleRef.current,
        { x: -28, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.85, delay: 0.15, ease: 'power3.out' }
      );
    }
  }, []);

  // Engine RPM simulation loop synced with Web Audio synthesizer
  useEffect(() => {
    if (!engineRunning) {
      setCurrentRpm(0);
      return;
    }

    let rafId = 0;
    let rpm = selectedModel.idleRpm;

    const tick = () => {
      const target = isRevving ? selectedModel.maxRpm * 0.96 : selectedModel.idleRpm;
      const rate = isRevving ? 0.11 : 0.06;
      const jitter = Math.sin(performance.now() * 0.025) * (isRevving ? 140 : 35);
      rpm += (target - rpm) * rate;
      const displayRpm = Math.max(850, Math.min(selectedModel.maxRpm, rpm + jitter));

      setCurrentRpm(displayRpm);
      engineAudio.setRpm(displayRpm);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [engineRunning, isRevving, selectedModel]);

  const handleSelectModel = (model) => {
    setSelectedModel(model);
    const defaultPaint = PAINT_FINISHES.find((p) => p.id === model.defaultPaint);
    if (defaultPaint) setSelectedPaint(defaultPaint);
    engineAudio.setProfile(model.engineNote);
  };

  const handleToggleEngine = () => {
    if (engineRunning) {
      setEngineRunning(false);
      setIsRevving(false);
      engineAudio.stop();
    } else {
      setEngineRunning(true);
      engineAudio.start(selectedModel.engineNote, selectedModel.idleRpm);
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleCameraPreset = (preset) => {
    setCameraPreset(preset);
    setPresetTrigger((n) => n + 1);
  };

  const rpmRatio = engineRunning ? Math.min(1, currentRpm / selectedModel.maxRpm) : 0;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#060608] text-white select-none">
      {/* Full-Bleed Three.js 3D Showroom Viewport */}
      <div className="absolute inset-0 z-0">
        <FerrariCanvas
          model={selectedModel}
          paint={selectedPaint}
          wheel={selectedWheel}
          caliper={selectedCaliper}
          environment={selectedEnv}
          cameraPreset={cameraPreset}
          presetTrigger={presetTrigger}
          lightsOn={lightsOn}
          aeroDeployed={aeroDeployed}
          turntableOn={turntableOn}
          rollingWheels={rollingWheels}
          showAeroFlow={showAeroFlow}
          engineRunning={engineRunning}
          rpmRatio={rpmRatio}
        />
      </div>

      {/* Subtle Vignette Gradient for Editorial Contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 55%, rgba(4,4,6,0.68) 100%)',
        }}
      />

      {/* Top Navigation & Model Switcher */}
      <header
        ref={headerRef}
        className="absolute top-0 left-0 right-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-4 pointer-events-none"
      >
        {/* Brand Crest */}
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFD100] to-[#D9A700] flex items-center justify-center shadow-lg shadow-amber-900/30 border border-amber-200/50">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#111]" fill="currentColor">
              <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm1.2 14.8l-1.5-2.1-2.2 1.2 1.1-3.1-1.9-1.4 2.4-.4.9-2.8 1.3 2.5 2.5-.2-1.8 1.9.7 2.8-1.5 1.6z" />
            </svg>
          </div>
          <div>
            <div className="font-display text-sm sm:text-base font-bold tracking-[0.2em] uppercase text-white leading-none">
              Scuderia Atelier
            </div>
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.22em] text-zinc-400 mt-1">
              Maranello 3D Showroom · Vite · Three.js · GSAP
            </div>
          </div>
        </div>

        {/* Model Selector Pills */}
        {!cleanHud && (
          <nav className="atelier-pill rounded-2xl p-1 flex items-center gap-1 pointer-events-auto">
            {FERRARI_MODELS.map((m) => {
              const active = m.id === selectedModel.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleSelectModel(m)}
                  className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-medium tracking-wide transition-all cursor-pointer ${
                    active
                      ? 'bg-[#DC0000] text-white shadow-md shadow-red-900/50'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </nav>
        )}

        {/* Quick Utility Buttons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setMobileConfigOpen((v) => !v)}
            className="lg:hidden atelier-pill px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs text-white bg-[#DC0000]/80 border-[#DC0000] transition-colors cursor-pointer"
          >
            <span>{mobileConfigOpen ? 'Close Atelier' : 'Atelier'}</span>
          </button>

          <button
            onClick={() => setCleanHud((v) => !v)}
            className="atelier-pill px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title={cleanHud ? 'Show Controls' : 'Pure Showroom View'}
          >
            {cleanHud ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{cleanHud ? 'Show HUD' : 'Clean View'}</span>
          </button>

          <button
            onClick={handleToggleFullscreen}
            className="atelier-pill p-2 rounded-xl text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main HUD Overlay */}
      {!cleanHud && (
        <>
          {/* Left Hero Editorial Info & Engine Tachometer */}
          <div className="absolute left-4 sm:left-7 bottom-20 sm:bottom-7 z-20 flex flex-col gap-3.5 max-w-sm pointer-events-none">
            <div ref={heroTitleRef} className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#DC0000]/20 border border-[#DC0000]/40 text-[10px] font-mono-tech uppercase tracking-[0.2em] text-red-200">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DC0000] animate-pulse" />
                {selectedModel.year} · {selectedModel.subtitle}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-md">
                {selectedModel.name}
              </h1>

              <p className="font-serif-luxury italic text-base sm:text-lg text-zinc-300 leading-snug">
                “{selectedModel.tagline}”
              </p>

              {/* Quick Key Telemetry Strip */}
              <div className="flex items-center gap-4 pt-1 font-mono-tech text-xs">
                <div>
                  <span className="text-zinc-500 block text-[9px] uppercase">Power</span>
                  <span className="text-white font-semibold">{selectedModel.specs.power}</span>
                </div>
                <div className="h-6 w-px bg-white/15" />
                <div>
                  <span className="text-zinc-500 block text-[9px] uppercase">0–100 km/h</span>
                  <span className="text-white font-semibold">
                    {selectedModel.specs.zeroToHundred}
                  </span>
                </div>
                <div className="h-6 w-px bg-white/15" />
                <div>
                  <span className="text-zinc-500 block text-[9px] uppercase">Top Speed</span>
                  <span className="text-white font-semibold">{selectedModel.specs.topSpeed}</span>
                </div>
              </div>
            </div>

            <div className="pointer-events-auto">
              <TachometerWidget
                engineRunning={engineRunning}
                currentRpm={currentRpm}
                maxRpm={selectedModel.maxRpm}
                engineNote={selectedModel.engineNote}
                onToggleEngine={handleToggleEngine}
                onRevStart={() => engineRunning && setIsRevving(true)}
                onRevEnd={() => setIsRevving(false)}
              />
            </div>
          </div>

          {/* Right Bespoke Configurator */}
          <div
            className={`${
              mobileConfigOpen ? 'block' : 'hidden'
            } lg:block absolute right-4 sm:right-7 top-20 z-30`}
          >
            <ConfiguratorPanel
              model={selectedModel}
              paint={selectedPaint}
              onSelectPaint={setSelectedPaint}
              wheel={selectedWheel}
              onSelectWheel={setSelectedWheel}
              caliper={selectedCaliper}
              onSelectCaliper={setSelectedCaliper}
              environment={selectedEnv}
              onSelectEnvironment={setSelectedEnv}
              lightsOn={lightsOn}
              onToggleLights={() => setLightsOn((v) => !v)}
              aeroDeployed={aeroDeployed}
              onToggleAero={() => setAeroDeployed((v) => !v)}
              showAeroFlow={showAeroFlow}
              onToggleAeroFlow={() => setShowAeroFlow((v) => !v)}
              turntableOn={turntableOn}
              onToggleTurntable={() => setTurntableOn((v) => !v)}
              rollingWheels={rollingWheels}
              onToggleRollingWheels={() => setRollingWheels((v) => !v)}
            />
          </div>

          {/* Bottom-Center Camera Presets & Quick Action Bar */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 lg:left-[calc(50%-60px)] z-20 flex flex-col items-center gap-2 max-w-[95vw]">
            <div className="atelier-pill rounded-2xl px-2 py-1.5 flex items-center gap-1 overflow-x-auto max-w-full">
              <div className="flex items-center gap-1 px-2 text-[10px] font-mono-tech uppercase tracking-wider text-zinc-400 shrink-0">
                <Camera className="w-3.5 h-3.5 text-[#DC0000]" />
                <span className="hidden sm:inline">Angles</span>
              </div>
              {CAMERA_PRESETS.map((preset) => {
                const active = preset.id === cameraPreset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleCameraPreset(preset)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-black font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              <div className="h-4 w-px bg-white/15 mx-1 shrink-0" />

              <button
                onClick={() => setLightsOn((v) => !v)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  lightsOn ? 'text-amber-300 bg-amber-400/15' : 'text-zinc-400 hover:text-white'
                }`}
                title="Toggle LED Headlights & Taillights"
              >
                <Lightbulb className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setAeroDeployed((v) => !v)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  aeroDeployed ? 'text-red-400 bg-red-500/20' : 'text-zinc-400 hover:text-white'
                }`}
                title="Deploy Active Aero Wing"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setShowAeroFlow((v) => !v)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  showAeroFlow || selectedEnv.id === 'wind-tunnel'
                    ? 'text-cyan-300 bg-cyan-500/20'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title="Toggle CFD Wind Tunnel Streamlines"
              >
                <Wind className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setTurntableOn((v) => !v)}
                className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                  turntableOn ? 'text-white bg-white/15' : 'text-zinc-400 hover:text-white'
                }`}
                title="Toggle Turntable Auto-Orbit"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-[10px] font-mono-tech text-zinc-500 tracking-wider hidden sm:block">
              DRAG TO ORBIT · SCROLL TO ZOOM · HOLD REV FOR ENGINE TELEMETRY
            </div>
          </div>
        </>
      )}
    </div>
  );
}
