// Test-Daten für die Browser-Tests: nach dem ersten Start des Servers ausführen.
// Aufruf: node tests/e2e/seed.cjs <Ordner mit d/ (DATA_DIR) und s/ (STORAGE_DIR)>
const { DatabaseSync } = process.getBuiltinModule('node:sqlite'); const crypto = require('crypto'); const fs = require('fs'); const path = require('path');
const sharp = require('sharp');
const SP = process.argv[2]; const d = new DatabaseSync(SP + '/d/app.db');
const salt = crypto.randomBytes(16); const hash = salt.toString('hex') + ':' + crypto.scryptSync('passwort-1234', salt, 64).toString('hex');
d.prepare("insert into users(email,pw_hash,email_verified_at) values('kunde@example.test',?,datetime('now'))").run(hash);
d.prepare("insert into subscriptions(user_id,plan,status,paid_until,paypal_sub_id) values(1,'yearly','active','2099-01-01T00:00:00Z','MOCK-x')").run();
const names = ['Bello','Luna','Mimi','Rex','Cleo','Findus','Pepe','Lotta','Balu','Emma','Charly','Sira'];
const today = new Date().toISOString().slice(0, 10);
const species = ['Hund','Katze','Katze','Hund','Pferd','Kater','Hund','Hund','Hund','Katze','Hund','Katze'];
names.forEach((n, i) => d.prepare("insert into graves(user_id,name,species,breed,visibility,clickable,show_photos,share_token,slot,death_date,birth_date,memo,show_owner,owner_name) values(1,?,?,?,?,1,1,?,?,?,?,?,?,?)")
  .run(n, species[i], i === 0 ? 'Labrador' : null, 'public', 'tok' + i, i, i === 3 ? '2020' + today.slice(4) : (i === 0 ? '2024-11-04' : null), i === 0 ? '2011-03-12' : null, i === 0 ? 'Ein treuer Begleiter, der jeden Morgen am Gartentor wartete. Er liebte lange Wege und nasse Wiesen.' : null, i === 0 ? 1 : 0, i === 0 ? 'Familie Beispiel' : null));
(async () => {
  const cols = [['#5b7f77', '#2c4a45'], ['#8c9a8f', '#3a504a'], ['#6f8c86', '#1d3a35'], ['#a6b3a9', '#4a625b']];
  for (let g = 1; g <= 4; g++) for (let i = 0; i < 4; i++) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cols[(i + g) % 4][0]}"/><stop offset="1" stop-color="${cols[(i + g) % 4][1]}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="${200 + i * 60}" cy="260" r="90" fill="rgba(255,255,255,.18)"/></svg>`;
    const full = await sharp(Buffer.from(svg)).webp().toBuffer(); const pin = await sharp(Buffer.from(svg)).resize(256, 256).webp().toBuffer();
    const f = crypto.randomUUID() + '.webp', pf = crypto.randomUUID() + '.webp';
    fs.writeFileSync(path.join(SP, 's', f), full); fs.writeFileSync(path.join(SP, 's', pf), pin);
    const st = g === 1 && i === 3 ? 'pending' : (g === 1 && i === 2 ? 'disabled' : 'approved');
    const r = d.prepare("insert into media(grave_id,kind,mime,size,file,pin_file,caption,status,mod_reason,sort) values(?,?,?,?,?,?,?,?,?,?)").run(g, 'image', 'image/webp', full.length, f, pf, i === 0 ? 'Am Gartentor' : null, st, st === 'disabled' ? 'Rechte Dritter' : null, i);
    if (i === 0) d.prepare('update graves set main_media_id=? where id=?').run(Number(r.lastInsertRowid), g);
  }
})();
