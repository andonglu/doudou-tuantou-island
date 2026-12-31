import { shade, tint } from './pigment'

export type Ctx = CanvasRenderingContext2D

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 物体脚下的软接触阴影。 */
export function shadow(ctx: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.22): void {
  ctx.save()
  ctx.filter = `blur(${Math.max(3, rx * 0.16)}px)`
  ctx.fillStyle = `rgba(89, 70, 56, ${alpha})`
  ctx.beginPath()
  ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.filter = 'none'
  ctx.restore()
}

/** 一颗有高光和暗部的黏土圆球。squash < 1 时上下压扁。 */
export function ball(ctx: Ctx, x: number, y: number, r: number, color: string, squash = 1): void {
  if (r <= 0.4) return
  const rx = r
  const ry = Math.max(0.6, r * squash)
  // V1.0 宽而柔的顶部漫射光：亮区覆盖左上大半面，不出现塑料珠点高光。
  const g = ctx.createRadialGradient(
    x - rx * 0.38,
    y - ry * 0.48,
    Math.max(0.4, r * 0.1),
    x + rx * 0.1,
    y + ry * 0.16,
    Math.max(1, Math.max(rx, ry) * 1.22)
  )
  g.addColorStop(0, tint(color, 0.46))
  g.addColorStop(0.34, tint(color, 0.14))
  g.addColorStop(0.62, color)
  g.addColorStop(0.85, shade(color, 0.12))
  g.addColorStop(1, shade(color, 0.26))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

/** 躺在地面上的圆饼，适合石头、水面和飞盘。V1.0：去硬描边，柔渐变 + 弱顶光。 */
export function disc(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string): void {
  const g = ctx.createRadialGradient(x - rx * 0.2, y - ry * 0.5, rx * 0.08, x, y + ry * 0.12, Math.max(rx, ry) * 1.05)
  g.addColorStop(0, tint(color, 0.3))
  g.addColorStop(0.6, color)
  g.addColorStop(1, shade(color, 0.18))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

/** 大面积地面（草地/广场/沙地）：干净的柔渐变椭圆，无描边无高光弧。 */
export function softDisc(ctx: Ctx, x: number, y: number, rx: number, ry: number, top: string, bottom: string): void {
  const g = ctx.createRadialGradient(x - rx * 0.18, y - ry * 0.55, Math.max(rx, ry) * 0.1, x, y, Math.max(rx, ry) * 1.15)
  g.addColorStop(0, top)
  g.addColorStop(1, bottom)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

/**
 * 竖直黏土圆柱。(x, y) 是顶面圆心，h 是柱身高度，rx 是半径。
 */
export function cylinder(ctx: Ctx, x: number, y: number, rx: number, h: number, color: string): void {
  const ry = Math.max(2, rx * 0.42)
  const g = ctx.createLinearGradient(x - rx, y, x + rx, y)
  g.addColorStop(0, shade(color, 0.38))
  g.addColorStop(0.32, tint(color, 0.32))
  g.addColorStop(0.58, color)
  g.addColorStop(1, shade(color, 0.46))
  ctx.fillStyle = g
  ctx.fillRect(x - rx, y, rx * 2, h)
  ctx.beginPath()
  ctx.ellipse(x, y + h, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = shade(color, 0.22)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  const top = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 0.5, x, y, rx)
  top.addColorStop(0, tint(color, 0.5))
  top.addColorStop(1, color)
  ctx.fillStyle = top
  ctx.fill()
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

/** 有厚度的圆角黏土板。V1.0：厚度边收浅、顶面亮区更宽，像软陶砖而不是硬塑料片。 */
export function slab(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, color: string, depth = 12): void {
  if (w < 2 || h < 2) return
  roundRect(ctx, x + depth * 0.4, y + depth * 0.5, w, h, r)
  ctx.fillStyle = shade(color, 0.26)
  ctx.fill()
  roundRect(ctx, x + depth * 0.12, y + depth * 0.3, w, h, r)
  ctx.fillStyle = shade(color, 0.12)
  ctx.fill()
  roundRect(ctx, x, y, w, h, r)
  const g = ctx.createLinearGradient(x, y - h * 0.2, x + w * 0.25, y + h)
  g.addColorStop(0, tint(color, 0.3))
  g.addColorStop(0.5, color)
  g.addColorStop(1, shade(color, 0.1))
  ctx.fillStyle = g
  ctx.fill()
}

function roofOutline(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.beginPath()
  ctx.moveTo(x + w * 0.06, y + h * 0.78)
  ctx.quadraticCurveTo(x + w * 0.0, y + h * 0.22, x + w * 0.5, y + h * 0.02)
  ctx.quadraticCurveTo(x + w, y + h * 0.22, x + w * 0.94, y + h * 0.78)
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 1.08, x + w * 0.06, y + h * 0.78)
  ctx.closePath()
}

/** 胖乎乎的圆屋顶。 */
export function roof(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.save()
  ctx.translate(7, 6)
  roofOutline(ctx, x, y, w, h)
  ctx.fillStyle = shade(color, 0.36)
  ctx.fill()
  ctx.restore()
  roofOutline(ctx, x, y, w, h)
  const g = ctx.createLinearGradient(x, y - h * 0.3, x + w * 0.2, y + h)
  g.addColorStop(0, tint(color, 0.36))
  g.addColorStop(0.5, color)
  g.addColorStop(1, shade(color, 0.18))
  ctx.fillStyle = g
  ctx.fill()
  ctx.save()
  roofOutline(ctx, x, y, w, h)
  ctx.clip()
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = Math.max(3, w * 0.025)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + w * 0.22, y + h * 0.58)
  ctx.quadraticCurveTo(x + w * 0.38, y + h * 0.16, x + w * 0.58, y + h * 0.26)
  ctx.stroke()
  ctx.restore()
}

/** 圆拱门。 */
export function archDoor(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  const draw = () => {
    const rad = w / 2
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    ctx.lineTo(x, y + rad)
    ctx.arc(x + rad, y + rad, rad, Math.PI, 0)
    ctx.lineTo(x + w, y + h)
    ctx.closePath()
  }
  draw()
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, tint(color, 0.34))
  g.addColorStop(0.5, color)
  g.addColorStop(1, shade(color, 0.32))
  ctx.fillStyle = g
  ctx.fill()
  ctx.save()
  draw()
  ctx.clip()
  ctx.fillStyle = 'rgba(40, 24, 16, 0.16)'
  ctx.fillRect(x, y + h * 0.58, w, h * 0.45)
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.beginPath()
  ctx.ellipse(x + w * 0.32, y + h * 0.28, w * 0.16, h * 0.12, -0.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** 按 SVG 路径填一块有厚度的黏土。x,y,w,h 用来放渐变。 */
export function paintPath(ctx: Ctx, d: string, color: string, x: number, y: number, w: number, h: number): void {
  const p = new Path2D(d)
  ctx.save()
  ctx.translate(5, 5)
  ctx.fillStyle = shade(color, 0.34)
  ctx.fill(p)
  ctx.restore()
  const g = ctx.createLinearGradient(x, y, x + w * 0.2, y + h)
  g.addColorStop(0, tint(color, 0.4))
  g.addColorStop(0.45, color)
  g.addColorStop(1, shade(color, 0.28))
  ctx.fillStyle = g
  ctx.fill(p)
}

/** 沙土或发光小路。d 是 SVG 路径。V1.0：软阴影收边，去掉白色高光线。 */
export function clayRoad(ctx: Ctx, d: string, width: number, edge = '#E9CD9C', fill = '#F6E7BE'): void {
  const p = new Path2D(d)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.filter = `blur(${Math.max(3, width * 0.08)}px)`
  ctx.strokeStyle = 'rgba(89, 70, 56, 0.14)'
  ctx.lineWidth = width + 14
  ctx.stroke(p)
  ctx.filter = 'none'
  ctx.strokeStyle = edge
  ctx.lineWidth = width
  ctx.stroke(p)
  ctx.strokeStyle = fill
  ctx.lineWidth = width * 0.7
  ctx.stroke(p)
  ctx.restore()
}

export function paw(ctx: Ctx, x: number, y: number, s: number, color: string): void {
  ball(ctx, x, y + s * 0.35, s * 0.48, color, 0.86)
  ball(ctx, x - s * 0.42, y - s * 0.22, s * 0.2, color)
  ball(ctx, x + s * 0.42, y - s * 0.22, s * 0.2, color)
  ball(ctx, x - s * 0.16, y - s * 0.5, s * 0.18, color)
  ball(ctx, x + s * 0.16, y - s * 0.5, s * 0.18, color)
}

export function star(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const b = a + Math.PI / 5
    const ox = x + Math.cos(a) * r
    const oy = y + Math.sin(a) * r
    const ix = x + Math.cos(b) * r * 0.45
    const iy = y + Math.sin(b) * r * 0.45
    if (i === 0) ctx.moveTo(ox, oy)
    else ctx.lineTo(ox, oy)
    ctx.lineTo(ix, iy)
  }
  ctx.closePath()
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r)
  g.addColorStop(0, tint(color, 0.45))
  g.addColorStop(1, shade(color, 0.15))
  ctx.fillStyle = g
  ctx.fill()
}

/** 左上角暖光和四周轻轻压暗，让整张画有同一盏灯。 */
export function sunWash(ctx: Ctx, w: number, h: number): void {
  const g = ctx.createRadialGradient(w * 0.16, h * 0.02, 30, w * 0.55, h * 0.5, w * 0.78)
  g.addColorStop(0, 'rgba(255, 248, 222, 0.28)')
  g.addColorStop(0.42, 'rgba(255,255,255,0)')
  g.addColorStop(1, 'rgba(89, 70, 56, 0.06)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

/**
 * V1.0 禁噪点（spec §8.2 NO speckles/dots/grain/noise）。
 * 保留空实现以兼容旧调用方，任何画面都不再叠加颗粒。
 */
export function grain(_ctx: Ctx, _w: number, _h: number, _seed: number): void {
  // no-op：V1.0 轻拟物材质不允许颗粒噪点
}
