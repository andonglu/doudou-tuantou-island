import { useMemo, useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { generateQuestion } from '../game/questions'
import { adaptiveDifficulty, levelForXp, paceFor } from '../game/economy'
import { FISHING_DAILY_CASTS } from '../game/content'
import type { Question } from '../game/types'
import sitArtWebp from '../assets/opt/fishing-sit.webp'
import sitArtJpg from '../assets/opt/fishing-sit.jpg'

/** 河里同时游着的小鱼数量 */
export const FISHING_FISH_COUNT = 6

const FISH_COLORS = [
  { body: '#ff9a4d', fin: '#f07a2e', belly: '#ffe0b8' },
  { body: '#ff7fa5', fin: '#e85a86', belly: '#ffd3df' },
  { body: '#ffd257', fin: '#e8a52e', belly: '#fff3c2' },
  { body: '#8fd36b', fin: '#62b347', belly: '#e2f6cf' },
  { body: '#b79cff', fin: '#8f72e6', belly: '#e8e0ff' },
  { body: '#5fc9e8', fin: '#3aa6c9', belly: '#d8f4fc' }
]

/** 每条鱼的泳道：top 为河里的纵向位置（%），dir 为游动方向，dur 为单程秒数 */
const LANES = [
  { top: 33, left: 57, dir: 1, dur: 7.5, delay: 0 },
  { top: 47, left: 72, dir: -1, dur: 8.5, delay: -3 },
  { top: 62, left: 56, dir: 1, dur: 9.5, delay: -5 },
  { top: 78, left: 70, dir: -1, dur: 7, delay: -2 },
  { top: 40, left: 87, dir: -1, dur: 10, delay: -6 },
  { top: 66, left: 87, dir: 1, dur: 8, delay: -1 }
]

function newFishingQuestion(): Question {
  const st = useSave.getState()
  const recent = st.recentAnswers ?? []
  return generateQuestion(adaptiveDifficulty(levelForXp(st.xp), st.settings.difficulty, recent), Math.random, paceFor(recent))
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 正确答案 + 原有干扰项，再补几个相近的数字，凑成 FISHING_FISH_COUNT 条互不相同的鱼 */
export function fishingFishNumbers(q: Question, count = FISHING_FISH_COUNT): number[] {
  const nums: number[] = []
  const push = (n: number) => {
    if (n >= 0 && !nums.includes(n)) nums.push(n)
  }
  push(q.answer)
  for (const c of q.choices) push(c)
  const offsets = shuffle([3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 11, -11, 12, -12])
  for (const d of offsets) {
    if (nums.length >= count) break
    push(q.answer + d)
  }
  for (let d = 1; nums.length < count; d++) push(q.answer + d)
  return shuffle(nums.slice(0, count))
}

function FishSvg({ index, faceLeft, mood }: { index: number; faceLeft: boolean; mood: 'swim' | 'wrong' | 'caught' }) {
  const c = FISH_COLORS[index % FISH_COLORS.length]
  return (
    <svg
      className="fish-svg"
      viewBox="0 0 124 72"
      aria-hidden="true"
      style={faceLeft ? undefined : { transform: 'scaleX(-1)' }}
    >
      <path d="M98 36 L122 16 Q113 36 122 56 Z" fill={c.fin} />
      <ellipse cx="66" cy="37" rx="42" ry="25" fill={c.body} />
      <ellipse cx="72" cy="47" rx="27" ry="12" fill={c.belly} opacity="0.8" />
      <path d="M50 14 Q62 0 76 16 Z" fill={c.fin} />
      <path d="M56 57 Q66 70 78 57 Z" fill={c.fin} />
      {mood === 'caught' ? (
        <path d="M40 33 q 5 -5 10 0" stroke="#2b1b12" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      ) : (
        <>
          <circle cx="44" cy="32" r="7.5" fill="#fff" />
          <circle cx="43" cy="33" r="4.2" fill="#2b1b12" />
          <circle cx="41.6" cy="31.4" r="1.5" fill="#fff" />
        </>
      )}
      <path d="M24 40 Q29 44 34 40" stroke="#8a5a35" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <ellipse cx="57" cy="27" rx="4.4" ry="2.6" fill="#ff8fa0" opacity="0.75" transform="rotate(-20 57 27)" />
    </svg>
  )
}

type Status = 'idle' | 'caught'

export default function FishingModal() {
  const daily = useSave((s) => s.daily)
  const coins = useSave((s) => s.coins)
  const fishingCast = useSave((s) => s.fishingCast)
  const recordAnswer = useSave((s) => s.recordAnswer)
  const [question, setQuestion] = useState<Question>(newFishingQuestion)
  const [fishNums, setFishNums] = useState<number[]>(() => fishingFishNumbers(question))
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [shakePick, setShakePick] = useState<number | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [gain, setGain] = useState({ rewarded: false, coins: 0, xp: 0 })
  const [bubble, setBubble] = useState('看看旁边的题目，点身上数字等于答案的小鱼！')
  const [caughtIndex, setCaughtIndex] = useState(0)

  const caughtToday = Math.max(0, FISHING_DAILY_CASTS - daily.fishLeft)
  const exhausted = daily.fishLeft <= 0

  const lanes = useMemo(() => shuffle(LANES).slice(0, fishNums.length), [fishNums])

  const pick = (choice: number) => {
    if (status !== 'idle' || exhausted) return
    if (choice === question.answer) {
      const r = fishingCast(true)
      if (!r.ok) return
      recordAnswer(question.op === '+' ? 'add' : 'sub', wrongPicks.length === 0)
      setGain({ rewarded: r.rewarded, coins: r.coins, xp: r.xp })
      setCaughtIndex(fishNums.indexOf(choice))
      setStatus('caught')
      setShakePick(null)
      setBubble(r.rewarded ? '钓上来啦！' : '钓上来啦！今天的钓鱼奖励已经领满啦')
      sfx.correct()
      if (r.rewarded) window.setTimeout(() => sfx.coin(), 200)
    } else {
      fishingCast(false)
      if (!wrongPicks.includes(choice)) setWrongPicks([...wrongPicks, choice])
      setShakePick(choice)
      window.setTimeout(() => setShakePick((cur) => (cur === choice ? null : cur)), 600)
      setBubble('这条小鱼身上的数字不对哦，它游走了一下又回来了，再算一算～')
      sfx.wrong()
    }
  }

  const nextCast = () => {
    if (exhausted) return
    sfx.click()
    const q = newFishingQuestion()
    setQuestion(q)
    setFishNums(fishingFishNumbers(q))
    setWrongPicks([])
    setShakePick(null)
    setStatus('idle')
    setGain({ rewarded: false, coins: 0, xp: 0 })
    setCaughtIndex(0)
    setBubble('看看旁边的题目，点身上数字等于答案的小鱼！')
  }

  const opText = question.op === '+' ? '+' : '−'
  const showDone = exhausted && status !== 'caught'

  return (
    <Modal
      title="岸边钓鱼"
      icon="🎣"
      className="fishing-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <div className="fish-top">
        <span className="fish-pill">
          🐟 今天已钓 {Math.min(caughtToday, FISHING_DAILY_CASTS)} / {FISHING_DAILY_CASTS} 条
        </span>
        <span className="fish-pill">🎣 还能钓 {Math.max(0, daily.fishLeft)} 条</span>
      </div>

      <div className={`fishing-scene ${status === 'caught' ? 'is-caught' : ''}`}>
        <div className="fishing-sky" />
        <div className="fishing-river">
          <span className="river-wave w1" />
          <span className="river-wave w2" />
          <span className="river-wave w3" />
          <span className="river-wave w4" />
        </div>
        <div className="fishing-bank">
          <span className="bank-grass" />
        </div>

        <picture>
          <source srcSet={sitArtWebp} type="image/webp" />
          <img className="fishing-sit" src={sitArtJpg} alt="豆豆和团团坐在岸边钓鱼" draggable={false} />
        </picture>

        {status === 'caught' && (
          <div className="fishing-hook-anchor" aria-hidden="true">
            <span className="fishing-hook-line" />
            <span className="fishing-hooked-fish">
              <FishSvg index={Math.max(0, caughtIndex)} faceLeft={false} mood="caught" />
              <span className="fish-num on-body">{question.answer}</span>
            </span>
          </div>
        )}

        {!showDone && (
          <div className="fishing-question-card" aria-label="题目">
            <div className="fishing-question-label">题目</div>
            <div className="fish-question">
              <span>{question.a}</span>
              <span className="eq-op">{opText}</span>
              <span>{question.b}</span>
              <span className="eq-op">=</span>
              <span className="fish-mark">{status === 'caught' ? question.answer : '?'}</span>
            </div>
          </div>
        )}

        {!showDone &&
          fishNums.map((c, i) => {
            const lane = lanes[i % lanes.length]
            const wrong = wrongPicks.includes(c)
            const isCorrect = status === 'caught' && c === question.answer
            const gone = status === 'caught' && !isCorrect
            return (
              <button
                key={c}
                className={`river-fish ${wrong ? 'wrong' : ''} ${shakePick === c ? 'shake' : ''} ${
                  isCorrect ? 'hooked-away' : ''
                } ${gone ? 'swum' : ''}`}
                style={{
                  top: `${lane.top}%`,
                  left: `${lane.left}%`,
                  ['--swim-dir' as string]: lane.dir,
                  ['--swim-dur' as string]: `${lane.dur}s`,
                  ['--swim-delay' as string]: `${lane.delay}s`
                }}
                onClick={() => pick(c)}
                disabled={status === 'caught'}
                aria-label={`小鱼 数字 ${c}`}
              >
                <span className="river-fish-swim">
                  <span className="river-fish-bob">
                    <FishSvg index={i} faceLeft={lane.dir < 0} mood="swim" />
                    <span className="fish-num on-body">{c}</span>
                  </span>
                </span>
              </button>
            )
          })}

        {status === 'caught' && (
          <div className="fishing-caught-card">
            <div className="fishing-caught-title">🎣 钓上来一条鱼！</div>
            <div className="reward-line">
              {gain.rewarded ? (
                <>
                  <span className="reward-coin">
                    <CoinIcon size={22} /> +{gain.coins} 金币
                  </span>
                  <span className="reward-xp">
                    <StarIcon size={18} /> +{gain.xp} 经验
                  </span>
                </>
              ) : (
                <span className="reward-practice">今天的钓鱼奖励已经领满或已达经验上限</span>
              )}
            </div>
            <button className="btn btn-green btn-next" onClick={nextCast} disabled={exhausted}>
              {exhausted ? '今天钓满啦' : '再钓一条'}
            </button>
          </div>
        )}

        {showDone && (
          <div className="fishing-done-card">
            <div className="locked-emoji">🌅🎣</div>
            <div className="locked-title">今天已经钓满 {FISHING_DAILY_CASTS} 条鱼啦</div>
            <div className="locked-sub">明天再来岸边和豆豆、团团一起钓鱼吧！</div>
          </div>
        )}

        {exhausted && status === 'caught' && (
          <div className="fishing-done-note">今天已经钓满 {FISHING_DAILY_CASTS} 条鱼啦，明天再来吧！</div>
        )}
      </div>

      <div className="fish-bubble">
        {showDone ? `今天已经钓满 ${FISHING_DAILY_CASTS} 条鱼啦，明天再来吧！` : bubble}
      </div>
    </Modal>
  )
}
