import { useEffect, useMemo, useRef, useState } from 'react'
import { tileToWorld, worldToTile, HALF_H, HALF_W } from '../art/iso/grid'
import { mapCanvasSize, renderMap, type RenderAssets } from '../art/iso/render'
import { bakeGroundLayer, loadSprites } from '../art/iso/sprites'
import { TERRAIN_FALLBACK } from '../art/iso/terrain'
import { canStandAt, findPath, type GridPos } from '../game/pathfinding'
import { MAP_BY_PLACE } from '../game/maps/index'
import type { MapDef, PropDef } from '../game/maps/types'
import { observeResize } from '../game/observeResize'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { speakCast } from '../game/castVoice'
import { levelForXp } from '../game/economy'
import { ISLES, type PlaceId } from '../game/world'
import { INTERACTIVE } from '../game/cast'
import type { ModalKind } from '../game/types'

/** 行走速度（世界单位 / 秒）。 */
const SPEED = 150
/** 可交互判定半径（世界单位）。 */
const NEAR_RADIUS = 52
/** 航行过渡时长（秒）：开船 → 淡出 → 切图 → 淡入。 */
const VOYAGE_SECONDS = 1.6

/** 建筑门口 → 现有玩法弹窗（town_01 用的固定映射；V2.1 地图改用 BuildingDef.hotspot）。 */
const BUILDING_MODAL: Record<string, ModalKind | undefined> = {
  b_home: 'cooking',
  b_school: 'letter',
  b_bakery: 'cooking',
  b_market: 'shop'
}

/** 场景内可交互物，统一用世界坐标做距离判定。 */
interface NearThing {
  kind: 'item' | 'building' | 'npc' | 'hotspot'
  id: string
  label: string
  x: number
  y: number
  /** V2.1 数据驱动热点：modal / story / realm / needLevel（§13.4） */
  hotspot?: PropDef['hotspot']
}

/** 把地图数据展开成可交互物列表（随地图变化重新计算）。 */
function buildThings(map: MapDef): NearThing[] {
  return [
    ...map.interactive.map((it) => {
      const w = tileToWorld(it.tx, it.ty)
      return { kind: 'item' as const, id: it.id, label: it.vocabularyIds[0], x: w.x + (it.ox ?? 0) * HALF_W, y: w.y + (it.oy ?? 0) * HALF_H }
    }),
    // V2.1：带 hotspot 的道具（宝箱 / 桥 / 故事点 / 棋盘…）
    ...map.props
      .filter((p) => p.hotspot)
      .map((p) => {
        const w = tileToWorld(p.tx, p.ty)
        return { kind: 'hotspot' as const, id: p.id, label: p.hotspot!.label, x: w.x + (p.ox ?? 0) * HALF_W, y: w.y + (p.oy ?? 0) * HALF_H, hotspot: p.hotspot }
      }),
    ...map.landmarks
      .filter((l) => l.id.startsWith('b_'))
      .map((l) => {
        const w = tileToWorld(l.tx, l.ty)
        const b = map.buildings.find((x) => x.id === l.id)
        return { kind: 'building' as const, id: l.id, label: b?.hotspot?.label ?? l.name, x: w.x, y: w.y, hotspot: b?.hotspot }
      }),
    ...map.npcs.map((n) => {
      const w = tileToWorld(n.tx, n.ty)
      return { kind: 'npc' as const, id: n.id, label: n.name, x: w.x, y: w.y }
    })
  ]
}

function nearestThing(things: NearThing[], x: number, y: number): NearThing | null {
  let best: NearThing | null = null
  let bestD = NEAR_RADIUS
  for (const t of things) {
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
 * V2.1：按 useSave.place 切换主岛 / 四座小岛地图，热点全部由地图数据的 hotspot 字段驱动。
 */
export default function TownScene() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [scale, setScale] = useState(1)
  const [ready, setReady] = useState(false)
  const [nearLabel, setNearLabel] = useState<string | null>(null)
  const assetsRef = useRef<RenderAssets | null>(null)
  const place = useSave((s) => s.place)
  const MAP = useMemo(() => MAP_BY_PLACE[place] ?? MAP_BY_PLACE.main, [place])
  const SIZE = useMemo(() => mapCanvasSize(MAP), [MAP])
  const THINGS = useMemo(() => buildThings(MAP), [MAP])
  /** 航行过渡：开船 → 淡出 → 切图 → 淡入（等距版没有海上航线，用过渡动画代替原版 Scene 的航线飞行）。 */
  const [sailing, setSailing] = useState(false)
  /**
   * 最近一次坐船抵达的目的地。主循环重建时若 landedRef.current === place，就从 landing（码头）起步，
   * 否则从 spawn（家）起步。对应原版 Scene.tsx 的 landingPoint 语义。
   *
   * 不「读后即清」：切图后 scale 会再变一次、主循环会重建第二次，清空会让第二次退回 spawn。
   * 保持幂等——只要还在这张图里，重建多少次都落在码头。刷新页面后 ref 归零，自然回出生点。
   */
  const landedRef = useRef<PlaceId | null>(null)

  useEffect(() => {
    let alive = true
    setReady(false)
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
  }, [MAP, SIZE])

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
  }, [SIZE])

  // 主循环：移动 + 交互 + 每帧渲染
  useEffect(() => {
    if (!ready || !canvasRef.current || !assetsRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!
    const assets = assetsRef.current

    canvas.width = SIZE.width
    canvas.height = SIZE.height

    // 坐船抵达：从下船点（码头）起步；否则从出生点（家）起步（幂等，见 landedRef 注释）
    const startTile = landedRef.current === place ? (MAP.landing ?? MAP.spawn) : MAP.spawn
    const start = tileToWorld(startTile.tx, startTile.ty)
    const pos = { x: start.x, y: start.y }
    let path: GridPos[] = []
    let near: NearThing | null = null
    const keys = new Set<string>()
    const sail = { current: null as { dest: PlaceId; t: number } | null }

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
      // V2.1 数据驱动热点：等级门禁 → realm / story / modal（types.ts §13.4：needLevel 对所有热点生效）
      const h = near.hotspot
      if (h) {
        if (h.needLevel) {
          const lv = levelForXp(useSave.getState().xp)
          if (lv < h.needLevel) {
            sfx.wrong()
            useUi.getState().showToast(`${h.label}要 ${h.needLevel} 级才能解锁哦，继续加油攒经验吧！`)
            return
          }
        }
        if (h.realm) {
          sfx.open()
          useUi.getState().setRealm(h.realm)
          return
        }
        if (h.story) {
          sfx.open()
          useUi.getState().openStory(h.story)
          return
        }
        if (h.modal) {
          sfx.open()
          useUi.getState().open(h.modal)
          return
        }
      }
      // town_01 兼容：没有 hotspot 字段的建筑走旧的固定映射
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
      // 航行请求：与原版 Scene 的时序一致（先清请求再启动），过渡期间屏蔽移动与交互
      const voyageTo = useUi.getState().voyageTo
      if (voyageTo && !sail.current && voyageTo !== useSave.getState().place) {
        useUi.getState().clearVoyageRequest()
        keys.clear()
        path = []
        sail.current = { dest: voyageTo, t: 0 }
        setSailing(true)
      }
      if (sail.current) {
        keys.clear()
        path = []
        const s = sail.current
        s.t += dt / VOYAGE_SECONDS
        if (s.t >= 1) {
          const dest = s.dest
          sail.current = null
          // 先记「坐船抵达」再切图：主循环重建时会读到它，从码头起步
          landedRef.current = dest
          useSave.getState().setPlace(dest)
          setSailing(false)
          const arrived = dest === 'main' ? '主岛' : ISLES.find((isle) => isle.id === dest)?.name ?? '小岛'
          useUi.getState().showToast(`船靠岸啦，这里是${arrived}！`)
          void speakCast('doudou', INTERACTIVE.arrive)
        }
      }
      if (modalOpen || sail.current) {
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
        setNear(nearestThing(THINGS, pos.x, pos.y))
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
  }, [ready, scale, MAP, SIZE])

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
        {sailing && <div className="town-sail-fade" aria-hidden="true" />}
      </div>
    </div>
  )
}
