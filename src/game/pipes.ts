export type Dir = 'N' | 'E' | 'S' | 'W'
export type PipeType = 'straight' | 'elbow'

export interface PipeCell {
  type: PipeType
  rot: number
}

export interface PipePuzzle {
  cols: number
  rows: number
  inRow: number
  outRow: number
  initial: PipeCell[]
  solution: PipeCell[]
  path: number[]
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DIR_ORDER: Dir[] = ['N', 'E', 'S', 'W']
const OPPOSITE: Record<Dir, Dir> = { N: 'S', S: 'N', E: 'W', W: 'E' }
const DELTA: Record<Dir, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }

/** 顺时针旋转后的开口方向 */
export function pipeOpenings(cell: PipeCell): Dir[] {
  const base: Dir[] = cell.type === 'straight' ? ['W', 'E'] : ['W', 'N']
  return base.map((d) => DIR_ORDER[(DIR_ORDER.indexOf(d) + ((cell.rot % 4) + 4)) % 4])
}

function cellForOpenings(d1: Dir, d2: Dir): PipeCell {
  for (const type of ['straight', 'elbow'] as PipeType[]) {
    for (let rot = 0; rot < 4; rot++) {
      const openings = pipeOpenings({ type, rot })
      if (openings.includes(d1) && openings.includes(d2)) return { type, rot }
    }
  }
  throw new Error('no cell for openings ' + d1 + d2)
}

export function rotateCell(cells: PipeCell[], index: number): PipeCell[] {
  return cells.map((c, i) => (i === index ? { ...c, rot: (c.rot + 1) % 4 } : c))
}

export interface PipeEvaluation {
  connected: Set<number>
  solved: boolean
}

export function evaluatePipes(
  cells: PipeCell[],
  cols: number,
  rows: number,
  inRow: number,
  outRow: number
): PipeEvaluation {
  const connected = new Set<number>()
  const startIdx = inRow * cols
  const startOpenings = pipeOpenings(cells[startIdx])
  if (!startOpenings.includes('W')) return { connected, solved: false }
  const queue: Array<{ idx: number; from: Dir }> = [{ idx: startIdx, from: 'W' }]
  connected.add(startIdx)
  let solved = false
  while (queue.length) {
    const { idx, from } = queue.shift()!
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const openings = pipeOpenings(cells[idx])
    for (const d of openings) {
      if (d === from) continue
      if (col === cols - 1 && row === outRow && d === 'E') solved = true
      const [dx, dy] = DELTA[d]
      const nc = col + dx
      const nr = row + dy
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue
      const nIdx = nr * cols + nc
      if (connected.has(nIdx)) continue
      if (!pipeOpenings(cells[nIdx]).includes(OPPOSITE[d])) continue
      connected.add(nIdx)
      queue.push({ idx: nIdx, from: OPPOSITE[d] })
    }
  }
  return { connected, solved }
}

function findPath(
  cols: number,
  rows: number,
  inRow: number,
  outRow: number,
  rng: () => number
): number[] | null {
  const target = outRow * cols + (cols - 1)
  const visited = new Set<number>()
  const path: number[] = []
  let attempts = 0

  const shuffleDirs = (): Dir[] => {
    // 用 Fisher-Yates 洗牌保证同一 seed 在不同 JS 引擎下结果一致
    const arr: Dir[] = ['E', 'N', 'S']
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }

  function dfs(col: number, row: number): boolean {
    if (attempts++ > 4000) return false
    const idx = row * cols + col
    if (visited.has(idx)) return false
    visited.add(idx)
    path.push(idx)
    if (idx === target && path.length >= cols + 2) return true
    const ordered = shuffleDirs()
    for (const d of ordered) {
      const [dx, dy] = DELTA[d]
      const nc = col + dx
      const nr = row + dy
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue
      if (visited.has(nr * cols + nc)) continue
      if (dfs(nc, nr)) return true
    }
    path.pop()
    visited.delete(idx)
    return false
  }

  return dfs(0, inRow) ? path : null
}

export function generatePuzzle(opts: {
  cols: number
  rows: number
  inRow: number
  outRow: number
  seed?: number
}): PipePuzzle {
  const { cols, rows, inRow, outRow } = opts
  const rng = mulberry32((opts.seed ?? Math.floor(Math.random() * 1e9)) + 1)
  let path: number[] | null = null
  for (let attempt = 0; attempt < 30 && !path; attempt++) {
    path = findPath(cols, rows, inRow, outRow, rng)
  }
  if (!path) throw new Error('unable to generate pipe path')

  const solution: PipeCell[] = new Array(cols * rows)
  // 非路径格子先填随机管道
  for (let i = 0; i < cols * rows; i++) {
    if (!path.includes(i)) {
      solution[i] = { type: rng() < 0.5 ? 'straight' : 'elbow', rot: Math.floor(rng() * 4) }
    }
  }
  for (let i = 0; i < path.length; i++) {
    const idx = path[i]
    const col = idx % cols
    const row = Math.floor(idx / cols)
    let prevDir: Dir
    let nextDir: Dir
    if (i === 0) {
      prevDir = 'W'
    } else {
      const p = path[i - 1]
      const pc = p % cols
      const pr = Math.floor(p / cols)
      prevDir = pc < col ? 'W' : pc > col ? 'E' : pr < row ? 'N' : 'S'
    }
    if (i === path.length - 1) {
      nextDir = 'E'
    } else {
      const n = path[i + 1]
      const nc = n % cols
      const nr = Math.floor(n / cols)
      nextDir = nc > col ? 'E' : nc < col ? 'W' : nr > row ? 'S' : 'N'
    }
    solution[idx] = cellForOpenings(prevDir, nextDir)
  }

  // 初始状态：路径上的格子随机旋转打乱，但至少有 3 个格子不是正确朝向
  let initial: PipeCell[]
  let guard = 0
  do {
    let wrong = 0
    initial = solution.map((c, i) => {
      if (path!.includes(i)) {
        const delta = rng() < 0.2 ? 0 : 1 + Math.floor(rng() * 3)
        if (delta !== 0) wrong++
        return { type: c.type, rot: (c.rot + delta) % 4 }
      }
      return { ...c, rot: Math.floor(rng() * 4) }
    })
    if (wrong >= 3) break
  } while (guard++ < 20)

  return { cols, rows, inRow, outRow, initial, solution, path }
}
