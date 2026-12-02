# SafeZone · Mercato, costi reali, prezzo e normative (v1 · 2/12/2026)

Risponde alle domande del Dream Coach di Junior Achievement: "quante ne vendi?", "perché lo vendi a quel prezzo?", "si può fare per legge?", "perché da voi e non da altri?".
Le stime sono segnate come tali. Da rivedere con il tutor BASF.

## 1. Quanti clienti ci sono (mercato)
| Segmento | Dimensione | Fonte | Quando |
|---|---|---|---|
| **Industria chimica (punto di partenza)** | oltre **2.800 imprese**, **3.700 siti**, circa 113.000–117.000 addetti | Federchimica, via [meteoweb](https://www.meteoweb.eu/2025/11/la-chimica-in-italia-e-unindustria-chiave-cosa-e-emerso-dal-rapporto-federchimica/1001865274/) / [Assolombarda](https://assolombarda.it/centro-studi/perche-la-chimica) | anno 1 |
| Stabilimenti a rischio di incidente rilevante (Seveso) | **933** | ISPRA | anno 1, i più motivati |
| Laboratori di analisi, farmaceutica, scuole tecniche e università | migliaia di laboratori | da stimare | anno 2 |
| **Cantieri edili / imprese di costruzioni** | circa **530.000 imprese** (11,8% delle imprese attive) | stima nostra su dati [ISTAT](https://www.istat.it/comunicato-stampa/conti-economici-delle-imprese-e-dei-gruppi-di-impresa-anno-2023/) | anno 2–3, con la versione da cantiere |
| Logistica (camionisti e fornitori che entrano negli stabilimenti) | accessi in tutti i siti industriali | da stimare | modulo "visitatori/fornitori" |

**Come lo diciamo ai giudici:**
- Partiamo in Italia, dall'industria chimica: 3.700 siti, e quasi 1.000 sono Seveso.
- Se in media ogni sito ha 2 varchi, sono circa **7.400 varchi** solo nella chimica.
- Ci basta lo **0,8%** per andare in pareggio (vedi punto 4).
- Poi laboratori, farmaceutica e cantieri, che sono centinaia di migliaia.
- Niente estero finché non abbiamo assistenza e manuali in altre lingue: è il consiglio del Dream Coach.

## 2. Perché comprare da noi (i concorrenti)
| Concorrente | Cosa fa | Prezzo |
|---|---|---|
| **Protex AI** | Analisi video con AI sulle telecamere dello stabilimento, nel cloud o su un dispositivo locale | Dal listino AWS: **45.000 $ per sito** (12 mesi, con dispositivo e avvio) **+ 2.500 $ per telecamera** ([AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-673or3sh2ujpe)) |
| **Intenseye** | Analisi video con AI, abbonamento annuale per telecamera | Non pubblico ([pricing](https://www.intenseye.com/pricing/)) |
| Sistemi di controllo accessi con badge (tornelli) | Identificano la persona | Non controllano i DPI |
| Cartelli + preposto | Controllo umano | Costa ore di persona e non lascia dati |

**La nostra risposta** (il Dream Coach ha detto: o non esiste, o costa meno, o fa di più):
- **Costa molto meno.** Un sito con 3 varchi costa circa **6.600 € il primo anno** e circa 2.100 € gli anni successivi, contro decine di migliaia.
- **Fa di più, in un solo punto:**
  - badge e aree abilitate;
  - controllo DPI;
  - informazioni d'emergenza sul prodotto;
  - segnalazione dei quasi incidenti.
- **Funziona in locale:** non servono telecamere in tutto lo stabilimento né il cloud, e non registra video.

## 3. Costo di un varco ("SafeZone Wall", versione da muro venduta ai clienti)
| Voce | € |
|---|---|
| Raspberry Pi 5 4 GB + Active Cooler + microSD | 75 |
| Camera Module 3 Wide | 43 |
| Touch Display 2 da 7" | 65 |
| Lettore badge 125 kHz / 13,56 MHz | 20 |
| Guscio (stampa 3D ora, stampaggio dopo), LED, alimentatore, cavi | 55 |
| Montaggio e collaudo (1,5 h × 25 €) | 37 |
| **Costo del prodotto** | **circa 295 €** |
| Installazione e formazione (mezza giornata del tecnico + trasferta) | circa 150 € a varco |

La colonna del Marconi's Day costa circa 530 € perché è la versione "vetrina". Per i clienti la versione standard è quella da muro.

## 4. Prezzo e conto economico (anno 1, stima)
**Prezzo proposto:**
- **Kit varco installato: 1.490 €**, una tantum.
- **Abbonamento: 59 € al mese per varco.** Comprende:
  - aggiornamenti del software e del modello AI;
  - database delle schede di sicurezza aggiornato;
  - dashboard per l'RSPP;
  - assistenza in italiano.
- Scuole: prezzo di costo, senza abbonamento.

**Costi fissi del primo anno** (è quello che chiedeva il Dream Coach: "chi paga il riscaldamento?"):

| Voce | € |
|---|---|
| Compensi (equivalenti a 2 persone part-time) | 36.000 |
| Ufficio, coworking e utenze | 6.000 |
| Certificazione CE (prove EMC e radio in laboratorio, una volta per prodotto) | 10.000 |
| Consulenza privacy e lavoro (DPIA, modello di accordo sindacale) | 4.000 |
| Costituzione SRL e commercialista | 3.500 |
| Assicurazione responsabilità civile prodotti | 1.500 |
| Marketing e fiere (es. Ambiente Lavoro Bologna) | 6.000 |
| Sito, cloud per gli aggiornamenti, strumenti | 1.000 |
| Imprevisti (10%) | 6.800 |
| **Totale** | **circa 75.000 €** |

**Margine per ogni varco:**
- **Sul kit:** 1.490 − 295 − 150 = **1.045 €**.
- **Sull'abbonamento:** 708 € l'anno − 180 € di assistenza = **528 € l'anno**.
- **Nel primo anno:** venduto in media a metà anno, ogni varco porta circa 1.045 + 264 = **circa 1.310 €**.

**Pareggio:**
- 75.000 / 1.310 = **circa 57 varchi nel primo anno**, cioè circa 20 siti chimici con 3 varchi ciascuno.
- Dal secondo anno la parte ricorrente cresce: con 100 varchi installati, l'abbonamento da solo porta circa 53.000 € l'anno di margine.

**Il test dei 100.000 € del Dream Coach:**
- Con 75.000 € si arriva al pareggio a circa 57 varchi, cioè lo 0,8% della sola chimica.
- La risposta onesta: **sì, li metteremmo**, a condizione che il pilota a scuola e il parere di BASF confermino che il prodotto funziona e che le aziende lo vogliono.

## 5. Si può fare per legge? (da verificare con un consulente, non siamo avvocati)
| Norma | Cosa comporta per noi | Come rispondiamo |
|---|---|---|
| **D.Lgs. 81/2008** (sicurezza sul lavoro) | Il datore di lavoro deve fornire i DPI e **pretenderne l'uso**; il preposto deve vigilare | SafeZone aiuta l'azienda a fare ciò che la legge già chiede |
| **Art. 4 dello Statuto dei Lavoratori (L. 300/1970)** | Strumenti da cui può derivare un controllo a distanza dei lavoratori: servono un **accordo sindacale** o l'**autorizzazione dell'Ispettorato**, anche se sono a fini di sicurezza ([Agenda Digitale](https://www.agendadigitale.eu/sicurezza/privacy/videosorveglianza-le-regole-privacy-e-del-diritto-del-lavoro/)) | Lo diciamo noi per primi. Forniamo al cliente un **modello di accordo sindacale**, nessun video, solo esiti. |
| **GDPR** | Il badge e il nome sono dati personali; l'immagine è trattata, anche se non viene salvata | DPIA già pronta per il cliente, minimizzazione dei dati, conservazione degli eventi limitata (es. 90 giorni), accesso solo con ruoli |
| **AI Act (Reg. UE 2024/1689), Allegato III punto 4** | I sistemi di AI che **monitorano il comportamento dei lavoratori** possono essere "ad alto rischio". Gli obblighi per questa categoria valgono dal **2/12/2027** secondo una fonte terza da verificare ([AI Act Allegato III](https://ai-act-service-desk.ec.europa.eu/it/ai-act/annex-3), [Certifico](https://www.certifico.com/component/acym/archive/4494-sistemi-di-ia-ad-alto-rischio-impatto-e-obblighi-nei-luoghi-di-lavoro-note-sett-2026)) | Progettiamo già come se fosse ad alto rischio: <br>• informativa ai lavoratori (art. 26); <br>• la decisione finale resta a una persona; <br>• registro degli eventi; <br>• niente valutazione delle prestazioni; <br>• nessun riconoscimento facciale. |
| **Marcatura CE**: EMC 2014/30/UE, RED 2014/53/UE (il lettore badge e il Wi-Fi sono radio), RoHS | Il prodotto venduto deve essere marcato CE | Usiamo moduli già certificati (Raspberry Pi, lettore) e facciamo le prove EMC in laboratorio (costo previsto al punto 4) |

## 6. Sicurezza informatica (risposta al Dream Coach)
- **Solo rete interna (intranet).** Il varco non è raggiungibile da internet.
- Gli aggiornamenti si scaricano firmati, oppure si installano da chiavetta.
- **Ruoli e permessi:**
  - **RSPP:** vede tutto;
  - **preposto:** vede la sua area;
  - **portineria:** gestisce solo i badge visitatori;
  - **nessun altro** vede i dati, "nemmeno la segretaria del direttore".
- **Dati:** cifrati sul dispositivo, accesso con password e log degli accessi.
- **Niente immagini salvate:** meno dati, meno rischi in caso di attacco.
- **Più avanti**, se il cliente vuole il cloud: test di sicurezza esterno (penetration test) e un programma di segnalazione delle vulnerabilità (bug bounty).

## 7. La piramide dei quasi incidenti (per il pitch)
Secondo lo studio di Frank Bird (1969), per ogni infortunio grave ci sono circa 10 infortuni lievi, 30 incidenti con soli danni materiali e **600 quasi incidenti**.

Per questo SafeZone fa segnalare i quasi incidenti in 10 secondi, direttamente dal varco: è la base della piramide, dove si può prevenire.
