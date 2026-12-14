// APP-12-13E (version 89): the "Note Reviewer" button. It opens his Note Reviewer page (a separate page served by his own
// computer through Tailscale) in a new tab. The Bedside app does not talk to that page. Made-up addresses only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import { LOOK_BUILD, LOOK_CSS, REVIEWER_PORT, reviewerCheck, reviewerDefault, reviewerAddress } from '../../app/js/look.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');

test('the default: the computer address\'s https:// and name, port and path dropped, then :8443/', () => {
  assert.equal(REVIEWER_PORT, 8443);
  for (const [from, want] of [
    ['https://example-pc.tail0000.ts.net', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://example-pc.tail0000.ts.net/', 'https://example-pc.tail0000.ts.net:8443/'],
    ['  https://example-pc.tail0000.ts.net  ', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://example-pc.tail0000.ts.net:8765', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://example-pc.tail0000.ts.net:8765/', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://example-pc.tail0000.ts.net:443/some/path/?a=1#x', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://example-pc.tail0000.ts.net:8443/', 'https://example-pc.tail0000.ts.net:8443/'],
    ['HTTPS://Example-PC.tail0000.ts.net', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://name:word@example-pc.tail0000.ts.net/', 'https://example-pc.tail0000.ts.net:8443/'], // a name or password is never carried over
    ['https://100.64.0.7:8765', 'https://100.64.0.7:8443/'],
    ['http://127.0.0.1:8770', 'http://127.0.0.1:8443/'],
    ['http://localhost:8765/', 'http://localhost:8443/'],
  ]) assert.equal(reviewerDefault(from), want, from);
});
test('no default when there is no computer address, or it is not https://', () => {
  for (const from of [undefined, null, '', '   ', 'example-pc.tail0000.ts.net', 'example-pc.tail0000.ts.net:8765', 'http://example-pc.tail0000.ts.net', 'http://192.168.1.20:8765', 'ftp://example-pc.tail0000.ts.net', 'https://', 'javascript:alert(1)', '//example-pc.tail0000.ts.net', 42]) assert.equal(reviewerDefault(from), '', String(from));
});
test('the check on what he types: https:// only, or http:// for 127.0.0.1 / localhost; blank is allowed', () => {
  for (const blank of [undefined, null, '', '   ']) assert.deepEqual(reviewerCheck(blank), { ok: true, url: '', href: '', why: '' });
  for (const [typed, href] of [
    ['https://example-pc.tail0000.ts.net:8443', 'https://example-pc.tail0000.ts.net:8443/'],
    ['https://example-pc.tail0000.ts.net:8443/', 'https://example-pc.tail0000.ts.net:8443/'],
    ['  https://example-pc.tail0000.ts.net:9443/review  ', 'https://example-pc.tail0000.ts.net:9443/review'],
    ['https://reviewer.example.test', 'https://reviewer.example.test/'],
    ['http://127.0.0.1:8443', 'http://127.0.0.1:8443/'],
    ['http://localhost:8443/', 'http://localhost:8443/'],
  ]) { const r = reviewerCheck(typed); assert.ok(r.ok, typed); assert.equal(r.url, typed.trim()); assert.equal(r.href, href); assert.equal(r.why, ''); }
  for (const typed of ['http://example-pc.tail0000.ts.net:8443', 'http://192.168.1.20:8443', 'http://127.0.0.1.example.test', 'http://localhost.example.test', 'example-pc.tail0000.ts.net:8443', 'example-pc.tail0000.ts.net', 'ftp://example-pc.tail0000.ts.net', 'javascript:alert(1)', 'data:text/html,x', 'file:///c:/x', '//example-pc.tail0000.ts.net', 'https://', 'https:example-pc.tail0000.ts.net', 'https://example pc.ts.net', 'https://name:word@example-pc.tail0000.ts.net', 'https://name@example-pc.tail0000.ts.net']) {
    const r = reviewerCheck(typed);
    assert.equal(r.ok, false, typed); assert.equal(r.href, ''); assert.ok(/Note Reviewer address/.test(r.why), `${typed}: it says why`);
  }
});
test('the address the button opens: the typed one wins; blank uses the default; neither = none', () => {
  const pc = 'https://example-pc.tail0000.ts.net:8765';
  assert.equal(reviewerAddress({ receiverUrl: pc }), 'https://example-pc.tail0000.ts.net:8443/');
  assert.equal(reviewerAddress({ receiverUrl: pc, reviewerUrl: '' }), 'https://example-pc.tail0000.ts.net:8443/');
  assert.equal(reviewerAddress({ receiverUrl: pc, reviewerUrl: '   ' }), 'https://example-pc.tail0000.ts.net:8443/');
  assert.equal(reviewerAddress({ receiverUrl: pc, reviewerUrl: 'https://reviewer.example.test:9443/review' }), 'https://reviewer.example.test:9443/review');
  assert.equal(reviewerAddress({ receiverUrl: '', reviewerUrl: 'https://reviewer.example.test:9443' }), 'https://reviewer.example.test:9443/');
  assert.equal(reviewerAddress({ reviewerUrl: 'http://127.0.0.1:8443' }), 'http://127.0.0.1:8443/');
  for (const s of [undefined, null, {}, { receiverUrl: '' }, { receiverUrl: '', reviewerUrl: '' }, { receiverUrl: 'http://192.168.1.20:8765' }]) assert.equal(reviewerAddress(s), '', JSON.stringify(s));
  // an address that got into the settings some other way and would not pass the check is not opened: the default is
  assert.equal(reviewerAddress({ receiverUrl: pc, reviewerUrl: 'javascript:alert(1)' }), 'https://example-pc.tail0000.ts.net:8443/');
  assert.equal(reviewerAddress({ reviewerUrl: 'http://reviewer.example.test' }), '');
  // nothing is ever added to the address: no token, no question mark of the app's own
  for (const s of [{ receiverUrl: pc, receiverToken: 'made-up-token' }, { receiverUrl: pc, receiverToken: 'made-up-token', reviewerUrl: 'https://reviewer.example.test' }]) { const a = reviewerAddress(s); assert.ok(!a.includes('made-up-token') && !a.includes('?') && !a.includes('#'), a); }
});
test('the service worker leaves another origin alone (so the Note Reviewer page is never cached or answered by it)', () => {
  const src = read('sw.js');
  const heard = {};
  const self = { BEDSIDE_VERSION: 1, addEventListener: (name, fn) => { heard[name] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  const fetched = [];
  const ctx = vm.createContext({ self, importScripts() {}, location: new URL('https://app.example.test/bedside/app/'), URL, caches: { open: async () => ({ put() {}, addAll() {} }), match: async () => undefined, keys: async () => [] }, fetch: (r) => { fetched.push(r.url); return new Promise(() => {}); } });
  vm.runInContext(src, ctx);
  const ask = (url, method = 'GET') => { let took = false; heard.fetch({ request: { url, method }, respondWith() { took = true; } }); return took; };
  assert.equal(ask('https://app.example.test/bedside/app/js/app.js'), true, 'its own files: answered by the service worker, as before');
  for (const url of ['https://example-pc.tail0000.ts.net:8443/', 'https://example-pc.tail0000.ts.net:8443/review', 'https://app.example.test:8443/', 'http://app.example.test/bedside/app/', 'http://127.0.0.1:8443/']) assert.equal(ask(url), false, `${url}: passed through untouched`);
  assert.deepEqual(fetched, ['https://app.example.test/bedside/app/js/app.js'], 'and it asked the network for nothing but its own file');
  assert.ok(src.includes('url.origin !== location.origin'), 'the line that does it is still there');
  assert.ok(!/8443|reviewer/i.test(src), 'sw.js knows nothing about the Note Reviewer');
});
test('the app only opens the page: no fetch to it, nothing added to the address, a plain link', () => {
  const appjs = read('js/app.js'), look = read('js/look.js');
  // every place app.js uses the address
  const uses = appjs.split('\n').filter((l) => /reviewerHref\(|reviewerAddress\(|reviewerUrl/.test(l) && !l.trim().startsWith('//'));
  assert.ok(uses.length >= 3);
  for (const l of uses) assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|window\.open|location\.(href|assign|replace)|receiverToken|X-Token/.test(l), l.trim().slice(0, 120));
  const fn = appjs.slice(appjs.indexOf('function reviewerHref()'), appjs.indexOf('function pcDraw()'));
  assert.ok(fn.length > 200 && !/fetch\(|XMLHttpRequest|sendBeacon|receiverToken|X-Token|\bday\b|\.mrn|patients/.test(fn), 'the button is built from the address alone');
  assert.ok(/<a id="nrlink" class="nrlink" href="\$\{esc\(href\)\}" target="_blank" rel="noopener"/.test(fn), 'a link that opens in a new tab, rel="noopener"');
  assert.ok(!/data-act/.test(fn), 'it has no data-act: the app\'s own tap handler does nothing with it');
  assert.ok(/globalThis\.BEDSIDE_DEMO \? ''/.test(fn), 'never in the demo');
  const fns = look.slice(look.indexOf('APP-12-13E  START'), look.indexOf('APP-12-13E  END'));
  assert.ok(!/fetch\(|XMLHttpRequest|receiverToken|document|window/.test(fns), 'look.js: the three functions touch no page and no network');
});
test('version 89; app.js asks for look.js 89; marked; New look rules under html.look-new; css/app.css and Send day untouched', () => {
  assert.ok(LOOK_BUILD >= 89);
  assert.ok(/BEDSIDE_VERSION = (89|9\d|\d{3,});/.test(read('js/version.js')));
  const appjs = read('js/app.js'), look = read('js/look.js'), css = read('css/app.css');
  assert.ok(+(/'look\.js': \[LOOK_BUILD, (\d+)\]/.exec(appjs) || [])[1] >= 89);
  for (const [name, src] of [['app.js', appjs], ['look.js', look]]) {
    assert.ok(src.includes('APP-12-13E  START') && src.includes('APP-12-13E  END'), `${name}: the change is marked`);
    assert.equal(src.split('APP-12-13E  START').length, src.split('APP-12-13E  END').length, `${name}: every START has an END`);
    assert.ok(!/\(\?<[=!]/.test(src), `${name}: no look-behind`);
  }
  const rules = LOOK_CSS.split('}').map((r) => r.split('{')[0].trim()).filter((sel) => /nrrow|nrlink/.test(sel));
  assert.ok(rules.length >= 2);
  for (const sel of rules) assert.ok(sel.startsWith('html.look-new'), sel);
  for (const w of ['nrlink', 'nrrow', 's-reviewer', 'Note Reviewer']) assert.ok(!css.includes(w), `css/app.css has no ${w}`);
  // the Settings box sits right under the computer address, before the other computers
  const a = appjs.indexOf('id="s-url"'), b = appjs.indexOf('id="s-reviewer"'), c = appjs.indexOf('id="s-urls"');
  assert.ok(a > 0 && a < b && b < c);
  assert.ok(appjs.slice(a, c).includes('Note Reviewer address'));
  const send = appjs.slice(appjs.indexOf('async function sendDay('), appjs.indexOf('async function sendDay(') + 6000);
  assert.ok(send.length > 1000 && !/reviewer/i.test(send), 'Send day does not look at the Note Reviewer address');
});
