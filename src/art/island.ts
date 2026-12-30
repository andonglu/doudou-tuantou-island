import { ISLAND_H, ISLAND_OX, ISLAND_OY, ISLAND_W, SEA_PAD_X, SEA_PAD_Y, WORLD_H, WORLD_W } from '../game/world'
import { drawSatelliteIslands } from './isles'
import { drawClayBoat } from './boat'
import { shade, tint } from './pigment'
import {
  archDoor,
  ball,
  clayRoad,
  cylinder,
  disc,
  grain,
  mulberry32,
  paintPath,
  paw,
  roof,
  roundRect,
  shadow,
  slab,
  star,
  sunWash,
  type Ctx
} from './clay'

const FLOWERS: Array<[number, number, string, number]> = [
  [140, 540, '#ff8fb3', 1],
  [182, 592, '#fff8ec', 0.9],
  [330, 626, '#ffd257', 1],
  [388, 630, '#b98ef0', 0.9],
  [520, 474, '#fff8ec', 1],
  [558, 438, '#ff8fb3', 0.85],
  [704, 468, '#ffd257', 1],
  [772, 520, '#ff9a5a', 1],
  [842, 470, '#b98ef0', 1],
  [930, 566, '#ff8fb3', 1],
  [968, 618, '#fff8ec', 0.9],
  [1184, 524, '#ffd257', 1],
  [1150, 634, '#ff8fb3', 1],
  [66, 664, '#fff8ec', 0.9],
  [486, 682, '#ff9a5a', 0.9],
  [842, 548, '#ffd257', 0.9],
  [404, 384, '#fff8ec', 0.85],
  [884, 372, '#ff8fb3', 0.85],
  [280, 344, '#b98ef0', 0.9],
  [962, 346, '#ffd257', 0.9],
  [145, 486, '#ff9a5a', 0.9],
  [1206, 330, '#fff8ec', 0.9],
  [58, 420, '#ffd257', 0.9],
  [730, 664, '#fff8ec', 0.85]
]

function meadow(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 720)
  g.addColorStop(0, '#b6ee8e')
  g.addColorStop(0.5, '#7ed15f')
  g.addColorStop(1, '#62be4c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1280, 720)
  const rnd = mulberry32(21)
  for (let i = 0; i < 42; i++) {
    ctx.globalAlpha = 0.3
    ctx.fillStyle = rnd() > 0.5 ? '#c8f5a4' : '#5aaa46'
    ctx.beginPath()
    ctx.ellipse(rnd() * 1280, rnd() * 720, 50 + rnd() * 130, 16 + rnd() * 34, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 90; i++) {
    ball(ctx, rnd() * 1280, rnd() * 720, 2 + rnd() * 2.4, rnd() > 0.45 ? '#9adf78' : '#4f9a3e', 0.62)
  }
}

function flower(ctx: Ctx, x: number, y: number, color: string, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  const petals: Array<[number, number]> = [
    [0, -6],
    [5.4, -1.6],
    [3.3, 4.6],
    [-3.3, 4.6],
    [-5.4, -1.6]
  ]
  for (const [px, py] of petals) ball(ctx, px, py, 4.3, color)
  ball(ctx, 0, 0, 3.1, '#ffd257')
  ctx.restore()
}

function appleTree(ctx: Ctx, x: number, y: number, s = 1, apples = true) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  shadow(ctx, 0, 98, 52, 14, 0.2)
  cylinder(ctx, 0, 48, 12, 50, '#c48955')
  ball(ctx, -32, 32, 36, '#3f9f38')
  ball(ctx, 34, 36, 34, '#348c32')
  ball(ctx, 2, 8, 44, '#6bcf55')
  ball(ctx, -14, -8, 18, '#98e184')
  if (apples) {
    ball(ctx, -28, 22, 6.4, '#e8453c')
    ball(ctx, 12, -2, 6.2, '#ef5548')
    ball(ctx, 34, 28, 6.2, '#e23b32')
    ball(ctx, -8, 40, 5.6, '#e8453c')
  }
  ctx.restore()
}

function bush(ctx: Ctx, x: number, y: number, s: number, a: string, b: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  shadow(ctx, 0, 28, 44, 11, 0.16)
  ball(ctx, -24, 8, 22, '#46a83c')
  ball(ctx, 24, 10, 20, '#3b9840')
  ball(ctx, 0, -4, 26, '#74d45c')
  ball(ctx, -20, 4, 4.2, a)
  ball(ctx, 12, -10, 4.1, b)
  ball(ctx, 26, 12, 4, a)
  ball(ctx, -2, 14, 3.5, b)
  ctx.restore()
}

function windowBox(ctx: Ctx, x: number, y: number, w: number, h: number) {
  slab(ctx, x - 5, y - 5, w + 10, h + 10, 8, '#f0c48a', 5)
  roundRect(ctx, x, y, w, h, 6)
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, '#e7f8ff')
  g.addColorStop(1, '#8fd4f2')
  ctx.fillStyle = g
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  roundRect(ctx, x + 3, y + 3, w * 0.34, h * 0.28, 4)
  ctx.fill()
  ctx.strokeStyle = '#c98a4b'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x + w / 2, y + 2)
  ctx.lineTo(x + w / 2, y + h - 2)
  ctx.moveTo(x + 2, y + h / 2)
  ctx.lineTo(x + w - 2, y + h / 2)
  ctx.stroke()
}

function drawDoudouHouse(ctx: Ctx) {
  ctx.save()
  ctx.translate(170, 55)
  shadow(ctx, 168, 262, 150, 20, 0.2)
  slab(ctx, 45, 120, 232, 132, 18, '#fff6e4', 14)
  roof(ctx, 6, 18, 328, 128, '#f07158')
  cylinder(ctx, 247, 28, 13, 46, '#e4b08a')
  ball(ctx, 247, 26, 14, '#f2c39a', 0.7)
  windowBox(ctx, 66, 168, 48, 46)
  windowBox(ctx, 214, 168, 48, 46)
  slab(ctx, 62, 214, 56, 12, 6, '#8ed36a', 3)
  slab(ctx, 210, 214, 56, 12, 6, '#8ed36a', 3)
  for (const [x, c] of [
    [76, '#ffd257'],
    [90, '#ff8fb3'],
    [104, '#fff8ec'],
    [224, '#fff8ec'],
    [238, '#ff8fb3'],
    [252, '#ffd257']
  ] as Array<[number, string]>) {
    ball(ctx, x, 210, 5.5, c)
  }
  archDoor(ctx, 136, 168, 60, 84, '#3fb7ad')
  ball(ctx, 166, 198, 11, '#2f9f96')
  paw(ctx, 166, 196, 10, '#fff6e4')
  ball(ctx, 184, 226, 4.2, '#ffd257')
  cylinder(ctx, 406, 202, 4.5, 46, '#c48955')
  slab(ctx, 384, 176, 46, 30, 9, '#e85a4a', 5)
  roundRect(ctx, 392, 186, 18, 5, 2)
  ctx.fillStyle = '#fff3dc'
  ctx.fill()
  ctx.restore()
}

function drawShop(ctx: Ctx) {
  ctx.save()
  ctx.translate(880, 55)
  shadow(ctx, 176, 262, 160, 20, 0.2)
  slab(ctx, 30, 120, 292, 132, 18, '#fff6e4', 14)
  roof(ctx, 2, 16, 346, 132, '#3ecfbf')
  slab(ctx, 46, 150, 130, 92, 12, '#ffe3b0', 6)
  roundRect(ctx, 56, 180, 110, 52, 8)
  const glass = ctx.createLinearGradient(56, 180, 166, 232)
  glass.addColorStop(0, '#fffaf0')
  glass.addColorStop(1, '#f3ddb8')
  ctx.fillStyle = glass
  ctx.fill()
  ball(ctx, 92, 196, 12, '#d29a58')
  ball(ctx, 78, 188, 6, '#e8bc86')
  ball(ctx, 106, 188, 6, '#e8bc86')
  ball(ctx, 92, 206, 5, '#f6d7a6', 0.7)
  ball(ctx, 88, 194, 1.6, '#3a2412')
  ball(ctx, 96, 194, 1.6, '#3a2412')
  slab(ctx, 40, 142, 142, 22, 8, '#ffd257', 4)
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.arc(52 + i * 22, 166, 12, Math.PI, 0)
    ctx.fillStyle = i % 2 ? '#ffe38a' : '#ffd257'
    ctx.fill()
  }
  archDoor(ctx, 200, 164, 72, 88, '#e85a4a')
  ball(ctx, 236, 196, 14, '#2f9f96')
  paw(ctx, 236, 194, 12, '#fff6e4')
  ball(ctx, 256, 226, 4.4, '#ffd257')
  slab(ctx, 286, 150, 44, 44, 12, '#fffaf0', 5)
  paw(ctx, 308, 168, 14, '#5b3a1e')
  ctx.restore()
}

function drawFountain(ctx: Ctx) {
  shadow(ctx, 640, 392, 120, 22, 0.18)
  disc(ctx, 640, 374, 148, 52, '#f3e2c0')
  disc(ctx, 640, 366, 112, 38, '#7fd4f4')
  disc(ctx, 640, 362, 74, 22, '#d9f6ff')
  const jet = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) => {
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      const u = 1 - t
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1
      ball(ctx, x, y, 3.4, '#f4fcff', 0.8)
    }
  }
  jet(612, 300, 556, 322, 588, 350)
  jet(668, 300, 724, 322, 692, 350)
  cylinder(ctx, 640, 292, 16, 62, '#f7f1e4')
  disc(ctx, 640, 352, 40, 14, '#eadcc4')
  ball(ctx, 604, 250, 16, '#fffaf4', 0.55)
  ball(ctx, 676, 250, 16, '#fffaf4', 0.55)
  ball(ctx, 640, 268, 22, '#fffaf4', 1.15)
  ball(ctx, 640, 232, 16, '#ffe0c4')
  ball(ctx, 640, 214, 14, '#f4efe6')
  ball(ctx, 632, 230, 2.2, '#5b3a1e')
  ball(ctx, 648, 230, 2.2, '#5b3a1e')
  star(ctx, 640, 274, 10, '#ffd257')
}

function drawChest(ctx: Ctx) {
  ctx.save()
  ctx.translate(210, 520)
  shadow(ctx, 50, 96, 58, 12, 0.22)
  slab(ctx, 0, 28, 96, 60, 12, '#d07a42', 8)
  paintPath(ctx, 'M -4 36 Q -4 2 48 2 Q 100 2 100 36 Q 48 48 -4 36 Z', '#e89652', -4, 2, 104, 46)
  roundRect(ctx, 10, 8, 14, 76, 4)
  ctx.fillStyle = '#f7c531'
  ctx.fill()
  roundRect(ctx, 72, 8, 14, 76, 4)
  ctx.fill()
  roundRect(ctx, 0, 46, 96, 12, 4)
  ctx.fill()
  slab(ctx, 34, 48, 28, 26, 7, '#ffe06a', 3)
  ball(ctx, 48, 58, 3.4, '#8a5d1a')
  star(ctx, 112, 12, 7, '#fff4b0')
  ctx.restore()
}

function drawMushrooms(ctx: Ctx) {
  ctx.save()
  ctx.translate(1024, 512)
  shadow(ctx, 56, 108, 70, 12, 0.2)
  cylinder(ctx, -6, 74, 8, 26, '#fff1d6')
  paintPath(ctx, 'M -22 78 Q -22 48 -6 46 Q 10 48 10 78 Q -6 86 -22 78 Z', '#ffb347', -22, 46, 32, 40)
  ball(ctx, -12, 64, 3.2, '#fff8ec')
  cylinder(ctx, 102, 76, 8, 26, '#fff1d6')
  paintPath(ctx, 'M 86 80 Q 86 50 102 48 Q 118 50 118 80 Q 102 88 86 80 Z', '#e85a4a', 86, 48, 32, 40)
  ball(ctx, 96, 66, 3.2, '#fff8ec')
  cylinder(ctx, 51, 60, 14, 44, '#fff1d6')
  paintPath(
    ctx,
    'M 12 66 Q 12 16 51 12 Q 90 16 90 66 Q 51 80 12 66 Z',
    '#b67ee8',
    12,
    12,
    78,
    68
  )
  ball(ctx, 32, 40, 5, '#fff8ec')
  ball(ctx, 54, 28, 6, '#fff8ec')
  ball(ctx, 72, 44, 4.4, '#fff8ec')
  ball(ctx, 44, 74, 2.4, '#2b1b12')
  ball(ctx, 58, 74, 2.4, '#2b1b12')
  ctx.restore()
}

function drawBridge(ctx: Ctx) {
  ctx.save()
  ctx.translate(0, 300)
  shadow(ctx, 28, 52, 78, 12, 0.16)
  slab(ctx, -40, 18, 148, 30, 10, '#e0a45c', 6)
  ctx.strokeStyle = 'rgba(120, 72, 32, 0.45)'
  ctx.lineWidth = 2.4
  for (const x of [-28, -12, 4, 20, 36, 52, 68, 84]) {
    ctx.beginPath()
    ctx.moveTo(x, 22)
    ctx.lineTo(x, 44)
    ctx.stroke()
  }
  cylinder(ctx, 8, -6, 5, 32, '#b98046')
  cylinder(ctx, 86, -6, 5, 32, '#b98046')
  ctx.strokeStyle = '#f6e2bf'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(6, 0)
  ctx.quadraticCurveTo(46, 14, 88, 0)
  ctx.stroke()
  disc(ctx, 96, -2, 13, 13, '#fff3d6')
  ctx.strokeStyle = '#c48955'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(90, 2)
  ctx.quadraticCurveTo(96, -8, 102, 2)
  ctx.stroke()
  ctx.restore()
}

function drawTreehouse(ctx: Ctx) {
  ctx.save()
  ctx.translate(566, 58)
  shadow(ctx, 0, 200, 52, 13, 0.18)
  cylinder(ctx, 0, 78, 16, 118, '#c48955')
  ball(ctx, -42, 24, 36, '#3f9f38')
  ball(ctx, 44, 28, 34, '#348c32')
  ball(ctx, 0, -2, 42, '#6bcf55')
  ball(ctx, -46, 6, 6.5, '#e8453c')
  ball(ctx, 48, 16, 6.5, '#e8453c')
  ball(ctx, 8, -32, 6.5, '#e8453c')
  slab(ctx, -38, 36, 76, 64, 14, '#f6e3bd', 7)
  roof(ctx, -48, 8, 96, 42, '#e08a4a')
  archDoor(ctx, -12, 62, 28, 38, '#3fb7ad')
  ball(ctx, 8, 80, 3, '#ffd257')
  ctx.strokeStyle = '#c9a06a'
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.moveTo(-11, 104)
  ctx.lineTo(-15, 184)
  ctx.moveTo(13, 104)
  ctx.lineTo(9, 184)
  ctx.stroke()
  ctx.strokeStyle = '#b98046'
  ctx.lineWidth = 4
  for (const y of [120, 136, 152, 168]) {
    ctx.beginPath()
    ctx.moveTo(-14, y)
    ctx.lineTo(12, y)
    ctx.stroke()
  }
  ctx.restore()
}

function drawCat(ctx: Ctx) {
  ctx.save()
  ctx.translate(444, 558)
  shadow(ctx, 42, 92, 28, 8, 0.2)
  ctx.strokeStyle = '#8a5f3a'
  ctx.lineWidth = 4.5
  ctx.beginPath()
  ctx.moveTo(66, 58)
  ctx.lineTo(118, 18)
  ctx.stroke()
  ball(ctx, 118, 88, 6, '#e85a4a')
  ball(ctx, 40, 70, 22, '#3f6fb5', 0.85)
  ball(ctx, 28, 58, 7, '#ffb65c')
  ball(ctx, 52, 58, 7, '#ffb65c')
  ball(ctx, 40, 40, 18, '#ffb65c')
  ball(ctx, 22, 28, 7, '#ffb65c')
  ball(ctx, 58, 28, 7, '#ffb65c')
  ball(ctx, 40, 48, 8, '#fff3dc', 0.7)
  ball(ctx, 40, 44, 2.6, '#e8695a')
  ball(ctx, 32, 38, 2.3, '#2b1b12')
  ball(ctx, 40, 16, 16, '#3b3f55', 0.55)
  ball(ctx, 40, 14, 4, '#ffd257')
  ctx.restore()
}

function drawPicnic(ctx: Ctx) {
  ctx.save()
  ctx.translate(852, 618)
  shadow(ctx, 46, 36, 52, 10, 0.16)
  ctx.save()
  roundRect(ctx, 0, 6, 92, 40, 14)
  ctx.clip()
  ctx.fillStyle = '#ff8fae'
  ctx.fillRect(0, 6, 92, 40)
  ctx.fillStyle = '#fff6f8'
  const cell = 13
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 0) ctx.fillRect(col * cell, 6 + row * cell, cell, cell)
    }
  }
  ctx.restore()
  cylinder(ctx, 30, 4, 13, 18, '#e0a45c')
  disc(ctx, 30, 4, 14, 6, '#f0c27a')
  ball(ctx, 24, 0, 5, '#e8453c')
  ball(ctx, 34, -2, 5, '#f0a92e')
  ball(ctx, 30, 4, 4.5, '#7ed36a')
  disc(ctx, 112, 26, 16, 6, '#5bb8f0')
  disc(ctx, 112, 25, 8, 2.6, '#e7f6ff')
  ctx.restore()
}

function drawDock(ctx: Ctx) {
  ctx.save()
  ctx.translate(590, 594)
  shadow(ctx, 50, 96, 56, 10, 0.22)
  slab(ctx, 0, 0, 100, 96, 10, '#e0a45c', 7)
  ctx.strokeStyle = 'rgba(120, 72, 32, 0.4)'
  ctx.lineWidth = 2.6
  for (const y of [16, 32, 48, 64, 80]) {
    ctx.beginPath()
    ctx.moveTo(8, y)
    ctx.lineTo(92, y)
    ctx.stroke()
  }
  ball(ctx, 8, 8, 6, '#8f5f33')
  ball(ctx, 92, 8, 6, '#8f5f33')
  ball(ctx, 8, 88, 6, '#8f5f33')
  ball(ctx, 92, 88, 6, '#8f5f33')
  ctx.restore()
}

function drawBoat(ctx: Ctx) {
  drawClayBoat(ctx, 790, 668, 0.34)
}

function drawBay(ctx: Ctx) {
  ctx.beginPath()
  ctx.moveTo(396, 730)
  ctx.bezierCurveTo(430, 666, 520, 638, 610, 646)
  ctx.bezierCurveTo(700, 638, 792, 664, 824, 730)
  ctx.closePath()
  const g = ctx.createLinearGradient(500, 640, 700, 730)
  g.addColorStop(0, '#b7ecff')
  g.addColorStop(0.45, '#5ec8f0')
  g.addColorStop(1, '#2f96d4')
  ctx.fillStyle = g
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'
  ctx.lineWidth = 5
  ctx.stroke()
  ball(ctx, 520, 690, 5, '#eef9ff', 0.6)
  ball(ctx, 700, 678, 4.5, '#eef9ff', 0.6)
  ball(ctx, 760, 706, 4, '#eef9ff', 0.55)
}

function drawFlags(ctx: Ctx) {
  ctx.strokeStyle = '#d7b07a'
  ctx.lineWidth = 2.6
  ctx.beginPath()
  ctx.moveTo(600, 50)
  ctx.quadraticCurveTo(724, 96, 862, 50)
  ctx.stroke()
  const flags: Array<[number, number, string]> = [
    [620, 62, '#ff8a7a'],
    [652, 74, '#ffd257'],
    [684, 82, '#6fd8c9'],
    [716, 86, '#8fb9ff'],
    [748, 84, '#f6a6d8'],
    [780, 78, '#ffb35c'],
    [812, 70, '#7fe0a8'],
    [842, 60, '#8fb9ff']
  ]
  for (const [x, y, c] of flags) {
    ctx.beginPath()
    ctx.moveTo(x - 9, y)
    ctx.lineTo(x + 9, y)
    ctx.lineTo(x, y + 18)
    ctx.closePath()
    const g = ctx.createLinearGradient(x, y, x, y + 18)
    g.addColorStop(0, tint(c, 0.35))
    g.addColorStop(1, shade(c, 0.18))
    ctx.fillStyle = g
    ctx.fill()
  }
}

function drawIsland(ctx: Ctx, withBackdrop = true) {
  if (withBackdrop) meadow(ctx)
  drawFlags(ctx)
  clayRoad(ctx, 'M 660 -20 C 655 90 630 170 640 256', 92)
  clayRoad(ctx, 'M 612 322 C 522 300 430 300 345 318', 74)
  clayRoad(ctx, 'M 668 322 C 770 300 880 304 1000 318', 74)
  clayRoad(ctx, 'M 640 374 C 640 470 618 560 604 712', 84)
  disc(ctx, 640, 340, 168, 78, '#f8ecc9')
  for (const [x, y] of [
    [650, 92],
    [644, 152],
    [502, 318],
    [422, 314],
    [786, 318],
    [884, 314],
    [634, 452],
    [620, 534]
  ] as Array<[number, number]>) {
    disc(ctx, x, y, 22, 10, '#fbf3dc')
  }
  drawBay(ctx)
  drawBoat(ctx)
  drawDock(ctx)
  drawDoudouHouse(ctx)
  drawShop(ctx)
  drawFountain(ctx)
  drawChest(ctx)
  drawMushrooms(ctx)
  drawBridge(ctx)
  appleTree(ctx, 84, 392, 1)
  appleTree(ctx, 1212, 402, 0.95)
  appleTree(ctx, 92, 566, 0.76, false)
  appleTree(ctx, 1236, 590, 0.7, false)
  drawTreehouse(ctx)
  drawCat(ctx)
  drawPicnic(ctx)
  bush(ctx, 540, 420, 0.95, '#ff8fb3', '#fff8ec')
  bush(ctx, 762, 426, 0.95, '#ffd257', '#fff8ec')
  bush(ctx, 940, 394, 0.85, '#b98ef0', '#ff8fb3')
  bush(ctx, 364, 648, 0.78, '#fff8ec', '#ffd257')
  bush(ctx, 752, 552, 0.85, '#ff8fb3', '#fff8ec')
  bush(ctx, 160, 466, 0.8, '#ffd257', '#ff8fb3')
  bush(ctx, 1208, 506, 0.78, '#fff8ec', '#b98ef0')
  for (const [x, y, c, s] of FLOWERS) flower(ctx, x, y, c, s)
  ball(ctx, 210, 470, 7, '#f6a6d8', 0.7)
  ball(ctx, 224, 468, 7, '#fff8ec', 0.7)
  ball(ctx, 1008, 450, 7, '#8fb9ff', 0.7)
  ball(ctx, 1022, 448, 7, '#fff8ec', 0.7)
  if (withBackdrop) {
    sunWash(ctx, 1280, 720)
    grain(ctx, 1280, 720, 9)
  }
}

function bigIsland(ctx: Ctx) {
  ctx.beginPath()
  ctx.moveTo(70, 460)
  ctx.quadraticCurveTo(40, 220, 520, 110)
  ctx.quadraticCurveTo(1100, 30, 1680, 90)
  ctx.quadraticCurveTo(2140, 70, 2230, 380)
  ctx.quadraticCurveTo(2280, 760, 2140, 1040)
  ctx.quadraticCurveTo(2200, 1280, 1680, 1310)
  ctx.quadraticCurveTo(980, 1350, 480, 1280)
  ctx.quadraticCurveTo(80, 1220, 50, 900)
  ctx.quadraticCurveTo(20, 680, 70, 460)
  ctx.closePath()
  const sand = ctx.createLinearGradient(200, 200, 1800, 1200)
  sand.addColorStop(0, '#ffe7b8')
  sand.addColorStop(1, '#f0c98a')
  ctx.fillStyle = sand
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(130, 470)
  ctx.quadraticCurveTo(110, 250, 560, 160)
  ctx.quadraticCurveTo(1120, 90, 1660, 150)
  ctx.quadraticCurveTo(2060, 130, 2160, 400)
  ctx.quadraticCurveTo(2200, 740, 2080, 1000)
  ctx.quadraticCurveTo(2100, 1220, 1640, 1240)
  ctx.quadraticCurveTo(980, 1280, 520, 1210)
  ctx.quadraticCurveTo(160, 1160, 140, 880)
  ctx.quadraticCurveTo(100, 680, 130, 470)
  ctx.closePath()
  const grass = ctx.createLinearGradient(0, 120, 0, 1200)
  grass.addColorStop(0, '#b6ee8e')
  grass.addColorStop(0.55, '#7ed15f')
  grass.addColorStop(1, '#62be4c')
  ctx.fillStyle = grass
  ctx.fill()
}

function drawExpansion(ctx: Ctx) {
  clayRoad(ctx, `M ${ISLAND_OX + 1180} ${ISLAND_OY + 420} C 1760 520 1900 620 2040 700`, 70)
  clayRoad(ctx, `M ${ISLAND_OX + 640} ${ISLAND_OY + 80} C 1100 220 1120 160 1180 150`, 64)
  clayRoad(ctx, `M ${ISLAND_OX + 200} ${ISLAND_OY + 640} C 360 980 280 1080 260 1160`, 68)
  clayRoad(ctx, `M ${ISLAND_OX + 1000} ${ISLAND_OY + 640} C 1600 900 1760 1040 1900 1120`, 68)

  appleTree(ctx, 1980, 560, 1.05)
  appleTree(ctx, 2140, 640, 0.9)
  appleTree(ctx, 2060, 820, 0.82)
  appleTree(ctx, 1860, 700, 0.7, false)
  bush(ctx, 1920, 760, 0.9, '#ff8fb3', '#fff8ec')

  ctx.save()
  ctx.translate(1120, 70)
  shadow(ctx, 70, 130, 70, 14, 0.2)
  cylinder(ctx, 70, 20, 16, 100, '#f4e2c4')
  disc(ctx, 70, 28, 48, 48, '#fffaf0')
  ctx.strokeStyle = '#e2b56a'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(70, 28, 40, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#5b3a1e'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(70, 28)
  ctx.lineTo(70, 4)
  ctx.moveTo(70, 28)
  ctx.lineTo(88, 36)
  ctx.stroke()
  ball(ctx, 70, 28, 5, '#e07a4a')
  ctx.restore()

  ctx.save()
  ctx.translate(160, 1080)
  shadow(ctx, 80, 90, 80, 14, 0.18)
  slab(ctx, 10, 20, 150, 70, 16, '#fff1d4', 8)
  roof(ctx, 0, -10, 170, 48, '#f0a24a')
  disc(ctx, 48, 58, 16, 16, '#ffe08a')
  ctx.fillStyle = '#8a5d1a'
  ctx.font = '700 16px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('1', 48, 64)
  slab(ctx, 90, 36, 46, 28, 6, '#8fd0ff', 4)
  ctx.fillStyle = '#1f4f86'
  ctx.fillText('5', 112, 56)
  ctx.restore()

  ctx.save()
  ctx.translate(1760, 1040)
  shadow(ctx, 70, 80, 60, 12, 0.18)
  slab(ctx, 8, 16, 130, 64, 14, '#fff6ea', 7)
  disc(ctx, 40, 48, 18, 18, '#ffd0dc')
  disc(ctx, 78, 48, 18, 18, '#c9ecff')
  disc(ctx, 116, 48, 18, 18, '#ffe08a')
  ctx.restore()

  for (const [x, y] of [
    [240, 620],
    [320, 980],
    [1680, 360],
    [700, 180]
  ] as Array<[number, number]>) {
    disc(ctx, x, y, 26, 12, '#f7e6b8')
    ball(ctx, x, y - 16, 14, '#fff6d4')
  }

  shadow(ctx, 430, 1040, 70, 16, 0.16)
  for (let i = 0; i < 4; i++) {
    disc(ctx, 360 + i * 48, 1020, 20, 12, '#c48955')
    ball(ctx, 360 + i * 48, 1004, 7, '#7a4b28', 0.7)
  }
  slab(ctx, 500, 980, 54, 28, 6, '#fff1d4', 6)
  ctx.fillStyle = '#6b3a22'
  ctx.font = '700 14px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('菜园', 527, 1000)

  shadow(ctx, 1860, 540, 64, 14, 0.16)
  slab(ctx, 1800, 470, 120, 78, 12, '#fff6ea', 8)
  disc(ctx, 1830, 500, 14, 14, '#ff8a7a')
  disc(ctx, 1864, 500, 14, 14, '#ffd257')
  disc(ctx, 1898, 500, 14, 14, '#8fd0ff')
  disc(ctx, 1830, 530, 14, 14, '#b7f0a8')
  disc(ctx, 1864, 530, 14, 14, '#ff8a7a')
  disc(ctx, 1898, 530, 14, 14, '#ffd257')

  drawClayBoat(ctx, 900, 1288, 0.4)
}

/** 比原来更大的小岛：旧画面嵌在中间，四周可以走。 */
export function paintIslandWorld(ctx: Ctx, w: number, h: number) {
  ctx.save()
  ctx.scale(w / WORLD_W, h / WORLD_H)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const sea = ctx.createLinearGradient(0, 0, 0, WORLD_H)
  sea.addColorStop(0, '#9adff6')
  sea.addColorStop(1, '#2f8ec4')
  ctx.fillStyle = sea
  ctx.fillRect(0, 0, WORLD_W, WORLD_H)
  ctx.save()
  ctx.translate(SEA_PAD_X, SEA_PAD_Y)
  bigIsland(ctx)
  ctx.save()
  ctx.translate(ISLAND_OX, ISLAND_OY)
  ctx.beginPath()
  ctx.rect(0, 0, ISLAND_W, ISLAND_H)
  ctx.clip()
  drawIsland(ctx, false)
  ctx.restore()
  drawExpansion(ctx)
  ctx.restore()
  drawSatelliteIslands(ctx)
  sunWash(ctx, WORLD_W, WORLD_H)
  grain(ctx, WORLD_W, WORLD_H, 11)
  ctx.restore()
}

export function paintIsland(ctx: Ctx, w: number, h: number) {
  ctx.save()
  ctx.scale(w / 1280, h / 720)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  drawIsland(ctx)
  ctx.restore()
}
