export const MATCH_COLS = 6
export const MATCH_ROWS = 5
export const MATCH_KINDS = 4
export const MATCH_GOAL = 60

export const MATCH_TILES = ['🍎', '🥕', '🐚', '⭐']

export type Board = number[]

function index(col: number, row: number): number {
  return row * MATCH_COLS + col
}

export function findMatches(board: Board): number[] {
  const hit = new Set<number>()
  for (let row = 0; row < MATCH_ROWS; row++) {
    let run = 1
    for (let col = 1; col <= MATCH_COLS; col++) {
      const same = col < MATCH_COLS && board[index(col, row)] === board[index(col - 1, row)] && board[index(col, row)] >= 0
      if (same) run += 1
      else {
        if (run >= 3) {
          for (let k = 0; k < run; k++) hit.add(index(col - 1 - k, row))
        }
        run = 1
      }
    }
  }
  for (let col = 0; col < MATCH_COLS; col++) {
    let run = 1
    for (let row = 1; row <= MATCH_ROWS; row++) {
      const same = row < MATCH_ROWS && board[index(col, row)] === board[index(col, row - 1)] && board[index(col, row)] >= 0
      if (same) run += 1
      else {
        if (run >= 3) {
          for (let k = 0; k < run; k++) hit.add(index(col, row - 1 - k))
        }
        run = 1
      }
    }
  }
  return [...hit]
}

function drop(board: Board, rng: () => number): Board {
  const next = board.slice()
  for (let col = 0; col < MATCH_COLS; col++) {
    const kept: number[] = []
    for (let row = MATCH_ROWS - 1; row >= 0; row--) {
      const value = next[index(col, row)]
      if (value >= 0) kept.push(value)
    }
    for (let row = MATCH_ROWS - 1; row >= 0; row--) {
      const value = kept.shift()
      next[index(col, row)] = value === undefined ? Math.floor(rng() * MATCH_KINDS) : value
    }
  }
  return next
}

export function resolveBoard(board: Board, rng: () => number): { board: Board; cleared: number } {
  let current = board.slice()
  let cleared = 0
  for (let guard = 0; guard < 16; guard++) {
    const matches = findMatches(current)
    if (!matches.length) break
    cleared += matches.length
    for (const cell of matches) current[cell] = -1
    current = drop(current, rng)
  }
  return { board: current, cleared }
}

export function dealBoard(rng: () => number): Board {
  const board: Board = []
  for (let i = 0; i < MATCH_COLS * MATCH_ROWS; i++) board.push(Math.floor(rng() * MATCH_KINDS))
  return resolveBoard(board, rng).board
}

/** 是否至少有一对相邻交换能消掉。没有的话孩子会卡住。 */
export function hasValidMove(board: Board): boolean {
  for (let a = 0; a < board.length; a++) {
    const ac = a % MATCH_COLS
    const ar = Math.floor(a / MATCH_COLS)
    for (const [dc, dr] of [
      [1, 0],
      [0, 1]
    ] as const) {
      const bc = ac + dc
      const br = ar + dr
      if (bc >= MATCH_COLS || br >= MATCH_ROWS) continue
      const b = index(bc, br)
      const swapped = board.slice()
      const hold = swapped[a]
      swapped[a] = swapped[b]
      swapped[b] = hold
      if (findMatches(swapped).length) return true
    }
  }
  return false
}

/** 发一局保证能消；消完后若无解也用它重新洗牌。 */
export function ensurePlayableBoard(rng: () => number, attempts = 48): Board {
  for (let i = 0; i < attempts; i++) {
    const board = dealBoard(rng)
    if (hasValidMove(board)) return board
  }
  // 极端情况下放一个可消开局：一行三个同色，旁边一个可交换上去
  const fallback: Board = []
  for (let i = 0; i < MATCH_COLS * MATCH_ROWS; i++) fallback.push(i % MATCH_KINDS)
  fallback[0] = 0
  fallback[1] = 0
  fallback[MATCH_COLS] = 0
  fallback[2] = 1
  return resolveBoard(fallback, rng).board
}

function adjacent(a: number, b: number): boolean {
  const ac = a % MATCH_COLS
  const ar = Math.floor(a / MATCH_COLS)
  const bc = b % MATCH_COLS
  const br = Math.floor(b / MATCH_COLS)
  return Math.abs(ac - bc) + Math.abs(ar - br) === 1
}

/** 只能交换相邻的两格，而且换完要能消掉。 */
export function trySwap(board: Board, a: number, b: number, rng: () => number): { board: Board; cleared: number } | null {
  if (!adjacent(a, b)) return null
  const swapped = board.slice()
  const hold = swapped[a]
  swapped[a] = swapped[b]
  swapped[b] = hold
  if (!findMatches(swapped).length) return null
  return resolveBoard(swapped, rng)
}
