import React from 'react';
import { Power, Flame } from 'lucide-react';

export default function TachometerWidget({
  engineRunning,
  currentRpm,
  maxRpm,
  engineNote,
  onToggleEngine,
  onRevStart,
  onRevEnd,
}) {
  const ratio = Math.min(1, Math.max(0, currentRpm / maxRpm));
  const arcTotal = 180;
  const radius = 38;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="atelier-panel rounded-2xl p-3.5 w-[272px] sm:w-[296px] transition-all">
      <div className="flex items-center justify-between gap-3">
        {/* Semi-circular RPM Dial */}
        <div className="relative w-[96px] h-[56px] flex items-end justify-center shrink-0">
          <svg viewBox="0 0 100 56" className="w-full h-full overflow-visible">
            {/* Background Track */}
            <path
              d="M 12 50 A 38 38 0 0 1 88 50"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Redline Zone */}
            <path
              d="M 76 23 A 38 38 0 0 1 88 50"
              fill="none"
              stroke="rgba(220,0,0,0.45)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Active RPM Arc */}
            <path
              d="M 12 50 A 38 38 0 0 1 88 50"
              fill="none"
              stroke={ratio > 0.82 ? '#FF2A1A' : '#FFD100'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={engineRunning ? dashOffset : circumference}
              style={{ transition: 'stroke-dashoffset 60ms linear, stroke 150ms ease' }}
            />
          </svg>
          <div className="absolute bottom-0 text-center leading-none">
            <div className="font-mono-tech text-xs font-semibold text-white">
              {engineRunning ? Math.round(currentRpm) : 'OFF'}
            </div>
            <div className="text-[9px] tracking-widest text-zinc-400 uppercase mt-0.5">
              {engineNote} RPM
            </div>
          </div>
        </div>

        {/* Engine Start / Rev Controls */}
        <div className="flex flex-col gap-2 flex-1">
          <button
            onClick={onToggleEngine}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
              engineRunning
                ? 'bg-[#DC0000] text-white engine-active-glow border border-red-400/40'
                : 'bg-white/10 hover:bg-white/15 text-zinc-100 border border-white/10'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {engineRunning ? 'Stop Engine' : 'Start Engine'}
          </button>

          <button
            onMouseDown={onRevStart}
            onMouseUp={onRevEnd}
            onMouseLeave={onRevEnd}
            onTouchStart={onRevStart}
            onTouchEnd={onRevEnd}
            disabled={!engineRunning}
            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono-tech uppercase tracking-wider transition-all ${
              engineRunning
                ? 'bg-amber-500/15 hover:bg-amber-500/25 active:scale-95 text-amber-300 border border-amber-400/35 cursor-pointer'
                : 'bg-white/5 text-zinc-600 border border-white/5 cursor-not-allowed'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Hold to Rev
          </button>
        </div>
      </div>
    </div>
  );
}
