// Recupera src/index.html a partir do index.html criptografado (para editar o app).
// Uso: SHAPE_USER=usuario SHAPE_PASS=senha node scripts/decrypt.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';

const user = process.env.SHAPE_USER, pass = process.env.SHAPE_PASS;
if (!user || !pass) { console.error('Defina SHAPE_USER e SHAPE_PASS.'); process.exit(1); }
const root = new URL('..', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
const P = JSON.parse(html.match(/<script id="payload" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const u8 = s => new Uint8Array(Buffer.from(s, 'base64'));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(user.trim().toLowerCase() + '\u0000' + pass), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u8(P.salt), iterations: P.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8(P.iv) }, key, u8(P.ct));
await mkdir(new URL('src/', root), { recursive: true });
await writeFile(new URL('src/index.html', root), new TextDecoder().decode(pt));
console.log('src/index.html recuperado.');
