import { useState } from 'react'
import { useScrollNextVisible } from '../hooks/useScrollNextVisible'
import Modal from './Modal'
import VisualAidView from './VisualAidView'
import { ChestIcon, CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { generateQuestion } from '../game/questions'
import { adaptiveDifficulty, levelForXp, paceFor } from '../game/economy'
import type { Question } from '../game/types'
import GameSceneBanner from './GameSceneBanner'
import chestSceneArt from '../assets/chest/doudou-tuantuan-chest-scene.jpg'

function newQuestion(): Question {
  const st = useSave.getState()
  const recent = st.recentAnswers ?? []
  return generateQuestion(adaptiveDifficulty(levelForXp(st.xp), st.settings.difficulty, recent), Math.random, paceFor(recent))
}

export default function CoinChestModal() {
  const coins = useSave((s) => s.coins)
  const answered = useSave((s) => s.daily.answered)
  const limit = useSave((s) => s.settings.dailyQuestionLimit)
  const rewardQuestion = useSave((s) => s.rewardQuestion)
  const recordAnswer = useSave((s) => s.recordAnswer)

  const [question, setQuestion] = useState<Question>(newQuestion)
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'revealed'>('idle')
  const [gain, setGain] = useState({ rewarded: false, coins: 0, xp: 0 })
  const [burst, setBurst] = useState(0)

  const practice = answered >= limit
  const solved = status !== 'idle'
  const skill = question.op === '+' ? 'add' : 'sub'
  useScrollNextVisible(status !== 'idle', question.answer)

  const pick = (n: number) => {
    if (solved || wrongPicks.includes(n)) return
    if (n === question.answer) {
      const res = rewardQuestion()
      recordAnswer(skill, wrongPicks.length === 0)
      setGain(res)
      setStatus('correct')
      setBurst((b) => b + 1)
      sfx.correct()
      if (res.rewarded) window.setTimeout(() => sfx.coin(), 200)
    } else {
      const next = [...wrongPicks, n]
      setWrongPicks(next)
      sfx.wrong()
      if (next.length >= 2) {
        setStatus('revealed')
        recordAnswer(skill, false)
      }
    }
  }

  const next = () => {
    sfx.click()
    setQuestion(newQuestion())
    setWrongPicks([])
    setStatus('idle')
    setGain({ rewarded: false, coins: 0, xp: 0 })
  }

  return (
    <Modal
      title="金币宝箱"
      icon={<ChestIcon size={36} />}
      className="chest-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={chestSceneArt} caption="树洞宝库 · 打开金币宝箱" />
      <div className={`daily-pill ${practice ? 'practice' : ''}`}>
        🎁 {practice ? '练习时间 · 今日已领完' : `今日 ${answered} / ${limit}`}
      </div>

      <div className="equation" key={`${question.a}${question.op}${question.b}`}>
        <span>{question.a}</span>
        <span className="eq-op">{question.op === '+' ? '+' : '−'}</span>
        <span>{question.b}</span>
        <span className="eq-op">=</span>
        <span className={`eq-answer ${status === 'correct' ? 'filled' : ''}`}>
          {status === 'correct' ? question.answer : '?'}
        </span>
      </div>

      <VisualAidView visual={question.visual} />

      {status === 'idle' && <div className="choose-tip">选一选</div>}

      {status === 'idle' && (
        <div className="choices">
          {question.choices.map((c) => (
            <button
              key={c}
              className={`choice-btn ${wrongPicks.includes(c) ? 'wrong' : ''}`}
              onClick={() => pick(c)}
              disabled={wrongPicks.includes(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {status === 'revealed' && (
        <>
          <div className="choices">
            {question.choices.map((c) => (
              <button
                key={c}
                className={`choice-btn ${c === question.answer ? 'correct' : ''} ${wrongPicks.includes(c) ? 'wrong' : ''}`}
                disabled
              >
                {c}
              </button>
            ))}
          </div>
          <div className="result-area">
            <div className="hint-text">
              正确答案是 <b>{question.answer}</b>，下次一定行！
            </div>
            <button className="btn btn-green btn-next" onClick={next}>
              <StarIcon size={20} /> 下一题
            </button>
          </div>
        </>
      )}

      {status === 'correct' && (
        <div className="result-area">
          <div className="correct-banner">答对啦！</div>
          <div className="reward-line">
            {gain.rewarded ? (
              <>
                <span className="reward-coin">
                  <CoinIcon size={26} /> +{gain.coins} 金币
                </span>
                <span className="reward-xp">
                  <StarIcon size={22} /> +{gain.xp} 经验
                </span>
              </>
            ) : (
              <span className="reward-practice">练习模式 · 这次不计金币和经验</span>
            )}
          </div>
          <button className="btn btn-green btn-next" onClick={next}>
            <StarIcon size={20} /> 下一题
          </button>
        </div>
      )}

      {status === 'correct' && (
        <div className="coin-burst" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={`${burst}-${i}`} style={{ left: `${8 + i * 10}%`, animationDelay: `${(i % 4) * 0.05}s` }}>
              🪙
            </span>
          ))}
        </div>
      )}
    </Modal>
  )
}
