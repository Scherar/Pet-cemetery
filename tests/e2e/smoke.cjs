// Rauchtest im Browser (benötigt Playwright und einen laufenden Server auf Port 3200 mit den Test-Daten aus seed.cjs).
// Start: NODE_ENV=production PORT=3200 DATA_DIR=<d> STORAGE_DIR=<s> APP_URL=http://localhost:3200 npm start, dann: node tests/e2e/smoke.cjs
const { chromium } = require('playwright'); const B = 'http://localhost:3200';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage();
  for (const u of ['/', '/anmelden', '/registrieren', '/impressum', '/datenschutz', '/agb', '/widerruf', '/kuendigen', '/passwort-vergessen', '/registrieren/bestaetigen']) {
    const r = await p.goto(B + u); ok(r.status() === 200, `${u} lädt`);
    const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor); if (u === '/') ok(bg === 'rgb(15, 35, 32)', 'Grundfarbe Tannengrün');
  }
  const fam = await p.evaluate(() => document.fonts.check('300 16px Jost') && document.fonts.check('300 16px "Cormorant Garamond"')); ok(fam, 'Schriften Jost und Cormorant geladen (selbst gehostet)');
  const ext = []; p.on('request', r => { if (!r.url().startsWith(B)) ext.push(r.url()); }); await p.goto(B + '/'); await p.waitForTimeout(800); ok(ext.length === 0, 'keine Anfragen an Fremdserver');
  // Suche und Filter
  await p.fill('#suche', 'lun'); ok(await p.locator('.pin-btn').count() === 1, 'Suche filtert auf Luna');
  await p.fill('#suche', ''); await p.click('button:has-text("Mit Kerze")'); ok(await p.locator('.pin-btn').count() === 1 && await p.locator('.pin-btn:has-text("Rex")').count() === 1, 'Filter "Mit Kerze" zeigt Rex');
  await p.click('.pin-btn:has-text("Rex")'); await p.waitForSelector('[role=dialog] h2'); ok(await p.locator('[role=dialog] svg[aria-label*="Kerze"]').count() === 1, 'Karte von Rex mit Kerze');
  await p.keyboard.press('Escape'); ok(await p.locator('[role=dialog]').count() === 0, 'Esc schließt die Karte');
  // Kunde: Upload + Rückblick
  await p.goto(B + '/anmelden'); await p.fill('#email', 'kunde@example.test'); await p.fill('#pw', 'passwort-1234'); await p.click('button.btn'); await p.waitForURL('**/konto');
  await p.goto(B + '/konto/grab/2');
  const png = await require('sharp')({ create: { width: 300, height: 200, channels: 3, background: '#557' } }).jpeg().toBuffer();
  await p.setInputFiles('#files', { name: 'test.jpg', mimeType: 'image/jpeg', buffer: png }); await p.click('button:has-text("Hochladen")'); await p.waitForSelector('text=Gespeichert.');
  ok(await p.locator('.pill:has-text("Wird vom Team geprüft")').count() === 1, 'Upload gespeichert, Status "Wird vom Team geprüft"');
  const r2 = await p.goto(B + '/konto/grab/1/rueckblick'); ok(r2.status() === 200 && await p.locator('button:has-text("Abspielen")').count() === 1, 'Rückblick lädt');
  const sel = await p.locator('#track option').count(); ok(sel === 9, `Musikauswahl mit 8 Titeln (${sel - 1})`);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
