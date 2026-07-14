// components/three/TrayPreview.tsx
// ---------------------------------------------------------------------------
// Live 3D preview of the exact tray the customer is booking. A molded-pulp
// flat holds an instanced grid of procedural eggs whose count matches the
// chosen tray size (6 / 12 / 30) and whose shell colour matches the chosen
// egg type — both read live from the shared order store.
//
// The eggs are a single InstancedMesh so even a full 30-egg tray is one draw
// call. The camera auto-fits to whichever tray size is showing.
// ---------------------------------------------------------------------------

"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { buildEggGeometry } from "./Egg";
import { GoldenHourLights } from "./Lighting";
import { PRODUCTS, type TraySize } from "@/lib/products";
import { useOrderStore } from "@/lib/store";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

/* -------------------------------------------------------------------------- */
/* Layout helpers                                                              */
/* -------------------------------------------------------------------------- */

interface Layout {
  rows: number;
  cols: number;
}

/** Rows × cols grid for each offered tray size. */
function layoutFor(size: TraySize): Layout {
  switch (size) {
    case 6:
      return { rows: 2, cols: 3 };
    case 12:
      return { rows: 3, cols: 4 };
    case 30:
      return { rows: 5, cols: 6 };
  }
}

const SPACING = 1.06; // centre-to-centre distance between eggs
const EGG_SCALE = 0.4; // tray-egg size
const EGG_Y = 0.26; // egg centre height (half-sunk into the flat)

/** Deterministic RNG so each egg's little tilt is stable across renders. */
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
/* Instanced eggs                                                              */
/* -------------------------------------------------------------------------- */

function TrayEggs({
  geometry,
  color,
  layout,
  castShadow,
}: {
  geometry: THREE.BufferGeometry;
  color: string;
  layout: Layout;
  castShadow: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = layout.rows * layout.cols;

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const rng = mulberry32(count * 131 + 7);
    let i = 0;
    for (let r = 0; r < layout.rows; r++) {
      for (let c = 0; c < layout.cols; c++) {
        const x = (c - (layout.cols - 1) / 2) * SPACING;
        const z = (r - (layout.rows - 1) / 2) * SPACING;
        dummy.position.set(x, EGG_Y, z);
        // A gentle random lean + spin so the tray looks hand-packed.
        dummy.rotation.set(
          (rng() - 0.5) * 0.22,
          rng() * Math.PI * 2,
          (rng() - 0.5) * 0.22
        );
        dummy.scale.setScalar(EGG_SCALE);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [layout, count]);

  return (
    <instancedMesh
      ref={ref}
      // Max capacity 30; actual visible count is set above.
      args={[geometry, undefined, 30]}
      castShadow={castShadow}
    >
      <meshStandardMaterial color={color} roughness={0.5} />
    </instancedMesh>
  );
}

/* -------------------------------------------------------------------------- */
/* The pulp flat                                                               */
/* -------------------------------------------------------------------------- */

function TrayFlat({ layout, receiveShadow }: { layout: Layout; receiveShadow: boolean }) {
  const width = layout.cols * SPACING + 0.55;
  const depth = layout.rows * SPACING + 0.55;
  return (
    <mesh position={[0, -0.12, 0]} receiveShadow={receiveShadow}>
      <boxGeometry args={[width, 0.42, depth]} />
      <meshStandardMaterial color="#cdbb95" roughness={0.95} />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/* Camera fit + idle turntable                                                 */
/* -------------------------------------------------------------------------- */

function TurntableAndFit({
  layout,
  spin,
}: {
  layout: Layout;
  spin: boolean;
}) {
  const { camera } = useThree();

  // Radius of the tray's footprint → drives how far the camera sits back.
  const radius = useMemo(() => {
    const w = layout.cols * SPACING;
    const d = layout.rows * SPACING;
    return 0.5 * Math.hypot(w, d) + 1.1;
  }, [layout]);

  useLayoutEffect(() => {
    camera.position.set(0, radius * 0.92, radius * 1.15);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, radius]);

  // Very slow orbit so the tray feels alive without distracting from prices.
  // Drive it off state.camera (the frame argument) rather than the hook-returned
  // camera, so this imperative animation stays clear of the immutability lint.
  useFrame((state) => {
    if (!spin) return;
    const cam = state.camera;
    const angle = state.clock.elapsedTime * 0.12;
    const r = radius * 1.15;
    cam.position.x = Math.sin(angle) * r;
    cam.position.z = Math.cos(angle) * r;
    cam.position.y = radius * 0.92;
    cam.lookAt(0, 0, 0);
  });

  return null;
}

/* -------------------------------------------------------------------------- */
/* Canvas                                                                      */
/* -------------------------------------------------------------------------- */

export default function TrayPreview() {
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  const eggType = useOrderStore((s) => s.eggType);
  const traySize = useOrderStore((s) => s.traySize);

  const color = PRODUCTS[eggType].shellColor;
  const layout = useMemo(() => layoutFor(traySize), [traySize]);
  const geometry = useMemo(() => buildEggGeometry(isMobile ? 28 : 40), [isMobile]);

  const highQuality = !isMobile;

  return (
    <Canvas
      shadows={highQuality}
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ position: [0, 5, 6], fov: 40, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
    >
      <GoldenHourLights shadows={highQuality} />

      <TrayFlat layout={layout} receiveShadow={highQuality} />
      <TrayEggs
        geometry={geometry}
        color={color}
        layout={layout}
        castShadow={highQuality}
      />

      <ContactShadows
        position={[0, -0.34, 0]}
        opacity={0.38}
        scale={12}
        blur={2.8}
        far={6}
        color="#3f2d18"
      />

      <TurntableAndFit layout={layout} spin={!reduced} />
    </Canvas>
  );
}
