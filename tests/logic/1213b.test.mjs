// APP-12-13B (version 86): "When a button opens" - below the buttons, or the buttons fold to a strip. Made-up data only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { LOOK_CSS, LOOK_BUILD, OPEN_STYLES, openStyle, isStrip, isNewLook, applyLook } from '../../app/js/look.js';
import { DEFAULT_SETTINGS } from '../../app/js/defaults.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');

test('"below" is the default; only "strip" folds the buttons', () => {
  assert.ok(LOOK_BUILD >= 86);
  assert.deepEqual(OPEN_STYLES, [['below', 'Below the buttons'], ['strip', 'Buttons fold to a strip']]);
  assert.equal(DEFAULT_SETTINGS.openStyle, undefined, 'nothing saved = below, as before');
  for (const s of [undefined, null, {}, { openStyle: 'below' }, { openStyle: 'STRIP' }, { openStyle: 1 }, { openStyle: 'D' }]) assert.equal(openStyle(s), 'below');
  assert.equal(openStyle({ openStyle: 'strip' }), 'strip');
});
test('the strip works in the New look only', () => {
  assert.equal(isStrip({ look: 'new', openStyle: 'strip' }), true);
  for (const s of [undefined, {}, { openStyle: 'strip' }, { look: 'classic', openStyle: 'strip' }, { look: 'new' }, { look: 'new', openStyle: 'below' }]) assert.equal(isStrip(s), false);
  assert.equal(isNewLook({ openStyle: 'strip' }), false, 'choosing the strip does not turn the New look on');
});
test('every strip rule needs html.look-new AND .open-strip AND the row marked "strip"', () => {
  const rules = LOOK_CSS.replace(/@media[^{]*\{\s*(html\.look-new[^}]*\})\s*\}/g, '$1').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
  const sels = rules.flatMap((sel) => sel.split(',').map((x) => x.trim()));
  const strip = sels.filter((sel) => /strip/.test(sel));
  assert.ok(strip.length >= 6, 'the strip rules are there');
  for (const sel of strip) assert.ok(sel.startsWith('html.look-new.open-strip .dchips.strip'), sel);
  const loose = sels.filter((sel) => !sel.startsWith('html.look-new') && !sel.startsWith('.lookpick'));
  assert.deepEqual(loose, [], 'selectors that would also style Classic');
  assert.ok(/\.dchips\.strip \{[^}]*flex-wrap:nowrap[^}]*overflow-x:auto[^}]*scrollbar-width:none/.test(LOOK_CSS), 'one row, slides sideways, no scroll bar');
  assert.ok(/\.dchips\.strip \.dchip \{[^}]*min-height:40px/.test(LOOK_CSS), 'chips 40 px tall');
  assert.ok(/\.dchips\.strip \.dgroup \{ display:none; \}/.test(LOOK_CSS), 'group labels hidden in the strip');
});
test('applyLook flips open-strip by the setting and is safe to call again', () => {
  const made = [];
  const cls = new Set();
  const doc = { getElementById: (id) => made.find((m) => m.id === id) || null, createElement: () => ({}), head: { appendChild: (el) => made.push(el) },
    documentElement: { classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) } } };
  applyLook({ look: 'new', openStyle: 'strip' }, doc); applyLook({ look: 'new', openStyle: 'strip' }, doc);
  assert.equal(made.length, 1); assert.deepEqual([...cls].sort(), ['look-new', 'open-strip']);
  applyLook({ look: 'new' }, doc);
  assert.deepEqual([...cls], ['look-new']);
  applyLook({ look: 'classic', openStyle: 'strip' }, doc);
  assert.deepEqual([...cls], ['open-strip'], 'kept in Classic, where no rule matches it');
  applyLook({}, doc);
  assert.equal(cls.size, 0); assert.equal(made.length, 1);
});
test('version 86; app.js asks for look.js 86; the prototype options are not in the app', () => {
  assert.ok(/BEDSIDE_VERSION = (8[6-9]|9\d|\d{3,});/.test(read('js/version.js')));
  const appjs = read('js/app.js');
  const need = +(/'look\.js': \[LOOK_BUILD, (\d+)\]/.exec(appjs) || [])[1];
  assert.ok(need >= 86, `NEEDS look.js ${need}`);
  for (const [name, src] of [['app.js', appjs], ['look.js', read('js/look.js')]]) {
    assert.ok(!/opt-[A-E]\b|opt-open|optLayout|PROTOTYPE|get\('opt'\)/.test(src), `${name}: no prototype option code`);
    assert.ok(!/\(\?<[=!]/.test(src), `${name}: no look-behind`);
    assert.ok(src.includes('APP-12-13B  START') && src.includes('APP-12-13B  END'), `${name}: the change is marked`);
  }
  assert.ok(appjs.includes('data-act="openstyle"') && appjs.includes("case 'openstyle'"));
  assert.ok(!read('css/app.css').includes('strip') && !read('css/app.css').includes('look-new'), 'css/app.css was not changed for it');
});
