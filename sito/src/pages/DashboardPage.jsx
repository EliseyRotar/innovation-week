import { useEffect, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';

// Dati simulati (dichiarati come tali nella pagina)
const DATA = {
  0: { pass: 312, stop: 9, top: ['Guanti', 'Gloves', '6/9'], nm: 3, bars: [3, 5, 1, 7, 1, 0, 2, 1] },
  1: { pass: 2174, stop: 58, top: ['Guanti', 'Gloves', '31/58'], nm: 11, bars: [21, 34, 12, 40, 9, 6, 14, 8] },
  2: { pass: 9480, stop: 231, top: ['Occhiali', 'Goggles', '102/231'], nm: 38, bars: [80, 120, 60, 150, 44, 30, 66, 40] },
};
const EVENTS = {
  it: [
    ['11:42', 'Varco 01 · guanti mancanti', 'Operatore rientrato con i guanti dopo 1 min.', false],
    ['10:15', 'Quasi-incidente · zona fusti', 'Fusto di acetone senza tappo vicino a un ossidante.', true],
    ['09:58', 'Scanner · 4 domande', 'La più frequente: "come smaltisco l\'ipoclorito?"', false],
    ['08:31', 'Quasi-incidente · scaffale 2', 'Candeggina accanto a un acido: spostata.', true],
  ],
  en: [
    ['11:42', 'Gate 01 · missing gloves', 'Worker came back with gloves after 1 min.', false],
    ['10:15', 'Near miss · drum area', 'Uncapped acetone drum next to an oxidiser.', true],
    ['09:58', 'Scanner · 4 questions', 'Most asked: "how do I dispose of hypochlorite?"', false],
    ['08:31', 'Near miss · shelf 2', 'Bleach next to an acid: moved.', true],
  ],
};
const LIVE = {
  it: [['Varco 01 · accesso consentito', 'Casco, occhiali e guanti rilevati.'], ['Varco 02 · occhiali mancanti', 'Semaforo rosso, operatore avvisato.'], ['Scanner · nuova scansione', 'Acido cloridrico 37%, riconosciuto al 94%.']],
  en: [['Gate 01 · access granted', 'Helmet, goggles and gloves detected.'], ['Gate 02 · missing goggles', 'Red light, worker notified.'], ['Scanner · new scan', 'Hydrochloric acid 37%, recognised at 94%.']],
};
const PINS = [[69, 34, 2], [27, 50, 1]];

export default function DashboardPage() {
  const { t, lang } = useI18n();
  const d = t.dash;
  const [period, setPeriod] = useState(0);
  const [live, setLive] = useState([]);
  const [sel, setSel] = useState(null);
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      const now = new Date(); const hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0');
      setLive((l) => [{ time: `${hh}:${mm}`, k: i++ % 3 }, ...l].slice(0, 3));
    }, 6000);
    return () => clearInterval(id);
  }, []);
  const D = DATA[period];
  const max = Math.max(...D.bars);
  const events = EVENTS[lang];
  const kpis = [[D.pass, lang === 'it' ? '97,1% con tutti i DPI' : '97.1% with all PPE'], [D.stop, lang === 'it' ? 'tutti rientrati con i DPI' : 'all came back with PPE'], [D.top[lang === 'it' ? 0 : 1], D.top[2]], [D.nm, lang === 'it' ? 'da verificare: 2' : 'to check: 2']];
  return (
    <div className="app dash">
      <Nav solid />
      <main id="main" className="wrap" style={{ paddingBottom: 56 }}>
        <div className="page-head">
          <div><h1>{d.t}</h1><p style={{ color: 'var(--t2)' }}>{d.p}</p></div>
          <div role="group" aria-label="Periodo" style={{ display: 'flex', background: '#fff', border: '1px solid var(--rule)', borderRadius: 8, overflow: 'hidden' }}>
            {d.periods.map((p, i) => (
              <button key={p} type="button" aria-pressed={period === i} onClick={() => setPeriod(i)}
                style={{ minHeight: 42, padding: '0 14px', border: 0, fontWeight: 700, fontSize: 15, cursor: 'pointer', background: period === i ? 'var(--navy)' : 'transparent', color: period === i ? '#fff' : 'var(--navy)' }}>{p}</button>
            ))}
          </div>
        </div>
        <div className="kpis">
          {kpis.map(([v, sub], i) => (
            <div className="kpi" key={i}><span>{d.kpi[i]}</span><b style={{ color: i === 1 ? 'var(--red)' : undefined }}>{typeof v === 'number' ? v.toLocaleString(lang) : v}</b><span>{sub}</span></div>
          ))}
        </div>
        <div className="split" style={{ marginTop: 24 }}>
          <section className="panel" style={{ flex: '999 1 560px', minWidth: 0 }} aria-label={d.map}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <p style={{ fontWeight: 700, fontSize: 18 }}>{d.map}</p>
              <div style={{ display: 'flex', gap: 14, fontSize: 14, color: 'var(--t2)' }}>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--red)' }} />{d.legend[0]}</span>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ width: 12, height: 12, transform: 'rotate(45deg)', background: 'var(--yellow)' }} />{d.legend[1]}</span>
              </div>
            </div>
            <div className="map">
              <img src="/img/topdown.jpg" alt={lang === 'it' ? 'Pianta dall\'alto del magazzino' : 'Top view of the warehouse'} />
              {PINS.map(([x, y, n]) => <button key={n} type="button" className="pin" style={{ left: `${x}%`, top: `${y}%` }} aria-label={events[n === 2 ? 1 : 3][1]} onClick={() => setSel(n === 2 ? 1 : 3)}>{n}</button>)}
              <div style={{ position: 'absolute', left: '50%', top: '86%', width: 22, height: 22, margin: '-11px 0 0 -11px', transform: 'rotate(45deg)', background: 'var(--yellow)', border: '3px solid var(--navy)' }} />
            </div>
          </section>
          <section className="panel" style={{ flex: '1 1 340px', minWidth: 0 }} aria-label={d.events}>
            <p style={{ fontWeight: 700, fontSize: 18 }}>{d.events}</p>
            <ol className="events" aria-live="polite">
              {live.map((e, i) => <li key={`l${i}${e.time}`}><time>{e.time}</time><div><p style={{ fontWeight: 700, color: 'var(--navy)', fontSize: 16 }}>{LIVE[lang][e.k][0]}</p><p>{LIVE[lang][e.k][1]}</p></div></li>)}
              {events.map(([tm, h, p, red], i) => (
                <li key={tm} style={{ background: sel === i ? '#FFF4CC' : undefined }}><time>{tm}</time><div><p style={{ fontWeight: 700, fontSize: 16, color: red ? 'var(--red)' : 'var(--navy)' }}>{h}</p><p>{p}</p></div></li>
              ))}
            </ol>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
              <p style={{ fontWeight: 700, fontSize: 16 }}>{d.bars}</p>
              <div className="bars">
                {D.bars.map((b, i) => <div key={i}><i style={{ height: `${Math.max(4, (b / max) * 100)}%`, background: b === max ? 'var(--red)' : 'var(--navy)' }} /><span>{8 + i}</span></div>)}
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
