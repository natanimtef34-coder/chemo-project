import React, { useState } from 'react';
import {
  Atom,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { QUICK_REAGENTS } from '../data/reagents.ts';
import type { AmountUnit, DualVesselState, LabState, ReagentSpec } from '../types/chemistry.ts';

interface BottomControlDockProps {
  labState: LabState;
  dualMode: boolean;
  dualLeft: DualVesselState;
  dualMiddle: DualVesselState;
  dualRight: DualVesselState;
  workingAmount: number;
  workingUnit: AmountUnit;
  onChangeAmount: (val: number) => void;
  onChangeUnit: (unit: AmountUnit) => void;
  onAddWater: () => void;
  onAddReagent: (reagent: ReagentSpec, target: 'workbench' | 'left' | 'right') => void;
  onReact: () => void;
  onMixDual: () => void;
  onSetTemperature: (temp: number) => void;
  onToggleBurner: () => void;
  onToggleLid: () => void;
  onToggleStirrer: () => void;
  onReset: () => void;
  onOpenBonds3D: () => void;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  labState,
  dualMode,
  dualLeft,
  dualMiddle,
  dualRight,
  workingAmount,
  workingUnit,
  onChangeAmount,
  onChangeUnit,
  onAddWater,
  onAddReagent,
  onReact,
  onMixDual,
  onSetTemperature,
  onToggleBurner,
  onToggleLid,
  onToggleStirrer,
  onReset,
  onOpenBonds3D,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedReagentId, setSelectedReagentId] = useState<string>('NaOH');
  const [leftReagentId, setLeftReagentId] = useState<string>('Pb(NO3)2');
  const [rightReagentId, setRightReagentId] = useState<string>('KI');
  const [tempInput, setTempInput] = useState<string>(String(Math.round(labState.temperature)));

  // Keep local text input synced when preset/reaction updates temperature externally
  React.useEffect(() => {
    setTempInput(String(Math.round(labState.temperature)));
  }, [labState.temperature]);

  const handleApplyTemp = () => {
    const parsed = parseFloat(tempInput);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(-20, Math.min(1500, parsed));
      onSetTemperature(clamped);
      setTempInput(String(clamped));
    }
  };

  const selectedReagent =
    QUICK_REAGENTS.find((r) => r.id === selectedReagentId) || QUICK_REAGENTS[1];
  const leftReagent =
    QUICK_REAGENTS.find((r) => r.id === leftReagentId) || QUICK_REAGENTS[0];
  const rightReagent =
    QUICK_REAGENTS.find((r) => r.id === rightReagentId) || QUICK_REAGENTS[1];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700/80 bg-[#0b101b] px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-cyan-300"
      >
        {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span>{collapsed ? 'Show Controls' : 'Hide Controls'}</span>
      </button>

      {!collapsed && (
        <div className="pointer-events-auto w-full max-w-[1180px] rounded-xl border border-slate-700/80 bg-[#0b101b] px-4 py-2.5 shadow-2xl">
          {/* Status / Equation Bar */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  (dualMode ? dualMiddle.reactionStatus : labState.reactionStatus) === 'final'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : (dualMode ? dualMiddle.reactionStatus : labState.reactionStatus) === 'pending'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-slate-800 text-slate-400'
                }`}
              >
                {(dualMode ? dualMiddle.reactionStatus : labState.reactionStatus) === 'final'
                  ? 'Final State'
                  : (dualMode ? dualMiddle.reactionStatus : labState.reactionStatus) === 'pending'
                    ? 'Unreacted Mixture'
                    : 'Standby'}
              </span>
              <span className="truncate font-mono text-cyan-300">
                {dualMode ? dualMiddle.equation : labState.lastEquation}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden md:inline max-w-[340px] truncate text-[11px] text-slate-400">
                {dualMode ? dualMiddle.observation : labState.lastObservation}
              </span>
              <button
                type="button"
                onClick={onOpenBonds3D}
                className="flex items-center gap-1 whitespace-nowrap rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/25"
              >
                <Atom className="h-3.5 w-3.5" />
                <span>View 3D Bonds</span>
              </button>
            </div>
          </div>

          {/* Controls Row */}
          {dualMode ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              {/* Left Beaker (Compound 1) */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 md:col-span-4">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-cyan-300">Left Beaker (Compound 1)</span>
                  <span className="font-mono text-slate-400">
                    {dualLeft.contents.length ? dualLeft.contents.join(' + ') : 'Empty'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={leftReagentId}
                    onChange={(e) => setLeftReagentId(e.target.value)}
                    className="min-w-0 flex-1 rounded border border-slate-700 bg-[#07090e] px-2 py-1.5 text-xs text-slate-100"
                  >
                    {QUICK_REAGENTS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.symbol})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onAddReagent(leftReagent, 'left')}
                    className="flex items-center gap-1 whitespace-nowrap rounded bg-cyan-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-cyan-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Middle Vessel Trigger + Working Dose + Temp */}
              <div className="flex flex-col gap-2 md:col-span-4">
                <div className="flex items-center gap-1.5">
                  <div className="flex flex-1 items-center rounded border border-slate-700 bg-[#07090e] px-2 py-1">
                    <span className="mr-1.5 text-[11px] text-slate-400">Dose:</span>
                    <input
                      type="number"
                      min={0.1}
                      max={250}
                      step="any"
                      value={workingAmount}
                      onChange={(e) => onChangeAmount(Math.max(0.1, parseFloat(e.target.value) || 0))}
                      className="w-14 bg-transparent font-mono text-xs text-cyan-300 focus:outline-none"
                      aria-label="Working volume or mass amount"
                    />
                    <select
                      value={workingUnit}
                      onChange={(e) => onChangeUnit(e.target.value as AmountUnit)}
                      className="bg-transparent font-mono text-xs text-slate-200 focus:outline-none"
                    >
                      <option value="mL" className="bg-[#0b101b]">mL</option>
                      <option value="g" className="bg-[#0b101b]">g</option>
                    </select>
                  </div>

                  <div className="flex items-center rounded border border-slate-700 bg-[#07090e] px-2 py-1">
                    <input
                      type="number"
                      min={-20}
                      max={1500}
                      value={tempInput}
                      onChange={(e) => setTempInput(e.target.value)}
                      onBlur={handleApplyTemp}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyTemp()}
                      className="w-14 bg-transparent font-mono text-xs text-rose-300 focus:outline-none"
                      aria-label="Target temperature in Celsius"
                    />
                    <span className="text-[11px] text-slate-400">°C</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onMixDual}
                    className="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>
                      {dualMiddle.contents.length > 0 ? 'Remix in Middle Beaker' : 'Mix into Middle Beaker'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onReset}
                    className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:border-rose-400 hover:text-rose-300"
                    title="Reset all 3 beakers"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Beaker (Compound 2) */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2.5 md:col-span-4">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-cyan-300">Right Beaker (Compound 2)</span>
                  <span className="font-mono text-slate-400">
                    {dualRight.contents.length ? dualRight.contents.join(' + ') : 'Empty'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={rightReagentId}
                    onChange={(e) => setRightReagentId(e.target.value)}
                    className="min-w-0 flex-1 rounded border border-slate-700 bg-[#07090e] px-2 py-1.5 text-xs text-slate-100"
                  >
                    {QUICK_REAGENTS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.symbol})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onAddReagent(rightReagent, 'right')}
                    className="flex items-center gap-1 whitespace-nowrap rounded bg-cyan-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-cyan-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Exact Working Volume / Mass Input */}
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#07090e] px-2.5 py-1.5">
                <span className="text-[11px] font-medium text-slate-400">Amount</span>
                <input
                  type="number"
                  min={0.1}
                  max={250}
                  step="any"
                  value={workingAmount}
                  onChange={(e) => onChangeAmount(Math.max(0.1, parseFloat(e.target.value) || 0))}
                  className="w-16 bg-transparent font-mono text-xs font-semibold text-cyan-300 focus:outline-none"
                  aria-label="Working volume or mass"
                />
                <select
                  value={workingUnit}
                  onChange={(e) => onChangeUnit(e.target.value as AmountUnit)}
                  className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-xs text-slate-200 focus:outline-none"
                  aria-label="Unit (mL or g)"
                >
                  <option value="mL">mL</option>
                  <option value="g">g</option>
                </select>
              </div>

              {/* Add Water & Reagent Selector */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onAddWater}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-500/40 bg-cyan-600/20 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-600/35"
                >
                  <Droplets className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Add H₂O ({workingAmount} mL)</span>
                </button>

                <select
                  value={selectedReagentId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedReagentId(id);
                    const found = QUICK_REAGENTS.find((r) => r.id === id);
                    if (found) onChangeUnit(found.defaultUnit);
                  }}
                  className="rounded-lg border border-slate-700 bg-[#07090e] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                  aria-label="Select quick reagent"
                >
                  {QUICK_REAGENTS.filter((r) => r.id !== 'H2O').map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.symbol})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onAddReagent(selectedReagent, 'workbench')}
                  className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {/* Temperature Desired Level Control + Burner */}
              <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#07090e] px-2.5 py-1">
                <Flame
                  className={`h-3.5 w-3.5 ${labState.burnerOn || labState.temperature >= 45 ? 'text-rose-400' : 'text-slate-500'}`}
                />
                <input
                  type="number"
                  min={-20}
                  max={1500}
                  value={tempInput}
                  onChange={(e) => setTempInput(e.target.value)}
                  onBlur={handleApplyTemp}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyTemp()}
                  className="w-14 bg-transparent font-mono text-xs font-semibold text-rose-300 focus:outline-none"
                  aria-label="Desired temperature °C"
                />
                <span className="font-mono text-[11px] text-slate-400">°C</span>
                <input
                  type="range"
                  min={-20}
                  max={1500}
                  step={5}
                  value={labState.temperature}
                  onChange={(e) => onSetTemperature(Number(e.target.value))}
                  className="w-20 accent-rose-400"
                  aria-label="Temperature slider"
                />
                <button
                  type="button"
                  onClick={onToggleBurner}
                  className={`whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    labState.burnerOn
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {labState.burnerOn ? 'Burner On' : 'Burner'}
                </button>
              </div>

              {/* Hardware & Manual React / Remix Actions */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleLid}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    labState.lidOn
                      ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-cyan-400'
                  }`}
                  title="Watch Glass Lid seals gases inside beaker"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Lid</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleStirrer}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    labState.stirrerOn
                      ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-cyan-400'
                  }`}
                  title="Toggle PTFE magnetic stirrer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Stir</span>
                </button>

                <button
                  type="button"
                  onClick={onReact}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <Zap className="h-3.5 w-3.5" />
                  <span>{labState.reactionStatus === 'final' ? 'Remix / React' : 'React'}</span>
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:border-rose-400 hover:text-rose-300"
                  title="Reset Workbench"
                  aria-label="Reset Workbench"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
