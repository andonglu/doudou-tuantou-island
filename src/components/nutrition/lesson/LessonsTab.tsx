import { useEffect, useState } from 'react'
import LessonMap from './LessonMap'
import LessonPlayer from './LessonPlayer'
import { LESSONS, LESSON_MAP } from '../../../game/nutrition/lessons/lessons'
import { stopSpeaking } from '../../../game/speak'

export default function LessonsTab() {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    return () => stopSpeaking()
  }, [])

  useEffect(() => {
    stopSpeaking()
  }, [activeId])

  if (!activeId || !LESSON_MAP[activeId]) {
    return <LessonMap onStart={(id) => setActiveId(id)} />
  }

  const lesson = LESSON_MAP[activeId]
  const idx = LESSONS.findIndex((l) => l.id === activeId)
  const next = idx >= 0 && idx + 1 < LESSONS.length ? LESSONS[idx + 1] : null

  return (
    <LessonPlayer
      key={lesson.id}
      lesson={lesson}
      onExit={() => setActiveId(null)}
      onNextLesson={next ? () => setActiveId(next.id) : undefined}
    />
  )
}
