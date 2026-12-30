import Modal from './Modal'
import { CheckIcon, CoinIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import {
  claimedQuestCount,
  DAILY_QUESTS,
  questClaimed,
  questProgress,
  questReady,
  type QuestId
} from '../game/quests'

export default function QuestModal() {
  const daily = useSave((s) => s.daily)
  const coins = useSave((s) => s.coins)
  const claimQuest = useSave((s) => s.claimQuest)
  const showToast = useUi((s) => s.showToast)

  const readyCount = DAILY_QUESTS.filter((q) => questReady(q.id, daily)).length
  const claimed = claimedQuestCount(daily)

  const claim = (id: QuestId) => {
    const r = claimQuest(id)
    if (r.ok) {
      sfx.coin()
      showToast(r.msg)
    } else {
      sfx.wrong()
      showToast(r.msg)
    }
  }

  const claimAll = () => {
    let totalCoins = 0
    let totalXp = 0
    let count = 0
    for (const q of DAILY_QUESTS) {
      if (questReady(q.id, useSave.getState().daily)) {
        const r = useSave.getState().claimQuest(q.id)
        if (r.ok) {
          count += 1
          totalCoins += r.coins
          totalXp += r.xp
        }
      }
    }
    if (count > 0) {
      sfx.win()
      showToast(`领取了 ${count} 个任务奖励：金币 +${totalCoins}${totalXp > 0 ? `、经验 +${totalXp}` : ''}`)
    }
  }

  return (
    <Modal
      title="今日任务"
      icon="📋"
      className="quest-modal"
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <p className="shop-tip">每天完成 4 个小任务就能领取金币和经验，每天 0 点刷新；完成后记得来点「领取」哦！</p>

      <div className="quest-list">
        {DAILY_QUESTS.map((q) => {
          const progress = Math.min(q.target, questProgress(q.id, daily))
          const isClaimed = questClaimed(q.id, daily)
          const isReady = questReady(q.id, daily)
          return (
            <div key={q.id} className={`quest-card ${isClaimed ? 'claimed' : ''} ${isReady ? 'ready' : ''}`}>
              <div className="quest-icon">{q.icon}</div>
              <div className="quest-main">
                <div className="quest-title-row">
                  <span className="quest-title">{q.title}</span>
                  <span className="quest-reward">
                    <CoinIcon size={16} /> +{q.coins} <StarIcon size={15} /> +{q.xp}
                  </span>
                </div>
                <div className="quest-desc">{q.desc}</div>
                <div className="quest-progress">
                  <div className="bar">
                    <div className="bar-fill green" style={{ width: `${(progress / q.target) * 100}%` }} />
                  </div>
                  <span className="quest-count">
                    {progress} / {q.target}
                  </span>
                </div>
              </div>
              <div className="quest-action">
                {isClaimed ? (
                  <span className="quest-done">
                    <CheckIcon size={16} /> 已领取
                  </span>
                ) : isReady ? (
                  <button className="btn btn-small btn-yellow" onClick={() => claim(q.id)}>
                    领取
                  </button>
                ) : (
                  <span className="quest-todo">进行中</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="quest-footer">
        <span className="tip-line">
          今日已领取 {claimed} / {DAILY_QUESTS.length}
        </span>
        <button className="btn btn-green" disabled={readyCount === 0} onClick={claimAll}>
          🎁 全部领取{readyCount > 0 ? `（${readyCount}）` : ''}
        </button>
      </div>
    </Modal>
  )
}
