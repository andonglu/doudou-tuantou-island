/**
 * 贴图加载与地面纹理烘焙——V2.0 §0.1 原则 3、§5.3、§14.4。
 *
 * 路线：**AI 手绘资产 + 程序拼装**。这里只做三件事：
 * 1) 预加载全部贴图（一次，失败不阻塞其它资产）
 * 2) 把「俯视无缝纹理」按地形分组烘焙成**整层地面画布**
 * 3) 提供纯函数（采样点、线性道具路径），便于 node 环境单测
 *
 * §5.3 无缝的数学保证：
 * 地面贴图是**俯视无缝**纹理，程序按等距投影仿射映射。
 * 同一种地形整片共享一套纹理坐标（一次变换 + 并集裁剪），内部不存在接缝，
 * 因此只要纹理本身左右/上下无缝，拼出来就一定无缝——不靠美术手动对边。
 * 逐格贴瓦片的做法会因裁剪外扩破坏这个前提，见 bakeGroundLayer 的注释。
 */
import {
  ALL_SPRITE_SRCS,
  GROUNDS,
  PROPS,
  RUN_ASSETS,
  type GroundAssetId,
  type PropAssetId,
  type RunAxis,
  type Sprite
} from './atlas'
import { HALF_H, HALF_W, tileToWorld, type Tile, type WorldPt } from './grid'

/** 已解码的贴图集合。key = Sprite.src。 */
export type SpriteStore = Map<string, HTMLImageElement>

/** 地面层缓存。key = mapId，value = 该图的整层地面画布。 */
export type GroundStore = Map<string, HTMLCanvasElement>

/**
 * 预加载贴图。单张失败只警告并跳过（渲染层会退回占位色块），
 * 不让一张图挂掉整张地图（§14.4 渐进可见）。
 */
export async function loadSprites(srcs: readonly string[] = ALL_SPRITE_SRCS): Promise<SpriteStore> {
  const store: SpriteStore = new Map()
  await Promise.all(
    srcs.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.decoding = 'async'
          img.onload = () => {
            store.set(src, img)
            resolve()
          }
          img.onerror = () => {
            console.warn(`[iso] 贴图加载失败：${src}`)
            resolve()
          }
          img.src = src
        })
    )
  )
  return store
}

/**
 * 地面菱形内一点 → 俯视纹理上的采样坐标（**纯函数**）。
 *
 * 推导：世界偏移 (dx,dy) 反解瓦片小数坐标
 *   a = dx/(2*HALF_W) + dy/(2*HALF_H)   （tx 方向）
 *   b = dy/(2*HALF_H) - dx/(2*HALF_W)   （ty 方向）
 * 再乘纹理边长并平移半张，使**格心落在纹理中心 (S/2,S/2)**、
 * 菱形四条边正好落在 u=0 / u=S / v=0 / v=S 上。
 * 相邻格共享同一条边 → 采样点相差整数个纹理边长 → 无缝。
 *
 * 注意原点约定：本函数与 bakeGroundTile 的仿射矩阵必须同一套原点，
 * 否则纯函数算出的采样点与实际成像位置会错开半张纹理（曾踩过）。
 *
 * variant 用整数格平移采样窗口，制造「同类地形轻微变化」而不换贴图（§5.2）。
 */
export function groundSample(
  dx: number,
  dy: number,
  texSize: number,
  variant = 0
): { u: number; v: number } {
  const a = dx / (2 * HALF_W) + dy / (2 * HALF_H)
  const b = dy / (2 * HALF_H) - dx / (2 * HALF_W)
  const half = texSize / 2
  const off = variant * (texSize / 4)
  return { u: a * texSize + half + off, v: b * texSize + half + off }
}

/**
 * 烘焙**整张地图的地面层**（一次成像，而不是逐格贴瓦片）。
 *
 * 为什么不能逐格贴：
 * 逐格烘焙时必须把菱形裁剪外扩一点点来盖住 canvas 抗锯齿白缝，
 * 但外扩区域采样到纹理 [0,S] 之外，与邻格在同一物理位置的内容**不再相同**——
 * 无缝的数学前提被破坏，每格边界都留下一条错位痕，576 格累积成一张明显的网格。
 * （实测踩过：草地变成绿棋盘。）
 *
 * 正确做法：**同一种地形只用一次仿射变换 + 一个并集裁剪**，
 * 整片区域共享同一套纹理坐标，内部不存在任何接缝，天然无缝（§5.3）。
 * 不同地形之间是精确的菱形边界，再交给 terrainEdge 画过渡（§5.5）。
 *
 * 纹理坐标（与 groundSample 同一套原点）：
 *   u = S*(x/(2*HALF_W) + y/(2*HALF_H)) + S/2
 *   v = S*(y/(2*HALF_H) - x/(2*HALF_W)) + S/2
 * 逆变换 dx=(u-v)*HALF_W/S, dy=(u+v)*HALF_H/S。
 * 一张纹理方块恰好投影成一个逻辑瓦片菱形，故按 (ix,iy) 平铺即可覆盖全图。
 */
export function bakeGroundLayer(
  map: { cols: number; rows: number; ground: readonly string[] },
  sprites: SpriteStore,
  size: { width: number; height: number; offsetX: number; offsetY: number },
  fallback: Record<string, string>
): HTMLCanvasElement {
  const { width, height, offsetX, offsetY } = size
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const g = c.getContext('2d')!
  const { cols, rows, ground } = map

  // 按地形分组，每组一个并集裁剪路径
  const groups = new Map<string, Array<{ tx: number; ty: number }>>()
  for (let ty = 0; ty < rows; ty++) {
    for (let tx = 0; tx < cols; tx++) {
      const kind = ground[ty * cols + tx]
      const list = groups.get(kind)
      if (list) list.push({ tx, ty })
      else groups.set(kind, [{ tx, ty }])
    }
  }

  for (const [kind, cells] of groups) {
    g.save()
    g.translate(offsetX, offsetY)
    // 并集裁剪：把该地形的所有菱形加进同一条路径
    g.beginPath()
    for (const { tx, ty } of cells) {
      const p = tileToWorld(tx, ty)
      g.moveTo(p.x, p.y - HALF_H)
      g.lineTo(p.x + HALF_W, p.y)
      g.lineTo(p.x, p.y + HALF_H)
      g.lineTo(p.x - HALF_W, p.y)
      g.closePath()
    }
    g.clip()

    const sprite = GROUNDS[kind as GroundAssetId]
    const img = sprite ? sprites.get(sprite.src) : undefined
    if (!img) {
      // 贴图缺失：整组退回兜底纯色，地图不开天窗（§14.4）
      g.fillStyle = fallback[kind] ?? '#CFE3B8'
      g.fillRect(-offsetX, -offsetY, width, height)
      g.restore()
      continue
    }

    const S = sprite.w
    // 用 repeat pattern 而不是循环 drawImage：一次填充覆盖整个裁剪区，
    // 且 pattern 在变换后的坐标系里无限平铺，边缘不会露底。
    const pat = g.createPattern(img, 'repeat')
    if (!pat) {
      g.fillStyle = fallback[kind] ?? '#CFE3B8'
      g.fillRect(-offsetX, -offsetY, width, height)
      g.restore()
      continue
    }
    g.transform(HALF_W / S, HALF_H / S, -HALF_W / S, HALF_H / S, 0, 0)
    g.translate(-S / 2, -S / 2)
    g.fillStyle = pat
    // 在纹理坐标系里填满裁剪区的外接范围（逆变换后的轴对齐包围盒）
    const span = (cols + rows) * S + S * 4
    g.fillRect(-span, -span, span * 2, span * 2)
    g.restore()
  }
  return c
}

/** 贴图是否就绪。 */
export function hasSprite(sprites: SpriteStore, s: Sprite): boolean {
  return sprites.has(s.src)
}

/** 规范化后的一段线性道具：贴图已选定、端点已按朝向摆正、节数已算好。 */
export interface RunPath {
  sprite: Sprite
  from: Tile
  to: Tile
  count: number
  axis: RunAxis
}

/**
 * 规范化线性道具的路径（**纯函数**）。
 *
 * 做三件事：
 * 1) 定主轴：哪根轴位移大就沿哪根铺（斜线路径退化为较长的轴，不硬拉长条）。
 * 2) 选贴图：栅栏两轴各有一张（原图 / 水平镜像），见 RUN_ASSETS.axisSprites。
 * 3) 摆正端点：贴图只朝一个方向延伸时（descend），把端点按该轴降序排，
 *    这样地图数据里 from/to 谁先谁后都行，不会铺出反向歪桩。
 *
 * 节数用**瓦片距离**而不是像素距离：间距以「格」登记，
 * 改网格常量或换贴图尺寸都不必重算。
 * 首节落在 from、末节落在 to，中间等分，故 n = round(tiles/runW) + 1，至少 1 节。
 */
export function runPath(assetId: PropAssetId, from: Tile, to: Tile): RunPath {
  const run = RUN_ASSETS[assetId]
  const dx = Math.abs(to.tx - from.tx)
  const dy = Math.abs(to.ty - from.ty)
  const axis: RunAxis = dx > dy ? 'tx' : 'ty'
  const sprite = run?.axisSprites?.[axis] ?? PROPS[assetId]

  let a: Tile = { tx: from.tx, ty: from.ty }
  let b: Tile = { tx: to.tx, ty: to.ty }
  if (run?.descend && a[axis] < b[axis]) {
    const t = a
    a = b
    b = t
  }
  const tiles = Math.max(dx, dy)
  const count = run ? Math.max(1, Math.round(tiles / run.runW) + 1) : Math.max(1, Math.round(tiles) + 1)
  return { sprite, from: a, to: b, count, axis }
}

/** 线性道具沿路径要铺几节（纯函数，runPath 的便捷入口）。 */
export function runCount(assetId: PropAssetId, from: Tile, to: Tile): number {
  return runPath(assetId, from, to).count
}

/**
 * 线性道具第 i 节的地面接触点（**纯函数**）。
 *
 * 贴图锚点在「第一根桩 / 近端角」而不是整节中心，所以首节直接落在 from 格心，
 * 之后每节沿路径推进 tiles/(count-1) 格，末节正好落在 to 格心。
 * 这样栅栏两端与相邻格严格对齐（§3.3 坐标可追踪）。
 */
export function runPoint(from: Tile, to: Tile, i: number, count: number): WorldPt {
  const t = count <= 1 ? 0 : i / (count - 1)
  return tileToWorld(from.tx + (to.tx - from.tx) * t, from.ty + (to.ty - from.ty) * t)
}