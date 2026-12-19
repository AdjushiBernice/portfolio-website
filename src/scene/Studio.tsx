import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars, useTexture } from '@react-three/drei'
import { CuboidCollider, Physics, RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { FEATURED, JOBS, PROFILE, SKILLS, projectById, type Project } from '../content'
import { live } from '../live'
import { useGame } from '../state'
import { useInteractable } from '../useInteractable'
import { Label } from './Label'
import { BootCamera, Player } from './player'

const H = 3.45
const T = 0.42
const E = 8
const O = 24
const G = 1.45
const Y = H / 2

const HUB = '#2a261f'
const PROJ = '#1c2a2a'
const ABOUT = '#2c261c'
const ARCADE = '#2a1c24'
const COMMS = '#1b2430'

type WallSpec = { p: [number, number, number]; a: [number, number, number]; c: string }

function wx(z: number, x0: number, x1: number, c: string): WallSpec {
  return { p: [(x0 + x1) / 2, Y, z], a: [Math.abs(x1 - x0), H, T], c }
}
function wz(x: number, z0: number, z1: number, c: string): WallSpec {
  return { p: [x, Y, (z0 + z1) / 2], a: [T, H, Math.abs(z1 - z0)], c }
}

const WALLS: WallSpec[] = [
  wx(-E, -E, -G, HUB),
  wx(-E, G, E, HUB),
  wx(E, -E, -G, HUB),
  wx(E, G, E, HUB),
  wz(E, -E, -G, HUB),
  wz(E, G, E, HUB),
  wz(-E, -E, -G, HUB),
  wz(-E, G, E, HUB),
  wx(-O, -E, E, PROJ),
  wz(-E, -O, -E, PROJ),
  wz(E, -O, -E, PROJ),
  wz(O, -E, E, ABOUT),
  wx(-E, E, O, ABOUT),
  wx(E, E, O, ABOUT),
  wz(-O, -E, E, ARCADE),
  wx(-E, -O, -E, ARCADE),
  wx(E, -O, -E, ARCADE),
  wx(O, -E, E, COMMS),
  wz(-E, E, O, COMMS),
  wz(E, E, O, COMMS),
]

function floorTexture(fill: string, line: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = line
  ctx.lineWidth = 2
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 256)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(256, i)
    ctx.stroke()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(3, 3)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function Floor({
  position,
  size,
  fill,
  line,
}: {
  position: [number, number, number]
  size: [number, number]
  fill: string
  line: string
}) {
  const texture = useMemo(() => floorTexture(fill, line), [fill, line])
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial map={texture} roughness={0.95} />
    </mesh>
  )
}

function Exhibit({ project, position }: { project: Project; position: [number, number, number] }) {
  const texture = useTexture(project.image)
  texture.colorSpace = THREE.SRGBColorSpace
  useInteractable(project.id, [position[0], 1.1, position[2] + 1.2], project.name, 2.2, () => {
    useGame.getState().openProject(project.id)
  })
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.78, 0.5, 0.4]} position={[0, 0.5, 0]} />
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 1, 0.8]} />
          <meshStandardMaterial color="#241c16" roughness={0.78} />
        </mesh>
      </RigidBody>
      <mesh position={[0, 1.28, 0.42]}>
        <planeGeometry args={[1.22, 0.74]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.28, 0.4]}>
        <planeGeometry args={[1.32, 0.84]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <Label text={project.name} position={[0, 1.9, 0.46]} size={[1.55, 0.32]} />
    </group>
  )
}

function JobSlab({ id, role, place, position }: { id: string; role: string; place: string; position: [number, number, number] }) {
  useInteractable(`${id}-job`, [position[0], 1.2, position[2] + 1.2], place, 2.1, () => {
    useGame.getState().openJob(id)
  })
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.55, 1.05, 0.12]} position={[0, 1.05, 0]} />
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[1.1, 2.1, 0.18]} />
          <meshStandardMaterial color="#3a3124" roughness={0.7} />
        </mesh>
      </RigidBody>
      <Label text={place} position={[0, 1.45, 0.12]} size={[1.05, 0.42]} color="#f4efe4" />
      <Label text={role} position={[0, 0.95, 0.12]} size={[1.05, 0.28]} color="#e2a14a" />
    </group>
  )
}

function Chip({
  id,
  position,
  reducedMotion,
}: {
  id: string;
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null)
  const taken = useGame((s) => !!s.chips[id])
  useFrame((state) => {
    if (!ref.current || taken) return
    if (!reducedMotion) {
      ref.current.rotation.y += 0.02
      ref.current.position.y =
        position[1] +
        Math.sin(state.clock.elapsedTime * 2.2 + position[0]) * 0.12
    }
    if (useGame.getState().mode !== 'studio') return
    const dx = live.x - position[0]
    const dz = live.z - position[2]
    if (dx * dx + dz * dz < 1.35) useGame.getState().collectChip(id)
  })
  if (taken) return null
  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial color="#8ee0d4" emissive="#8ee0d4" emissiveIntensity={2} />
    </mesh>
  )
}

function Portal({ reducedMotion }: { reducedMotion: boolean }) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (!reducedMotion && ring.current) ring.current.rotation.z += dt * 0.45
  })
  useInteractable('city-gate', [0, 1.2, 19.2], 'Enter the city', 2.5, () => {
    useGame.getState().setMode('city')
  })
  return (
    <group position={[0, 1.45, 20.2]}>
      <mesh ref={ring}>
        <torusGeometry args={[1.25, 0.07, 16, 48]} />
        <meshStandardMaterial color="#8ee0d4" emissive="#8ee0d4" emissiveIntensity={1.6} />
      </mesh>
      <mesh>
        <circleGeometry args={[1.05, 40]} />
        <meshBasicMaterial color="#12343a" transparent opacity={0.35} />
      </mesh>
      <Label text="CITY" position={[0, 1.85, 0]} size={[1.3, 0.36]} color="#8ee0d4" />
    </group>
  )
}

function ArcadeCabinet({
  position,
  game,
  label,
  color,
}: {
  position: [number, number, number]
  game: 'orbit' | 'memory'
  label: string
  color: string
}) {
  useInteractable(game, [position[0], 1.2, position[2] + 1.1], label, 2, () => {
    useGame.getState().setPanel({ kind: 'arcade', game })
  })
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.45, 0.85, 0.4]} position={[0, 0.85, 0]} />
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.9, 1.7, 0.7]} />
          <meshStandardMaterial color="#1a1218" />
        </mesh>
      </RigidBody>
      <mesh position={[0, 1.35, 0.36]} rotation={[-0.2, 0, 0]}>
        <planeGeometry args={[0.62, 0.48]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
      </mesh>
      <Label text={label} position={[0, 1.9, 0.2]} size={[1.3, 0.28]} color={color} />
    </group>
  )
}

function Door({ position, rotation = 0, color }: { position: [number, number, number]; rotation?: number; color: string }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[-1.48, 0, 0]}>
        <boxGeometry args={[0.08, 2.55, 0.5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[1.48, 0, 0]}>
        <boxGeometry args={[0.08, 2.55, 0.5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <boxGeometry args={[3.04, 0.08, 0.5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
      </mesh>
    </group>
  )
}

const EXHIBIT_SPOTS: [number, number, number][] = [
  [-4.5, 0, -13],
  [0, 0, -13],
  [4.5, 0, -13],
  [-4.5, 0, -19.2],
  [0, 0, -19.2],
  [4.5, 0, -19.2],
]

export function Studio({
  enabled,
  reducedMotion,
}: {
  enabled: boolean;
  reducedMotion: boolean;
}) {
  const featured = FEATURED.map((id) => projectById(id)).filter((item): item is Project => !!item)
  const portrait = useTexture(PROFILE.portrait)
  portrait.colorSpace = THREE.SRGBColorSpace

  return (
    <>
      <color attach="background" args={['#090a0e']} />
      <fog attach="fog" args={['#090a0e', 14, 46]} />
      <Stars
        radius={70}
        depth={30}
        count={700}
        factor={3}
        fade
        speed={reducedMotion ? 0 : 0.4}
      />
      <hemisphereLight args={['#d7e4ff', '#3a2a18', 0.55]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[8, 16, 8]} intensity={2.4} castShadow color="#fff4e4" shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[0, 3, 0]} intensity={10} distance={16} color="#e2a14a" />
      <pointLight position={[0, 3, -16]} intensity={8} distance={16} color="#8ee0d4" />
      <pointLight position={[16, 3, 0]} intensity={8} distance={14} color="#e7b56a" />
      <pointLight position={[-16, 3, 0]} intensity={8} distance={14} color="#e48aaa" />
      <pointLight position={[0, 3, 16]} intensity={8} distance={14} color="#8ec8e8" />

      <Physics gravity={[0, -22, 0]}>
        <RigidBody type="fixed" colliders={false} position={[0, -0.3, 0]}>
          <CuboidCollider args={[42, 0.3, 42]} />
        </RigidBody>
        {WALLS.map((wall, index) => (
          <RigidBody key={index} type="fixed" colliders="cuboid" position={wall.p}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={wall.a} />
              <meshStandardMaterial color={wall.c} roughness={0.92} />
            </mesh>
          </RigidBody>
        ))}
        <Player enabled={enabled} reducedMotion={reducedMotion} />

      <Floor position={[0, 0.02, 0]} size={[15.2, 15.2]} fill="#17140f" line="rgba(226,161,74,0.22)" />
      <Floor position={[0, 0.02, -16]} size={[15.2, 15.2]} fill="#101816" line="rgba(142,224,212,0.2)" />
      <Floor position={[16, 0.02, 0]} size={[15.2, 15.2]} fill="#1a150f" line="rgba(226,161,74,0.16)" />
      <Floor position={[-16, 0.02, 0]} size={[15.2, 15.2]} fill="#1a1014" line="rgba(228,138,170,0.2)" />
      <Floor position={[0, 0.02, 16]} size={[15.2, 15.2]} fill="#10141a" line="rgba(142,200,232,0.2)" />

      <mesh position={[0, 0.045, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.1]} />
        <meshStandardMaterial color="#8ee0d4" emissive="#8ee0d4" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[8, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 2.6]} />
        <meshStandardMaterial color="#e2a14a" emissive="#e2a14a" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[-8, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 2.6]} />
        <meshStandardMaterial color="#e48aaa" emissive="#e48aaa" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.045, 8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.1]} />
        <meshStandardMaterial color="#8ec8e8" emissive="#8ec8e8" emissiveIntensity={0.3} />
      </mesh>

      <Door position={[0, 1.25, -8]} color="#8ee0d4" />
      <Door position={[8, 1.25, 0]} rotation={Math.PI / 2} color="#e2a14a" />
      <Door position={[-8, 1.25, 0]} rotation={Math.PI / 2} color="#e48aaa" />
      <Door position={[0, 1.25, 8]} color="#8ec8e8" />

      <Label text="PROJECTS" position={[0, 2.85, -7.55]} size={[2.4, 0.38]} color="#8ee0d4" />
      <Label text="JOBS" position={[7.55, 2.85, 0]} size={[1.6, 0.36]} color="#e2a14a" rotation={[0, Math.PI / 2, 0]} />
      <Label text="ARCADE" position={[-7.55, 2.85, 0]} size={[1.8, 0.36]} color="#e48aaa" rotation={[0, -Math.PI / 2, 0]} />
      <Label text="DESK" position={[0, 2.85, 7.55]} size={[1.6, 0.36]} color="#8ec8e8" rotation={[0, Math.PI, 0]} />

      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.15, 2.28, 64]} />
        <meshBasicMaterial color="#e2a14a" transparent opacity={0.85} />
      </mesh>
      <Label text="FAVOUR" position={[0, 0.07, 0]} size={[2.4, 0.5]} rotation={[-Math.PI / 2, 0, 0]} />

      {featured.map((project, index) => (
        <Exhibit key={project.id} project={project} position={EXHIBIT_SPOTS[index]} />
      ))}

      {JOBS.map((job, index) => (
        <JobSlab
          key={job.id}
          id={job.id}
          role={job.role}
          place={job.place}
          position={[11.3 + index * 3.15, 0, -5]}
        />
      ))}

      <mesh position={[23.52, 1.55, 3.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.35, 1.8]} />
        <meshBasicMaterial map={portrait} toneMapped={false} />
      </mesh>
      <mesh position={[23.64, 1.55, 3.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 1.96]} />
        <meshStandardMaterial color="#3a3124" />
      </mesh>

      <AboutPedestal />
      <SkillRing />

      <ArcadeCabinet position={[-18.2, 0, -1.6]} game="orbit" label="Orbit Run" color="#e2a14a" />
      <ArcadeCabinet position={[-13.6, 0, 2.4]} game="memory" label="Signal Match" color="#e48aaa" />

      <CommsDesk />
      <Portal reducedMotion={reducedMotion} />

      <Chip id="hub" position={[5.2, 1.05, 5.2]} reducedMotion={reducedMotion} />
      <Chip id="projects" position={[-5.4, 1.15, -21]} reducedMotion={reducedMotion} />
      <Chip id="about" position={[20.5, 1.15, 5.4]} reducedMotion={reducedMotion} />
      <Chip id="arcade" position={[-20.4, 1.15, -5.2]} reducedMotion={reducedMotion} />
      <Chip id="comms" position={[5.3, 1.15, 18.5]} reducedMotion={reducedMotion} />
      </Physics>

      {!enabled && <BootCamera />}
    </>
  )
}

function AboutPedestal() {
  useInteractable('about-bio', [16, 1.1, 1.6], 'Read the bio', 2.2, () => {
    useGame.getState().setPanel({ kind: 'about' })
  })
  return (
    <group position={[16, 0, 0]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.9, 20]} />
        <meshStandardMaterial color="#3a3124" />
      </mesh>
      <Label text="ABOUT" position={[0, 1.15, 0]} size={[1.2, 0.28]} billboard color="#e2a14a" />
    </group>
  )
}

function SkillRing() {
  return (
    <group position={[16, 1.6, 4.2]}>
      {SKILLS.slice(0, 8).map((skill, index) => {
        const angle = (index / 8) * Math.PI * 2
        const x = Math.cos(angle) * 2.1
        const z = Math.sin(angle) * 1.5
        return (
          <group key={skill} position={[x, Math.sin(index) * 0.15, z]}>
            <mesh>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial color="#e2a14a" emissive="#e2a14a" emissiveIntensity={0.5} />
            </mesh>
            <Label text={skill} position={[0, 0.28, 0]} size={[0.9, 0.22]} billboard />
          </group>
        )
      })}
    </group>
  )
}

function CommsDesk() {
  useInteractable('contact', [0, 1.1, 13.2], 'Contact and resume', 2.3, () => {
    useGame.getState().setPanel({ kind: 'contact' })
  })
  return (
    <group position={[0, 0, 12]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.3, 0.45, 0.45]} position={[0, 0.45, 0]} />
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[2.6, 0.9, 0.9]} />
          <meshStandardMaterial color="#1a2430" />
        </mesh>
      </RigidBody>
      <Label text={PROFILE.email} position={[0, 1.15, 0.48]} size={[2.4, 0.32]} color="#8ec8e8" />
    </group>
  )
}

useTexture.preload([...FEATURED.map((id) => projectById(id)?.image ?? ''), PROFILE.portrait].filter(Boolean))
