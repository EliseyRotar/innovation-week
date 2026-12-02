# SafeZone · Protocollo di test in laboratorio

Obiettivo: avere **numeri veri** per il pitch, del tipo "su 300 passaggi riconosce l'X% dei DPI mancanti, con Y falsi allarmi".
Dove: laboratorio di chimica della scuola, con il permesso del docente di laboratorio. Quando: gennaio–marzo 2027.

## 1. Prima del test
- Permesso scritto del docente di laboratorio e del referente dell'Innovation Week.
- **Liberatoria** (sotto) firmata da ogni partecipante, e **da un genitore per i minorenni**. Senza liberatoria si fa il test **senza** raccolta foto: il varco non salva immagini.
- Varco in area **Laboratorio** (occhiali + guanti + camice), badge non obbligatorio.
- Un compagno annota la **verità**, cioè cosa indossava davvero la persona, su un foglio o un modulo.

## 2. Casi da provare (ogni persona fa almeno 6 passaggi)
| # | Cosa indossa | Esito atteso |
|---|---|---|
| A | occhiali + guanti + camice | VERDE |
| B | manca occhiali | ROSSO "occhiali" |
| C | manca guanti | ROSSO "guanti" |
| D | manca camice | ROSSO "camice" |
| E | occhiali da vista normali (non protettivi) + guanti + camice | ROSSO "occhiali" (caso difficile) |
| F | guanti in mano ma non indossati | ROSSO "guanti" (caso difficile) |

Varianti da distribuire sui passaggi:
- luce normale / luce bassa;
- persona alta / bassa;
- camice bianco / colorato;
- guanti di nitrile blu / di lattice bianchi.

**Obiettivo:** 50 persone × 6 passaggi = **300 passaggi**.

## 3. Cosa misuriamo
Dai dati del pannello RSPP (Accessi → Scarica CSV) confrontati con il foglio della verità:

| Misura | Formula | Cosa vuol dire |
|---|---|---|
| **Sensibilità** (la più importante) | DPI mancanti trovati / DPI mancanti davvero | quante volte il varco becca chi non è in regola |
| **Falsi allarmi** | rossi sbagliati / persone in regola | quante volte ferma chi era in regola (fastidioso) |
| **Accuratezza** | esiti giusti / passaggi totali | il numero da dire nel pitch |
| Per DPI | le stesse misure per occhiali, guanti e camice | per capire dove migliorare il modello |
| **Tempo** | secondi tra "Alza le mani" e l'esito | obiettivo: meno di 3 s |

**Obiettivi** per marzo:
- sensibilità almeno 90%;
- falsi allarmi al massimo 10%;
- tempo sotto i 3 s.

**Se un DPI va male** (tipicamente i guanti):
1. raccogliamo foto con la liberatoria;
2. riaddestriamo il modello;
3. ripetiamo il test e mostriamo il prima/dopo, che nel pitch è fortissimo.

## 4. Questionario (dopo il passaggio, 1 minuto)
Rispondere da 1 (per niente) a 5 (moltissimo):
1. Ho capito subito cosa dovevo fare.
2. Il varco è stato veloce.
3. Il messaggio sul DPI mancante era chiaro.
4. Mi sentirei a mio agio a usarlo ogni giorno al lavoro.
5. Penso che aiuterebbe a ridurre gli infortuni.

Domanda aperta: Cosa cambieresti?

---

## LIBERATORIA per la raccolta di immagini a fini di studio (modello)

*Da far rivedere al docente referente o alla segreteria prima dell'uso.*

Io sottoscritto/a __________________________, classe ______
(per i minorenni) e il genitore / tutore __________________________

dichiaro di essere stato/a informato/a che:
- il progetto scolastico **SafeZone** (Team Catalyst, ITI G. Marconi Dalmine, Innovation Week 2026/27) raccoglie fotografie durante i test del varco DPI, solo nel laboratorio e solo nei giorni di test;
- le foto servono **solo** ad addestrare e verificare il modello di intelligenza artificiale che riconosce i DPI (occhiali, guanti, camice);
- le foto **non vengono pubblicate** né usate per riconoscere o identificare le persone;
- sono conservate sul dispositivo del progetto e sul OneDrive scolastico del gruppo, e vengono **cancellate entro il 30/06/2027**;
- posso ritirare il consenso in ogni momento, scrivendo a un membro del gruppo: le mie foto verranno cancellate;
- titolare del trattamento: secondo le indicazioni dell'istituto ______________________.

☐ Acconsento   ☐ Non acconsento  (in questo caso posso comunque provare il varco: nessuna immagine viene salvata)

Data __________   Firma studente __________________   Firma genitore/tutore (se minorenne) __________________
