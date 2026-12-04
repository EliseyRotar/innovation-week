# PIANO DI LAVORO · SafeZone · Innovation Week 2026/27 con BASF

> Memoria del progetto: tutto ciò che è stato deciso e fatto e quello che resta da fare.
> Aggiornare questo file a ogni passo importante. Ultimo aggiornamento: 2/12/2026.

## 0. REGOLA DELL'UTENTE
**Mai eliminare o modificare token, credenziali o risorse sull'account dell'utente (Cloudflare, GitHub, ecc.) senza chiedere prima.**
Questo vale anche per le cose create da Claude.

Token di deploy attuale (il valore NON va scritto qui):
- nome: "safezone-deploy (sito SafeZone, NON eliminare)", id `38f4f9818f60b2b68d15778082df2955`, permesso solo Pages Write;
- va inserito dall'utente nel modulo protetto / Network secrets per l'host `api.cloudflare.com`;
- c'è anche il token dell'utente `eli6movies-pages-deploy`: non toccarlo.

## 1. Contesto
- **Scuola:** ITI G. Marconi, Dalmine (BG). Sito: itisdalmine.edu.it. Motto: #thinkdifferentschool, #ideasforfuture.
- **Evento:** Innovation Week 26/27. Fase 1: circa 3 settimane da oggi, fino ai primi di dicembre. Poi c'è la revisione di aprile con i tutor e il **Marconi's Day**, a fine maggio o inizio giugno (ultime edizioni: 31/05/2025 e 30/05/2026). È una fiera con gli stand nelle aule, oltre 2.000 visitatori e una giuria di prof, BASF e aziende.
- **Consegne** (slide 24 del template):
  - presentazione breve con le 6 domande, più logo, mission e vision
  - video di massimo 3 minuti
  - scheda tecnica
  - Business Model Canvas
  - file in PDF nella sottocartella "COMPETIZIONI MARCONI'S DAY"
  - **prodotto funzionante o modello** per la giuria
  - la scadenza sul template è 10.05.2026: probabilmente è rimasta dall'anno scorso, **da verificare**
- **Prof d'inglese:** vuole il PowerPoint identico in inglese e una presentazione orale "non nel dettaglio". FATTO.

## 2. Team
| Nome | Classe | Ruolo (confermato il 4/12/2026) |
|---|---|---|
| Elisey Rotar | 5BI | **Project manager, AI e sviluppo**: modello AI, programma del varco, Raspberry Pi, coordinamento. **Vincitore dell'Hackathon BASF "MarketStrategist" del 26/11/2026**: premio di 40 ore di PCTO a BASF Zingonia. Progetto: PIRadar, github.com/EliseyRotar/piradar-basf-hackathon |
| Andrea Valente | 5BI | **Web e front-end designer**: sito, schermata del varco, pannello RSPP, grafica |
| Manuel Greco | 5BI | **Ricerca, mercato e business**: dati, interviste, costi, normative; risponde alle domande sul business |
| Aimen Tafihi | 4BI | **Social media manager**: social, foto, video spot |
| Cristian Babaianu | 3BI | **Hardware e IoT**: montaggio della colonna, Arduino, LED, stampa 3D, test |

Hardware disponibile: un Raspberry Pi 4, due Raspberry Pi 2 e uno o due kit Arduino. A scuola: stampante 3D, webcam e un budget possibile.
Nome del gruppo: **SafeZone** (dal 4/12/2026 non usiamo più "Team Catalyst"). Progetto: **SafeZone · AI per la sicurezza chimica**.


## 2b. Foglio ufficiale dell'Innovation Week e scadenze (aggiornato al 2/12/2026)
Foglio: `IW_2026-27_link_registrazioni_attivita'_Gruppi.xlsx` (SharePoint innovationweek), scheda INFORMATICA, riga **INFO_3**.
- Cluster **5Ai**, azienda **BASF**, nome del gruppo "SafeZone", capogruppo Elisey Rotar. C'è il link alla cartella OneDrive.
- Membri: Valente Andrea (5BI), Tafihi Aimen (4BI), Rotar Elisey (5BI), Greco Manuel (5BI), Babaianu Cristian (3BI). Francesco Daminelli NON fa parte del gruppo.

| Consegna | Scadenza |
|---|---|
| 1ª | **10/12/2026**. È probabilmente il template "MATERIALI START" compilato, cioè le nostre presentazioni in `consegne/`. |
| 2ª | Marconi's Lab (data da sapere) |
| 3ª | 24/03/2027 |
| 4ª | 07/04/2027 |
| 5ª | Marconi's Day |

Ultima colonna del foglio, partecipazione a progetti JA o concorsi: da scrivere "SI – Impresa in Azione (Junior Achievement Italia)".

**Altri gruppi con BASF** (sono concorrenti da cui distinguersi):
- INFO_8 e INFO_26, nello stesso cluster 5Ai;
- CHI_M_1 … CHI_M_5, di Chimica.

## 2c. Junior Achievement · Dream Coach (2/12/2026)
- Riassunto e decisioni: `dati utili al progetto/04_dream_coach_JA_2026-12-02.md`. La trascrizione completa è solo su OneDrive.
- Mercato, costi, prezzo e normative: `dati utili al progetto/05_mercato_costi_normative.md`.
- Domande per il tutor BASF: `dati utili al progetto/06_domande_tutor_BASF.md`.
- **Nuove funzioni decise:**
  - badge + aree abilitate (dipendente, visitatore, fornitore);
  - segnalazione volontaria dei quasi incidenti dal touch screen;
  - scanner come "Emergenza prodotto", collegato ai DPI richiesti;
  - solo rete interna, con ruoli e permessi.
- **Mercato:** prima la chimica (3.700 siti), poi laboratori, farmaceutica, cantieri e logistica. Pareggio stimato a circa 57 varchi.

## 2d. Stato al 2/12/2026 (sera)
- **Presentazione IT/EN rigenerata** con `tools/compila_template.py` e `tools/traduci_en.py`:
  - nuova slide 23 "Il nostro mercato" (TAM/SAM/SOM, 57 varchi, prezzi, cantieri anno 2);
  - slide 18 (idea) e 22 (Business Model Canvas) aggiornate.
  - PDF in `consegne/`. Sono troppo grandi per il connettore (limite circa 3 MB): Elisey li carica a mano nella cartella OneDrive "1 - Presentazione".
- **Pitch e speech** aggiornati con prezzi (1.490 € + 59 €/mese), pareggio e cantieri. Già caricati su OneDrive.
- **Varco v2:** `hardware/varco-pi/`
  - software con badge, aree (incluso Cantiere), quasi incidenti, emergenza prodotto, pannello RSPP/portineria, Arduino;
  - testato con 7 scenari simulati, permessi e screenshot;
  - **da provare** su Raspberry e telecamera veri; sketch Arduino non compilato (permesso negato in sessione).
- **Hardware:** colonna 3D (`hardware/colonna/`, STL), `GUIDA_MONTAGGIO.md`, `PROTOCOLLO_TEST.md` con la liberatoria.
- **Sito:** pubblicato il 2/12 con la colonna vera (deployment 18678a90). Pagine e API `/api/ask` verificate.
- **Sketch Arduino:** compila per il Nano (arduino-cli 1.6, FastLED 3.10): 39% della flash, 52% della RAM.
- **Permessi (2/12):** Elisey ha autorizzato tutto: download, push, token Cloudflare (temporanei e permanenti), Microsoft 365. Resta valido il divieto di eliminare token o credenziali.
- **Excel Innovation Week:** colonna JA da compilare a mano: "SI – Impresa in Azione (Junior Achievement Italia)". Il connettore non scrive nelle celle senza sovrascrivere tutto il file.

### Come ripubblicare il sito (dal 2/12/2026)
- Token **permanente** `safezone-pages-permanente (sito SafeZone, NON eliminare)`:
  - id `3ca993bc7f7c000f61254eace7980c84`, solo Pages Write;
  - salvato come segreto `CF_TOKEN` nel Worker `safezone-relay`.
  - **Il valore non è scritto da nessuna parte e non serve conoscerlo.**
- Il segreto `RELAY_KEY` del ponte non è salvato qui. Prima di ogni deploy se ne genera uno nuovo via MCP Cloudflare (PUT `/workers/scripts/safezone-relay/secrets`), poi:
  1. `cd sito && npx vite build`;
  2. `npx wrangler pages functions build --outfile <scratch>/_worker.js`;
  3. `RELAY_URL=https://safezone-relay.teamcatalyst.workers.dev RELAY_KEY=<nuova> WORKER_BUNDLE=<scratch>/_worker.js node scripts/deploy-relay.mjs`.

## 2e. 4/12/2026: nome e ruoli definitivi
- Nome: **solo SafeZone**, niente più "Team Catalyst". Aggiornati presentazioni IT/EN, pitch, speech, sito (deploy e87cf649), documenti e OneDrive.
- **Presentazioni rinominate:** `consegne/Innovationweek_26-27_SafeZone(.pptx|.pdf|_EN...)`.
- **Cartella OneDrive** rinominata "SafeZone (Innovation Week BASF)". Il link condiviso resta valido. Aggiornati 00_LEGGIMI, pitch, speech e 04.
- I due PDF vecchi sono nel cestino di OneDrive. I 4 file nuovi (6–8 MB) li carica Elisey in "1 - Presentazione".
- **Pitch:** Elisey apertura · Manuel problema + business · Andrea soluzione · Cristian costruzione · Aimen chiusura.
- **Messaggio in INFO_3** con nome e ruoli.

## 3. L'idea scelta: SafeZone
Un assistente AI per la sicurezza nei reparti chimici, fatto di tre parti:
1. **Varco DPI:** una webcam riconosce casco, occhiali e guanti (YOLO, dataset SH17 più foto nostre) e accende una luce rossa o verde.
2. **Scanner di etichette:** riconosce i pittogrammi CLP e legge il testo con l'OCR. Poi un LLM con RAG risponde usando **solo** la scheda di sicurezza e cita la sezione.
3. **Dashboard per il responsabile della sicurezza:** quasi-incidenti e statistiche.

Legame con BASF:
- il valore "Responsible: health and safety first";
- il sito di Zingonia (BG), a 10 km dalla scuola, che ha già fatto seminari sulla sicurezza al Marconi;
- l'hackathon vinto.

Critica onesta: esistono già varchi DPI commerciali (Intenseye, Protex AI). **La parte originale è lo scanner con la scheda di sicurezza**, quindi in pitch e demo va messo al centro.

## 4. Già fatto (tutto nel repository, ramo `claude/basf-innovation-week-uxzidy`)
- `dati utili al progetto/`: ricerche su BASF, Marconi's Day e idee, con le fonti.
- `consegne/`:
  - presentazione IT ed EN in pptx e pdf;
  - `Pitch_IT_SafeZone.md` (6 domande, mission e vision, copione di 3 minuti, scaletta del video);
  - `Speech_EN_SafeZone.md` (copione inglese per la prof).
- `tools/`: `compila_template.py` (rigenera la presentazione italiana) e `traduci_en.py` + `traduzioni_en.py` (versione inglese).
  - Regole di stile: font DM Sans, scala 1.45, testi brevi, anteprime renderizzate con i font veri tramite fontconfig.
- `brand/`: logo SafeZone (esagono, scudo e spunta) e logo BASF.
- `sito/index.html` **v1**: giudicato troppo semplice dall'utente, va rifatto.
  - online su https://safezone.teamcatalyst.workers.dev (Worker `safezone` sull'account Cloudflare, sottodominio `teamcatalyst`).
- `design/`: tavole del progetto su Claude Design. Artifact: https://claude.ai/artifact/CHoGEVF1WrDTAP5QTCU9C3

## 5. Sito v2: requisiti dell'utente
- Indirizzo **nome.pages.dev** (Cloudflare Pages), non workers.dev.
- Livello **perfetto e professionale**: verrà consegnato e valutato.
- **Tutto interattivo**, con modelli 3D molto più curati.
- **Scanner vero**, non un elenco di risposte da cliccare: fotocamera e AI.
- Valutare se serve un backend.
- Palette corretta e leggibile, ottimizzato per ogni dispositivo.
- Usare Claude Design, agenti di ricerca e qualsiasi risorsa utile.

## 6. Decisioni prese dall'utente il 30/11/2026
- **AI vera completa:**
  - varco DPI con la webcam, eseguito nel browser;
  - scanner: foto dell'etichetta → una AI con visione legge pittogrammi e testo → chat che risponde dalla scheda di sicurezza, citando la sezione;
  - backend su Cloudflare (Pages Functions).
- **3D:**
  1. reparto chimico 3D che si esplora scorrendo la pagina, con punti cliccabili;
  2. varco SafeZone 3D smontabile in vista esplosa (Raspberry Pi, camera, semaforo, case stampato in 3D), ruotabile.
- **Dominio:** `safezone.pages.dev`. Se è preso, `safezone-ai.pages.dev`.
- **Deploy:** tutto via API Cloudflare (direct upload), fatto da Claude; l'utente non tocca niente.

- **Lingue:** italiano + inglese (interruttore IT/EN).
- **Struttura:** home 3D + pagine `/varco`, `/scanner`, `/dashboard`, `/progetto`.
- **Processo:** prima le schermate su Claude Design (desktop + telefono), con i **render della scena 3D vera**; poi l'approvazione dell'utente; poi lo sviluppo.

## 6b. Decisioni tecniche aperte
- Stack del sito.
- Quali modelli 3D.
- Profondità della demo AI.
- Nome del dominio pages.dev.
- Come fare il deploy (GitHub collegato a Pages oppure upload diretto).
- Chiave OpenRouter: deve crearla l'utente e salvarla come segreto su Cloudflare, **mai in chat**.

## 6c. Sito v2: stato
- Piano tecnico completo in `docs/PIANO_SITO.md`. Ricerche in `docs/ricerche/` (3D, AI e backend, deploy).
- Progetto Pages creato: **safezone-ai** → https://safezone-ai.pages.dev (`safezone.pages.dev` era già preso da qualcun altro).

## 6d. Schermate v2 su Claude Design (30/11): in attesa di approvazione
Artifact: https://claude.ai/artifact/CHoGEVF1WrDTAP5QTCU9C3. Copia locale in `design/`, render in `design/render/`.

Tavole:
- **Home** desktop e telefono: hero con la scena 3D vera; pannello "togli un DPI" interattivo (la scena passa dal varco verde a quello rosso); tour a tappe (fusti, scaffale) con hotspot; dati; varco esploso con i pezzi numerati; tre demo; BASF e hackathon; team; tempi.
- **Varco**: webcam con riquadri dei DPI, semaforo, checklist con le percentuali, scelta del reparto.
- **Scanner** desktop e telefono: foto dell'etichetta con pittogrammi riquadrati, scheda della sostanza, chat con citazioni delle sezioni (i suggerimenti aggiungono domanda e risposta).
- **Dashboard**: indicatori, mappa dall'alto con i quasi-incidenti, eventi, DPI mancanti per ora (dati simulati).

I render vengono da `sito/src/Preview.jsx` (`npx vite preview` più lo script Playwright con swiftshader).

## 6e. SITO v2 ONLINE: https://safezone-ai.pages.dev (30/11/2026)
- Pagine: home con tour 3D a scroll e pannello DPI interattivo, varco esploso, `/varco` (YOLOv8n SH17 nel browser + modalità operatore 3D), `/scanner` (Workers AI Llama 4 Scout: riconoscimento dell'etichetta + chat con citazione delle sezioni), `/dashboard` (dati simulati), `/progetto`. Italiano e inglese.
- Collaudato online: scanner sull'etichetta d'esempio → acetone 100%; chat → risposta corretta con la sezione 8. Nessun errore in console.
- Binding Workers AI `AI` impostato sul progetto Pages (production e preview).

**Come ripubblicare.** Dalla sessione cloud `wrangler pages deploy` non funziona: il proxy sovrascrive il JWT di upload con il token salvato.
Procedimento usato, autorizzato dall'utente:
1. Via MCP Cloudflare: creare un token temporaneo (Pages Write, scadenza 24h) e un Worker ponte `safezone-relay` (codice nella cronologia della chat) che fa da tramite per le chiamate upload-token, check-missing, upload, upsert e deployments.
2. `cd sito && npm run build && npx wrangler pages functions build --outfile <scratch>/_worker.js`.
3. `RELAY_URL=… RELAY_KEY=… WORKER_BUNDLE=… node scripts/deploy-relay.mjs`.
4. Eliminare il Worker ponte e il token temporaneo (l'utente ha autorizzato la rimozione delle cose che non servono più).

In alternativa: GitHub Actions (workflow non salvato) con il secret CLOUDFLARE_API_TOKEN inserito dall'utente.

Il vecchio Worker `safezone` (v1) e il ponte sono stati eliminati. Token rimasti: `eli6movies-pages-deploy` (dell'utente) e `safezone-deploy`.

## 7. Prossimi passi
1. Risposte dell'utente e risultati delle ricerche → piano tecnico del sito v2.
2. Progetto delle schermate su Claude Design (stesso artifact).
3. Sviluppo del sito v2, test su desktop e telefono, deploy su Pages.
4. Eliminare il Worker `safezone` su workers.dev quando Pages è online (chiedere conferma).
5. Prototipo reale: modello YOLO dei DPI e scanner su Raspberry Pi.
6. Quando arriva l'MCP di Microsoft 365: caricare tutti i file nella cartella del gruppo.
7. Da avere dall'utente: foto del team, nome del referente BASF, conferma dei ruoli.

## Microsoft 365 (1/12/2026)
- Cartella condivisa nel OneDrive di Elisey: "SafeZone (Innovation Week BASF)" (rinominata il 4/12, prima "SafeZone - Team Catalyst") con le sottocartelle 1 Presentazione, 2 Pitch e Speech, 3 Ricerche e info, 4 Loghi, più 00_LEGGIMI.md.
- Il connettore carica solo file fino a 1 MB e non imposta la condivisione. PPTX e PDF originali li carica Elisey; la condivisione con Aimen, Cristian, Andrea e Manuel la fa Elisey.
- Chat Teams del gruppo: "INFO_3". Francesco Daminelli è nella chat ma NON fa parte del progetto: non includerlo.
