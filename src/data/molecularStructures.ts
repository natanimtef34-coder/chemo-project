import type { AtomNode3D, BondEdge3D, MolecularStructure3D } from '../types/chemistry.ts';
import { getElementBySymbol } from './elements118.ts';

export const ATOM_VISUALS: Record<string, { color: string; radius: number }> = {
  H: { color: '#f8fafc', radius: 0.32 },
  He: { color: '#bae6fd', radius: 0.38 },
  Li: { color: '#c084fc', radius: 0.52 },
  Be: { color: '#86efac', radius: 0.48 },
  B: { color: '#fda4af', radius: 0.45 },
  C: { color: '#334155', radius: 0.48 },
  N: { color: '#3b82f6', radius: 0.46 },
  O: { color: '#ef4444', radius: 0.46 },
  F: { color: '#84cc16', radius: 0.42 },
  Ne: { color: '#93c5fd', radius: 0.46 },
  Na: { color: '#a855f7', radius: 0.58 },
  Mg: { color: '#4ade80', radius: 0.56 },
  Al: { color: '#94a3b8', radius: 0.54 },
  Si: { color: '#d97706', radius: 0.52 },
  P: { color: '#f97316', radius: 0.52 },
  S: { color: '#eab308', radius: 0.54 },
  Cl: { color: '#22c55e', radius: 0.52 },
  Ar: { color: '#7dd3fc', radius: 0.52 },
  K: { color: '#9333ea', radius: 0.64 },
  Ca: { color: '#10b981', radius: 0.62 },
  Fe: { color: '#b45309', radius: 0.58 },
  Cu: { color: '#d97706', radius: 0.58 },
  Zn: { color: '#64748b', radius: 0.56 },
  Br: { color: '#9a3412', radius: 0.56 },
  Ag: { color: '#e2e8f0', radius: 0.6 },
  I: { color: '#7e22ce', radius: 0.6 },
  Ba: { color: '#2dd4bf', radius: 0.66 },
  Pb: { color: '#475569', radius: 0.66 },
  Au: { color: '#facc15', radius: 0.62 },
};

export function getAtomVisual(symbol: string): { color: string; radius: number } {
  const clean = symbol.replace(/[^A-Za-z]/g, '');
  if (ATOM_VISUALS[clean]) return ATOM_VISUALS[clean];
  const el = getElementBySymbol(clean);
  return {
    color: el?.colorHex && el.colorHex !== '#dce3ec' ? el.colorHex : '#38bdf8',
    radius: el && el.period >= 5 ? 0.6 : 0.52,
  };
}

const PRESET_STRUCTURES: Record<string, MolecularStructure3D> = {
  H2O: {
    formula: 'H₂O',
    name: 'Water',
    geometry: 'Bent (V-shaped)',
    bondTypeSummary: 'Polar Covalent (O–H single bonds, 2 lone pairs on O)',
    bondAngle: '104.5°',
    hybridization: 'sp³',
    polarity: 'Polar (1.85 D)',
    description: 'Two lone pairs on sp³ oxygen compress the H–O–H bond angle from 109.5° to 104.5°.',
    atoms: [
      { id: 'O1', element: 'O', position: [0, 0.25, 0], formalCharge: 'δ⁻' },
      { id: 'H1', element: 'H', position: [-0.95, -0.45, 0], formalCharge: 'δ⁺' },
      { id: 'H2', element: 'H', position: [0.95, -0.45, 0], formalCharge: 'δ⁺' },
    ],
    bonds: [
      { from: 'O1', to: 'H1', order: 1, bondType: 'polar-covalent' },
      { from: 'O1', to: 'H2', order: 1, bondType: 'polar-covalent' },
    ],
  },
  CO2: {
    formula: 'CO₂',
    name: 'Carbon Dioxide',
    geometry: 'Linear',
    bondTypeSummary: 'Double Covalent (O=C=O)',
    bondAngle: '180.0°',
    hybridization: 'sp',
    polarity: 'Nonpolar (Symmetric dipoles cancel)',
    description: 'Central sp-hybridized carbon shares two σ + two π double bonds symmetrically with oxygen.',
    atoms: [
      { id: 'C1', element: 'C', position: [0, 0, 0] },
      { id: 'O1', element: 'O', position: [-1.45, 0, 0] },
      { id: 'O2', element: 'O', position: [1.45, 0, 0] },
    ],
    bonds: [
      { from: 'C1', to: 'O1', order: 2, bondType: 'polar-covalent' },
      { from: 'C1', to: 'O2', order: 2, bondType: 'polar-covalent' },
    ],
  },
  HCl: {
    formula: 'HCl',
    name: 'Hydrogen Chloride',
    geometry: 'Linear Diatomic',
    bondTypeSummary: 'Polar Covalent (dissociates to H⁺ + Cl⁻ in water)',
    bondAngle: '180°',
    hybridization: 'p–s σ overlap',
    polarity: 'Polar (1.08 D)',
    description: 'Strong electronegativity difference (ΔEN = 0.96) polarizes the H–Cl σ bond.',
    atoms: [
      { id: 'H1', element: 'H', position: [-0.8, 0, 0], formalCharge: 'δ⁺' },
      { id: 'Cl1', element: 'Cl', position: [0.8, 0, 0], formalCharge: 'δ⁻' },
    ],
    bonds: [{ from: 'H1', to: 'Cl1', order: 1, bondType: 'polar-covalent' }],
  },
  NaCl: {
    formula: 'NaCl',
    name: 'Sodium Chloride',
    geometry: 'Rock-Salt Cubic Ion Pair / Lattice Cell',
    bondTypeSummary: 'Ionic Electrostatic Attraction (Na⁺ Cl⁻)',
    bondAngle: '90° (FCC Octahedral)',
    hybridization: 'Ionic Lattice',
    polarity: 'Ionic',
    description: 'Complete electron transfer from Na (3s¹) to Cl (3p⁵) forms alternating Na⁺ and Cl⁻ ions.',
    atoms: [
      { id: 'Na1', element: 'Na', position: [-0.9, -0.9, 0], formalCharge: '+' },
      { id: 'Cl1', element: 'Cl', position: [0.9, -0.9, 0], formalCharge: '−' },
      { id: 'Cl2', element: 'Cl', position: [-0.9, 0.9, 0], formalCharge: '−' },
      { id: 'Na2', element: 'Na', position: [0.9, 0.9, 0], formalCharge: '+' },
    ],
    bonds: [
      { from: 'Na1', to: 'Cl1', order: 1, bondType: 'ionic' },
      { from: 'Na1', to: 'Cl2', order: 1, bondType: 'ionic' },
      { from: 'Na2', to: 'Cl1', order: 1, bondType: 'ionic' },
      { from: 'Na2', to: 'Cl2', order: 1, bondType: 'ionic' },
    ],
  },
  NaOH: {
    formula: 'NaOH',
    name: 'Sodium Hydroxide',
    geometry: 'Ionic Cation + Linear Hydroxide Anion',
    bondTypeSummary: 'Ionic (Na⁺ ··· OH⁻) + Covalent (O–H)',
    bondAngle: '180°',
    hybridization: 'sp³ (O)',
    polarity: 'Ionic / Strong Base',
    description: 'Combines an ionic Na⁺···O⁻ interaction with a strong internal covalent O–H bond.',
    atoms: [
      { id: 'Na1', element: 'Na', position: [-1.5, 0, 0], formalCharge: '+' },
      { id: 'O1', element: 'O', position: [0.3, 0, 0], formalCharge: '−' },
      { id: 'H1', element: 'H', position: [1.4, 0, 0] },
    ],
    bonds: [
      { from: 'Na1', to: 'O1', order: 1, bondType: 'ionic' },
      { from: 'O1', to: 'H1', order: 1, bondType: 'polar-covalent' },
    ],
  },
  NH3: {
    formula: 'NH₃',
    name: 'Ammonia',
    geometry: 'Trigonal Pyramidal',
    bondTypeSummary: 'Polar Covalent (3 N–H bonds, 1 lone pair)',
    bondAngle: '107.0°',
    hybridization: 'sp³',
    polarity: 'Polar (1.47 D)',
    description: 'Nitrogen’s lone pair pushes the three N–H bonds downward into a trigonal pyramid.',
    atoms: [
      { id: 'N1', element: 'N', position: [0, 0.45, 0], formalCharge: 'δ⁻' },
      { id: 'H1', element: 'H', position: [1.0, -0.35, 0] },
      { id: 'H2', element: 'H', position: [-0.5, -0.35, 0.87] },
      { id: 'H3', element: 'H', position: [-0.5, -0.35, -0.87] },
    ],
    bonds: [
      { from: 'N1', to: 'H1', order: 1, bondType: 'polar-covalent' },
      { from: 'N1', to: 'H2', order: 1, bondType: 'polar-covalent' },
      { from: 'N1', to: 'H3', order: 1, bondType: 'polar-covalent' },
    ],
  },
  H2SO4: {
    formula: 'H₂SO₄',
    name: 'Sulfuric Acid',
    geometry: 'Tetrahedral around Sulfur',
    bondTypeSummary: 'Polar Covalent (2 S=O double + 2 S–OH single bonds)',
    bondAngle: '109.5° (O=S=O ~124°)',
    hybridization: 'sp³',
    polarity: 'Strongly Polar',
    description: 'Tetrahedral sulfur bonded to two terminal oxo (=O) and two acidic hydroxyl (–OH) groups.',
    atoms: [
      { id: 'S1', element: 'S', position: [0, 0, 0] },
      { id: 'O1', element: 'O', position: [0, 1.15, 0.85] },
      { id: 'O2', element: 'O', position: [0, 1.15, -0.85] },
      { id: 'O3', element: 'O', position: [-1.15, -0.85, 0] },
      { id: 'O4', element: 'O', position: [1.15, -0.85, 0] },
      { id: 'H1', element: 'H', position: [-1.95, -0.35, 0.35] },
      { id: 'H2', element: 'H', position: [1.95, -0.35, -0.35] },
    ],
    bonds: [
      { from: 'S1', to: 'O1', order: 2, bondType: 'polar-covalent' },
      { from: 'S1', to: 'O2', order: 2, bondType: 'polar-covalent' },
      { from: 'S1', to: 'O3', order: 1, bondType: 'polar-covalent' },
      { from: 'S1', to: 'O4', order: 1, bondType: 'polar-covalent' },
      { from: 'O3', to: 'H1', order: 1, bondType: 'polar-covalent' },
      { from: 'O4', to: 'H2', order: 1, bondType: 'polar-covalent' },
    ],
  },
  CuSO4: {
    formula: 'CuSO₄',
    name: 'Copper(II) Sulfate',
    geometry: 'Ionic Cu²⁺ + Tetrahedral SO₄²⁻',
    bondTypeSummary: 'Ionic (Cu²⁺ ··· SO₄²⁻) + Covalent Sulfate Core',
    bondAngle: '109.5° (SO₄²⁻)',
    hybridization: 'sp³ (S)',
    polarity: 'Ionic',
    description: 'Divalent Cu²⁺ cation electrostatically coordinated with a tetrahedral sulfate anion.',
    atoms: [
      { id: 'Cu1', element: 'Cu', position: [-2.1, 0, 0], formalCharge: '2+' },
      { id: 'S1', element: 'S', position: [0.7, 0, 0] },
      { id: 'O1', element: 'O', position: [-0.25, 0.85, 0] },
      { id: 'O2', element: 'O', position: [-0.25, -0.85, 0] },
      { id: 'O3', element: 'O', position: [1.55, 0, 0.95] },
      { id: 'O4', element: 'O', position: [1.55, 0, -0.95] },
    ],
    bonds: [
      { from: 'Cu1', to: 'O1', order: 1, bondType: 'ionic' },
      { from: 'Cu1', to: 'O2', order: 1, bondType: 'ionic' },
      { from: 'S1', to: 'O1', order: 1, bondType: 'polar-covalent' },
      { from: 'S1', to: 'O2', order: 1, bondType: 'polar-covalent' },
      { from: 'S1', to: 'O3', order: 2, bondType: 'polar-covalent' },
      { from: 'S1', to: 'O4', order: 2, bondType: 'polar-covalent' },
    ],
  },
  CaCO3: {
    formula: 'CaCO₃',
    name: 'Calcium Carbonate',
    geometry: 'Ionic Ca²⁺ + Trigonal Planar CO₃²⁻',
    bondTypeSummary: 'Ionic (Ca²⁺ ··· CO₃²⁻) + Resonant Covalent Carbonate',
    bondAngle: '120.0° (CO₃²⁻)',
    hybridization: 'sp² (C)',
    polarity: 'Ionic',
    description: 'Trigonal planar sp² carbonate ion stabilized by delocalized π resonance, paired with Ca²⁺.',
    atoms: [
      { id: 'Ca1', element: 'Ca', position: [-2.1, 0, 0], formalCharge: '2+' },
      { id: 'C1', element: 'C', position: [0.85, 0, 0] },
      { id: 'O1', element: 'O', position: [-0.25, 0.75, 0] },
      { id: 'O2', element: 'O', position: [-0.25, -0.75, 0] },
      { id: 'O3', element: 'O', position: [2.05, 0, 0] },
    ],
    bonds: [
      { from: 'Ca1', to: 'O1', order: 1, bondType: 'ionic' },
      { from: 'Ca1', to: 'O2', order: 1, bondType: 'ionic' },
      { from: 'C1', to: 'O1', order: 1, bondType: 'polar-covalent' },
      { from: 'C1', to: 'O2', order: 1, bondType: 'polar-covalent' },
      { from: 'C1', to: 'O3', order: 2, bondType: 'polar-covalent' },
    ],
  },
  PbI2: {
    formula: 'PbI₂',
    name: 'Lead(II) Iodide',
    geometry: 'Layered Octahedral / Bent Triatomic Motif',
    bondTypeSummary: 'Polar Ionic-Covalent (Pb–I)',
    bondAngle: '90° (Layered CdI₂ Crystal)',
    hybridization: 'Layered Lattice',
    polarity: 'Polar Ionic',
    description: 'Heavy Pb²⁺ coordinated between iodide sheets yielding brilliant golden hexagonal platelets.',
    atoms: [
      { id: 'Pb1', element: 'Pb', position: [0, 0, 0], formalCharge: '2+' },
      { id: 'I1', element: 'I', position: [-1.45, -0.5, 0], formalCharge: '−' },
      { id: 'I2', element: 'I', position: [1.45, -0.5, 0], formalCharge: '−' },
    ],
    bonds: [
      { from: 'Pb1', to: 'I1', order: 1, bondType: 'ionic' },
      { from: 'Pb1', to: 'I2', order: 1, bondType: 'ionic' },
    ],
  },
  O2: {
    formula: 'O₂',
    name: 'Dioxygen',
    geometry: 'Linear Diatomic',
    bondTypeSummary: 'Double Covalent Bond (O=O)',
    bondAngle: '180°',
    hybridization: 'sp² / Molecular Orbital π*',
    polarity: 'Nonpolar (Paramagnetic)',
    description: 'Two oxygen atoms linked by a double bond with two unpaired π* electrons.',
    atoms: [
      { id: 'O1', element: 'O', position: [-0.8, 0, 0] },
      { id: 'O2', element: 'O', position: [0.8, 0, 0] },
    ],
    bonds: [{ from: 'O1', to: 'O2', order: 2, bondType: 'covalent' }],
  },
  N2: {
    formula: 'N₂',
    name: 'Dinitrogen',
    geometry: 'Linear Diatomic',
    bondTypeSummary: 'Triple Covalent Bond (N≡N)',
    bondAngle: '180°',
    hybridization: 'sp',
    polarity: 'Nonpolar',
    description: 'Exceptionally strong 945 kJ/mol triple covalent bond renders N₂ nearly inert.',
    atoms: [
      { id: 'N1', element: 'N', position: [-0.78, 0, 0] },
      { id: 'N2', element: 'N', position: [0.78, 0, 0] },
    ],
    bonds: [{ from: 'N1', to: 'N2', order: 3, bondType: 'covalent' }],
  },
  H2: {
    formula: 'H₂',
    name: 'Dihydrogen',
    geometry: 'Linear Diatomic',
    bondTypeSummary: 'Single Nonpolar Covalent (H–H)',
    bondAngle: '180°',
    hybridization: '1s–1s σ',
    polarity: 'Nonpolar',
    description: 'Two 1s electrons shared equally in a σ bonding molecular orbital.',
    atoms: [
      { id: 'H1', element: 'H', position: [-0.65, 0, 0] },
      { id: 'H2', element: 'H', position: [0.65, 0, 0] },
    ],
    bonds: [{ from: 'H1', to: 'H2', order: 1, bondType: 'covalent' }],
  },
  Cl2: {
    formula: 'Cl₂',
    name: 'Dichlorine',
    geometry: 'Linear Diatomic',
    bondTypeSummary: 'Single Nonpolar Covalent (Cl–Cl)',
    bondAngle: '180°',
    hybridization: '3p–3p σ',
    polarity: 'Nonpolar',
    description: 'Halogen pair sharing one electron pair to complete both valence octets.',
    atoms: [
      { id: 'Cl1', element: 'Cl', position: [-0.9, 0, 0] },
      { id: 'Cl2', element: 'Cl', position: [0.9, 0, 0] },
    ],
    bonds: [{ from: 'Cl1', to: 'Cl2', order: 1, bondType: 'covalent' }],
  },
};

function parseFormulaTokens(formula: string): Array<{ sym: string; count: number }> {
  const clean = formula
    .replace(/\(aq\)|\(s\)|\(l\)|\(g\)|↓|↑/gi, '')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/[[\]()]/g, '');

  const regex = /([A-Z][a-z]?)(\d*)/g;
  const tokens: Array<{ sym: string; count: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(clean)) !== null) {
    tokens.push({ sym: match[1], count: match[2] ? parseInt(match[2], 10) : 1 });
  }
  return tokens;
}

export function getMolecularStructure(rawFormula: string): MolecularStructure3D {
  const cleanKey = rawFormula
    .replace(/\(aq\)|\(s\)|\(l\)|\(g\)|↓|↑/gi, '')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .trim();

  if (PRESET_STRUCTURES[cleanKey]) {
    return PRESET_STRUCTURES[cleanKey];
  }

  // Check if single element
  const el = getElementBySymbol(cleanKey);
  if (el) {
    // Diatomic elements in nature
    if (['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'].includes(el.sym)) {
      const order: 1 | 2 | 3 = el.sym === 'N' ? 3 : el.sym === 'O' ? 2 : 1;
      return {
        formula: `${el.sym}₂`,
        name: `${el.name} (${el.sym}₂)`,
        geometry: 'Linear Diatomic',
        bondTypeSummary: `${order === 3 ? 'Triple' : order === 2 ? 'Double' : 'Single'} Nonpolar Covalent Bond`,
        bondAngle: '180°',
        hybridization: 'Molecular Orbital σ/π',
        polarity: 'Nonpolar',
        description: `Elemental ${el.name} naturally pairs into ${el.sym}₂ molecules sharing ${order} electron pair${order > 1 ? 's' : ''}.`,
        atoms: [
          { id: 'A1', element: el.sym, position: [-0.85, 0, 0] },
          { id: 'A2', element: el.sym, position: [0.85, 0, 0] },
        ],
        bonds: [{ from: 'A1', to: 'A2', order, bondType: 'covalent' }],
      };
    }

    // Noble gas -> Monatomic atom
    if (el.category === 'noble') {
      return {
        formula: el.sym,
        name: `${el.name} Atom`,
        geometry: 'Monatomic Spherical Shell',
        bondTypeSummary: 'Closed Valence Octet (Zero Covalent Bonds)',
        bondAngle: 'N/A',
        hybridization: 'Closed s²p⁶ Shell',
        polarity: 'Nonpolar Monatomic',
        description: `${el.name} has a complete outer electron shell and exists as isolated monatomic gas atoms.`,
        atoms: [{ id: 'A1', element: el.sym, position: [0, 0, 0] }],
        bonds: [],
      };
    }

    // Metallic or covalent network element -> 4-atom tetrahedral / metallic cluster
    const isMetal = ['alkali', 'alkaline', 'metal', 'transition', 'lanthanide', 'actinide'].includes(
      el.category,
    );
    return {
      formula: el.sym,
      name: `${el.name} (${isMetal ? 'Metallic Lattice' : 'Covalent Network'})`,
      geometry: isMetal ? 'Metallic Unit Cluster' : 'Covalent Tetrahedral Motif',
      bondTypeSummary: isMetal
        ? 'Metallic Bonding (Delocalized Electron Sea)'
        : 'Covalent Network Bonding',
      bondAngle: isMetal ? '60° / 90° Close-Packed' : '109.5°',
      hybridization: isMetal ? 'Metallic Band' : 'sp³ Network',
      polarity: 'Nonpolar Elemental',
      description: isMetal
        ? `Crystalline ${el.name} atoms share delocalized valence electrons across a metallic lattice.`
        : `Elemental ${el.name} forms strong directional covalent bonds between neighboring atoms.`,
      atoms: [
        { id: 'A1', element: el.sym, position: [0, 0.75, 0] },
        { id: 'A2', element: el.sym, position: [-0.85, -0.55, 0.5] },
        { id: 'A3', element: el.sym, position: [0.85, -0.55, 0.5] },
        { id: 'A4', element: el.sym, position: [0, -0.55, -0.85] },
      ],
      bonds: [
        { from: 'A1', to: 'A2', order: 1, bondType: isMetal ? 'metallic' : 'covalent' },
        { from: 'A1', to: 'A3', order: 1, bondType: isMetal ? 'metallic' : 'covalent' },
        { from: 'A1', to: 'A4', order: 1, bondType: isMetal ? 'metallic' : 'covalent' },
        { from: 'A2', to: 'A3', order: 1, bondType: isMetal ? 'metallic' : 'covalent' },
        { from: 'A3', to: 'A4', order: 1, bondType: isMetal ? 'metallic' : 'covalent' },
        { from: 'A4', to: 'A2', order: 1, bondType: isMetal ? 'metallic' : 'covalent' },
      ],
    };
  }

  // Alloy like Cu-Zn or Fe-Ni
  if (cleanKey.includes('-')) {
    const parts = cleanKey.split('-').filter(Boolean);
    const a = parts[0] || 'Fe';
    const b = parts[1] || 'Ni';
    return {
      formula: cleanKey,
      name: `${a}–${b} Intermetallic Alloy`,
      geometry: 'Substitutional Metallic Lattice',
      bondTypeSummary: 'Metallic Bonding (Electron-Sea Lattice)',
      bondAngle: '60° / 90°',
      hybridization: 'Metallic Band',
      polarity: 'Metallic Conductor',
      description: `${a} and ${b} atoms occupy shared lattice sites bound by delocalized conduction electrons.`,
      atoms: [
        { id: 'M1', element: a, position: [-0.85, 0.6, 0] },
        { id: 'M2', element: b, position: [0.85, 0.6, 0] },
        { id: 'M3', element: b, position: [-0.85, -0.6, 0.4] },
        { id: 'M4', element: a, position: [0.85, -0.6, 0.4] },
      ],
      bonds: [
        { from: 'M1', to: 'M2', order: 1, bondType: 'metallic' },
        { from: 'M1', to: 'M3', order: 1, bondType: 'metallic' },
        { from: 'M2', to: 'M4', order: 1, bondType: 'metallic' },
        { from: 'M3', to: 'M4', order: 1, bondType: 'metallic' },
      ],
    };
  }

  // General formula parser for any synthesized binary/polyatomic compound
  const tokens = parseFormulaTokens(cleanKey);
  if (tokens.length >= 2) {
    const firstEl = getElementBySymbol(tokens[0].sym);
    const secondEl = getElementBySymbol(tokens[1].sym);
    const enDiff =
      firstEl?.electronegativity != null && secondEl?.electronegativity != null
        ? Math.abs(secondEl.electronegativity - firstEl.electronegativity)
        : 1.5;
    const isIonic = enDiff >= 1.7;
    const bondType: BondEdge3D['bondType'] = isIonic
      ? 'ionic'
      : enDiff >= 0.4
        ? 'polar-covalent'
        : 'covalent';

    // Build centered coordination star around main central atom
    const atoms: AtomNode3D[] = [];
    const bonds: BondEdge3D[] = [];

    // Pick center atom: if first count === 1, first is center; else put first and surround with ligands
    const centerSym = tokens[0].sym;
    atoms.push({
      id: 'C0',
      element: centerSym,
      position: [0, 0, 0],
      formalCharge: isIonic ? '+' : undefined,
    });

    const ligands: string[] = [];
    for (let i = 1; i < tokens[0].count; i++) ligands.push(tokens[0].sym);
    for (let t = 1; t < tokens.length; t++) {
      for (let c = 0; c < Math.min(tokens[t].count, 4); c++) {
        ligands.push(tokens[t].sym);
      }
    }

    const n = Math.max(1, ligands.length);
    const dirs: Array<[number, number, number]> =
      n === 1
        ? [[1.6, 0, 0]]
        : n === 2
          ? [
              [-1.45, -0.35, 0],
              [1.45, -0.35, 0],
            ]
          : n === 3
            ? [
                [0, 1.45, 0],
                [-1.25, -0.75, 0],
                [1.25, -0.75, 0],
              ]
            : [
                [0, 1.35, 0.95],
                [0, 1.35, -0.95],
                [-1.35, -0.95, 0],
                [1.35, -0.95, 0],
              ];

    ligands.slice(0, 4).forEach((sym, idx) => {
      const id = `L${idx + 1}`;
      atoms.push({
        id,
        element: sym,
        position: dirs[idx % dirs.length],
        formalCharge: isIonic && sym !== centerSym ? '−' : undefined,
      });
      bonds.push({
        from: 'C0',
        to: id,
        order: !isIonic && n <= 2 && sym === 'O' ? 2 : 1,
        bondType,
      });
    });

    return {
      formula: rawFormula,
      name: `${rawFormula} Structure`,
      geometry:
        n === 1
          ? 'Diatomic Pair'
          : n === 2
            ? 'Triatomic Coordination'
            : n === 3
              ? 'Trigonal Coordination'
              : 'Tetrahedral Coordination',
      bondTypeSummary: isIonic
        ? `Ionic Electrostatic Lattice (ΔEN ≈ ${enDiff.toFixed(1)})`
        : enDiff >= 0.4
          ? `Polar Covalent Bonding (ΔEN ≈ ${enDiff.toFixed(1)})`
          : `Covalent Bonding (ΔEN ≈ ${enDiff.toFixed(1)})`,
      bondAngle: n === 2 ? '150°–180°' : n === 3 ? '120°' : '109.5°',
      hybridization: isIonic ? 'Ionic Coordination' : n === 4 ? 'sp³' : n === 3 ? 'sp²' : 'sp',
      polarity: isIonic ? 'Ionic' : enDiff >= 0.4 ? 'Polar' : 'Nonpolar',
      description: `3D bonding representation of ${rawFormula} showing ${isIonic ? 'electrostatic cation–anion coordination' : 'shared valence electron pair geometry'}.`,
      atoms,
      bonds,
    };
  }

  return PRESET_STRUCTURES.H2O;
}
