// components/three/Lighting.tsx
// ---------------------------------------------------------------------------
// Reusable golden-hour lighting rig for the product scenes (configurator and
// tray preview). The hero farm scene defines its own lights so they line up
// with the visible sun disc.
// ---------------------------------------------------------------------------

"use client";

import { PALETTE } from "@/lib/palette";

export function GoldenHourLights({ shadows = true }: { shadows?: boolean }) {
  return (
    <>
      {/* Sky/ground fill so shadowed sides never go fully black. */}
      <hemisphereLight
        args={[PALETTE.skyHorizon, PALETTE.grassDark, 0.6]}
      />
      <ambientLight intensity={0.28} color={PALETTE.sunGlow} />

      {/* Key light — warm, low, from the upper-left "sun". */}
      <directionalLight
        position={[-5, 5, 3]}
        intensity={2.0}
        color="#ffdca0"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />

      {/* Cool-ish rim from behind for shape separation. */}
      <directionalLight
        position={[4, 3, -5]}
        intensity={0.6}
        color={PALETTE.amber}
      />
    </>
  );
}
