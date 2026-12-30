import { describe, expect, it } from 'vitest'
import { LIBRARY_UNLOCK_LEVEL, WHACK_DURATION_MS } from './content'
import { adaptiveDifficulty } from './economy'
import { adoptProfiles, FIRST_PROFILE_NAME, cleanProfileName } from './profiles'
import { generateCountQuestion, generateDivisionQuestion, generateMoneyQuestion, generateTimeQuestion } from './questions'
import { mulberry32 } from './pipes'

describe('小朋友档案', () => {
  it('旧的单人存档会收进第一个档案，已有档案不会被盖掉', () => {
    const legacy = JSON.stringify({ state: { coins: 77, xp: 12 }, version: 4 })
    const adopted = adoptProfiles(legacy, null)
    expect(adopted?.profiles).toHaveLength(1)
    expect(adopted?.profiles[0].name).toBe(FIRST_PROFILE_NAME)
    expect(adopted?.profiles[0].save).toBe(legacy)
    expect(adopted?.activeId).toBe(adopted?.profiles[0].id)

    const kept = JSON.stringify({
      activeId: 'child-b',
      profiles: [{ id: 'child-b', name: '团团', save: '{"state":{"coins":3}}' }]
    })
    const again = adoptProfiles(legacy, kept)
    expect(again?.activeId).toBe('child-b')
    expect(again?.profiles[0].name).toBe('团团')
    expect(cleanProfileName('  小石头头  ')).toBe('小石头头'.slice(0, 6))
  })
})

describe('难度跟着最近的答题走', () => {
  it('家长指定范围时不跨出这个范围；自动时答对升、答错降', () => {
    const good = Array.from({ length: 6 }, () => ({ correct: true }))
    const bad = Array.from({ length: 6 }, () => ({ correct: false }))
    expect(adaptiveDifficulty(8, '20', good)).toBe('20')
    expect(adaptiveDifficulty(1, '100', bad)).toBe('100')
    expect(adaptiveDifficulty(1, 'auto', good)).toBe('100')
    expect(adaptiveDifficulty(8, 'auto', bad)).toBe('20')
    expect(adaptiveDifficulty(1, 'auto', [])).toBe('20')
  })
})

describe('新题型', () => {
  it('数数、除法、时间和人民币的答案都在选项里', () => {
    const rng = mulberry32(9)
    for (let i = 0; i < 40; i++) {
      const count = generateCountQuestion(rng)
      expect(count.count).toBeGreaterThanOrEqual(1)
      expect(count.count).toBeLessThanOrEqual(8)
      expect(count.choices).toContain(count.count)

      const div = generateDivisionQuestion(rng)
      expect(div.total).toBe(div.groups * div.answer)
      expect(div.choices).toContain(div.answer)

      const time = generateTimeQuestion(rng)
      expect(time.minute === 0 || time.minute === 30).toBe(true)
      expect(time.choices).toContain(`${time.hour}:${time.minute === 0 ? '00' : '30'}`)

      const money = generateMoneyQuestion(rng)
      expect(money.pieces.reduce((sum, piece) => sum + piece.yuan, 0)).toBe(money.answer)
      expect(money.choices).toContain(money.answer)
    }
  })

  it('乘法门和敲蘑菇时长保持约定', () => {
    expect(LIBRARY_UNLOCK_LEVEL).toBe(10)
    expect(WHACK_DURATION_MS).toBe(40_000)
  })
})
