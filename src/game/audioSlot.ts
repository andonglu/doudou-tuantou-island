/**
 * 同一时刻只允许一段离线语音在响。
 *
 * 识字岛的读音和角色配音是两套语音包，但它们共用这一格：
 * 孩子刚听完豆豆说话就点「读一读」，两段声音不该叠在一起。
 * 这个模块只管住正在播的那一个 audio 元素，不涉及具体是哪个语音包。
 */

let current: HTMLAudioElement | null = null

/** 占住这一格，开始播放这个 audio。 */
export function claimAudioSlot(audio: HTMLAudioElement) {
  current = audio
}

/** 这个 audio 播完了就放掉这一格。 */
export function releaseAudioSlot(audio: HTMLAudioElement) {
  if (current === audio) current = null
}

/** 立刻停掉正在播的语音。 */
export function stopAudioSlot() {
  if (current) {
    current.pause()
    current.currentTime = 0
    current = null
  }
}
