import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { PROJECTS } from "../content";

type Drag = { on: boolean; x: number; moved: number };

export type OrbitMotion = { yaw: number; dragging: boolean };
export type OrbitLayer = "back" | "front";

function Stars() {
  const geometry = useMemo(() => {
    const positions = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#fff4e4" size={0.028} sizeAttenuation />
    </points>
  );
}

function Orbit({
  active,
  onPick,
  offset,
  lift,
  reach,
  layer,
  motionRef,
  reducedMotion,
  visible,
}: {
  active: number;
  onPick: (index: number) => void;
  offset: number;
  lift: number;
  reach: number;
  layer: OrbitLayer;
  motionRef: RefObject<OrbitMotion | null>;
  reducedMotion: boolean;
  visible: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const drag = useRef<Drag>({ on: false, x: 0, moved: 0 });
  const tilt = useRef({ x: 0, y: 0 });
  const { gl, invalidate } = useThree();
  const textures = useTexture(PROJECTS.map((project) => project.image));

  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
    });
  }, [textures]);

  useEffect(() => {
    const motion = motionRef.current;
    if (!motion) return;
    motion.yaw = -(active / PROJECTS.length) * Math.PI * 2;
    if (reducedMotion && group.current) {
      group.current.rotation.y = motion.yaw;
      group.current.rotation.x = -0.32;
      invalidate();
    }
  }, [active, invalidate, motionRef, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !visible) return;
    const move = (event: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      tilt.current.y = ((event.clientX - rect.left) / rect.width - 0.5) * 0.35;
      tilt.current.x = ((event.clientY - rect.top) / rect.height - 0.5) * 0.18;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [gl, reducedMotion, visible]);

  useFrame((_, delta) => {
    if (reducedMotion || !visible) return;
    const motion = motionRef.current;
    const node = group.current;
    if (!motion || !node) return;
    node.rotation.y = THREE.MathUtils.damp(
      node.rotation.y,
      motion.yaw + tilt.current.y,
      5,
      delta,
    );
    node.rotation.x = THREE.MathUtils.damp(
      node.rotation.x,
      -0.32 + tilt.current.x,
      4,
      delta,
    );
  });

  return (
    <group ref={group} position={[offset, lift, 0]}>
      {layer === "back" && (
        <>
          <mesh>
            <sphereGeometry args={[0.78, 48, 48]} />
            <meshStandardMaterial
              color="#e7a24a"
              emissive="#8a4d16"
              emissiveIntensity={0.55}
              roughness={0.32}
              metalness={0.18}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.35, 0.2, 0]}>
            <torusGeometry args={[1.22, 0.012, 12, 90]} />
            <meshBasicMaterial color="#8ee0d4" />
          </mesh>
          <mesh rotation={[Math.PI / 1.9, 0.5, 0.2]}>
            <torusGeometry args={[1.48, 0.008, 12, 90]} />
            <meshBasicMaterial color="#f4efe4" transparent opacity={0.55} />
          </mesh>
        </>
      )}
      {PROJECTS.map((project, index) => {
        const angle = (index / PROJECTS.length) * Math.PI * 2;
        const radius = (index === active ? 2.95 : 2.55) * reach;
        const scale = index === active ? 1.12 : 1;
        return (
          <group
            key={project.id}
            position={[
              Math.sin(angle) * radius,
              Math.sin(angle * 2) * 0.42,
              Math.cos(angle) * radius,
            ]}
            rotation={[0, angle, 0]}
            scale={scale}
          >
            <mesh position={[0, 0, -0.02]}>
              <planeGeometry args={[1.34, 0.86]} />
              <meshBasicMaterial color="#120e18" />
            </mesh>
            <mesh
              onClick={(event) => {
                event.stopPropagation();
                if (drag.current.moved > 8) return;
                onPick(index);
              }}
            >
              <planeGeometry args={[1.2, 0.74]} />
              <meshBasicMaterial
                map={textures[index]}
                toneMapped={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Scene(props: {
  active: number;
  onPick: (index: number) => void;
  offset: number;
  lift: number;
  reach: number;
  layer: OrbitLayer;
  motionRef: RefObject<OrbitMotion | null>;
  reducedMotion: boolean;
  visible: boolean;
}) {
  return (
    <>
      {props.layer === "back" && (
        <>
          <ambientLight intensity={0.7} />
          <pointLight position={[4, 2, 4]} intensity={28} color="#ffd7a8" />
          <pointLight position={[-3, -1, 2]} intensity={12} color="#7ee0d4" />
          <Stars />
        </>
      )}
      <Orbit {...props} />
    </>
  );
}

export function OrbitHero({
  active,
  onPick,
  narrow,
  layer,
  motionRef,
  reducedMotion,
  visible,
}: {
  active: number;
  onPick: (index: number) => void;
  narrow: boolean;
  layer: OrbitLayer;
  motionRef: RefObject<OrbitMotion | null>;
  reducedMotion: boolean;
  visible: boolean;
}) {
  return (
    <Canvas
      frameloop={reducedMotion || !visible ? "demand" : "always"}
      dpr={narrow ? 1 : [1, 1.35]}
      camera={{ position: [0, 0.2, narrow ? 7.4 : 6.3], fov: narrow ? 46 : 40 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <Suspense fallback={null}>
        <Scene
          active={active}
          onPick={onPick}
          offset={narrow ? 0 : 2.4}
          lift={narrow ? 1.45 : 0.15}
          reach={narrow ? 0.5 : 1}
          layer={layer}
          motionRef={motionRef}
          reducedMotion={reducedMotion}
          visible={visible}
        />
      </Suspense>
    </Canvas>
  );
}
