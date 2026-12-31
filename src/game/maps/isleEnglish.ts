/**
 * 英语岛——V2.1 等距重制版小岛地图。由 .tmp-review/gen_isles.py 生成，不要手改。
 * 网格 14x14，外圈一圈为水；码头在南侧。
 */
import type { Terrain } from '../../art/iso/terrain'
import type { BuildingDef, InteractiveDef, MapDef, NpcDef, PropDef } from './types'

const COLS = 14
const ROWS = 14

const idx = (tx: number, ty: number) => ty * COLS + tx
const inRange = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS

/** 外圈是海；岛内是草地（forest）/ 沙滩（beach）/ 草地（town）。 */
function terrainAt(tx: number, ty: number): Terrain {
  if (tx === 0 || ty === 0 || tx === COLS - 1 || ty === ROWS - 1) return 'water'
  return 'grass'
}

const buildings: BuildingDef[] = []

const props: PropDef[] = [
  { id: 'h_letter', assetId: 'letterblocks', tx: 7, ty: 5, solid: true, hotspot: { label: '字母', modal: 'letter' } },
  { id: 'h_boat', assetId: 'boat-dock', tx: 7, ty: 10, hotspot: { label: '坐船出海', modal: 'boat' } },
  { id: 'd_tree1', assetId: 'tree', tx: 2, ty: 3, solid: true },
  { id: 'd_bush1', assetId: 'bush', tx: 11, ty: 4 },
  { id: 'd_bench1', assetId: 'bench', tx: 5, ty: 10, solid: true },
  { id: 'd_lamp1', assetId: 'lamp', tx: 9, ty: 10 }
]

const interactive: InteractiveDef[] = []
const npcs: NpcDef[] = []

const ground: Terrain[] = []
for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) ground.push(terrainAt(tx, ty))

const walkable: boolean[] = new Array(COLS * ROWS).fill(true)
for (let ty = 0; ty < ROWS; ty++) {
  for (let tx = 0; tx < COLS; tx++) {
    if (ground[idx(tx, ty)] === 'water') walkable[idx(tx, ty)] = false
  }
}
for (const p of props) {
  if (p.solid && inRange(p.tx, p.ty)) walkable[idx(p.tx, p.ty)] = false
}

export const ISLE_ENGLISH: MapDef = {
  mapId: 'isle_english',
  name: '英语岛',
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
  spawn: { tx: 7, ty: 8 },
  landing: { tx: 6, ty: 10 },
  playerAssetId: 'doudou',
  landmarks: []
}

export const englishTile = idx
