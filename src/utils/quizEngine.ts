import type { LabState, QuizQuestion } from '../types/chemistry.ts';

const LOCAL_QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'q-prec-acc-1',
    topic: 'Precision & Accuracy',
    question:
      'Four replicate volume deliveries read 42.1 mL, 42.0 mL, 42.2 mL, and 42.1 mL when the true target is 50.0 mL. How are these measurements classified?',
    options: [
      'High precision, low accuracy (systematic error)',
      'High accuracy, low precision (random error)',
      'High accuracy, high precision',
      'Low accuracy, low precision',
    ],
    correctIndex: 0,
    explanation:
      'Replicates agree tightly within 0.2 mL (high precision), but their mean (~42.1 mL) is biased far from 50.0 mL (low accuracy).',
  },
  {
    id: 'q-hazard-acid',
    topic: 'Hazard Neutralization',
    question:
      'Which reagent safely neutralizes an accidental spill of strong hydrochloric acid (HCl) before water wash-down?',
    options: [
      'Sodium bicarbonate (NaHCO₃) powder until fizzing stops',
      'Concentrated sodium hydroxide (NaOH) pellets',
      'Metallic sodium (Na)',
      'Lead(II) nitrate solution',
    ],
    correctIndex: 0,
    explanation:
      'Weakly basic NaHCO₃ safely neutralizes strong acids to NaCl + H₂O + CO₂(g) without extreme heat spikes.',
  },
  {
    id: 'q-nat-elem-na',
    topic: 'Element Occurrence & Extraction',
    question:
      'Why is pure metallic sodium (Na) never found as a standalone solid in nature, and how is it extracted?',
    options: [
      'It is too reactive and occurs in Halite (NaCl); extracted by molten Downs electrolysis',
      'It only exists as a noble gas in the upper atmosphere',
      'It is mined directly as native sodium nuggets in quartz veins',
      'It cannot be extracted and has a 22-minute half-life',
    ],
    correctIndex: 0,
    explanation:
      'Alkali metals oxidize rapidly with air and water; sodium occurs ionically in NaCl and is isolated by molten electrolysis.',
  },
  {
    id: 'q-bond-co2',
    topic: '3D Molecular Bonding',
    question: 'What is the 3D geometry and bond angle of a carbon dioxide (CO₂) molecule?',
    options: [
      'Linear with a 180° O=C=O bond angle',
      'Bent with a 104.5° bond angle',
      'Trigonal planar with 120° angles',
      'Tetrahedral with 109.5° angles',
    ],
    correctIndex: 0,
    explanation:
      'Central sp-hybridized carbon has two double bonds and zero lone pairs, giving a linear 180° geometry.',
  },
  {
    id: 'q-stoich-precip',
    topic: 'Precipitation Reactions',
    question:
      'Mixing aqueous Pb(NO₃)₂ and KI produces which distinct solid precipitate?',
    options: [
      'Golden-yellow PbI₂(s)',
      'Sky-blue Cu(OH)₂(s)',
      'Chalk-white BaSO₄(s)',
      'No precipitate forms',
    ],
    correctIndex: 0,
    explanation:
      'Double displacement exchanges Pb²⁺ and I⁻ to precipitate crystalline yellow lead(II) iodide (PbI₂).',
  },
  {
    id: 'q-bond-nacl',
    topic: '3D Molecular Bonding',
    question:
      'Which bonding interaction holds Sodium Chloride (NaCl) together in its solid crystal lattice?',
    options: [
      'Ionic electrostatic attraction between Na⁺ cations and Cl⁻ anions',
      'Triple covalent electron sharing',
      'Hydrogen bonding between proton donors',
      'Van der Waals dispersion forces alone',
    ],
    correctIndex: 0,
    explanation:
      'Large electronegativity difference (ΔEN = 2.23) causes full electron transfer from Na to Cl, forming an ionic lattice.',
  },
  {
    id: 'q-unextractable',
    topic: 'Element Occurrence & Extraction',
    question:
      'Why cannot Francium (Fr) or Oganesson (Og) be extracted as stable standalone bench solids?',
    options: [
      'Their isotopes decay rapidly (minutes to milliseconds) and self-vaporize or exist only atom-by-atom',
      'They are locked inside insoluble diamond crystals',
      'They only dissolve in liquid helium',
      'They are noble metals resistant to acids',
    ],
    correctIndex: 0,
    explanation:
      'Short half-lives (22 min for ²²³Fr, 0.7 ms for ²⁹⁴Og) prevent isolation of macroscopic stable samples.',
  },
  {
    id: 'q-heavy-metal-waste',
    topic: 'Wash-Down Protocol',
    question:
      'How should soluble toxic Barium Chloride (BaCl₂) or Lead(II) Nitrate waste be treated instead of pouring down a sink?',
    options: [
      'Precipitate with excess Na₂SO₄ as insoluble BaSO₄/PbSO₄ and collect for hazardous waste disposal',
      'Boil the solution dry on an open bench',
      'Flush directly with hot tap water',
      'Add concentrated HCl to vaporize the metal',
    ],
    correctIndex: 0,
    explanation:
      'Sulfate ions immobilize toxic Ba²⁺ and Pb²⁺ as insoluble BaSO₄/PbSO₄ solids for safe hazardous recovery.',
  },
];

export function pickNextLocalQuiz(seenIds: string[]): QuizQuestion {
  const unseen = LOCAL_QUIZ_BANK.filter((q) => !seenIds.includes(q.id));
  const pool = unseen.length > 0 ? unseen : LOCAL_QUIZ_BANK;
  const idx = Math.floor(Math.random() * pool.length);
  const chosen = pool[idx];
  return {
    ...chosen,
    id: unseen.length > 0 ? chosen.id : `${chosen.id}-${Date.now()}`,
  };
}

export function generateLocalMentorReply(question: string, lab: LabState): string {
  const q = question.toLowerCase();
  if (q.includes('precision') || q.includes('accuracy') || q.includes('error')) {
    return 'Accuracy measures closeness to the true accepted value (% Error = |x̄ − μ|/μ × 100), whereas precision measures replicate repeatability (Standard Deviation s). Open the Precision & Accuracy tool in the top bar to plot trials on the target bullseye.';
  }
  if (q.includes('wash') || q.includes('neutral') || q.includes('spill') || q.includes('danger')) {
    return 'For strong acids (pH < 2.5), neutralize slowly with NaHCO₃ until fizzing stops before rinsing. For strong alkalis (pH > 11.5), neutralize with dilute citric or acetic acid to pH 7.0. Heavy metals like Pb²⁺ or Ba²⁺ must be precipitated with Na₂SO₄ rather than poured down the drain.';
  }
  if (q.includes('bond') || q.includes('3d') || q.includes('molecule') || q.includes('geometry')) {
    return `Click "3D Bonds" in the bottom dock or top bar to inspect the 3D bonding geometry of ${lab.lastProductFormula || 'your compound'} and each starting element—showing single, double, triple, ionic, or metallic bonds.`;
  }
  if (q.includes('extract') || q.includes('nature') || q.includes('periodic')) {
    return 'In the 118-Element Periodic Table, native standalone elements are highlighted in emerald, combined-only extractable elements (like Na in NaCl or Al in bauxite) in amber, and short-lived synthetic elements in rose.';
  }
  return `Workbench status: ${lab.contents.length ? lab.contents.join(' + ') : 'Empty'} (${lab.phase}, ${lab.temperature.toFixed(1)}°C, ${lab.volumeMl.toFixed(1)} mL, ${lab.massG.toFixed(2)} g, pH ${lab.pH.toFixed(2)}). Remember: reactions execute only when you click React / Remix.`;
}
