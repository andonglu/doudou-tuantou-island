import { useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import GameSceneBanner from './GameSceneBanner'
import flipSceneArt from '../assets/flip/doudou-tuantuan-flip-scene.jpg'
import {
  FLIP_MISMATCH_MS,
  FLIP_PAIR_COUNT,
  faceOf,
  flipCard,
  isComplete,
  isFaceUp,
  newFlipGame,
  resolveMismatch,
  type FlipState
} from '../game/flipMatch'

function FlipGame({ onRestart }: { onRestart: () => void }) {
  const finishFlipMatch = useSave((s) => s.finishFlipMatch)
  const [game, setGame] = useState<FlipState>(() => newFlipGame())
  const gameRef = useRef(game)
  const [message, setMessage] = useState('牌都背面朝上。点开两张，找找一样的图案！')
  const [result, setResult] = useState<{ coins: number; xp: number } | null>(null)
  const timerRef = useRef<number | null>(null)
  const againRef = useRef<HTMLButtonElement | null>(null)
  const finishedRef = useRef(false)

  const update = (next: FlipState) => {
    gameRef.current = next
    setGame(next)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const onCard = (index: number) => {
    const cur = gameRef.current
    const { state, outcome } = flipCard(cur, index)
    if (outcome === 'ignored') return
    update(state)
    if (outcome === 'opened') {
      sfx.click()
      setMessage('再翻一张，看看是不是一样的')
      return
    }
    if (outcome === 'match') {
      const name = faceOf(state.cards[index]).name
      if (isComplete(state)) {
        if (!finishedRef.current) {
          finishedRef.current = true
          const res = finishFlipMatch()
          setResult(res)
        }
        setMessage('全部配对完成！你真棒～')
        sfx.win()
      } else {
        sfx.correct()
        setMessage('配对成功！两张都是' + name + '，留下来啦')
      }
      return
    }
    // mismatch：先让孩子看清，再翻回去
    sfx.wrong()
    setMessage('不一样哦，记住它们在哪里，等一下会翻回去')
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      update(resolveMismatch(gameRef.current))
      setMessage('再试一次，点开两张找一样的')
    }, FLIP_MISMATCH_MS)
  }

  const done = isComplete(game)

  useEffect(() => {
    if (!done || !result) return
    const t = window.setTimeout(() => {
      againRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }, 80)
    return () => window.clearTimeout(t)
  }, [done, result])

  const pairs = game.matched.length / 2
  return (
    <>
      <div className="fish-top">
        <span className="fish-pill" data-flip-pairs={pairs}>
          🃏 配对 {pairs} / {FLIP_PAIR_COUNT}
        </span>
        <div className="bar">
          <div className="bar-fill green" style={{ width: (pairs / FLIP_PAIR_COUNT) * 100 + '%' }} />
        </div>
        <span className="fish-pill">👆 翻了 {game.tries} 次</span>
      </div>

      <div className="flip-board" data-locked={game.locked ? '1' : '0'} data-done={done ? '1' : '0'}>
        {game.cards.map((card, i) => {
          const up = isFaceUp(game, i)
          const matched = game.matched.includes(i)
          const face = faceOf(card)
          return (
            <button
              key={card.uid}
              type="button"
              className={'flip-card' + (up ? ' up' : '') + (matched ? ' matched' : '')}
              data-face={card.face}
              data-state={matched ? 'matched' : up ? 'up' : 'down'}
              data-index={i}
              onClick={() => onCard(i)}
              aria-label={up ? face.name : '第 ' + (i + 1) + ' 张牌，背面'}
              aria-pressed={up}
            >
              <span className="flip-inner">
                <span className="flip-side flip-back" aria-hidden="true">
                  ★
                </span>
                <span className="flip-side flip-front" aria-hidden="true">
                  <span className="flip-icon">{face.icon}</span>
                  <span className="flip-name">{face.name}</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="memory-msg flip-msg" aria-live="polite">
        {message}
      </div>

      {done && result && (
        <div className="result-area flip-result">
          <div className="correct-banner">🎉 配对完成！</div>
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
              <span className="reward-practice">今天的翻牌奖励已经领过啦，明天再来～</span>
            )}
          </div>
          <button
            ref={againRef}
            className="btn btn-yellow flip-again"
            onClick={() => {
              sfx.click()
              onRestart()
            }}
          >
            再玩一次
          </button>
        </div>
      )}

      {!done && (
        <p className="tip-line" style={{ textAlign: 'center' }}>
          一共 {FLIP_PAIR_COUNT} 对。一样的两张会留在正面，不一样的会翻回背面。
        </p>
      )}
    </>
  )
}

export default function FlipMatchModal() {
  const [gameKey, setGameKey] = useState(0)
  const coins = useSave((s) => s.coins)
  return (
    <Modal
      title="翻牌配对"
      icon="🃏"
      className="flip-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={flipSceneArt} caption="精灵王国星空下 · 翻牌配对" focus="lower" />
      <FlipGame key={gameKey} onRestart={() => setGameKey((k) => k + 1)} />
    </Modal>
  )
}
