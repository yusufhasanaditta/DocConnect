import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildIndex, genericKey, type MedicineFile } from '../src/lib/medicineList.ts';
import { pinsFor, readDraft, sectionsOf } from '../src/lib/rxForm.ts';
import { seedState } from '../src/lib/careDemo.ts';

const list = buildIndex(JSON.parse(readFileSync(new URL('../public/data/medicines.json', import.meta.url), 'utf8')) as MedicineFile);

test('a problem leads to the medicine used for it, in either language', () => {
  for (const [problem, generic] of [['Fever', 'paracetamol'], ['জ্বর', 'paracetamol'], ['Type 2 diabetes', 'metforminhydrochloride'], ['High blood pressure', 'losartanpotassium'], ['asthma', 'salbutamol'], ['scabies', 'permethrin']]) {
    assert.ok(list.genericsFor(problem).slice(0, 3).some((g) => genericKey(g.generic) === generic), problem);
  }
  assert.deepEqual(list.genericsFor(''), []);
  assert.deepEqual(list.genericsFor('the and with'), []);
});

test("a doctor's own pins that suit the problem are found, the others are not", () => {
  const pins = seedState(Date.now()).pins.filter((x) => x.doctorId === 'farhana');
  assert.ok(pins.length > 3);
  const names = (problem: string) => pinsFor(pins, problem, list.genericsFor(problem).map((g) => g.generic), []).map((x) => x.drugId);
  assert.deepEqual(names('fever'), ['para500']);
  assert.deepEqual(names('High blood pressure'), ['amlo5']);
  assert.deepEqual(names('scabies'), []);
});

test('a saved form keeps its order and gains new sections, and a broken draft is dropped', () => {
  const s = sectionsOf([{ id: 'diagnosis', title: 'Diagnosis', on: true }, { id: 'xdiet', title: 'Diet', on: true }]);
  assert.deepEqual(s.slice(0, 2).map((x) => x.id), ['diagnosis', 'xdiet']);
  assert.ok(s.some((x) => x.id === 'vitals') && new Set(s.map((x) => x.id)).size === s.length);
  assert.equal(readDraft('{"items":1}'), undefined);
  assert.equal(readDraft('not json'), undefined);
});
