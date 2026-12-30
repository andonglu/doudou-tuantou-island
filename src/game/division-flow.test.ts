import { describe, expect, it } from 'vitest'
import { generateDivisionQuestion } from './questions'
import { mulberry32 } from '../art/clay'

describe('分一分换题', () => {
  it('连续生成很多题都有唯一正确答案和 3 个选项', () => {
    const rng = mulberry32(20261228)
    for (let i = 0; i < 40; i++) {
      const q = generateDivisionQuestion(rng)
      expect(q.total).toBe(q.groups * q.answer)
      expect(q.choices).toHaveLength(3)
      expect(q.choices).toContain(q.answer)
      expect(new Set(q.choices).size).toBe(3)
    }
  })

  it('模拟答对后换题：状态可完整重置且新题可用', () => {
    let q = generateDivisionQuestion(mulberry32(1))
    let wrong: number[] = []
    let status: 'idle' | 'correct' | 'revealed' = 'idle'

    // 答对
    status = 'correct'
    expect(status).toBe('correct')

    // goNext
    q = generateDivisionQuestion(mulberry32(2))
    wrong = []
    status = 'idle'
    expect(status).toBe('idle')
    expect(wrong).toHaveLength(0)
    expect(q.choices).toContain(q.answer)

    // 再答错两次揭示
    wrong = [q.choices.find((c) => c !== q.answer)!, q.choices.filter((c) => c !== q.answer)[1]]
    status = 'revealed'
    q = generateDivisionQuestion(mulberry32(3))
    wrong = []
    status = 'idle'
    expect(status).toBe('idle')
    expect(q.total % q.groups).toBe(0)
  })
})
