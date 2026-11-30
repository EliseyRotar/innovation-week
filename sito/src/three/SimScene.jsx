// Simulazione del varco: la camera del varco inquadra l'operatore 3D, i DPI si scelgono a mano.
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import Reparto from './Reparto.jsx';

export default function SimScene({ ppe, ok }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ toneMapping: THREE.ACESFilmicToneMapping }} camera={{ fov: 50, position: [0, 1.75, 2.45], near: 0.05, far: 60 }}
      onCreated={({ camera }) => camera.lookAt(0, 1.0, 5.6)}>
      <color attach="background" args={['#0d1624']} />
      <Suspense fallback={null}>
        <Environment files="/hdri/industrial_pipe_and_valve_01_1k.hdr" environmentIntensity={0.6} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[0, 4, 1]} intensity={0.9} />
        <Reparto gateState={ok ? 'ok' : 'stop'} ppe={{ ...ppe, coat: true }} workerZ={5.4} />
      </Suspense>
    </Canvas>
  );
}
