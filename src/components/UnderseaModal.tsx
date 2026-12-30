import { useEffect, useId, useMemo, useState } from 'react'
import Modal from './Modal'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { SEA_STAGES, UNDESEA_UNLOCK_LEVEL, type SeaStage } from '../game/content'
import { evaluatePipes, generatePuzzle, rotateCell, type PipeCell, type PipePuzzle } from '../game/pipes'
import { levelProgress, xpForLevel } from '../game/economy'
import GameSceneBanner from './GameSceneBanner'
import underseaSceneArt from '../assets/undersea/doudou-tuantuan-undersea-scene.jpg'

function PipeGlyph({ cell, flowing }: { cell: PipeCell; flowing: boolean }) {
  const uid = useId().replace(/:/g, '')
  const gid = `${uid}-pipe`
  const shell = flowing ? '#147a98' : '#a86a32'
  const mid = flowing ? '#49cbe6' : '#f0b15a'
  const core = flowing ? '#e9fbff' : '#ffe7b4'
  const highlight = flowing ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.7)'
  return (
    <svg viewBox="0 0 80 80" className="pipe-svg">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={core} />
          <stop offset="42%" stopColor={mid} />
          <stop offset="100%" stopColor={shell} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${cell.rot * 90} 40 40)`}>
        {cell.type === 'straight' ? (
          <>
            <line x1="-6" y1="40" x2="86" y2="40" stroke={`url(#${gid})`} strokeWidth="30" strokeLinecap="round" />
            <line x1="-6" y1="33" x2="86" y2="33" stroke={highlight} strokeWidth="5" strokeLinecap="round" />
            {flowing && (
              <line className="flow-line" x1="-6" y1="40" x2="86" y2="40" stroke="#ffffff" strokeWidth="4" strokeDasharray="10 14" />
            )}
          </>
        ) : (
          <>
            <path d="M-6 40 L40 40 L40 -6" fill="none" stroke={`url(#${gid})`} strokeWidth="30" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M-6 33 L40 33 L40 -10" fill="none" stroke={highlight} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
            {flowing && (
              <path className="flow-line" d="M-6 40 L40 40 L40 -6" fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="10 14" />
            )}
          </>
        )}
      </g>
    </svg>
  )
}

function PipeBoard({ stage, onNext, onBack }: { stage: SeaStage; onNext?: () => void; onBack: () => void }) {
  const clearStage = useSave((s) => s.clearStage)
  const puzzle: PipePuzzle = useMemo(
    () =>
      generatePuzzle({
        cols: stage.cols,
        rows: stage.rows,
        inRow: stage.inRow,
        outRow: stage.outRow,
        seed: stage.seed
      }),
    [stage]
  )
  const [cells, setCells] = useState<PipeCell[]>(() => puzzle.initial)
  const [showHint, setShowHint] = useState(false)
  const [reward, setReward] = useState<{ first: boolean; coins: number; xp: number } | null>(null)

  const evalRes = useMemo(
    () => evaluatePipes(cells, puzzle.cols, puzzle.rows, puzzle.inRow, puzzle.outRow),
    [cells, puzzle]
  )
  const solved = evalRes.solved

  useEffect(() => {
    if (solved && !reward) {
      const r = clearStage(stage.id)
      setReward(r)
      sfx.win()
    }
  }, [solved, reward, clearStage, stage.id])

  const clickCell = (idx: number) => {
    if (solved) return
    sfx.click()
    setCells((prev) => rotateCell(prev, idx))
  }

  return (
    <div className="pipe-wrap">
      <div className="pipe-instruction">点水管转一转，让水流进贝壳</div>
      <div className="pipe-area">
        <div className="pipe-source" style={{ top: `${((puzzle.inRow + 0.5) / puzzle.rows) * 100}%` }}>
          💧
        </div>
        <div
          className="pipe-grid"
          style={{ gridTemplateColumns: `repeat(${puzzle.cols}, 1fr)` }}
        >
          {cells.map((cell, i) => {
            const flowing = evalRes.connected.has(i)
            const inPath = puzzle.path.includes(i)
            return (
              <button
                key={i}
                className={`pipe-cell ${flowing ? 'flowing' : ''} ${showHint && inPath ? 'hint' : ''}`}
                onClick={() => clickCell(i)}
                aria-label="转动水管"
              >
                <PipeGlyph cell={cell} flowing={flowing} />
              </button>
            )
          })}
        </div>
        <div className="pipe-shell" style={{ top: `${((puzzle.outRow + 0.5) / puzzle.rows) * 100}%` }}>
          🐚
        </div>
      </div>

      {solved && (
        <div className="pipe-success">
          {reward
            ? reward.first
              ? `🎉 水流进贝壳啦！通关奖励：金币 +${reward.coins} · 经验 +${reward.xp}`
              : '🎉 水流进贝壳啦！这关已经通过过啦'
            : '🎉 水流进贝壳啦！'}
        </div>
      )}

      <div className="pipe-buttons">
        <button
          className="btn btn-ghost btn-small"
          onClick={() => {
            sfx.click()
            setShowHint((v) => !v)
          }}
          disabled={solved}
        >
          {showHint ? '💡 收起提示' : '💡 提示'}
        </button>
        <button
          className="btn btn-ghost btn-small"
          onClick={() => {
            sfx.click()
            setCells(puzzle.initial)
          }}
        >
          ↩️ 重来
        </button>
        {solved && onNext && (
          <button
            className="btn btn-yellow btn-small"
            onClick={() => {
              sfx.click()
              onNext()
            }}
          >
            下一关 →
          </button>
        )}
        {solved && !onNext && (
          <button
            className="btn btn-green btn-small"
            onClick={() => {
              sfx.click()
              onBack()
            }}
          >
            返回关卡
          </button>
        )}
      </div>
    </div>
  )
}

export default function UnderseaModal() {
  const xp = useSave((s) => s.xp)
  const cleared = useSave((s) => s.clearedStages)
  const prog = levelProgress(xp)
  const unlocked = prog.level >= UNDESEA_UNLOCK_LEVEL
  const [stage, setStage] = useState<SeaStage | null>(null)

  const stageIndex = stage ? SEA_STAGES.findIndex((s) => s.id === stage.id) : -1
  const nextStage = stageIndex >= 0 && stageIndex < SEA_STAGES.length - 1 ? SEA_STAGES[stageIndex + 1] : null

  return (
    <Modal
      title={stage ? `海底世界 · ${stage.index} · ${stage.name}` : '海底世界'}
      icon={stage ? stage.emoji : '🧜‍♀️'}
      className="undersea-modal"
      onBack={
        stage
          ? () => {
              sfx.click()
              setStage(null)
            }
          : undefined
      }
    >
      <GameSceneBanner src={underseaSceneArt} caption="海底珊瑚花园 · 和豆豆团团潜水" />
      {!unlocked && (
        <div className="locked-view">
          <div className="locked-emoji">🔒🌊</div>
          <div className="locked-title">海底世界 · {UNDESEA_UNLOCK_LEVEL} 级解锁</div>
          <div className="locked-sub">
            现在 {prog.level} 级，还差 {Math.max(0, xpForLevel(UNDESEA_UNLOCK_LEVEL) - xp)} 经验，就能去北岸找美人鱼啦！
          </div>
          <div className="bar big">
            <div className="bar-fill green" style={{ width: `${Math.min(100, (xp / xpForLevel(UNDESEA_UNLOCK_LEVEL)) * 100)}%` }} />
          </div>
          <p className="tip-line">答题、喂团团、玩小游戏都能攒经验，每天最多 100 经验哦。</p>
        </div>
      )}

      {unlocked && !stage && (
        <div className="stage-select">
          <p className="shop-tip">点水管转一转，让水流进贝壳。选一个海底小关卡吧！</p>
          <div className="sea-cards">
            {SEA_STAGES.map((st) => {
              const done = cleared.includes(st.id)
              return (
                <button
                  key={st.id}
                  className="sea-card"
                  onClick={() => {
                    sfx.open()
                    setStage(st)
                  }}
                >
                  <div className="sea-emoji">{st.emoji}</div>
                  <div className="sea-name">
                    {st.index} · {st.name}
                  </div>
                  <div className="sea-state">{done ? '✓ 已通关' : '去解谜'}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {unlocked && stage && (
        <PipeBoard
          key={stage.id}
          stage={stage}
          onNext={nextStage ? () => setStage(nextStage) : undefined}
          onBack={() => setStage(null)}
        />
      )}
    </Modal>
  )
}
