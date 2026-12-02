# SafeZone · Guida al montaggio della colonna

Tempo previsto: 2 pomeriggi (1 per la meccanica, 1 per l'elettronica), più circa 25–30 ore di stampa 3D.
Componenti: vedi `PROGETTO_VARCO.md`, sezione 5. Pezzi stampati: `colonna/stl/`. Modello: `colonna/colonna.scad`.

## 0. Prima di stampare tutto
Stampa **una costa** e **la testa** e provale con i pezzi veri: profilo 20×40, display, Camera Module.
Le misure vengono dalle schede tecniche. Se qualcosa non entra, cambia il numero in `colonna.scad` (es. `DISP`, `CAM`, `SPINA`) e riesporta:
```bash
openscad -D 'PEZZO="costa"' -o stl/costa.stl colonna.scad
```
Stampa in PETG, 3 perimetri, riempimento 25%. La testa va in **giallo**, la cornice e il tappo in **blu**, l'esagono in **naturale/bianco** (traslucido).

## 1. Struttura
1. **Piastra:** avvita le 2 squadrette 20×40 al centro della piastra in acciaio (420 × 300), spostate di 5 mm verso il retro. Attacca il nastro giallo/nero sul bordo anteriore.
2. **Spina:** fissa il profilo 20×40 (1600 mm) alle squadrette, con la faccia larga (40 mm) verso avanti e indietro.
3. **Coste:** infila le 5 coste sulla spina e bloccale con viti M5 e dadi a T alle quote **0 – 400 – 800 – 1200 – 1586 mm**. Il passacavi va davanti.
4. **Inserti M3:** con il saldatore a 220 °C, metti 16 inserti a caldo per costa (4 per lato).

## 2. Pannelli
1. **Forex** (3 mm, blu): taglia il frontale 200 × 1600 e i 2 fianchi 124 × 1600 con il cutter e la riga, in più passate.
2. **Frontale:** sul frontale ritaglia:
   - la **finestra dello schermo** 121 × 191 mm, centro a **1450 mm** da terra (= 1444 mm dal fondo del pannello);
   - il **foro esagonale** dell'esagono, 56 mm tra i lati piani, centro a 1180 mm;
   - un foro da 8 mm accanto a ogni striscia LED, in basso, per i fili.
3. **Plexiglass fumé** 200 × 1600: è il retro. Fai i fori da 3,5 mm in corrispondenza delle coste, con la punta per plexi e a bassa velocità.
4. **Cosa avvitare subito e cosa dopo:** avvita i fianchi e il frontale alle coste con viti M3 × 8 nere. Il **retro si avvita per ultimo**, dopo i cablaggi.

## 3. Schermo, telecamera, esagono
1. **Schermo:** inserisci il Touch Display 2 da dietro nella finestra. Davanti avvita la **cornice** con 4 viti M3; dietro bloccalo con i 4 **morsetti**.
2. **Raspberry Pi 5:** avvitalo dietro il display, sui 4 distanziali del display, con l'Active Cooler montato. Collega:
   - il cavo DSI del display alla porta **CAM/DISP 1** del Pi;
   - il cavo di alimentazione del display ai pin **5V (pin 2)** e **GND (pin 6)**.
3. **Testa:** avvita la Camera Module 3 Wide nella **testa anteriore** con 4 viti M2, con l'obiettivo centrato nel foro. Fai passare il **cavo da 500 mm** dal foro sotto la testa e dentro il tappo, fino alla porta **CAM/DISP 0** del Pi.
4. **Snodo della testa:** chiudi la testa con la metà posteriore e montala sul tappo con il perno M5 e due dadi autobloccanti. L'**inclinazione è 15° verso il basso** (vedi passo 6).
5. **Esagono:** incollalo nel foro esagonale e metti dietro il pezzetto di 7 LED.

## 4. Strisce LED ed elettronica
Taglia dalla bobina da 5 m (60 LED/m) **2 pezzi da 89 LED** (1,48 m) e **1 pezzo da 7 LED**. Taglia solo sulle piazzole di rame.
Metti le due strisce lunghe nei profili di alluminio con il diffusore e incollale sul frontale, a 4 mm dai bordi, da 60 mm a 1540 mm di altezza.

```
 RASPBERRY PI 5                                ARDUINO NANO
 ├─ CAM/DISP 0 ── Camera Module 3 Wide         D6 ─[330Ω]─ DIN striscia SINISTRA
 ├─ CAM/DISP 1 ── Touch Display 2 (DSI)        D7 ─[330Ω]─ DIN striscia DESTRA
 ├─ pin 2 (5V), pin 6 (GND) ── display         D5 ─[330Ω]─ DIN 7 LED esagono
 ├─ USB ── Arduino Nano (dati + alimentazione) D8 ─[1kΩ]── base 2N2222
 ├─ USB ── Lettore badge (si comporta da tastiera)        collettore ── (–) cicalino 5V (+) ── 5V
 └─ USB-C ── alimentatore ufficiale 27 W                  emettitore ── GND
                                               GND ────────┬── GND alimentatore LED
 ALIMENTATORE LED 5 V 6 A                                   │
 ├─ +5V ──┬── +5V strisce SX, DX ed esagono                 │
 │        └── condensatore 1000 µF (+) ── (–) GND           │
 └─ GND ──────── GND strisce ───────────────────────────────┘
```
**Regole importanti:**
- **Massa comune:** il GND dell'alimentatore LED va collegato al GND dell'Arduino. Senza, i LED fanno colori casuali.
- **Non** collegare il +5 V dell'alimentatore LED al pin 5V dell'Arduino: l'Arduino si alimenta dalla USB del Pi.
- Resistenza da 330 Ω su ogni filo dati, condensatore da 1000 µF vicino all'inizio delle strisce.
- Lo sketch limita la corrente a 4,5 A (`MAX_MA`): l'alimentatore da 6 A resta tranquillo.
- Monta Arduino, cicalino e morsettiera sul **vassoio stampato**, dietro la spina all'altezza di circa 760 mm: dal retro trasparente si vede tutto.
- Fai passare i cavi nel passacavi delle coste e fissali con le fascette.
- Alimentatori e ciabatta vanno sulla piastra, dentro la colonna. Fuori esce un solo cavo, verso la presa.

## 5. Software
Segui `varco-pi/README.md`:
1. Raspberry Pi OS, poi `bash install.sh`.
2. Lo sketch Arduino con la libreria FastLED.
3. Lo schermo in verticale: Preferenze → Screen Configuration → Orientation.

## 6. Messa a punto (10 minuti)
1. **Adesivo a terra:** attacca l'adesivo "Mettiti qui" a **1,20 m** dalla colonna.
2. **Inclinazione della testa:** mettiti sull'adesivo e guarda lo schermo. La regola è giusta quando si vedono la testa con il casco e le mani alzate. Di solito servono circa 15°.
3. **Prove dei 4 casi:**
   - tutti i DPI: verde;
   - senza occhiali: rosso con "occhiali";
   - senza guanti: rosso con "guanti";
   - nessuno davanti: attesa.
4. **Luce dell'ambiente:** niente finestre o luci forti **dietro** la persona, perché il controluce peggiora il riconoscimento.
