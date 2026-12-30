import { useState } from 'react'
import FoodIcon from '../food/FoodIcon'
import NutrientSprite from '../food/NutrientSprite'
import { buildNutritionQuizSet, quizChoiceLabel } from '../../game/nutrition/quiz'
import { nutrientById } from '../../game/nutrition/nutrients'
import type { NutrientId, NutritionQuizQuestion } from '../../game/nutrition/types'
import { useSave } from '../../game/store'
import { speakText } from '../../game/speak'
import { sfx } from '../../game/sfx'

interface Props {
  onOpenNutrient: (id: NutrientId) => void
}

export default function NutritionQuiz({ onOpenNutrient }: Props) {
  const [questions, setQuestions] = useState<NutritionQuizQuestion[]>(() => buildNutritionQuizSet(Date.now(), 5))
  const [index, setIndex] = useState(0)
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const wrongNutrients = useSave((s) => s.nutrition.wrongNutrients)

  const q = questions[index]

  const answer = (id: string) => {
    if (pickedId !== null || !q) return
    const correct = id === q.answer
    setPickedId(id)
    if (correct) {
      setScore((v) => v + 1)
      sfx.correct()
    } else {
      sfx.wrong()
    }
    useSave.getState().recordNutritionQuiz(q.nutrientId, correct)
    void speakText(q.explanation, 'zh-CN')
  }

  const next = () => {
    sfx.click()
    if (index + 1 >= questions.length) {
      setFinished(true)
      sfx.levelUp()
    } else {
      setIndex(index + 1)
      setPickedId(null)
    }
  }

  const restart = () => {
    sfx.click()
    setQuestions(buildNutritionQuizSet(Date.now(), 5))
    setIndex(0)
    setPickedId(null)
    setScore(0)
    setFinished(false)
  }

  if (finished) {
    return (
      <div className="nut-card quiz-result-card">
        <div className="quiz-result-badge">🔍 营养小侦探</div>
        <h3>
          这一轮答对了 {score} / {questions.length} 题
        </h3>
        <p>
          {score >= 4
            ? '太厉害了！你已经能把食物、营养和身体联系起来啦。'
            : score >= 2
              ? '不错哦！把答错的题目再看一遍，下一局会更棒。'
              : '没关系，我们去营养实验室看看小精灵们再来挑战吧。'}
        </p>
        <div className="nut-action-row center">
          <button className="btn btn-yellow" onClick={restart}>
            🔄 再来一轮 5 题
          </button>
        </div>
        {wrongNutrients.length > 0 && (
          <div className="quiz-review-box">
            <h4>最近还想加强的营养（点精灵去复习）</h4>
            <div className="quiz-review-row">
              {wrongNutrients.map((nid) => (
                <button
                  key={nid}
                  className="quiz-review-chip"
                  onClick={() => {
                    sfx.click()
                    onOpenNutrient(nid)
                  }}
                >
                  <NutrientSprite nutrientId={nid} size={44} />
                  <span>{nutrientById(nid).name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (!q) return null

  return (
    <div className="nutrition-quiz-view">
      <div className="quiz-top-bar">
        <span className="quiz-progress-pill">
          第 {index + 1} / {questions.length} 题
        </span>
        <span className="quiz-score-pill">已答对 {score} 题</span>
        <button className="btn btn-mini btn-ghost" onClick={() => void speakText(q.prompt, 'zh-CN')}>
          🔊 听题目
        </button>
      </div>

      <div className="nut-card quiz-card">
        <div className="quiz-kind-tag">{q.choiceKind === 'nutrient' ? '🧪 选营养精灵' : '🥕 选食物'}</div>
        <p className="quiz-prompt">{q.prompt}</p>

        <div className={`quiz-choices-grid ${q.choiceKind}`}>
          {q.choices.map((cid) => {
            const isAnswer = cid === q.answer
            const isPicked = cid === pickedId
            let cls = ''
            if (pickedId !== null) {
              if (isAnswer) cls = 'correct'
              else if (isPicked) cls = 'wrong'
              else cls = 'dim'
            }
            return (
              <button key={cid} className={`quiz-choice-card ${cls}`} disabled={pickedId !== null} onClick={() => answer(cid)}>
                {q.choiceKind === 'nutrient' ? <NutrientSprite nutrientId={cid} size={80} /> : <FoodIcon id={cid} size={86} />}
                <span>{quizChoiceLabel(q.choiceKind, cid)}</span>
              </button>
            )
          })}
        </div>

        {pickedId !== null && (
          <div className={`quiz-explain-box ${pickedId === q.answer ? 'good' : 'bad'}`}>
            <b>{pickedId === q.answer ? '🎉 答对啦！' : `💡 正确答案是「${quizChoiceLabel(q.choiceKind, q.answer)}」`}</b>
            <p>{q.explanation}</p>
            <div className="nut-action-row">
              <button className="btn btn-small btn-blue" onClick={() => void speakText(q.explanation, 'zh-CN')}>
                🔊 听讲解
              </button>
              <button className="btn btn-small btn-yellow" onClick={next}>
                {index + 1 >= questions.length ? '查看成绩 →' : '下一题 →'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
