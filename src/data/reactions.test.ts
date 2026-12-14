import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_118_ELEMENTS, getElementBySymbol } from './elements118.ts';
import { getMolecularStructure } from './molecularStructures.ts';
import { evaluateManualReaction } from './reactions.ts';
import { buildReportMarkdown } from '../utils/exportReportPdf.ts';

test('ALL_118_ELEMENTS contains 118 elements with separated natureStatus metadata', () => {
  assert.equal(ALL_118_ELEMENTS.length, 118);

  const gold = getElementBySymbol('Au');
  assert.ok(gold);
  assert.equal(gold.natureStatus, 'native');

  const sodium = getElementBySymbol('Na');
  assert.ok(sodium);
  assert.equal(sodium.natureStatus, 'combined_extractable');
  assert.ok(sodium.naturalCompound.includes('NaCl'));
  assert.ok(sodium.extractionMethod && sodium.extractionMethod.length > 10);

  const francium = getElementBySymbol('Fr');
  assert.ok(francium);
  assert.equal(francium.natureStatus, 'synthetic_unextractable');
  assert.ok(francium.nonExtractionReason && francium.nonExtractionReason.length > 10);
});

test('Manual reactions resolve to true products and support multi-step chaining', () => {
  const step1 = evaluateManualReaction(['Na', 'H2O'], 25);
  assert.equal(step1.matched, true);
  assert.equal(step1.productFormula, 'NaOH');
  assert.equal(step1.phase, 'Liquid');
  assert.ok(step1.hazardAlert); // Strong alkali NaOH triggers wash-down notification!

  const step2 = evaluateManualReaction([...step1.resultingContents, 'HCl'], 25);
  assert.equal(step2.matched, true);
  assert.equal(step2.productFormula, 'NaCl');
  assert.equal(step2.pH, 7.0);
  assert.equal(step2.hazardAlert, null);

  const step3 = evaluateManualReaction([...step2.resultingContents, 'AgNO3'], 25);
  assert.equal(step3.matched, true);
  assert.equal(step3.productFormula, 'AgCl');
  assert.equal(step3.hasPrecipitate, true);
  assert.equal(step3.phase, 'Mixed');
});

test('Universal element synthesis produces stoichiometric compounds and honors inertness', () => {
  const mgCl = evaluateManualReaction(['Mg', 'Cl'], 25);
  assert.equal(mgCl.matched, true);
  assert.equal(mgCl.productFormula, 'MgCl2');
  assert.equal(mgCl.phase, 'Solid');

  const noble = evaluateManualReaction(['He', 'Na'], 25);
  assert.equal(noble.matched, false);
  assert.ok(noble.equation.includes('No Reaction'));

  const goldenRain = evaluateManualReaction(['Pb(NO3)2', 'KI'], 25);
  assert.equal(goldenRain.matched, true);
  assert.equal(goldenRain.productFormula, 'PbI2');
  assert.ok(goldenRain.hazardAlert);
  assert.ok(goldenRain.hazardAlert.washDownProtocol.includes('Na₂SO₄'));
});

test('3D Molecular Bonding generator covers both elements and synthesized compounds', () => {
  const h2o = getMolecularStructure('H2O');
  assert.equal(h2o.atoms.length, 3);
  assert.equal(h2o.bonds.length, 2);

  const n2 = getMolecularStructure('N');
  assert.equal(n2.bonds[0].order, 3);

  const caf2 = getMolecularStructure('CaF2');
  assert.ok(caf2.atoms.length >= 3);
  assert.equal(caf2.bonds[0].bondType, 'ionic');
});

test('Report Markdown builder formats reactions and calibration summary cleanly', () => {
  const md = buildReportMarkdown(
    [
      {
        id: '1',
        timestamp: '12:00:00',
        title: 'Acid–Base Neutralization',
        category: 'reaction',
        equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
        reactants: ['HCl', 'NaOH'],
        productFormula: 'NaCl',
        phase: 'Liquid',
        temperature: 43,
        volumeMl: 50,
        massG: 0,
        pH: 7.0,
        observation: 'Neutralized cleanly.',
        studentNote: 'Verified with pH meter.',
      },
    ],
    'Target: 50 mL | Mean: 50.0 mL',
  );
  assert.ok(md.includes('Experiment Report'));
  assert.ok(md.includes('Precision & Accuracy Calibration Summary'));
  assert.ok(md.includes('HCl(aq) + NaOH(aq)'));
});
