import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import doudouPieceWebp from '../assets/actions/opt/doudou-idle.webp'
import doudouPiecePng from '../assets/actions/opt/doudou-idle.png'
import { prefersWebp } from '../game/imageFormat'
import {
  FLIGHT_FINISH,
  FLIGHT_LAYOUT,
  flightRoadPath,
  pointOnSegment,
  FLIGHT_ROLL_MS,
  FLIGHT_STEP_MS,
  answerTask,
  applyRoll,
  arrive,
  canRoll,
  currentTask,
  newFlightGame,
  rollDice,
  stepForward,
  type FlightState,
  type FlightTask
} from '../game/flightChess'

const SHAPE_PATHS: Record<string, string> = {
  circle: 'M50 8 A42 42 0 1 0 50 92 A42 42 0 1 0 50 8 Z',
  square: 'M12 12 H88 V88 H12 Z',
  triangle: 'M50 8 L92 88 H8 Z',
  star: 'M50 5 L61 38 L96 38 L68 59 L79 92 L50 72 L21 92 L32 59 L4 38 L39 38 Z',
  heart: 'M50 88 C20 66 6 50 6 32 C6 18 17 9 29 9 C38 9 46 14 50 22 C54 14 62 9 71 9 C83 9 94 18 94 32 C94 50 80 66 50 88 Z'
}

function ShapeIcon({ shape, size = 72 }: { shape: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d={SHAPE_PATHS[shape] ?? SHAPE_PATHS.circle}
        fill="#5aa9f0"
        stroke="#2f6fb8"
        strokeWidth="5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[30, 30], [70, 70]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[30, 30], [70, 30], [30, 70], [70, 70]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]]
}

function DiceFace({ value, rolling }: { value: number | null; rolling: boolean }) {
  return (
    <svg className={'flight-dice-face' + (rolling ? ' rolling' : '')} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="20" fill="#fffdf7" stroke="#e2c48a" strokeWidth="6" />
      {value === null ? (
        <text x="50" y="66" textAnchor="middle" fontSize="52" fontWeight="900" fill="#d9a441">
          ?
        </text>
      ) : (
        PIPS[value].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="9" fill={value === 1 || (value === 5 && i === 2) ? '#e2453c' : '#3a3a48'} />
        ))
      )}
    </svg>
  )
}


/** 节点旁小标签放在哪一侧 */
const LABEL_SIDE: ('above' | 'below')[] = [
  'below', 'above', 'below', 'above', 'below', 'below', 'above', 'below',
  'above', 'below', 'above', 'below', 'below', 'above', 'below', 'above'
]

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-1.1" y="-1" width="2.2" height="6" rx="0.8" fill="#9a6236" />
      <circle cx="0" cy="-4.2" r="5" fill="#4fae4a" />
      <circle cx="-3.4" cy="-1.4" r="3.6" fill="#57b851" />
      <circle cx="3.4" cy="-1.4" r="3.6" fill="#57b851" />
      <circle cx="-1.4" cy="-5.6" r="2.2" fill="#6cc763" />
    </g>
  )
}

function Bush({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="4" ry="2.4" fill="#5fbf55" />
      <circle cx="-1.6" cy="-1" r="1.8" fill="#6ccc60" />
      <circle cx="1.4" cy="-1.2" r="2" fill="#6ccc60" />
      <circle cx="0.2" cy="-0.4" r="0.6" fill="#ff7b8a" />
    </g>
  )
}

function House({ x, y, roof, s = 1 }: { x: number; y: number; roof: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="-6" width="10" height="7" rx="1" fill="#fff3dc" stroke="#e2c08a" strokeWidth="0.5" />
      <path d="M -6.4 -5.6 L 0 -11.4 L 6.4 -5.6 Z" fill={roof} stroke="#ffffff" strokeWidth="0.5" strokeLinejoin="round" />
      <rect x="-1.3" y="-3.6" width="2.6" height="4.6" rx="1" fill="#b5763f" />
      <circle cx="3" cy="-3.4" r="1.1" fill="#9fd8f5" stroke="#ffffff" strokeWidth="0.4" />
    </g>
  )
}

/** 飞行棋地图：草地、池塘、小河、树、房子，一条弯弯曲曲的小路串起各个站点 */
function FlightMapArt() {
  const road = flightRoadPath()
  return (
    <svg className="flight-map-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="flight-grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a4e585" />
          <stop offset="1" stopColor="#7ccf62" />
        </linearGradient>
        <linearGradient id="flight-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fd8f7" />
          <stop offset="1" stopColor="#5fbdec" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="100" height="100" fill="url(#flight-grass)" />
      {/* 远处的小山 */}
      <ellipse cx="18" cy="6" rx="26" ry="9" fill="#93dc78" />
      <ellipse cx="70" cy="3" rx="30" ry="8" fill="#8fd975" />
      {/* 池塘 */}
      <ellipse cx="90" cy="25" rx="11" ry="9" fill="#f3dfae" />
      <ellipse cx="90" cy="25" rx="9.5" ry="7.6" fill="url(#flight-water)" />
      <path d="M 85 23 q 2 -1.2 4 0 M 90 27 q 2 -1.2 4 0" stroke="#ffffff" strokeWidth="0.6" fill="none" opacity="0.8" />
      {/* 小河，从小桥下流过 */}
      <path
        d="M 66 0 C 70 12, 62 24, 68 36 C 73 46, 66 50, 70 62 C 74 74, 66 86, 72 100"
        stroke="#f3dfae"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M 66 0 C 70 12, 62 24, 68 36 C 73 46, 66 50, 70 62 C 74 74, 66 86, 72 100"
        stroke="url(#flight-water)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      {/* 房子和树 */}
      <House x={80} y={10} roof="#e86a5a" s={1.1} />
      <House x={6} y={66} roof="#5aa9e6" s={0.9} />
      <Tree x={4} y={12} s={1.1} />
      <Tree x={33} y={9} s={0.9} />
      <Tree x={95} y={44} s={1} />
      <Tree x={95} y={90} s={1.1} />
      <Tree x={4} y={95} s={0.9} />
      <Tree x={55} y={92} s={0.8} />
      <Tree x={30} y={66} s={0.75} />
      <Bush x={45} y={66} />
      <Bush x={86} y={90} s={0.9} />
      <Bush x={14} y={60} s={0.8} />
      <Bush x={60} y={36} s={0.8} />
      {/* 花 */}
      {[
        [40, 68], [52, 64], [20, 66], [88, 66], [50, 94], [36, 38], [70, 34], [24, 36], [62, 8]
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="1" fill={i % 2 ? '#ffd95e' : '#ff8fb1'} />
          <circle cx={x} cy={y} r="0.4" fill="#fff8dc" />
        </g>
      ))}
      {/* 小路：先画路边，再画路面，再画中间的虚线 */}
      <path d={road} fill="none" stroke="#d9b77a" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d={road} fill="none" stroke="#f8e7bd" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={road} fill="none" stroke="#e2c48a" strokeWidth="0.7" strokeDasharray="2 3" strokeLinecap="round" />
    </svg>
  )
}

function TaskPanel({
  task,
  cellIndex,
  wrong,
  solved,
  message,
  onPick
}: {
  task: FlightTask
  cellIndex: number
  wrong: string[]
  solved: boolean
  message: string
  onPick: (id: string) => void
}) {
  return (
    <div
      className="flight-task"
      data-task-kind={task.kind}
      data-answer={task.answer}
      data-cell={cellIndex}
      data-solved={solved ? '1' : '0'}
    >
      <div className="flight-task-head">
        <span className="flight-task-badge">
          {task.icon} 第 {cellIndex} 站任务：{task.title}
        </span>
        <span className="flight-task-prompt">{task.prompt}</span>
      </div>
      <div className="flight-task-show">
        {task.kind === 'count' && (
          <div className="flight-items" data-count={task.items?.length}>
            {task.items?.map((it, i) => (
              <span key={i}>{it}</span>
            ))}
          </div>
        )}
        {task.kind === 'color' && <span className="flight-swatch" style={{ background: task.swatch }} />}
        {task.kind === 'shape' && task.shape && <ShapeIcon shape={task.shape} size={80} />}
        {task.kind === 'same' && <span className="flight-target">{task.target}</span>}
        {(task.kind === 'add' || task.kind === 'sub') && (
          <span className="flight-equation">{task.prompt.replace(' = ?', ' = ?')}</span>
        )}
      </div>
      <div className="flight-choices">
        {task.choices.map((c) => {
          const isWrong = wrong.includes(c.id)
          const isCorrect = solved && c.id === task.answer
          return (
            <button
              key={c.id}
              type="button"
              className={'choice-btn flight-choice' + (isWrong ? ' wrong' : '') + (isCorrect ? ' correct' : '')}
              data-choice={c.id}
              disabled={solved || isWrong}
              onClick={() => onPick(c.id)}
            >
              {c.color && <span className="flight-choice-dot" style={{ background: c.color }} />}
              <span className={c.icon ? 'flight-choice-icon' : ''}>{c.label}</span>
            </button>
          )
        })}
      </div>
      <div className="memory-msg flight-task-msg" aria-live="polite">
        {message}
      </div>
    </div>
  )
}

function FlightGame({ onRestart }: { onRestart: () => void }) {
  const finishFlightChess = useSave((s) => s.finishFlightChess)
  const [game, setGame] = useState<FlightState>(() => newFlightGame())
  const gameRef = useRef(game)
  const [rolling, setRolling] = useState(false)
  const [face, setFace] = useState<number | null>(null)
  const [message, setMessage] = useState('点一点骰子，看看走几步！')
  const [wrong, setWrong] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const [taskMsg, setTaskMsg] = useState('选一个答案吧')
  const [result, setResult] = useState<{ coins: number; xp: number } | null>(null)
  const timers = useRef<number[]>([])
  const finishedRef = useRef(false)
  const againRef = useRef<HTMLButtonElement | null>(null)
  const [pieceAt, setPieceAt] = useState(() => FLIGHT_LAYOUT[0])
  const [walking, setWalking] = useState(false)
  const shownPos = useRef(0)
  const rafRef = useRef<number | null>(null)

  const update = (next: FlightState) => {
    gameRef.current = next
    setGame(next)
  }

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timers.current.push(id)
  }

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // 棋子沿着两个站点之间的小路走过去
  useEffect(() => {
    const from = shownPos.current
    const to = game.pos
    if (to === from) return
    shownPos.current = to
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    if (to !== from + 1) {
      setPieceAt(FLIGHT_LAYOUT[to])
      setWalking(false)
      return
    }
    const duration = Math.max(120, FLIGHT_STEP_MS - 30)
    const start = performance.now()
    setWalking(true)
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setPieceAt(pointOnSegment(from, t))
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
        setWalking(false)
      }
    }
    rafRef.current = window.requestAnimationFrame(tick)
  }, [game.pos])

  const land = () => {
    const next = arrive(gameRef.current)
    update(next)
    if (next.phase === 'done') {
      if (!finishedRef.current) {
        finishedRef.current = true
        setResult(finishFlightChess())
      }
      sfx.win()
      setMessage('到达终点啦！')
      return
    }
    const task = currentTask(next)
    sfx.open()
    setWrong([])
    setSolved(false)
    setTaskMsg('选一个答案吧')
    setMessage('停在第 ' + next.pos + ' 站，完成任务「' + (task?.title ?? '') + '」才能再扔骰子')
  }

  const walkStep = () => {
    const cur = gameRef.current
    if (cur.phase !== 'moving') return
    if (cur.pos < cur.target) {
      const next = stepForward(cur)
      update(next)
      sfx.click()
      if (next.pos < next.target) {
        later(walkStep, FLIGHT_STEP_MS)
      } else {
        later(land, FLIGHT_STEP_MS)
      }
      return
    }
    land()
  }

  const onDice = () => {
    const cur = gameRef.current
    if (rolling || !canRoll(cur)) return
    const value = rollDice()
    setRolling(true)
    sfx.click()
    setMessage('骰子转起来啦……')
    // 转动时换几个点数，最后停在真正的点数上
    for (let i = 1; i <= 4; i++) {
      later(() => setFace(((value + i) % 6) + 1), (FLIGHT_ROLL_MS / 5) * i)
    }
    later(() => {
      setRolling(false)
      setFace(value)
      const next = applyRoll(gameRef.current, value)
      update(next)
      setMessage('扔到了 ' + value + ' 点，向前走 ' + value + ' 站！')
      later(walkStep, 450)
    }, FLIGHT_ROLL_MS)
  }

  const onPick = (id: string) => {
    const cur = gameRef.current
    if (solved) return
    const { state, outcome } = answerTask(cur, id)
    if (outcome === 'ignored') return
    if (outcome === 'wrong') {
      sfx.wrong()
      setWrong((w) => (w.includes(id) ? w : [...w, id]))
      setTaskMsg('再想想，换一个试试～')
      update(state)
      return
    }
    sfx.correct()
    setSolved(true)
    setTaskMsg('答对啦！可以再扔骰子了')
    later(() => {
      update(state)
      setSolved(false)
      setWrong([])
      setMessage('任务完成！再点骰子继续走吧')
    }, 900)
  }

  const task = currentTask(game)
  const showTask = game.phase === 'task' && task !== null
  const done = game.phase === 'done'
  const diceEnabled = canRoll(game) && !rolling && !solved


  return (
    <>
      <div className="fish-top flight-top">
        <span className="fish-pill" data-flight-pos={game.pos}>
          📍 第 {game.pos} / {FLIGHT_FINISH} 站
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: (game.pos / FLIGHT_FINISH) * 100 + '%' }} />
        </div>
        <button
          type="button"
          className="flight-dice"
          onClick={onDice}
          disabled={!diceEnabled}
          aria-label="扔骰子"
          data-enabled={diceEnabled ? '1' : '0'}
        >
          <DiceFace value={face} rolling={rolling} />
          <span className="flight-dice-label">
            {rolling ? '转呀转…' : game.phase === 'moving' ? '走路中…' : done ? (face ?? '') + ' 点' : showTask || solved ? '先做任务' : '点我扔骰子'}
          </span>
        </button>
      </div>

      <div className={"flight-board flight-map" + (showTask ? " flight-map-with-task" : "")} data-phase={game.phase} data-pos={game.pos} data-dice={face ?? ''}>
        <FlightMapArt />
        {game.cells.map((cell) => {
          const p = FLIGHT_LAYOUT[cell.index]
          const here = cell.index === game.pos
          const passed = cell.index < game.pos
          const side = LABEL_SIDE[cell.index] ?? 'below'
          return (
            <div
              key={cell.index}
              className={
                'flight-node flight-node-' + cell.kind + ' label-' + side + (here ? ' here' : '') + (passed ? ' passed' : '')
              }
              style={{ left: p.x + '%', top: p.y + '%' }}
              data-cell={cell.index}
              data-kind={cell.task ? cell.task.kind : cell.kind}
            >
              <span className="flight-node-dot">
                {cell.kind === 'start' ? '🚩' : cell.kind === 'finish' ? '🏁' : cell.index}
              </span>
              <span className="flight-node-label">
                {cell.kind === 'start' ? (
                  '起点'
                ) : cell.kind === 'finish' ? (
                  '终点'
                ) : (
                  <>
                    <span className="flight-node-icon">{cell.task?.icon}</span>
                    {cell.task?.title}
                  </>
                )}
              </span>
            </div>
          )
        })}
        <img
          className={'flight-piece' + (walking ? ' walking' : '')}
          src={prefersWebp() ? doudouPieceWebp : doudouPiecePng}
          alt="豆豆的棋子"
          draggable={false}
          data-piece-pos={game.pos}
          data-piece-x={pieceAt.x.toFixed(1)}
          data-piece-y={pieceAt.y.toFixed(1)}
          style={{ left: pieceAt.x + '%', top: pieceAt.y + '%' } as CSSProperties}
        />
      </div>

      <div className="memory-msg flight-msg" aria-live="polite">
        {message}
      </div>

      {showTask && task && (
        <div className="flight-task-wrap">
          <TaskPanel
            task={task}
            cellIndex={game.pos}
            wrong={wrong}
            solved={solved}
            message={taskMsg}
            onPick={onPick}
          />
        </div>
      )}

      {done && result && (
        <div className="result-area flight-result">
          <div className="correct-banner">🎉 到达终点，飞行棋完成！</div>
          <div className="reward-line">
            {result.coins > 0 && (
              <span className="reward-coin">
                <CoinIcon size={24} /> +{result.coins} 金币
              </span>
            )}
            {result.xp > 0 && (
              <span className="reward-xp">
                <StarIcon size={20} /> +{result.xp} 经验
              </span>
            )}
            {result.coins === 0 && result.xp === 0 && (
              <span className="reward-practice">今天的飞行棋奖励已经领过啦，还可以继续玩～</span>
            )}
          </div>
          <button
            ref={againRef}
            className="btn btn-yellow flight-again"
            onClick={() => {
              sfx.click()
              onRestart()
            }}
          >
            再玩一次
          </button>
        </div>
      )}

      {!done && (
        <p className="tip-line" style={{ textAlign: 'center' }}>
          扔骰子，按点数沿着小路一站一站往前走。停在站点上完成任务，就能继续扔。走到终点就赢啦！
        </p>
      )}
    </>
  )
}

export default function FlightChessModal() {
  const [gameKey, setGameKey] = useState(0)
  const coins = useSave((s) => s.coins)
  return (
    <Modal
      title="飞行棋"
      icon="🎲"
      className="flight-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <FlightGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
