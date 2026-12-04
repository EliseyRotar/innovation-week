# SafeZone · Pitch in italiano (3 minuti) e presentazione breve

SafeZone · ITI G. Marconi Dalmine · Innovation Week 2026/27 con BASF

La slide delle consegne finali chiede una presentazione breve che risponda a 6 domande e contenga **logo, mission e vision**, più un **video di massimo 3 minuti**. Questo testo serve per tutte e due le cose: il pitch al Marconi's Day e la voce del video.

---

## Logo, mission e vision
- **Logo:** un esagono, cioè l'anello del benzene, simbolo della chimica, con dentro uno scudo e una spunta, simbolo di protezione. Il giallo è il colore dei cartelli di sicurezza.
- **Mission:** aiutare chi lavora con la chimica a proteggersi e a capire i rischi di una sostanza in pochi secondi.
- **Vision:** un'industria chimica in cui nessuno si fa male perché non ha capito un'etichetta o ha dimenticato gli occhiali.

## Le 6 domande
| Domanda | Risposta breve |
|---|---|
| 1. Che problema risolve? | Nei reparti chimici si dimenticano i DPI, le etichette di pericolo sono difficili da capire al volo e le schede di sicurezza hanno 16 sezioni: troppe in un'emergenza. Nel 2024 la chimica italiana ha avuto 2.082 infortuni denunciati (INAIL). |
| 2. Come funziona? | Un varco con badge e telecamera: verifica che la persona sia abilitata all'area e che abbia casco, occhiali e guanti. Un'app che legge l'etichetta e spiega i rischi usando solo la scheda di sicurezza ufficiale. Una dashboard per il responsabile della sicurezza. Tutto gira su un Raspberry Pi, quindi le immagini non vengono salvate. |
| 3. Chi sono i clienti? | Partiamo dalla chimica: 3.700 siti in Italia, come BASF Zingonia, e i laboratori. Poi manifattura e logistica (anche per visitatori e camionisti) e, dal secondo anno, i grandi cantieri: le costruzioni sono il settore con più morti sul lavoro (175 nel 2025). |
| 4. Come guadagniamo? | Varco installato a 1.490 € (ci costa circa 445 € tra componenti e installazione) più 59 € al mese di abbonamento: aggiornamenti dell'AI, schede di sicurezza, assistenza. Con i costi fissi (circa 75.000 € all'anno) andiamo in pareggio con circa 57 varchi, lo 0,8% della sola chimica. Gratis per le scuole. |
| 5. Chi sono i concorrenti? | Piattaforme di video-analisi per la sicurezza come Intenseye e Protex AI: sono cloud, costose e pensate per qualsiasi fabbrica. SafeZone costa poco, funziona in locale ed è pensato per la chimica (DPI, etichette e schede di sicurezza insieme). |
| 6. Punti deboli da risolvere | L'AI può sbagliare con luce scarsa o DPI di colori insoliti; servono test sul campo a Zingonia; l'assistente deve sempre citare la fonte e non sostituire la formazione; bisogna verificare le regole sulla privacy dei lavoratori. |

---

## Copione del pitch (3 minuti)
Ognuno parla della parte del progetto di cui si occupa.
Le parti si possono scambiare: come ha detto il Dream Coach, parla chi è più bravo a parlare.

**ELISEY (project manager, AI e sviluppo) · 25 s**
"Buongiorno, siamo **SafeZone**, cinque studenti dell'ITI Marconi.
A novembre ho vinto l'**Hackathon di BASF**, e il premio è un PCTO di 40 ore nello stabilimento BASF di Zingonia, a 10 chilometri da qui. Lì abbiamo capito una cosa: per BASF la sicurezza viene prima di tutto. È scritto nei suoi valori: *health and safety first*."

**MANUEL (ricerca e business) · 35 s**
"Il problema. In un reparto chimico basta un attimo: dimentichi gli occhiali, non riconosci un simbolo, non hai tempo di leggere una scheda di sicurezza di 16 sezioni.
Nel 2024 nella chimica italiana ci sono stati **2.082 infortuni** denunciati. E in Italia ci sono **933 stabilimenti a rischio di incidente rilevante**. I più esposti sono i visitatori e le imprese esterne, che non conoscono le regole del reparto."

**ANDREA (web e front-end) · 45 s**
"La soluzione si chiama **SafeZone**: una colonna all'ingresso delle aree a rischio.
Appoggi il **badge** e il varco controlla se sei abilitato a quell'area. Poi lo schermo ti dice "alza le mani" e in due secondi l'AI controlla **casco, occhiali e guanti**. Verde: puoi entrare. Rosso: ti dice cosa manca.
Se c'è un'emergenza con un prodotto, con un tocco hai **primo soccorso, sversamento e incendio** presi dalla scheda di sicurezza ufficiale. E chiunque può **segnalare un quasi incidente** in dieci secondi. Il responsabile della sicurezza vede tutto nel suo pannello."

**CRISTIAN (hardware e IoT) · 30 s**
"Come è fatta: una colonna di un metro e sessanta con dentro un **Raspberry Pi 5**, che fa girare l'AI senza internet, e un **Arduino** che comanda le luci. Il telaio è in alluminio e i pezzi sono stampati in 3D a scuola.
Le immagini **non vengono mai salvate** e i dati restano nella rete dell'azienda. E la decisione finale resta sempre a una persona."

**MANUEL (ricerca e business) · 30 s**
"Il modello di business: il varco installato costa 1.490 euro, più 59 euro al mese. Un sito con tre varchi spende circa 6.600 euro il primo anno; un concorrente come Protex AI chiede 45.000 dollari a sito. Andiamo in pareggio con 57 varchi, lo 0,8% della sola chimica.
E non ci fermiamo alla chimica: il prossimo passo sono i grandi cantieri, il settore con più morti sul lavoro in Italia."

**AIMEN (social media) · 15 s**
"Un impianto sicuro è un impianto sostenibile. SafeZone aiuta chi lavora con la chimica a proteggersi in pochi secondi. Provatelo: il varco è qui. E seguiteci sui social per vedere come lo costruiamo."

---

## Per il video (massimo 3 minuti)
Stesso testo del pitch, con queste immagini:
1. Logo animato e titolo (5 s).
2. Elisey e la frase sull'hackathon BASF.

Riprese, montaggio e pubblicazione: Aimen, con l'aiuto di tutti.
3. Primo piano di un'etichetta di pericolo, mentre si parla del problema.
4. Demo del varco: prima rosso senza occhiali, poi verde con gli occhiali.
5. Demo dello scanner: il telefono inquadra un'etichetta e appare la spiegazione.
6. Schermata della dashboard.
7. Chiusura con logo, mission e vision.
