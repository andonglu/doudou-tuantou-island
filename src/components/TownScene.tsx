import { useEffect, useRef, useState } from 'react'
import { tileToWorld, worldToTile, HALF_H, HALF_W } from '../art/iso/grid'
import { mapCanvasSize, renderMap, type RenderAssets } from '../art/iso/render'
import { bakeGroundLayer, loadSprites } from '../art/iso/sprites'
import { TERRAIN_FALLBACK } from '../art/iso/terrain'
import { canStandAt, findPath, type GridPos } from '../game/pathfinding'
import { TOWN_01 } from '../game/maps/town01'
import { observeResize } from '../game/observeResize'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { speakCast } from '../game/castVoice'
import type { ModalKind } from '../game/types'

const MAP = TOWN_01
const SIZE = mapCanvasSize(MAP)

/** 行走速度（世界单位 / 秒）。 */
const SPEED = 150
/** 可交互判定半径（世界单位）。 */
const NEAR_RADIUS = 52

/** 建筑门口 → 现有玩法弹窗（§13.4：数据决定「点什么」，组件决定「怎么玩」）。 */
const BUILDING_MODAL: Record<string, ModalKind | undefined> = {
  b_home: 'cooking',
  b_school: 'letter',
  b_bakery: 'cooking',
  b_market: 'shop'
}

/** 场景内可交互物，统一用世界坐标做距离判定。 */
interface NearThing {
  kind: 'item' | 'building' | 'npc'
  id: string
  label: string
  x: number
  y: number
}

/** 把地图数据展开成可交互物列表（模块加载时算一次）。 */
const THINGS: NearThing[] = [
  ...MAP.interactive.map((it) => {
    const w = tileToWorld(it.tx, it.ty)
    return { kind: 'item' as const, id: it.id, label: it.vocabularyIds[0], x: w.x + (it.ox ?? 0) * HALF_W, y: w.y + (it.oy ?? 0) * HALF_H }
  }),
  ...MAP.landmarks
    .filter((l) => l.id.startsWith('b_'))
    .map((l) => {
      const w = tileToWorld(l.tx, l.ty)
      return { kind: 'building' as const, id: l.id, label: l.name, x: w.x, y: w.y }
    }),
  ...MAP.npcs.map((n) => {
    const w = tileToWorld(n.tx, n.ty)
    return { kind: 'npc' as const, id: n.id, label: n.name, x: w.x, y: w.y }
  })
]

function nearestThing(x: number, y: number): NearThing | null {
  let best: NearThing | null = null
  let bestD = NEAR_RADIUS
  for (const t of THINGS) {
    const d = Math.hypot(t.x - x, t.y - y)
    if (d < bestD) {
      bestD = d
      best = t
    }
  }
  return best
}

/**
 * 等距小镇场景（V2.0 §9 / §13）——「暖暖小镇」运行时。
 *
 * 静态骨架：加载贴图 → 烘焙地面 → 渲染一张完整地图。
 * 移动 / 交互在后续步骤加入。
 */
export default function TownScene() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [scale, setScale] = useState(1)
  const [ready, setReady] = useState(false)
  const [nearLabel, setNearLabel] = useState<string | null>(null)
  const assetsRef = useRef<RenderAssets | null>(null)

  useEffect(() => {
    let alive = true
    loadSprites().then((sprites) => {
      if (!alive) return
      const grounds = new Map()
      grounds.set(MAP.mapId, bakeGroundLayer(MAP, sprites, SIZE, TERRAIN_FALLBACK))
      assetsRef.current = { sprites, grounds, layerOffset: { x: SIZE.offsetX, y: SIZE.offsetY } }
      setReady(true)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const calc = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (w > 0 && h > 0) setScale(Math.max(0.6, Math.min(w / SIZE.width, h / SIZE.height) * 0.96))
    }
    calc()
    return observeResize(el, calc)
  }, [])

  // 主循环：移动 + 交互 + 每帧渲染
  useEffect(() => {
    if (!ready || !canvasRef.current || !assetsRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!
    const assets = assetsRef.current

    canvas.width = SIZE.width
    canvas.height = SIZE.height

    const start = tileToWorld(MAP.spawn.tx, MAP.spawn.ty)
    const pos = { x: start.x, y: start.y }
    let path: GridPos[] = []
    let near: NearThing | null = null
    const keys = new Set<string>()

    const setNear = (n: NearThing | null) => {
      if (near?.id === n?.id) return
      near = n
      setNearLabel(n ? n.label : null)
    }

    const interact = () => {
      if (useUi.getState().modal || !near) return
      if (near.kind === 'npc') {
        void speakCast('doudou', near.id === 'npc_tuantuan' ? 'Woof woof! I am TuanTuan.' : 'Hello! I am Doudou.')
        return
      }
      if (near.kind === 'building') {
        const modal = BUILDING_MODAL[near.id]
        if (modal) {
          sfx.open()
          useUi.getState().open(modal)
        }
        return
      }
      // 学习物品：走「答题奖励」通用入口——自带每日题数上限与经验上限（家长可控，§防沉迷）
      const r = useSave.getState().rewardQuestion()
      if (r.rewarded) {
        sfx.correct()
        useUi.getState().showToast(`学会啦！${near.label}  +${r.xp} 经验`)
      } else {
        sfx.click()
        useUi.getState().showToast(`今天的单词都学完啦，明天再来找 ${near.label} 吧～`)
      }
      void speakCast('doudou', near.label)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (useUi.getState().modal) return
      const rect = canvas.getBoundingClientRect()
      const sx = (e.clientX - rect.left) / scale
      const sy = (e.clientY - rect.top) / scale
      const target = worldToTile(sx - SIZE.offsetX, sy - SIZE.offsetY)
      path = findPath(MAP.walkable, MAP.cols, MAP.rows, worldToTile(pos.x, pos.y), target)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
      if (useUi.getState().modal) return
      keys.add(k)
      if (k === 'e' || k === 'enter' || k === ' ') interact()
    }
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
    const onBlur = () => keys.clear()
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)

    let raf = 0
    let last = performance.now()
    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000))
      last = ts
      const modalOpen = useUi.getState().modal !== null
      if (modalOpen) {
        keys.clear()
        path = []
      } else {
        // 1) 键盘：世界坐标方向，受 walkable 约束（§9.3）
        let vx = 0
        let vy = 0
        if (keys.has('arrowleft') || keys.has('a')) vx -= 1
        if (keys.has('arrowright') || keys.has('d')) vx += 1
        if (keys.has('arrowup') || keys.has('w')) vy -= 1
        if (keys.has('arrowdown') || keys.has('s')) vy += 1
        if (vx !== 0 || vy !== 0) {
          path = []
          const len = Math.hypot(vx, vy) || 1
          const nx = pos.x + (vx / len) * SPEED * dt
          const ny = pos.y + (vy / len) * SPEED * dt
          const t = worldToTile(nx, ny)
          if (canStandAt(MAP.walkable, MAP.cols, MAP.rows, t.tx, t.ty)) {
            pos.x = nx
            pos.y = ny
          }
        } else if (path.length) {
          // 2) 路径跟随：朝路径首格的格心走，到达后弹出下一格
          const next = tileToWorld(path[0].tx, path[0].ty)
          const dx = next.x - pos.x
          const dy = next.y - pos.y
          const dist = Math.hypot(dx, dy)
          if (dist < 4) {
            path.shift()
          } else {
            const move = Math.min(dist, SPEED * dt)
            pos.x += (dx / dist) * move
            pos.y += (dy / dist) * move
          }
        }
        setNear(nearestThing(pos.x, pos.y))
      }

      // 3) 渲染：整帧重绘，玩家实时位置参与深度排序（§9.1）
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, SIZE.width, SIZE.height)
      ctx.translate(SIZE.offsetX, SIZE.offsetY)
      renderMap(ctx, MAP, assets, { overlay: true, player: pos, highlight: near?.kind === 'item' ? near.id : undefined })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [ready, scale])

  return (
    <div className="stage-wrap" ref={wrapRef}>
      <div className="town-stage">
        <canvas
          ref={canvasRef}
          className="town-canvas"
          style={{ width: SIZE.width * scale, height: SIZE.height * scale }}
        />
        <div className="town-name">{MAP.name}</div>
        <div className="town-prompt" hidden={!nearLabel}>
          {nearLabel ? `${nearLabel} · 按 E 互动` : ''}
        </div>
      </div>
    </div>
  )
}
