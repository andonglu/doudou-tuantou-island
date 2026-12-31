/**
 * 地图数据——V2.0 §13.1 / §13.4：美术与数据分离。
 *
 * 这里只描述「有什么、在哪、占多大、能走到哪、能点什么」，
 * 不含任何绘制代码，也不含任何颜色/墙高/屋顶等美术参数——
 * 那些全部由 assetId 指向的手绘贴图决定。
 * 碰撞 / 交互 / 视觉三者分开（§9.3）。
 */
import type { BuildingAssetId, CharacterAssetId, ItemAssetId, PropAssetId } from '../../art/iso/atlas'
import type { Terrain } from '../../art/iso/terrain'

export interface BuildingDef {
  id: string
  assetId: BuildingAssetId
  name: string
  tx: number
  ty: number
  /** footprint 宽（瓦片数），同时决定贴图缩放（§6.3） */
  w: number
  /** footprint 高（瓦片数） */
  h: number
  /** 门口交互半径（world units） */
  entryRadius: number
}

export interface PropDef {
  id: string
  assetId: PropAssetId
  tx: number
  ty: number
  /** 格内偏移（-0.5~0.5），让装饰脱离死板网格但坐标可追踪（§3.3） */
  ox?: number
  oy?: number
  scale?: number
  /** 线性道具（栅栏/栈桥）的第二端（瓦片坐标），沿路径重复贴图 */
  to?: { tx: number; ty: number }
  /** 是否阻挡行走 */
  solid?: boolean
}

export interface InteractiveDef {
  id: string
  assetId: ItemAssetId
  tx: number
  ty: number
  ox?: number
  oy?: number
  scale?: number
  interactionRadius: number
  interactionType: 'learn-word' | 'dialogue' | 'inspect' | 'collect'
  vocabularyIds: string[]
}

export interface NpcDef {
  id: string
  name: string
  assetId: CharacterAssetId
  tx: number
  ty: number
  scale?: number
  dialogueId: string
}

export interface MapDef {
  mapId: string
  name: string
  biome: 'town' | 'beach' | 'forest'
  cols: number
  rows: number
  tileWidth: number
  tileHeight: number
  /** 地形行优先数组，长度 cols*rows */
  ground: Terrain[]
  /** 可行走掩码 */
  walkable: boolean[]
  buildings: BuildingDef[]
  props: PropDef[]
  interactive: InteractiveDef[]
  npcs: NpcDef[]
  spawn: { tx: number; ty: number }
  /** 玩家角色贴图 */
  playerAssetId: CharacterAssetId
  /** 地标说明，供任务引导 */
  landmarks: Array<{ id: string; name: string; tx: number; ty: number }>
}