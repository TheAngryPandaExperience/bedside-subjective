// Made-up patients and made-up addresses only. APP-12-13E (version 89): the "Note Reviewer" button on the list page.
// It opens his Note Reviewer page (served by his own computer) in a new tab. The app itself asks that page nothing.
const { chromium, devices } = require('playwright');
const U = 'http://127.0.0.1:8765/';
const PC = 'https://example-pc.tail0000.ts.net';            // the made-up computer (the receiver)
const DEF = `${PC}:8443/`;                                   // the Note Reviewer address worked out from it
const OWN = 'https://reviewer.example.test:9443/review';     // a made-up address typed by hand
const TOKEN = 'made-up-token-1213e';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('FAIL', m); } };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: 'dark' });
  // Nothing leaves this computer: the made-up receiver answers "listening"; the made-up Note Reviewer origins answer a
  // blank page, and every request that reaches them is written down with the tab it came from.
  const asked = [];
  const isReviewer = (url) => url.startsWith(`${PC}:8443`) || url.startsWith('https://reviewer.example.test') || url.startsWith('http://127.0.0.1:8443');
  await ctx.route((url) => isReviewer(url.href), (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>made-up reviewer</title>' }));
  await ctx.route((url) => url.href.startsWith(`${PC}/`) || url.href.startsWith(`${PC}:8765/`), (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '{"ok":true}' }));
  const page = await ctx.newPage();
  ctx.on('request', (q) => { if (isReviewer(q.url())) asked.push({ url: q.url(), fromApp: fromApp(q), nav: q.isNavigationRequest(), type: q.resourceType(), method: q.method(), headers: q.headers(), body: q.postData() }); });
  // a tab that is only just opening has no frame yet: such a request is the new tab's own, not the app's
  function fromApp(q) { try { return q.frame().page() === page; } catch { return false; } }
  const appAsked = []; page.on('request', (q) => { if (isReviewer(q.url())) appAsked.push(q.url()); });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const tap = async (sel) => { await page.click(sel); await page.waitForTimeout(450); };
  const stored = () => page.evaluate(async () => { const s = await import('./js/store.js'); return s.getSettings(); });
  const setStored = (patch) => page.evaluate(async (patch) => { const s = await import('./js/store.js'); await s.saveSettings({ ...(await s.getSettings()), ...patch }); }, patch);
  const open = async (file = 'index.html') => { await page.goto(U + file); await page.waitForSelector('#pcstat'); await page.waitForTimeout(700); };
  const toSettings = async () => { await tap('[data-act="settings"]'); await page.waitForSelector('#s-reviewer'); };
  const toList = async () => { await page.waitForTimeout(2700); await tap('[data-act="back"]'); await page.waitForSelector('#pcstat'); await page.waitForTimeout(500); }; // the toast covers Back for a moment
  const save = async () => { await tap('[data-act="save-settings"]'); };
  const link = () => page.evaluate(() => {
    const a = document.getElementById('nrlink'); if (!a) return null;
    const box = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), h: Math.round(b.height), w: Math.round(b.width) }; };
    const cs = getComputedStyle(a), pc = document.querySelector('#pcstat .pcstat');
    return { tag: a.tagName, href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), text: a.textContent, act: a.dataset.act || '', n: document.querySelectorAll('.nrlink').length,
      attrs: [...a.attributes].map((x) => x.name).sort().join(','), box: box(a), pc: box(pc), pcIn: !!a.parentElement.querySelector(':scope > #pcstat'), row: a.parentElement.className,
      color: cs.color, bg: getComputedStyle(document.body).backgroundColor, deco: cs.textDecorationLine, wrap: cs.whiteSpace, style: a.getAttribute('style') || '',
      docW: document.documentElement.scrollWidth, vw: window.innerWidth, send: document.querySelectorAll('[data-act="send"]:not([disabled])').length, bar: box(document.querySelector('.bottom-bar')) };
  });

  // ================= nothing set: no button, and the page is built as before =================
  await open();
  ok(await page.evaluate(() => !globalThis.BEDSIDE_DEMO), 'this is the real app page, not the demo');
  let s = await stored();
  ok(!s.receiverUrl && !s.reviewerUrl, 'a new phone has no computer address and no Note Reviewer address');
  ok(await link() === null && await page.locator('.nrrow').count() === 0, 'no address at all: no Note Reviewer button');
  ok(await page.evaluate(() => { const p = document.getElementById('pcstat'); return p.parentElement.id === 'app' && !p.getAttribute('style') && p.attributes.length === 1 && p.previousElementSibling.className === 'top'; }), 'no address: the computer line is where it was, with nothing around it');
  ok(await page.locator('a[target="_blank"]').count() === 0, 'no address: the list page has no link that opens a new tab');

  // the demo's made-up patients are put on the real page, so the list page has patients and a Send day button
  await page.goto(U + 'demo.html'); await page.waitForSelector('.pt-btn');
  const demo = await page.evaluate(async () => (await import('./js/store.js')).exportAll());
  await open();
  await page.evaluate(async (demo) => { const st = await import('./js/store.js'); await st.importAll(demo); await st.saveSettings({ ...(await st.getSettings()), buildings: demo.settings.buildings, currentBuilding: demo.settings.currentBuilding }); }, demo);
  await page.reload(); await page.waitForSelector('.pt-btn');
  ok(await link() === null && await page.locator('[data-act="send"]:not([disabled])').count() === 1, 'with patients and no address: no button; Send day is there');
  const listBefore = await page.evaluate(() => document.getElementById('pcstat').outerHTML.replace(/\d+:\d+\s?[AP]M/g, 'TIME'));

  // ================= Settings: the box, its grey example, and the default from the computer address =================
  await toSettings();
  ok(await page.evaluate(() => { const u = document.getElementById('s-url'), r = document.getElementById('s-reviewer'), m = document.getElementById('s-urls'); const sec = u.closest('.setsec'); return sec && sec.dataset.sec === 'Computer' && sec.contains(r) && (u.compareDocumentPosition(r) & 4) && (r.compareDocumentPosition(m) & 4) && u.closest('label').nextElementSibling === r.closest('label'); }), 'the box is in "Computer", right under the computer address');
  ok((await page.innerText('label:has(#s-reviewer)')).startsWith('Note Reviewer address'), 'it is labelled "Note Reviewer address"');
  ok(await page.inputValue('#s-reviewer') === '' && await page.getAttribute('#s-reviewer', 'placeholder') === 'https://your-pc.tail1234.ts.net:8443', 'blank, with an example in grey while there is no computer address');
  ok(!(await page.isVisible('#s-reviewer-msg')), 'no message to start');
  for (const [typed, want] of [[PC, DEF], [`${PC}/`, DEF], [`${PC}:8765`, DEF], [`${PC}:8765/some/path`, DEF], ['http://192.168.1.20:8765', 'https://your-pc.tail1234.ts.net:8443'], ['', 'https://your-pc.tail1234.ts.net:8443'], [`${PC}:8765/`, DEF]]) {
    await page.fill('#s-url', typed);
    ok(await page.getAttribute('#s-reviewer', 'placeholder') === want, `computer address "${typed}" -> the grey text says ${want}: ${await page.getAttribute('#s-reviewer', 'placeholder')}`);
  }
  await page.fill('#s-token', TOKEN);
  await save();
  s = await stored();
  ok(s.receiverUrl === `${PC}:8765/` && (s.reviewerUrl || '') === '', 'Save keeps the computer address as before and a blank Note Reviewer address');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Settings is not wider than the screen');
  await toList();

  // ================= the button, in both looks =================
  for (const look of ['classic', 'new']) {
    if (look === 'new') { await toSettings(); await tap('[data-act="look"][data-v="new"]'); await toList(); ok(await page.evaluate(() => document.documentElement.classList.contains('look-new')), 'new: the New look is on'); }
    const l = await link();
    ok(l && l.tag === 'A' && l.n === 1, `${look}: one Note Reviewer link on the list page`);
    ok(l.href === DEF, `${look}: it goes to the computer address with :8443 and nothing else: ${l.href}`);
    ok(l.target === '_blank' && l.rel === 'noopener', `${look}: target="_blank" rel="noopener": ${l.target} ${l.rel}`);
    ok(l.text === 'Note Reviewer' && l.act === '', `${look}: it says "Note Reviewer" and has no data-act`);
    ok(l.attrs === (look === 'new' ? 'class,href,id,rel,target' : 'class,href,id,rel,style,target'), `${look}: no other attribute (no ping, no download, no onclick): ${l.attrs}`);
    ok(!/token|\?|#/.test(l.href) && !l.href.includes(TOKEN), `${look}: no token and no question mark in the address`);
    ok(l.pcIn && l.row === 'nrrow' && l.box.left >= l.pc.right && l.box.top < l.pc.bottom && l.box.bottom > l.pc.top, `${look}: it sits beside the computer line, to its right`);
    ok(l.box.right <= l.vw && l.box.left >= 0 && l.docW <= l.vw && l.box.h >= 40 && l.box.h <= 60 && l.pc.w >= 180, `${look}: inside the screen, a finger-sized button (${l.box.w}x${l.box.h}), the computer line keeps ${l.pc.w} px`);
    ok(l.color !== l.bg && l.deco === 'none' && l.wrap === 'nowrap', `${look}: readable, not underlined, on one line (${l.color} on ${l.bg})`);
    ok(look === 'new' ? l.style === '' : l.style.length > 20, `${look}: ${look === 'new' ? 'styled by look.js only (no style of its own)' : 'styled from app.js (css/app.css unchanged)'}`);
    ok(l.send === 1 && l.box.bottom < l.bar.top, `${look}: Send day is on the page and can be tapped; the link is nowhere near it`);
    // the computer line still works inside the row: a tap asks the computer again and the link stays
    await tap('[data-act="pc-check"]'); await page.waitForTimeout(600);
    const l2 = await link();
    ok(l2 && l2.href === DEF && await page.locator('#pcstat .pcstat').count() === 1, `${look}: after a tap on the computer line the link is still there`);
  }
  ok(asked.length === 0, `opening the app, Settings and the list page asked the Note Reviewer address nothing: ${asked.map((a) => a.url).join(' ')}`);
  await page.reload(); await page.waitForSelector('#nrlink'); await page.waitForTimeout(1500);
  ok(asked.length === 0, `after closing and opening the app: still nothing: ${asked.map((a) => a.url).join(' ')}`);

  // ================= a tap opens a new tab; the app's own tab asks nothing =================
  const before = page.url();
  const [pop] = await Promise.all([ctx.waitForEvent('page'), page.click('#nrlink')]);
  await pop.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(600);
  ok(pop.url() === DEF, `the new tab is at the Note Reviewer address: ${pop.url()}`);
  ok(page.url() === before && await page.locator('#nrlink').count() === 1 && ctx.pages().length === 2, 'the app stays where it was, in its own tab');
  ok(await pop.evaluate(() => window.opener === null), 'the new tab cannot reach back into the app (noopener)');
  ok(asked.length === 1 && asked[0].url === DEF && asked[0].nav && asked[0].type === 'document' && asked[0].method === 'GET' && !asked[0].fromApp && !asked[0].body, `one request only: the new tab opening the page: ${JSON.stringify(asked.map((a) => [a.url, a.type, a.fromApp]))}`);
  ok(asked.every((a) => !('x-token' in a.headers) && !JSON.stringify(a.headers).includes(TOKEN) && !a.url.includes(TOKEN)), 'the token is not sent to it, in the address or in a header');
  ok(asked.filter((a) => a.fromApp).length === 0 && appAsked.length === 0, `the Bedside app itself made no request to the Note Reviewer address: ${appAsked.join(' ')}`);
  await pop.close();
  asked.length = 0;

  // ================= an address typed by hand wins =================
  await toSettings();
  ok(await page.getAttribute('#s-reviewer', 'placeholder') === DEF, 'Settings shows the default in grey');
  await page.fill('#s-reviewer', `  ${OWN} `);
  await save();
  ok((await stored()).reviewerUrl === OWN && !(await page.isVisible('#s-reviewer-msg')), 'a typed https:// address is saved, no message');
  await toList();
  ok((await link()).href === OWN, `the button goes to the typed address: ${(await link()).href}`);
  await page.reload(); await page.waitForSelector('#nrlink');
  ok((await link()).href === OWN, 'and still after the app is closed and opened');

  // ================= an address that is not accepted: a line under the box, and it is not saved =================
  await toSettings();
  ok(await page.inputValue('#s-reviewer') === OWN, 'Settings shows the saved address');
  for (const bad of ['http://reviewer.example.test:9443', 'reviewer.example.test:9443', 'javascript:alert(1)', 'https://name:word@reviewer.example.test']) {
    await page.fill('#s-reviewer', bad);
    await page.fill('#s-provider', `Pat Demo NP ${bad.length}`);
    await save();
    const msg = await page.isVisible('#s-reviewer-msg') ? await page.innerText('#s-reviewer-msg') : '';
    s = await stored();
    ok(/Note Reviewer address/.test(msg) && /not saved/.test(msg), `"${bad}": a line under the box says why: ${msg}`);
    ok(s.reviewerUrl === OWN, `"${bad}": not saved; the address from before is kept: ${s.reviewerUrl}`);
    ok(s.providerName === `Pat Demo NP ${bad.length}` && s.receiverUrl === `${PC}:8765/`, `"${bad}": the rest of Settings was saved all the same`);
    ok(await page.inputValue('#s-reviewer') === bad, `"${bad}": what he typed is still in the box to fix`);
    ok(await page.evaluate(() => { const m = document.getElementById('s-reviewer-msg').getBoundingClientRect(), r = document.getElementById('s-reviewer').getBoundingClientRect(); return m.top >= r.bottom - 8 && m.right <= window.innerWidth && document.documentElement.scrollWidth <= window.innerWidth; }), `"${bad}": the line is under the box, inside the screen`);
    await page.waitForTimeout(2700);
  }
  await page.type('#s-reviewer', 'x');
  ok(!(await page.isVisible('#s-reviewer-msg')), 'the line goes away when he types again');
  await page.fill('#s-reviewer', 'http://127.0.0.1:8443');
  await save();
  ok((await stored()).reviewerUrl === 'http://127.0.0.1:8443' && !(await page.isVisible('#s-reviewer-msg')), 'http://127.0.0.1 is accepted (for testing)');
  await toList();
  ok((await link()).href === 'http://127.0.0.1:8443/', 'and the button goes there');

  // ================= blank again = the default; blank with no computer address = no button =================
  await toSettings();
  await page.fill('#s-reviewer', '');
  await save();
  ok((await stored()).reviewerUrl === '', 'the box emptied: saved as blank');
  await toList();
  ok((await link()).href === DEF, 'blank: back to the computer address with :8443');
  await toSettings();
  await page.fill('#s-url', '');
  await save();
  await toList();
  ok(await link() === null && await page.locator('.nrrow').count() === 0 && await page.evaluate(() => document.getElementById('pcstat').parentElement.id === 'app'), 'blank and no computer address: no button, the computer line as before');
  await tap('[data-act="pc-check"]'); await page.waitForTimeout(500); // the line is asked again, as it is by itself every so often
  ok(await page.evaluate(() => document.getElementById('pcstat').outerHTML.replace(/\d+:\d+\s?[AP]M/g, 'TIME')) === listBefore && await page.locator('[data-act="send"]:not([disabled])').count() === 1, 'with no address the computer line is the same HTML as at the start; Send day is there');
  ok(asked.length === 0, `none of the Settings work asked a Note Reviewer address anything: ${asked.map((a) => a.url).join(' ')}`);

  // ================= the demo: never a button, whatever is saved =================
  await open('demo.html'); await page.waitForSelector('.pt-btn');
  s = await stored();
  ok(await page.evaluate(() => !!globalThis.BEDSIDE_DEMO) && /^https:\/\//.test(s.receiverUrl), `the demo has a (made-up) computer address: ${s.receiverUrl}`);
  for (const look of ['classic', 'new']) {
    await setStored({ look, reviewerUrl: look === 'new' ? OWN : '' });
    await page.reload(); await page.waitForSelector('.pt-btn');
    ok(await link() === null && await page.locator('.nrrow, a[target="_blank"]').count() === 0, `demo, ${look}: no Note Reviewer button${look === 'new' ? ', even with an address saved' : ''}`);
    ok(await page.evaluate(() => { const p = document.getElementById('pcstat'); return p.parentElement.id === 'app' && p.attributes.length === 1; }), `demo, ${look}: the computer line is as before`);
  }
  await setStored({ look: 'classic', reviewerUrl: '' });
  await page.reload(); await page.waitForSelector('.pt-btn');
  await toSettings();
  ok(await page.locator('#s-reviewer').count() === 1, 'demo: the box is in Settings all the same');
  await tap('[data-act="back"]'); await page.waitForSelector('.pt-btn');
  ok(await page.locator('[data-act="send"], [data-act="send-day"]').count() >= 1, 'the Send day button is on the list page');
  ok(asked.length === 0, 'the demo asked a Note Reviewer address nothing');
  ok(appAsked.length === 0, `from start to end the app's own tab asked a Note Reviewer address nothing: ${appAsked.join(' ')}`);
  ok(errors.length === 0, 'no page errors: ' + errors.join(' | '));
  await browser.close();
  console.log(`1213e ui: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
