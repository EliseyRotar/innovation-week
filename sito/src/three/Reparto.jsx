// Reparto chimico 3D: scaffali, fusti, cisternette, tubazioni, lampade, cartelli e il varco SafeZone.
// Unità in metri. L'ingresso è verso +z, il corridoio corre lungo -z.
import { useMemo } from 'react';
import { useGLTF, Clone, useTexture, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Varco from './Varco.jsx';
import Operatore from './Operatore.jsx';
import { hazardStripes, signTexture } from './canvasTextures.js';

const M = (n) => `${import.meta.env.BASE_URL}models/${n}.glb`;

function Model({ name, ...p }) {
  const { scene } = useGLTF(M(name));
  return <Clone object={scene} castShadow receiveShadow {...p} />;
}

function Floor() {
  const [map, normalMap, roughnessMap] = useTexture([
    'textures/concrete_floor_worn_001_diff.jpg', 'textures/concrete_floor_worn_001_nor.jpg', 'textures/concrete_floor_worn_001_rough.jpg',
  ].map((u) => import.meta.env.BASE_URL + u));
  [map, normalMap, roughnessMap].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); });
  map.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -3]}>
      <planeGeometry args={[24, 24]} />
      <meshStandardMaterial map={map} normalMap={normalMap} roughnessMap={roughnessMap} color="#9aa0a8" />
    </mesh>
  );
}

function FloorLines() {
  const stripes = useMemo(() => hazardStripes([12, 1]), []);
  const yellow = '#FFC400';
  return (
    <group position={[0, 0.003, 0]}>
      {/* corsia pedonale */}
      {[-1.7, 1.7].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0, -3]}><planeGeometry args={[0.1, 16]} /><meshStandardMaterial color={yellow} roughness={0.6} /></mesh>
      ))}
      {/* zona di controllo davanti al varco */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 3.2]}><planeGeometry args={[3.4, 0.25]} /><meshStandardMaterial map={stripes} roughness={0.6} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 1.4]}><planeGeometry args={[3.4, 0.25]} /><meshStandardMaterial map={stripes} roughness={0.6} /></mesh>
      {/* area di stoccaggio fusti */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.4, 0, -4.5]}><ringGeometry args={[0, 0.01, 4]} /><meshBasicMaterial color={yellow} /></mesh>
    </group>
  );
}

function Walls() {
  const [map, normalMap] = useTexture(['textures/painted_concrete_02_diff.jpg', 'textures/painted_concrete_02_nor.jpg'].map((u) => import.meta.env.BASE_URL + u));
  [map, normalMap].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1.5); });
  map.colorSpace = THREE.SRGBColorSpace;
  const mat = <meshStandardMaterial map={map} normalMap={normalMap} color="#b3bcc8" roughness={0.9} />;
  return (
    <group>
      <mesh position={[0, 3, -11]} receiveShadow><planeGeometry args={[18, 6]} />{mat}</mesh>
      <mesh position={[-7, 3, -3]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[18, 6]} />{mat}</mesh>
      <mesh position={[7, 3, -3]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[18, 6]} />{mat}</mesh>
      {/* parete d'ingresso con portone sezionale */}
      <mesh position={[0, 3, 8]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[18, 6]} />{mat}</mesh>
      <mesh position={[0, 1.75, 7.98]} rotation={[0, Math.PI, 0]}><planeGeometry args={[4.2, 3.5]} /><meshStandardMaterial color="#3d4652" metalness={0.5} roughness={0.45} /></mesh>
      {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((y) => (
        <mesh key={y} position={[0, y, 7.97]} rotation={[0, Math.PI, 0]}><planeGeometry args={[4.2, 0.03]} /><meshStandardMaterial color="#2a313b" /></mesh>
      ))}
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 1.75, 7.96]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.18, 3.6]} /><meshStandardMaterial color="#FFC400" /></mesh>
      ))}
      {/* fascia gialla di sicurezza sulle pareti */}
      <mesh position={[0, 1.05, -10.99]}><planeGeometry args={[18, 0.12]} /><meshStandardMaterial color="#FFC400" /></mesh>
      {/* travi del soffitto */}
      {[-8, -4, 0, 4].map((z) => (
        <mesh key={z} position={[0, 5.9, z]}><boxGeometry args={[14, 0.3, 0.2]} /><meshStandardMaterial color="#2a313b" metalness={0.6} roughness={0.5} /></mesh>
      ))}
    </group>
  );
}

function Shelving() {
  // scaffali sul lato sinistro con taniche e flaconi
  const units = [-1.6, -3.0, -4.4, -5.8, -7.2];
  const items = ['plastic_jerrycan', 'metal_jerrycan', 'plastic_bottle_gallon', 'bleach_bottle'];
  const levels = [0.1, 0.84, 1.58];
  return (
    <group position={[-4.6, 0, 0]}>
      {units.map((z, u) => (
        <group key={z} position={[0, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <Model name="steel_frame_shelves_01" scale={0.125} />
          {levels.map((y, l) => [-0.42, 0, 0.42].map((x, k) => {
            const name = items[(u + l + k) % items.length];
            return <Model key={`${l}-${k}`} name={name} position={[x, y, 0.02]} rotation={[0, (k - 1) * 0.3, 0]} scale={name === 'bleach_bottle' ? 1.6 : 1} />;
          }))}
        </group>
      ))}
    </group>
  );
}

function Pallet(props) {
  const wood = '#8a6a43';
  return (
    <group {...props}>
      {[-0.5, 0, 0.5].map((z) => <mesh key={z} position={[0, 0.06, z]} castShadow receiveShadow><boxGeometry args={[1.2, 0.1, 0.12]} /><meshStandardMaterial color={wood} roughness={0.9} /></mesh>)}
      {[-0.45, -0.15, 0.15, 0.45].map((x) => <mesh key={x} position={[x, 0.13, 0]} castShadow receiveShadow><boxGeometry args={[0.14, 0.025, 1.1]} /><meshStandardMaterial color={wood} roughness={0.9} /></mesh>)}
    </group>
  );
}

function Drums() {
  const spots = [[3.9, -2.6], [5.4, -2.6], [3.9, -4.3], [5.4, -4.3], [3.9, -6.0]];
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Pallet />
          {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([dx, dz], k) => (
            <Model key={k} name={(i + k) % 3 ? 'barrel_01' : 'barrel_03'} position={[dx, 0.145, dz]} rotation={[0, i + k, 0]} />
          ))}
        </group>
      ))}
    </group>
  );
}

function IBC({ color = '#E9ECEF', ...props }) {
  // cisternetta da 1000 L: gabbia metallica + serbatoio
  const cage = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9AA3AE', metalness: 0.85, roughness: 0.35 }), []);
  const bars = [];
  for (let i = -2; i <= 2; i++) { bars.push([i * 0.24, 0.6, 0.5, [0.02, 1.0, 0.02]]); bars.push([i * 0.24, 0.6, -0.5, [0.02, 1.0, 0.02]]); }
  for (let i = -2; i <= 2; i++) { bars.push([0.6, 0.6, i * 0.2, [0.02, 1.0, 0.02]]); bars.push([-0.6, 0.6, i * 0.2, [0.02, 1.0, 0.02]]); }
  for (const y of [0.15, 0.6, 1.1]) { bars.push([0, y, 0.5, [1.2, 0.02, 0.02]]); bars.push([0, y, -0.5, [1.2, 0.02, 0.02]]); bars.push([0.6, y, 0, [0.02, 0.02, 1.0]]); bars.push([-0.6, y, 0, [0.02, 0.02, 1.0]]); }
  return (
    <group {...props}>
      <Pallet scale={[1, 1, 0.95]} />
      <RoundedBox args={[1.12, 0.92, 0.94]} radius={0.08} smoothness={4} position={[0, 0.62, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.45} transmission={0.15} thickness={0.5} />
      </RoundedBox>
      <mesh position={[0, 1.12, 0]}><cylinderGeometry args={[0.08, 0.08, 0.06, 24]} /><meshStandardMaterial color="#222" /></mesh>
      {bars.map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} material={cage}><boxGeometry args={s} /></mesh>)}
    </group>
  );
}

function GHSSign({ code, ...props }) {
  const map = useTexture(`${import.meta.env.BASE_URL}ghs/${code}.png`);
  map.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh {...props}>
      <planeGeometry args={[0.7, 0.7]} />
      <meshStandardMaterial map={map} transparent roughness={0.6} />
    </mesh>
  );
}

function Signs() {
  const ppe = useMemo(() => signTexture({ title: 'AREA DPI', lines: ['Casco · occhiali · guanti', 'obbligatori oltre il varco'] }), []);
  return (
    <group>
      <mesh position={[-2.6, 2.4, 3.0]} rotation={[0, 0.35, 0]}><planeGeometry args={[1.6, 0.8]} /><meshStandardMaterial map={ppe} /></mesh>
      <GHSSign code="GHS02" position={[6.98, 2.3, -3.5]} rotation={[0, -Math.PI / 2, 0]} />
      <GHSSign code="GHS07" position={[6.98, 2.3, -4.4]} rotation={[0, -Math.PI / 2, 0]} />
      <GHSSign code="GHS05" position={[-1.0, 2.4, -10.98]} />
      <GHSSign code="GHS09" position={[1.0, 2.4, -10.98]} />
    </group>
  );
}

function Lamps() {
  const pos = [[-2.2, -1.5], [2.2, -1.5], [-2.2, -6.5], [2.2, -6.5], [0, 2.5]];
  return (
    <group>
      {pos.map(([x, z], i) => (
        <group key={i} position={[x, 5.8, z]}>
          <Model name="hanging_industrial_lamp" scale={1.2} />
          <mesh position={[0, -1.55, 0]}><sphereGeometry args={[0.09, 16, 16]} /><meshStandardMaterial color="#fff4d6" emissive="#ffd890" emissiveIntensity={6} toneMapped={false} /></mesh>
          <pointLight position={[0, -1.75, 0]} intensity={9} distance={9} decay={1.6} color="#ffe2a8" castShadow={i < 2} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
        </group>
      ))}
    </group>
  );
}

function LightCurtain({ ok }) {
  // barriera di luce tra i due varchi, con una linea di scansione che sale e scende
  const line = useRef();
  useFrame(({ clock }) => { if (line.current) line.current.position.y = 0.95 + Math.sin(clock.elapsedTime * 1.6) * 0.8; });
  const c = ok ? '#3DFF8A' : '#FF2D4A';
  return (
    <group position={[0, 0, 2.3]}>
      <mesh position={[0, 0.95, 0]}>
        <planeGeometry args={[1.75, 1.8]} />
        <meshBasicMaterial color={c} transparent opacity={0.045} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={line}>
        <boxGeometry args={[1.75, 0.012, 0.012]} />
        <meshBasicMaterial color={c} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function Reparto({ gateState = 'ok', gateExplode = 0, ppe = { helmet: true, goggles: true, gloves: true, coat: true }, worker = true, workerZ = 3.1 }) {
  return (
    <group>
      <Floor />
      <FloorLines />
      <Walls />
      <Shelving />
      <Drums />
      <IBC position={[-0.9, 0, -9.6]} />
      <IBC position={[0.5, 0, -9.6]} color="#d9e6f2" />
      <IBC position={[1.9, 0, -9.6]} />
      <Model name="modular_industrial_pipes_01" position={[-3.5, 3.6, -10.8]} scale={1.6} />
      <Model name="modular_industrial_pipes_01" position={[-0.8, 3.6, -10.8]} scale={1.6} />
      <Model name="wetfloorsign_01" position={[2.4, 0, -0.6]} rotation={[0, -0.8, 0]} />
      <Signs />
      <Lamps />
      <Varco position={[-1.05, 0, 2.3]} rotation={[0, 0.25, 0]} state={gateState} explode={gateExplode} />
      <Varco position={[1.05, 0, 2.3]} rotation={[0, -0.25, 0]} state={gateState} explode={gateExplode} />
      <LightCurtain ok={gateState === 'ok'} />
      {worker && <Operatore position={[0, 0, workerZ]} rotation={[0, Math.PI, 0]} {...ppe} />}
    </group>
  );
}

['steel_frame_shelves_01', 'plastic_jerrycan', 'metal_jerrycan', 'plastic_bottle_gallon', 'bleach_bottle', 'barrel_01', 'barrel_03',
  'modular_industrial_pipes_01', 'wetfloorsign_01', 'hanging_industrial_lamp'].forEach((n) => useGLTF.preload(M(n)));
