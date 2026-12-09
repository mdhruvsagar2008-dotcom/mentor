import React, { useState } from 'react';
import {
  Palette,
  Sliders,
  Gauge,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Wind,
  Sun,
  RotateCw,
  Disc,
} from 'lucide-react';
import {
  PAINT_FINISHES,
  WHEEL_FINISHES,
  CALIPER_COLORS,
  SHOWROOM_ENVIRONMENTS,
} from '../data/ferrariModels';

export default function ConfiguratorPanel({
  model,
  paint,
  onSelectPaint,
  wheel,
  onSelectWheel,
  caliper,
  onSelectCaliper,
  environment,
  onSelectEnvironment,
  lightsOn,
  onToggleLights,
  aeroDeployed,
  onToggleAero,
  showAeroFlow,
  onToggleAeroFlow,
  turntableOn,
  onToggleTurntable,
  rollingWheels,
  onToggleRollingWheels,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('exterior');

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="atelier-panel rounded-l-2xl px-3 py-4 flex flex-col items-center gap-2 text-xs tracking-widest uppercase text-zinc-200 hover:text-white border-r-0 cursor-pointer transition-all"
        title="Open Atelier Configurator"
      >
        <ChevronLeft className="w-4 h-4 text-[#DC0000]" />
        <span className="[writing-mode:vertical-rl] rotate-180 font-semibold">Atelier</span>
      </button>
    );
  }

  return (
    <aside className="atelier-panel rounded-2xl w-[310px] sm:w-[340px] max-h-[calc(100vh-140px)] flex flex-col overflow-hidden">
      {/* Header + Collapse */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <div className="text-[10px] font-mono-tech uppercase tracking-[0.22em] text-[#DC0000]">
            Ferrari Atelier
          </div>
          <div className="text-sm font-semibold text-white">Bespoke Configurator</div>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          title="Collapse Panel"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 bg-black/30 border-b border-white/8">
        {[
          { id: 'exterior', label: 'Exterior', icon: Palette },
          { id: 'stage', label: 'Stage', icon: Sliders },
          { id: 'telemetry', label: 'Specs', icon: Gauge },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#DC0000] text-white shadow-lg shadow-red-900/40'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-4 overflow-y-auto space-y-5">
        {activeTab === 'exterior' && (
          <>
            {/* Paint Finishes */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
                  Body Paint
                </span>
                <span className="text-xs font-medium text-white">{paint.name}</span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {PAINT_FINISHES.map((p) => {
                  const selected = p.id === paint.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSelectPaint(p)}
                      title={`${p.name} (${p.category})`}
                      className={`group relative w-9 h-9 rounded-full transition-transform cursor-pointer ${
                        selected
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0c0c10] scale-110'
                          : 'hover:scale-105 opacity-85 hover:opacity-100'
                      }`}
                      style={{
                        background: `radial-gradient(circle at 30% 30%, ${p.hex}, #050507 140%)`,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Forged Wheels */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
                  Forged Rims
                </span>
                <span className="text-xs text-zinc-300">{wheel.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {WHEEL_FINISHES.map((w) => {
                  const selected = w.id === wheel.id;
                  return (
                    <button
                      key={w.id}
                      onClick={() => onSelectWheel(w)}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#DC0000] bg-[#DC0000]/15 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <div
                        className="w-5 h-5 rounded-full mb-1.5 border border-white/20"
                        style={{ backgroundColor: w.hex }}
                      />
                      <div className="text-[11px] font-medium leading-tight">{w.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brembo Brake Calipers */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400">
                  Brembo Calipers
                </span>
                <span className="text-xs text-zinc-300">{caliper.name}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {CALIPER_COLORS.map((c) => {
                  const selected = c.id === caliper.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => onSelectCaliper(c)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-white bg-white/10 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-[10px] truncate w-full text-center">
                        {c.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'stage' && (
          <>
            {/* Showroom Environments */}
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-2">
                3D Showroom Environment
              </div>
              <div className="space-y-2">
                {SHOWROOM_ENVIRONMENTS.map((env) => {
                  const selected = env.id === environment.id;
                  return (
                    <button
                      key={env.id}
                      onClick={() => onSelectEnvironment(env)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#DC0000] bg-[#DC0000]/15 text-white'
                          : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">{env.name}</div>
                        <div className="text-[10px] text-zinc-400">{env.tagline}</div>
                      </div>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: env.ringColor }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Mechanical & Stage Toggles */}
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-zinc-400 mb-2">
                Vehicle & Stage Systems
              </div>
              <div className="grid grid-cols-2 gap-2">
                <ToggleTile
                  active={lightsOn}
                  onClick={onToggleLights}
                  icon={Sun}
                  label="LED Matrix"
                />
                <ToggleTile
                  active={aeroDeployed}
                  onClick={onToggleAero}
                  icon={Sparkles}
                  label="Active Wing"
                />
                <ToggleTile
                  active={showAeroFlow || environment.id === 'wind-tunnel'}
                  onClick={onToggleAeroFlow}
                  icon={Wind}
                  label="CFD Airflow"
                />
                <ToggleTile
                  active={turntableOn}
                  onClick={onToggleTurntable}
                  icon={RotateCw}
                  label="Turntable"
                />
                <ToggleTile
                  active={rollingWheels}
                  onClick={onToggleRollingWheels}
                  icon={Disc}
                  label="Rolling Dyno"
                  spanFull
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'telemetry' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#DC0000]">
                Powertrain Architecture
              </div>
              <div className="text-xs font-medium text-white mt-1">{model.engineType}</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Max Output', value: model.specs.power },
                { label: '0–100 km/h', value: model.specs.zeroToHundred },
                { label: 'Top Speed', value: model.specs.topSpeed },
                { label: 'Dry Weight', value: model.specs.dryWeight },
                { label: 'Peak Downforce', value: model.specs.downforce },
                { label: 'Transmission', value: model.specs.gearbox },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-2.5 rounded-xl bg-white/[0.04] border border-white/8"
                >
                  <div className="text-[10px] font-mono-tech uppercase text-zinc-400">
                    {item.label}
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function ToggleTile({ active, onClick, icon: Icon, label, spanFull = false }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
        spanFull ? 'col-span-2 justify-center' : ''
      } ${
        active
          ? 'border-[#DC0000]/80 bg-[#DC0000]/20 text-white shadow-inner'
          : 'border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
      }`}
    >
      <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF3B30]' : 'text-zinc-400'}`} />
      <span>{label}</span>
    </button>
  );
}
