import { describe, expect, it } from 'vitest'
import {
  ensurePlayableBoard,
  findMatches,
  hasValidMove,
  MATCH_COLS,
  MATCH_KINDS,
  MATCH_ROWS,
  trySwap
} from './match3'
import { mulberry32 } from '../art/clay'

describe('消消乐可解性', () => {
  it('ensurePlayableBoard 发出的盘面没有现成三连，且至少有一步可消', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const rng = mulberry32(seed * 9973)
      const board = ensurePlayableBoard(rng)
      expect(board).toHaveLength(MATCH_COLS * MATCH_ROWS)
      expect(findMatches(board).length).toBe(0)
      expect(hasValidMove(board)).toBe(true)
    }
  })

  it('hasValidMove 能认出明确无解盘面', () => {
    const board: number[] = []
    for (let row = 0; row < MATCH_ROWS; row++) {
      for (let col = 0; col < MATCH_COLS; col++) {
        board.push(row % 2 === 0 ? col % 2 : 2 + (col % 2))
      }
    }
    expect(MATCH_KINDS).toBeGreaterThanOrEqual(4)
    expect(findMatches(board).length).toBe(0)
    expect(hasValidMove(board)).toBe(false)
  })

  it('trySwap 拒绝不相邻格子', () => {
    const rng = mulberry32(42)
    const board = ensurePlayableBoard(rng)
    expect(trySwap(board, 0, 2, rng)).toBeNull()
  })
})
