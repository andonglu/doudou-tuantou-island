import { FINALS, HANZI, INITIALS, LETTERS, PINYIN_SAMPLES, TONE_NAMES, type HanziCard, type PinyinSample } from './hanzi'

type Rng = () => number

function randInt(rng: Rng, min: number, max: number) {
  return min + Math.floor(rng() * (max - min + 1))
}

function shuffle<T>(list: T[], rng: Rng): T[] {
  const next = list.slice()
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const hold = next[i]
    next[i] = next[j]
    next[j] = hold
  }
  return next
}

function pickOthers<T>(answer: T, pool: T[], rng: Rng, count = 2): T[] {
  const choices = [answer]
  for (const item of shuffle(pool, rng)) {
    if (!choices.includes(item)) choices.push(item)
    if (choices.length >= count + 1) break
  }
  return shuffle(choices, rng)
}

export type HanziKind = 'read' | 'charToPic' | 'picToChar'

export interface LearnQuestion {
  prompt: string
  detail: string
  speak: string
  lang: 'zh-CN' | 'en-US'
  answer: string
  choices: string[]
  big: string
  key: string
  picture?: string
  /** 识字题的种类：read 读音、charToPic 看字选图、picToChar 看图选字 */
  kind?: HanziKind
  /** 选项是不是图（看字选图时为 true，选项里存的是每个图对应的字，但不把字写出来） */
  pictureChoices?: boolean
  /** 为 true 时，答对或揭晓之前「读一读」不能读出答案 */
  speakLocked?: boolean
}

/** 三种识字题按顺序轮流出现：看字选图 → 看图选字 → 这个字读什么。 */
export const HANZI_KINDS: HanziKind[] = ['charToPic', 'picToChar', 'read']

export function hanziQuestion(rng: Rng = Math.random, cards: HanziCard[] = HANZI, kind: HanziKind = 'charToPic'): LearnQuestion {
  const card = cards[randInt(rng, 0, cards.length - 1)]
  if (kind === 'read') {
    const choices = pickOthers(
      card.pinyin,
      cards.map((item) => item.pinyin),
      rng
    )
    return {
      prompt: '这个字读什么？',
      detail: card.meaning,
      speak: card.char,
      lang: 'zh-CN',
      answer: card.pinyin,
      choices,
      big: card.char,
      key: card.char,
      picture: card.char,
      kind
    }
  }
  const choices = pickOthers(
    card.char,
    cards.map((item) => item.char),
    rng
  )
  if (kind === 'charToPic') {
    return {
      prompt: '看字选图：下面哪幅图是这个字？',
      detail: '',
      speak: card.char,
      lang: 'zh-CN',
      answer: card.char,
      choices,
      big: card.char,
      key: card.char,
      kind,
      pictureChoices: true
    }
  }
  return {
    prompt: '看图选字：这幅图是哪个字？',
    detail: '',
    speak: card.char,
    lang: 'zh-CN',
    answer: card.char,
    choices,
    big: '',
    key: card.char,
    picture: card.char,
    kind: 'picToChar',
    speakLocked: true
  }
}

export function pinyinQuestion(rng: Rng = Math.random): LearnQuestion {
  const sample = PINYIN_SAMPLES[randInt(rng, 0, PINYIN_SAMPLES.length - 1)]
  const kindRoll = rng()
  if (kindRoll < 0.34 && sample.initial) return initialQuestion(sample, rng)
  if (kindRoll < 0.67) return finalQuestion(sample, rng)
  return toneQuestion(sample, rng)
}

function initialQuestion(sample: PinyinSample, rng: Rng): LearnQuestion {
  return {
    prompt: '声母是哪一个？',
    detail: '声母是音节开头的音',
    speak: sample.text,
    lang: 'zh-CN',
    answer: sample.initial,
    choices: pickOthers(sample.initial, INITIALS, rng),
    big: sample.text,
    key: `i:${sample.text}`
  }
}

function finalQuestion(sample: PinyinSample, rng: Rng): LearnQuestion {
  return {
    prompt: '韵母是哪一个？',
    detail: '韵母是后面拉长的音',
    speak: sample.text,
    lang: 'zh-CN',
    answer: sample.final,
    choices: pickOthers(sample.final, FINALS, rng),
    big: sample.text,
    key: `f:${sample.text}`
  }
}

function toneQuestion(sample: PinyinSample, rng: Rng): LearnQuestion {
  return {
    prompt: '这是第几声？',
    detail: '一声平，二声扬，三声拐弯，四声降',
    speak: sample.text,
    lang: 'zh-CN',
    answer: TONE_NAMES[sample.tone],
    choices: pickOthers(TONE_NAMES[sample.tone], [...TONE_NAMES], rng),
    big: sample.text,
    key: `t:${sample.text}`
  }
}

const LOOKALIKES: Record<string, string[]> = {
  B: ['D', 'P', 'R'],
  D: ['B', 'O', 'P'],
  P: ['B', 'R', 'D'],
  M: ['N', 'W', 'H'],
  N: ['M', 'H', 'U'],
  b: ['d', 'p', 'q'],
  d: ['b', 'p', 'q'],
  p: ['b', 'q', 'd'],
  q: ['p', 'g', 'd'],
  m: ['n', 'w', 'u'],
  n: ['m', 'u', 'h'],
  g: ['q', 'y', 'j'],
  i: ['l', 'j', 't'],
  l: ['i', 't', 'f']
}

export function letterQuestion(rng: Rng = Math.random): LearnQuestion {
  const upper = LETTERS[randInt(rng, 0, LETTERS.length - 1)]
  const lower = upper.toLowerCase()
  const showUpper = rng() < 0.5
  const shown = showUpper ? upper : lower
  const answer = showUpper ? lower : upper
  const pool = (LOOKALIKES[answer] ?? LETTERS.split('').filter((letter) => (showUpper ? letter === letter.toLowerCase() : letter === letter.toUpperCase()))).filter(
    (letter) => letter !== answer
  )
  const fallback = showUpper ? LETTERS.toLowerCase().split('') : LETTERS.split('')
  return {
    prompt: showUpper ? '它的小写是哪一个？' : '它的大写是哪一个？',
    detail: showUpper ? '找出一样的小写字母' : '找出一样的大写字母',
    speak: upper,
    lang: 'en-US',
    answer,
    choices: pickOthers(answer, pool.length >= 2 ? pool : fallback, rng),
    big: shown,
    key: upper
  }
}

export function knownHanziCount(hanzi: Record<string, number>): number {
  return HANZI.filter((card) => (hanzi[card.char] ?? 0) > 0).length
}
