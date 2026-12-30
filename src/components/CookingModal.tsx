import { useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import PetDishIcon from './food/PetDishIcon'
import FoodIcon from './food/FoodIcon'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { useNow } from '../hooks/useNow'
import { FOOD_MAX } from '../game/economy'
import { PET_RECIPES, MISSING_INGREDIENT_COINS, cookingCost, petRecipeById } from '../game/petFood'
import { FOOD_MAP } from '../game/nutrition/foods'
import GameSceneBanner from './GameSceneBanner'
import Girl from './Girl'
import Dog from './Dog'
import cookSceneArt from '../assets/cook/clay-kitchen-scene.jpg'

export default function CookingModal() {
  const cooking = useSave((s) => s.cooking)
  const pantry = useSave((s) => s.pantry)
  const petMeals = useSave((s) => s.petMeals)
  const foodReady = useSave((s) => s.pet.foodReady)
  const coins = useSave((s) => s.coins)
  const outfit = useSave((s) => s.pet.outfit)
  const startCooking = useSave((s) => s.startCooking)
  const open = useUi((s) => s.open)
  const showToast = useUi((s) => s.showToast)
  const now = useNow(true, 200)

  const [selectedId, setSelectedId] = useState(PET_RECIPES[0].id)
  const [justCookedId, setJustCookedId] = useState<string | null>(null)
  const prevCooking = useRef(cooking)

  useEffect(() => {
    if (prevCooking.current && !cooking) {
      setJustCookedId(prevCooking.current.recipeId)
      sfx.correct()
    }
    if (cooking) setJustCookedId(null)
    prevCooking.current = cooking
  }, [cooking])

  const activeRecipe = petRecipeById(cooking ? cooking.recipeId : selectedId)
  const total = activeRecipe.durationMs
  const remain = cooking ? Math.max(0, cooking.finishAt - now) : 0
  const ratio = cooking ? Math.max(0, Math.min(1, 1 - remain / total)) : 1
  const seconds = Math.ceil(remain / 1000)
  const totalReady = Object.values(petMeals).reduce((a, b) => a + (b || 0), 0) || foodReady
  const full = !cooking && totalReady >= FOOD_MAX
  const done = !cooking && !!justCookedId && !full
  const showDishId = cooking ? activeRecipe.id : justCookedId && !full ? justCookedId : selectedId

  const onCook = (recipeId: string) => {
    sfx.click()
    setSelectedId(recipeId)
    setJustCookedId(null)
    const r = startCooking(recipeId)
    showToast(r.msg)
  }

  const pantryEntries = Object.entries(pantry).filter(([id, count]) => FOOD_MAP[id] && count > 0)

  return (
    <Modal title="小厨房 · 给团团做饭" icon={<PetDishIcon recipeId="clam-corn-soup" size={34} />} className="cook-modal kitchen-modal">
      <div className="cook-wrap">
        <GameSceneBanner src={cookSceneArt} caption="小厨房 · 一起给团团做饭" className="clay-scene-banner">
          <div className="scene-cast scene-cast-girl sc-k-girl"><Girl /></div>
          <div className="scene-cast scene-cast-dog sc-k-dog"><Dog outfit={outfit} /></div>
        </GameSceneBanner>

        <div className="kitchen-pot-zone nut-card">
          <div className={`kitchen-dish-art ${cooking ? 'cooking' : ''}`}>
            {cooking && (
              <>
                <span className="steam s1">~</span>
                <span className="steam s2">~</span>
              </>
            )}
            <PetDishIcon recipeId={showDishId} size={108} />
          </div>
          <div className="kitchen-pot-status">
            {cooking ? (
              <div className="recipe-row kitchen-progress-row">
                <div className="recipe-main">
                  <div className="recipe-name">
                    <span>正在做：{activeRecipe.name}</span>
                    <span className="recipe-sec">{seconds} 秒</span>
                  </div>
                  <div className="bar">
                    <div className="bar-fill orange" style={{ width: `${ratio * 100}%` }} />
                  </div>
                </div>
              </div>
            ) : done && justCookedId ? (
              <div className="cook-done-box">
                <div className="cook-done-text">
                  {petRecipeById(justCookedId).name}做好啦！已经放进喂食篮（共 {totalReady} 份）
                </div>
                <button className="btn btn-yellow" onClick={() => { sfx.click(); open('pet') }}>
                  🐾 去喂团团
                </button>
              </div>
            ) : full ? (
              <div className="cook-done-box">
                <div className="cook-done-text">喂食篮已经放满 {FOOD_MAX} 份啦，先让团团吃点吧～</div>
                <button className="btn btn-yellow" onClick={() => { sfx.click(); open('pet') }}>
                  🐾 去喂团团
                </button>
              </div>
            ) : (
              <div className="cook-ready-hint">
                <b>今天给团团做哪一道？</b>
                <p>选一个食谱点「开煮」，自家种的菜能直接下锅省金币。</p>
                <p>喂食篮现有 <b>{totalReady}/{FOOD_MAX}</b> 份 · 我的金币 <b>{coins}</b></p>
              </div>
            )}
          </div>
        </div>

        <div className="kitchen-recipe-grid">
          {PET_RECIPES.map((r) => {
            const cost = cookingCost(pantry, r)
            const isSel = selectedId === r.id
            const cantAfford = coins < cost.costCoins
            return (
              <div key={r.id} className={`kitchen-recipe-card ${isSel ? 'selected' : ''}`}>
                <div className="krc-top" onClick={() => { sfx.click(); setSelectedId(r.id) }}>
                  <PetDishIcon recipeId={r.id} size={72} />
                  <div className="krc-title">
                    <b>{r.name}</b>
                    <span>饱食 +{r.satiety} · 心情 +{r.mood}</span>
                    <em>{r.durationMs / 1000} 秒 · {r.description}</em>
                  </div>
                </div>
                <div className="krc-ingredients">
                  {r.ingredients.map((ing) => {
                    const f = FOOD_MAP[ing.foodId]
                    const have = pantry[ing.foodId] ?? 0
                    const enough = have >= ing.count
                    return (
                      <span key={ing.foodId} className={`krc-ing ${enough ? 'enough' : 'lack'}`} title={`食材库有 ${have} 个`}>
                        <FoodIcon id={ing.foodId} size={26} />
                        {f.name} {enough ? `${ing.count}` : `缺${ing.count - have}`}
                      </span>
                    )
                  })}
                </div>
                <div className="krc-footer">
                  <span className={`krc-cost ${cost.costCoins > 0 ? 'has-cost' : ''}`}>
                    {cost.costCoins === 0 ? '自家食材够' : `缺食材补买 ${cost.costCoins} 金币`}
                  </span>
                  <button
                    className="btn btn-small btn-green"
                    disabled={!!cooking || full || cantAfford}
                    onClick={() => onCook(r.id)}
                    title={cantAfford ? '金币不够补买缺的食材' : undefined}
                  >
                    {cooking && cooking.recipeId === r.id ? '烹饪中' : '开煮'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <div className="kitchen-pantry-box nut-card">
          <div className="kitchen-pantry-head">
            <b>🧺 食材库</b>
            <span>缺食材会自动用 {MISSING_INGREDIENT_COINS} 金币/样补买；菜园收菜直接免费进库</span>
          </div>
          <div className="kitchen-pantry-items">
            {pantryEntries.length === 0 ? (
              <span className="tip-line">食材库空啦，去菜园种点菜收进来吧～</span>
            ) : (
              pantryEntries.map(([id, count]) => (
                <span key={id} className="pantry-chip">
                  <FoodIcon id={id} size={30} />
                  <span>{FOOD_MAP[id].name} ×{count}</span>
                </span>
              ))
            )}
          </div>
          <div className="nut-action-row">
            <button className="btn btn-small btn-green" onClick={() => { sfx.click(); open('garden') }}>
              🥕 去种菜收食材
            </button>
            <button className="btn btn-small btn-blue" onClick={() => { sfx.click(); open('nutrition') }}>
              🍎 食物营养小课堂
            </button>
          </div>
          <p className="tip-line kitchen-dog-safe-tip">
            🐾 狗饭只给团团吃哦。巧克力、葡萄、洋葱、夏威夷果对狗狗有毒，千万不要喂给团团。
          </p>
        </div>

        <div className="cook-btns">
          <button className="btn btn-green" onClick={() => { sfx.click(); open('pet') }}>
            🏠 回团团家
          </button>
          <button className="btn btn-yellow" onClick={() => { sfx.click(); useUi.getState().close() }}>
            🌳 出门玩
          </button>
        </div>
      </div>
    </Modal>
  )
}
