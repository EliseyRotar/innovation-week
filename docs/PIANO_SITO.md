# Piano tecnico · Sito SafeZone v2 (https://safezone-ai.pages.dev)

Basato sulle ricerche in `docs/ricerche/` e sulle decisioni dell'utente del 30/11/2026.

## Obiettivo
Un sito da consegnare e da usare allo stand del Marconi's Day:
- **esperienza 3D interattiva** di livello professionale;
- **demo AI che funzionano davvero**: webcam DPI e scanner di etichette con chat sulla scheda di sicurezza;
- veloce su telefono, accessibile, in italiano e inglese.

## Stack (versioni verificate su npm il 30/11/2026)
- **Vite 8.4** + **React 19.3**
- **@react-three/fiber 9.8**, **drei 10.7**, **postprocessing 3.2**, **three 0.187**
- **GSAP 3.15** con ScrollTrigger e SplitText; **Lenis 1.3** per lo scroll morbido
- **onnxruntime-web 1.31** (WebGPU con fallback WASM) per il riconoscimento DPI nel browser
- Backend: **Cloudflare Pages Functions** (`/api/*`) con **Workers AI**:
  - visione: `@cf/meta/llama-4-scout-17b-16e-instruct`
  - embedding: `@cf/baai/bge-m3`
  - nessuna chiave esterna; fallback OpenRouter opzionale
- Anti-abuso: limite per visitatore e tetto giornaliero; Turnstile da aggiungere se serve
- Deploy: Direct Upload via API sul progetto `safezone-ai` (vedi `docs/ricerche/deploy_cloudflare_pages.md`)

## Pagine e sezioni
1. **Home**, una pagina lunga con scrollytelling:
   - **Ingresso:** caricamento con una striscia gialla e nera che si riempie, poi la camera entra nel reparto.
   - **Reparto chimico 3D:** la camera segue un percorso (CatmullRomCurve3) tra scaffali, fusti, cisternette e il varco.
     - Hotspot gialli pulsanti: un clic apre un pannello col rischio (pittogramma, frase H, cosa fa SafeZone).
     - Stato di "allarme": la scena vira al rosso quando si parla del problema.
   - **Il problema:** dati INAIL, ISPRA ed EU-OSHA mostrati come cartelli nella scena.
   - **Il varco smontabile:** il dispositivo SafeZone si apre in **vista esplosa** con lo scroll (case stampato in 3D, Raspberry Pi 4, camera, semaforo LED, staffa) e si ruota con mouse o dito; etichette sui pezzi.
   - **Le tre demo** (link alle pagine sotto), poi BASF e hackathon, team, tempi, chiusura.
2. **/varco**, demo dal vivo:
   - la webcam riconosce casco, occhiali, guanti e camice con YOLO nano in ONNX (pesi SH17);
   - riquadri sul video e semaforo che diventa verde o rosso;
   - tutto locale, nessuna immagine inviata.
3. **/scanner**, demo dal vivo:
   - foto o fotocamera dell'etichetta → `/api/scan`: l'AI con visione restituisce sostanza, pittogrammi GHS, frasi H e confidenza, scegliendo solo da una lista chiusa di 10 sostanze;
   - poi una chat `/api/ask`: RAG sui riassunti delle schede di sicurezza di quella sostanza, con risposte che citano la "Sezione N";
   - fallback: scelta manuale della sostanza e risposte pronte se l'API non risponde.
4. **/dashboard**: vista del responsabile della sicurezza con dati simulati (dichiarati come tali): passaggi al varco, DPI mancanti, quasi-incidenti, mappa del reparto.
5. **/progetto**: per la giuria, con problema, soluzione, Business Model Canvas, 6 domande, mission e vision, roadmap, crediti e licenze.

## Dati
- **10 sostanze:** acetone, etanolo, isopropanolo, acido solforico, acido cloridrico, idrossido di sodio, ipoclorito di sodio, perossido di idrogeno, ammoniaca, toluene.
  - Pittogrammi e frasi H vanno **verificati** sulla sezione 2 della scheda Merck in italiano.
  - Riassunti delle sezioni 2, 4, 5, 6, 7, 8 e 13 in `sito/data/sds/*.json`, con il link alla fonte.
- **Molecole** (eventuale espansione): file SDF scaricati da PubChem e serviti in statico.

## Asset 3D
- **Poly Haven (CC0):** scaffali, fusti, cisternette, flaconi, tubazioni, lampade, estintore, HDRI industriale.
- **Sketchfab (CC-BY, autori da citare):** casco, occhiali, guanti, Raspberry Pi, camera.
- Il varco SafeZone si **modella in codice** (geometrie three.js): così è identico al prototipo reale.
- Pipeline: `gltf-transform optimize` con meshopt e texture WebP a 1024 px.

## Qualità (criteri da rispettare)
- Lighthouse mobile ≥ 85 per le prestazioni e ≥ 95 per l'accessibilità.
- 3D con DPR adattivo, PerformanceMonitor e Canvas in lazy loading. Fallback statico se non c'è WebGL e se è attiva la riduzione del movimento.
- Tutti i testi nel DOM, navigabile da tastiera, contrasti AA.
- Italiano e inglese.

## Licenze
- I pesi YOLO derivati da Ultralytics sono AGPL-3.0, il dataset SH17 è CC BY-NC-SA: va bene per un progetto scolastico, a patto che il repository resti pubblico e che ci sia una pagina crediti.
- Asset CC-BY citati nella pagina crediti.

## Fasi
1. Progetto delle schermate chiave su Claude Design (home, varco, scanner) → approvazione dell'utente.
2. Struttura Vite e React, scena del reparto, scroll e hotspot.
3. Varco smontabile in vista esplosa.
4. Demo /varco (modello ONNX).
5. Backend, /scanner e chat.
6. /dashboard e /progetto; italiano e inglese.
7. Test su desktop, telefono e senza WebGL; Lighthouse; deploy su safezone-ai.pages.dev; eliminazione del Worker v1.

## Costi
- Hosting: gratuito.
- Workers AI: 10.000 neuron/giorno gratis, circa 140 domande al giorno.
  - Per la fiera, con circa 2.000 visitatori, conviene il piano Workers Paid da 5 $/mese solo per il mese di maggio, più circa 3 $ di consumo.
  - Da decidere più avanti.
