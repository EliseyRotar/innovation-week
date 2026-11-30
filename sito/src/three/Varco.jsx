// Il varco SafeZone, modellato in codice così corrisponde al prototipo reale.
// Prop `explode` 0..1: vista esplosa. `state`: 'ok' | 'stop'. `labels`: etichette dei pezzi.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Html } from '@react-three/drei';
import * as THREE from 'three';
import { gateScreen, hazardStripes } from './canvasTextures.js';

const NAVY = '#0B1F3A';
const lerp = (a, b, t) => a + (b - a) * t;

function Part({ base, dir, explode, children, label, labels, labelSide = 'right' }) {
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
        <Html position={[labelSide === 'right' ? 0.16 : -0.16, 0, 0]} center distanceFactor={1.6} zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}>
          <div className="part-label" data-side={labelSide}>{label}</div>
        </Html>
      )}
    </group>
  );
}

function RaspberryPi4() {
  // Scheda 85 × 56 mm, in metri
  const pcb = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1E6B3A', roughness: 0.55 }), []);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C9CED6', metalness: 0.9, roughness: 0.3 }), []);
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: '#15171A', roughness: 0.6 }), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D4A93A', metalness: 1, roughness: 0.25 }), []);
  const pins = [];
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) pins.push([-0.0235 + i * 0.00254, 0.0245 - j * 0.00254]);
  return (
    <group>
      <mesh material={pcb}><boxGeometry args={[0.085, 0.056, 0.0016]} /></mesh>
      {/* SoC con dissipatore */}
      <mesh material={metal} position={[-0.006, 0.0, 0.003]}><boxGeometry args={[0.015, 0.015, 0.004]} /></mesh>
      {/* RAM */}
      <mesh material={black} position={[0.012, 0.0, 0.0015]}><boxGeometry args={[0.012, 0.01, 0.0014]} /></mesh>
      {/* USB ed Ethernet */}
      <mesh material={metal} position={[0.039, 0.019, 0.008]}><boxGeometry args={[0.017, 0.013, 0.014]} /></mesh>
      <mesh material={metal} position={[0.039, 0.0, 0.008]}><boxGeometry args={[0.017, 0.013, 0.014]} /></mesh>
      <mesh material={metal} position={[0.039, -0.019, 0.007]}><boxGeometry args={[0.02, 0.016, 0.013]} /></mesh>
      {/* GPIO */}
      <mesh material={black} position={[0.0, 0.0235, 0.0025]}><boxGeometry args={[0.051, 0.005, 0.0025]} /></mesh>
      {pins.map(([x, y], i) => <mesh key={i} material={gold} position={[x, y, 0.0055]}><boxGeometry args={[0.0007, 0.0007, 0.006]} /></mesh>)}
      {/* micro HDMI e USB-C */}
      {[-0.03, -0.017, -0.004].map((x, i) => <mesh key={i} material={metal} position={[x, -0.026, 0.0018]}><boxGeometry args={[0.007, 0.004, 0.003]} /></mesh>)}
    </group>
  );
}

export default function Varco({ explode = 0, state = 'ok', labels = false, partLabels = {}, ...props }) {
  const screenTex = useMemo(() => gateScreen(state), [state]);
  const stripes = useMemo(() => hazardStripes([3, 1]), []);
  const shell = useMemo(() => new THREE.MeshPhysicalMaterial({ color: NAVY, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35 }), []);
  const yellow = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#FFC400', roughness: 0.35, clearcoat: 0.5 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3B424C', metalness: 0.8, roughness: 0.35 }), []);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#0A0D12', metalness: 0.2, roughness: 0.05, clearcoat: 1 }), []);
  const ok = state === 'ok';
  const e = explode;

  return (
    <group {...props}>
      {/* base in acciaio */}
      <Part base={[0, 0.02, 0]} dir={[0, -0.12, 0]} explode={e} labels={labels} label={partLabels.base ?? "Base in acciaio"} labelSide="left">
        <RoundedBox args={[0.56, 0.04, 0.4]} radius={0.012} material={steel} castShadow receiveShadow />
        <mesh position={[0, 0.021, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 0.08]} />
          <meshStandardMaterial map={stripes} roughness={0.7} />
        </mesh>
      </Part>

      {/* guscio posteriore stampato in 3D */}
      <Part base={[0, 0.74, -0.035]} dir={[0, 0, -0.32]} explode={e} labels={labels} label={partLabels.back ?? "Guscio stampato in 3D (PETG)"} labelSide="left">
        <RoundedBox args={[0.22, 1.36, 0.07]} radius={0.02} smoothness={4} material={shell} castShadow />
      </Part>

      {/* Raspberry Pi 4 */}
      <Part base={[0, 1.02, 0.0]} dir={[0.42, 0.05, 0.0]} explode={e} labels={labels} label={partLabels.pi ?? "Raspberry Pi 4: esegue l'AI in locale"}>
        <group rotation={[0, 0, Math.PI / 2]} scale={1.6}><RaspberryPi4 /></group>
      </Part>

      {/* guscio frontale con schermo e semaforo */}
      <Part base={[0, 0.74, 0.035]} dir={[0, 0, 0.36]} explode={e} labels={labels} label={partLabels.front ?? "Schermo + semaforo LED"}>
        <RoundedBox args={[0.22, 1.36, 0.07]} radius={0.02} smoothness={4} material={shell} castShadow />
        {/* schermo 7" */}
        <mesh position={[0, 0.27, 0.036]}>
          <planeGeometry args={[0.17, 0.106]} />
          <meshStandardMaterial map={screenTex} emissive="#ffffff" emissiveMap={screenTex} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>
        {/* semaforo */}
        {[['#C8102E', !ok], ['#FFC400', false], ['#1F8A4C', ok]].map(([c, on], i) => (
          <mesh key={i} position={[0, 0.06 - i * 0.07, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.012, 32]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={on ? 4 : 0.05} toneMapped={!on} roughness={0.3} />
          </mesh>
        ))}
        {/* strisce LED laterali */}
        {[-0.103, 0.103].map((x) => (
          <mesh key={x} position={[x, 0.05, 0.036]}>
            <boxGeometry args={[0.008, 1.05, 0.006]} />
            <meshStandardMaterial color={ok ? '#3DFF8A' : '#FF2D4A'} emissive={ok ? '#3DFF8A' : '#FF2D4A'} emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
        ))}
        {/* fascia gialla */}
        <mesh position={[0, -0.36, 0.0355]}><planeGeometry args={[0.22, 0.05]} /><meshStandardMaterial map={stripes} /></mesh>
        {/* logo */}
        <mesh position={[0, -0.18, 0.036]} rotation={[0, 0, Math.PI / 6]}>
          <circleGeometry args={[0.035, 6]} /><meshStandardMaterial color="#FFC400" />
        </mesh>
      </Part>

      {/* testa con la camera */}
      <Part base={[0, 1.5, 0.02]} dir={[0, 0.34, 0.12]} explode={e} labels={labels} label={partLabels.head ?? "Camera: riconosce casco, occhiali e guanti"}>
        <group rotation={[0.28, 0, 0]}>
          <RoundedBox args={[0.3, 0.13, 0.2]} radius={0.03} smoothness={4} material={yellow} castShadow />
          <mesh position={[0, 0, 0.101]} rotation={[Math.PI / 2, 0, 0]} material={glass}>
            <cylinderGeometry args={[0.038, 0.042, 0.02, 40]} />
          </mesh>
          <mesh position={[0, 0, 0.112]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.004, 32]} />
            <meshPhysicalMaterial color="#1b2a55" metalness={0.5} roughness={0} clearcoat={1} />
          </mesh>
          <mesh position={[0.1, 0.02, 0.101]}>
            <sphereGeometry args={[0.006, 16, 16]} />
            <meshStandardMaterial color="#FF3B3B" emissive="#FF3B3B" emissiveIntensity={3} toneMapped={false} />
          </mesh>
        </group>
      </Part>
    </group>
  );
}
