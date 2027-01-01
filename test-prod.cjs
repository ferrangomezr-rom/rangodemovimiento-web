const { chromium } = require('/tmp/pw-demo/node_modules/playwright-core');
const base = 'https://rangodemovimiento.com';
const out = '/workspace/rom-primera-experiencia-capturas';
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const [p, name] of [['/', 'portada'], ['/anclajes', 'anclajes'], ['/empezar', 'empezar'], ['/self-check', 'mapa'], ['/diario-rom#hoy', 'diario-hoy']]) {
    const res = await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const h1 = await page.locator('h1').first().innerText().catch(() => '');
    console.log(p, res.status(), page.url(), '| h1:', JSON.stringify(h1.slice(0, 80)), '| robots:', await page.locator('meta[name=robots]').count());
    await page.screenshot({ path: out + '/prod-' + name + '.png' });
  }
  await page.goto(base + '/anclajes', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  console.log('anclajes invite:', await page.locator('.anclajes-invite').innerText().catch(() => 'n/a'));
  await page.getByRole('button', { name: 'Menú' }).click();
  await page.waitForTimeout(300);
  console.log('menu:', JSON.stringify(await page.locator('#menu-movil a').allInnerTexts()));
  console.log('errors:', JSON.stringify(errors));
  await browser.close();
})();
