import { useEffect, useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { CROPS, cropById, plotReady, type CropId } from '../game/garden'
import GameSceneBanner from './GameSceneBanner'
import gardenSceneArt from '../assets/garden/doudou-tuantuan-garden-scene.jpg'

export default function GardenModal() {
  const garden = useSave((s) => s.garden)
  const plantCrop = useSave((s) => s.plantCrop)
  const waterCrop = useSave((s) => s.waterCrop)
  const harvestCrop = useSave((s) => s.harvestCrop)
  const [now, setNow] = useState(() => Date.now())
  const [note, setNote] = useState('')

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <Modal title="小菜园" icon="🥕">
      <GameSceneBanner src={gardenSceneArt} caption="小菜园 · 一起种菜" />
      <p className="topic-prompt">选一颗种子种下，浇了水才会长大，熟了就能收获。</p>
      <div className="garden-grid">
        {garden.plots.map((plot, index) => {
          const crop = plot.crop ? cropById(plot.crop) : null
          const ready = plotReady(plot, now)
          const left = crop && plot.watered ? Math.max(0, Math.ceil((crop.growMs - (now - plot.plantedAt)) / 1000)) : 0
          return (
            <div key={index} className={`garden-plot ${ready ? 'ready' : ''}`}>
              <div className="garden-soil">{ready ? crop?.emoji : plot.watered ? '🌱' : plot.crop ? '🌰' : '🟫'}</div>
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
                    setNote(`收获了${crop?.name}！金币 +${res.coins}${res.xp ? `，经验 +${res.xp}` : ''}`)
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
            {crop.emoji} 种{crop.name}
          </button>
        ))}
      </div>
      {note && <p className="tip-line">{note}</p>}
      <p className="tip-line reward-line">
        <CoinIcon size={16} /> 每次收获 +2
        <StarIcon size={16} /> 每天第一次还有经验
      </p>
    </Modal>
  )
}
