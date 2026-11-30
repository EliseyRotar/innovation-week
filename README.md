# SafeZone – Team Catalyst (Innovation Week 26-27 · BASF)

**SafeZone** è un assistente AI per la sicurezza nei reparti chimici:
1. **Varco DPI**: una webcam verifica che l'operatore indossi casco, occhiali e guanti prima di entrare.
2. **Scanner etichette**: l'app riconosce i pittogrammi di pericolo e l'AI spiega rischi, DPI e incompatibilità, citando la Scheda di Sicurezza.
3. **Dashboard HSE**: segnalazione dei quasi-incidenti e statistiche in tempo reale.

**Azienda partner:** BASF (sito di Zingonia, BG) · **Scuola:** ITI G. Marconi, Dalmine

**Sito:** https://safezone.teamcatalyst.workers.dev (si aggiorna da solo da `sito/index.html` su questo ramo, con una cache di 5 minuti)

## Team
| Nome | Classe | Ruolo |
|---|---|---|
| Elisey Rotar | 5BI | Project manager e responsabile AI, vincitore dell'Hackathon BASF 2026 |
| Andrea Valente | 5BI | Backend e dati |
| Manuel Greco | 5BI | Hardware e IoT |
| Aimen Tafihi | 4BI | Design, web e UX |
| Cristian Babaianu | 3BI | Ricerca e comunicazione |

## Cartelle
- `consegne/`: file da consegnare: presentazione IT/EN (pptx + pdf), pitch italiano, copione inglese
- `sito/`: il sito del progetto (una pagina, modello 3D in three.js, demo dello scanner)
- `design/`: il progetto del sito fatto su Claude Design (tavole desktop e telefono)
- `dati utili al progetto/`: ricerche con le fonti (BASF, Marconi's Day, idee)
- `brand/`: logo SafeZone (SVG/PNG) e logo BASF
- `materiali/`: template originale della scuola
- `tools/compila_template.py`: rigenera la presentazione italiana (`python3 tools/compila_template.py`)
- `tools/traduci_en.py`: crea la versione inglese da quella italiana (`python3 tools/traduci_en.py`)
