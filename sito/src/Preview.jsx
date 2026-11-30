// Pagina di anteprima per i render: ?view=reparto|varco&cam=x,y,z&look=x,y,z&explode=0..1&state=ok|stop&labels=1
import { Suspense, useEffect } from 'react';
import { useProgress } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, ContactShadows, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, N8AO, SMAA } from '@react-three/postprocessing';
import * as THREE from 'three';
import Reparto from './three/Reparto.jsx';
import Varco from './three/Varco.jsx';
import './preview.css';

const q = new URLSearchParams(location.search);
const v3 = (s, d) => (s ? s.split(',').map(Number) : d);
const view = q.get('view') || 'reparto';

function Ready() {
  useEffect(() => { const t = setTimeout(() => (window.__ready = true), 1500); return () => clearTimeout(t); }, []);
  return null;
}

function Cam() {
  const { camera } = useThree();
  useEffect(() => {
    const c = v3(q.get('cam'), view === 'varco' ? [1.5, 1.3, 3.4] : [0, 1.7, 7.5]);
    const l = v3(q.get('look'), view === 'varco' ? [0, 0.85, 0] : [0, 1.3, -3]);
    camera.position.set(...c); camera.lookAt(...l); camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

export default function Preview() {
  const explode = Number(q.get('explode') || 0);
  const state = q.get('state') || 'ok';
  const labels = q.get('labels') === '1';
  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ fov: view === 'varco' ? 32 : 50, near: 0.05, far: 80 }}
      onCreated={() => { window.__ready = false; }}>
      <color attach="background" args={[view === 'varco' ? '#0B1F3A' : '#0d1624']} />
      {view === 'reparto' && <fog attach="fog" args={['#0d1624', 9, 26]} />}
      <Cam />
      <Suspense fallback={null}>
        <Environment files={`${import.meta.env.BASE_URL}hdri/industrial_pipe_and_valve_01_1k.hdr`} environmentIntensity={view === 'varco' ? 0.9 : 0.6} />
        {view === 'reparto' ? (
          <>
            <ambientLight intensity={0.25} />
            <directionalLight position={[3, 6, 8]} intensity={0.6} color="#cfe0ff" />
            <Reparto gateState={state} worker={q.get('worker') !== '0'} workerZ={Number(q.get('wz') || 3.1)} ppe={{ helmet: q.get('helmet') !== '0', goggles: q.get('goggles') !== '0', gloves: q.get('gloves') !== '0', coat: true }} />
          </>
        ) : (
          <>
            <directionalLight position={[2, 3, 2]} intensity={2.2} castShadow />
            <directionalLight position={[-3, 1, -2]} intensity={1.2} color="#FFC400" />
            <Varco explode={explode} state={state} labels={labels} />
            <ContactShadows position={[0, 0, 0]} opacity={0.6} scale={3} blur={2.5} far={1.5} />
          </>
        )}
        <Ready />
      </Suspense>
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={view === 'varco' ? 0.35 : 0.7} intensity={1.4} distanceFalloff={0.6} />
        <Bloom luminanceThreshold={0.95} intensity={0.8} mipmapBlur />
        <Vignette darkness={0.55} offset={0.25} />
        <SMAA />
      </EffectComposer>
      {q.get('orbit') === '1' && <OrbitControls target={v3(q.get('look'), [0, 1, 0])} />}
    </Canvas>
  );
}
