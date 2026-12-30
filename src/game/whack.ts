import { WHACK_GAP_MS, WHACK_MOLE_MS } from './content'

export const WHACK_HOLES = 9

export interface MoleSpot {
  until: number
  born: number
  id: number
}

export interface WhackBoard {
  spots: (MoleSpot | null)[]
  gapUntil: number
  nextId: number
}

export function createWhackBoard(now: number): WhackBoard {
  return {
    spots: Array.from({ length: WHACK_HOLES }, () => null),
    gapUntil: now + WHACK_GAP_MS,
    nextId: 1
  }
}

function emptyHoles(spots: (MoleSpot | null)[]) {
  const holes: number[] = []
  spots.forEach((spot, index) => {
    if (!spot) holes.push(index)
  })
  return holes
}

/** 推进一帧。同一时间最多留一只蘑菇，洞的下标不会因为出现或消失而改。 */
export function stepWhack(board: WhackBoard, now: number, remain: number, roll: () => number = Math.random): WhackBoard {
  let spots = board.spots
  let gapUntil = board.gapUntil
  let nextId = board.nextId
  let changed = false

  if (spots.some((spot) => spot && spot.until <= now)) {
    spots = spots.map((spot) => (spot && spot.until <= now ? null : spot))
    gapUntil = now + WHACK_GAP_MS
    changed = true
  }

  const showing = spots.some(Boolean)
  if (!showing && remain > 1000 && now >= gapUntil) {
    const holes = emptyHoles(spots)
    const hole = holes[Math.min(holes.length - 1, Math.floor(roll() * holes.length))]
    spots = spots.slice()
    spots[hole] = { until: now + WHACK_MOLE_MS, born: now, id: nextId }
    nextId += 1
    changed = true
  }

  if (!changed) return board
  return { spots, gapUntil, nextId }
}

/** 敲中就拿走这一只，并开始等待下一只。没敲中返回 null。 */
export function hitWhack(board: WhackBoard, index: number, now: number): WhackBoard | null {
  if (!board.spots[index]) return null
  const spots = board.spots.slice()
  spots[index] = null
  return { spots, gapUntil: now + WHACK_GAP_MS, nextId: board.nextId }
}
