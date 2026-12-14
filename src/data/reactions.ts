import type {
  ElementData,
  HazardWashProtocol,
  PhysicalPhase,
  ReactionResult,
  SolidMorphology,
} from '../types/chemistry.ts';
import { getElementBySymbol } from './elements118.ts';
import { evaluateDangerProtocol, NEUTRAL_GAS_COLOR } from './reagents.ts';

function normalizeSymbol(raw: string): string {
  return raw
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
}

function subscriptDigits(n: number): string {
  if (n <= 1) return '';
  const map = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
  return String(n)
    .split('')
    .map((d) => map[Number(d)] ?? d)
    .join('');
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function hasAny(items: string[], targets: string[]): boolean {
  return targets.some((t) => items.includes(t));
}

function elementValence(el: ElementData): number {
  if (el.category === 'noble') return 0;
  if (el.category === 'alkali') return 1;
  if (el.category === 'alkaline') return 2;
  if (el.category === 'halogen') return 1;
  if (el.sym === 'O' || el.sym === 'S' || el.sym === 'Se' || el.sym === 'Te') return 2;
  if (el.sym === 'N' || el.sym === 'P' || el.sym === 'As') return 3;
  if (el.sym === 'C' || el.sym === 'Si' || el.sym === 'Ge') return 4;
  if (el.sym === 'Al' || el.sym === 'Ga' || el.sym === 'In' || el.sym === 'B') return 3;
  if (
    el.sym === 'Zn' ||
    el.sym === 'Cd' ||
    el.sym === 'Cu' ||
    el.sym === 'Fe' ||
    el.sym === 'Ni' ||
    el.sym === 'Co' ||
    el.sym === 'Pb' ||
    el.sym === 'Sn' ||
    el.sym === 'Hg'
  ) {
    return 2;
  }
  if (el.sym === 'Ag') return 1;
  return Math.max(1, Math.min(4, el.valence || 2));
}

function buildResult(
  partial: Omit<ReactionResult, 'hazardAlert'> & { hazardAlert?: HazardWashProtocol | null },
): ReactionResult {
  const hazardAlert =
    partial.hazardAlert !== undefined
      ? partial.hazardAlert
      : evaluateDangerProtocol(
          partial.productFormula,
          partial.phase,
          partial.pH,
          partial.resultingContents,
        );
  return {
    ...partial,
    hazardAlert,
  };
}

export function evaluateManualReaction(
  rawContents: string[],
  temperature: number,
): ReactionResult {
  const normalized = rawContents.map(normalizeSymbol).filter(Boolean);
  const unique = Array.from(new Set(normalized));

  if (normalized.length === 0) {
    return buildResult({
      matched: false,
      reactionType: 'Standby',
      equation: 'Empty Vessel',
      productFormula: 'Empty',
      productName: 'No Reagents Present',
      consumedReactants: [],
      resultingContents: [],
      phase: 'Empty',
      colorHex: '#38bdf8',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 0,
      pH: 7.0,
      observation: 'Add water, elements, or reagents and click React to run a reaction.',
      hazardAlert: null,
    });
  }

  // Single-component thermal or phase checks
  if (unique.length === 1) {
    const single = unique[0];
    if (single === 'H2O') {
      if (temperature >= 100) {
        return buildResult({
          matched: true,
          reactionType: 'Thermal Vaporization',
          equation: 'H₂O(l) → H₂O(g) ↑',
          productFormula: 'H2O(g)',
          productName: 'Water Vapor / Steam',
          consumedReactants: ['H2O'],
          resultingContents: ['H2O'],
          phase: 'Gas',
          colorHex: '#60a5fa',
          hasPrecipitate: false,
          gasActive: true,
          gasColorHex: NEUTRAL_GAS_COLOR,
          gasDensity: 'light',
          gasIntensity: 0.9,
          deltaTemp: 0,
          pH: 7.0,
          observation: 'At ≥ 100°C, liquid water undergoes vigorous boiling into buoyant steam vapor.',
          hazardAlert: null,
        });
      }
      if (temperature <= 0) {
        return buildResult({
          matched: true,
          reactionType: 'Cryogenic Freezing',
          equation: 'H₂O(l) → H₂O(s)',
          productFormula: 'H2O(s)',
          productName: 'Crystalline Ice',
          consumedReactants: ['H2O'],
          resultingContents: ['H2O'],
          phase: 'Solid',
          colorHex: '#bae6fd',
          solidColorHex: '#e0f2fe',
          solidMorphology: 'ice',
          hasPrecipitate: false,
          gasActive: false,
          deltaTemp: 0,
          pH: 7.0,
          observation: 'At ≤ 0°C, water freezes into an ordered hexagonal hydrogen-bonded ice lattice.',
          hazardAlert: null,
        });
      }
      return buildResult({
        matched: false,
        reactionType: 'Pure Solvent',
        equation: 'H₂O(l)',
        productFormula: 'H2O',
        productName: 'Distilled Water',
        consumedReactants: [],
        resultingContents: ['H2O'],
        phase: 'Liquid',
        colorHex: '#38bdf8',
        hasPrecipitate: false,
        gasActive: false,
        deltaTemp: 0,
        pH: 7.0,
        observation: 'Pure distilled water in liquid phase. Add a reagent or element and click React.',
        hazardAlert: null,
      });
    }

    if (single === 'CaCO3' && temperature >= 825) {
      return buildResult({
        matched: true,
        reactionType: 'Thermal Decomposition (Calcination)',
        equation: 'CaCO₃(s) —Δ(≥825°C)→ CaO(s) + CO₂(g) ↑',
        productFormula: 'CaO',
        productName: 'Calcium Oxide (Quicklime) + CO₂(g)',
        consumedReactants: ['CaCO3'],
        resultingContents: ['CaO', 'CO2'],
        phase: 'Mixed',
        colorHex: '#e2e8f0',
        solidColorHex: '#f8fafc',
        solidMorphology: 'powder',
        hasPrecipitate: true,
        gasActive: true,
        gasColorHex: NEUTRAL_GAS_COLOR,
        gasDensity: 'heavy',
        gasIntensity: 0.75,
        deltaTemp: 0,
        pH: 12.2,
        observation: 'Thermal calcination decomposed limestone (CaCO₃) into quicklime (CaO) and CO₂ gas.',
      });
    }

    if (single === 'H2O2' && temperature >= 60) {
      return buildResult({
        matched: true,
        reactionType: 'Thermal Peroxide Decomposition',
        equation: '2H₂O₂(aq) —Δ→ 2H₂O(l) + O₂(g) ↑',
        productFormula: 'H2O',
        productName: 'Water + Oxygen Gas',
        consumedReactants: ['H2O2'],
        resultingContents: ['H2O', 'O2'],
        phase: 'Mixed',
        colorHex: '#38bdf8',
        hasPrecipitate: false,
        gasActive: true,
        gasColorHex: NEUTRAL_GAS_COLOR,
        gasDensity: 'light',
        gasIntensity: 0.85,
        deltaTemp: 12,
        pH: 7.0,
        observation: 'Heated hydrogen peroxide decomposed into liquid water and effervescent oxygen gas.',
        hazardAlert: null,
      });
    }

    // Check if the user added two identical items (e.g. ['Na', 'Na'])
    if (normalized.length >= 2) {
      return buildResult({
        matched: false,
        reactionType: 'No Reaction (NR)',
        equation: `${single} + ${single} → No Reaction (NR)`,
        productFormula: single,
        productName: `Unreacted ${single}`,
        consumedReactants: [],
        resultingContents: [single],
        phase: getElementBySymbol(single)?.defaultPhase ?? 'Solid',
        colorHex: getElementBySymbol(single)?.colorHex ?? '#94a3b8',
        solidColorHex: getElementBySymbol(single)?.colorHex ?? '#94a3b8',
        solidMorphology: 'powder',
        hasPrecipitate: false,
        gasActive: getElementBySymbol(single)?.defaultPhase === 'Gas',
        gasColorHex: NEUTRAL_GAS_COLOR,
        gasDensity: 'light',
        gasIntensity: 0.4,
        deltaTemp: 0,
        pH: 7.0,
        observation: `Combining identical species (${single}) produces no chemical change.`,
      });
    }

    const el = getElementBySymbol(single);
    return buildResult({
      matched: false,
      reactionType: 'Single Substance',
      equation: single,
      productFormula: single,
      productName: el ? el.name : single,
      consumedReactants: [],
      resultingContents: [single],
      phase: el ? el.defaultPhase : single === 'HCl' || single === 'NaOH' ? 'Liquid' : 'Solid',
      colorHex: el?.colorHex ?? '#94a3b8',
      solidColorHex: el?.colorHex ?? '#94a3b8',
      solidMorphology: el?.category === 'alkali' || el?.category === 'transition' ? 'metallic' : 'powder',
      hasPrecipitate: false,
      gasActive: el?.defaultPhase === 'Gas',
      gasColorHex: NEUTRAL_GAS_COLOR,
      gasDensity: 'light',
      gasIntensity: 0.45,
      deltaTemp: 0,
      pH: single === 'HCl' ? 1.0 : single === 'NaOH' ? 13.5 : 7.0,
      observation: `Add a second reagent or element and click React to synthesize a compound.`,
    });
  }

  // Canonical multi-component reactions (2+ distinct species)
  const hasH2O = unique.includes('H2O');

  // 1. Neutralization Reactions (Acid + Base)
  if (hasAny(unique, ['HCl', 'H2SO4', 'HNO3']) && hasAny(unique, ['NaOH', 'KOH', 'LiOH'])) {
    const acid = unique.includes('H2SO4') ? 'H2SO4' : unique.includes('HNO3') ? 'HNO3' : 'HCl';
    const base = unique.includes('KOH') ? 'KOH' : unique.includes('LiOH') ? 'LiOH' : 'NaOH';
    const cation = base === 'KOH' ? 'K' : base === 'LiOH' ? 'Li' : 'Na';
    const salt =
      acid === 'H2SO4'
        ? `${cation}2SO4`
        : acid === 'HNO3'
          ? `${cation}NO3`
          : `${cation}Cl`;
    const eq =
      acid === 'H2SO4'
        ? `H₂SO₄(aq) + 2${base}(aq) → ${cation}₂SO₄(aq) + 2H₂O(l)`
        : `${acid}(aq) + ${base}(aq) → ${salt}(aq) + H₂O(l)`;
    return buildResult({
      matched: true,
      reactionType: 'Acid–Base Neutralization',
      equation: eq,
      productFormula: salt,
      productName: `Neutralized Aqueous ${salt}`,
      consumedReactants: [acid, base],
      resultingContents: [salt, 'H2O'],
      phase: 'Liquid',
      colorHex: '#93c5fd',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 18,
      pH: 7.0,
      observation: `Exothermic neutralization completed: ${eq}. Solution settled at neutral pH 7.0.`,
      hazardAlert: null,
    });
  }

  // 2. Bicarbonate / Carbonate + Acid
  if (hasAny(unique, ['CaCO3', 'NaHCO3', 'Na2CO3']) && hasAny(unique, ['HCl', 'H2SO4'])) {
    const carb = unique.includes('CaCO3')
      ? 'CaCO3'
      : unique.includes('Na2CO3')
        ? 'Na2CO3'
        : 'NaHCO3';
    const acid = unique.includes('H2SO4') ? 'H2SO4' : 'HCl';
    const salt =
      carb === 'CaCO3'
        ? acid === 'H2SO4'
          ? 'CaSO4'
          : 'CaCl2'
        : acid === 'H2SO4'
          ? 'Na2SO4'
          : 'NaCl';
    const isSulfatedCa = salt === 'CaSO4';
    return buildResult({
      matched: true,
      reactionType: 'Carbonate–Acid Effervescence',
      equation: `${carb} + ${acid} → ${salt} + H₂O(l) + CO₂(g) ↑`,
      productFormula: salt,
      productName: `${salt} + Carbon Dioxide Gas`,
      consumedReactants: [carb, acid],
      resultingContents: [salt, 'H2O', 'CO2'],
      phase: isSulfatedCa ? 'Mixed' : 'Mixed',
      colorHex: '#bae6fd',
      solidColorHex: '#f8fafc',
      solidMorphology: isSulfatedCa ? 'precipitate' : null,
      hasPrecipitate: isSulfatedCa,
      gasActive: true,
      gasColorHex: NEUTRAL_GAS_COLOR,
      gasDensity: 'heavy',
      gasIntensity: 0.85,
      deltaTemp: 8,
      pH: 6.8,
      observation: `Rapid CO₂(g) effervescence observed; carbonate neutralized into aqueous ${salt}.`,
      hazardAlert: null,
    });
  }

  // 3. Silver Halide Precipitation (AgNO3 + Cl- / Br- / I-)
  if (unique.includes('AgNO3') && hasAny(unique, ['HCl', 'NaCl', 'KCl', 'BaCl2', 'CaCl2', 'KI', 'NaBr', 'KBr'])) {
    const halideSource = ['HCl', 'NaCl', 'KCl', 'BaCl2', 'CaCl2', 'KI', 'NaBr', 'KBr'].find((x) =>
      unique.includes(x),
    )!;
    const isIodide = halideSource === 'KI';
    const isBromide = halideSource.includes('Br');
    const agHalide = isIodide ? 'AgI' : isBromide ? 'AgBr' : 'AgCl';
    const precipColor = isIodide ? '#fde047' : isBromide ? '#fef3c7' : '#f8fafc';
    const finalPh = halideSource === 'HCl' ? 1.5 : 6.8;
    const eq =
      halideSource === 'HCl'
        ? 'AgNO₃(aq) + HCl(aq) → AgCl(s) ↓ + HNO₃(aq)'
        : `AgNO₃(aq) + ${halideSource}(aq) → ${agHalide}(s) ↓ + Nitrate(aq)`;
    return buildResult({
      matched: true,
      reactionType: 'Halide Precipitation',
      equation: eq,
      productFormula: agHalide,
      productName: `${agHalide} Precipitate`,
      consumedReactants: ['AgNO3', halideSource],
      resultingContents: halideSource === 'HCl' ? [agHalide, 'HNO3', 'H2O'] : [agHalide, 'H2O'],
      phase: 'Mixed',
      colorHex: '#dbeafe',
      solidColorHex: precipColor,
      solidMorphology: 'precipitate',
      hasPrecipitate: true,
      gasActive: false,
      deltaTemp: 4,
      pH: finalPh,
      observation: `Dense curdy ${isIodide ? 'pale-yellow' : isBromide ? 'cream' : 'white'} ${agHalide}(s) precipitate settled cleanly.`,
    });
  }

  // 4. Golden Rain (Pb(NO3)2 + KI)
  if (unique.includes('Pb(NO3)2') && unique.includes('KI')) {
    return buildResult({
      matched: true,
      reactionType: 'Double-Displacement Precipitation (Golden Rain)',
      equation: 'Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s) ↓ + 2KNO₃(aq)',
      productFormula: 'PbI2',
      productName: 'Lead(II) Iodide Precipitate',
      consumedReactants: ['Pb(NO3)2', 'KI'],
      resultingContents: ['PbI2', 'KNO3', 'H2O'],
      phase: 'Mixed',
      colorHex: '#fef08a',
      solidColorHex: '#eab308',
      solidMorphology: 'precipitate',
      hasPrecipitate: true,
      gasActive: false,
      deltaTemp: 3,
      pH: 6.4,
      observation: 'Brilliant golden hexagonal PbI₂(s) crystals precipitated out of solution.',
    });
  }

  // 5. Barium Sulfate Precipitation (BaCl2 + Na2SO4 / CuSO4 / H2SO4)
  if (unique.includes('BaCl2') && hasAny(unique, ['Na2SO4', 'CuSO4', 'H2SO4', 'Pb(NO3)2'])) {
    if (unique.includes('Pb(NO3)2')) {
      return buildResult({
        matched: true,
        reactionType: 'Lead Chloride Precipitation',
        equation: 'Pb(NO₃)₂(aq) + BaCl₂(aq) → PbCl₂(s) ↓ + Ba(NO₃)₂(aq)',
        productFormula: 'PbCl2',
        productName: 'Lead(II) Chloride Precipitate',
        consumedReactants: ['Pb(NO3)2', 'BaCl2'],
        resultingContents: ['PbCl2', 'Ba(NO3)2', 'H2O'],
        phase: 'Mixed',
        colorHex: '#e2e8f0',
        solidColorHex: '#f8fafc',
        solidMorphology: 'precipitate',
        hasPrecipitate: true,
        gasActive: false,
        deltaTemp: 2,
        pH: 5.5,
        observation: 'White crystalline PbCl₂(s) precipitated.',
      });
    }
    const sulfateSrc = unique.includes('H2SO4')
      ? 'H2SO4'
      : unique.includes('CuSO4')
        ? 'CuSO4'
        : 'Na2SO4';
    return buildResult({
      matched: true,
      reactionType: 'Sulfate Precipitation',
      equation: `BaCl₂(aq) + ${sulfateSrc}(aq) → BaSO₄(s) ↓ + Chloride(aq)`,
      productFormula: 'BaSO4',
      productName: 'Barium Sulfate Precipitate',
      consumedReactants: ['BaCl2', sulfateSrc],
      resultingContents: sulfateSrc === 'CuSO4' ? ['BaSO4', 'CuCl2', 'H2O'] : ['BaSO4', 'NaCl', 'H2O'],
      phase: 'Mixed',
      colorHex: sulfateSrc === 'CuSO4' ? '#06b6d4' : '#e2e8f0',
      solidColorHex: '#ffffff',
      solidMorphology: 'precipitate',
      hasPrecipitate: true,
      gasActive: false,
      deltaTemp: 5,
      pH: sulfateSrc === 'H2SO4' ? 1.5 : 6.9,
      observation: 'Heavy, insoluble chalk-white BaSO₄(s) precipitated immediately.',
    });
  }

  // 6. Copper(II) Hydroxide / Ammonia Complexation
  if (unique.includes('CuSO4') && hasAny(unique, ['NaOH', 'KOH'])) {
    const base = unique.includes('KOH') ? 'KOH' : 'NaOH';
    return buildResult({
      matched: true,
      reactionType: 'Metal Hydroxide Precipitation',
      equation: `CuSO₄(aq) + 2${base}(aq) → Cu(OH)₂(s) ↓ + ${base.startsWith('K') ? 'K₂SO₄' : 'Na₂SO₄'}(aq)`,
      productFormula: 'Cu(OH)2',
      productName: 'Copper(II) Hydroxide Gel Precipitate',
      consumedReactants: ['CuSO4', base],
      resultingContents: ['Cu(OH)2', 'Na2SO4', 'H2O'],
      phase: 'Mixed',
      colorHex: '#38bdf8',
      solidColorHex: '#0284c7',
      solidMorphology: 'precipitate',
      hasPrecipitate: true,
      gasActive: false,
      deltaTemp: 6,
      pH: 8.8,
      observation: 'Gelatinous sky-blue Cu(OH)₂(s) precipitate formed cleanly in aqueous solution.',
      hazardAlert: null,
    });
  }

  if (unique.includes('CuSO4') && unique.includes('NH3')) {
    return buildResult({
      matched: true,
      reactionType: 'Ligand Coordination Complexation',
      equation: '[Cu(H₂O)₆]²⁺(aq) + 4NH₃(aq) → [Cu(NH₃)₄(H₂O)₂]²⁺(aq) + 4H₂O',
      productFormula: '[Cu(NH3)4]SO4',
      productName: 'Tetraamminecopper(II) Sulfate Complex',
      consumedReactants: ['CuSO4', 'NH3'],
      resultingContents: ['[Cu(NH3)4]SO4', 'H2O'],
      phase: 'Liquid',
      colorHex: '#1d4ed8',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 5,
      pH: 10.2,
      observation: 'Deep royal-blue tetraamminecopper(II) coordination complex formed.',
    });
  }

  // 7. Copper Sulfate Hydration
  if (unique.includes('CuSO4') && hasH2O && unique.length === 2) {
    return buildResult({
      matched: true,
      reactionType: 'Aqueous Dissolution & Hydration',
      equation: 'CuSO₄(s) + 6H₂O(l) → [Cu(H₂O)₆]²⁺(aq) + SO₄²⁻(aq)',
      productFormula: 'CuSO4(aq)',
      productName: 'Aqueous Copper(II) Sulfate',
      consumedReactants: ['CuSO4'],
      resultingContents: ['CuSO4', 'H2O'],
      phase: 'Liquid',
      colorHex: '#0284c7',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 4,
      pH: 4.5,
      observation: 'CuSO₄ crystals dissolved into a clear azure hexaaquacopper(II) solution.',
      hazardAlert: null,
    });
  }

  // 8. Redox Metal Displacement in CuSO4
  if (unique.includes('CuSO4') && hasAny(unique, ['Fe', 'Zn', 'Mg'])) {
    if (!hasH2O && unique.length === 2) {
      return buildResult({
        matched: false,
        reactionType: 'Dry Mixture (Needs Aqueous Medium)',
        equation: 'Dry Metal + CuSO₄(s) — Add H₂O to mobilize ions',
        productFormula: 'CuSO4',
        productName: 'Unreacted Dry Mixture',
        consumedReactants: [],
        resultingContents: unique,
        phase: 'Solid',
        colorHex: '#0284c7',
        solidColorHex: '#0284c7',
        solidMorphology: 'crystals',
        hasPrecipitate: false,
        gasActive: false,
        deltaTemp: 0,
        pH: 7.0,
        observation: 'Dry solid metal and anhydrous CuSO₄ cannot exchange electrons without water; add H₂O and click Remix.',
        hazardAlert: null,
      });
    }
    const metal = unique.includes('Mg') ? 'Mg' : unique.includes('Zn') ? 'Zn' : 'Fe';
    const salt = `${metal}SO4`;
    const solColor = metal === 'Fe' ? '#86efac' : '#dbeafe';
    return buildResult({
      matched: true,
      reactionType: 'Single-Displacement Redox',
      equation: `${metal}(s) + CuSO₄(aq) → ${salt}(aq) + Cu(s) ↓`,
      productFormula: salt,
      productName: `Aqueous ${salt} + Metallic Copper`,
      consumedReactants: [metal, 'CuSO4'],
      resultingContents: [salt, 'Cu', 'H2O'],
      phase: 'Mixed',
      colorHex: solColor,
      solidColorHex: '#d97706',
      solidMorphology: 'metallic',
      hasPrecipitate: true,
      gasActive: false,
      deltaTemp: 14,
      pH: 5.4,
      observation: `${metal} reduced Cu²⁺ ions, plating metallic reddish copper (Cu) onto the bottom while forming ${salt}(aq).`,
      hazardAlert: null,
    });
  }

  // 9. Alkali & Alkaline-Earth Metals + Water (Clean controlled lab kinetics — no "high thermal dose" / "controlled safe")
  const waterReactiveMetals = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr', 'Ca', 'Sr', 'Ba', 'Ra'];
  const reactiveMetal = waterReactiveMetals.find((m) => unique.includes(m));
  if (reactiveMetal && hasH2O) {
    const el = getElementBySymbol(reactiveMetal)!;
    const isAlkali = el.category === 'alkali';
    const hydroxide = isAlkali ? `${reactiveMetal}OH` : `${reactiveMetal}(OH)2`;
    const eq = isAlkali
      ? `2${reactiveMetal}(s) + 2H₂O(l) → 2${hydroxide}(aq) + H₂(g) ↑`
      : `${reactiveMetal}(s) + 2H₂O(l) → ${hydroxide}(aq) + H₂(g) ↑`;
    return buildResult({
      matched: true,
      reactionType: 'Alkali/Alkaline-Earth Hydrolysis',
      equation: eq,
      productFormula: hydroxide,
      productName: `Aqueous ${hydroxide} + Hydrogen Gas`,
      consumedReactants: [reactiveMetal],
      resultingContents: [hydroxide, 'H2O'],
      phase: 'Liquid',
      colorHex: '#a5f3fc',
      hasPrecipitate: !isAlkali && reactiveMetal === 'Ca',
      solidColorHex: '#f8fafc',
      solidMorphology: !isAlkali ? 'precipitate' : null,
      gasActive: true,
      gasColorHex: NEUTRAL_GAS_COLOR,
      gasDensity: 'light',
      gasIntensity: 0.85,
      deltaTemp: isAlkali ? 28 : 16,
      pH: isAlkali ? 12.8 : 11.8,
      observation: `${el.name} reacted exothermically with water, releasing H₂(g) bubbles and leaving alkaline ${hydroxide}(aq).`,
    });
  }

  // 10. Metals + Acids (HCl / H2SO4)
  if (hasAny(unique, ['HCl', 'H2SO4'])) {
    const acid = unique.includes('H2SO4') ? 'H2SO4' : 'HCl';
    const nobleMetals = ['Cu', 'Ag', 'Au', 'Pt', 'Ir', 'Os', 'Rh', 'Ru', 'Hg'];
    const foundNoble = nobleMetals.find((m) => unique.includes(m));
    if (foundNoble) {
      return buildResult({
        matched: false,
        reactionType: 'No Reaction (NR)',
        equation: `${foundNoble}(s) + ${acid}(aq) → No Reaction (NR)`,
        productFormula: foundNoble,
        productName: `Unreacted ${foundNoble} in ${acid}`,
        consumedReactants: [],
        resultingContents: unique,
        phase: 'Mixed',
        colorHex: '#dbeafe',
        solidColorHex: getElementBySymbol(foundNoble)?.colorHex ?? '#d97706',
        solidMorphology: 'metallic',
        hasPrecipitate: true,
        gasActive: false,
        deltaTemp: 0,
        pH: 1.0,
        observation: `${foundNoble} sits below hydrogen in the activity series and does not react with dilute ${acid}.`,
      });
    }

    const activeMetal = unique.find((sym) => {
      const el = getElementBySymbol(sym);
      return (
        el &&
        ['alkali', 'alkaline', 'metal', 'transition', 'lanthanide', 'actinide'].includes(el.category)
      );
    });

    if (activeMetal) {
      const el = getElementBySymbol(activeMetal)!;
      const val = elementValence(el);
      const salt =
        acid === 'HCl'
          ? `${activeMetal}Cl${subscriptDigits(val).replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)))}`
          : val === 1
            ? `${activeMetal}2SO4`
            : val === 3
              ? `${activeMetal}2(SO4)3`
              : `${activeMetal}SO4`;
      const eq =
        acid === 'HCl'
          ? `${activeMetal}(s) + ${val > 1 ? val : ''}HCl(aq) → ${salt}(aq) + ${val === 1 ? '½' : val === 2 ? '' : '³/₂'}H₂(g) ↑`
          : `${activeMetal}(s) + H₂SO₄(aq) → ${salt}(aq) + H₂(g) ↑`;
      const solColor =
        activeMetal === 'Fe'
          ? '#86efac'
          : activeMetal === 'Ni'
            ? '#4ade80'
            : activeMetal === 'Co'
              ? '#fda4af'
              : '#dbeafe';
      return buildResult({
        matched: true,
        reactionType: 'Metal–Acid Redox Dissolution',
        equation: eq,
        productFormula: salt,
        productName: `Aqueous ${salt} + H₂(g)`,
        consumedReactants: [activeMetal, acid],
        resultingContents: [salt, 'H2O'],
        phase: 'Liquid',
        colorHex: solColor,
        hasPrecipitate: false,
        gasActive: true,
        gasColorHex: NEUTRAL_GAS_COLOR,
        gasDensity: 'light',
        gasIntensity: 0.85,
        deltaTemp: 18,
        pH: 3.8,
        observation: `${el.name} dissolved in ${acid} with brisk H₂(g) effervescence, yielding ${salt}(aq).`,
      });
    }
  }

  // 11. Basic Metal Oxide + Water (CaO, Na2O, K2O, MgO)
  if (hasH2O && hasAny(unique, ['CaO', 'Na2O', 'K2O', 'Li2O', 'MgO', 'BaO'])) {
    const oxide = ['CaO', 'Na2O', 'K2O', 'Li2O', 'MgO', 'BaO'].find((o) => unique.includes(o))!;
    const metal = oxide.replace(/2?O$/, '');
    const isAlkali = ['Na', 'K', 'Li'].includes(metal);
    const hydroxide = isAlkali ? `${metal}OH` : `${metal}(OH)2`;
    return buildResult({
      matched: true,
      reactionType: 'Basic Oxide Hydration',
      equation: `${oxide}(s) + H₂O(l) → ${isAlkali ? '2' : ''}${hydroxide}(aq)`,
      productFormula: hydroxide,
      productName: `Aqueous ${hydroxide}`,
      consumedReactants: [oxide],
      resultingContents: [hydroxide, 'H2O'],
      phase: 'Liquid',
      colorHex: '#bae6fd',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 22,
      pH: isAlkali ? 13.0 : 11.5,
      observation: `Oxide hydrolyzed exothermically in water to produce alkaline ${hydroxide}(aq).`,
    });
  }

  // 12. Iron(II) Sulfide + Acid -> H2S toxic gas + FeCl2
  if (unique.includes('FeS') && unique.includes('HCl')) {
    return buildResult({
      matched: true,
      reactionType: 'Sulfide–Acid Gas Evolution',
      equation: 'FeS(s) + 2HCl(aq) → FeCl₂(aq) + H₂S(g) ↑',
      productFormula: 'FeCl2',
      productName: 'Iron(II) Chloride + Hydrogen Sulfide Gas',
      consumedReactants: ['FeS', 'HCl'],
      resultingContents: ['FeCl2', 'H2S', 'H2O'],
      phase: 'Mixed',
      colorHex: '#86efac',
      hasPrecipitate: false,
      gasActive: true,
      gasColorHex: NEUTRAL_GAS_COLOR,
      gasDensity: 'heavy',
      gasIntensity: 0.9,
      deltaTemp: 6,
      pH: 4.5,
      observation: 'Acidification of FeS liberated toxic H₂S(g) fumes and pale-green FeCl₂(aq).',
    });
  }

  // 13. Specific Classic Binary Syntheses (Fe + S, 2Na + Cl2, 2Mg + O2, C + O2, S + O2, 2H2 + O2)
  if (unique.includes('Fe') && unique.includes('S')) {
    return buildResult({
      matched: true,
      reactionType: 'Exothermic Direct Synthesis',
      equation: 'Fe(s) + S(s) → FeS(s)',
      productFormula: 'FeS',
      productName: 'Iron(II) Sulfide',
      consumedReactants: ['Fe', 'S'],
      resultingContents: ['FeS'],
      phase: 'Solid',
      colorHex: '#334155',
      solidColorHex: '#1e293b',
      solidMorphology: 'powder',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 65,
      pH: 7.0,
      observation: 'Iron and sulfur fused exothermically into dark-charcoal iron(II) sulfide (FeS).',
      hazardAlert: null,
    });
  }

  if (unique.includes('H') && unique.includes('O')) {
    return buildResult({
      matched: true,
      reactionType: 'Combustion Synthesis',
      equation: '2H₂(g) + O₂(g) → 2H₂O(l)',
      productFormula: 'H2O',
      productName: 'Liquid Water',
      consumedReactants: ['H', 'O'],
      resultingContents: ['H2O'],
      phase: temperature >= 100 ? 'Gas' : 'Liquid',
      colorHex: '#38bdf8',
      hasPrecipitate: false,
      gasActive: temperature >= 100,
      gasColorHex: NEUTRAL_GAS_COLOR,
      gasDensity: 'light',
      gasIntensity: 0.7,
      deltaTemp: 55,
      pH: 7.0,
      observation: 'Hydrogen and oxygen combined cleanly to condense water (H₂O).',
      hazardAlert: null,
    });
  }

  // 14. Universal Binary Element-Element & Element-Compound Synthesis across all 118 elements!
  if (unique.length === 2) {
    const elA = getElementBySymbol(unique[0]);
    const elB = getElementBySymbol(unique[1]);

    if (elA && elB) {
      // Noble gas check -> True NR
      if (elA.category === 'noble' || elB.category === 'noble') {
        const noble = elA.category === 'noble' ? elA : elB;
        return buildResult({
          matched: false,
          reactionType: 'No Reaction (NR)',
          equation: `${elA.sym} + ${elB.sym} → No Reaction (NR)`,
          productFormula: `${elA.sym} / ${elB.sym}`,
          productName: `Unreacted Mixture (${elA.sym}, ${elB.sym})`,
          consumedReactants: [],
          resultingContents: unique,
          phase: elA.defaultPhase === 'Gas' || elB.defaultPhase === 'Gas' ? 'Mixed' : 'Solid',
          colorHex: '#94a3b8',
          solidColorHex: elA.defaultPhase === 'Solid' ? elA.colorHex : elB.colorHex,
          solidMorphology: 'powder',
          hasPrecipitate: false,
          gasActive: elA.defaultPhase === 'Gas' || elB.defaultPhase === 'Gas',
          gasColorHex: NEUTRAL_GAS_COLOR,
          gasDensity: 'light',
          gasIntensity: 0.4,
          deltaTemp: 0,
          pH: 7.0,
          observation: `${noble.name} (${noble.sym}) has a filled valence shell and remains chemically inert.`,
          hazardAlert: null,
        });
      }

      // Order cation (lower electronegativity / metal) first, anion (higher electronegativity / nonmetal) second
      const enA = elA.electronegativity ?? 1.5;
      const enB = elB.electronegativity ?? 1.5;
      const [first, second] = enA <= enB ? [elA, elB] : [elB, elA];

      const isFirstMetal = ['alkali', 'alkaline', 'metal', 'transition', 'lanthanide', 'actinide'].includes(
        first.category,
      );
      const isSecondMetal = ['alkali', 'alkaline', 'metal', 'transition', 'lanthanide', 'actinide'].includes(
        second.category,
      );

      // Two metals -> Metallic Alloy (physical/intermetallic)
      if (isFirstMetal && isSecondMetal) {
        const alloyFormula = `${first.sym}-${second.sym}`;
        return buildResult({
          matched: true,
          reactionType: 'Intermetallic Alloy Formation',
          equation: `${first.sym}(s) + ${second.sym}(s) → ${alloyFormula} (Alloy)`,
          productFormula: alloyFormula,
          productName: `${first.name}–${second.name} Alloy`,
          consumedReactants: [first.sym, second.sym],
          resultingContents: [alloyFormula],
          phase: 'Solid',
          colorHex: '#94a3b8',
          solidColorHex: '#cbd5e1',
          solidMorphology: 'metallic',
          hasPrecipitate: false,
          gasActive: false,
          deltaTemp: 5,
          pH: 7.0,
          observation: `${first.name} and ${second.name} formed a metallic-bonded ${alloyFormula} solid solution.`,
          hazardAlert: null,
        });
      }

      // Metal + Nonmetal/Halogen/Metalloid -> True stoichiometric ionic/covalent compound
      const v1 = elementValence(first);
      const v2 = elementValence(second);
      const divisor = gcd(v1, v2);
      const count1 = v2 / divisor;
      const count2 = v1 / divisor;

      const asciiFormula = `${first.sym}${count1 > 1 ? count1 : ''}${second.sym}${count2 > 1 ? count2 : ''}`;
      const displayFormula = `${first.sym}${subscriptDigits(count1)}${second.sym}${subscriptDigits(count2)}`;

      // Determine product physical state & naming
      const isHalogen = second.category === 'halogen';
      const isOxygen = second.sym === 'O';
      const isSulfur = second.sym === 'S';
      const isNitrogen = second.sym === 'N';
      const isGasProduct =
        !isFirstMetal &&
        ((first.sym === 'C' && isOxygen) ||
          (first.sym === 'S' && isOxygen) ||
          (first.sym === 'N' && isOxygen) ||
          (first.sym === 'H' && (isHalogen || isSulfur || isNitrogen)));

      const anionSuffix =
        second.sym === 'O'
          ? 'Oxide'
          : second.sym === 'S'
            ? 'Sulfide'
            : second.sym === 'F'
              ? 'Fluoride'
              : second.sym === 'Cl'
                ? 'Chloride'
                : second.sym === 'Br'
                  ? 'Bromide'
                  : second.sym === 'I'
                    ? 'Iodide'
                    : second.sym === 'N'
                      ? 'Nitride'
                      : second.sym === 'P'
                        ? 'Phosphide'
                        : second.sym === 'C'
                          ? 'Carbide'
                          : `${second.name} Compound`;

      const productPhase: PhysicalPhase = isGasProduct
        ? 'Gas'
        : asciiFormula === 'H2O'
          ? 'Liquid'
          : 'Solid';

      const productColor =
        asciiFormula === 'CuO' || asciiFormula === 'FeS' || asciiFormula === 'Ag2S'
          ? '#1e293b'
          : asciiFormula === 'Fe2O3' || asciiFormula === 'FeO'
            ? '#991b1b'
            : asciiFormula === 'CuCl2'
              ? '#0d9488'
              : asciiFormula === 'PbI2'
                ? '#eab308'
                : isHalogen && isFirstMetal
                  ? '#f8fafc'
                  : isOxygen && isFirstMetal
                    ? '#e2e8f0'
                    : '#cbd5e1';

      return buildResult({
        matched: true,
        reactionType: isGasProduct
          ? 'Gas-Phase Covalent Synthesis'
          : isFirstMetal
            ? 'Ionic Binary Synthesis'
            : 'Covalent Synthesis',
        equation: `${count1 > 1 ? count1 : ''}${first.sym} + ${count2 > 1 ? count2 : ''}${second.sym} → ${displayFormula}(${productPhase === 'Gas' ? 'g' : productPhase === 'Liquid' ? 'l' : 's'})`,
        productFormula: asciiFormula,
        productName: `${first.name} ${anionSuffix} (${displayFormula})`,
        consumedReactants: [first.sym, second.sym],
        resultingContents: [asciiFormula],
        phase: productPhase,
        colorHex: productPhase === 'Gas' ? NEUTRAL_GAS_COLOR : productColor,
        solidColorHex: productColor,
        solidMorphology: isHalogen ? 'salt' : 'powder',
        hasPrecipitate: false,
        gasActive: productPhase === 'Gas',
        gasColorHex: NEUTRAL_GAS_COLOR,
        gasDensity: second.atomicMass > 18 || first.atomicMass > 18 ? 'heavy' : 'light',
        gasIntensity: 0.75,
        deltaTemp: isFirstMetal && (isHalogen || isOxygen) ? 35 : 15,
        pH: asciiFormula === 'CO2' || asciiFormula === 'SO2' ? 4.2 : 7.0,
        observation: `Stoichiometric synthesis formed ${first.name} ${anionSuffix} (${displayFormula}) in ${productPhase} phase.`,
      });
    }
  }

  // 15. Created Compound + H2O (Dissolution or Insoluble Suspension)
  if (hasH2O && unique.length === 2) {
    const compound = unique.find((x) => x !== 'H2O')!;
    const insoluble = [
      'AgCl', 'AgBr', 'AgI', 'BaSO4', 'PbI2', 'PbCl2', 'CaCO3',
      'FeS', 'Cu(OH)2', 'Fe(OH)3', 'Al2O3', 'MgO', 'Fe2O3', 'ZnS', 'CuO',
    ];
    if (insoluble.includes(compound) || compound.includes('-')) {
      return buildResult({
        matched: true,
        reactionType: 'Aqueous Suspension',
        equation: `${compound}(s) + H₂O(l) → ${compound}(s) ↓ (Insoluble)`,
        productFormula: compound,
        productName: `Insoluble ${compound} in Water`,
        consumedReactants: [],
        resultingContents: [compound, 'H2O'],
        phase: 'Mixed',
        colorHex: '#bae6fd',
        solidColorHex: compound === 'PbI2' ? '#eab308' : compound === 'FeS' ? '#1e293b' : '#f8fafc',
        solidMorphology: 'precipitate',
        hasPrecipitate: true,
        gasActive: false,
        deltaTemp: 0,
        pH: 7.0,
        observation: `${compound} has negligible solubility in water and remains settled as a solid sediment.`,
      });
    }

    const isAcid = compound === 'HCl' || compound === 'H2SO4' || compound === 'HNO3';
    const isBase = compound === 'NaOH' || compound === 'KOH' || compound === 'LiOH';
    return buildResult({
      matched: true,
      reactionType: 'Aqueous Dissolution',
      equation: `${compound} + H₂O(l) → ${compound}(aq)`,
      productFormula: compound,
      productName: `Aqueous ${compound}`,
      consumedReactants: [compound],
      resultingContents: [compound, 'H2O'],
      phase: 'Liquid',
      colorHex: compound.includes('Cu') ? '#0284c7' : compound.includes('Fe') ? '#86efac' : '#93c5fd',
      hasPrecipitate: false,
      gasActive: false,
      deltaTemp: 2,
      pH: isAcid ? 1.2 : isBase ? 13.0 : 7.0,
      observation: `${compound} dissociated cleanly into solvated aqueous ions.`,
    });
  }

  // 16. Remaining compatible mixtures / multi-step salt metathesis
  if (unique.includes('NaCl') && unique.includes('AgNO3')) {
    return buildResult({
      matched: true,
      reactionType: 'Silver Chloride Precipitation',
      equation: 'NaCl(aq) + AgNO₃(aq) → AgCl(s) ↓ + NaNO₃(aq)',
      productFormula: 'AgCl',
      productName: 'Silver Chloride Precipitate',
      consumedReactants: ['NaCl', 'AgNO3'],
      resultingContents: ['AgCl', 'NaNO3', 'H2O'],
      phase: 'Mixed',
      colorHex: '#dbeafe',
      solidColorHex: '#f8fafc',
      solidMorphology: 'precipitate',
      hasPrecipitate: true,
      gasActive: false,
      deltaTemp: 3,
      pH: 7.0,
      observation: 'White AgCl(s) precipitate formed immediately upon mixing NaCl with AgNO₃.',
      hazardAlert: null,
    });
  }

  // Fallback for truly non-reacting salt/reagent combinations -> Honest NR
  const summaryLabel = unique.join(' + ');
  const hasAnyLiquid = unique.some((u) => ['H2O', 'HCl', 'NaOH', 'AgNO3', 'Pb(NO3)2', 'KI', 'BaCl2', 'Na2SO4', 'H2SO4', 'H2O2'].includes(u));
  const hasAnyGas = unique.some((u) => getElementBySymbol(u)?.defaultPhase === 'Gas' || u === 'NH3');
  return buildResult({
    matched: false,
    reactionType: 'Physical Mixture (No Reaction)',
    equation: `${summaryLabel} → No Reaction (NR)`,
    productFormula: unique[unique.length - 1],
    productName: `Physical Mixture (${unique.join(', ')})`,
    consumedReactants: [],
    resultingContents: unique,
    phase: hasAnyGas && hasAnyLiquid ? 'Mixed' : hasAnyLiquid ? 'Liquid' : hasAnyGas ? 'Gas' : 'Solid',
    colorHex: '#94a3b8',
    solidColorHex: '#cbd5e1',
    solidMorphology: 'powder',
    hasPrecipitate: false,
    gasActive: hasAnyGas,
    gasColorHex: NEUTRAL_GAS_COLOR,
    gasDensity: 'light',
    gasIntensity: 0.5,
    deltaTemp: 0,
    pH: 7.0,
    observation: `No thermodynamic driving force (no precipitate, gas evolution, redox, or acid–base transfer) between ${summaryLabel}.`,
  });
}
