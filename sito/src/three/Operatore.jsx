// Operatore stilizzato (manichino) con DPI attivabili: casco, occhiali, guanti, camice.
import { useMemo } from 'react';
import * as THREE from 'three';

export default function Operatore({ helmet = true, goggles = true, gloves = true, coat = true, ...props }) {
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9a184', roughness: 0.7 }), []);
  const suit = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2F4E7A', roughness: 0.75 }), []);
  const coatM = useMemo(() => new THREE.MeshStandardMaterial({ color: '#EEF1F4', roughness: 0.8 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.6 }), []);
  const hat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#FFC400', roughness: 0.35, clearcoat: 0.8 }), []);
  const glove = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2E7DD7', roughness: 0.5 }), []);
  const lens = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#9fd3ff', roughness: 0.05, transmission: 0.6, thickness: 0.01, metalness: 0.1 }), []);
  const body = coat ? coatM : suit;
  return (
    <group {...props}>
      {/* gambe */}
      {[-0.1, 0.1].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.42, 0]} material={suit} castShadow><capsuleGeometry args={[0.075, 0.62, 6, 16]} /></mesh>
          <mesh position={[x, 0.05, 0.04]} material={dark} castShadow><boxGeometry args={[0.13, 0.09, 0.26]} /></mesh>
        </group>
      ))}
      {/* busto */}
      <mesh position={[0, 1.12, 0]} material={body} castShadow><capsuleGeometry args={[0.2, 0.42, 8, 24]} /></mesh>
      {coat && <mesh position={[0, 0.82, 0]} material={coatM} castShadow><cylinderGeometry args={[0.21, 0.25, 0.3, 24, 1, true]} /></mesh>}
      {/* braccia */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.27, 1.32, 0]} rotation={[0.15, 0, s * 0.12]}>
          <mesh position={[0, -0.27, 0]} material={body} castShadow><capsuleGeometry args={[0.06, 0.46, 6, 16]} /></mesh>
          <mesh position={[0, -0.58, 0.02]} material={gloves ? glove : skin} castShadow>
            {gloves ? <capsuleGeometry args={[0.058, 0.1, 6, 16]} /> : <sphereGeometry args={[0.05, 16, 16]} />}
          </mesh>
        </group>
      ))}
      {/* testa */}
      <mesh position={[0, 1.62, 0]} material={skin} castShadow><sphereGeometry args={[0.13, 32, 32]} /></mesh>
      {helmet && (
        <group position={[0, 1.67, 0]}>
          <mesh material={hat} castShadow><sphereGeometry args={[0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh material={hat} position={[0, 0.0, 0.05]} rotation={[-0.1, 0, 0]}><cylinderGeometry args={[0.165, 0.175, 0.015, 32]} /></mesh>
          <mesh material={hat} position={[0, 0.13, 0]}><boxGeometry args={[0.03, 0.03, 0.22]} /></mesh>
        </group>
      )}
      {goggles && (
        <group position={[0, 1.645, 0]}>
          <mesh material={dark} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.136, 0.012, 8, 40]} /></mesh>
          <mesh material={lens} position={[0, -0.003, 0.125]}><boxGeometry args={[0.19, 0.055, 0.025]} /></mesh>
        </group>
      )}
    </group>
  );
}
