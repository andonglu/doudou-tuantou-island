import { describe, expect, it } from 'vitest'
import {
  FLIP_CARD_COUNT,
  FLIP_FACES,
  FLIP_PAIR_COUNT,
  flipCard,
  isComplete,
  isFaceUp,
  newFlipGame,
  resolveMismatch,
  type FlipState
} from './flipMatch'

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function findPair(state: FlipState): [number, number] {
  for (let i = 0; i < state.cards.length; i++) {
    for (let j = i + 1; j < state.cards.length; j++) {
      if (state.cards[i].face === state.cards[j].face && !state.matched.includes(i) && !state.matched.includes(j)) {
        return [i, j]
      }
    }
  }
  throw new Error('no pair')
}

function findMismatch(state: FlipState): [number, number] {
  for (let i = 0; i < state.cards.length; i++) {
    for (let j = i + 1; j < state.cards.length; j++) {
      if (state.cards[i].face !== state.cards[j].face && !state.matched.includes(i) && !state.matched.includes(j)) {
        return [i, j]
      }
    }
  }
  throw new Error('no mismatch')
}

describe('翻牌配对', () => {
  it('开局 12 张牌、6 对，全部背面朝上', () => {
    const g = newFlipGame(seeded(1))
    expect(g.cards).toHaveLength(FLIP_CARD_COUNT)
    for (const f of FLIP_FACES) expect(g.cards.filter((c) => c.face === f.id)).toHaveLength(2)
    expect(g.cards.every((_, i) => !isFaceUp(g, i))).toBe(true)
    expect(isComplete(g)).toBe(false)
  })

  it('两张一样就保持正面', () => {
    let g = newFlipGame(seeded(2))
    const [a, b] = findPair(g)
    const r1 = flipCard(g, a)
    expect(r1.outcome).toBe('opened')
    expect(isFaceUp(r1.state, a)).toBe(true)
    const r2 = flipCard(r1.state, b)
    expect(r2.outcome).toBe('match')
    g = r2.state
    expect(g.locked).toBe(false)
    expect(isFaceUp(g, a)).toBe(true)
    expect(isFaceUp(g, b)).toBe(true)
    // 已配对的牌不能再翻
    expect(flipCard(g, a).outcome).toBe('ignored')
    expect(flipCard(g, a).state).toBe(g)
    // 展示结束的处理不会把配对成功的牌翻回去
    expect(resolveMismatch(g)).toBe(g)
  })

  it('两张不一样先保持正面，展示结束后翻回背面', () => {
    const g = newFlipGame(seeded(3))
    const [a, b] = findMismatch(g)
    const s1 = flipCard(flipCard(g, a).state, b)
    expect(s1.outcome).toBe('mismatch')
    expect(s1.state.locked).toBe(true)
    expect(isFaceUp(s1.state, a)).toBe(true)
    expect(isFaceUp(s1.state, b)).toBe(true)
    const back = resolveMismatch(s1.state)
    expect(back.locked).toBe(false)
    expect(isFaceUp(back, a)).toBe(false)
    expect(isFaceUp(back, b)).toBe(false)
    expect(back.matched).toHaveLength(0)
  })

  it('不一样的两张正在展示时，第三张不能翻开', () => {
    const g = newFlipGame(seeded(4))
    const [a, b] = findMismatch(g)
    const showing = flipCard(flipCard(g, a).state, b).state
    const third = showing.cards.findIndex((_, i) => i !== a && i !== b)
    const r = flipCard(showing, third)
    expect(r.outcome).toBe('ignored')
    expect(r.state).toBe(showing)
    expect(isFaceUp(r.state, third)).toBe(false)
    // 翻回之后可以继续
    const after = resolveMismatch(showing)
    expect(flipCard(after, third).outcome).toBe('opened')
  })

  it('同一张牌点两次不会自己和自己配对', () => {
    const g = newFlipGame(seeded(5))
    const s = flipCard(g, 0).state
    const again = flipCard(s, 0)
    expect(again.outcome).toBe('ignored')
    expect(again.state.open).toEqual([0])
  })

  it('全部配对完成才算完成', () => {
    let g = newFlipGame(seeded(6))
    for (let n = 0; n < FLIP_PAIR_COUNT; n++) {
      expect(isComplete(g)).toBe(false)
      const [a, b] = findPair(g)
      g = flipCard(flipCard(g, a).state, b).state
    }
    expect(g.matched).toHaveLength(FLIP_CARD_COUNT)
    expect(isComplete(g)).toBe(true)
    expect(g.tries).toBe(FLIP_PAIR_COUNT)
  })

  it('再玩一次会重新洗牌并全部盖上', () => {
    let g = newFlipGame(seeded(7))
    const [a, b] = findPair(g)
    g = flipCard(flipCard(g, a).state, b).state
    const before = g.cards.map((c) => c.uid).join(',')
    const again = newFlipGame(seeded(8))
    expect(again.matched).toHaveLength(0)
    expect(again.open).toHaveLength(0)
    expect(again.locked).toBe(false)
    expect(again.cards.every((_, i) => !isFaceUp(again, i))).toBe(true)
    expect(again.cards.map((c) => c.uid).join(',')).not.toBe(before)
  })
})
