import { memo, useEffect } from 'react'
import RealmStage, { type RealmHotspot } from './RealmStage'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import ClayCanvas from './ClayCanvas'
import { ELF_FIREFLIES, paintElf } from '../art/elf'

const ElfArt = memo(function ElfArt() {
  return (
    <div className="scene-art" aria-hidden="true">
      <ClayCanvas paint={paintElf} className="scene-plate" />
      {ELF_FIREFLIES.map(([x, y], i) => (
        <span
          key={`${x}-${y}`}
          className="firefly-dot"
          style={{ left: x, top: y, animationDelay: `${(i % 5) * 0.45}s` }}
        />
      ))}
    </div>
  )
})

export default function ElfRealm() {
  const open = useUi((s) => s.open)
  const setRealm = useUi((s) => s.setRealm)

  useEffect(() => {
    useUi.getState().showToast('欢迎来到精灵王国！去找精灵长老试试「星光记忆」吧～')
  }, [])

  const hotspots: RealmHotspot[] = [
    {
      id: 'elf-memory',
      x: 402,
      y: 500,
      label: '星光记忆',
      icon: '✨',
      onInteract: () => {
        if (!useUi.getState().modal) open('elf-memory')
      }
    },
    {
      id: 'pattern',
      x: 960,
      y: 490,
      label: '找规律',
      icon: '🍄',
      onInteract: () => {
        if (!useUi.getState().modal) open('pattern')
      }
    },
    {
      id: 'back-home',
      x: 540,
      y: 654,
      label: '回家的小路',
      icon: '🏝️',
      onInteract: () => {
        sfx.open()
        setRealm('island')
      }
    }
  ]

  return (
    <RealmStage
      art={<ElfArt />}
      hotspots={hotspots}
      start={{ x: 700, y: 560 }}
      bounds={{ minX: 110, maxX: 1170, minY: 400, maxY: 668 }}
      badge="🧝 精灵王国"
    />
  )
}
