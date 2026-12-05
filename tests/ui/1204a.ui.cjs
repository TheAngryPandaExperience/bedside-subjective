// Made-up patients only (the demo). APP-12-04A: Send day goes to more than one computer.
const { chromium, devices } = require('playwright');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAACgAAAAeCAYAAABe3VzdAAAAW0lEQVR4AezSywkAIAwE0WD/PfspYCEwl4ADetKF8LKrqvbk+wa88809Dkh3o6CCVIDm7aCCVIDm7aCCVIDm7aCCVIDm7aCCVIDmf+kgdcp5BbNN70XBnlP+dQAAAP//UO/WBwAAAAZJREFUAwCBSygVr8iSUAAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn');
  // every request to a computer is written down; down.test cannot be reached while __down is set
  await page.evaluate(() => {
    const f = self.fetch; window.__calls = []; window.__down = true;
    self.fetch = (u, o) => {
      const url = new URL(String(u?.url || u), location.href);
      if (url.pathname.includes('/api/')) {
        window.__calls.push({ host: url.host, what: url.pathname.split('/api/')[1] });
        if (url.host === 'down.test' && window.__down) return Promise.reject(new TypeError('Failed to fetch'));
      }
      return f(u, o);
    };
  });
  const calls = (what) => page.evaluate((w) => window.__calls.filter((c) => c.what === w).map((c) => c.host), what);
  // Settings: two more computers
  await page.click('[data-act="settings"]'); await page.waitForSelector('#s-urls');
  ok((await page.inputValue('#s-urls')) === '', 'the box for more computers starts empty');
  await page.fill('#s-urls', 'https://two.test\nhttps://down.test');
  await page.click('[data-act="test-receiver"]'); await page.waitForTimeout(1800);
  const said = await page.evaluate(() => document.body.innerText);
  ok(/two: connected/.test(said) && /down: not reachable/.test(said), 'Test connection names each computer and says which one is not reachable');
  await page.click('[data-act="save-settings"]'); await page.waitForTimeout(600);
  await page.click('[data-act="settings"]').catch(() => {}); await page.waitForTimeout(300);
  ok((await page.inputValue('#s-urls').catch(() => '')) === 'https://two.test\nhttps://down.test', 'the addresses are kept in Settings');
  await page.goBack().catch(() => {}); await page.waitForSelector('.pt-btn');
  // a lab picture on one patient, then Send day
  await page.click('.pt-btn >> nth=1'); await page.waitForSelector('#note'); await page.waitForTimeout(300);
  const f = await page.$('[data-chipsfold][aria-expanded="false"]'); if (f) await f.click();
  await page.click('.dchip[data-dkey="labs"]'); await page.waitForSelector('#labspanel');
  await page.setInputFiles('#labcam', { name: 'IMG_0001.png', mimeType: 'image/png', buffer: PNG }); await page.waitForSelector('[data-labfile]');
  await page.click('[data-dclose]'); await page.waitForTimeout(400); await page.goBack(); await page.waitForSelector('[data-act="send"]');
  await page.evaluate(() => { window.__calls = []; });
  await page.click('[data-act="send"]');
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(900); const more = await page.$('[data-act="send-blanks"], [data-act="send-clashes"]'); if (more) await more.click(); else break; }
  await page.waitForFunction(() => window.__calls.filter((c) => c.what === 'lab').length >= 3, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  const sends = await calls('send');
  ok(sends.length === 3 && sends.includes('two.test') && sends.includes('down.test'), 'Send day goes to all three computers: ' + sends.join(', '));
  const text1 = await page.evaluate(() => document.body.innerText);
  ok(/NOT reached: down/.test(text1) && / and two/.test(text1), 'the message names the computers that got it and the one that did not');
  const labs1 = await calls('lab');
  ok(labs1.includes('two.test') && labs1.includes('down.test') && labs1.length === 3, 'the lab picture is sent to each: ' + labs1.join(', '));
  const kept = () => page.evaluate(() => new Promise((res) => { const r = indexedDB.open('bedside-demo'); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = () => res(q.result.filter((k) => String(k).startsWith('file:')).length); }; }));
  ok((await kept()) === 1, 'the picture stays on the phone while one computer still lacks it');
  ok(!(await page.$('#unsent .pending, [data-act="send"].pending')) && !/could not be sent/i.test(text1), 'the day is not marked unsent: one computer has it');
  // the third computer comes back: the day and the picture go there without a tap
  await page.evaluate(() => { window.__calls = []; window.__down = false; document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForFunction(() => window.__calls.some((c) => c.what === 'lab' && c.host === 'down.test'), null, { timeout: 15000 });
  await page.waitForTimeout(900);
  const again = await page.evaluate(() => window.__calls.map((c) => `${c.host} ${c.what}`));
  ok(again.includes('down.test send') && !again.includes('two.test send') && !again.includes('two.test lab'), 'only the computer that missed it is sent to: ' + again.join(', '));
  ok((await kept()) === 0, 'once every computer has the picture, the phone lets its copy go');
  await page.evaluate(() => { window.__calls = []; document.dispatchEvent(new Event('visibilitychange')); }); await page.waitForTimeout(1500);
  ok((await calls('send')).length === 0, 'nothing is sent again after that');
  ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(`1204a ui: ${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
