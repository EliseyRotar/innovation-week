// Il varco SafeZone che si apre in vista esplosa (prop `explode`: ref con valore 0..1 dallo scroll).
import { Suspense, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, SMAA } from '@react-three/postprocessing';
import * as THREE from 'three';
import Varco from './Varco.jsx';

function Watch({ explode, onLabels }) {
  useFrame(() => onLabels(explode.current > 0.45));
  return null;
}

export default function VarcoScene({ explode, partLabels }) {
  const [labels, setLabels] = useState(false);
  return (
    <Canvas dpr={[1, 1.75]} gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov: 30, position: [1.9, 1.45, 3.6], near: 0.05, far: 30 }}>
      <AdaptiveDpr pixelated />
      <Suspense fallback={null}>
        <Environment files="/hdri/industrial_pipe_and_valve_01_1k.hdr" environmentIntensity={0.9} />
        <directionalLight position={[2, 3, 2]} intensity={2.2} />
        <directionalLight position={[-3, 1, -2]} intensity={1.2} color="#FFC400" />
        <Varco explode={explode} labels={labels} partLabels={partLabels} />
        <ContactShadows position={[0, 0, 0]} opacity={0.6} scale={3} blur={2.5} far={1.5} />
      </Suspense>
      <Watch explode={explode} onLabels={(v) => v !== labels && setLabels(v)} />
      <OrbitControls target={[0.1, 1.0, 0]} enableZoom={false} enablePan={false} minPolarAngle={0.9} maxPolarAngle={1.75} />
      <EffectComposer multisampling={0}><Bloom luminanceThreshold={0.95} intensity={0.7} mipmapBlur /><SMAA /></EffectComposer>
    </Canvas>
  );
}
