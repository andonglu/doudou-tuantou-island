/**
 * 「豆豆与团团岛」主岛——V2.1 等距重制版地图数据。
 *
 * 布局（tile 坐标，tx 向东南、ty 向西南）：
 * - 北侧一排：家 / 树屋图书馆 / 学校 / 教室
 * - 中部：超市、喷泉广场、商店；南侧沙滩：大沙堡、露营地、码头
 * - 水域从 ty >= 29 开始；沙滩从 ty >= 25 开始
 * - 出生点 (14, 17) 在喷泉南侧，20 步内可达全部学习物品
 * - 下船点 (16, 27) 在码头东侧，坐船回来后从这里上岸
 *
 * 原版主岛 24 个热点：21 个道具热点 + 家（做饭）/ 树屋图书馆 / 超市 / 露营地（团团的家）四个建筑门口热点；
 * 其余 4 个小岛热点（识字 / 拼音 / 英语 / 贝壳湾故事）在四座小岛地图里。
 * 本文件由 .tmp-review/gen_island_main.py 从校验过的数据表生成，不要手改。
 */
import type { Terrain } from '../../art/iso/terrain'
import type { BuildingDef, InteractiveDef, MapDef, NpcDef, PropDef } from './types'

const COLS = 30
const ROWS = 30

const idx = (tx: number, ty: number) => ty * COLS + tx
const inRange = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS

function terrainAt(_tx: number, ty: number): Terrain {
  if (ty >= 29) return 'water'
  if (ty >= 25) return 'sand'
  return 'grass'
}

const buildings: BuildingDef[] = [
  { id: 'b_home', assetId: 'home', name: '豆豆的家', tx: 3, ty: 2, w: 4, h: 4, entryRadius: 46, hotspot: { label: '回家做饭', modal: 'cooking' } },
  { id: 'b_treehouse', assetId: 'treehouse', name: '树屋图书馆', tx: 9, ty: 1, w: 4, h: 4, entryRadius: 48, hotspot: { label: '树屋图书馆', modal: 'library' } },
  { id: 'b_school', assetId: 'school', name: '学校', tx: 19, ty: 1, w: 5, h: 4, entryRadius: 50 },
  { id: 'b_classroom', assetId: 'classroom', name: '教室', tx: 25, ty: 2, w: 5, h: 4, entryRadius: 48 },
  { id: 'b_market', assetId: 'market', name: '超市', tx: 21, ty: 8, w: 4, h: 4, entryRadius: 46, hotspot: { label: '超市', modal: 'shop' } },
  { id: 'b_fountain', assetId: 'fountain', name: '喷泉广场', tx: 13, ty: 12, w: 4, h: 4, entryRadius: 50 },
  { id: 'b_tent', assetId: 'tent', name: '露营地', tx: 24, ty: 19, w: 4, h: 4, entryRadius: 46, hotspot: { label: '团团的家', modal: 'pet' } },
  { id: 'b_sandcastle', assetId: 'sandcastle-big', name: '大沙堡', tx: 9, ty: 25, w: 4, h: 4, entryRadius: 50 }
]

const props: PropDef[] = [
  { id: 'h_chest', assetId: 'chest', tx: 6, ty: 7, solid: true, hotspot: { label: '金币宝箱', modal: 'chest' } },
  { id: 'h_whack', assetId: 'mushroom', tx: 12, ty: 9, solid: true, hotspot: { label: '敲蘑菇', modal: 'whack' } },
  { id: 'h_undersea', assetId: 'undersea', tx: 20, ty: 26, solid: true, hotspot: { label: '海底世界', modal: 'undersea', needLevel: 10 } },
  { id: 'h_fishing', assetId: 'fishing', tx: 8, ty: 27, hotspot: { label: '钓鱼答题', modal: 'fishing' } },
  { id: 'h_frisbee', assetId: 'frisbee', tx: 18, ty: 26, hotspot: { label: '玩飞盘', modal: 'frisbee' } },
  { id: 'h_bridge', assetId: 'bridge', tx: 2, ty: 14, solid: true, hotspot: { label: '西边的桥', realm: 'outside', needLevel: 30 } },
  { id: 'h_count', assetId: 'sign', tx: 27, ty: 7, hotspot: { label: '数一数', modal: 'count' } },
  { id: 'h_time', assetId: 'sign', tx: 18, ty: 6, hotspot: { label: '认时间', modal: 'time' } },
  { id: 'h_money', assetId: 'sign', tx: 5, ty: 19, hotspot: { label: '认人民币', modal: 'money' } },
  { id: 'h_division', assetId: 'sign', tx: 27, ty: 11, hotspot: { label: '分一分', modal: 'division' } },
  { id: 'h_story_morning', assetId: 'flowers', tx: 8, ty: 11, hotspot: { label: '豆豆的早晨', story: 'morning' } },
  { id: 'h_story_orchard', assetId: 'orchard', tx: 5, ty: 23, hotspot: { label: '果园故事', story: 'orchard' } },
  { id: 'h_story_beach', assetId: 'shell', tx: 14, ty: 28, hotspot: { label: '沙滩故事', story: 'beach' } },
  { id: 'h_story_bridge', assetId: 'flowers', tx: 4, ty: 15, hotspot: { label: '桥边故事', story: 'bridge' } },
  { id: 'h_story_nap', assetId: 'tree', tx: 17, ty: 9, solid: true, hotspot: { label: '团团午睡', story: 'nap' } },
  { id: 'h_garden', assetId: 'garden', tx: 5, ty: 20, hotspot: { label: '种菜', modal: 'garden' } },
  { id: 'h_nutrition', assetId: 'nutrition', tx: 7, ty: 19, hotspot: { label: '营养王国', modal: 'nutrition' } },
  { id: 'h_match', assetId: 'match3', tx: 24, ty: 7, hotspot: { label: '消消乐', modal: 'match' } },
  { id: 'h_flip_match', assetId: 'flipmatch', tx: 28, ty: 9, hotspot: { label: '翻牌配对', modal: 'flip-match' } },
  { id: 'h_flight_chess', assetId: 'flightchess', tx: 20, ty: 22, hotspot: { label: '飞行棋', modal: 'flight-chess' } },
  { id: 'h_boat', assetId: 'boat-dock', tx: 15, ty: 27, hotspot: { label: '坐船出海', modal: 'boat' } },
  { id: 'd_tree1', assetId: 'tree', tx: 1, ty: 8, scale: 1.05, solid: true },
  { id: 'd_tree2', assetId: 'tree', tx: 7, ty: 4, solid: true },
  { id: 'd_tree3', assetId: 'appletree', tx: 2, ty: 22, solid: true },
  { id: 'd_tree4', assetId: 'appletree', tx: 3, ty: 24, scale: 0.95, solid: true },
  { id: 'd_tree5', assetId: 'palm', tx: 6, ty: 27, solid: true },
  { id: 'd_tree6', assetId: 'palm', tx: 22, ty: 27, scale: 0.92, solid: true },
  { id: 'd_tree7', assetId: 'palm', tx: 27, ty: 24, solid: true },
  { id: 'd_bush1', assetId: 'bush', tx: 2, ty: 6, ox: 0.2 },
  { id: 'd_bush2', assetId: 'bush', tx: 8, ty: 8, ox: -0.15 },
  { id: 'd_bush3', assetId: 'bush', tx: 16, ty: 5, ox: 0.15 },
  { id: 'd_bush4', assetId: 'bush', tx: 15, ty: 11 },
  { id: 'd_bush5', assetId: 'bush', tx: 22, ty: 12, scale: 0.9 },
  { id: 'd_flower1', assetId: 'flowers', tx: 10, ty: 13, ox: 0.2, oy: 0.15 },
  { id: 'd_flower2', assetId: 'flowers', tx: 16, ty: 17, ox: -0.2 },
  { id: 'd_grass1', assetId: 'grass', tx: 14, ty: 8, ox: 0.15, oy: 0.1 },
  { id: 'd_grass2', assetId: 'grass', tx: 17, ty: 16 },
  { id: 'd_rock1', assetId: 'rock', tx: 1, ty: 12, solid: true },
  { id: 'd_rock2', assetId: 'rock', tx: 28, ty: 15, scale: 0.85, solid: true },
  { id: 'd_bench1', assetId: 'bench', tx: 12, ty: 14, solid: true },
  { id: 'd_bench2', assetId: 'bench', tx: 17, ty: 13, solid: true },
  { id: 'd_lamp1', assetId: 'lamp', tx: 13, ty: 10 },
  { id: 'd_lamp2', assetId: 'lamp', tx: 18, ty: 10 },
  { id: 'd_campfire', assetId: 'campfire', tx: 28, ty: 22 },
  { id: 'd_cat', assetId: 'cat', tx: 12, ty: 11 },
  { id: 'd_shell1', assetId: 'shell', tx: 16, ty: 26, ox: 0.2, oy: 0.1 },
  { id: 'd_star1', assetId: 'starfish', tx: 14, ty: 26, ox: 0.25, oy: 0.2 }
]

const interactive: InteractiveDef[] = [
  { id: 'i_apple', assetId: 'apple', tx: 10, ty: 9, ox: 0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['apple'] },
  { id: 'i_bread', assetId: 'bread', tx: 14, ty: 11, ox: 0.2, oy: 0.35, scale: 1.13, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['bread'] },
  { id: 'i_milk', assetId: 'milk', tx: 18, ty: 14, ox: 0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['milk'] },
  { id: 'i_book', assetId: 'book', tx: 12, ty: 5, ox: -0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['book'] },
  { id: 'i_pencil', assetId: 'pencil', tx: 21, ty: 5, ox: 0.1, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['pencil'] },
  { id: 'i_cup', assetId: 'cup', tx: 6, ty: 14, ox: 0.15, scale: 1.25, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['cup'] },
  { id: 'i_chair', assetId: 'chair', tx: 19, ty: 15, scale: 1.2, interactionRadius: 40, interactionType: 'learn-word', vocabularyIds: ['chair'] }
]

const npcs: NpcDef[] = [
  { id: 'npc_doudou', name: '豆豆', assetId: 'doudou', tx: 12, ty: 16, dialogueId: 'd_town_hello' },
  { id: 'npc_tuantuan', name: '团团', assetId: 'tuantuan', tx: 13, ty: 27, dialogueId: 'd_beach_hello' }
]

const landmarks: MapDef['landmarks'] = [
  { id: 'b_home', name: '豆豆的家', tx: 5, ty: 7 },
  { id: 'b_treehouse', name: '树屋图书馆', tx: 12, ty: 6 },
  { id: 'b_school', name: '学校', tx: 21, ty: 6 },
  { id: 'b_classroom', name: '教室', tx: 27, ty: 6 },
  { id: 'b_market', name: '超市', tx: 23, ty: 12 },
  { id: 'b_fountain', name: '喷泉广场', tx: 15, ty: 17 },
  { id: 'b_tent', name: '露营地', tx: 26, ty: 23 },
  { id: 'b_sandcastle', name: '大沙堡', tx: 11, ty: 24 },
  { id: 'beach', name: '贝壳沙滩', tx: 13, ty: 26 }
]

const ground: Terrain[] = []
for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) ground.push(terrainAt(tx, ty))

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

export const ISLAND_MAIN: MapDef = {
  mapId: 'island_main',
  name: '豆豆与团团岛',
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
  spawn: { tx: 14, ty: 17 },
  landing: { tx: 16, ty: 27 },
  playerAssetId: 'doudou',
  landmarks
}

/** 供测试与工具使用。 */
export const islandTile = idx
export const islandInRange = inRange
