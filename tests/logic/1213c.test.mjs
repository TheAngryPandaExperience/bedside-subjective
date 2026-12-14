// APP-12-13C (version 87): three more Settings switches, each off unless chosen - tap a group name to make it one row,
// the buildings in a strip, "Dx and Meds on this phone" in Settings. Made-up data only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { LOOK_CSS, LOOK_BUILD, GROUP_TAPS, groupTap, isGroupTap, GROUP_KEYS, groupKey, rowGroups, toggleRowGroup, BLD_STRIPS, bldStrip, CHARTS_PLACES, chartsPlace,
  LOOK_GROUPS, isStrip, applyLook } from '../../app/js/look.js';
import { DEFAULT_SETTINGS } from '../../app/js/defaults.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');

test('all three are off when nothing is saved, and only their own word turns them on', () => {
  assert.ok(LOOK_BUILD >= 87);
  for (const k of ['groupStrip', 'stripGroups', 'bldStrip', 'chartsIn']) assert.equal(DEFAULT_SETTINGS[k], undefined, `${k}: nothing saved to start`);
  assert.deepEqual(GROUP_TAPS.map((x) => x[0]), ['off', 'on']);
  assert.deepEqual(BLD_STRIPS.map((x) => x[0]), ['off', 'on']);
  assert.deepEqual(CHARTS_PLACES.map((x) => x[0]), ['list', 'settings']);
  for (const s of [undefined, null, {}, { groupStrip: 'off' }, { groupStrip: true }, { groupStrip: 'ON' }]) assert.equal(groupTap(s), 'off');
  for (const s of [undefined, null, {}, { bldStrip: 'off' }, { bldStrip: 1 }, { bldStrip: 'strip' }]) assert.equal(bldStrip(s), 'off');
  for (const s of [undefined, null, {}, { chartsIn: 'list' }, { chartsIn: 'Settings' }, { chartsIn: true }]) assert.equal(chartsPlace(s), 'list');
  assert.equal(groupTap({ groupStrip: 'on' }), 'on');
  assert.equal(bldStrip({ bldStrip: 'on' }), 'on');
  assert.equal(chartsPlace({ chartsIn: 'settings' }), 'settings');
});
test('group names can be tapped in the New look only, and not while the whole-page strip of version 86 is on', () => {
  assert.equal(isGroupTap({ look: 'new', groupStrip: 'on' }), true);
  assert.equal(isGroupTap({ look: 'new', groupStrip: 'on', openStyle: 'below' }), true);
  for (const s of [undefined, {}, { groupStrip: 'on' }, { look: 'classic', groupStrip: 'on' }, { look: 'new' }, { look: 'new', groupStrip: 'off' }]) assert.equal(isGroupTap(s), false);
  const both = { look: 'new', groupStrip: 'on', openStyle: 'strip', stripGroups: ['subj'] };
  assert.equal(isStrip(both), true); assert.equal(isGroupTap(both), false); assert.deepEqual(rowGroups(both), []);
});
test('every group has a key; which groups are rows is a list of those keys, in the groups\' order', () => {
  assert.deepEqual(LOOK_GROUPS.map(([n]) => groupKey(n)), ['subj', 'orders', 'exam']);
  assert.deepEqual(Object.keys(GROUP_KEYS), LOOK_GROUPS.map(([n]) => n));
  assert.equal(groupKey('Something else'), '');
  const on = { look: 'new', groupStrip: 'on' };
  assert.deepEqual(rowGroups(on), []);
  assert.deepEqual(rowGroups({ ...on, stripGroups: ['exam', 'subj', 'nope'] }), ['subj', 'exam']);
  assert.deepEqual(rowGroups({ ...on, stripGroups: 'subj' }), [], 'only a list counts');
  assert.deepEqual(rowGroups({ look: 'classic', groupStrip: 'on', stripGroups: ['subj'] }), [], 'Classic: none');
  assert.deepEqual(rowGroups({ look: 'new', stripGroups: ['subj'] }), [], 'switch off: none, but the list is kept');
  assert.deepEqual(toggleRowGroup({}, 'subj'), ['subj']);
  assert.deepEqual(toggleRowGroup({ stripGroups: ['subj'] }, 'exam'), ['subj', 'exam']);
  assert.deepEqual(toggleRowGroup({ stripGroups: ['subj', 'exam'] }, 'subj'), ['exam']);
  assert.deepEqual(toggleRowGroup({ stripGroups: ['subj'] }, 'nope'), ['subj'], 'an unknown key changes nothing');
  const s = { stripGroups: ['subj'] }; toggleRowGroup(s, 'orders'); assert.deepEqual(s.stripGroups, ['subj'], 'the saved list is not changed in place');
});
test('the new rules are all under html.look-new and stay out of version 86\'s strip rules', () => {
  const rules = LOOK_CSS.replace(/@media[^{]*\{\s*(html\.look-new[^}]*\})\s*\}/g, '$1').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
  const sels = rules.flatMap((sel) => sel.split(',').map((x) => x.trim()));
  const mine = sels.filter((sel) => /gtap|gslide|bslide|bfix/.test(sel));
  assert.ok(mine.length >= 8, 'the rules are there');
  for (const sel of mine) { assert.ok(sel.startsWith('html.look-new '), sel); assert.ok(!/strip/.test(sel), sel); }
  assert.ok(/\.dchips > \.gslide \{[^}]*grid-column:1 \/ -1[^}]*flex-wrap:nowrap[^}]*overflow-x:auto[^}]*scrollbar-width:none/.test(LOOK_CSS), 'a tapped group is one row that slides, no scroll bar');
  assert.ok(/\.dchips > \.dpanel \{[^}]*grid-column:1 \/ -1/.test(LOOK_CSS), 'a panel under its row is the full width');
  assert.ok(/\.dgroup\.gtap:first-child \{ display:flex;/.test(LOOK_CSS), 'the first group name shows when it can be tapped');
});
test('applyLook puts nothing new on the page for these switches', () => {
  const made = []; const cls = new Set();
  const doc = { getElementById: (id) => made.find((m) => m.id === id) || null, createElement: () => ({}), head: { appendChild: (el) => made.push(el) },
    documentElement: { classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) } } };
  applyLook({ groupStrip: 'on', bldStrip: 'on', chartsIn: 'settings', stripGroups: ['subj'] }, doc);
  assert.equal(cls.size, 0, 'Classic with all three on: no class on <html>');
  applyLook({ look: 'new', groupStrip: 'on', bldStrip: 'on', chartsIn: 'settings' }, doc);
  assert.deepEqual([...cls], ['look-new']);
});
test('version 87; app.js asks for look.js 87; marked; css/app.css and the Send day path untouched', () => {
  assert.ok(/BEDSIDE_VERSION = (8[7-9]|9\d|\d{3,});/.test(read('js/version.js')));
  const appjs = read('js/app.js'), look = read('js/look.js'), css = read('css/app.css');
  assert.ok(+(/'look\.js': \[LOOK_BUILD, (\d+)\]/.exec(appjs) || [])[1] >= 87);
  for (const [name, src] of [['app.js', appjs], ['look.js', look]]) {
    assert.ok(src.includes('APP-12-13C  START') && src.includes('APP-12-13C  END'), `${name}: the change is marked`);
    assert.equal(src.split('APP-12-13C  START').length, src.split('APP-12-13C  END').length, `${name}: every START has an END`);
    assert.ok(!/\(\?<[=!]/.test(src), `${name}: no look-behind`);
  }
  for (const act of ['grouptap', 'bldstrip', 'chartsin']) assert.ok(appjs.includes(`data-act="${act}"`) && appjs.includes(`case '${act}'`), act);
  assert.ok(appjs.includes("case 'bld-fix'") && appjs.includes('data-act="bld-fix"'));
  for (const w of ['gtap', 'gslide', 'bslide', 'bfix', 'look-new']) assert.ok(!css.includes(w), `css/app.css has no ${w}`);
  const send = appjs.slice(appjs.indexOf('async function sendDay('), appjs.indexOf('async function sendDay(') + 6000);
  assert.ok(send.length > 1000 && !/groupStrip|bldStrip|chartsIn|stripGroups/.test(send), 'Send day does not look at the new settings');
});
