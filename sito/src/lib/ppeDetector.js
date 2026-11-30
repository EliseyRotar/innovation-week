// Rilevatore DPI nel browser: YOLOv8n addestrato sul dataset SH17, eseguito con onnxruntime-web (WASM).
// Nessuna immagine lascia il dispositivo.
export const CLASSES = ['person', 'ear', 'ear-mufs', 'face', 'face-guard', 'face-mask', 'foot', 'tool', 'glasses', 'gloves', 'helmet', 'hands', 'head', 'medical-suit', 'shoes', 'safety-suit', 'safety-vest'];
const SIZE = 416;
let session = null, ort = null;

export async function loadDetector(onProgress) {
  if (session) return session;
  ort = await import('onnxruntime-web/wasm');
  ort.env.wasm.numThreads = 1;
  onProgress?.(0.2);
  const res = await fetch('/models/ppe-sh17-yolov8n.onnx');
  const total = Number(res.headers.get('content-length')) || 12_200_000;
  const reader = res.body.getReader(); const chunks = []; let got = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress?.(0.2 + 0.7 * Math.min(1, got / total)); }
  const buf = new Uint8Array(got); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
  session = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  onProgress?.(1);
  return session;
}

const cvs = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (cvs) { cvs.width = SIZE; cvs.height = SIZE; }

export async function detect(source, sw, sh, thr = 0.35) {
  const ctx = cvs.getContext('2d', { willReadFrequently: true });
  const scale = Math.min(SIZE / sw, SIZE / sh);
  const nw = Math.round(sw * scale), nh = Math.round(sh * scale);
  const px = (SIZE - nw) / 2, py = (SIZE - nh) / 2;
  ctx.fillStyle = '#727272'; ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(source, px, py, nw, nh);
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const N = SIZE * SIZE, input = new Float32Array(3 * N);
  for (let i = 0; i < N; i++) { input[i] = data[i * 4] / 255; input[N + i] = data[i * 4 + 1] / 255; input[2 * N + i] = data[i * 4 + 2] / 255; }
  const feeds = { [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) };
  const out = (await session.run(feeds))[session.outputNames[0]];
  const [, C, A] = out.dims; const d = out.data;
  const boxes = [];
  for (let j = 0; j < A; j++) {
    let best = 0, cls = -1;
    for (let c = 4; c < C; c++) { const v = d[c * A + j]; if (v > best) { best = v; cls = c - 4; } }
    if (best < thr) continue;
    const cx = d[j], cy = d[A + j], w = d[2 * A + j], h = d[3 * A + j];
    boxes.push({ cls, name: CLASSES[cls], score: best, x: (cx - w / 2 - px) / scale, y: (cy - h / 2 - py) / scale, w: w / scale, h: h / scale });
  }
  return nms(boxes, 0.45);
}

function iou(a, b) {
  const x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return inter / (a.w * a.h + b.w * b.h - inter + 1e-6);
}
function nms(boxes, t) {
  boxes.sort((a, b) => b.score - a.score);
  const keep = [];
  for (const b of boxes) if (!keep.some((k) => k.cls === b.cls && iou(k, b) > t)) keep.push(b);
  return keep;
}

// Requisiti DPI per reparto
export const AREAS = {
  lab: ['glasses', 'gloves', 'coat'],
  store: ['helmet', 'gloves'],
  transfer: ['helmet', 'glasses', 'gloves'],
};
// Dal singolo fotogramma: quali DPI sono presenti (con il punteggio migliore)
export function ppeFromBoxes(boxes) {
  const best = (names) => boxes.filter((b) => names.includes(b.name)).reduce((m, b) => Math.max(m, b.score), 0);
  return {
    person: best(['person', 'head', 'face']) > 0,
    helmet: best(['helmet']),
    glasses: best(['glasses', 'face-guard']),
    gloves: best(['gloves']),
    bareHands: best(['hands']),
    coat: best(['medical-suit', 'safety-suit', 'safety-vest']),
  };
}
