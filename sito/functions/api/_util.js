export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

// Modello con visione di Workers AI (nessuna chiave esterna: binding AI del progetto)
export const VISION_MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';

export function extractJson(text) {
  if (typeof text !== 'string') return text;
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}

export function aiText(r) {
  if (!r) return '';
  if (typeof r.response === 'string') return r.response;
  if (r.response && typeof r.response === 'object') return JSON.stringify(r.response);
  if (r.choices?.[0]?.message?.content) return r.choices[0].message.content;
  return typeof r === 'string' ? r : JSON.stringify(r);
}
