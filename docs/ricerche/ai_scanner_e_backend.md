# Report SafeZone: demo AI reale su Cloudflare Pages + Functions

Ricerca del 30/11/2026. Ho verificato in tempo reale le versioni npm e PyPI e il catalogo dei modelli OpenRouter (dall'API). Le classificazioni GHS dove scrivo "da verificare" vengono dalle mie conoscenze, perché l'API PubChem rispondeva "ServerBusy" al proxy. Fa eccezione l'ipoclorito, verificato.

---

## 1. Object detection nel browser

**Pacchetti npm (letti da registry.npmjs.org/<pkg>/latest):**

| Pacchetto | Versione | Licenza | Note |
|---|---|---|---|
| `onnxruntime-web` | 1.31.1 | MIT | Backend WebGPU (`import 'onnxruntime-web/webgpu'`) con fallback WASM. Carica qualsiasi YOLO o DETR esportato in ONNX. |
| `@mediapipe/tasks-vision` | 1.2.3 | Apache-2.0 | `ObjectDetector` con EfficientDet-Lite0/2 e SSD MobileNetV2 in formato LiteRT (.tflite). È l'opzione più semplice da integrare. |
| `@huggingface/transformers` (transformers.js) | 4.3.2 | Apache-2.0 | `pipeline('object-detection', ...)` per RT-DETR, DETR e YOLOS in ONNX su WebGPU/WASM. Comodo, ma i modelli sono più pesanti. |
| `@tensorflow/tfjs` | 4.22.0 | Apache-2.0 | Versione ferma da tempo, è di fatto in manutenzione. Lo sconsiglio per un progetto nuovo. |
| `tesseract.js` | 7.0.0 | Apache-2.0 | OCR, vedi §5. |
| `wrangler` | 4.169.1 | MIT/Apache | Deploy su Pages. |

**Quale scegliere:** consiglio **onnxruntime-web + YOLO "nano" a 320–416 px**. La pipeline è collaudata e ci sono molti esempi (ad es. https://pranta-barua007.github.io/yolo11-onnx/guide).
- **Android Chrome:** WebGPU funziona bene.
- **iOS:** WebGPU c'è da iOS 26 (https://web.dev/blog/webgpu-supported-major-browsers), ma conviene trattarlo come miglioramento opzionale e tenere il fallback WASM.
- **Prestazioni:** su un iPhone recente in WASM sono riportati circa 25 FPS per YOLOv8n a 192 px. Non ho trovato benchmark affidabili su YOLO11 in WebGPU, quindi va misurato sui dispositivi reali.
- **Accorgimenti:** analizzare 5–10 frame al secondo basta per la PPE. Usare `executionProviders: ['webgpu','wasm']` e un modello FP16 da 6–12 MB.

**MediaPipe** è la strada più facile se si riaddestra un modello proprio. Model Maker non compare più nella documentazione attuale, che parla solo di "custom models in LiteRT format + metadata" (https://developers.google.com/edge/mediapipe/solutions/vision/object_detector): bisogna passare da TFLite e Metadata Writer, quindi il training è più scomodo che con YOLO.

**Licenze:**
- Ultralytics YOLOv8/YOLO11 (`ultralytics` 8.4.223 su PyPI) è **AGPL-3.0**, e anche i pesi addestrati ereditano l'AGPL.
- Per un progetto scolastico non commerciale va bene, a patto di pubblicare il codice sorgente del sito (repo GitHub pubblico sotto AGPL) e di citare Ultralytics. Non serve la licenza Enterprise.
- Alternative permissive:
  - **RF-DETR** (`rfdetr` 1.12.1, Apache-2.0 per le taglie Nano/Small/Medium/Large; Atto/Femto/Pico/XL/2XL sono sotto PML 1.0, che non è permissiva). Repo: https://github.com/roboflow/rf-detr
  - **RT-DETR** (Apache-2.0, già pronto per transformers.js)
  - **YOLOX** (Apache-2.0)
  - **EfficientDet-Lite** di MediaPipe (Apache-2.0)

## 2. Modelli e dataset PPE pronti

**SH17** (https://github.com/ahmadmughees/SH17dataset):
- 17 classi: Person, Head, Face, Glasses, Face-mask-medical, Face-guard, Ear, Earmuffs, Hands, Gloves, Foot, Shoes, Safety-vest, Tools, Helmet, Medical-suit, Safety-suit.
- Copre tutti i nostri casi: Helmet, Glasses, Gloves, Safety-vest, e Medical-suit come approssimazione del camice.
- Dataset in **CC BY-NC-SA 4.0** (uso scolastico non commerciale ok, con attribuzione).
- Pesi **già addestrati** YOLOv8/9/10 n…x in formato **.pt**: `https://github.com/ahmadmughees/SH17dataset/releases/download/v1/yolo8n.pt`.
- Per l'ONNX basta `yolo export model=yolo8n.pt format=onnx imgsz=416 half=True` in Colab, cioè una riga e cinque minuti. Licenza risultante AGPL + NC-SA.

**Hugging Face:**

| Modello | Classi | Licenza | ONNX pronto? |
|---|---|---|---|
| `Nexus3/yolov8n-ppe-detection-6classes` (https://huggingface.co/Nexus3/yolov8n-ppe-detection-6classes) | Gloves, Vest, goggles, helmet, mask, safety_shoe | Dichiarata MIT, ma è un derivato Ultralytics, quindi in pratica AGPL | Export citato (output 1×10×8400, input 640); va verificato nella scheda "Files" |
| `ayushgupta7777/safetyvision-yolov8` (https://huggingface.co/ayushgupta7777/safetyvision-yolov8) | 13 classi, tra cui Gloves, Goggles, Hardhat, Mask, Safety Vest, Person e le versioni NO-Gloves, NO-Goggles, NO-Hardhat, NO-Safety Vest | AGPL-3.0 | Sì: `v2/best_640.onnx` (~42.7 MB, input 640) |
| `keremberke/yolov8m-protective-equipment-detection` | glove, goggles, helmet, mask, shoes + "no_" | — | mAP 0.27, troppo debole |

`safetyvision` è l'unico con **ONNX scaricabile e utilizzabile subito**, e le classi "NO-x" sono ideali per la demo ("manca: occhiali"). È però un modello medium da 43 MB, pesante su telefono. Conviene un nano: dai pesi SH17 `yolo8n.pt`, oppure riaddestrando YOLO11n o RF-DETR-Nano.

**Roboflow Universe:** progetti come https://universe.roboflow.com/ppe-detection-82plm/ppe-detection-with-gloves (la pagina mi ha restituito 403, licenza e classi da controllare a mano). I dataset si scaricano gratis in formato YOLO, mentre i pesi addestrati di solito no (servono i piani a pagamento o l'API ospitata). Nessun modello Roboflow è un ONNX scaricabile "chiavi in mano".

**Limite comune:** nessun dataset ha una classe "camice da laboratorio". Si può usare Medical-suit di SH17 oppure aggiungere 100–200 foto annotate scattate a scuola.

## 3. Pittogrammi GHS

Su Roboflow ci sono dataset piccoli e poco documentati:
- `fireljj/sds_picture`: https://universe.roboflow.com/fireljj/sds_picture
- `kstec-nehpy/msds_picture-owryg`: CC BY 4.0

Non ho trovato modelli pronti affidabili.

**Approccio consigliato:** un **LLM vision legge direttamente la foto dell'etichetta** e restituisce JSON del tipo `{nome, CAS, pittogrammi:[GHS02...], H:[...], confidenza}`.

Per rendere la demo "vera" senza training:
- I 9 pittogrammi sono simboli fissi, quindi l'output del modello si valida contro la lista chiusa GHS01–GHS09.
- Si incrociano con i dati di riferimento della sostanza riconosciuta.

Facoltativo, come spunto didattico: un classificatore YOLO11n-cls o EfficientDet addestrato su ritagli generati sinteticamente, cioè i 9 SVG ufficiali UNECE ruotati e incollati su sfondi.

## 4. LLM con visione gratuiti

**OpenRouter** (catalogo dall'API `/api/v1/models` in data odierna). Modelli `:free` che accettano immagini:
- `google/gemma-4-31b-it:free` e `google/gemma-4-26b-a4b-it:free` (262k di contesto)
- `nvidia/nemotron-3.5-super-vl:free`
- `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`
- `particle-ai/particle-1:free`
- il router `openrouter/free` (testo + immagini)

Limiti (https://openrouter.ai/docs/api/reference/limits): **20 richieste/minuto**; **50 al giorno** senza acquisti, **1000 al giorno** dopo aver acquistato almeno 10 crediti (10 USD una tantum). I provider gratuiti possono loggare i prompt.

**Cloudflare Workers AI:**
- **10.000 Neurons/giorno gratis**, reset alle 00:00 UTC; oltre si pagano $0.011 ogni 1000 Neurons con il piano Workers Paid da $5/mese (https://developers.cloudflare.com/workers-ai/platform/pricing/).
- Modelli con visione:
  - `@cf/meta/llama-4-scout-17b-16e-instruct` (consigliato)
  - `@cf/meta/llama-3.2-11b-vision-instruct`: richiede una prima chiamata con `{"prompt":"agree"}` per accettare la licenza Meta
  - `@cf/mistralai/mistral-small-3.1-24b-instruct`
- Embedding multilingue per la RAG: `@cf/baai/bge-m3`.
- Configurazione in Pages: in `wrangler.toml` si mette `[ai] binding = "AI"`; poi in `functions/api/ask.js` si chiama `const r = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", { messages, max_tokens: 400 })`. L'immagine si passa come content array con `image_url` data-URI in stile OpenAI. Lo schema esatto è in `sync-input.json` del modello e va verificato.
- **Stima dei costi:** una domanda RAG da circa 2000 token in input e 300 in output su Scout vale circa 70 Neurons, quindi il free tier copre circa 140 domande al giorno. Per 2000 visitori (circa 4000 chiamate) servono circa 300k Neurons, cioè circa **$3 sopra il piano da $5**.

**Gemini API:** c'è un free tier, ma Google non pubblica più i limiti per modello, che si vedono solo su https://aistudio.google.com/rate-limit. Fonti di terze parti indicano circa 500 richieste/giorno e 10 RPM per Flash-Lite, ma il dato non è verificato. Con il free tier i dati possono essere usati da Google, aspetto delicato con minori.

**Per la fiera con circa 2000 visitatori:**
- Usare Workers AI con il piano Paid da $5: niente chiavi esterne, binding nativo, latenza bassa, nessun limite di 20 RPM.
- Tenere OpenRouter (10 crediti → 1000 al giorno) come fallback.
- Precalcolare le risposte alle domande frequenti in KV.

## 5. OCR

Con `tesseract.js` 7.0.0: `createWorker('ita')` scarica `ita.traineddata` (qualche MB, poi resta in cache).
- Funziona bene sul testo stampato in piano.
- Su etichette curve, riflettenti o piccole fotografate dal telefono è mediocre e lento (1–3 s).

**Consiglio:** l'OCR lo fa l'LLM vision nella stessa chiamata dei pittogrammi. Tesseract va tenuto solo per la modalità offline, cercando "CAS", "UN" o il nome della sostanza con un fuzzy match sulla lista delle 10 sostanze.

## 6. Schede di sicurezza (SDS) e sostanze

**Fonti:**
- **Merck/Sigma-Aldrich**: SDS in italiano scaricabili gratis, URL del tipo `https://www.sigmaaldrich.com/IT/it/sds/sial/<codice>`.
- **Carlo Erba Reagents**: https://www.carloerbareagents.com, sezione SDS per prodotto.
- **ECHA C&L Inventory**: https://echa.europa.eu/information-on-chemicals/cl-inventory-database
- **PubChem PUG-View**: `https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/{CID}/JSON?heading=GHS+Classification`, che include sia la voce armonizzata UE sia il riepilogo delle notifiche ECHA.

Per la RAG conviene **riassumere** (non ripubblicare per intero) le sezioni 2, 4, 5, 6, 7, 8 e 13 di ogni SDS in chunk annotati con il numero di sezione. Va indicata la fonte con link al PDF originale e la nota "demo didattica, consultare la SDS del fornitore".

**Set consigliato** (classificazione CLP; tra parentesi le frasi aggiunte tipicamente nelle SDS commerciali):

| Sostanza | CID | Pittogrammi | Frasi H |
|---|---|---|---|
| Acetone | 180 | GHS02, GHS07 | H225, H319, H336 (EUH066) |
| Etanolo | 702 | GHS02 (GHS07 nelle SDS) | H225 (H319) |
| Isopropanolo | 3776 | GHS02, GHS07 | H225, H319, H336 |
| Acido solforico (>15%) | 1118 | GHS05 | H314 (H290) |
| Acido cloridrico 37% | 313 | GHS05, GHS07 | H290, H314, H335 |
| Idrossido di sodio | 14798 | GHS05 | H314 (H290) |
| Ipoclorito di sodio (sol.) | 23665760 | GHS05, GHS09 | H314, H318, H400, H410, EUH031 (**verificato** sulla voce armonizzata PubChem) |
| Perossido di idrogeno 30% | 784 | GHS05, GHS07 | H302, H318 (H412); oltre il 70% anche H271 |
| Ammoniaca 25% | 222 | GHS05, GHS07, GHS09 | H314, H335, H400 (H411) |
| Toluene | 1140 | GHS02, GHS07, GHS08 | H225, H304, H315, H336, H361d, H373 (H412) |

Le classificazioni diverse dall'ipoclorito vengono dalle mie conoscenze e sono da verificare: l'API PubChem era bloccata dal rate limit durante la ricerca. Per la demo la scelta più sicura è copiare pittogrammi e frasi H direttamente dalla sezione 2 della SDS Merck in italiano di ogni prodotto.

## 7. Architettura proposta

**Nel browser (statico, Pages):**
- Rilevamento PPE: onnxruntime-web con YOLO nano ONNX servito da `/models/`, header `Cache-Control: immutable`. Nessuna immagine lascia il dispositivo.
- Pre-elaborazione della foto dell'etichetta: ridimensionamento a lato massimo 1024 px e JPEG al 70% prima dell'invio.
- Turnstile widget.
- Modalità offline/demo, vedi sotto.

**Pages Functions (`/functions/api/*`):**
- `POST /api/scan`: verifica il token Turnstile con siteverify, poi una chiamata vision LLM con un prompt che chiede JSON e una whitelist delle 10 sostanze. Restituisce `{sostanza_id, pittogrammi, H, confidenza}`.
- `POST /api/ask`: `{sostanza_id, domanda}` → recupero dei chunk della sola SDS di quella sostanza → LLM con system prompt "rispondi SOLO dai brani forniti, cita 'Sezione N'; se manca, di' che non è presente nella SDS".
  - Con 10 sostanze per circa 30 chunk l'una, basta un JSON statico con gli embedding precalcolati (`@cf/baai/bge-m3`) e la cosine similarity nella Function. Vectorize non è necessario.
- **Segreti:** `wrangler pages secret put OPENROUTER_API_KEY` e `TURNSTILE_SECRET`, letti come `env.X`. Mai nel bundle client. Workers AI usa il binding, senza chiavi.
- **Rate limiting:**
  - Turnstile obbligatorio su ogni chiamata.
  - Contatore per hash(IP + giorno) in KV o, meglio, D1 (KV è eventualmente consistente): ad esempio massimo 10 scansioni e 20 domande per visitatore.
  - Un tetto globale giornaliero, oltre il quale si passa alla modalità demo.
  - `max_tokens` al massimo 400.
- **Privacy:** le immagini vengono elaborate solo in memoria e mai salvate (niente R2, niente log del body). Nei log solo contatori anonimi. Webcam PPE sempre locale. Va dichiarato a schermo ("nessuna immagine viene conservata"). OpenRouter `:free` e Gemini free possono usare i dati, un motivo in più per preferire Workers AI.
- **Fallback:** se l'API non risponde o la quota è esaurita:
  1. Tesseract `ita` più fuzzy match sul nome o CAS.
  2. Selettore manuale con le 10 sostanze.
  3. Risposte precompilate per circa 5 domande frequenti a sostanza, salvate in un JSON statico.
  4. Un service worker che mette in cache app, modello ONNX e dati, così la demo funziona anche se il Wi-Fi della fiera cade.

**Disclaimer da mostrare:** "Strumento didattico, non sostituisce SDS, RSPP o docente." I rilevamenti PPE vanno presentati come indicativi.

**Fonti principali:**
- https://registry.npmjs.org
- https://openrouter.ai/api/v1/models
- https://openrouter.ai/docs/api/reference/limits
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/workers-ai/models/
- https://github.com/ahmadmughees/SH17dataset
- https://huggingface.co/ayushgupta7777/safetyvision-yolov8
- https://huggingface.co/Nexus3/yolov8n-ppe-detection-6classes
- https://github.com/roboflow/rf-detr
- https://developers.google.com/edge/mediapipe/solutions/vision/object_detector
- https://github.com/naptha/tesseract.js
- https://aistudio.google.com/docs/rate-limits
- https://universe.roboflow.com/fireljj/sds_picture
