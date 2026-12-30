import { useEffect, useRef } from 'react'
import { useScrollNextVisible } from '../hooks/useScrollNextVisible'
import Modal from './Modal'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { useNow } from '../hooks/useNow'
import { RECIPE } from '../game/content'
import { FOOD_MAX } from '../game/economy'
import GameSceneBanner from './GameSceneBanner'
import cookSceneArt from '../assets/cook/doudou-tuantuan-cook-scene.jpg'

export default function CookingModal() {
  const cooking = useSave((s) => s.cooking)
  const foodReady = useSave((s) => s.pet.foodReady)
  const startCooking = useSave((s) => s.startCooking)
  const open = useUi((s) => s.open)
  const now = useNow(true, 200)
  const startedRef = useRef(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    const st = useSave.getState()
    if (!st.cooking && st.pet.foodReady < FOOD_MAX) startCooking()
  }, [startCooking])

  const total = RECIPE.durationMs
  const remain = cooking ? Math.max(0, cooking.finishAt - now) : 0
  const ratio = cooking ? Math.max(0, Math.min(1, 1 - remain / total)) : 1
  const seconds = Math.ceil(remain / 1000)
  const done = !cooking && foodReady > 0
  const full = !cooking && foodReady >= FOOD_MAX
  useScrollNextVisible(done || full || !cooking, foodReady)

  return (
    <Modal title={cooking ? '正在做饭' : done ? '做好啦' : '厨房'} icon="🍳" className="cook-modal">
      <div className="cook-wrap">
        <GameSceneBanner src={cookSceneArt} caption="小厨房 · 给团团做饭" />
        <div className={`pot ${cooking ? 'cooking' : ''}`}>
          <span className="steam s1">~</span>
          <span className="steam s2">~</span>
          <span className="pot-emoji">{RECIPE.icon}</span>
        </div>

        {cooking && (
          <>
            <div className="recipe-row">
              <div className="recipe-icon">🥣</div>
              <div className="recipe-main">
                <div className="recipe-name">
                  <span>{RECIPE.name}</span>
                  <span className="recipe-sec">{seconds} 秒</span>
                </div>
                <div className="bar">
                  <div className="bar-fill orange" style={{ width: `${ratio * 100}%` }} />
                </div>
              </div>
            </div>
            <p className="cook-note">做好后，自动放进喂食栏</p>
          </>
        )}

        {done && (
          <>
            <div className="cook-done-text">
              {RECIPE.name}做好啦！已经放进喂食栏（现有 {foodReady} 份）
            </div>
            <button
              className="btn btn-yellow btn-next"
              onClick={() => {
                sfx.click()
                open('pet')
              }}
            >
              🐾 去喂团团
            </button>
          </>
        )}

        {full && (
          <>
            <div className="cook-done-text">喂食栏已经放满 {FOOD_MAX} 份啦，先去喂团团吧～</div>
            <button
              className="btn btn-yellow btn-next"
              onClick={() => {
                sfx.click()
                open('pet')
              }}
            >
              🐾 去喂团团
            </button>
          </>
        )}

        <div className="cook-btns">
          <button className="btn btn-green" onClick={() => { sfx.click(); open('pet') }}>
            🏠 回客厅
          </button>
          <button className="btn btn-yellow" onClick={() => { sfx.click(); useUi.getState().close() }}>
            🌳 出门玩
          </button>
        </div>
      </div>
    </Modal>
  )
}
