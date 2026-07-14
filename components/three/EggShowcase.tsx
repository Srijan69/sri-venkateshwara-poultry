// components/three/EggShowcase.tsx
// ---------------------------------------------------------------------------
// The configurator's hero object: one large, physically-shaded egg the user
// can grab and spin. It idly turntables on its own (until released far enough
// to keep the offset), and its shell colour is driven live by the shared order
// store — pick "Country / Nati" in the UI and this egg turns rustic brown.
//
// Interaction uses drei <PresentationControls> scoped to the object (global
// off) so dragging the egg never hijacks page/touch scrolling on mobile.
// ---------------------------------------------------------------------------

"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PresentationControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { Egg } from "./Egg";
import { GoldenHourLights } from "./Lighting";
import { PRODUCTS } from "@/lib/products";
import { useOrderStore } from "@/lib/store";
import { useIsMobile, usePrefersReducedMotion } from "@/lib/hooks";

/* -------------------------------------------------------------------------- */
/* The spinning egg                                                            */
/* -------------------------------------------------------------------------- */

function SpinningEgg({
  color,
  spin,
  castShadow,
}: {
  color: string;
  spin: boolean;
  castShadow: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!spin || !ref.current) return;
    // Slow, weighted turntable. delta-based so it's frame-rate independent.
    ref.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={ref}>
      {/* Fixed slight tilt so the egg reads as an egg, not a spinning pill. */}
      <Egg
        color={color}
        physical
        roughness={0.42}
        scale={1.55}
        rotation={[0.14, 0, 0.1]}
        castShadow={castShadow}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Canvas                                                                      */
/* -------------------------------------------------------------------------- */

export default function EggShowcase() {
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  // Subscribe to just the field we need so unrelated store changes (quantity)
  // don't re-render this component.
  const eggType = useOrderStore((s) => s.eggType);
  const color = PRODUCTS[eggType].shellColor;

  const highQuality = !isMobile;

  return (
    <Canvas
      shadows={highQuality}
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ position: [0, 0.2, 5], fov: 38, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
    >
      <GoldenHourLights shadows={highQuality} />

      <PresentationControls
        global={false}
        cursor
        speed={1.3}
        // Let the user tumble it freely-ish, with a soft spring return feel.
        polar={[-0.35, 0.35]}
        azimuth={[-Infinity, Infinity]}
        damping={0.25}
      >
        <SpinningEgg color={color} spin={!reduced} castShadow={highQuality} />
      </PresentationControls>

      {/* Soft grounding shadow so the egg doesn't float. */}
      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={0.4}
        scale={7}
        blur={2.6}
        far={4}
        color="#3f2d18"
      />
    </Canvas>
  );
}
