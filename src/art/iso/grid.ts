/**
 * 等距菱形网格（Diamond Isometric Grid）——V2.0 §3。
 *
 * 全项目唯一的投影常量与换算入口，禁止在其它模块复制硬编码 32 / 16。
 * 逻辑瓦片 64×32（宽高比 2:1），贴图像素尺寸可与逻辑尺寸不同（§3.4）。
 *
 * 坐标分层（§3.2）：
 * - Tile Coordinate：地图格子，地图数据与编辑器使用
 * - World Coordinate：连续世界坐标，角色移动与排序使用
 * - Screen Coordinate：画布像素，由相机换算，禁止持久化
 */

/** 逻辑瓦片宽（world units）。 */
export const TILE_W = 64
/** 逻辑瓦片高（world units），宽高比固定 2:1。 */
export const TILE_H = 32
/** 半宽 / 半高，投影公式使用。 */
export const HALF_W = TILE_W / 2
export const HALF_H = TILE_H / 2

/** 一个瓦片格坐标。 */
export interface Tile {
  tx: number
  ty: number
}

/** 连续世界坐标。 */
export interface WorldPt {
  x: number
  y: number
}

/** 瓦片格 → 世界坐标（瓦片中心的地面接触点）。 */
export function tileToWorld(tx: number, ty: number): WorldPt {
  return { x: (tx - ty) * HALF_W, y: (tx + ty) * HALF_H }
}

/**
 * 世界坐标 → 瓦片格（点落在哪一格菱形内）。
 *
 * 注意：tileToWorld 给的是**菱形中心**，不是格子左上角，
 * 所以逆变换必须先平移半格再取整，否则中心点会被算到相邻格去。
 * 与 tileToWorld 严格互逆（见 grid.test.ts 的往返测试）。
 */
export function worldToTile(x: number, y: number): Tile {
  const a = x / HALF_W
  const b = y / HALF_H
  return {
    tx: Math.round((a + b) / 2),
    ty: Math.round((b - a) / 2)
  }
}

/** 以 (tx,ty) 为左上角、占 w×h 格的 footprint，返回其地面中心的世界坐标。 */
export function footprintCenter(tx: number, ty: number, w: number, h: number): WorldPt {
  return tileToWorld(tx + (w - 1) / 2, ty + (h - 1) / 2)
}

/**
 * footprint 的四个地面角点（世界坐标），顺序：北 → 东 → 南 → 西。
 * 建筑底座、地块边界都用它，保证与网格严格对齐。
 */
export function footprintCorners(tx: number, ty: number, w: number, h: number): WorldPt[] {
  const n = tileToWorld(tx, ty)
  const e = tileToWorld(tx + w - 1, ty)
  const s = tileToWorld(tx + w - 1, ty + h - 1)
  const wst = tileToWorld(tx, ty + h - 1)
  return [
    { x: n.x, y: n.y - HALF_H },
    { x: e.x + HALF_W, y: e.y },
    { x: s.x, y: s.y + HALF_H },
    { x: wst.x - HALF_W, y: wst.y }
  ]
}

/** 单个瓦片菱形的四点（相对瓦片中心）：上、右、下、左。 */
export function diamondPoints(cx: number, cy: number): WorldPt[] {
  return [
    { x: cx, y: cy - HALF_H },
    { x: cx + HALF_W, y: cy },
    { x: cx, y: cy + HALF_H },
    { x: cx - HALF_W, y: cy }
  ]
}

/**
 * 遮挡排序深度（§9.1）：按脚底 / 地面接触点的世界 Y。
 * depthOffset 用于同一 Y 上强制前后关系（如前景遮挡层）。
 */
export function getDepth(worldY: number, depthOffset = 0): number {
  return worldY + depthOffset
}

/** 地图在等距投影下的世界包围盒，用于相机边界与画布尺寸。 */
export function mapBounds(cols: number, rows: number): { minX: number; minY: number; maxX: number; maxY: number } {
  const pts = [tileToWorld(0, 0), tileToWorld(cols - 1, 0), tileToWorld(cols - 1, rows - 1), tileToWorld(0, rows - 1)]
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  return {
    minX: Math.min(...xs) - HALF_W,
    minY: Math.min(...ys) - HALF_H,
    maxX: Math.max(...xs) + HALF_W,
    maxY: Math.max(...ys) + HALF_H
  }
}