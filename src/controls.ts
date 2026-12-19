export const controlMap = [
  { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
  { name: 'back', keys: ['KeyS', 'ArrowDown'] },
  { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
  { name: 'right', keys: ['KeyD', 'ArrowRight'] },
  { name: 'interact', keys: ['KeyE'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'lookLeft', keys: ['KeyQ'] },
  { name: 'lookRight', keys: ['KeyR'] },
  { name: 'nitro', keys: ['ShiftLeft', 'ShiftRight'] },
  { name: 'horn', keys: ['KeyH'] },
]

export type ControlName = 'forward' | 'back' | 'left' | 'right' | 'interact' | 'jump' | 'lookLeft' | 'lookRight' | 'nitro' | 'horn'
