import { useState } from 'react'
import Modal from './Modal'
import Girl from './Girl'
import { LockIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { DAILY_XP_CAP, adaptiveDifficulty, levelProgress, xpForLevel } from '../game/economy'
import { DAILY_XP_RULES, MILESTONES, PET_SKILLS } from '../game/content'

const MS_EMOJI: Record<string, string> = { undersea: '🧜‍♀️', elf: '🧝', outside: '⛵' }

export default function GrowthModal() {
  const xp = useSave((s) => s.xp)
  const daily = useSave((s) => s.daily)
  const settings = useSave((s) => s.settings)
  const recent = useSave((s) => s.recentAnswers) ?? []
  const setDifficulty = useSave((s) => s.setDifficulty)
  const resetSave = useSave((s) => s.resetSave)
  const open = useUi((s) => s.open)
  const setRealm = useUi((s) => s.setRealm)
  const showToast = useUi((s) => s.showToast)
  const coins = useSave((s) => s.coins)
  const [showSkills, setShowSkills] = useState(false)

  const prog = levelProgress(xp)

  const goMilestone = (area: string) => {
    if (area === 'undersea') {
      sfx.click()
      open('undersea')
      return
    }
    sfx.open()
    setRealm(area === 'elf' ? 'elf' : 'outside')
  }

  const onReset = () => {
    if (window.confirm('确定要重置存档吗？金币、等级、团团的状态都会回到最初的样子。')) {
      resetSave()
      showToast('存档已重置，重新开始团团岛的旅程吧！')
    }
  }

  return (
    <Modal title="豆豆的成长" icon={<StarIcon size={30} />} className="growth-modal">
      <div className="profile-card">
        <div className="avatar">
          <Girl />
        </div>
        <div className="profile-main">
          <div className="profile-top">
            <b>豆豆</b>
            <span className="level-badge">
              <StarIcon size={15} /> {prog.level} 级
            </span>
            <span className="total-xp">总经验 {xp}</span>
          </div>
          <div className="grow-sub">
            {prog.isMax ? '已经满级啦，太厉害了！' : `再得 ${prog.remain} 经验升到 ${prog.level + 1} 级`}
          </div>
          <div className="bar big">
            <div className="bar-fill green" style={{ width: `${prog.ratio * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="milestones">
        {MILESTONES.map((m) => {
          const reached = prog.level >= m.level
          return (
            <div key={m.level} className={`milestone ${reached ? 'reached' : ''}`}>
              <div className="ms-emoji">{MS_EMOJI[m.area] ?? '🌟'}</div>
              <div className="ms-info">
                <div className="ms-name">
                  {m.level} 级 · {m.name}
                </div>
                <div className="ms-desc">{m.desc}</div>
              </div>
              <div className="ms-right">
                {reached ? (
                  <>
                    <span className="ms-xp done">✓ {m.xp} 经验</span>
                    <button className="btn btn-small btn-green" onClick={() => goMilestone(m.area)}>
                      去看看
                    </button>
                  </>
                ) : (
                  <>
                    <span className="ms-xp">
                      <LockIcon size={15} /> {m.xp} 经验
                    </span>
                    <span className="ms-soon">还差 {Math.max(0, xpForLevel(m.level) - xp)} 经验</span>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="daily-xp">
        <div className="daily-xp-top">
          <span>
            今天的经验 {daily.xpEarned} / {DAILY_XP_CAP}
          </span>
          <span className="daily-rules">{DAILY_XP_RULES}</span>
        </div>
        <div className="bar">
          <div className="bar-fill orange" style={{ width: `${Math.min(100, daily.xpEarned)}%` }} />
        </div>
      </div>

      <div className="settings-row">
        <span>题目难度</span>
        <div className="seg">
          {(['auto', '20', '100'] as const).map((d) => (
            <button
              key={d}
              className={`seg-btn ${settings.difficulty === d ? 'active' : ''}`}
              onClick={() => {
                sfx.click()
                setDifficulty(d)
              }}
            >
              {d === 'auto'
                ? `自动（${adaptiveDifficulty(prog.level, 'auto', recent)} 以内）`
                : `${d} 以内`}
            </button>
          ))}
        </div>
      </div>

      {showSkills && (
        <div className="skills-box">
          {PET_SKILLS.map((sk) => (
            <div key={sk.id} className="skill-row">
              <b>🐾 {sk.name}</b>
              <span>{sk.desc}</span>
            </div>
          ))}
        </div>
      )}

      <div className="growth-footer">
        <button
          className="btn btn-green"
          onClick={() => {
            sfx.click()
            setShowSkills((v) => !v)
          }}
        >
          🐾 {showSkills ? '收起伙伴本领' : '伙伴本领'}
        </button>
        <button
          className="btn btn-blue btn-small"
          onClick={() => {
            sfx.click()
            open('parent')
          }}
        >
          👨‍👩‍👧 家长中心
        </button>
        <div className="growth-footer-right">
          <span className="tip-line">金币 {coins}</span>
          <button className="btn btn-ghost btn-small" onClick={onReset}>
            重置存档
          </button>
        </div>
      </div>
    </Modal>
  )
}
