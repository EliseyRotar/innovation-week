import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { loadDetector, detect, ppeFromBoxes, AREAS } from '../lib/ppeDetector.js';

const SimScene = lazy(() => import('../three/SimScene.jsx'));
const ITEMS = ['helmet', 'glasses', 'gloves', 'coat'];
const COLORS = { helmet: '#3DFF8A', glasses: '#3DFF8A', gloves: '#3DFF8A', 'face-guard': '#3DFF8A', 'medical-suit': '#3DFF8A', 'safety-suit': '#3DFF8A', 'safety-vest': '#3DFF8A', hands: '#FF5C70', person: '#FFC400' };
const SHOW = Object.keys(COLORS);

const Check = ({ ok }) => ok
  ? <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#3DFF8A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
  : <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7 L17 17 M17 7 L7 17" fill="none" stroke="#FF5C70" strokeWidth="3" strokeLinecap="round" /></svg>;

export default function VarcoPage() {
  const { t } = useI18n();
  const v = t.varco;
  const [mode, setMode] = useState('idle');
  const [load, setLoad] = useState(0);
  const [area, setArea] = useState('lab');
  const [res, setRes] = useState(null); // { person, helmet, glasses, gloves, coat } valori 0..1
  const [fps, setFps] = useState(0);
  const [sim, setSim] = useState({ helmet: true, goggles: true, gloves: false });
  const video = useRef(null), overlay = useRef(null), stream = useRef(null), loop = useRef(false), hist = useRef([]);

  const stopCam = () => {
    loop.current = false;
    stream.current?.getTracks().forEach((tr) => tr.stop());
    stream.current = null;
  };
  useEffect(() => () => stopCam(), []);
  // collega lo stream al <video> appena è montato, poi avvia il ciclo di rilevamento
  useEffect(() => {
    if (mode !== 'cam' || !video.current || !stream.current) return;
    const el = video.current; el.srcObject = stream.current;
    el.play().then(() => { loop.current = true; run(); }).catch(() => setMode('denied'));
    return () => { loop.current = false; };
  }, [mode]);

  async function startCam() {
    stopCam(); setRes(null); hist.current = [];
    setMode('loading'); setLoad(0.05);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      stream.current = s;
      await loadDetector(setLoad);
      setMode('cam');
    } catch (e) {
      stopCam();
      setMode(e?.name === 'NotAllowedError' || e?.name === 'NotFoundError' ? 'denied' : 'denied');
    }
  }

  async function run() {
    let last = performance.now(), frames = 0, t0 = last;
    while (loop.current) {
      const el = video.current;
      if (!el || el.readyState < 2) { await new Promise((r) => setTimeout(r, 100)); continue; }
      const boxes = await detect(el, el.videoWidth, el.videoHeight);
      draw(boxes, el);
      const p = ppeFromBoxes(boxes);
      hist.current = [...hist.current.slice(-7), p];
      const h = hist.current;
      const avg = (k) => h.filter((x) => x[k] > 0).length / h.length;
      const sc = (k) => Math.max(...h.map((x) => x[k] || 0));
      setRes({
        person: avg('person') >= 0.4,
        helmet: avg('helmet') >= 0.4 ? sc('helmet') : 0,
        glasses: avg('glasses') >= 0.4 ? sc('glasses') : 0,
        gloves: avg('gloves') >= 0.4 ? sc('gloves') : 0,
        coat: avg('coat') >= 0.4 ? sc('coat') : 0,
      });
      frames++;
      const now = performance.now();
      if (now - t0 > 1000) { setFps(Math.round((frames * 1000) / (now - t0))); frames = 0; t0 = now; }
      const wait = Math.max(0, 110 - (now - last)); last = now;
      await new Promise((r) => setTimeout(r, wait));
    }
  }

  function draw(boxes, el) {
    const c = overlay.current; if (!c) return;
    const r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height);
    // object-fit: cover + specchio orizzontale (selfie)
    const s = Math.max(r.width / el.videoWidth, r.height / el.videoHeight);
    const ox = (r.width - el.videoWidth * s) / 2, oy = (r.height - el.videoHeight * s) / 2;
    g.font = '700 14px "Atkinson Hyperlegible", Arial'; g.lineWidth = 3;
    for (const b of boxes) {
      if (!SHOW.includes(b.name) || b.name === 'person') continue;
      const x = r.width - (ox + (b.x + b.w) * s), y = oy + b.y * s, w = b.w * s, h = b.h * s;
      const col = COLORS[b.name];
      g.strokeStyle = col; g.setLineDash(b.name === 'hands' ? [6, 4] : []); g.strokeRect(x, y, w, h);
      const label = `${b.name} ${b.score.toFixed(2)}`;
      const tw = g.measureText(label).width + 12;
      g.fillStyle = col; g.fillRect(x - 1.5, y - 24, tw, 22);
      g.fillStyle = b.name === 'hands' ? '#fff' : '#04210F'; g.fillText(label, x + 5, y - 8);
    }
  }

  // stato in base al reparto
  const req = AREAS[area];
  let present = null;
  if (mode === 'cam' && res) present = res;
  if (mode === 'sim') present = { person: true, helmet: sim.helmet ? 0.95 : 0, glasses: sim.goggles ? 0.9 : 0, gloves: sim.gloves ? 0.92 : 0, coat: 0.93 };
  const hasPerson = present?.person;
  const missing = hasPerson ? req.filter((k) => !(present[k] > 0)) : [];
  const state = !hasPerson ? 'wait' : missing.length ? 'no' : 'ok';

  return (
    <div className="app">
      <Nav solid />
      <main id="main" className="wrap">
        <div className="page-head">
          <div><h1>{v.t}</h1><p>{v.p}</p></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {mode === 'cam' || mode === 'loading'
              ? <button type="button" className="btn btn-o" onClick={() => { stopCam(); setMode('idle'); setRes(null); }}>{v.stopCam}</button>
              : <button type="button" className="btn btn-y" onClick={startCam}>{v.start}</button>}
            <button type="button" className="btn btn-o" onClick={() => { stopCam(); setMode('sim'); }}>{v.sim}</button>
          </div>
        </div>

        <div className="split">
          <div className="feed" data-state={state === 'wait' ? '' : state}>
            {mode === 'cam' && <><video ref={video} playsInline muted style={{ transform: 'scaleX(-1)' }} /><canvas ref={overlay} /></>}
            {mode === 'sim' && <Suspense fallback={<img src="/img/cam_pov.jpg" alt="" />}><SimScene ppe={sim} ok={state === 'ok'} /></Suspense>}
            {(mode === 'idle' || mode === 'denied' || mode === 'loading') && (
              <div className="feed-empty">
                {mode === 'loading' ? (
                  <>
                    <p style={{ fontWeight: 700, fontSize: 20 }}><span className="dots">{v.loading}</span></p>
                    <div style={{ width: 260, height: 8, background: 'var(--line-2)', borderRadius: 4, overflow: 'hidden' }}><div style={{ width: `${Math.round(load * 100)}%`, height: '100%', background: 'var(--yellow)', transition: 'width .2s' }} /></div>
                  </>
                ) : (
                  <p style={{ fontSize: 19, maxWidth: 440, color: mode === 'denied' ? 'var(--red-l)' : 'var(--on-dark)' }}>{mode === 'denied' ? v.denied : v.empty}</p>
                )}
              </div>
            )}
            {(mode === 'cam' || mode === 'sim') && (
              <div className="badges">
                <span className="badge"><i />{mode === 'cam' ? `LIVE · ${fps} fps` : 'SIM'}</span>
                <span className="badge" style={{ fontWeight: 400 }}>YOLOv8n · SH17 · WASM</span>
              </div>
            )}
          </div>

          <aside className="side" aria-label={v.t}>
            <div className={`light-box ${state === 'wait' ? '' : state}`} role="status" aria-live="polite">
              <div className="semaforo" aria-hidden="true"><i className="r" data-on={state === 'no'} /><i className="y" data-on={state === 'wait'} /><i className="g" data-on={state === 'ok'} /></div>
              <div>
                <p style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 26 }}>{state === 'ok' ? v.ok : state === 'no' ? v.no : v.wait}</p>
                <p style={{ fontSize: 17, color: 'var(--on-dark)' }}>{state === 'ok' ? v.okSub : state === 'no' ? v.noSub + missing.map((k) => v.items[k].toLowerCase()).join(', ') : v.waitSub}</p>
              </div>
            </div>
            <ul className="checklist">
              {ITEMS.filter((k) => req.includes(k)).map((k) => {
                const val = present?.[k] || 0;
                return (
                  <li key={k}><span><Check ok={val > 0} />{v.items[k]}</span>
                    <span className={`val ${val > 0 ? '' : 'no'}`}>{!hasPerson ? '–' : val > 0 ? `${Math.round(val * 100)}%` : v.missing}</span></li>
                );
              })}
            </ul>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <p style={{ fontWeight: 700, fontSize: 16 }}>{v.area}</p>
              <div className="chips" role="group" aria-label={v.area}>
                {Object.keys(AREAS).map((a) => <button key={a} type="button" className="chip" aria-pressed={area === a} onClick={() => setArea(a)}>{v.areas[a]}</button>)}
              </div>
              <p className="note">{v.areaNote}</p>
            </div>
            {mode === 'sim' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p className="note">{v.simNote}</p>
                <div className="chips">
                  {[['helmet', v.items.helmet], ['goggles', v.items.glasses], ['gloves', v.items.gloves]].map(([k, l]) => (
                    <button key={k} type="button" className="chip" aria-pressed={sim[k]} onClick={() => setSim((s) => ({ ...s, [k]: !s[k] }))}>{l}</button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
        <div className="how">{v.how.map(([h, p]) => <div key={h} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><b>{h}</b><p>{p}</p></div>)}</div>
      </main>
      <Footer />
    </div>
  );
}
