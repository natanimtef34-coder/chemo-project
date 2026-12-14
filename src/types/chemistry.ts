export type PhysicalPhase = 'Empty' | 'Solid' | 'Liquid' | 'Gas' | 'Mixed';

export type SolidMorphology =
  | 'powder'
  | 'crystals'
  | 'metallic'
  | 'precipitate'
  | 'ice'
  | 'salt';

export type AmountUnit = 'mL' | 'g';

export type ElementCategory =
  | 'nonmetal'
  | 'noble'
  | 'alkali'
  | 'alkaline'
  | 'metalloid'
  | 'halogen'
  | 'metal'
  | 'transition'
  | 'lanthanide'
  | 'actinide';

export type ElementNatureStatus =
  | 'native'
  | 'combined_extractable'
  | 'synthetic_unextractable';

export interface ElementData {
  num: number;
  sym: string;
  name: string;
  group: number;
  period: number;
  valence: number;
  atomicMass: number;
  electronegativity: number | null;
  category: ElementCategory;
  defaultPhase: 'Solid' | 'Liquid' | 'Gas';
  colorHex: string;
  natureStatus: ElementNatureStatus;
  naturalCompound: string;
  naturalForm: string;
  extractionMethod?: string;
  nonExtractionReason?: string;
  summary: string;
}

export interface ReagentSpec {
  id: string;
  symbol: string;
  name: string;
  phase: 'Solid' | 'Liquid' | 'Gas';
  defaultUnit: AmountUnit;
  defaultAmount: number;
  colorHex: string;
  solidMorphology?: SolidMorphology;
  pH: number;
  molarMass: number;
  description: string;
  isDangerous?: boolean;
  hazardSummary?: string;
  washDownProtocol?: string;
}

export interface LabContentItem {
  symbol: string;
  name: string;
  phase: 'Solid' | 'Liquid' | 'Gas';
  amount: number;
  unit: AmountUnit;
  colorHex: string;
}

export interface HazardWashProtocol {
  isDangerous: boolean;
  hazardLevel: 'Caution' | 'Hazardous' | 'Severe';
  compound: string;
  hazardType: string;
  summary: string;
  washDownProtocol: string;
  neutralizingAgent: string;
  neutralizedResult: string;
}

export interface ReactionResult {
  matched: boolean;
  reactionType: string;
  equation: string;
  productFormula: string;
  productName: string;
  consumedReactants: string[];
  resultingContents: string[];
  phase: PhysicalPhase;
  colorHex: string;
  solidColorHex?: string;
  solidMorphology?: SolidMorphology | null;
  hasPrecipitate: boolean;
  gasActive: boolean;
  gasColorHex?: string;
  gasDensity?: 'light' | 'heavy';
  gasIntensity?: number;
  deltaTemp: number;
  targetTemp?: number;
  pH: number;
  observation: string;
  hazardAlert: HazardWashProtocol | null;
}

export interface LabState {
  contents: string[];
  detailedContents: LabContentItem[];
  volumeMl: number;
  massG: number;
  temperature: number;
  targetTemperature: number;
  pH: number;
  phase: PhysicalPhase;
  colorHex: string;
  solidColorHex: string;
  solidMorphology: SolidMorphology | null;
  hasPrecipitate: boolean;
  gasActive: boolean;
  gasColorHex: string;
  gasDensity: 'light' | 'heavy';
  gasIntensity: number;
  burnerOn: boolean;
  lidOn: boolean;
  stirrerOn: boolean;
  reactionStatus: 'idle' | 'pending' | 'final';
  lastEquation: string;
  lastProductFormula: string;
  lastProductName: string;
  lastObservation: string;
  hazardAlert: HazardWashProtocol | null;
}

export interface DualVesselState {
  contents: string[];
  detailedContents: LabContentItem[];
  volumeMl: number;
  massG: number;
  phase: PhysicalPhase;
  colorHex: string;
  solidColorHex: string;
  solidMorphology: SolidMorphology | null;
  hasPrecipitate: boolean;
  gasActive: boolean;
  gasColorHex: string;
  gasDensity: 'light' | 'heavy';
  gasIntensity: number;
  temperature: number;
  pH: number;
  label: string;
  equation: string;
  productFormula: string;
  observation: string;
  reactionStatus: 'idle' | 'pending' | 'final';
  hazardAlert: HazardWashProtocol | null;
}

export interface ReportEntry {
  id: string;
  timestamp: string;
  title: string;
  category: 'reaction' | 'dual' | 'hazard' | 'calibration' | 'note';
  equation: string;
  reactants: string[];
  productFormula: string;
  phase: PhysicalPhase;
  temperature: number;
  volumeMl: number;
  massG: number;
  pH: number;
  observation: string;
  studentNote: string;
}

export interface PrecisionTrial {
  id: string;
  label: string;
  measured: number;
  unit: AmountUnit | '°C';
}

export interface AtomNode3D {
  id: string;
  element: string;
  position: [number, number, number];
  formalCharge?: string;
}

export interface BondEdge3D {
  from: string;
  to: string;
  order: 1 | 2 | 3;
  bondType: 'covalent' | 'polar-covalent' | 'ionic' | 'metallic' | 'coordinate';
}

export interface MolecularStructure3D {
  formula: string;
  name: string;
  geometry: string;
  bondTypeSummary: string;
  bondAngle: string;
  hybridization: string;
  polarity: string;
  description: string;
  atoms: AtomNode3D[];
  bonds: BondEdge3D[];
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
