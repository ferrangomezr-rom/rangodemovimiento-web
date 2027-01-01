const { chromium } = require('/tmp/pw-demo/node_modules/playwright-core');
const base = process.argv[2] || 'http://localhost:3918';
const tag = process.argv[3] || 'v2local';
const out = '/workspace/rom-primera-experiencia-capturas';
const mob = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome' });
  const errors = [], posts = [];
  const watch = (p) => { p.on('pageerror', (e) => errors.push(String(e))); p.on('request', (r) => { if (r.method() !== 'GET') posts.push(r.method() + ' ' + r.url()); }); };
  const items = (p) => p.locator('.anclajes-text').allInnerTexts();

  // 1. primera visita
  const ctx = await browser.newContext(mob);
  const page = await ctx.newPage(); watch(page);
  await page.goto(base + '/diario-rom', { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.setItem('romDiarioV2', JSON.stringify({ prueba: 'diario previo' })); localStorage.setItem('pmS', JSON.stringify({ prueba: 'mapa previo' })); });
  const before = await page.evaluate(() => JSON.stringify({ d: localStorage.getItem('romDiarioV2'), m: localStorage.getItem('pmS') }));
  await page.goto(base + '/anclajes', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  console.log('first h1:', await page.locator('h1').innerText(), '| invite:', await page.locator('.anclajes-invite').innerText());
  await page.screenshot({ path: out + '/' + tag + '-01-primera-visita.png', fullPage: true });
  await page.getByRole('button', { name: 'Una cosa cada vez.' }).click();
  await page.getByRole('button', { name: 'Guardar mi anclaje' }).click();
  await page.waitForTimeout(500);
  console.log('after first save:', JSON.stringify(await items(page)));

  // 2. añadir varios
  for (const txt of ['Respira. Estás aquí.', 'Mira lo que tienes delante.']) {
    await page.fill('#anclaje-nuevo', txt);
    await page.getByRole('button', { name: 'Añadir', exact: true }).click();
    await page.waitForTimeout(200);
  }
  console.log('after adding:', JSON.stringify(await items(page)));
  await page.screenshot({ path: out + '/' + tag + '-02-varios.png', fullPage: true });

  // 3. editar
  await page.locator('.anclajes-text', { hasText: 'Respira. Estás aquí.' }).click();
  await page.waitForTimeout(200);
  await page.locator('.anclajes-edit textarea').fill('Respira y vuelve.');
  await page.screenshot({ path: out + '/' + tag + '-03-editar.png', fullPage: true });
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await page.waitForTimeout(200);
  console.log('after edit:', JSON.stringify(await items(page)));

  // 4. quitar y deshacer
  await page.locator('.anclajes-text', { hasText: 'Una cosa cada vez.' }).click();
  await page.getByRole('button', { name: 'Quitar' }).click();
  await page.waitForTimeout(200);
  console.log('after remove:', JSON.stringify(await items(page)), '| undo visible:', await page.getByRole('button', { name: 'Deshacer' }).isVisible());
  await page.screenshot({ path: out + '/' + tag + '-04-quitar-deshacer.png', fullPage: true });
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await page.waitForTimeout(200);
  console.log('after undo:', JSON.stringify(await items(page)));

  // 5. persistencia y vuelta
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  console.log('reload /anclajes:', await page.locator('h1').innerText(), JSON.stringify(await items(page)));
  await page.goto(base + '/empezar', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  console.log('/empezar:', await page.locator('h1').innerText(), JSON.stringify(await items(page)));
  await page.screenshot({ path: out + '/' + tag + '-05-volver.png', fullPage: true });

  // salida
  await page.getByRole('button', { name: 'Cerrar y volver a lo mío' }).click();
  await page.waitForTimeout(600);
  console.log('close hint:', await page.locator('.primera-close-hint').innerText());
  await page.getByRole('link', { name: 'Abrir el Diario' }).click();
  await page.waitForURL(/diario-rom/); await page.waitForTimeout(600);
  console.log('diary link ->', page.url());
  await page.goto(base + '/anclajes', { waitUntil: 'networkidle' }); await page.waitForTimeout(400);
  await page.getByRole('link', { name: 'Hacer el Mapa' }).click();
  await page.waitForURL(/self-check/); await page.waitForTimeout(600);
  console.log('map link ->', page.url());

  // enlaces de acceso
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Menú' }).click();
  await page.waitForTimeout(300);
  console.log('menu links:', JSON.stringify(await page.locator('#menu-movil a').allInnerTexts()));
  await page.screenshot({ path: out + '/' + tag + '-06-menu.png' });
  await page.locator('#menu-movil a', { hasText: 'Anclajes' }).click();
  await page.waitForURL(/anclajes/); await page.waitForTimeout(500);
  console.log('menu ->', page.url());
  await page.goto(base + '/diario-rom#hoy', { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
  const dl = page.locator('a[href="/anclajes"]', { hasText: 'Ver mis anclajes' });
  console.log('diary anchors link count:', await dl.count());
  await dl.scrollIntoViewIfNeeded();
  await page.screenshot({ path: out + '/' + tag + '-07-diario-enlace.png' });
  await page.goto(base + '/self-check', { waitUntil: 'networkidle' }); await page.waitForTimeout(600);
  await page.locator('details.secondary-fold summary').click();
  const ml = page.locator('details.secondary-fold a[href="/anclajes"]');
  console.log('map anchors link:', await ml.count(), await ml.innerText());
  await ml.scrollIntoViewIfNeeded();
  await page.screenshot({ path: out + '/' + tag + '-08-mapa-enlace.png' });
  const after = await page.evaluate(() => JSON.stringify({ d: localStorage.getItem('romDiarioV2'), m: localStorage.getItem('pmS') }));
  console.log('previous data preserved:', before === after);
  await ctx.close();

  // 6. migración desde romPrimeraV1
  const c2 = await browser.newContext(mob);
  const p2 = await c2.newPage(); watch(p2);
  await p2.goto(base + '/', { waitUntil: 'networkidle' });
  const legacy = JSON.stringify({ anchor: 'Anclaje guardado antes.', attention: 'En la pantalla', firstDay: '2026-12-27', lastSeenDay: '2026-12-27', visits: 1, completed: true });
  await p2.evaluate((l) => localStorage.setItem('romPrimeraV1', l), legacy);
  await p2.goto(base + '/empezar', { waitUntil: 'networkidle' }); await p2.waitForTimeout(600);
  console.log('migration shows:', await p2.locator('h1').innerText(), JSON.stringify(await items(p2)));
  console.log('legacy kept:', (await p2.evaluate(() => localStorage.getItem('romPrimeraV1'))) === legacy);
  await p2.screenshot({ path: out + '/' + tag + '-09-migracion.png', fullPage: true });
  // quitar el migrado, recargar: no debe reaparecer
  await p2.locator('.anclajes-text').first().click();
  await p2.getByRole('button', { name: 'Quitar' }).click();
  await p2.reload({ waitUntil: 'networkidle' }); await p2.waitForTimeout(600);
  console.log('removed migrated stays removed:', JSON.stringify(await items(p2)), '| h1:', await p2.locator('h1').innerText());
  console.log('legacy still kept:', (await p2.evaluate(() => localStorage.getItem('romPrimeraV1'))) === legacy);
  await c2.close();

  // idiomas
  for (const [l, label] of [['ca', 'Els teus ancoratges'], ['en', 'Your anchors']]) {
    const c3 = await browser.newContext(mob);
    const p3 = await c3.newPage(); watch(p3);
    await p3.goto(base + '/anclajes', { waitUntil: 'networkidle' });
    await p3.getByRole('button', { name: l.toUpperCase(), exact: true }).click();
    await p3.waitForTimeout(300);
    console.log(l, 'first invite:', await p3.locator('.anclajes-invite').innerText());
    await p3.fill('#anclaje-primero', 'x');
    await p3.locator('.anclajes-first .btn-primary').click(); await p3.waitForTimeout(300);
    console.log(l, 'list title:', await p3.locator('h1').innerText(), 'expected', label);
    await c3.close();
  }
  for (const p of ['/', '/self-check', '/diario-rom', '/anclajes', '/empezar']) {
    const res = await fetch(base + p); console.log('route', p, res.status);
  }
  console.log('non-GET:', JSON.stringify(posts));
  console.log('errors:', JSON.stringify(errors));
  await browser.close();
})();
