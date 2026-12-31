import { memo } from 'react'
import worldArtImg from '../assets/island-world.webp'

/** 主岛静态背景：电脑预渲染的同一张画作，前端用 <img> 原生解码，免去客户端现场画大图卡顿。 */
const SceneArt = memo(function SceneArt() {
  return <img className="scene-art scene-art-img" src={worldArtImg} alt="" draggable={false} decoding="async" fetchPriority="high" />
})

export default SceneArt
