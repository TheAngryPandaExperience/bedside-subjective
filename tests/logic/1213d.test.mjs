// APP-12-13D (version 88): one fold heading in Settings, "How the app looks", for the switches that change how the app
// is presented. "We also need a heading button for the section in settings that changes presentation of the app. That way
// we can fold in." Made-up data only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { LOOK_BUILD, LOOKS_HEADING, looksSummary } from '../../app/js/look.js';
import { DEFAULT_SETTINGS } from '../../app/js/defaults.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');

test('the heading, and the line it shows when folded: the look first, then only what is turned on', () => {
  assert.equal(LOOKS_HEADING, 'How the app looks');
  for (const s of [undefined, null, {}, { look: 'classic' }, { openStyle: 'below', groupStrip: 'off', bldStrip: 'off', chartsIn: 'list' }]) assert.equal(looksSummary(s), 'Classic look');
  assert.equal(looksSummary({ look: 'new' }), 'New look');
  assert.equal(looksSummary({ look: 'new', openStyle: 'strip' }), 'New look · strip');
  assert.equal(looksSummary({ look: 'new', groupStrip: 'on' }), 'New look · group rows');
  assert.equal(looksSummary({ bldStrip: 'on' }), 'Classic look · buildings row');
  assert.equal(looksSummary({ chartsIn: 'settings' }), 'Classic look · Dx and Meds here');
  assert.equal(looksSummary({ look: 'new', openStyle: 'strip', groupStrip: 'on', bldStrip: 'on', chartsIn: 'settings' }), 'New look · strip · group rows · buildings row · Dx and Meds here');
  assert.equal(looksSummary({ look: 'classic', openStyle: 'strip' }), 'Classic look · strip', 'it says what is CHOSEN, also where the choice does nothing yet');
});
test('the section starts open: nothing about it is saved to start', () => {
  assert.equal(DEFAULT_SETTINGS.folded?.[`set.${LOOKS_HEADING}`], undefined);
});
test('version 88; app.js asks for look.js 88; marked; the five pairs are inside the block; css/app.css and Send day untouched', () => {
  assert.ok(LOOK_BUILD >= 88);
  assert.ok(/BEDSIDE_VERSION = (8[8-9]|9\d|\d{3,});/.test(read('js/version.js')));
  const appjs = read('js/app.js'), look = read('js/look.js'), css = read('css/app.css');
  assert.ok(+(/'look\.js': \[LOOK_BUILD, (\d+)\]/.exec(appjs) || [])[1] >= 88);
  for (const [name, src] of [['app.js', appjs], ['look.js', look]]) {
    assert.ok(src.includes('APP-12-13D  START') && src.includes('APP-12-13D  END'), `${name}: the change is marked`);
    assert.equal(src.split('APP-12-13D  START').length, src.split('APP-12-13D  END').length, `${name}: every START has an END`);
    assert.ok(!/\(\?<[=!]/.test(src), `${name}: no look-behind`);
  }
  const from = appjs.indexOf('id="s-looks" data-setbody'), to = appjs.indexOf('<label>Your name');
  assert.ok(from > 0 && to > from);
  const block = appjs.slice(from, to);
  for (const id of ['s-look', 's-openstyle', 's-grouptap', 's-bldstrip', 's-chartsin']) assert.ok(block.includes(`<div id="${id}">`), `${id} is inside the block`);
  for (const act of ['look', 'openstyle', 'grouptap', 'bldstrip', 'chartsin']) assert.ok(block.includes(`data-act="${act}"`), `${act} keeps its data-act`);
  assert.ok(!block.includes('id="chartsbox"') && appjs.indexOf('id="chartsbox">${chartsHtml()}</div>` : \'<div id="chartsbox" hidden>') < from, 'the Dx and Meds card itself is not in the block');
  for (const w of ['s-looks', 'setbody', 'How the app looks']) assert.ok(!css.includes(w), `css/app.css has no ${w}`);
  const send = appjs.slice(appjs.indexOf('async function sendDay('), appjs.indexOf('async function sendDay(') + 6000);
  assert.ok(send.length > 1000 && !/looksSummary|LOOKS_HEADING|setbody|folded/.test(send), 'Send day does not look at the fold');
});
