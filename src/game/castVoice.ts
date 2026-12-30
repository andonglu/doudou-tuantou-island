import { useSave } from './store'
import { stopSpeaking, speakWithBrowserTts } from './speak'
import { duckMusic } from './music'
import { barkFileName, castFileName, type BarkKind, type Speaker } from './cast'
import { claimAudioSlot, releaseAudioSlot, stopAudioSlot } from './audioSlot'

/**
 * 配音结果：file = 播了离线语音包，tts = 退回浏览器语音，muted = 声音关着，
 * interrupted = 被别的声音打断（不是出错），none = 真的没出声。
 */
export type CastResult = 'file' | 'tts' | 'muted' | 'interrupted' | 'none'

/** 一段配音步骤：要么有人说一句话，要么团团的叫声。 */
export type CastStep =
  | { kind: 'speech'; speaker: Speaker; text: string }
  | { kind: 'bark'; bark: BarkKind }

function assetUrl(file: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}audio/cast/${file}`
}

/** 台词语音的地址，和 scripts/cast-voice-items.mjs 用同一套文件名。 */
export function castUrl(speaker: Speaker, text: string): string {
  return assetUrl(castFileName(speaker, text))
}

/** 叫声音效的地址。 */
export function barkUrl(bark: BarkKind): string {
  return assetUrl(barkFileName(bark))
}

/**
 * 一次播放的结果。
 * played = 放完了；missing = 文件不在（这时才退回浏览器语音）；
 * interrupted = 被新的一段声音打断（这时必须安静，不能用人的声音补念）。
 */
type PlayOutcome = 'played' | 'missing' | 'interrupted'

let currentAudio: HTMLAudioElement | null = null
/** 正在等的那次播放结束时调用的回调。被打断时要主动收掉，否则外面会一直 await。 */
let pendingFinish: ((outcome: PlayOutcome) => void) | null = null

function stopCurrent() {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }
  stopAudioSlot()
  if (pendingFinish) {
    const finish = pendingFinish
    pendingFinish = null
    finish('interrupted')
  }
}

/** 播一个本地 mp3。 */
function playFile(url: string): Promise<PlayOutcome> {
  return new Promise((resolve) => {
    const audio = new Audio(url)
    audio.preload = 'auto'
    currentAudio = audio
    claimAudioSlot(audio)
    let settled = false
    const finish = (outcome: PlayOutcome) => {
      if (settled) return
      settled = true
      pendingFinish = null
      if (currentAudio === audio) currentAudio = null
      releaseAudioSlot(audio)
      resolve(outcome)
    }
    pendingFinish = finish
    audio.addEventListener('ended', () => finish('played'))
    audio.addEventListener('error', () => finish('missing'))
    const played = audio.play()
    if (played && typeof played.then === 'function') played.catch(() => finish('missing'))
  })
}

/**
 * 播一段台词。先放离线语音包，失败了再退回浏览器自带的语音合成。
 * 旁白用普通语速，豆豆是小朋友，语速稍微快一点。
 */
export async function speakCast(speaker: Speaker, text: string): Promise<CastResult> {
  if (typeof window === 'undefined' || !text) return 'none'
  if (!useSave.getState().settings.sound) {
    stopCurrent()
    return 'muted'
  }
  stopSpeaking()
  stopCurrent()
  duckMusic()
  const outcome = await playFile(castUrl(speaker, text))
  if (outcome === 'played') return 'file'
  // 被打断就安静收场，别用浏览器的人声把这句话补念一遍。
  if (outcome === 'interrupted') return 'interrupted'
  const rate = speaker === 'doudou' ? 0.95 : 0.85
  const result = await speakWithBrowserTts(text, 'zh-CN', rate)
  return result === 'tts' ? 'tts' : 'none'
}

/**
 * 播团团的叫声。浏览器没有动物嗓子，语音包缺失时就不出声，
 * 免得用人的声音念「汪」听起来很奇怪。
 */
export async function playBark(bark: BarkKind): Promise<CastResult> {
  if (typeof window === 'undefined') return 'none'
  if (!useSave.getState().settings.sound) {
    stopCurrent()
    return 'muted'
  }
  stopSpeaking()
  stopCurrent()
  duckMusic()
  const outcome = await playFile(barkUrl(bark))
  if (outcome === 'played') return 'file'
  return 'none'
}

/** 立刻停掉正在播的角色配音。故事弹窗关掉时用它收尾。 */
export function stopCast() {
  stopCurrent()
}

/** 按顺序播一串配音：豆豆说完话，团团再叫一声。 */
export async function playCastSteps(steps: CastStep[]): Promise<void> {
  for (const step of steps) {
    if (step.kind === 'bark') await playBark(step.bark)
    else await speakCast(step.speaker, step.text)
  }
}
