import { useEffect, useState } from 'react'
import Modal from '../Modal'
import FoodIcon from '../food/FoodIcon'
import { CoinIcon } from '../Icons'
import FoodExplorer from './FoodExplorer'
import NutrientLab from './NutrientLab'
import BodyHealth from './BodyHealth'
import HealthyMeal from './HealthyMeal'
import NutritionQuiz from './NutritionQuiz'
import LessonsTab from './lesson/LessonsTab'
import { FOODS } from '../../game/nutrition/foods'
import { NUTRIENTS } from '../../game/nutrition/nutrients'
import { BODY_PARTS } from '../../game/nutrition/bodySystems'
import { MEAL_TASKS } from '../../game/nutrition/recipes'
import type { NutrientId } from '../../game/nutrition/types'
import { useSave } from '../../game/store'
import { stopSpeaking } from '../../game/speak'
import { sfx } from '../../game/sfx'

type HubTab = 'lessons' | 'explore' | 'lab' | 'body' | 'meal' | 'quiz'

const TABS: { id: HubTab; label: string; icon: string }[] = [
  { id: 'lessons', label: '小课堂', icon: '🎬' },
  { id: 'explore', label: '图鉴', icon: '🍎' },
  { id: 'lab', label: '实验室', icon: '🧪' },
  { id: 'body', label: '小剧场', icon: '🦴' },
  { id: 'meal', label: '健康餐厅', icon: '🍽️' },
  { id: 'quiz', label: '小侦探', icon: '🔍' }
]

export default function NutritionHubModal() {
  const [tab, setTab] = useState<HubTab>('lessons')
  const [foodId, setFoodId] = useState<string | null>(null)
  const [nutrientId, setNutrientId] = useState<NutrientId>('carbs')
  const coins = useSave((s) => s.coins)
  const nutrition = useSave((s) => s.nutrition)

  useEffect(() => {
    return () => stopSpeaking()
  }, [])

  const switchTab = (next: HubTab) => {
    sfx.click()
    stopSpeaking()
    setTab(next)
  }

  const openFood = (id: string) => {
    stopSpeaking()
    setFoodId(id)
    setTab('explore')
  }

  const openNutrient = (id: NutrientId) => {
    stopSpeaking()
    setNutrientId(id)
    setTab('lab')
  }

  return (
    <Modal
      title="美食营养王国"
      icon={<FoodIcon id="apple" size={36} />}
      className="nutrition-modal"
      extra={
        <span className="nut-coin-pill">
          <CoinIcon size={16} /> {coins}
        </span>
      }
    >
      <div className="nut-hub-stats">
        <span>已认识食物 {(nutrition.discoveredFoods ?? []).length}/{FOODS.length}</span>
        <span>营养精灵 {(nutrition.learnedNutrients ?? []).length}/{NUTRIENTS.length}</span>
        <span>身体任务 {(nutrition.completedBodyParts ?? []).length}/{BODY_PARTS.length}</span>
        <span>健康餐盘 {(nutrition.mealTasksCompleted ?? []).length}/{MEAL_TASKS.length}</span>
      </div>

      <div className="nut-hub-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`nut-hub-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => switchTab(t.id)}
          >
            <span className="nut-tab-ico">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="nut-hub-content">
        {tab === 'lessons' && <LessonsTab />}
        {tab === 'explore' && (
          <FoodExplorer
            selectedFoodId={foodId}
            onSelectFood={setFoodId}
            onOpenNutrient={openNutrient}
          />
        )}
        {tab === 'lab' && (
          <NutrientLab selectedId={nutrientId} onSelect={setNutrientId} onOpenFood={openFood} />
        )}
        {tab === 'body' && <BodyHealth onOpenNutrient={openNutrient} />}
        {tab === 'meal' && <HealthyMeal />}
        {tab === 'quiz' && <NutritionQuiz onOpenNutrient={openNutrient} />}
      </div>
    </Modal>
  )
}
