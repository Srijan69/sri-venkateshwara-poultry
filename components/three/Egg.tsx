// components/three/Egg.tsx
// ---------------------------------------------------------------------------
// Procedural egg — the signature object of the whole site.
//
// No external models are used anywhere. The egg is a UV sphere whose vertices
// are deformed into an asymmetric ovoid: elongated on Y, gently tapered so the
// top end is narrower (pointed) and the bottom end is fatter (rounded) — the
// silhouette of a real egg.
// ---------------------------------------------------------------------------

"use client";

import { useMemo } from "react";
import * as THREE from "three";

/**
 * Build (and memoise) an egg-shaped BufferGeometry of unit-ish size.
 * `detail` controls the sphere segment count before deformation.
 */
export function useEggGeometry(detail = 44): THREE.BufferGeometry {
  return useMemo(() => buildEggGeometry(detail), [detail]);
}

/** Non-hook variant for use outside React render (e.g. instanced trays). */
export function buildEggGeometry(detail = 44): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.8));
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // v.y is in [-1, 1]. Taper > 1 at the bottom, < 1 at the top.
    const taper = 1 - 0.16 * v.y;
    v.x *= taper;
    v.z *= taper;
    v.y *= 1.32; // elongate along the long axis
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export interface EggProps {
  color?: string;
  roughness?: number;
  /** Use the pricier physical material (clearcoat sheen) for hero eggs. */
  physical?: boolean;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export function Egg({
  color = "#efe7d4",
  roughness = 0.5,
  physical = false,
  scale = 1,
  position,
  rotation,
  castShadow = true,
  receiveShadow = false,
}: EggProps) {
  const geometry = useEggGeometry(physical ? 64 : 40);

  return (
    <mesh
      geometry={geometry}
      scale={scale}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {physical ? (
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          clearcoat={0.35}
          clearcoatRoughness={0.55}
          sheen={0.5}
          sheenColor="#fff6e0"
        />
      ) : (
        <meshStandardMaterial color={color} roughness={roughness} />
      )}
    </mesh>
  );
}
