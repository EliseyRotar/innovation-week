// Il varco SafeZone in vista esplosa, comandato da un cursore (prop `explode` 0..1).
// Leggera: luci generate nel codice, nessun post-processing, pausa quando è fuori schermo.
import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import Varco from './Varco.jsx';

export default function VarcoScene({ explode, partLabels }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}>
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 1.5]} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ fov: 30, position: [1.95, 1.5, 3.8], near: 0.05, far: 30 }}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[2, 3, 2]} intensity={2.2} />
        <directionalLight position={[-3, 1, -2]} intensity={1.2} color="#FFC400" />
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} />
          <Lightformer intensity={1} color="#FFC400" position={[-4, 1, -2]} scale={[3, 3, 1]} />
        </Environment>
        <Varco explode={explode} labels={explode > 0.45} partLabels={partLabels} />
        <ContactShadows position={[0, 0, 0]} opacity={0.6} scale={3} blur={2.5} far={1.5} frames={1} />
        <OrbitControls target={[0.05, 0.95, 0]} enableZoom={false} enablePan={false} minPolarAngle={0.9} maxPolarAngle={1.75} enableDamping />
      </Canvas>
    </div>
  );
}
