import { MATCH_COLS, MATCH_ROWS, MATCH_KINDS, ensurePlayableBoard, type Board } from './match3'

export interface ViewTile {
  id: number
  kind: number
  row: number
  col: number
}

export interface SpawnSpec {
  tile: ViewTile
  /** 初始渲染所在的行（负数，在棋盘上方），下一帧过渡到 row */
  fromRow: number
}

/** 把棋子列表映射回 match3 使用的数字棋盘（空格为 -1），便于复用 findMatches / hasValidMove。 */
export function boardValues(tiles: ViewTile[]): number[] {
  const out = new Array<number>(MATCH_COLS * MATCH_ROWS).fill(-1)
  for (const t of tiles) {
    if (t.row >= 0 && t.row < MATCH_ROWS && t.col >= 0 && t.col < MATCH_COLS) {
      out[t.row * MATCH_COLS + t.col] = t.kind
    }
  }
  return out
}

export function tilesFromBoard(board: Board, nextId: { n: number }): ViewTile[] {
  return board.map((kind, i) => ({
    id: nextId.n++,
    kind,
    row: Math.floor(i / MATCH_COLS),
    col: i % MATCH_COLS
  }))
}

export function makePlayableTiles(rng: () => number, nextId: { n: number }): ViewTile[] {
  return tilesFromBoard(ensurePlayableBoard(rng), nextId)
}

export function swapViewTiles(tiles: ViewTile[], a: number, b: number): ViewTile[] {
  return tiles.map((t) => {
    if (t.row * MATCH_COLS + t.col === a) return { ...t, row: Math.floor(b / MATCH_COLS), col: b % MATCH_COLS }
    if (t.row * MATCH_COLS + t.col === b) return { ...t, row: Math.floor(a / MATCH_COLS), col: a % MATCH_COLS }
    return t
  })
}

/**
 * 消掉 removedIds 后按列下落，并在每列顶部生成新棋子（初始行 fromRow 在棋盘上方）。
 * 返回的 survivors.row 与 spawned.tile.row 都是最终落点，组件分两次 set 即可完成平滑下落动画。
 */
export function collapseTiles(
  tiles: ViewTile[],
  removedIds: ReadonlySet<number>,
  rng: () => number,
  nextId: { n: number }
): { survivors: ViewTile[]; spawned: SpawnSpec[] } {
  const survivors: ViewTile[] = []
  const spawned: SpawnSpec[] = []

  for (let col = 0; col < MATCH_COLS; col++) {
    const colTiles = tiles
      .filter((t) => t.col === col && !removedIds.has(t.id) && t.row >= 0)
      .sort((a, b) => a.row - b.row)
    const missing = MATCH_ROWS - colTiles.length
    colTiles.forEach((t, idx) => {
      survivors.push({ ...t, row: MATCH_ROWS - colTiles.length + idx })
    })
    for (let k = 0; k < missing; k++) {
      const kind = Math.floor(rng() * MATCH_KINDS)
      spawned.push({
        tile: { id: nextId.n++, kind, row: k, col },
        fromRow: k - missing
      })
    }
  }
  return { survivors, spawned }
}
