// APP-12-04D: the list is the paragraph; a section can be slid up or down (for that patient only)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fullNote, noteBlocks, moveBlock, cutSource } from '../../app/js/note.js';
const T = "Pt assessed up in wheelchair. Vital signs: BP 130/72, Temp 97.9; denies HA's. Fair appetite, adequate fluids intake. Denies constipation. Pt continues to work with therapy.";
const mk = () => ({ text: T, fields: { overnight: 'Slept well overnight', meal: '75' }, bm: { date: '2026-12-04', dos: '2026-12-05' }, gu: { denies: true } });
const ids = (p) => noteBlocks(p).map((b) => b.id);
const flat = (p) => noteBlocks(p).map((b) => b.rows.filter((r) => !r.cut).map((r) => r.s).join(' ')).filter(Boolean).join(' ');
test('with no slide the blocks, top to bottom, are the note as before', () => {
  const p = mk();
  assert.equal(flat(p), fullNote(p));
  assert.ok(!('order' in p));
});
test('each free sentence is a block; a button is one block', () => {
  const b = noteBlocks(mk());
  assert.ok(b.filter((x) => x.free).every((x) => x.rows.length === 1));
  const meal = b.find((x) => x.id === 'd:meal');
  assert.deepEqual(meal.rows.map((r) => r.s), ['Good appetite with adequate fluid intake.', 'Pt eating 75% of meals.']);
  assert.equal(b.filter((x) => x.label === 'Meal %').length, 1);
});
test('sliding a section moves all its sentences in the paragraph', () => {
  const p = mk();
  const before = ids(p);
  assert.equal(moveBlock(p, 'd:meal', 1), true);
  assert.equal(ids(p)[1], 'd:meal');
  assert.match(fullNote(p), /^Pt assessed up in wheelchair\. Good appetite with adequate fluid intake\. Pt eating 75% of meals\. /);
  assert.equal(ids(p).length, before.length);
  assert.equal(fullNote(p).split('Pt eating 75% of meals.').length, 2, 'nothing doubled');
  assert.equal(flat(p), fullNote(p));
});
test('sliding to the same place changes nothing', () => {
  const p = mk();
  const at = ids(p).indexOf('d:meal');
  assert.equal(moveBlock(p, 'd:meal', at), false);
  assert.ok(!p.order);
});
test('to the end and to the start', () => {
  const p = mk();
  moveBlock(p, 'd:overnight', 99);
  assert.match(fullNote(p), /Slept well overnight\.$/);
  moveBlock(p, 'd:overnight', 0);
  assert.match(fullNote(p), /^Slept well overnight\. Pt assessed/);
});
test('a free sentence can be slid too', () => {
  const p = mk();
  moveBlock(p, 't:Denies constipation.', 0);
  assert.match(fullNote(p), /^Denies constipation\. Pt assessed up in wheelchair\./);
});
test('a button tapped after a slide goes to its automatic place', () => {
  const p = mk();
  moveBlock(p, 'd:meal', 1);
  p.fields.labs = 'Labs reviewed';
  const n = fullNote(p);
  assert.match(n, /Labs reviewed\.$/);
  assert.match(n, /^Pt assessed up in wheelchair\. Good appetite/);
});
test('changing a button keeps its slid place', () => {
  const p = mk();
  moveBlock(p, 'd:meal', 1);
  p.fields.meal = '25';
  assert.match(fullNote(p), /^Pt assessed up in wheelchair\. Poor appetite with adequate fluid intake\. Pt eating 25% of meals\. /);
});
test('x still works after a slide', () => {
  const p = mk();
  moveBlock(p, 'd:meal', 1);
  cutSource(p, 'meal', 'Pt eating 75% of meals.');
  assert.ok(!fullNote(p).includes('75%'));
  assert.ok(noteBlocks(p).find((b) => b.id === 'd:meal').rows[1].cut);
});
test('reset order = the note as before', () => {
  const p = mk(); const was = fullNote(p);
  moveBlock(p, 'd:meal', 0); assert.notEqual(fullNote(p), was);
  delete p.order; assert.equal(fullNote(p), was);
});
test('the BM and urinary sentences are one GI/GU block', () => {
  const b = noteBlocks(mk()).filter((x) => x.label === 'GI/GU');
  assert.equal(b.length, 1); assert.ok(b[0].rows.length >= 2, JSON.stringify(b));
});
test('no marker characters reach the note', () => {
  const p = mk(); moveBlock(p, 'd:meal', 0);
  assert.ok(!/[\u0001-\u0003]/.test(fullNote(p)) && !/[\u0001-\u0003]/.test(fullNote(mk())) && !/[\u0001-\u0003]/.test(JSON.stringify(noteBlocks(p)).replace(/\\u000[123]/g, 'X')));
});
