import { describe, expect, it } from 'vitest'
import { WHACK_DURATION_MS, WHACK_GAP_MS, WHACK_MOLE_MS, WHACK_TARGET } from './content'
import { createWhackBoard, hitWhack, stepWhack } from './whack'

describe('敲蘑菇节奏', () => {
  it('一局最多 40 秒，停留时间够点，及时敲中时出现次数够通关', () => {
    expect(WHACK_DURATION_MS).toBe(40_000)
    expect(WHACK_DURATION_MS).toBeLessThanOrEqual(40_000)
    expect(WHACK_MOLE_MS).toBeGreaterThanOrEqual(3000)
    const hitsNeeded = WHACK_TARGET / 5
    // 敲中后不必等蘑菇自己停满 3.2 秒，按大约 2 秒敲中来算
    const cycle = 2000 + WHACK_GAP_MS
    const appearances = Math.floor(WHACK_DURATION_MS / cycle)
    expect(appearances).toBeGreaterThan(hitsNeeded)
  })

  it('同一时间最多一只，敲中或时间到之前洞里的那一只不换洞', () => {
    let board = createWhackBoard(0)
    let seen = 0
    for (let t = 0; t <= WHACK_DURATION_MS; t += 100) {
      board = stepWhack(board, t, WHACK_DURATION_MS - t, () => 0.5)
      const up = board.spots.filter(Boolean)
      expect(up.length).toBeLessThanOrEqual(1)
      if (up.length === 1) {
        seen += 1
        const index = board.spots.findIndex(Boolean)
        const mole = up[0]!
        const mid = Math.min(t + 200, mole.until - 1)
        const still = stepWhack(board, mid, WHACK_DURATION_MS - mid, () => 0)
        expect(still.spots.filter(Boolean)).toHaveLength(1)
        expect(still.spots.findIndex(Boolean)).toBe(index)
        expect(still.spots[index]?.id).toBe(mole.id)
      }
    }
    expect(seen).toBeGreaterThan(0)
  })

  it('敲中后要等一小会儿，下一只才会从某个洞里冒出来', () => {
    let board = createWhackBoard(0)
    board = stepWhack(board, WHACK_GAP_MS, 60_000, () => 0.2)
    const index = board.spots.findIndex(Boolean)
    expect(index).toBeGreaterThanOrEqual(0)
    const hit = hitWhack(board, index, WHACK_GAP_MS)
    expect(hit?.spots.every((spot) => spot === null)).toBe(true)
    const duringGap = stepWhack(hit!, WHACK_GAP_MS + WHACK_GAP_MS - 1, 60_000, () => 0)
    expect(duringGap.spots.every((spot) => spot === null)).toBe(true)
    const next = stepWhack(duringGap, WHACK_GAP_MS + WHACK_GAP_MS, 60_000, () => 0.9)
    expect(next.spots.filter(Boolean)).toHaveLength(1)
  })
})
