let ctx: AudioContext | null = null
let engine: { osc: OscillatorNode; gain: GainNode } | null = null
let siren: { a: OscillatorNode; b: OscillatorNode; gain: GainNode } | null = null
let radio: { osc: OscillatorNode; gain: GainNode } | null = null
let enabled = true

export function unlockAudio() {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return
  if (!ctx) ctx = new Ctx()
  if (ctx.state === 'suspended') void ctx.resume()
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  if (!on) {
    setEngine(0)
    setSiren(false)
    syncRadio(0)
  }
}

export function blip(freq = 680, dur = 0.12, type: OscillatorType = 'sine', vol = 0.045) {
  if (!ctx || !enabled) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(vol, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + dur + 0.02)
}

export function setEngine(speed: number) {
  if (!ctx) return
  if (!engine) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    osc.type = 'sawtooth'
    osc.frequency.value = 55
    filter.type = 'lowpass'
    filter.frequency.value = 240
    gain.gain.value = 0
    osc.connect(filter).connect(gain).connect(ctx.destination)
    osc.start()
    engine = { osc, gain }
  }
  const vol = !enabled || speed < 0.4 ? 0 : Math.min(0.025, Math.abs(speed) / 1100)
  engine.gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.08)
  engine.osc.frequency.setTargetAtTime(46 + Math.abs(speed) * 2.4, ctx.currentTime, 0.08)
}

export function setSiren(on: boolean) {
  if (!ctx) return
  if (!siren) {
    const a = ctx.createOscillator()
    const b = ctx.createOscillator()
    const gain = ctx.createGain()
    a.type = 'sawtooth'
    b.type = 'square'
    a.frequency.value = 620
    b.frequency.value = 780
    gain.gain.value = 0
    a.connect(gain)
    b.connect(gain)
    gain.connect(ctx.destination)
    a.start()
    b.start()
    siren = { a, b, gain }
  }
  const vol = on && enabled ? 0.018 : 0
  siren.gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.05)
  if (on) {
    const t = ctx.currentTime
    siren.a.frequency.setValueAtTime(560, t)
    siren.a.frequency.linearRampToValueAtTime(880, t + 0.35)
    siren.a.frequency.linearRampToValueAtTime(560, t + 0.7)
  }
}

export function syncRadio(station: number) {
  if (!ctx) return
  if (!radio) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    gain.gain.value = 0
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    radio = { osc, gain }
  }
  const freqs = [0, 110, 174, 246]
  const freq = freqs[station] ?? 0
  radio.gain.gain.setTargetAtTime(!enabled || freq === 0 ? 0 : 0.02, ctx.currentTime, 0.2)
  if (freq) radio.osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.2)
}
