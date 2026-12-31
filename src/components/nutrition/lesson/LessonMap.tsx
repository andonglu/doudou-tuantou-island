import FoodIcon from '../../food/FoodIcon'
import NutrientSprite from '../../food/NutrientSprite'
import Girl from '../../Girl'
import Dog from '../../Dog'
import { LESSONS } from '../../../game/nutrition/lessons/lessons'
import { useSave } from '../../../game/store'
import { sfx } from '../../../game/sfx'
import { speakText } from '../../../game/speak'

interface Props {
  onStart: (lessonId: string) => void
}

export default function LessonMap({ onStart }: Props) {
  const completed = useSave((s) => s.nutrition.completedLessons ?? [])
  const outfit = useSave((s) => s.pet.outfit)

  return (
    <div className="lesson-map-view">
      <div className="lesson-map-hero">
        <div className="lesson-map-cast">
          <div className="lesson-hero-girl"><Girl /></div>
          <div className="lesson-hero-dog"><Dog outfit={outfit} /></div>
        </div>
        <div className="lesson-map-welcome">
          <h3>豆豆的营养探险小课堂开课啦！</h3>
          <p>每一课都有小故事、小实验和小游戏，跟着豆豆边玩边发现吧～</p>
          <button
            className="btn btn-small btn-yellow"
            onClick={() => {
              sfx.click()
              void speakText('欢迎来到营养小课堂！选一个你最喜欢的小故事出发吧！', 'zh-CN')
            }}
          >
            🔊 听豆豆欢迎你
          </button>
        </div>
        <div className="lesson-map-mascots">
          <NutrientSprite nutrientId="carbs" size={54} />
          <NutrientSprite nutrientId="calcium" size={54} />
          <NutrientSprite nutrientId="iron" size={54} />
        </div>
      </div>

      <div className="lesson-stations">
        {LESSONS.map((lesson, idx) => {
          const done = completed.includes(lesson.id)
          return (
            <div
              key={lesson.id}
              className={`lesson-station ${done ? 'done' : ''}`}
              style={{ background: `linear-gradient(160deg, ${lesson.softColor}, #FFF5DF 78%)`, borderColor: lesson.accentColor }}
            >
              <div className="station-num" style={{ background: lesson.accentColor }}>
                第 {idx + 1} 站
              </div>
              <div className="station-art">
                <div className="station-halo" style={{ background: lesson.softColor }}>
                  <FoodIcon id={lesson.coverFoodId} size={96} />
                </div>
                {done && <span className="station-medal">🏅</span>}
              </div>
              <h4 className="station-title">{lesson.title}</h4>
              <p className="station-sub">{lesson.subtitle}</p>
              <div className="station-tags">
                <span>{lesson.scenes.length + 1} 幕小剧场</span>
                {done && <span className="station-badge-got">已获得「{lesson.badgeTitle}」</span>}
              </div>
              <button
                className={`btn ${done ? 'btn-ghost' : 'btn-green'} station-start-btn`}
                onClick={() => {
                  sfx.open()
                  onStart(lesson.id)
                }}
              >
                {done ? '🔁 再玩一次' : '▶ 开始上课'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
