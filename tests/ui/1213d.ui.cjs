// Made-up patients only. APP-12-13D (version 88): one fold heading in Settings for the switches that change how the app looks.
// "We also need a heading button for the section in settings that changes presentation of the app. That way we can fold in."
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
const H = 'How the app looks';
const HEAD = `[data-setfold="${H}"]`;
const PAIRS = [['look', 'classic', 'new', 'look'], ['openstyle', 'below', 'strip', 'openStyle'], ['grouptap', 'off', 'on', 'groupStrip'], ['bldstrip', 'off', 'on', 'bldStrip'], ['chartsin', 'list', 'settings', 'chartsIn']];
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: 'dark' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(450); };
  const pressed = (act, v) => page.getAttribute(`[data-act="${act}"][data-v="${v}"]`, 'aria-pressed');
  const toSettings = async () => { await tap('[data-act="settings"]'); await page.waitForSelector(HEAD); };
  const toList = async () => { await page.waitForTimeout(2700); await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn'); }; // the toast covers Back for a moment
  const stored = () => page.evaluate(async () => { const s = await import('./js/store.js'); return s.getSettings(); });
  const expanded = () => page.getAttribute(HEAD, 'aria-expanded');
  // the top-level things of Settings, in order: tag, id or fold name or first words
  const outline = () => page.evaluate(() => [...document.querySelector('.stack').children].map((e) => `${e.tagName}:${e.id || e.dataset.sec || e.querySelector('[data-setfold]')?.dataset.setfold || e.querySelector('[id]')?.id || e.textContent.trim().slice(0, 14)}`));
  const place = () => page.evaluate((h) => {
    const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), h: Math.round(b.height) }; };
    const head = document.querySelector(`[data-setfold="${h}"]`), body = document.querySelector('#s-looks'), sum = document.querySelector('#s-looks-sum');
    return { head: box(head), text: head.childNodes[0].textContent.trim(), body: body ? box(body) : null, sec: body?.parentElement.className || '', secName: body?.parentElement.dataset.sec || '', hidden: !!body?.parentElement.hidden,
      inside: [...body.querySelectorAll(':scope > div')].map((e) => e.id).join(','), acts: [...new Set([...body.querySelectorAll('[data-act]')].map((e) => e.dataset.act))].join(','),
      sum: sum ? { text: sum.textContent, box: box(sum), lineH: parseFloat(getComputedStyle(sum).lineHeight) || 0 } : null, name: box(document.querySelector('#s-provider')),
      docW: document.documentElement.scrollWidth, vw: window.innerWidth, headColor: getComputedStyle(head).color, bg: getComputedStyle(document.body).backgroundColor };
  }, H);

  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');

  for (const look of ['classic', 'new']) {
    await toSettings();
    if (look === 'new') { await tap('[data-act="look"][data-v="new"]'); ok(await page.evaluate(() => document.documentElement.classList.contains('look-new')), 'new: the New look is on'); }
    // ---------- the heading, open to start ----------
    let p = await place();
    ok(await page.locator(HEAD).count() === 1 && p.text === `▾ ${H}`, `${look}: the heading "${H}" with the open caret: ${p.text}`);
    ok(await expanded() === 'true' && !p.hidden && await page.isVisible('#s-look'), `${look}: it starts open`);
    ok(p.sec.includes('setsec') && p.secName === H, `${look}: it is one of Settings' own fold sections (same markup as "Note template")`);
    ok(await page.evaluate((h) => { const a = document.querySelector(`[data-setfold="${h}"]`), b = document.querySelector('[data-setfold="Note template"]'); return a.getAttribute('style') === b.getAttribute('style') && a.className === b.className && a.parentElement.tagName === 'H2' && b.parentElement.tagName === 'H2'; }, H), `${look}: the heading button is built like the other Settings headings`);
    // APP-12-16A (version 90): the Calendar pair (Month grid / By building) was added under the heading on purpose, after the five
    // APP-12-17A (version 91): the "Seen for card" pair (On / Off) was added under the heading on purpose, after the Calendar pair
    ok(p.inside === 's-look,s-openstyle,s-grouptap,s-bldstrip,s-chartsin,s-calview,s-seenfor', `${look}: the five pairs are under it, in the old order, then version 90's Calendar pair and version 91's Seen for card pair: ${p.inside}`);
    ok(p.acts === 'look,openstyle,grouptap,bldstrip,chartsin,calview,seenfor', `${look}: and nothing else is: ${p.acts}`);
    ok(p.sum === null, `${look}: open, there is no summary line`);
    ok(p.head.top < p.body.top && p.body.bottom <= p.name.top && p.docW <= p.vw, `${look}: heading, then the pairs, then "Your name"; the page is not wider than the screen (${p.docW})`);
    ok(p.headColor !== p.bg, `${look}: the heading can be read (${p.headColor} on ${p.bg})`);
    // ---------- nothing else moved ----------
    const o = await outline();
    const at = o.indexOf(`H2:${H}`);
    ok(o[0] === 'DIV:chartsbox' && at === 2 && o[3] === `DIV:${H}` && o[4] === 'LABEL:s-provider' && o[6] === 'LABEL:s-autoclock' && o[7] === 'H2:Note template', `${look}: card place, Buildings row, the heading and its block, Your name, Time clock, Clock in, Note template: ${o.slice(0, 8).join(' | ')}`);
    const names = await page.locator('[data-setfold]').evaluateAll((els) => els.map((e) => e.dataset.setfold));
    ok(names.join('|') === [H, 'Note template', 'Location buttons', 'Smart phrases and shortcuts', 'Antibiotics list', 'Clinical rules', 'Privacy', 'Computer', 'Backup', 'Reset'].join('|'), `${look}: the other fold headings are the same, in the same order: ${names.join('|')}`);
    ok(await page.evaluate(() => { const b = document.querySelector('[data-sec="Note template"]'); return !!b.querySelector('#s-template') && !!b.querySelector('#s-standing') && !b.querySelector('#s-provider') && !document.querySelector('.setsec #s-provider') && !document.querySelector('.setsec #s-autoclock') && !document.querySelector('.setsec [data-act="timelog"]'); }), `${look}: "Your name", Time log and "Clock in by itself" are in no fold, as before`);
    // ---------- every pair still works, inside the section ----------
    const start = await stored();
    await page.fill('#s-provider', 'Pat Demo NP');
    for (const [act, off, on, key] of PAIRS.filter((x) => x[0] !== 'look')) {
      ok(await page.locator(`#s-looks [data-act="${act}"]`).count() === 2 && await page.locator(`[data-act="${act}"]`).count() === 2, `${look} ${act}: two buttons, both under the heading`);
      const was = (await pressed(act, on)) === 'true';
      await tap(`[data-act="${act}"][data-v="${was ? off : on}"]`);
      ok(await pressed(act, was ? off : on) === 'true' && (await stored())[key] === (was ? off : on), `${look} ${act}: a tap lights it and saves it at once`);
      await page.waitForTimeout(2700);
      await tap(`[data-act="${act}"][data-v="${was ? on : off}"]`);
      ok(await pressed(act, was ? on : off) === 'true' && ((await stored())[key] || off) === (was ? on : off), `${look} ${act}: and back`);
      await page.waitForTimeout(2700);
    }
    ok(await page.inputValue('#s-provider') === 'Pat Demo NP' && await expanded() === 'true', `${look}: the taps left the rest of the form and the fold as they were`);
    ok(JSON.stringify((await stored()).folded || {}) === JSON.stringify(start.folded || {}), `${look}: the taps did not touch what is folded`);
    // ---------- fold ----------
    await page.evaluate(() => window.scrollTo(0, 0));
    await tap(HEAD);
    p = await place();
    ok(await expanded() === 'false' && p.hidden && p.text === `▸ ${H}`, `${look}: a tap folds it; the caret turns: ${p.text}`);
    for (const id of ['s-look', 's-openstyle', 's-grouptap', 's-bldstrip', 's-chartsin', 's-calview' /* APP-12-16A */, 's-seenfor' /* APP-12-17A */]) ok(!(await page.isVisible(`#${id}`)) && await page.locator(`#${id}`).count() === 1, `${look}: ${id} is folded away, still in the page`);
    ok(await page.isVisible('#s-provider') && await page.isVisible('[data-act="manage-buildings"]') && await page.isVisible('#s-template'), `${look}: the rest of Settings stays`);
    ok(p.sum && p.sum.text === (look === 'new' ? 'New look' : 'Classic look'), `${look}: folded, the heading says the current choices: ${p.sum?.text}`);
    ok(p.sum.box.left >= 0 && p.sum.box.right <= p.vw && p.sum.box.bottom <= p.name.top && p.docW <= p.vw && p.sum.box.h <= p.sum.lineH * 1.3, `${look}: the summary is one line inside the screen, above "Your name"`);
    ok((await stored()).folded?.[`set.${H}`] === true, `${look}: the fold is kept in settings.folded["set.${H}"]`);
    ok(await page.isVisible('[data-act="save-settings"]'), `${look}: Save is still there`);
    // ---------- remembered after the app is closed and opened; Save keeps it and still reads the form ----------
    await page.reload(); await page.waitForSelector('.pt-btn'); await toSettings();
    ok(await expanded() === 'false' && !(await page.isVisible('#s-look')) && (await place()).sum.text === (look === 'new' ? 'New look' : 'Classic look'), `${look}: still folded after a reload`);
    await page.fill('#s-provider', 'Pat Demo NP 2');
    await tap('[data-act="save-settings"]'); await page.waitForTimeout(2700);
    const sv = await stored();
    ok(sv.providerName === 'Pat Demo NP 2' && sv.folded?.[`set.${H}`] === true && (sv.look || 'classic') === look, `${look}: Save works with the section folded and keeps the fold and the look`);
    if (!(await page.$(HEAD))) await toSettings();
    // ---------- unfold ----------
    await tap(HEAD);
    p = await place();
    ok(await expanded() === 'true' && !p.hidden && p.sum === null && await page.isVisible('#s-chartsin') && (await stored()).folded?.[`set.${H}`] === false, `${look}: a second tap opens it again, and that is kept`);
    ok(await pressed('look', look) === 'true', `${look}: the Look pair shows the look in use`);
    await toList();
  }

  // ================= the summary with choices on (New look) =================
  await toSettings();
  for (const [a, v] of [['bldstrip', 'on'], ['openstyle', 'strip']]) { await tap(`[data-act="${a}"][data-v="${v}"]`); await page.waitForTimeout(2700); }
  await tap(HEAD);
  let p = await place();
  ok(p.sum.text === 'New look · strip · buildings row' && p.sum.box.h <= p.sum.lineH * 1.3 && p.docW <= p.vw, 'summary: "New look · strip · buildings row" on one line: ' + p.sum.text);
  await tap(HEAD);
  for (const [a, v] of [['grouptap', 'on'], ['chartsin', 'settings']]) { await tap(`[data-act="${a}"][data-v="${v}"]`); await page.waitForTimeout(2700); }
  // the Dx and Meds card is content: it is at the top of Settings, outside the heading's block; only its switch is under the heading
  ok(await page.evaluate(() => { const c = document.querySelector('#chartsbox'); return document.querySelector('.stack').firstElementChild === c && !c.hidden && !c.closest('.setsec') && !!document.querySelector('#s-looks #s-chartsin'); }), 'the "Dx and Meds on this phone" card stays first in Settings, outside the block; its switch is under the heading');
  await page.evaluate(() => window.scrollTo(0, 0));
  await tap(HEAD);
  p = await place();
  ok(p.sum.text === 'New look · strip · group rows · buildings row · Dx and Meds here', 'summary with everything on: ' + p.sum.text);
  ok(p.docW <= p.vw && p.sum.box.right <= p.vw && p.sum.box.bottom <= p.name.top, `summary with everything on: it wraps inside the screen, nothing is pushed sideways (${p.docW})`);
  ok(await page.isVisible('#chartsbox') && (await page.innerText('#chartsbox')).includes('Dx and Meds on this phone') && await page.locator('#chartsbox [data-act="fold"]').count() === 1, 'with the heading folded the card still shows, with its own fold');
  const cardFold = await page.getAttribute('#chartsbox [data-act="fold"]', 'aria-expanded');
  await tap('#chartsbox [data-act="fold"]');
  ok(await page.getAttribute('#chartsbox [data-act="fold"]', 'aria-expanded') !== cardFold && await expanded() === 'false', 'the card\'s fold and the heading\'s fold are separate');
  await tap('#chartsbox [data-act="fold"]');
  // the other headings still fold on their own
  await tap('[data-setfold="Privacy"]');
  ok(!(await page.isVisible('#s-ret')) && await expanded() === 'false', 'another heading folds by itself');
  await tap('[data-setfold="Privacy"]');
  // put everything back
  await tap(HEAD);
  for (const [a, v] of [['chartsin', 'list'], ['grouptap', 'off'], ['openstyle', 'below'], ['bldstrip', 'off'], ['look', 'classic']]) { await tap(`[data-act="${a}"][data-v="${v}"]`); await page.waitForTimeout(2700); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await tap(HEAD);
  ok((await place()).sum.text === 'Classic look', 'all back: the folded heading says "Classic look"');
  await tap(HEAD);
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  // Send day is not held up by any of this
  ok(await page.locator('[data-act="send"], [data-act="send-day"]').count() >= 1, 'the Send day button is on the list page');
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1213d ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
