import React, { useMemo, useState } from 'react';
import { Atom, FlaskConical, Search, Sparkles, X } from 'lucide-react';
import { ALL_118_ELEMENTS } from '../data/elements118.ts';
import type { ElementData, ElementNatureStatus } from '../types/chemistry.ts';

interface PeriodicTableModalProps {
  open: boolean;
  onClose: () => void;
  dualMode: boolean;
  onSelectElement: (element: ElementData, target: 'workbench' | 'left' | 'right') => void;
  onInspectBonds: (symbol: string) => void;
}

const STATUS_BADGE: Record<ElementNatureStatus, { label: string; border: string; bg: string; text: string }> = {
  native: {
    label: 'Native Standalone',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/30',
    text: 'text-emerald-300',
  },
  combined_extractable: {
    label: 'Combined Only (Extractable)',
    border: 'border-amber-500/45',
    bg: 'bg-amber-950/25',
    text: 'text-amber-300',
  },
  synthetic_unextractable: {
    label: 'Non-Isolable / Synthetic',
    border: 'border-rose-500/45',
    bg: 'bg-rose-950/25',
    text: 'text-rose-300',
  },
};

export const PeriodicTableModal: React.FC<PeriodicTableModalProps> = ({
  open,
  onClose,
  dualMode,
  onSelectElement,
  onInspectBonds,
}) => {
  const [search, setSearch] = useState('');
  const [natureFilter, setNatureFilter] = useState<'all' | ElementNatureStatus>('all');
  const [inspectedEl, setInspectedEl] = useState<ElementData | null>(null);
  const [target, setTarget] = useState<'workbench' | 'left' | 'right'>(
    dualMode ? 'left' : 'workbench',
  );

  const mainGrid = useMemo(() => {
    const cells: Array<ElementData | null> = [];
    for (let p = 1; p <= 7; p++) {
      for (let g = 1; g <= 18; g++) {
        // Lanthanides (58-71) and Actinides (90-103) sit in the f-block rows below
        const el = ALL_118_ELEMENTS.find(
          (item) =>
            item.period === p &&
            item.group === g &&
            !(item.num >= 58 && item.num <= 71) &&
            !(item.num >= 90 && item.num <= 103),
        );
        cells.push(el || null);
      }
    }
    return cells;
  }, []);

  const lanthanides = useMemo(
    () => ALL_118_ELEMENTS.filter((e) => e.num >= 58 && e.num <= 71),
    [],
  );
  const actinides = useMemo(
    () => ALL_118_ELEMENTS.filter((e) => e.num >= 90 && e.num <= 103),
    [],
  );

  const matchesFilter = (el: ElementData) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      el.name.toLowerCase().includes(q) ||
      el.sym.toLowerCase().includes(q) ||
      String(el.num) === q ||
      el.naturalCompound.toLowerCase().includes(q);
    const matchNature = natureFilter === 'all' || el.natureStatus === natureFilter;
    return matchQ && matchNature;
  };

  if (!open) return null;

  const handleCellTap = (el: ElementData) => {
    if (el.natureStatus === 'native') {
      // Exists naturally as a standalone solid, liquid, or gas -> add immediately (also allow preview if wanted)
      onSelectElement(el, dualMode ? (target === 'workbench' ? 'left' : target) : 'workbench');
      onClose();
    } else {
      // Does NOT exist on its own in nature -> display notification inside modal AND dispatch notification
      setInspectedEl(el);
    }
  };

  const renderCell = (el: ElementData) => {
    const visible = matchesFilter(el);
    const style = STATUS_BADGE[el.natureStatus];
    return (
      <button
        key={el.num}
        type="button"
        onClick={() => handleCellTap(el)}
        title={`${el.name} (${el.sym}) · ${style.label} · ${el.naturalCompound}`}
        className={`flex min-h-[46px] flex-col items-center justify-center rounded border px-1 py-1 text-center transition-transform hover:z-10 hover:scale-110 ${
          style.border
        } ${style.bg} ${visible ? 'opacity-100' : 'opacity-20'}`}
      >
        <span className="font-mono text-[9px] leading-none text-slate-400">{el.num}</span>
        <span className={`mt-0.5 font-mono text-xs font-bold leading-none ${style.text}`}>
          {el.sym}
        </span>
        <span className="mt-0.5 max-w-full truncate text-[8px] leading-none text-slate-400">
          {el.name}
        </span>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3">
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b101b] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3">
          <div className="flex items-center gap-3">
            <Atom className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                118-Element IUPAC Periodic Table — Natural Occurrence Separation
              </h2>
              <p className="text-xs text-slate-400">
                Standalone native elements vs. elements found only combined in compounds or unextractable synthetic isotopes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
            aria-label="Close Periodic Table"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Controls & Separation Legend */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-800/80 bg-slate-900/60 px-5 py-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search element, symbol, atomic #, or mineral ore..."
              className="w-full rounded-md border border-slate-700 bg-[#07090e] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: 'All (118)' },
                { id: 'native', label: 'Native Standalone' },
                { id: 'combined_extractable', label: 'Combined (Extractable)' },
                { id: 'synthetic_unextractable', label: 'Non-Isolable / Synthetic' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setNatureFilter(f.id)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  natureFilter === f.id
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/50'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {dualMode && (
            <div className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#07090e] p-1 text-xs">
              <span className="px-1.5 text-slate-400">Add to:</span>
              <button
                type="button"
                onClick={() => setTarget('left')}
                className={`rounded px-2 py-0.5 ${
                  target !== 'right' ? 'bg-cyan-600 text-white' : 'text-slate-300'
                }`}
              >
                Left Beaker
              </button>
              <button
                type="button"
                onClick={() => setTarget('right')}
                className={`rounded px-2 py-0.5 ${
                  target === 'right' ? 'bg-cyan-600 text-white' : 'text-slate-300'
                }`}
              >
                Right Beaker
              </button>
            </div>
          )}
        </div>

        {/* Non-Standalone Notification Banner when tapping a combined/synthetic element */}
        {inspectedEl && (
          <div
            className={`border-b px-5 py-3.5 ${
              inspectedEl.natureStatus === 'combined_extractable'
                ? 'border-amber-500/40 bg-amber-950/30'
                : 'border-rose-500/40 bg-rose-950/30'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-sm font-bold ${
                      inspectedEl.natureStatus === 'combined_extractable'
                        ? 'text-amber-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {inspectedEl.name} ({inspectedEl.sym}, Z={inspectedEl.num}) — Does Not Exist Standalone in Nature
                  </span>
                </div>
                <p className="text-xs text-slate-200">
                  <strong>Natural Compound & Form:</strong> {inspectedEl.naturalCompound} —{' '}
                  {inspectedEl.naturalForm}.
                </p>
                {inspectedEl.natureStatus === 'combined_extractable' ? (
                  <p className="text-xs text-amber-200">
                    <strong>Extraction Possible:</strong> {inspectedEl.extractionMethod}
                  </p>
                ) : (
                  <p className="text-xs text-rose-200">
                    <strong>Cannot Be Extracted Standalone:</strong> {inspectedEl.nonExtractionReason}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onInspectBonds(inspectedEl.sym);
                  }}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
                >
                  <Atom className="h-3.5 w-3.5" />
                  <span>View 3D Bonding</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectElement(
                      inspectedEl,
                      dualMode ? (target === 'workbench' ? 'left' : target) : 'workbench',
                    );
                    setInspectedEl(null);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-md bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500"
                >
                  {inspectedEl.natureStatus === 'combined_extractable' ? (
                    <>
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>Extract & Add Pure {inspectedEl.sym}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Use {inspectedEl.sym} As-Is</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 18-Column Grid + f-block */}
        <div className="flex-1 overflow-auto p-4">
          <div className="min-w-[820px] space-y-3">
            <div className="grid grid-cols-18 gap-1">
              {mainGrid.map((el, idx) =>
                el ? renderCell(el) : <div key={`empty-${idx}`} className="min-h-[46px]" />,
              )}
            </div>

            <div className="space-y-1 pt-2">
              <div className="grid grid-cols-18 items-center gap-1">
                <div className="col-span-3 pr-2 text-right font-mono text-[10px] text-slate-400">
                  Lanthanides (58–71)
                </div>
                {lanthanides.map(renderCell)}
              </div>
              <div className="grid grid-cols-18 items-center gap-1">
                <div className="col-span-3 pr-2 text-right font-mono text-[10px] text-slate-400">
                  Actinides (90–103)
                </div>
                {actinides.map(renderCell)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
