import React, { useMemo, useState } from 'react';
import { FileDown, FileText, Plus, Trash2, X } from 'lucide-react';
import type { ReportEntry } from '../types/chemistry.ts';
import { buildReportMarkdown, exportMarkdownReportToPdf } from '../utils/exportReportPdf.ts';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  entries: ReportEntry[];
  precisionSummary?: string;
  onUpdateNote: (id: string, note: string) => void;
  onAddManualNote: (noteText: string) => void;
  onClearEntries: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  onClose,
  entries,
  precisionSummary,
  onUpdateNote,
  onAddManualNote,
  onClearEntries,
}) => {
  const [filter, setFilter] = useState<'all' | ReportEntry['category']>('all');
  const [showMarkdown, setShowMarkdown] = useState(false);
  const [newNote, setNewNote] = useState('');

  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.category === filter)),
    [entries, filter],
  );

  const markdownPreview = useMemo(
    () => buildReportMarkdown(filtered, precisionSummary),
    [filtered, precisionSummary],
  );

  if (!open) return null;

  const handleExportPdf = () => {
    exportMarkdownReportToPdf(
      markdownPreview,
      `chemistry-lab-report-${new Date().toISOString().slice(0, 10)}.pdf`,
    );
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddManualNote(newNote.trim());
    setNewNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b101b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">Laboratory Report</h2>
              <p className="text-xs text-slate-400">
                Structured experiment log compiled to Markdown and exported directly to PDF
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMarkdown((v) => !v)}
              className="whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300"
            >
              {showMarkdown ? 'Card View' : 'Markdown Source'}
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 p-1.5 text-slate-300 transition-colors hover:border-cyan-400 hover:text-cyan-300"
              aria-label="Close Report"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/60 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1">
            {(['all', 'reaction', 'dual', 'hazard', 'calibration', 'note'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  filter === cat
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/50'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {cat === 'all' ? `All (${entries.length})` : cat}
              </button>
            ))}
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClearEntries}
              className="flex items-center gap-1 whitespace-nowrap rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Report</span>
            </button>
          )}
        </div>

        {/* Add Custom Observation */}
        <form
          onSubmit={handleAddNote}
          className="flex items-center gap-2 border-b border-slate-800/80 px-5 py-2.5"
        >
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Record a manual laboratory observation or conclusion into the Report..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Note</span>
          </button>
        </form>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {showMarkdown ? (
            <pre className="whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#07090e] p-4 font-mono text-xs leading-relaxed text-slate-300">
              {markdownPreview}
            </pre>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No report entries yet. Execute a reaction, calibrate precision/accuracy, or add a note above.
            </div>
          ) : (
            <div className="space-y-3">
              {precisionSummary && (
                <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/20 p-3.5 text-xs text-cyan-200">
                  <div className="mb-1 font-semibold text-cyan-300">
                    Precision & Accuracy Calibration Summary
                  </div>
                  <div className="font-mono">{precisionSummary}</div>
                </div>
              )}

              {filtered.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/50 p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="font-semibold text-slate-100">{entry.title}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {entry.category.toUpperCase()} · {entry.timestamp}
                    </div>
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-cyan-300">{entry.equation}</div>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-400">
                    <span>Product: {entry.productFormula}</span>
                    <span>Phase: {entry.phase}</span>
                    <span>Temp: {entry.temperature.toFixed(1)} °C</span>
                    <span>Vol: {entry.volumeMl.toFixed(1)} mL</span>
                    <span>Mass: {entry.massG.toFixed(2)} g</span>
                    <span>pH: {entry.pH.toFixed(2)}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{entry.observation}</p>
                  <input
                    type="text"
                    value={entry.studentNote}
                    onChange={(e) => onUpdateNote(entry.id, e.target.value)}
                    placeholder="Add student reflection or error analysis note..."
                    className="mt-2.5 w-full rounded-md border border-slate-800 bg-[#07090e] px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
