import { useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import Dog, { type DogPose } from './Dog'
import ClayCanvas from './ClayCanvas'
import { paintPetRoom } from '../art/room'
import { HeartIcon } from './Icons'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { INTERACTIVE } from '../game/cast'
import { playCastSteps, stopCast } from '../game/castVoice'
import { useNow } from '../hooks/useNow'
import { OUTFITS, RECIPE, getOutfit } from '../game/content'
import { FIND_COOLDOWN_MS, PAT_COOLDOWN_MS } from '../game/economy'
import GameSceneBanner from './GameSceneBanner'
import petSceneArt from '../assets/pet/doudou-tuantuan-pet-scene.jpg'

export default function PetHomeModal() {
  const pet = useSave((s) => s.pet)
  const cooking = useSave((s) => s.cooking)
  const coins = useSave((s) => s.coins)
  const feedPet = useSave((s) => s.feedPet)
  const patPet = useSave((s) => s.patPet)
  const findTreasure = useSave((s) => s.findTreasure)
  const equipOutfit = useSave((s) => s.equipOutfit)
  const open = useUi((s) => s.open)
  const showToast = useUi((s) => s.showToast)
  const now = useNow(true, 300)
  const tab = useUi((s) => s.petTab)
  const setTab = useUi((s) => s.setPetTab)
  const [pose, setPose] = useState<DogPose | undefined>(undefined)
  const poseTimer = useRef<number | null>(null)

  const showPose = (next: DogPose) => {
    setPose(next)
    if (poseTimer.current !== null) window.clearTimeout(poseTimer.current)
    poseTimer.current = window.setTimeout(() => {
      setPose(undefined)
      poseTimer.current = null
    }, 1800)
  }

  useEffect(() => {
    return () => {
      if (poseTimer.current !== null) window.clearTimeout(poseTimer.current)
      // 关掉弹窗就停声，别让豆豆和团团在背后接着说。
      stopCast()
    }
  }, [])

  const patWait = Math.max(0, PAT_COOLDOWN_MS - (now - pet.lastPatAt))
  const findWait = Math.max(0, FIND_COOLDOWN_MS - (now - pet.lastFindAt))
  const cookRemain = cooking ? Math.max(0, Math.ceil((cooking.finishAt - now) / 1000)) : 0

  const onFeed = () => {
    const r = feedPet()
    sfx.click()
    if (r.ok) {
      sfx.correct()
      showPose('eat')
      showToast(r.xp > 0 ? `${r.msg} 饱食 +40，经验 +${r.xp}` : `${r.msg} 饱食 +40`)
      void playCastSteps([
        { kind: 'speech', speaker: 'doudou', text: INTERACTIVE.petFeed },
        { kind: 'bark', bark: 'excited' }
      ])
    } else {
      showToast(r.msg)
    }
  }

  const onPat = () => {
    const r = patPet()
    if (r.ok) {
      sfx.open()
      showPose('pat')
      void playCastSteps([
        { kind: 'speech', speaker: 'doudou', text: INTERACTIVE.petPat },
        { kind: 'bark', bark: 'happy' }
      ])
    }
    showToast(r.msg)
  }

  const onFind = () => {
    const r = findTreasure()
    if (r.ok) {
      sfx.coin()
      showToast(r.msg)
      void playCastSteps([
        { kind: 'speech', speaker: 'doudou', text: INTERACTIVE.petFind },
        { kind: 'bark', bark: 'excited' }
      ])
    } else {
      showToast(r.msg)
    }
  }

  const onOutfit = (id: string) => {
    const outfit = getOutfit(id)
    if (pet.ownedOutfits.includes(id)) {
      sfx.click()
      equipOutfit(id)
      showToast(`团团换上了${outfit.name}`)
      void playCastSteps([
        { kind: 'speech', speaker: 'doudou', text: INTERACTIVE.petDress },
        { kind: 'bark', bark: 'happy' }
      ])
    } else {
      sfx.click()
      showToast(`还没有${outfit.name}哦，去服装店看看吧～`)
      open('shop')
    }
  }

  return (
    <Modal title={`${pet.name}的家`} icon="🏠" className="pet-modal">
      <GameSceneBanner src={petSceneArt} caption="团团的客厅 · 一起陪团团" />
      <div className="pet-layout">
        <div className="pet-stage">
          <div className="pet-room">
            <ClayCanvas paint={paintPetRoom} className="room-art" />
            <div className="pet-name-tag">🐾 {pet.name}</div>
            <div className="pet-heart">
              <HeartIcon size={17} /> {pet.affection}
            </div>
            <div className="pet-figure">
              <Dog outfit={pet.outfit} pose={pose} />
            </div>
            <button
              className="btn btn-mini btn-yellow swap-btn"
              onClick={() => {
                sfx.click()
                showToast('现在只有团团一位伙伴，以后会有新朋友哦～')
              }}
            >
              🐾 换伙伴
            </button>
          </div>
          <div className="pet-stats">
            <button
              className="find-btn"
              onClick={onFind}
              disabled={findWait > 0}
              title="寻宝：每 60 秒可以找一次金币"
            >
              <span style={{ fontSize: 22 }}>🐚</span>
              寻宝{findWait > 0 ? ` ${Math.ceil(findWait / 1000)}s` : ''}
            </button>
            <div className="stat-bars">
              <div className="stat-row">
                <span className="stat-label">🍚 饱食</span>
                <div className="bar">
                  <div className="bar-fill green" style={{ width: `${pet.satiety}%` }} />
                </div>
                <span className="stat-num">{pet.satiety}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">😊 心情</span>
                <div className="bar">
                  <div className="bar-fill orange" style={{ width: `${pet.mood}%` }} />
                </div>
                <span className="stat-num">{pet.mood}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">❤️ 亲密</span>
                <div className="bar">
                  <div className="bar-fill pink" style={{ width: `${Math.min(100, pet.affection)}%` }} />
                </div>
                <span className="stat-num">{pet.affection}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pet-side">
          <div className="tabs">
            <button className={`tab-btn ${tab === 'feed' ? 'active' : ''}`} onClick={() => { sfx.click(); setTab('feed') }}>
              🌽 喂食
            </button>
            <button className={`tab-btn ${tab === 'dress' ? 'active' : ''}`} onClick={() => { sfx.click(); setTab('dress') }}>
              🎀 换装
            </button>
          </div>

          {tab === 'feed' && (
            <div className="feed-panel">
              <div className="food-basket">
                <div className="food-icon">{RECIPE.icon}</div>
                <div>
                  <div className="food-name">
                    美食篮：{pet.foodReady > 0 ? `${RECIPE.name} × ${pet.foodReady}` : '空空的'}
                  </div>
                  <div className="food-sub">
                    {cooking
                      ? `正在做${RECIPE.name}… 还剩 ${cookRemain} 秒`
                      : `去厨房煮一碗${RECIPE.name}（${RECIPE.durationMs / 1000} 秒）吧`}
                  </div>
                </div>
              </div>
              <div className="action-grid">
                <button className="btn btn-yellow" onClick={onFeed} disabled={pet.foodReady <= 0 || pet.satiety >= 100}>
                  🍚 喂食
                </button>
                <button className="btn btn-blue" onClick={onPat} disabled={patWait > 0}>
                  🤚 摸摸头{patWait > 0 ? ` ${Math.ceil(patWait / 1000)}s` : ''}
                </button>
                <button
                  className="btn btn-green"
                  onClick={() => {
                    sfx.click()
                    open('cooking')
                  }}
                >
                  {cooking ? '⏳ 看看做饭' : '🍲 去做饭'}
                </button>
              </div>
              <p className="tip-line">
                每天第一次喂食能获得 +10 经验；饱食会慢慢下降，记得常回家看看团团哦。
              </p>
            </div>
          )}

          {tab === 'dress' && (
            <div className="dress-panel">
              <div className="outfit-grid">
                {OUTFITS.map((o) => {
                  const owned = pet.ownedOutfits.includes(o.id)
                  const active = pet.outfit === o.id
                  return (
                    <button
                      key={o.id}
                      className={`outfit-card ${active ? 'active' : ''} ${owned ? '' : 'locked'}`}
                      onClick={() => onOutfit(o.id)}
                    >
                      <div className="outfit-preview">
                        <Dog outfit={o.id} />
                      </div>
                      <div className="outfit-name">{o.name}</div>
                      <div className="outfit-state">
                        {active ? '✓ 已穿戴' : owned ? '已拥有' : `🔒 ${o.price} 金币`}
                      </div>
                    </button>
                  )
                })}
              </div>
              <div className="dress-footer">
                <span className="tip-line">金币：{coins}</span>
                <button
                  className="btn btn-yellow"
                  onClick={() => {
                    sfx.click()
                    open('shop')
                  }}
                >
                  🛍️ 买衣服
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
