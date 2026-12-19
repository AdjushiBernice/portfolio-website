import { Canvas, useFrame } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import { lazy, Suspense } from "react";
import * as THREE from "three";
import { setEngine, setSiren, syncRadio } from "../audio";
import { controlMap } from "../controls";
import { useGame } from "../state";
import { Overlay } from "./Overlay";

const City = lazy(() =>
  import("../scene/City").then((module) => ({ default: module.City })),
);
const Studio = lazy(() =>
  import("../scene/Studio").then((module) => ({ default: module.Studio })),
);

function AudioSync() {
  useFrame(() => {
    const game = useGame.getState();
    syncRadio(game.muted || game.mode === "boot" ? 0 : game.station);
    if (game.mode !== "city") {
      setEngine(0);
      setSiren(false);
    }
  });
  return null;
}

function World({ reducedMotion }: { reducedMotion: boolean }) {
  const mode = useGame((state) => state.mode);
  return (
    <>
      <AudioSync />
      {mode === "city" ? (
        <City reducedMotion={reducedMotion} />
      ) : (
        <Studio enabled={mode === "studio"} reducedMotion={reducedMotion} />
      )}
    </>
  );
}

export default function Game({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <KeyboardControls map={controlMap}>
        <Canvas
          shadows
          dpr={[1, 1.65]}
          camera={{ fov: 52, position: [14, 10, 16], near: 0.1, far: 300 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.15;
            gl.setClearColor("#090a0e");
          }}
        >
          <Suspense fallback={null}>
            <World reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </KeyboardControls>
      <Overlay />
    </>
  );
}
