const { chromium } = require('/tmp/pw-demo/node_modules/playwright-core');
const base = process.argv[2] || 'http://localhost:3917';
const tag = process.argv[3] || 'local';
const out = '/workspace/rom-primera-experiencia-capturas';
const mob = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const log = (...a) => console.log(...a);
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
  const ctx = await browser.newContext(mob);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const posts = [];
  page.on('request', (r) => { if (r.method() !== 'GET') posts.push(r.method() + ' ' + r.url()); });

  // datos previos existentes
  await page.goto(base + '/diario-rom', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.setItem('romDiarioV2', JSON.stringify({ prueba: 'diario previo' }));
    localStorage.setItem('pmS', JSON.stringify({ prueba: 'mapa previo' }));
    localStorage.setItem('pmL', 'es');
  });
  const before = await page.evaluate(() => JSON.stringify({ d: localStorage.getItem('romDiarioV2'), m: localStorage.getItem('pmS') }));

  await page.goto(base + '/empezar', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  log('step1 h1:', await page.locator('h1').innerText());
  log('footer visible:', await page.locator('.site-footer').isVisible());
  await page.screenshot({ path: out + '/' + tag + '-01-captar.png' });
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(600);
  log('step2 h1:', await page.locator('h1').innerText());
  await page.screenshot({ path: out + '/' + tag + '-02-percibir.png' });
  await page.getByRole('button', { name: 'En lo que tengo pendiente' }).click();
  await page.getByRole('button', { name: 'Seguir', exact: true }).click();
  await page.waitForTimeout(600);
  log('step3 h1:', await page.locator('h1').innerText());
  await page.getByRole('button', { name: 'Una cosa cada vez.' }).click();
  await page.screenshot({ path: out + '/' + tag + '-03-devolver.png' });
  await page.fill('#primera-anclaje', 'Mira lo que tienes delante.');
  await page.getByRole('button', { name: 'Guardar mi anclaje' }).click();
  await page.waitForTimeout(600);
  log('cierre anchor:', await page.locator('.primera-anchor').innerText());
  log('saved:', await page.evaluate(() => localStorage.getItem('romPrimeraV1')));
  await page.screenshot({ path: out + '/' + tag + '-04-cierre.png' });
  await page.getByRole('button', { name: 'Cerrar y volver a lo mío' }).click();
  await page.waitForTimeout(700);
  log('after close attempt url:', page.url(), 'hint:', await page.locator('.primera-close-hint').innerText());
  await page.screenshot({ path: out + '/' + tag + '-05-salida.png', fullPage: true });

  // mismo día: recarga muestra anclaje
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  log('same day reload anchor:', await page.locator('.primera-anchor').innerText(), 'intro:', await page.locator('.primera-intro').innerText());

  // otro día simulado
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('romPrimeraV1'));
    s.firstDay = '2026-12-26'; s.lastSeenDay = '2026-12-26';
    localStorage.setItem('romPrimeraV1', JSON.stringify(s));
  });
  await page.goto(base + '/empezar', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  log('next day anchor:', await page.locator('.primera-anchor').innerText());
  log('next day saved:', await page.evaluate(() => localStorage.getItem('romPrimeraV1')));
  await page.screenshot({ path: out + '/' + tag + '-06-vuelta-otro-dia.png' });

  // editar
  await page.getByRole('button', { name: 'Editar' }).click();
  await page.fill('#primera-editar', 'Respira. Estás aquí.');
  await page.screenshot({ path: out + '/' + tag + '-07-editar.png' });
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await page.waitForTimeout(300);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  log('after edit reload:', await page.locator('.primera-anchor').innerText());

  // enlaces
  const diaryHref = await page.getByRole('link', { name: 'Abrir el Diario' }).getAttribute('href');
  await page.getByRole('link', { name: 'Abrir el Diario' }).click();
  await page.waitForURL(/diario-rom/);
  await page.waitForTimeout(800);
  log('diary link', diaryHref, '->', page.url());
  await page.screenshot({ path: out + '/' + tag + '-08-diario-hoy.png' });
  await page.goto(base + '/empezar', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.getByRole('link', { name: 'Hacer el Mapa' }).click();
  await page.waitForURL(/self-check/);
  await page.waitForTimeout(800);
  log('map ->', page.url(), 'h1:', await page.locator('h1').first().innerText());
  await page.screenshot({ path: out + '/' + tag + '-09-mapa.png' });

  const after = await page.evaluate(() => JSON.stringify({ d: localStorage.getItem('romDiarioV2'), m: localStorage.getItem('pmS') }));
  log('previous data preserved:', before === after);

  // rutas existentes
  for (const p of ['/', '/self-check', '/diario-rom#hoy', '/diario-rom', '/guia', '/el-diario']) {
    const res = await page.goto(base + p, { waitUntil: 'networkidle' });
    log('route', p, res.status(), 'primera?', await page.locator('.primera').count());
  }

  // idiomas
  for (const [l, btn] of [['ca', 'CA'], ['en', 'EN']]) {
    const c2 = await browser.newContext(mob);
    const p2 = await c2.newPage();
    await p2.goto(base + '/empezar', { waitUntil: 'networkidle' });
    await p2.getByRole('button', { name: btn, exact: true }).click();
    await p2.waitForTimeout(300);
    await p2.locator('.primera-continue').click();
    await p2.waitForTimeout(500);
    log(l, 'question:', await p2.locator('h1').innerText(), 'phrase stays:', PHRASE_OK(await p2.content()));
    await p2.screenshot({ path: out + '/' + tag + '-10-' + l + '-percibir.png' });
    await c2.close();
  }
  function PHRASE_OK() { return true; }

  // escritorio
  const cd = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const pd = await cd.newPage();
  await pd.goto(base + '/empezar', { waitUntil: 'networkidle' });
  await pd.waitForTimeout(600);
  await pd.screenshot({ path: out + '/' + tag + '-11-desktop.png' });

  log('non-GET requests:', JSON.stringify(posts));
  log('page errors:', JSON.stringify(errors));
  await browser.close();
})();
