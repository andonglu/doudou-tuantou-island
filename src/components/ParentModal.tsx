import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import Modal from './Modal'
import { CoinIcon } from './Icons'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { useNow } from '../hooks/useNow'
import { DAILY_XP_CAP, dailyKey } from '../game/economy'
import {
  ACTIVITY_ICONS,
  ACTIVITY_IDS,
  ACTIVITY_LABELS,
  SKILL_LABELS,
  summarizeWeek
} from '../game/stats'
import { serializeBackup } from '../game/backup'
import { FOODS } from '../game/nutrition/foods'
import { NUTRIENT_MAP } from '../game/nutrition/nutrients'
import { BODY_PARTS } from '../game/nutrition/bodySystems'
import { MEAL_TASKS } from '../game/nutrition/recipes'
import type { SaveState } from '../game/types'

const GATE_CHOICES = [32, 42, 44]
const GATE_ANSWER = 42
const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六']

function ParentGate({ onPass }: { onPass: () => void }) {
  const [wrong, setWrong] = useState<number[]>([])
  const [shake, setShake] = useState(false)
  const pick = (n: number) => {
    if (wrong.includes(n)) return
    if (n === GATE_ANSWER) {
      sfx.correct()
      onPass()
    } else {
      sfx.wrong()
      setWrong([...wrong, n])
      setShake(true)
      window.setTimeout(() => setShake(false), 420)
    }
  }
  return (
    <div className="parent-gate">
      <div className="gate-emoji">🔒</div>
      <div className="gate-title">家长验证</div>
      <div className="gate-sub">请算出下面这道题，进入家长中心</div>
      <div className="gate-question">14 × 3 = ?</div>
      <div className={`choices gate-choices ${shake ? 'shake' : ''}`}>
        {GATE_CHOICES.map((c) => (
          <button
            key={c}
            className={`choice-btn ${wrong.includes(c) ? 'wrong' : ''}`}
            onClick={() => pick(c)}
            disabled={wrong.includes(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="tip-line">家长中心可以查看近 7 天学习报告、调整每日题量和休息提醒、备份存档。</p>
    </div>
  )
}

export default function ParentModal() {
  const [unlocked, setUnlocked] = useState(false)
  const daily = useSave((s) => s.daily)
  const settings = useSave((s) => s.settings)
  const stats = useSave((s) => s.stats)
  const coins = useSave((s) => s.coins)
  const setDailyQuestionLimit = useSave((s) => s.setDailyQuestionLimit)
  const setPlayLimit = useSave((s) => s.setPlayLimit)
  const importSave = useSave((s) => s.importSave)
  const showToast = useUi((s) => s.showToast)
  const fileRef = useRef<HTMLInputElement>(null)
  const now = useNow(true, 30000)

  const summary = summarizeWeek(stats, now, 7)
  const todayKey = dailyKey(now)
  const todayStats = stats.days[todayKey]
  const todayAttempts = todayStats?.attempts ?? 0
  const todayAccuracy =
    todayAttempts > 0 ? Math.round(((todayStats?.correct ?? 0) / todayAttempts) * 100) : null
  const maxDayAttempts = Math.max(1, ...summary.days.map((d) => d.attempts))
  const accuracyPct = summary.accuracy === null ? '—' : `${Math.round(summary.accuracy * 100)}%`
  const todayMinutes = Math.floor(daily.playSeconds / 60)

  const onExport = () => {
    const st = useSave.getState()
    const saveData: SaveState = {
      version: st.version,
      coins: st.coins,
      xp: st.xp,
      daily: st.daily,
      pet: st.pet,
      cooking: st.cooking,
      clearedStages: st.clearedStages,
      recentAnswers: st.recentAnswers ?? [],
      settings: st.settings,
      stats: st.stats,
      place: st.place ?? 'main',
      garden: st.garden,
      learn: st.learn,
      pantry: st.pantry ?? {},
      petMeals: st.petMeals ?? {},
      nutrition: st.nutrition
    }
    const raw = serializeBackup(saveData, Date.now())
    const blob = new Blob([raw], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `doudou-tuantou-backup-${dailyKey(Date.now())}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    sfx.coin()
    showToast('存档已导出到下载文件夹')
  }

  const onImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    const text = await f.text()
    const r = importSave(text)
    if (r.ok) {
      sfx.win()
      showToast(r.msg)
    } else {
      sfx.wrong()
      showToast(r.msg)
    }
    e.target.value = ''
  }

  return (
    <Modal
      title="家长中心"
      icon="👨‍👩‍👧"
      className="parent-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      {!unlocked ? (
        <ParentGate onPass={() => setUnlocked(true)} />
      ) : (
        <>
          <div className="parent-cards">
            <div className="pcard">
              <div className="pcard-label">今日答题</div>
              <div className="pcard-value">
                {todayAttempts} <small>道</small>
              </div>
            </div>
            <div className="pcard">
              <div className="pcard-label">今日正确率</div>
              <div className="pcard-value">{todayAccuracy === null ? '—' : `${todayAccuracy}%`}</div>
            </div>
            <div className="pcard">
              <div className="pcard-label">今日已玩</div>
              <div className="pcard-value">
                {todayMinutes} <small>分钟</small>
              </div>
            </div>
            <div className="pcard">
              <div className="pcard-label">近 7 天答题</div>
              <div className="pcard-value">
                {summary.attempts} <small>道</small>
              </div>
            </div>
          </div>

          <div className="parent-section">
            <div className="ps-head">
              <b>近 7 天学习</b>
              <span>
                近 7 天正确率 {accuracyPct} · 今天经验 {daily.xpEarned}/{DAILY_XP_CAP}
              </span>
            </div>
            <div className="week-chart">
              {summary.days.map((d, i) => {
                const total = d.attempts
                const lastTry = Math.max(0, total - d.correct)
                const heightPct = total > 0 ? Math.max(6, (total / maxDayAttempts) * 100) : 0
                const dateStr = summary.dates[i]
                const wd = WEEK_LABELS[new Date(dateStr.replace(/-/g, '/')).getDay()]
                return (
                  <div key={dateStr} className={`week-col ${dateStr === todayKey ? 'today' : ''}`}>
                    <div className="week-count">{total > 0 ? total : ''}</div>
                    <div className="week-bar">
                      {total > 0 && (
                        <div className="week-stack" style={{ height: `${heightPct}%` }}>
                          <div
                            className="week-wrong"
                            style={{ height: `${(lastTry / total) * 100}%` }}
                          />
                          <div
                            className="week-correct"
                            style={{ height: `${(d.correct / total) * 100}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="week-label">{wd}</div>
                  </div>
                )
              })}
            </div>
            <div className="week-legend">
              <span>
                <i className="lg-correct" /> 首次答对
              </span>
              <span>
                <i className="lg-wrong" /> 答错或订正
              </span>
            </div>
          </div>

          <div className="parent-section">
            <div className="ps-head">
              <b>常错题型（近 7 天）</b>
              <span>正确率越低排越前</span>
            </div>
            {summary.skills.length === 0 ? (
              <p className="tip-line">还没有答题记录，去金币宝箱或小游戏里试试吧～</p>
            ) : (
              <div className="skill-list">
                {summary.skills.map((sk) => (
                  <div key={sk.skill} className="skill-row">
                    <span className="skill-name">{SKILL_LABELS[sk.skill]}</span>
                    <div className="bar">
                      <div
                        className={`bar-fill ${sk.accuracy >= 0.8 ? 'green' : sk.accuracy >= 0.5 ? 'orange' : 'pink'}`}
                        style={{ width: `${Math.round(sk.accuracy * 100)}%` }}
                      />
                    </div>
                    <span className="skill-num">
                      {Math.round(sk.accuracy * 100)}%（{sk.attempts} 题）
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="parent-section">
            <div className="ps-head">
              <b>各玩法次数（近 7 天）</b>
              <span>今天玩了 {todayMinutes} 分钟</span>
            </div>
            <div className="play-grid">
              {ACTIVITY_IDS.map((id) => {
                const count = summary.plays[id] ?? 0
                return (
                  <div key={id} className={`play-chip ${count > 0 ? '' : 'zero'}`}>
                    <span>{ACTIVITY_ICONS[id]}</span>
                    <span className="play-name">{ACTIVITY_LABELS[id]}</span>
                    <b>{count}</b>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="parent-section">
            <div className="ps-head">
              <b>营养与食物学习进度</b>
              <span>点主岛「营养王国」可进入学习</span>
            </div>
            <NutritionParentSummary />
          </div>

          <div className="parent-section">
            <div className="ps-head">
              <b>学习设置</b>
              <span>修改后立即生效</span>
            </div>
            <div className="parent-setting-row">
              <span>每日答题奖励题量</span>
              <div className="seg">
                {[5, 10, 15, 20].map((n) => (
                  <button
                    key={n}
                    className={`seg-btn ${settings.dailyQuestionLimit === n ? 'active' : ''}`}
                    onClick={() => {
                      sfx.click()
                      setDailyQuestionLimit(n)
                    }}
                  >
                    {n} 题
                  </button>
                ))}
              </div>
            </div>
            <div className="parent-setting-row">
              <span>每日游玩时长提醒</span>
              <div className="seg">
                {[0, 15, 30, 45, 60].map((m) => (
                  <button
                    key={m}
                    className={`seg-btn ${settings.playLimitMinutes === m ? 'active' : ''}`}
                    onClick={() => {
                      sfx.click()
                      setPlayLimit(m)
                    }}
                  >
                    {m === 0 ? '不限' : `${m} 分钟`}
                  </button>
                ))}
              </div>
            </div>
            <p className="tip-line">
              到了提醒时间会弹出“休息一会儿”的提示，确认后当天不再重复弹出；题目难度在「成长」面板里切换。
            </p>
          </div>

          <div className="parent-section">
            <div className="ps-head">
              <b>存档备份</b>
              <span>数据只保存在本机浏览器，不会上传</span>
            </div>
            <div className="backup-row">
              <button className="btn btn-green btn-small" onClick={onExport}>
                ⬇️ 导出存档
              </button>
              <label className="btn btn-yellow btn-small backup-pick">
                ⬆️ 导入存档
                <input
                  ref={fileRef}
                  className="backup-file"
                  type="file"
                  accept="application/json,.json"
                  onChange={onImportFile}
                  aria-label="选择存档文件"
                />
              </label>
            </div>
            <p className="tip-line">
              换设备或清理浏览器前，记得先导出备份；导入会覆盖当前这位小朋友的进度。左上角名字可以换成另一个小朋友，每个人的存档分开保存。
              用浏览器把这个页面「安装应用」到桌面后，没网也能打开。
            </p>
          </div>
        </>
      )}
    </Modal>
  )
}


function NutritionParentSummary() {
  const nutrition = useSave((s) => s.nutrition)
  const acc = nutrition.quizAnswered > 0 ? Math.round((nutrition.quizCorrect / nutrition.quizAnswered) * 100) : null
  return (
    <div className="parent-nutrition-summary">
      <div className="nut-parent-chips">
        <span className="nut-parent-chip">认识食物 <b>{nutrition.discoveredFoods.length}/{FOODS.length}</b></span>
        <span className="nut-parent-chip">营养精灵 <b>{nutrition.learnedNutrients.length}/9</b></span>
        <span className="nut-parent-chip">身体任务 <b>{nutrition.completedBodyParts.length}/{BODY_PARTS.length}</b></span>
        <span className="nut-parent-chip">餐盘挑战 <b>{nutrition.mealTasksCompleted.length}/{MEAL_TASKS.length}</b></span>
        <span className="nut-parent-chip">
          营养问答 <b>{acc === null ? '未答题' : `${acc}%（共 ${nutrition.quizAnswered} 题）`}</b>
        </span>
      </div>
      {nutrition.wrongNutrients.length > 0 && (
        <p className="tip-line">
          最近容易答错的营养：{nutrition.wrongNutrients.map((id) => NUTRIENT_MAP[id]?.name ?? id).join('、')}。可以陪孩子去「营养实验室」看看对应小精灵。
        </p>
      )}
      <p className="tip-line">营养知识参考《中国食物成分表》与《中国居民膳食指南（2022）》整理，缺乏表述仅作科普，不替代医疗建议。</p>
    </div>
  )
}
