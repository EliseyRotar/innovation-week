import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';
import { SOSTANZE, GHS, SEZIONI, byId, offlineAnswer } from '../../shared/sostanze.js';

async function toDataUrl(src, max = 1024) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}
async function post(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export default function ScannerPage() {
  const { t, lang } = useI18n();
  const s = t.scanner;
  const [photo, setPhoto] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scan, setScan] = useState(null); // {confidenza, pittogrammi}
  const [notFound, setNotFound] = useState(false);
  const [id, setId] = useState('');
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const fileRef = useRef(null), camRef = useRef(null), listRef = useRef(null);
  const sub = id ? byId(id) : null;

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy]);

  async function analyze(src) {
    setScan(null); setNotFound(false); setMsgs([]); setScanning(true);
    try {
      const image = await toDataUrl(src);
      setPhoto(image);
      const r = await post('/api/scan', { image, lang });
      if (r.id && r.confidenza >= 0.4) { setId(r.id); setScan(r); } else { setNotFound(true); setId(''); }
      setOffline(false);
    } catch {
      setOffline(true); setNotFound(true);
    } finally { setScanning(false); }
  }
  const onFile = (e) => { const f = e.target.files?.[0]; if (f) analyze(URL.createObjectURL(f)); e.target.value = ''; };

  async function ask(question) {
    const text = question.trim(); if (!text || !sub || busy) return;
    setQ(''); setMsgs((m) => [...m, { u: text }]); setBusy(true);
    try {
      if (offline) throw new Error('offline');
      const r = await post('/api/ask', { id: sub.id, question: text, lang });
      setMsgs((m) => [...m, { b: r.answer, sec: r.sections || [] }]);
    } catch {
      setOffline(true);
      const r = offlineAnswer(sub, text);
      setMsgs((m) => [...m, { b: r.answer, sec: r.sections }]);
    } finally { setBusy(false); }
  }

  return (
    <div className="app light-page">
      <Nav solid />
      <main id="main" className="wrap">
        <div className="page-head"><div><h1>{s.t}</h1><p>{s.p}</p></div></div>
        <div className="split">
          <div style={{ flex: '1 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="shot">
              {photo ? <img src={photo} alt="" /> : <div className="empty"><svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" fill="none" stroke="#3A4A63" strokeWidth="2" strokeLinecap="round" /></svg><p style={{ fontSize: 18 }}>{s.empty}</p></div>}
              {scanning && <div className="scan-line" aria-hidden="true" />}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="btn btn-d" onClick={() => camRef.current?.click()}>{s.take}</button>
              <button type="button" className="btn btn-od" onClick={() => fileRef.current?.click()}>{s.upload}</button>
              <button type="button" className="btn btn-od" onClick={() => analyze('/img/label.jpg')}>{s.example}</button>
              <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr" onChange={onFile} tabIndex={-1} aria-hidden="true" />
              <input ref={fileRef} type="file" accept="image/*" className="sr" onChange={onFile} tabIndex={-1} aria-hidden="true" />
            </div>
            <div role="status" aria-live="polite">
              {scanning && <p style={{ fontWeight: 700 }}><span className="dots">{s.analyzing}</span></p>}
              {notFound && !scanning && <p className="err">{s.notFound}</p>}
              {offline && <p className="note" style={{ color: 'var(--t2)' }}>{s.offline}</p>}
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontWeight: 700 }}>
              {s.pick}
              <select className="sel" value={id} onChange={(e) => { setId(e.target.value); setScan(null); setMsgs([]); }}>
                <option value="">{s.pickPh}</option>
                {SOSTANZE.map((x) => <option key={x.id} value={x.id}>{lang === 'en' ? x.en : x.nome}</option>)}
              </select>
            </label>
            {sub && (
              <section className="panel" aria-label={sub.nome}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
                  <p style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 30 }}>{lang === 'en' ? sub.en : sub.nome}</p>
                  <p style={{ fontSize: 16, color: 'var(--t2)' }}>CAS {sub.cas}{scan ? ` · ${s.recognized} ${Math.round(scan.confidenza * 100)}%` : ''}</p>
                </div>
                <div className="ghs-row">
                  {sub.ghs.map((g) => (
                    <div key={g}><img src={`/ghs/${g}.png`} alt="" /><div><p style={{ fontWeight: 700 }}>{g} · {GHS[g][lang]}</p></div></div>
                  ))}
                </div>
                <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--t2)', fontSize: 16 }}>{sub.h.map((h) => <li key={h}>{h}</li>)}</ul>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{sub.dpi.map((d) => <span className="tag" key={d}>{d}</span>)}</div>
              </section>
            )}
          </div>

          <section className="chat" style={{ flex: '1 1 460px', minWidth: 0 }} aria-label={s.chatT}>
            <div className="chat-head"><p style={{ fontWeight: 700, fontSize: 18 }}>{s.chatT}</p>{sub && <span style={{ fontSize: 14, color: 'var(--t2)' }}>{lang === 'en' ? sub.en : sub.nome}</span>}</div>
            <div className="msgs" ref={listRef} aria-live="polite">
              {!sub && <p style={{ color: 'var(--t2)', fontSize: 17 }}>{s.chatNone}</p>}
              {msgs.map((m, i) => m.u
                ? <p key={i} className="msg-u">{m.u}</p>
                : (
                  <div key={i} className="msg-b"><p>{m.b}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{m.sec.map((n) => <span className="cite" key={n}>{s.sec} {n}{SEZIONI[n] ? ` · ${SEZIONI[n][lang]}` : ''}</span>)}</div>
                  </div>
                ))}
              {busy && <p className="msg-b" style={{ color: 'var(--t2)' }}><span className="dots">…</span></p>}
            </div>
            <div className="chat-foot">
              {sub && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{s.sugg.map((x) => <button key={x} type="button" className="sugg" onClick={() => ask(x)} disabled={busy}>{x}</button>)}</div>}
              <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
                <label htmlFor="domanda" className="sr">{s.ph}</label>
                <input id="domanda" value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.ph} disabled={!sub} maxLength={400} />
                <button type="submit" className="btn btn-y" disabled={!sub || busy || !q.trim()}>{s.ask}</button>
              </form>
              <p style={{ fontSize: 14, color: 'var(--t3)' }}>{s.note}</p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
