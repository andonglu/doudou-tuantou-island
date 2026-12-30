import { ISLAND_OX, ISLAND_OY, SEA_PAD_X, SEA_PAD_Y, isleById, type PlaceId } from './world'

type Poly = Array<[number, number]>

function quad(p0: [number, number], c: [number, number], p1: [number, number], steps = 10): Poly {
  const pts: Poly = []
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    pts.push([
      u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]
    ])
  }
  return pts
}

function chain(start: [number, number], curves: Array<[[number, number], [number, number]]>): Poly {
  const pts: Poly = [start]
  let prev = start
  for (const [c, next] of curves) {
    pts.push(...quad(prev, c, next))
    prev = next
  }
  return pts
}

/** 主岛沙滩外沿，坐标是没加海面边距的核心地图。 */
const SAND_CORE = chain([70, 460], [
  [[40, 220], [520, 110]],
  [[1100, 30], [1680, 90]],
  [[2140, 70], [2230, 380]],
  [[2280, 760], [2140, 1040]],
  [[2200, 1280], [1680, 1310]],
  [[980, 1350], [480, 1280]],
  [[80, 1220], [50, 900]],
  [[20, 680], [70, 460]]
])

const GRASS_CORE = chain([130, 470], [
  [[110, 250], [560, 160]],
  [[1120, 90], [1660, 150]],
  [[2060, 130], [2160, 400]],
  [[2200, 740], [2080, 1000]],
  [[2100, 1220], [1640, 1240]],
  [[980, 1280], [520, 1210]],
  [[160, 1160], [140, 880]],
  [[100, 680], [130, 470]]
])

/** 码头前的海湾，在旧岛画面坐标里。 */
const BAY_LOCAL = chain([396, 730], [
  [[430, 666], [610, 646]],
  [[700, 638], [824, 730]],
  [[610, 760], [396, 730]]
])

function inside(poly: Poly, x: number, y: number): boolean {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    const cross = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi
    if (cross) hit = !hit
  }
  return hit
}

export type Ground = 'sand' | 'grass' | 'sea' | 'wood'

function isleGround(x: number, y: number): Ground | null {
  for (const isle of ['hanzi', 'pinyin', 'english', 'shell'] as const) {
    const def = isleById(isle)
    const dx = (x - def.cx) / def.landR
    const dy = (y - def.cy) / (def.landR * 0.64)
    const d = dx * dx + dy * dy
    if (d <= 1) {
      const gx = (x - def.cx) / def.grassR
      const gy = (y - def.cy) / (def.grassR * 0.64)
      return gx * gx + gy * gy <= 1 ? 'grass' : 'sand'
    }
  }
  return null
}

/** 团团踩在沙滩上时才留下爪印。 */
export function groundAt(x: number, y: number): Ground {
  const isle = isleGround(x, y)
  if (isle) return isle
  const coreX = x - SEA_PAD_X
  const coreY = y - SEA_PAD_Y
  const bayX = coreX - ISLAND_OX
  const bayY = coreY - ISLAND_OY
  if (inside(BAY_LOCAL, bayX, bayY)) return 'sea'
  if (bayX > 575 && bayX < 710 && bayY > 575 && bayY < 710) return 'wood'
  if (inside(GRASS_CORE, coreX, coreY)) return 'grass'
  if (inside(SAND_CORE, coreX, coreY)) return 'sand'
  return 'sea'
}

export function isSand(x: number, y: number): boolean {
  return groundAt(x, y) === 'sand'
}

export function placeOf(x: number, y: number): PlaceId | null {
  for (const id of ['hanzi', 'pinyin', 'english', 'shell'] as const) {
    if (isleGround(x, y)) {
      const def = isleById(id)
      const dx = (x - def.cx) / def.landR
      const dy = (y - def.cy) / (def.landR * 0.64)
      if (dx * dx + dy * dy <= 1) return id
    }
  }
  return null
}
