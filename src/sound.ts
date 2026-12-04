// Son du musée. Les effets 8-bit sont synthétisés en direct avec Web Audio ; la musique de fond
// est une piste en boucle (public/assets/audio). Le jeu reste entièrement jouable sans le son.
import { create } from 'zustand'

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

const MUSIC_LEVEL = 0.45 // la musique reste sous les effets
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
    startTrack()
  }
  if (ctx.state === 'suspended') void ctx.resume().then(syncMusic)
  syncMusic()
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
  shotgun: () => {
    noise({ d: 0.22, v: 0.45, f: 700, filter: 'lowpass' })
    tone({ f: 140, f2: 55, type: 'square', d: 0.18, v: 0.12 })
  },
  pepper: () => {
    tone({ f: 260, f2: 520, type: 'triangle', d: 0.08, v: 0.15 })
    noise({ t: 0.06, d: 0.2, v: 0.25, f: 1200 })
  },
  reload: () => {
    noise({ d: 0.04, v: 0.25, f: 2500 })
    noise({ t: 0.12, d: 0.05, v: 0.3, f: 1800 })
  },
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
  card: () => noise({ d: 0.06, v: 0.18, f: 4200, filter: 'highpass' }),
  reelStop: () => tone({ f: 300, type: 'square', d: 0.06, v: 0.12 }),
  win: () => arp([523, 659, 784, 1047], 0.08),
  jackpot: () => {
    arp([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.07)
    noise({ t: 0.5, d: 0.4, v: 0.08, f: 6000, filter: 'highpass' })
  },
  lose: () => tone({ f: 330, f2: 196, type: 'triangle', d: 0.35, v: 0.16 }),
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

// ---------- Musique ----------
// Une seule piste, « Clockwork Castle Gambit », jouée en boucle sur tout le jeu (accueil compris).
// Elle passe par le bus musique : le réglage de volume et la coupure du son s'appliquent.
// Lancée au premier geste du joueur (règle des navigateurs), mise en pause quand l'onglet est caché.
const MUSIC_URL = `${import.meta.env.BASE_URL}assets/audio/clockwork-castle-gambit.mp3`
let track: HTMLAudioElement | null = null
let wanted = true

function syncMusic() {
  if (!ctx || !track) return
  const { muted, music } = useSound.getState()
  const play = wanted && !muted && music > 0 && !document.hidden
  if (play && track.paused) void track.play().catch(() => {})
  if (!play && !track.paused) track.pause()
}

function startTrack() {
  if (!ctx || track) return
  track = new Audio(MUSIC_URL)
  track.loop = true
  track.preload = 'auto'
  ctx.createMediaElementSource(track).connect(musicBus)
  document.addEventListener('visibilitychange', syncMusic)
  useSound.subscribe(syncMusic)
}

/** Allume ou éteint la musique de fond (elle reprend où elle s'était arrêtée). */
export function setMusic(on: boolean) {
  wanted = on
  syncMusic()
}
