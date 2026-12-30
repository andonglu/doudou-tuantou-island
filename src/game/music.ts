import { getAudioContext } from './audio'
import { TRACKS, trackBeats, type MusicScene, type MusicTrack } from './scores'
import { useSave } from './store'

/** 主音量压得比音效低，避免盖过答对、金币这些短提示。 */
const MASTER = 0.2
const MELODY = 0.11
const PAD = 0.035
const BASS = 0.07
const HAT = 0.045
const KICK = 0.06

let unlocked = false
let installed = false
let scene: MusicScene = 'island'
let timer: number | null = null
let nextLoopAt = 0
let loopDur = 0
let active: MusicTrack | null = null
let master: GainNode | null = null
let fadeToken = 0
let noise: AudioBuffer | null = null

function wantMusic() {
  const settings = useSave.getState().settings
  return unlocked && settings.sound && settings.music !== false
}

function midiHz(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

function ensureGraph() {
  const ctx = getAudioContext()
  if (!ctx || master) return
  master = ctx.createGain()
  master.gain.value = 0.0001
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -20
  comp.knee.value = 10
  comp.ratio.value = 3
  comp.attack.value = 0.01
  comp.release.value = 0.18
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 3200
  master.connect(filter)
  filter.connect(comp)
  comp.connect(ctx.destination)
}

function fadeMaster(value: number, dur: number) {
  const ctx = getAudioContext()
  if (!ctx || !master) return
  const t = ctx.currentTime
  const now = Math.max(0.0001, master.gain.value)
  master.gain.cancelScheduledValues(t)
  master.gain.setValueAtTime(now, t)
  master.gain.linearRampToValueAtTime(Math.max(0.0001, value), t + dur)
}

function noiseBuffer(ctx: AudioContext) {
  if (noise) return noise
  const length = Math.floor(ctx.sampleRate * 0.08)
  noise = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
  return noise
}

function envGain(ctx: AudioContext, time: number, peak: number, attack: number, dur: number) {
  const g = ctx.createGain()
  const end = Math.max(attack + 0.03, dur)
  g.gain.setValueAtTime(0.0001, time)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), time + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, time + end)
  return { gain: g, stop: end }
}

function playVoice(time: number, midi: number, dur: number, kind: MusicTrack['voice'], peak: number) {
  const ctx = getAudioContext()
  if (!ctx || !master || midi <= 0 || time < ctx.currentTime - 0.05) return
  const attack = kind === 'soft' ? 0.06 : 0.012
  const hold = dur * (kind === 'bell' ? 1.15 : kind === 'soft' ? 1.05 : 0.88)
  const { gain, stop } = envGain(ctx, time, peak, attack, hold)
  const freq = midiHz(midi)
  const osc = ctx.createOscillator()
  osc.type = kind === 'pluck' ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(freq, time)
  osc.connect(gain)
  if (kind === 'bell') {
    const over = ctx.createOscillator()
    const overGain = ctx.createGain()
    over.type = 'sine'
    over.frequency.setValueAtTime(freq * 2.01, time)
    overGain.gain.value = 0.35
    over.connect(overGain)
    overGain.connect(gain)
    over.start(time)
    over.stop(time + stop + 0.05)
  }
  gain.connect(master)
  osc.start(time)
  osc.stop(time + stop + 0.05)
}

function playHat(time: number) {
  const ctx = getAudioContext()
  if (!ctx || !master || time < ctx.currentTime - 0.05) return
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx)
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 4200
  const { gain, stop } = envGain(ctx, time, HAT, 0.005, 0.05)
  src.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  src.start(time)
  src.stop(time + stop + 0.02)
}

function playKick(time: number) {
  const ctx = getAudioContext()
  if (!ctx || !master || time < ctx.currentTime - 0.05) return
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(140, time)
  osc.frequency.exponentialRampToValueAtTime(52, time + 0.12)
  const { gain, stop } = envGain(ctx, time, KICK, 0.005, 0.16)
  osc.connect(gain)
  gain.connect(master)
  osc.start(time)
  osc.stop(time + stop + 0.02)
}

function scheduleLoop(start: number, track: MusicTrack) {
  const beat = 60 / track.bpm
  let t = 0
  for (const note of track.melody) {
    if (note.midi > 0) playVoice(start + t, note.midi, note.beats * beat, track.voice, MELODY)
    t += note.beats * beat
  }
  track.chords.forEach((chord, index) => {
    const barAt = start + index * track.barBeats * beat
    for (const midi of chord) playVoice(barAt, midi, track.barBeats * beat * 0.92, 'soft', PAD)
    const root = chord[0] - 12
    playVoice(barAt, root, beat * 0.85, 'soft', BASS)
    if (track.barBeats >= 4) playVoice(barAt + beat * 2, root, beat * 0.7, 'soft', BASS * 0.8)
    if (track.kick === 'downbeat' || track.kick === 'backbeat') playKick(barAt)
    if (track.kick === 'backbeat') playKick(barAt + beat * 2)
  })
  if (track.hats) {
    const step = beat / 2
    for (let hatAt = 0; hatAt < t - 0.01; hatAt += step) playHat(start + hatAt)
  }
}

function loadTrack(id: MusicScene) {
  active = TRACKS[id]
  const beat = 60 / active.bpm
  loopDur = trackBeats(active) * beat
}

function pump() {
  const ctx = getAudioContext()
  if (!ctx || !master || !active) return
  if (nextLoopAt < ctx.currentTime - 0.2) nextLoopAt = ctx.currentTime + 0.06
  const horizon = ctx.currentTime + 0.45
  let guard = 0
  while (nextLoopAt < horizon && guard < 4) {
    scheduleLoop(nextLoopAt, active)
    nextLoopAt += loopDur
    guard += 1
  }
}

function startEngine() {
  const ctx = getAudioContext()
  if (!ctx) return
  ensureGraph()
  loadTrack(scene)
  nextLoopAt = ctx.currentTime + 0.06
  if (timer == null) timer = window.setInterval(pump, 50)
  pump()
  fadeMaster(MASTER, 0.35)
}

function stopEngine() {
  fadeMaster(0.0001, 0.2)
  if (timer != null) {
    window.clearInterval(timer)
    timer = null
  }
  active = null
}

export function applyMusicGate() {
  if (wantMusic()) {
    if (timer == null) startEngine()
    else fadeMaster(MASTER, 0.2)
  } else if (timer != null) {
    stopEngine()
  }
}

/** 音效响起时把音乐轻轻压低一小会儿。 */
export function duckMusic() {
  const ctx = getAudioContext()
  if (!ctx || !master || !wantMusic()) return
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t)
  master.gain.linearRampToValueAtTime(MASTER * 0.35, t + 0.03)
  master.gain.linearRampToValueAtTime(MASTER, t + 0.32)
}

export function setMusicScene(next: MusicScene) {
  if (scene === next && timer != null) return
  scene = next
  if (!wantMusic()) return
  const token = ++fadeToken
  fadeMaster(0.0001, 0.16)
  window.setTimeout(() => {
    if (token !== fadeToken || !wantMusic()) return
    const ctx = getAudioContext()
    if (!ctx) return
    ensureGraph()
    loadTrack(scene)
    nextLoopAt = ctx.currentTime + 0.05
    if (timer == null) timer = window.setInterval(pump, 50)
    pump()
    fadeMaster(MASTER, 0.3)
  }, 170)
}

/** 浏览器要等用户第一次点击或按键，才允许出声。 */
export function installMusic() {
  if (installed || typeof window === 'undefined') return
  installed = true
  const unlock = () => {
    unlocked = true
    const ctx = getAudioContext()
    if (ctx && ctx.state === 'suspended') void ctx.resume()
    applyMusicGate()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
  useSave.subscribe((state, prev) => {
    if (state.settings.sound !== prev.settings.sound || state.settings.music !== prev.settings.music) {
      applyMusicGate()
    }
  })
}
