import { useState } from 'react'
import FoodIcon from '../food/FoodIcon'
import Girl from '../Girl'
import { FOOD_CATEGORIES, FOODS, FOOD_MAP } from '../../game/nutrition/foods'
import { MEAL_TASKS, MEAL_TASK_MAP } from '../../game/nutrition/recipes'
import { SLOT_META, foodFitsSlot } from '../../game/nutrition/nutrition'
import { MEAL_PLATE_CAPACITY, evaluateMeal } from '../../game/nutrition/meal'
import type { FoodCategoryId, MealEvaluation, MealSlotId } from '../../game/nutrition/types'
import { useSave } from '../../game/store'
import { useUi } from '../../game/ui'
import { speakText } from '../../game/speak'
import { sfx } from '../../game/sfx'

export default function HealthyMeal() {
  const [taskId, setTaskId] = useState('lu-1')
  const [placed, setPlaced] = useState<string[]>([])
  const [result, setResult] = useState<MealEvaluation | null>(null)
  const [trayCat, setTrayCat] = useState<FoodCategoryId | 'all'>('all')
  const completedTasks = useSave((s) => s.nutrition.mealTasksCompleted)
  const showToast = useUi((s) => s.showToast)

  const task = MEAL_TASK_MAP[taskId] ?? MEAL_TASKS[0]

  const pickTask = (id: string) => {
    sfx.click()
    setTaskId(id)
    setPlaced([])
    setResult(null)
  }

  const addFood = (foodId: string) => {
    if (placed.length >= MEAL_PLATE_CAPACITY) {
      showToast('餐盘放不下啦，先点掉一两样再试试吧')
      return
    }
    sfx.click()
    setPlaced((prev) => (prev.length >= MEAL_PLATE_CAPACITY ? prev : [...prev, foodId]))
    setResult(null)
  }

  const removeFood = (index: number) => {
    sfx.click()
    setPlaced((prev) => prev.filter((_, i) => i !== index))
    setResult(null)
  }

  const checkPlate = () => {
    const ev = evaluateMeal(task, placed)
    setResult(ev)
    void speakText(ev.message, 'zh-CN')
    if (ev.complete) {
      sfx.correct()
      const r = useSave.getState().completeMealTask(task.id)
      if (r.coins > 0 || r.xp > 0) {
        showToast(`餐盘挑战成功！金币 +${r.coins}${r.xp > 0 ? `，经验 +${r.xp}` : ''}`)
      } else {
        showToast('搭配成功！今天的营养小游戏奖励已领满，继续练搭配也很棒～')
      }
    } else {
      sfx.open()
    }
  }

  const liveCovered = (slot: MealSlotId) => placed.some((id) => foodFitsSlot(id, slot))

  return (
    <div className="healthy-meal-view">
      <div className="meal-task-chips">
        {MEAL_TASKS.map((t) => {
          const done = completedTasks.includes(t.id)
          return (
            <button
              key={t.id}
              className={`meal-task-chip ${t.id === task.id ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => pickTask(t.id)}
            >
              <span className="mt-time">{t.mealTime}</span>
              <span>{t.title}</span>
              {done && <span className="mt-star">★</span>}
            </button>
          )
        })}
      </div>

      <div className="meal-prompt-bar nut-card">
        <div className="meal-prompt-head">
          <div className="meal-prompt-avatar">
            <span className="meal-girl-avatar"><Girl /></span>
            <span>豆豆的小厨房</span>
          </div>
          <button className="btn btn-mini btn-blue" onClick={() => void speakText(task.prompt, 'zh-CN')}>
            🔊 听任务
          </button>
        </div>
        <p>{task.prompt}</p>
      </div>

      <div className="plate-stage nut-card">
        <div className="slot-require-row">
          {task.slots.map((slot) => (
            <span key={slot} className={`slot-req-pill ${liveCovered(slot) ? 'covered' : ''}`}>
              {liveCovered(slot) ? '✓ ' : '○ '}
              {SLOT_META[slot].name}
            </span>
          ))}
        </div>

        <div className={`meal-plate ${result?.complete ? 'complete' : ''}`}>
          {placed.length === 0 ? (
            <div className="plate-empty-hint">
              <span>🍽️</span>
              <p>餐盘还是空的，点下面的食物放上来吧</p>
            </div>
          ) : (
            <div className="plate-items">
              {placed.map((fid, idx) => (
                <button
                  key={`${fid}-${idx}`}
                  className="plate-food-item"
                  title="点一下拿回托盘"
                  onClick={() => removeFood(idx)}
                >
                  <FoodIcon id={fid} size={58} />
                  <span>{FOOD_MAP[fid].name}</span>
                  <em>×</em>
                </button>
              ))}
            </div>
          )}
        </div>

        {result && (
          <div className={`meal-result ${result.complete ? 'good' : 'try'}`}>
            <div className="meal-stars">{'★'.repeat(result.score)}{'☆'.repeat(3 - result.score)}</div>
            <p>{result.message}</p>
            <button className="btn btn-mini btn-blue" onClick={() => void speakText(result.message, 'zh-CN')}>
              🔊 再听一遍点评
            </button>
          </div>
        )}

        <div className="nut-action-row center">
          <button className="btn btn-green" onClick={checkPlate} disabled={placed.length === 0}>
            🍽️ 检查一下这餐
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              sfx.click()
              setPlaced([])
              setResult(null)
            }}
          >
            🧹 清空重搭
          </button>
        </div>
      </div>

      <div className="nut-card meal-tray-card">
        <div className="nut-cat-chips compact">
          <button
            className={`nut-cat-chip ${trayCat === 'all' ? 'active' : ''}`}
            onClick={() => setTrayCat('all')}
          >
            全部食材
          </button>
          {FOOD_CATEGORIES.filter((c) => c.id !== 'oil').map((c) => (
            <button
              key={c.id}
              className={`nut-cat-chip ${trayCat === c.id ? 'active' : ''}`}
              style={trayCat === c.id ? { background: c.color, borderColor: c.color } : undefined}
              onClick={() => setTrayCat(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="meal-tray-grid">
          {FOODS.filter((f) => f.id !== 'olive-oil' && (trayCat === 'all' || f.category === trayCat)).map((food) => (
            <button key={food.id} className="tray-food-card" onClick={() => addFood(food.id)}>
              <FoodIcon id={food.id} size={52} />
              <span>{food.name}</span>
            </button>
          ))}
        </div>
        <p className="tip-line">小提示：点食物放进餐盘，点餐盘里的食物可以拿回。坚果和黄油少量尝一点就好，正餐按上面的格子搭配最均衡。</p>
      </div>
    </div>
  )
}
