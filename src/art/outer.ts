import { shade, tint } from './pigment'
import { drawClayBoat } from './boat'
import {
  archDoor,
  ball,
  cylinder,
  disc,
  grain,
  paintPath,
  roof,
  roundRect,
  shadow,
  slab,
  star,
  sunWash,
  type Ctx
} from './clay'

const FLOWERS: Array<[number, number, string]> = [
  [300, 600, '#ff8fb3'],
  [480, 600, '#fff8ec'],
  [560, 470, '#ffd257'],
  [760, 600, '#b98ef0'],
  [940, 560, '#ff8fb3'],
  [1040, 606, '#fff8ec'],
  [520, 440, '#ffd257'],
  [700, 440, '#ff8fb3']
]

function islet(ctx: Ctx, x: number, y: number, s: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  disc(ctx, 0, 10, 54, 16, '#f6e2b4')
  disc(ctx, -2, 4, 36, 12, '#7ed36a')
  ball(ctx, 8, -8, 10, '#5cbf58')
  ball(ctx, -6, -4, 8, '#3fae52')
  ctx.restore()
}

function cloud(ctx: Ctx, x: number, y: number, s: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ball(ctx, -28, 8, 20, '#f4f8ff', 0.78)
  ball(ctx, 4, -2, 26, '#ffffff', 0.72)
  ball(ctx, 32, 8, 22, '#f7fbff', 0.78)
  ball(ctx, 8, -16, 16, '#fffdf8', 0.75)
  ctx.restore()
}

function palm(ctx: Ctx, x: number, y: number, s: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  shadow(ctx, 0, 8, 30, 8, 0.2)
  ctx.strokeStyle = '#b07a42'
  ctx.lineWidth = 16
  ctx.beginPath()
  ctx.moveTo(0, 4)
  ctx.quadraticCurveTo(-8, -48, 2, -96)
  ctx.stroke()
  ctx.strokeStyle = '#e2b67a'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(-2, 0)
  ctx.quadraticCurveTo(-6, -46, 4, -90)
  ctx.stroke()
  const leaves: Array<[number, string]> = [
    [-0.9, '#3fae52'],
    [-0.35, '#4fbf5a'],
    [0.35, '#5ccf66'],
    [0.95, '#46b85a']
  ]
  for (const [ang, color] of leaves) {
    ctx.save()
    ctx.translate(2, -96)
    ctx.rotate(ang)
    ctx.beginPath()
    ctx.ellipse(34, 0, 38, 11, 0, 0, Math.PI * 2)
    const g = ctx.createLinearGradient(0, -11, 70, 11)
    g.addColorStop(0, tint(color, 0.3))
    g.addColorStop(1, shade(color, 0.2))
    ctx.fillStyle = g
    ctx.fill()
    ctx.restore()
  }
  ball(ctx, -2, -84, 6, '#8a5a35')
  ball(ctx, 8, -82, 6, '#a87440')
  ctx.restore()
}

function flower(ctx: Ctx, x: number, y: number, color: string) {
  const petals: Array<[number, number]> = [
    [0, -5],
    [4.8, -1.4],
    [3, 4],
    [-3, 4],
    [-4.8, -1.4]
  ]
  for (const [px, py] of petals) ball(ctx, x + px, y + py, 4, color)
  ball(ctx, x, y, 2.8, '#ffd257')
}

function drawOuter(ctx: Ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 260)
  sky.addColorStop(0, '#79d0ff')
  sky.addColorStop(1, '#e7f7ff')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1280, 270)
  ctx.save()
  ctx.globalAlpha = 0.4
  ctx.fillStyle = '#fff3b0'
  ctx.beginPath()
  ctx.arc(120, 84, 70, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ball(ctx, 120, 84, 42, '#fff6c4')
  cloud(ctx, 330, 72, 1)
  cloud(ctx, 640, 108, 0.72)
  cloud(ctx, 900, 62, 1.05)
  cloud(ctx, 1150, 120, 0.8)
  ball(ctx, 720, 120, 5, '#ffffff', 0.45)
  ball(ctx, 748, 112, 4, '#ffffff', 0.4)
  ball(ctx, 470, 136, 4, '#ffffff', 0.4)

  const sea = ctx.createLinearGradient(0, 220, 0, 720)
  sea.addColorStop(0, '#7ed0f6')
  sea.addColorStop(0.45, '#3aa4e4')
  sea.addColorStop(1, '#1d78c4')
  ctx.fillStyle = sea
  ctx.fillRect(0, 220, 1280, 500)
  islet(ctx, 168, 248, 0.9)
  islet(ctx, 1116, 246, 1)
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 3
  for (const [x, y] of [
    [60, 290],
    [420, 268],
    [900, 282],
    [1150, 306],
    [30, 430],
    [1160, 480],
    [40, 610],
    [1140, 650]
  ] as Array<[number, number]>) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 16, y - 8, x + 32, y)
    ctx.quadraticCurveTo(x + 48, y + 7, x + 64, y)
    ctx.stroke()
  }

  ctx.beginPath()
  ctx.moveTo(196, 694)
  ctx.quadraticCurveTo(150, 560, 240, 462)
  ctx.quadraticCurveTo(338, 372, 520, 390)
  ctx.quadraticCurveTo(660, 342, 820, 386)
  ctx.quadraticCurveTo(1000, 374, 1082, 470)
  ctx.quadraticCurveTo(1150, 570, 1092, 692)
  ctx.quadraticCurveTo(1000, 764, 640, 764)
  ctx.quadraticCurveTo(300, 764, 196, 694)
  ctx.closePath()
  const sand = ctx.createLinearGradient(400, 360, 800, 720)
  sand.addColorStop(0, '#fff1cc')
  sand.addColorStop(1, '#efd09a')
  ctx.fillStyle = sand
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(640, 540, 322, 140, 0, 0, Math.PI * 2)
  const grass = ctx.createLinearGradient(400, 400, 800, 680)
  grass.addColorStop(0, '#c6f29a')
  grass.addColorStop(1, '#62c456')
  ctx.fillStyle = grass
  ctx.fill()
  ctx.globalAlpha = 0.35
  ctx.fillStyle = '#d8f7b4'
  ctx.beginPath()
  ctx.ellipse(640, 520, 230, 80, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1

  drawClayBoat(ctx, 146, 640, 0.5)

  palm(ctx, 286, 488, 0.92)
  palm(ctx, 1006, 474, 0.88)

  ctx.save()
  ctx.translate(360, 372)
  shadow(ctx, 70, 152, 78, 16, 0.2)
  slab(ctx, 18, 70, 104, 74, 12, '#fff3dc', 8)
  roof(ctx, 0, 8, 140, 78, '#3fa2d6')
  archDoor(ctx, 52, 100, 36, 44, '#c48955')
  ball(ctx, 34, 108, 10, '#c9ecff')
  disc(ctx, 70, 74, 16, 16, '#fff3dc')
  ball(ctx, 70, 74, 4, '#f0a92e')
  ctx.restore()

  ctx.save()
  ctx.translate(800, 468)
  shadow(ctx, 56, 112, 64, 12, 0.22)
  slab(ctx, 0, 46, 112, 62, 12, '#e0904e', 8)
  paintPath(ctx, 'M 2 46 Q 6 2 56 -4 Q 106 2 110 46 Q 56 58 2 46 Z', '#f0a25a', 2, -4, 108, 62)
  roundRect(ctx, 12, 20, 12, 80, 4)
  ctx.fillStyle = '#f7c531'
  ctx.fill()
  roundRect(ctx, 88, 20, 12, 80, 4)
  ctx.fill()
  slab(ctx, 38, 60, 36, 30, 8, '#ffe06a', 4)
  ctx.fillStyle = '#8a5d1a'
  ctx.font = '900 22px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('?', 56, 82)
  ctx.restore()

  ctx.save()
  ctx.translate(1070, 540)
  shadow(ctx, 18, 54, 22, 7, 0.18)
  cylinder(ctx, 18, 12, 16, 40, '#d29a58')
  ctx.strokeStyle = '#8f5f33'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(4, 24)
  ctx.lineTo(32, 24)
  ctx.moveTo(4, 40)
  ctx.lineTo(32, 40)
  ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.translate(596, 636)
  shadow(ctx, 45, 92, 52, 9, 0.24)
  slab(ctx, 0, 0, 90, 90, 10, '#e0a45c', 6)
  ctx.strokeStyle = 'rgba(120, 72, 32, 0.4)'
  ctx.lineWidth = 2.5
  for (const y of [16, 32, 48, 64, 76]) {
    ctx.beginPath()
    ctx.moveTo(8, y)
    ctx.lineTo(82, y)
    ctx.stroke()
  }
  ball(ctx, 8, 8, 6, '#8f5f33')
  ball(ctx, 82, 8, 6, '#8f5f33')
  ball(ctx, 8, 82, 6, '#8f5f33')
  ball(ctx, 82, 82, 6, '#8f5f33')
  ctx.restore()

  for (const [x, y, c] of FLOWERS) flower(ctx, x, y, c)
  star(ctx, 268, 600, 10, '#ff9a6b')
  sunWash(ctx, 1280, 720)
  grain(ctx, 1280, 720, 19)
}

export function paintOuter(ctx: Ctx, w: number, h: number) {
  ctx.save()
  ctx.scale(w / 1280, h / 720)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  drawOuter(ctx)
  ctx.restore()
}
