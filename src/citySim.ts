import { BILLBOARD_IDS, projectById } from './content'
import { blip, setEngine, setSiren } from './audio'
import { DISTRICTS, DROPOFFS, PICKUPS, SPACING, billboardPose, resolveSolid } from './cityData'
import { live } from './live'
import { useGame } from './state'

export type Pax = {
  id: string
  name: string
  x: number
  z: number
  destName: string
  dx: number
  dz: number
  trip: number
}

export type Cop = { x: number; z: number; heading: number; active: boolean }

export type TrafficCar = {
  id: number
  x: number
  z: number
  heading: number
  speed: number
  motion: { speed: number; steer: number }
}

export type Sim = {
  x: number
  z: number
  heading: number
  speed: number
  heat: number
  heatMeter: number
  crashCd: number
  catch: number
  lose: number
  nitro: number
  boost: number
  police: [Cop, Cop]
  traffic: TrafficCar[]
  waiting: Pax[]
  ride: (Pax & { elapsed: number }) | null
  dirty: number
  starSync: number
  rideText: string
}

export type DriveInput = {
  throttle: number
  steer: number
  brake: boolean
  nitro: boolean
  hornEdge: boolean
  interactEdge: boolean
  locked: boolean
}

const NAMES = ['Adaeze', 'Tunde', 'Chioma', 'Ibrahim', 'Ngozi', 'Femi', 'Amina', 'Chinedu', 'Blessing', 'Kunle', 'Halima', 'Segun']

const BOARDS = [
  { id: BILLBOARD_IDS[0], ix: 2, iz: -1, face: 'west' as const },
  { id: BILLBOARD_IDS[1], ix: -2, iz: 1, face: 'east' as const },
  { id: BILLBOARD_IDS[2], ix: 1, iz: 2, face: 'north' as const },
  { id: BILLBOARD_IDS[3], ix: -1, iz: -2, face: 'south' as const },
]

let seq = 0

function makePax(avoid: { x: number; z: number }[]): Pax {
  const free = PICKUPS.filter((spot) => avoid.every((other) => Math.hypot(other.x - spot.x, other.z - spot.z) > 14))
  const pool = free.length ? free : PICKUPS
  const spot = pool[seq % pool.length]
  seq += 1
  let dest = DROPOFFS[seq % DROPOFFS.length]
  if (Math.hypot(dest.x - spot.x, dest.z - spot.z) < 30) dest = DROPOFFS[(seq + 2) % DROPOFFS.length]
  return {
    id: `p${seq}`,
    name: NAMES[seq % NAMES.length],
    x: spot.x,
    z: spot.z,
    destName: dest.name,
    dx: dest.x,
    dz: dest.z,
    trip: Math.max(20, Math.hypot(dest.x - spot.x, dest.z - spot.z)),
  }
}

function dampAngle(current: number, target: number, maxStep: number) {
  let delta = target - current
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  if (delta > maxStep) return current + maxStep
  if (delta < -maxStep) return current - maxStep
  return current + delta
}

export function createSim(): Sim {
  const first = makePax([])
  const second = makePax([first])
  const third = makePax([first, second])
  const traffic: TrafficCar[] = []
  const lanes = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]
  lanes.forEach((lane, index) => {
    const z = lane * SPACING
    traffic.push({
      id: index,
      x: -84 + index * 16,
      z: z - 2.3,
      heading: Math.PI / 2,
      speed: 7 + (index % 3),
      motion: { speed: 0, steer: 0 },
    })
    if (index % 2 === 0) {
      traffic.push({
        id: 20 + index,
        x: 76 - index * 12,
        z: z + 2.3,
        heading: -Math.PI / 2,
        speed: 8.5,
        motion: { speed: 0, steer: 0 },
      })
    }
  })

  return {
    x: 0,
    z: 13,
    heading: Math.PI / 2,
    speed: 0,
    heat: 0,
    heatMeter: 0,
    crashCd: 0,
    catch: 0,
    lose: 0,
    nitro: 0,
    boost: 0,
    police: [
      { x: 30, z: 30, heading: 0, active: false },
      { x: -30, z: 30, heading: 0, active: false },
    ],
    traffic,
    waiting: [first, second, third],
    ride: null,
    dirty: 0,
    starSync: 0,
    rideText: '',
  }
}

function syncRide(sim: Sim) {
  const rideText = sim.ride ? `${sim.ride.name} → ${sim.ride.destName}` : ''
  if (rideText !== sim.rideText) {
    sim.rideText = rideText
    useGame.getState().setRide(rideText)
  }
}

export function stepCity(sim: Sim, dt: number, input: DriveInput, motion: { speed: number; steer: number }) {
  if (live.resetCity) {
    live.resetCity = false
    sim.x = 0
    sim.z = 13
    sim.heading = Math.PI / 2
    sim.speed = 0
    sim.heat = 0
    sim.heatMeter = 0
    sim.catch = 0
    sim.lose = 0
    sim.boost = 0
    sim.ride = null
    sim.starSync = -1
    sim.police[0].active = false
    sim.police[1].active = false
    sim.dirty += 1
    syncRide(sim)
  }

  if (input.locked) {
    sim.speed = 0
    motion.speed = 0
    motion.steer = 0
    live.speed = 0
    live.prompt = ''
    setEngine(0)
    setSiren(false)
    return
  }

  if (input.hornEdge) {
    live.horn = 1
    blip(170, 0.14, 'square', 0.028)
  }

  if (input.nitro && sim.nitro <= 0 && Math.abs(sim.speed) > 2) {
    sim.nitro = 4.6
    sim.boost = 1.2
    blip(230, 0.09, 'sawtooth', 0.03)
  }
  sim.nitro = Math.max(0, sim.nitro - dt)
  sim.boost = Math.max(0, sim.boost - dt)
  live.nitro = sim.nitro <= 0 ? 1 : 0

  const maxSpeed = sim.boost > 0 ? 32 : 21
  if (input.brake) sim.speed -= Math.sign(sim.speed || 1) * 38 * dt
  else if (input.throttle > 0.04) sim.speed += 24 * dt * input.throttle
  else if (input.throttle < -0.04) sim.speed -= 16 * dt * Math.abs(input.throttle)

  const drag = (input.brake ? 10 : 5.5) * dt
  if (Math.abs(sim.speed) <= drag) sim.speed = 0
  else if (input.throttle <= 0.04) sim.speed -= Math.sign(sim.speed) * drag

  sim.speed = Math.max(-8, Math.min(maxSpeed, sim.speed))

  if (Math.abs(sim.speed) > 0.5) {
    const turn = (input.brake ? 2.6 : 1.95) * Math.min(1, Math.abs(sim.speed) / 7)
    sim.heading -= input.steer * turn * Math.sign(sim.speed) * dt
  }

  sim.x += Math.sin(sim.heading) * sim.speed * dt
  sim.z += Math.cos(sim.heading) * sim.speed * dt

  const collided = resolveSolid(sim.x, sim.z, 1.2)
  if (collided.hit) {
    sim.x = collided.x
    sim.z = collided.z
    if (Math.abs(sim.speed) > 7 && sim.crashCd <= 0) {
      sim.heat = Math.min(5, sim.heat + 1)
      sim.crashCd = 1.2
      sim.speed *= 0.28
      blip(64, 0.16, 'square', 0.04)
    } else sim.speed *= 0.45
  }
  sim.crashCd = Math.max(0, sim.crashCd - dt)

  for (const car of sim.traffic) {
    car.x += Math.sin(car.heading) * car.speed * dt
    car.z += Math.cos(car.heading) * car.speed * dt
    if (car.x > 110) car.x = -110
    if (car.x < -110) car.x = 110
    car.motion.speed = car.speed
    const dx = sim.x - car.x
    const dz = sim.z - car.z
    if (dx * dx + dz * dz < 5.6) {
      const len = Math.hypot(dx, dz) || 1
      sim.x += (dx / len) * 1.7
      sim.z += (dz / len) * 1.7
      sim.speed *= -0.15
      if (sim.crashCd <= 0) {
        sim.heat = Math.min(5, sim.heat + 1)
        sim.crashCd = 1
        blip(78, 0.12, 'square', 0.045)
      }
    }
  }

  if (Math.abs(sim.speed) > 24) sim.heatMeter += dt
  else sim.heatMeter = Math.max(0, sim.heatMeter - dt)
  if (sim.heatMeter > 2.5) {
    sim.heat = Math.min(5, sim.heat + 1)
    sim.heatMeter = 0
  }

  const copsOut = sim.police.some((cop) => cop.active)
  if (!copsOut) sim.heat = Math.max(0, sim.heat - dt * 0.28)

  if (sim.heat >= 2 && !sim.police[0].active) {
    sim.police[0] = {
      active: true,
      x: sim.x - Math.sin(sim.heading) * 18,
      z: sim.z - Math.cos(sim.heading) * 18,
      heading: sim.heading,
    }
    blip(640, 0.18, 'sawtooth', 0.03)
  }
  if (sim.heat >= 4 && !sim.police[1].active) {
    sim.police[1] = {
      active: true,
      x: sim.x + Math.cos(sim.heading) * 12,
      z: sim.z - Math.sin(sim.heading) * 12,
      heading: sim.heading + 0.4,
    }
  }
  if (sim.heat < 1.6) {
    sim.police[0].active = false
    sim.police[1].active = false
    sim.lose = 0
    sim.catch = 0
  }

  let closest = 999
  let anyCop = false
  for (const cop of sim.police) {
    if (!cop.active) continue
    anyCop = true
    const dx = sim.x - cop.x
    const dz = sim.z - cop.z
    cop.heading = dampAngle(cop.heading, Math.atan2(dx, dz), dt * 2.05)
    const pace = 14.2 + Math.min(5, sim.heat) * 0.7
    cop.x += Math.sin(cop.heading) * pace * dt
    cop.z += Math.cos(cop.heading) * pace * dt
    const pushed = resolveSolid(cop.x, cop.z, 1.15)
    cop.x = pushed.x
    cop.z = pushed.z
    const dist = Math.hypot(sim.x - cop.x, sim.z - cop.z)
    closest = Math.min(closest, dist)
  }

  setSiren(anyCop)
  if (anyCop) {
    if (closest < 2.65) sim.catch += dt
    else sim.catch = Math.max(0, sim.catch - dt * 0.6)
    if (closest > 48) sim.lose += dt
    else sim.lose = 0
    if (sim.catch > 0.8) {
      if (sim.ride) sim.waiting.push(makePax(sim.waiting))
      sim.ride = null
      sim.dirty += 1
      syncRide(sim)
      useGame.getState().bust()
      setSiren(false)
      setEngine(0)
      return
    }
    if (sim.lose > 6.2) {
      sim.heat = 0
      sim.police[0].active = false
      sim.police[1].active = false
      sim.lose = 0
      sim.catch = 0
      useGame.getState().markEscaped()
      setSiren(false)
    }
  }

  const stars = sim.heat < 0.4 ? 0 : Math.min(5, Math.round(sim.heat))
  if (stars !== sim.starSync) {
    sim.starSync = stars
    useGame.getState().setHeat(stars)
  }

  for (const district of DISTRICTS) {
    if (Math.hypot(district.x - sim.x, district.z - sim.z) < 11) useGame.getState().visit(district.id, district.name)
  }

  let prompt = ''
  if (sim.ride) {
    sim.ride.elapsed += dt
    const dist = Math.hypot(sim.ride.dx - sim.x, sim.ride.dz - sim.z)
    const slow = Math.abs(sim.speed) < 7
    if (dist < 6.5 && slow) {
      prompt = `Drop off ${sim.ride.name}`
      if (input.interactEdge) {
        const fare = Math.round(900 + sim.ride.trip * 13 + Math.max(0, 26 - sim.ride.elapsed) * 16)
        const who = sim.ride.name
        sim.waiting.push(makePax([...sim.waiting, { x: sim.x, z: sim.z }]))
        sim.ride = null
        sim.dirty += 1
        useGame.getState().addFare(fare, who)
      }
    }
  } else {
    let best: Pax | null = null
    let bestD = 4.5
    for (const pax of sim.waiting) {
      const dist = Math.hypot(pax.x - sim.x, pax.z - sim.z)
      if (dist < bestD) {
        best = pax
        bestD = dist
      }
    }
    if (best && Math.abs(sim.speed) < 8) {
      prompt = `Pick up ${best.name}`
      if (input.interactEdge) {
        sim.ride = { ...best, elapsed: 0 }
        sim.waiting = sim.waiting.filter((pax) => pax.id !== best.id)
        sim.dirty += 1
        blip(510, 0.08, 'triangle', 0.04)
      }
    }
  }

  if (!prompt && !sim.ride) {
    for (const board of BOARDS) {
      const pose = billboardPose(board.ix, board.iz, board.face)
      if (!pose) continue
      if (Math.hypot(pose.x - sim.x, pose.z - sim.z) < 8 && Math.abs(sim.speed) < 9) {
        prompt = projectById(board.id)?.name ?? 'A project'
        if (input.interactEdge) useGame.getState().openProject(board.id)
        break
      }
    }
  }

  if (!prompt && !sim.ride && Math.hypot(sim.x, sim.z) < 7.5 && Math.abs(sim.speed) < 8) {
    prompt = 'Back to the portfolio'
    if (input.interactEdge) useGame.getState().setMode('boot')
  }

  syncRide(sim)
  live.x = sim.x
  live.y = 0
  live.z = sim.z
  live.yaw = sim.heading
  live.speed = sim.speed
  live.prompt = prompt
  motion.speed = sim.speed
  motion.steer = input.steer
  setEngine(sim.speed)

  live.markers.length = 0
  for (const pax of sim.waiting) live.markers.push({ k: 'p', x: pax.x, z: pax.z })
  if (sim.ride) live.markers.push({ k: 'd', x: sim.ride.dx, z: sim.ride.dz })
  for (const cop of sim.police) {
    if (cop.active) live.markers.push({ k: 'c', x: cop.x, z: cop.z })
  }
}

export { BOARDS }
