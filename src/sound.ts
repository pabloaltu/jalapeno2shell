// Son du musée (défi Lasergame : bande son libre de droits). Tout est synthétisé en direct
// avec Web Audio : effets 8-bit et musique générée, propre à chaque aile. Aucun fichier
// audio, donc aucun droit à céder. Le jeu reste entièrement jouable sans le son.
import { create } from 'zustand'
import type { StyleId } from './data/views'

// ---------- Réglages (enregistrés) ----------
interface SoundSettings {
  muted: boolean
  music: number // 0 à 1
  sfx: number // 0 à 1
}
const KEY = 'jalapeno2shell:sound'
const DEFAULTS: SoundSettings = { muted: false, music: 0.5, sfx: 0.8 }

function load(): SoundSettings {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<SoundSettings> | null
    const vol = (x: unknown, d: number) => (typeof x === 'number' && x >= 0 && x <= 1 ? x : d)
    return { muted: typeof v?.muted === 'boolean' ? v.muted : DEFAULTS.muted, music: vol(v?.music, DEFAULTS.music), sfx: vol(v?.sfx, DEFAULTS.sfx) }
  } catch {
    return DEFAULTS
  }
}

interface SoundState extends SoundSettings {
  toggleMute: () => void
  setVolume: (bus: 'music' | 'sfx', v: number) => void
}

export const useSound = create<SoundState>()((set, get) => {
  const save = () => {
    const { muted, music, sfx } = get()
    try {
      localStorage.setItem(KEY, JSON.stringify({ muted, music, sfx }))
    } catch {
      /* réglages gardés en mémoire seulement */
    }
    applyVolumes()
  }
  return {
    ...load(),
    toggleMute: () => {
      set((s) => ({ muted: !s.muted }))
      save()
    },
    setVolume: (bus, v) => {
      set({ [bus]: Math.min(1, Math.max(0, v)) } as Partial<SoundSettings>)
      save()
    },
  }
})

// ---------- Moteur ----------
let ctx: AudioContext | null = null
let master: GainNode
let sfxBus: GainNode
let musicBus: GainNode
let noiseBuf: AudioBuffer

const MUSIC_LEVEL = 0.22 // la musique reste discrète sous les effets
const SFX_LEVEL = 0.6

function applyVolumes() {
  if (!ctx) return
  const { muted, music, sfx } = useSound.getState()
  const t = ctx.currentTime
  master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.03)
  musicBus.gain.setTargetAtTime(music * MUSIC_LEVEL, t, 0.05)
  sfxBus.gain.setTargetAtTime(sfx * SFX_LEVEL, t, 0.03)
}

/** Crée le contexte audio (après un geste du joueur, exigé par les navigateurs). */
export function unlockAudio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    sfxBus = ctx.createGain()
    musicBus = ctx.createGain()
    sfxBus.connect(master)
    musicBus.connect(master)
    master.connect(ctx.destination)
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    applyVolumes()
    window.setInterval(scheduleMusic, 25)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export const audioReady = () => !!ctx && ctx.state === 'running'

interface ToneOpts {
  f: number // fréquence de départ (Hz)
  f2?: number // fréquence d'arrivée (glissando)
  type?: OscillatorType
  t?: number // décalage (s)
  d?: number // durée (s)
  v?: number // volume
  bus?: GainNode
  at?: number // instant absolu (musique)
}
function tone({ f, f2, type = 'square', t = 0, d = 0.1, v = 0.2, bus = sfxBus, at }: ToneOpts) {
  if (!ctx) return
  const start = at ?? ctx.currentTime + t
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(f, start)
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, start + d)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(v, start + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, start + d)
  o.connect(g).connect(bus)
  o.start(start)
  o.stop(start + d + 0.03)
}

function noise({ t = 0, d = 0.1, v = 0.2, f = 1200, q = 0.8, filter = 'bandpass' as BiquadFilterType, at }: { t?: number; d?: number; v?: number; f?: number; q?: number; filter?: BiquadFilterType; at?: number }) {
  if (!ctx) return
  const start = at ?? ctx.currentTime + t
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  const bq = ctx.createBiquadFilter()
  bq.type = filter
  bq.frequency.value = f
  bq.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(v, start)
  g.gain.exponentialRampToValueAtTime(0.0001, start + d)
  src.connect(bq).connect(g).connect(sfxBus)
  src.start(start)
  src.stop(start + d + 0.02)
}

const arp = (notes: number[], step: number, opts: Partial<ToneOpts> = {}) => notes.forEach((f, i) => tone({ f, t: i * step, d: step * 1.6, v: 0.16, ...opts }))

// ---------- Effets ----------
const SFX = {
  step: () => {
    noise({ d: 0.07, v: 0.25, f: 220, filter: 'lowpass' })
    noise({ t: 0.16, d: 0.07, v: 0.2, f: 200, filter: 'lowpass' })
  },
  back: () => {
    noise({ d: 0.08, v: 0.22, f: 180, filter: 'lowpass' })
    tone({ f: 180, f2: 120, type: 'triangle', d: 0.12, v: 0.1 })
  },
  door: () => {
    tone({ f: 95, f2: 60, type: 'square', d: 0.28, v: 0.09 })
    noise({ d: 0.25, v: 0.08, f: 900, q: 6 })
  },
  laser: () => tone({ f: 1400, f2: 260, d: 0.13, v: 0.12 }),
  plasma: () => {
    tone({ f: 420, f2: 70, type: 'sawtooth', d: 0.32, v: 0.16 })
    noise({ d: 0.25, v: 0.12, f: 600 })
  },
  hit: () => {
    noise({ d: 0.07, v: 0.25, f: 2200 })
    tone({ f: 220, f2: 160, d: 0.06, v: 0.1 })
  },
  break: () => {
    noise({ d: 0.55, v: 0.4, f: 900, filter: 'lowpass' })
    tone({ f: 90, f2: 40, type: 'triangle', d: 0.45, v: 0.25 })
    arp([523, 659, 784], 0.07, { t: 0.15, v: 0.1 })
  },
  decoy: () => {
    tone({ f: 110, type: 'triangle', d: 0.22, v: 0.25 })
    tone({ f: 92, t: 0.04, d: 0.2, v: 0.08 })
  },
  empty: () => {
    tone({ f: 220, f2: 140, d: 0.12, v: 0.12 })
    tone({ f: 200, f2: 120, t: 0.15, d: 0.12, v: 0.12 })
  },
  warn: () => {
    tone({ f: 440, type: 'triangle', d: 0.12, v: 0.14 })
    tone({ f: 440, type: 'triangle', t: 0.18, d: 0.12, v: 0.14 })
  },
  pickup: () => arp([660, 880, 1320], 0.06),
  coin: () => {
    tone({ f: 988, d: 0.07, v: 0.13 })
    tone({ f: 1319, t: 0.07, d: 0.28, v: 0.13 })
  },
  buy: () => {
    SFX.coin()
    tone({ f: 523, type: 'triangle', t: 0.1, d: 0.2, v: 0.12 })
  },
  reel: () => noise({ d: 0.025, v: 0.12, f: 3500, filter: 'highpass' }),
  reelStop: () => tone({ f: 300, type: 'square', d: 0.06, v: 0.12 }),
  win: () => arp([523, 659, 784, 1047], 0.08),
  jackpot: () => {
    arp([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.07)
    noise({ t: 0.5, d: 0.4, v: 0.08, f: 6000, filter: 'highpass' })
  },
  lose: () => tone({ f: 330, f2: 196, type: 'triangle', d: 0.35, v: 0.16 }),
  bounce: () => tone({ f: 520, d: 0.035, v: 0.07 }),
  paddle: () => tone({ f: 330, d: 0.05, v: 0.1 }),
  brick: () => {
    tone({ f: 784, d: 0.05, v: 0.1 })
    noise({ d: 0.05, v: 0.12, f: 2500 })
  },
  bonus: () => arp([784, 988, 1175, 1568], 0.05, { type: 'triangle' }),
  lifeLost: () => arp([392, 330, 262, 196], 0.1, { type: 'triangle', v: 0.18 }),
  teleport: () => {
    tone({ f: 200, f2: 1800, type: 'sine', d: 0.5, v: 0.2 })
    tone({ f: 400, f2: 3000, type: 'square', t: 0.05, d: 0.4, v: 0.04 })
  },
  warp: () => {
    tone({ f: 900, f2: 110, type: 'sawtooth', d: 0.65, v: 0.12 })
    noise({ d: 0.6, v: 0.08, f: 400, q: 4 })
  },
  mirror: () => {
    tone({ f: 523, type: 'triangle', d: 0.4, v: 0.13 })
    tone({ f: 554, type: 'triangle', d: 0.4, v: 0.13 })
    tone({ f: 784, type: 'sine', t: 0.12, d: 0.4, v: 0.1 })
  },
  hint: () => arp([784, 988, 1175], 0.09, { type: 'triangle', v: 0.13 }),
  talk: () => {
    for (let i = 0; i < 3; i++) tone({ f: 260 + Math.random() * 220, t: i * 0.07, d: 0.045, v: 0.05 })
  },
  blip: () => tone({ f: 660, type: 'triangle', d: 0.06, v: 0.07 }),
  ui: () => tone({ f: 1046, type: 'triangle', d: 0.035, v: 0.06 }),
  fanfare: () => arp([392, 523, 659, 784, 659, 784, 1047], 0.11, { v: 0.15 }),
  page: () => noise({ d: 0.12, v: 0.12, f: 3000, q: 0.5 }),
}
export type SfxName = keyof typeof SFX

export function sfx(name: SfxName) {
  if (!ctx || ctx.state !== 'running' || useSound.getState().muted) return
  SFX[name]()
}

// ---------- Musique générée ----------
// Chaque aile a son mode, son tempo et son timbre ; la mélodie est improvisée à partir de la
// gamme sur une suite d'accords, donc elle ne se répète jamais tout à fait.
interface Theme {
  bpm: number
  root: number // fréquence de la tonique
  scale: number[] // demi-tons
  chords: number[] // fondamentales des accords, une par mesure (demi-tons)
  lead: OscillatorType
  density: number // probabilité d'une note de mélodie par croche
}
export type MusicTheme = StyleId | 'arcade'
const THEMES: Record<MusicTheme, Theme> = {
  passage: { bpm: 66, root: 196, scale: [0, 3, 7, 10, 12], chords: [0, 5, 3, 7], lead: 'sine', density: 0.25 },
  musee: { bpm: 84, root: 220, scale: [0, 3, 5, 7, 10], chords: [0, 8, 3, 10], lead: 'triangle', density: 0.45 },
  moderne: { bpm: 104, root: 261.6, scale: [0, 2, 4, 7, 9], chords: [0, 9, 5, 7], lead: 'square', density: 0.5 },
  futur: { bpm: 120, root: 293.7, scale: [0, 2, 3, 5, 7, 9, 10], chords: [0, 10, 5, 3], lead: 'square', density: 0.65 },
  ruines: { bpm: 66, root: 246.9, scale: [0, 2, 4, 6, 8, 10], chords: [0, 6, 2, 8], lead: 'sine', density: 0.3 }, // désolation : gamme par tons
  arcade: { bpm: 140, root: 329.6, scale: [0, 2, 4, 7, 9, 12], chords: [0, 5, 7, 5], lead: 'square', density: 0.75 },
}

let theme: Theme | null = null
let nextTime = 0
let step = 0
let melody = 0 // position dans la gamme (marche aléatoire)

const hz = (root: number, semis: number) => root * Math.pow(2, semis / 12)

export function setMusic(name: MusicTheme | null) {
  const next = name ? THEMES[name] : null
  if (next === theme) return
  theme = next
  step = 0
  if (ctx) nextTime = ctx.currentTime + 0.1
}

function scheduleMusic() {
  if (!ctx || ctx.state !== 'running') return
  const { muted, music } = useSound.getState()
  if (!theme || muted || music === 0 || document.hidden) {
    nextTime = ctx.currentTime + 0.1
    return
  }
  const eighth = 60 / theme.bpm / 2
  if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05 // rattrapage après une pause
  while (nextTime < ctx.currentTime + 0.15) {
    const th = theme
    const bar = Math.floor(step / 8)
    const chord = th.chords[bar % th.chords.length]
    const inBar = step % 8
    // basse : sur les temps 1 et 3, une octave et demie sous la tonique
    if (inBar === 0 || inBar === 4) tone({ f: hz(th.root / 4, chord), type: 'triangle', d: eighth * 3, v: 0.5, bus: musicBus, at: nextTime })
    // contretemps léger
    if (inBar % 2 === 1 && th.density > 0.4) tone({ f: hz(th.root, chord + 7), type: th.lead, d: eighth * 0.5, v: 0.08, bus: musicBus, at: nextTime })
    // mélodie : petite marche aléatoire dans la gamme
    if (Math.random() < th.density) {
      melody = Math.max(0, Math.min(th.scale.length * 2 - 1, melody + Math.floor(Math.random() * 5) - 2))
      const semis = th.scale[melody % th.scale.length] + 12 * Math.floor(melody / th.scale.length)
      tone({ f: hz(th.root, semis), type: th.lead, d: eighth * (Math.random() < 0.3 ? 2 : 0.9), v: th.lead === 'square' ? 0.12 : 0.22, bus: musicBus, at: nextTime })
    }
    nextTime += eighth
    step++
  }
}
