// Riassunti didattici delle schede di dati di sicurezza (SDS) di 10 sostanze comuni.
// Classificazione secondo il Regolamento CLP (CE 1272/2008). Le concentrazioni commerciali
// possono cambiare le frasi H: verificare sempre la SDS del proprio fornitore (sezione 2).
// Usato sia dal sito (modalità offline) sia dalle Pages Functions (contesto per l'AI).

export const GHS = {
  GHS02: { it: 'Infiammabile', en: 'Flammable' },
  GHS05: { it: 'Corrosivo', en: 'Corrosive' },
  GHS07: { it: 'Irritante / nocivo', en: 'Irritant / harmful' },
  GHS08: { it: 'Pericolo per la salute', en: 'Health hazard' },
  GHS09: { it: 'Pericoloso per l\'ambiente', en: 'Environmental hazard' },
};

export const SOSTANZE = [
  {
    id: 'acetone', nome: 'Acetone', en: 'Acetone', cas: '67-64-1', ghs: ['GHS02', 'GHS07'],
    h: ['H225 Liquido e vapori facilmente infiammabili', 'H319 Provoca grave irritazione oculare', 'H336 Può provocare sonnolenza o vertigini', 'EUH066 L\'esposizione ripetuta può provocare secchezza e screpolature della pelle'],
    dpi: ['Occhiali a mascherina', 'Guanti in gomma butilica', 'Lontano da fiamme'],
    sez: {
      4: 'Contatto con gli occhi: sciacquare con acqua per alcuni minuti, togliere le lenti a contatto se possibile, se l\'irritazione persiste consultare un medico. Pelle: togliere gli indumenti contaminati e lavare con acqua. Inalazione: portare la persona all\'aria aperta.',
      5: 'Mezzi di estinzione: schiuma resistente all\'alcol, CO2, polvere. Non usare getti d\'acqua pieni. I vapori sono più pesanti dell\'aria e possono formare miscele esplosive.',
      6: 'Eliminare le fonti di accensione, ventilare. Contenere con materiale assorbente inerte (sabbia, farina fossile), raccogliere in contenitori chiusi. Non scaricare nelle fognature.',
      7: 'Conservare in recipienti ben chiusi, in luogo fresco e ventilato, in armadio per infiammabili, lontano da fonti di calore e scintille. Prendere misure contro le scariche elettrostatiche.',
      8: 'Occhiali a mascherina. Guanti in gomma butilica (i guanti in lattice o nitrile sottile non sono adatti per contatti prolungati). Lavorare con ventilazione adeguata o sotto cappa.',
      10: 'Incompatibile con ossidanti forti (perossido di idrogeno, acido nitrico, perclorati), con cui può reagire violentemente. Evitare calore e fiamme.',
      13: 'Smaltire come rifiuto pericoloso tramite ditta autorizzata. Non versare nello scarico.',
    },
  },
  {
    id: 'etanolo', nome: 'Etanolo', en: 'Ethanol', cas: '64-17-5', ghs: ['GHS02', 'GHS07'],
    h: ['H225 Liquido e vapori facilmente infiammabili', 'H319 Provoca grave irritazione oculare'],
    dpi: ['Occhiali di protezione', 'Guanti in nitrile', 'Lontano da fiamme'],
    sez: {
      4: 'Occhi: sciacquare con acqua per alcuni minuti. Ingestione: sciacquare la bocca, consultare un medico se si sta male. Inalazione: aria fresca.',
      5: 'Schiuma resistente all\'alcol, CO2, polvere, acqua nebulizzata. La fiamma dell\'etanolo può essere quasi invisibile alla luce del giorno.',
      6: 'Eliminare le fonti di accensione, ventilare, assorbire con materiale inerte e raccogliere in contenitori chiusi.',
      7: 'Recipienti ben chiusi, luogo fresco e ventilato, armadio per infiammabili, lontano da fonti di accensione.',
      8: 'Occhiali di protezione, guanti in nitrile, buona ventilazione.',
      10: 'Incompatibile con ossidanti forti (acido nitrico, perossidi, perclorati) e con metalli alcalini.',
      13: 'Smaltire come rifiuto pericoloso tramite ditta autorizzata.',
    },
  },
  {
    id: 'isopropanolo', nome: 'Isopropanolo (2-propanolo)', en: 'Isopropanol', cas: '67-63-0', ghs: ['GHS02', 'GHS07'],
    h: ['H225 Liquido e vapori facilmente infiammabili', 'H319 Provoca grave irritazione oculare', 'H336 Può provocare sonnolenza o vertigini'],
    dpi: ['Occhiali a mascherina', 'Guanti in nitrile', 'Ventilazione'],
    sez: {
      4: 'Occhi: sciacquare con acqua per alcuni minuti, togliere le lenti a contatto. Inalazione: aria fresca, riposo. Se sintomi persistono consultare un medico.',
      5: 'Schiuma resistente all\'alcol, CO2, polvere. I vapori possono formare miscele esplosive con l\'aria.',
      6: 'Eliminare le fonti di accensione, ventilare, assorbire con materiale inerte, raccogliere in contenitori chiusi.',
      7: 'Recipienti ben chiusi, luogo fresco e ventilato, armadio per infiammabili, lontano da calore e scintille.',
      8: 'Occhiali a mascherina, guanti in nitrile, ventilazione adeguata o cappa.',
      10: 'Incompatibile con ossidanti forti, acidi forti e anidridi. Può formare perossidi durante lunghi stoccaggi.',
      13: 'Smaltire come rifiuto pericoloso tramite ditta autorizzata.',
    },
  },
  {
    id: 'acido-solforico', nome: 'Acido solforico 96%', en: 'Sulfuric acid 96%', cas: '7664-93-9', ghs: ['GHS05'],
    h: ['H290 Può essere corrosivo per i metalli', 'H314 Provoca gravi ustioni cutanee e gravi lesioni oculari'],
    dpi: ['Visiera e occhiali', 'Guanti resistenti agli acidi', 'Grembiule antiacido'],
    sez: {
      4: 'Occhi: sciacquare immediatamente con molta acqua per almeno 15 minuti tenendo le palpebre aperte e chiamare subito il 112. Pelle: togliere gli indumenti contaminati, lavare con molta acqua, consultare un medico. Ingestione: sciacquare la bocca, NON provocare il vomito, chiamare il 112.',
      5: 'Non è combustibile. Usare mezzi adatti all\'incendio circostante. Non usare acqua direttamente sull\'acido: reazione violenta con forte sviluppo di calore. A contatto con metalli può liberare idrogeno.',
      6: 'Indossare i DPI, contenere lo sversamento, neutralizzare con prodotti specifici (es. carbonato di sodio) e assorbire con materiale inerte. Non usare segatura.',
      7: 'Conservare in recipienti resistenti agli acidi, ben chiusi, in vasca di contenimento, separato da basi, metalli e sostanze organiche. Per diluire versare sempre l\'acido nell\'acqua, mai il contrario.',
      8: 'Visiera e occhiali a mascherina, guanti resistenti agli acidi (es. butile o neoprene spesso), grembiule e indumenti antiacido.',
      10: 'Reagisce violentemente con acqua, basi forti, metalli, ipoclorito e sostanze organiche.',
      13: 'Smaltire come rifiuto pericoloso tramite ditta autorizzata, eventualmente dopo neutralizzazione controllata.',
    },
  },
  {
    id: 'acido-cloridrico', nome: 'Acido cloridrico 37%', en: 'Hydrochloric acid 37%', cas: '7647-01-0', ghs: ['GHS05', 'GHS07'],
    h: ['H290 Può essere corrosivo per i metalli', 'H314 Provoca gravi ustioni cutanee e gravi lesioni oculari', 'H335 Può irritare le vie respiratorie'],
    dpi: ['Occhiali a mascherina', 'Guanti in nitrile o neoprene', 'Cappa aspirante'],
    sez: {
      4: 'Occhi: sciacquare con molta acqua per almeno 15 minuti e chiamare il 112. Pelle: lavare con molta acqua. Inalazione dei vapori: portare all\'aria aperta, consultare un medico.',
      5: 'Non combustibile. In caso di incendio si liberano vapori di acido cloridrico. Raffreddare i contenitori con acqua nebulizzata.',
      6: 'Ventilare, indossare i DPI, neutralizzare con carbonato o bicarbonato di sodio, assorbire con materiale inerte.',
      7: 'Recipienti ben chiusi, in luogo ventilato e in vasca di contenimento, lontano da basi, metalli e ipoclorito.',
      8: 'Occhiali a mascherina o visiera, guanti in nitrile o neoprene, lavorare sotto cappa: i vapori sono irritanti.',
      10: 'Incompatibile con basi forti, metalli (libera idrogeno), ipoclorito di sodio (libera cloro) e ossidanti.',
      13: 'Smaltire come rifiuto pericoloso tramite ditta autorizzata.',
    },
  },
  {
    id: 'idrossido-sodio', nome: 'Idrossido di sodio (soda caustica)', en: 'Sodium hydroxide', cas: '1310-73-2', ghs: ['GHS05'],
    h: ['H290 Può essere corrosivo per i metalli', 'H314 Provoca gravi ustioni cutanee e gravi lesioni oculari'],
    dpi: ['Occhiali a mascherina', 'Guanti in nitrile', 'Camice'],
    sez: {
      4: 'Occhi: sciacquare immediatamente con molta acqua per almeno 15 minuti e chiamare il 112: le basi danneggiano l\'occhio in profondità. Pelle: lavare a lungo con acqua. Ingestione: sciacquare la bocca, non provocare il vomito.',
      5: 'Non combustibile. A contatto con alcuni metalli (alluminio, zinco) libera idrogeno infiammabile.',
      6: 'Indossare i DPI, raccogliere il solido senza sollevare polvere, per le soluzioni neutralizzare e assorbire con materiale inerte.',
      7: 'Recipienti ben chiusi e asciutti: assorbe umidità e CO2 dall\'aria. Lontano da acidi e metalli leggeri.',
      8: 'Occhiali a mascherina, guanti in nitrile, camice. Sciogliendolo in acqua si sviluppa molto calore.',
      10: 'Reagisce violentemente con acidi; attacca alluminio, zinco e stagno liberando idrogeno.',
      13: 'Smaltire come rifiuto pericoloso, eventualmente dopo neutralizzazione controllata.',
    },
  },
  {
    id: 'ipoclorito', nome: 'Ipoclorito di sodio (soluzione)', en: 'Sodium hypochlorite solution', cas: '7681-52-9', ghs: ['GHS05', 'GHS09'],
    h: ['H314 Provoca gravi ustioni cutanee e gravi lesioni oculari', 'H400 Molto tossico per gli organismi acquatici', 'EUH031 A contatto con acidi libera gas tossico'],
    dpi: ['Occhiali a mascherina', 'Guanti in nitrile', 'Locale ventilato'],
    sez: {
      4: 'Occhi: sciacquare con acqua per almeno 15 minuti, togliere le lenti a contatto, consultare un medico. Pelle: lavare con molta acqua. Inalazione di cloro: aria fresca, consultare un medico.',
      5: 'Non combustibile. Riscaldandosi può liberare cloro. Raffreddare i contenitori con acqua nebulizzata.',
      6: 'Ventilare, indossare i DPI, contenere con materiale inerte non combustibile, evitare che finisca nelle acque.',
      7: 'Conservare al fresco, al buio, in recipienti chiusi con sfiato, separato da acidi e ammoniaca.',
      8: 'Occhiali a mascherina, guanti in nitrile, lavorare in locale ventilato.',
      10: 'MAI con acidi (libera cloro gassoso, EUH031) né con ammoniaca (forma clorammine tossiche). Incompatibile con metalli e sostanze organiche.',
      13: 'Non disperdere nell\'ambiente: molto tossico per gli organismi acquatici. Smaltire come rifiuto pericoloso.',
    },
  },
  {
    id: 'perossido-idrogeno', nome: 'Perossido di idrogeno 30% (acqua ossigenata)', en: 'Hydrogen peroxide 30%', cas: '7722-84-1', ghs: ['GHS05', 'GHS07'],
    h: ['H302 Nocivo se ingerito', 'H318 Provoca gravi lesioni oculari'],
    dpi: ['Occhiali a mascherina', 'Guanti in nitrile', 'Lontano da combustibili'],
    sez: {
      4: 'Occhi: sciacquare con molta acqua per almeno 15 minuti e chiamare il 112. Ingestione: sciacquare la bocca, non provocare il vomito, consultare un medico.',
      5: 'Non combustibile ma ossidante: favorisce la combustione di altri materiali. Usare acqua in abbondanza.',
      6: 'Diluire con molta acqua, contenere con materiale inerte non combustibile. Non usare segatura o carta.',
      7: 'Contenitori con tappo a sfiato, al fresco e al buio, lontano da sostanze combustibili, metalli e solventi.',
      8: 'Occhiali a mascherina, guanti in nitrile, camice.',
      10: 'Incompatibile con sostanze organiche e solventi (es. acetone), metalli e loro sali, basi: decomposizione con sviluppo di ossigeno e calore.',
      13: 'Diluire e smaltire secondo le norme locali o come rifiuto pericoloso.',
    },
  },
  {
    id: 'ammoniaca', nome: 'Ammoniaca soluzione 25%', en: 'Ammonia solution 25%', cas: '1336-21-6', ghs: ['GHS05', 'GHS07', 'GHS09'],
    h: ['H314 Provoca gravi ustioni cutanee e gravi lesioni oculari', 'H335 Può irritare le vie respiratorie', 'H400 Molto tossico per gli organismi acquatici'],
    dpi: ['Occhiali a mascherina', 'Guanti in nitrile', 'Cappa aspirante'],
    sez: {
      4: 'Occhi: sciacquare con molta acqua per almeno 15 minuti, chiamare il 112. Inalazione: portare all\'aria aperta, tenere a riposo. Pelle: lavare con molta acqua.',
      5: 'La soluzione non è infiammabile, ma l\'ammoniaca gassosa che si libera scaldando può formare miscele infiammabili.',
      6: 'Ventilare, indossare i DPI e la protezione respiratoria, contenere e diluire, evitare che finisca nelle acque.',
      7: 'Recipienti ben chiusi, al fresco e ventilato, lontano da acidi e ipoclorito.',
      8: 'Occhiali a mascherina, guanti in nitrile, lavorare sotto cappa; in caso di vapori usare un respiratore con filtro K.',
      10: 'MAI con ipoclorito (forma clorammine tossiche). Reagisce violentemente con acidi e ossidanti.',
      13: 'Smaltire come rifiuto pericoloso. Molto tossico per gli organismi acquatici.',
    },
  },
  {
    id: 'toluene', nome: 'Toluene', en: 'Toluene', cas: '108-88-3', ghs: ['GHS02', 'GHS07', 'GHS08'],
    h: ['H225 Liquido e vapori facilmente infiammabili', 'H304 Può essere letale in caso di ingestione e di penetrazione nelle vie respiratorie', 'H315 Provoca irritazione cutanea', 'H336 Può provocare sonnolenza o vertigini', 'H361d Sospettato di nuocere al feto', 'H373 Può provocare danni agli organi in caso di esposizione prolungata'],
    dpi: ['Occhiali', 'Guanti in Viton o PVA', 'Cappa aspirante'],
    sez: {
      4: 'Ingestione: NON provocare il vomito (rischio di aspirazione nei polmoni), chiamare subito il 112. Inalazione: aria fresca. Pelle: lavare con acqua e sapone.',
      5: 'Schiuma, CO2, polvere. I vapori sono più pesanti dell\'aria e possono raggiungere fonti di accensione lontane.',
      6: 'Eliminare le fonti di accensione, ventilare, assorbire con materiale inerte, impedire che entri nelle fognature.',
      7: 'Recipienti ben chiusi, armadio per infiammabili, luogo fresco e ventilato, misure contro le scariche elettrostatiche.',
      8: 'Lavorare sotto cappa. Guanti in Viton o PVA (il nitrile resiste poco), occhiali. Le donne in gravidanza devono evitare l\'esposizione.',
      10: 'Incompatibile con ossidanti forti (acido nitrico, perossidi). Evitare calore e scintille.',
      13: 'Smaltire come rifiuto pericoloso tramite ditta autorizzata.',
    },
  },
];

export const SEZIONI = {
  4: { it: 'Primo soccorso', en: 'First aid' },
  5: { it: 'Antincendio', en: 'Fire-fighting' },
  6: { it: 'Rilascio accidentale', en: 'Accidental release' },
  7: { it: 'Manipolazione e stoccaggio', en: 'Handling and storage' },
  8: { it: 'Protezione individuale', en: 'Personal protection' },
  10: { it: 'Stabilità e reattività', en: 'Stability and reactivity' },
  13: { it: 'Smaltimento', en: 'Disposal' },
};

export const byId = (id) => SOSTANZE.find((s) => s.id === id);

// Testo della scheda come contesto per l'AI
export function sdsContext(s) {
  return [
    `Sostanza: ${s.nome} (CAS ${s.cas}). Pittogrammi: ${s.ghs.join(', ')}.`,
    `Sezione 2 (identificazione dei pericoli): ${s.h.join('; ')}.`,
    ...Object.entries(s.sez).map(([n, t]) => `Sezione ${n} (${SEZIONI[n].it}): ${t}`),
  ].join('\n');
}

// Risposta offline: sceglie la sezione con parole chiave
const KEYWORDS = {
  4: ['occhi', 'occhio', 'pelle', 'mano', 'mani', 'ingerito', 'bevuto', 'respirato', 'soccorso', 'eyes', 'skin', 'hand', 'swallow', 'first aid', 'inhal'],
  5: ['fuoco', 'incendio', 'estintore', 'brucia', 'fiamme', 'fire', 'extinguish', 'burn'],
  6: ['caduto', 'versato', 'sversamento', 'pulisco', 'pulire', 'rovesciato', 'spill', 'clean', 'leak'],
  7: ['stoccare', 'conservare', 'mettere', 'vicino', 'scaffale', 'armadio', 'store', 'storage', 'next to', 'near'],
  8: ['dpi', 'guanti', 'occhiali', 'protezione', 'indossare', 'mascherina', 'ppe', 'gloves', 'goggles', 'wear', 'protect'],
  10: ['mescolare', 'insieme', 'reagisce', 'incompatibil', 'mix', 'react', 'together', 'incompatib'],
  13: ['smaltire', 'smaltisco', 'buttare', 'rifiuto', 'scarico', 'dispose', 'waste', 'drain'],
};
export function offlineAnswer(s, question) {
  const q = question.toLowerCase();
  let best = 8, score = 0;
  for (const [n, words] of Object.entries(KEYWORDS)) {
    const sc = words.filter((w) => q.includes(w)).length;
    if (sc > score) { score = sc; best = Number(n); }
  }
  const extra = best === 7 ? [10] : [];
  return { answer: [s.sez[best], ...extra.map((n) => s.sez[n])].join(' '), sections: [best, ...extra] };
}
