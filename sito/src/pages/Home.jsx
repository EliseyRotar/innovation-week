import { lazy, Suspense, useEffect, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { Link } from '../router.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';

const HeroScene = lazy(() => import('../three/HeroScene.jsx'));
const VarcoScene = lazy(() => import('../three/VarcoScene.jsx'));

const PLACES = [
  { img: '/img/drums.jpg', ghs: 'GHS02' },
  { img: '/img/shelves.jpg', ghs: 'GHS05' },
  { img: '/img/ibc.jpg', ghs: 'GHS05' },
];

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
function useMedia(q) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q); const on = () => setM(mq.matches); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on); }, [q]);
  return m;
}

const Icon = {
  gate: <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V5a2 2 0 0 1 2-2h1v18M19 21V5a2 2 0 0 0-2-2h-1v18M3 21h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M9.5 12h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  scan: <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M12 7.5 16.5 12 12 16.5 7.5 12Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
  dash: <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
};

function Hero() {
  const { t } = useI18n();
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const [webgl] = useState(hasWebGL);
  const [ppe, setPpe] = useState({ helmet: true, goggles: true, gloves: true });
  const allOn = ppe.helmet && ppe.goggles && ppe.gloves;
  const missing = ['helmet', 'goggles', 'gloves'].filter((k) => !ppe[k]).map((k) => t.hero[k].toLowerCase()).join(', ');
  return (
    <section className="hero2">
      <Nav />
      <div className="wrap hero2-grid">
        <div className="hero2-copy">
          <p className="kicker"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L22 12 L12 22 L2 12 Z" fill="none" stroke="#FFC400" strokeWidth="2.5" /></svg>{t.hero.kicker}</p>
          <h1>{t.hero.title}</h1>
          <p className="sub">{t.hero.sub}</p>
          <div className="cta-row">
            <Link to="/scanner" className="btn btn-y">{t.nav.cta}</Link>
            <Link to="/#come-funziona" className="btn btn-o">{t.how.t}</Link>
          </div>
        </div>
        <div className="hero2-stage">
          <div className="hero2-canvas">
            {webgl ? (
              <Suspense fallback={<img src="/img/varco_ok.jpg" alt="" className="hero2-poster" />}>
                <HeroScene ppe={ppe} reduced={reduced} />
              </Suspense>
            ) : <img src={allOn ? '/img/hero.jpg' : '/img/stop.jpg'} alt="" className="hero2-poster" />}
          </div>
          <div className="hero2-panel">
            <p className="ppe-title">{t.hero.ppeTitle}</p>
            <div className="ppe-btns">
              {['helmet', 'goggles', 'gloves'].map((k) => (
                <button key={k} type="button" className="ppe-btn" aria-pressed={ppe[k]} onClick={() => setPpe((s) => ({ ...s, [k]: !s[k] }))}>
                  {(ppe[k] ? '✓ ' : '✕ ') + t.hero[k]}
                </button>
              ))}
            </div>
            <div className={`status ${allOn ? 'ok' : 'no'}`} role="status"><i />{allOn ? t.hero.ok : `${t.hero.stop} ${missing}`}</div>
            {webgl && <p className="ppe-note">{t.hero.ppeNote}</p>}
          </div>
        </div>
      </div>
      <p className="wrap hero2-trust">{t.trust}</p>
    </section>
  );
}

function Places() {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const s = t.stages[i];
  return (
    <section className="sec" id="reparto" style={{ background: 'var(--ink)' }}>
      <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="h2">{t.places.t}</h2>
          <p className="lead">{t.places.p}</p>
        </div>
        <div className="tabs" role="tablist" aria-label={t.places.t}>
          {t.places.tabs.map((name, k) => (
            <button key={name} role="tab" type="button" id={`tab-${k}`} aria-selected={i === k} aria-controls="place-panel" className="tab" onClick={() => setI(k)}>
              <span>{k + 1}</span>{name}
            </button>
          ))}
        </div>
        <div className="place" id="place-panel" role="tabpanel" aria-labelledby={`tab-${i}`}>
          <div className="place-img">
            {PLACES.map((p, k) => <img key={p.img} src={p.img} alt="" loading={k ? 'lazy' : 'eager'} data-on={i === k} />)}
            <div className="place-card">
              <img src={`/ghs/${PLACES[i].ghs}.png`} alt={PLACES[i].ghs} />
              <div><b>{s.card[0]}</b><p>{s.card[1]}</p></div>
            </div>
          </div>
          <div className="place-copy" key={i}>
            <h3>{s.t}</h3>
            <p>{s.p}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Explode() {
  const { t } = useI18n();
  const [e, setE] = useState(0.55);
  const [webgl] = useState(hasWebGL);
  const L = t.explode.parts;
  const step = Math.min(4, Math.floor(e * 4.999));
  const partLabels = { head: `1 · ${L[0].split(':')[0]}`, pi: '2 · Raspberry Pi 5', front: `3 · ${L[2].split(':')[0]}`, back: `4 · ${L[3].split(':')[0]}`, tray: 'Arduino', base: '' };
  return (
    <section className="sec" id="varco" style={{ background: 'var(--navy)' }}>
      <div className="wrap explode2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h2 className="h2">{t.explode.t}</h2>
          <p className="lead" style={{ color: 'var(--on-dark)' }}>{t.explode.p}</p>
          <label className="slider">
            <span>{t.slider}</span>
            <input type="range" min="0" max="1" step="0.01" value={e} onChange={(ev) => setE(Number(ev.target.value))} />
          </label>
          <ol className="parts">
            {L.map((x, k) => <li key={k} data-on={step > k}><span>{k + 1}</span>{x}</li>)}
          </ol>
        </div>
        <div className="explode-canvas">
          {webgl ? (
            <Suspense fallback={<img src="/img/exploded_clean.jpg" alt="" />}>
              <VarcoScene explode={e} partLabels={partLabels} />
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
      <Hero />
      <div className="stripe" aria-hidden="true" />
      <main id="main">
        <section className="sec" style={{ background: 'var(--navy)' }}>
          <div className="wrap facts">
            {t.facts.map(([n, p, s], i) => (
              <div className="fact" key={i} style={{ borderLeftColor: ['#C8102E', '#FFC400', '#fff'][i] }}><b>{n}</b><p>{p}</p><small>{s}</small></div>
            ))}
          </div>
        </section>

        <section className="sec light" id="come-funziona">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 className="h2">{t.how.t}</h2>
              <p className="lead">{t.how.p}</p>
            </div>
            <div className="cards">
              {[['/varco', '/img/varco_ok.jpg', Icon.gate], ['/scanner', '/img/label.jpg', Icon.scan], ['/dashboard', '/img/topdown.jpg', Icon.dash]].map(([to, img, ic], i) => (
                <Link key={to} to={to} className="card">
                  <img src={img} alt="" loading="lazy" />
                  <div>
                    <span className="card-ic">{ic}<em>{i + 1}</em></span>
                    <b>{t.how.steps[i][0]}</b>
                    <p>{t.how.steps[i][1]}</p>
                    <span className="card-cta">{t.how.steps[i][2]}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Places />
        <Explode />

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
