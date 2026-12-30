import { useState } from 'react'
import type { MulQuestion } from '../game/questions'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { generateMulQuestion } from '../game/questions'
import { useUi } from '../game/ui'
import { levelForXp, xpForLevel } from '../game/economy'
import { ELF_UNLOCK_LEVEL, LIBRARY_UNLOCK_LEVEL } from '../game/content'
import GameSceneBanner from './GameSceneBanner'
import librarySceneArt from '../assets/library/doudou-tuantuan-library-scene.jpg'

const BOOK_COLORS = ['#ff8a7a', '#ffd257', '#6fd8c9', '#8fb9ff', '#f6a6d8', '#ffb35c', '#7fe0a8', '#b98ef0']
const STAR_EMOJI = ['⭐', '🌟', '🍎', '🌼']

function BookRow({ x, y, count, height = 20, seed = 0 }: { x: number; y: number; count: number; height?: number; seed?: number }) {
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const w = 9 + ((i + seed) % 3) * 2.2
        const h = height - ((i * 3 + seed) % 5)
        return (
          <rect
            key={i}
            x={x + i * 15}
            y={y - h}
            width={w}
            height={h}
            rx="2"
            fill={BOOK_COLORS[(i + seed) % BOOK_COLORS.length]}
          />
        )
      })}
    </g>
  )
}

function LibraryArt({ opened }: { opened: boolean }) {
  return (
    <svg className="library-svg" viewBox="0 0 560 210" aria-hidden="true">
      <rect x="0" y="0" width="560" height="210" fill="#ffe8c4" />
      <rect x="0" y="162" width="560" height="48" fill="#e7b884" />
      {[176, 190, 202].map((y) => (
        <line key={y} x1="0" y1={y} x2="560" y2={y} stroke="#d7a56f" strokeWidth="2.5" />
      ))}
      <ellipse cx="250" cy="178" rx="118" ry="17" fill="#c4ecd6" stroke="#8fd3b0" strokeWidth="4" />
      <ellipse cx="250" cy="178" rx="74" ry="10" fill="none" stroke="#e9faf0" strokeWidth="3" />

      {/* 左侧大书架 */}
      <rect x="14" y="24" width="148" height="126" rx="10" fill="#c98a4b" stroke="#a56a36" strokeWidth="4" />
      {[52, 82, 112].map((y) => (
        <line key={y} x1="22" y1={y} x2="154" y2={y} stroke="#a56a36" strokeWidth="5" strokeLinecap="round" />
      ))}
      <BookRow x={24} y={50} count={9} seed={0} />
      <BookRow x={24} y={80} count={9} seed={3} />
      <BookRow x={24} y={110} count={9} seed={5} />
      <BookRow x={24} y={140} count={9} seed={2} />

      {/* 圆窗 */}
      <circle cx="214" cy="66" r="30" fill="#aee4fa" stroke="#fff7e6" strokeWidth="7" />
      <path d="M214 38v56M186 66h56" stroke="#fff7e6" strokeWidth="5" strokeLinecap="round" />

      {/* 矮书架与盆栽 */}
      <rect x="170" y="112" width="104" height="50" rx="8" fill="#c98a4b" stroke="#a56a36" strokeWidth="4" />
      <BookRow x={178} y={140} count={6} seed={4} height={22} />
      <path d="M300 148 q -18 -26 -2 -44 q 8 18 12 44 z" fill="#6fce58" />
      <path d="M306 148 q 20 -22 6 -40 q -6 18 -10 40 z" fill="#5cbb4b" />
      <rect x="292" y="146" width="28" height="24" rx="7" fill="#f0a04b" stroke="#d4802e" strokeWidth="3" />

      {/* 右侧阁楼栏杆 */}
      <rect x="344" y="58" width="200" height="12" rx="6" fill="#b98046" />
      {[350, 378, 406, 434, 462, 490, 518, 538].map((x) => (
        <line key={x} x1={x} y1="28" x2={x} y2="58" stroke="#b98046" strokeWidth="6" strokeLinecap="round" />
      ))}
      <line x1="344" y1="28" x2="544" y2="28" stroke="#b98046" strokeWidth="8" strokeLinecap="round" />

      {/* 楼梯 */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={504 - i * 8}
          y={154 - i * 17}
          width={46 + i * 8}
          height="17"
          rx="4"
          fill={i % 2 ? '#d9a05b' : '#c98a4b'}
          stroke="#a56a36"
          strokeWidth="2.5"
        />
      ))}

      {/* 乘法门 */}
      <g transform="translate(394 64)">
        <path
          d="M0 96 L0 34 Q0 0 38 0 Q76 0 76 34 L76 96 Z"
          fill={opened ? '#fff3c4' : '#e2a45c'}
          stroke="#b9762f"
          strokeWidth="5"
        />
        {opened ? (
          <>
            <path d="M38 0 L38 96 M0 96 L0 34 Q0 0 38 0" fill="none" stroke="#e2a45c" strokeWidth="7" strokeLinejoin="round" />
            <path d="M50 96 L50 28 Q50 14 64 14 L76 22 L76 96 Z" fill="#d9934c" stroke="#b9762f" strokeWidth="4" />
            <path
              d="M12 60 l6 8 10 -12 M20 84 l5 6 8 -10"
              stroke="#f0a92e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="14" cy="30" r="4" fill="#ffe066" />
            <circle cx="30" cy="48" r="3" fill="#ffe066" />
          </>
        ) : (
          <>
            <path d="M38 0 L38 96" stroke="#b9762f" strokeWidth="4" />
            <circle cx="31" cy="62" r="4" fill="#ffe066" stroke="#c88a24" strokeWidth="2" />
            <circle cx="45" cy="62" r="4" fill="#ffe066" stroke="#c88a24" strokeWidth="2" />
            <circle cx="38" cy="42" r="17" fill="#ffd257" stroke="#d99e22" strokeWidth="4" />
            <rect x="29" y="38" width="18" height="14" rx="4" fill="#8a5d1a" />
            <path d="M32 38 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="#8a5d1a" strokeWidth="3.5" />
            <circle cx="38" cy="44" r="2.6" fill="#ffe066" />
          </>
        )}
      </g>

      {/* 挂灯 */}
      <line x1="130" y1="0" x2="130" y2="10" stroke="#b98046" strokeWidth="3" />
      <circle cx="130" cy="16" r="9" fill="#ffe58a" stroke="#e8b13a" strokeWidth="3" />
    </svg>
  )
}

type GateStatus = 'idle' | 'revealed' | 'correct' | 'practice' | 'practiceCorrect'

export default function LibraryModal() {
  const solvedToday = useSave.getState().daily.gateSolved
  const coins = useSave((s) => s.coins)
  const solveGate = useSave((s) => s.solveGate)
  const recordAnswer = useSave((s) => s.recordAnswer)
  const xp = useSave((s) => s.xp)
  const level = levelForXp(xp)
  const setRealm = useUi((s) => s.setRealm)
  const closeModal = useUi((s) => s.close)

  const mulUnlocked = level >= LIBRARY_UNLOCK_LEVEL
  const [opened, setOpened] = useState(mulUnlocked && solvedToday)
  const [question, setQuestion] = useState<MulQuestion | null>(() => {
    if (levelForXp(useSave.getState().xp) < LIBRARY_UNLOCK_LEVEL) return null
    return solvedToday ? generateMulQuestion() : generateMulQuestion(Math.random, { a: 3, b: 4 })
  })
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [status, setStatus] = useState<GateStatus>(solvedToday ? 'practice' : 'idle')
  const [gain, setGain] = useState({ first: false, coins: 0, xp: 0 })

  const pick = (n: number) => {
    if (!question) return
    if (status !== 'idle' && status !== 'practice') return
    if (n === question.answer) {
      recordAnswer('mul', wrongPicks.length === 0)
      if (!opened) {
        const r = solveGate()
        setGain(r)
        setOpened(true)
        setStatus('correct')
        sfx.win()
        if (r.first) window.setTimeout(() => sfx.coin(), 200)
      } else {
        setStatus('practiceCorrect')
        sfx.correct()
      }
    } else if (!wrongPicks.includes(n)) {
      const next = [...wrongPicks, n]
      setWrongPicks(next)
      sfx.wrong()
      if (next.length >= 2) {
        setStatus('revealed')
        recordAnswer('mul', false)
      }
    }
  }

  const nextQuestion = (practice: boolean) => {
    sfx.click()
    setQuestion(generateMulQuestion())
    setWrongPicks([])
    setStatus(practice ? 'practice' : 'idle')
  }

  if (!mulUnlocked || !question) {
    return (
      <Modal title="树屋图书馆" icon="📚" className="library-modal">
        <GameSceneBanner src={librarySceneArt} caption="树屋图书馆 · 一起读绘本" focus="lower" />
        <div className="library-room">
          <LibraryArt opened={false} />
        </div>
        <div className="locked-view">
          <div className="locked-emoji">🔒</div>
          <div className="locked-title">乘法门 {LIBRARY_UNLOCK_LEVEL} 级解锁</div>
          <p className="locked-sub">
            还没到 {LIBRARY_UNLOCK_LEVEL} 级，图书馆先不出口诀题。加法、减法和东边果园的「数一数」现在就可以玩。
          </p>
        </div>
        <div className="library-elf-entry">
          <span className="elf-entry-locked">
            🔒 树屋二楼 · 精灵王国（{ELF_UNLOCK_LEVEL} 级解锁，还差 {Math.max(0, xpForLevel(ELF_UNLOCK_LEVEL) - xp)} 经验）
          </span>
        </div>
      </Modal>
    )
  }

  return (
    <Modal
      title="树屋图书馆"
      icon="📚"
      className="library-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={librarySceneArt} caption="树屋图书馆 · 一起读绘本" focus="lower" />
      <div className="library-room">
        <LibraryArt opened={opened} />
        {!opened && (status === 'idle' || status === 'revealed') && (
          <div className="gate-q">
            {question.a} × {question.b} = ?
          </div>
        )}
        {opened && <div className="gate-open-label">🔓 门开啦</div>}
      </div>

      {status === 'correct' ? (
        <div className="result-area">
          <div className="correct-banner">图书馆的门打开啦！</div>
          <div className="reward-line">
            {gain.first ? (
              <>
                <span className="reward-coin">
                  <CoinIcon size={26} /> +{gain.coins} 金币
                </span>
                <span className="reward-xp">
                  <StarIcon size={22} /> +{gain.xp} 经验
                </span>
              </>
            ) : (
              <span className="reward-practice">今天的开门奖励已经领过啦</span>
            )}
          </div>
          <p className="tip-line" style={{ textAlign: 'center' }}>
            门后面是乘法绘本角——每答对一道乘法题，就能多认识一个算式！
          </p>
          <button className="btn btn-green btn-next" onClick={() => nextQuestion(true)}>
            <StarIcon size={20} /> 再来一道乘法题
          </button>
        </div>
      ) : (
        <>
          <div className="equation library-equation">
            <span>{question.a}</span>
            <span className="eq-op">×</span>
            <span>{question.b}</span>
            <span className="eq-op">=</span>
            <span className={`eq-answer ${status === 'practiceCorrect' ? 'filled' : ''}`}>
              {status === 'practiceCorrect' ? question.answer : '?'}
            </span>
          </div>
          <div className="mul-aid" aria-label={`${question.a} 组，每组 ${question.b} 个`}>
            {Array.from({ length: question.a }).map((_, gi) => (
              <div key={gi} className="mul-group">
                {Array.from({ length: question.b }).map((__, i) => (
                  <span key={i} className="mul-star">
                    {STAR_EMOJI[gi % STAR_EMOJI.length]}
                  </span>
                ))}
              </div>
            ))}
          </div>

          {status === 'practiceCorrect' ? (
            <div className="result-area">
              <div className="correct-banner">答对啦！</div>
              <button className="btn btn-green btn-next" onClick={() => nextQuestion(true)}>
                <StarIcon size={20} /> 再来一道
              </button>
            </div>
          ) : (
            <>
              <div className="choose-tip">
                {opened
                  ? '门已经开啦，再来练一道乘法吧'
                  : status === 'revealed'
                    ? `正确的算式是 ${question.a} × ${question.b} = ${question.answer}`
                    : '选一选，答对就能打开乘法门'}
              </div>
              <div className="choices">
                {question.choices.map((c) => {
                  const wrong = wrongPicks.includes(c)
                  const showCorrect = status === 'revealed' && c === question.answer
                  return (
                    <button
                      key={c}
                      className={`choice-btn ${wrong ? 'wrong' : ''} ${showCorrect ? 'correct' : ''}`}
                      onClick={() => pick(c)}
                      disabled={wrong || status === 'revealed'}
                    >
                      {c}
                    </button>
                  )
                })}
              </div>
              {status === 'revealed' && (
                <div className="result-area">
                  <button className="btn btn-green btn-next" onClick={() => nextQuestion(opened)}>
                    <StarIcon size={20} /> 换一题
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      <div className="library-elf-entry">
        {level >= ELF_UNLOCK_LEVEL ? (
          <button
            className="btn btn-yellow elf-entry-btn"
            onClick={() => {
              sfx.open()
              closeModal()
              setRealm('elf')
            }}
          >
            🧝 上二楼 · 精灵王国
          </button>
        ) : (
          <span className="elf-entry-locked">
            🔒 树屋二楼 · 精灵王国（{ELF_UNLOCK_LEVEL} 级解锁，还差 {Math.max(0, xpForLevel(ELF_UNLOCK_LEVEL) - xp)} 经验）
          </span>
        )}
      </div>
    </Modal>
  )
}
