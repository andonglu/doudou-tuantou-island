import { useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { ELF_CRYSTALS, ELF_MEMORY_ROUNDS, makeElfSequences } from '../game/realms'
import GameSceneBanner from './GameSceneBanner'
import memorySceneArt from '../assets/memory/doudou-tuantuan-memory-scene.jpg'

type Phase = 'ready' | 'showing' | 'input' | 'clear' | 'done'

function MemoryGame({ onRestart }: { onRestart: () => void }) {
  const finishElfMemory = useSave((s) => s.finishElfMemory)
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<Phase>('ready')
  const [lit, setLit] = useState<number | null>(null)
  const [message, setMessage] = useState('精灵长老摆出了几颗会发光的星星，看仔细，再按顺序点亮它们！')
  const [result, setResult] = useState<{ coins: number; xp: number } | null>(null)
  const [shake, setShake] = useState(false)

  const sequencesRef = useRef<number[][]>([])
  if (sequencesRef.current.length === 0) sequencesRef.current = makeElfSequences()
  const phaseRef = useRef<Phase>('ready')
  const inputIdxRef = useRef(0)
  const roundRef = useRef(0)
  const timersRef = useRef<number[]>([])

  const schedule = (fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms))
  }

  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p
    setPhase(p)
  }

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const t of timers) window.clearTimeout(t)
    }
  }, [])

  const playSequence = (seq: number[]) => {
    setPhaseBoth('showing')
    setMessage('看好啦，顺序是这样的…')
    const stepMs = 520
    seq.forEach((c, i) => {
      schedule(() => {
        setLit(c)
        sfx.note(ELF_CRYSTALS[c].freq, 0.3)
      }, 450 + i * stepMs)
      schedule(() => setLit(null), 450 + i * stepMs + 360)
    })
    schedule(() => {
      inputIdxRef.current = 0
      setPhaseBoth('input')
      setMessage('轮到你啦！按刚才亮起的顺序点一点')
    }, 450 + seq.length * stepMs + 150)
  }

  const startRound = (r: number) => {
    roundRef.current = r
    setRound(r)
    if (r < ELF_MEMORY_ROUNDS) playSequence(sequencesRef.current[r])
  }

  const clickCrystal = (c: number) => {
    if (phaseRef.current !== 'input') return
    const seq = sequencesRef.current[roundRef.current]
    const expected = seq[inputIdxRef.current]
    setLit(c)
    sfx.note(ELF_CRYSTALS[c].freq, 0.22)
    schedule(() => setLit((v) => (v === c ? null : v)), 220)
    if (c === expected) {
      inputIdxRef.current += 1
      if (inputIdxRef.current >= seq.length) {
        setPhaseBoth('clear')
        if (roundRef.current >= ELF_MEMORY_ROUNDS - 1) {
          schedule(() => {
            const res = finishElfMemory()
            setResult(res)
            setPhaseBoth('done')
            setMessage('全部点亮啦！精灵长老为你鼓掌～')
            sfx.win()
          }, 550)
        } else {
          inputIdxRef.current = 0
          sfx.correct()
          setMessage(`第 ${roundRef.current + 1} 关通过！准备下一关…`)
          schedule(() => startRound(roundRef.current + 1), 1150)
        }
      }
    } else {
      sfx.wrong()
      setShake(true)
      schedule(() => setShake(false), 420)
      setPhaseBoth('showing')
      setMessage('呀，顺序不对，我们再看一遍～')
      schedule(() => playSequence(seq), 950)
    }
  }

  const roundLen = sequencesRef.current[Math.min(round, ELF_MEMORY_ROUNDS - 1)]?.length ?? 3

  return (
    <>
      <div className="fish-top">
        <span className="fish-pill">
          ✨ 试炼 {Math.min(round + 1, ELF_MEMORY_ROUNDS)} / {ELF_MEMORY_ROUNDS}
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: `${(round / ELF_MEMORY_ROUNDS) * 100}%` }} />
        </div>
        <span className="fish-pill">🔢 本轮 {roundLen} 颗</span>
      </div>

      <div
        className={`memory-stage ${shake ? 'shake' : ''}`}
        data-phase={phase}
        data-round={round}
        data-seq={phase === 'showing' || phase === 'input' ? (sequencesRef.current[round]?.join('') ?? '') : ''}
      >
        {ELF_CRYSTALS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`crystal crystal-${c.id} ${lit === c.id ? 'lit' : ''}`}
            onClick={() => clickCrystal(c.id)}
            aria-label={c.name}
            aria-pressed={lit === c.id}
          >
            <span className="crystal-icon">{c.icon}</span>
            <span className="crystal-name">{c.name}</span>
          </button>
        ))}
      </div>

      <div className="memory-msg">{message}</div>

      {phase === 'ready' && (
        <div className="frisbee-actions">
          <button
            className="btn btn-yellow btn-next"
            onClick={() => {
              sfx.open()
              startRound(0)
            }}
          >
            ✨ 开始试炼
          </button>
        </div>
      )}

      {phase === 'done' && result && (
        <div className="result-area">
          <div className="correct-banner">🎉 星光试炼通过！</div>
          <div className="reward-line">
            {result.coins > 0 && (
              <span className="reward-coin">
                <CoinIcon size={24} /> +{result.coins} 金币
              </span>
            )}
            {result.xp > 0 && (
              <span className="reward-xp">
                <StarIcon size={20} /> +{result.xp} 经验
              </span>
            )}
            {result.coins === 0 && result.xp === 0 && (
              <span className="reward-practice">今天的星光奖励已经领过啦，明天再来～</span>
            )}
          </div>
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
      )}

      <p className="tip-line" style={{ textAlign: 'center' }}>
        一共 5 轮，亮起的顺序会越来越长；点错了没关系，再看一遍同一轮就好。
      </p>
    </>
  )
}

export default function ElfMemoryModal() {
  const [gameKey, setGameKey] = useState(0)
  const coins = useSave((s) => s.coins)
  return (
    <Modal
      title="星光记忆"
      icon="✨"
      className="memory-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={memorySceneArt} caption="精灵王国星空下 · 星光记忆" />
      <MemoryGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
