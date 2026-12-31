/**
 * 地形类型与交界过渡——V2.0 §5。
 *
 * 路线变更后（AI 手绘资产 + 程序拼装），**地面本体不再程序绘制**：
 * 由 sprites.ts 把无缝手绘纹理裁成菱形瓦片（§5.3 数学保证无缝）。
 * 这里只保留两类程序层职责：
 * 1) 地形枚举与判定（地图数据 / 单测使用）
 * 2) 交界过渡带与水面厚度（§5.5，属于「拼接逻辑」而不是「美术资产」）
 *
 * 变体判定仍用可复现种子，保证每次加载完全一致（§5.3）。
 */
import { mulberry32 } from '../clay'
import { HALF_H, HALF_W, diamondPoints, type Tile } from './grid'
import { diamond, trace, type Ctx } from './paint'
import { BEACH, TOWN } from './tokens'

export type Terrain = 'grass' | 'dirt' | 'sand' | 'water' | 'road' | 'stone'

/**
 * 兜底基色：贴图未加载完时用它铺满菱形，避免地图开天窗（§14.4 渐进可见）。
 * 与手绘纹理的平均色接近，加载完成时不会闪一下明显不同的颜色。
 */
export const TERRAIN_FALLBACK: Record<Terrain, string> = {
  grass: TOWN.grass,
  dirt: TOWN.dirt,
  sand: BEACH.sand,
  water: TOWN.water,
  road: TOWN.road,
  stone: TOWN.stone
}

/**
 * 地形过渡（§5.5）：**只在与相邻不同地形的公共边上**画柔和过渡带。
 * 四种边：N(右上)、E(右下)、S(左下)、W(左上)。
 *
 * 亮带只覆盖靠边的窄条（不是整个三角），避免交界处出现大块白色三角。
 *
 * 重要：同类地形之间**一律不描边**。曾经在同类边上也画 0.09 的淡描边，
 * 576 格累积起来变成一张明显的绿色网格，把无缝手绘纹理毁成棋盘（违反 §5.4
 * 「地面细节不抢眼」）。调用方只在 neighbors 为真时进来，这里也不再加同类描边。
 */
export function terrainEdge(
  ctx: Ctx,
  cx: number,
  cy: number,
  kind: Terrain,
  neighbors: { n: boolean; e: boolean; s: boolean; w: boolean }
): void {
  const pts = diamondPoints(cx, cy) // 上、右、下、左
  const edges: Array<[boolean, number, number]> = [
    [neighbors.n, 0, 1],
    [neighbors.e, 1, 2],
    [neighbors.s, 2, 3],
    [neighbors.w, 3, 0]
  ]
  const water = kind === 'water'
  // 同类地面之间只做很淡的柔化；水陆交界才用明显的白色浪线
  const soft = water ? 'rgba(255,255,255,0.42)' : 'rgba(255, 250, 240, 0.13)'
  const band = water ? 0.42 : 0.26
  for (const [on, a, b] of edges) {
    if (!on) continue
    const p = pts[a]
    const q = pts[b]
    // 边中点向格心方向取 band 比例，得到窄条的内边
    const mx = (p.x + q.x) / 2
    const my = (p.y + q.y) / 2
    const ix = mx + (cx - mx) * band
    const iy = my + (cy - my) * band
    const ip = { x: p.x + (cx - p.x) * band * 0.55, y: p.y + (cy - p.y) * band * 0.55 }
    const iq = { x: q.x + (cx - q.x) * band * 0.55, y: q.y + (cy - q.y) * band * 0.55 }
    ctx.save()
    trace(ctx, diamond(cx, cy))
    ctx.clip()
    const grd = ctx.createLinearGradient(mx, my, ix, iy)
    grd.addColorStop(0, soft)
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(q.x, q.y)
    ctx.lineTo(iq.x, iq.y)
    ctx.lineTo(ip.x, ip.y)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
    // 岸线细描边，只在交界处出现（水陆用白浪线，其它地面几乎不描）
    ctx.save()
    ctx.strokeStyle = water ? 'rgba(255,255,255,0.62)' : 'rgba(89,70,56,0.09)'
    ctx.lineWidth = water ? 1.7 : 0.9
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(q.x, q.y)
    ctx.stroke()
    ctx.restore()
  }
}

/** 水面比地面低一点点的岸边阴影，让水有厚度。 */
export function waterDepth(ctx: Ctx, cx: number, cy: number): void {
  ctx.save()
  trace(ctx, diamond(cx, cy))
  ctx.clip()
  const g = ctx.createLinearGradient(cx, cy - HALF_H, cx, cy + HALF_H)
  g.addColorStop(0, 'rgba(60, 110, 150, 0.16)')
  g.addColorStop(0.5, 'rgba(60, 110, 150, 0)')
  ctx.fillStyle = g
  ctx.fillRect(cx - HALF_W, cy - HALF_H, HALF_W * 2, HALF_H * 2)
  ctx.restore()
}

/** 供地图数据使用的地形判定辅助。 */
export function sameKind(a: Terrain | undefined, b: Terrain): boolean {
  return a === b
}

/** 便于测试：瓦片索引 → 稳定变体判定。 */
export function tileVariant(t: Tile, seed = 1): boolean {
  return mulberry32((t.tx * 73856093) ^ (t.ty * 19349663) ^ (seed * 83492791))() < 0.34
}