const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 824 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block', colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8765/demo.html'); await page.waitForSelector('.pt-btn'); await page.waitForTimeout(600);
  await page.screenshot({ path: '/tmp/vid/e1.jpg', type: 'jpeg', quality: 80, fullPage: true });
  console.log(await page.locator('.pt-btn').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim())));
  console.log((await page.locator('button').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean))).join(' | ').slice(0, 900));
  await browser.close();
})();
