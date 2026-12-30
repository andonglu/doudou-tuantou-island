import { memo } from 'react'
import { paintIslandWorld } from '../art/island'
import ClayCanvas from './ClayCanvas'

const SceneArt = memo(function SceneArt() {
  return <ClayCanvas paint={paintIslandWorld} className="scene-art" />
})

export default SceneArt
