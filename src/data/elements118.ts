import type { ElementCategory, ElementData, ElementNatureStatus } from '../types/chemistry.ts';

interface RawEl {
  num: number;
  sym: string;
  name: string;
  group: number;
  period: number;
  val: number;
  mass: number;
  en: number | null;
  cat: ElementCategory;
  phase: 'Solid' | 'Liquid' | 'Gas';
  color: string;
  nature: ElementNatureStatus;
  compound: string;
  form: string;
  extract?: string;
  noExtract?: string;
  summary: string;
}

const RAW_ELEMENTS: RawEl[] = [
  {
    num: 1, sym: 'H', name: 'Hydrogen', group: 1, period: 1, val: 1, mass: 1.008, en: 2.2,
    cat: 'nonmetal', phase: 'Gas', color: '#dce3ec', nature: 'combined_extractable',
    compound: 'Water (H₂O) & Hydrocarbons (CH₄)', form: 'Combined in oceans, biomass, and trace upper-atmosphere H₂',
    extract: 'Electrolysis of water (2H₂O → 2H₂ + O₂) or steam methane reforming (CH₄ + H₂O → CO + 3H₂).',
    summary: 'Lightest element; forms diatomic H₂ gas and polar covalent bonds in water and acids.'
  },
  {
    num: 2, sym: 'He', name: 'Helium', group: 18, period: 1, val: 0, mass: 4.0026, en: null,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Monatomic Helium (He)', form: 'Standalone monatomic gas trapped in natural gas reservoirs',
    summary: 'Inert noble gas with a filled 1s² shell; forms no stable compounds under standard conditions.'
  },
  {
    num: 3, sym: 'Li', name: 'Lithium', group: 1, period: 2, val: 1, mass: 6.94, en: 0.98,
    cat: 'alkali', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Spodumene (LiAl(SiO₃)₂) & Lithium Brine (LiCl)', form: 'Ionic silicate minerals and dissolved Li⁺ salts',
    extract: 'Downs-type electrolysis of molten LiCl–KCl eutectic mixture at ~450°C.',
    summary: 'Least dense solid metal; reacts vigorously with water to yield LiOH and H₂.'
  },
  {
    num: 4, sym: 'Be', name: 'Beryllium', group: 2, period: 2, val: 2, mass: 9.0122, en: 1.57,
    cat: 'alkaline', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Beryl (Be₃Al₂(SiO₃)₆) & Bertrandite', form: 'Crystalline silicate minerals',
    extract: 'Conversion to BeF₂ followed by magnesium reduction (BeF₂ + Mg → Be + MgF₂) at 1300°C.',
    summary: 'Stiff, lightweight alkaline-earth metal transparent to X-rays.'
  },
  {
    num: 5, sym: 'B', name: 'Boron', group: 13, period: 2, val: 3, mass: 10.81, en: 2.04,
    cat: 'metalloid', phase: 'Solid', color: '#475569', nature: 'combined_extractable',
    compound: 'Borax (Na₂B₄O₇·10H₂O) & Kernite', form: 'Evaporite borate salt crystals',
    extract: 'Acidification to B₂O₃ followed by magnesium reduction (B₂O₃ + 3Mg → 2B + 3MgO).',
    summary: 'Hard metalloid forming covalent networks and electron-deficient boranes.'
  },
  {
    num: 6, sym: 'C', name: 'Carbon', group: 14, period: 2, val: 4, mass: 12.011, en: 2.55,
    cat: 'nonmetal', phase: 'Solid', color: '#334155', nature: 'native',
    compound: 'Graphite & Diamond (C)', form: 'Standalone native covalent network solid (also in CO₂ & carbonates)',
    summary: 'Tetravalent backbone of organic chemistry; exists natively as graphite and diamond.'
  },
  {
    num: 7, sym: 'N', name: 'Nitrogen', group: 15, period: 2, val: 3, mass: 14.007, en: 3.04,
    cat: 'nonmetal', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Diatomic Nitrogen (N₂)', form: 'Standalone diatomic gas making up 78% of Earth’s atmosphere',
    summary: 'Triple-bonded N≡N gas; remarkably unreactive at room temperature.'
  },
  {
    num: 8, sym: 'O', name: 'Oxygen', group: 16, period: 2, val: 2, mass: 15.999, en: 3.44,
    cat: 'nonmetal', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Dioxygen (O₂)', form: 'Standalone diatomic gas (21% of atmosphere) and oxide minerals',
    summary: 'Essential oxidizer supporting combustion and cellular respiration.'
  },
  {
    num: 9, sym: 'F', name: 'Fluorine', group: 17, period: 2, val: 1, mass: 18.998, en: 3.98,
    cat: 'halogen', phase: 'Gas', color: '#dce3ec', nature: 'combined_extractable',
    compound: 'Fluorite (CaF₂) & Cryolite (Na₃AlF₆)', form: 'Ionic fluoride minerals; far too reactive to exist uncombined',
    extract: 'Moissan electrolysis of anhydrous HF dissolved in molten KHF₂ in a Monel/steel cell.',
    summary: 'Most electronegative and chemically reactive element on the periodic table.'
  },
  {
    num: 10, sym: 'Ne', name: 'Neon', group: 18, period: 2, val: 0, mass: 20.180, en: null,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Monatomic Neon (Ne)', form: 'Standalone monatomic trace gas in the atmosphere',
    summary: 'Inert noble gas emitting characteristic red-orange glow in discharge tubes.'
  },
  {
    num: 11, sym: 'Na', name: 'Sodium', group: 1, period: 3, val: 1, mass: 22.990, en: 0.93,
    cat: 'alkali', phase: 'Solid', color: '#e2e8f0', nature: 'combined_extractable',
    compound: 'Halite (NaCl) & Trona (Na₃(CO₃)(HCO₃)·2H₂O)', form: 'Ionic chloride salt crystals and ocean Na⁺ ions',
    extract: 'Downs process: electrolysis of molten NaCl + CaCl₂ at 600°C in an inert atmosphere.',
    summary: 'Soft silvery alkali metal; oxidizes rapidly in air and reacts exothermically with water.'
  },
  {
    num: 12, sym: 'Mg', name: 'Magnesium', group: 2, period: 3, val: 2, mass: 24.305, en: 1.31,
    cat: 'alkaline', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Dolomite (CaMg(CO₃)₂) & Magnesite (MgCO₃)', form: 'Carbonate rock and seawater Mg²⁺ salts',
    extract: 'Pidgeon silicothermic reduction of MgO or electrolysis of molten anhydrous MgCl₂.',
    summary: 'Lightweight structural metal that burns with intense white light in oxygen.'
  },
  {
    num: 13, sym: 'Al', name: 'Aluminum', group: 13, period: 3, val: 3, mass: 26.982, en: 1.61,
    cat: 'metal', phase: 'Solid', color: '#d1d5db', nature: 'combined_extractable',
    compound: 'Bauxite (Al₂O₃·xH₂O)', form: 'Hydrated aluminum oxide ore',
    extract: 'Bayer purification to Al₂O₃ followed by Hall–Héroult electrolysis in molten cryolite (Na₃AlF₆).',
    summary: 'Most abundant crustal metal; protected by a self-healing Al₂O₃ passivation layer.'
  },
  {
    num: 14, sym: 'Si', name: 'Silicon', group: 14, period: 3, val: 4, mass: 28.085, en: 1.9,
    cat: 'metalloid', phase: 'Solid', color: '#64748b', nature: 'combined_extractable',
    compound: 'Quartz / Silica (SiO₂) & Silicates', form: 'Covalent silicate rocks and sand',
    extract: 'Carbothermic reduction of silica with coke in an electric arc furnace (SiO₂ + 2C → Si + 2CO).',
    summary: 'Diamond-cubic semiconductor forming the basis of microelectronics and silicate geology.'
  },
  {
    num: 15, sym: 'P', name: 'Phosphorus', group: 15, period: 3, val: 5, mass: 30.974, en: 2.19,
    cat: 'nonmetal', phase: 'Solid', color: '#b91c1c', nature: 'combined_extractable',
    compound: 'Apatite (Ca₅(PO₄)₃(F,Cl,OH))', form: 'Calcium phosphate mineral ore',
    extract: 'Electric-furnace reduction with silica and carbon (2Ca₃(PO₄)₂ + 6SiO₂ + 10C → 6CaSiO₃ + 10CO + P₄).',
    summary: 'Reactive nonmetal with white (pyrophoric P₄) and red polymeric allotropes.'
  },
  {
    num: 16, sym: 'S', name: 'Sulfur', group: 16, period: 3, val: 2, mass: 32.06, en: 2.58,
    cat: 'nonmetal', phase: 'Solid', color: '#eab308', nature: 'native',
    compound: 'Native Sulfur (S₈)', form: 'Standalone yellow orthorhombic crystals near volcanic fumaroles',
    summary: 'Yellow molecular S₈ solid; burns in O₂ to form sulfur dioxide gas.'
  },
  {
    num: 17, sym: 'Cl', name: 'Chlorine', group: 17, period: 3, val: 1, mass: 35.45, en: 3.16,
    cat: 'halogen', phase: 'Gas', color: '#dce3ec', nature: 'combined_extractable',
    compound: 'Halite (NaCl) & Sylvite (KCl)', form: 'Dissolved oceanic chloride ions and evaporite halide salts',
    extract: 'Chloralkali membrane electrolysis of saturated NaCl brine (2NaCl + 2H₂O → Cl₂ + H₂ + 2NaOH).',
    summary: 'Strong oxidizing halogen used in water disinfection and PVC synthesis.'
  },
  {
    num: 18, sym: 'Ar', name: 'Argon', group: 18, period: 3, val: 0, mass: 39.948, en: null,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Monatomic Argon (Ar)', form: 'Standalone monatomic gas (0.93% of dry air)',
    summary: 'Third most abundant atmospheric gas; widely used as an inert shielding blanket.'
  },
  {
    num: 19, sym: 'K', name: 'Potassium', group: 1, period: 4, val: 1, mass: 39.098, en: 0.82,
    cat: 'alkali', phase: 'Solid', color: '#e2e8f0', nature: 'combined_extractable',
    compound: 'Sylvite (KCl) & Carnallite (KMgCl₃·6H₂O)', form: 'Evaporite potassium chloride salts',
    extract: 'High-temperature sodium reduction of molten KCl at 850°C (KCl + Na ⇌ NaCl + K↑).',
    summary: 'Highly electropositive alkali metal; ignites hydrogen with a lilac flame on water.'
  },
  {
    num: 20, sym: 'Ca', name: 'Calcium', group: 2, period: 4, val: 2, mass: 40.078, en: 1.0,
    cat: 'alkaline', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Limestone / Calcite (CaCO₃) & Gypsum (CaSO₄·2H₂O)', form: 'Sedimentary carbonate and sulfate minerals',
    extract: 'Aluminothermic reduction of CaO in vacuum or electrolysis of molten CaCl₂.',
    summary: 'Essential structural cation in bone and minerals; reacts steadily with water.'
  },
  {
    num: 21, sym: 'Sc', name: 'Scandium', group: 3, period: 4, val: 3, mass: 44.956, en: 1.36,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Thortveitite ((Sc,Y)₂Si₂O₇)', form: 'Rare silicate & trace uranium-refining ore',
    extract: 'Conversion of Sc₂O₃ to ScF₃ followed by reduction with calcium metal.',
    summary: 'Lightweight rare-earth transition metal used in aerospace aluminum-scandium alloys.'
  },
  {
    num: 22, sym: 'Ti', name: 'Titanium', group: 4, period: 4, val: 4, mass: 47.867, en: 1.54,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Rutile (TiO₂) & Ilmenite (FeTiO₃)', form: 'Oxide mineral sands',
    extract: 'Kroll process: carbochlorination to TiCl₄ followed by reduction with molten magnesium.',
    summary: 'High strength-to-weight corrosion-resistant transition metal.'
  },
  {
    num: 23, sym: 'V', name: 'Vanadium', group: 5, period: 4, val: 5, mass: 50.942, en: 1.63,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Vanadinite (Pb₅(VO₄)₃Cl) & Titanomagnetite', form: 'Vanadate ores and iron-slag oxides',
    extract: 'Calciothermic reduction of V₂O₅ in a sealed steel bomb vessel.',
    summary: 'Multivalent transition metal famous for colorful +2/+3/+4/+5 oxidation states.'
  },
  {
    num: 24, sym: 'Cr', name: 'Chromium', group: 6, period: 4, val: 3, mass: 51.996, en: 1.66,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Chromite (FeCr₂O₄)', form: 'Spinel iron-chromium oxide ore',
    extract: 'Aluminothermic reduction of Cr₂O₃ (Cr₂O₃ + 2Al → 2Cr + Al₂O₃) or electrolysis of Cr(III) sulfate.',
    summary: 'Hard, lustrous metal conferring stainless steel its passive oxide protection.'
  },
  {
    num: 25, sym: 'Mn', name: 'Manganese', group: 7, period: 4, val: 2, mass: 54.938, en: 1.55,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Pyrolusite (MnO₂) & Rhodochrosite (MnCO₃)', form: 'Oxide nodules and carbonate ores',
    extract: 'Aluminothermic reduction of Mn₃O₄ or electrolytic refining of MnSO₄ solution.',
    summary: 'Hard brittle metal essential in steelmaking and permanganate oxidants.'
  },
  {
    num: 26, sym: 'Fe', name: 'Iron', group: 8, period: 4, val: 3, mass: 55.845, en: 1.83,
    cat: 'transition', phase: 'Solid', color: '#64748b', nature: 'native',
    compound: 'Native Meteoritic Iron / Hematite (Fe₂O₃)', form: 'Occurs natively in iron-nickel meteorites and telluric basalts (mostly mined as Fe₂O₃/Fe₃O₄)',
    summary: 'Ferromagnetic transition metal; forms Fe²⁺/Fe³⁺ salts and rusts in moist oxygen.'
  },
  {
    num: 27, sym: 'Co', name: 'Cobalt', group: 9, period: 4, val: 2, mass: 58.933, en: 1.88,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Cobaltite (CoAsS) & Heterogenite (CoO(OH))', form: 'Sulfide, arsenide, and hydroxide ores',
    extract: 'Hydrometallurgical leaching followed by electrowinning or hydrogen reduction of CoO.',
    summary: 'Ferromagnetic metal imparting deep cobalt blue to glasses and complexes.'
  },
  {
    num: 28, sym: 'Ni', name: 'Nickel', group: 10, period: 4, val: 2, mass: 58.693, en: 1.91,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Awaruite (Ni₃Fe) & Pentlandite ((Fe,Ni)₉S₈)', form: 'Rare native iron-nickel alloy and sulfide ores',
    summary: 'Corrosion-resistant silvery metal used in catalysis and rechargeable cathodes.'
  },
  {
    num: 29, sym: 'Cu', name: 'Copper', group: 11, period: 4, val: 2, mass: 63.546, en: 1.9,
    cat: 'transition', phase: 'Solid', color: '#d97706', nature: 'native',
    compound: 'Native Copper (Cu) & Chalcopyrite (CuFeS₂)', form: 'Standalone metallic dendrites/nuggets in basaltic deposits',
    summary: 'Ductile reddish metal with high electrical conductivity; resists dilute HCl.'
  },
  {
    num: 30, sym: 'Zn', name: 'Zinc', group: 12, period: 4, val: 2, mass: 65.38, en: 1.65,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Sphalerite (ZnS) & Smithsonite (ZnCO₃)', form: 'Sulfide and carbonate mineral ores',
    extract: 'Roasting ZnS to ZnO followed by sulfuric acid leaching and electrowinning (or carbon smelting).',
    summary: 'Amphoteric post-transition/group-12 metal used for galvanizing steel and H₂ generation in acid.'
  },
  {
    num: 31, sym: 'Ga', name: 'Gallium', group: 13, period: 4, val: 3, mass: 69.723, en: 1.81,
    cat: 'metal', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Trace in Bauxite (Al₂O₃) & Sphalerite (ZnS)', form: 'Trace impurity ions in aluminum/zinc ores',
    extract: 'Extracted from Bayer bauxite liquor via fractional precipitation and electrolysis.',
    summary: 'Low-melting metal (29.8°C) that liquefies in the warmth of a gloved hand.'
  },
  {
    num: 32, sym: 'Ge', name: 'Germanium', group: 14, period: 4, val: 4, mass: 72.63, en: 2.01,
    cat: 'metalloid', phase: 'Solid', color: '#64748b', nature: 'combined_extractable',
    compound: 'Germanite & Sphalerite Zinc Flue Dust (GeO₂)', form: 'Oxide/sulfide mineral concentrates',
    extract: 'Chlorination to GeCl₄, hydrolysis to GeO₂, then hydrogen reduction at 650°C.',
    summary: 'Lustrous gray metalloid used in fiber optics and infrared lenses.'
  },
  {
    num: 33, sym: 'As', name: 'Arsenic', group: 15, period: 4, val: 3, mass: 74.922, en: 2.18,
    cat: 'metalloid', phase: 'Solid', color: '#475569', nature: 'native',
    compound: 'Native Arsenic (As) & Arsenopyrite (FeAsS)', form: 'Occasional native botryoidal masses and sulfide ores',
    summary: 'Toxic metalloid used in III–V semiconductors (GaAs).'
  },
  {
    num: 34, sym: 'Se', name: 'Selenium', group: 16, period: 4, val: 2, mass: 78.971, en: 2.55,
    cat: 'nonmetal', phase: 'Solid', color: '#475569', nature: 'native',
    compound: 'Native Selenium & Copper Anode Slimes', form: 'Rare native crystals and selenide impurities in copper sulfide',
    summary: 'Photoconductive chalcogen whose electrical conductivity increases under light.'
  },
  {
    num: 35, sym: 'Br', name: 'Bromine', group: 17, period: 4, val: 1, mass: 79.904, en: 2.96,
    cat: 'halogen', phase: 'Liquid', color: '#7c2d12', nature: 'combined_extractable',
    compound: 'Bromide Brines (NaBr, MgBr₂)', form: 'Dissolved Br⁻ salts in Dead Sea and subterranean brines',
    extract: 'Oxidation of bromide brine using chlorine gas (2Br⁻ + Cl₂ → Br₂ + 2Cl⁻) followed by steam stripping.',
    summary: 'Only nonmetallic element that is liquid at standard room temperature; emits dense fumes.'
  },
  {
    num: 36, sym: 'Kr', name: 'Krypton', group: 18, period: 4, val: 0, mass: 83.798, en: 3.0,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Monatomic Krypton (Kr)', form: 'Standalone monatomic trace gas (~1 ppm in air)',
    summary: 'Heavy noble gas capable of forming KrF₂ under extreme fluorination.'
  },
  {
    num: 37, sym: 'Rb', name: 'Rubidium', group: 1, period: 5, val: 1, mass: 85.468, en: 0.82,
    cat: 'alkali', phase: 'Solid', color: '#e2e8f0', nature: 'combined_extractable',
    compound: 'Lepidolite (K(Li,Al)₃(Al,Si,Rb)₄O₁₀(F,OH)₂)', form: 'Trace alkali ions in mica and pollucite minerals',
    extract: 'Calcium reduction of dry RbCl under vacuum at 750°C.',
    summary: 'Very soft, low-melting alkali metal that ignites spontaneously on air/water contact.'
  },
  {
    num: 38, sym: 'Sr', name: 'Strontium', group: 2, period: 5, val: 2, mass: 87.62, en: 0.95,
    cat: 'alkaline', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Celestine (SrSO₄) & Strontianite (SrCO₃)', form: 'Sulfate and carbonate minerals',
    extract: 'Aluminothermic reduction of SrO in vacuum.',
    summary: 'Alkaline-earth metal famous for crimson pyrotechnic flame emission.'
  },
  {
    num: 39, sym: 'Y', name: 'Yttrium', group: 3, period: 5, val: 3, mass: 88.906, en: 1.22,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Xenotime (YPO₄) & Monazite', form: 'Rare-earth phosphate minerals',
    extract: 'Solvent extraction separation, conversion to YF₃, and calcium metal reduction.',
    summary: 'Rare-earth transition metal used in YAG lasers and YBCO superconductors.'
  },
  {
    num: 40, sym: 'Zr', name: 'Zirconium', group: 4, period: 5, val: 4, mass: 91.224, en: 1.33,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Zircon (ZrSiO₄) & Baddeleyite (ZrO₂)', form: 'Silicate and oxide mineral sands',
    extract: 'Kroll reduction of ZrCl₄ with molten magnesium after hafnium separation.',
    summary: 'Corrosion-resistant metal with very low thermal-neutron absorption cross section.'
  },
  {
    num: 41, sym: 'Nb', name: 'Niobium', group: 5, period: 5, val: 5, mass: 92.906, en: 1.6,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Pyrochlore & Columbite ((Fe,Mn)(Nb,Ta)₂O₆)', form: 'Mixed niobate-tantalate oxide ores',
    extract: 'Aluminothermic reduction of Nb₂O₅ followed by electron-beam refining.',
    summary: 'Ductile refractory metal used in superconducting MRI magnets (NbTi, Nb₃Sn).'
  },
  {
    num: 42, sym: 'Mo', name: 'Molybdenum', group: 6, period: 5, val: 6, mass: 95.95, en: 2.16,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Molybdenite (MoS₂)', form: 'Metallic-luster disulfide mineral flakes',
    extract: 'Roasting MoS₂ to MoO₃ followed by two-stage hydrogen reduction.',
    summary: 'High-melting refractory metal vital to high-strength alloys and nitrogenase enzymes.'
  },
  {
    num: 43, sym: 'Tc', name: 'Technetium', group: 7, period: 5, val: 7, mass: 98, en: 1.9,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Trace U-235 Fission Product / Molybdenum-99 Decay', form: 'No primordial stable deposits; exists only in femtogram uranium fission traces',
    noExtract: 'All isotopes are radioactive (longest half-life 4.2 Myr for ⁹⁸Tc); not extractable as a stable natural mineral reagent and produced synthetically in nuclear reactors.',
    summary: 'Lightest purely radioactive element; ⁹⁹ᵐTc is the workhorse of nuclear medical imaging.'
  },
  {
    num: 44, sym: 'Ru', name: 'Ruthenium', group: 8, period: 5, val: 4, mass: 101.07, en: 2.2,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Native Platinum-Group Alloys & Laurite (RuS₂)', form: 'Occurs natively alloyed with platinum-group metals',
    summary: 'Hard platinum-group catalyst used in olefin metathesis and solar sensitizers.'
  },
  {
    num: 45, sym: 'Rh', name: 'Rhodium', group: 9, period: 5, val: 3, mass: 102.91, en: 2.28,
    cat: 'transition', phase: 'Solid', color: '#e2e8f0', nature: 'native',
    compound: 'Native Platinum-Group Nuggets', form: 'Occurs natively as trace alloy grains in placer platinum',
    summary: 'Highly reflective, corrosion-proof noble metal used in three-way catalytic converters.'
  },
  {
    num: 46, sym: 'Pd', name: 'Palladium', group: 10, period: 5, val: 2, mass: 106.42, en: 2.2,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Native Palladium & Braggite ((Pt,Pd,Ni)S)', form: 'Occurs natively in alluvial platinum-group grains',
    summary: 'Absorbs up to 900× its own volume of hydrogen gas; premier cross-coupling catalyst.'
  },
  {
    num: 47, sym: 'Ag', name: 'Silver', group: 11, period: 5, val: 1, mass: 107.87, en: 1.93,
    cat: 'transition', phase: 'Solid', color: '#f1f5f9', nature: 'native',
    compound: 'Native Silver (Ag) & Acanthite (Ag₂S)', form: 'Standalone metallic wires and crystalline nuggets',
    summary: 'Highest electrical and thermal conductivity of any element; precipitates white AgCl with Cl⁻.'
  },
  {
    num: 48, sym: 'Cd', name: 'Cadmium', group: 12, period: 5, val: 2, mass: 112.41, en: 1.69,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Greenockite (CdS) & rare native grains', form: 'Rarely native; primarily trace cadmium sulfide in zinc ores',
    summary: 'Soft bluish-white heavy metal used in neutron control rods and quantum dots.'
  },
  {
    num: 49, sym: 'In', name: 'Indium', group: 13, period: 5, val: 3, mass: 114.82, en: 1.78,
    cat: 'metal', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Rare Native Indium & Sphalerite Trace', form: 'Extremely rare native grains and trace sulfide ores',
    summary: 'Soft malleable metal producing transparent conductive ITO glass coatings.'
  },
  {
    num: 50, sym: 'Sn', name: 'Tin', group: 14, period: 5, val: 4, mass: 118.71, en: 1.96,
    cat: 'metal', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Cassiterite (SnO₂) & rare native tin', form: 'Rare native placer grains; primarily mined as cassiterite',
    summary: 'Malleable post-transition metal used in lead-free solders and bronze alloys.'
  },
  {
    num: 51, sym: 'Sb', name: 'Antimony', group: 15, period: 5, val: 3, mass: 121.76, en: 2.05,
    cat: 'metalloid', phase: 'Solid', color: '#94a3b8', nature: 'native',
    compound: 'Native Antimony & Stibnite (Sb₂S₃)', form: 'Native crystalline masses and sulfide ore',
    summary: 'Brittle silvery metalloid used in flame-retardant Sb₂O₃ and lead-acid grids.'
  },
  {
    num: 52, sym: 'Te', name: 'Tellurium', group: 16, period: 5, val: 2, mass: 127.6, en: 2.1,
    cat: 'metalloid', phase: 'Solid', color: '#94a3b8', nature: 'native',
    compound: 'Native Tellurium & Calaverite (AuTe₂)', form: 'Occasional native crystals and gold telluride ores',
    summary: 'Silvery chalcogen metalloid critical to CdTe thin-film solar cells.'
  },
  {
    num: 53, sym: 'I', name: 'Iodine', group: 17, period: 5, val: 1, mass: 126.9, en: 2.66,
    cat: 'halogen', phase: 'Solid', color: '#475569', nature: 'combined_extractable',
    compound: 'Lautarite (Ca(IO₃)₂) & Iodide Brines (NaI)', form: 'Dissolved iodate/iodide salts in caliche and kelp/brines',
    extract: 'Reduction of iodate with SO₂ or oxidation of iodide brine with chlorine gas.',
    summary: 'Lustrous dark-violet solid halogen that sublimes gently when heated.'
  },
  {
    num: 54, sym: 'Xe', name: 'Xenon', group: 18, period: 5, val: 0, mass: 131.29, en: 2.6,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'native',
    compound: 'Monatomic Xenon (Xe)', form: 'Standalone monatomic trace gas (~0.09 ppm in air)',
    summary: 'Dense noble gas used in ion thrusters; forms fluorides like XeF₄.'
  },
  {
    num: 55, sym: 'Cs', name: 'Cesium', group: 1, period: 6, val: 1, mass: 132.91, en: 0.79,
    cat: 'alkali', phase: 'Solid', color: '#fde047', nature: 'combined_extractable',
    compound: 'Pollucite ((Cs,Na)₂Al₂Si₄O₁₂·2H₂O)', form: 'Aluminosilicate mineral ore',
    extract: 'Acid digestion to CsCl followed by calcium reduction under high vacuum.',
    summary: 'Gold-tinted alkali metal melting at 28.5°C; defines the SI second via ¹³³Cs hyperfine transitions.'
  },
  {
    num: 56, sym: 'Ba', name: 'Barium', group: 2, period: 6, val: 2, mass: 137.33, en: 0.89,
    cat: 'alkaline', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Barite (BaSO₄) & Witherite (BaCO₃)', form: 'Insoluble sulfate and carbonate minerals',
    extract: 'Carbothermic reduction of barite to BaS, conversion to BaO, and aluminothermic vacuum reduction.',
    summary: 'Heavy alkaline-earth metal; soluble Ba²⁺ is toxic while insoluble BaSO₄ is radio-opaque.'
  },
  {
    num: 57, sym: 'La', name: 'Lanthanum', group: 3, period: 6, val: 3, mass: 138.91, en: 1.1,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite ((Ce,La,Nd,Th)PO₄) & Bastnäsite', form: 'Rare-earth phosphate and fluorocarbonate minerals',
    extract: 'Solvent extraction separation, fluorination to LaF₃, and calcium reduction.',
    summary: 'Prototype lanthanide used in high-refractive camera lenses and NiMH batteries.'
  },
  {
    num: 58, sym: 'Ce', name: 'Cerium', group: 3, period: 6, val: 3, mass: 140.12, en: 1.12,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Bastnäsite ((Ce,La)CO₃F) & Monazite', form: 'Rare-earth mineral ores',
    extract: 'Electrolysis of molten CeCl₃ or calcium reduction of CeF₃.',
    summary: 'Most abundant lanthanide; sparks when struck (ferrocerium flints).'
  },
  {
    num: 59, sym: 'Pr', name: 'Praseodymium', group: 3, period: 6, val: 3, mass: 140.91, en: 1.13,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite & Bastnäsite', form: 'Combined rare-earth mineral lattice',
    extract: 'Ion-exchange / solvent extraction followed by calcium reduction of PrF₃.',
    summary: 'Lanthanide producing vivid yellow-green didymium glass filters.'
  },
  {
    num: 60, sym: 'Nd', name: 'Neodymium', group: 3, period: 6, val: 3, mass: 144.24, en: 1.14,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Bastnäsite & Monazite', form: 'Rare-earth phosphate/carbonate ores',
    extract: 'Solvent extraction to Nd₂O₃, fluorination to NdF₃, and calcium reduction or molten-salt electrolysis.',
    summary: 'Forms Nd₂Fe₁₄B, the strongest permanent magnets known.'
  },
  {
    num: 61, sym: 'Pm', name: 'Promethium', group: 3, period: 6, val: 3, mass: 145, en: 1.13,
    cat: 'lanthanide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Trace Spontaneous Fission in Pitchblende', form: 'Less than 600 g in Earth’s entire crust at any instant',
    noExtract: 'All isotopes are short-lived radioactive (¹⁴⁵Pm half-life 17.7 yr); cannot be mined/extracted as a natural bench solid and is produced synthetically in reactors.',
    summary: 'Only purely radioactive lanthanide; used in miniature betavoltaic nuclear batteries.'
  },
  {
    num: 62, sym: 'Sm', name: 'Samarium', group: 3, period: 6, val: 3, mass: 150.36, en: 1.17,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite & Samarskite', form: 'Rare-earth oxide/phosphate ores',
    extract: 'Lanthanothermic vacuum reduction of Sm₂O₃ (Sm₂O₃ + 2La → 2Sm↑ + La₂O₃).',
    summary: 'Used in high-temperature SmCo₅ permanent magnets.'
  },
  {
    num: 63, sym: 'Eu', name: 'Europium', group: 3, period: 6, val: 3, mass: 151.96, en: 1.2,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite & Bastnäsite', form: 'Combined Eu²⁺/Eu³⁺ rare-earth ores',
    extract: 'Zinc reduction to Eu²⁺ separation, then lanthanothermic distillation of Eu₂O₃.',
    summary: 'Most reactive lanthanide; Eu³⁺/Eu²⁺ phosphors power red and blue LED emissions.'
  },
  {
    num: 64, sym: 'Gd', name: 'Gadolinium', group: 3, period: 6, val: 3, mass: 157.25, en: 1.2,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Gadolinite & Monazite', form: 'Rare-earth silicate and phosphate minerals',
    extract: 'Calcium reduction of anhydrous GdF₃ at 1450°C.',
    summary: 'Strongly paramagnetic (7 unpaired f-electrons); used in MRI contrast chelates.'
  },
  {
    num: 65, sym: 'Tb', name: 'Terbium', group: 3, period: 6, val: 3, mass: 158.93, en: 1.2,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Xenotime & Ion-Adsorption Clays', form: 'Heavy rare-earth mineral ores',
    extract: 'Solvent extraction separation followed by calcium reduction of TbF₃.',
    summary: 'Silvery lanthanide producing bright green luminescence and Terfenol-D actuators.'
  },
  {
    num: 66, sym: 'Dy', name: 'Dysprosium', group: 3, period: 6, val: 3, mass: 162.5, en: 1.22,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Xenotime & Fergusonite', form: 'Heavy rare-earth ores',
    extract: 'Calcium reduction of DyF₃ in a tantalum crucible under argon.',
    summary: 'High-magnetic-susceptibility lanthanide stabilizing EV traction magnets at heat.'
  },
  {
    num: 67, sym: 'Ho', name: 'Holmium', group: 3, period: 6, val: 3, mass: 164.93, en: 1.23,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite & Gadolinite', form: 'Rare-earth mineral ores',
    extract: 'Calcium reduction of anhydrous HoCl₃ or HoF₃.',
    summary: 'Possesses the highest magnetic moment of any naturally occurring element.'
  },
  {
    num: 68, sym: 'Er', name: 'Erbium', group: 3, period: 6, val: 3, mass: 167.26, en: 1.24,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Xenotime & Euxenite', form: 'Heavy rare-earth minerals',
    extract: 'Lanthanothermic reduction of Er₂O₃ or calcium reduction of ErF₃.',
    summary: 'Dopes fiber-optic amplifiers (1550 nm) enabling global optical internet cables.'
  },
  {
    num: 69, sym: 'Tm', name: 'Thulium', group: 3, period: 6, val: 3, mass: 168.93, en: 1.25,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite & Xenotime', form: 'Trace heavy rare-earth mineral ore',
    extract: 'Lanthanothermic reduction and vacuum sublimation from Tm₂O₃.',
    summary: 'Rarest stable non-radioactive lanthanide; used in portable surgical lasers.'
  },
  {
    num: 70, sym: 'Yb', name: 'Ytterbium', group: 3, period: 6, val: 3, mass: 173.05, en: 1.1,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Euxenite & Xenotime', form: 'Rare-earth mineral ores',
    extract: 'Lanthanothermic distillation of Yb₂O₃ under high vacuum.',
    summary: 'Used in high-power industrial fiber lasers and optical lattice atomic clocks.'
  },
  {
    num: 71, sym: 'Lu', name: 'Lutetium', group: 3, period: 6, val: 3, mass: 174.97, en: 1.27,
    cat: 'lanthanide', phase: 'Solid', color: '#cbd5e1', nature: 'combined_extractable',
    compound: 'Monazite & Xenotime', form: 'Heavy rare-earth ores',
    extract: 'Calcium reduction of anhydrous LuF₃.',
    summary: 'Densest and hardest lanthanide; ¹⁷⁷Lu is vital in targeted radionuclide therapy.'
  },
  {
    num: 72, sym: 'Hf', name: 'Hafnium', group: 4, period: 6, val: 4, mass: 178.49, en: 1.3,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Zircon ((Zr,Hf)SiO₄)', form: 'Co-crystallized with zirconium silicate',
    extract: 'Liquid-liquid extraction separation from Zr, followed by Kroll Mg reduction of HfCl₄.',
    summary: 'High-k dielectric HfO₂ enables modern nanoscale CMOS transistor gates.'
  },
  {
    num: 73, sym: 'Ta', name: 'Tantalum', group: 5, period: 6, val: 5, mass: 180.95, en: 1.5,
    cat: 'transition', phase: 'Solid', color: '#64748b', nature: 'combined_extractable',
    compound: 'Tantalite ((Fe,Mn)Ta₂O₆)', form: 'Dense oxide ore',
    extract: 'HF dissolution to K₂TaF₇ followed by sodium reduction at 800°C.',
    summary: 'Refractory metal virtually immune to chemical attack below 150°C.'
  },
  {
    num: 74, sym: 'W', name: 'Tungsten', group: 6, period: 6, val: 6, mass: 183.84, en: 2.36,
    cat: 'transition', phase: 'Solid', color: '#64748b', nature: 'combined_extractable',
    compound: 'Wolframite ((Fe,Mn)WO₄) & Scheelite (CaWO₄)', form: 'Tungstate mineral ores',
    extract: 'Conversion to WO₃ followed by hydrogen reduction at 850°C.',
    summary: 'Highest melting point of all pure metals (3422°C).'
  },
  {
    num: 75, sym: 'Re', name: 'Rhenium', group: 7, period: 6, val: 7, mass: 186.21, en: 1.9,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'native',
    compound: 'Rheniite (ReS₂) & Molybdenite Traces', form: 'Ultra-rare native grains and molybdenum sulfide byproducts',
    summary: 'Ultra-dense refractory metal strengthening single-crystal jet-turbine blades.'
  },
  {
    num: 76, sym: 'Os', name: 'Osmium', group: 8, period: 6, val: 4, mass: 190.23, en: 2.2,
    cat: 'transition', phase: 'Solid', color: '#64748b', nature: 'native',
    compound: 'Osmiridium (Os,Ir) Native Alloy', form: 'Standalone natural placer alloy grains',
    summary: 'Densest naturally occurring element (22.59 g/cm³).'
  },
  {
    num: 77, sym: 'Ir', name: 'Iridium', group: 9, period: 6, val: 4, mass: 192.22, en: 2.2,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Native Iridium & Osmiridium', form: 'Standalone metallic grains in alluvial platinum deposits',
    summary: 'Most corrosion-resistant metal known; marks the K–Pg asteroid boundary layer.'
  },
  {
    num: 78, sym: 'Pt', name: 'Platinum', group: 10, period: 6, val: 4, mass: 195.08, en: 2.28,
    cat: 'transition', phase: 'Solid', color: '#e2e8f0', nature: 'native',
    compound: 'Native Platinum (Pt) & Sperrylite (PtAs₂)', form: 'Standalone silvery nuggets and grains',
    summary: 'Unreactive noble catalyst metal used in fuel cells and hydrogenation.'
  },
  {
    num: 79, sym: 'Au', name: 'Gold', group: 11, period: 6, val: 3, mass: 196.97, en: 2.54,
    cat: 'transition', phase: 'Solid', color: '#facc15', nature: 'native',
    compound: 'Native Gold (Au)', form: 'Standalone malleable yellow nuggets and quartz-vein flakes',
    summary: 'Noble coinage metal immune to single mineral acids; dissolves only in aqua regia.'
  },
  {
    num: 80, sym: 'Hg', name: 'Mercury', group: 12, period: 6, val: 2, mass: 200.59, en: 2.0,
    cat: 'transition', phase: 'Liquid', color: '#cbd5e1', nature: 'native',
    compound: 'Native Mercury Droplets & Cinnabar (HgS)', form: 'Occasional native liquid droplets on cinnabar ore',
    summary: 'Only metal that is liquid at room temperature; forms amalgams with most metals.'
  },
  {
    num: 81, sym: 'Tl', name: 'Thallium', group: 13, period: 6, val: 1, mass: 204.38, en: 1.62,
    cat: 'metal', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Crookesite & Pyrite Flue Dust (Tl₂SO₄)', form: 'Trace sulfide minerals in zinc/lead smelting',
    extract: 'Electrolysis of aqueous Tl₂SO₄ solution onto platinum electrodes.',
    summary: 'Soft heavy metal with toxic Tl⁺ ions mimicking potassium biologically.'
  },
  {
    num: 82, sym: 'Pb', name: 'Lead', group: 14, period: 6, val: 2, mass: 207.2, en: 2.33,
    cat: 'metal', phase: 'Solid', color: '#64748b', nature: 'native',
    compound: 'Rare Native Lead & Galena (PbS)', form: 'Rare native metallic grains; primarily mined as galena',
    summary: 'Dense malleable metal; Pb²⁺ forms brilliant yellow PbI₂ precipitate with iodide.'
  },
  {
    num: 83, sym: 'Bi', name: 'Bismuth', group: 15, period: 6, val: 3, mass: 208.98, en: 2.02,
    cat: 'metal', phase: 'Solid', color: '#cbd5e1', nature: 'native',
    compound: 'Native Bismuth & Bismuthinite (Bi₂S₃)', form: 'Standalone crystals and sulfide ores',
    summary: 'Diamagnetic heavy metal famous for iridescent hopper crystals and low toxicity.'
  },
  {
    num: 84, sym: 'Po', name: 'Polonium', group: 16, period: 6, val: 2, mass: 209, en: 2.0,
    cat: 'metalloid', phase: 'Solid', color: '#64748b', nature: 'synthetic_unextractable',
    compound: 'Trace Uranium Decay Product (~0.1 mg/ton ore)', form: 'Transient alpha-decay daughter of ²²⁶Ra/²²²Rn',
    noExtract: 'Intense alpha radioactivity (²¹⁰Po half-life 138 days) makes natural ore extraction impractical; generated synthetically by neutron irradiation of ²⁰⁹Bi.',
    summary: 'Intensely radioactive chalcogen discovered by Marie and Pierre Curie.'
  },
  {
    num: 85, sym: 'At', name: 'Astatine', group: 17, period: 6, val: 1, mass: 210, en: 2.2,
    cat: 'halogen', phase: 'Solid', color: '#475569', nature: 'synthetic_unextractable',
    compound: 'Ephemeral Actinium/Uranium Decay Trace', form: 'Rarest naturally occurring element (<30 g in Earth’s crust)',
    noExtract: 'Longest-lived isotope (²¹⁰At) has an 8.1-hour half-life; self-vaporizes from decay heat before a visible macroscopic crystal can be isolated.',
    summary: 'Heaviest radioactive halogen; studied at tracer scale for targeted alpha therapy.'
  },
  {
    num: 86, sym: 'Rn', name: 'Radon', group: 18, period: 6, val: 0, mass: 222, en: 2.2,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'synthetic_unextractable',
    compound: 'Transient Soil-Gas Decay Daughter of ²²⁶Ra', form: 'Short-lived radioactive noble gas (half-life 3.82 days)',
    noExtract: 'Decays rapidly into radioactive polonium/lead daughters and cannot be bottled as a stable standalone reagent.',
    summary: 'Dense radioactive noble gas emitted naturally from uranium-bearing bedrock.'
  },
  {
    num: 87, sym: 'Fr', name: 'Francium', group: 1, period: 7, val: 1, mass: 223, en: 0.7,
    cat: 'alkali', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Transient Alpha Branch of ²²⁷Ac', form: 'At most ~20–30 g in Earth’s crust at any instant',
    noExtract: 'Maximum half-life is 22 minutes (²²³Fr); any bulk sample would instantly vaporize from its own decay heat.',
    summary: 'Heaviest radioactive alkali metal; studied only as laser-trapped individual atoms.'
  },
  {
    num: 88, sym: 'Ra', name: 'Radium', group: 2, period: 7, val: 2, mass: 226, en: 0.9,
    cat: 'alkaline', phase: 'Solid', color: '#e2e8f0', nature: 'synthetic_unextractable',
    compound: 'Trace in Pitchblende / Uraninite (UO₂)', form: 'Trace alkaline-earth decay product (~1 g per 7 tons pitchblende)',
    noExtract: 'Historically separated at milligram scale as RaCl₂/RaBr₂, but extreme radiotoxicity and radon emission preclude standard standalone bench reagent use.',
    summary: 'Luminescent radioactive alkaline-earth metal isolated by the Curies in 1898.'
  },
  {
    num: 89, sym: 'Ac', name: 'Actinium', group: 3, period: 7, val: 3, mass: 227, en: 1.1,
    cat: 'actinide', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Trace in Uranium Ores (²³⁵U decay chain)', form: 'Femtomolar trace in uraninite',
    noExtract: 'Natural abundance is too minute (~0.2 mg/ton ore); produced synthetically via neutron irradiation of ²²⁶Ra.',
    summary: 'Prototype actinide glowing pale blue in the dark from Cherenkov/air ionization.'
  },
  {
    num: 90, sym: 'Th', name: 'Thorium', group: 3, period: 7, val: 4, mass: 232.04, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'combined_extractable',
    compound: 'Monazite & Thorite (ThSiO₄)', form: 'Refractory thorium phosphate and silicate minerals',
    extract: 'Acid digestion to ThO₂, conversion to ThF₄, and calcium reduction in a sealed crucible.',
    summary: 'Weakly radioactive fertile actinide (²³²Th, half-life 14 billion years).'
  },
  {
    num: 91, sym: 'Pa', name: 'Protactinium', group: 3, period: 7, val: 5, mass: 231.04, en: 1.5,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Trace Uranium Decay Intermediate', form: 'Parts-per-billion trace in pitchblende',
    noExtract: 'Extremely scarce, highly radiotoxic, and chemically prone to hydrolysis; not available as a routine standalone reagent.',
    summary: 'Rare actinide bridging thorium and uranium.'
  },
  {
    num: 92, sym: 'U', name: 'Uranium', group: 3, period: 7, val: 6, mass: 238.03, en: 1.38,
    cat: 'actinide', phase: 'Solid', color: '#64748b', nature: 'combined_extractable',
    compound: 'Uraninite / Pitchblende (UO₂) & Carnotite', form: 'Oxide and vanadate ores',
    extract: 'Sulfuric acid leaching to yellowcake (U₃O₈), conversion to UF₄, and magnesium/calcium reduction.',
    summary: 'Dense primordial actinide powering nuclear fission reactors.'
  },
  {
    num: 93, sym: 'Np', name: 'Neptunium', group: 3, period: 7, val: 5, mass: 237, en: 1.36,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Reactor Byproduct (²³⁷Np)', form: 'Only ultratrace neutron-capture atoms in uranium ore',
    noExtract: 'Not extractable from natural minerals; synthesized inside nuclear reactors from ²³⁵U/²³⁸U.',
    summary: 'First synthetic transuranium actinide.'
  },
  {
    num: 94, sym: 'Pu', name: 'Plutonium', group: 3, period: 7, val: 4, mass: 244, en: 1.28,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Reactor Transuranic (²³⁹Pu)', form: 'Ultratrace parts-per-trillion natural occurrence',
    noExtract: 'Cannot be meaningfully extracted from Earth’s crust; bred synthetically from ²³⁸U in reactors.',
    summary: 'Complex actinide exhibiting six distinct solid allotropes.'
  },
  {
    num: 95, sym: 'Am', name: 'Americium', group: 3, period: 7, val: 3, mass: 243, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic (²⁴¹Am from ²⁴¹Pu decay)', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic transuranic element; cannot be mined or extracted from nature.',
    summary: 'Used in microgram ionization smoke detector sources.'
  },
  {
    num: 96, sym: 'Cm', name: 'Curium', group: 3, period: 7, val: 3, mass: 247, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic (Neutron Capture in Pu/Am)', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic actinide produced inside high-flux nuclear reactors.',
    summary: 'Alpha-emitter used in Mars rover APXS rock spectrometers.'
  },
  {
    num: 97, sym: 'Bk', name: 'Berkelium', group: 3, period: 7, val: 3, mass: 247, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic (²⁴⁹Bk)', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic actinide created at milligram scale in high-flux reactors.',
    summary: 'Target material used to synthesize Tennessine (117).'
  },
  {
    num: 98, sym: 'Cf', name: 'Californium', group: 3, period: 7, val: 3, mass: 251, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic (²⁵²Cf)', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic actinide; cannot be extracted from natural ores.',
    summary: 'Intense neutron emitter used for reactor start-up and mineral analyzers.'
  },
  {
    num: 99, sym: 'Es', name: 'Einsteinium', group: 3, period: 7, val: 3, mass: 252, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic (²⁵³Es / ²⁵⁴Es)', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic element with sub-year half-life; self-heats and destroys its own crystal lattice.',
    summary: 'Discovered in 1952 thermonuclear test debris.'
  },
  {
    num: 100, sym: 'Fm', name: 'Fermium', group: 3, period: 7, val: 3, mass: 257, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic (²⁵⁷Fm)', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic; never isolated as a pure bulk solid metal.',
    summary: 'Heaviest element reachable via neutron bombardment.'
  },
  {
    num: 101, sym: 'Md', name: 'Mendelevium', group: 3, period: 7, val: 3, mass: 258, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Accelerator Product', form: 'Does not occur naturally on Earth',
    noExtract: 'Produced only atom-by-atom in particle accelerators; cannot be extracted.',
    summary: 'Named in honor of Dmitri Mendeleev.'
  },
  {
    num: 102, sym: 'No', name: 'Nobelium', group: 3, period: 7, val: 2, mass: 259, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Accelerator Product', form: 'Does not occur naturally on Earth',
    noExtract: 'Minutes-long half-life; exists only in accelerator experiments.',
    summary: 'Late actinide favoring the +2 oxidation state in solution.'
  },
  {
    num: 103, sym: 'Lr', name: 'Lawrencium', group: 3, period: 7, val: 3, mass: 266, en: 1.3,
    cat: 'actinide', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Accelerator Product', form: 'Does not occur naturally on Earth',
    noExtract: 'Purely synthetic short-lived element; cannot be extracted as a standalone reagent.',
    summary: 'Final member of the actinide series.'
  },
  {
    num: 104, sym: 'Rf', name: 'Rutherfordium', group: 4, period: 7, val: 4, mass: 267, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Sub-hour half-life; synthesized single-atom-at-a-time in heavy-ion cyclotrons.',
    summary: 'First transactinide superheavy element.'
  },
  {
    num: 105, sym: 'Db', name: 'Dubnium', group: 5, period: 7, val: 5, mass: 268, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Short-lived synthetic element; cannot be isolated as a standalone solid.',
    summary: 'Group 5 superheavy homolog of tantalum.'
  },
  {
    num: 106, sym: 'Sg', name: 'Seaborgium', group: 6, period: 7, val: 6, mass: 269, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Minutes-long half-life; cannot be extracted as a physical bench reagent.',
    summary: 'Group 6 transactinide forming volatile Sg(CO)₆ in gas-phase studies.'
  },
  {
    num: 107, sym: 'Bh', name: 'Bohrium', group: 7, period: 7, val: 7, mass: 270, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Seconds-long half-life; exists only in heavy-ion beam targets.',
    summary: 'Group 7 superheavy element named after Niels Bohr.'
  },
  {
    num: 108, sym: 'Hs', name: 'Hassium', group: 8, period: 7, val: 8, mass: 277, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Seconds-long half-life; impossible to extract as a bulk sample.',
    summary: 'Forms volatile tetroxide HsO₄ analogous to OsO₄.'
  },
  {
    num: 109, sym: 'Mt', name: 'Meitnerium', group: 9, period: 7, val: 3, mass: 278, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Half-life of seconds; purely synthetic in particle accelerators.',
    summary: 'Named after nuclear fission pioneer Lise Meitner.'
  },
  {
    num: 110, sym: 'Ds', name: 'Darmstadtium', group: 10, period: 7, val: 2, mass: 281, en: null,
    cat: 'transition', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Seconds-long half-life; cannot be extracted or stored.',
    summary: 'Group 10 superheavy element.'
  },
  {
    num: 111, sym: 'Rg', name: 'Roentgenium', group: 11, period: 7, val: 3, mass: 282, en: null,
    cat: 'transition', phase: 'Solid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Half-life ~100 seconds; exists only as single accelerator nuclei.',
    summary: 'Group 11 superheavy homolog of gold.'
  },
  {
    num: 112, sym: 'Cn', name: 'Copernicium', group: 12, period: 7, val: 2, mass: 285, en: null,
    cat: 'transition', phase: 'Liquid', color: '#cbd5e1', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Half-life ~28 seconds; cannot be extracted as a physical reagent.',
    summary: 'Relativistic effects suggest high volatility like a noble liquid/gas.'
  },
  {
    num: 113, sym: 'Nh', name: 'Nihonium', group: 13, period: 7, val: 1, mass: 286, en: null,
    cat: 'metal', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Seconds-long half-life; purely synthetic.',
    summary: 'First superheavy element discovered in Asia (RIKEN, Japan).'
  },
  {
    num: 114, sym: 'Fl', name: 'Flerovium', group: 14, period: 7, val: 2, mass: 289, en: null,
    cat: 'metal', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Half-life ~1.9 seconds; impossible to isolate as a macroscopic sample.',
    summary: 'Exhibits closed-shell quasi-noble-gas relativistic behavior.'
  },
  {
    num: 115, sym: 'Mc', name: 'Moscovium', group: 15, period: 7, val: 1, mass: 290, en: null,
    cat: 'metal', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Sub-second half-life; cannot be extracted.',
    summary: 'Group 15 superheavy element.'
  },
  {
    num: 116, sym: 'Lv', name: 'Livermorium', group: 16, period: 7, val: 2, mass: 293, en: null,
    cat: 'metal', phase: 'Solid', color: '#94a3b8', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Millisecond half-life; cannot be extracted.',
    summary: 'Group 16 superheavy chalcogen.'
  },
  {
    num: 117, sym: 'Ts', name: 'Tennessine', group: 17, period: 7, val: 1, mass: 294, en: null,
    cat: 'halogen', phase: 'Solid', color: '#64748b', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Millisecond half-life; cannot be extracted.',
    summary: 'Heaviest halogen-group element.'
  },
  {
    num: 118, sym: 'Og', name: 'Oganesson', group: 18, period: 7, val: 0, mass: 294, en: null,
    cat: 'noble', phase: 'Gas', color: '#dce3ec', nature: 'synthetic_unextractable',
    compound: 'Synthetic Superheavy Element', form: 'Does not occur in nature',
    noExtract: 'Sub-millisecond half-life (0.7 ms); only a few atoms ever synthesized.',
    summary: 'Heaviest known element (Z = 118).'
  },
];

export const ALL_118_ELEMENTS: ElementData[] = RAW_ELEMENTS.map((el) => ({
  num: el.num,
  sym: el.sym,
  name: el.name,
  group: el.group,
  period: el.period,
  valence: el.val,
  atomicMass: el.mass,
  electronegativity: el.en,
  category: el.cat,
  defaultPhase: el.phase,
  colorHex: el.color,
  natureStatus: el.nature,
  naturalCompound: el.compound,
  naturalForm: el.form,
  extractionMethod: el.extract,
  nonExtractionReason: el.noExtract,
  summary: el.summary,
}));

export function getElementBySymbol(sym: string): ElementData | undefined {
  const clean = sym.replace(/[₀-₉0-9+\-()]/g, '').trim();
  return ALL_118_ELEMENTS.find(
    (e) => e.sym.toLowerCase() === sym.toLowerCase() || e.sym.toLowerCase() === clean.toLowerCase(),
  );
}
