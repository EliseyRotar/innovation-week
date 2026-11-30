// Texture generate al volo con <canvas>: strisce di pericolo, cartelli, schermo del varco.
import * as THREE from 'three';

function tex(canvas, { repeat } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

export function hazardStripes(repeat = [4, 1]) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#FFC400'; g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#111418';
  for (let x = -64; x < 320; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 64); g.lineTo(x + 64, 0); g.lineTo(x + 32, 0); g.closePath(); g.fill(); }
  return tex(c, { repeat });
}

export function signTexture({ title, lines = [], bg = '#0B1F3A', fg = '#FFFFFF', accent = '#FFC400', w = 1024, h = 512 }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = accent; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18);
  g.fillStyle = fg; g.font = `800 ${Math.round(h * 0.2)}px Archivo, Arial, sans-serif`; g.textBaseline = 'top';
  g.fillText(title, 48, h * 0.16);
  g.font = `600 ${Math.round(h * 0.11)}px Arial, sans-serif`; g.fillStyle = accent;
  lines.forEach((l, i) => g.fillText(l, 48, h * 0.46 + i * h * 0.15));
  return tex(c);
}

// Schermo del varco: stato "ok" o "stop"
export function gateScreen(state = 'ok') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const g = c.getContext('2d');
  const ok = state === 'ok';
  g.fillStyle = '#07152A'; g.fillRect(0, 0, 512, 320);
  g.fillStyle = ok ? '#1F8A4C' : '#C8102E'; g.fillRect(0, 0, 512, 70);
  g.fillStyle = '#fff'; g.font = '800 40px Arial, sans-serif'; g.textBaseline = 'middle';
  g.fillText(ok ? 'ACCESSO OK' : 'MANCA UN DPI', 24, 36);
  const items = [['Casco', true], ['Occhiali', true], ['Guanti', ok]];
  items.forEach(([n, v], i) => {
    const y = 120 + i * 62;
    g.fillStyle = v ? '#1F8A4C' : '#C8102E';
    g.beginPath(); g.arc(44, y, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
    if (v) { g.moveTo(35, y); g.lineTo(42, y + 8); g.lineTo(54, y - 8); } else { g.moveTo(37, y - 7); g.lineTo(51, y + 7); g.moveTo(51, y - 7); g.lineTo(37, y + 7); }
    g.stroke();
    g.fillStyle = '#E6ECF5'; g.font = '700 34px Arial, sans-serif'; g.fillText(n, 82, y + 2);
  });
  g.fillStyle = '#FFC400'; g.font = '700 22px Arial, sans-serif'; g.fillText('SafeZone · varco 01', 300, 292);
  return tex(c);
}

// Etichetta di una scheda tecnica / pittogramma su sfondo bianco (per fusti e taniche)
export function drumLabel(ghsImg, name) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#F7F7F2'; g.fillRect(0, 0, 512, 384);
  g.drawImage(ghsImg, 20, 60, 220, 220);
  g.fillStyle = '#111'; g.font = '800 46px Arial, sans-serif'; g.fillText(name, 250, 130);
  g.font = '600 26px Arial, sans-serif'; g.fillStyle = '#444';
  g.fillText('PERICOLO', 250, 180); g.fillText('Leggere la SDS', 250, 220);
  g.fillStyle = '#C8102E'; g.fillRect(0, 0, 512, 22);
  return tex(c);
}
