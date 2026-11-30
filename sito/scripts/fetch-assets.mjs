// Scarica asset CC0 da Poly Haven (glTF 1k) e li converte in .glb ottimizzati.
// Uso: node scripts/fetch-assets.mjs   (richiede rete; output in public/models e public/hdri)
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const MODELS = [
  'steel_frame_shelves_01', 'Barrel_01', 'barrel_03', 'industrial_pastic_container',
  'plastic_jerrycan', 'metal_jerrycan', 'modular_industrial_pipes_01', 'hanging_industrial_lamp',
  'korean_fire_extinguisher_01', 'WetFloorSign_01', 'bleach_bottle', 'plastic_bottle_gallon',
];
const HDRI = 'industrial_pipe_and_valve_01';
const TMP = 'tmp_assets';

async function get(url) { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r; }

for (const slug of MODELS) {
  try {
    const files = await (await get(`https://api.polyhaven.com/files/${slug}`)).json();
    const g = files.gltf['1k'].gltf;
    const dir = path.join(TMP, slug); await mkdir(dir, { recursive: true });
    const gl = path.join(dir, path.basename(g.url));
    await writeFile(gl, Buffer.from(await (await get(g.url)).arrayBuffer()));
    for (const [rel, inc] of Object.entries(g.include || {})) {
      const p = path.join(dir, rel); await mkdir(path.dirname(p), { recursive: true });
      await writeFile(p, Buffer.from(await (await get(inc.url)).arrayBuffer()));
    }
    const out = `public/models/${slug.toLowerCase()}.glb`;
    await mkdir('public/models', { recursive: true });
    execFileSync('npx', ['gltf-transform', 'optimize', gl, out, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '1024'], { stdio: 'inherit' });
    console.log('OK', slug);
  } catch (e) { console.log('ERRORE', slug, e.message); }
}
const h = await (await get(`https://api.polyhaven.com/files/${HDRI}`)).json();
await mkdir('public/hdri', { recursive: true });
await writeFile(`public/hdri/${HDRI}_1k.hdr`, Buffer.from(await (await get(h.hdri['1k'].hdr.url)).arrayBuffer()));
console.log('OK hdri');
