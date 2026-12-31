import { useEffect, useRef } from 'react'
import Hud from './components/Hud'
import TownScene from './components/TownScene'
import CoinChestModal from './components/CoinChestModal'
import PetHomeModal from './components/PetHomeModal'
import ShopModal from './components/ShopModal'
import CookingModal from './components/CookingModal'
import GrowthModal from './components/GrowthModal'
import WhackModal from './components/WhackModal'
import UnderseaModal from './components/UnderseaModal'
import FishingModal from './components/FishingModal'
import FrisbeeModal from './components/FrisbeeModal'
import LibraryModal from './components/LibraryModal'
import ElfRealm from './components/ElfRealm'
import OuterRealm from './components/OuterRealm'
import ElfMemoryModal from './components/ElfMemoryModal'
import PatternModal from './components/PatternModal'
import OuterMapModal from './components/OuterMapModal'
import MissingNumberModal from './components/MissingNumberModal'
import QuestModal from './components/QuestModal'
import ParentModal from './components/ParentModal'
import RestOverlay from './components/RestOverlay'
import TopicModal from './components/TopicModal'
import DivisionModal from './components/DivisionModal'
import StoryModal from './components/StoryModal'
import ProfileModal from './components/ProfileModal'
import GardenModal from './components/GardenModal'
import MatchModal from './components/MatchModal'
import LearnModal from './components/LearnModal'
import BoatModal from './components/BoatModal'
import FlipMatchModal from './components/FlipMatchModal'
import FlightChessModal from './components/FlightChessModal'
import NutritionHubModal from './components/nutrition/NutritionHubModal'
import { useSave } from './game/store'
import { useUi } from './game/ui'
import { levelForXp } from './game/economy'
import { readyQuestCount } from './game/quests'
import { installMusic, setMusicScene } from './game/music'
import { sfx } from './game/sfx'
import { LIBRARY_UNLOCK_LEVEL, UNDESEA_UNLOCK_LEVEL } from './game/content'
import type { ActivityId, ModalKind } from './game/types'

const ACTIVITY_BY_MODAL: Partial<Record<NonNullable<ModalKind>, ActivityId>> = {
  chest: 'chest',
  whack: 'whack',
  fishing: 'fishing',
  frisbee: 'frisbee',
  library: 'library',
  undersea: 'undersea',
  'elf-memory': 'memory',
  pattern: 'pattern',
  'outer-map': 'map',
  missing: 'missing',
  count: 'count',
  division: 'division',
  time: 'time',
  money: 'money',
  story: 'story',
  garden: 'garden',
  match: 'match',
  hanzi: 'hanzi',
  pinyin: 'pinyin',
  letter: 'letter',
  boat: 'boat',
  'flip-match': 'flip',
  'flight-chess': 'flight',
  nutrition: 'nutrition'
}

export default function App() {
  const modal = useUi((s) => s.modal)
  const realm = useUi((s) => s.realm)
  const close = useUi((s) => s.close)
  const toast = useUi((s) => s.toast)
  const showToast = useUi((s) => s.showToast)
  const xp = useSave((s) => s.xp)
  const level = levelForXp(xp)
  const daily = useSave((s) => s.daily)
  const playLimit = useSave((s) => s.settings.playLimitMinutes)
  const readyCount = readyQuestCount(daily)
  const prevLevel = useRef(level)
  const prevReady = useRef<number | null>(null)
  const welcomed = useRef(false)
  const showRest = playLimit > 0 && daily.playSeconds >= playLimit * 60 && !daily.restAcknowledged

  useEffect(() => {
    installMusic()
    useSave.getState().refresh()
    const t = window.setInterval(() => useSave.getState().refresh(), 500)
    const onVis = () => useSave.getState().refresh()
    document.addEventListener('visibilitychange', onVis)
    if (import.meta.env.DEV) {
      const params = new URLSearchParams(window.location.search)
      const devXp = Number(params.get('devXp'))
      if (devXp > 0) {
        const st = useSave.getState()
        useSave.setState({
          xp: Math.max(st.xp, devXp),
          coins: Math.max(st.coins, Number(params.get('devCoins')) || st.coins)
        })
      }
    }
    if (!welcomed.current) {
      welcomed.current = true
      window.setTimeout(() => {
        if (!useUi.getState().modal) {
          useUi.getState().showToast('欢迎来到豆豆与团团岛！点一点场景里的宝箱试试吧～')
        }
      }, 700)
    }
    return () => {
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  useEffect(() => {
    const scene =
      modal === 'undersea' ? 'sea' : modal === 'pet' ? 'home' : realm === 'elf' ? 'elf' : realm === 'outside' ? 'outside' : 'island'
    setMusicScene(scene)
  }, [modal, realm])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && useUi.getState().modal) {
        sfx.close()
        close()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  useEffect(() => {
    if (level > prevLevel.current) {
      sfx.levelUp()
      const unlocked = level >= UNDESEA_UNLOCK_LEVEL && prevLevel.current < UNDESEA_UNLOCK_LEVEL
      const mul = level >= LIBRARY_UNLOCK_LEVEL && prevLevel.current < LIBRARY_UNLOCK_LEVEL
      showToast(
        unlocked || mul
          ? `升级啦！Lv.${level} · 海底世界和乘法门都打开啦！`
          : `升级啦！豆豆现在是 Lv.${level}`
      )
    }
    prevLevel.current = level
  }, [level, showToast])

  // 打开玩法弹窗时记录一次“各玩法次数”
  useEffect(() => {
    if (!modal) return
    const activity = ACTIVITY_BY_MODAL[modal]
    if (activity) useSave.getState().recordPlay(activity)
  }, [modal])

  // 累计今日游玩时长（页面可见时每 10 秒记 10 秒）
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') useSave.getState().addPlayTime(10)
    }, 10000)
    return () => window.clearInterval(t)
  }, [])

  // 每日任务变得可领取时提醒一次
  useEffect(() => {
    const prev = prevReady.current
    prevReady.current = readyCount
    if (prev !== null && readyCount > prev) {
      sfx.correct()
      showToast('每日任务完成啦！点右上角「任务」领取奖励吧～')
    }
  }, [readyCount, showToast])

  return (
    <div className="app">
      <Hud />
      {realm === 'island' ? <TownScene /> : realm === 'elf' ? <ElfRealm /> : <OuterRealm />}
      <div className="hint-bar">
        <span className="hint-desktop">方向键 / WASD 或点击地面移动 · 点击场景里的招牌互动 · 靠近后按 E</span>
        <span className="hint-touch">点地面让豆豆走过去 · 点招牌互动</span>
      </div>
      {modal === 'chest' && <CoinChestModal />}
      {modal === 'pet' && <PetHomeModal />}
      {modal === 'shop' && <ShopModal />}
      {modal === 'cooking' && <CookingModal />}
      {modal === 'growth' && <GrowthModal />}
      {modal === 'whack' && <WhackModal />}
      {modal === 'undersea' && <UnderseaModal />}
      {modal === 'fishing' && <FishingModal />}
      {modal === 'frisbee' && <FrisbeeModal />}
      {modal === 'library' && <LibraryModal />}
      {modal === 'elf-memory' && <ElfMemoryModal />}
      {modal === 'pattern' && <PatternModal />}
      {modal === 'outer-map' && <OuterMapModal />}
      {modal === 'missing' && <MissingNumberModal />}
      {modal === 'quests' && <QuestModal />}
      {modal === 'parent' && <ParentModal />}
      {modal === 'count' && <TopicModal topic="count" />}
      {modal === 'division' && <DivisionModal />}
      {modal === 'time' && <TopicModal topic="time" />}
      {modal === 'money' && <TopicModal topic="money" />}
      {modal === 'story' && <StoryModal />}
      {modal === 'profiles' && <ProfileModal />}
      {modal === 'garden' && <GardenModal />}
      {modal === 'match' && <MatchModal />}
      {modal === 'hanzi' && <LearnModal mode="hanzi" />}
      {modal === 'pinyin' && <LearnModal mode="pinyin" />}
      {modal === 'letter' && <LearnModal mode="letter" />}
      {modal === 'boat' && <BoatModal />}
      {modal === 'flip-match' && <FlipMatchModal />}
      {modal === 'flight-chess' && <FlightChessModal />}
      {modal === 'nutrition' && <NutritionHubModal />}
      {showRest && <RestOverlay />}
      {toast && (
        <div className="toast" key={toast.id}>
          {toast.text}
        </div>
      )}
    </div>
  )
}
