/**
 * 网格寻路（BFS）——V2.0 §9.3「碰撞与视觉分开」。
 *
 * 等距视角下直线移动会穿建筑、穿栅栏，视觉上很违和；
 * 点击地面时在 walkable 掩码上找一条四连通最短路径，按格走。
 * 纯函数，不依赖 canvas，可在 node 环境单测。
 */

export interface GridPos {
  tx: number
  ty: number
}

/** 起点 → 终点的四连通最短路径（含起点与终点）。不可达或起点即终点时返回 []。 */
export function findPath(
  walkable: readonly boolean[],
  cols: number,
  rows: number,
  from: GridPos,
  to: GridPos
): GridPos[] {
  const inside = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < cols && ty < rows
  if (!inside(from.tx, from.ty) || !inside(to.tx, to.ty)) return []
  const start = from.ty * cols + from.tx
  const goal = to.ty * cols + to.tx
  if (start === goal) return []
  // 终点不可走时退而求其次：走到离终点最近的可走格（点水面 → 走到岸边）
  if (!walkable[goal]) {
    let best: GridPos | null = null
    let bestD = Infinity
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        if (!walkable[ty * cols + tx]) continue
        const d = Math.abs(tx - to.tx) + Math.abs(ty - to.ty)
        if (d < bestD) {
          bestD = d
          best = { tx, ty }
        }
      }
    }
    if (!best || (best.tx === from.tx && best.ty === from.ty)) return []
    return findPath(walkable, cols, rows, from, best)
  }

  const prev = new Int32Array(cols * rows).fill(-1)
  const seen = new Uint8Array(cols * rows)
  const queue: number[] = [start]
  seen[start] = 1
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ]
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]
    if (cur === goal) break
    const cx = cur % cols
    const cy = (cur - cx) / cols
    for (const [dx, dy] of dirs) {
      const nx = cx + dx
      const ny = cy + dy
      if (!inside(nx, ny)) continue
      const ni = ny * cols + nx
      if (seen[ni] || !walkable[ni]) continue
      seen[ni] = 1
      prev[ni] = cur
      queue.push(ni)
    }
  }
  if (!seen[goal]) return []

  const path: GridPos[] = []
  let cur = goal
  while (cur !== start) {
    path.push({ tx: cur % cols, ty: Math.floor(cur / cols) })
    cur = prev[cur]
  }
  path.push({ tx: from.tx, ty: from.ty })
  path.reverse()
  // 去掉起点：调用方从当前所在格向路径[0]前进
  return path.slice(1)
}

/**
 * 键盘移动前的碰撞检查：目标世界坐标所在格可走才允许通过。
 * 允许「贴边」——脚底锚点所在格判定，不额外膨胀碰撞体。
 */
export function canStandAt(walkable: readonly boolean[], cols: number, rows: number, tx: number, ty: number): boolean {
  if (tx < 0 || ty < 0 || tx >= cols || ty >= rows) return false
  return !!walkable[ty * cols + tx]
}
