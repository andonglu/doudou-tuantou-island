import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import Girl from './Girl'
import Dog from './Dog'
import SceneArt from './SceneArt'
import RideBoat from './RideBoat'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { observeResize } from '../game/observeResize'
import { levelForXp } from '../game/economy'
import { LIBRARY_UNLOCK_LEVEL, OUTER_UNLOCK_LEVEL, UNDESEA_UNLOCK_LEVEL } from '../game/content'
import type { ModalKind, RealmKind, StoryId } from '../game/types'
import {
  ISLES,
  VIEW_H,
  VIEW_W,
  WORLD_H,
  WORLD_W,
  coreToWorld,
  islandToWorld,
  landingPoint,
  walkBounds
} from '../game/world'
import { easeVoyage, pathLength, voyageAlong, voyagePath } from '../game/voyage'
import { isSand } from '../game/terrain'
import { PAW_LIFE_MS, pawOpacity, pushPrint, type PawPrint } from '../game/paws'
import { INTERACTIVE } from '../game/cast'
import { playBark, speakCast } from '../game/castVoice'

const SPEED = 290

interface HotspotDef {
  id: string
  x: number
  y: number
  label: string
  icon: string
  modal?: Exclude<ModalKind, null>
  realm?: Exclude<RealmKind, 'island'>
  needLevel?: number
  story?: StoryId
  note?: string
}

const at = (x: number, y: number) => islandToWorld(x, y)

const HOTSPOTS: HotspotDef[] = [
  { id: 'chest', ...at(258, 566), label: '金币宝箱', icon: '🎁', modal: 'chest' },
  { id: 'cook', ...at(337, 302), label: '回家做饭', icon: '🍲', modal: 'cooking' },
  { id: 'pet', ...at(1113, 302), label: '团团的家', icon: '🏠', modal: 'pet' },
  { id: 'whack', ...at(1064, 576), label: '敲蘑菇', icon: '🍄', modal: 'whack' },
  { id: 'undersea', ...at(640, 614), label: '海底世界', icon: '🌊', modal: 'undersea', needLevel: UNDESEA_UNLOCK_LEVEL },
  { id: 'fishing', ...at(486, 654), label: '钓鱼答题', icon: '🎣', modal: 'fishing' },
  { id: 'frisbee', ...at(895, 652), label: '玩飞盘', icon: '🥏', modal: 'frisbee' },
  { id: 'library', ...at(566, 250), label: '树屋图书馆', icon: '📚', modal: 'library', note: '乘法10级' },
  { id: 'bridge', ...at(90, 336), label: '西边的桥', icon: '🌉', realm: 'outside', needLevel: OUTER_UNLOCK_LEVEL },
  { id: 'count', ...coreToWorld(2040, 700), label: '数一数', icon: '🔢', modal: 'count' },
  { id: 'time', ...coreToWorld(1180, 150), label: '认时间', icon: '🕐', modal: 'time' },
  { id: 'money', ...coreToWorld(250, 1160), label: '认人民币', icon: '🪙', modal: 'money' },
  { id: 'division', ...coreToWorld(1900, 1120), label: '分一分', icon: '➗', modal: 'division' },
  { id: 'story-morning', ...coreToWorld(700, 180), label: '豆豆的早晨', icon: '💬', modal: 'story', story: 'morning' },
  { id: 'story-orchard', ...coreToWorld(2060, 540), label: '果园故事', icon: '💬', modal: 'story', story: 'orchard' },
  { id: 'story-beach', ...coreToWorld(420, 1100), label: '沙滩故事', icon: '💬', modal: 'story', story: 'beach' },
  { id: 'story-bridge', ...coreToWorld(200, 640), label: '桥边故事', icon: '💬', modal: 'story', story: 'bridge' },
  { id: 'story-nap', ...coreToWorld(1760, 380), label: '团团午睡', icon: '💬', modal: 'story', story: 'nap' },
  { id: 'garden', ...coreToWorld(430, 1000), label: '种菜', icon: '🥕', modal: 'garden' },
  { id: 'nutrition', ...coreToWorld(590, 930), label: '营养王国', icon: '🍎', modal: 'nutrition' },
  { id: 'match', ...coreToWorld(1860, 500), label: '消消乐', icon: '🍎', modal: 'match' },
  { id: 'flip-match', ...coreToWorld(1760, 980), label: '翻牌配对', icon: '🃏', modal: 'flip-match' },
  { id: 'flight-chess', ...coreToWorld(720, 1070), label: '飞行棋', icon: '🎲', modal: 'flight-chess' },
  { id: 'boat-main', ...coreToWorld(820, 1236), label: '坐船出海', icon: '⛵', modal: 'boat' },
  { id: 'hanzi', x: ISLES[0].cx, y: ISLES[0].cy - 8, label: '认字', icon: '📖', modal: 'hanzi' },
  { id: 'pinyin', x: ISLES[1].cx, y: ISLES[1].cy - 6, label: '拼音', icon: '🔤', modal: 'pinyin' },
  { id: 'english', x: ISLES[2].cx, y: ISLES[2].cy - 6, label: '字母', icon: '🅰️', modal: 'letter' },
  { id: 'shell-story', x: ISLES[3].cx, y: ISLES[3].cy - 4, label: '贝壳湾', icon: '🐚', modal: 'story', story: 'shell' },
  ...ISLES.map((isle) => ({
    id: `boat-${isle.id}`,
    x: isle.cx + isle.walkR * 0.35,
    y: isle.cy + isle.walkR * 0.35,
    label: '坐船',
    icon: '⛵',
    modal: 'boat' as const
  }))
]

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export default function Scene() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const calc = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (w > 0 && h > 0) {
        const base = Math.min(w / VIEW_W, h / VIEW_H) * 0.985
        // 手机竖屏等窄视口下，16:9 舞台按宽度缩放会太小人看不见；按屏幕高度适度放大镜头（仍等比，不变形）。
        setScale(w < 760 ? Math.max(base, Math.min(0.68, (h / VIEW_H) * 0.6)) : base)
      }
    }
    calc()
    return observeResize(el, calc)
  }, [])

  const place = useSave((s) => s.place ?? 'main')
  const start = place === 'main' ? islandToWorld(640, 478) : landingPoint(place)
  const [pos, setPos] = useState({ x: start.x, y: start.y })
  const [dogPos, setDogPos] = useState({ x: start.x - 124, y: start.y + 20 })
  const [facing, setFacing] = useState<1 | -1>(1)
  const [dogFacing, setDogFacing] = useState<1 | -1>(1)
  const [walking, setWalking] = useState(false)
  const [dogWalking, setDogWalking] = useState(false)
  const [sailing, setSailing] = useState(false)
  const [nearId, setNearId] = useState<string | null>(null)
  const [prints, setPrints] = useState<PawPrint[]>([])
  const [bubble, setBubble] = useState<{ text: string; who: 'doudou' | 'tuantuan'; x: number; y: number } | null>(null)
  const bubbleTimer = useRef<number | null>(null)
  const lastGirlLine = useRef(-1)
  const [, setPawTick] = useState(0)

  const posRef = useRef(pos)
  const dogPosRef = useRef(dogPos)
  const facingRef = useRef<1 | -1>(1)
  const dogFacingRef = useRef<1 | -1>(-1)
  const nearRef = useRef<string | null>(null)
  const keysRef = useRef<Set<string>>(new Set())
  const boundsRef = useRef(walkBounds(place))
  const printsRef = useRef<PawPrint[]>([])
  const sailRef = useRef<{ path: { x: number; y: number }[]; dest: typeof place; t: number; seconds: number } | null>(null)
  boundsRef.current = walkBounds(place)
  const seenPlace = useRef(place)
  useEffect(() => {
    if (seenPlace.current === place) return
    seenPlace.current = place
    if (sailRef.current) return
    const next = landingPoint(place)
    posRef.current = next
    dogPosRef.current = { x: next.x + 64, y: next.y + 12 }
    setPos(next)
    setDogPos({ x: next.x + 64, y: next.y + 12 })
  }, [place])
  const targetRef = useRef<{ x: number; y: number } | null>(null)
  const lastEmit = useRef({
    x: pos.x,
    y: pos.y,
    dx: dogPos.x,
    dy: dogPos.y,
    f: 1 as 1 | -1,
    d: -1 as 1 | -1,
    walk: false,
    dwalk: false
  })

  const open = useUi((s) => s.open)
  const xp = useSave((s) => s.xp)

  useEffect(() => {
    if (!prints.length) return
    const timer = window.setInterval(() => setPawTick((n) => n + 1), 280)
    return () => window.clearInterval(timer)
  }, [prints.length])

  useEffect(() => {
    const now = Date.now()
    const alive = printsRef.current.filter((print) => now - print.born < PAW_LIFE_MS)
    if (alive.length !== printsRef.current.length) {
      printsRef.current = alive
      setPrints(alive)
    }
  })
  const level = levelForXp(xp)
  const petOutfit = useSave((s) => s.pet.outfit)

  /** 角色头顶冒一个小气泡，同时把话说出来。 */
  const showBubble = useCallback((text: string, who: 'doudou' | 'tuantuan', x: number, y: number) => {
    if (bubbleTimer.current !== null) window.clearTimeout(bubbleTimer.current)
    setBubble({ text, who, x, y })
    bubbleTimer.current = window.setTimeout(() => {
      setBubble(null)
      bubbleTimer.current = null
    }, 2200)
  }, [])

  useEffect(() => {
    return () => {
      if (bubbleTimer.current !== null) window.clearTimeout(bubbleTimer.current)
    }
  }, [])

  /** 点豆豆：她随机说一句话。 */
  const tapGirl = useCallback(() => {
    const lines = INTERACTIVE.girlTap
    let index = Math.floor(Math.random() * lines.length)
    if (index === lastGirlLine.current) index = (index + 1) % lines.length
    lastGirlLine.current = index
    const text = lines[index]
    showBubble(text, 'doudou', posRef.current.x, posRef.current.y)
    void speakCast('doudou', text)
  }, [showBubble])

  /** 点团团：它叫一声。 */
  const tapDog = useCallback(() => {
    showBubble('汪汪！', 'tuantuan', dogPosRef.current.x, dogPosRef.current.y)
    void playBark('happy')
  }, [showBubble])

  const interact = useCallback(
    (h: HotspotDef) => {
      if (useUi.getState().modal || sailRef.current) return
      if (h.realm) {
        const lv = levelForXp(useSave.getState().xp)
        if (h.needLevel && lv < h.needLevel) {
          sfx.wrong()
          useUi.getState().showToast(`西边的桥要 ${h.needLevel} 级才能出发哦，继续加油攒经验吧！`)
          return
        }
        sfx.open()
        useUi.getState().setRealm(h.realm)
        return
      }
      if (h.story) {
        sfx.open()
        useUi.getState().openStory(h.story)
        return
      }
      if (!h.modal) return
      sfx.open()
      open(h.modal)
    },
    [open]
  )

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
      if (useUi.getState().modal) return
      keysRef.current.add(k)
      if (k === 'e' || k === 'enter' || k === ' ') {
        const id = nearRef.current
        if (id) {
          const h = HOTSPOTS.find((x) => x.id === id)
          if (h) interact(h)
        }
      }
    }
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase())
    const blur = () => keysRef.current.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [interact])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000))
      last = ts
      const modalOpen = useUi.getState().modal !== null
      const le = lastEmit.current
      if (modalOpen) {
        keysRef.current.clear()
        targetRef.current = null
        if (le.walk) {
          le.walk = false
          setWalking(false)
        }
        if (le.dwalk) {
          le.dwalk = false
          setDogWalking(false)
        }
      } else {
        const voyageTo = useUi.getState().voyageTo
        if (voyageTo && !sailRef.current && voyageTo !== useSave.getState().place) {
          const path = voyagePath(useSave.getState().place ?? 'main', voyageTo)
          sailRef.current = {
            path,
            dest: voyageTo,
            t: 0,
            seconds: Math.min(6.2, Math.max(3.6, pathLength(path) / 340))
          }
          useUi.getState().clearVoyageRequest()
          targetRef.current = null
          keysRef.current.clear()
          setSailing(true)
        }
        const keys = keysRef.current
        let vx = 0
        let vy = 0
        const sailingNow = sailRef.current
        if (!sailingNow) {
          if (keys.has('arrowleft') || keys.has('a')) vx -= 1
          if (keys.has('arrowright') || keys.has('d')) vx += 1
          if (keys.has('arrowup') || keys.has('w')) vy -= 1
          if (keys.has('arrowdown') || keys.has('s')) vy += 1
        }
        const bounds = boundsRef.current
        const p = posRef.current
        let moved = false
        if (sailingNow) {
          sailingNow.t += dt / sailingNow.seconds
          const t = Math.min(1, sailingNow.t)
          const next = voyageAlong(sailingNow.path, easeVoyage(t))
          facingRef.current = next.x >= p.x ? 1 : -1
          dogFacingRef.current = facingRef.current
          posRef.current = next
          dogPosRef.current = { x: next.x + 78, y: next.y + 14 }
          moved = true
          if (t >= 1) {
            const dest = sailingNow.dest
            sailRef.current = null
            const land = landingPoint(dest)
            posRef.current = land
            dogPosRef.current = { x: land.x + 124, y: land.y + 24 }
            setSailing(false)
            useSave.getState().setPlace(dest)
            const arrived = dest === 'main' ? '主岛' : ISLES.find((isle) => isle.id === dest)?.name ?? '小岛'
            useUi.getState().showToast(`船靠岸啦，这里是${arrived}！`)
            void speakCast('doudou', INTERACTIVE.arrive)
          }
        } else if (vx !== 0 || vy !== 0) {
          targetRef.current = null
          const len = Math.hypot(vx, vy) || 1
          const nx = clamp(p.x + (vx / len) * SPEED * dt, bounds.minX, bounds.maxX)
          const ny = clamp(p.y + (vy / len) * SPEED * dt, bounds.minY, bounds.maxY)
          if (vx !== 0) facingRef.current = vx > 0 ? 1 : -1
          posRef.current = { x: nx, y: ny }
          moved = true
        } else if (targetRef.current) {
          const t = targetRef.current
          const dx = t.x - p.x
          const dy = t.y - p.y
          const dist = Math.hypot(dx, dy)
          if (dist < 6) {
            targetRef.current = null
          } else {
            const move = Math.min(dist, SPEED * dt)
            const nx = clamp(p.x + (dx / dist) * move, bounds.minX, bounds.maxX)
            const ny = clamp(p.y + (dy / dist) * move, bounds.minY, bounds.maxY)
            if (Math.abs(dx) > 2) facingRef.current = dx > 0 ? 1 : -1
            posRef.current = { x: nx, y: ny }
            moved = true
          }
        }
        const cur = posRef.current

        // 团团跟随。坐船时它待在船舱里，不拉回岸上。
        let dogMoving = !!sailRef.current
        if (!sailRef.current) {
          const desiredX = clamp(cur.x - facingRef.current * 124, bounds.minX, bounds.maxX)
          const desiredY = clamp(cur.y + 22, bounds.minY, bounds.maxY)
          const ddx = desiredX - dogPosRef.current.x
          const ddy = desiredY - dogPosRef.current.y
          const ddist = Math.hypot(ddx, ddy)
          if (ddist > 6) {
            const k = Math.min(1, dt * 5)
            dogPosRef.current = {
              x: dogPosRef.current.x + ddx * k,
              y: dogPosRef.current.y + ddy * k
            }
            if (Math.abs(ddx) > 2) dogFacingRef.current = ddx > 0 ? 1 : -1
            dogMoving = true
          }
          const now = Date.now()
          if (dogMoving && isSand(dogPosRef.current.x, dogPosRef.current.y)) {
            const last = [...printsRef.current].reverse().find((item) => item.kind === 'paw')
            const rot = last ? (Math.atan2(dogPosRef.current.y - last.y, dogPosRef.current.x - last.x) * 180) / Math.PI + 90 : 0
            const next = pushPrint(
              printsRef.current,
              { x: dogPosRef.current.x, y: dogPosRef.current.y + 6, rot, born: now, kind: 'paw' },
              now
            )
            if (next !== printsRef.current) {
              printsRef.current = next
              setPrints(next)
            }
          }
          if (moved && isSand(cur.x, cur.y)) {
            const next = pushPrint(
              printsRef.current,
              { x: cur.x, y: cur.y + 22, rot: facingRef.current > 0 ? 8 : -8, born: now, kind: 'foot' },
              now
            )
            if (next !== printsRef.current) {
              printsRef.current = next
              setPrints(next)
            }
          }
        }

        // 最近的可互动点
        let nearest: string | null = null
        let best = 118
        for (const h of HOTSPOTS) {
          const d = Math.hypot(h.x - cur.x, h.y - cur.y)
          if (d < best) {
            best = d
            nearest = h.id
          }
        }
        if (nearest !== nearRef.current) {
          nearRef.current = nearest
          setNearId(nearest)
        }

        if (
          Math.abs(cur.x - le.x) > 0.05 ||
          Math.abs(cur.y - le.y) > 0.05 ||
          moved !== le.walk ||
          facingRef.current !== le.f
        ) {
          le.x = cur.x
          le.y = cur.y
          le.walk = moved
          le.f = facingRef.current
          setPos({ x: cur.x, y: cur.y })
          setWalking(moved)
          setFacing(facingRef.current)
        }
        if (
          Math.abs(dogPosRef.current.x - le.dx) > 0.05 ||
          Math.abs(dogPosRef.current.y - le.dy) > 0.05 ||
          dogMoving !== le.dwalk ||
          dogFacingRef.current !== le.d
        ) {
          le.dx = dogPosRef.current.x
          le.dy = dogPosRef.current.y
          le.dwalk = dogMoving
          le.d = dogFacingRef.current
          setDogPos({ x: dogPosRef.current.x, y: dogPosRef.current.y })
          setDogWalking(dogMoving)
          setDogFacing(dogFacingRef.current)
        }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onWorldPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (useUi.getState().modal) return
    const world = worldRef.current
    if (!world) return
    const rect = world.getBoundingClientRect()
    if (sailRef.current) return
    const bounds = boundsRef.current
    const wx = clamp((e.clientX - rect.left) / scale, bounds.minX, bounds.maxX)
    const wy = clamp((e.clientY - rect.top) / scale, bounds.minY, bounds.maxY)
    targetRef.current = { x: wx, y: wy }
  }

  const camX = clamp(pos.x - VIEW_W / 2, 0, WORLD_W - VIEW_W)
  const camY = clamp(pos.y - VIEW_H / 2, 0, WORLD_H - VIEW_H)

  return (
    <div className="stage-wrap" ref={wrapRef}>
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        <div
          className="world"
          ref={worldRef}
          style={{ width: WORLD_W, height: WORLD_H, transform: `translate(${-camX}px, ${-camY}px)` }}
          onPointerDown={onWorldPointerDown}
        >
        <SceneArt />
        {prints.map((print) => (
          <span
            key={print.id}
            className={print.kind === 'paw' ? 'paw-print' : 'foot-print'}
            style={{
              left: print.x,
              top: print.y,
              opacity: pawOpacity(print.born, Date.now()),
              transform: `translate(-50%, -50%) rotate(${print.rot}deg)`
            }}
          />
        ))}

        {HOTSPOTS.map((h) => {
          const locked = !!h.needLevel && level < h.needLevel
          const near = nearId === h.id
          return (
            <button
              key={h.id}
              type="button"
              className={`hotspot ${near ? 'near' : ''} ${locked ? 'locked' : ''}`}
              style={{ left: h.x, top: h.y }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => interact(h)}
              aria-label={h.label}
            >
              <span className="hotspot-tag">
                <span>{h.icon}</span>
                <span>
                  {h.label}
                  {locked ? ` · Lv.${h.needLevel}` : ''}
                  {!locked && h.note && h.id === 'library' && level < LIBRARY_UNLOCK_LEVEL ? ` · ${h.note}` : ''}
                </span>
                {locked && <span>🔒</span>}
                {near && <em className="hotspot-key">E</em>}
              </span>
              <span className="hotspot-dot" />
            </button>
          )
        })}

        {sailing && <RideBoat left={pos.x} top={pos.y} />}

        {bubble && (
          <div
            className={`char-bubble is-${bubble.who}`}
            style={{ left: bubble.x, top: bubble.y - 96 }}
            aria-live="polite"
          >
            {bubble.text}
          </div>
        )}

        <button
          type="button"
          className={`char dog-char ${sailing ? 'aboard' : ''} is-tappable`}
          style={{ left: dogPos.x, top: dogPos.y, zIndex: sailing ? 8 : 7 + Math.round(dogPos.y / 100) }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            if (useUi.getState().modal) return
            tapDog()
          }}
          aria-label="摸摸团团"
          title="点一下听听团团叫"
        >
          <Dog outfit={petOutfit} walking={dogWalking && !sailing} flip={dogFacing === -1} />
        </button>
        <button
          type="button"
          className={`char girl-char ${sailing ? 'aboard' : ''} is-tappable`}
          style={{ left: pos.x, top: pos.y, zIndex: sailing ? 9 : 9 + Math.round(pos.y / 100) }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            if (useUi.getState().modal) return
            tapGirl()
          }}
          aria-label="和豆豆说话"
          title="点一下和豆豆说话"
        >
          <Girl walking={walking && !sailing} flip={facing === -1} />
        </button>
        </div>
      </div>
    </div>
  )
}
