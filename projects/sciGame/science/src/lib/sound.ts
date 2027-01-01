let context: AudioContext | undefined
let enabled = true
export function turnSound(next: boolean) {
  enabled = next
  if (next) unlockSound()
  else silenceTone()
}
export function unlockSound() {
  if (!enabled) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
  } catch {}
}
let connected = false
export function prepareSound() {
  if (connected) return
  connected = true
  const resume = () => {
    if (enabled) unlockSound()
  }
  window.addEventListener('pointerdown', resume, { passive: true })
  window.addEventListener('keydown', resume)
}
export function chime(type: 'win' | 'miss' | 'tap' | 'pulse' | 'second' | 'shot' | 'found' = 'tap') {
  if (!enabled || !context || context.state !== 'running' || document.hidden) return
  const now = context.currentTime
  const notes = {
    win: [523, 659, 784, 1047],
    miss: [329, 247],
    tap: [620],
    pulse: [90],
    second: [125],
    shot: [940, 700],
    found: [784, 1174, 1568],
  }[type]
  const heartbeat = type === 'pulse' || type === 'second'
  const dur = heartbeat ? 0.14 : type === 'shot' ? 0.045 : type === 'tap' ? 0.09 : 0.22
  const gain = heartbeat ? 0.27 : type === 'tap' ? 0.045 : 0.08
  for (const [i, hz] of notes.entries()) {
    const osc = context.createOscillator(),
      amp = context.createGain(),
      start = now + i * dur * 0.5
    osc.type = heartbeat ? 'sine' : 'triangle'
    osc.frequency.setValueAtTime(hz, start)
    if (heartbeat) osc.frequency.exponentialRampToValueAtTime(hz * 0.55, start + dur)
    amp.gain.setValueAtTime(0.00001, start)
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.008)
    amp.gain.exponentialRampToValueAtTime(0.00001, start + dur)
    osc.connect(amp).connect(context.destination)
    osc.start(start)
    osc.stop(start + dur + 0.01)
  }
}

// Generated locally. The time display in the game stays usable with audio disabled.
let playing: GainNode | undefined
export function tone(hz: number, power = 0.08, timbre: OscillatorType = 'sine', duration = 0.5, repeat = 0) {
  unlockSound()
  if (!enabled || !context || document.hidden) return
  silenceTone()
  const ctx = context,
    bus = ctx.createGain()
  bus.connect(ctx.destination)
  playing = bus
  for (const offset of repeat > 0 ? [0, repeat] : [0]) {
    const t = ctx.currentTime + 0.025 + offset,
      osc = ctx.createOscillator(),
      amp = ctx.createGain()
    osc.type = timbre
    osc.frequency.value = hz
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(
      Math.min(0.1, Math.max(0.001, power)) * (offset ? 0.65 : 1),
      t + 0.009,
    )
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(amp).connect(bus)
    osc.start(t)
    osc.stop(t + duration + 0.02)
    if (offset === repeat)
      osc.onended = () => {
        bus.disconnect()
        if (playing === bus) playing = undefined
      }
  }
}
export function silenceTone() {
  playing?.disconnect()
  playing = undefined
}
