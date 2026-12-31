import { useEffect, useState } from 'react'
import FoodIcon from '../food/FoodIcon'
import NutrientSprite from '../food/NutrientSprite'
import NutrientCompareArt from '../food/NutrientCompareArt'
import NutrientFlowDiagram from '../food/NutrientFlowDiagram'
import Girl from '../Girl'
import { FOOD_CATEGORIES, FOODS, FOOD_MAP, categoryName } from '../../game/nutrition/foods'
import { NUTRIENT_MAP, levelLabel } from '../../game/nutrition/nutrients'
import { foodLevel } from '../../game/nutrition/nutrition'
import type { FoodCategoryId, NutrientId } from '../../game/nutrition/types'
import { useSave } from '../../game/store'
import { useUi } from '../../game/ui'
import { speakText } from '../../game/speak'
import { sfx } from '../../game/sfx'

interface Props {
  selectedFoodId: string | null
  onSelectFood: (id: string | null) => void
  onOpenNutrient: (id: NutrientId) => void
}

interface SortRound {
  baskets: FoodCategoryId[]
  queue: string[]
  doneIds: string[]
  activeId: string | null
  feedback: string
  finished: boolean
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

function makeSortRound(): SortRound {
  const cats = shuffle(FOOD_CATEGORIES.map((c) => c.id)).slice(0, 3)
  const pool: string[] = []
  for (const c of cats) {
    const inCat = shuffle(FOODS.filter((f) => f.category === c)).slice(0, 2)
    for (const f of inCat) pool.push(f.id)
  }
  return {
    baskets: cats,
    queue: shuffle(pool),
    doneIds: [],
    activeId: null,
    feedback: '先点一样食物，再点它属于哪个分类篮子。',
    finished: false
  }
}

export default function FoodExplorer({ selectedFoodId, onSelectFood, onOpenNutrient }: Props) {
  const [cat, setCat] = useState<FoodCategoryId | 'all'>('all')
  const [mode, setMode] = useState<'museum' | 'sort'>('museum')
  const [sort, setSort] = useState<SortRound>(makeSortRound)
  const [animNutId, setAnimNutId] = useState<NutrientId | null>(null)
  const discoveredFoods = useSave((s) => s.nutrition.discoveredFoods)
  const showToast = useUi((s) => s.showToast)
  const speakNameOnly = (name: string) => void speakText(name, 'zh-CN')

  useEffect(() => {
    setAnimNutId(null)
    if (!selectedFoodId) return
    const r = useSave.getState().discoverFood(selectedFoodId)
    if (r.first) {
      sfx.coin()
      showToast(`认识新食物！${r.coins > 0 ? `金币 +${r.coins}` : ''}${r.xp > 0 ? ` 经验 +${r.xp}` : ''}`)
    }
  }, [selectedFoodId, showToast])

  const openFood = (foodId: string) => {
    sfx.click()
    onSelectFood(foodId)
  }

  const placeInBasket = (basket: FoodCategoryId) => {
    if (!sort.activeId || sort.finished) return
    const food = FOOD_MAP[sort.activeId]
    if (!food) return
    if (food.category === basket) {
      sfx.correct()
      const nextQueue = sort.queue.filter((id) => id !== food.id)
      const doneIds = [...sort.doneIds, food.id]
      useSave.getState().discoverFood(food.id)
      if (nextQueue.length === 0) {
        const reward = useSave.getState().completeFoodSort()
        sfx.levelUp()
        setSort({
          ...sort,
          queue: nextQueue,
          doneIds,
          activeId: null,
          finished: true,
          feedback:
            reward.coins > 0 || reward.xp > 0
              ? `太棒啦，全部分类正确！奖励金币 +${reward.coins}${reward.xp > 0 ? `、经验 +${reward.xp}` : ''}`
              : '全部分类正确！今天的营养小游戏奖励已经领满啦，明天再来吧。'
        })
      } else {
        setSort({ ...sort, queue: nextQueue, doneIds, activeId: null, feedback: `放对啦！${food.name}属于${categoryName(basket)}。` })
      }
    } else {
      sfx.wrong()
      setSort({
        ...sort,
        feedback: `再想一想：${food.name}是【${categoryName(basket)}】吗？看看它的样子和吃法。`
      })
    }
  }

  if (selectedFoodId && FOOD_MAP[selectedFoodId]) {
    const food = FOOD_MAP[selectedFoodId]
    const catDef = FOOD_CATEGORIES.find((c) => c.id === food.category)!
    const activeAnimNut: NutrientId =
      animNutId && food.nutrients.some((n) => n.nutrientId === animNutId)
        ? animNutId
        : food.nutrients[0].nutrientId
    const activeNutrient = NUTRIENT_MAP[activeAnimNut]
    return (
      <div className="food-detail-view">
        <div className="nut-toolbar">
          <button
            className="btn btn-small btn-ghost"
            onClick={() => {
              sfx.click()
              onSelectFood(null)
            }}
          >
            ← 返回食物列表
          </button>
          <button
            className="btn btn-small btn-yellow"
            onClick={() => {
              sfx.click()
              void speakText(food.voiceText, 'zh-CN')
            }}
          >
            🔊 听豆豆讲
          </button>
        </div>

        <div className="food-detail-hero nut-card">
          <div className="food-detail-art">
            <FoodIcon id={food.id} size={156} />
          </div>
          <div className="food-detail-info">
            <div className="food-detail-title-row">
              <h3>{food.name}</h3>
              <button className="btn btn-mini btn-blue" onClick={() => speakNameOnly(food.name)}>
                🔊 读名字
              </button>
              <span className="nut-cat-tag" style={{ background: catDef.color }}>
                {catDef.name}
              </span>
            </div>
            <p className="food-appearance">{food.appearance}</p>
            <div className="food-fact-box">
              <b>🌱 趣味知识</b>
              <p>{food.funFact}</p>
            </div>
          </div>
        </div>

        <div className="nut-card">
          <h4 className="nut-section-title">✨ 主要营养（点徽章去看营养精灵）</h4>
          <div className="food-nutrient-badges">
            {food.nutrients.map((item) => {
              const n = NUTRIENT_MAP[item.nutrientId]
              const lv = foodLevel(food, item.nutrientId)!
              return (
                <button
                  key={item.nutrientId}
                  className={`food-nut-badge lv-${lv}`}
                  style={{ borderColor: n.color }}
                  onClick={() => {
                    sfx.click()
                    onOpenNutrient(item.nutrientId)
                  }}
                >
                  <NutrientSprite nutrientId={item.nutrientId} size={40} />
                  <span className="fn-name">{n.name}</span>
                  <span className="fn-level" style={{ color: n.color }}>
                    {levelLabel(lv)}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="food-anim-label">📺 看小动画：它进到身体里做了什么？</div>
          <div className="food-anim-tabs">
            {food.nutrients.map((item) => {
              const n = NUTRIENT_MAP[item.nutrientId]
              const active = item.nutrientId === activeAnimNut
              return (
                <button
                  key={item.nutrientId}
                  className={`food-anim-tab ${active ? 'active' : ''}`}
                  style={active ? { borderColor: n.color, background: n.softColor } : undefined}
                  onClick={() => {
                    sfx.click()
                    setAnimNutId(item.nutrientId)
                  }}
                >
                  <NutrientSprite nutrientId={item.nutrientId} size={26} />
                  <span>{n.name}</span>
                </button>
              )
            })}
          </div>
          <NutrientCompareArt nutrientId={activeAnimNut} />
          <div className="doudou-say-box">
            <div className="doudou-say-avatar"><Girl /></div>
            <div className="doudou-say-content">
              <b style={{ color: activeNutrient.color }}>豆豆讲{activeNutrient.name}</b>
              <p>{activeNutrient.role}</p>
              <p className="doudou-lack-line">长期吃得不够可能：{activeNutrient.deficiency}</p>
            </div>
          </div>
        </div>

        <div className="nut-card">
          <h4 className="nut-section-title">🗺️ 一张图看懂：{food.name}里的营养去了身体哪里？</h4>
          <NutrientFlowDiagram food={food} onOpenNutrient={onOpenNutrient} />
        </div>

        <div className="nut-grid-two">
          <div className="nut-card">
            <h4 className="nut-section-title">🍽️ 适合搭配（点图去认识）</h4>
            <div className="food-pair-row">
              {food.pairingIds.map((pid) => {
                const p = FOOD_MAP[pid]
                if (!p) return null
                return (
                  <button key={pid} className="food-pair-chip" onClick={() => openFood(pid)}>
                    <FoodIcon id={p.id} size={44} />
                    <span>{p.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div className="nut-card eat-tip-card">
            <h4 className="nut-section-title">💡 食用小知识</h4>
            <p>{food.eatingTip}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="food-explorer-view">
      <div className="nut-mode-bar">
        <div className="seg">
          <button
            className={`seg-btn ${mode === 'museum' ? 'active' : ''}`}
            onClick={() => {
              sfx.click()
              setMode('museum')
            }}
          >
            🖼️ 食物图鉴（{discoveredFoods.length}/{FOODS.length}）
          </button>
          <button
            className={`seg-btn ${mode === 'sort' ? 'active' : ''}`}
            onClick={() => {
              sfx.click()
              setMode('sort')
            }}
          >
            🧺 分类小游戏
          </button>
        </div>
      </div>

      {mode === 'museum' ? (
        <>
          <div className="nut-cat-chips">
            <button
              className={`nut-cat-chip ${cat === 'all' ? 'active' : ''}`}
              onClick={() => {
                sfx.click()
                setCat('all')
              }}
            >
              全部
            </button>
            {FOOD_CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`nut-cat-chip ${cat === c.id ? 'active' : ''}`}
                style={cat === c.id ? { background: c.color, borderColor: c.color } : undefined}
                onClick={() => {
                  sfx.click()
                  setCat(c.id)
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="food-card-grid">
            {FOODS.filter((f) => cat === 'all' || f.category === cat).map((food) => {
              const learned = discoveredFoods.includes(food.id)
              return (
                <button key={food.id} className={`food-grid-card ${learned ? 'learned' : ''}`} onClick={() => openFood(food.id)}>
                  {learned && <span className="food-learned-badge">✓</span>}
                  <FoodIcon id={food.id} size={84} />
                  <span className="food-grid-name">{food.name}</span>
                  <span className="food-grid-cat">{categoryName(food.category)}</span>
                </button>
              )
            })}
          </div>
          <p className="tip-line pet-food-safety-line">
            🐾 团团小提醒：给狗狗喂食有专门的狗饭哦！巧克力、葡萄、洋葱对狗狗有毒，千万不能喂团团。
          </p>
        </>
      ) : (
        <div className="nut-sort-game">
          <p className="topic-prompt">{sort.feedback}</p>
          <div className="sort-baskets">
            {sort.baskets.map((bid) => {
              const c = FOOD_CATEGORIES.find((x) => x.id === bid)!
              const placed = sort.doneIds.filter((id) => FOOD_MAP[id].category === bid)
              return (
                <button
                  key={bid}
                  className={`sort-basket ${sort.activeId ? 'ready' : ''}`}
                  style={{ borderColor: c.color }}
                  onClick={() => placeInBasket(bid)}
                >
                  <div className="sort-basket-head" style={{ background: c.color }}>
                    {c.name}篮
                  </div>
                  <div className="sort-basket-items">
                    {placed.length === 0 && <span className="sort-empty-hint">点我放这里</span>}
                    {placed.map((id) => (
                      <div key={id} className="sort-mini-item">
                        <FoodIcon id={id} size={36} />
                        <span>{FOOD_MAP[id].name}</span>
                      </div>
                    ))}
                  </div>
                </button>
              )
            })}
          </div>
          {sort.finished ? (
            <div className="sort-finish-box">
              <button
                className="btn btn-yellow"
                onClick={() => {
                  sfx.click()
                  setSort(makeSortRound())
                }}
              >
                🔄 再玩一轮
              </button>
            </div>
          ) : (
            <div className="sort-queue-row">
              {sort.queue.map((id) => {
                const food = FOOD_MAP[id]
                return (
                  <button
                    key={id}
                    className={`sort-food-card ${sort.activeId === id ? 'active' : ''}`}
                    onClick={() => {
                      sfx.click()
                      setSort({ ...sort, activeId: sort.activeId === id ? null : id, feedback: `选中了${food.name}，现在点一个分类篮子。` })
                    }}
                  >
                    <FoodIcon id={id} size={66} />
                    <span>{food.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
