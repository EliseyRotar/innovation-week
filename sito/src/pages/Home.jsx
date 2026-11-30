import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { Link } from '../router.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';

const HomeScene = lazy(() => import('../three/HomeScene.jsx'));
const VarcoScene = lazy(() => import('../three/VarcoScene.jsx'));

const POSTERS = ['/img/hero.jpg', '/img/drums.jpg', '/img/shelves.jpg', '/img/drums.jpg'];
const CARD_GHS = [null, 'GHS02', 'GHS05', 'GHS05'];

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
function useMedia(q) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q); const on = () => setM(mq.matches); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on); }, [q]);
  return m;
}
// progresso 0..1 di una sezione alta con contenuto sticky
function useSectionProgress(ref, onChange) {
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - innerHeight;
      onChange(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref, onChange]);
}

function Tour() {
  const { t } = useI18n();
  const small = useMedia('(max-width: 760px)');
  const reduce = useMedia('(prefers-reduced-motion: reduce)');
  const [webgl] = useState(hasWebGL);
  const [ready, setReady] = useState(false);
  const [idx, setIdx] = useState(0);
  const [ppe, setPpe] = useState({ helmet: true, goggles: true, gloves: true });
  const stage = useRef(0);
  const sec = useRef(null);

  const onProgress = useRef((p) => {
    const raw = p * 3;
    const i = Math.min(2, Math.floor(raw)), f = raw - i;
    // ogni tappa resta ferma per il primo 50% del suo tratto, poi la camera si sposta
    const val = raw >= 3 ? 3 : i + Math.max(0, Math.min(1, (f - 0.5) / 0.5));
    stage.current = val;
    const ni = Math.round(val);
    setIdx((o) => (o === ni ? o : ni));
  }).current;
  useSectionProgress(sec, onProgress);

  const allOn = ppe.helmet && ppe.goggles && ppe.gloves;
  const missing = ['helmet', 'goggles', 'gloves'].filter((k) => !ppe[k]).map((k) => t.hero[k].toLowerCase()).join(', ');
  const show3d = webgl && !reduce;
  const goTo = (i) => {
    const el = sec.current; if (!el) return;
    const total = el.offsetHeight - innerHeight;
    scrollTo({ top: el.offsetTop + total * (i / 3) + 2, behavior: reduce ? 'auto' : 'smooth' });
  };

  const ppePanel = (
    <div className="ppe-panel" data-on={idx === 0}>
      <p className="ppe-title" style={{ fontWeight: 700, fontSize: 18 }}>{t.hero.ppeTitle}</p>
      <div className="ppe-btns">
        {['helmet', 'goggles', 'gloves'].map((k) => (
          <button key={k} type="button" className="ppe-btn" aria-pressed={ppe[k]} onClick={() => setPpe((s) => ({ ...s, [k]: !s[k] }))}>
            {(ppe[k] ? '✓ ' : '✕ ') + t.hero[k]}
          </button>
        ))}
      </div>
      <div className={`status ${allOn ? 'ok' : 'no'}`} role="status"><i />{allOn ? t.hero.ok : `${t.hero.stop} ${missing}`}</div>
      {show3d && <p className="ppe-note" style={{ fontSize: 15, color: 'var(--on-dark-2)' }}>{t.hero.ppeNote}</p>}
    </div>
  );

  return (
    <section ref={sec} className="tour" id="reparto" aria-label={t.nav.reparto}>
      <div className="tour-stage">
        {/* poster: subito visibile, sostituito dalla scena 3D quando è pronta */}
        <img className="tour-poster" src={!show3d && !allOn && idx === 0 ? '/img/stop.jpg' : POSTERS[idx]} alt="" style={{ opacity: show3d && ready ? 0 : 1 }} fetchpriority="high" />
        {show3d && (
          <Suspense fallback={null}>
            <HomeScene stage={stage} ppe={ppe} stageIndex={idx} small={small} onReady={() => setReady(true)} onHotspot={() => {}} />
          </Suspense>
        )}
        <div className="tour-shade" /><div className="tour-shade-b" />
        <div className="tour-ui">
          <Nav />
          <div className="stage-copy">
            <div className="wrap" style={{ position: 'relative' }}>
              <div className="stage-card" data-on={idx === 0}>
                <p className="kicker"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L22 12 L12 22 L2 12 Z" fill="none" stroke="#FFC400" strokeWidth="2.5" /></svg>{t.hero.kicker}</p>
                <h1>{t.hero.title}</h1>
                <p className="sub">{t.hero.sub}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                  <Link to="/scanner" className="btn btn-y">{t.nav.cta}</Link>
                  <button type="button" className="btn btn-o" onClick={() => goTo(1)}>{t.hero.cta2}</button>
                </div>
              </div>
              {t.stages.map((s, i) => (
                <div key={i} className="stage-card" data-on={idx === i + 1} aria-hidden={idx !== i + 1}>
                  <p className="stage-num">{s.n}</p>
                  <h2>{s.t}</h2>
                  <p className="sub">{s.p}</p>
                </div>
              ))}
            </div>
          </div>
          {small ? <div className="ppe-wrap-sm">{ppePanel}</div> : ppePanel}
          {t.stages.map((s, i) => (
            <div key={i} className="info-card" data-on={idx === i + 1} aria-hidden={idx !== i + 1}>
              <img src={`/ghs/${CARD_GHS[i + 1]}.png`} alt={CARD_GHS[i + 1]} />
              <div><b>{s.card[0]}</b><p>{s.card[1]}</p></div>
            </div>
          ))}
          <div className="progress" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i} data-on={idx >= i} />)}</div>
        </div>
      </div>
    </section>
  );
}

function Explode() {
  const { t } = useI18n();
  const sec = useRef(null);
  const explode = useRef(0);
  const [step, setStep] = useState(0);
  const [webgl] = useState(hasWebGL);
  const onProgress = useRef((p) => {
    const e = Math.max(0, Math.min(1, (p - 0.1) / 0.6));
    explode.current = e;
    const s = Math.min(4, Math.floor(e * 4.999));
    setStep((o) => (o === s ? o : s));
  }).current;
  useSectionProgress(sec, onProgress);
  const L = t.explode.parts;
  const partLabels = { head: `1 · ${L[0].split(':')[0]}`, pi: `2 · Raspberry Pi 4`, front: `3 · ${L[2].split(':')[0]}`, back: `4 · ${L[3].split(' e ')[0].split(' and ')[0]}`, base: '' };
  return (
    <section ref={sec} className="explode" id="varco" style={{ background: 'var(--navy)', borderTop: '1px solid var(--line)' }}>
      <div className="explode-stage">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h2 className="h2">{t.explode.t}</h2>
          <p className="lead" style={{ color: 'var(--on-dark)' }}>{t.explode.p}</p>
          <ol className="parts">
            {L.map((x, i) => <li key={i} data-on={step > i}><span>{i + 1}</span>{x}</li>)}
          </ol>
        </div>
        <div className="explode-canvas">
          {webgl ? (
            <Suspense fallback={<img src="/img/exploded_clean.jpg" alt="" />}>
              <VarcoScene explode={explode} partLabels={partLabels} />
            </Suspense>
          ) : <img src="/img/exploded_clean.jpg" alt={t.explode.t} />}
          <span className="drag-hint">{t.explode.drag}</span>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n();
  return (
    <>
      <Tour />
      <div className="stripe" aria-hidden="true" />
      <main id="main">
        <section className="sec" style={{ background: 'var(--navy)' }}>
          <div className="wrap facts">
            {t.facts.map(([n, p, s], i) => (
              <div className="fact" key={i} style={{ borderLeftColor: ['#C8102E', '#FFC400', '#fff'][i] }}><b>{n}</b><p>{p}</p><small>{s}</small></div>
            ))}
          </div>
        </section>
        <Explode />
        <section className="sec light" id="demo">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <h2 className="h2">{t.demo.t}</h2>
            <div className="cards">
              {[['/varco', '/img/varco_ok.jpg'], ['/scanner', '/img/label.jpg'], ['/dashboard', '/img/topdown.jpg']].map(([to, img], i) => (
                <Link key={to} to={to} className="card"><img src={img} alt="" loading="lazy" /><div><b>{t.demo.cards[i][0]}</b><p>{t.demo.cards[i][1]}</p></div></Link>
              ))}
            </div>
          </div>
        </section>
        <section className="sec basf">
          <div className="wrap basf-in">
            <h2>{t.basf.t}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p>{t.basf.p1}</p><p>{t.basf.p2}</p>
              <p><Link to="/progetto">{t.basf.link}</Link></p>
            </div>
          </div>
        </section>
        <section className="sec" id="team">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              <h2 className="h2">{t.team.t}</h2>
              <div className="people">
                {[['ER', 'Elisey Rotar'], ['AV', 'Andrea Valente'], ['MG', 'Manuel Greco'], ['AT', 'Aimen Tafihi'], ['CB', 'Cristian Babaianu']].map(([ini, n], i) => (
                  <div className="person" key={n}><div className="av" aria-hidden="true">{ini}</div><b>{n}</b><span>{t.team.roles[i]}</span></div>
                ))}
              </div>
            </div>
            <ol className="steps">{t.steps.map(([w, d]) => <li key={w}><b>{w}</b><span style={{ fontSize: 19 }}>{d}</span></li>)}</ol>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
