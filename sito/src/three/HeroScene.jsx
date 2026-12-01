// Scena leggera per l'hero della home: due colonne del varco, l'operatore e la barriera di luce.
// Niente modelli da scaricare, niente HDRI, niente post-processing: pochi draw call e DPR limitato.
// Il rendering si ferma quando la scena esce dallo schermo.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import Varco from './Varco.jsx';
import Operatore from './Operatore.jsx';

function Curtain({ ok }) {
  const line = useRef();
  const plane = useRef();
  const color = ok ? '#3DFF8A' : '#FF2D4A';
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (line.current) line.current.position.y = 0.95 + Math.sin(t * 1.8) * 0.78;
    if (plane.current) plane.current.material.opacity = 0.07 + Math.sin(t * 3) * 0.02;
  });
  return (
    <group>
      <mesh ref={plane} position={[0, 0.95, 0]}>
        <planeGeometry args={[1.75, 1.8]} />
        <meshBasicMaterial color={color} transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={line}>
        <boxGeometry args={[1.75, 0.014, 0.014]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Platform() {
  // pedana scura con anello di pericolo giallo/nero
  const ring = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#FFC400'; g.fillRect(0, 0, 1024, 64);
    g.fillStyle = '#111418';
    for (let x = -64; x < 1100; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 64); g.lineTo(x + 64, 0); g.lineTo(x + 32, 0); g.closePath(); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1);
    return t;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[2.3, 72]} />
        <meshStandardMaterial color="#14243d" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[2.12, 2.3, 96, 1]} />
        <meshStandardMaterial map={ring} roughness={0.6} />
      </mesh>
    </group>
  );
}

export default function HeroScene({ ppe, reduced }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  const ok = ppe.helmet && ppe.goggles && ppe.gloves;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}>
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={dpr} gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ fov: 32, position: [3.9, 2.2, 6.3], near: 0.1, far: 40 }}>
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} color="#ffffff" />
        <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#FFC400" />
        {/* riflessi generati nel codice, calcolati una sola volta */}
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} />
          <Lightformer intensity={1.2} color="#FFC400" position={[-4, 1, -2]} scale={[3, 3, 1]} />
          <Lightformer intensity={0.8} color="#7fb2ff" position={[4, 1, -3]} scale={[3, 3, 1]} />
        </Environment>
        <group position={[0, -0.95, 0]}>
          <Platform />
          <Varco position={[-0.95, 0, 0]} rotation={[0, 0.18, 0]} state={ok ? 'ok' : 'stop'} />
          <Varco position={[0.95, 0, 0]} rotation={[0, -0.18, 0]} state={ok ? 'ok' : 'stop'} />
          <Curtain ok={ok} />
          <Operatore position={[0, 0, 0.75]} rotation={[0, -0.35, 0]} helmet={ppe.helmet} goggles={ppe.goggles} gloves={ppe.gloves} coat />
          <ContactShadows position={[0, 0.003, 0]} opacity={0.55} scale={5} blur={2.4} far={2} frames={1} />
        </group>
        <OrbitControls target={[0, 0.0, 0]} enableZoom={false} enablePan={false} autoRotate={!reduced} autoRotateSpeed={0.6}
          minPolarAngle={1.05} maxPolarAngle={1.45} rotateSpeed={0.6} enableDamping />
      </Canvas>
    </div>
  );
}
