'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { ExtrudeGeometry, type Group, LatheGeometry, MathUtils, PMREMGenerator, Shape, Vector2 } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Five pairs. */
const SPOKES = [0, 1, 2, 3, 4].flatMap((pair) =>
  [-0.17, 0.17].map((offset) => (pair / 5) * Math.PI * 2 + offset),
);
const around = (count: number) => Array.from({ length: count }, (_, index) => (index / count) * Math.PI * 2);

/** The barrel and lip of the rim, turned like on a lathe: [radius, depth] from the back to the front. */
const barrel = () =>
  new LatheGeometry(
    [
      [1.62, -0.75],
      [1.74, -0.75],
      [1.74, -0.66],
      [1.58, -0.58],
      [1.5, -0.2],
      [1.52, 0.18],
      [1.62, 0.3],
      [1.76, 0.36],
      [1.78, 0.44],
      [1.7, 0.46],
      [1.6, 0.4],
      [1.44, 0.24],
      [1.42, -0.2],
      [1.5, -0.6],
      [1.62, -0.75],
    ].map(([x, y]) => new Vector2(x, y)),
    96,
  );

/** One slim spoke, from inside the hub to inside the lip. */
function spoke() {
  const shape = new Shape();
  shape.moveTo(-0.08, 0.2);
  shape.quadraticCurveTo(-0.05, 0.9, -0.09, 1.56);
  shape.lineTo(0.09, 1.56);
  shape.quadraticCurveTo(0.05, 0.9, 0.08, 0.2);
  return new ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.04,
    bevelSegments: 3,
    curveSegments: 10,
  });
}

/** A soft studio around the rim for the chrome to reflect. Made here, so nothing is downloaded. */
function Studio() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const maker = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const reflections = maker.fromScene(room, 0.03);
    // eslint-disable-next-line react-hooks/immutability -- three.js scenes are changed in place.
    scene.environment = reflections.texture;
    invalidate();
    return () => {
      scene.environment = null;
      reflections.dispose();
      room.dispose();
      maker.dispose();
    };
  }, [gl, scene, invalidate]);
  return null;
}

function Rim({ onReady, onSlow }: { onReady: () => void; onSlow: () => void }) {
  const lean = useRef<Group>(null);
  const wheel = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const frames = useRef({ count: 0, time: 0 });
  const [rimShape, spokeShape] = useMemo(() => [barrel(), spoke()], []);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    if (wheel.current) wheel.current.rotation.z -= step * 0.35;
    if (lean.current) {
      const { x, y } = pointer.current;
      lean.current.rotation.y = MathUtils.damp(lean.current.rotation.y, -0.5 + x * 0.3, 3, step);
      lean.current.rotation.x = MathUtils.damp(lean.current.rotation.x, 0.12 + y * 0.18, 3, step);
    }
    const seen = frames.current;
    seen.count += 1;
    if (seen.count === 3) onReady();
    // The first frames build shaders. After them, two seconds under 40 frames a second means: not this computer.
    if (seen.count <= 20) return;
    seen.time += delta;
    if (seen.time < 2) return;
    if ((seen.count - 20) / seen.time < 40) onSlow();
    frames.current = { count: 20, time: 0 };
  });

  return (
    <group ref={lean} rotation={[0.12, -0.5, 0]}>
      <group ref={wheel}>
        <mesh geometry={rimShape} rotation-x={Math.PI / 2}>
          <meshStandardMaterial color="#dfe1e6" metalness={1} roughness={0.14} side={2} />
        </mesh>
        {SPOKES.map((angle) => (
          <mesh key={angle} geometry={spokeShape} rotation-z={angle} position-z={0.16}>
            <meshStandardMaterial color="#e6e8ec" metalness={1} roughness={0.12} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} position-z={0.2}>
          <cylinderGeometry args={[0.38, 0.46, 0.26, 48]} />
          <meshStandardMaterial color="#c2c3c9" metalness={1} roughness={0.22} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position-z={0.34}>
          <cylinderGeometry args={[0.15, 0.17, 0.05, 40]} />
          <meshStandardMaterial color="#90f20d" emissive="#90f20d" emissiveIntensity={0.15} roughness={0.5} />
        </mesh>
        {around(5).map((angle) => (
          <mesh
            key={angle}
            rotation-x={Math.PI / 2}
            position={[Math.cos(angle) * 0.27, Math.sin(angle) * 0.27, 0.33]}
          >
            <cylinderGeometry args={[0.045, 0.045, 0.06, 6]} />
            <meshStandardMaterial color="#1a1d21" metalness={0.9} roughness={0.35} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} position-z={-0.28}>
          <cylinderGeometry args={[1.18, 1.18, 0.08, 64]} />
          <meshStandardMaterial color="#6d7278" metalness={1} roughness={0.38} />
        </mesh>
      </group>
      {/* The caliper stands still while the wheel turns. */}
      <mesh position={[0.92, 0.42, -0.24]} rotation-z={0.43}>
        <boxGeometry args={[0.3, 0.8, 0.24]} />
        <meshStandardMaterial color="#4bdf01" metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
  );
}

/** The turning alloy rim. Its own file, so three.js loads only on computers that will show it. */
export default function RimScene({
  running,
  onReady,
  onSlow,
}: {
  running: boolean;
  onReady: () => void;
  onSlow: () => void;
}) {
  return (
    <Canvas
      frameloop={running ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 38 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }}
      fallback={null}
    >
      <Studio />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <pointLight position={[-5, -3, 1.5]} intensity={9} color="#90f20d" />
      <Rim onReady={onReady} onSlow={onSlow} />
    </Canvas>
  );
}
