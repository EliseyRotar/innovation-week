import { useI18n } from '../i18n.jsx';
import { Link } from '../router.jsx';
import Nav from '../components/Nav.jsx';
import Footer from '../components/Footer.jsx';

const C = {
  it: {
    mission: ['Mission', 'Aiutare chi lavora con la chimica a proteggersi e a capire i rischi di una sostanza in pochi secondi.'],
    vision: ['Vision', 'Un\'industria chimica in cui nessuno si fa male perché non ha capito un\'etichetta o ha dimenticato gli occhiali.'],
    logo: ['Il logo', 'Un esagono, cioè l\'anello del benzene, simbolo della chimica, con dentro uno scudo con la spunta: la protezione. Il giallo è il colore dei cartelli di sicurezza.'],
    qT: 'Le sei domande',
    qa: [
      ['Che problema risolve?', 'Nei reparti chimici si dimenticano i DPI, le etichette sono difficili da capire al volo e le schede di sicurezza hanno 16 sezioni. Nel 2024 la chimica italiana ha avuto 2.082 infortuni denunciati (INAIL).'],
      ['Come funziona?', 'Un varco con webcam controlla casco, occhiali e guanti in un secondo; uno scanner legge l\'etichetta e un\'AI risponde usando solo la scheda di sicurezza, citando la sezione; una dashboard raccoglie i quasi-incidenti. L\'AI del varco gira in locale su Raspberry Pi.'],
      ['Chi sono i clienti?', 'Impianti chimici e di processo (come BASF Zingonia), laboratori di analisi, scuole e università, e i clienti di BASF che usano i suoi prodotti.'],
      ['Come guadagniamo?', 'Abbonamento mensile per sito (es. 49 € per varco), vendita del kit hardware (meno di 150 €), installazione e formazione. Gratis per le scuole.'],
      ['Chi sono i concorrenti?', 'Piattaforme di video-analisi per la sicurezza come Intenseye e Protex AI: cloud, costose, generiche. SafeZone costa poco, funziona in locale ed è pensato per la chimica.'],
      ['Punti deboli', 'L\'AI può sbagliare con poca luce o DPI di colori insoliti; servono test sul campo a Zingonia; l\'assistente non sostituisce la formazione; vanno verificate le regole sulla privacy dei lavoratori.'],
    ],
    bmcT: 'Business Model Canvas',
    bmc: [
      ['Partner chiave', 'BASF Zingonia, ITI Marconi, fornitori hardware, Cloudflare'],
      ['Attività chiave', 'Addestrare l\'AI, sviluppare l\'app, installare i varchi'],
      ['Risorse chiave', 'Dataset DPI, team AI e web, kit Raspberry Pi, schede di sicurezza'],
      ['Proposta di valore', 'Meno infortuni: DPI controllati in 1 secondo, rischi spiegati in parole semplici, kit sotto i 150 €'],
      ['Relazione con i clienti', 'Installazione, formazione e assistenza dedicata'],
      ['Canali', 'Vendita diretta B2B, fiere e demo, sito e LinkedIn'],
      ['Segmenti di clientela', 'Impianti chimici, laboratori, scuole e università, clienti BASF'],
      ['Costi', 'Sviluppo software, hardware (~150 € a varco), cloud e AI, assistenza'],
      ['Ricavi', 'Abbonamento per sito, vendita kit, installazione. Gratis per le scuole'],
    ],
    techT: 'Tecnologia',
    tech: ['Sito: React, Three.js (React Three Fiber), Vite, Cloudflare Pages', 'Varco: YOLOv8n addestrato sul dataset SH17, eseguito nel browser con ONNX Runtime Web', 'Scanner: modello con visione Llama 4 Scout su Cloudflare Workers AI; risposte vincolate a riassunti di schede di sicurezza (sezioni 2, 4, 5, 6, 7, 8, 10, 13)', 'Privacy: le immagini della webcam non lasciano il dispositivo; le foto delle etichette non vengono salvate'],
    credT: 'Crediti e licenze',
    cred: ['Modelli 3D e HDRI: Poly Haven (CC0)', 'Pittogrammi GHS: UNECE, pubblico dominio', 'Dataset SH17: Ahmad et al. (CC BY-NC-SA 4.0); YOLOv8: Ultralytics (AGPL-3.0). Il codice del sito è pubblico su GitHub', 'Font: Archivo e Atkinson Hyperlegible (SIL OFL)', 'Dati: INAIL, ISPRA, EU-OSHA, BASF Report 2025'],
    cta: 'Prova le demo',
  },
  en: {
    mission: ['Mission', 'Help people who work with chemicals protect themselves and understand the risks of a substance in a few seconds.'],
    vision: ['Vision', 'A chemical industry where nobody gets hurt because they misread a label or forgot their goggles.'],
    logo: ['The logo', 'A hexagon, the benzene ring that stands for chemistry, around a shield with a check mark: protection. Yellow is the colour of safety signs.'],
    qT: 'The six questions',
    qa: [
      ['What problem does it solve?', 'In chemical plants people forget PPE, labels are hard to read quickly and safety data sheets have 16 sections. In 2024 the Italian chemical industry reported 2,082 accidents (INAIL).'],
      ['How does it work?', 'A webcam gate checks helmet, goggles and gloves in one second; a scanner reads the label and an AI answers using only the safety data sheet, citing the section; a dashboard collects near misses. The gate AI runs locally on a Raspberry Pi.'],
      ['Who are the customers?', 'Chemical and process plants (like BASF Zingonia), testing labs, schools and universities, and BASF customers who use its products.'],
      ['How do we make money?', 'Monthly subscription per site (e.g. €49 per gate), hardware kit sales (under €150), installation and training. Free for schools.'],
      ['Who are the competitors?', 'Video-analytics safety platforms like Intenseye and Protex AI: cloud-based, expensive and generic. SafeZone is cheap, runs locally and is made for chemistry.'],
      ['Weak points', 'The AI can fail in low light or with unusual PPE colours; we need field tests in Zingonia; the assistant does not replace training; worker privacy rules must be checked.'],
    ],
    bmcT: 'Business Model Canvas',
    bmc: [
      ['Key partners', 'BASF Zingonia, ITI Marconi, hardware suppliers, Cloudflare'],
      ['Key activities', 'Training the AI, developing the app, installing the gates'],
      ['Key resources', 'PPE dataset, AI and web team, Raspberry Pi kit, safety data sheets'],
      ['Value proposition', 'Fewer accidents: PPE checked in 1 second, risks explained in simple words, kit under €150'],
      ['Customer relationships', 'Installation, training and dedicated support'],
      ['Channels', 'Direct B2B sales, fairs and demos, website and LinkedIn'],
      ['Customer segments', 'Chemical plants, labs, schools and universities, BASF customers'],
      ['Costs', 'Software development, hardware (~€150 per gate), cloud and AI, support'],
      ['Revenue', 'Subscription per site, kit sales, installation. Free for schools'],
    ],
    techT: 'Technology',
    tech: ['Website: React, Three.js (React Three Fiber), Vite, Cloudflare Pages', 'Gate: YOLOv8n trained on the SH17 dataset, running in the browser with ONNX Runtime Web', 'Scanner: Llama 4 Scout vision model on Cloudflare Workers AI; answers restricted to safety data sheet summaries (sections 2, 4, 5, 6, 7, 8, 10, 13)', 'Privacy: webcam images never leave the device; label photos are not stored'],
    credT: 'Credits and licences',
    cred: ['3D models and HDRI: Poly Haven (CC0)', 'GHS pictograms: UNECE, public domain', 'SH17 dataset: Ahmad et al. (CC BY-NC-SA 4.0); YOLOv8: Ultralytics (AGPL-3.0). The website code is public on GitHub', 'Fonts: Archivo and Atkinson Hyperlegible (SIL OFL)', 'Data: INAIL, ISPRA, EU-OSHA, BASF Report 2025'],
    cta: 'Try the demos',
  },
};

export default function ProgettoPage() {
  const { t, lang } = useI18n();
  const c = C[lang];
  return (
    <div className="app">
      <Nav solid />
      <main id="main" className="wrap" style={{ paddingBottom: 96 }}>
        <div className="page-head"><div><h1>{t.prog.t}</h1><p>{t.prog.p}</p></div></div>
        <div className="prose">
          <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', marginTop: 16 }}>
            {[c.mission, c.vision, c.logo].map(([h, p]) => (
              <div key={h} style={{ borderTop: '3px solid var(--yellow)', paddingTop: 16 }}><p style={{ fontWeight: 700, color: 'var(--yellow)' }}>{h}</p><p style={{ fontSize: 18, marginTop: 8 }}>{p}</p></div>
            ))}
          </div>
          <h2>{c.qT}</h2>
          <div className="qa">{c.qa.map(([q, a], i) => <div key={q}><b>{i + 1}. {q}</b><p>{a}</p></div>)}</div>
          <h2>{c.bmcT}</h2>
          <div className="qa">{c.bmc.map(([q, a]) => <div key={q}><b>{q}</b><p>{a}</p></div>)}</div>
          <h2>{c.techT}</h2>
          <ul>{c.tech.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2>{c.credT}</h2>
          <ul>{c.cred.map((x) => <li key={x}>{x}</li>)}</ul>
          <p style={{ marginTop: 40, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/varco" className="btn btn-y">{t.nav.varcoPage}</Link>
            <Link to="/scanner" className="btn btn-o">{t.nav.scanner}</Link>
            <Link to="/dashboard" className="btn btn-o">{t.nav.dashboard}</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
