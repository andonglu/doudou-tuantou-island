import { useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { makePatternQuestion } from '../game/realms'
import GameSceneBanner from './GameSceneBanner'
import patternSceneArt from '../assets/pattern/doudou-tuantuan-pattern-scene.jpg'

const TOTAL = 5

function PatternGame({ onRestart }: { onRestart: () => void }) {
  const recordAnswer = useSave((s) => s.recordAnswer)
  const [index, setIndex] = useState(0)
  const [question, setQuestion] = useState(makePatternQuestion)
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'revealed'>('idle')
  const [done, setDone] = useState(false)
  const [result, setResult] = useState<{ coins: number; xp: number } | null>(null)

  const pick = (n: number) => {
    if (status !== 'idle') return
    if (n === question.answer) {
      recordAnswer('pattern', wrongPicks.length === 0)
      setStatus('correct')
      sfx.correct()
    } else if (!wrongPicks.includes(n)) {
      const next = [...wrongPicks, n]
      setWrongPicks(next)
      sfx.wrong()
      if (next.length >= 2) {
        setStatus('revealed')
        recordAnswer('pattern', false)
      }
    }
  }

  const next = () => {
    sfx.click()
    if (index + 1 >= TOTAL) {
      const r = useSave.getState().finishPatternQuiz()
      setResult(r)
      setDone(true)
      sfx.win()
      return
    }
    setIndex(index + 1)
    setQuestion(makePatternQuestion())
    setWrongPicks([])
    setStatus('idle')
  }

  return (
    <>
      <div className="fish-top">
        <span className="fish-pill">
          🍄 第 {Math.min(index + 1, TOTAL)} / {TOTAL} 题
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: `${(index / TOTAL) * 100}%` }} />
        </div>
      </div>

      {done && result ? (
        <div className="result-area">
          <div className="correct-banner">🎉 5 道规律题都完成啦！</div>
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
              <span className="reward-practice">今天的找规律奖励已经领过啦，明天再来～</span>
            )}
          </div>
          <button
            className="btn btn-yellow"
            onClick={() => {
              sfx.click()
              onRestart()
            }}
          >
            再练一组
          </button>
        </div>
      ) : (
        <>
          <div className="pattern-row" aria-label="找规律数列">
            {question.sequence.map((n, i) => (
              <span key={i} className={`pattern-num ${i === 4 ? 'blank' : ''} ${i === 4 && status !== 'idle' ? 'filled' : ''}`}>
                {i === 4 ? (status === 'idle' ? '?' : question.answer) : n}
              </span>
            ))}
          </div>

          <div className="choose-tip">
            {status === 'idle'
              ? '找一找规律，问号里应该填几？'
              : status === 'correct'
                ? '答对啦！'
                : `正确答案是 ${question.answer}，再记一记～`}
          </div>

          <div className="choices">
            {question.choices.map((c) => {
              const wrong = wrongPicks.includes(c)
              const showCorrect = status !== 'idle' && c === question.answer
              return (
                <button
                  key={c}
                  className={`choice-btn ${wrong ? 'wrong' : ''} ${showCorrect ? 'correct' : ''}`}
                  onClick={() => pick(c)}
                  disabled={wrong || status !== 'idle'}
                >
                  {c}
                </button>
              )
            })}
          </div>

          {status !== 'idle' && (
            <div className="result-area">
              <button className="btn btn-green btn-next" onClick={next}>
                <StarIcon size={20} /> {index + 1 >= TOTAL ? '看看奖励' : '下一题'}
              </button>
            </div>
          )}
        </>
      )}

      <p className="tip-line" style={{ textAlign: 'center' }}>
        每组数都按同一个规律变化（每次加几或减几），找到它就能填出问号。
      </p>
    </>
  )
}

export default function PatternModal() {
  const [gameKey, setGameKey] = useState(0)
  const coins = useSave((s) => s.coins)
  return (
    <Modal
      title="找规律"
      icon="🍄"
      className="pattern-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={patternSceneArt} caption="精灵王国花园小径 · 找规律" />
      <PatternGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
