import { useEffect, useRef, useState, type CSSProperties } from 'react'
import FoodIcon from '../../food/FoodIcon'
import NutrientSprite from '../../food/NutrientSprite'
import BodyPartIcon from '../../food/BodyPartIcon'
import { INK_60, INK_SOFT_W, inkStroke } from '../../food/paintV2'
import {
  TASTE_GROUP_META,
  TASTE_REACTIONS,
  RAINBOW_GROUPS,
  RAINBOW_TRAY_FOOD_IDS,
  collectFoodMatches,
  computeBoneSim,
  computeFireCurve,
  computeIronSim,
  fuelHintFor,
  isEnergyFuelFood,
  rainbowGroupForFood,
  tasteGroupOf,
  type TasteGroup
} from '../../../game/nutrition/lessons/lessonSim'
import type { LessonTask } from '../../../game/nutrition/lessons/types'
import { FOOD_MAP } from '../../../game/nutrition/foods'
import { sfx } from '../../../game/sfx'
import { speakText } from '../../../game/speak'

interface Props {
  task: LessonTask
  focusId?: string
  activeEffect?: { name?: string; nonce: number }
  tip: string
  narrationDone: boolean
  onComplete: () => void
}

interface FlyItem {
  key: number
  foodId: string
  dx: number
  dy: number
}

function ClayTrain({ power, effectClass, onClick }: { power: number; effectClass?: string; onClick?: () => void }) {
  const speed = power <= 0 ? 0 : Math.max(0.6, 1.6 - power * 0.01)
  return (
    <div className={`lp-train-wrap ${effectClass ?? ''}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <svg width="210" height="126" viewBox="0 0 210 126" aria-hidden="true">
        <ellipse cx="105" cy="116" rx="86" ry="9" fill="rgba(89, 70, 56, 0.16)" />
        <rect x="10" y="109" width="190" height="6" rx="3" fill="#B98B56" {...inkStroke(1.4, INK_60)} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={48 - i * 8} cy={34} r={7 + i * 2} fill="#FFFFFF" opacity="0.85">
            {power > 0 && (
              <>
                <animate attributeName="cy" values="40;10" dur={`${1.6 + i * 0.2}s`} begin={`-${i * 0.5}s`} repeatCount="indefinite" />
                <animate attributeName="r" values="6;13" dur={`${1.6 + i * 0.2}s`} begin={`-${i * 0.5}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur={`${1.6 + i * 0.2}s`} begin={`-${i * 0.5}s`} repeatCount="indefinite" />
              </>
            )}
          </circle>
        ))}
        {/* 车身：底色 + 左上亮部 + 右下暗部，暖棕描边 */}
        <rect x="30" y="56" width="110" height="44" rx="14" fill="#6FC2E8" {...inkStroke()} />
        <path d="M44 58 H108 C102 58 96 64 94 70 H36 C38 62 40 58 44 58 Z" fill="#A8DDF3" opacity="0.9" />
        <path d="M126 72 H140 V88 C140 96 134 100 126 100 H112 C120 96 124 88 126 72 Z" fill="#5594BC" opacity="0.85" />
        <rect x="95" y="26" width="58" height="44" rx="12" fill="#F9C568" {...inkStroke()} />
        <path d="M106 28 H142 C136 28 130 32 128 36 H100 C101 31 103 28 106 28 Z" fill="#FFDFA0" opacity="0.9" />
        <path d="M140 46 H152 V60 C152 66 148 69 142 69 H130 C136 64 138 56 140 46 Z" fill="#D99A3A" opacity="0.85" />
        <rect x="104" y="34" width="40" height="24" rx="7" fill="#DDF4FF" {...inkStroke(1.3, INK_60)} />
        <path d="M108 37 H140 C136 37 134 40 134 42 H108 Z" fill="#FFFFFF" opacity="0.7" />
        <rect x="40" y="40" width="18" height="22" rx="5" fill="#5A9EC4" {...inkStroke(1.3, INK_60)} />
        <circle cx="86" cy="78" r="9" fill="#FFF4D6" {...inkStroke(1.3, INK_60)} />
        <path d="M86 73 L83 80 H88 L85 86" stroke="#D99A22" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="148" y="70" width="34" height="30" rx="12" fill="#F57D64" {...inkStroke()} />
        <path d="M158 72 H174 C170 72 166 76 165 80 H150 C152 75 154 72 158 72 Z" fill="#F8A894" opacity="0.9" />
        <path d="M178 86 H181 V90 C181 96 177 99 172 99 H160 C168 95 174 90 178 86 Z" fill="#D9604A" opacity="0.8" />
        {[
          [62, 98],
          [112, 98],
          [162, 98]
        ].map(([cx, cy], i) => (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <g>
              {power > 0 && <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur={`${speed}s`} repeatCount="indefinite" />}
              <circle cx="0" cy="0" r="13" fill="#5B6270" {...inkStroke(1.3, INK_60)} />
              <path d="M-9 -6 A11 11 0 0 1 6 -10" fill="none" stroke="#8A909C" strokeWidth="3" strokeLinecap="round" />
              <circle cx="0" cy="0" r="5" fill="#CFD6DE" />
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#CFD6DE" strokeWidth="2.5" />
              <line x1="0" y1="-10" x2="0" y2="10" stroke="#CFD6DE" strokeWidth="2.5" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  )
}

function MochiTaster({ chewing, variety }: { chewing: boolean; variety: number }) {
  const glow = Math.min(1, variety / 4)
  return (
    <svg width="150" height="142" viewBox="0 0 160 150" aria-hidden="true">
      {variety >= 4 && (
        <ellipse cx="80" cy="84" rx="70" ry="58" fill="none" stroke="#FFD76B" strokeWidth="6" opacity="0.55">
          <animate attributeName="rx" values="66;76;66" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.7;0.2;0.7" dur="1.8s" repeatCount="indefinite" />
        </ellipse>
      )}
      <ellipse cx="80" cy="134" rx="50" ry="10" fill="rgba(89, 70, 56, 0.16)" />
      {/* 麻团身体：底色 + 左上亮部 + 右下暗部，暖棕描边 */}
      <path d="M80 22 C106 22 134 66 132 98 C130 124 104 132 80 132 C56 132 30 124 28 98 C26 66 54 22 80 22 Z" fill={variety === 0 ? '#F1EFE9' : '#FFFDF7'} {...inkStroke(1.7, 'rgba(89, 70, 56, 0.5)')} />
      <path d="M62 30 C52 40 44 56 42 72 C48 60 56 48 66 40 C70 36 68 30 62 30 Z" fill="#FFFFFF" opacity="0.85" />
      <path d="M112 46 C120 58 126 76 126 90 C124 100 118 108 110 114 C118 104 122 92 122 82 C122 68 118 56 112 46 Z" fill="#E8DFCE" opacity="0.9" />
      <path d="M42 96 Q80 84 118 96 L114 126 Q80 136 46 126 Z" fill="#5B8C51" {...inkStroke(1.5, INK_60)} />
      <path d="M46 98 Q80 88 114 98 L114 104 Q80 94 46 104 Z" fill="#7DB06A" opacity="0.9" />
      {chewing || variety >= 4 ? (
        <>
          <path d="M56 66 Q63 58 70 66" fill="none" stroke="#3B2E28" strokeWidth="4" strokeLinecap="round" />
          <path d="M90 66 Q97 58 104 66" fill="none" stroke="#3B2E28" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="63" cy="66" r="5.5" fill="#3B2E28" />
          <circle cx="97" cy="66" r="5.5" fill="#3B2E28" />
        </>
      )}
      <ellipse cx="50" cy="79" rx="8" ry="4.5" fill="#F49AA5" opacity={0.25 + glow * 0.5} />
      <ellipse cx="110" cy="79" rx="8" ry="4.5" fill="#F49AA5" opacity={0.25 + glow * 0.5} />
      {chewing ? (
        <ellipse cx="80" cy="83" rx="10" ry="7" fill="#E86A73">
          <animate attributeName="ry" values="4;9;4" dur="0.22s" repeatCount="indefinite" />
        </ellipse>
      ) : variety >= 4 ? (
        <path d="M70 80 Q80 92 90 80 Z" fill="#E8666F" {...inkStroke(1.4, INK_60)} />
      ) : variety === 0 ? (
        <path d="M73 85 Q80 80 87 85" fill="none" stroke="#8B7B72" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M70 80 Q80 89 90 80" fill="none" stroke="#8B5A45" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  )
}

export default function LessonStage({ task, focusId, activeEffect, tip, narrationDone, onComplete }: Props) {
  const doneRef = useRef(false)
  const timers = useRef<number[]>([])
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
    }
  }, [])

  const later = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id)
      if (mountedRef.current) fn()
    }, ms)
    timers.current.push(id)
  }

  const finishOnce = (delayMs = 850) => {
    if (doneRef.current) return
    doneRef.current = true
    later(delayMs, () => onComplete())
  }

  const fcls = (...ids: string[]) => (focusId ? (ids.includes(focusId) ? 'focus-on' : 'focus-dim') : '')

  // tapTrigger
  const [tapPlayed, setTapPlayed] = useState(false)
  const onTapTrigger = () => {
    if (task.kind !== 'tapTrigger' || tapPlayed) return
    sfx.open()
    setTapPlayed(true)
    void speakText(task.hint, 'zh-CN')
    later(950, () => finishOnce(100))
  }

  // energyFuel
  const [charge, setCharge] = useState(0)
  const [fuelMsg, setFuelMsg] = useState('')
  const [flyList, setFlyList] = useState<FlyItem[]>([])
  const flyKey = useRef(1)
  const addFly = (foodId: string, dx: number, dy: number) => {
    const key = flyKey.current++
    setFlyList((prev) => [...prev, { key, foodId, dx, dy }])
    later(700, () => setFlyList((prev) => prev.filter((f) => f.key !== key)))
  }
  const onFeedFuel = (foodId: string) => {
    if (task.kind !== 'energyFuel' || doneRef.current) return
    addFly(foodId, 120, -70)
    if (isEnergyFuelFood(foodId)) {
      const next = Math.min(task.targetCharge, charge + 34)
      setCharge(next)
      sfx.pop(Math.min(4, Math.floor(next / 25)))
      setFuelMsg(`金色能量进锅炉啦！电池涨到 ${next}%`)
      if (next >= task.targetCharge) {
        sfx.levelUp()
        setFuelMsg('滴滴！能量满格，小火车出发啦！')
        finishOnce(850)
      }
    } else {
      sfx.open()
      const hint = fuelHintFor(foodId)
      setFuelMsg(hint)
      void speakText(hint, 'zh-CN')
    }
  }

  // collectFood
  const [collected, setCollected] = useState<string[]>([])
  const [wrongId, setWrongId] = useState<string | null>(null)
  const [collectMsg, setCollectMsg] = useState('')
  const onCollect = (foodId: string) => {
    if (task.kind !== 'collectFood' || collected.includes(foodId) || doneRef.current) return
    if (collectFoodMatches(foodId, task.mode)) {
      const next = [...collected, foodId]
      setCollected(next)
      setCollectMsg('')
      sfx.coin()
      if (next.length >= task.targetCount) {
        sfx.correct()
        setCollectMsg('装得满满当当，货车出发送货啦！')
        finishOnce(850)
      }
    } else {
      sfx.open()
      setWrongId(foodId)
      const modeName = task.mode === 'staple' ? '主食类' : task.mode === 'calcium' ? '含钙丰富的' : '含铁丰富的'
      setCollectMsg(`${FOOD_MAP[foodId]?.name ?? '它'}也很有营养，不过这个篮子要找${modeName}食物哦`)
      later(450, () => setWrongId(null))
    }
  }

  // fireLab
  const [sugarN, setSugarN] = useState(1)
  const [stapleN, setStapleN] = useState(1)
  const [firePulse, setFirePulse] = useState(0)
  const onFireAdd = (which: 'sugar' | 'staple') => {
    if (task.kind !== 'fireLab' || doneRef.current) return
    sfx.pop(firePulse % 5)
    setFirePulse((p) => p + 1)
    if (which === 'sugar') {
      setSugarN((n) => Math.min(5, n + 1))
    } else {
      const next = Math.min(5, stapleN + 1)
      setStapleN(next)
      const curve = computeFireCurve('staple', next)
      if (curve.seconds >= task.targetSeconds) {
        sfx.correct()
        finishOnce(850)
      }
    }
  }

  // boneLab
  const [bricks, setBricks] = useState(3)
  const [vitDOn, setVitDOn] = useState(false)
  const boneRes = computeBoneSim(bricks, vitDOn, task.kind === 'boneLab' ? task.targetStrength : 90)
  const onBoneChange = (nextBricks: number, nextVitD: boolean) => {
    if (task.kind !== 'boneLab' || doneRef.current) return
    setBricks(nextBricks)
    setVitDOn(nextVitD)
    sfx.click()
    const r = computeBoneSim(nextBricks, nextVitD, task.targetStrength)
    if (r.boneStrength >= task.targetStrength) {
      sfx.levelUp()
      finishOnce(850)
    }
  }

  // ironLab
  const [ironU, setIronU] = useState(1)
  const [vcOn, setVcOn] = useState(false)
  const ironRes = computeIronSim(ironU, vcOn, task.kind === 'ironLab' ? task.targetOxygen : 80)
  const onIronAdd = (unitsDelta: number) => {
    if (task.kind !== 'ironLab' || doneRef.current) return
    sfx.pop(unitsDelta > 0 ? 2 : 0)
    const next = Math.max(0, Math.min(8, ironU + unitsDelta))
    setIronU(next)
    const r = computeIronSim(next, vcOn, task.targetOxygen)
    if (r.oxygenPct >= task.targetOxygen) {
      sfx.correct()
      finishOnce(850)
    }
  }
  const onVcToggle = () => {
    if (task.kind !== 'ironLab' || doneRef.current) return
    const next = !vcOn
    setVcOn(next)
    sfx.open()
    const r = computeIronSim(ironU, next, task.targetOxygen)
    if (r.oxygenPct >= task.targetOxygen) {
      sfx.correct()
      finishOnce(850)
    }
  }

  // bubbleCatch
  const [hits, setHits] = useState(0)
  const [poppedIdx, setPoppedIdx] = useState<number | null>(null)
  const bubbleSlots = [
    [12, 22], [32, 16], [54, 24], [78, 18], [18, 62], [42, 58], [66, 64], [86, 52]
  ]
  const onBubbleTap = (idx: number) => {
    if (task.kind !== 'bubbleCatch' || doneRef.current) return
    sfx.pop(hits % 6)
    setPoppedIdx(idx)
    const next = hits + 1
    setHits(next)
    later(220, () => setPoppedIdx(null))
    if (next >= task.targetHits) {
      sfx.levelUp()
      finishOnce(850)
    }
  }

  // tasteLab
  const [tasted, setTasted] = useState<TasteGroup[]>([])
  const [chewing, setChewing] = useState(false)
  const [tasteMsg, setTasteMsg] = useState('')
  const [chewCount, setChewCount] = useState(0)
  const onTasteFood = (foodId: string) => {
    if (task.kind !== 'tasteLab' || doneRef.current) return
    const group = tasteGroupOf(foodId)
    if (!group) return
    addFly(foodId, -40, -110)
    setChewing(true)
    setChewCount((c) => c + 1)
    later(680, () => setChewing(false))
    const isNew = !tasted.includes(group)
    const nextGroups = isNew ? [...tasted, group] : tasted
    setTasted(nextGroups)
    if (isNew) {
      sfx.coin()
      const reaction = TASTE_REACTIONS[(chewCount + nextGroups.length) % TASTE_REACTIONS.length]
      setTasteMsg(`${reaction}（点亮了「${TASTE_GROUP_META[group].name}」！）`)
      void speakText(reaction, 'zh-CN')
    } else {
      sfx.click()
      setTasteMsg(`「${TASTE_GROUP_META[group].name}」已经点亮过啦，换别的小队尝尝！`)
    }
    if (nextGroups.length >= task.targetVariety) {
      sfx.levelUp()
      finishOnce(1000)
    }
  }

  // rainbowPlate
  const [filledGroups, setFilledGroups] = useState<string[]>([])
  const [rainbowMsg, setRainbowMsg] = useState('')
  const onRainbowPick = (foodId: string) => {
    if (task.kind !== 'rainbowPlate' || doneRef.current) return
    const g = rainbowGroupForFood(foodId)
    if (!g) return
    if (filledGroups.includes(g.id)) {
      sfx.open()
      setRainbowMsg(`「${g.label}」已经亮啦，换个颜色小队试试！`)
      return
    }
    const next = [...filledGroups, g.id]
    setFilledGroups(next)
    setRainbowMsg('')
    sfx.pop(next.length - 1)
    if (next.length >= RAINBOW_GROUPS.length) {
      sfx.levelUp()
      setRainbowMsg('大彩虹亮起来啦！不挑食才能吸收全面营养～')
      finishOnce(1000)
    }
  }

  const effectName = activeEffect?.name
  const trainFxClass = tapPlayed || effectName === 'train-wake' ? 'train-awake' : effectName === 'train-sleep' ? 'train-bob' : ''

  return (
    <div className="lp-stage-root">
      <div className={`lp-task-tip ${narrationDone ? 'ready' : ''}`}>
        <span className="lp-tip-dot" />
        <span>{tip}</span>
      </div>

      {task.kind === 'tapTrigger' && (
        <div className={`lp-center-stage ${fcls('train', 'house', 'iron-train', 'taster', 'tray')}`}>
          {task.objectName.includes('火车') ? (
            <ClayTrain power={tapPlayed ? 80 : 0} effectClass={trainFxClass} onClick={onTapTrigger} />
          ) : task.objectName.includes('房子') ? (
            <div className={`lp-bone-house-art ${tapPlayed || effectName === 'house-wobble' ? 'wobble' : ''}`} onClick={onTapTrigger} style={{ cursor: 'pointer' }}>
              <svg width="170" height="140" viewBox="0 0 180 150">
                <ellipse cx="90" cy="138" rx="65" ry="9" fill="rgba(89, 70, 56, 0.16)" />
                {/* 屋顶：底色 + 左上亮部，暖棕描边 */}
                <path d="M35 70 L90 22 L145 70 Z" fill="#7FB2EC" {...inkStroke()} />
                <path d="M44 66 L90 26 L96 31 L58 66 Z" fill="#A8DDF3" opacity="0.85" />
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => (
                    <rect key={`${r}-${c}`} x={40 + c * 34} y={72 + r * 20} width="30" height="17" rx="4" fill={r === 1 && c === 1 ? '#D9E6F5' : '#FFF5DF'} {...inkStroke(1.3, INK_60)} />
                  ))
                )}
                {/* 每块砖左上细亮线 */}
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => (
                    <rect key={`hl-${r}-${c}`} x={43 + c * 34} y={74 + r * 20} width="24" height="3" rx="1.5" fill="#FFFFFF" opacity="0.6" />
                  ))
                )}
              </svg>
            </div>
          ) : (
            <div className={`lp-mochi-wrap ${tapPlayed ? 'bounce' : ''}`} onClick={onTapTrigger} style={{ cursor: 'pointer' }}>
              <MochiTaster chewing={tapPlayed} variety={tapPlayed ? 1 : 0} />
            </div>
          )}
          {effectName === 'train-sleep' && !tapPlayed && <div className="lp-float-bubble-note">呼呼……肚子空空的……</div>}
          <button className="btn btn-yellow lp-big-action-btn" onClick={onTapTrigger} disabled={tapPlayed}>
            {tapPlayed ? '听！它有反应啦～' : `👆 点一下${task.objectName}`}
          </button>
          {tapPlayed && <div className="lp-feedback-pill good">{task.hint}</div>}
        </div>
      )}

      {task.kind === 'energyFuel' && (
        <div className="lp-split-stage">
          <div className={`lp-panel-box ${fcls('boiler', 'battery', 'train')}`}>
            <div className="lp-battery-head">
              <span>能量电池 <b>{charge}%</b></span>
              <div className="lp-battery-bar">
                <div className="lp-battery-fill" style={{ width: `${charge}%` }} />
              </div>
            </div>
            <ClayTrain power={charge} effectClass={`train-fx-${activeEffect?.nonce ?? 0}`} />
            <div className={`lp-feedback-pill ${charge >= task.targetCharge ? 'good' : ''}`}>
              {fuelMsg || '锅炉等着主食燃料呢，点右边食物试试！'}
            </div>
            {charge >= task.targetCharge && <div className="lp-train-run-banner">🚂 能量满格出发～</div>}
          </div>
          <div className="lp-tray-box">
            <div className="lp-tray-grid four">
              {task.foodIds.map((id) => (
                <button key={id} className="lp-food-btn" onClick={() => onFeedFuel(id)}>
                  <FoodIcon id={id} size={54} />
                  <span>{FOOD_MAP[id].name}</span>
                </button>
              ))}
            </div>
          </div>
          {flyList.map((f) => (
            <div key={f.key} className="lp-fly-food" style={{ '--dx': `${f.dx}px`, '--dy': `${f.dy}px` } as CSSProperties}>
              <FoodIcon id={f.foodId} size={52} />
            </div>
          ))}
        </div>
      )}

      {task.kind === 'collectFood' && (
        <div className="lp-collect-stage">
          <div className={`lp-collect-bin ${collected.length >= task.targetCount ? 'done' : ''}`}>
            <div className="lp-bin-title">
              {task.mode === 'staple' ? '🌾 能量粮仓' : task.mode === 'calcium' ? '🚚 钙砖小货车' : '🏭 铁原料箱'}
              <span>已装 {collected.length}/{task.targetCount}</span>
            </div>
            <div className="lp-bin-slots">
              {Array.from({ length: task.targetCount }).map((_, i) => (
                <div key={i} className={`lp-bin-slot ${collected[i] ? 'filled' : ''}`}>
                  {collected[i] ? <FoodIcon id={collected[i]} size={56} /> : <span className="lp-slot-plus">+</span>}
                </div>
              ))}
            </div>
            {collectMsg && <div className="lp-feedback-pill good">{collectMsg}</div>}
          </div>
          <div className="lp-tray-grid four">
            {task.foodIds.map((id) => {
              const inBin = collected.includes(id)
              return (
                <button key={id} className={`lp-food-btn ${inBin ? 'in-bin' : ''} ${wrongId === id ? 'nudge' : ''}`} onClick={() => onCollect(id)}>
                  {inBin && <span className="lp-card-check">✓</span>}
                  <FoodIcon id={id} size={54} />
                  <span>{FOOD_MAP[id].name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {task.kind === 'fireLab' && (
        <div className="lp-fire-stage">
          <div className="lp-fire-cards">
            {(['sugar', 'staple'] as const).map((mode) => {
              const n = mode === 'sugar' ? sugarN : stapleN
              const curve = computeFireCurve(mode, n)
              const pct = Math.min(100, (curve.seconds / 22) * 100)
              const goalPct = Math.min(100, (task.targetSeconds / 22) * 100)
              return (
                <div key={mode} className={`lp-fire-card ${mode === 'staple' && curve.seconds >= task.targetSeconds ? 'goal' : ''} ${fcls('flame')}`}>
                  <h5>{mode === 'sugar' ? '🍬 糖块火苗' : '🪵 主食炭火'}</h5>
                  <div className="lp-flame-pit">
                    <div className={`lp-flame ${mode}`} style={{ height: `${35 + curve.peak * 0.55}px`, width: `${44 + curve.peak * 0.3}px` }} />
                    <div className="lp-pit-log" />
                  </div>
                  <div className="lp-duration-track">
                    <div className="lp-duration-fill" style={{ width: `${pct}%`, background: mode === 'sugar' ? '#FF8B5A' : '#F5B93B' }} />
                    <div className="lp-goal-tick" style={{ left: `${goalPct}%` }} />
                  </div>
                  <div className="lp-fire-label">{curve.label}</div>
                  <button className={`btn btn-small ${mode === 'sugar' ? 'btn-yellow' : 'btn-green'}`} onClick={() => onFireAdd(mode)}>
                    {mode === 'sugar' ? '加糖块' : '添炭柴'}（现有 {n}）
                  </button>
                </div>
              )
            })}
          </div>
          <div className="lp-fire-controls">
            <button className="btn btn-mini btn-ghost" onClick={() => { sfx.click(); setSugarN(1); setStapleN(1) }}>🔄 重新点火</button>
            <span className="lp-mini-hint">金色竖线是目标 {task.targetSeconds} 秒，让右边炭火越过它！</span>
          </div>
        </div>
      )}

      {task.kind === 'boneLab' && (
        <div className="lp-split-stage">
          <div className="lp-panel-box">
            <div className="lp-slider-row">
              <label>🚚 钙砖块车数：<b>{bricks} 车</b></label>
              <input type="range" min="0" max="12" step="1" value={bricks} onChange={(e) => onBoneChange(Number(e.target.value), vitDOn)} className="lp-range" />
            </div>
            <button className={`lp-toggle-btn ${vitDOn ? 'on' : ''}`} onClick={() => onBoneChange(bricks, !vitDOn)}>
              <svg width="30" height="30" viewBox="0 0 36 36">
                <g className={vitDOn ? 'lp-sun-spin' : ''} style={{ transformOrigin: '18px 18px' }}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <line key={i} x1="18" y1="1" x2="18" y2="7" stroke="#E9B92E" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} 18 18)`} />
                  ))}
                </g>
                <circle cx="18" cy="18" r="9" fill={vitDOn ? '#FFD76B' : '#E9E2D2'} {...inkStroke(1.3, INK_60)} />
                {vitDOn && <path d="M12 15 A7 7 0 0 1 18 11" fill="none" stroke="#FFE9A0" strokeWidth="2" strokeLinecap="round" />}
              </svg>
              <span>维 D 阳光小推车：{vitDOn ? '开（吸收 85%）' : '关（吸收仅 30%）'}</span>
            </button>
            <div className="lp-meter-row">
              <span>钙吸收率 {boneRes.absorbPct}%</span>
              <span>骨头坚固度 <b>{boneRes.boneStrength}%</b> / 目标 {task.targetStrength}%</span>
            </div>
            <div className="lp-battery-bar tall">
              <div className="lp-battery-fill blue" style={{ width: `${boneRes.boneStrength}%` }} />
            </div>
            <div className="lp-feedback-pill">{boneRes.hint}</div>
            <button className="btn btn-mini btn-ghost" onClick={() => onBoneChange(3, false)}>🔄 重置实验</button>
          </div>
          <div className={`lp-bone-tower-box ${fcls('house')}`}>
            <div className="lp-sun-badge">
              <NutrientSprite nutrientId={vitDOn ? 'vitaminD' : 'calcium'} size={64} />
              <span>{vitDOn ? '维 D 搬运中' : '等维 D 小推车'}</span>
            </div>
            <div className="lp-brick-tower">
              {Array.from({ length: 8 }).map((_, i) => {
                const level = 8 - i
                const lit = boneRes.boneStrength >= level * 12
                return (
                  <div key={i} className={`lp-tower-row ${lit ? 'lit' : ''}`}>
                    {[0, 1, 2].map((c) => (
                      <span key={c} className="lp-tower-brick" />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {task.kind === 'ironLab' && (
        <div className="lp-split-stage">
          <div className="lp-panel-box">
            <div className="lp-meter-row">
              <span>铁原料已加 <b>{ironU}</b> 份</span>
              <button className="btn btn-small btn-yellow" onClick={() => onIronAdd(1)} disabled={ironU >= 8}>＋ 投一份铁原料</button>
            </div>
            <button className={`lp-toggle-btn coral ${vcOn ? 'on' : ''}`} onClick={onVcToggle}>
              <span>🍊 维 C 小帮手：{vcOn ? '开（吸收 1.5 倍）' : '关'}</span>
            </button>
            <div className="lp-meter-row">
              <span>红细胞产量 {ironRes.rbcOutput}</span>
              <span>氧气充足度 <b>{ironRes.oxygenPct}%</b> / {task.targetOxygen}%</span>
            </div>
            <div className="lp-battery-bar tall">
              <div className="lp-battery-fill coral" style={{ width: `${ironRes.oxygenPct}%` }} />
            </div>
            <div className="lp-feedback-pill">{ironRes.hint}</div>
            <button className="btn btn-mini btn-ghost" onClick={() => { setIronU(0); setVcOn(false); sfx.click() }}>🔄 重置实验</button>
          </div>
          <div className={`lp-vessel-box ${fcls('factory', 'vc')}`}>
            <div className="lp-vessel-label">血管里的小火车（{vcOn ? '维 C 加速吸收中' : '普通吸收中'}）</div>
            <svg viewBox="0 0 320 120" className="lp-vessel-svg" aria-hidden="true">
              <rect x="10" y="34" width="300" height="52" rx="26" fill={ironRes.oxygenPct >= 60 ? '#F6A79C' : '#E4C8C3'} opacity="0.55" />
              <rect x="10" y="34" width="300" height="52" rx="26" fill="none" {...inkStroke(INK_SOFT_W, INK_60)} />
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={i} opacity={i * 17 < ironU * 12 ? 1 : 0.18}>
                  <circle r="9" fill="#E04B45" {...inkStroke(1.2, INK_60)}>
                    <animateMotion dur={`${ironRes.oxygenPct >= 60 ? 2.2 : 4.2}s`} begin={`-${i * 0.7}s`} repeatCount="indefinite" path="M24 60 H296" />
                  </circle>
                  {ironRes.oxygenPct >= 40 && (
                    <circle r="4" fill="#E8F9FF">
                      <animateMotion dur={`${ironRes.oxygenPct >= 60 ? 2.2 : 4.2}s`} begin={`-${i * 0.7}s`} repeatCount="indefinite" path="M20 52 H292" />
                    </circle>
                  )}
                </g>
              ))}
            </svg>
            <div className="lp-vessel-legend"><BodyPartIcon id="blood" size={28} /> 红色小圆球是红细胞，浅蓝泡泡是它们运送的氧气</div>
          </div>
        </div>
      )}

      {task.kind === 'bubbleCatch' && (
        <div className="lp-catch-wrap">
          <div className={`lp-catch-field ${fcls('bubbles', 'stars')}`}>
            {bubbleSlots.map(([x, y], idx) => {
              const label = task.flavor === 'oxygen' ? 'O₂' : task.flavor === 'ca' ? 'Ca' : '★'
              return (
                <button
                  key={`${idx}-${hits >= task.targetHits}`}
                  className={`lp-bubble flavor-${task.flavor} ${poppedIdx === idx ? 'popped' : ''}`}
                  style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-idx * 0.45}s` }}
                  onClick={() => onBubbleTap(idx)}
                  aria-label={label}
                >
                  <span>{label}</span>
                </button>
              )
            })}
            <div className="lp-catch-counter">已收集 <b>{hits}</b> / {task.targetHits}</div>
          </div>
          <div className={`lp-catch-side ${fcls('buddy', 'house')}`}>
            {task.flavor === 'oxygen' ? (
              <div className="lp-buddy-status">
                <svg width="90" height="104" viewBox="0 0 90 104">
                  <circle cx="45" cy="38" r="25" fill={hits >= task.targetHits ? '#FAD2B4' : '#E2DDD5'} {...inkStroke(INK_SOFT_W, INK_60)} />
                  <circle cx="36" cy="35" r="3.5" fill="#3E332C" /><circle cx="54" cy="35" r="3.5" fill="#3E332C" />
                  {hits >= task.targetHits ? (
                    <path d="M36 46 Q45 55 54 46" fill="none" stroke="#9C4A3C" strokeWidth="3" strokeLinecap="round" />
                  ) : (
                    <path d="M38 50 Q45 45 52 50" fill="none" stroke="#8B7A70" strokeWidth="3" strokeLinecap="round" />
                  )}
                  <rect x="26" y="62" width="38" height="34" rx="14" fill={hits >= task.targetHits ? '#6BC5EA' : '#C8C6C2'} {...inkStroke(INK_SOFT_W, INK_60)} />
                  {hits >= task.targetHits && (
                    <path d="M32 66 H58 C54 66 50 68 48 71 H30 C30 68 31 66 32 66 Z" fill="#A8DDF3" opacity="0.9" />
                  )}
                </svg>
                <span>{hits >= task.targetHits ? '小人充满氧气，站起来了！' : '小人在等氧气泡泡～'}</span>
              </div>
            ) : (
              <NutrientSprite nutrientId={task.flavor === 'ca' ? 'calcium' : 'carbs'} size={96} />
            )}
          </div>
        </div>
      )}

      {task.kind === 'tasteLab' && (
        <div className="lp-taste-wrap">
          <div className={`lp-taste-center ${fcls('taster', 'taste-meter')}`}>
            <MochiTaster chewing={chewing} variety={tasted.length} />
            <div className="lp-taste-groups">
              {(Object.keys(TASTE_GROUP_META) as TasteGroup[]).map((g) => {
                const on = tasted.includes(g)
                return (
                  <div key={g} className={`lp-tg-chip ${on ? 'lit' : ''}`} style={on ? { background: TASTE_GROUP_META[g].color, borderColor: TASTE_GROUP_META[g].color, color: '#fff' } : undefined}>
                    {on ? '✓ ' : ''}{TASTE_GROUP_META[g].name}
                  </div>
                )
              })}
            </div>
            <div className="lp-feedback-pill">{tasteMsg || `已尝过 ${tasted.length}/${task.targetVariety} 类食物，自由喂它尝尝吧！`}</div>
          </div>
          <div className={`lp-tray-grid five ${fcls('tray')}`}>
            {task.foodIds.map((id) => (
              <button key={id} className="lp-food-btn" onClick={() => onTasteFood(id)}>
                <FoodIcon id={id} size={52} />
                <span>{FOOD_MAP[id].name}</span>
              </button>
            ))}
          </div>
          {flyList.map((f) => (
            <div key={f.key} className="lp-fly-food" style={{ '--dx': `${f.dx}px`, '--dy': `${f.dy}px` } as CSSProperties}>
              <FoodIcon id={f.foodId} size={50} />
            </div>
          ))}
        </div>
      )}

      {task.kind === 'rainbowPlate' && (
        <div className="lp-rainbow-wrap">
          <div className={`lp-rainbow-plate ${fcls('plate')} ${filledGroups.length >= 5 ? 'complete' : ''}`}>
            {RAINBOW_GROUPS.map((g) => {
              const on = filledGroups.includes(g.id)
              const firstFood = g.foodIds.find((id) => RAINBOW_TRAY_FOOD_IDS.includes(id)) ?? g.foodIds[0]
              return (
                <div key={g.id} className={`lp-rg-slot ${on ? 'on' : ''}`} style={{ borderColor: g.color, background: on ? '#ffffff' : `${g.color}18` }}>
                  {on ? <FoodIcon id={firstFood} size={42} /> : <span className="lp-rg-dot" style={{ background: g.color }} />}
                  <span>{g.label}</span>
                </div>
              )
            })}
          </div>
          {rainbowMsg && <div className={`lp-feedback-pill ${filledGroups.length >= 5 ? 'good' : ''}`}>{rainbowMsg}</div>}
          <div className="lp-tray-grid five">
            {RAINBOW_TRAY_FOOD_IDS.map((id) => {
              const g = rainbowGroupForFood(id)
              const used = g ? filledGroups.includes(g.id) : false
              return (
                <button key={id} className={`lp-food-btn compact ${used ? 'dim-used' : ''}`} onClick={() => onRainbowPick(id)}>
                  <FoodIcon id={id} size={46} />
                  <span>{FOOD_MAP[id].name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
