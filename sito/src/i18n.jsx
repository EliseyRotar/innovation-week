import { createContext, useContext, useEffect, useState } from 'react';

const STR = {
  it: {
    skip: 'Vai al contenuto',
    nav: { reparto: 'Il reparto', varco: 'Il varco', demo: 'Demo', team: 'Team', varcoPage: 'Varco DPI', scanner: 'Scanner', dashboard: 'Dashboard', progetto: 'Progetto', cta: 'Prova lo scanner', lang: 'Lingua' },
    hero: {
      kicker: 'Innovation Week 2026/27 con BASF',
      title: 'Capire un pericolo chimico in tre secondi.',
      sub: 'Un varco con l\'AI controlla casco, occhiali e guanti. Uno scanner legge l\'etichetta e ti spiega i rischi citando la scheda di sicurezza.',
      cta2: 'Entra nel reparto', scroll: 'Scorri per entrare nel reparto',
      ppeTitle: 'Prova tu: togli un DPI all\'operatore', helmet: 'Casco', goggles: 'Occhiali', gloves: 'Guanti',
      ok: 'Accesso consentito', stop: 'Stop: mancano', ppeNote: 'Trascina la scena per girarla.',
    },
    how: { t: 'Come funziona SafeZone', p: 'Tre strumenti che lavorano insieme, dall\'ingresso del reparto fino all\'ufficio sicurezza.', steps: [['Il varco', 'All\'ingresso una camera controlla casco, occhiali e guanti in un secondo. Verde entri, rosso ti dice cosa manca.', 'Prova il varco'], ['Lo scanner', 'Inquadri l\'etichetta: l\'AI riconosce la sostanza e risponde usando solo la scheda di sicurezza.', 'Prova lo scanner'], ['La dashboard', 'Il responsabile vede chi è stato fermato, i DPI più dimenticati e i quasi-incidenti sulla mappa.', 'Apri la dashboard']] },
    places: { t: 'Dove serve, nel reparto', p: 'Tre punti di un magazzino chimico in cui un errore costa caro. Scegline uno.', tabs: ['Fusti', 'Scaffale', 'Cisternette'], help: 'Cosa fa SafeZone' },
    trust: 'Team Catalyst · ITI G. Marconi, Dalmine · Innovation Week 2026/27 con BASF',
    slider: 'Apri il varco',
    stages: [
      { n: 'Tappa 1 · Stoccaggio fusti', t: 'Venti fusti, quattro sostanze diverse.', p: 'Da lontano sembrano tutti uguali. Il pittogramma dice se brucia, se corrode o se è tossico: SafeZone lo riconosce e ti dice cosa fare.', card: ['Acetone · fusto 200 L', 'H225: i vapori prendono fuoco facilmente. Mai vicino a ossidanti.'] },
      { n: 'Tappa 2 · Scaffale dei reagenti', t: 'L\'etichetta è lì. Ma chi la legge davvero?', p: 'Una scheda di sicurezza ha sedici sezioni. Con SafeZone inquadri la tanica e chiedi: "posso metterla vicino alla candeggina?"', card: ['Ipoclorito di sodio', 'Con un acido libera cloro gassoso (EUH031). Tienili su scaffali separati.'] },
      { n: 'Tappa 3 · Cisternette', t: 'Mille litri di corrosivo, a un passo dal corridoio.', p: 'Un travaso fatto senza occhiali basta per un infortunio grave. Per questo il varco controlla i DPI prima ancora di entrare.', card: ['Acido solforico 96%', 'H314: gravi ustioni e lesioni agli occhi. Visiera, guanti e grembiule.'] },
    ],
    facts: [['2.082', 'infortuni denunciati nella chimica italiana nel 2024', 'Fonte: INAIL'], ['933', 'stabilimenti a rischio di incidente rilevante in Italia', 'Fonte: ISPRA, 2024'], ['16', 'sezioni in ogni scheda di sicurezza: troppe in un\'emergenza', 'Regolamento REACH, allegato II']],
    explode: {
      t: 'Il varco, pezzo per pezzo.', p: 'Lo costruiamo noi: una colonna alta 1,6 m con telaio in alluminio, pezzi stampati in 3D a scuola, un Raspberry Pi 5 che fa girare l\'AI senza internet e strisce LED che diventano verdi o rosse. Usa il cursore per aprirla e trascinala per girarla.',
      parts: ['Testa con telecamera grandangolare: riconosce casco, occhiali e guanti', 'Raspberry Pi 5: l\'AI gira in locale, nessuna immagine salvata', 'Schermo touch e strisce LED: verde entri, rosso ti dice cosa manca', 'Retro in plexiglass fumé: si vede dentro, Arduino comanda le luci'],
      drag: 'Trascina per ruotare',
    },
    demo: { t: 'Tre demo, tutte funzionanti.', cards: [['Varco DPI', 'Accendi la webcam: l\'AI riconosce casco, occhiali e guanti direttamente nel tuo browser.'], ['Scanner di etichette', 'Fotografa un\'etichetta e chiedi qualsiasi cosa: risponde solo dalla scheda di sicurezza.'], ['Dashboard sicurezza', 'Cosa vede il responsabile: passaggi al varco, DPI mancanti, quasi-incidenti sulla mappa.']] },
    basf: { t: '“Health and safety first.”', p1: 'È uno dei valori di BASF, il più grande gruppo chimico al mondo, con uno stabilimento a Zingonia, a dieci chilometri dalla nostra scuola.', p2: 'A novembre il nostro project manager ha vinto l\'Hackathon BASF: il premio è un tirocinio proprio a Zingonia. Lì porteremo SafeZone per i primi test sul campo.', link: 'Leggi il progetto completo' },
    team: { t: 'Team Catalyst', roles: ['5BI · project manager e AI · vincitore dell\'Hackathon BASF 2026', '5BI · backend e assistente delle schede', '5BI · hardware, Raspberry Pi e stampa 3D', '4BI · design, app e sito', '3BI · ricerca, interviste e video'] },
    steps: [['Dicembre', 'Primo modello AI che riconosce i DPI'], ['Gennaio – marzo', 'Scanner, chat e varco su Raspberry Pi'], ['Aprile – maggio', 'Test con operatori e tecnici a Zingonia'], ['Marconi\'s Day', 'Varco e scanner dal vivo allo stand']],
    foot: ['Team Catalyst · ITI G. Marconi, Dalmine · Innovation Week 2026/27 con BASF', 'Modelli 3D: Poly Haven (CC0). Pittogrammi GHS: UNECE. Modello DPI: dataset SH17 (CC BY-NC-SA), YOLOv8 (AGPL-3.0). Progetto scolastico: le risposte dell\'AI non sostituiscono la formazione.'],
    varco: {
      t: 'Varco DPI dal vivo', p: 'Mettiti davanti alla webcam. L\'AI gira nel tuo browser: nessuna immagine lascia il dispositivo.',
      start: 'Avvia la webcam', stopCam: 'Ferma la webcam', sim: 'Usa l\'operatore 3D', loading: 'Carico il modello AI', denied: 'Accesso alla webcam negato. Puoi provare con l\'operatore 3D.',
      empty: 'Premi "Avvia la webcam" e mettiti a un paio di metri, con la testa e le mani nell\'inquadratura.',
      ok: 'Accesso consentito', okSub: 'Hai tutti i DPI richiesti.', no: 'Stop', noSub: 'Indossa: ', wait: 'In attesa', waitSub: 'Nessuna persona inquadrata.',
      items: { helmet: 'Casco', glasses: 'Occhiali', gloves: 'Guanti', coat: 'Camice o tuta' }, missing: 'non rilevati', area: 'Reparto selezionato',
      areas: { lab: 'Laboratorio', store: 'Magazzino', transfer: 'Travaso' }, areaNote: 'Ogni reparto ha i suoi DPI obbligatori.',
      how: [['1 · Guarda', 'La webcam manda circa 8 fotogrammi al secondo al modello, dentro il browser.'], ['2 · Riconosce', 'Una rete YOLOv8 addestrata sul dataset SH17 (8.099 foto di luoghi di lavoro) trova casco, occhiali, guanti, mani e camice.'], ['3 · Decide', 'Se manca un DPI richiesto dal reparto: semaforo rosso e messaggio chiaro. Nessuna foto salvata.']],
      simNote: 'Simulazione: scegli tu i DPI dell\'operatore 3D.',
    },
    scanner: {
      t: 'Scanner di etichette', p: 'Fotografa l\'etichetta di un prodotto chimico. L\'AI riconosce la sostanza e i pittogrammi, poi risponde alle tue domande usando solo la sua scheda di sicurezza.',
      take: 'Scatta una foto', upload: 'Carica un\'immagine', example: 'Usa l\'etichetta di esempio', pick: 'Oppure scegli la sostanza', pickPh: 'Scegli dall\'elenco…',
      empty: 'Inquadra l\'etichetta: nome del prodotto e pittogrammi ben visibili.', analyzing: 'Analizzo l\'etichetta', recognized: 'riconosciuto al', notFound: 'Non ho riconosciuto la sostanza con sicurezza. Sceglila dall\'elenco qui sotto.',
      offline: 'AI non raggiungibile: risposte prese direttamente dalla scheda.', chatT: 'Chiedi alla scheda di sicurezza', chatNone: 'Prima scansiona un\'etichetta o scegli una sostanza.',
      ph: 'Scrivi una domanda…', ask: 'Chiedi', note: 'Le risposte vengono solo dalla scheda di sicurezza e citano la sezione. Non sostituiscono la formazione. In emergenza chiama il 112.',
      sugg: ['Che DPI devo indossare?', 'Dove la posso stoccare?', 'Mi è finita negli occhi, cosa faccio?', 'Ne è caduta un po\' a terra, come pulisco?'], sec: 'Sezione', capture: 'Scatta', cancel: 'Annulla',
    },
    dash: {
      t: 'Magazzino A · oggi', p: 'Cosa vede il responsabile della sicurezza. Dati simulati per la dimostrazione.', periods: ['Oggi', '7 giorni', '30 giorni'],
      kpi: ['Passaggi al varco', 'Fermati dal varco', 'DPI più dimenticato', 'Quasi-incidenti segnalati'], map: 'Mappa del reparto', legend: ['quasi-incidente', 'varco'], events: 'Ultimi eventi', bars: 'DPI mancanti per ora',
    },
    prog: { t: 'Il progetto SafeZone', p: 'Tutto quello che serve alla giuria: problema, soluzione, modello di business e chi siamo.' },
    notFound: 'Pagina non trovata', home: 'Torna alla home',
  },
  en: {
    skip: 'Skip to content',
    nav: { reparto: 'The plant', varco: 'The gate', demo: 'Demos', team: 'Team', varcoPage: 'PPE gate', scanner: 'Scanner', dashboard: 'Dashboard', progetto: 'Project', cta: 'Try the scanner', lang: 'Language' },
    hero: {
      kicker: 'Innovation Week 2026/27 with BASF',
      title: 'Understand a chemical hazard in three seconds.',
      sub: 'An AI gate checks helmet, goggles and gloves. A scanner reads the label and explains the risks, quoting the safety data sheet.',
      cta2: 'Enter the plant', scroll: 'Scroll to enter the plant',
      ppeTitle: 'Try it: take a PPE item off the worker', helmet: 'Helmet', goggles: 'Goggles', gloves: 'Gloves',
      ok: 'Access granted', stop: 'Stop: missing', ppeNote: 'Drag the scene to turn it.',
    },
    how: { t: 'How SafeZone works', p: 'Three tools working together, from the plant entrance to the safety office.', steps: [['The gate', 'At the entrance a camera checks helmet, goggles and gloves in one second. Green you go in, red tells you what is missing.', 'Try the gate'], ['The scanner', 'Point at the label: the AI recognises the substance and answers using only the safety data sheet.', 'Try the scanner'], ['The dashboard', 'The safety manager sees who was stopped, the most forgotten PPE and near misses on the map.', 'Open the dashboard']] },
    places: { t: 'Where it helps, in the plant', p: 'Three spots in a chemical warehouse where a mistake costs a lot. Pick one.', tabs: ['Drums', 'Shelf', 'IBC totes'], help: 'What SafeZone does' },
    trust: 'Team Catalyst · ITI G. Marconi, Dalmine · Innovation Week 2026/27 with BASF',
    slider: 'Open the gate',
    stages: [
      { n: 'Stop 1 · Drum storage', t: 'Twenty drums, four different substances.', p: 'From a distance they all look the same. The pictogram tells you if it burns, corrodes or is toxic: SafeZone recognises it and tells you what to do.', card: ['Acetone · 200 L drum', 'H225: the vapours catch fire easily. Never near oxidisers.'] },
      { n: 'Stop 2 · Reagent shelf', t: 'The label is there. But who really reads it?', p: 'A safety data sheet has sixteen sections. With SafeZone you point at the can and ask: "can I store it next to bleach?"', card: ['Sodium hypochlorite', 'With an acid it releases chlorine gas (EUH031). Keep them on separate shelves.'] },
      { n: 'Stop 3 · IBC totes', t: 'A thousand litres of corrosive, one step from the aisle.', p: 'Transferring it without goggles is enough for a serious injury. That is why the gate checks PPE before you even walk in.', card: ['Sulfuric acid 96%', 'H314: severe burns and eye damage. Face shield, gloves and apron.'] },
    ],
    facts: [['2,082', 'reported accidents in the Italian chemical industry in 2024', 'Source: INAIL'], ['933', 'major-hazard plants in Italy', 'Source: ISPRA, 2024'], ['16', 'sections in every safety data sheet: too many in an emergency', 'REACH Regulation, Annex II']],
    explode: {
      t: 'The gate, piece by piece.', p: 'We build it ourselves: a 1.6 m column with an aluminium frame, parts 3D-printed at school, a Raspberry Pi 5 running the AI with no internet and LED strips that turn green or red. Use the slider to open it and drag to turn it.',
      parts: ['Head with wide-angle camera: recognises helmet, goggles and gloves', 'Raspberry Pi 5: the AI runs locally, no images stored', 'Touch screen and LED strips: green you go in, red tells you what is missing', 'Smoked acrylic back: you can see inside, Arduino drives the lights'],
      drag: 'Drag to rotate',
    },
    demo: { t: 'Three demos, all working.', cards: [['PPE gate', 'Turn on your webcam: the AI recognises helmet, goggles and gloves right in your browser.'], ['Label scanner', 'Take a photo of a label and ask anything: it answers only from the safety data sheet.'], ['Safety dashboard', 'What the safety manager sees: gate passages, missing PPE, near misses on the map.']] },
    basf: { t: '“Health and safety first.”', p1: 'It is one of the values of BASF, the world\'s largest chemical company, which has a plant in Zingonia, ten kilometres from our school.', p2: 'In November our project manager won the BASF Hackathon: the prize is an internship right there in Zingonia, where we will take SafeZone for its first field tests.', link: 'Read the full project' },
    team: { t: 'Team Catalyst', roles: ['5BI · project manager and AI · BASF Hackathon 2026 winner', '5BI · backend and safety sheet assistant', '5BI · hardware, Raspberry Pi and 3D printing', '4BI · design, app and website', '3BI · research, interviews and video'] },
    steps: [['December', 'First AI model that recognises PPE'], ['January – March', 'Scanner, chat and gate on Raspberry Pi'], ['April – May', 'Tests with workers and technicians in Zingonia'], ['Marconi\'s Day', 'Live gate and scanner at our stand']],
    foot: ['Team Catalyst · ITI G. Marconi, Dalmine · Innovation Week 2026/27 with BASF', '3D models: Poly Haven (CC0). GHS pictograms: UNECE. PPE model: SH17 dataset (CC BY-NC-SA), YOLOv8 (AGPL-3.0). School project: AI answers do not replace safety training.'],
    varco: {
      t: 'Live PPE gate', p: 'Stand in front of the webcam. The AI runs in your browser: no image leaves your device.',
      start: 'Start webcam', stopCam: 'Stop webcam', sim: 'Use the 3D worker', loading: 'Loading the AI model', denied: 'Webcam access denied. You can try the 3D worker instead.',
      empty: 'Press "Start webcam" and stand a couple of metres away, with head and hands in the frame.',
      ok: 'Access granted', okSub: 'You have all the required PPE.', no: 'Stop', noSub: 'Put on: ', wait: 'Waiting', waitSub: 'Nobody in the frame.',
      items: { helmet: 'Helmet', glasses: 'Goggles', gloves: 'Gloves', coat: 'Lab coat or suit' }, missing: 'not detected', area: 'Selected area',
      areas: { lab: 'Laboratory', store: 'Warehouse', transfer: 'Transfer' }, areaNote: 'Every area has its own required PPE.',
      how: [['1 · Look', 'The webcam sends about 8 frames per second to the model, inside the browser.'], ['2 · Recognise', 'A YOLOv8 network trained on the SH17 dataset (8,099 workplace photos) finds helmet, goggles, gloves, hands and coat.'], ['3 · Decide', 'If a required PPE item is missing: red light and a clear message. No photo is stored.']],
      simNote: 'Simulation: choose the 3D worker\'s PPE yourself.',
    },
    scanner: {
      t: 'Label scanner', p: 'Take a photo of a chemical label. The AI recognises the substance and its pictograms, then answers your questions using only its safety data sheet.',
      take: 'Take a photo', upload: 'Upload an image', example: 'Use the sample label', pick: 'Or choose the substance', pickPh: 'Choose from the list…',
      empty: 'Frame the label: product name and pictograms clearly visible.', analyzing: 'Reading the label', recognized: 'recognised at', notFound: 'I could not recognise the substance with confidence. Choose it from the list below.',
      offline: 'AI unreachable: answers taken directly from the sheet (in Italian).', chatT: 'Ask the safety data sheet', chatNone: 'Scan a label or choose a substance first.',
      ph: 'Type a question…', ask: 'Ask', note: 'Answers come only from the safety data sheet and cite the section. They do not replace training. In an emergency call 112.',
      sugg: ['Which PPE should I wear?', 'Where can I store it?', 'It got in my eyes, what do I do?', 'Some spilled on the floor, how do I clean it?'], sec: 'Section', capture: 'Capture', cancel: 'Cancel',
    },
    dash: {
      t: 'Warehouse A · today', p: 'What the safety manager sees. Simulated data for the demo.', periods: ['Today', '7 days', '30 days'],
      kpi: ['Gate passages', 'Stopped at the gate', 'Most forgotten PPE', 'Near misses reported'], map: 'Plant map', legend: ['near miss', 'gate'], events: 'Latest events', bars: 'Missing PPE per hour',
    },
    prog: { t: 'The SafeZone project', p: 'Everything the jury needs: problem, solution, business model and who we are.' },
    notFound: 'Page not found', home: 'Back to home',
  },
};

const Ctx = createContext({ lang: 'it', t: STR.it, setLang: () => {} });

function initialLang() {
  try { const s = localStorage.getItem('sz-lang'); if (s === 'it' || s === 'en') return s; } catch { /* storage non disponibile */ }
  return (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l) => { setLangState(l); try { localStorage.setItem('sz-lang', l); } catch { /* ignore */ } };
  return <Ctx.Provider value={{ lang, t: STR[lang], setLang }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
