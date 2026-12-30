/**
 * 翻牌配对：牌背面朝上，一次翻两张。
 * 一样就保持正面；不一样先停一会儿给孩子看，再翻回背面。
 * 不一样的两张还亮着时（locked），不能翻第三张。
 */

export interface FlipFace {
  id: string
  icon: string
  name: string
}

/** 6 对，孩子认得的水果和动物 */
export const FLIP_FACES: FlipFace[] = [
  { id: 'apple', icon: '🍎', name: '苹果' },
  { id: 'banana', icon: '🍌', name: '香蕉' },
  { id: 'grape', icon: '🍇', name: '葡萄' },
  { id: 'strawberry', icon: '🍓', name: '草莓' },
  { id: 'orange', icon: '🍊', name: '橙子' },
  { id: 'watermelon', icon: '🍉', name: '西瓜' }
]

export const FLIP_PAIR_COUNT = FLIP_FACES.length
export const FLIP_CARD_COUNT = FLIP_PAIR_COUNT * 2
/** 两张不一样时，保持正面让孩子看清的时间 */
export const FLIP_MISMATCH_MS = 1100

export interface FlipCard {
  uid: string
  face: string
}

export interface FlipState {
  cards: FlipCard[]
  /** 已经配对成功的牌 */
  matched: number[]
  /** 当前翻开、还没判定为配对成功的牌（0、1 或 2 张） */
  open: number[]
  /** 两张不一样正在展示，等待翻回 */
  locked: boolean
  /** 翻开过的对数（两次翻牌算一次） */
  tries: number
}

export function shuffle<T>(list: T[], rng: () => number = Math.random): T[] {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function dealFlipCards(rng: () => number = Math.random): FlipCard[] {
  const deck: FlipCard[] = []
  for (const f of FLIP_FACES) {
    deck.push({ uid: f.id + '-a', face: f.id })
    deck.push({ uid: f.id + '-b', face: f.id })
  }
  return shuffle(deck, rng)
}

export function newFlipGame(rng: () => number = Math.random): FlipState {
  return { cards: dealFlipCards(rng), matched: [], open: [], locked: false, tries: 0 }
}

export function isFaceUp(state: FlipState, index: number): boolean {
  return state.matched.includes(index) || state.open.includes(index)
}

export function isComplete(state: FlipState): boolean {
  return state.cards.length > 0 && state.matched.length === state.cards.length
}

export type FlipOutcome = 'ignored' | 'opened' | 'match' | 'mismatch'

export interface FlipResult {
  state: FlipState
  outcome: FlipOutcome
}

/** 点一张牌 */
export function flipCard(state: FlipState, index: number): FlipResult {
  if (index < 0 || index >= state.cards.length) return { state, outcome: 'ignored' }
  if (state.locked) return { state, outcome: 'ignored' }
  if (state.matched.includes(index) || state.open.includes(index)) return { state, outcome: 'ignored' }
  if (state.open.length >= 2) return { state, outcome: 'ignored' }
  if (isComplete(state)) return { state, outcome: 'ignored' }

  const open = [...state.open, index]
  if (open.length === 1) return { state: { ...state, open }, outcome: 'opened' }

  const [a, b] = open
  const tries = state.tries + 1
  if (state.cards[a].face === state.cards[b].face) {
    return {
      state: { ...state, open: [], matched: [...state.matched, a, b], tries },
      outcome: 'match'
    }
  }
  return { state: { ...state, open, locked: true, tries }, outcome: 'mismatch' }
}

/** 展示结束，把不一样的两张翻回背面 */
export function resolveMismatch(state: FlipState): FlipState {
  if (!state.locked) return state
  return { ...state, open: [], locked: false }
}

export function faceOf(card: FlipCard): FlipFace {
  return FLIP_FACES.find((f) => f.id === card.face) ?? FLIP_FACES[0]
}
