import { useEffect, useLayoutEffect, useMemo, useRef, useState, memo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboardControls, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { projectById } from '../content'
import type { ControlName } from '../controls'
import {
  BUILDINGS,
  DISTRICTS,
  FENCES,
  ROAD_OFFSETS,
  SPACING,
  billboardPose,
  hash,
} from '../cityData'
import { BOARDS, createSim, stepCity, type Sim } from '../citySim'
import { touch } from '../live'
import { useGame } from '../state'
import { Label } from './Label'
import { Car, Person } from './meshes'

const PAX_COLORS = ['#e2a14a', '#8ee0d4', '#e48aaa', '#8ec8e8', '#f0d8a8', '#c7b0f0']

function facadeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  if (!ctx) return texture
  ctx.fillStyle = '#141820'
  ctx.fillRect(0, 0, 128, 256)
  for (let y = 8; y < 250; y += 20) {
    for (let x = 8; x < 120; x += 16) {
      const n = hash(x * 0.37 + y * 1.7)
      ctx.fillStyle = n < 0.42 ? '#1b2330' : n > 0.78 ? '#f0d7a8' : n > 0.6 ? '#9fd7ff' : '#7ee0c8'
      ctx.fillRect(x, y, 9, 12)
    }
  }
  texture.needsUpdate = true
  return texture
}

const Buildings = memo(function Buildings({ day }: { day: boolean }) {
  const facade = useMemo(() => facadeTexture(), [])
  return (
    <>
      {BUILDINGS.map((block) => {
        const map = facade.clone()
        map.repeat.set(block.w / 5.5, block.h / 4.2)
        map.needsUpdate = true
        return (
          <group key={`${block.ix}-${block.iz}`}>
            <mesh position={[block.x, block.h / 2, block.z]} receiveShadow>
              <boxGeometry args={[block.w, block.h, block.d]} />
              <meshStandardMaterial
                color={day ? '#c5ccd6' : '#d5dbe6'}
                map={map}
                emissive="#ffffff"
                emissiveMap={map}
                emissiveIntensity={day ? 0.18 : 0.95}
                roughness={0.86}
              />
            </mesh>
            <mesh position={[block.x, block.h + 0.25, block.z]}>
              <boxGeometry args={[block.w * 0.94, 0.5, block.d * 0.94]} />
              <meshStandardMaterial color={day ? '#8b93a1' : '#0d1218'} />
            </mesh>
          </group>
        )
      })}
    </>
  )
})

function LaneMarks({ day }: { day: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    let index = 0
    for (const offset of ROAD_OFFSETS) {
      const center = offset * SPACING
      for (let step = -90; step <= 90; step += 8) {
        dummy.position.set(step, 0.06, center)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(2.1, 1, 0.16)
        dummy.updateMatrix()
        mesh.setMatrixAt(index, dummy.matrix)
        index += 1
        dummy.position.set(center, 0.06, step)
        dummy.scale.set(0.16, 1, 2.1)
        dummy.updateMatrix()
        mesh.setMatrixAt(index, dummy.matrix)
        index += 1
      }
    }
    mesh.count = index
    mesh.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 700]}>
      <boxGeometry args={[1, 0.03, 1]} />
      <meshBasicMaterial color={day ? '#f4efe4' : '#e2a14a'} toneMapped={false} />
    </instancedMesh>
  )
}

function Billboards() {
  return (
    <>
      {BOARDS.map((board) => {
        const pose = billboardPose(board.ix, board.iz, board.face)
        const project = projectById(board.id)
        if (!pose || !project) return null
        return <Billboard key={board.id} url={project.image} name={project.name} pose={pose} />
      })}
    </>
  )
}

function Billboard({
  url,
  name,
  pose,
}: {
  url: string
  name: string
  pose: { x: number; y: number; z: number; rot: number }
}) {
  const texture = useTexture(url)
  texture.colorSpace = THREE.SRGBColorSpace
  return (
    <group position={[pose.x, pose.y, pose.z]} rotation={[0, pose.rot, 0]}>
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[6.4, 3.8]} />
        <meshStandardMaterial color="#0c0e12" />
      </mesh>
      <mesh>
        <planeGeometry args={[6, 3.4]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <Label text={name} position={[0, 2.15, 0.05]} size={[4.2, 0.55]} />
    </group>
  )
}

function Beacon({
  position,
  color,
  reducedMotion,
}: {
  position: [number, number, number];
  color: string;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (reducedMotion) return
    const material = ref.current?.material
    if (material && !Array.isArray(material)) material.opacity = 0.28 + Math.sin(state.clock.elapsedTime * 4) * 0.12
  })
  return (
    <group position={position}>
      <mesh ref={ref} position={[0, 8, 0]}>
        <cylinderGeometry args={[0.35, 0.55, 16, 12, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.35, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export function City({ reducedMotion }: { reducedMotion: boolean }) {
  const sim = useRef<Sim>(createSim())
  const motion = useRef({ speed: 0, steer: 0 })
  const car = useRef<THREE.Group>(null)
  const cops = useRef<(THREE.Group | null)[]>([])
  const traffic = useRef<(THREE.Group | null)[]>([])
  const desired = useRef(new THREE.Vector3())
  const snapped = useRef(false)
  const prevInteract = useRef(false)
  const prevHorn = useRef(false)
  const [, getKeys] = useKeyboardControls<ControlName>()
  const { camera } = useThree()
  const day = useGame((s) => s.day)
  const [version, setVersion] = useState(0)
  const seen = useRef(0)

  useEffect(() => {
    useGame.getState().setRide('')
    useGame.getState().setHeat(0)
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const game = useGame.getState()
    const keys = getKeys()
    const locked = !!game.panel || game.paused
    let throttle = locked ? 0 : touch.y
    let steer = locked ? 0 : touch.x
    if (!locked && keys.forward) throttle += 1
    if (!locked && keys.back) throttle -= 1
    if (!locked && keys.left) steer -= 1
    if (!locked && keys.right) steer += 1
    throttle = Math.max(-1, Math.min(1, throttle))
    steer = Math.max(-1, Math.min(1, steer))
    const interact = !locked && (keys.interact || touch.interact)
    const horn = !locked && keys.horn
    stepCity(
      sim.current,
      dt,
      {
        throttle,
        steer,
        brake: !locked && (keys.jump || touch.brake),
        nitro: !locked && (keys.nitro || touch.nitro),
        hornEdge: horn && !prevHorn.current,
        interactEdge: interact && !prevInteract.current,
        locked,
      },
      motion.current,
    )
    prevInteract.current = interact
    prevHorn.current = horn
    if (!keys.interact) touch.interact = false

    const pose = sim.current
    if (car.current) {
      car.current.position.set(pose.x, 0, pose.z)
      car.current.rotation.set(-pose.speed * 0.004, pose.heading, -motion.current.steer * 0.07)
    }
    pose.police.forEach((cop, index) => {
      const mesh = cops.current[index]
      if (!mesh) return
      mesh.visible = cop.active
      mesh.position.set(cop.x, 0, cop.z)
      mesh.rotation.set(0, cop.heading, 0)
    })
    pose.traffic.forEach((item, index) => {
      const mesh = traffic.current[index]
      if (!mesh) return
      mesh.position.set(item.x, 0, item.z)
      mesh.rotation.y = item.heading
    })
    if (pose.dirty !== seen.current) {
      seen.current = pose.dirty
      setVersion((value) => value + 1)
    }

    const back = 8.5 + Math.min(2.4, Math.abs(pose.speed) * 0.06)
    desired.current.set(
      pose.x - Math.sin(pose.heading) * back,
      3.8 + Math.min(1.4, Math.abs(pose.speed) * 0.04),
      pose.z - Math.cos(pose.heading) * back,
    )
    if (!snapped.current) {
      camera.position.copy(desired.current)
      snapped.current = true
    } else camera.position.lerp(desired.current, 1 - Math.exp(-4.5 * dt))
    camera.lookAt(pose.x + Math.sin(pose.heading) * 5, 1, pose.z + Math.cos(pose.heading) * 5)
  })

  const ride = sim.current.ride
  const waiting = sim.current.waiting

  return (
    <>
      <color attach="background" args={[day ? '#d5dbe6' : '#070910']} />
      <fog attach="fog" args={[day ? '#d5dbe6' : '#070910', 36, day ? 170 : 125]} />
      <hemisphereLight args={[day ? '#fff6ea' : '#243044', day ? '#8d8478' : '#1a140e', day ? 0.85 : 0.32]} />
      <ambientLight intensity={day ? 0.45 : 0.18} />
      <directionalLight position={[30, 50, 16]} intensity={day ? 2.8 : 0.45} color={day ? '#fff8ee' : '#9eb6e8'} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color={day ? '#6a727e' : '#10141b'} />
      </mesh>

      {ROAD_OFFSETS.map((offset) => (
        <mesh key={`h-${offset}`} position={[0, 0.02, offset * SPACING]}>
          <boxGeometry args={[200, 0.04, 12]} />
          <meshStandardMaterial color={day ? '#3e4550' : '#171b24'} roughness={0.95} />
        </mesh>
      ))}
      {ROAD_OFFSETS.map((offset) => (
        <mesh key={`v-${offset}`} position={[offset * SPACING, 0.025, 0]}>
          <boxGeometry args={[12, 0.04, 200]} />
          <meshStandardMaterial color={day ? '#3e4550' : '#171b24'} roughness={0.95} />
        </mesh>
      ))}
      <LaneMarks day={day} />
      <Buildings day={day} />

      {FENCES.map((fence, index) => (
        <mesh key={index} position={[fence.x, fence.h / 2, fence.z]}>
          <boxGeometry args={[fence.w, fence.h, fence.d]} />
          <meshStandardMaterial color={day ? '#5c6572' : '#121722'} />
        </mesh>
      ))}

      {ROAD_OFFSETS.filter((_, index) => index % 2 === 0).map((xOff) =>
        ROAD_OFFSETS.filter((_, index) => index % 2 === 0).map((zOff) => (
          <group key={`${xOff}-${zOff}`} position={[xOff * SPACING + 5.4, 0, zOff * SPACING + 5.4]}>
            <mesh position={[0, 2.2, 0]}>
              <cylinderGeometry args={[0.06, 0.08, 4.4, 6]} />
              <meshStandardMaterial color="#2a3038" />
            </mesh>
            <mesh position={[0, 4.45, 0]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshStandardMaterial color="#ffd7a1" emissive="#ffd7a1" emissiveIntensity={day ? 0.15 : 2} />
            </mesh>
          </group>
        )),
      )}

      {DISTRICTS.map((district) => (
        <group key={district.id} position={[district.x, 0, district.z]}>
          <Beacon
            position={[0, 0, 0]}
            color="#8ee0d4"
            reducedMotion={reducedMotion}
          />
          <Label text={district.name} position={[0, 4.2, 0]} size={[3.2, 0.5]} billboard color="#8ee0d4" />
        </group>
      ))}

      <Billboards />

      <group position={[0, 0, 0]}>
        <mesh position={[0, 1.5, 0]}>
          <torusGeometry args={[2.4, 0.08, 12, 40]} />
          <meshStandardMaterial color="#e2a14a" emissive="#e2a14a" emissiveIntensity={day ? 0.3 : 1.2} />
        </mesh>
        <Label text="STUDIO" position={[0, 3.2, 0]} size={[2.2, 0.45]} billboard color="#e2a14a" />
      </group>

      <group ref={car}>
        <Car hero motion={motion.current} reducedMotion={reducedMotion} />
      </group>
      {[0, 1].map((index) => (
        <group key={index} ref={(node) => { cops.current[index] = node }} visible={false}>
          <Car police reducedMotion={reducedMotion} />
        </group>
      ))}
      {sim.current.traffic.map((item, index) => (
        <group key={item.id} ref={(node) => { traffic.current[index] = node }}>
          <Car motion={item.motion} reducedMotion={reducedMotion} />
        </group>
      ))}

      <CityActors
        key={version}
        waiting={waiting}
        ride={ride}
        reducedMotion={reducedMotion}
      />
    </>
  )
}

function CityActors({
  waiting,
  ride,
  reducedMotion,
}: {
  waiting: Sim['waiting']
  ride: Sim['ride']
  reducedMotion: boolean
}) {
  return (
    <>
      {waiting.map((pax, index) => (
        <group key={pax.id} position={[pax.x, 0, pax.z]}>
          <Person
            color={PAX_COLORS[index % PAX_COLORS.length]}
            reducedMotion={reducedMotion}
          />
          <Label text={pax.name} position={[0, 1.7, 0]} size={[1.4, 0.32]} billboard />
        </group>
      ))}
      {ride && (
        <Beacon
          position={[ride.dx, 0, ride.dz]}
          color="#e2a14a"
          reducedMotion={reducedMotion}
        />
      )}
      {ride && <Label text={ride.destName} position={[ride.dx, 3.4, ride.dz]} size={[2.6, 0.42]} billboard color="#e2a14a" />}
    </>
  )
}
