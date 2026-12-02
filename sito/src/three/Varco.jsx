// La colonna SafeZone, modellata in codice con le stesse misure del prototipo vero
// (hardware/colonna/colonna.scad): 200 × 130 × 1600 mm, testa gialla con la telecamera,
// schermo touch 7" verticale, strisce LED sui due lati, retro in plexiglass fumé.
// Prop `explode` 0..1: vista esplosa. `state`: 'ok' | 'stop' | 'scan'. `labels`: etichette dei pezzi.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';
import { hazardStripes } from './canvasTextures.js';

const NAVY = '#0B1F3A';
const W = 0.2, D = 0.13, H = 1.6, T = 0.003, B = 0.006;
const SCREEN_Y = 1.456, HEX_Y = 1.186, BAND_Y = 0.266;
const LED_X = W / 2 - 0.004 - 0.0085, LED_L = H - 0.12, LED_Y0 = 0.06 + B;

function Part({ base, dir, explode, children, label, labels, labelSide = 'right', labelAt = [0, 0, 0] }) {
  const ref = useRef();
  useFrame(() => {
    if (!ref.current) return;
    const e = explode.current ?? explode;
    ref.current.position.set(base[0] + dir[0] * e, base[1] + dir[1] * e, base[2] + dir[2] * e);
  });
  return (
    <group ref={ref} position={base}>
      {children}
      {labels && label && (
        <Html position={[labelAt[0] + (labelSide === 'right' ? 0.14 : -0.14), labelAt[1], labelAt[2]]} center distanceFactor={1.6} zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}>
          <div className="part-label" data-side={labelSide}>{label}</div>
        </Html>
      )}
    </group>
  );
}

// Schermata verticale del varco (720 × 1280 come il Touch Display 2)
function screenTexture(state) {
  const c = document.createElement('canvas'); c.width = 360; c.height = 640;
  const g = c.getContext('2d');
  const ok = state === 'ok', scan = state === 'scan';
  const col = scan ? '#FFC400' : ok ? '#1F8A4C' : '#C8102E';
  g.fillStyle = '#07152A'; g.fillRect(0, 0, 360, 640);
  // finta inquadratura della telecamera
  const grd = g.createLinearGradient(0, 70, 0, 360); grd.addColorStop(0, '#1d2b40'); grd.addColorStop(1, '#0d1626');
  g.fillStyle = grd; g.fillRect(16, 70, 328, 290);
  g.fillStyle = '#2c3d57'; g.beginPath(); g.arc(180, 170, 46, 0, Math.PI * 2); g.fill();
  g.fillRect(110, 220, 140, 140);
  g.strokeStyle = '#3DFF8A'; g.lineWidth = 4; g.strokeRect(128, 118, 104, 50);
  g.strokeStyle = ok || scan ? '#3DFF8A' : '#FF2D4A'; g.strokeRect(78, 300, 60, 52); g.strokeRect(222, 300, 60, 52);
  g.fillStyle = '#FFC400'; g.font = '800 26px Arial, sans-serif'; g.textBaseline = 'middle';
  g.fillText('SafeZone · Laboratorio', 18, 36);
  const items = [['Occhiali', true], ['Guanti', ok || scan], ['Camice', true]];
  items.forEach(([n, v], i) => {
    const y = 400 + i * 52;
    g.fillStyle = v ? '#1F8A4C' : '#C8102E';
    g.beginPath(); g.arc(36, y, 16, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
    if (v) { g.moveTo(28, y); g.lineTo(34, y + 7); g.lineTo(45, y - 7); } else { g.moveTo(30, y - 6); g.lineTo(42, y + 6); g.moveTo(42, y - 6); g.lineTo(30, y + 6); }
    g.stroke();
    g.fillStyle = '#E6ECF5'; g.font = '700 28px Arial, sans-serif'; g.fillText(n, 66, y + 2);
  });
  g.fillStyle = col; g.fillRect(0, 556, 360, 84);
  g.fillStyle = scan ? '#0B1F3A' : '#fff'; g.font = '800 38px Arial, sans-serif'; g.textAlign = 'center';
  g.fillText(scan ? 'ALZA LE MANI' : ok ? 'PUOI ENTRARE' : 'MANCANO I GUANTI', 180, 600);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function hexShape(r) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; const p = [Math.cos(a) * r, Math.sin(a) * r]; i ? s.lineTo(...p) : s.moveTo(...p); }
  s.closePath();
  return s;
}

function RaspberryPi5() {
  // scheda 85 × 56 mm con Active Cooler
  const m = useMemo(() => ({
    pcb: new THREE.MeshStandardMaterial({ color: '#1E6B3A', roughness: 0.55 }),
    metal: new THREE.MeshStandardMaterial({ color: '#C9CED6', metalness: 0.9, roughness: 0.3 }),
    black: new THREE.MeshStandardMaterial({ color: '#15171A', roughness: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: '#D4A93A', metalness: 1, roughness: 0.25 }),
  }), []);
  return (
    <group>
      <mesh material={m.pcb}><boxGeometry args={[0.085, 0.056, 0.0016]} /></mesh>
      {/* Active Cooler */}
      <mesh material={m.metal} position={[-0.012, 0.0, 0.006]}><boxGeometry args={[0.042, 0.04, 0.009]} /></mesh>
      <mesh material={m.black} position={[-0.012, 0.0, 0.0108]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.014, 0.014, 0.001, 32]} /></mesh>
      {/* USB ed Ethernet */}
      <mesh material={m.metal} position={[0.039, 0.019, 0.008]}><boxGeometry args={[0.017, 0.013, 0.014]} /></mesh>
      <mesh material={m.metal} position={[0.039, 0.0, 0.008]}><boxGeometry args={[0.017, 0.013, 0.014]} /></mesh>
      <mesh material={m.metal} position={[0.039, -0.019, 0.007]}><boxGeometry args={[0.02, 0.016, 0.013]} /></mesh>
      {/* GPIO */}
      <mesh material={m.black} position={[0.0, 0.0235, 0.0025]}><boxGeometry args={[0.051, 0.005, 0.0025]} /></mesh>
      <mesh material={m.gold} position={[0.0, 0.0235, 0.005]}><boxGeometry args={[0.05, 0.004, 0.003]} /></mesh>
    </group>
  );
}

function LedStrip({ x, mat }) {
  return (
    <group position={[x, LED_Y0 + LED_L / 2, D / 2 + 0.004]}>
      <mesh><boxGeometry args={[0.017, LED_L, 0.008]} /><meshStandardMaterial color="#B8BEC7" metalness={0.85} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.0042]} material={mat}><boxGeometry args={[0.0146, LED_L, 0.001]} /></mesh>
    </group>
  );
}

export default function Varco({ explode = 0, state = 'ok', labels = false, partLabels = {}, ...props }) {
  const screenTex = useMemo(() => screenTexture(state), [state]);
  const stripes = useMemo(() => hazardStripes([3, 1]), []);
  const band = useMemo(() => hazardStripes([2, 1]), []);
  const mats = useMemo(() => ({
    shell: new THREE.MeshPhysicalMaterial({ color: NAVY, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: '#FFC400', roughness: 0.35, clearcoat: 0.6 }),
    steel: new THREE.MeshStandardMaterial({ color: '#3B424C', metalness: 0.8, roughness: 0.35 }),
    alu: new THREE.MeshStandardMaterial({ color: '#C3C8CF', metalness: 0.85, roughness: 0.32 }),
    rib: new THREE.MeshStandardMaterial({ color: '#2A2F37', roughness: 0.7 }),
    smoke: new THREE.MeshPhysicalMaterial({ color: '#1a1e24', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 1, depthWrite: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#0A0D12', metalness: 0.2, roughness: 0.05, clearcoat: 1 }),
    hex: new THREE.MeshStandardMaterial({ color: '#FFF6D6', emissive: '#FFC400', emissiveIntensity: 0.9, roughness: 0.4 }),
    nano: new THREE.MeshStandardMaterial({ color: '#1565C0', roughness: 0.5 }),
  }), []);
  const ledMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3DFF8A', emissive: '#3DFF8A', emissiveIntensity: 2.6, toneMapped: false }), []);
  const ledCol = state === 'ok' ? '#3DFF8A' : state === 'stop' ? '#FF2D4A' : '#FFC400';
  ledMat.color.set(ledCol); ledMat.emissive.set(ledCol);
  const hexGeo = useMemo(() => new THREE.ShapeGeometry(hexShape(0.034)), []);
  const e = explode;

  return (
    <group {...props}>
      {/* piastra in acciaio con la fascia di pericolo */}
      <Part base={[0, B / 2, 0]} dir={[0, -0.1, 0]} explode={e} labels={labels} label={partLabels.base} labelSide="left">
        <RoundedBox args={[0.42, B, 0.3]} radius={0.003} material={mats.steel} castShadow receiveShadow />
        <mesh position={[0, B / 2 + 0.0005, 0.125]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.4, 0.04]} /><meshStandardMaterial map={stripes} roughness={0.7} />
        </mesh>
      </Part>

      {/* telaio: spina in alluminio 20×40 e 5 coste stampate */}
      <group position={[0, B, 0]}>
        <mesh material={mats.alu} position={[0, H / 2, -0.005]}><boxGeometry args={[0.02, H, 0.04]} /></mesh>
        {[0, 0.4, 0.8, 1.2, H - 0.014].map((y) => (
          <mesh key={y} material={mats.rib} position={[0, y + 0.007, 0]}><boxGeometry args={[W - 2 * T, 0.014, D - 2 * T]} /></mesh>
        ))}
      </group>

      {/* fianchi in forex */}
      {[-1, 1].map((s) => (
        <Part key={s} base={[s * (W / 2 - T / 2), B + H / 2, 0]} dir={[s * 0.16, 0, 0]} explode={e}>
          <mesh material={mats.shell} castShadow><boxGeometry args={[T, H, D - 2 * T]} /></mesh>
        </Part>
      ))}

      {/* frontale: forex, strisce LED, cornice, esagono, fascia di pericolo */}
      <Part base={[0, B, 0]} dir={[0, 0, 0.42]} explode={e} labels={labels} label={partLabels.front} labelAt={[W / 2, 0.75, D / 2]}>
        <mesh material={mats.shell} position={[0, H / 2, D / 2 - T / 2]} castShadow><boxGeometry args={[W, H, T]} /></mesh>
        <LedStrip x={-LED_X} mat={ledMat} />
        <LedStrip x={LED_X} mat={ledMat} />
        <RoundedBox args={[0.144, 0.205, 0.006]} radius={0.008} smoothness={3} material={mats.shell} position={[0, SCREEN_Y - B, D / 2 + 0.003]} />
        <mesh position={[0, SCREEN_Y - B, D / 2 + 0.0062]}>
          <planeGeometry args={[0.087, 0.1546]} />
          <meshStandardMaterial map={screenTex} emissive="#ffffff" emissiveMap={screenTex} emissiveIntensity={0.95} toneMapped={false} />
        </mesh>
        <mesh geometry={hexGeo} material={mats.hex} position={[0, HEX_Y - B, D / 2 + 0.002]} />
        <mesh position={[0, BAND_Y - B, D / 2 + 0.0006]}>
          <planeGeometry args={[W - 0.05, 0.06]} /><meshStandardMaterial map={band} roughness={0.6} />
        </mesh>
      </Part>

      {/* Raspberry Pi 5 dietro lo schermo */}
      <Part base={[0, SCREEN_Y, D / 2 - 0.035]} dir={[0.36, 0.05, 0.12]} explode={e} labels={labels} label={partLabels.pi}>
        <group rotation={[0, Math.PI, Math.PI / 2]} scale={1.5}><RaspberryPi5 /></group>
      </Part>

      {/* vassoio con Arduino Nano e cicalino, visibile dal retro */}
      <Part base={[0, 0.77, -0.035]} dir={[-0.3, 0, -0.2]} explode={e} labels={labels} label={partLabels.tray} labelSide="left">
        <mesh material={mats.rib}><boxGeometry args={[0.15, 0.11, 0.003]} /></mesh>
        <mesh material={mats.nano} position={[-0.02, 0.02, -0.006]}><boxGeometry args={[0.043, 0.018, 0.004]} /></mesh>
        <mesh material={mats.rib} position={[0.045, 0.03, -0.006]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.009, 24]} /></mesh>
      </Part>

      {/* retro in plexiglass fumé */}
      <Part base={[0, B + H / 2, -D / 2 + T / 2]} dir={[0, 0, -0.42]} explode={e} labels={labels} label={partLabels.back} labelSide="left" labelAt={[-W / 2, 0.2, 0]}>
        <mesh material={mats.smoke} renderOrder={2}><boxGeometry args={[W, H, T]} /></mesh>
      </Part>

      {/* tappo e testa gialla con la telecamera */}
      <Part base={[0, B + H, 0]} dir={[0, 0.32, 0.1]} explode={e} labels={labels} label={partLabels.head} labelAt={[0.09, 0.08, 0]}>
        <RoundedBox args={[W, 0.006, D]} radius={0.002} material={mats.shell} position={[0, 0.003, 0]} />
        {[-1, 1].map((s) => <mesh key={s} material={mats.shell} position={[s * 0.095, 0.035, 0]}><boxGeometry args={[0.008, 0.06, 0.032]} /></mesh>)}
        <group position={[0, 0.058, 0]} rotation={[0.26, 0, 0]}>
          <RoundedBox args={[0.18, 0.072, 0.092]} radius={0.018} smoothness={4} material={mats.yellow} castShadow />
          <mesh position={[0, 0, 0.047]} rotation={[Math.PI / 2, 0, 0]} material={mats.glass}><cylinderGeometry args={[0.015, 0.015, 0.004, 40]} /></mesh>
          <mesh position={[0, 0, 0.0492]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.002, 32]} /><meshPhysicalMaterial color="#1b2a55" metalness={0.5} roughness={0} clearcoat={1} />
          </mesh>
          <mesh position={[0.06, 0.016, 0.047]}>
            <sphereGeometry args={[0.0028, 16, 16]} /><meshStandardMaterial color="#FF3B3B" emissive="#FF3B3B" emissiveIntensity={3} toneMapped={false} />
          </mesh>
        </group>
      </Part>
    </group>
  );
}
