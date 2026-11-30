// POST /api/ask  { id, question, lang }
// Risponde SOLO usando il riassunto della scheda di sicurezza della sostanza, citando le sezioni.
import { byId, sdsContext } from '../../shared/sostanze.js';
import { json, VISION_MODEL, extractJson, aiText } from './_util.js';

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: 'ai_unavailable' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const s = byId(body?.id);
  const question = typeof body?.question === 'string' ? body.question.trim().slice(0, 400) : '';
  const lang = body?.lang === 'en' ? 'en' : 'it';
  if (!s || !question) return json({ error: 'bad_request' }, 400);

  const system = `Sei l'assistente di sicurezza SafeZone per un reparto chimico. Rispondi alla domanda usando SOLO le informazioni della scheda di sicurezza qui sotto.
Regole:
- Se la scheda non contiene la risposta, dillo chiaramente e suggerisci di chiedere al responsabile della sicurezza.
- Non inventare dati. Frasi brevi e chiare, massimo 80 parole, adatte a un operatore.
- In caso di emergenza ricorda di chiamare il 112.
- Rispondi in ${lang === 'en' ? 'inglese' : 'italiano'}.
Rispondi SOLO con JSON: {"risposta": "...", "sezioni": [numeri delle sezioni usate]}

SCHEDA DI SICUREZZA:
${sdsContext(s)}`;
  try {
    const r = await env.AI.run(VISION_MODEL, {
      messages: [{ role: 'system', content: system }, { role: 'user', content: question }],
      max_tokens: 350, temperature: 0.2,
    });
    const out = extractJson(aiText(r));
    const valid = Object.keys(s.sez).map(Number).concat(2);
    const sections = Array.isArray(out?.sezioni) ? out.sezioni.map(Number).filter((n) => valid.includes(n)) : [];
    const answer = typeof out?.risposta === 'string' ? out.risposta : aiText(r);
    return json({ answer: answer.slice(0, 1200), sections });
  } catch (e) {
    return json({ error: 'ai_error', detail: String(e).slice(0, 200) }, 502);
  }
}
