import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import { CapsuleCollider, RigidBody, useRapier } from '@react-three/rapier'
import type { RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import type { ControlName } from '../controls'
import { nearestInteractable } from '../interact'
import { live, touch } from '../live'
import { useGame } from '../state'
import { Astronaut } from './meshes'

const SPEED = 4.5
const DIST = 4.8

export function Player({
  enabled,
  reducedMotion,
}: {
  enabled: boolean;
  reducedMotion: boolean;
}) {
  const body = useRef<RapierRigidBody>(null)
  const visual = useRef<THREE.Group>(null)
  const yaw = useRef(0)
  const dragging = useRef(false)
  const prevInteract = useRef(false)
  const prevJump = useRef(false)
  const jumpAt = useRef(0)
  const ready = useRef(false)
  const desired = useRef(new THREE.Vector3())
  const { camera, gl } = useThree()
  const { world, rapier } = useRapier()
  const [, getKeys] = useKeyboardControls<ControlName>()

  useEffect(() => {
    const element = gl.domElement
    const down = (event: PointerEvent) => {
      if (event.button === 0) dragging.current = true
    }
    const up = () => {
      dragging.current = false
    }
    const move = (event: PointerEvent) => {
      if (!dragging.current || !enabled) return
      const state = useGame.getState()
      if (state.panel || state.paused) return
      yaw.current -= event.movementX * 0.0045
    }
    element.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointermove', move)
    return () => {
      element.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointermove', move)
    }
  }, [enabled, gl])

  useFrame((state, delta) => {
    const rb = body.current
    if (!rb) return
    const dt = Math.min(delta, 0.033)
    const game = useGame.getState()
    const locked = !enabled || !!game.panel || game.paused
    const keys = getKeys()

    if (!locked) {
      if (keys.lookLeft) yaw.current += dt * 1.7
      if (keys.lookRight) yaw.current -= dt * 1.7
      yaw.current += touch.look * dt * 1.8
    }

    let ix = locked ? 0 : touch.x
    let iy = locked ? 0 : touch.y
    if (!locked && keys.left) ix -= 1
    if (!locked && keys.right) ix += 1
    if (!locked && keys.forward) iy += 1
    if (!locked && keys.back) iy -= 1
    const len = Math.hypot(ix, iy)
    if (len > 1) {
      ix /= len
      iy /= len
    }

    const pos = rb.translation()
    live.x = pos.x
    live.y = pos.y
    live.z = pos.z
    live.yaw = yaw.current

    const forwardX = -Math.sin(yaw.current)
    const forwardZ = -Math.cos(yaw.current)
    const rightX = Math.cos(yaw.current)
    const rightZ = -Math.sin(yaw.current)
    const mx = forwardX * iy + rightX * ix
    const mz = forwardZ * iy + rightZ * ix
    const moving = mx * mx + mz * mz > 0.04
    const velocity = rb.linvel()
    let vy = velocity.y
    const jump = !locked && (keys.jump || touch.jump)
    if (jump && !prevJump.current && state.clock.elapsedTime > jumpAt.current && Math.abs(velocity.y) < 1.2) {
      vy = 6.1
      jumpAt.current = state.clock.elapsedTime + 0.5
    }
    prevJump.current = jump
    rb.setLinvel({ x: mx * SPEED, y: vy, z: mz * SPEED }, true)
    live.speed = moving && enabled ? Math.hypot(mx, mz) * SPEED : 0

    if (visual.current) {
      const face = moving ? Math.atan2(mx, mz) : Math.atan2(forwardX, forwardZ)
      let deltaYaw = face - visual.current.rotation.y
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2
      if (reducedMotion) {
        visual.current.rotation.y = face
        visual.current.position.y = 0
      } else {
        visual.current.rotation.y += deltaYaw * Math.min(1, dt * 12)
        visual.current.position.y = moving
          ? Math.sin(state.clock.elapsedTime * 10) * 0.045
          : 0
      }
    }

    const target = locked ? null : nearestInteractable(pos.x, pos.y, pos.z)
    live.prompt = target?.label ?? ''
    const interact = !locked && (keys.interact || touch.interact)
    if (interact && !prevInteract.current && target) {
      touch.interact = false
      target.run()
    }
    if (!keys.interact) touch.interact = false
    prevInteract.current = interact

    const origin = { x: pos.x, y: pos.y + 1.35, z: pos.z }
    const dir = new THREE.Vector3(Math.sin(yaw.current), 0.28, Math.cos(yaw.current)).normalize()
    let camDist = DIST
    if (enabled) {
      const ray = new rapier.Ray(origin, { x: dir.x, y: dir.y, z: dir.z })
      const hit = world.castRay(ray, DIST + 0.8, true, undefined, undefined, undefined, rb)
      if (hit && hit.timeOfImpact < DIST) camDist = Math.max(1.35, hit.timeOfImpact - 0.35)
    } else return

    desired.current.set(origin.x + dir.x * camDist, origin.y + dir.y * camDist, origin.z + dir.z * camDist)
    const blend = reducedMotion || !ready.current ? 1 : 1 - Math.exp(-7 * dt)
    ready.current = true
    camera.position.lerp(desired.current, blend)
    camera.lookAt(pos.x, pos.y + 1.15, pos.z)
  })

  return (
    <RigidBody
      ref={body}
      colliders={false}
      enabledRotations={[false, false, false]}
      canSleep={false}
      position={[0, 2.2, 4.2]}
      linearDamping={0}
    >
      <CapsuleCollider args={[0.42, 0.32]} friction={0} />
      <group ref={visual}>
        <Astronaut reducedMotion={reducedMotion} />
      </group>
    </RigidBody>
  )
}

export function BootCamera() {
  const ready = useRef(false)
  useFrame((state) => {
    if (useGame.getState().mode !== 'boot') return
    const t = state.clock.elapsedTime * 0.18
    const next = new THREE.Vector3(Math.sin(t) * 16, 9.5, Math.cos(t) * 16)
    if (!ready.current) {
      state.camera.position.copy(next)
      ready.current = true
    } else {
      state.camera.position.lerp(next, 0.08)
    }
    state.camera.lookAt(0, 1.2, 0)
  })
  return null
}
