import { useEffect } from 'react'
import NutrientSprite from '../food/NutrientSprite'
import FoodIcon from '../food/FoodIcon'
import NutrientCompareArt from '../food/NutrientCompareArt'
import { NUTRIENTS, NUTRIENT_MAP, levelLabel } from '../../game/nutrition/nutrients'
import { foodsForNutrient, foodLevel } from '../../game/nutrition/nutrition'
import type { NutrientId } from '../../game/nutrition/types'
import { useSave } from '../../game/store'
import { useUi } from '../../game/ui'
import { speakText } from '../../game/speak'
import { sfx } from '../../game/sfx'

interface Props {
  selectedId: NutrientId
  onSelect: (id: NutrientId) => void
  onOpenFood: (foodId: string) => void
}

export default function NutrientLab({ selectedId, onSelect, onOpenFood }: Props) {
  const learnedNutrients = useSave((s) => s.nutrition.learnedNutrients)
  const showToast = useUi((s) => s.showToast)
  const nutrient = NUTRIENT_MAP[selectedId]
  const foods = foodsForNutrient(selectedId, false)

  useEffect(() => {
    const r = useSave.getState().learnNutrient(selectedId)
    if (r.first && r.xp > 0) {
      showToast(`点亮营养精灵：${nutrient.spiritName}！经验 +${r.xp}`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  return (
    <div className="nutrient-lab-view">
      <div className="sprite-grid">
        {NUTRIENTS.map((n) => {
          const active = n.id === selectedId
          const learned = learnedNutrients.includes(n.id)
          return (
            <button
              key={n.id}
              className={`sprite-card ${active ? 'active' : ''}`}
              style={active ? { borderColor: n.color, background: n.softColor } : undefined}
              onClick={() => {
                sfx.click()
                onSelect(n.id)
              }}
            >
              {learned && <span className="sprite-learned">★</span>}
              <NutrientSprite nutrientId={n.id} size={68} />
              <span className="sprite-spirit-name">{n.spiritName}</span>
              <span className="sprite-nut-name">{n.name}</span>
            </button>
          )
        })}
      </div>

      <div className="nut-card nutrient-detail-card" style={{ background: `linear-gradient(180deg, ${nutrient.softColor} 0%, #fffdf8 70%)` }}>
        <div className="nutrient-detail-head">
          <NutrientSprite nutrientId={nutrient.id} size={124} />
          <div className="nutrient-detail-titles">
            <span className="spirit-pill" style={{ background: nutrient.color }}>
              {nutrient.spiritName}
            </span>
            <h3>{nutrient.name}</h3>
            <p className="nutrient-role">{nutrient.role}</p>
            <button
              className="btn btn-small btn-yellow"
              onClick={() => {
                sfx.click()
                void speakText(nutrient.voiceText, 'zh-CN')
              }}
            >
              🔊 听精灵介绍
            </button>
          </div>
        </div>

        <NutrientCompareArt nutrientId={selectedId} />

        <div className="nut-deficiency-box">
          <b>🌧️ 如果身体里长期不够会怎样？</b>
          <p>{nutrient.deficiency}</p>
          <span className="nut-med-note">这是营养科普知识，不是看病诊断哦。身体不舒服要告诉爸爸妈妈。</span>
        </div>

        <h4 className="nut-section-title">🥕 哪些食物含有它？（点食物去图鉴）</h4>
        <div className="nutrient-food-list">
          {foods.map((food) => {
            const lv = foodLevel(food, selectedId)!
            return (
              <button
                key={food.id}
                className="nutrient-food-chip"
                onClick={() => {
                  sfx.click()
                  onOpenFood(food.id)
                }}
              >
                <FoodIcon id={food.id} size={48} />
                <span className="nf-name">{food.name}</span>
                <span className={`nf-lv lv-${lv}`}>{levelLabel(lv)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
