export type Marker = { k: 'p' | 'd' | 'c'; x: number; z: number }

export const live = {
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  speed: 0,
  prompt: '',
  nitro: 1,
  horn: 0,
  resetCity: false,
  markers: [] as Marker[],
}

export const touch = {
  x: 0,
  y: 0,
  look: 0,
  interact: false,
  nitro: false,
  brake: false,
  jump: false,
}

export function clearTouch() {
  touch.x = 0
  touch.y = 0
  touch.look = 0
  touch.interact = false
  touch.nitro = false
  touch.brake = false
  touch.jump = false
}
