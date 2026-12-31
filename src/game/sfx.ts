import { getAudioContext } from './audio'
import { duckMusic } from './music'
import { useSave } from './store'

function getCtx(): AudioContext | null {
  return getAudioContext()
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, delay = 0) {
  if (!useSave.getState().settings.sound) return
  const c = getCtx()
  if (!c) return
  duckMusic()
  try {
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = type
    osc.frequency.value = freq
    const t = c.currentTime + delay
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g)
    g.connect(c.destination)
    osc.start(t)
    osc.stop(t + dur + 0.03)
  } catch {
    /* 忽略音频错误 */
  }
}

export const sfx = {
  note: (freq: number, dur = 0.28) => tone(freq, dur, 'sine', 0.08),
  click: () => tone(620, 0.07, 'triangle', 0.06),
  open: () => {
    tone(520, 0.08, 'sine', 0.06)
    tone(780, 0.1, 'sine', 0.05, 0.06)
  },
  close: () => tone(380, 0.08, 'sine', 0.05),
  correct: () => {
    tone(523, 0.12, 'sine', 0.07)
    tone(659, 0.12, 'sine', 0.07, 0.09)
    tone(784, 0.2, 'sine', 0.07, 0.18)
  },
  wrong: () => {
    tone(260, 0.14, 'triangle', 0.07)
    tone(200, 0.2, 'triangle', 0.07, 0.12)
  },
  coin: () => {
    tone(988, 0.08, 'square', 0.035)
    tone(1319, 0.14, 'square', 0.03, 0.07)
  },
  hit: () => tone(420, 0.05, 'square', 0.04),
  pop: (combo = 0) => {
    const base = 520 + Math.min(combo, 6) * 80
    tone(base, 0.09, 'sine', 0.09)
    tone(base * 1.5, 0.12, 'triangle', 0.055, 0.045)
  },
  win: () => {
    tone(523, 0.12, 'triangle', 0.07)
    tone(659, 0.12, 'triangle', 0.07, 0.1)
    tone(784, 0.12, 'triangle', 0.07, 0.2)
    tone(1047, 0.3, 'triangle', 0.07, 0.3)
  },
  levelUp: () => {
    tone(659, 0.1, 'sine', 0.07)
    tone(784, 0.1, 'sine', 0.07, 0.1)
    tone(988, 0.1, 'sine', 0.07, 0.2)
    tone(1319, 0.35, 'sine', 0.07, 0.3)
  }
}
