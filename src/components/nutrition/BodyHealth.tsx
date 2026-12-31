import { useState } from 'react'
import BodyModel from '../food/BodyModel'
import BodyPartIcon from '../food/BodyPartIcon'
import NutrientCompareArt from '../food/NutrientCompareArt'
import FoodIcon from '../food/FoodIcon'
import NutrientSprite from '../food/NutrientSprite'
import Girl from '../Girl'
import { BODY_PARTS, BODY_PART_MAP } from '../../game/nutrition/bodySystems'
import { FOODS, FOOD_MAP } from '../../game/nutrition/foods'
import { NUTRIENT_MAP } from '../../game/nutrition/nutrients'
import { foodsForBodyPart, isFoodGoodForPart } from '../../game/nutrition/nutrition'
import type { BodyPartId, NutrientId } from '../../game/nutrition/types'
import { useSave } from '../../game/store'
import { useUi } from '../../game/ui'
import { speakText } from '../../game/speak'
import { sfx } from '../../game/sfx'

interface Props {
  onOpenNutrient: (id: NutrientId) => void
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  let s = seed >>> 0 || 7
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    const t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

function hashStr(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function candidatesFor(partId: BodyPartId, round: number): string[] {
  const seed = hashStr(partId) + round * 7919
  const validIds = new Set(foodsForBodyPart(partId).map((f) => f.id))
  const good = seededShuffle(FOODS.filter((f) => validIds.has(f.id)), seed).slice(0, 4)
  const bad = seededShuffle(
    FOODS.filter((f) => !validIds.has(f.id) && f.id !== 'olive-oil' && f.id !== 'butter'),
    seed + 13
  ).slice(0, 8 - good.length)
  return seededShuffle([...good, ...bad], seed + 29).map((f) => f.id)
}

export default function BodyHealth({ onOpenNutrient }: Props) {
  const [partId, setPartId] = useState<BodyPartId>('eye')
  const [round, setRound] = useState(0)
  const [candidates, setCandidates] = useState<string[]>(() => candidatesFor('eye', 0))
  const [picked, setPicked] = useState<string[]>([])
  const [feedback, setFeedback] = useState('')
  const [success, setSuccess] = useState(false)
  const [animNutId, setAnimNutId] = useState<NutrientId | null>(null)
  const completedBodyParts = useSave((s) => s.nutrition.completedBodyParts)
  const showToast = useUi((s) => s.showToast)

  const part = BODY_PART_MAP[partId]
  const currentAnimNut: NutrientId =
    animNutId && part.nutrientIds.includes(animNutId) ? animNutId : part.nutrientIds[0]

  const selectPart = (next: BodyPartId) => {
    sfx.click()
    setPartId(next)
    setAnimNutId(null)
    setRound(0)
    setCandidates(candidatesFor(next, 0))
    setPicked([])
    setSuccess(false)
    setFeedback('')
  }

  const togglePick = (foodId: string) => {
    if (success) return
    sfx.click()
    setPicked((prev) => {
      if (prev.includes(foodId)) return prev.filter((id) => id !== foodId)
      return prev.length < 3 ? [...prev, foodId] : prev
    })
    if (!picked.includes(foodId) && picked.length >= 3) {
      setFeedback('一次选 3 样就够啦，可以先点掉已经选中的食物再换。')
    } else {
      setFeedback('')
    }
  }

  const checkAnswer = () => {
    if (picked.length !== 3) {
      setFeedback(`再挑一挑：现在选了 ${picked.length} 样，要选出 3 样哦。`)
      return
    }
    const right = picked.filter((id) => isFoodGoodForPart(FOOD_MAP[id], partId))
    if (right.length === 3) {
      sfx.correct()
      setSuccess(true)
      setFeedback(`答对啦！这 3 样食物都对${part.name}有帮助。${part.explanation}`)
      const r = useSave.getState().completeBodyPartTask(partId)
      if (r.first) {
        showToast(`身体小任务完成！${r.coins ? `金币 +${r.coins}` : ''}${r.xp ? ` 经验 +${r.xp}` : ''}`)
      }
      void speakText(part.voiceText, 'zh-CN')
    } else {
      sfx.wrong()
      const wrongId = picked.find((id) => !isFoodGoodForPart(FOOD_MAP[id], partId))!
      setFeedback(`里面有一样不太合适：【${FOOD_MAP[wrongId].name}】里，${part.name}需要的营养比较少。看看下面营养精灵喜欢哪些食物吧！`)
    }
  }

  return (
    <div className="body-health-view">
      <div className="body-part-chips">
        {BODY_PARTS.map((p) => {
          const done = completedBodyParts.includes(p.id)
          return (
            <button
              key={p.id}
              className={`body-part-chip ${p.id === partId ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => selectPart(p.id)}
            >
              <BodyPartIcon id={p.id} size={24} />
              <span>{p.name}{done ? ' ✓' : ''}</span>
            </button>
          )
        })}
      </div>

      <div className="body-stage-grid">
        <div className="nut-card body-model-card">
          <BodyModel selectedId={partId} completedIds={completedBodyParts} onSelect={selectPart} />
        </div>

        <div className="nut-card body-task-card">
          <div className="body-task-head">
            <h3 className="body-task-title">
              <BodyPartIcon id={part.id} size={30} />
              <span>{part.name}小剧场</span>
            </h3>
            <button
              className="btn btn-small btn-yellow"
              onClick={() => {
                sfx.click()
                void speakText(part.voiceText, 'zh-CN')
              }}
            >
              🔊 听讲解
            </button>
          </div>
          <div className="doudou-say-box">
            <div className="doudou-say-avatar"><Girl /></div>
            <div className="doudou-say-content">
              <b>豆豆讲【{part.name}】</b>
              <p>{part.explanation}</p>
            </div>
          </div>

          <div className="body-part-anim-box">
            <div className="food-anim-label">📺 部位营养小动画（点营养切换演示）</div>
            <div className="food-anim-tabs compact">
              {part.nutrientIds.map((nid) => {
                const n = NUTRIENT_MAP[nid]
                const active = nid === currentAnimNut
                return (
                  <button
                    key={nid}
                    className={`food-anim-tab ${active ? 'active' : ''}`}
                    style={active ? { borderColor: n.color, background: n.softColor } : undefined}
                    onClick={() => {
                      sfx.click()
                      setAnimNutId(nid)
                    }}
                  >
                    <NutrientSprite nutrientId={nid} size={22} />
                    <span>{n.name}</span>
                  </button>
                )
              })}
            </div>
            <NutrientCompareArt nutrientId={currentAnimNut} />
          </div>

          <div className="body-nut-links">
            <span>和这些营养有关：</span>
            {part.nutrientIds.map((nid) => (
              <button
                key={nid}
                className="body-nut-link"
                style={{ background: NUTRIENT_MAP[nid].softColor, borderColor: NUTRIENT_MAP[nid].color }}
                onClick={() => {
                  sfx.click()
                  onOpenNutrient(nid)
                }}
              >
                <NutrientSprite nutrientId={nid} size={34} />
                <span>{NUTRIENT_MAP[nid].name}</span>
              </button>
            ))}
          </div>

          <div className="body-task-prompt">
            小任务：从下面选出 <b>3 样</b>对【{part.name}】友好的食物（已选 {picked.length}/3）
          </div>
          <div className="body-candidate-grid">
            {candidates.map((fid) => {
              const food = FOOD_MAP[fid]
              const on = picked.includes(fid)
              const mark = success ? (isFoodGoodForPart(food, partId) ? 'good' : 'dim') : on ? 'picked' : ''
              return (
                <button key={fid} className={`body-cand-card ${mark}`} onClick={() => togglePick(fid)}>
                  <FoodIcon id={fid} size={58} />
                  <span>{food.name}</span>
                </button>
              )
            })}
          </div>

          {feedback && <div className={`body-feedback ${success ? 'ok' : ''}`}>{feedback}</div>}

          <div className="nut-action-row">
            {!success ? (
              <button className="btn btn-green" onClick={checkAnswer} disabled={picked.length !== 3}>
                ✔ 检查一下
              </button>
            ) : null}
            <button
              className="btn btn-ghost"
              onClick={() => {
                sfx.click()
                const nextRound = round + 1
                setRound(nextRound)
                setCandidates(candidatesFor(partId, nextRound))
                setPicked([])
                setFeedback('')
                setSuccess(false)
              }}
            >
              🔀 换一批食物
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
