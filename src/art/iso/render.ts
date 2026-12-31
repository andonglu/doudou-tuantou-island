/**
 * 等距地图渲染器——V2.0 §9 遮挡排序、§13.4 数据驱动。
 *
 * 路线：**AI 手绘资产 + 程序拼装**（§0.1 原则 3 / §12.1）。
 * 这里不再用几何图形「画」树和房子，只负责三件程序该管的事：
 * 1) ground：把手绘无缝纹理裁出的菱形瓦片铺满，再加交界过渡（§5.3 / §5.5）
 * 2) depth-sorted：按脚底世界 Y 排序后贴图（§9.1），建筑按 footprint 反算缩放（§6.3）
 * 3) overlay：文字与交互提示，**统一最后绘制**，不被任何贴图压住（§12.1）
 *
 * 所有美术表现都在 `atlas.ts` 登记的贴图里；本文件不含任何配色/墙高/屋顶参数。
 */
import {
  BUILDINGS,
  buildingScale,
  CHARACTERS,
  ITEMS,
  PROPS,
  RUN_ASSETS,
  spriteRect,
  type Sprite
} from './atlas'
import { footprintCorners, getDepth, HALF_H, HALF_W, mapBounds, tileToWorld, type WorldPt } from './grid'
import { label, type Ctx } from './paint'
import { runPath, runPoint, type GroundStore, type SpriteStore } from './sprites'
import { TERRAIN_FALLBACK, terrainEdge, waterDepth, type Terrain } from './terrain'
import { C } from './tokens'
import type { MapDef } from '../../game/maps/types'

interface DrawItem {
  depth: number
  draw: (ctx: Ctx) => void
}

/**
 * 渲染所需的已加载资产。
 * 由调用方 `await loadSprites()` → `bakeGroundLayer(map, sprites, mapCanvasSize(map))` 得到。
 */
export interface RenderAssets {
  sprites: SpriteStore
  /** key = mapId，value = 该图的整层地面画布 */
  grounds: GroundStore
  /**
   * 地面层内部使用的世界→画布偏移，必须与调用 ctx.translate 的量一致。
   * 渲染时减掉它，避免双重平移（地面与物件错位）。
   */
  layerOffset: { x: number; y: number }
}

/**
 * 建筑排序锚点相对 footprint 最南端的回缩量。
 * 手绘贴图的台阶/门廊比墙脚略低，深度锚点往北收一点，
 * 保证紧贴建筑正南一格的角色一定排在建筑之后（§9.1）。
 */
const PLINTH_SOUTH_PAD = 4

/**
 * 建筑的遮挡排序锚点（纯函数，便于单测）。
 * 取 footprint 最南端瓦片的地面 Y + 半格，再回缩台阶外扩量。
 */
export function buildingDepth(tx: number, ty: number, w: number, h: number): number {
  return getDepth(tileToWorld(tx + w - 1, ty + h - 1).y + HALF_H - PLINTH_SOUTH_PAD)
}

/** 瓦片格 + 格内偏移 → 世界坐标。 */
function at(tx: number, ty: number, ox = 0, oy = 0): WorldPt {
  const p = tileToWorld(tx, ty)
  return { x: p.x + (ox - oy) * HALF_W, y: p.y + (ox + oy) * HALF_H }
}

/**
 * 贴一张图，脚底锚点对齐到 (x,y)。
 * 贴图缺失时画一个淡色椭圆占位并返回 false——地图不开天窗（§14.4）。
 */
function blit(ctx: Ctx, sprites: SpriteStore, s: Sprite, x: number, y: number, scale = 1): boolean {
  const img = sprites.get(s.src)
  if (!img) {
    ctx.save()
    ctx.fillStyle = 'rgba(89, 70, 56, 0.16)'
    ctx.beginPath()
    ctx.ellipse(x, y, 12 * scale, 6 * scale, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    return false
  }
  const r = spriteRect(s, x, y, scale)
  ctx.drawImage(img, r.dx, r.dy, r.dw, r.dh)
  return true
}

/** 贴图顶端的世界 Y，用于把名称牌放在屋顶/头顶之上。 */
function spriteTop(s: Sprite, y: number, scale = 1): number {
  return y - s.h * scale * s.ay
}

export interface RenderOpts {
  /** 是否绘制名称与单词牌（程序层，不烘焙进贴图） */
  overlay?: boolean
  /** 高亮的交互物 id */
  highlight?: string
  /**
   * 玩家的实时位置（世界坐标）。缺省画在出生点。
   * 运行时每帧传入，静态预览 / 测试不传。
   */
  player?: { x: number; y: number }
  /** 是否绘制玩家（预览图关闭，避免与静态角色重复） */
  showPlayer?: boolean
}

/**
 * 渲染整张地图。世界原点搬到画布内的偏移由调用方 translate
 * （见 mapCanvasSize）。资产需已加载完成。
 */
export function renderMap(ctx: Ctx, map: MapDef, assets: RenderAssets, opts: RenderOpts = {}): void {
  const { sprites, grounds, layerOffset } = assets
  const { cols, rows, ground } = map
  const kindAt = (tx: number, ty: number): Terrain | undefined =>
    tx < 0 || ty < 0 || tx >= cols || ty >= rows ? undefined : ground[ty * cols + tx]

  // 1) 地面：整层一次成像（同种地形共享一套纹理坐标，内部零接缝），
  //    再统一画交界过渡带（§5.3 / §5.5）。
  const layer = grounds.get(map.mapId)
  if (layer) {
    // layer 内部已把世界原点搬到 (offsetX, offsetY)，
    // 当前 ctx 也被调用方平移了同样的量，所以贴回时要减掉一次，避免双重偏移。
    ctx.drawImage(layer, -layerOffset.x, -layerOffset.y)
  } else {
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const w = tileToWorld(tx, ty)
        const kind = ground[ty * cols + tx]
        ctx.save()
        ctx.fillStyle = TERRAIN_FALLBACK[kind]
        ctx.beginPath()
        ctx.moveTo(w.x, w.y - HALF_H)
        ctx.lineTo(w.x + HALF_W, w.y)
        ctx.lineTo(w.x, w.y + HALF_H)
        ctx.lineTo(w.x - HALF_W, w.y)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
    }
  }
  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const w = tileToWorld(tx, ty)
      const kind = ground[ty * cols + tx]
      if (kind === 'water') waterDepth(ctx, w.x, w.y)
      terrainEdge(ctx, w.x, w.y, kind, {
        n: kindAt(tx, ty - 1) !== undefined && kindAt(tx, ty - 1) !== kind,
        e: kindAt(tx + 1, ty) !== undefined && kindAt(tx + 1, ty) !== kind,
        s: kindAt(tx, ty + 1) !== undefined && kindAt(tx, ty + 1) !== kind,
        w: kindAt(tx - 1, ty) !== undefined && kindAt(tx - 1, ty) !== kind
      })
    }
  }

  // 2) 深度排序对象；名称牌单独收集，最后统一画在最上层
  const items: DrawItem[] = []
  const labels: Array<(ctx: Ctx) => void> = []

  // 建筑：贴图底座南顶点严格对齐 footprint 南顶点，
  // 缩放由 buildingScale 按 footprint 反算，使视觉底座与碰撞框重合（§6.3 / §9.3）。
  for (const b of map.buildings) {
    const s = BUILDINGS[b.assetId]
    const scale = buildingScale(b.assetId, b.w, b.h)
    const south = footprintCorners(b.tx, b.ty, b.w, b.h)[2]
    items.push({
      depth: buildingDepth(b.tx, b.ty, b.w, b.h),
      draw: (c) => {
        blit(c, sprites, s, south.x, south.y, scale)
      }
    })
    if (opts.overlay) {
      const ly = spriteTop(s, south.y, scale) - 12
      labels.push((c) => label(c, b.name, south.x, ly, 15, C.text, 800, true))
    }
  }

  // 道具：线性道具（栅栏/栈桥）按格数重复单节，其余贴一张（§5.5）
  for (const p of map.props) {
    const s = PROPS[p.assetId]
    const scale = p.scale ?? 1
    if (p.to && RUN_ASSETS[p.assetId]) {
      // 贴图与端点朝向由 runPath 按主轴决定，地图数据不必关心（§13.4）
      const run = runPath(p.assetId, { tx: p.tx, ty: p.ty }, p.to)
      for (let i = 0; i < run.count; i++) {
        const w = runPoint(run.from, run.to, i, run.count)
        items.push({
          depth: getDepth(w.y),
          draw: (c) => void blit(c, sprites, run.sprite, w.x, w.y, scale)
        })
      }
      continue
    }
    const w = at(p.tx, p.ty, p.ox ?? 0, p.oy ?? 0)
    items.push({ depth: getDepth(w.y), draw: (c) => void blit(c, sprites, s, w.x, w.y, scale) })
    if (opts.overlay && p.assetId === 'sign') {
      // 指示牌牌面中心相对脚底锚点偏右（锚点在第一根桩上）
      labels.push((c) => label(c, 'TOWN', w.x + 12, w.y - 44, 10, C.text, 800))
    }
  }

  // 学习物品：L1 层级，高亮圈画在贴图之下，单词牌画在最上层（§1.4 / §2.3）
  for (const it of map.interactive) {
    const s = ITEMS[it.assetId]
    const scale = it.scale ?? 1
    const w = at(it.tx, it.ty, it.ox ?? 0, it.oy ?? 0)
    items.push({
      depth: getDepth(w.y, 1),
      draw: (c) => {
        if (opts.highlight === it.id) {
          c.save()
          c.strokeStyle = C.action
          c.lineWidth = 2.4
          c.setLineDash([5, 4])
          c.beginPath()
          c.ellipse(w.x, w.y, 22, 11, 0, 0, Math.PI * 2)
          c.stroke()
          c.restore()
        }
        blit(c, sprites, s, w.x, w.y, scale)
      }
    })
    if (opts.overlay) {
      const ly = spriteTop(s, w.y, scale) - 10
      labels.push((c) => label(c, it.vocabularyIds[0], w.x, ly, 14, C.text, 800, true))
    }
  }

  // NPC 与玩家：直接用豆豆/团团的手绘等距贴图，不再用简笔占位（§8）
  for (const n of map.npcs) {
    const s = CHARACTERS[n.assetId]
    const scale = n.scale ?? 1
    const w = tileToWorld(n.tx, n.ty)
    items.push({ depth: getDepth(w.y, 2), draw: (c) => void blit(c, sprites, s, w.x, w.y, scale) })
    if (opts.overlay) {
      const ly = spriteTop(s, w.y, scale) - 10
      labels.push((c) => label(c, n.name, w.x, ly, 13, C.text, 800, true))
    }
  }

  const player = CHARACTERS[map.playerAssetId]
  const sp = opts.player ?? tileToWorld(map.spawn.tx, map.spawn.ty)
  if (opts.showPlayer !== false) {
    items.push({ depth: getDepth(sp.y, 3), draw: (c) => void blit(c, sprites, player, sp.x, sp.y) })
    if (opts.overlay) {
      const ly = spriteTop(player, sp.y) - 10
      labels.push((c) => label(c, '你', sp.x, ly, 13, C.text, 800, true))
    }
  }

  items.sort((a, b) => a.depth - b.depth)
  for (const it of items) it.draw(ctx)

  // 3) overlay 统一最上层：屋顶/树冠不会压住名称与单词（§12.1）
  for (const draw of labels) draw(ctx)
}

/** 画布尺寸与世界→画布偏移。 */
export function mapCanvasSize(map: MapDef, pad = 40): { width: number; height: number; offsetX: number; offsetY: number } {
  const b = mapBounds(map.cols, map.rows)
  return {
    width: Math.ceil(b.maxX - b.minX + pad * 2),
    height: Math.ceil(b.maxY - b.minY + pad * 2 + 120),
    offsetX: -b.minX + pad,
    offsetY: -b.minY + pad + 110
  }
}