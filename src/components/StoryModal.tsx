import { useEffect, useRef, useState } from 'react'
import Modal from './Modal'
import { STORIES, type StoryLine } from '../game/cast'
import { playBark, speakCast, stopCast } from '../game/castVoice'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'

/** 每种说话人的头像和气泡配色。 */
const SPEAKER_META = {
  doudou: { name: '豆豆', icon: '👧', cls: 'is-doudou' },
  narrator: { name: '旁白', icon: '📖', cls: 'is-narrator' },
  tuantuan: { name: '团团', icon: '🐶', cls: 'is-tuantuan' }
} as const

export default function StoryModal() {
  const storyId = useUi((s) => s.storyId)
  const story = STORIES.find((item) => item.id === storyId) ?? STORIES[0]
  const [active, setActive] = useState(-1)
  const timers = useRef<number[]>([])
  // 播放令牌：每次开始播一段就把号加一，旧的那一段看到号变了就自己停下。
  // 单独点一句会让整段朗读的号失效；整段朗读内部逐句播放时号不变。
  const runId = useRef(0)

  useEffect(() => {
    return () => {
      for (const id of timers.current) window.clearTimeout(id)
      timers.current = []
      // 关掉弹窗就停声，别让故事在背后接着念。
      runId.current++
      stopCast()
    }
  }, [])

  /**
   * 播一行台词：豆豆和旁白用各自的声音，团团只叫一声。
   * myRun 是这一轮播放的令牌；中途号变了说明这一轮已经被别处叫停，
   * 就不用再把剩下的句子念下去了。
   */
  const playLine = async (line: StoryLine, index: number, myRun: number) => {
    setActive(index)
    if (line.speaker === 'tuantuan') {
      sfx.click()
      await playBark(line.bark ?? 'happy')
    } else {
      await speakCast(line.speaker, line.text)
    }
    if (myRun !== runId.current) return
    setActive((cur) => (cur === index ? -1 : cur))
  }

  /** 整篇故事按顺序念一遍，每句之间留一点停顿。 */
  const playAll = async () => {
    const myRun = ++runId.current
    for (let i = 0; i < story.lines.length; i++) {
      if (myRun !== runId.current) return
      await playLine(story.lines[i], i, myRun)
      if (myRun !== runId.current) return
      await new Promise((resolve) => {
        const id = window.setTimeout(resolve, 320)
        timers.current.push(id)
      })
    }
  }

  /** 单独点一句：先作废整段朗读，再播这一句。 */
  const playSingle = (line: StoryLine, index: number) => {
    const myRun = ++runId.current
    void playLine(line, index, myRun)
  }

  return (
    <Modal title={story.title} icon="💬" className="story-modal">
      <div className="story-actions">
        <button
          className="btn btn-green"
          onClick={() => {
            sfx.click()
            void playAll()
          }}
        >
          🔊 听整个故事
        </button>
      </div>
      <div className="story-card">
        {story.lines.map((line, index) => {
          const meta = SPEAKER_META[line.speaker]
          return (
            <button
              key={`${line.speaker}-${index}`}
              type="button"
              className={`story-line ${meta.cls} ${active === index ? 'is-playing' : ''}`}
              onClick={() => {
                sfx.click()
                playSingle(line, index)
              }}
              aria-label={`${meta.name}：${line.text}`}
            >
              <span className="story-avatar">{meta.icon}</span>
              <span className="story-bubble">
                <span className="story-name">{meta.name}</span>
                <span className="story-text">{line.text}</span>
              </span>
              <span className="story-speak">{active === index ? '🔊' : '🔈'}</span>
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
