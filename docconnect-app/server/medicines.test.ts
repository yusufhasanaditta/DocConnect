import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { MedicineAnswer, MedicineFile } from '../src/lib/medicineList.ts';
import { RX, consult, demo } from './testKit.ts';

const find = async (c: Awaited<ReturnType<typeof demo>>, ask: string) => (await (await c.get(`meds?${ask}`)).json()) as MedicineAnswer;
const line = (drugId: string, more = {}) => ({ drugId, dose: [1, 0, 1], days: 5, food: 'after', note: '', ...more });

test('the medicine list is real, dated and free of doubles', () => {
  const file = JSON.parse(readFileSync('public/data/medicines.json', 'utf8')) as MedicineFile;
  assert.ok(file.rows.length > 40_000);
  assert.ok(file.sources.every((s) => s.name && s.date && s.licence));
  assert.equal(new Set(file.rows.map((r) => r[0])).size, file.rows.length);
});

test('a medicine is found by brand, by generic and with a typing slip, with its source', async () => {
  const doctor = await demo('doctor');
  const napa = (await find(doctor, 'q=napa')).items;
  assert.ok(napa.some((d) => d.brand === 'Napa' && /beximco/i.test(d.maker ?? '') && d.source && d.sourceDate));
  assert.ok((await find(doctor, 'q=parasitamol')).items.some((d) => /paracetamol/i.test(d.generic)));
  assert.equal((await find(doctor, 'q=zzzzqqq')).items.length, 0);
});

test('a prescription keeps the medicine as it was, whatever the list says later', async () => {
  const { doctor, visit, rx } = await consult('Frozen Medicine');
  const before = rx.items[0].med!;
  assert.equal(before.id, 'para500');
  const { id: _id, ...old } = before;
  const fix = (await doctor.ok({ type: 'med.suggest', id: 'para500', drug: { ...old, price: 9.5 }, note: 'New pack' })).medFixes[0];
  await doctor.refused({ type: 'med.decide', id: fix.id, yes: true }, 403);
  const boss = await demo('super');
  await boss.ok({ type: 'med.decide', id: fix.id, yes: true });
  const again = await doctor.ok({ ...RX, visitId: visit.id, advice: 'More rest' });
  assert.equal(again.rxs.find((r) => r.visitId === visit.id)!.items[0].med!.price, before.price);
  const fresh = await consult('Fresh Medicine');
  assert.equal(fresh.rx.items[0].med!.price, 9.5);
});

test('a medicine outside the everyday list needs a dose, and one added by a doctor waits for the admin', async () => {
  const { doctor, visit } = await consult('Big List');
  const found = (await find(doctor, 'q=napa')).items.find((d) => d.id !== 'para500')!;
  await doctor.refused({ ...RX, visitId: visit.id, items: [line(found.id, { dose: [0, 0, 0] })] }, 400);
  const saved = await doctor.ok({ ...RX, visitId: visit.id, items: [line(found.id, { why: 'For fever' })] });
  const item = saved.rxs.find((r) => r.visitId === visit.id)!.items[0];
  assert.deepEqual([item.med!.brand, item.why], [found.brand, 'For fever']);

  const drug = { brand: 'Testbrand', generic: 'Paracetamol', strength: '500 mg', form: 'tablet', maker: 'Test Maker', use: '', price: 2 };
  const fix = (await doctor.ok({ type: 'med.suggest', drug, note: '' })).medFixes[0];
  const other = await demo('staff', 'parvin');
  assert.ok(!(await other.view()).medFixes.some((x) => x.id === fix.id));
  await (await demo('super')).ok({ type: 'med.decide', id: fix.id, yes: true });
  assert.ok((await other.view()).medFixes.some((x) => x.id === fix.id));
  await (await demo('patient')).refused({ type: 'med.suggest', drug, note: '' }, 403);
});
