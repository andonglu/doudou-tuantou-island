import { useSave } from '../game/store'
import { sfx } from '../game/sfx'

export default function RestOverlay() {
  const limit = useSave((s) => s.settings.playLimitMinutes)
  const ack = useSave((s) => s.acknowledgeRest)
  return (
    <div className="rest-overlay" role="dialog" aria-label="休息提醒">
      <div className="rest-card">
        <div className="rest-moon">🌙</div>
        <div className="rest-title">眼睛累啦，休息一会儿吧～</div>
        <div className="rest-sub">
          今天已经玩了 {limit} 分钟啦。站起来看看窗外、喝口水，让眼睛休息一下吧！
        </div>
        <div className="rest-tips">和爸爸妈妈说一声，休息好了再回来找团团玩～</div>
        <button
          className="btn btn-green btn-next"
          onClick={() => {
            sfx.click()
            ack()
          }}
        >
          好，我去休息一下
        </button>
      </div>
    </div>
  )
}
