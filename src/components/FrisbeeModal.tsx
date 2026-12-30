import { useCallback, useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import Girl from './Girl'
import Dog from './Dog'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { FRISBEE_TARGET, FRISBEE_THROWS } from '../game/content'
import GameSceneBanner from './GameSceneBanner'
import frisbeeSceneArt from '../assets/frisbee/doudou-tuantuan-frisbee-scene.jpg'

const SWEET_MIN = 30
const SWEET_MAX = 70
const MARKER_SPEED = 78

interface FrisbeeResult {
  cleared: boolean
  coins: number
  xp: number
}

function FrisbeeGame({ onRestart }: { onRestart: () => void }) {
  const finishFrisbee = useSave((s) => s.finishFrisbee)
  const petOutfit = useSave((s) => s.pet.outfit)
  const [catches, setCatches] = useState(0)
  const [throwsLeft, setThrowsLeft] = useState(FRISBEE_THROWS)
  const [phase, setPhase] = useState<'ready' | 'flying' | 'result'>('ready')
  const [flyState, setFlyState] = useState<'idle' | 'catch' | 'miss'>('idle')
  const [result, setResult] = useState<FrisbeeResult | null>(null)
  const [bubble, setBubble] = useState('看准中间的绿色区域，按空格或点“抛飞盘”！')

  const markerRef = useRef<HTMLDivElement>(null)
  const posRef = useRef(0)
  const dirRef = useRef(1)
  const phaseRef = useRef<'ready' | 'flying' | 'result'>('ready')
  const catchesRef = useRef(0)
  const throwsRef = useRef(FRISBEE_THROWS)
  const timeoutsRef = useRef<number[]>([])

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000))
      last = ts
      if (phaseRef.current === 'ready') {
        let p = posRef.current + dirRef.current * MARKER_SPEED * dt
        if (p >= 100) {
          p = 100
          dirRef.current = -1
        }
        if (p <= 0) {
          p = 0
          dirRef.current = 1
        }
        posRef.current = p
        if (markerRef.current) markerRef.current.style.left = `${p}%`
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    const timers = timeoutsRef.current
    return () => {
      cancelAnimationFrame(raf)
      for (const t of timers) window.clearTimeout(t)
    }
  }, [])

  const throwDisc = useCallback(() => {
    if (phaseRef.current !== 'ready') return
    const good = posRef.current >= SWEET_MIN && posRef.current <= SWEET_MAX
    phaseRef.current = 'flying'
    setPhase('flying')
    setFlyState(good ? 'catch' : 'miss')
    setBubble(good ? '飞盘飞出去啦～' : '哎呀，偏了一点…')
    sfx.open()
    const timer = window.setTimeout(() => {
      const nextCatches = good ? catchesRef.current + 1 : catchesRef.current
      const nextThrows = throwsRef.current - 1
      catchesRef.current = nextCatches
      throwsRef.current = nextThrows
      setCatches(nextCatches)
      setThrowsLeft(nextThrows)
      setFlyState('idle')
      if (nextCatches >= FRISBEE_TARGET || nextThrows <= 0) {
        const r = finishFrisbee(nextCatches)
        setResult(r)
        phaseRef.current = 'result'
        setPhase('result')
        setBubble(r.cleared ? '团团接住啦！通关成功！' : '飞盘用完啦，下次再来！')
        if (r.cleared) sfx.win()
        else sfx.close()
      } else {
        phaseRef.current = 'ready'
        setPhase('ready')
        setBubble(good ? '接住啦！再来一次～' : '没接住，别灰心，再来一次！')
        if (good) sfx.correct()
        else sfx.wrong()
      }
    }, 760)
    timeoutsRef.current.push(timer)
  }, [finishFrisbee])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && phaseRef.current === 'ready') {
        e.preventDefault()
        throwDisc()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [throwDisc])

  return (
    <>
      <div className="frisbee-top">
        <span className="fish-pill">
          🥏 飞盘 {throwsLeft} / {FRISBEE_THROWS}
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: `${Math.min(100, (catches / FRISBEE_TARGET) * 100)}%` }} />
        </div>
        <span className="fish-pill">
          🐶 接住 {catches} / {FRISBEE_TARGET}
        </span>
      </div>

      <div className={`frisbee-field ${flyState}`}>
        <div className="frisbee-fence" />
        <div className="frisbee-char frisbee-girl">
          <Girl walking={phase === 'ready'} pose={phase === 'flying' ? 'throw' : undefined} />
        </div>
        <div className="frisbee-char frisbee-dog">
          <Dog outfit={petOutfit} pose={flyState !== 'idle' ? 'jump' : undefined} />
        </div>
        <div className={`frisbee-disc ${flyState}`}>🥏</div>
        {flyState === 'catch' && <div className="frisbee-fx catch">✨ 接住！</div>}
        {flyState === 'miss' && <div className="frisbee-fx miss">💨 哎呀</div>}
      </div>

      <div className="frisbee-meter" aria-hidden="true">
        <div className="meter-sweet" style={{ left: `${SWEET_MIN}%`, width: `${SWEET_MAX - SWEET_MIN}%` }}>
          接住区
        </div>
        <div className="meter-marker" ref={markerRef} />
      </div>

      <p className="frisbee-bubble">{bubble}</p>

      {phase !== 'result' && (
        <div className="frisbee-actions">
          <button
            className="btn btn-yellow"
            onClick={(e) => {
              e.preventDefault()
              throwDisc()
            }}
            disabled={phase !== 'ready'}
          >
            🥏 抛飞盘（空格）
          </button>
        </div>
      )}

      {phase === 'result' && result && (
        <div className="result-area frisbee-result">
          <div className="result-title">
            {result.cleared
              ? `🎉 通关成功！团团接住了 ${catches} 次飞盘`
              : `飞盘用完啦，接住了 ${catches} / ${FRISBEE_TARGET} 次`}
          </div>
          {result.cleared && (
            <div className="reward-line">
              {result.coins > 0 && <span className="reward-coin">🪙 +{result.coins} 金币</span>}
              {result.xp > 0 && <span className="reward-xp">⭐ +{result.xp} 经验</span>}
              {result.coins === 0 && result.xp === 0 && (
                <span className="reward-practice">今天飞盘的小奖励已经领过啦，明天再来～</span>
              )}
            </div>
          )}
          <div className="result-btns">
            <button
              className="btn btn-yellow"
              onClick={() => {
                sfx.click()
                onRestart()
              }}
            >
              再玩一次
            </button>
          </div>
        </div>
      )}

      <p className="tip-line" style={{ textAlign: 'center' }}>
        红色指针滑到绿色“接住区”时抛飞盘，团团就会接住！6 次机会里接住 5 次就通关啦。
      </p>
    </>
  )
}

export default function FrisbeeModal() {
  const [gameKey, setGameKey] = useState(0)
  return (
    <Modal title="团团 · 飞盘" icon="🥏" className="frisbee-modal">
      <GameSceneBanner src={frisbeeSceneArt} caption="公园草坪 · 和团团玩飞盘" />
      <FrisbeeGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
