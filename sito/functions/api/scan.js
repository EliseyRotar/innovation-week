// POST /api/scan  { image: "data:image/jpeg;base64,...", lang: "it"|"en" }
// Riconosce la sostanza da una foto dell'etichetta, scegliendo solo tra le 10 sostanze note.
import { SOSTANZE } from '../../shared/sostanze.js';
import { json, VISION_MODEL, extractJson, aiText } from './_util.js';

const IDS = SOSTANZE.map((s) => `${s.id} = ${s.nome} (CAS ${s.cas})`).join('\n');

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: 'ai_unavailable' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const image = body?.image;
  if (typeof image !== 'string' || !image.startsWith('data:image/') || image.length > 2_000_000) return json({ error: 'bad_image' }, 400);

  const system = `Sei un assistente che legge etichette di prodotti chimici. Guarda la foto e rispondi SOLO con un oggetto JSON:
{"id": "<uno degli id sotto oppure null>", "confidenza": <0..1>, "pittogrammi": ["GHS02", ...], "testo_letto": "<nome e CAS letti>"}
Scegli "id" solo tra questi (se non è nessuno, null):
${IDS}
I pittogrammi validi sono GHS01..GHS09. Non inventare: se non sei sicuro abbassa la confidenza.`;
  try {
    const r = await env.AI.run(VISION_MODEL, {
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: [{ type: 'text', text: 'Che sostanza è? Rispondi solo con il JSON.' }, { type: 'image_url', image_url: { url: image } }] },
      ],
      max_tokens: 300, temperature: 0.1,
    });
    const out = extractJson(aiText(r)) || {};
    const known = SOSTANZE.find((s) => s.id === out.id);
    const pittogrammi = Array.isArray(out.pittogrammi) ? out.pittogrammi.filter((p) => /^GHS0[1-9]$/.test(p)) : [];
    return json({
      id: known ? known.id : null,
      confidenza: Math.max(0, Math.min(1, Number(out.confidenza) || 0)),
      pittogrammi,
      testo: typeof out.testo_letto === 'string' ? out.testo_letto.slice(0, 200) : '',
    });
  } catch (e) {
    return json({ error: 'ai_error', detail: String(e).slice(0, 200) }, 502);
  }
}
