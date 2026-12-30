import { describe, expect, it } from 'vitest'
import { buildChoices, generateMulQuestion, generateQuestion } from './questions'
import { mulberry32 } from './pipes'

describe('generateQuestion - 20以内', () => {
  it('所有题目都在 20 以内且答案正确、选项合法', () => {
    const rng = mulberry32(12345)
    for (let i = 0; i < 1000; i++) {
      const q = generateQuestion('20', rng)
      expect(q.difficulty).toBe('20')
      expect(q.a).toBeGreaterThanOrEqual(1)
      expect(q.b).toBeGreaterThanOrEqual(1)
      expect(q.answer).toBe(q.op === '+' ? q.a + q.b : q.a - q.b)
      expect(q.answer).toBeGreaterThanOrEqual(1)
      expect(q.answer).toBeLessThanOrEqual(20)
      if (q.op === '+') expect(q.a + q.b).toBeLessThanOrEqual(20)
      else expect(q.a).toBeGreaterThan(q.b)
      expect(q.choices).toHaveLength(3)
      expect(new Set(q.choices).size).toBe(3)
      expect(q.choices).toContain(q.answer)
      expect(q.choices.every((c) => c >= 0)).toBe(true)
      expect(q.visual.kind).toBe('fruits')
      if (q.visual.kind === 'fruits') {
        expect(q.visual.a).toBe(q.a)
        expect(q.visual.b).toBe(q.b)
        expect(q.visual.op).toBe(q.op)
      }
    }
  })
})

describe('generateQuestion - 100以内', () => {
  it('所有题目都在 100 以内、竖式数字不越界、选项合法', () => {
    const rng = mulberry32(777)
    for (let i = 0; i < 1000; i++) {
      const q = generateQuestion('100', rng)
      expect(q.difficulty).toBe('100')
      expect(q.answer).toBe(q.op === '+' ? q.a + q.b : q.a - q.b)
      expect(q.answer).toBeGreaterThan(0)
      expect(q.answer).toBeLessThanOrEqual(100)
      expect(q.a).toBeLessThanOrEqual(99)
      expect(q.b).toBeLessThanOrEqual(99)
      if (q.op === '+') {
        expect(q.a + q.b).toBeLessThanOrEqual(100)
        expect(q.a).toBeGreaterThanOrEqual(10)
        expect(q.b).toBeGreaterThanOrEqual(10)
      } else {
        expect(q.a).toBeGreaterThan(q.b)
        expect(q.b).toBeGreaterThanOrEqual(10)
      }
      expect(q.choices).toHaveLength(3)
      expect(new Set(q.choices).size).toBe(3)
      expect(q.choices).toContain(q.answer)
      expect(q.visual.kind).toBe('blocks')
      if (q.visual.kind === 'blocks') {
        expect(q.visual.aTens * 10 + q.visual.aOnes).toBe(q.a)
        expect(q.visual.bTens * 10 + q.visual.bOnes).toBe(q.b)
      }
    }
  })
})

describe('generateMulQuestion 乘法题', () => {
  it('乘积正确、选项 3 个互不相同且非负', () => {
    const rng = mulberry32(2026)
    for (let i = 0; i < 500; i++) {
      const q = generateMulQuestion(rng)
      expect(q.a).toBeGreaterThanOrEqual(2)
      expect(q.a).toBeLessThanOrEqual(9)
      expect(q.b).toBeGreaterThanOrEqual(2)
      expect(q.b).toBeLessThanOrEqual(9)
      expect(q.answer).toBe(q.a * q.b)
      expect(q.choices).toHaveLength(3)
      expect(new Set(q.choices).size).toBe(3)
      expect(q.choices).toContain(q.answer)
      expect(q.choices.every((c) => Number.isInteger(c) && c > 0)).toBe(true)
    }
    const fixed = generateMulQuestion(rng, { a: 3, b: 4 })
    expect(fixed.answer).toBe(12)
    expect(fixed.choices).toContain(12)
    expect(fixed.choices).toHaveLength(3)
  })
})

describe('buildChoices', () => {
  it('总是给出 3 个互不相同的非负选项并包含正确答案', () => {
    const rng = mulberry32(9)
    for (const answer of [1, 2, 7, 10, 15, 44, 85, 100]) {
      for (let i = 0; i < 50; i++) {
        const choices = buildChoices(answer, answer > 50 ? '+' : '-', rng)
        expect(choices).toHaveLength(3)
        expect(new Set(choices).size).toBe(3)
        expect(choices).toContain(answer)
        expect(choices.every((c) => Number.isInteger(c) && c >= 0)).toBe(true)
      }
    }
  })
})
