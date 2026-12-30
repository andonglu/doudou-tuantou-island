import { useState, type ReactNode } from 'react'
import { useScrollNextVisible } from '../hooks/useScrollNextVisible'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import {
  generateCountQuestion,
  generateMoneyQuestion,
  generateTimeQuestion,
  type CountQuestion,
  type MoneyQuestion,
  type TimeQuestion
} from '../game/questions'
import type { SkillId } from '../game/types'
import GameSceneBanner from './GameSceneBanner'
import countSceneArt from '../assets/count/doudou-tuantuan-count-scene.jpg'
import timeSceneArt from '../assets/time/doudou-tuantuan-time-scene.jpg'
import moneySceneArt from '../assets/money/doudou-tuantuan-money-scene.jpg'

const TOPIC_SCENES: Record<string, { src: string; caption: string }> = {
  count: { src: countSceneArt, caption: '花园草地 · 一起数一数' },
  time: { src: timeSceneArt, caption: '时钟小屋 · 看看几点了' },
  money: { src: moneySceneArt, caption: '小岛小卖部 · 一起认钱' },
}

type Topic = 'count' | 'time' | 'money'

interface TopicView {
  prompt: string
  answer: string
  choices: string[]
  skill: SkillId
  body: ReactNode
}

function clockHand(angle: number, length: number, width: number) {
  const rad = ((angle - 90) * Math.PI) / 180
  return {
    x2: 80 + Math.cos(rad) * length,
    y2: 80 + Math.sin(rad) * length,
    width
  }
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const hourAngle = ((hour % 12) + minute / 60) * 30
  const minuteAngle = minute * 6
  const hourHand = clockHand(hourAngle, 32, 7)
  const minuteHand = clockHand(minuteAngle, 48, 4)
  return (
    <svg className="topic-clock" viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="80" r="68" fill="#fffaf0" stroke="#e2b56a" strokeWidth="8" />
      <circle cx="80" cy="80" r="58" fill="#fffdf8" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180
        const x = 80 + Math.sin(angle) * 46
        const y = 80 - Math.cos(angle) * 46
        return (
          <text key={i} x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#8a6a4a">
            {i === 0 ? 12 : i}
          </text>
        )
      })}
      <line x1="80" y1="80" x2={hourHand.x2} y2={hourHand.y2} stroke="#5b3a1e" strokeWidth={hourHand.width} strokeLinecap="round" />
      <line x1="80" y1="80" x2={minuteHand.x2} y2={minuteHand.y2} stroke="#e07a4a" strokeWidth={minuteHand.width} strokeLinecap="round" />
      <circle cx="80" cy="80" r="5" fill="#e07a4a" />
    </svg>
  )
}

function viewFor(topic: Topic): TopicView {
  if (topic === 'count') {
    const q: CountQuestion = generateCountQuestion()
    return {
      prompt: `数一数，一共有几个${q.name}？`,
      answer: String(q.count),
      choices: q.choices.map(String),
      skill: 'count',
      body: (
        <div className="count-grid" aria-label={`${q.count} 个${q.name}`}>
          {Array.from({ length: q.count }).map((_, i) => (
            <span key={i} className="count-item">
              {q.emoji}
            </span>
          ))}
        </div>
      )
    }
  }
  if (topic === 'time') {
    const q: TimeQuestion = generateTimeQuestion()
    return {
      prompt: '看一看时钟，现在是几点？',
      answer: `${q.hour}:${q.minute === 0 ? '00' : '30'}`,
      choices: q.choices,
      skill: 'time',
      body: <Clock hour={q.hour} minute={q.minute} />
    }
  }
  const q: MoneyQuestion = generateMoneyQuestion()
  return {
    prompt: '这些钱一共是多少？',
    answer: `${q.answer}元`,
    choices: q.choices.map((n) => `${n}元`),
    skill: 'money',
    body: (
      <div className="money-row">
        {q.pieces.map((piece, i) => (
          <span key={i} className={piece.note ? 'money-note' : 'money-coin'}>
            {piece.yuan}元
          </span>
        ))}
      </div>
    )
  }
}

const TITLES: Record<Topic, { title: string; icon: string }> = {
  count: { title: '数一数', icon: '🔢' },
  time: { title: '认时间', icon: '🕐' },
  money: { title: '认人民币', icon: '🪙' }
}

export default function TopicModal({ topic }: { topic: Topic }) {
  const coins = useSave((s) => s.coins)
  const rewardQuestion = useSave((s) => s.rewardQuestion)
  const recordAnswer = useSave((s) => s.recordAnswer)
  const [round, setRound] = useState(() => viewFor(topic))
  const [wrong, setWrong] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'revealed'>('idle')
  const [gain, setGain] = useState({ rewarded: false, coins: 0, xp: 0 })
  const meta = TITLES[topic]
  useScrollNextVisible(status !== 'idle', round.answer)

  const pick = (choice: string) => {
    if (status !== 'idle' || wrong.includes(choice)) return
    if (choice === round.answer) {
      const res = rewardQuestion()
      recordAnswer(round.skill, wrong.length === 0)
      setGain(res)
      setStatus('correct')
      sfx.correct()
      if (res.rewarded) window.setTimeout(() => sfx.coin(), 200)
    } else {
      const next = [...wrong, choice]
      setWrong(next)
      sfx.wrong()
      if (next.length >= 2) {
        setStatus('revealed')
        recordAnswer(round.skill, false)
      }
    }
  }

  return (
    <Modal
      title={meta.title}
      icon={meta.icon}
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={TOPIC_SCENES[topic].src} caption={TOPIC_SCENES[topic].caption} focus={topic === 'time' ? 'down' : undefined} />
      <p className="topic-prompt">{round.prompt}</p>
      {round.body}
      <div className="choices">
        {round.choices.map((choice) => {
          const isWrong = wrong.includes(choice)
          const show = status !== 'idle' && choice === round.answer
          return (
            <button
              key={choice}
              className={`choice-btn ${isWrong ? 'wrong' : ''} ${show ? 'correct' : ''}`}
              onClick={() => pick(choice)}
              disabled={status !== 'idle' || isWrong}
            >
              {choice}
            </button>
          )
        })}
      </div>
      {status === 'correct' && (
        <div className="result-area">
          <div className="correct-banner">答对啦！</div>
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
          <button
            className="btn btn-green btn-next"
            onClick={() => {
              sfx.click()
              setRound(viewFor(topic))
              setWrong([])
              setStatus('idle')
            }}
          >
            再来一题
          </button>
        </div>
      )}
      {status === 'revealed' && (
        <div className="result-area">
          <div className="hint-text">答案是 {round.answer}</div>
          <button
            className="btn btn-green btn-next"
            onClick={() => {
              sfx.click()
              setRound(viewFor(topic))
              setWrong([])
              setStatus('idle')
            }}
          >
            换一题
          </button>
        </div>
      )}
    </Modal>
  )
}
