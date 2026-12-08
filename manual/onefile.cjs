// Made-up patients only. Checks the one-file demo made by tools/build-demo-file.mjs. Run: node tests/manual/onefile.cjs "Bedside demo.html"
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  for (const blockIdb of [false, true]) {
    const tag = blockIdb ? '[storage refused] ' : '[file opened] ';
    const ctx = await browser.newContext({ ...devices['Galaxy S9+'] });
    if (blockIdb) await ctx.addInitScript(() => { const bad = () => { throw new DOMException('denied', 'SecurityError'); }; Object.defineProperty(window, 'indexedDB', { get: bad }); Object.defineProperty(window, 'sessionStorage', { get: bad }); });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    const reqs = []; page.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) reqs.push(r.url()); });
    await page.goto('' + require('url').pathToFileURL(process.argv[2] || 'Bedside demo.html').href + ''); await page.waitForSelector('.pt-btn', { timeout: 15000 });
    const names = () => page.$$eval('.pt-btn .name', (els) => els.map((e) => e.textContent.trim()));
    ok((await names()).length === 6 && !!(await page.$('#demo-bar')), tag + 'opens from a file with six made-up patients and the demo bar');
    await page.waitForFunction(() => /8 patients in the chart/.test(document.querySelector('#app').textContent), null, { timeout: 15000 });
    ok(true, tag + 'charts arrive');
    await page.click('.pt-btn >> nth=1'); await page.waitForSelector('[data-dkey="dx"]');
    await page.click('[data-dkey="dx"]'); await page.waitForTimeout(500);
    ok((await page.textContent('#app')).includes('Pneumonia, unspecified organism'), tag + 'Dx shows diagnoses');
    await page.click('[data-act="back"]'); await page.waitForSelector('.pt-btn');
    await page.click('.pt-btn >> nth=2'); await page.waitForSelector('[data-act="back"]');
    ok((await page.textContent('#app')).includes('Start from last note'), tag + 'yesterday\'s note is offered');
    await page.click('[data-act="back"]'); await page.waitForSelector('.pt-btn');
    await page.click('[data-act="import"]'); await page.waitForSelector('[data-act="roster-load"]', { timeout: 15000 });
    await page.click('[data-act="roster-load"]'); await page.waitForSelector('[data-act="add-roster"]');
    await page.click('[data-act="add-roster"]'); await page.waitForSelector('.pt-btn');
    ok((await names()).length === 8, tag + 'the roster adds two patients');
    await page.click('[data-act="ptlist-make"]'); await page.waitForSelector('#ptlist-text');
    ok((await page.inputValue('#ptlist-text')).includes('8 patients'), tag + 'the patient list is made');
    await page.click('[data-act="ptlist-copy"]'); await page.waitForTimeout(300);
    await page.click('[data-act="send"]'); await page.waitForTimeout(1200);
    for (const again of ['send-blanks', 'send-clashes']) { const b = await page.$(`[data-act="${again}"]`); if (b) { await b.click(); await page.waitForTimeout(1200); } }
    ok((await page.textContent('#app')).includes('DEMO - nothing left this phone'), tag + 'Send shows the demo receipt');
    await page.click('#demo-reset'); await page.click('#demo-reset'); await page.waitForSelector('.pt-btn'); await page.waitForTimeout(500);
    ok((await names()).length === 6, tag + 'Start over puts the six patients back');
    ok(reqs.length === 0, tag + 'no request left the file: ' + reqs.slice(0, 2).join(' '));
    ok(errors.length === 0, tag + 'no page errors ' + errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
  console.log(`${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
