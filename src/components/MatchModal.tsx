import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Modal from './Modal'
import FoodIcon from './food/FoodIcon'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import {
  MATCH_COLS,
  MATCH_GOAL,
  MATCH_ROWS,
  findMatches,
  hasValidMove
} from '../game/match3'
import {
  boardValues,
  collapseTiles,
  makePlayableTiles,
  swapViewTiles,
  type ViewTile
} from '../game/matchView'
import { mulberry32 } from '../art/clay'
import GameSceneBanner from './GameSceneBanner'
import matchSceneArt from '../assets/match/doudou-tuantuan-match-scene.jpg'

const KIND_ART = ['apple', 'banana', 'broccoli', 'milk']
const KIND_NAMES = ['红苹果', '香蕉', '西兰花', '牛奶']

interface FloatScore {
  id: number
  xPct: number
  yPct: number
  text: string
}

function isAdjacent(a: number, b: number): boolean {
  const ac = a % MATCH_COLS
  const ar = Math.floor(a / MATCH_COLS)
  const bc = b % MATCH_COLS
  const br = Math.floor(b / MATCH_COLS)
  return Math.abs(ac - bc) + Math.abs(ar - br) === 1
}

export default function MatchModal() {
  const finishMatch = useSave((s) => s.finishMatch)
  const seedRef = useMemo(() => ({ n: Date.now() % 100000 }), [])
  const nextIdRef = useRef({ n: 1 })
  const scoreRef = useRef(0)
  const rewardedRef = useRef(false)
  const busyRef = useRef(false)
  const [busyUi, setBusyUi] = useState(false)
  const mountedRef = useRef(true)
  const timersRef = useRef<number[]>([])

  const makeRng = useCallback(() => {
    seedRef.n += 1
    return mulberry32(seedRef.n)
  }, [seedRef])

  const [tiles, setTiles] = useState<ViewTile[]>(() => makePlayableTiles(makeRng(), nextIdRef.current))
  const [noAnimIds, setNoAnimIds] = useState<Set<number>>(() => new Set())
  const [dropping, setDropping] = useState(false)
  const [clearingIds, setClearingIds] = useState<Set<number>>(() => new Set())
  const [picked, setPicked] = useState<number | null>(null)
  const [movingCells, setMovingCells] = useState<number[]>([])
  const markBusy = (v: boolean) => { busyRef.current = v; setBusyUi(v) }
  const [shakeCells, setShakeCells] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [floats, setFloats] = useState<FloatScore[]>([])
  const [comboTip, setComboTip] = useState('')
  const [reshuffled, setReshuffled] = useState(false)
  const [rewarded, setRewarded] = useState<{ coins: number; xp: number } | null>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      timersRef.current.forEach((t) => window.clearTimeout(t))
      timersRef.current = []
    }
  }, [])

  const later = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id)
        resolve()
      }, ms)
      timersRef.current.push(id)
    })
  }, [])

  const addScore = (delta: number) => {
    const next = scoreRef.current + delta
    scoreRef.current = next
    setScore(next)
    if (next >= MATCH_GOAL && !rewardedRef.current) {
      rewardedRef.current = true
      const gain = finishMatch(next)
      setRewarded({ coins: gain.coins, xp: gain.xp })
      if (gain.coins > 0) sfx.coin()
    }
  }

  const pushFloat = (list: ViewTile[]) => {
    if (!list.length) return
    const avgCol = list.reduce((a, t) => a + t.col, 0) / list.length
    const avgRow = list.reduce((a, t) => a + t.row, 0) / list.length
    const id = Date.now() + Math.random()
    const item: FloatScore = {
      id,
      xPct: ((avgCol + 0.5) / MATCH_COLS) * 100,
      yPct: Math.max(11, Math.min(88, ((avgRow + 0.5) / MATCH_ROWS) * 100)),
      text: `+${list.length * 10}`
    }
    setFloats((prev) => [...prev, item])
    window.setTimeout(() => {
      if (mountedRef.current) setFloats((prev) => prev.filter((f) => f.id !== id))
    }, 950)
  }

  const runSwap = async (fromCell: number, toCell: number) => {
    markBusy(true)
    setPicked(null)
    setComboTip('')
    let working = swapViewTiles(tiles, fromCell, toCell)
    const movedIds = working
      .filter(
        (t) =>
          (t.row * MATCH_COLS + t.col === fromCell) ||
          (t.row * MATCH_COLS + t.col === toCell)
      )
      .map((t) => t.id)
    setTiles(working)
    setMovingCells(movedIds)
    sfx.click()
    await later(210)
    if (!mountedRef.current) return

    if (!findMatches(boardValues(working)).length) {
      // 换完不能消：平滑滑回原位并轻轻晃一下
      working = swapViewTiles(working, fromCell, toCell)
      setTiles(working)
      setShakeCells(movedIds.map((id) => working.find((t) => t.id === id)!.row * MATCH_COLS + working.find((t) => t.id === id)!.col))
      sfx.wrong()
      await later(210)
      if (!mountedRef.current) return
      setShakeCells([])
      setMovingCells([])
      markBusy(false)
      return
    }

    // 逐级结算连消：每一波都能看到爆开 → 下落补位 → 新棋子落入
    let combo = 0
    setDropping(false)
    for (let guard = 0; guard < 20; guard++) {
      const curMatches = findMatches(boardValues(working))
      if (!curMatches.length) break
      combo += 1
      const matchSet = new Set(curMatches)
      const clearingTiles = working.filter((t) => matchSet.has(t.row * MATCH_COLS + t.col))
      const clearedTileIds = new Set(clearingTiles.map((t) => t.id))
      setTiles(working.map((t) => (matchSet.has(t.row * MATCH_COLS + t.col) ? { ...t } : t)))
      // 通过单独的清空标记集合驱动 class，避免依赖额外字段
      setClearingIds(new Set(curMatches))
      pushFloat(clearingTiles)
      if (combo >= 2) {
        setComboTip(`连消 ${combo} 次！好厉害～`)
        window.setTimeout(() => {
          if (mountedRef.current) setComboTip('')
        }, 2400)
      }
      sfx.pop(combo - 1)
      await later(300)
      if (!mountedRef.current) return

      const { survivors, spawned } = collapseTiles(working, clearedTileIds, makeRng(), nextIdRef.current)
      addScore(curMatches.length * 10)

      // 第一步：幸存棋子下落（带过渡），新棋子先放在棋盘上方（关过渡）
      setDropping(true)
      setClearingIds(new Set())
      setTiles(survivors)
      setMovingCells([])
      const spawnInitIds = new Set(spawned.map((s) => s.tile.id))
      setNoAnimIds(spawnInitIds)
      const spawnWithStart = spawned.map((s) => ({ ...s.tile, row: s.fromRow }))
      setTiles([...survivors, ...spawnWithStart])
      working = [...survivors, ...spawnWithStart]
      await later(45)
      if (!mountedRef.current) return

      // 第二步：新棋子从棋盘上方滑落到目标行
      setNoAnimIds(new Set())
      setTiles([...survivors, ...spawned.map((s) => s.tile)])
      working = [...survivors, ...spawned.map((s) => s.tile)]
      await later(280)
      if (!mountedRef.current) return
      setDropping(false)
    }

    setClearingIds(new Set())
    if (!hasValidMove(boardValues(working))) {
      setReshuffled(true)
      const fresh = makePlayableTiles(makeRng(), nextIdRef.current)
      setNoAnimIds(new Set(fresh.map((t) => t.id)))
      setDropping(true)
      setTiles(fresh.map((t) => ({ ...t, row: t.row - MATCH_ROWS })))
      await later(50)
      if (!mountedRef.current) return
      setNoAnimIds(new Set())
      setTiles(fresh)
      working = fresh
      await later(300)
      if (!mountedRef.current) return
      setDropping(false)
      window.setTimeout(() => {
        if (mountedRef.current) setReshuffled(false)
      }, 1600)
    }
    setMovingCells([])
    markBusy(false)
  }

  const onPick = (cell: number) => {
    if (busyRef.current) return
    if (picked === null) {
      setPicked(cell)
      sfx.click()
      return
    }
    if (picked === cell) {
      setPicked(null)
      sfx.click()
      return
    }
    if (!isAdjacent(picked, cell)) {
      // 不相邻时改为选中这一颗，不误报错误音
      setPicked(cell)
      sfx.click()
      return
    }
    void runSwap(picked, cell)
  }

  const restart = () => {
    sfx.click()
    timersRef.current.forEach((t) => window.clearTimeout(t))
    timersRef.current = []
    markBusy(false)
    scoreRef.current = 0
    rewardedRef.current = false
    setScore(0)
    setRewarded(null)
    setPicked(null)
    setFloats([])
    setComboTip('')
    setReshuffled(false)
    setClearingIds(new Set())
    setShakeCells([])
    setMovingCells([])
    setDropping(true)
    const fresh = makePlayableTiles(makeRng(), nextIdRef.current)
    setNoAnimIds(new Set(fresh.map((t) => t.id)))
    setTiles(fresh.map((t) => ({ ...t, row: t.row - MATCH_ROWS })))
    window.setTimeout(() => {
      if (!mountedRef.current) return
      setNoAnimIds(new Set())
      setTiles(fresh)
      window.setTimeout(() => {
        if (mountedRef.current) setDropping(false)
      }, 300)
    }, 45)
  }

  return (
    <Modal title="消消乐" icon={<FoodIcon id="apple" size={34} />} className="match-modal">
      <GameSceneBanner src={matchSceneArt} caption="果园小摊 · 美味消消乐" className="clay-match-banner" />
      <p className="topic-prompt">
        点两颗挨在一起的卡片交换位置，三个一样就会消掉。凑到 {MATCH_GOAL} 分就有奖励！
      </p>
      <div className="match-hud">
        <span className="match-score-pill">现在 <b>{score}</b> 分</span>
        <span className="match-goal-pill">目标 {MATCH_GOAL} 分</span>
        {comboTip && <span className="match-combo-badge">{comboTip}</span>}
        {reshuffled && <span className="match-reshuffle-badge">没有能消的啦，帮你重新摆好～</span>}
      </div>

      <div className={`match-board-stage ${dropping ? 'dropping' : ''}`} data-busy={busyUi ? '1' : '0'}>
        <div className="match-board-inner">
          {tiles.map((t) => {
            const cell = t.row * MATCH_COLS + t.col
            const isClearing = clearingIds.has(cell)
            const moving = movingCells.includes(cell)
            const shaking = shakeCells.includes(cell)
            return (
              <div
                key={t.id}
                className={`match-tile-pos ${noAnimIds.has(t.id) ? 'no-anim' : ''} ${moving ? 'moving' : ''}`}
                style={{
                  transform: `translate(calc(var(--pitch) * ${t.col}), calc(var(--pitch) * ${t.row}))`
                }}
                data-kind={t.kind}
                data-row={t.row}
                data-col={t.col}
                data-tile-id={t.id}
              >
                <button
                  type="button"
                  className={
                    'match-tile-card kind-' +
                    t.kind +
                    (picked === cell ? ' picked' : '') +
                    (isClearing ? ' clearing' : '') +
                    (shaking ? ' shake' : '')
                  }
                  aria-label={KIND_NAMES[t.kind] ?? '棋子'}
                  disabled={isClearing}
                  onClick={() => onPick(cell)}
                >
                  <FoodIcon id={KIND_ART[t.kind] ?? 'apple'} size={56} />
                  {isClearing && (
                    <>
                      <span className="match-burst-ring" />
                      {Array.from({ length: 6 }).map((_, idx) => (
                        <i key={idx} className={`match-spark spark-${idx}`} />
                      ))}
                    </>
                  )}
                </button>
              </div>
            )
          })}
          {floats.map((f) => (
            <div key={f.id} className="match-float-score" style={{ left: `${f.xPct}%`, top: `${f.yPct}%` }}>
              {f.text}
            </div>
          ))}
        </div>
      </div>

      {rewarded && (
        <div className="result-area">
          <div className="correct-banner">消完啦，真棒！</div>
          {(rewarded.coins > 0 || rewarded.xp > 0) && (
            <div className="reward-line">
              {rewarded.coins > 0 && (
                <span className="reward-coin">
                  <CoinIcon size={22} /> +{rewarded.coins}
                </span>
              )}
              {rewarded.xp > 0 && (
                <span className="reward-xp">
                  <StarIcon size={22} /> +{rewarded.xp}
                </span>
              )}
            </div>
          )}
          {rewarded.coins === 0 && rewarded.xp === 0 && (
            <p className="tip-line">今天的奖励已经领过，还可以继续玩。</p>
          )}
          <button className="btn btn-green btn-next" onClick={restart}>
            再玩一局
          </button>
        </div>
      )}
      {!rewarded && (
        <div className="match-footer-bar">
          <button className="btn btn-small btn-ghost" onClick={restart} disabled={busyUi}>
            🔄 重新摆一局
          </button>
        </div>
      )}
    </Modal>
  )
}

