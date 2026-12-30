import { voiceUrl } from './voice'
import { useSave } from './store'
import { claimAudioSlot, releaseAudioSlot, stopAudioSlot } from './audioSlot'

export type SpeakLang = 'zh-CN' | 'en-US'

/**
 * 朗读结果：file = 播放了离线语音包，tts = 用浏览器语音兜底，muted = 声音被关掉，
 * interrupted = 被别的声音打断了（不是出错），none = 两边都真的读不出来。
 */
export type SpeakResult = 'file' | 'tts' | 'muted' | 'interrupted' | 'none'

let currentAudio: HTMLAudioElement | null = null
/** 正在等的那次朗读结束时调用的回调。被打断时要主动收掉，否则外面会一直 await。 */
let pendingSpeakFinish: (() => void) | null = null
let lastRequest = { key: '', at: 0 }

/** 同一句话在很短时间里被重复触发时（比如手指连点），只读一次，避免声音重启。 */
function isDuplicate(text: string, lang: SpeakLang): boolean {
  const key = `${lang}|${text}`
  const now = Date.now()
  const duplicate = lastRequest.key === key && now - lastRequest.at < 400
  lastRequest = { key, at: now }
  return duplicate
}

/** 立刻停掉正在播的语音和朗读。角色配音和识字岛共用这一套，保证不会同时出声。 */
export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }
  stopAudioSlot()
  // 正在等的那次朗读要收掉，否则外面会一直 await 卡住。
  if (pendingSpeakFinish) {
    const finish = pendingSpeakFinish
    pendingSpeakFinish = null
    finish()
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      /* 忽略 */
    }
  }
}

/** 浏览器自带的语音合成，作为离线语音包缺失时的兜底。 */
export function speakWithBrowserTts(
  text: string,
  lang: SpeakLang,
  rate = lang === 'zh-CN' ? 0.85 : 0.9
): Promise<'tts' | 'none'> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve('none')
      return
    }
    let settled = false
    const finish = (result: 'tts' | 'none') => {
      if (settled) return
      settled = true
      resolve(result)
    }
    try {
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = lang
      utter.rate = rate
      const voices = window.speechSynthesis.getVoices()
      const prefix = lang.slice(0, 2).toLowerCase()
      const matched = voices.find((voice) => voice.lang?.toLowerCase().startsWith(prefix))
      if (matched) utter.voice = matched
      utter.onend = () => finish('tts')
      utter.onerror = () => finish('none')
      stopSpeaking()
      // Chrome 在 cancel() 之后立刻 speak() 会把这条朗读吞掉，隔一小拍再读。
      window.setTimeout(() => {
        try {
          window.speechSynthesis.speak(utter)
        } catch {
          finish('none')
        }
      }, 80)
      // 有些设备不触发 onend，超时后按成功算，至少不会一直卡着。
      window.setTimeout(() => finish('tts'), 2500)
    } catch {
      finish('none')
    }
  })
}

/**
 * 读一段话。优先播放随游戏发布的离线语音包（各台设备都有声），
 * 播放不了再退回浏览器自带的语音合成。
 */
export async function speakText(text: string, lang: SpeakLang): Promise<SpeakResult> {
  if (typeof window === 'undefined' || !text) return 'none'
  if (!useSave.getState().settings.sound) {
    stopSpeaking()
    return 'muted'
  }
  if (isDuplicate(text, lang)) return 'file'
  stopSpeaking()
  const audio = new Audio(voiceUrl(text, lang))
  audio.preload = 'auto'
  currentAudio = audio
  claimAudioSlot(audio)
  // 分三种结果：放完了、文件不在（这时才退回浏览器语音）、被打断（安静收场）。
  // 被打断时也要把等待的 promise 收掉，否则外面会一直 await 卡住。
  const outcome = await new Promise<'played' | 'missing' | 'interrupted'>((resolve) => {
    const finish = (result: 'played' | 'missing' | 'interrupted') => {
      cleanup()
      pendingSpeakFinish = null
      if (currentAudio === audio) currentAudio = null
      releaseAudioSlot(audio)
      resolve(result)
    }
    const cleanup = () => {
      audio.removeEventListener('ended', onEnd)
      audio.removeEventListener('error', onError)
    }
    const onEnd = () => finish('played')
    const onError = () => finish('missing')
    audio.addEventListener('ended', onEnd)
    audio.addEventListener('error', onError)
    pendingSpeakFinish = () => finish('interrupted')
    const played = audio.play()
    if (played && typeof played.then === 'function') played.catch(() => finish('missing'))
  })
  if (outcome === 'played') return 'file'
  if (outcome === 'interrupted') return 'interrupted'
  return await speakWithBrowserTts(text, lang)
}
