import { SEA_PAD_X, SEA_PAD_Y, shorePoint, type PlaceId, type Pt } from './world'

const DX = SEA_PAD_X - 180
const DY = SEA_PAD_Y - 220
const at = (x: number, y: number): Pt => ({ x: x + DX, y: y + DY })

/** 航线绕开主岛和放大后的小岛，船走在海面上。坐标按原来的海面边距写，再加上现在多出来的留白。 */
const LANES: Record<Exclude<PlaceId, 'main'> | 'south', Pt[]> = {
  hanzi: [at(1950, 1585), at(2656, 1585), at(2656, 1007)],
  pinyin: [at(1950, 1585), at(-15, 1585), at(-15, 227), at(1225, 227)],
  english: [at(330, 1585), at(-15, 1585), at(-15, 1032)],
  shell: [shorePoint('main')],
  south: []
}

function laneFor(place: PlaceId): Pt[] {
  if (place === 'main') return LANES.south
  return LANES[place]
}

export function voyagePath(from: PlaceId, to: PlaceId): Pt[] {
  const start = shorePoint(from)
  const end = shorePoint(to)
  if (from === to) return [start, end]
  // 每座小岛的航线都从主岛南边出发；从小岛出发先倒着走回主岛南边，再沿目标航线过去。
  const back = from === 'main' ? [] : [...laneFor(from)].reverse()
  const onward = to === 'main' ? [] : laneFor(to)
  const via: Pt[] = []
  for (const point of [...back, ...onward]) {
    const last = via[via.length - 1]
    if (!last || last.x !== point.x || last.y !== point.y) via.push(point)
  }
  return [start, ...via, end]
}

export function pathLength(path: Pt[]): number {
  let total = 0
  for (let i = 1; i < path.length; i++) total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y)
  return total
}

/** t 从 0 到 1，沿折线匀速。 */
export function voyageAlong(path: Pt[], t: number): Pt {
  const total = pathLength(path)
  let dist = Math.max(0, Math.min(1, t)) * total
  for (let i = 1; i < path.length; i++) {
    const step = Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y)
    if (dist <= step || i === path.length - 1) {
      const k = step === 0 ? 0 : Math.min(1, dist / step)
      return {
        x: path[i - 1].x + (path[i].x - path[i - 1].x) * k,
        y: path[i - 1].y + (path[i].y - path[i - 1].y) * k
      }
    }
    dist -= step
  }
  return path[path.length - 1]
}

export function easeVoyage(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}
