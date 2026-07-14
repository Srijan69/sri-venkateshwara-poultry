// components/three/FarmScene.tsx
// ---------------------------------------------------------------------------
// Hero background: a stylized, first-person golden-hour farm — built entirely
// from primitives (no external models). Composition:
//   • gradient sky dome + glowing sun + warm fog
//   • rolling grass ground with a dirt path
//   • a red barn, a silo, hay bales
//   • instanced fence posts/rails and background trees
//   • a few idle hens and floating pollen (drei <Sparkles>)
//   • gentle camera sway + desktop pointer parallax
//
// Quality (shadow maps, instance counts, dpr) steps down on mobile, and all
// motion stops when the user prefers reduced motion.
// ---------------------------------------------------------------------------

"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Instances, Instance, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { PALETTE } from "@/lib/palette";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";
import { Egg } from "./Egg";

/* -------------------------------------------------------------------------- */
/* Sky + sun                                                                   */
/* -------------------------------------------------------------------------- */

const SKY_VERT = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 bottomColor;
  uniform float offset;
  uniform float exponent;
  varying vec3 vPos;
  void main() {
    float h = normalize(vPos).y;
    float t = pow(clamp(h + offset, 0.0, 1.0), exponent);
    gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
  }
`;

function SkyDome() {
  const uniforms = useMemo(
    () => ({
      topColor: { value: new THREE.Color(PALETTE.skyTop) },
      bottomColor: { value: new THREE.Color(PALETTE.skyHorizon) },
      offset: { value: 0.12 },
      exponent: { value: 0.85 },
    }),
    []
  );

  return (
    <mesh>
      <sphereGeometry args={[140, 32, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        uniforms={uniforms}
        vertexShader={SKY_VERT}
        fragmentShader={SKY_FRAG}
        depthWrite={false}
      />
    </mesh>
  );
}

function Sun() {
  // Low on the horizon, slightly left, behind the barn line.
  return (
    <group position={[-9, 4.5, -46]}>
      {/* Bright core */}
      <mesh>
        <sphereGeometry args={[3.2, 32, 32]} />
        <meshBasicMaterial color="#fff4cf" toneMapped={false} />
      </mesh>
      {/* Soft outer glow */}
      <mesh>
        <sphereGeometry args={[6.5, 32, 32]} />
        <meshBasicMaterial
          color={PALETTE.sunGlow}
          transparent
          opacity={0.35}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Ground                                                                      */
/* -------------------------------------------------------------------------- */

function Ground({ receiveShadow }: { receiveShadow: boolean }) {
  return (
    <group>
      {/* Main grass field */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow={receiveShadow}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color={PALETTE.grass} roughness={1} />
      </mesh>

      {/* Distant rolling hills — big flattened mounds */}
      {[
        [-34, -60, 18],
        [30, -70, 22],
        [0, -95, 30],
      ].map(([x, z, s], i) => (
        <mesh key={i} position={[x, -2, z]} scale={[s, s * 0.28, s]}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color={PALETTE.grassDark} roughness={1} />
        </mesh>
      ))}

      {/* Dirt path running toward the barn */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, -6]}
        receiveShadow={receiveShadow}
      >
        <planeGeometry args={[3, 34]} />
        <meshStandardMaterial color={PALETTE.path} roughness={1} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Barn + silo + hay                                                           */
/* -------------------------------------------------------------------------- */

function Barn({ castShadow }: { castShadow: boolean }) {
  return (
    <group position={[-6.5, 0, -15]} rotation={[0, 0.5, 0]}>
      {/* Body */}
      <mesh position={[0, 2, 0]} castShadow={castShadow}>
        <boxGeometry args={[7, 4, 5]} />
        <meshStandardMaterial color={PALETTE.barnWall} roughness={0.9} />
      </mesh>
      {/* Gable roof — a rotated box prism */}
      <mesh position={[0, 4.6, 0]} rotation={[0, 0, Math.PI / 4]} castShadow={castShadow}>
        <boxGeometry args={[3.6, 3.6, 5.2]} />
        <meshStandardMaterial color={PALETTE.barnRoof} roughness={0.8} />
      </mesh>
      {/* Big door */}
      <mesh position={[0, 1.3, 2.51]}>
        <planeGeometry args={[2.2, 2.6]} />
        <meshStandardMaterial color={PALETTE.wood} roughness={0.9} />
      </mesh>
    </group>
  );
}

function Silo({ castShadow }: { castShadow: boolean }) {
  return (
    <group position={[-1.5, 0, -17]}>
      <mesh position={[0, 3, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[1.4, 1.4, 6, 20]} />
        <meshStandardMaterial color={PALETTE.silo} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[0, 6.4, 0]} castShadow={castShadow}>
        <coneGeometry args={[1.55, 1.4, 20]} />
        <meshStandardMaterial color={PALETTE.barnRoof} roughness={0.7} />
      </mesh>
    </group>
  );
}

function HayBales({ castShadow }: { castShadow: boolean }) {
  const bales: [number, number, number][] = [
    [3.5, 0.5, -8],
    [4.6, 0.5, -8.6],
    [4.0, 1.35, -8.3],
  ];
  return (
    <>
      {bales.map((p, i) => (
        <mesh
          key={i}
          position={p}
          rotation={[0, 0, Math.PI / 2]}
          castShadow={castShadow}
        >
          <cylinderGeometry args={[0.65, 0.65, 1.3, 16]} />
          <meshStandardMaterial color={PALETTE.hay} roughness={1} />
        </mesh>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Instanced fence + trees                                                     */
/* -------------------------------------------------------------------------- */

function Fence({ castShadow }: { castShadow: boolean }) {
  const posts = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let z = 2; z >= -18; z -= 2.2) {
      out.push([-2.2, 0.5, z]);
      out.push([2.2, 0.5, z]);
    }
    return out;
  }, []);

  return (
    <group>
      <Instances limit={posts.length} castShadow={castShadow}>
        <boxGeometry args={[0.16, 1.1, 0.16]} />
        <meshStandardMaterial color={PALETTE.fence} roughness={0.9} />
        {posts.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>

      {/* Top rails — one long thin box per side */}
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 0.8, -8]} castShadow={castShadow}>
          <boxGeometry args={[0.08, 0.12, 20.4]} />
          <meshStandardMaterial color={PALETTE.fence} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Trees({ count, castShadow }: { count: number; castShadow: boolean }) {
  const trees = useMemo(() => {
    // Deterministic pseudo-random layout so SSR and client agree.
    const rng = mulberry32(1337);
    const out: { pos: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < count; i++) {
      const side = rng() > 0.5 ? 1 : -1;
      const x = side * (7 + rng() * 26);
      const z = -14 - rng() * 40;
      out.push({ pos: [x, 0, z], s: 0.8 + rng() * 0.9 });
    }
    return out;
  }, [count]);

  return (
    <group>
      {/* Trunks */}
      <Instances limit={count} castShadow={castShadow}>
        <cylinderGeometry args={[0.22, 0.3, 2, 8]} />
        <meshStandardMaterial color={PALETTE.wood} roughness={1} />
        {trees.map((t, i) => (
          <Instance
            key={i}
            position={[t.pos[0], 1 * t.s, t.pos[2]]}
            scale={t.s}
          />
        ))}
      </Instances>

      {/* Foliage — two stacked cones per tree, as two instance groups */}
      <Instances limit={count} castShadow={castShadow}>
        <coneGeometry args={[1.7, 2.6, 9]} />
        <meshStandardMaterial color={PALETTE.leaf} roughness={1} />
        {trees.map((t, i) => (
          <Instance
            key={i}
            position={[t.pos[0], (2.3 + 0) * t.s, t.pos[2]]}
            scale={t.s}
          />
        ))}
      </Instances>
      <Instances limit={count} castShadow={castShadow}>
        <coneGeometry args={[1.25, 2.1, 9]} />
        <meshStandardMaterial color={PALETTE.leafDark} roughness={1} />
        {trees.map((t, i) => (
          <Instance
            key={i}
            position={[t.pos[0], 3.5 * t.s, t.pos[2]]}
            scale={t.s}
          />
        ))}
      </Instances>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Hens                                                                        */
/* -------------------------------------------------------------------------- */

function Hen({
  position,
  tint,
  still,
  phase,
  turn = 0,
}: {
  position: [number, number, number];
  tint: string;
  still: boolean;
  phase: number;
  turn?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const baseY = position[1];

  useFrame((state) => {
    if (still || !ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = baseY + Math.sin(t * 2 + phase) * 0.035;
    ref.current.rotation.y = turn + Math.sin(t * 0.6 + phase) * 0.25;
  });

  return (
    <group ref={ref} position={position} rotation={[0, turn, 0]}>
      {/* Body */}
      <mesh castShadow position={[0, 0.28, 0]} scale={[0.42, 0.34, 0.5]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={tint} roughness={0.9} />
      </mesh>
      {/* Tail */}
      <mesh castShadow position={[-0.34, 0.42, 0]} rotation={[0, 0, 0.8]}>
        <coneGeometry args={[0.14, 0.4, 8]} />
        <meshStandardMaterial color={tint} roughness={0.9} />
      </mesh>
      {/* Head */}
      <mesh castShadow position={[0.34, 0.55, 0]}>
        <sphereGeometry args={[0.19, 14, 12]} />
        <meshStandardMaterial color={tint} roughness={0.9} />
      </mesh>
      {/* Comb */}
      <mesh position={[0.36, 0.72, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#d94a3d" roughness={0.8} />
      </mesh>
      {/* Beak */}
      <mesh position={[0.52, 0.55, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.05, 0.14, 8]} />
        <meshStandardMaterial color={PALETTE.amber} roughness={0.7} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Camera rig                                                                  */
/* -------------------------------------------------------------------------- */

function Rig({ still }: { still: boolean }) {
  useFrame((state) => {
    const target = new THREE.Vector3(0, 1.1, -10);
    if (still) {
      state.camera.position.set(0, 1.55, 6);
      state.camera.lookAt(target);
      return;
    }
    const t = state.clock.elapsedTime;
    // Gentle idle sway + subtle pointer parallax (pointer stays 0 on touch).
    state.camera.position.x = Math.sin(t * 0.15) * 0.25 + state.pointer.x * 0.5;
    state.camera.position.y =
      1.55 + Math.cos(t * 0.2) * 0.06 + state.pointer.y * 0.18;
    state.camera.position.z = 6;
    state.camera.lookAt(target);
  });
  return null;
}

/* -------------------------------------------------------------------------- */
/* Deterministic RNG (so instanced scatter is stable across renders)           */
/* -------------------------------------------------------------------------- */

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------------------------- */
/* Scene assembly + Canvas                                                     */
/* -------------------------------------------------------------------------- */

export default function FarmScene() {
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  const highQuality = !isMobile;
  const still = reduced;
  const treeCount = isMobile ? 8 : 16;

  return (
    <div className="absolute inset-0">
      <Canvas
        shadows={highQuality}
        dpr={[1, isMobile ? 1.5 : 2]}
        camera={{ position: [0, 1.55, 6], fov: 52, near: 0.1, far: 260 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <fog attach="fog" args={[PALETTE.skyHorizon, 14, 60]} />

        <SkyDome />
        <Sun />

        {/* Lighting synced with the visible sun (upper-left, low). */}
        <hemisphereLight args={[PALETTE.skyHorizon, PALETTE.grassDark, 0.6]} />
        <ambientLight intensity={0.28} color={PALETTE.sunGlow} />
        <directionalLight
          position={[-9, 7, -6]}
          intensity={2.3}
          color="#ffdca0"
          castShadow={highQuality}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={60}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
          shadow-bias={-0.0004}
        />

        <Ground receiveShadow={highQuality} />
        <Barn castShadow={highQuality} />
        <Silo castShadow={highQuality} />
        <HayBales castShadow={highQuality} />
        <Fence castShadow={highQuality} />
        <Trees count={treeCount} castShadow={highQuality} />

        {/* A trio of hens pecking near the path. */}
        <Hen position={[1.1, 0, 1.6]} tint="#f4efe2" still={still} phase={0} turn={-0.6} />
        <Hen position={[-1.3, 0, 0.4]} tint="#e6c9a1" still={still} phase={1.7} turn={0.8} />
        <Hen position={[0.4, 0, -1.2]} tint="#f4efe2" still={still} phase={3.1} turn={2.4} />

        {/* A couple of hero eggs resting in the foreground grass. */}
        <Egg
          color={PALETTE.shellWhite}
          physical
          scale={0.5}
          position={[-0.7, 0.28, 2.4]}
          rotation={[0.3, 0.4, 0.15]}
          castShadow={highQuality}
        />
        <Egg
          color="#e8cfa6"
          physical
          scale={0.45}
          position={[-0.2, 0.24, 2.7]}
          rotation={[0.2, -0.5, -0.2]}
          castShadow={highQuality}
        />

        {/* Floating pollen / dust in the golden light. */}
        {!still && (
          <Sparkles
            count={isMobile ? 26 : 50}
            scale={[26, 8, 20]}
            position={[0, 3, -6]}
            size={2.2}
            speed={0.28}
            opacity={0.6}
            color="#fff2c4"
          />
        )}

        <Rig still={still} />
      </Canvas>
    </div>
  );
}
