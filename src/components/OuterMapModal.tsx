import { useEffect, useMemo, useRef, useState } from 'react'
import Modal from './Modal'
import { CoinIcon } from './Icons'
import { useSave } from '../game/store'
import { sfx } from '../game/sfx'
import { DIR_DELTA, OUTER_MAPS, shortestSeaSteps, type DirCmd, type GridPos, type SeaMap } from '../game/realms'
import GameSceneBanner from './GameSceneBanner'
import outerSceneArt from '../assets/outer/doudou-tuantuan-outer-scene.jpg'

const CMD_ARROW: Record<DirCmd, string> = { U: '⬆️', D: '⬇️', L: '⬅️', R: '➡️' }

interface MapResult {
  first: boolean
  coins: number
  xp: number
}

function MapBoard({ map, onBack }: { map: SeaMap; onBack: () => void }) {
  const clearStage = useSave((s) => s.clearStage)
  const [cmds, setCmds] = useState<DirCmd[]>([])
  const [boat, setBoat] = useState<GridPos>(map.start)
  const [running, setRunning] = useState(false)
  const [bump, setBump] = useState<GridPos | null>(null)
  const [message, setMessage] = useState('用下面的方向按钮给小船写指令，然后点“出发！”')
  const [result, setResult] = useState<MapResult | null>(null)
  const [solved, setSolved] = useState(false)
  const timersRef = useRef<number[]>([])

  const minSteps = useMemo(() => shortestSeaSteps(map), [map])
  const rocks = useMemo(() => new Set(map.rocks.map((r) => r.x + ',' + r.y)), [map])
  const goalKey = map.goal.x + ',' + map.goal.y

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const t of timers) window.clearTimeout(t)
    }
  }, [])

  const addCmd = (cmd: DirCmd) => {
    if (running || solved) return
    if (cmds.length >= map.maxSteps) {
      setMessage(`指令最多只能写 ${map.maxSteps} 步哦，可以先撤销几步再改～`)
      sfx.wrong()
      return
    }
    sfx.click()
    setCmds([...cmds, cmd])
    setMessage('指令写好啦，还可以继续添加，或者点“出发！”')
  }

  const undo = () => {
    if (running || solved || cmds.length === 0) return
    sfx.click()
    setCmds(cmds.slice(0, -1))
    setMessage('撤销了最后一步指令')
  }

  const clear = () => {
    if (running || solved) return
    sfx.click()
    setCmds([])
    setBoat(map.start)
    setBump(null)
    setResult(null)
    setMessage('指令清空啦，重新想一想吧～')
  }

  const run = () => {
    if (running || solved) return
    if (cmds.length === 0) {
      setMessage('先写几步方向指令，再点“出发！”吧～')
      sfx.wrong()
      return
    }
    sfx.open()
    setRunning(true)
    setResult(null)
    setBump(null)
    setMessage('小船出发啦！')
    let pos = { ...map.start }
    let failed = false
    setBoat(pos)
    const stepMs = 360
    const resetAfterBump = () => {
      const t2 = window.setTimeout(() => {
        setBoat(map.start)
        setBump(null)
        setRunning(false)
      }, 700)
      timersRef.current.push(t2)
    }
    cmds.forEach((cmd, i) => {
      const t = window.setTimeout(() => {
        if (failed) return
        const d = DIR_DELTA[cmd]
        const next = { x: pos.x + d.x, y: pos.y + d.y }
        pos = next
        const out = next.x < 0 || next.x >= map.cols || next.y < 0 || next.y >= map.rows
        if (out) {
          failed = true
          setBump(next)
          sfx.wrong()
          setMessage('小船开出海图啦！检查一下指令，再来一次吧～')
          resetAfterBump()
          return
        }
        setBoat({ ...next })
        if (rocks.has(next.x + ',' + next.y)) {
          failed = true
          setBump(next)
          sfx.wrong()
          setMessage('砰！小船撞到礁石啦，检查一下指令再试试～')
          resetAfterBump()
          return
        }
        if (next.x === map.goal.x && next.y === map.goal.y) {
          failed = true
          setRunning(false)
          setSolved(true)
          const r = clearStage(map.id)
          setResult(r)
          sfx.win()
          setMessage('🎉 小船顺利到达宝藏岛！')
          return
        }
        if (i === cmds.length - 1) {
          setRunning(false)
          setMessage('还没到宝藏岛哦，再加几步指令，或者看看哪里可以改～')
        }
      }, 280 + i * stepMs)
      timersRef.current.push(t)
    })
  }

  const actionsRef = useRef({ add: addCmd, undo, run })
  actionsRef.current = { add: addCmd, undo, run }

  useEffect(() => {
    const arrowMap: Record<string, DirCmd> = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' }
    const onKey = (e: KeyboardEvent) => {
      if (arrowMap[e.key]) {
        e.preventDefault()
        actionsRef.current.add(arrowMap[e.key])
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        actionsRef.current.undo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="map-wrap">
      <div className="fish-top">
        <span className="fish-pill">
          🗺️ 海图 {map.cols}×{map.rows}
        </span>
        <span className="fish-pill">
          🚩 指令 {cmds.length} / {map.maxSteps}
        </span>
        <span className="fish-pill">🎯 最少 {minSteps} 步</span>
      </div>

      <div className="map-scene">
        <div className="map-grid" style={{ gridTemplateColumns: `repeat(${map.cols}, 1fr)` }}>
          {Array.from({ length: map.cols * map.rows }).map((_, i) => {
            const x = i % map.cols
            const y = Math.floor(i / map.cols)
            const k = x + ',' + y
            const isRock = rocks.has(k)
            const isGoal = k === goalKey
            const hasBoat = boat.x === x && boat.y === y
            const isBump = !!bump && bump.x === x && bump.y === y
            return (
              <div
                key={i}
                className={`map-cell ${isRock ? 'rock' : ''} ${isGoal ? 'goal' : ''} ${hasBoat ? 'boat' : ''} ${isBump ? 'bump' : ''}`}
              >
                {isRock && <span className="cell-rock">🪨</span>}
                {isGoal && !hasBoat && <span className="cell-goal">💎</span>}
                {hasBoat && <span className="cell-boat">⛵</span>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="cmd-list">
        {cmds.length === 0 ? (
          <span className="cmd-empty">指令区：还没有指令</span>
        ) : (
          cmds.map((c, i) => (
            <span key={i} className="cmd-chip">
              {CMD_ARROW[c]}
            </span>
          ))
        )}
      </div>

      <div className="map-pad">
        <button className="btn btn-ghost btn-small" onClick={undo} disabled={running || solved || cmds.length === 0}>
          ↩️ 撤销
        </button>
        <div className="dir-pad">
          <button type="button" className="dir-btn up" onClick={() => addCmd('U')} disabled={running || solved} aria-label="向上">
            ⬆️
          </button>
          <button type="button" className="dir-btn left" onClick={() => addCmd('L')} disabled={running || solved} aria-label="向左">
            ⬅️
          </button>
          <button type="button" className="dir-btn down" onClick={() => addCmd('D')} disabled={running || solved} aria-label="向下">
            ⬇️
          </button>
          <button type="button" className="dir-btn right" onClick={() => addCmd('R')} disabled={running || solved} aria-label="向右">
            ➡️
          </button>
        </div>
        <div className="map-actions">
          <button className="btn btn-ghost btn-small" onClick={clear} disabled={running || solved}>
            🧹 清空
          </button>
          <button className="btn btn-yellow" onClick={run} disabled={running || solved}>
            ⛵ 出发！
          </button>
        </div>
      </div>

      <div className="map-msg">{message}</div>

      {solved && result && (
        <div className="result-area map-result">
          <div className="correct-banner">🎉 到达宝藏岛！</div>
          <div className="reward-line">
            {result.first ? (
              <>
                <span className="reward-coin">
                  <CoinIcon size={24} /> +{result.coins} 金币
                </span>
                {result.xp > 0 && <span className="reward-xp">⭐ +{result.xp} 经验</span>}
              </>
            ) : (
              <span className="reward-practice">这关已经通过过啦，去挑战别的海图吧～</span>
            )}
          </div>
          <div className="result-btns">
            <button
              className="btn btn-green"
              onClick={() => {
                sfx.click()
                onBack()
              }}
            >
              返回海图
            </button>
          </div>
        </div>
      )}

      {!solved && (
        <p className="tip-line" style={{ textAlign: 'center' }}>
          用方向按钮或键盘方向键写指令（Backspace 撤销最后一步），躲开礁石，把 ⛵ 开到 💎 上！
        </p>
      )}
    </div>
  )
}

export default function OuterMapModal() {
  const cleared = useSave((s) => s.clearedStages)
  const coins = useSave((s) => s.coins)
  const [map, setMap] = useState<SeaMap | null>(null)

  return (
    <Modal
      title={map ? `航海指令 · ${map.index} · ${map.name}` : '航海指令'}
      icon={map ? '🧭' : '⛵'}
      className="map-modal"
      onBack={
        map
          ? () => {
              sfx.click()
              setMap(null)
            }
          : undefined
      }
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <GameSceneBanner src={outerSceneArt} caption="大帆船甲板 · 航海指令" />
      {!map ? (
        <div className="stage-select">
          <p className="shop-tip">按顺序给小船安排好方向指令，躲开礁石，把船开到闪闪发光的宝藏岛！</p>
          <div className="sea-cards">
            {OUTER_MAPS.map((m) => {
              const done = cleared.includes(m.id)
              return (
                <button
                  key={m.id}
                  className="sea-card"
                  onClick={() => {
                    sfx.open()
                    setMap(m)
                  }}
                >
                  <div className="sea-emoji">{done ? '🏝️' : '🗺️'}</div>
                  <div className="sea-name">
                    {m.index} · {m.name}
                  </div>
                  <div className="sea-state">{done ? '✓ 已通关' : `最多 ${m.maxSteps} 步`}</div>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <MapBoard key={map.id} map={map} onBack={() => setMap(null)} />
      )}
    </Modal>
  )
}
