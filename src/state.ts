import { create } from 'zustand'
import { blip, setSoundEnabled } from './audio'
import { naira } from './content'
import { clearTouch, live } from './live'

export type Mode = 'boot' | 'studio' | 'city'
export type ArcadeGame = 'orbit' | 'memory'
export type Panel =
  | { kind: 'project'; id: string }
  | { kind: 'job'; id: string }
  | { kind: 'contact' }
  | { kind: 'about' }
  | { kind: 'arcade'; game: ArcadeGame }
  | { kind: 'busted' }

type GameState = {
  mode: Mode
  panel: Panel | null
  paused: boolean
  muted: boolean
  day: boolean
  station: number
  chips: Record<string, true>
  opened: Record<string, true>
  fares: number
  earnings: number
  heat: number
  visited: Record<string, true>
  escaped: boolean
  cleared: boolean
  toast: string
  ride: string
  setMode: (mode: Mode) => void
  setPanel: (panel: Panel | null) => void
  togglePause: () => void
  toggleMute: () => void
  toggleDay: () => void
  cycleStation: () => void
  openProject: (id: string) => void
  openJob: (id: string) => void
  collectChip: (id: string) => void
  addFare: (amount: number, who: string) => void
  setRide: (ride: string) => void
  setHeat: (heat: number) => void
  visit: (id: string, name: string) => void
  markEscaped: () => void
  bust: () => void
  flash: (toast: string) => void
}

let toastTimer = 0

function goalsMet(s: Pick<GameState, 'chips' | 'opened' | 'fares' | 'visited' | 'escaped'>) {
  return (
    Object.keys(s.chips).length >= 5 &&
    Object.keys(s.opened).length >= 3 &&
    s.fares >= 3 &&
    Object.keys(s.visited).length >= 4 &&
    s.escaped
  )
}

export const useGame = create<GameState>((set, get) => {
  const flash = (toast: string) => {
    set({ toast })
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => set({ toast: '' }), 3400)
  }

  const finishIfReady = () => {
    const s = get()
    if (!s.cleared && goalsMet(s)) {
      set({ cleared: true })
      flash('Every signal, fare, and district. The city is yours.')
      return true
    }
    return false
  }

  return {
    mode: 'boot',
    panel: null,
    paused: false,
    muted: false,
    day: false,
    station: 0,
    chips: {},
    opened: {},
    fares: 0,
    earnings: 0,
    heat: 0,
    visited: {},
    escaped: false,
    cleared: false,
    toast: '',
    ride: '',
    flash,
    setMode: (mode) => {
      clearTouch()
      live.prompt = ''
      set({ mode, panel: null, paused: false })
      if (mode === 'city') blip(196, 0.22, 'triangle', 0.04)
      if (mode === 'studio') blip(520, 0.1, 'sine', 0.04)
    },
    setPanel: (panel) => {
      const prev = get().panel
      set({ panel })
      if (prev?.kind === 'busted' && !panel) live.resetCity = true
      if (panel) live.prompt = ''
    },
    togglePause: () => {
      if (get().mode === 'boot' || get().panel) return
      set({ paused: !get().paused })
    },
    toggleMute: () => {
      const muted = !get().muted
      set({ muted })
      setSoundEnabled(!muted)
    },
    toggleDay: () => set({ day: !get().day }),
    cycleStation: () => {
      const station = (get().station + 1) % 4
      const names = ['Radio off', 'Night drive', 'Low pulse', 'Comms']
      set({ station })
      flash(names[station])
    },
    openProject: (id) => {
      const opened = { ...get().opened, [id]: true as const }
      set({ opened, panel: { kind: 'project', id } })
      blip(740, 0.08)
      finishIfReady()
    },
    openJob: (id) => {
      set({ panel: { kind: 'job', id } })
      blip(620, 0.08)
    },
    collectChip: (id) => {
      if (get().chips[id] || get().mode !== 'studio') return
      const chips = { ...get().chips, [id]: true as const }
      set({ chips })
      const count = Object.keys(chips).length
      blip(880 + count * 40, 0.1, 'triangle', 0.05)
      if (!finishIfReady()) flash(count === 5 ? 'All five signals locked.' : `Signal ${count} of 5`)
    },
    addFare: (amount, who) => {
      const fares = get().fares + 1
      const earnings = get().earnings + amount
      set({ fares, earnings, ride: '' })
      blip(990, 0.14, 'sine', 0.05)
      if (!finishIfReady()) flash(fares === 3 ? `Third fare in. ${naira(amount)} from ${who}.` : `${who} paid ${naira(amount)}`)
    },
    setRide: (ride) => set({ ride }),
    setHeat: (heat) => {
      if (get().heat !== heat) set({ heat })
    },
    visit: (id, name) => {
      if (get().visited[id]) return
      const visited = { ...get().visited, [id]: true as const }
      set({ visited })
      blip(440, 0.1, 'triangle', 0.04)
      if (!finishIfReady()) flash(`${name} checked off`)
    },
    markEscaped: () => {
      if (get().escaped) return
      set({ escaped: true })
      blip(360, 0.18, 'sine', 0.05)
      if (!finishIfReady()) flash('You lost them.')
    },
    bust: () => {
      if (get().panel?.kind === 'busted') return
      const fine = Math.min(500, get().earnings)
      set({
        panel: { kind: 'busted' },
        heat: 0,
        earnings: get().earnings - fine,
        ride: '',
      })
      blip(90, 0.3, 'square', 0.05)
    },
  }
})

export const STATIONS = ['Off', 'Night drive', 'Low pulse', 'Comms']
