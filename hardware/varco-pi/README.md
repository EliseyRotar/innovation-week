# SafeZone · programma del varco

Gira su **Raspberry Pi 5** (va bene anche il Pi 4 o un PC con webcam per le prove).

## Cosa fa
1. **Badge** (facoltativo alla fiera, obbligatorio in azienda): "Ciao Marco". Controlla se la persona è abilitata all'area (dipendente, visitatore, fornitore, impresa esterna).
2. **"Alza le mani"**: la telecamera controlla per circa 2 secondi i DPI richiesti dall'area.
3. **Esito:**
   - **VERDE** "Marco, puoi entrare";
   - **ROSSO** "Mancano: occhiali". Le strisce LED e il cicalino fanno lo stesso.
4. **Aree già pronte:** Laboratorio chimico, Magazzino fusti, Reparto travaso, **Cantiere** (casco + gilet). Si modificano in `config.json`.
5. **Emergenza prodotto:** schede di sicurezza offline con primo soccorso, sversamento, incendio e DPI necessari. Con "Lavoro con questo prodotto" i DPI del prodotto si aggiungono al controllo (es. acetone: occhiali).
6. **Segnala un quasi incidente:** 8 categorie e una nota; anonimo oppure firmato con il badge.
7. **Pannello sicurezza** su `http://<ip-del-varco>:8080/admin`, con due ruoli:
   - **RSPP:** riepilogo, accessi, quasi incidenti, CSV, area del varco;
   - **Portineria:** solo badge di visitatori e fornitori.

**Privacy e sicurezza:**
- nessuna immagine salvata;
- anteprima della telecamera solo sullo schermo del varco;
- eventi cancellati dopo 90 giorni;
- password salvate come hash;
- tutto resta sulla rete interna.

## Installazione sul Raspberry (una volta)
1. Scrivi **Raspberry Pi OS 64 bit (con desktop)** sulla microSD con Raspberry Pi Imager. Imposta Wi-Fi, utente e SSH.
2. Collega la Camera Module 3 Wide, il Touch Display 2 e l'Arduino via USB (vedi `../GUIDA_MONTAGGIO.md`).
3. Sul Raspberry:
   ```bash
   git clone https://github.com/EliseyRotar/innovation-week.git
   cd innovation-week && git checkout claude/basf-innovation-week-uxzidy
   cd hardware/varco-pi && bash install.sh
   ```
4. Leggi le password del pannello (solo al primo avvio):
   ```bash
   journalctl -u safezone --no-pager | grep password
   ```
5. Riavvia: il varco si apre a tutto schermo.

**Arduino:** apri `arduino/safezone_luci/safezone_luci.ino` con l'Arduino IDE, installa la libreria **FastLED** e carica lo sketch sul Nano.

## Prove senza hardware (su un PC)
```bash
pip install onnxruntime opencv-python numpy pyserial
python3 safezone_gate.py --immagini cartella_foto   # prova il modello sulle foto
python3 safezone_gate.py --senza-camera            # schermo e pannello: http://localhost:8080
python3 safezone_gate.py                           # con una webcam USB
```
Per provare il badge senza lettore: sullo schermo del varco scrivi `DEMO0001` e premi Invio.

## Raccolta di foto per migliorare il modello
`python3 safezone_gate.py --raccolta` salva una foto al secondo in `dati/raccolta/`.

**Da usare solo in laboratorio, con la liberatoria firmata da tutti** (vedi `../PROTOCOLLO_TEST.md`).

## File
| File | Cosa contiene |
|---|---|
| `safezone_gate.py` | Programma: telecamera, modello AI, macchina a stati, server web |
| `config.json` | Aree e DPI richiesti, soglie, badge obbligatorio sì/no |
| `web/index.html` | Schermo del varco (720×1280, verticale) |
| `web/admin.html` | Pannello RSPP e portineria |
| `risorse/sostanze.json` | Riassunti delle schede di sicurezza (gli stessi del sito) |
| `arduino/safezone_luci/` | Sketch Arduino per le strisce LED e il cicalino |
| `dati/` | Badge, eventi, quasi incidenti, utenti. **Non va su GitHub.** |

Il modello YOLOv8n-SH17 ha licenza AGPL-3.0 (Ultralytics): il nostro codice è pubblico su GitHub, quindi siamo in regola.
