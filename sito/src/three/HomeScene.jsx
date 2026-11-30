// Scena 3D della home: reparto + operatore + varco. La camera segue le tappe del tour
// (prop `stage`, numero continuo 0..3 dato dallo scroll) e si può ruotare trascinando.
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, PerformanceMonitor, AdaptiveDpr, useProgress } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, N8AO, SMAA } from '@react-three/postprocessing';
import * as THREE from 'three';
import Reparto from './Reparto.jsx';

const POSES = [
  { p: [-2.4, 1.55, 7.2], l: [0.2, 1.25, 1.6] },
  { p: [1.6, 1.7, -0.6], l: [4.6, 0.8, -4.0] },
  { p: [-1.6, 1.6, 0.4], l: [-4.6, 1.0, -4.0] },
  { p: [0.6, 1.9, -5.4], l: [0.5, 0.8, -9.6] },
];
const POSES_SM = [
  { p: [-0.6, 1.7, 9.4], l: [0, 1.3, 2.4] },
  { p: [2.2, 1.8, 0.4], l: [4.6, 0.8, -4.2] },
  { p: [-2.0, 1.7, 1.4], l: [-4.6, 1.0, -4.2] },
  { p: [0.6, 2.0, -4.6], l: [0.5, 0.8, -9.6] },
];
export const HOTSPOTS = [null, [4.4, 1.2, -4.3], [-4.45, 1.25, -4.4], [0.5, 1.35, -9.1]];

const smooth = (x) => x * x * (3 - 2 * x);
const v = new THREE.Vector3(), lk = new THREE.Vector3(), tmp = new THREE.Vector3();

function Rig({ stage, yaw, small }) {
  const { camera, pointer } = useThree();
  const look = useRef(new THREE.Vector3(...POSES[0].l));
  useFrame((_, dt) => {
    const poses = small ? POSES_SM : POSES;
    const s = Math.max(0, Math.min(poses.length - 1, stage.current));
    const i = Math.min(poses.length - 2, Math.floor(s)), f = smooth(s - i);
    v.set(...poses[i].p).lerp(tmp.set(...poses[i + 1].p), f);
    lk.set(...poses[i].l).lerp(tmp.set(...poses[i + 1].l), f);
    // rotazione attorno al punto guardato (trascinamento) + leggera parallasse col cursore
    const off = v.clone().sub(lk);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current + (small ? 0 : pointer.x * 0.06));
    v.copy(lk).add(off);
    v.y += small ? 0 : pointer.y * 0.08;
    const k = 1 - Math.pow(0.0015, dt);
    camera.position.lerp(v, k);
    look.current.lerp(lk, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Hotspot({ position, active, onClick, label }) {
  if (!position) return null;
  return (
    <Html position={position} center zIndexRange={[10, 0]} style={{ pointerEvents: active ? 'auto' : 'none', opacity: active ? 1 : 0, transition: 'opacity .4s' }}>
      <button type="button" className="hotspot" aria-label={label} onClick={onClick} tabIndex={active ? 0 : -1} />
    </Html>
  );
}

function Loaded({ onReady }) {
  const { active, progress } = useProgress();
  useEffect(() => { if (!active && progress === 100) onReady(); }, [active, progress, onReady]);
  return null;
}

export default function HomeScene({ stage, ppe, onReady, onHotspot, stageIndex, small }) {
  const yaw = useRef(0);
  const drag = useRef(null);
  const [high, setHigh] = useState(!small);
  const gateState = ppe.helmet && ppe.goggles && ppe.gloves ? 'ok' : 'stop';

  // trascinamento orizzontale per ruotare (lo scroll verticale resta libero)
  const handlers = useMemo(() => ({
    onPointerDown: (e) => { drag.current = { x: e.clientX, y0: yaw.current }; },
    onPointerMove: (e) => { if (drag.current) yaw.current = Math.max(-0.9, Math.min(0.9, drag.current.y0 - (e.clientX - drag.current.x) * 0.004)); },
    onPointerUp: () => { drag.current = null; },
    onPointerLeave: () => { drag.current = null; },
  }), []);
  // torna dolcemente al centro quando cambia tappa
  useEffect(() => { yaw.current = 0; }, [stageIndex]);

  return (
    <div style={{ position: 'absolute', inset: 0, touchAction: 'pan-y', cursor: 'grab' }} {...handlers}>
      <Canvas shadows={high} dpr={high ? [1, 1.75] : [1, 1.25]} gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ fov: small ? 58 : 50, near: 0.05, far: 80, position: POSES[0].p }}>
        <color attach="background" args={['#0d1624']} />
        <fog attach="fog" args={['#0d1624', 9, 26]} />
        <PerformanceMonitor onDecline={() => setHigh(false)} />
        <AdaptiveDpr pixelated />
        <Rig stage={stage} yaw={yaw} small={small} />
        <Suspense fallback={null}>
          <Environment files="/hdri/industrial_pipe_and_valve_01_1k.hdr" environmentIntensity={0.6} />
          <ambientLight intensity={0.25} />
          <directionalLight position={[3, 6, 8]} intensity={0.6} color="#cfe0ff" />
          <Reparto gateState={gateState} ppe={{ ...ppe, coat: true }} />
          {HOTSPOTS.map((p, i) => (
            <Hotspot key={i} position={p} active={stageIndex === i} onClick={() => onHotspot(i)} label="info" />
          ))}
          <Loaded onReady={onReady} />
        </Suspense>
        {high && (
          <EffectComposer multisampling={0}>
            <N8AO aoRadius={0.7} intensity={1.4} distanceFalloff={0.6} />
            <Bloom luminanceThreshold={0.95} intensity={0.8} mipmapBlur />
            <Vignette darkness={0.55} offset={0.25} />
            <SMAA />
          </EffectComposer>
        )}
        {!high && (
          <EffectComposer multisampling={0}>
            <Bloom luminanceThreshold={0.95} intensity={0.6} mipmapBlur />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
