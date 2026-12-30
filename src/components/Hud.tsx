import Girl from './Girl'
import { CoinIcon, MusicIcon, SpeakerIcon, StarIcon } from './Icons'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { levelProgress } from '../game/economy'
import { readyQuestCount } from '../game/quests'
import { loadProfileBundle, profileSummary, useProfileTick } from '../game/profiles'

export default function Hud() {
  const xp = useSave((s) => s.xp)
  const coins = useSave((s) => s.coins)
  const sound = useSave((s) => s.settings.sound)
  const musicOn = useSave((s) => s.settings.music !== false)
  const daily = useSave((s) => s.daily)
  const toggleSound = useSave((s) => s.toggleSound)
  const toggleMusic = useSave((s) => s.toggleMusic)
  const open = useUi((s) => s.open)
  const prog = levelProgress(xp)
  const readyCount = readyQuestCount(daily)
  const profileTick = useProfileTick((s) => s.n)
  const profileName = profileSummary(loadProfileBundle()).name
  void profileTick

  return (
    <div className="hud">
      <div className="hud-left">
        <div className="player-card">
          <div className="player-avatar">
            <Girl />
          </div>
          <div className="player-info">
            <div className="player-line">
              <button
                className="player-name profile-name-btn"
                onClick={() => {
                  sfx.open()
                  open('profiles')
                }}
                title="换一个小朋友"
              >
                {profileName}
              </button>
              <span className="level-pill">
                <StarIcon size={14} /> {prog.level} 级
              </span>
            </div>
            <div className="bar xp-mini">
              <div className="bar-fill green" style={{ width: `${prog.ratio * 100}%` }} />
            </div>
          </div>
        </div>
      </div>
      <div className="hud-right">
        <div className="pill coin-pill hud-coin" title="金币">
          <CoinIcon size={22} /> <b>{coins}</b>
        </div>
        <button
          className="hud-btn"
          onClick={() => {
            sfx.open()
            open('quests')
          }}
          title="今日任务"
        >
          📋 任务
          {readyCount > 0 && <span className="hud-badge">{readyCount}</span>}
        </button>
        <button
          className="hud-btn"
          onClick={() => {
            sfx.open()
            open('growth')
          }}
        >
          <StarIcon size={20} /> 成长
        </button>
        <button
          className={`hud-btn icon-only ${sound ? '' : 'is-dim'}`}
          onClick={() => {
            toggleMusic()
            sfx.click()
          }}
          aria-label={musicOn ? '关闭背景音乐' : '打开背景音乐'}
          aria-pressed={musicOn}
          title={
            sound
              ? musicOn
                ? '关闭背景音乐'
                : '打开背景音乐'
              : '声音关掉时音乐也不会响。打开声音后，再用这个按钮控制音乐'
          }
        >
          <MusicIcon on={musicOn && sound} />
        </button>
        <button
          className="hud-btn icon-only"
          onClick={() => {
            toggleSound()
            sfx.click()
          }}
          aria-label="声音开关"
          title={sound ? '关闭声音' : '打开声音'}
        >
          <SpeakerIcon on={sound} />
        </button>
      </div>
    </div>
  )
}
