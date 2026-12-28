import crypto from 'node:crypto';
import sharp from 'sharp';
import { all, get, run } from './db';
import { saveFile, removeFile } from './storage';
import { nextSlot } from '@/lib/slots';
import { dateInZone } from '@/lib/candle';

/** Demo-Konto: nicht anmeldbar (unbestätigt, zufälliges Passwort), nur Träger der Beispiel-Gedenkorte. */
export const DEMO_EMAIL = 'demo@demo.invalid';

const PETS: [string, string, string | null][] = [
  ['Bello', 'Hund', 'Labrador'], ['Luna', 'Katze', null], ['Mimi', 'Katze', null], ['Rex', 'Hund', null],
  ['Cleo', 'Pferd', null], ['Findus', 'Kater', null], ['Pepe', 'Hund', null], ['Lotta', 'Hund', null],
  ['Balu', 'Hund', null], ['Emma', 'Katze', null], ['Charly', 'Hund', null], ['Sira', 'Katze', null],
];
const TONES: [string, string][] = [['#5b7f77', '#2c4a45'], ['#8c9a8f', '#3a504a'], ['#6f8c86', '#1d3a35'], ['#a6b3a9', '#4a625b']];

export const demoUserId = () => get<{ id: number }>('SELECT id FROM users WHERE email = ?', DEMO_EMAIL)?.id ?? null;
export const demoGraveCount = () => { const id = demoUserId(); return id ? get<{ c: number }>('SELECT COUNT(*) c FROM graves WHERE user_id = ?', id)!.c : 0; };

export async function removeDemoData() {
  const id = demoUserId();
  if (!id) return;
  for (const m of all<{ file: string; pin_file: string | null }>('SELECT m.file, m.pin_file FROM media m JOIN graves g ON g.id = m.grave_id WHERE g.user_id = ?', id)) {
    await removeFile(m.file); await removeFile(m.pin_file);
  }
  run('DELETE FROM users WHERE id = ?', id); // Kaskade: Abo, Gedenkorte, Medien
}

/** Legt 12 Beispiel-Gedenkorte an (Rex hat heute den Todestag, damit die Kerze brennt). Wiederholen ersetzt die Demo-Daten. */
export async function createDemoData() {
  await removeDemoData();
  const salt = crypto.randomBytes(16).toString('hex'), junk = crypto.randomBytes(64).toString('hex');
  const uid = Number(run('INSERT INTO users (email, pw_hash) VALUES (?,?)', DEMO_EMAIL, `${salt}:${junk}`).lastInsertRowid);
  run("INSERT INTO subscriptions (user_id, plan, status, paid_until) VALUES (?, 'yearly', 'active', '2099-01-01T00:00:00.000Z')", uid);
  const today = dateInZone(new Date());
  for (let i = 0; i < PETS.length; i++) {
    const [name, species, breed] = PETS[i];
    const used = all<{ slot: number }>('SELECT slot FROM graves').map((r) => r.slot);
    const death = name === 'Rex' ? `2020${today.slice(4)}` : name === 'Bello' ? '2024-11-04' : null;
    const gid = Number(run(
      `INSERT INTO graves (user_id,name,species,breed,birth_date,death_date,memo,owner_name,show_owner,visibility,clickable,show_photos,share_token,slot)
       VALUES (?,?,?,?,?,?,?,?,?, 'public',1,1,?,?)`,
      uid, name, species, breed, name === 'Bello' ? '2011-03-12' : null, death,
      name === 'Bello' ? 'Ein treuer Begleiter, der jeden Morgen am Gartentor wartete. Er liebte lange Wege und nasse Wiesen. (Beispieltext)' : null,
      name === 'Bello' ? 'Familie Beispiel' : null, name === 'Bello' ? 1 : 0, crypto.randomBytes(18).toString('base64url'), nextSlot(used)).lastInsertRowid);
    if (i < 3) {
      for (let k = 0; k < 4; k++) {
        const [a, b] = TONES[(i + k) % 4];
        const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="900" height="900" fill="url(#g)"/><circle cx="${300 + k * 90}" cy="380" r="140" fill="rgba(255,255,255,.16)"/></svg>`);
        const full = await sharp(svg).webp({ quality: 80 }).toBuffer();
        const pin = await sharp(svg).resize(256, 256).webp({ quality: 80 }).toBuffer();
        const f = await saveFile(full, 'webp'), pf = await saveFile(pin, 'webp');
        const mid = Number(run(`INSERT INTO media (grave_id,kind,mime,size,file,pin_file,caption,status,sort) VALUES (?,?,?,?,?,?,?, 'approved', ?)`,
          gid, 'image', 'image/webp', full.length, f, pf, k === 0 ? 'Beispielbild' : null, k).lastInsertRowid);
        if (k === 0) run('UPDATE graves SET main_media_id = ? WHERE id = ?', mid, gid);
      }
    }
  }
}
