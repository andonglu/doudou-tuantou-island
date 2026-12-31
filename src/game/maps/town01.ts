/**
 * town_01「暖暖小镇」——V2.0 §17 阶段 3 的垂直切片地图数据。
 *
 * 布局（tile 坐标，tx 向东南、ty 向西南）：
 * - 一条南北主路 tx=11..12 贯穿全镇，东西支路 ty=12..13
 * - 主路西侧：住宅（北）、面包店（中）；东侧：学校（北）、超市（南）
 * - 南侧 ty>=19 过渡为沙滩与海面，木栈桥伸入水中
 * - 出生点在镇中心广场，四周 20 步内就有可点的学习物品（§13.2）
 *
 * 只描述数据，不含绘制。碰撞 footprint 与视觉尺寸分离（§9.3）。
 */
import type { Terrain } from '../../art/iso/terrain'
import type { BuildingDef, InteractiveDef, MapDef, NpcDef, PropDef } from './types'

const COLS = 24
const ROWS = 24

const idx = (tx: number, ty: number) => ty * COLS + tx
const inRange = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS

/** 主路 / 支路 / 广场。 */
function isRoad(tx: number, ty: number): boolean {
  if (tx === 11 || tx === 12) return ty >= 1 && ty <= 20
  if (ty === 12 || ty === 13) return tx >= 3 && tx <= 20
  // 镇中心广场
  return tx >= 9 && tx <= 14 && ty >= 10 && ty <= 15
}

/** 建筑门前的一小段引道。 */
const DOOR_PATHS: Array<[number, number]> = [
  [8, 7],
  [9, 7],
  [10, 7],
  [14, 6],
  [15, 6],
  [8, 15],
  [9, 15],
  [10, 15],
  [14, 16],
  [15, 16]
]

function terrainAt(tx: number, ty: number): Terrain {
  if (ty >= 22) return 'water'
  if (ty === 21) return tx >= 10 && tx <= 13 ? 'road' : 'water'
  if (ty === 20) return 'sand'
  if (ty === 19) return tx >= 6 && tx <= 17 ? 'sand' : 'grass'
  if (isRoad(tx, ty)) return 'road'
  if (DOOR_PATHS.some(([a, b]) => a === tx && b === ty)) return 'road'
  // 学校前的小石坪
  if (tx >= 14 && tx <= 18 && ty >= 7 && ty <= 8) return 'stone'
  return 'grass'
}

const ground: Terrain[] = []
for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) ground.push(terrainAt(tx, ty))

const buildings: BuildingDef[] = [
  { id: 'b_home', assetId: 'home', name: '小屋', tx: 4, ty: 3, w: 4, h: 4, entryRadius: 46 },
  { id: 'b_school', assetId: 'school', name: '学校', tx: 15, ty: 2, w: 5, h: 4, entryRadius: 50 },
  { id: 'b_bakery', assetId: 'bakery', name: '面包店', tx: 4, ty: 15, w: 4, h: 3, entryRadius: 44 },
  { id: 'b_market', assetId: 'market', name: '超市', tx: 16, ty: 14, w: 4, h: 4, entryRadius: 46 }
]

const props: PropDef[] = [
  // 树木：全部避开主路与门口。松树暂无独立贴图，与阔叶树共用 tree（§13.4 数据可先于资产）
  { id: 'p_t1', assetId: 'appletree', tx: 2, ty: 9, scale: 1.05, solid: true },
  { id: 'p_t2', assetId: 'tree', tx: 20, ty: 4, scale: 1.1, solid: true },
  { id: 'p_t3', assetId: 'tree', tx: 21, ty: 9, scale: 0.95, solid: true },
  { id: 'p_t4', assetId: 'tree', tx: 3, ty: 20, scale: 1, solid: true },
  { id: 'p_t5', assetId: 'appletree', tx: 7, ty: 10, scale: 0.9, solid: true },
  { id: 'p_t6', assetId: 'tree', tx: 19, ty: 19, scale: 1.05, solid: true },
  { id: 'p_t7', assetId: 'tree', tx: 1, ty: 3, scale: 1, solid: true },
  { id: 'p_t8', assetId: 'tree', tx: 22, ty: 2, scale: 0.9, solid: true },
  { id: 'p_t9', assetId: 'tree', tx: 9, ty: 18, scale: 0.95, solid: true },
  { id: 'p_t10', assetId: 'palm', tx: 6, ty: 20, scale: 1, solid: true },
  { id: 'p_t11', assetId: 'palm', tx: 17, ty: 20, scale: 0.92, solid: true },
  // 灌木与花丛
  { id: 'p_b1', assetId: 'bush', tx: 8, ty: 4, ox: 0.2, scale: 1 },
  { id: 'p_b2', assetId: 'bush', tx: 8, ty: 8, ox: -0.2, scale: 0.9 },
  { id: 'p_b3', assetId: 'bush', tx: 14, ty: 9, scale: 1 },
  { id: 'p_b4', assetId: 'bush', tx: 15, ty: 17, ox: 0.15, scale: 0.95 },
  { id: 'p_b5', assetId: 'bush', tx: 3, ty: 13, scale: 1.05 },
  { id: 'p_f1', assetId: 'flowers', tx: 9, ty: 3, ox: 0.1, oy: 0.2 },
  { id: 'p_f2', assetId: 'flowers', tx: 14, ty: 4, ox: -0.1, oy: 0.15 },
  { id: 'p_f3', assetId: 'flowers', tx: 8, ty: 17, ox: 0.2 },
  { id: 'p_f4', assetId: 'flowers', tx: 15, ty: 10, ox: -0.2, oy: 0.2 },
  { id: 'p_f5', assetId: 'flowers', tx: 5, ty: 9, oy: 0.2 },
  { id: 'p_f6', assetId: 'flowers', tx: 18, ty: 11, oy: -0.15 },
  // 草簇 / 石头
  { id: 'p_g1', assetId: 'grass', tx: 6, ty: 11, ox: 0.2, oy: 0.1 },
  { id: 'p_g2', assetId: 'grass', tx: 17, ty: 9, ox: -0.2 },
  { id: 'p_g3', assetId: 'grass', tx: 10, ty: 19, ox: 0.15 },
  { id: 'p_g4', assetId: 'grass', tx: 20, ty: 15, ox: -0.1, oy: 0.2 },
  { id: 'p_r1', assetId: 'rock', tx: 2, ty: 16, scale: 1, solid: true },
  { id: 'p_r2', assetId: 'rock', tx: 21, ty: 12, scale: 0.8, solid: true },
  { id: 'p_r3', assetId: 'pebble', tx: 8, ty: 21, scale: 0.9 },
  // 道路家具
  { id: 'p_l1', assetId: 'lamp', tx: 10, ty: 6 },
  { id: 'p_l2', assetId: 'lamp', tx: 13, ty: 9 },
  { id: 'p_l3', assetId: 'lamp', tx: 10, ty: 16 },
  { id: 'p_l4', assetId: 'lamp', tx: 13, ty: 19 },
  { id: 'p_bench', assetId: 'bench', tx: 9, ty: 11, ox: 0.1, solid: true },
  { id: 'p_mail', assetId: 'mailbox', tx: 8, ty: 6, ox: 0.25 },
  { id: 'p_sign', assetId: 'sign', tx: 13, ty: 14, ox: -0.15 },
  { id: 'p_c1', assetId: 'crate', tx: 15, ty: 15, ox: 0.1, solid: true },
  { id: 'p_c2', assetId: 'crate', tx: 8, ty: 16, ox: -0.1, scale: 0.85, solid: true },
  // 栅栏：住宅花园西侧 + 东侧，东侧留 ty=7 的门缺口接门前引道（§6.1 入口连通路）
  { id: 'p_fence1', assetId: 'fence', tx: 3, ty: 3, to: { tx: 3, ty: 7 }, solid: true },
  { id: 'p_fence2', assetId: 'fence', tx: 3, ty: 8, to: { tx: 7, ty: 8 }, solid: true },
  { id: 'p_fence3', assetId: 'fence', tx: 8, ty: 3, to: { tx: 8, ty: 6 }, solid: true },
  // 海滩
  { id: 'p_par', assetId: 'parasol', tx: 15, ty: 20, ox: 0.1 },
  { id: 'p_sc', assetId: 'sandcastle', tx: 9, ty: 20, ox: -0.1 },
  { id: 'p_sh1', assetId: 'shell', tx: 13, ty: 20, ox: 0.2, oy: 0.1 },
  { id: 'p_sh2', assetId: 'shell', tx: 18, ty: 19, ox: -0.2, scale: 0.8 },
  { id: 'p_st1', assetId: 'starfish', tx: 7, ty: 19, ox: 0.25, oy: 0.2 },
  { id: 'p_st2', assetId: 'starfish', tx: 19, ty: 20, scale: 0.75 },
  // 栈桥：从沙滩伸入水面（§6.1 通路）
  { id: 'p_pier', assetId: 'pier', tx: 11, ty: 20, to: { tx: 11, ty: 23 } }
]

const interactive: InteractiveDef[] = [
  { id: 'i_apple', assetId: 'apple', tx: 7, ty: 11, ox: 0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['apple'] },
  { id: 'i_bread', assetId: 'bread', tx: 9, ty: 16, ox: 0.2, oy: 0.35, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['bread'] },
  { id: 'i_milk', assetId: 'milk', tx: 17, ty: 18, ox: 0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['milk'] },
  { id: 'i_book', assetId: 'book', tx: 14, ty: 7, ox: -0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['book'] },
  { id: 'i_pencil', assetId: 'pencil', tx: 16, ty: 8, ox: 0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['pencil'] },
  { id: 'i_cup', assetId: 'cup', tx: 9, ty: 8, ox: 0.15, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['cup'] },
  { id: 'i_chair', assetId: 'chair', tx: 7, ty: 12, scale: 1.2, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['chair'] }
]

const npcs: NpcDef[] = [
  { id: 'npc_doudou', name: '豆豆', assetId: 'doudou', tx: 8, ty: 12, dialogueId: 'd_town_hello' },
  { id: 'npc_tuantuan', name: '团团', assetId: 'tuantuan', tx: 14, ty: 18, dialogueId: 'd_beach_hello' }
]

/** 可行走：水不可走；建筑 footprint 不可走；solid 道具占格不可走。 */
const walkable: boolean[] = new Array(COLS * ROWS).fill(true)
for (let ty = 0; ty < ROWS; ty++) {
  for (let tx = 0; tx < COLS; tx++) {
    if (ground[idx(tx, ty)] === 'water') walkable[idx(tx, ty)] = false
  }
}
for (const b of buildings) {
  for (let ty = b.ty; ty < b.ty + b.h; ty++) {
    for (let tx = b.tx; tx < b.tx + b.w; tx++) {
      if (inRange(tx, ty)) walkable[idx(tx, ty)] = false
    }
  }
}
for (const p of props) {
  if (!p.solid) continue
  if (p.to) {
    const steps = Math.max(Math.abs(p.to.tx - p.tx), Math.abs(p.to.ty - p.ty))
    for (let i = 0; i <= steps; i++) {
      const tx = Math.round(p.tx + ((p.to.tx - p.tx) * i) / steps)
      const ty = Math.round(p.ty + ((p.to.ty - p.ty) * i) / steps)
      if (inRange(tx, ty)) walkable[idx(tx, ty)] = false
    }
  } else if (inRange(p.tx, p.ty)) {
    walkable[idx(p.tx, p.ty)] = false
  }
}

export const TOWN_01: MapDef = {
  mapId: 'town_01',
  name: '暖暖小镇',
  biome: 'town',
  cols: COLS,
  rows: ROWS,
  tileWidth: 64,
  tileHeight: 32,
  ground,
  walkable,
  buildings,
  props,
  interactive,
  npcs,
  spawn: { tx: 11, ty: 13 },
  playerAssetId: 'doudou',
  // 地标指向「门口集合点」而不是建筑内部——任务引导要把玩家带到能站的位置（§6.1 入口连通路）
  landmarks: [
    { id: 'b_home', name: '小屋', tx: 8, ty: 7 },
    { id: 'b_school', name: '学校', tx: 15, ty: 6 },
    { id: 'b_bakery', name: '面包店', tx: 10, ty: 15 },
    { id: 'b_market', name: '超市', tx: 14, ty: 16 },
    { id: 'beach', name: '贝壳沙滩', tx: 12, ty: 20 }
  ]
}

/** 供测试与工具使用。 */
export const townTile = idx
export const townInRange = inRange