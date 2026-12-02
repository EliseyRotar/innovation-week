# SafeZone · Progetto del varco fisico (totem)

Versione 1 · 2/12/2026 · da approvare con il team prima di stampare e comprare.

## 1. Cosa deve fare
1. La persona si mette sull'adesivo a terra.
2. Lo schermo dice "Alza le mani" e la telecamera controlla per circa 2 secondi i DPI richiesti dall'area: casco, occhiali, guanti, camice.
3. Esito:
   - **luce verde + bip corto**: "Puoi entrare";
   - **luce rossa + 3 bip**, con lo schermo che dice cosa manca ("Mancano: occhiali").
4. Viene registrato solo l'evento: ora, area, esito e DPI mancanti. **Mai immagini né nomi.**

## 2. Forma e misure

```
          ▄▄▄       ← torretta luminosa verde/giallo/rosso + cicalino, punta a circa 2,00 m
          ███          (si vede da lontano, stile industriale)
      ┌─────────┐   ← TESTA stampata 3D (circa 140 × 230 × 70 mm)
      │  ◉ cam  │      telecamera a 1,75 m, inclinata di 15° verso il basso (regolabile 0–25°)
      │ ┌─────┐ │
      │ │ 7"  │ │   ← schermo touch in verticale, centro a circa 1,50 m (altezza occhi)
      │ │     │ │
      │ └─────┘ │      dietro lo schermo: Raspberry Pi 5 con ventola
      └────┬────┘
           │        ← palo: profilo di alluminio 40×40, lungo 1,50 m (i cavi passano nella scanalatura)
           │
           │
     ══════╧══════  ← base 50 × 50 cm (multistrato 18 mm + piedini), dentro: alimentatori e relè
  👣 adesivo a terra a 1,30 m dal palo: "Mettiti qui · Stand here"
```

**Perché queste misure** (Camera Module 3 Wide: 102° orizzontali, 67° verticali):
- Con la telecamera a 1,75 m, inclinata di 15°, la persona a 1,30 m è inquadrata **da circa 2,15 m (sopra il casco) fino a circa 0,30 m (ginocchia)**.
- Si vedono casco, occhiali, mani, guanti e camice; i piedi non servono.
- I sistemi commerciali montano la telecamera a 2–2,5 m perché guardano persone più lontane. Il progetto Purdue simile al nostro la mette a circa 1,70 m inclinata in basso, come noi.
- Il centro dello schermo a 1,50 m è comodo da vedere e toccare per persone tra 1,55 e 1,95 m.
- La torretta in cima si vede anche da dietro la fila e "fa fabbrica": alla fiera attira.

**Testa stampata in 3D** (PETG, pezzi entro 200 × 200 mm, così si stampano su qualsiasi stampante della scuola):
- **cornice frontale**: ospita il display da 189,3 × 120,2 mm, ruotato in verticale;
- **guscio posteriore**: Pi 5 avvitato dietro al display, prese d'aria, uscita cavi;
- **cupolino telecamera**: snodo con vite per regolare l'inclinazione da 0 a 25°;
- **attacco al profilo 40×40**: 2 viti M6 con dadi a T;
- **supporto torretta**: in cima.

Colori: blu scuro `#0B1F3A`, con il bordo giallo `#FFC400` del logo SafeZone.

## 3. Elettronica

| Parte | Scelta | Perché |
|---|---|---|
| Computer | **Raspberry Pi 5 8 GB** + Active Cooler | Circa 2–3 volte più veloce del Pi 4. Stima per il nostro modello: circa 12–15 controlli al secondo contro i 5–7 del Pi 4. Il Pi 4 resta di riserva. |
| Telecamera | **Camera Module 3 Wide** (12 MP, 120°, autofocus) | Grandangolo: inquadra tutta la persona da vicino. L'autofocus funziona anche con chi è più vicino o lontano. È ufficiale, quindi ha i driver sicuri. |
| Schermo | **Touch Display 2 da 7"** (720 × 1280) | È ufficiale, si avvita il Pi dietro, è touch, ed è già pensato per stare in verticale. |
| Luce | **Torretta LED 24 V a 3 colori con cicalino** | Si vede a 20 m ed è un oggetto industriale vero. |
| Comando luce | **Modulo 4 relè 5 V optoisolato** | Il Pi lavora a 3,3 V e non può accendere direttamente una lampada a 24 V. |
| Alimentazione | Alimentatore ufficiale USB-C 27 W + alimentatore 24 V 1 A | Si inseriscono in una ciabatta nella base: un solo cavo va alla presa. |

Collegamenti GPIO:
- relè 1 → verde (GPIO17);
- relè 2 → giallo (GPIO27);
- relè 3 → rosso (GPIO22);
- relè 4 → cicalino (GPIO23).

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
| 6 | Cavo telecamera per Pi 5 (mini 22 pin → 15 pin), 300 mm | 1 | 4 € | Melopero |
| 7 | Touch Display 2 da 7" | 1 | 65 € | Melopero |
| 8 | Torretta LED 24 V, 3 colori con cicalino (montaggio su palo) | 1 | 40–60 € economica / circa 200 € RS PRO industriale | Amazon / RS |
| 9 | Modulo 4 relè 5 V optoisolato | 1 | 8 € | Amazon |
| 10 | Alimentatore 24 V 1 A (o 2 A) con spina | 1 | 15 € | Amazon |
| 11 | Profilo alluminio 40×40 tipo B, 1,5 m + 10 dadi a T M6 + viti | 1 | 30 € | Amazon / Dold Mechatronik |
| 12 | Tavola multistrato 50 × 50 × 1,8 cm + 4 piedini antiscivolo + 4 squadrette | 1 | 25 € | Brico |
| 13 | Filamento PETG 1 kg (blu scuro) + 250 g giallo | 1 | 30 € | Amazon |
| 14 | Cavi Dupont, guaina, fascette, ciabatta 3 prese | 1 | 20 € | Amazon |
| 15 | Adesivo a terra (stampa in copisteria, vinile calpestabile 40 × 40 cm) | 1 | 15 € | copisteria |
| | **Totale** | | **circa 420 €** con torretta economica, **circa 580 €** con quella industriale | |

Facoltativo, se avanza budget:
- **Raspberry Pi AI HAT+** (acceleratore AI): porta il riconoscimento a oltre 30 controlli al secondo. Non indispensabile.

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
