# SafeZone · Progetto del varco fisico (totem)

Versione 2 · 2/12/2026 · design "Colonna SafeZone" (uguale al 3D del sito) · costruzione ibrida, retro trasparente.

## 1. Cosa deve fare
1. La persona si mette sull'adesivo a terra.
2. Lo schermo dice "Alza le mani" e la telecamera controlla per circa 2 secondi i DPI richiesti dall'area: casco, occhiali, guanti, camice.
3. Esito:
   - **luce verde + bip corto**: "Puoi entrare";
   - **luce rossa + 3 bip**, con lo schermo che dice cosa manca ("Mancano: occhiali").
4. Viene registrato solo l'evento: ora, area, esito e DPI mancanti. **Mai immagini né nomi.**

## 2. Forma e misure · "Colonna SafeZone" (v2, scelta il 2/12)

Stesso design del 3D del sito: una colonna blu con la testa gialla, le strisce LED e il retro trasparente.
Il modello parametrico è in `hardware/colonna/colonna.scad`, i pezzi da stampare in `hardware/colonna/stl/`.

```
     ▄▄▄▄▄▄▄    ← testa gialla 180×92×72 con Camera Module 3 Wide, perno a circa 1,66 m, inclinata di 15° (regolabile 0–25°)
   ┌─┬─────┬─┐
   │▌│ 7"  │▐│  ← Touch Display 2 verticale, centro a 1,45 m, cornice stampata
   │▌└─────┘▐│
   │▌   ⬡   ▐│  ← esagono SafeZone in PETG traslucido, retroilluminato (1,18 m)
   │▌       ▐│  ← 2 strisce LED in profilo di alluminio con diffusore, alte 1,48 m
   │▌▞▞▞▞▞▞▞▐│  ← fascia di pericolo (adesivo), a 0,26 m
   └─────────┘     corpo 200 × 130 × 1600 mm, frontale e fianchi in forex blu, retro in plexiglass fumé
  ▄▞▞▞▞▞▞▞▞▞▞▄  ← piastra in acciaio 420 × 300 × 6 mm con nastro giallo/nero
  👣 adesivo a terra a 1,20 m dalla colonna
```

**Inquadratura** (Camera Module 3 Wide, 102° × 67°): con la telecamera a 1,70 m, inclinata di 15°, la persona a 1,20 m è vista da circa 2,10 m (sopra il casco) fino a circa 0,35 m (ginocchia).

**Struttura (ibrida):**
- spina centrale: profilo di alluminio 20×40 lungo 1600 mm;
- 5 coste stampate (194 × 124 mm) a 0, 400, 800, 1200 e 1586 mm, strette sulla spina con viti M5 e dadi a T;
- pannelli in forex 3 mm avvitati alle coste con inserti a caldo M3;
- retro in plexiglass fumé 3 mm: si vede l'elettronica;
- in basso: piastra in acciaio con 2 squadrette per profilo.

**Pezzi da stampare** (PETG, piano da almeno 210 × 210 mm, circa 25–30 ore in totale):

| File | Qtà | Colore | Misure (mm) |
|---|---|---|---|
| `costa.stl` | 5 | nero/grigio | 194 × 124 × 14 |
| `tappo.stl` | 1 | blu | 200 × 130 × 53 |
| `testa_anteriore.stl` + `testa_posteriore.stl` | 1+1 | **giallo** | 180 × 72 × 50 / 42 |
| `cornice.stl` | 1 | blu | 144 × 206 × 7 |
| `morsetto.stl` | 4 | qualsiasi | 20 × 14 × 19 |
| `esagono.stl` | 1 | bianco o naturale traslucido | 68 × 59 × 11 |
| `vassoio.stl` | 1 | nero | 150 × 110 × 12 |

## 3. Elettronica

| Parte | Scelta | Perché |
|---|---|---|
| Computer | **Raspberry Pi 5 8 GB** + Active Cooler | Circa 12–15 controlli al secondo con il nostro modello (il Pi 4 ne fa circa 5–7). Il Pi 4 resta di riserva. |
| Telecamera | **Camera Module 3 Wide** | Grandangolo a 120° con autofocus, ufficiale. |
| Schermo | **Touch Display 2 da 7"** | Ufficiale, touch, verticale; il Pi si avvita dietro. |
| Luci | **2 strisce WS2812B 5 V, 60 LED/m** (2 × 1,48 m) + 7 LED dietro l'esagono | Tutta la colonna diventa verde o rossa, con animazione di scansione. |
| Comando luci | **Arduino Nano** (quello che abbiamo), collegato al Pi via USB | Riceve dal Pi solo "OK", "STOP" o "SCAN" e fa le animazioni. È affidabile e indipendente dal Pi. |
| Suono | Cicalino attivo 5 V su GPIO del Pi, tramite transistor | Bip OK / 3 bip STOP. |
| Alimentazione | Alimentatore ufficiale 27 W (Pi) + alimentatore 5 V 6 A (LED) | Si inseriscono in una ciabatta nella base: un solo cavo va alla presa. |

## 3b. Novità dopo l'incontro con il Dream Coach JA (2/12)
- **Lettore badge** dietro il frontale, sotto lo schermo, con il simbolo "appoggia qui il badge" stampato. Il forex da 3 mm lascia passare il segnale.
- **Flusso al varco:**
  1. badge;
  2. "Ciao Marco": controllo dell'abilitazione all'area (visitatori e fornitori solo nelle aree previste);
  3. "Alza le mani";
  4. controllo DPI;
  5. "Marco, puoi entrare" oppure "Mancano gli occhiali".
- **Touch screen:**
  - pulsante "Segnala un quasi incidente" (badge, categoria, area, nota);
  - pulsante "Emergenza prodotto": inquadra l'etichetta e mostra primo soccorso, sversamento, incendio e DPI necessari.

## 4. Programma

- **Sistema:** Raspberry Pi OS 64 bit (Bookworm). Il varco parte da solo all'accensione: niente tastiera né mouse.
- **Visione:**
  - telecamera tramite `picamera2`, a 1280 × 720;
  - modello YOLO (SH17, 17 classi) eseguito sul Pi, senza internet.
- **Decisione:**
  - un DPI è "presente" se viene visto in almeno metà dei fotogrammi degli ultimi 2 secondi;
  - questo evita errori dovuti a un solo fotogramma sbagliato.
- **Schermo:** una pagina web locale a tutto schermo (Chromium in modalità kiosk), con lo stesso stile del sito SafeZone:
  - la persona dal vivo, con i riquadri sui DPI;
  - la lista dei DPI richiesti, ciascuno con ✓ o ✕;
  - un grande VERDE o ROSSO;
  - il tocco in alto per cambiare area (Laboratorio, Magazzino, Travaso), con le istruzioni in italiano e inglese.
- **Pannello per il responsabile:** dal telefono, sulla stessa Wi-Fi, all'indirizzo `http://safezone.local:8080/admin`. Mostra contatori, ultimi eventi e scarico CSV.
- **Privacy:**
  - le immagini restano in memoria per meno di un secondo;
  - la "modalità raccolta dati" per migliorare il modello si attiva solo a mano, solo in laboratorio e solo con la liberatoria firmata.
- **Miglioramento del modello** (gennaio–febbraio):
  - riaddestramento di YOLO11n su SH17 più le nostre foto del laboratorio;
  - così il modello riconosce meglio camici e guanti di scuola e le nostre luci.

## 5. Lista della spesa (prezzi indicativi IVA inclusa, da verificare al momento dell'ordine)

| # | Componente | Qtà | Prezzo indicativo | Dove |
|---|---|---|---|---|
| 1 | Raspberry Pi 5 8 GB | 1 | 88 € | Melopero, RS, Kubii |
| 2 | Active Cooler ufficiale Pi 5 | 1 | 6 € | Melopero |
| 3 | Alimentatore ufficiale USB-C 27 W | 1 | 13 € | Melopero |
| 4 | microSD 64 GB A2 (SanDisk Extreme) | 1 | 15 € | Amazon |
| 5 | Camera Module 3 **Wide** | 1 | 43 € | Melopero |
| 6 | Cavo telecamera per Pi 5 (mini 22 pin → 15 pin), **500 mm** | 1 | 5 € | Melopero |
| 7 | Touch Display 2 da 7" | 1 | 65 € | Melopero |
| 8 | Striscia LED WS2812B 5 V, 60 LED/m, IP30, 5 m | 1 | 20 € | Amazon |
| 9 | Profilo alluminio per LED 17 × 8 mm con diffusore opale, 2 m | 2 | 20 € | Amazon / Brico |
| 10 | Alimentatore 5 V 6 A (30 W) con spina, + condensatore 1000 µF e resistenza 330 Ω | 1 | 18 € | Amazon |
| 11 | Cicalino attivo 5 V 12 mm + transistor 2N2222 + resistenza 1 kΩ | 1 | 3 € | Amazon / laboratorio |
| 12 | Profilo alluminio 20×40 tipo I (cava 6), 1600 mm + 20 dadi a T M5 + viti M5 | 1 | 30 € | Dold Mechatronik / Amazon |
| 13 | Forex 3 mm blu scuro (o bianco da verniciare), 1000 × 2000 | 1 | 35 € | ferramenta / Leroy Merlin |
| 14 | Plexiglass fumé 3 mm, 200 × 1600 (taglio su misura) | 1 | 30 € | negozio plexiglass / online |
| 15 | Piastra in acciaio 420 × 300 × 6 mm + 2 squadrette 20×40 | 1 | 30 € | fabbro / officina della scuola |
| 16 | Inserti a caldo M3 (50 pz) + viti M3×8 nere (50 pz) + viti M2 (camera) + perno M5×200 | 1 | 15 € | Amazon |
| 17 | Filamento PETG 1 kg blu scuro + 1 kg giallo + 250 g naturale | 1 | 50 € | Amazon |
| 18 | Nastro adesivo segnaletico giallo/nero 50 mm | 1 | 8 € | Brico |
| 19 | Cavi, guaina, fascette, ciabatta 3 prese, cavo USB-A → mini USB (Arduino) | 1 | 20 € | Amazon |
| 20 | Adesivo a terra (vinile calpestabile 40 × 40 cm) | 1 | 15 € | copisteria |
| 21 | **Lettore badge USB** 125 kHz + 13,56 MHz (MIFARE), funziona come tastiera, + 5 tessere di prova | 1 | 25 € | Amazon |
| | **Totale** | | **circa 555 €** (circa 505 € se l'acciaio lo taglia l'officina della scuola) | |

Già nostri: Arduino Nano, Raspberry Pi 4 di riserva.

Facoltativo:
- seconda colonna per il varco a due lati: solo LED, struttura e pannelli, circa 120 €, a marzo;
- **Raspberry Pi AI HAT+**: porta il riconoscimento a oltre 30 controlli al secondo.

## 6. Tempi
| Quando | Cosa |
|---|---|
| Questa settimana | Approvazione del progetto, ordine dei componenti tramite la scuola, stampa della testa 3D. |
| Dicembre | Programma completo, testato sul Pi 4 che abbiamo già, mentre aspettiamo i pezzi. |
| Gennaio | Montaggio del totem, primi test in laboratorio. |
| Febbraio | Raccolta foto con liberatoria, riaddestramento del modello. |
| Marzo | Test misurati (300 passaggi), questionario, numeri per il pitch. |
| Aprile–maggio | Video spot, stand, prove del pitch, Marconi's Day. |

## 7. Rischi e risposte
- **Guanti poco riconosciuti:**
  - istruzione "alza le mani";
  - riaddestramento con le nostre foto;
  - se non basta, i guanti diventano un "avviso" invece di un blocco.
- **Luce della fiera diversa:** l'autofocus e l'esposizione automatica aiutano; facciamo una prova in aula prima della fiera.
- **Privacy:** niente immagini salvate, nessuna identificazione. In azienda servirebbe l'accordo sindacale previsto dall'art. 4 dello Statuto dei Lavoratori: lo diciamo noi nel pitch.
- **Ritardo dei componenti:** il programma gira anche sul Pi 4 con una webcam USB, quindi possiamo andare avanti comunque.

## Fonti
- Telecamera agli ingressi a 2–2,5 m, persona di almeno 200 px: https://docs.nodeflux.io/stream/analytics/ppe-detection
- Progetto Purdue di distributore DPI con AI (telecamera a circa 1,70 m, schermo touch, pulsante di emergenza): https://ckyb63.github.io/capstone_T54_gui/Docs/final-design.html
- YOLOv8n sul Pi 4 a circa 3 fps (640): https://github.com/Qengineering/YoloV8-ncnn-Raspberry-Pi-4
- YOLO11n sul Pi 5 a 6,8 fps (ONNX, 640): https://www.ultralytics.com/blog/raspberry-pi-object-detection
- Camera Module 3 Wide, 102° × 67°: https://raspberrypi.com/products/camera-module-3
- Touch Display 2, 189,32 × 120,24 × 15 mm: https://raspberrypi.com/documentation/accessories/touch-display-2.html
- Prezzi Melopero (Pi 5 8 GB 88,30 €, Camera 3 Wide 42,70 €, Display 2 circa 65 €): https://www.melopero.com
- Torrette RS PRO 24 V con cicalino (circa 196 €): https://it.rs-online.com/web/p/products/0145715
- Art. 4 dello Statuto dei Lavoratori e videosorveglianza: https://www.agendadigitale.eu/sicurezza/privacy/videosorveglianza-le-regole-privacy-e-del-diritto-del-lavoro/
