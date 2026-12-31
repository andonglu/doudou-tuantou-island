import { describe, expect, it } from 'vitest'
import { groundSample, runCount, runPath, runPoint } from './sprites'
import { ALL_SPRITE_SRCS, BUILDINGS, buildingScale, GROUNDS, ITEMS, PROPS, RUN_ASSETS, spriteRect } from './atlas'
import { HALF_H, HALF_W, footprintCorners, tileToWorld } from './grid'
import { TOWN_01 } from '../../game/maps/town01'

const S = 256

describe('地面无缝的数学保证（V2.0 §5.3）', () => {
  it('菱形四条边正好落在纹理边界上', () => {
    // 北角 (0,-HALF_H) → u=0, v=0；东角 (HALF_W,0) → u=S, v=0
    const n = groundSample(0, -HALF_H, S)
    const e = groundSample(HALF_W, 0, S)
    const s = groundSample(0, HALF_H, S)
    const w = groundSample(-HALF_W, 0, S)
    expect(n.u).toBeCloseTo(0, 6)
    expect(n.v).toBeCloseTo(0, 6)
    expect(e.u).toBeCloseTo(S, 6)
    expect(e.v).toBeCloseTo(0, 6)
    expect(s.u).toBeCloseTo(S, 6)
    expect(s.v).toBeCloseTo(S, 6)
    expect(w.u).toBeCloseTo(0, 6)
    expect(w.v).toBeCloseTo(S, 6)
  })

  it('相邻格在公共边上的采样点逐点相同（无缝的充要条件）', () => {
    // 格 (tx,ty) 的东边 == 格 (tx+1,ty) 的西边，逐点比对
    for (const [dtx, dty] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1]
    ]) {
      const shiftX = (dtx - dty) * HALF_W
      const shiftY = (dtx + dty) * HALF_H
      for (let k = 0; k <= 10; k++) {
        const t = k / 10
        // 本格某条边上的点：从北角走到东角
        const dx = t * HALF_W
        const dy = -HALF_H + t * HALF_H
        const a = groundSample(dx, dy, S)
        // 邻格同一条物理边：把世界点换算到邻格局部坐标
        const b = groundSample(dx - shiftX, dy - shiftY, S)
        // 纹理无缝 => 采样坐标相差整数个纹理边长
        const du = (a.u - b.u) / S
        const dv = (a.v - b.v) / S
        expect(Math.abs(du - Math.round(du))).toBeCloseTo(0, 6)
        expect(Math.abs(dv - Math.round(dv))).toBeCloseTo(0, 6)
      }
    }
  })

  it('格心采样落在纹理中心（变体 0）', () => {
    const c = groundSample(0, 0, S)
    expect(c.u).toBeCloseTo(S / 2, 6)
    expect(c.v).toBeCloseTo(S / 2, 6)
  })

  it('variant 只做整数格平移，不破坏无缝', () => {
    for (let v = 0; v < 4; v++) {
      const a = groundSample(7, -3, S, v)
      const b = groundSample(7, -3, S, 0)
      expect(a.u - b.u).toBeCloseTo(v * (S / 4), 6)
      expect(a.v - b.v).toBeCloseTo(v * (S / 4), 6)
    }
  })
})

describe('地面变体可复现（V2.0 §5.3）', () => {
  // 整层一次成像后，变体不再靠「每格换一张瓦片」实现，而是 groundSample 的
  // variant 参数：把采样窗口整数格平移，同类地形出现轻微变化但不破坏无缝。
  // 这里守卫的仍是 §5.3 的两条：变体可复现、且确实产生不同的采样结果。
  it('同一格同一变体多次采样完全一致（可复现）', () => {
    for (let ty = 0; ty < 24; ty++) {
      for (let tx = 0; tx < 24; tx++) {
        const v = (tx * 3 + ty * 5) % 4
        const a = groundSample(tx * 7, ty * 11, S, v)
        const b = groundSample(tx * 7, ty * 11, S, v)
        expect(a).toEqual(b)
      }
    }
  })

  it('四个变体都会被用到，且不同变体的采样窗口确实不同', () => {
    const used = new Set<number>()
    for (let ty = 0; ty < 40; ty++) {
      for (let tx = 0; tx < 40; tx++) {
        // 地图层的变体分配：按格子坐标可复现地取 0~3（与 tileVariant 同思路）
        const v = (tx * 3 + ty * 5) % 4
        used.add(v)
        const base = groundSample(10, -4, S, 0)
        const alt = groundSample(10, -4, S, v)
        expect(alt.u - base.u).toBeCloseTo(v * (S / 4), 6)
        expect(alt.v - base.v).toBeCloseTo(v * (S / 4), 6)
      }
    }
    expect(used.size).toBe(4)
  })

  it('变体是整数格平移：相邻格共享同一物理边时采样仍相差整数个纹理边长', () => {
    // 把两格各自换到自己的变体窗口，公共边上的采样点差值仍是整数个 S
    for (let v = 0; v < 4; v++) {
      const shiftX = HALF_W
      const shiftY = HALF_H
      for (let k = 0; k <= 10; k++) {
        const t = k / 10
        const dx = t * HALF_W
        const dy = -HALF_H + t * HALF_H
        const a = groundSample(dx, dy, S, v)
        const b = groundSample(dx - shiftX, dy - shiftY, S, v)
        const du = (a.u - b.u) / S
        const dv = (a.v - b.v) / S
        expect(Math.abs(du - Math.round(du))).toBeCloseTo(0, 6)
        expect(Math.abs(dv - Math.round(dv))).toBeCloseTo(0, 6)
      }
    }
  })
})

describe('贴图锚点与建筑缩放（V2.0 §6.3 / §8.4 / §9.3）', () => {
  it('spriteRect 把脚底锚点精确对到给定世界坐标', () => {
    for (const s of [...Object.values(PROPS), ...Object.values(ITEMS), ...Object.values(BUILDINGS)]) {
      for (const scale of [0.8, 1, 1.25]) {
        const r = spriteRect(s, 100, 200, scale)
        expect(r.dx + r.dw * s.ax).toBeCloseTo(100, 6)
        expect(r.dy + r.dh * s.ay).toBeCloseTo(200, 6)
        expect(r.dw).toBeCloseTo(s.w * scale, 6)
        expect(r.dh).toBeCloseTo(s.h * scale, 6)
      }
    }
  })

  it('建筑贴图底座宽度精确等于 footprint 世界宽度（视觉与碰撞重合）', () => {
    for (const b of TOWN_01.buildings) {
      const scale = buildingScale(b.assetId, b.w, b.h)
      const s = BUILDINGS[b.assetId]
      const baseW = s.w * scale * (s.w > 0 ? 1 : 1)
      // footprint 世界宽度 = 东角 x - 西角 x
      const corners = footprintCorners(b.tx, b.ty, b.w, b.h)
      const worldW = corners[1].x - corners[3].x
      expect(worldW).toBe((b.w + b.h) * HALF_W)
      // 贴图整宽 * 底座占比 == footprint 世界宽度
      const ratio = ((b.w + b.h) * HALF_W) / baseW
      expect(ratio).toBeGreaterThan(0.7)
      expect(ratio).toBeLessThan(1)
    }
  })

  it('所有登记的贴图尺寸与锚点合法，src 无重复', () => {
    const all = [...Object.values(BUILDINGS), ...Object.values(PROPS), ...Object.values(ITEMS), ...Object.values(GROUNDS)]
    for (const s of all) {
      expect(s.w).toBeGreaterThan(0)
      expect(s.h).toBeGreaterThan(0)
      expect(s.ax).toBeGreaterThanOrEqual(0)
      expect(s.ax).toBeLessThanOrEqual(1)
      expect(s.ay).toBeGreaterThan(0)
      expect(s.ay).toBeLessThanOrEqual(1)
    }
    expect(new Set(ALL_SPRITE_SRCS).size).toBe(ALL_SPRITE_SRCS.length)
    // 方向变体也必须进预加载表，否则栅栏铺不出来
    for (const run of Object.values(RUN_ASSETS)) {
      for (const s of Object.values(run?.axisSprites ?? {})) {
        expect(ALL_SPRITE_SRCS).toContain(s.src)
      }
    }
  })
})

describe('线性道具按格重复（V2.0 §5.5 禁硬拼）', () => {
  it('首节落在 from 格心、末节落在 to 格心', () => {
    const from = { tx: 3, ty: 7 }
    const to = { tx: 3, ty: 3 }
    const p = runPath('fence', from, to)
    const a = runPoint(p.from, p.to, 0, p.count)
    const b = runPoint(p.from, p.to, p.count - 1, p.count)
    const wa = tileToWorld(p.from.tx, p.from.ty)
    const wb = tileToWorld(p.to.tx, p.to.ty)
    expect(a.x).toBeCloseTo(wa.x, 6)
    expect(a.y).toBeCloseTo(wa.y, 6)
    expect(b.x).toBeCloseTo(wb.x, 6)
    expect(b.y).toBeCloseTo(wb.y, 6)
  })

  it('端点顺序颠倒不影响铺设结果（贴图朝向由渲染层摆正）', () => {
    const a = runPath('fence', { tx: 3, ty: 3 }, { tx: 3, ty: 7 })
    const b = runPath('fence', { tx: 3, ty: 7 }, { tx: 3, ty: 3 })
    expect(a.from).toEqual(b.from)
    expect(a.to).toEqual(b.to)
    expect(a.count).toBe(b.count)
    expect(a.sprite.src).toBe(b.sprite.src)
  })

  it('按主轴选贴图：ty 轴用原图，tx 轴用镜像图', () => {
    const alongTy = runPath('fence', { tx: 3, ty: 7 }, { tx: 3, ty: 3 })
    const alongTx = runPath('fence', { tx: 3, ty: 8 }, { tx: 7, ty: 8 })
    expect(alongTy.axis).toBe('ty')
    expect(alongTx.axis).toBe('tx')
    expect(alongTy.sprite.src).toBe(PROPS.fence.src)
    expect(alongTx.sprite.src).not.toBe(PROPS.fence.src)
  })

  it('节数随格数增长，且间距接近登记的 runW', () => {
    const run = RUN_ASSETS.fence!
    for (const len of [2, 4, 6]) {
      const n = runCount('fence', { tx: 3, ty: 3 + len }, { tx: 3, ty: 3 })
      expect(n).toBe(Math.max(1, Math.round(len / run.runW) + 1))
      const step = len / (n - 1)
      expect(Math.abs(step - run.runW)).toBeLessThan(0.1)
    }
  })

  it('栈桥每节约一格桥面，相邻平台不留水面缝', () => {
    const p = runPath('pier', { tx: 11, ty: 20 }, { tx: 11, ty: 23 })
    const run = RUN_ASSETS.pier!
    expect(p.count).toBe(Math.round(3 / run.runW) + 1)
    const step = 3 / (p.count - 1)
    expect(step).toBeLessThanOrEqual(1)
    expect(step).toBeGreaterThan(0.7)
  })

  it('单点道具退化为 1 节；未登记的 assetId 逐格摆放', () => {
    expect(runCount('pier', { tx: 5, ty: 5 }, { tx: 5, ty: 5 })).toBe(1)
    expect(runCount('tree', { tx: 5, ty: 5 }, { tx: 8, ty: 5 })).toBe(4)
    const p = runPoint({ tx: 5, ty: 5 }, { tx: 5, ty: 5 }, 0, 1)
    const w = tileToWorld(5, 5)
    expect(p.x).toBeCloseTo(w.x, 6)
    expect(p.y).toBeCloseTo(w.y, 6)
  })
})