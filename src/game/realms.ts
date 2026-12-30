import type { Difficulty, Op } from './types'
import { randInt, shuffle } from './questions'

type Rng = () => number

/* ---------------- 精灵王国 · 星光记忆 ---------------- */

export const ELF_MEMORY_ROUNDS = 5
export const ELF_MEMORY_LENGTHS = [3, 4, 4, 5, 6]

export interface ElfCrystal {
  id: number
  name: string
  icon: string
  freq: number
}

export const ELF_CRYSTALS: ElfCrystal[] = [
  { id: 0, name: '星星', icon: '⭐', freq: 392 },
  { id: 1, name: '月亮', icon: '🌙', freq: 494 },
  { id: 2, name: '花朵', icon: '🌸', freq: 587 },
  { id: 3, name: '叶子', icon: '🍃', freq: 698 }
]

/** 生成 5 轮记忆序列，长度依次为 3,4,4,5,6，避免连续三个相同 */
export function makeElfSequences(rng: Rng = Math.random): number[][] {
  return ELF_MEMORY_LENGTHS.map((len) => {
    const seq: number[] = []
    for (let i = 0; i < len; i++) {
      let c = randInt(rng, 0, ELF_CRYSTALS.length - 1)
      if (i >= 2 && seq[i - 1] === c && seq[i - 2] === c) c = (c + 1) % ELF_CRYSTALS.length
      seq.push(c)
    }
    return seq
  })
}

/* ---------------- 精灵王国 · 找规律 ---------------- */

export interface PatternQuestion {
  /** 5 个数，最后一个是被问号遮住的答案 */
  sequence: number[]
  answer: number
  choices: number[]
  step: number
}

export function makePatternQuestion(rng: Rng = Math.random): PatternQuestion {
  const descending = rng() < 0.4
  const step = randInt(rng, 1, 5)
  let sequence: number[]
  if (descending) {
    const start = randInt(rng, step * 4 + 2, step * 4 + 30)
    sequence = [start, start - step, start - 2 * step, start - 3 * step, start - 4 * step]
  } else {
    const maxStart = Math.max(4, Math.min(20, 96 - step * 4))
    const start = randInt(rng, 1, maxStart)
    sequence = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step]
  }
  const answer = sequence[4]
  const candidates: number[] = []
  const push = (n: number) => {
    if (n > 0 && n !== answer && !candidates.includes(n)) candidates.push(n)
  }
  push(answer + step)
  push(answer - step)
  push(answer + 1)
  push(answer - 1)
  push(answer + step + 1)
  push(answer - step - 1)
  push(answer + 2)
  const distractors = shuffle(candidates, rng).slice(0, 2)
  return { sequence, answer, choices: shuffle([answer, ...distractors], rng), step }
}

/* ---------------- 岛外世界 · 算式补缺 ---------------- */

export interface MissingQuestion {
  left: number | null
  op: Op
  right: number | null
  result: number
  answer: number
  choices: number[]
}

export function generateMissingQuestion(difficulty: Difficulty, rng: Rng = Math.random): MissingQuestion {
  const max = difficulty === '20' ? 20 : 100
  const kinds = ['addR', 'addL', 'subR', 'subL'] as const
  const kind = kinds[randInt(rng, 0, 3)]
  let left: number | null
  let right: number | null
  let result: number
  let op: Op
  let answer: number
  if (kind === 'addR') {
    // a + ? = c
    const c = randInt(rng, max === 20 ? 11 : 31, max)
    const a = randInt(rng, max === 20 ? 2 : 10, c - 1)
    left = a
    op = '+'
    right = null
    result = c
    answer = c - a
  } else if (kind === 'addL') {
    // ? + b = c
    const c = randInt(rng, max === 20 ? 11 : 31, max)
    const b = randInt(rng, max === 20 ? 2 : 10, c - 1)
    left = null
    op = '+'
    right = b
    result = c
    answer = c - b
  } else if (kind === 'subR') {
    // a - ? = c
    const a = randInt(rng, max === 20 ? 10 : 31, max)
    const c = randInt(rng, max === 20 ? 1 : 11, a - 1)
    left = a
    op = '-'
    right = null
    result = c
    answer = a - c
  } else {
    // ? - b = c
    const c = randInt(rng, max === 20 ? 2 : 11, max - 1)
    const b = randInt(rng, 1, max - c)
    left = null
    op = '-'
    right = b
    result = c
    answer = c + b
  }
  const candidates: number[] = []
  const push = (n: number) => {
    if (n > 0 && n !== answer && !candidates.includes(n)) candidates.push(n)
  }
  for (const d of shuffle([1, -1, 2, -2, 10, -10, 3, -3], rng)) {
    push(answer + d)
    if (candidates.length >= 6) break
  }
  const distractors = shuffle(candidates, rng).slice(0, 2)
  return { left, op, right, result, answer, choices: shuffle([answer, ...distractors], rng) }
}

/* ---------------- 岛外世界 · 航海指令地图 ---------------- */

export interface GridPos {
  x: number
  y: number
}

export interface SeaMap {
  id: string
  index: number
  name: string
  cols: number
  rows: number
  start: GridPos
  goal: GridPos
  rocks: GridPos[]
  maxSteps: number
}

export const OUTER_MAPS: SeaMap[] = [
  {
    id: 'outer-map-1',
    index: 1,
    name: '月牙湾',
    cols: 5,
    rows: 4,
    start: { x: 0, y: 3 },
    goal: { x: 4, y: 0 },
    rocks: [
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
      { x: 0, y: 1 }
    ],
    maxSteps: 9
  },
  {
    id: 'outer-map-2',
    index: 2,
    name: '礁石群',
    cols: 5,
    rows: 4,
    start: { x: 0, y: 0 },
    goal: { x: 4, y: 3 },
    rocks: [
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 2 },
      { x: 1, y: 3 }
    ],
    maxSteps: 9
  },
  {
    id: 'outer-map-3',
    index: 3,
    name: '迷雾港',
    cols: 6,
    rows: 4,
    start: { x: 0, y: 1 },
    goal: { x: 5, y: 2 },
    rocks: [
      { x: 1, y: 1 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
      { x: 4, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 2 }
    ],
    maxSteps: 11
  }
]

export type DirCmd = 'U' | 'D' | 'L' | 'R'

export const DIR_DELTA: Record<DirCmd, GridPos> = {
  U: { x: 0, y: -1 },
  D: { x: 0, y: 1 },
  L: { x: -1, y: 0 },
  R: { x: 1, y: 0 }
}

/** 避开礁石时从起点到终点的最少步数，不可达返回 -1 */
export function shortestSeaSteps(map: SeaMap): number {
  const key = (p: GridPos) => p.y * map.cols + p.x
  const blocked = new Set(map.rocks.map(key))
  if (blocked.has(key(map.start)) || blocked.has(key(map.goal))) return -1
  const dist = new Map<number, number>()
  dist.set(key(map.start), 0)
  const queue: GridPos[] = [map.start]
  while (queue.length) {
    const cur = queue.shift()!
    const d = dist.get(key(cur))!
    if (cur.x === map.goal.x && cur.y === map.goal.y) return d
    const deltas: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]
    for (const [dx, dy] of deltas) {
      const nx = cur.x + dx
      const ny = cur.y + dy
      if (nx < 0 || nx >= map.cols || ny < 0 || ny >= map.rows) continue
      const k = ny * map.cols + nx
      if (blocked.has(k) || dist.has(k)) continue
      dist.set(k, d + 1)
      queue.push({ x: nx, y: ny })
    }
  }
  return -1
}
