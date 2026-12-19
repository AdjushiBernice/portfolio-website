import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { live } from '../live'

export function Astronaut({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const legL = useRef<THREE.Group>(null)
  const legR = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Group>(null)
  const armR = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (reducedMotion) return
    const stride = Math.sin(state.clock.elapsedTime * (8 + live.speed)) * Math.min(1, live.speed / 2.2)
    if (legL.current) legL.current.rotation.x = stride * 0.7
    if (legR.current) legR.current.rotation.x = -stride * 0.7
    if (armL.current) armL.current.rotation.x = -stride * 0.45
    if (armR.current) armR.current.rotation.x = stride * 0.45
  })

  return (
    <group position={[0, -0.08, 0]}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <boxGeometry args={[0.46, 0.52, 0.28]} />
        <meshStandardMaterial color="#f3ecdf" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.08, 0.15]}>
        <boxGeometry args={[0.28, 0.34, 0.06]} />
        <meshStandardMaterial color="#e2a14a" emissive="#e2a14a" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 0.42, 0.02]} castShadow>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#f7f1e6" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.4, 0.14]}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <meshStandardMaterial color="#10242c" emissive="#8ee0d4" emissiveIntensity={0.35} roughness={0.15} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.12, -0.18]}>
        <boxGeometry args={[0.28, 0.36, 0.16]} />
        <meshStandardMaterial color="#2c333b" />
      </mesh>
      <mesh position={[-0.08, 0.02, -0.28]}>
        <boxGeometry args={[0.08, 0.08, 0.1]} />
        <meshStandardMaterial color="#8ee0d4" emissive="#8ee0d4" emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0.08, 0.02, -0.28]}>
        <boxGeometry args={[0.08, 0.08, 0.1]} />
        <meshStandardMaterial color="#e2a14a" emissive="#e2a14a" emissiveIntensity={1.1} />
      </mesh>
      <group ref={armL} position={[-0.32, 0.16, 0]}>
        <mesh position={[0, -0.16, 0]}>
          <boxGeometry args={[0.12, 0.36, 0.12]} />
          <meshStandardMaterial color="#f3ecdf" />
        </mesh>
      </group>
      <group ref={armR} position={[0.32, 0.16, 0]}>
        <mesh position={[0, -0.16, 0]}>
          <boxGeometry args={[0.12, 0.36, 0.12]} />
          <meshStandardMaterial color="#f3ecdf" />
        </mesh>
      </group>
      <group ref={legL} position={[-0.12, -0.26, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.14, 0.4, 0.16]} />
          <meshStandardMaterial color="#f3ecdf" />
        </mesh>
        <mesh position={[0, -0.4, 0.04]}>
          <boxGeometry args={[0.15, 0.08, 0.22]} />
          <meshStandardMaterial color="#24282e" />
        </mesh>
      </group>
      <group ref={legR} position={[0.12, -0.26, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.14, 0.4, 0.16]} />
          <meshStandardMaterial color="#f3ecdf" />
        </mesh>
        <mesh position={[0, -0.4, 0.04]}>
          <boxGeometry args={[0.15, 0.08, 0.22]} />
          <meshStandardMaterial color="#24282e" />
        </mesh>
      </group>
    </group>
  )
}

function Wheels({
  motion,
  reducedMotion,
}: {
  motion?: { speed: number; steer: number };
  reducedMotion: boolean;
}) {
  const spin = useRef(0)
  const wheels = useRef<(THREE.Group | null)[]>([])
  useFrame((_, dt) => {
    if (reducedMotion) return
    spin.current += (motion?.speed ?? 0) * dt * 0.85
    const steer = (motion?.steer ?? 0) * 0.4
    wheels.current.forEach((wheel, index) => {
      if (!wheel) return
      wheel.rotation.x = spin.current
      wheel.rotation.y = index < 2 ? steer : 0
    })
  })
  const spots: [number, number, number][] = [
    [-0.78, 0.28, 1.02],
    [0.78, 0.28, 1.02],
    [-0.78, 0.28, -1.05],
    [0.78, 0.28, -1.05],
  ]
  return (
    <>
      {spots.map((spot, index) => (
        <group key={spot.join()} position={spot} ref={(node) => { wheels.current[index] = node }}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.22, 14]} />
            <meshStandardMaterial color="#161616" roughness={0.7} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.24, 10]} />
            <meshStandardMaterial color="#c8c2b6" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function PoliceBar({ reducedMotion }: { reducedMotion: boolean }) {
  const red = useRef<THREE.Mesh>(null)
  const blue = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (reducedMotion) return
    const on = Math.sin(state.clock.elapsedTime * 16) > 0
    if (red.current) red.current.visible = on
    if (blue.current) blue.current.visible = !on
  })
  return (
    <group position={[0, 1.12, 0]}>
      <mesh>
        <boxGeometry args={[0.7, 0.1, 0.22]} />
        <meshStandardMaterial color="#11131a" />
      </mesh>
      <mesh ref={red} position={[-0.18, 0.08, 0]}>
        <boxGeometry args={[0.22, 0.08, 0.16]} />
        <meshStandardMaterial color="#ff4d4d" emissive="#ff2a2a" emissiveIntensity={3} />
      </mesh>
      <mesh ref={blue} position={[0.18, 0.08, 0]} visible={!reducedMotion}>
        <boxGeometry args={[0.22, 0.08, 0.16]} />
        <meshStandardMaterial color="#4d7dff" emissive="#2a4dff" emissiveIntensity={3} />
      </mesh>
    </group>
  )
}

export function Car({
  police = false,
  hero = false,
  motion,
  reducedMotion = false,
}: {
  police?: boolean
  hero?: boolean
  motion?: { speed: number; steer: number }
  reducedMotion?: boolean
}) {
  const horn = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (!hero) return
    live.horn = Math.max(0, live.horn - dt * 1.4)
    if (!horn.current) return
    if (reducedMotion) {
      horn.current.visible = false
      return
    }
    const pulse = live.horn
    horn.current.visible = pulse > 0.04
    const scale = 1 + (1 - pulse) * 3
    horn.current.scale.set(scale, scale, scale)
    const material = horn.current.material
    if (!Array.isArray(material)) material.opacity = pulse * 0.45
  })

  const body = police ? '#1a2d66' : hero ? '#f4efe4' : '#d5dbe6'
  const glass = police ? '#b9c7e6' : '#b7e4df'

  return (
    <group>
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[1.62, 0.4, 3.25]} />
        <meshStandardMaterial color={body} roughness={0.42} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.86, -0.12]}>
        <boxGeometry args={[1.38, 0.38, 1.55]} />
        <meshStandardMaterial color={glass} roughness={0.12} metalness={0.05} transparent opacity={0.82} />
      </mesh>
      <mesh position={[0.48, 0.5, 1.64]}>
        <boxGeometry args={[0.28, 0.1, 0.06]} />
        <meshStandardMaterial color="#fff3cf" emissive="#ffe3a3" emissiveIntensity={hero || police ? 2 : 0.3} />
      </mesh>
      <mesh position={[-0.48, 0.5, 1.64]}>
        <boxGeometry args={[0.28, 0.1, 0.06]} />
        <meshStandardMaterial color="#fff3cf" emissive="#ffe3a3" emissiveIntensity={hero || police ? 2 : 0.3} />
      </mesh>
      <mesh position={[0.48, 0.5, -1.64]}>
        <boxGeometry args={[0.26, 0.08, 0.05]} />
        <meshStandardMaterial color="#ff5a4a" emissive="#ff2a22" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-0.48, 0.5, -1.64]}>
        <boxGeometry args={[0.26, 0.08, 0.05]} />
        <meshStandardMaterial color="#ff5a4a" emissive="#ff2a22" emissiveIntensity={0.8} />
      </mesh>
      {hero && (
        <mesh position={[0, 1.16, -0.1]}>
          <boxGeometry args={[0.46, 0.14, 0.46]} />
          <meshStandardMaterial color="#e2a14a" emissive="#e2a14a" emissiveIntensity={0.7} />
        </mesh>
      )}
      {hero && (
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[1.3, 0.05, 2.4]} />
          <meshStandardMaterial color="#8ee0d4" emissive="#8ee0d4" emissiveIntensity={0.8} />
        </mesh>
      )}
      {police && <PoliceBar reducedMotion={reducedMotion} />}
      {hero && (
        <mesh ref={horn} position={[0, 0.6, 0]} visible={false}>
          <ringGeometry args={[0.8, 0.92, 24]} />
          <meshBasicMaterial color="#f4efe4" transparent opacity={0.4} side={THREE.DoubleSide} />
        </mesh>
      )}
      <Wheels motion={motion} reducedMotion={reducedMotion} />
    </group>
  )
}

export function Person({
  color,
  reducedMotion = false,
}: {
  color: string;
  reducedMotion?: boolean;
}) {
  const arm = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (reducedMotion) return
    if (arm.current) arm.current.rotation.z = Math.sin(state.clock.elapsedTime * 3.2) * 0.55
  })
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.42, 4, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#f0c9a0" />
      </mesh>
      <group ref={arm} position={[0.18, 0.72, 0]}>
        <mesh position={[0.16, 0, 0]}>
          <boxGeometry args={[0.28, 0.07, 0.07]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>
    </group>
  )
}
