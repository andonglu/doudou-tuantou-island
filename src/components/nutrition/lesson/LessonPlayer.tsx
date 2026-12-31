import { useEffect, useRef, useState } from 'react'
import FoodIcon from '../../food/FoodIcon'
import Girl from '../../Girl'
import LessonStage from './LessonStage'
import { useSave } from '../../../game/store'
import { sfx } from '../../../game/sfx'
import { speakText, stopSpeaking } from '../../../game/speak'
import type { LessonDef } from '../../../game/nutrition/lessons/types'

const CELEBRATION_LINE = '太棒啦，这枚小勋章送给你！记住我们的口诀，接着去探索下一课吧！'

interface Props {
  lesson: LessonDef
  onExit: () => void
  onNextLesson?: () => void
}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

export default function LessonPlayer({ lesson, onExit, onNextLesson }: Props) {
  const totalSteps = lesson.scenes.length + 1
  const celebStep = totalSteps - 1
  const [step, setStep] = useState(0)
  const [lineIdx, setLineIdx] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const [taskDone, setTaskDone] = useState(false)
  const [activeEffect, setActiveEffect] = useState<{ name?: string; nonce: number } | undefined>(undefined)
  const [rewardInfo, setRewardInfo] = useState<{ first: boolean; coins: number; xp: number } | null>(null)

  const timersRef = useRef<number[]>([])
  const mountedRef = useRef(true)
  const rewardedStepRef = useRef<number>(-1)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      timersRef.current.forEach((t) => window.clearTimeout(t))
      timersRef.current = []
      stopSpeaking()
    }
  }, [])

  const scene = step < lesson.scenes.length ? lesson.scenes[step] : null
  const narrationDone = !scene || lineIdx >= scene.narrations.length
  const currentLine = scene && lineIdx < scene.narrations.length ? scene.narrations[lineIdx] : null

  // 剧情旁白自动播放：mp3 播完（或 TTS 估算时间到）后自动进下一句，直到本幕任务提示说完
  useEffect(() => {
    if (!scene || lineIdx >= scene.narrations.length || !autoPlay) return
    const line = scene.narrations[lineIdx]
    let cancelled = false
    if (line.effect) setActiveEffect({ name: line.effect, nonce: Date.now() })

    const run = async () => {
      const maxMs = Math.min(20000, Math.max(4200, line.text.length * 230))
      const result = await Promise.race([
        speakText(line.text, 'zh-CN'),
        sleep(maxMs).then(() => 'timeout' as const)
      ])
      if (cancelled || !mountedRef.current) return
      if (result === 'tts') {
        // 浏览器 TTS 兜底 promise 可能提前 resolve，补一段估算等待避免下一句打断
        await sleep(Math.max(600, line.text.length * 235 - 2400))
      } else {
        await sleep(350)
      }
      if (!cancelled && mountedRef.current) setLineIdx((v) => v + 1)
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [step, lineIdx, autoPlay, scene])

  // 任务完成后自动进入下一幕（自动播放开着时）
  useEffect(() => {
    if (!scene || !taskDone || !autoPlay) return
    const id = window.setTimeout(() => {
      if (!mountedRef.current) return
      stopSpeaking()
      setTaskDone(false)
      setLineIdx(0)
      setActiveEffect(undefined)
      setStep((s) => s + 1)
    }, 1200)
    timersRef.current.push(id)
    return () => window.clearTimeout(id)
  }, [scene, taskDone, autoPlay])

  // 授勋幕：发徽章、记录存档、播放激励
  useEffect(() => {
    if (step !== celebStep || rewardedStepRef.current === step) return
    rewardedStepRef.current = step
    stopSpeaking()
    sfx.levelUp()
    const r = useSave.getState().completeNutritionLesson(lesson.id)
    useSave.getState().discoverFood(lesson.coverFoodId)
    setRewardInfo(r)
    void speakText(CELEBRATION_LINE, 'zh-CN')
  }, [step, celebStep, lesson])

  const goNext = () => {
    if (step >= celebStep) return
    stopSpeaking()
    setTaskDone(false)
    setLineIdx(0)
    setActiveEffect(undefined)
    setStep((s) => s + 1)
  }

  const onSkipLine = () => {
    if (!scene || narrationDone) return
    stopSpeaking()
    setLineIdx((v) => v + 1)
  }

  const onToggleAuto = () => {
    sfx.click()
    if (autoPlay) {
      stopSpeaking()
      setAutoPlay(false)
    } else {
      setAutoPlay(true)
    }
  }

  const onReplayLine = () => {
    sfx.click()
    const text = currentLine ? currentLine.text : scene ? scene.tip : lesson.motto
    if (currentLine?.effect) setActiveEffect({ name: currentLine.effect, nonce: Date.now() })
    void speakText(text, 'zh-CN')
  }

  const onTaskComplete = () => {
    if (!taskDone) {
      setTaskDone(true)
      sfx.correct()
    }
  }

  if (!scene) {
    return (
      <div className="lp-celeb-view">
        <div className="lp-confetti-field" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              className="lp-confetti"
              style={{
                left: `${(i * 37) % 100}%`,
                background: ['#FFD76B', '#F49AA5', '#77C99A', '#63B9E8', '#A99AE8'][i % 5],
                animationDelay: `${-(i * 0.23)}s`
              }}
            />
          ))}
        </div>

        <div className="lp-medal-card">
          <div className="lp-medal-ribbon">
            <div className="lp-medal-disc">
              <FoodIcon id={lesson.coverFoodId} size={92} />
            </div>
          </div>
          <div className="lp-medal-crown">🏅 获得专属勋章</div>
          <h3>{lesson.badgeTitle}</h3>
          <p className="lp-medal-sub">《{lesson.title}》通关啦！</p>
          {rewardInfo && (
            <p className="lp-reward-note">
              {rewardInfo.coins > 0 || rewardInfo.xp > 0
                ? `获得金币 +${rewardInfo.coins}${rewardInfo.xp > 0 ? `、经验 +${rewardInfo.xp}` : ''}`
                : '今天的金币奖励已领满，勋章已收进小课堂图章！'}
            </p>
          )}
          <div className="lp-motto-box">
            <div className="lp-motto-avatar"><Girl /></div>
            <div>
              <b>豆豆的课堂小口诀</b>
              <p>{lesson.motto}</p>
              <button className="btn btn-mini btn-blue" onClick={() => void speakText(lesson.motto, 'zh-CN')}>
                🔊 一起读口诀
              </button>
            </div>
          </div>
          <div className="nut-action-row center">
            <button className="btn btn-green" onClick={() => { sfx.click(); onExit() }}>
              🗺️ 回课程地图
            </button>
            {onNextLesson && (
              <button className="btn btn-yellow" onClick={() => { sfx.click(); onNextLesson() }}>
                ▶ 下一课
              </button>
            )}
            <button
              className="btn btn-ghost"
              onClick={() => {
                stopSpeaking()
                rewardedStepRef.current = -1
                setRewardInfo(null)
                setLineIdx(0)
                setTaskDone(false)
                setStep(0)
              }}
            >
              🔁 再玩一次
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="lp-player-view">
      <div className="lp-player-bar">
        <button className="btn btn-mini btn-ghost" onClick={() => { sfx.click(); stopSpeaking(); onExit() }}>
          ← 课程地图
        </button>
        <div className="lp-step-progress">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span key={i} className={`lp-step-dot ${i === step ? 'now' : i < step ? 'done' : ''}`} />
          ))}
          <span className="lp-step-text">第 {step + 1}/{totalSteps} 幕 · {scene.title}</span>
        </div>
        <div className="lp-player-controls">
          <button className="btn btn-mini btn-blue" onClick={onToggleAuto}>
            {autoPlay ? '⏸ 暂停自动' : '▶ 自动播放'}
          </button>
        </div>
      </div>

      <div className="lp-stage-card" data-scene-id={scene.id} data-kind={scene.kind} data-narration-done={narrationDone ? '1' : '0'} data-task-done={taskDone ? '1' : '0'}>
        <LessonStage
          key={scene.id}
          task={scene.task}
          focusId={narrationDone ? undefined : currentLine?.focus}
          activeEffect={activeEffect}
          tip={scene.tip}
          narrationDone={narrationDone}
          onComplete={onTaskComplete}
        />

        {/* 底部角色旁白条 */}
        <div className={`lp-narration-bar ${taskDone ? 'done' : ''}`}>
          <div className="lp-narr-avatar" onClick={onReplayLine} title="点我重听">
            <Girl />
          </div>
          <div className="lp-narr-body">
            {currentLine ? (
              <p className="lp-narr-text">{currentLine.text}</p>
            ) : (
              <p className="lp-narr-text task-ready-text">
                {taskDone ? '太棒了，任务完成！准备进入下一幕～' : `轮到你了！${scene.tip}`}
              </p>
            )}
            <div className="lp-narr-actions">
              <button className="btn btn-mini btn-blue" onClick={onReplayLine}>🔊 重听</button>
              {currentLine && (
                <button className="btn btn-mini btn-ghost" onClick={onSkipLine}>跳过这句 ›</button>
              )}
              {taskDone ? (
                <button className="btn btn-small btn-yellow" onClick={goNext}>下一幕 →</button>
              ) : (
                <button className="btn btn-mini btn-ghost" onClick={goNext} title="跳过本幕直接看下一幕">跳过本幕 ›</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
