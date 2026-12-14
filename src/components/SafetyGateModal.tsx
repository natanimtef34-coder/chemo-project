import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

interface SafetyGateModalProps {
  open: boolean;
  onUnlock: () => void;
}

export const SafetyGateModal: React.FC<SafetyGateModalProps> = ({ open, onUnlock }) => {
  const [goggles, setGoggles] = useState(false);
  const [gloves, setGloves] = useState(false);
  const [coat, setCoat] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleEnter = () => {
    if (!goggles || !gloves || !coat) {
      setErrorMsg('Confirm all three PPE items (Goggles, Nitrile Gloves, Lab Coat) before entering.');
      return;
    }
    onUnlock();
  };

  const handleQuickDon = () => {
    setGoggles(true);
    setGloves(true);
    setCoat(true);
    setErrorMsg('');
    onUnlock();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07090e]/95 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-700/80 bg-[#0b101b] p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Mandatory Laboratory Safety Check
            </h2>
            <p className="text-xs text-slate-400">
              Professor Manuhe PPE Protocol
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-300">
          Before handling reagents, volumetric glassware, or thermal burners, confirm your personal protective equipment:
        </p>

        <div className="mt-4 space-y-2.5">
          {[
            {
              id: 'ppe-goggles',
              checked: goggles,
              set: setGoggles,
              label: 'ANSI Z87.1 Chemical Splash Goggles',
            },
            {
              id: 'ppe-gloves',
              checked: gloves,
              set: setGloves,
              label: 'Nitrile Chemical-Resistant Lab Gloves',
            },
            {
              id: 'ppe-coat',
              checked: coat,
              set: setCoat,
              label: 'Full-Length Flame-Retardant Lab Coat',
            },
          ].map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-200 transition-colors hover:border-cyan-500/50"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => {
                  item.set(e.target.checked);
                  setErrorMsg('');
                }}
                className="h-4 w-4 accent-cyan-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        {errorMsg && (
          <div className="mt-3 rounded-md border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleEnter}
            className="flex-1 rounded-lg bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
          >
            Enter Laboratory
          </button>
          <button
            type="button"
            onClick={handleQuickDon}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-cyan-300"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Quick Don PPE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
