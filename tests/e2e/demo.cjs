// Browser-Test für die Demo-Daten (Server auf Port 3300 mit leerer Datenbank, Admin admin@example.test / passwort-1234).
const { chromium } = require('playwright'); const fs = require('fs'); const B = 'http://localhost:3300'; const S = process.argv[2] + '/s4';
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.goto(B + '/'); ok(await p.locator('.pin-btn').count() === 0, 'Vorher: Friedhof leer');
  await p.goto(B + '/anmelden'); await p.fill('#email', 'admin@example.test'); await p.fill('#pw', 'passwort-1234'); await p.click('button.btn'); await p.waitForURL('**/konto');
  await p.goto(B + '/admin'); ok(await p.locator('text=keine Demo-Daten').count() === 1, 'Admin: keine Demo-Daten');
  await p.click('button:has-text("Demo-Daten anlegen")'); await p.waitForSelector('text=Demo-Daten sind angelegt.'); ok(await p.locator('text=12 Demo-Gedenkorte vorhanden').count() === 1, '12 Demo-Gedenkorte angelegt');
  const v = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await v.goto(B + '/'); await v.waitForSelector('.pin-btn'); ok(await v.locator('.pin-btn').count() === 12, 'Besucher sieht 12 Pins');
  ok(await v.locator('.pin-btn:has-text("Rex") .flame').count() === 1, 'Rex mit Kerze'); ok(await v.locator('.pin-btn img.pinphoto').count() === 3, '3 Pins mit Bild');
  await v.screenshot({ path: process.argv[2] + '/demo-home.png', fullPage: true });
  await v.click('.pin-btn:has-text("Bello")'); await v.waitForSelector('[role=dialog] h2'); ok(await v.locator('[role=dialog] img[src*="/api/media/"]').count() >= 3, 'Karte von Bello mit Bildern');
  // Demo-Konto nicht anmeldbar
  const l = await (await b.newContext()).newPage(); await l.goto(B + '/anmelden'); await l.fill('#email', 'demo@demo.invalid'); await l.fill('#pw', 'irgendwas-12345'); await l.click('button.btn'); await l.waitForURL('**fehler**'); ok(true, 'Demo-Konto nicht anmeldbar');
  const n1 = fs.readdirSync(S).filter(f => f.endsWith('.webp')).length; ok(n1 === 24, `24 Bilddateien gespeichert (${n1})`);
  // Erneut anlegen ersetzt
  await p.goto(B + '/admin'); await p.click('button:has-text("Demo-Daten neu anlegen")'); await p.waitForSelector('text=Demo-Daten sind angelegt.');
  await v.goto(B + '/'); await v.waitForSelector('.pin-btn'); ok(await v.locator('.pin-btn').count() === 12, 'Neu anlegen ersetzt (weiter 12)');
  ok(fs.readdirSync(S).filter(f => f.endsWith('.webp')).length === 24, 'Alte Bilddateien aufgeräumt (weiter 24)');
  // Entfernen
  await p.click('button:has-text("Demo-Daten entfernen")'); await p.waitForSelector('text=Demo-Daten wurden entfernt.');
  await v.goto(B + '/'); ok(await v.locator('.pin-btn').count() === 0, 'Nach Entfernen: leer');
  ok(fs.readdirSync(S).filter(f => f.endsWith('.webp')).length === 0, 'Bilddateien entfernt');
  // Nicht-Admin
  const r = await (await b.newContext()).newPage(); const resp = await r.goto(B + '/admin'); ok(resp.status() === 404, 'Admin-Seite für Fremde 404');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
