export type Interactable = {
  id: string
  x: number
  y: number
  z: number
  radius: number
  label: string
  run: () => void
}

export const interactables: Interactable[] = []

export function nearestInteractable(x: number, y: number, z: number) {
  let best: Interactable | null = null
  let bestD = Infinity
  for (const item of interactables) {
    const dx = item.x - x
    const dy = item.y - y
    const dz = item.z - z
    const dist = Math.hypot(dx, dy, dz)
    if (dist < item.radius && dist < bestD) {
      best = item
      bestD = dist
    }
  }
  return best
}
