// APP-12-05B: meal orders, the pain sentence stays out after x, build stamps
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fullNote, mealActs, mealPoor, noteBlocks, NOTE_BUILD } from '../../app/js/note.js';
import { DEFAULTS_BUILD, MEAL_ACTS } from '../../app/js/defaults.js';
import { readFileSync } from 'node:fs';
const T = "Pt assessed up in wheelchair. Fair appetite, adequate fluids intake. Denies constipation.";
test('build stamps are numbers no higher than the app version', () => {
  const v = +readFileSync(new URL('../../app/js/version.js', import.meta.url), 'utf8').match(/BEDSIDE_VERSION = (\d+)/)[1];
  assert.ok(NOTE_BUILD >= 58 && NOTE_BUILD <= v && DEFAULTS_BUILD >= 58 && DEFAULTS_BUILD <= v);
});
test('the orders follow the meal sentence', () => {
  assert.equal(fullNote({ text: T, fields: { meal: '25', fluid: 'Poor' }, mealAct: ['diet', 'wt'] }),
    'Pt assessed up in wheelchair. Poor appetite with poor fluid intake. Pt eating 25% of meals. Ordered dietitian referral. Ordered weekly weights. Denies constipation.');
});
test('ST for dysphagia, aspiration, or both is one sentence', () => {
  assert.equal(mealActs({ mealAct: ['stdys'] }), 'Ordered ST evaluation for dysphagia.');
  assert.equal(mealActs({ mealAct: ['stasp'] }), 'Ordered ST evaluation for aspiration risk.');
  assert.equal(mealActs({ mealAct: ['stasp', 'stdys', 'diet'] }), 'Ordered dietitian referral. Ordered ST evaluation for dysphagia and aspiration risk.');
  assert.equal(mealActs({}), '');
  assert.equal(MEAL_ACTS.filter(([k]) => !k.startsWith('c_')).length, 4); // APP-12-12A: version 80 added a complaint (c_swallow) beside the four orders
});
test('an order with no meal % still goes into the note, under Meal %', () => {
  const p = { text: T, fields: {}, mealAct: ['stdys'] };
  assert.match(fullNote(p), /Fair appetite, adequate fluids intake\. Ordered ST evaluation for dysphagia\./);
  assert.equal(noteBlocks(p).find((b) => b.label === 'Meal %').rows[0].s, 'Ordered ST evaluation for dysphagia.');
});
test('poor appetite or poor fluid asks about an order', () => {
  assert.equal(mealPoor({ fields: { meal: '30' } }), true);
  assert.equal(mealPoor({ fields: { meal: '40' } }), true); // poor to fair
  assert.equal(mealPoor({ fields: { meal: '50' } }), false);
  assert.equal(mealPoor({ fields: { meal: '90', fluid: 'Poor' } }), true);
  assert.equal(mealPoor({ fields: {} }), false);
});
test('a pain sentence x-ed out of the note does not come back by itself', () => {
  const p = { text: 'Pt seen. Denies constipation.', fields: {}, pain: 3, painSite: ['back'], painType: [] };
  assert.match(fullNote(p), /Pain 3\/10 to back\./);
  p.painHide = true;
  assert.ok(!/Pain 3\/10/.test(fullNote(p)));
});
