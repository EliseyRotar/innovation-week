#!/usr/bin/env python3
"""SafeZone · varco DPI per Raspberry Pi 4.

Una webcam guarda chi si avvicina, il modello YOLO (SH17) cerca i DPI richiesti
dall'area e il semaforo risponde: giallo = sto controllando, verde = ok, rosso = manca qualcosa.
Le immagini restano in memoria e non vengono mai salvate (tranne in modalità raccolta dati,
che si attiva solo a mano e solo con il consenso scritto delle persone).

Uso:
  python3 safezone_gate.py                 # avvio normale (webcam + GPIO + pannello web)
  python3 safezone_gate.py --immagini DIR  # prova il modello su una cartella di foto, senza hardware
  python3 safezone_gate.py --senza-gpio    # su PC: LED e cicalino simulati nel terminale
"""
import argparse
import csv
import json
import os
import sys
import threading
import time
from collections import deque
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

QUI = Path(__file__).resolve().parent
CLASSI = ['person', 'ear', 'ear-mufs', 'face', 'face-guard', 'face-mask', 'foot', 'tool', 'glasses',
          'gloves', 'helmet', 'hands', 'head', 'medical-suit', 'shoes', 'safety-suit', 'safety-vest']
# Un DPI "logico" può corrispondere a più classi del modello
DPI_CLASSI = {
    'helmet': ['helmet'],
    'glasses': ['glasses', 'face-guard'],
    'gloves': ['gloves'],
    'coat': ['medical-suit', 'safety-suit', 'safety-vest'],
    'mask': ['face-mask'],
    'earmuffs': ['ear-mufs'],
}
NOMI_IT = {'helmet': 'casco', 'glasses': 'occhiali', 'gloves': 'guanti', 'coat': 'camice',
           'mask': 'mascherina', 'earmuffs': 'cuffie'}
PERSONA = ['person', 'head', 'face']


# ---------------------------------------------------------------- rilevatore
class Rilevatore:
    def __init__(self, percorso, thread=4):
        opz = ort.SessionOptions()
        opz.intra_op_num_threads = thread
        opz.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        self.s = ort.InferenceSession(str(percorso), opz, providers=['CPUExecutionProvider'])
        self.ingresso = self.s.get_inputs()[0].name
        self.lato = self.s.get_inputs()[0].shape[2]

    def __call__(self, bgr, soglia=0.3):
        h, w = bgr.shape[:2]
        k = min(self.lato / w, self.lato / h)
        nw, nh = round(w * k), round(h * k)
        px, py = (self.lato - nw) // 2, (self.lato - nh) // 2
        tela = np.full((self.lato, self.lato, 3), 114, np.uint8)
        tela[py:py + nh, px:px + nw] = cv2.resize(bgr, (nw, nh), interpolation=cv2.INTER_LINEAR)
        x = cv2.cvtColor(tela, cv2.COLOR_BGR2RGB).transpose(2, 0, 1)[None].astype(np.float32) / 255
        out = self.s.run(None, {self.ingresso: x})[0][0]          # (4+classi, ancore)
        punteggi = out[4:]
        cls = punteggi.argmax(0)
        best = punteggi[cls, np.arange(punteggi.shape[1])]
        m = best >= soglia
        if not m.any():
            return []
        cx, cy, bw, bh = out[0, m], out[1, m], out[2, m], out[3, m]
        x1 = (cx - bw / 2 - px) / k
        y1 = (cy - bh / 2 - py) / k
        scatole = [dict(nome=CLASSI[c], p=float(p), x=float(a), y=float(b), w=float(c2 / k), h=float(d / k))
                   for c, p, a, b, c2, d in zip(cls[m], best[m], x1, y1, bw, bh)]
        return nms(scatole, 0.45)


def iou(a, b):
    x1, y1 = max(a['x'], b['x']), max(a['y'], b['y'])
    x2, y2 = min(a['x'] + a['w'], b['x'] + b['w']), min(a['y'] + a['h'], b['y'] + b['h'])
    inter = max(0, x2 - x1) * max(0, y2 - y1)
    return inter / (a['w'] * a['h'] + b['w'] * b['h'] - inter + 1e-6)


def nms(scatole, t):
    scatole.sort(key=lambda s: -s['p'])
    tenute = []
    for s in scatole:
        if not any(k['nome'] == s['nome'] and iou(k, s) > t for k in tenute):
            tenute.append(s)
    return tenute


def dpi_da_scatole(scatole):
    def migliore(nomi):
        return max([s['p'] for s in scatole if s['nome'] in nomi], default=0.0)
    r = {k: migliore(v) for k, v in DPI_CLASSI.items()}
    r['persona'] = migliore(PERSONA)
    r['mani_nude'] = migliore(['hands'])
    return r


# ---------------------------------------------------------------- hardware
class Semaforo:
    """LED verde/giallo/rosso, cicalino attivo e pulsante. Senza GPIO stampa nel terminale."""

    def __init__(self, pin, simulato=False):
        self.sim = simulato
        if not simulato:
            try:
                from gpiozero import LED, Buzzer, Button
                self.verde, self.giallo, self.rosso = LED(pin['verde']), LED(pin['giallo']), LED(pin['rosso'])
                self.cicalino = Buzzer(pin['cicalino'])
                self.pulsante = Button(pin['pulsante'], bounce_time=0.05)
            except Exception as e:  # non siamo su un Raspberry Pi
                print(f'[GPIO] non disponibile ({e}): uso la simulazione')
                self.sim = True
        self.stato = None

    def mostra(self, stato):
        if stato == self.stato:
            return
        self.stato = stato
        if self.sim:
            print({'attesa': '⚪ attesa', 'controllo': '🟡 controllo', 'ok': '🟢 OK', 'stop': '🔴 STOP'}[stato])
            return
        self.verde.value = stato == 'ok'
        self.giallo.value = stato == 'controllo'
        self.rosso.value = stato == 'stop'
        if stato == 'attesa':
            self.giallo.blink(0.08, 2.9)        # respiro lento: il varco è acceso
        if stato == 'ok':
            self.cicalino.beep(0.08, 0.1, n=1)
        elif stato == 'stop':
            self.cicalino.beep(0.25, 0.15, n=3)

    def al_pulsante(self, funzione):
        if not self.sim:
            self.pulsante.when_pressed = funzione

    def spegni(self):
        if not self.sim:
            for d in (self.verde, self.giallo, self.rosso, self.cicalino):
                d.off()


# ---------------------------------------------------------------- varco
class Varco:
    def __init__(self, cfg, semaforo):
        self.cfg = cfg
        self.sem = semaforo
        self.area = cfg['area']
        self.stato = 'attesa'
        self.finestra = deque(maxlen=cfg['fotogrammi_controllo'])
        self.t_esito = 0.0
        self.t_ultima_persona = 0.0
        self.ultimo = {'mancanti': [], 'dpi': {}}
        self.contatori = {'ok': 0, 'stop': 0}
        self.eventi = deque(maxlen=100)
        self.fps = 0.0
        self.lock = threading.Lock()
        self.log = QUI / 'dati' / 'eventi.csv'
        self.log.parent.mkdir(exist_ok=True)
        if not self.log.exists():
            self.log.write_text('ora,area,esito,mancanti,casco,occhiali,guanti,camice\n')
        self.sem.mostra('attesa')

    @property
    def richiesti(self):
        return self.cfg['aree'][self.area]['richiesti']

    def cambia_area(self):
        nomi = list(self.cfg['aree'])
        with self.lock:
            self.area = nomi[(nomi.index(self.area) + 1) % len(nomi)]
            self.finestra.clear()
        print('Area:', self.cfg['aree'][self.area]['nome'])

    def passo(self, dpi, ora):
        """Aggiorna la macchina a stati con il risultato di un fotogramma."""
        c = self.cfg
        persona = dpi['persona'] > 0
        if persona:
            self.t_ultima_persona = ora
        with self.lock:
            if self.stato in ('ok', 'stop'):
                # tiene l'esito per qualche secondo, poi aspetta che la persona se ne vada
                if ora - self.t_esito > c['secondi_esito'] and ora - self.t_ultima_persona > c['secondi_assenza']:
                    self._vai('attesa')
                return
            if not persona:
                if self.stato == 'controllo' and ora - self.t_ultima_persona > c['secondi_assenza']:
                    self.finestra.clear()
                    self._vai('attesa')
                return
            self._vai('controllo')
            self.finestra.append(dpi)
            if len(self.finestra) < self.finestra.maxlen:
                return
            # un DPI è presente se supera la soglia in almeno metà dei fotogrammi
            mancanti = [k for k in self.richiesti
                        if sum(f[k] >= c['soglia_dpi'] for f in self.finestra) * 2 < len(self.finestra)]
            media = {k: round(float(np.mean([f[k] for f in self.finestra])), 2) for k in DPI_CLASSI}
            esito = 'stop' if mancanti else 'ok'
            self.ultimo = {'mancanti': mancanti, 'dpi': media}
            self.contatori[esito] += 1
            ev = {'ora': datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'area': self.area, 'esito': esito,
                  'mancanti': [NOMI_IT[m] for m in mancanti]}
            self.eventi.appendleft(ev)
            with self.log.open('a', newline='') as f:
                csv.writer(f).writerow([ev['ora'], self.area, esito, ' '.join(mancanti),
                                        media['helmet'], media['glasses'], media['gloves'], media['coat']])
            self.finestra.clear()
            self.t_esito = ora
            self._vai(esito)

    def _vai(self, stato):
        self.stato = stato
        self.sem.mostra(stato)

    def istantanea(self):
        with self.lock:
            return {'stato': self.stato, 'area': self.area, 'nome_area': self.cfg['aree'][self.area]['nome'],
                    'richiesti': [NOMI_IT[r] for r in self.richiesti],
                    'mancanti': [NOMI_IT[m] for m in self.ultimo['mancanti']], 'dpi': self.ultimo['dpi'],
                    'contatori': self.contatori, 'eventi': list(self.eventi)[:20], 'fps': round(self.fps, 1)}


# ---------------------------------------------------------------- pannello web
def avvia_web(varco, cfg, ultimo_jpg):
    pagina = (QUI / 'web' / 'index.html').read_bytes()

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _invia(self, corpo, tipo='application/json', codice=200):
            self.send_response(codice)
            self.send_header('Content-Type', tipo)
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(corpo)

        def do_GET(self):
            if self.path in ('/', '/index.html'):
                return self._invia(pagina, 'text/html; charset=utf-8')
            if self.path == '/api/stato':
                return self._invia(json.dumps(varco.istantanea()).encode())
            if self.path == '/anteprima.jpg' and cfg['anteprima_web'] and ultimo_jpg[0] is not None:
                return self._invia(ultimo_jpg[0], 'image/jpeg')
            self._invia(b'{}', codice=404)

        def do_POST(self):
            if self.path == '/api/area':
                varco.cambia_area()
                return self._invia(json.dumps(varco.istantanea()).encode())
            self._invia(b'{}', codice=404)

    srv = ThreadingHTTPServer(('0.0.0.0', cfg['porta_web']), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    print(f"Pannello: http://<ip-del-raspberry>:{cfg['porta_web']}")


def disegna(frame, scatole, stato):
    colori = {'ok': (80, 220, 60), 'stop': (60, 50, 230), 'controllo': (0, 200, 255), 'attesa': (200, 200, 200)}
    for s in scatole:
        if s['nome'] in ('person', 'foot', 'shoes', 'ear', 'tool'):
            continue
        x, y, w, h = map(int, (s['x'], s['y'], s['w'], s['h']))
        c = (80, 220, 60) if s['nome'] not in ('hands', 'head', 'face') else (0, 165, 255)
        cv2.rectangle(frame, (x, y), (x + w, y + h), c, 2)
        cv2.putText(frame, f"{s['nome']} {s['p']:.2f}", (x, max(12, y - 4)), cv2.FONT_HERSHEY_SIMPLEX, 0.45, c, 1)
    cv2.rectangle(frame, (0, 0), (frame.shape[1], 6), colori[stato], -1)
    return frame


# ---------------------------------------------------------------- avvio
def prova_immagini(cartella, rilevatore, cfg):
    richiesti = cfg['aree'][cfg['area']]['richiesti']
    print(f"Area: {cfg['aree'][cfg['area']]['nome']} · richiesti: {', '.join(NOMI_IT[r] for r in richiesti)}")
    for p in sorted(Path(cartella).iterdir()):
        img = cv2.imread(str(p))
        if img is None:
            continue
        t = time.perf_counter()
        scatole = rilevatore(img, cfg['soglia_rilevamento'])
        ms = (time.perf_counter() - t) * 1000
        dpi = dpi_da_scatole(scatole)
        manca = [NOMI_IT[k] for k in richiesti if dpi[k] < cfg['soglia_dpi']]
        esito = 'nessuna persona' if not dpi['persona'] else ('OK' if not manca else 'STOP, manca: ' + ', '.join(manca))
        trovati = ', '.join(f"{s['nome']} {s['p']:.2f}" for s in scatole[:8])
        print(f'{p.name:28s} {ms:6.0f} ms  {esito:40s} [{trovati}]')


def main():
    ap = argparse.ArgumentParser(description='SafeZone · varco DPI')
    ap.add_argument('--config', default=str(QUI / 'config.json'))
    ap.add_argument('--immagini', help='prova il modello su una cartella di foto e termina')
    ap.add_argument('--senza-gpio', action='store_true', help='simula LED e cicalino')
    ap.add_argument('--raccolta', action='store_true',
                    help='salva un fotogramma al secondo in dati/raccolta (SOLO con consenso scritto)')
    a = ap.parse_args()
    cfg = json.loads(Path(a.config).read_text())
    modello = Path(cfg['modello'])
    if not modello.is_absolute():
        modello = QUI / modello
    ril = Rilevatore(modello, cfg['thread'])
    if a.immagini:
        return prova_immagini(a.immagini, ril, cfg)

    sem = Semaforo(cfg['gpio'], a.senza_gpio)
    varco = Varco(cfg, sem)
    sem.al_pulsante(varco.cambia_area)
    ultimo_jpg = [None]
    avvia_web(varco, cfg, ultimo_jpg)

    cam = cv2.VideoCapture(cfg['camera'], cv2.CAP_V4L2 if sys.platform.startswith('linux') else cv2.CAP_ANY)
    cam.set(cv2.CAP_PROP_FRAME_WIDTH, cfg['larghezza_camera'])
    cam.set(cv2.CAP_PROP_FRAME_HEIGHT, cfg['altezza_camera'])
    cam.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    if not cam.isOpened():
        sys.exit('Webcam non trovata: controlla il cavo USB e il numero "camera" in config.json')

    raccolta = (a.raccolta or cfg['raccolta_dati'])
    if raccolta:
        (QUI / 'dati' / 'raccolta').mkdir(parents=True, exist_ok=True)
        print('ATTENZIONE: raccolta dati attiva, le foto vengono salvate in dati/raccolta')
    t_salva = 0.0
    print('Varco attivo. Ctrl+C per uscire.')
    try:
        while True:
            ok, frame = cam.read()
            if not ok:
                time.sleep(0.2)
                continue
            t0 = time.perf_counter()
            scatole = ril(frame, cfg['soglia_rilevamento'])
            varco.passo(dpi_da_scatole(scatole), time.monotonic())
            varco.fps = 0.8 * varco.fps + 0.2 / max(1e-3, time.perf_counter() - t0)
            if raccolta and time.monotonic() - t_salva > 1 and dpi_da_scatole(scatole)['persona']:
                t_salva = time.monotonic()
                cv2.imwrite(str(QUI / 'dati' / 'raccolta' / f'{datetime.now():%Y%m%d_%H%M%S}.jpg'), frame)
            if cfg['anteprima_web']:
                ultimo_jpg[0] = cv2.imencode('.jpg', disegna(frame, scatole, varco.stato),
                                             [cv2.IMWRITE_JPEG_QUALITY, 70])[1].tobytes()
    except KeyboardInterrupt:
        pass
    finally:
        cam.release()
        sem.spegni()


if __name__ == '__main__':
    main()
