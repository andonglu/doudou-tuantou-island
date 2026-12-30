import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { generateDivisionQuestion, type DivisionQuestion } from '../game/questions'
import {
  PILE,
  createDivisionDrag,
  divisionSummary,
  isPlateFull,
  moveApple,
  pileCount,
  plateCount,
  type DivisionDragState
} from '../game/divisionDrag'
import picnicArtWebp from '../assets/opt/division-picnic.webp'
import picnicArtJpg from '../assets/opt/division-picnic.jpg'

function newQuestion(): DivisionQuestion {
  return generateDivisionQuestion()
}

function newBoard(q: DivisionQuestion): DivisionDragState {
  return createDivisionDrag(q.total, q.groups)
}

interface DragInfo {
  appleId: number
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
}

const DRAG_THRESHOLD = 6
/** 小朋友拖得不准也算放进去：离盘子边缘这么近就算命中。 */
const DROP_SLACK = 22

function expandHit(r: DOMRect, x: number, y: number, slack: number) {
  return x >= r.left - slack && x <= r.right + slack && y >= r.top - slack && y <= r.bottom + slack
}

export default function DivisionModal() {
  const coins = useSave((s) => s.coins)
  const rewardQuestion = useSave((s) => s.rewardQuestion)
  const recordAnswer = useSave((s) => s.recordAnswer)
  const [roundId, setRoundId] = useState(0)
  const [q, setQ] = useState<DivisionQuestion>(() => newQuestion())
  const [board, setBoard] = useState<DivisionDragState>(() => newBoard(q))
  const [gain, setGain] = useState({ rewarded: false, coins: 0, xp: 0 })
  const [selected, setSelected] = useState<number | null>(null)
  const [drag, setDrag] = useState<DragInfo | null>(null)
  const [hoverTarget, setHoverTarget] = useState<number | null>(null)
  const [shakePlate, setShakePlate] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef(board)
  const dragRef = useRef<DragInfo | null>(null)
  const rewardedRound = useRef(-1)
  const shakeTimer = useRef<number | null>(null)
  boardRef.current = board

  const done = board.done

  useEffect(() => {
    const body = bodyRef.current?.closest('.modal-body') as HTMLElement | null
    if (!body) return
    if (!done) {
      // 新题滚回顶部，避免沿用上一题滚到底的位置
      body.scrollTop = 0
      return
    }
    // 分完后把总结和「下一题」滚进视野，避免内容变高后按钮被挡住点不了
    window.requestAnimationFrame(() => {
      const btn = body.querySelector('.btn-next') as HTMLElement | null
      btn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
  }, [roundId, done])

  useEffect(() => {
    if (!done) return
    if (rewardedRound.current === roundId) return
    rewardedRound.current = roundId
    const res = rewardQuestion()
    recordAnswer('div', true)
    setGain(res)
    sfx.correct()
    if (res.rewarded) window.setTimeout(() => sfx.coin(), 200)
  }, [done, roundId, rewardQuestion, recordAnswer])

  useEffect(() => () => {
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
  }, [])

  const rejectPlate = (plate: number) => {
    setShakePlate(null)
    window.requestAnimationFrame(() => setShakePlate(plate))
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current)
    shakeTimer.current = window.setTimeout(() => setShakePlate(null), 520)
    setNotice('这个盘子满啦')
    sfx.wrong()
  }

  const applyMove = (appleId: number, target: number) => {
    const res = moveApple(boardRef.current, appleId, target)
    if (res.outcome === 'rejected-full') {
      rejectPlate(target)
      return
    }
    if (res.outcome !== 'moved') return
    boardRef.current = res.state
    setBoard(res.state)
    setSelected(null)
    setNotice('')
    sfx.click()
  }

  /** 找出指针下方的盘子或苹果堆，盘子四周放宽一点。 */
  const targetAt = (x: number, y: number): number | null => {
    const root = bodyRef.current
    if (!root) return null
    const zones = Array.from(root.querySelectorAll<HTMLElement>('[data-drop]'))
    let best: { target: number; dist: number } | null = null
    for (const el of zones) {
      const r = el.getBoundingClientRect()
      const target = Number(el.dataset.drop)
      const slack = target === PILE ? 8 : DROP_SLACK
      if (!expandHit(r, x, y, slack)) continue
      const dist = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2)
      if (!best || dist < best.dist) best = { target, dist }
    }
    return best ? best.target : null
  }

  const onApplePointerDown = (appleId: number, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (boardRef.current.done) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* 某些环境不支持捕获，继续用冒泡事件 */
    }
    const info: DragInfo = {
      appleId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false
    }
    dragRef.current = info
    setDrag(info)
  }

  const onApplePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const cur = dragRef.current
    if (!cur || cur.pointerId !== e.pointerId) return
    const moved = cur.moved || Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY) > DRAG_THRESHOLD
    const info = { ...cur, x: e.clientX, y: e.clientY, moved }
    dragRef.current = info
    setDrag(info)
    if (moved) setHoverTarget(targetAt(e.clientX, e.clientY))
  }

  const finishPointer = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const cur = dragRef.current
    if (!cur || cur.pointerId !== e.pointerId) return
    dragRef.current = null
    setDrag(null)
    setHoverTarget(null)
    if (cancelled) return
    if (cur.moved) {
      setSelected(null)
      const target = targetAt(e.clientX, e.clientY)
      if (target !== null) applyMove(cur.appleId, target)
      return
    }
    // 点一下：选中或取消选中这个苹果
    setSelected((s) => (s === cur.appleId ? null : cur.appleId))
  }

  const onZoneTap = (target: number) => {
    if (selected === null || boardRef.current.done) return
    const id = selected
    setSelected(null)
    applyMove(id, target)
  }

  const goNext = () => {
    sfx.click()
    // 一次性换新题并清空状态，避免上一题的苹果位置、选中和提示残留
    const next = newQuestion()
    const fresh = newBoard(next)
    boardRef.current = fresh
    dragRef.current = null
    setQ(next)
    setBoard(fresh)
    setGain({ rewarded: false, coins: 0, xp: 0 })
    setSelected(null)
    setDrag(null)
    setHoverTarget(null)
    setShakePlate(null)
    setNotice('')
    setRoundId((n) => n + 1)
  }

  const summary = divisionSummary(board)
  const pile = pileCount(board)
  const draggingId = drag?.moved ? drag.appleId : null
  const selectedId = done ? null : selected

  const renderApple = (id: number) => (
    <button
      key={`${roundId}-${id}`}
      type="button"
      className={`division-apple division-apple-btn ${selectedId === id ? 'is-selected' : ''} ${draggingId === id ? 'is-dragging' : ''}`}
      data-apple={id}
      aria-label={`苹果 ${id + 1}`}
      aria-pressed={selectedId === id}
      disabled={done}
      onPointerDown={(e) => onApplePointerDown(id, e)}
      onPointerMove={onApplePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onDragStart={(e) => e.preventDefault()}
      onClick={(e) => e.stopPropagation()}
    >
      🍎
    </button>
  )

  const idsAt = (spot: number) => board.spots.map((s, i) => (s === spot ? i : -1)).filter((i) => i >= 0)

  return (
    <Modal
      title="分一分"
      icon="➗"
      className="division-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <div className="division-root" ref={bodyRef} key={roundId}>
        <div className="division-scene" aria-hidden="true">
          <picture>
            <source srcSet={picnicArtWebp} type="image/webp" />
            <img className="division-scene-art" src={picnicArtJpg} alt="" draggable={false} />
          </picture>
          <div className="division-scene-caption">果园野餐 · 一起分苹果</div>
        </div>

        <p className="topic-prompt division-prompt">
          把 <strong>{q.total}</strong> 个苹果拖进 <strong>{q.groups}</strong> 个盘子里，每个盘子要一样多。
        </p>
        <p className="division-howto">可以用手指或鼠标拖苹果；也可以先点一下苹果，再点一个盘子。放错了可以拖回苹果堆。</p>

        <div className="division-board division-drag-board" aria-label={done ? '苹果已经分好了' : '把苹果拖进盘子'}>
          <div
            className={`division-basket division-drop ${pile === 0 ? 'is-empty' : ''} ${hoverTarget === PILE ? 'is-hover' : ''} ${selectedId !== null && board.spots[selectedId ?? 0] !== PILE ? 'is-ready' : ''}`}
            data-drop={PILE}
            onClick={() => onZoneTap(PILE)}
            aria-label={`苹果堆，还有 ${pile} 个`}
          >
            <div className="division-basket-label">苹果堆 · 还有 {pile} 个</div>
            <div className="division-apples">
              {idsAt(PILE).map(renderApple)}
              {pile === 0 && <span className="division-basket-empty">分完啦</span>}
            </div>
          </div>

          <div className="division-arrow" aria-hidden="true">
            {done ? '✓' : '→'}
          </div>

          <div className="division-plates" style={{ ['--plate-count' as string]: q.groups }}>
            {Array.from({ length: q.groups }).map((_, g) => {
              const count = plateCount(board, g)
              const full = isPlateFull(board, g)
              return (
                <div
                  key={g}
                  className={`division-plate division-drop ${count > 0 ? 'filled' : 'empty'} ${full ? 'is-full' : ''} ${shakePlate === g ? 'is-shake' : ''} ${hoverTarget === g ? 'is-hover' : ''} ${selectedId !== null && board.spots[selectedId ?? 0] !== g ? 'is-ready' : ''}`}
                  data-drop={g}
                  data-count={count}
                  onClick={() => onZoneTap(g)}
                  aria-label={`盘子 ${g + 1}，现在有 ${count} 个苹果`}
                >
                  <div className="division-plate-label">
                    盘子 {g + 1}
                    {full && !done ? ' · 满啦' : ''}
                  </div>
                  <div className="division-plate-apples">
                    {idsAt(g).map(renderApple)}
                    {count === 0 && <span className="division-plate-hint">空盘子</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className={`division-notice ${notice ? 'is-show' : ''}`} role="status" aria-live="polite">
          {done ? '\u00a0' : notice || (selectedId !== null ? '再点一个盘子，把这个苹果放进去' : '\u00a0')}
        </div>

        {done && (
          <div className="result-area division-summary" data-testid="division-summary">
            <div className="correct-banner">分好啦！每个盘子一样多</div>
            <ul className="division-summary-lines">
              {summary.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="division-equation" aria-label={`算式 ${summary.equation}`}>
              {summary.equation}
            </div>
            <div className="reward-line">
              {gain.rewarded ? (
                <>
                  <span className="reward-coin">
                    <CoinIcon size={22} /> +{gain.coins}
                  </span>
                  <span className="reward-xp">
                    <StarIcon size={18} /> +{gain.xp}
                  </span>
                </>
              ) : (
                <span className="reward-practice">今天的答题奖励已经领完啦，还可以继续练习</span>
              )}
            </div>
            <button className="btn btn-green btn-next" onClick={goNext}>
              下一题
            </button>
          </div>
        )}
      </div>

      {drag?.moved && (
        <div className="division-drag-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          🍎
        </div>
      )}
    </Modal>
  )
}
