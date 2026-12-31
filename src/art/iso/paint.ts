/**
 * 精致手绘卡通渲染原语——V2.0 §1.2 / §1.3 / §7.2。
 *
 * 与 V1.0「软黏土」的区别：
 * - V1.0 禁描边、靠径向渐变塑体积；V2.0 要「清楚的手绘轮廓」，
 *   因此这里用**统一粗细**的暖棕墨线（不是黑描边），配少量色块分层而非大渐变。
 * - 光源固定左上（§12.2 GLOBAL ART DIRECTION），阴影暖棕、柔和、偏右下。
 * - 纹理是「适量笔触」，用可复现种子，密度全场景一致，不做噪点颗粒。
 *
 * 所有资产共用这一套原语，保证轮廓 / 光照 / 纹理密度 / 阴影一致（§7.2）。
 */
import { shade, tint } from '../pigment'
import { mulberry32 } from '../clay'
import { HALF_H, HALF_W, type WorldPt } from './grid'

export type Ctx = CanvasRenderingContext2D
export type PathFn = (ctx: Ctx) => void

/** 全局唯一描边粗细（§1.3 禁止每张图不同粗细）。 */
export const LINE_W = 1.7
/** 暖棕墨线，不用纯黑。 */
export const INK = 'rgba(89, 70, 56, 0.5)'
/** 更淡的内部结构线。 */
export const INK_SOFT = 'rgba(89, 70, 56, 0.26)'
/** 阴影色（暖棕，非灰黑）。 */
export const SHADOW_RGB = '89, 70, 56'

/** 提亮（暖白）。 */
export const lit = (hex: string, t: number) => tint(hex, t)
/** 压暗（暖棕）。 */
export const dark = (hex: string, t: number) => shade(hex, t)

/** 画一条闭合路径（不 fill / stroke）。 */
export function trace(ctx: Ctx, path: PathFn): void {
  ctx.beginPath()
  path(ctx)
  ctx.closePath()
}

/** 多边形路径。 */
export function poly(pts: WorldPt[]): PathFn {
  return (ctx) => {
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  }
}

/**
 * 手绘填充：底色 + 统一墨线 + 可选笔触纹理。
 * tex 为笔触条数（0 = 无纹理），种子固定以保证每次加载一致（§5.3）。
 */
export function paint(
  ctx: Ctx,
  path: PathFn,
  fill: string | CanvasGradient,
  opts: { line?: number | false; tex?: number; seed?: number; bounds?: [number, number, number, number] } = {}
): void {
  const { line = LINE_W, tex = 0, seed = 1, bounds } = opts
  ctx.save()
  trace(ctx, path)
  ctx.fillStyle = fill
  ctx.fill()
  if (tex > 0 && bounds) brushTexture(ctx, path, bounds, tex, seed)
  if (line !== false) {
    trace(ctx, path)
    ctx.lineWidth = line
    ctx.strokeStyle = INK
    ctx.lineJoin = 'round'
    ctx.stroke()
  }
  ctx.restore()
}

/** 在形状内部撒少量柔和笔触，制造手绘感而非噪点。 */
function brushTexture(
  ctx: Ctx,
  path: PathFn,
  bounds: [number, number, number, number],
  count: number,
  seed: number
): void {
  const [x, y, w, h] = bounds
  const rnd = mulberry32(seed * 7919 + 13)
  ctx.save()
  trace(ctx, path)
  ctx.clip()
  ctx.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const px = x + rnd() * w
    const py = y + rnd() * h
    const len = Math.min(w, h) * (0.08 + rnd() * 0.14)
    const up = rnd() > 0.45
    ctx.strokeStyle = up ? 'rgba(255, 250, 244, 0.16)' : `rgba(${SHADOW_RGB}, 0.07)`
    ctx.lineWidth = Math.max(1.2, len * 0.22)
    ctx.beginPath()
    ctx.moveTo(px - len / 2, py + len * 0.16)
    ctx.quadraticCurveTo(px, py - len * 0.2, px + len / 2, py + len * 0.1)
    ctx.stroke()
  }
  ctx.restore()
}

/** 物体脚下的柔和接触阴影，向右下偏（左上光）。 */
export function contactShadow(ctx: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.2): void {
  ctx.save()
  ctx.filter = `blur(${Math.max(2.5, rx * 0.2)}px)`
  ctx.fillStyle = `rgba(${SHADOW_RGB}, ${alpha})`
  ctx.beginPath()
  ctx.ellipse(x + rx * 0.14, y + ry * 0.24, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.filter = 'none'
  ctx.restore()
}

/** 地面菱形（一格瓦片或一块 footprint 的顶面）。 */
export function diamond(cx: number, cy: number, sx = 1, sy = 1): PathFn {
  const w = HALF_W * sx
  const h = HALF_H * sy
  return poly([
    { x: cx, y: cy - h },
    { x: cx + w, y: cy },
    { x: cx, y: cy + h },
    { x: cx - w, y: cy }
  ])
}

/**
 * 等距立方体：顶面菱形 + 两个可见侧面。
 * 左上光 → 顶面最亮、左（西南）面中间调、右（东南）面最暗（§6.1 屋顶墙体明暗区分）。
 *
 * @param cx,cy 底座地面中心
 * @param sx,sy 顶面菱形半宽 / 半高
 * @param h     高度（向上抬升的像素）
 */
export function isoBox(
  ctx: Ctx,
  cx: number,
  cy: number,
  sx: number,
  sy: number,
  h: number,
  color: string,
  opts: { top?: string; left?: string; right?: string; line?: number | false; tex?: number; seed?: number } = {}
): void {
  const top = opts.top ?? lit(color, 0.22)
  const left = opts.left ?? dark(color, 0.06)
  const right = opts.right ?? dark(color, 0.2)
  const L: WorldPt = { x: cx - sx, y: cy }
  const S: WorldPt = { x: cx, y: cy + sy }
  const E: WorldPt = { x: cx + sx, y: cy }
  // 左（西南）面
  paint(
    ctx,
    poly([L, S, { x: S.x, y: S.y - h }, { x: L.x, y: L.y - h }]),
    left,
    { line: opts.line, tex: opts.tex ?? 0, seed: (opts.seed ?? 1) + 1, bounds: [L.x, S.y - h, sx, sy + h] }
  )
  // 右（东南）面
  paint(
    ctx,
    poly([S, E, { x: E.x, y: E.y - h }, { x: S.x, y: S.y - h }]),
    right,
    { line: opts.line, tex: opts.tex ?? 0, seed: (opts.seed ?? 1) + 2, bounds: [S.x, S.y - h, sx, sy + h] }
  )
  // 顶面
  paint(ctx, diamond(cx, cy - h, sx / HALF_W, sy / HALF_H), top, {
    line: opts.line,
    tex: opts.tex ?? 0,
    seed: opts.seed ?? 1,
    bounds: [cx - sx, cy - h - sy, sx * 2, sy * 2]
  })
}

/**
 * 有机圆形体块（树冠、灌木、石头）：不用径向渐变塑球，
 * 而是「底色 + 左上受光色块 + 右下暗部色块 + 统一墨线」，符合手绘分层。
 */
export function blob(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  opts: { seed?: number; lobes?: number; line?: number | false; tex?: number } = {}
): void {
  const seed = opts.seed ?? 1
  const lobes = opts.lobes ?? 7
  const rnd = mulberry32(seed * 104729 + 7)
  const pts: WorldPt[] = []
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 - Math.PI / 2
    const k = 0.86 + rnd() * 0.2
    pts.push({ x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k })
  }
  const path: PathFn = (c) => {
    // 用二次曲线穿过相邻点中点，得到圆润但有起伏的手绘轮廓
    const mid = (a: WorldPt, b: WorldPt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
    const m0 = mid(pts[pts.length - 1], pts[0])
    c.moveTo(m0.x, m0.y)
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i]
      const nxt = pts[(i + 1) % pts.length]
      const m = mid(cur, nxt)
      c.quadraticCurveTo(cur.x, cur.y, m.x, m.y)
    }
  }
  const bounds: [number, number, number, number] = [cx - rx, cy - ry, rx * 2, ry * 2]
  paint(ctx, path, color, { line: false, tex: opts.tex ?? 5, seed, bounds })
  // 左上受光块
  ctx.save()
  trace(ctx, path)
  ctx.clip()
  ctx.fillStyle = lit(color, 0.3)
  ctx.beginPath()
  ctx.ellipse(cx - rx * 0.3, cy - ry * 0.36, rx * 0.62, ry * 0.56, -0.3, 0, Math.PI * 2)
  ctx.fill()
  // 右下暗部
  ctx.fillStyle = dark(color, 0.16)
  ctx.beginPath()
  ctx.ellipse(cx + rx * 0.36, cy + ry * 0.44, rx * 0.78, ry * 0.6, -0.25, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  if (opts.line !== false) {
    trace(ctx, path)
    ctx.lineWidth = opts.line ?? LINE_W
    ctx.strokeStyle = INK
    ctx.lineJoin = 'round'
    ctx.stroke()
  }
}

/** 细结构线（窗棂、木纹、瓦楞），比外轮廓淡。 */
export function detailLine(ctx: Ctx, pts: WorldPt[], width = LINE_W * 0.72, color = INK_SOFT): void {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.stroke()
  ctx.restore()
}

/**
 * 程序绘制的文字（§0.1 原则 4：文字不烘焙进图）。
 * plate=true 时垫一层奶白圆角底牌，保证文字压在树 / 屋顶 / 草地上仍可读（§1.4 L2 高对比）。
 */
export function label(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  size: number,
  color = '#594638',
  weight = 800,
  plate = false
): void {
  ctx.save()
  ctx.font = `${weight} ${size}px "Nunito", "Noto Sans SC", system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (plate) {
    const w = ctx.measureText(text).width + size * 0.72
    const h = size * 1.42
    const x0 = x - w / 2
    const y0 = y - h / 2
    const r = h / 2
    ctx.beginPath()
    ctx.moveTo(x0 + r, y0)
    ctx.lineTo(x0 + w - r, y0)
    ctx.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r)
    ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h)
    ctx.lineTo(x0 + r, y0 + h)
    ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + r)
    ctx.quadraticCurveTo(x0, y0, x0 + r, y0)
    ctx.closePath()
    ctx.fillStyle = 'rgba(255, 250, 238, 0.94)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(89, 70, 56, 0.28)'
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
  ctx.restore()
}