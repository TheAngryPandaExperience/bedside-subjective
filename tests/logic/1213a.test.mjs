// APP-12-13A (version 85): two looks, Classic and New. Made-up data only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { LOOK_CSS, LOOK_GROUPS, LOOKS, lookGroups, isNewLook, applyLook, LOOK_BUILD } from '../../app/js/look.js';
import { DETAILS, DEFAULT_SETTINGS } from '../../app/js/defaults.js';

test('Classic is the default; only "new" turns the New look on', () => {
  assert.ok(LOOK_BUILD >= 85);
  assert.deepEqual(LOOKS.map((l) => l[0]), ['classic', 'new']);
  assert.equal(DEFAULT_SETTINGS.look, undefined, 'no look saved = Classic');
  for (const s of [undefined, null, {}, { look: 'classic' }, { look: 'NEW' }, { look: 1 }]) assert.equal(isNewLook(s), false);
  assert.equal(isNewLook({ look: 'new' }), true);
});
test('every rule of the New look is under html.look-new, so Classic is untouched', () => {
  const rules = LOOK_CSS.replace(/@media[^{]*\{\s*(html\.look-new[^}]*\})\s*\}/g, '$1').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
  const loose = rules.flatMap((sel) => sel.split(',').map((x) => x.trim())).filter((sel) => !sel.startsWith('html.look-new') && !sel.startsWith('.lookpick'));
  assert.deepEqual(loose, [], 'selectors that would also style Classic');
  assert.ok(!/look-behind|\(\?<[=!]/.test(LOOK_CSS));
});
test('css/app.css was not changed for it', () => {
  const css = fs.readFileSync(new URL('../../app/css/app.css', import.meta.url), 'utf8');
  assert.ok(!css.includes('look-new'));
});
test('the patient buttons fall into three groups, none lost, none twice', () => {
  const snf = DETAILS.filter((d) => d.key !== 'ros' && d.key !== 'pe');
  const g = lookGroups(snf);
  assert.deepEqual(g.map((x) => x[0]), LOOK_GROUPS.map((x) => x[0]));
  const keys = g.flatMap((x) => x[1].map((b) => b.key));
  assert.deepEqual([...keys].sort(), snf.map((d) => d.key).sort());
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(g[0][1].map((b) => b.label), ['Assessed', 'Overnight', 'Reported', 'Pain', 'GI/GU', 'Meal %', 'O2', 'Vitals']);
  assert.ok(lookGroups(DETAILS)[2][1].some((b) => b.key === 'ros') && lookGroups(DETAILS)[2][1].some((b) => b.key === 'pe'), 'the GH / Home buttons are in the exam group');
});
test('a button nobody listed still shows, in the last group', () => {
  const g = lookGroups([{ key: 'loc', label: 'Assessed' }, { key: 'brandnew', label: 'New one' }]);
  assert.deepEqual(g.map((x) => [x[0], x[1].map((b) => b.key)]), [['Subjective', ['loc']], ['Exam and chart', ['brandnew']]]);
});
test('applyLook adds the style once and flips one class', () => {
  const made = [];
  const cls = new Set();
  const doc = { getElementById: (id) => made.find((m) => m.id === id) || null, createElement: () => ({}), head: { appendChild: (el) => made.push(el) },
    documentElement: { classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) } } };
  applyLook({ look: 'new' }, doc); applyLook({ look: 'new' }, doc);
  assert.equal(made.length, 1); assert.ok(cls.has('look-new'));
  applyLook({ look: 'classic' }, doc);
  assert.equal(made.length, 1); assert.ok(!cls.has('look-new'));
});
