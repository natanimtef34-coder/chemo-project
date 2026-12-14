import React, { useMemo, useState } from 'react';
import { Crosshair, Plus, RotateCcw, Save, X } from 'lucide-react';
import type { AmountUnit, PrecisionTrial } from '../types/chemistry.ts';

interface PrecisionAccuracyModalProps {
  open: boolean;
  onClose: () => void;
  currentVolumeMl: number;
  currentMassG: number;
  currentTemp: number;
  onSaveToReport: (summary: string) => void;
}

const INITIAL_TRIALS: PrecisionTrial[] = [
  { id: 't1', label: 'Trial 1', measured: 49.8, unit: 'mL' },
  { id: 't2', label: 'Trial 2', measured: 50.1, unit: 'mL' },
  { id: 't3', label: 'Trial 3', measured: 49.9, unit: 'mL' },
  { id: 't4', label: 'Trial 4', measured: 50.2, unit: 'mL' },
];

export const PrecisionAccuracyModal: React.FC<PrecisionAccuracyModalProps> = ({
  open,
  onClose,
  currentVolumeMl,
  currentMassG,
  currentTemp,
  onSaveToReport,
}) => {
  const [targetValue, setTargetValue] = useState<number>(50);
  const [unit, setUnit] = useState<AmountUnit | '°C'>('mL');
  const [trials, setTrials] = useState<PrecisionTrial[]>(INITIAL_TRIALS);
  const [newReading, setNewReading] = useState<string>('50.0');

  const stats = useMemo(() => {
    if (trials.length === 0) {
      return {
        mean: 0,
        absError: 0,
        pctError: 0,
        stdDev: 0,
        rsdPct: 0,
        accuracyLabel: 'No Data',
        precisionLabel: 'No Data',
      };
    }
    const vals = trials.map((t) => t.measured);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const absError = Math.abs(mean - targetValue);
    const pctError = targetValue !== 0 ? (absError / Math.abs(targetValue)) * 100 : absError;
    const variance =
      vals.length > 1
        ? vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (vals.length - 1)
        : 0;
    const stdDev = Math.sqrt(variance);
    const rsdPct = mean !== 0 ? (stdDev / Math.abs(mean)) * 100 : 0;

    const accuracyLabel = pctError <= 2.0 ? 'High Accuracy' : 'Low Accuracy (Systematic Bias)';
    const precisionLabel =
      trials.length < 2
        ? 'Need ≥ 2 Trials'
        : rsdPct <= 2.0
          ? 'High Precision'
          : 'Low Precision (Random Scatter)';

    return { mean, absError, pctError, stdDev, rsdPct, accuracyLabel, precisionLabel };
  }, [trials, targetValue]);

  if (!open) return null;

  const applyPreset = (
    preset: 'hi-acc-hi-prec' | 'lo-acc-hi-prec' | 'hi-acc-lo-prec' | 'lo-acc-lo-prec',
  ) => {
    const t = targetValue || 50;
    const presets: Record<typeof preset, number[]> = {
      'hi-acc-hi-prec': [t - 0.2, t + 0.1, t - 0.1, t + 0.2],
      'lo-acc-hi-prec': [t * 0.84 - 0.2, t * 0.84 + 0.1, t * 0.84, t * 0.84 + 0.15],
      'hi-acc-lo-prec': [t - 6.0, t + 6.0, t - 4.0, t + 4.0],
      'lo-acc-lo-prec': [t * 0.78 - 5, t * 0.78 + 7, t * 0.85 - 4, t * 0.72 + 2],
    };
    setTrials(
      presets[preset].map((val, idx) => ({
        id: `p-${Date.now()}-${idx}`,
        label: `Trial ${idx + 1}`,
        measured: Number(val.toFixed(2)),
        unit,
      })),
    );
  };

  const handleAddTrial = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(newReading);
    if (Number.isNaN(num)) return;
    setTrials((prev) => [
      ...prev,
      { id: `tr-${Date.now()}`, label: `Trial ${prev.length + 1}`, measured: num, unit },
    ]);
  };

  const handleCaptureWorkbench = () => {
    const val =
      unit === 'mL' ? currentVolumeMl : unit === 'g' ? currentMassG : currentTemp;
    setTrials((prev) => [
      ...prev,
      {
        id: `cap-${Date.now()}`,
        label: `Bench ${prev.length + 1}`,
        measured: Number(val.toFixed(2)),
        unit,
      },
    ]);
  };

  const handleSave = () => {
    const summary = `Target: ${targetValue} ${unit} | Mean: ${stats.mean.toFixed(2)} ${unit} | % Error: ${stats.pctError.toFixed(2)}% (${stats.accuracyLabel}) | Std Dev (s): ±${stats.stdDev.toFixed(3)} ${unit} (${stats.precisionLabel})`;
    onSaveToReport(summary);
  };

  // Map trials onto a 160x160 bullseye target where center = targetValue
  const maxSpan = Math.max(Math.abs(targetValue) * 0.25, 5);
  const plottedPoints = trials.map((t, i) => {
    const offset = (t.measured - targetValue) / maxSpan;
    const angle = (i * 2.1 + 0.6) % (Math.PI * 2);
    // Keep bias direction consistent when offset is nonzero so low-accuracy clusters visibly off-center!
    const dirX = offset >= 0 ? Math.cos(0.45 + i * 0.35) : -Math.cos(0.45 + i * 0.35);
    const dirY = Math.sin(angle) * 0.35 + (offset >= 0 ? -0.3 : 0.3);
    const mag = Math.min(62, Math.abs(offset) * 62);
    const cx = 80 + dirX * mag;
    const cy = 80 + dirY * mag;
    return { id: t.id, label: t.label, cx, cy, val: t.measured };
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b101b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Crosshair className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Precision & Accuracy Theory & Calibration Analyzer
              </h2>
              <p className="text-xs text-slate-400">
                Evaluate systematic error (Accuracy) vs. random replicate scatter (Precision) across laboratory trials
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
            aria-label="Close Precision and Accuracy"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 lg:grid-cols-12">
          {/* Left: Scientific Theory & 4-Quadrant Matrix */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
              <h3 className="text-sm font-semibold text-cyan-300">1. Core Scientific Theory</h3>
              <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-slate-300">
                <p>
                  <strong className="text-slate-100">Accuracy</strong> measures how close a mean measurement (
                  <span className="font-mono">x̄</span>) is to the true accepted value (
                  <span className="font-mono">μ</span>). Low accuracy reflects{' '}
                  <strong className="text-amber-300">systematic error</strong> (e.g., an uncalibrated balance or parallax reading error).
                  <span className="mt-1 block font-mono text-[11px] text-cyan-300">
                    % Error = |x̄ − μ| / μ × 100%
                  </span>
                </p>
                <p>
                  <strong className="text-slate-100">Precision</strong> measures how closely repeated measurements agree with one another regardless of the true value. Low precision reflects{' '}
                  <strong className="text-amber-300">random error</strong> (e.g., inconsistent meniscus estimation or thermal drift).
                  <span className="mt-1 block font-mono text-[11px] text-cyan-300">
                    Std Dev (s) = √[ Σ(xᵢ − x̄)² / (n − 1) ]
                  </span>
                </p>
              </div>
            </div>

            {/* 4-Case Interactive Target Presets */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
              <h3 className="text-sm font-semibold text-slate-100">
                2. Four Classic Measurement Regimes (Click to Simulate)
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => applyPreset('hi-acc-hi-prec')}
                  className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-left transition-colors hover:border-emerald-400"
                >
                  <div className="text-xs font-semibold text-emerald-300">High Accuracy · High Precision</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">Tight cluster directly on bullseye</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('lo-acc-hi-prec')}
                  className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-left transition-colors hover:border-amber-400"
                >
                  <div className="text-xs font-semibold text-amber-300">Low Accuracy · High Precision</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">Consistent bias off-target (calibration offset)</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('hi-acc-lo-prec')}
                  className="rounded-lg border border-cyan-500/30 bg-cyan-950/20 p-2.5 text-left transition-colors hover:border-cyan-400"
                >
                  <div className="text-xs font-semibold text-cyan-300">High Accuracy · Low Precision</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">Mean near target, wide random scatter</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('lo-acc-lo-prec')}
                  className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-2.5 text-left transition-colors hover:border-rose-400"
                >
                  <div className="text-xs font-semibold text-rose-300">Low Accuracy · Low Precision</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">Off-center average with wide scatter</div>
                </button>
              </div>
            </div>

            {/* Live Bullseye SVG + Metrics */}
            <div className="flex flex-col items-center gap-4 rounded-lg border border-slate-800 bg-slate-900/50 p-4 sm:flex-row">
              <svg viewBox="0 0 160 160" className="h-40 w-40 shrink-0">
                <circle cx="80" cy="80" r="72" fill="#07090e" stroke="#334155" strokeWidth="1.5" />
                <circle cx="80" cy="80" r="50" fill="none" stroke="#1e293b" strokeWidth="1.5" />
                <circle cx="80" cy="80" r="28" fill="none" stroke="#1e293b" strokeWidth="1.5" />
                <circle cx="80" cy="80" r="10" fill="rgba(6, 182, 212, 0.2)" stroke="#38bdf8" strokeWidth="1.5" />
                <line x1="8" y1="80" x2="152" y2="80" stroke="#1e293b" strokeWidth="1" />
                <line x1="80" y1="8" x2="80" y2="152" stroke="#1e293b" strokeWidth="1" />
                {plottedPoints.map((pt) => (
                  <g key={pt.id}>
                    <circle cx={pt.cx} cy={pt.cy} r="4.2" fill="#f59e0b" stroke="#07090e" strokeWidth="1" />
                  </g>
                ))}
              </svg>

              <div className="flex-1 space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="rounded bg-[#07090e] p-2">
                    <div className="text-[10px] text-slate-400">MEAN (x̄)</div>
                    <div className="text-sm font-semibold text-slate-100">
                      {stats.mean.toFixed(2)} {unit}
                    </div>
                  </div>
                  <div className="rounded bg-[#07090e] p-2">
                    <div className="text-[10px] text-slate-400">PERCENT ERROR</div>
                    <div className="text-sm font-semibold text-cyan-300">
                      {stats.pctError.toFixed(2)}%
                    </div>
                  </div>
                  <div className="rounded bg-[#07090e] p-2">
                    <div className="text-[10px] text-slate-400">STD DEV (s)</div>
                    <div className="text-sm font-semibold text-slate-100">
                      ±{stats.stdDev.toFixed(3)} {unit}
                    </div>
                  </div>
                  <div className="rounded bg-[#07090e] p-2">
                    <div className="text-[10px] text-slate-400">RSD %</div>
                    <div className="text-sm font-semibold text-amber-300">
                      {stats.rsdPct.toFixed(2)}%
                    </div>
                  </div>
                </div>
                <div className="font-mono text-[11px] text-slate-300">
                  Diagnosis: <span className="text-emerald-300">{stats.accuracyLabel}</span> ·{' '}
                  <span className="text-cyan-300">{stats.precisionLabel}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Trial Entry & Workbench Capture */}
          <div className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-4 lg:col-span-6">
            <h3 className="text-sm font-semibold text-slate-100">3. Trial Measurements</h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400">Accepted Target Value</label>
                <input
                  type="number"
                  step="any"
                  value={targetValue}
                  onChange={(e) => setTargetValue(parseFloat(e.target.value) || 0)}
                  className="mt-1 w-full rounded-md border border-slate-700 bg-[#07090e] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400">Measurement Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as AmountUnit | '°C')}
                  className="mt-1 w-full rounded-md border border-slate-700 bg-[#07090e] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                >
                  <option value="mL">Volume (mL)</option>
                  <option value="g">Mass (g)</option>
                  <option value="°C">Temperature (°C)</option>
                </select>
              </div>
            </div>

            <form onSubmit={handleAddTrial} className="flex items-center gap-2">
              <input
                type="number"
                step="any"
                value={newReading}
                onChange={(e) => setNewReading(e.target.value)}
                placeholder={`Enter reading (${unit})`}
                className="flex-1 rounded-md border border-slate-700 bg-[#07090e] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1 whitespace-nowrap rounded-md bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-cyan-500"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Trial</span>
              </button>
              <button
                type="button"
                onClick={handleCaptureWorkbench}
                className="whitespace-nowrap rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
                title="Capture live workbench telemetry"
              >
                Capture Bench
              </button>
            </form>

            <div className="flex-1 space-y-1.5 overflow-y-auto rounded-md border border-slate-800 bg-[#07090e] p-2.5">
              {trials.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">No trials logged.</div>
              ) : (
                trials.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded border border-slate-800/80 bg-slate-900/60 px-3 py-1.5 text-xs"
                  >
                    <span className="text-slate-300">{t.label}</span>
                    <div className="flex items-center gap-3 font-mono">
                      <span className="text-cyan-300">
                        {t.measured.toFixed(2)} {unit}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Δ {(t.measured - targetValue >= 0 ? '+' : '')}
                        {(t.measured - targetValue).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTrials((prev) => prev.filter((x) => x.id !== t.id))}
                        className="text-slate-500 hover:text-rose-400"
                        aria-label={`Remove ${t.label}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTrials([])}
                className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:border-rose-400 hover:text-rose-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear Trials</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Log Summary to Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
