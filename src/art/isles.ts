import { P } from './palette'
import {
  archDoor,
  ball,
  clayRoad,
  cylinder,
  disc,
  mulberry32,
  paintPath,
  roof,
  slab,
  softDisc,
  star,
  type Ctx
} from './clay'
import { drawClayBoat } from './boat'
import { ISLES, isleById, type IsleDef } from '../game/world'
import { shade, tint } from './pigment'

/**
 * 场景统一比例尺：四座岛都用同一套「设计坐标」（半径 128 的椭圆舞台），
 * 再按 landR / SCENE_R 放大到世界坐标。这样四座岛的地标、树、花大小一致，
 * 不会出现某座岛房子顶出岛外的情况。坐标/碰撞由 world.ts 决定，这里只画。
 */
const SCENE_R = 128
/** 沙椭圆在设计坐标里的中心偏移与半径（与 isleBase 保持一致）。 */
const SAND_CY = SCENE_R * 0.05
const SAND_RX = SCENE_R * 0.99
const SAND_RY = SCENE_R * 0.61

/** 物体脚下的软接触阴影（径向渐变，无硬边）。 */
function softShadow(ctx: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.18) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx)
  g.addColorStop(0, `rgba(89,70,56,${alpha})`)
  g.addColorStop(0.7, `rgba(89,70,56,${alpha * 0.5})`)
  g.addColorStop(1, 'rgba(89,70,56,0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** 岛基座：沙滩椭圆 + 草地椭圆。V1.0 干净柔渐变，无描边。grassR=0 时只画沙滩。 */
function isleBase(ctx: Ctx, cx: number, cy: number, landR: number, grassR: number) {
  disc(ctx, cx, cy + landR * 0.05, landR * 0.99, landR * 0.61, P('#f3d7a2'))
  if (grassR > 0) softDisc(ctx, cx, cy - 6, grassR, grassR * 0.62, P('#b6ee8e'), P('#62be4c'))
}

/** 把画笔移到岛中心并按统一比例缩放，之后用设计坐标画。 */
function onIsle(ctx: Ctx, isle: IsleDef, paint: () => void) {
  const s = isle.landR / SCENE_R
  ctx.save()
  ctx.translate(isle.cx, isle.cy)
  ctx.scale(s, s)
  paint()
  ctx.restore()
}

/** 岛上的柔和草地明暗补丁（确定性种子），代替旧版撒点。 */
function meadowPatches(ctx: Ctx, seed: number, rx: number, ry: number) {
  const rnd = mulberry32(seed)
  ctx.save()
  for (let i = 0; i < 9; i++) {
    ctx.globalAlpha = 0.14
    ctx.fillStyle = rnd() > 0.5 ? P('#c8f5a4') : P('#5aaa46')
    ctx.beginPath()
    ctx.ellipse((rnd() - 0.5) * rx * 1.5, (rnd() - 0.5) * ry * 1.4, rx * (0.14 + rnd() * 0.2), ry * (0.1 + rnd() * 0.16), 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/* ---- 场景部件：都画在设计坐标里，随岛一起缩放 ---- */

function isleTree(ctx: Ctx, x: number, y: number, s = 1, apples = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  softShadow(ctx, 0, 32, 22, 7, 0.2)
  cylinder(ctx, 0, 12, 4.5, 20, P('#c48955'))
  ball(ctx, -11, 6, 12, P('#3f9f38'))
  ball(ctx, 11, 7, 11, P('#348c32'))
  ball(ctx, 0, -3, 14.5, P('#6bcf55'))
  ball(ctx, -5, -8, 6.5, P('#98e184'))
  if (apples) {
    ball(ctx, -9, 4, 3, P('#e8453c'))
    ball(ctx, 8, 0, 2.8, P('#ef5548'))
    ball(ctx, 2, 10, 2.6, P('#e23b32'))
  }
  ctx.restore()
}

function isleBush(ctx: Ctx, x: number, y: number, s = 1, berries = false) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  softShadow(ctx, 0, 10, 18, 5.5, 0.16)
  ball(ctx, -8, 3, 8, P('#46a83c'))
  ball(ctx, 8, 3, 7.5, P('#3b9840'))
  ball(ctx, 0, -3, 9.5, P('#74d45c'))
  if (berries) {
    ball(ctx, -5, 0, 2, P('#ff8fb3'))
    ball(ctx, 5, -4, 1.9, P('#ffd257'))
    ball(ctx, 1, 4, 1.8, P('#fff8ec'))
  }
  ctx.restore()
}

function isleFlower(ctx: Ctx, x: number, y: number, color: string, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  for (const [px, py] of [
    [0, -2.6],
    [2.4, -0.7],
    [1.5, 2.1],
    [-1.5, 2.1],
    [-2.4, -0.7]
  ] as Array<[number, number]>) {
    ball(ctx, px, py, 1.9, color)
  }
  ball(ctx, 0, 0, 1.4, P('#ffd257'))
  ctx.restore()
}

/** 花丛（3~5 朵一组），比单朵更有场景感。 */
function flowerCluster(ctx: Ctx, x: number, y: number, colors: string[], s = 1) {
  const offsets: Array<[number, number]> = [
    [0, 0],
    [7, 3],
    [-7, 4],
    [3, -6],
    [-4, -5]
  ]
  offsets.slice(0, colors.length).forEach(([dx, dy], i) => isleFlower(ctx, x + dx * s, y + dy * s, colors[i], s))
}

/** 木牌立柱 + 圆角牌面。 */
function woodSign(ctx: Ctx, x: number, y: number, w: number, h: number, post: number) {
  softShadow(ctx, x, y + 2, w * 0.5, 4, 0.16)
  cylinder(ctx, x, y, 2.6, post, P('#e0b56a'))
  slab(ctx, x - w / 2, y - h, w, h, Math.min(6, h * 0.3), P('#fffaf0'), 3)
}

/** 矮木栅栏，给岛加一点生活气。 */
function fence(ctx: Ctx, x: number, y: number, n: number, gap = 9) {
  ctx.save()
  ctx.translate(x, y)
  for (let i = 0; i < n; i++) {
    const px = i * gap
    slab(ctx, px - 1.8, -11, 3.6, 13, 1.8, P('#fff1d4'), 2)
  }
  slab(ctx, -3, -8, (n - 1) * gap + 6, 2.6, 1.3, P('#f3d7a2'), 1.5)
  ctx.restore()
}

/** 每座岛登陆侧的小码头。中心落在沙椭圆边界上，一半搭沙、一半探进水面。 */
function isleDock(ctx: Ctx, x: number, y: number, rot: number, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.scale(s, s)
  slab(ctx, -13, -20, 26, 40, 5, P('#e0a45c'), 4)
  ctx.strokeStyle = 'rgba(120, 72, 32, 0.3)'
  ctx.lineWidth = 1.6
  for (const yy of [-10, 0, 10]) {
    ctx.beginPath()
    ctx.moveTo(-9, yy)
    ctx.lineTo(9, yy)
    ctx.stroke()
  }
  ball(ctx, -9, -16, 2.6, P('#8f5f33'))
  ball(ctx, 9, -16, 2.6, P('#8f5f33'))
  ctx.restore()
}

/** 岛上的奶油广场 + 从广场通往登陆侧的小路。dir 是登陆方位（单位向量）。 */
function plazaAndPath(ctx: Ctx, endX: number, endY: number, plazaRx: number, plazaRy: number) {
  clayRoad(ctx, `M 0 14 Q ${endX * 0.5} ${endY * 0.5 + 12} ${endX * 0.9} ${endY * 0.9}`, 13)
  softDisc(ctx, 0, 10, plazaRx, plazaRy, P('#fbf3dc'), P('#f3e2c0'))
}

/** 小船统一尺寸（设计坐标下约 18 宽），四座岛一致。 */
const BOAT_S = 0.062

/** 主岛四周的四座小岛：V1.0 轻拟物 3D 卡通，地标加大、构图成场景，坐标/碰撞不动。 */
export function drawSatelliteIslands(ctx: Ctx) {
  // 登陆方位：指向主岛南边岸点（归一化），码头/小路/小船都朝这一侧。
  const MAIN_SHORE = { x: 3290, y: 2695 }
  const dirOf = (isle: IsleDef) => {
    const dx = MAIN_SHORE.x - isle.cx
    const dy = MAIN_SHORE.y - isle.cy
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    // 射线与沙椭圆（中心 SAND_CY，半径 SAND_RX × SAND_RY）的交点参数
    const t = 1 / Math.hypot(ux / SAND_RX, uy / SAND_RY)
    return {
      x: ux,
      y: uy,
      dockX: ux * t,
      dockY: SAND_CY + uy * t,
      // 船停在码头外端再往外一点的水面上
      boatX: ux * (t + 26),
      boatY: SAND_CY + uy * (t + 26)
    }
  }
  const dockRot = (d: { x: number; y: number }) => Math.atan2(d.y, d.x) + Math.PI / 2
  /**
   * 码头 + 小船。沙椭圆很扁，正南/正北方向边界只有 ±84，
   * 所以登陆方位过于竖直时向水平方向掰一点，免得码头和船贴到岛的上下边缘。
   */
  const shoreOf = (isle: IsleDef) => {
    const raw = dirOf(isle)
    // 沙椭圆很扁（上下只有 ±78）：登陆方位太竖直时把纵向分量压到 0.62，
    // 横向补足，保留原来朝主岛的左右朝向，码头就不会挤在岛的上下尖端。
    const uy = Math.max(-0.62, Math.min(0.62, raw.y))
    const ux = Math.sign(raw.x || 1) * Math.sqrt(Math.max(0.04, 1 - uy * uy))
    const t = 1 / Math.hypot(ux / SAND_RX, uy / SAND_RY)
    const dockX = ux * t
    const dockY = SAND_CY + uy * t
    return { x: ux, y: uy, dockX, dockY, boatX: dockX + ux * 34, boatY: dockY + uy * 34 }
  }

  for (const isle of ISLES) {
    // 贝壳湾是沙岛，草地只留北边一条，所以基座不铺整片草。
    isleBase(ctx, isle.cx, isle.cy, isle.landR, isle.id === 'shell' ? 0 : isle.grassR)
  }

  /* ---- 识字岛：绘本小屋 + 「字」大木牌 + 苹果树 ---- */
  const hanzi = isleById('hanzi')
  onIsle(ctx, hanzi, () => {
    const d = shoreOf(hanzi)
    meadowPatches(ctx, 31, 74, 46)
    plazaAndPath(ctx, d.dockX, d.dockY, 48, 23)
    // 小屋主体：奶油墙、橙屋顶、青拱门、十字窗、花台
    ctx.save()
    ctx.translate(0, -8)
    ctx.scale(1.1, 1.1)
    softShadow(ctx, 0, 26, 44, 9, 0.2)
    slab(ctx, -36, -18, 72, 42, 10, P('#fff6ea'), 7)
    roof(ctx, -46, -46, 92, 30, P('#e07a4a'))
    archDoor(ctx, 8, -2, 18, 26, P('#3fb7ad'))
    ball(ctx, 22, 12, 2.2, P('#ffd257'))
    slab(ctx, -30, -10, 20, 16, 4, P('#c9ecff'), 2)
    ctx.strokeStyle = P('#c98a4b')
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(-20, -10)
    ctx.lineTo(-20, 6)
    ctx.moveTo(-30, -2)
    ctx.lineTo(-10, -2)
    ctx.stroke()
    slab(ctx, -32, 8, 24, 5, 2, P('#8ed36a'), 2)
    ball(ctx, -27, 7, 2.4, P('#ff8fb3'))
    ball(ctx, -20, 7, 2.4, P('#ffd257'))
    ball(ctx, -13, 7, 2.4, P('#fff8ec'))
    // 门前两级台阶
    slab(ctx, 4, 24, 26, 6, 3, P('#f3d7a2'), 3)
    slab(ctx, 7, 30, 20, 5, 2.5, P('#fff1d4'), 2)
    ctx.restore()
    // 「字」大木牌立在屋前左侧，不挡门
    woodSign(ctx, -42, 36, 30, 26, 20)
    ctx.fillStyle = P('#5b3a1e')
    ctx.font = '700 20px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('字', -42, 29)
    isleTree(ctx, -70, -12, 1.2, true)
    isleTree(ctx, 68, -16, 1.05)
    isleBush(ctx, -62, 12, 1.05, true)
    isleBush(ctx, 62, 14, 1)
    fence(ctx, 30, 40, 4, 9)
    flowerCluster(ctx, -24, 42, [P('#ff8fb3'), P('#ffd257'), P('#fff8ec')], 1.2)
    flowerCluster(ctx, 16, 46, [P('#b98ef0'), P('#ff8fb3')], 1.1)
    isleDock(ctx, d.dockX, d.dockY, dockRot(d), 1.1)
    drawClayBoat(ctx, d.boatX, d.boatY, BOAT_S)
  })

  /* ---- 拼音岛：声调大转盘 + ā á ǎ à 四色圆牌 ---- */
  const pinyin = isleById('pinyin')
  onIsle(ctx, pinyin, () => {
    const d = shoreOf(pinyin)
    meadowPatches(ctx, 47, 74, 46)
    plazaAndPath(ctx, d.dockX, d.dockY, 54, 26)
    // 中央大转盘：奶油底盘 + 蓝色 ā 主牌
    disc(ctx, 0, -2, 25, 25, P('#f0c48a'))
    disc(ctx, 0, -4, 21.5, 21.5, P('#fffaf0'))
    ctx.fillStyle = P('#1f4f86')
    ctx.font = '800 26px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('ā', 0, 5)
    // 四声圆牌环绕（á 粉 / ǎ 蓝 / à 黄 / a 绿）
    const tones: Array<[number, number, string, string]> = [
      [-32, -32, P('#ffd0dc'), 'á'],
      [32, -32, P('#c9ecff'), 'ǎ'],
      [-36, 28, P('#ffe08a'), 'à'],
      [36, 28, P('#b7f0a8'), 'a']
    ]
    for (const [x, y, c, t] of tones) {
      softShadow(ctx, x, y + 10, 11, 3.4, 0.16)
      ball(ctx, x, y, 11.5, c)
      ctx.fillStyle = P('#5b3a1e')
      ctx.font = '700 14px sans-serif'
      ctx.fillText(t, x, y + 5)
    }
    star(ctx, 0, -42, 5.5, P('#ffd257'))
    isleTree(ctx, -70, -14, 0.95)
    isleTree(ctx, 70, -12, 0.88)
    isleBush(ctx, -64, 10, 1, true)
    isleBush(ctx, 64, 12, 0.95)
    flowerCluster(ctx, -22, 46, [P('#ffd257'), P('#ff8fb3'), P('#fff8ec')], 1.05)
    flowerCluster(ctx, 22, 48, [P('#b98ef0'), P('#ffd257')], 1)
    isleDock(ctx, d.dockX, d.dockY, dockRot(d), 1.05)
    drawClayBoat(ctx, d.boatX, d.boatY, BOAT_S)
  })

  /* ---- 英语岛：A/B/C 字母大积木 + 小教室棚 ---- */
  const english = isleById('english')
  onIsle(ctx, english, () => {
    const d = shoreOf(english)
    meadowPatches(ctx, 59, 74, 46)
    plazaAndPath(ctx, d.dockX, d.dockY, 52, 25)
    // 后面一座小教室棚：青屋顶 + 奶油墙 + 拱门（先画，让积木压在它前面）
    ctx.save()
    ctx.translate(0, -36)
    ctx.scale(1.05, 1.05)
    softShadow(ctx, 0, 18, 32, 7, 0.18)
    slab(ctx, -26, -12, 52, 28, 8, P('#fff6ea'), 5)
    roof(ctx, -34, -32, 68, 22, P('#3ecfbf'))
    archDoor(ctx, -8, -2, 16, 18, P('#e85a4a'))
    slab(ctx, -22, -6, 12, 10, 3, P('#c9ecff'), 2)
    slab(ctx, 10, -6, 12, 10, 3, P('#c9ecff'), 2)
    ctx.restore()
    // 三块大字母积木（粉/蓝/黄），带厚度、错落成弧
    const block = (x: number, y: number, s: number, c: string, letter: string) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(s, s)
      softShadow(ctx, 0, 18, 17, 4.5, 0.2)
      slab(ctx, -16, -16, 32, 32, 8, c, 6)
      slab(ctx, -11, -11, 22, 22, 5, P('#fffaf0'), 2)
      ctx.fillStyle = P('#5b3a1e')
      ctx.font = '800 17px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(letter, 0, 6)
      ctx.restore()
    }
    block(-36, 4, 1.3, P('#ffd0dc'), 'A')
    block(2, -6, 1.45, P('#c9ecff'), 'B')
    block(38, 6, 1.25, P('#ffe08a'), 'C')
    star(ctx, -54, -34, 5.5, P('#ffd257'))
    star(ctx, 56, -30, 4.5, P('#ff9a5a'))
    isleTree(ctx, -72, -14, 1)
    isleTree(ctx, 72, -12, 0.9)
    isleBush(ctx, -62, 14, 1.05, true)
    isleBush(ctx, 62, 16, 1)
    flowerCluster(ctx, -20, 46, [P('#ff8fb3'), P('#ffd257')], 1.05)
    flowerCluster(ctx, 24, 48, [P('#fff8ec'), P('#b98ef0'), P('#ff8fb3')], 1)
    isleDock(ctx, d.dockX, d.dockY, dockRot(d), 1.05)
    drawClayBoat(ctx, d.boatX, d.boatY, BOAT_S)
  })

  /* ---- 贝壳湾：沙色为主，大贝壳 + 海星 + 遮阳伞 + 小沙堡 ---- */
  const shell = isleById('shell')
  onIsle(ctx, shell, () => {
    const d = shoreOf(shell)
    // 沙岛：中央浅沙活动场，草地退到北边一条
    softDisc(ctx, 0, 8, 84, 50, P('#fff1d4'), P('#f3d7a2'))
    softDisc(ctx, 0, -38, 56, 18, P('#b6ee8e'), P('#7ed15f'))
    // 大扇贝（扇形 + 放射纹）
    const shellFan = (x: number, y: number, s: number, c: string) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(s, s)
      softShadow(ctx, 0, 9, 17, 4.5, 0.18)
      paintPath(ctx, 'M -16 6 Q -18 -12 0 -14 Q 18 -12 16 6 Q 0 12 -16 6 Z', c, -18, -14, 36, 26)
      ctx.strokeStyle = shade(c, 0.2)
      ctx.lineWidth = 1.4
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        ctx.beginPath()
        ctx.moveTo(0, 7)
        ctx.lineTo(Math.sin(a) * 13, 7 - Math.cos(a) * 18)
        ctx.stroke()
      }
      ball(ctx, 0, 8, 3, tint(c, 0.3))
      ctx.restore()
    }
    shellFan(-26, 8, 1.5, P('#ffd0dc'))
    shellFan(14, 18, 1.2, P('#fff6ea'))
    shellFan(42, 0, 1, P('#c9ecff'))
    // 大海星 + 小海星
    star(ctx, -4, 40, 9, P('#ff9a5a'))
    star(ctx, 26, 42, 6, P('#f6a6d8'))
    star(ctx, 60, 28, 5, P('#ffd257'))
    // 沙滩遮阳伞（橙白条纹）
    ctx.save()
    ctx.translate(-62, 20)
    softShadow(ctx, 4, 16, 20, 5, 0.18)
    cylinder(ctx, 0, -20, 2.2, 34, P('#c48955'))
    ctx.beginPath()
    ctx.moveTo(-22, -18)
    ctx.quadraticCurveTo(0, -38, 22, -18)
    ctx.quadraticCurveTo(0, -12, -22, -18)
    ctx.closePath()
    ctx.fillStyle = P('#ff9a5a')
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-8, -21)
    ctx.quadraticCurveTo(0, -36, 8, -21)
    ctx.quadraticCurveTo(0, -17, -8, -21)
    ctx.closePath()
    ctx.fillStyle = P('#fff8ec')
    ctx.fill()
    ctx.restore()
    // 小沙堡：两座塔 + 城墙 + 小旗
    ctx.save()
    ctx.translate(-6, -14)
    softShadow(ctx, 0, 12, 22, 5, 0.18)
    slab(ctx, -16, -4, 32, 14, 3, P('#f3d7a2'), 3)
    cylinder(ctx, -14, -14, 5, 12, P('#fff1d4'))
    cylinder(ctx, 14, -14, 5, 12, P('#fff1d4'))
    cylinder(ctx, 0, -20, 5.5, 18, P('#fff1d4'))
    ctx.strokeStyle = P('#c48955')
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(0, -22)
    ctx.lineTo(0, -32)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, -32)
    ctx.lineTo(9, -29)
    ctx.lineTo(0, -26)
    ctx.closePath()
    ctx.fillStyle = P('#e85a4a')
    ctx.fill()
    ctx.restore()
    // 北边草地上的树和花
    isleTree(ctx, 34, -38, 0.85)
    isleBush(ctx, -30, -36, 0.8)
    isleFlower(ctx, 8, -34, P('#ff8fb3'), 1)
    isleFlower(ctx, 50, -34, P('#ffd257'), 1)
    // 桶和铲子
    ctx.save()
    ctx.translate(64, 10)
    softShadow(ctx, 0, 11, 8, 2.6, 0.18)
    cylinder(ctx, 0, 0, 6, 10, P('#5bb8f0'))
    disc(ctx, 0, 0, 6, 2.6, P('#8fd0ff'))
    ctx.restore()
    isleDock(ctx, d.dockX, d.dockY, dockRot(d), 1.05)
    drawClayBoat(ctx, d.boatX, d.boatY, BOAT_S)
  })
}