/** 原来的小岛画在这块区域里，四周是海，海上还有几座可以坐船去的小岛。 */
export const ISLAND_W = 1280
export const ISLAND_H = 720
export const ISLAND_OX = 460
export const ISLAND_OY = 260

export const CORE_W = 2280
export const CORE_H = 1360
/** 主岛四周的海面留白。放大后的四座小岛放在这圈海里，所以留白比原来（180、220）大很多。 */
export const SEA_PAD_X = 2350
export const SEA_PAD_Y = 1330
const PAD_DX = SEA_PAD_X - 180
const PAD_DY = SEA_PAD_Y - 220

export const WORLD_W = CORE_W + SEA_PAD_X * 2
export const WORLD_H = CORE_H + SEA_PAD_Y * 2
export const VIEW_W = 1280
export const VIEW_H = 720

export const MAIN_WALK = {
  minX: 90 + SEA_PAD_X,
  maxX: CORE_W - 90 + SEA_PAD_X,
  minY: 190 + SEA_PAD_Y,
  maxY: CORE_H - 90 + SEA_PAD_Y
}

export type PlaceId = 'main' | 'hanzi' | 'pinyin' | 'english' | 'shell'

export interface Pt {
  x: number
  y: number
}

export interface IsleDef {
  id: Exclude<PlaceId, 'main'>
  name: string
  cx: number
  cy: number
  landR: number
  grassR: number
  walkR: number
}

/**
 * 四座小岛放大到接近主岛（陆地约 2200 × 1260）。
 * 小岛是椭圆：宽 2 × landR，高 2 × landR × 0.62。landR 920 时约 1840 × 1140。
 */
export const ISLES: IsleDef[] = [
  { id: 'hanzi', name: '识字岛', cx: 5980, cy: 1960, landR: 920, grassR: 590, walkR: 680 },
  { id: 'pinyin', name: '拼音岛', cx: 3490, cy: 690, landR: 920, grassR: 580, walkR: 670 },
  { id: 'english', name: '英语岛', cx: 1000, cy: 1960, landR: 920, grassR: 575, walkR: 665 },
  { id: 'shell', name: '贝壳湾', cx: 3490, cy: 3330, landR: 920, grassR: 570, walkR: 665 }
]

export function isleById(id: Exclude<PlaceId, 'main'>): IsleDef {
  return ISLES.find((isle) => isle.id === id) ?? ISLES[0]
}

export function coreToWorld(x: number, y: number): Pt {
  return { x: x + SEA_PAD_X, y: y + SEA_PAD_Y }
}

export function islandToWorld(x: number, y: number): Pt {
  return coreToWorld(x + ISLAND_OX, y + ISLAND_OY)
}

export function walkBounds(place: PlaceId) {
  if (place === 'main') return MAIN_WALK
  const isle = isleById(place)
  return {
    minX: isle.cx - isle.walkR,
    maxX: isle.cx + isle.walkR,
    minY: isle.cy - isle.walkR * 0.72,
    maxY: isle.cy + isle.walkR * 0.7
  }
}

/** 船离岸的水面点。主岛从南边沙滩外的海面出发，不穿过草地。 */
export function shorePoint(place: PlaceId): Pt {
  const main = { x: 1120 + PAD_DX, y: 1585 + PAD_DY }
  if (place === 'main') return main
  const isle = isleById(place)
  const dx = main.x - isle.cx
  const dy = main.y - isle.cy
  const len = Math.hypot(dx, dy) || 1
  return {
    x: isle.cx + (dx / len) * (isle.landR + 36),
    y: isle.cy + (dy / len) * (isle.landR * 0.62 + 24)
  }
}

/** 下船后站的地方，在小岛草地边上。 */
export function landingPoint(place: PlaceId): Pt {
  if (place === 'main') return { x: 1000 + PAD_DX, y: 1472 + PAD_DY }
  const isle = isleById(place)
  const shore = shorePoint(place)
  return {
    x: isle.cx + (shore.x - isle.cx) * 0.42,
    y: isle.cy + (shore.y - isle.cy) * 0.42
  }
}
