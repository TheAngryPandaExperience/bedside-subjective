// Builds "Bedside demo.html": the demo as ONE file that opens straight from a phone's Downloads, with no connection
// and nothing to install. Made-up patients only; everything is kept in memory and forgotten when the page is closed.
// Run from the repository's top folder:  node tools/build-demo-file.mjs [output file]
import { createRequire } from 'node:module';
const { build } = createRequire(import.meta.url)('esbuild'); // needs esbuild: npm install esbuild (or NODE_PATH pointing at it)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(ROOT, 'Bedside demo.html');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const bundle = await build({ entryPoints: [path.join(ROOT, 'app/js/app.js')], bundle: true, format: 'iife', write: false, minify: true, legalComments: 'none', target: 'es2020', logLevel: 'error',
  define: { 'import.meta.url': 'location.href' } }); // one file has no module address; the photo/PDF readers (not in this file) are the only users
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
const version = read('app/js/version.js').match(/BEDSIDE_VERSION = (\d+)/)[1];
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#7a4a00">
<title>Bedside demo</title>
<!-- Bedside demo, one file, app version ${version}. Made-up patients only. Nothing is sent anywhere and nothing is saved. -->
<style>${read('app/css/app.css')}</style>
</head>
<body>
<noscript><p style="font:18px system-ui;padding:20px">This demo needs a web browser with JavaScript. Open this file with <b>Chrome</b> (press and hold the file, choose "Open with", then Chrome).</p></noscript>
<main id="app" aria-live="polite"></main>
<div id="toast" role="status" hidden></div>
<script>self.BEDSIDE_DEMO_MEMORY = true;</script>
<script>${safe(read('app/js/demo.js'))}</script>
<script>${safe(bundle.outputFiles[0].text)}</script>
</body>
</html>
`;
writeFileSync(out, html);
console.log(`wrote ${out} (${Math.round(html.length / 1024)} KB, app version ${version})`);
