import { useMemo, useState } from 'react'
import Modal from './Modal'
import { CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import {
  MATCH_COLS,
  MATCH_GOAL,
  MATCH_TILES,
  ensurePlayableBoard,
  hasValidMove,
  trySwap,
  type Board
} from '../game/match3'
import { mulberry32 } from '../art/clay'
import GameSceneBanner from './GameSceneBanner'
import matchSceneArt from '../assets/match/doudou-tuantuan-match-scene.jpg'

export default function MatchModal() {
  const finishMatch = useSave((s) => s.finishMatch)
  const seedRef = useMemo(() => ({ n: Date.now() % 100000 }), [])
  const makeRng = () => {
    seedRef.n += 1
    return mulberry32(seedRef.n)
  }
  const [board, setBoard] = useState<Board>(() => ensurePlayableBoard(makeRng()))
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [reshuffled, setReshuffled] = useState(false)
  const [rewarded, setRewarded] = useState<{ coins: number; xp: number } | null>(null)

  const applyBoard = (next: Board) => {
    if (hasValidMove(next)) {
      setBoard(next)
      setReshuffled(false)
      return
    }
    // 消完后无解：自动洗牌，分数保留，避免孩子卡住
    setBoard(ensurePlayableBoard(makeRng()))
    setReshuffled(true)
    window.setTimeout(() => setReshuffled(false), 1800)
  }

  const onPick = (cell: number) => {
    if (picked === null) {
      setPicked(cell)
      sfx.click()
      return
    }
    if (picked === cell) {
      setPicked(null)
      return
    }
    const result = trySwap(board, picked, cell, makeRng())
    setPicked(null)
    if (!result) {
      sfx.wrong()
      return
    }
    sfx.correct()
    applyBoard(result.board)
    const next = score + result.cleared * 10
    setScore(next)
    if (next >= MATCH_GOAL && !rewarded) {
      const gain = finishMatch(next)
      setRewarded({ coins: gain.coins, xp: gain.xp })
      if (gain.coins > 0) sfx.coin()
    }
  }

  const restart = () => {
    sfx.click()
    setBoard(ensurePlayableBoard(makeRng()))
    setPicked(null)
    setScore(0)
    setReshuffled(false)
    setRewarded(null)
  }

  return (
    <Modal title="消消乐" icon="🍎">
      <GameSceneBanner src={matchSceneArt} caption="果园小摊 · 水果消消乐" />
      <p className="topic-prompt">
        点两颗挨在一起的水果，三个一样就会消掉。凑到 {MATCH_GOAL} 分就好。
      </p>
      <div className="match-score">现在 {score} 分</div>
      {reshuffled && <p className="tip-line match-reshuffle">没有能消的啦，已经帮你重新摆好水果～</p>}
      <div className="match-grid">
        {board.map((kind, cell) => (
          <button
            key={cell}
            className={'match-tile' + (picked === cell ? ' picked' : '')}
            style={{ gridColumn: (cell % MATCH_COLS) + 1 }}
            onClick={() => onPick(cell)}
            aria-label={MATCH_TILES[kind] ?? '格子'}
          >
            {MATCH_TILES[kind] ?? ''}
          </button>
        ))}
      </div>
      {rewarded && (
        <div className="result-area">
          <div className="correct-banner">消完啦，真棒！</div>
          {(rewarded.coins > 0 || rewarded.xp > 0) && (
            <div className="reward-line">
              {rewarded.coins > 0 && (
                <span className="reward-coin">
                  <CoinIcon size={22} /> +{rewarded.coins}
                </span>
              )}
              {rewarded.xp > 0 && (
                <span className="reward-xp">
                  <StarIcon size={22} /> +{rewarded.xp}
                </span>
              )}
            </div>
          )}
          {rewarded.coins === 0 && rewarded.xp === 0 && (
            <p className="tip-line">今天的奖励已经领过，还可以继续玩。</p>
          )}
          <button className="btn btn-green btn-next" onClick={restart}>
            再玩一局
          </button>
        </div>
      )}
    </Modal>
  )
}
