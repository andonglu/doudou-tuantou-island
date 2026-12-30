import Modal from './Modal'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import { ISLES, type PlaceId } from '../game/world'
import GameSceneBanner from './GameSceneBanner'
import boatSceneArt from '../assets/boat/doudou-tuantuan-boat-scene.jpg'

const NAMES: Record<PlaceId, string> = {
  main: '回主岛',
  hanzi: '识字岛',
  pinyin: '拼音岛',
  english: '英语岛',
  shell: '贝壳湾'
}

export default function BoatModal() {
  const place = useSave((s) => s.place)
  const requestVoyage = useUi((s) => s.requestVoyage)
  const stops: PlaceId[] = ['main', ...ISLES.map((isle) => isle.id)]

  return (
    <Modal title="坐船出海" icon="⛵">
      <GameSceneBanner src={boatSceneArt} caption="小岛码头 · 坐船出海" />
      <p className="topic-prompt">小船会从码头开过去，看着它靠岸再下船。</p>
      <div className="boat-list">
        {stops
          .filter((stop) => stop !== place)
          .map((stop) => (
            <button
              key={stop}
              className="btn btn-yellow boat-stop"
              onClick={() => {
                sfx.open()
                requestVoyage(stop)
              }}
            >
              {stop === 'main' ? '⛵ ' : '🏝️ '}
              {NAMES[stop]}
            </button>
          ))}
      </div>
    </Modal>
  )
}
