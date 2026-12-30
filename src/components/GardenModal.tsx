import { useEffect, useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { CROPS, cropById, plotReady, type CropId } from '../game/garden'
import FoodIcon from './food/FoodIcon'
import { FOOD_MAP } from '../game/nutrition/foods'
import GameSceneBanner from './GameSceneBanner'
import Girl from './Girl'
import Dog from './Dog'
import gardenSceneArt from '../assets/garden/clay-garden-scene.jpg'

export default function GardenModal() {
  const garden = useSave((s) => s.garden)
  const plantCrop = useSave((s) => s.plantCrop)
  const waterCrop = useSave((s) => s.waterCrop)
  const harvestCrop = useSave((s) => s.harvestCrop)
  const [now, setNow] = useState(() => Date.now())
  const [note, setNote] = useState('')
  const pantry = useSave((s) => s.pantry)
  const open = useUi((s) => s.open)
  const outfit = useSave((s) => s.pet.outfit)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <Modal title="小菜园" icon="🥕">
      <GameSceneBanner src={gardenSceneArt} caption="小菜园 · 收菜进食材库" className="clay-scene-banner">
        <div className="scene-cast scene-cast-girl sc-g-girl"><Girl /></div>
        <div className="scene-cast scene-cast-dog sc-g-dog"><Dog outfit={outfit} /></div>
      </GameSceneBanner>
      <p className="topic-prompt">选一颗种子种下，浇了水才会长大，熟了就能收获。</p>
      <div className="garden-grid">
        {garden.plots.map((plot, index) => {
          const crop = plot.crop ? cropById(plot.crop) : null
          const ready = plotReady(plot, now)
          const left = crop && plot.watered ? Math.max(0, Math.ceil((crop.growMs - (now - plot.plantedAt)) / 1000)) : 0
          return (
            <div key={index} className={`garden-plot ${ready ? 'ready' : ''}`}>
              <div className="garden-soil">
              {ready && crop ? (
                <FoodIcon id={crop.id} size={72} />
              ) : plot.watered ? (
                <svg width="54" height="54" viewBox="0 0 60 60" aria-label="发芽中">
                  <ellipse cx="30" cy="50" rx="22" ry="6" fill="rgba(80,50,20,0.2)" />
                  <path d="M30 50 C30 36 30 30 30 24" stroke="#5FAE48" strokeWidth="5" fill="none" strokeLinecap="round" />
                  <path d="M30 30 C18 28 14 18 18 14 C26 14 32 22 30 30 Z" fill="#74C95B" />
                  <path d="M30 26 C42 24 46 14 42 10 C34 10 28 18 30 26 Z" fill="#5FAE48" />
                </svg>
              ) : plot.crop ? (
                <svg width="54" height="54" viewBox="0 0 60 60" aria-label="等浇水">
                  <ellipse cx="30" cy="38" rx="13" ry="10" fill="#C8965E" />
                  <path d="M30 28 C34 24 40 22 42 18" stroke="#7E5832" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              ) : (
                <span className="garden-empty-pad" />
              )}
            </div>
              <div className="garden-name">{crop ? crop.name : '空地'}</div>
              <div className="garden-status">{!plot.crop ? '可以播种' : !plot.watered ? '等着浇水' : ready ? '可以收获' : `还要 ${left} 秒`}</div>
              {plot.crop && !plot.watered && (
                <button
                  className="btn btn-small btn-green"
                  onClick={() => {
                    sfx.click()
                    waterCrop(index)
                  }}
                >
                  浇水
                </button>
              )}
              {ready && (
                <button
                  className="btn btn-small btn-yellow"
                  onClick={() => {
                    const res = harvestCrop(index)
                    if (!res.ok) return
                    sfx.coin()
                    const pantryCount = useSave.getState().pantry[res.crop ?? ''] ?? 0
                    setNote(`收获了${crop?.name}！已放进厨房食材库（现有 ${pantryCount} 个），金币 +${res.coins}${res.xp ? `，经验 +${res.xp}` : ''}`)
                  }}
                >
                  收获
                </button>
              )}
            </div>
          )
        })}
      </div>
      <div className="seed-row">
        {CROPS.map((crop) => (
          <button
            key={crop.id}
            className="btn btn-small btn-ghost"
            onClick={() => {
              const index = garden.plots.findIndex((plot) => !plot.crop)
              if (index < 0) {
                setNote('菜地都种满啦，先等它们长大。')
                return
              }
              sfx.click()
              plantCrop(index, crop.id as CropId)
              setNote(`${crop.name}种下了，记得浇水。`)
            }}
          >
            <FoodIcon id={crop.id} size={30} /> 种{crop.name}
          </button>
        ))}
      </div>
      {note && <p className="tip-line">{note}</p>}
      <div className="garden-pantry-bar">
        <span className="garden-pantry-label">🧺 食材库：</span>
        {Object.entries(pantry).filter(([id, n]) => n > 0 && FOOD_MAP[id]).slice(0, 8).map(([id, n]) => (
          <span key={id} className="pantry-chip small">
            <FoodIcon id={id} size={26} />
            {FOOD_MAP[id].name}×{n}
          </span>
        ))}
        <button className="btn btn-small btn-green" onClick={() => { sfx.click(); open('cooking') }}>
          🍳 用食材去做狗饭
        </button>
      </div>
      <p className="tip-line reward-line">
        <CoinIcon size={16} /> 每次收获 +2
        <StarIcon size={16} /> 每天第一次还有经验
      </p>
    </Modal>
  )
}
