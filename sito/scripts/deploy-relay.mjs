// Pubblica dist/ su Cloudflare Pages (progetto safezone-ai) passando dal Worker ponte "safezone-relay".
// Stesso procedimento di `wrangler pages deploy`: hash BLAKE3, check-missing, upload, upsert, deployment.
// Uso: RELAY_URL=... RELAY_KEY=... WORKER_BUNDLE=path/_worker.js node scripts/deploy-relay.mjs
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { hash as blake3 } from 'blake3-wasm';

const { RELAY_URL, RELAY_KEY, WORKER_BUNDLE } = process.env;
const DIST = 'dist';
const SPECIAL = new Set(['_headers', '_redirects', '_routes.json', '_worker.js']);
const MIME = { html: 'text/html', js: 'application/javascript', mjs: 'application/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', glb: 'model/gltf-binary', hdr: 'application/octet-stream', wasm: 'application/wasm', onnx: 'application/octet-stream', txt: 'text/plain', woff2: 'font/woff2', map: 'application/json' };

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir)) {
    const p = path.join(dir, e);
    if ((await stat(p)).isDirectory()) out.push(...await walk(p)); else out.push(p);
  }
  return out;
}
const relay = async (p, body, ctype = 'application/json') => {
  const r = await fetch(RELAY_URL + p, { method: 'POST', headers: { 'x-relay-key': RELAY_KEY, 'content-type': ctype }, body });
  const t = await r.text();
  if (!r.ok) throw new Error(`${p} ${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
};

const files = [];
for (const f of await walk(DIST)) {
  const rel = '/' + path.relative(DIST, f).split(path.sep).join('/');
  if (SPECIAL.has(rel.slice(1))) continue;
  const buf = await readFile(f);
  const ext = path.extname(f).slice(1);
  const b64 = buf.toString('base64');
  const h = blake3(b64 + ext).toString('hex').slice(0, 32);
  files.push({ rel, h, b64, ct: MIME[ext.toLowerCase()] || 'application/octet-stream', size: buf.length });
}
console.log('file:', files.length, 'MB:', (files.reduce((a, f) => a + f.size, 0) / 1e6).toFixed(1));

const unique = [...new Map(files.map((f) => [f.h, f])).values()];
const missing = new Set((await relay('/check-missing', JSON.stringify({ hashes: unique.map((f) => f.h) }))).result);
console.log('da caricare:', missing.size);
let batch = [], size = 0;
const flush = async () => {
  if (!batch.length) return;
  await relay('/upload', JSON.stringify(batch.map((f) => ({ key: f.h, value: f.b64, metadata: { contentType: f.ct }, base64: true }))));
  console.log('caricati', batch.length, 'file,', (size / 1e6).toFixed(1), 'MB');
  batch = []; size = 0;
};
for (const f of unique.filter((f) => missing.has(f.h))) {
  if (size + f.b64.length > 24e6) await flush();
  batch.push(f); size += f.b64.length;
}
await flush();
await relay('/upsert', JSON.stringify({ hashes: unique.map((f) => f.h) }));

const form = new FormData();
form.append('manifest', JSON.stringify(Object.fromEntries(files.map((f) => [f.rel, f.h]))));
form.append('branch', 'main');
form.append('commit_message', 'Sito SafeZone v2');
form.append('commit_dirty', 'true');
for (const sp of ['_headers', '_redirects']) {
  try { form.append(sp, new Blob([await readFile(path.join(DIST, sp))]), sp); } catch { /* assente */ }
}
form.append('_routes.json', new Blob([JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] })]), '_routes.json');
if (WORKER_BUNDLE) form.append('_worker.bundle', new Blob([await readFile(WORKER_BUNDLE)]), '_worker.bundle');
const r = await fetch(RELAY_URL + '/deploy', { method: 'POST', headers: { 'x-relay-key': RELAY_KEY }, body: form });
const j = await r.json();
console.log('deploy:', r.status, j.success, j.result?.url, j.result?.id, JSON.stringify(j.errors || []));
