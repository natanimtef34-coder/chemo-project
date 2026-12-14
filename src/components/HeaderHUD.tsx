import React from 'react';
import {
  Atom,
  Beaker,
  Crosshair,
  FileText,
  FlaskConical,
  Grid3X3,
  MessageSquare,
} from 'lucide-react';
import type { PhysicalPhase } from '../types/chemistry.ts';

interface HeaderHUDProps {
  dualMode: boolean;
  onToggleDualMode: () => void;
  onOpenPeriodic: () => void;
  onOpenBonds3D: () => void;
  onOpenPrecision: () => void;
  onOpenReport: () => void;
  reportCount: number;
  mentorOpen: boolean;
  onToggleMentor: () => void;
  temperature: number;
  volumeMl: number;
  massG: number;
  pH: number;
  phase: PhysicalPhase;
  reactionStatus: 'idle' | 'pending' | 'final';
  productLabel: string;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  dualMode,
  onToggleDualMode,
  onOpenPeriodic,
  onOpenBonds3D,
  onOpenPrecision,
  onOpenReport,
  reportCount,
  mentorOpen,
  onToggleMentor,
  temperature,
  volumeMl,
  massG,
  pH,
  phase,
  reactionStatus,
  productLabel,
}) => {
  const statusColor =
    reactionStatus === 'final'
      ? 'text-emerald-300'
      : reactionStatus === 'pending'
        ? 'text-amber-300'
        : 'text-slate-400';

  const statusText =
    reactionStatus === 'final'
      ? `Final: ${productLabel}`
      : reactionStatus === 'pending'
        ? 'Pending (Click React)'
        : 'Standby';

  return (
    <header className="pointer-events-auto relative z-20 flex w-full items-center justify-between gap-3 border-b border-slate-800/90 bg-[#0b101b]/95 px-3.5 py-2">
      {/* Zone 1: Brand Title */}
      <div className="flex items-center gap-2 shrink-0">
        <FlaskConical className="h-4 w-4 text-cyan-400" />
        <span className="whitespace-nowrap font-display text-sm font-bold tracking-tight text-slate-100">
          Prof. Manuhe Lab
        </span>
      </div>

      {/* Zone 2: Clean Single-Line Navigation Tools */}
      <nav className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleDualMode}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
            dualMode
              ? 'bg-cyan-600 text-white'
              : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-cyan-500/60 hover:text-cyan-300'
          }`}
        >
          <Beaker className="h-3.5 w-3.5" />
          <span>{dualMode ? '3-Beaker Dual' : 'Dual Lab'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenPeriodic}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-300"
        >
          <Grid3X3 className="h-3.5 w-3.5 text-cyan-400" />
          <span>Elements (118)</span>
        </button>

        <button
          type="button"
          onClick={onOpenBonds3D}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-300"
        >
          <Atom className="h-3.5 w-3.5 text-cyan-400" />
          <span>3D Bonds</span>
        </button>

        <button
          type="button"
          onClick={onOpenPrecision}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-300"
        >
          <Crosshair className="h-3.5 w-3.5 text-cyan-400" />
          <span>Precision & Accuracy</span>
        </button>

        <button
          type="button"
          onClick={onOpenReport}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-500/60 hover:text-cyan-300"
        >
          <FileText className="h-3.5 w-3.5 text-cyan-400" />
          <span>Report ({reportCount})</span>
        </button>

        <button
          type="button"
          onClick={onToggleMentor}
          className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
            mentorOpen
              ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/50'
              : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-cyan-500/60 hover:text-cyan-300'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>AI Mentor</span>
        </button>
      </nav>

      {/* Zone 3: Live Tabular Telemetry Strip */}
      <div className="hidden lg:flex items-center gap-3 shrink-0 font-mono text-xs text-slate-300">
        <span>
          <span className="text-slate-500">T </span>
          <strong className="text-rose-300">{temperature.toFixed(1)}°C</strong>
        </span>
        <span>
          <span className="text-slate-500">V </span>
          <strong className="text-cyan-300">{volumeMl.toFixed(1)}mL</strong>
        </span>
        <span>
          <span className="text-slate-500">M </span>
          <strong className="text-slate-100">{massG.toFixed(2)}g</strong>
        </span>
        <span>
          <span className="text-slate-500">pH </span>
          <strong className="text-slate-100">{pH.toFixed(1)}</strong>
        </span>
        <span>
          <span className="text-slate-500">STATE </span>
          <strong className="text-slate-100">{phase}</strong>
        </span>
        <span className={`max-w-[140px] truncate font-medium ${statusColor}`} title={statusText}>
          {statusText}
        </span>
      </div>
    </header>
  );
};
