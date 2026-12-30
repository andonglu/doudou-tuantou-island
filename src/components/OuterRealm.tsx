import { memo, useEffect } from 'react'
import RealmStage, { type RealmHotspot } from './RealmStage'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'
import ClayCanvas from './ClayCanvas'
import { paintOuter } from '../art/outer'

const OuterArt = memo(function OuterArt() {
  return <ClayCanvas paint={paintOuter} className="scene-art" />
})

export default function OuterRealm() {
  const open = useUi((s) => s.open)
  const setRealm = useUi((s) => s.setRealm)

  useEffect(() => {
    useUi.getState().showToast('欢迎来到岛外世界！去船长小屋看看「航海指令」吧～')
  }, [])

  const hotspots: RealmHotspot[] = [
    {
      id: 'outer-map',
      x: 430,
      y: 524,
      label: '航海指令',
      icon: '🧭',
      onInteract: () => {
        if (!useUi.getState().modal) open('outer-map')
      }
    },
    {
      id: 'missing',
      x: 856,
      y: 586,
      label: '算式宝箱',
      icon: '🧮',
      onInteract: () => {
        if (!useUi.getState().modal) open('missing')
      }
    },
    {
      id: 'back-island',
      x: 641,
      y: 660,
      label: '回小岛',
      icon: '🏝️',
      onInteract: () => {
        sfx.open()
        setRealm('island')
      }
    }
  ]

  return (
    <RealmStage
      art={<OuterArt />}
      hotspots={hotspots}
      start={{ x: 720, y: 540 }}
      bounds={{ minX: 230, maxX: 1050, minY: 420, maxY: 665 }}
      badge="⛵ 岛外世界"
    />
  )
}
