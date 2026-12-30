import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import Girl from './Girl'
import Dog from './Dog'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { observeResize } from '../game/observeResize'

const WORLD_W = 1280
const WORLD_H = 720
const SPEED = 290

export interface RealmHotspot {
  id: string
  x: number
  y: number
  label: string
  icon: string
  onInteract: () => void
}

interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

interface Props {
  art: ReactNode
  hotspots: RealmHotspot[]
  start: { x: number; y: number }
  bounds: Bounds
  badge: string
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

/** 可探索场景骨架：与主岛一致的方向键 / 点击移动、团团跟随和招牌互动 */
export default function RealmStage({ art, hotspots, start, bounds, badge }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const calc = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (w > 0 && h > 0) setScale(Math.min(w / WORLD_W, h / WORLD_H) * 0.985)
    }
    calc()
    return observeResize(el, calc)
  }, [])

  const [pos, setPos] = useState(start)
  const [dogPos, setDogPos] = useState({
    x: clamp(start.x + 80, bounds.minX, bounds.maxX),
    y: clamp(start.y + 14, bounds.minY, bounds.maxY)
  })
  const [facing, setFacing] = useState<1 | -1>(1)
  const [dogFacing, setDogFacing] = useState<1 | -1>(-1)
  const [walking, setWalking] = useState(false)
  const [dogWalking, setDogWalking] = useState(false)
  const [nearId, setNearId] = useState<string | null>(null)

  const posRef = useRef(pos)
  const dogPosRef = useRef(dogPos)
  const facingRef = useRef<1 | -1>(1)
  const dogFacingRef = useRef<1 | -1>(-1)
  const nearRef = useRef<string | null>(null)
  const keysRef = useRef<Set<string>>(new Set())
  const targetRef = useRef<{ x: number; y: number } | null>(null)
  const hotspotsRef = useRef(hotspots)
  hotspotsRef.current = hotspots
  const boundsRef = useRef(bounds)
  boundsRef.current = bounds
  const lastEmit = useRef({
    x: start.x,
    y: start.y,
    dx: dogPos.x,
    dy: dogPos.y,
    f: 1 as 1 | -1,
    d: -1 as 1 | -1,
    walk: false,
    dwalk: false
  })

  const petOutfit = useSave((s) => s.pet.outfit)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault()
      if (useUi.getState().modal) return
      keysRef.current.add(k)
      if (k === 'e' || k === 'enter' || k === ' ') {
        const id = nearRef.current
        if (id) {
          const h = hotspotsRef.current.find((x) => x.id === id)
          if (h) h.onInteract()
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
  }, [])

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
        const b = boundsRef.current
        const keys = keysRef.current
        let vx = 0
        let vy = 0
        if (keys.has('arrowleft') || keys.has('a')) vx -= 1
        if (keys.has('arrowright') || keys.has('d')) vx += 1
        if (keys.has('arrowup') || keys.has('w')) vy -= 1
        if (keys.has('arrowdown') || keys.has('s')) vy += 1
        const p = posRef.current
        let moved = false
        if (vx !== 0 || vy !== 0) {
          targetRef.current = null
          const len = Math.hypot(vx, vy) || 1
          const nx = clamp(p.x + (vx / len) * SPEED * dt, b.minX, b.maxX)
          const ny = clamp(p.y + (vy / len) * SPEED * dt, b.minY, b.maxY)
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
            const nx = p.x + (dx / dist) * move
            const ny = p.y + (dy / dist) * move
            if (Math.abs(dx) > 2) facingRef.current = dx > 0 ? 1 : -1
            posRef.current = { x: nx, y: ny }
            moved = true
          }
        }
        const cur = posRef.current

        const desiredX = clamp(cur.x - facingRef.current * 68, b.minX, b.maxX)
        const desiredY = clamp(cur.y + 14, b.minY, b.maxY)
        const ddx = desiredX - dogPosRef.current.x
        const ddy = desiredY - dogPosRef.current.y
        const ddist = Math.hypot(ddx, ddy)
        let dogMoving = false
        if (ddist > 6) {
          const k = Math.min(1, dt * 5)
          dogPosRef.current = {
            x: dogPosRef.current.x + ddx * k,
            y: dogPosRef.current.y + ddy * k
          }
          if (Math.abs(ddx) > 2) dogFacingRef.current = ddx > 0 ? 1 : -1
          dogMoving = true
        }

        let nearest: string | null = null
        let best = 118
        for (const h of hotspotsRef.current) {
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
    const b = boundsRef.current
    const rect = world.getBoundingClientRect()
    const wx = clamp((e.clientX - rect.left) / scale, b.minX, b.maxX)
    const wy = clamp((e.clientY - rect.top) / scale, b.minY, b.maxY)
    targetRef.current = { x: wx, y: wy }
  }

  return (
    <div className="stage-wrap" ref={wrapRef}>
      <div
        className="stage"
        ref={worldRef}
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        onPointerDown={onWorldPointerDown}
      >
        {art}
        {hotspots.map((h) => {
          const near = nearId === h.id
          return (
            <button
              key={h.id}
              type="button"
              className={`hotspot ${near ? 'near' : ''}`}
              style={{ left: h.x, top: h.y }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                if (useUi.getState().modal) return
                sfx.click()
                h.onInteract()
              }}
              aria-label={h.label}
            >
              <span className="hotspot-tag">
                <span>{h.icon}</span>
                <span>{h.label}</span>
                {near && <em className="hotspot-key">E</em>}
              </span>
              <span className="hotspot-dot" />
            </button>
          )
        })}
        <div
          className="char dog-char"
          style={{ left: dogPos.x, top: dogPos.y, zIndex: 6 + Math.round(dogPos.y / 100) }}
        >
          <Dog outfit={petOutfit} walking={dogWalking} flip={dogFacing === -1} />
        </div>
        <div
          className="char girl-char"
          style={{ left: pos.x, top: pos.y, zIndex: 8 + Math.round(pos.y / 100) }}
        >
          <Girl walking={walking} flip={facing === -1} />
        </div>
      </div>
      <div className="realm-badge">{badge}</div>
    </div>
  )
}
