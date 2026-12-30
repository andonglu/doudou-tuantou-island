import { useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { generateMissingQuestion, type MissingQuestion } from '../game/realms'
import { adaptiveDifficulty, levelForXp } from '../game/economy'
import GameSceneBanner from './GameSceneBanner'
import missingSceneArt from '../assets/missing/doudou-tuantuan-missing-scene.jpg'

const TOTAL = 5

function newMissing(): MissingQuestion {
  const st = useSave.getState()
  return generateMissingQuestion(adaptiveDifficulty(levelForXp(st.xp), st.settings.difficulty, st.recentAnswers ?? []))
}

function MissingGame({ onRestart }: { onRestart: () => void }) {
  const recordAnswer = useSave((s) => s.recordAnswer)
  const [index, setIndex] = useState(0)
  const [question, setQuestion] = useState<MissingQuestion>(newMissing)
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'revealed'>('idle')
  const [done, setDone] = useState(false)
  const [result, setResult] = useState<{ coins: number; xp: number } | null>(null)

  const pick = (n: number) => {
    if (status !== 'idle') return
    if (n === question.answer) {
      recordAnswer('missing', wrongPicks.length === 0)
      setStatus('correct')
      sfx.correct()
    } else if (!wrongPicks.includes(n)) {
      const next = [...wrongPicks, n]
      setWrongPicks(next)
      sfx.wrong()
      if (next.length >= 2) {
        setStatus('revealed')
        recordAnswer('missing', false)
      }
    }
  }

  const next = () => {
    sfx.click()
    if (index + 1 >= TOTAL) {
      const r = useSave.getState().finishMissingQuiz()
      setResult(r)
      setDone(true)
      sfx.win()
      return
    }
    setIndex(index + 1)
    setQuestion(newMissing())
    setWrongPicks([])
    setStatus('idle')
  }

  const showAnswer = status !== 'idle'

  return (
    <>
      <div className="fish-top">
        <span className="fish-pill">
          🎁 第 {Math.min(index + 1, TOTAL)} / {TOTAL} 题
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: `${(index / TOTAL) * 100}%` }} />
        </div>
      </div>

      {done && result ? (
        <div className="result-area">
          <div className="correct-banner">🎉 5 道算式都补完啦！</div>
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
              <span className="reward-practice">今天的算式宝箱奖励已经领过啦，明天再来～</span>
            )}
          </div>
          <button
            className="btn btn-yellow"
            onClick={() => {
              sfx.click()
              onRestart()
            }}
          >
            再来一组
          </button>
        </div>
      ) : (
        <>
          <div className="equation missing-equation">
            {question.left === null ? (
              <span className={`eq-blank ${showAnswer ? 'filled' : ''}`}>{showAnswer ? question.answer : '?'}</span>
            ) : (
              <span>{question.left}</span>
            )}
            <span className="eq-op">{question.op === '+' ? '+' : '−'}</span>
            {question.right === null ? (
              <span className={`eq-blank ${showAnswer ? 'filled' : ''}`}>{showAnswer ? question.answer : '?'}</span>
            ) : (
              <span>{question.right}</span>
            )}
            <span className="eq-op">=</span>
            <span className="missing-result">{question.result}</span>
          </div>

          <div className="choose-tip">
            {status === 'idle'
              ? '选一选，问号里应该填几？'
              : status === 'correct'
                ? '答对啦！'
                : `正确答案是 ${question.answer}，下次一定行！`}
          </div>

          <div className="choices">
            {question.choices.map((c) => {
              const wrong = wrongPicks.includes(c)
              const showCorrect = showAnswer && c === question.answer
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
        加法可以想“还差几”，减法可以想“加上几就回到原来的数”。
      </p>
    </>
  )
}

export default function MissingNumberModal() {
  const [gameKey, setGameKey] = useState(0)
  const coins = useSave((s) => s.coins)
  return (
    <Modal
      title="算式宝箱"
      icon="🧮"
      className="missing-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={missingSceneArt} caption="沙滩藏宝箱 · 算式宝箱" />
      <MissingGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
