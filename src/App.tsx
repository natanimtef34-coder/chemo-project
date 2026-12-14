import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Droplets, Info, X } from 'lucide-react';
import { BottomControlDock } from './components/BottomControlDock.tsx';
import { HeaderHUD } from './components/HeaderHUD.tsx';
import { Lab3DScene } from './components/Lab3DScene.tsx';
import { MolecularBonding3D } from './components/MolecularBonding3D.tsx';
import { PeriodicTableModal } from './components/PeriodicTableModal.tsx';
import { PrecisionAccuracyModal } from './components/PrecisionAccuracyModal.tsx';
import { ProfessorManuhePanel } from './components/ProfessorManuhePanel.tsx';
import { ReportModal } from './components/ReportModal.tsx';
import { SafetyGateModal } from './components/SafetyGateModal.tsx';
import { evaluateManualReaction } from './data/reactions.ts';
import { evaluateDangerProtocol, NEUTRAL_GAS_COLOR } from './data/reagents.ts';
import type {
  AmountUnit,
  DualVesselState,
  ElementData,
  HazardWashProtocol,
  LabState,
  ReagentSpec,
  ReportEntry,
} from './types/chemistry.ts';

const REPORT_STORAGE_KEY = 'chem_lab_report_v1';

const INITIAL_LAB_STATE: LabState = {
  contents: [],
  detailedContents: [],
  volumeMl: 0,
  massG: 0,
  temperature: 25,
  targetTemperature: 25,
  pH: 7.0,
  phase: 'Empty',
  colorHex: '#38bdf8',
  solidColorHex: '#cbd5e1',
  solidMorphology: null,
  hasPrecipitate: false,
  gasActive: false,
  gasColorHex: NEUTRAL_GAS_COLOR,
  gasDensity: 'light',
  gasIntensity: 0,
  burnerOn: false,
  lidOn: false,
  stirrerOn: false,
  reactionStatus: 'idle',
  lastEquation: 'Standby — Add reagents or elements, then click React',
  lastProductFormula: 'Empty',
  lastProductName: 'Empty Beaker',
  lastObservation: 'Enter exact mL or g amounts and click React when ready.',
  hazardAlert: null,
};

function makeEmptyDualVessel(label: string): DualVesselState {
  return {
    contents: [],
    detailedContents: [],
    volumeMl: 0,
    massG: 0,
    phase: 'Empty',
    colorHex: '#38bdf8',
    solidColorHex: '#cbd5e1',
    solidMorphology: null,
    hasPrecipitate: false,
    gasActive: false,
    gasColorHex: NEUTRAL_GAS_COLOR,
    gasDensity: 'light',
    gasIntensity: 0,
    temperature: 25,
    pH: 7.0,
    label,
    equation: 'Standby',
    productFormula: 'Empty',
    observation: `Add Compound to ${label}`,
    reactionStatus: 'idle',
    hazardAlert: null,
  };
}

interface ElementNotice {
  title: string;
  body: string;
  tone: 'amber' | 'rose';
}

export default function App() {
  const [safetyUnlocked, setSafetyUnlocked] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('autostart') === '1';
    }
    return false;
  });

  const [labState, setLabState] = useState<LabState>(INITIAL_LAB_STATE);
  const [dualMode, setDualMode] = useState(false);
  const [dualLeft, setDualLeft] = useState<DualVesselState>(() =>
    makeEmptyDualVessel('Left Beaker'),
  );
  const [dualMiddle, setDualMiddle] = useState<DualVesselState>(() =>
    makeEmptyDualVessel('Middle Reaction Vessel'),
  );
  const [dualRight, setDualRight] = useState<DualVesselState>(() =>
    makeEmptyDualVessel('Right Beaker'),
  );
  const [mixAnimationTick, setMixAnimationTick] = useState(0);

  // User-chosen working volume/mass
  const [workingAmount, setWorkingAmount] = useState<number>(25);
  const [workingUnit, setWorkingUnit] = useState<AmountUnit>('mL');

  // Modals & Drawers
  const [periodicOpen, setPeriodicOpen] = useState(false);
  const [bondsOpen, setBondsOpen] = useState(false);
  const [bondsPrimaryOverride, setBondsPrimaryOverride] = useState<string | null>(null);
  const [precisionOpen, setPrecisionOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [mentorOpen, setMentorOpen] = useState(false);

  // Immediate notifications
  const [activeHazard, setActiveHazard] = useState<HazardWashProtocol | null>(null);
  const [elementNotice, setElementNotice] = useState<ElementNotice | null>(null);

  // Report (formerly Journal) persisted in localStorage
  const [reportEntries, setReportEntries] = useState<ReportEntry[]>(() => {
    try {
      const saved = localStorage.getItem(REPORT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ReportEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [precisionSummary, setPrecisionSummary] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(reportEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [reportEntries]);

  const [messages, setMessages] = useState<
    Array<{ id: string; sender: 'prof' | 'user'; text: string }>
  >([
    {
      id: 'welcome-1',
      sender: 'prof',
      text: 'Welcome to the 3D Virtual Chemistry Laboratory. Set your exact mL or g dose, raise temperature to any target level, inspect 3D molecular bondings, and click React or Remix when ready.',
    },
  ]);

  const appendProfMessage = (sender: 'prof' | 'user', text: string) => {
    setMessages((prev) => [...prev, { id: `m-${Date.now()}-${Math.random()}`, sender, text }]);
  };

  const appendReportEntry = (entry: Omit<ReportEntry, 'id' | 'timestamp'>) => {
    const newEntry: ReportEntry = {
      ...entry,
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setReportEntries((prev) => [newEntry, ...prev]);
  };

  // Add raw item WITHOUT auto-reacting
  const addItemToVessel = (
    item: {
      symbol: string;
      name: string;
      phase: 'Solid' | 'Liquid' | 'Gas';
      amount: number;
      unit: AmountUnit;
      colorHex: string;
      solidMorphology?: LabState['solidMorphology'];
      pH?: number;
    },
    target: 'workbench' | 'left' | 'right',
  ) => {
    const addVol = item.unit === 'mL' ? item.amount : 0;
    const addMass = item.unit === 'g' ? item.amount : 0;

    if (target === 'workbench') {
      setLabState((prev) => {
        const nextContents = [...prev.contents, item.symbol];
        const nextDetailed = [
          ...prev.detailedContents,
          {
            symbol: item.symbol,
            name: item.name,
            phase: item.phase,
            amount: item.amount,
            unit: item.unit,
            colorHex: item.colorHex,
          },
        ];
        const nextVol = prev.volumeMl + addVol;
        const nextMass = prev.massG + addMass;
        const hasLiquid = nextVol > 0 || item.phase === 'Liquid';
        const hasSolid = nextMass > 0 || item.phase === 'Solid';
        const hasGas = item.phase === 'Gas' || prev.gasActive;

        const nextPhase: LabState['phase'] =
          hasLiquid && (hasSolid || hasGas)
            ? 'Mixed'
            : hasLiquid
              ? 'Liquid'
              : hasGas
                ? 'Gas'
                : 'Solid';

        return {
          ...prev,
          contents: nextContents,
          detailedContents: nextDetailed,
          volumeMl: nextVol,
          massG: nextMass,
          phase: nextPhase,
          colorHex: item.phase === 'Liquid' ? item.colorHex : prev.colorHex,
          solidColorHex: item.phase === 'Solid' ? item.colorHex : prev.solidColorHex,
          solidMorphology:
            item.phase === 'Solid'
              ? item.solidMorphology || 'powder'
              : prev.solidMorphology,
          hasPrecipitate: prev.hasPrecipitate || (hasLiquid && item.phase === 'Solid'),
          gasActive: hasGas,
          gasColorHex: NEUTRAL_GAS_COLOR,
          gasIntensity: hasGas ? Math.max(0.55, prev.gasIntensity) : 0,
          pH: item.pH !== undefined && prev.contents.length === 0 ? item.pH : prev.pH,
          reactionStatus: 'pending',
          lastEquation: `${nextContents.join(' + ')} (Unreacted — Click React)`,
          lastProductFormula: item.symbol,
          lastProductName: `${item.name} (${item.amount} ${item.unit})`,
          lastObservation: `Added ${item.amount} ${item.unit} of ${item.name}. Reaction will run when you click React.`,
        };
      });
    } else {
      const setter = target === 'left' ? setDualLeft : setDualRight;
      setter((prev) => {
        const nextContents = [...prev.contents, item.symbol];
        const nextVol = prev.volumeMl + addVol;
        const nextMass = prev.massG + addMass;
        const hasLiquid = nextVol > 0 || item.phase === 'Liquid';
        const hasSolid = nextMass > 0 || item.phase === 'Solid';
        const hasGas = item.phase === 'Gas' || prev.gasActive;
        const nextPhase: DualVesselState['phase'] =
          hasLiquid && (hasSolid || hasGas)
            ? 'Mixed'
            : hasLiquid
              ? 'Liquid'
              : hasGas
                ? 'Gas'
                : 'Solid';
        return {
          ...prev,
          contents: nextContents,
          detailedContents: [
            ...prev.detailedContents,
            {
              symbol: item.symbol,
              name: item.name,
              phase: item.phase,
              amount: item.amount,
              unit: item.unit,
              colorHex: item.colorHex,
            },
          ],
          volumeMl: nextVol,
          massG: nextMass,
          phase: nextPhase,
          colorHex: item.phase === 'Liquid' ? item.colorHex : prev.colorHex,
          solidColorHex: item.phase === 'Solid' ? item.colorHex : prev.solidColorHex,
          solidMorphology:
            item.phase === 'Solid' ? item.solidMorphology || 'powder' : prev.solidMorphology,
          hasPrecipitate: prev.hasPrecipitate || (hasLiquid && item.phase === 'Solid'),
          gasActive: hasGas,
          gasColorHex: NEUTRAL_GAS_COLOR,
          gasIntensity: hasGas ? 0.6 : 0,
          pH: item.pH !== undefined && prev.contents.length === 0 ? item.pH : prev.pH,
          productFormula: item.symbol,
          equation: `${nextContents.join(' + ')}`,
          observation: `Added ${item.amount} ${item.unit} of ${item.name} to ${prev.label}.`,
          reactionStatus: 'pending',
        };
      });
    }
  };

  const handleAddWater = () => {
    const amt = Math.max(0.1, workingAmount);
    addItemToVessel(
      {
        symbol: 'H2O',
        name: 'Distilled Water',
        phase: 'Liquid',
        amount: amt,
        unit: 'mL',
        colorHex: '#38bdf8',
        pH: 7.0,
      },
      'workbench',
    );
  };

  const handleAddReagent = (reagent: ReagentSpec, target: 'workbench' | 'left' | 'right') => {
    const amt = Math.max(0.1, workingAmount);
    addItemToVessel(
      {
        symbol: reagent.symbol,
        name: reagent.name,
        phase: reagent.phase,
        amount: amt,
        unit: workingUnit,
        colorHex: reagent.colorHex,
        solidMorphology: reagent.solidMorphology,
        pH: reagent.pH,
      },
      target,
    );
  };

  const handleSelectPeriodicElement = (
    el: ElementData,
    target: 'workbench' | 'left' | 'right',
  ) => {
    const unitToUse: AmountUnit = el.defaultPhase === 'Solid' ? 'g' : workingUnit;
    const amt = Math.max(0.1, workingAmount);
    setWorkingUnit(unitToUse);

    if (el.natureStatus === 'combined_extractable') {
      setElementNotice({
        tone: 'amber',
        title: `${el.name} (${el.sym}) Extracted from ${el.naturalCompound}`,
        body: `Found in nature as ${el.naturalForm}. Extracted via: ${el.extractionMethod}`,
      });
    } else if (el.natureStatus === 'synthetic_unextractable') {
      setElementNotice({
        tone: 'rose',
        title: `${el.name} (${el.sym}) Used As-Is (Non-Isolable in Nature)`,
        body: `${el.nonExtractionReason}`,
      });
    } else {
      setElementNotice(null);
    }

    addItemToVessel(
      {
        symbol: el.sym,
        name: el.name,
        phase: el.defaultPhase,
        amount: amt,
        unit: unitToUse,
        colorHex: el.colorHex,
        solidMorphology:
          el.category === 'alkali' ||
          el.category === 'transition' ||
          el.category === 'metal' ||
          el.category === 'alkaline'
            ? 'metallic'
            : 'powder',
      },
      target,
    );
  };

  // Manual Reaction Trigger ONLY
  const handleManualReact = () => {
    if (labState.contents.length === 0) {
      appendProfMessage(
        'prof',
        'Add at least one reagent or element first, then click React to run the reaction.',
      );
      return;
    }

    const res = evaluateManualReaction(labState.contents, labState.temperature);
    const nextTemp = Math.min(1500, Math.max(-20, labState.temperature + res.deltaTemp));

    setLabState((prev) => ({
      ...prev,
      contents: res.resultingContents,
      phase: res.phase,
      colorHex: res.colorHex,
      solidColorHex: res.solidColorHex ?? prev.solidColorHex,
      solidMorphology: res.solidMorphology !== undefined ? res.solidMorphology : prev.solidMorphology,
      hasPrecipitate: res.hasPrecipitate,
      gasActive: res.gasActive,
      gasColorHex: res.gasColorHex || NEUTRAL_GAS_COLOR,
      gasDensity: res.gasDensity || 'light',
      gasIntensity: res.gasIntensity ?? (res.gasActive ? 0.75 : 0),
      temperature: nextTemp,
      targetTemperature: nextTemp,
      pH: res.pH,
      reactionStatus: 'final',
      lastEquation: res.equation,
      lastProductFormula: res.productFormula,
      lastProductName: res.productName,
      lastObservation: res.observation,
      hazardAlert: res.hazardAlert,
    }));

    setActiveHazard(res.hazardAlert);

    appendReportEntry({
      title: res.reactionType,
      category: res.hazardAlert ? 'hazard' : 'reaction',
      equation: res.equation,
      reactants: labState.contents,
      productFormula: res.productFormula,
      phase: res.phase,
      temperature: nextTemp,
      volumeMl: labState.volumeMl,
      massG: labState.massG,
      pH: res.pH,
      observation: res.observation,
      studentNote: res.hazardAlert
        ? `Safety Wash-Down: ${res.hazardAlert.washDownProtocol}`
        : '',
    });

    appendProfMessage('prof', `${res.equation} — ${res.observation}`);
  };

  // 3-Beaker Dual Reaction Manual Mix / Remix Trigger
  const handleMixDual = () => {
    const combinedContents = [
      ...dualLeft.contents,
      ...dualMiddle.contents,
      ...dualRight.contents,
    ];
    if (dualLeft.contents.length === 0 && dualRight.contents.length === 0 && dualMiddle.contents.length === 0) {
      appendProfMessage(
        'prof',
        'Load Compound 1 into the Left Beaker and Compound 2 into the Right Beaker, then click Mix into Middle Beaker.',
      );
      return;
    }

    setMixAnimationTick((t) => t + 1);

    const totalVol = dualLeft.volumeMl + dualMiddle.volumeMl + dualRight.volumeMl;
    const totalMass = dualLeft.massG + dualMiddle.massG + dualRight.massG;
    const res = evaluateManualReaction(combinedContents, labState.temperature);
    const nextTemp = Math.min(1500, Math.max(-20, labState.temperature + res.deltaTemp));

    setDualMiddle({
      contents: res.resultingContents,
      detailedContents: [],
      volumeMl: totalVol > 0 ? totalVol : res.phase === 'Liquid' || res.phase === 'Mixed' ? 25 : 0,
      massG: totalMass,
      phase: res.phase,
      colorHex: res.colorHex,
      solidColorHex: res.solidColorHex ?? '#cbd5e1',
      solidMorphology: res.solidMorphology ?? 'precipitate',
      hasPrecipitate: res.hasPrecipitate,
      gasActive: res.gasActive,
      gasColorHex: res.gasColorHex || NEUTRAL_GAS_COLOR,
      gasDensity: res.gasDensity || 'light',
      gasIntensity: res.gasIntensity ?? (res.gasActive ? 0.75 : 0),
      temperature: nextTemp,
      pH: res.pH,
      label: 'Middle Reaction Vessel',
      equation: res.equation,
      productFormula: res.productFormula,
      observation: res.observation,
      reactionStatus: 'final',
      hazardAlert: res.hazardAlert,
    });

    // Clear outer beakers after pouring into Middle Beaker
    setDualLeft(makeEmptyDualVessel('Left Beaker'));
    setDualRight(makeEmptyDualVessel('Right Beaker'));

    setLabState((prev) => ({
      ...prev,
      temperature: nextTemp,
      targetTemperature: nextTemp,
      volumeMl: totalVol,
      massG: totalMass,
      pH: res.pH,
      phase: res.phase,
      reactionStatus: 'final',
      lastEquation: res.equation,
      lastProductFormula: res.productFormula,
      lastProductName: res.productName,
      lastObservation: res.observation,
      hazardAlert: res.hazardAlert,
    }));

    setActiveHazard(res.hazardAlert);

    appendReportEntry({
      title: `Dual Synthesis — ${res.reactionType}`,
      category: 'dual',
      equation: res.equation,
      reactants: combinedContents,
      productFormula: res.productFormula,
      phase: res.phase,
      temperature: nextTemp,
      volumeMl: totalVol,
      massG: totalMass,
      pH: res.pH,
      observation: res.observation,
      studentNote: res.hazardAlert
        ? `Safety Wash-Down: ${res.hazardAlert.washDownProtocol}`
        : '',
    });

    appendProfMessage('prof', `3-Beaker Synthesis: ${res.equation}. ${res.observation}`);
  };

  // Temperature adjustment (updates thermal state cleanly; users still trigger React/Remix manually for chemical synthesis)
  const handleSetTemperature = (temp: number) => {
    const clamped = Math.max(-20, Math.min(1500, temp));
    setLabState((prev) => {
      let nextPhase = prev.phase;
      let nextGas = prev.gasActive;
      let nextMorph = prev.solidMorphology;
      // Physical state transitions for pure water at 0°C / 100°C
      if (prev.contents.length === 1 && prev.contents[0] === 'H2O') {
        if (clamped >= 100) {
          nextPhase = 'Gas';
          nextGas = true;
        } else if (clamped <= 0) {
          nextPhase = 'Solid';
          nextGas = false;
          nextMorph = 'ice';
        } else {
          nextPhase = 'Liquid';
          nextGas = false;
          nextMorph = null;
        }
      }
      return {
        ...prev,
        temperature: clamped,
        targetTemperature: clamped,
        burnerOn: clamped >= 45 ? true : prev.burnerOn && clamped > 25,
        phase: nextPhase,
        gasActive: nextGas,
        solidMorphology: nextMorph,
      };
    });
    if (dualMode) {
      setDualMiddle((prev) => ({ ...prev, temperature: clamped }));
    }
  };

  const handleToggleBurner = () => {
    setLabState((prev) => {
      const nextOn = !prev.burnerOn;
      const nextTemp = nextOn ? Math.max(prev.temperature, 120) : 25;
      return {
        ...prev,
        burnerOn: nextOn,
        temperature: nextTemp,
        targetTemperature: nextTemp,
      };
    });
  };

  const handleApplyNeutralization = () => {
    if (!activeHazard) return;
    const protocol = activeHazard;
    if (dualMode) {
      setDualMiddle((prev) => ({
        ...prev,
        contents: ['NaCl', 'H2O'],
        phase: 'Liquid',
        colorHex: '#bae6fd',
        hasPrecipitate: false,
        gasActive: false,
        pH: 7.0,
        equation: `${protocol.compound} + ${protocol.neutralizingAgent} → Neutralized (pH 7.0)`,
        productFormula: 'NaCl',
        observation: protocol.neutralizedResult,
        hazardAlert: null,
      }));
    } else {
      setLabState((prev) => ({
        ...prev,
        contents: ['NaCl', 'H2O'],
        phase: 'Liquid',
        colorHex: '#bae6fd',
        hasPrecipitate: false,
        gasActive: false,
        lidOn: false,
        pH: 7.0,
        reactionStatus: 'final',
        lastEquation: `${protocol.compound} + ${protocol.neutralizingAgent} → Neutralized (pH 7.0)`,
        lastProductFormula: 'NaCl',
        lastProductName: protocol.neutralizedResult,
        lastObservation: `Wash-down completed: ${protocol.washDownProtocol}`,
        hazardAlert: null,
      }));
    }
    appendReportEntry({
      title: `Hazard Neutralization — ${protocol.compound}`,
      category: 'hazard',
      equation: `${protocol.compound} + ${protocol.neutralizingAgent} → Safe pH 7.0`,
      reactants: [protocol.compound],
      productFormula: 'Neutralized Waste',
      phase: 'Liquid',
      temperature: labState.temperature,
      volumeMl: labState.volumeMl,
      massG: labState.massG,
      pH: 7.0,
      observation: protocol.washDownProtocol,
      studentNote: protocol.neutralizedResult,
    });
    appendProfMessage('prof', `Safety wash-down complete for ${protocol.compound}: ${protocol.neutralizedResult}.`);
    setActiveHazard(null);
  };

  const handleReset = () => {
    setLabState(INITIAL_LAB_STATE);
    setDualLeft(makeEmptyDualVessel('Left Beaker'));
    setDualMiddle(makeEmptyDualVessel('Middle Reaction Vessel'));
    setDualRight(makeEmptyDualVessel('Right Beaker'));
    setActiveHazard(null);
    setElementNotice(null);
  };

  // Evaluate danger dynamically if user already holds a hazardous pure reagent
  useEffect(() => {
    if (labState.reactionStatus === 'pending' && labState.contents.length > 0) {
      const latest = labState.contents[labState.contents.length - 1];
      const check = evaluateDangerProtocol(latest, labState.phase, labState.pH, labState.contents);
      if (check) setActiveHazard(check);
    }
  }, [labState.contents, labState.phase, labState.pH, labState.reactionStatus]);

  const bondViewerTarget = useMemo(() => {
    if (bondsPrimaryOverride) {
      return {
        primary: bondsPrimaryOverride,
        related: labState.contents,
      };
    }
    if (dualMode) {
      return {
        primary:
          dualMiddle.productFormula !== 'Empty'
            ? dualMiddle.productFormula
            : dualLeft.productFormula !== 'Empty'
              ? dualLeft.productFormula
              : 'H2O',
        related: [...dualLeft.contents, ...dualMiddle.contents, ...dualRight.contents],
      };
    }
    return {
      primary:
        labState.lastProductFormula !== 'Empty' ? labState.lastProductFormula : 'H2O',
      related: labState.contents,
    };
  }, [bondsPrimaryOverride, dualMode, dualLeft, dualMiddle, dualRight, labState]);

  const activeTemp = dualMode ? dualMiddle.temperature : labState.temperature;
  const activeVol = dualMode
    ? dualMiddle.volumeMl + dualLeft.volumeMl + dualRight.volumeMl
    : labState.volumeMl;
  const activeMass = dualMode
    ? dualMiddle.massG + dualLeft.massG + dualRight.massG
    : labState.massG;
  const activePh = dualMode ? dualMiddle.pH : labState.pH;
  const activePhase = dualMode ? dualMiddle.phase : labState.phase;
  const activeStatus = dualMode ? dualMiddle.reactionStatus : labState.reactionStatus;
  const activeProductLabel = dualMode ? dualMiddle.productFormula : labState.lastProductFormula;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#07090e] select-none">
      {/* 3D WebGL Workbench */}
      <Lab3DScene
        labState={labState}
        dualMode={dualMode}
        dualLeft={dualLeft}
        dualMiddle={dualMiddle}
        dualRight={dualRight}
        mixAnimationTick={mixAnimationTick}
      />

      {/* Top Navigation & Telemetry */}
      <HeaderHUD
        dualMode={dualMode}
        onToggleDualMode={() => {
          setDualMode((v) => !v);
          setActiveHazard(null);
        }}
        onOpenPeriodic={() => setPeriodicOpen(true)}
        onOpenBonds3D={() => {
          setBondsPrimaryOverride(null);
          setBondsOpen(true);
        }}
        onOpenPrecision={() => setPrecisionOpen(true)}
        onOpenReport={() => setReportOpen(true)}
        reportCount={reportEntries.length}
        mentorOpen={mentorOpen}
        onToggleMentor={() => setMentorOpen((v) => !v)}
        temperature={activeTemp}
        volumeMl={activeVol}
        massG={activeMass}
        pH={activePh}
        phase={activePhase}
        reactionStatus={activeStatus}
        productLabel={activeProductLabel}
      />

      {/* Immediate Notifications Stack (Dangerous Wash-Down & Element Occurrence) */}
      <div className="pointer-events-none fixed inset-x-0 top-14 z-30 flex flex-col items-center gap-2 px-4">
        {activeHazard && (
          <div className="pointer-events-auto w-full max-w-2xl rounded-xl border border-rose-500/60 bg-[#1a0b10]/95 p-3.5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-rose-200">
                    {activeHazard.hazardLevel} Hazard Detected: {activeHazard.compound} ({activeHazard.hazardType})
                  </div>
                  <p className="text-rose-100/90">{activeHazard.summary}</p>
                  <p className="text-amber-200">
                    <strong>Wash-Down / Neutralization Protocol:</strong> {activeHazard.washDownProtocol}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveHazard(null)}
                className="rounded p-1 text-rose-300 hover:bg-rose-900/50"
                aria-label="Dismiss hazard alert"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2.5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleApplyNeutralization}
                className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Droplets className="h-3.5 w-3.5" />
                <span>Neutralize & Wash Down ({activeHazard.neutralizingAgent.split(' ')[0]})</span>
              </button>
            </div>
          </div>
        )}

        {elementNotice && (
          <div
            className={`pointer-events-auto w-full max-w-2xl rounded-xl border p-3 shadow-xl ${
              elementNotice.tone === 'amber'
                ? 'border-amber-500/50 bg-[#181207]/95'
                : 'border-rose-500/50 bg-[#1a0b10]/95'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs">
                <Info
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    elementNotice.tone === 'amber' ? 'text-amber-300' : 'text-rose-300'
                  }`}
                />
                <div>
                  <div
                    className={`font-semibold ${
                      elementNotice.tone === 'amber' ? 'text-amber-200' : 'text-rose-200'
                    }`}
                  >
                    {elementNotice.title}
                  </div>
                  <p className="mt-0.5 text-slate-200">{elementNotice.body}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setElementNotice(null)}
                className="rounded p-1 text-slate-400 hover:text-slate-200"
                aria-label="Dismiss element notice"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock */}
      <BottomControlDock
        labState={labState}
        dualMode={dualMode}
        dualLeft={dualLeft}
        dualMiddle={dualMiddle}
        dualRight={dualRight}
        workingAmount={workingAmount}
        workingUnit={workingUnit}
        onChangeAmount={setWorkingAmount}
        onChangeUnit={setWorkingUnit}
        onAddWater={handleAddWater}
        onAddReagent={handleAddReagent}
        onReact={handleManualReact}
        onMixDual={handleMixDual}
        onSetTemperature={handleSetTemperature}
        onToggleBurner={handleToggleBurner}
        onToggleLid={() => setLabState((p) => ({ ...p, lidOn: !p.lidOn }))}
        onToggleStirrer={() => setLabState((p) => ({ ...p, stirrerOn: !p.stirrerOn }))}
        onReset={handleReset}
        onOpenBonds3D={() => {
          setBondsPrimaryOverride(null);
          setBondsOpen(true);
        }}
      />

      {/* Professor Manuhe AI Mentor & Quiz Drawer */}
      <ProfessorManuhePanel
        open={mentorOpen}
        onClose={() => setMentorOpen(false)}
        labState={labState}
        messages={messages}
        onAppendMessage={appendProfMessage}
      />

      {/* Modals */}
      <PeriodicTableModal
        open={periodicOpen}
        onClose={() => setPeriodicOpen(false)}
        dualMode={dualMode}
        onSelectElement={handleSelectPeriodicElement}
        onInspectBonds={(sym) => {
          setBondsPrimaryOverride(sym);
          setBondsOpen(true);
        }}
      />

      <MolecularBonding3D
        open={bondsOpen}
        onClose={() => setBondsOpen(false)}
        primaryFormula={bondViewerTarget.primary}
        relatedItems={bondViewerTarget.related}
      />

      <PrecisionAccuracyModal
        open={precisionOpen}
        onClose={() => setPrecisionOpen(false)}
        currentVolumeMl={activeVol}
        currentMassG={activeMass}
        currentTemp={activeTemp}
        onSaveToReport={(summary) => {
          setPrecisionSummary(summary);
          appendReportEntry({
            title: 'Precision & Accuracy Calibration',
            category: 'calibration',
            equation: 'Statistical Error Analysis',
            reactants: [],
            productFormula: 'Calibration Dataset',
            phase: activePhase,
            temperature: activeTemp,
            volumeMl: activeVol,
            massG: activeMass,
            pH: activePh,
            observation: summary,
            studentNote: '',
          });
          setPrecisionOpen(false);
          setReportOpen(true);
        }}
      />

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        entries={reportEntries}
        precisionSummary={precisionSummary}
        onUpdateNote={(id, note) =>
          setReportEntries((prev) =>
            prev.map((item) => (item.id === id ? { ...item, studentNote: note } : item)),
          )
        }
        onAddManualNote={(noteText) =>
          appendReportEntry({
            title: 'Student Observation Note',
            category: 'note',
            equation: labState.lastEquation,
            reactants: labState.contents,
            productFormula: labState.lastProductFormula,
            phase: activePhase,
            temperature: activeTemp,
            volumeMl: activeVol,
            massG: activeMass,
            pH: activePh,
            observation: noteText,
            studentNote: '',
          })
        }
        onClearEntries={() => {
          setReportEntries([]);
          setPrecisionSummary('');
        }}
      />

      <SafetyGateModal open={!safetyUnlocked} onUnlock={() => setSafetyUnlocked(true)} />
    </div>
  );
}
