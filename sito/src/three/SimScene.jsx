// Simulazione del varco senza webcam: vista dalla camera del varco sull'operatore 3D.
// Scena leggera (niente modelli da scaricare né HDRI), stessa tecnica della home.
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import Operatore from './Operatore.jsx';

function Backdrop() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#3a414b" roughness={0.9} />
      </mesh>
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.002, 0]}>
          <planeGeometry args={[0.08, 12]} />
          <meshStandardMaterial color="#FFC400" />
        </mesh>
      ))}
      <mesh position={[0, 2.2, -2.2]}>
        <planeGeometry args={[12, 4.4]} />
        <meshStandardMaterial color="#5b6573" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.6, -2.18]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshStandardMaterial color="#2a313b" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  );
}

export default function SimScene({ ppe }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ fov: 40, position: [0, 1.75, 3.6], near: 0.05, far: 40 }}
      onCreated={({ camera }) => camera.lookAt(0, 1.0, 0)}>
      <color attach="background" args={['#1b2330']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[1, 4, 3]} intensity={2} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} />
      </Environment>
      <Backdrop />
      <Operatore position={[0, 0, 0]} helmet={ppe.helmet} goggles={ppe.goggles} gloves={ppe.gloves} coat />
    </Canvas>
  );
}
