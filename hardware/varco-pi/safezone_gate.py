#!/usr/bin/env python3
"""SafeZone · programma del varco (Raspberry Pi 5, funziona anche su Pi 4 e su PC).

Flusso al varco:
  1. (facoltativo o obbligatorio) la persona appoggia il badge → controllo abilitazione all'area
  2. lo schermo dice "Alza le mani" e la telecamera controlla i DPI richiesti dall'area
     (più quelli del prodotto con cui si lavora, se scelto in "Emergenza prodotto")
  3. esito: VERDE "Marco, puoi entrare" / ROSSO "Mancano: occhiali"
Il programma salva solo eventi (ora, area, badge, esito, DPI mancanti). Mai immagini,
tranne in modalità raccolta dati (--raccolta), da usare solo con liberatoria firmata.

Uso:
  python3 safezone_gate.py                  avvio normale
  python3 safezone_gate.py --immagini DIR   prova il modello su una cartella di foto e termina
  python3 safezone_gate.py --senza-camera   avvia schermo e pannello senza telecamera (prove UI)
"""
import argparse
import csv
import hashlib
import json
import os
import secrets
import sys
import threading
import time
from collections import deque
from datetime import datetime, timedelta
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

import numpy as np

QUI = Path(__file__).resolve().parent
DATI = QUI / 'dati'
CLASSI = ['person', 'ear', 'ear-mufs', 'face', 'face-guard', 'face-mask', 'foot', 'tool', 'glasses',
          'gloves', 'helmet', 'hands', 'head', 'medical-suit', 'shoes', 'safety-suit', 'safety-vest']
# DPI "logico" -> classi del modello SH17
DPI_CLASSI = {
    'helmet': ['helmet'],
    'glasses': ['glasses', 'face-guard'],
    'gloves': ['gloves'],
    'coat': ['medical-suit', 'safety-suit'],
    'vest': ['safety-vest'],
    'mask': ['face-mask'],
    'earmuffs': ['ear-mufs'],
}
NOMI = {
    'it': {'helmet': 'casco', 'glasses': 'occhiali', 'gloves': 'guanti', 'coat': 'camice', 'vest': 'gilet alta visibilità',
           'mask': 'mascherina', 'earmuffs': 'cuffie'},
    'en': {'helmet': 'helmet', 'glasses': 'goggles', 'gloves': 'gloves', 'coat': 'lab coat', 'vest': 'hi-vis vest',
           'mask': 'mask', 'earmuffs': 'ear muffs'},
}
PERSONA = ['person', 'head', 'face']


def ora():
    return datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def leggi_json(p, predefinito):
    try:
        return json.loads(Path(p).read_text(encoding='utf-8'))
    except (FileNotFoundError, json.JSONDecodeError):
        return predefinito


def scrivi_json(p, dati):
    tmp = Path(str(p) + '.tmp')
    tmp.write_text(json.dumps(dati, ensure_ascii=False, indent=1), encoding='utf-8')
    tmp.replace(p)


# ================================================================ RILEVATORE (YOLO SH17, ONNX)
class Rilevatore:
    def __init__(self, percorso, thread=4):
        import onnxruntime as ort
        opz = ort.SessionOptions()
        opz.intra_op_num_threads = thread
        opz.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        self.s = ort.InferenceSession(str(percorso), opz, providers=['CPUExecutionProvider'])
        self.ingresso = self.s.get_inputs()[0].name
        self.lato = self.s.get_inputs()[0].shape[2]

    def __call__(self, bgr, soglia=0.3):
        import cv2
        h, w = bgr.shape[:2]
        k = min(self.lato / w, self.lato / h)
        nw, nh = round(w * k), round(h * k)
        px, py = (self.lato - nw) // 2, (self.lato - nh) // 2
        tela = np.full((self.lato, self.lato, 3), 114, np.uint8)
        tela[py:py + nh, px:px + nw] = cv2.resize(bgr, (nw, nh), interpolation=cv2.INTER_LINEAR)
        x = cv2.cvtColor(tela, cv2.COLOR_BGR2RGB).transpose(2, 0, 1)[None].astype(np.float32) / 255
        out = self.s.run(None, {self.ingresso: x})[0][0]   # (4 + classi, ancore)
        punt = out[4:]
        cls = punt.argmax(0)
        best = punt[cls, np.arange(punt.shape[1])]
        m = best >= soglia
        if not m.any():
            return []
        cx, cy, bw, bh = out[0, m], out[1, m], out[2, m], out[3, m]
        sc = [dict(nome=CLASSI[c], p=float(p), x=float((a - c2 / 2 - px) / k), y=float((b - d / 2 - py) / k),
                   w=float(c2 / k), h=float(d / k)) for c, p, a, b, c2, d in zip(cls[m], best[m], cx, cy, bw, bh)]
        return nms(sc, 0.45)


def iou(a, b):
    x1, y1 = max(a['x'], b['x']), max(a['y'], b['y'])
    x2, y2 = min(a['x'] + a['w'], b['x'] + b['w']), min(a['y'] + a['h'], b['y'] + b['h'])
    inter = max(0, x2 - x1) * max(0, y2 - y1)
    return inter / (a['w'] * a['h'] + b['w'] * b['h'] - inter + 1e-6)


def nms(sc, t):
    sc.sort(key=lambda s: -s['p'])
    tenute = []
    for s in sc:
        if not any(k['nome'] == s['nome'] and iou(k, s) > t for k in tenute):
            tenute.append(s)
    return tenute


def dpi_da_scatole(sc):
    def migliore(nomi):
        return max([s['p'] for s in sc if s['nome'] in nomi], default=0.0)
    r = {k: migliore(v) for k, v in DPI_CLASSI.items()}
    r['persona'] = migliore(PERSONA)
    return r


# ================================================================ TELECAMERA
class Telecamera:
    """Camera Module 3 con picamera2 (Raspberry Pi); altrimenti webcam USB con OpenCV."""

    def __init__(self, cfg):
        self.pc = None
        self.cap = None
        try:
            from picamera2 import Picamera2
            self.pc = Picamera2()
            conf = self.pc.create_video_configuration(
                main={'size': (cfg['larghezza_camera'], cfg['altezza_camera']), 'format': 'RGB888'})
            self.pc.configure(conf)
            self.pc.start()
            try:
                self.pc.set_controls({'AfMode': 2})  # autofocus continuo
            except Exception:
                pass
            print('[camera] Camera Module via picamera2')
        except Exception:
            import cv2
            self.cap = cv2.VideoCapture(cfg['camera'])
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, cfg['larghezza_camera'])
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, cfg['altezza_camera'])
            self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
            if not self.cap.isOpened():
                raise RuntimeError('Telecamera non trovata: controlla il cavo e "camera" in config.json')
            print('[camera] webcam USB via OpenCV')

    def leggi(self):
        if self.pc:
            return self.pc.capture_array()   # già BGR con formato RGB888 di libcamera
        ok, f = self.cap.read()
        return f if ok else None

    def chiudi(self):
        if self.pc:
            self.pc.stop()
        if self.cap:
            self.cap.release()


# ================================================================ LUCI (Arduino via USB)
class Luci:
    """Manda all'Arduino una parola per riga: ATTESA, SCAN, OK, STOP, NEGATO.
    L'Arduino comanda le strisce LED e il cicalino (vedi arduino/safezone_luci.ino)."""

    def __init__(self, porta='auto'):
        self.ser = None
        self.ultimo = None
        try:
            import serial
            import serial.tools.list_ports as lp
            if porta == 'auto':
                cand = [p.device for p in lp.comports() if 'USB' in p.device or 'ACM' in p.device]
                porta = cand[0] if cand else None
            if porta:
                self.ser = serial.Serial(porta, 115200, timeout=0.1)
                time.sleep(2)  # l'Arduino si riavvia all'apertura della seriale
                print(f'[luci] Arduino su {porta}')
        except Exception as e:
            print(f'[luci] Arduino non trovato ({e}): luci simulate nel terminale')

    def mostra(self, stato):
        if stato == self.ultimo:
            return
        self.ultimo = stato
        if self.ser:
            try:
                self.ser.write((stato.upper() + '\n').encode())
            except Exception as e:
                print('[luci] errore seriale:', e)
        else:
            print({'attesa': '⚪', 'badge': '🔵', 'controllo': '🟡', 'ok': '🟢', 'stop': '🔴', 'negato': '⛔'}.get(stato, '?'), stato)


# ================================================================ ARCHIVIO (badge, eventi, quasi incidenti, utenti)
class Archivio:
    def __init__(self, giorni):
        DATI.mkdir(exist_ok=True)
        self.lock = threading.Lock()
        self.f_badge = DATI / 'badge.json'
        self.f_eventi = DATI / 'eventi.csv'
        self.f_qi = DATI / 'quasi_incidenti.csv'
        self.f_utenti = DATI / 'utenti.json'
        if not self.f_badge.exists():
            scrivi_json(self.f_badge, {
                'DEMO0001': {'nome': 'Operatore Demo', 'profilo': 'dipendente', 'aree': ['lab', 'magazzino', 'travaso', 'cantiere'], 'scadenza': None},
                'VIS00045': {'nome': 'Visitatore 45', 'profilo': 'visitatore', 'aree': ['lab'], 'scadenza': None},
            })
        if not self.f_eventi.exists():
            self.f_eventi.write_text('ora,area,badge,nome,profilo,esito,mancanti\n', encoding='utf-8')
        if not self.f_qi.exists():
            self.f_qi.write_text('ora,area,categoria,badge,nota\n', encoding='utf-8')
        if not self.f_utenti.exists():
            self._crea_utenti()
        self._pulisci(giorni)

    # --- utenti del pannello (ruoli): password salvate solo come hash
    def _crea_utenti(self):
        utenti = {}
        print('\n=== PRIMO AVVIO: password del pannello (annotatele, non vengono più mostrate) ===')
        for nome, ruolo in (('rspp', 'rspp'), ('portineria', 'portineria')):
            pw = secrets.token_urlsafe(8)
            sale = secrets.token_hex(8)
            utenti[nome] = {'ruolo': ruolo, 'sale': sale, 'hash': hashlib.sha256((sale + pw).encode()).hexdigest()}
            print(f'  utente "{nome}"  password: {pw}')
        print('================================================================================\n')
        scrivi_json(self.f_utenti, utenti)

    def verifica(self, utente, pw):
        u = leggi_json(self.f_utenti, {}).get(utente)
        if u and secrets.compare_digest(u['hash'], hashlib.sha256((u['sale'] + pw).encode()).hexdigest()):
            return u['ruolo']
        return None

    def _pulisci(self, giorni):
        """Conserva gli eventi solo per N giorni (minimizzazione dei dati, GDPR)."""
        limite = (datetime.now() - timedelta(days=giorni)).strftime('%Y-%m-%d')
        for f in (self.f_eventi,):
            righe = f.read_text(encoding='utf-8').splitlines()
            tenute = [righe[0]] + [r for r in righe[1:] if r[:10] >= limite]
            if len(tenute) != len(righe):
                f.write_text('\n'.join(tenute) + '\n', encoding='utf-8')

    # --- badge
    def badge(self):
        return leggi_json(self.f_badge, {})

    def cerca_badge(self, codice):
        b = self.badge().get(codice)
        if b and b.get('scadenza') and b['scadenza'] < datetime.now().strftime('%Y-%m-%d'):
            return dict(b, scaduto=True)
        return b

    def salva_badge(self, codice, dati):
        with self.lock:
            tutti = self.badge()
            if dati is None:
                tutti.pop(codice, None)
            else:
                tutti[codice] = dati
            scrivi_json(self.f_badge, tutti)

    # --- eventi e quasi incidenti
    def evento(self, area, badge, nome, profilo, esito, mancanti):
        with self.lock, self.f_eventi.open('a', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow([ora(), area, badge or '', nome or '', profilo or '', esito, ' '.join(mancanti)])

    def quasi_incidente(self, area, categoria, badge, nota):
        with self.lock, self.f_qi.open('a', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow([ora(), area, categoria, badge or 'anonimo', nota[:500]])

    @staticmethod
    def leggi_csv(f, n=200):
        with f.open(encoding='utf-8') as fh:
            righe = list(csv.DictReader(fh))
        return righe[-n:][::-1]


# ================================================================ SOSTANZE (emergenza prodotto)
def carica_sostanze():
    d = leggi_json(QUI / 'risorse' / 'sostanze.json', {'SOSTANZE': [], 'GHS': {}, 'SEZIONI': {}})
    for s in d['SOSTANZE']:   # dai DPI scritti nella scheda ricava i DPI che il varco sa controllare
        testo = ' '.join(s.get('dpi', []) + [s.get('sez', {}).get('8', '')]).lower()
        s['dpi_varco'] = [k for k, parole in (('glasses', ('occhial', 'visiera')), ('gloves', ('guant',)),
                                             ('coat', ('camice', 'indumenti', 'tuta')), ('mask', ('maschera', 'respirator')))
                          if any(p in testo for p in parole)]
    return d


# ================================================================ VARCO (macchina a stati)
class Varco:
    """Stati: attesa → (badge) → controllo → ok | stop ; oppure negato (badge non abilitato)."""

    def __init__(self, cfg, archivio, luci, sostanze):
        self.cfg, self.arch, self.luci, self.sost = cfg, archivio, luci, sostanze
        self.area = cfg['area']
        self.lingua = 'it'
        self.stato = 'attesa'
        self.finestra = deque(maxlen=cfg['fotogrammi_controllo'])
        self.persona = None          # {'badge','nome','profilo'} dopo il badge
        self.prodotto = None         # id sostanza con cui si lavora (aggiunge DPI)
        self.t_stato = time.monotonic()
        self.t_ultima_persona = 0.0
        self.ultimo = {'mancanti': [], 'dpi': {}, 'msg': ''}
        self.contatori = {'ok': 0, 'stop': 0, 'negato': 0}
        self.fps = 0.0
        self.lock = threading.RLock()
        self._vai('attesa')

    # --- requisiti
    def richiesti(self):
        r = list(self.cfg['aree'][self.area]['richiesti'])
        if self.prodotto:
            s = next((x for x in self.sost['SOSTANZE'] if x['id'] == self.prodotto), None)
            for k in (s or {}).get('dpi_varco', []):
                if k not in r:
                    r.append(k)
        return r

    def _vai(self, stato, msg='', adesso=None):
        self.stato = stato
        self.t_stato = time.monotonic() if adesso is None else adesso
        self.ultimo['msg'] = msg
        self.luci.mostra(stato)

    # --- comandi dallo schermo / pannello
    def badge(self, codice):
        with self.lock:
            codice = codice.strip().upper()
            b = self.arch.cerca_badge(codice)
            if not b:
                return self._nega(codice, None, 'Badge non riconosciuto')
            if b.get('scaduto'):
                return self._nega(codice, b, 'Badge scaduto: passa dalla portineria')
            if self.area not in b.get('aree', []):
                return self._nega(codice, b, f"Non sei abilitato all'area {self.cfg['aree'][self.area]['nome']}")
            self.persona = {'badge': codice, 'nome': b['nome'], 'profilo': b.get('profilo', '')}
            self.finestra.clear()
            self._vai('controllo', f"Ciao {b['nome'].split()[0]}")
            return True

    def _nega(self, codice, b, msg):
        self.contatori['negato'] += 1
        self.arch.evento(self.area, codice, (b or {}).get('nome'), (b or {}).get('profilo'), 'negato', [])
        self.persona = None
        self._vai('negato', msg)
        return False

    def imposta_area(self, area):
        with self.lock:
            if area in self.cfg['aree']:
                self.area = area
                self.finestra.clear()
                self._vai('attesa')

    def imposta_prodotto(self, pid):
        with self.lock:
            self.prodotto = pid or None

    # --- un fotogramma analizzato
    def passo(self, dpi, adesso):
        c = self.cfg
        with self.lock:
            persona = dpi['persona'] > 0
            if persona:
                self.t_ultima_persona = adesso
            dt = adesso - self.t_stato
            if self.stato in ('ok', 'stop', 'negato'):
                if dt > c['secondi_esito'] and (adesso - self.t_ultima_persona > c['secondi_assenza'] or self.stato == 'negato'):
                    self.persona = None
                    self._vai('attesa', adesso=adesso)
                return
            if self.stato == 'attesa':
                if persona and not c['badge_obbligatorio']:
                    self.finestra.clear()
                    self._vai('controllo', adesso=adesso)
                return
            # stato = controllo
            if not persona:
                if dt > c['secondi_attesa_persona'] or (not self.persona and adesso - self.t_ultima_persona > c['secondi_assenza']):
                    self.persona = None
                    self._vai('attesa', adesso=adesso)
                return
            self.finestra.append(dpi)
            if len(self.finestra) < self.finestra.maxlen:
                return
            req = self.richiesti()
            # presente se supera la soglia in almeno metà dei fotogrammi
            manc = [k for k in req if sum(f[k] >= c['soglia_dpi'] for f in self.finestra) * 2 < len(self.finestra)]
            self.ultimo['dpi'] = {k: round(float(np.mean([f[k] for f in self.finestra])), 2) for k in DPI_CLASSI}
            self.ultimo['mancanti'] = manc
            esito = 'stop' if manc else 'ok'
            self.contatori[esito] += 1
            p = self.persona or {}
            self.arch.evento(self.area, p.get('badge'), p.get('nome'), p.get('profilo'), esito, manc)
            self.finestra.clear()
            nome = (p.get('nome') or '').split(' ')[0]
            msg = (f'{nome}, puoi entrare' if nome else 'Puoi entrare') if esito == 'ok' else \
                'Mancano: ' + ', '.join(NOMI['it'][m] for m in manc)
            self._vai(esito, msg, adesso)

    def istantanea(self):
        with self.lock:
            req = self.richiesti()
            return {
                'varco': self.cfg['nome_varco'], 'stato': self.stato, 'msg': self.ultimo['msg'],
                'area': self.area, 'nome_area': self.cfg['aree'][self.area]['nome'],
                'aree': {k: v['nome'] for k, v in self.cfg['aree'].items()},
                'richiesti': [{'id': r, 'it': NOMI['it'][r], 'en': NOMI['en'][r],
                               'ok': r not in self.ultimo['mancanti'] if self.stato in ('ok', 'stop') else None} for r in req],
                'persona': (self.persona or {}).get('nome'),
                'prodotto': self.prodotto,
                'badge_obbligatorio': self.cfg['badge_obbligatorio'],
                'contatori': self.contatori, 'fps': round(self.fps, 1),
            }


# ================================================================ SERVER WEB (schermo + pannello RSPP)
SESSIONI = {}   # token -> (ruolo, scadenza)


def avvia_web(varco, arch, cfg, sost, ultimo_jpg):
    pagine = {'/': 'index.html', '/admin': 'admin.html'}

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _invia(self, corpo, tipo='application/json', codice=200, extra=None):
            if isinstance(corpo, (dict, list)):
                corpo = json.dumps(corpo, ensure_ascii=False).encode()
            self.send_response(codice)
            self.send_header('Content-Type', tipo)
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(corpo)

        def _corpo(self):
            n = int(self.headers.get('Content-Length') or 0)
            if n > 20000:
                return {}
            try:
                return json.loads(self.rfile.read(n) or b'{}')
            except json.JSONDecodeError:
                return {}

        def _ruolo(self):
            c = cookies.SimpleCookie(self.headers.get('Cookie', ''))
            t = c.get('sz') and c['sz'].value
            s = SESSIONI.get(t)
            if s and s[1] > time.time():
                return s[0]
            return None

        def _locale(self):
            return self.client_address[0] in ('127.0.0.1', '::1')

        def do_GET(self):
            p = urlparse(self.path).path
            if p in pagine:
                return self._invia((QUI / 'web' / pagine[p]).read_bytes(), 'text/html; charset=utf-8')
            if p.startswith('/web/') and p.endswith(('.svg', '.css', '.js', '.png')) and '..' not in p:
                f = QUI / p.lstrip('/')
                if f.exists():
                    tipo = {'svg': 'image/svg+xml', 'css': 'text/css', 'js': 'text/javascript', 'png': 'image/png'}[p.rsplit('.', 1)[1]]
                    return self._invia(f.read_bytes(), tipo)
            if p == '/api/stato':
                return self._invia(varco.istantanea())
            if p == '/api/sostanze':
                return self._invia(sost)
            if p == '/anteprima.jpg':
                # l'anteprima si vede solo sullo schermo del varco (localhost), non in rete
                if cfg['anteprima_web'] and ultimo_jpg[0] is not None and (self._locale() or self._ruolo() == 'rspp'):
                    return self._invia(ultimo_jpg[0], 'image/jpeg')
                return self._invia(b'', 'image/jpeg', 404)
            ruolo = self._ruolo()
            if p == '/api/admin/io':
                return self._invia({'ruolo': ruolo})
            if p == '/api/admin/eventi' and ruolo == 'rspp':
                return self._invia(Archivio.leggi_csv(arch.f_eventi))
            if p == '/api/admin/quasi-incidenti' and ruolo == 'rspp':
                return self._invia(Archivio.leggi_csv(arch.f_qi))
            if p == '/api/admin/badge' and ruolo in ('rspp', 'portineria'):
                return self._invia(arch.badge())
            if p in ('/api/admin/eventi.csv', '/api/admin/quasi-incidenti.csv') and ruolo == 'rspp':
                f = arch.f_eventi if 'eventi' in p else arch.f_qi
                return self._invia(f.read_bytes(), 'text/csv; charset=utf-8',
                                   extra={'Content-Disposition': f'attachment; filename="{f.name}"'})
            if p.startswith('/api/admin/'):
                return self._invia({'errore': 'non autorizzato'}, codice=403)
            self._invia({'errore': 'non trovato'}, codice=404)

        def do_POST(self):
            p = urlparse(self.path).path
            d = self._corpo()
            if p == '/api/badge':
                ok = varco.badge(str(d.get('codice', ''))[:64])
                return self._invia({'ok': ok, **varco.istantanea()})
            if p == '/api/prodotto':
                varco.imposta_prodotto(d.get('id'))
                return self._invia(varco.istantanea())
            if p == '/api/lingua':
                varco.lingua = 'en' if d.get('lingua') == 'en' else 'it'
                return self._invia({'ok': True})
            if p == '/api/quasi-incidente':
                cat = str(d.get('categoria', 'altro'))[:40]
                arch.quasi_incidente(varco.area, cat, (varco.persona or {}).get('badge') if d.get('firma') else None,
                                     str(d.get('nota', '')))
                return self._invia({'ok': True})
            if p == '/api/login':
                ruolo = arch.verifica(str(d.get('utente', '')), str(d.get('password', '')))
                if not ruolo:
                    time.sleep(1)   # rallenta i tentativi
                    return self._invia({'ok': False}, codice=401)
                t = secrets.token_urlsafe(24)
                SESSIONI[t] = (ruolo, time.time() + 8 * 3600)
                return self._invia({'ok': True, 'ruolo': ruolo},
                                   extra={'Set-Cookie': f'sz={t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'})
            if p == '/api/logout':
                c = cookies.SimpleCookie(self.headers.get('Cookie', ''))
                SESSIONI.pop(c.get('sz') and c['sz'].value, None)
                return self._invia({'ok': True}, extra={'Set-Cookie': 'sz=; Path=/; Max-Age=0'})
            ruolo = self._ruolo()
            if p == '/api/admin/area' and ruolo == 'rspp':
                varco.imposta_area(d.get('area'))
                return self._invia(varco.istantanea())
            if p == '/api/admin/badge' and ruolo in ('rspp', 'portineria'):
                codice = str(d.get('codice', '')).strip().upper()[:64]
                if not codice:
                    return self._invia({'errore': 'codice mancante'}, codice=400)
                if d.get('elimina'):
                    arch.salva_badge(codice, None)
                else:
                    profilo = d.get('profilo', 'visitatore')
                    if ruolo == 'portineria' and profilo == 'dipendente':
                        return self._invia({'errore': 'la portineria gestisce solo visitatori e fornitori'}, codice=403)
                    arch.salva_badge(codice, {'nome': str(d.get('nome', ''))[:80], 'profilo': profilo,
                                              'aree': [a for a in d.get('aree', []) if a in cfg['aree']],
                                              'scadenza': d.get('scadenza') or None})
                return self._invia(arch.badge())
            self._invia({'errore': 'non autorizzato'}, codice=403)

    srv = ThreadingHTTPServer(('0.0.0.0', cfg['porta_web']), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    print(f"[web] schermo: http://localhost:{cfg['porta_web']}/   pannello RSPP: http://<ip-del-varco>:{cfg['porta_web']}/admin")
    return srv


def disegna(frame, scatole, stato):
    import cv2
    colori = {'ok': (80, 220, 60), 'stop': (60, 50, 230), 'controllo': (0, 200, 255)}
    for s in scatole:
        if s['nome'] in ('person', 'foot', 'shoes', 'ear', 'tool', 'face', 'head'):
            continue
        x, y, w, h = map(int, (s['x'], s['y'], s['w'], s['h']))
        col = (0, 165, 255) if s['nome'] == 'hands' else (80, 220, 60)
        cv2.rectangle(frame, (x, y), (x + w, y + h), col, 3)
        cv2.putText(frame, s['nome'], (x + 4, max(18, y - 6)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, col, 2)
    if stato in colori:
        cv2.rectangle(frame, (0, 0), (frame.shape[1] - 1, frame.shape[0] - 1), colori[stato], 8)
    return frame


# ================================================================ AVVIO
def prova_immagini(cartella, ril, cfg):
    import cv2
    for area, a in cfg['aree'].items():
        print(f"- {a['nome']}: {', '.join(NOMI['it'][r] for r in a['richiesti'])}")
    for p in sorted(Path(cartella).iterdir()):
        img = cv2.imread(str(p))
        if img is None:
            continue
        t = time.perf_counter()
        sc = ril(img, cfg['soglia_rilevamento'])
        ms = (time.perf_counter() - t) * 1000
        d = dpi_da_scatole(sc)
        visti = [NOMI['it'][k] for k in DPI_CLASSI if d[k] >= cfg['soglia_dpi']]
        print(f"{p.name:28s} {ms:5.0f} ms  persona={'sì' if d['persona'] else 'no'}  DPI visti: {', '.join(visti) or '-'}")


def main():
    ap = argparse.ArgumentParser(description='SafeZone · varco DPI')
    ap.add_argument('--config', default=str(QUI / 'config.json'))
    ap.add_argument('--immagini', help='prova il modello su una cartella di foto e termina')
    ap.add_argument('--senza-camera', action='store_true', help='solo schermo e pannello, senza telecamera')
    ap.add_argument('--raccolta', action='store_true', help='salva 1 foto/s in dati/raccolta (SOLO con liberatoria firmata)')
    a = ap.parse_args()
    cfg = json.loads(Path(a.config).read_text(encoding='utf-8'))
    modello = Path(cfg['modello'])
    modello = modello if modello.is_absolute() else QUI / modello

    if a.immagini:
        return prova_immagini(a.immagini, Rilevatore(modello, cfg['thread']), cfg)

    arch = Archivio(cfg['giorni_conservazione_eventi'])
    sost = carica_sostanze()
    varco = Varco(cfg, arch, Luci(cfg['arduino']), sost)
    ultimo_jpg = [None]
    avvia_web(varco, arch, cfg, sost, ultimo_jpg)

    if a.senza_camera:
        print('Modalità senza telecamera: solo schermo e pannello. Ctrl+C per uscire.')
        try:
            while True:
                varco.passo({k: 0.0 for k in list(DPI_CLASSI) + ['persona']}, time.monotonic())
                time.sleep(0.2)
        except KeyboardInterrupt:
            return

    import cv2
    ril = Rilevatore(modello, cfg['thread'])
    cam = Telecamera(cfg)
    raccolta = a.raccolta or cfg['raccolta_dati']
    if raccolta:
        (DATI / 'raccolta').mkdir(parents=True, exist_ok=True)
        print('ATTENZIONE: raccolta dati attiva, le foto vengono salvate in dati/raccolta')
    t_salva = 0.0
    print('Varco attivo. Ctrl+C per uscire.')
    try:
        while True:
            frame = cam.leggi()
            if frame is None:
                time.sleep(0.1)
                continue
            t0 = time.perf_counter()
            sc = ril(frame, cfg['soglia_rilevamento'])
            d = dpi_da_scatole(sc)
            varco.passo(d, time.monotonic())
            varco.fps = 0.8 * varco.fps + 0.2 / max(1e-3, time.perf_counter() - t0)
            if raccolta and d['persona'] and time.monotonic() - t_salva > 1:
                t_salva = time.monotonic()
                cv2.imwrite(str(DATI / 'raccolta' / f'{datetime.now():%Y%m%d_%H%M%S}.jpg'), frame)
            if cfg['anteprima_web']:
                small = cv2.resize(frame, (640, int(640 * frame.shape[0] / frame.shape[1])))
                k = 640 / frame.shape[1]
                sc_small = [dict(s, x=s['x'] * k, y=s['y'] * k, w=s['w'] * k, h=s['h'] * k) for s in sc]
                ultimo_jpg[0] = cv2.imencode('.jpg', disegna(small, sc_small, varco.stato), [cv2.IMWRITE_JPEG_QUALITY, 70])[1].tobytes()
    except KeyboardInterrupt:
        pass
    finally:
        cam.chiudi()
        varco.luci.mostra('attesa')


if __name__ == '__main__':
    main()
