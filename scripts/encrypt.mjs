// Gera o index.html público (tela de login + conteúdo criptografado) a partir de src/index.html.
// Uso: SHAPE_USER=usuario SHAPE_PASS=senha node scripts/encrypt.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { webcrypto as crypto } from 'node:crypto';

const user = process.env.SHAPE_USER, pass = process.env.SHAPE_PASS;
if (!user || !pass) { console.error('Defina SHAPE_USER e SHAPE_PASS.'); process.exit(1); }
const ITER = 310000;
const root = new URL('..', import.meta.url);
const src = await readFile(new URL('src/index.html', root), 'utf8');
const tpl = await readFile(new URL('scripts/login.html', root), 'utf8');

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', enc.encode(user.trim().toLowerCase() + '\u0000' + pass), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(src)));
const b64 = u => Buffer.from(u).toString('base64');
const payload = JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
await writeFile(new URL('index.html', root), tpl.replace('__PAYLOAD__', payload));
console.log('index.html gerado (' + Math.round(ct.length / 1024) + ' KB criptografados).');
