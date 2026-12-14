import type { HazardWashProtocol, ReagentSpec } from '../types/chemistry.ts';

export const NEUTRAL_GAS_COLOR = '#dce3ec';

export const QUICK_REAGENTS: ReagentSpec[] = [
  {
    id: 'H2O',
    symbol: 'H2O',
    name: 'Distilled Water',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 50,
    colorHex: '#38bdf8',
    pH: 7.0,
    molarMass: 18.015,
    description: 'Polar protic solvent (pH 7.0) for aqueous dissolution and hydrolysis.',
  },
  {
    id: 'HCl',
    symbol: 'HCl',
    name: 'Hydrochloric Acid (1 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 25,
    colorHex: '#dbeafe',
    pH: 1.0,
    molarMass: 36.46,
    description: 'Strong monoprotic mineral acid; neutralizes bases and reacts with active metals.',
    isDangerous: true,
    hazardSummary: 'Corrosive strong acid (pH ~1.0); causes chemical burns on skin and eyes.',
    washDownProtocol:
      'Neutralize slowly with sodium bicarbonate (NaHCO₃) powder or dilute Na₂CO₃ until effervescence stops and pH reads 6.5–7.5, then flush with copious water.',
  },
  {
    id: 'NaOH',
    symbol: 'NaOH',
    name: 'Sodium Hydroxide (1 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 25,
    colorHex: '#e2e8f0',
    pH: 13.5,
    molarMass: 40.0,
    description: 'Strong caustic alkali base; precipitates insoluble metal hydroxides.',
    isDangerous: true,
    hazardSummary: 'Caustic strong base (pH ~13.5); saponifies tissue lipids and severely irritates eyes.',
    washDownProtocol:
      'Neutralize carefully with dilute citric acid or 5% acetic acid (vinegar) until pH reaches 7.0, then wash down thoroughly with running water.',
  },
  {
    id: 'CuSO4',
    symbol: 'CuSO4',
    name: 'Copper(II) Sulfate',
    phase: 'Solid',
    defaultUnit: 'g',
    defaultAmount: 5,
    colorHex: '#0284c7',
    solidMorphology: 'crystals',
    pH: 4.5,
    molarMass: 159.61,
    description: 'Triclinic blue crystalline salt; forms azure [Cu(H₂O)₆]²⁺ complex in water.',
  },
  {
    id: 'AgNO3',
    symbol: 'AgNO3',
    name: 'Silver Nitrate (0.5 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 20,
    colorHex: '#e0f2fe',
    pH: 5.8,
    molarMass: 169.87,
    description: 'Analytical halide reagent precipitating AgCl(s), AgBr(s), or AgI(s).',
  },
  {
    id: 'Pb(NO3)2',
    symbol: 'Pb(NO3)2',
    name: 'Lead(II) Nitrate (0.5 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 20,
    colorHex: '#e2e8f0',
    pH: 4.8,
    molarMass: 331.2,
    description: 'Heavy-metal nitrate solution; forms golden-yellow PbI₂(s) crystals with iodide.',
    isDangerous: true,
    hazardSummary: 'Toxic heavy-metal Pb²⁺ salt and oxidizer; bioaccumulative environmental hazard.',
    washDownProtocol:
      'Do NOT flush down drain. Precipitate remaining Pb²⁺ with sodium sulfate (Na₂SO₄) to form insoluble PbSO₄, collect filtrate into heavy-metal waste container, and wipe bench with wet paper towels.',
  },
  {
    id: 'KI',
    symbol: 'KI',
    name: 'Potassium Iodide (1 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 20,
    colorHex: '#f1f5f9',
    pH: 7.0,
    molarMass: 166.0,
    description: 'Clear ionic iodide source for precipitation and redox testing.',
  },
  {
    id: 'BaCl2',
    symbol: 'BaCl2',
    name: 'Barium Chloride (0.5 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 20,
    colorHex: '#e2e8f0',
    pH: 6.5,
    molarMass: 208.23,
    description: 'Analytical sulfate test reagent; forms dense white BaSO₄(s) precipitate.',
    isDangerous: true,
    hazardSummary: 'Soluble barium (Ba²⁺) salt is acutely toxic if ingested.',
    washDownProtocol:
      'Detoxify soluble Ba²⁺ by adding excess sodium sulfate (Na₂SO₄) to convert it into inert, insoluble BaSO₄ precipitate before disposal in solid chemical waste.',
  },
  {
    id: 'Na2SO4',
    symbol: 'Na2SO4',
    name: 'Sodium Sulfate (0.5 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 20,
    colorHex: '#e0f2fe',
    pH: 7.0,
    molarMass: 142.04,
    description: 'Neutral sulfate source for barium precipitation and heavy-metal stabilization.',
  },
  {
    id: 'CaCO3',
    symbol: 'CaCO3',
    name: 'Calcium Carbonate',
    phase: 'Solid',
    defaultUnit: 'g',
    defaultAmount: 5,
    colorHex: '#f8fafc',
    solidMorphology: 'powder',
    pH: 8.5,
    molarMass: 100.09,
    description: 'Chalk/limestone powder; effervesces CO₂(g) with acids and decomposes above 825°C.',
  },
  {
    id: 'NaHCO3',
    symbol: 'NaHCO3',
    name: 'Sodium Bicarbonate',
    phase: 'Solid',
    defaultUnit: 'g',
    defaultAmount: 5,
    colorHex: '#f8fafc',
    solidMorphology: 'powder',
    pH: 8.3,
    molarMass: 84.01,
    description: 'Amphoteric acid-spill neutralizer; yields CO₂(g) + H₂O + salt upon acid contact.',
  },
  {
    id: 'H2SO4',
    symbol: 'H2SO4',
    name: 'Sulfuric Acid (1 M)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 25,
    colorHex: '#e2e8f0',
    pH: 0.8,
    molarMass: 98.08,
    description: 'Strong diprotic mineral acid and dehydrating agent.',
    isDangerous: true,
    hazardSummary: 'Strongly corrosive diprotic acid (pH < 1); exothermic hydration.',
    washDownProtocol:
      'Never add water to concentrated acid directly. Neutralize spill perimeter with NaHCO₃ or CaCO₃ until fizzing ceases, confirm pH 6.5–8.0, then rinse with abundant cold water.',
  },
  {
    id: 'NH3',
    symbol: 'NH3',
    name: 'Ammonia Solution / Gas',
    phase: 'Gas',
    defaultUnit: 'mL',
    defaultAmount: 25,
    colorHex: NEUTRAL_GAS_COLOR,
    pH: 11.2,
    molarMass: 17.03,
    description: 'Pungent alkaline gas / weak base forming deep-blue [Cu(NH₃)₄]²⁺ complexes.',
    isDangerous: true,
    hazardSummary: 'Irritating, toxic alkaline vapor; respiratory and ocular hazard.',
    washDownProtocol:
      'Keep Watch Glass Lid sealed, vent inside fume hood, scrub/neutralize alkaline vapor with dilute boric acid or citric acid solution, and flush aqueous residue with plenty of water.',
  },
  {
    id: 'H2O2',
    symbol: 'H2O2',
    name: 'Hydrogen Peroxide (6%)',
    phase: 'Liquid',
    defaultUnit: 'mL',
    defaultAmount: 30,
    colorHex: '#dbeafe',
    pH: 6.2,
    molarMass: 34.01,
    description: 'Peroxide oxidizer; decomposes into H₂O + O₂(g) upon heating or MnO₂ catalysis.',
  },
];

export function evaluateDangerProtocol(
  formula: string,
  phase: string,
  pH: number,
  extraContents: string[] = [],
): HazardWashProtocol | null {
  const f = formula.toUpperCase();
  const joined = [f, ...extraContents.map((c) => c.toUpperCase())].join(' ');

  if (/\bCL2\b|CHLORINE|COCl2|FOSGENE/.test(joined) && !joined.includes('NACL') && !joined.includes('CACL2') && !joined.includes('MGCL2') && !joined.includes('FECL2') && !joined.includes('BACL2')) {
    return {
      isDangerous: true,
      hazardLevel: 'Severe',
      compound: formula,
      hazardType: 'Toxic Oxidizing Gas',
      summary: `${formula} is a corrosive, pulmonary-irritant halogen gas.`,
      neutralizingAgent: 'Dilute Sodium Thiosulfate (Na₂S₂O₃) + Sodium Bicarbonate (NaHCO₃) Scrubber',
      washDownProtocol:
        'Keep Watch Glass Lid sealed immediately. Vent inside a fume hood and bubble or wash gas through dilute Na₂S₂O₃ / NaOH scrubber solution to reduce Cl₂ into harmless chloride ions before flushing.',
      neutralizedResult: 'Reduced to inert aqueous NaCl + Na₂SO₄ (pH 7.0)',
    };
  }

  if (/\bBR2\b|BROMINE|\bF2\b|FLUORINE/.test(joined)) {
    return {
      isDangerous: true,
      hazardLevel: 'Severe',
      compound: formula,
      hazardType: 'Corrosive Halogen Vapor',
      summary: `${formula} releases dense, tissue-damaging halogen vapor.`,
      neutralizingAgent: 'Sodium Thiosulfate (Na₂S₂O₃) Neutralizing Wash',
      washDownProtocol:
        'Seal lid and work in fume hood. Quench liquid/vapor slowly with cold 10% sodium thiosulfate (Na₂S₂O₃) solution until colorless, verify neutral pH, then wash down.',
      neutralizedResult: 'Quenched to harmless halide solution (pH 7.0)',
    };
  }

  if (/\bSO2\b|\bH2S\b|\bNO2\b|SO₂|H₂S|NO₂/.test(joined)) {
    return {
      isDangerous: true,
      hazardLevel: 'Hazardous',
      compound: formula,
      hazardType: 'Toxic Acidic Gas',
      summary: `${formula} forms acidic, respiratory-irritant gas fumes.`,
      neutralizingAgent: 'Dilute Sodium Bicarbonate (NaHCO₃) or Dilute NaOH Scrubber',
      washDownProtocol:
        'Cover vessel with Watch Glass Lid, vent via fume hood, and pass fumes through dilute NaHCO₃ or NaOH scrubber solution to trap gas as neutral sulfite/nitrate salt, then flush.',
      neutralizedResult: 'Scrubbed to neutral aqueous salt solution (pH 7.2)',
    };
  }

  if (/\bNH3\b|NH₃/.test(joined)) {
    return {
      isDangerous: true,
      hazardLevel: 'Hazardous',
      compound: formula,
      hazardType: 'Caustic Alkaline Vapor',
      summary: `${formula} releases pungent alkaline ammonia gas irritating eyes and lungs.`,
      neutralizingAgent: 'Dilute Citric Acid or 2% Boric Acid Wash',
      washDownProtocol:
        'Seal Watch Glass Lid, transfer under fume hood, neutralize alkaline solution with dilute citric or acetic acid until pH 7.0, and wash down with copious water.',
      neutralizedResult: 'Neutralized to ammonium citrate aqueous solution (pH 7.0)',
    };
  }

  if (/PB|LEAD|PBI2|PB\(NO3\)2|HG|CD|AS|TL|BA\(OH\)2|BACL2/.test(joined) && !joined.includes('BASO4')) {
    return {
      isDangerous: true,
      hazardLevel: 'Severe',
      compound: formula,
      hazardType: 'Toxic Heavy-Metal Compound',
      summary: `${formula} contains toxic heavy-metal ions (Pb²⁺ / Ba²⁺ / Hg²⁺ / Cd²⁺ / As).`,
      neutralizingAgent: 'Sodium Sulfate (Na₂SO₄) Precipitation + Hazardous Waste Capture',
      washDownProtocol:
        'Do NOT pour down sink drain. Add excess Na₂SO₄ to precipitate dissolved metal ions as insoluble sulfate, filter solid into labeled Inorganic Heavy-Metal Waste container, and wet-wipe bench.',
      neutralizedResult: 'Stabilized as insoluble precipitate for hazardous waste recovery',
    };
  }

  if (
    /\bHCL\b|\bH2SO4\b|\bHNO3\b|\bHF\b|HNO₃|H₂SO₄/.test(joined) ||
    (phase !== 'Empty' && pH <= 2.5)
  ) {
    return {
      isDangerous: true,
      hazardLevel: 'Hazardous',
      compound: formula,
      hazardType: 'Corrosive Strong Acid',
      summary: `${formula} is strongly acidic (pH ${pH.toFixed(1)}) and corrosive to skin, eyes, and metals.`,
      neutralizingAgent: 'Sodium Bicarbonate (NaHCO₃) Powder / Solution',
      washDownProtocol:
        'Add Sodium Bicarbonate (NaHCO₃) slowly in small portions while stirring until CO₂ fizzing ceases and pH stabilizes at 6.5–7.5, then wash down with running water.',
      neutralizedResult: 'Neutralized to aqueous salt + CO₂ + H₂O (pH 7.0)',
    };
  }

  if (
    /\bNAOH\b|\bKOH\b|\bLIOH\b|\bRB|\bCS|\bNA2O\b|\bK2O\b/.test(joined) ||
    (phase !== 'Empty' && pH >= 11.5)
  ) {
    return {
      isDangerous: true,
      hazardLevel: 'Hazardous',
      compound: formula,
      hazardType: 'Caustic Strong Alkali',
      summary: `${formula} is strongly alkaline (pH ${pH.toFixed(1)}) and causes caustic chemical burns.`,
      neutralizingAgent: 'Dilute Citric Acid / 5% Acetic Acid Solution',
      washDownProtocol:
        'Neutralize gradually with dilute citric acid or 5% acetic acid while monitoring pH until it reaches 7.0, then rinse vessel and surfaces thoroughly with cold water.',
      neutralizedResult: 'Neutralized to benign sodium/potassium salt solution (pH 7.0)',
    };
  }

  if (/\bNA\b|\bK\b|\bLI\b|\bCA\b/.test(joined) && !joined.includes('NACL') && !joined.includes('NA2SO4') && !joined.includes('NAHCO3') && !joined.includes('NAOH') && !joined.includes('CACL2') && !joined.includes('CACO3')) {
    if (['NA', 'K', 'LI', 'RB', 'CS', 'FR'].some((m) => extraContents.includes(m) || f === m)) {
      return {
        isDangerous: true,
        hazardLevel: 'Severe',
        compound: formula,
        hazardType: 'Water-Reactive Alkali Metal',
        summary: `${formula} reacts vigorously with moisture to release flammable H₂ gas and caustic hydroxide.`,
        neutralizingAgent: 'Isopropanol / Tert-Butanol Quench (Never Direct Water Dump)',
        washDownProtocol:
          'Never dump bulk alkali metal into sink water. Quench small scraps slowly in dry isopropanol under fume hood until bubbling stops, dilute cautiously, then neutralize resulting alkoxide with dilute acid to pH 7.0.',
        neutralizedResult: 'Safely quenched and neutralized to pH 7.0',
      };
    }
  }

  return null;
}
