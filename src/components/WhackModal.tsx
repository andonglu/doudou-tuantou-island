import { useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { WHACK_DURATION_MS, WHACK_TARGET } from '../game/content'
import { createWhackBoard, hitWhack, stepWhack, type MoleSpot, type WhackBoard } from '../game/whack'
import { StarIcon } from './Icons'
import GameSceneBanner from './GameSceneBanner'
import whackSceneArt from '../assets/whack/doudou-tuantuan-whack-scene.jpg'

interface WhackResult {
  cleared: boolean
  coins: number
  xp: number
}

function MoleSvg() {
  return (
    <svg className="mole" viewBox="0 0 80 80" aria-hidden="true">
      <ellipse cx="40" cy="74" rx="24" ry="5" fill="rgba(0,0,0,0.15)" />
      <rect x="28" y="42" width="24" height="32" rx="12" fill="#fff0d0" stroke="#e6d2a6" strokeWidth="2.5" />
      <path d="M10 44 Q10 12 40 10 Q70 12 70 44 Q40 52 10 44 Z" fill="#e85a4a" stroke="#c9432f" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="24" cy="28" r="4.5" fill="#fff8ec" />
      <circle cx="42" cy="20" r="5" fill="#fff8ec" />
      <circle cx="58" cy="30" r="4" fill="#fff8ec" />
      <circle cx="50" cy="40" r="3" fill="#fff8ec" />
      <circle cx="32" cy="52" r="3.2" fill="#2b1b12" />
      <circle cx="48" cy="52" r="3.2" fill="#2b1b12" />
      <path d="M35 59 Q40 63 45 59" stroke="#8a5a35" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <ellipse cx="26" cy="59" rx="4" ry="2.6" fill="#ff9aa8" opacity="0.8" />
      <ellipse cx="54" cy="59" rx="4" ry="2.6" fill="#ff9aa8" opacity="0.8" />
    </svg>
  )
}

function WhackGame({ onRestart }: { onRestart: () => void }) {
  const finishWhack = useSave((s) => s.finishWhack)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(WHACK_DURATION_MS)
  const [spots, setSpots] = useState<(MoleSpot | null)[]>(() => Array(9).fill(null))
  const [result, setResult] = useState<WhackResult | null>(null)
  const scoreRef = useRef(0)
  const boardRef = useRef<WhackBoard>(createWhackBoard(Date.now()))
  const endedRef = useRef(false)
  const endAtRef = useRef(Date.now() + WHACK_DURATION_MS)

  const applyBoard = (board: WhackBoard) => {
    boardRef.current = board
    setSpots(board.spots)
  }

  useEffect(() => {
    const tick = window.setInterval(() => {
      if (endedRef.current) return
      const now = Date.now()
      const remain = Math.max(0, endAtRef.current - now)
      setTimeLeft(remain)
      const next = stepWhack(boardRef.current, now, remain)
      if (next !== boardRef.current) applyBoard(next)

      if (remain <= 0) {
        endedRef.current = true
        const res = finishWhack(scoreRef.current)
        setResult(res)
      }
    }, 100)
    return () => window.clearInterval(tick)
  }, [finishWhack])

  const hit = (i: number) => {
    if (endedRef.current) return
    const next = hitWhack(boardRef.current, i, Date.now())
    if (!next) return
    applyBoard(next)
    scoreRef.current += 5
    setScore(scoreRef.current)
    sfx.hit()
  }

  const seconds = Math.ceil(timeLeft / 1000)

  return (
    <>
      <div className="whack-top">
        <span className="whack-score">
          <StarIcon size={22} /> {score} / {WHACK_TARGET}
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: `${Math.min(100, (score / WHACK_TARGET) * 100)}%` }} />
        </div>
        <span className="whack-time">{seconds} 秒</span>
      </div>

      <div className="whack-board">
        {spots.map((s, i) => (
          <button
            key={i}
            className={`hole ${s ? 'has-mole' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              hit(i)
            }}
            aria-label="地洞"
          >
            <span className="hole-pit" />
            {s && <MoleSvg key={s.id} />}
          </button>
        ))}

        {result && (
          <div className="whack-result-overlay">
            <div className="whack-result-card">
              <div className="result-emoji">{result.cleared ? '🎉' : '🍄'}</div>
              <div className="result-title">{result.cleared ? '通关成功！' : '时间到，差一点点！'}</div>
              <div className="result-sub">
                得分 {score} / {WHACK_TARGET}
              </div>
              {result.cleared && (
                <div className="reward-line">
                  {result.coins > 0 && <span className="reward-coin">🪙 +{result.coins} 金币</span>}
                  {result.xp > 0 && <span className="reward-xp">⭐ +{result.xp} 经验</span>}
                  {result.coins === 0 && result.xp === 0 && (
                    <span className="reward-practice">今天的小游戏奖励已经领过啦，明天再来～</span>
                  )}
                </div>
              )}
              <div className="result-btns">
                <button
                  className="btn btn-yellow"
                  onClick={() => {
                    sfx.click()
                    onRestart()
                  }}
                >
                  再玩一次
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="tip-line" style={{ textAlign: 'center' }}>
        蘑菇会从地洞里冒出来，一次一只。点它就能敲到 +5 分！{WHACK_DURATION_MS / 1000} 秒内敲到 {WHACK_TARGET} 分就通关啦。
      </p>
    </>
  )
}

export default function WhackModal() {
  const [gameKey, setGameKey] = useState(0)
  return (
    <Modal title="敲蘑菇 · 第 1 关" icon="🍄" className="whack-modal">
      <GameSceneBanner src={whackSceneArt} caption="蘑菇林间空地 · 敲蘑菇" />
      <WhackGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
