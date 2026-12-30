import { useState } from 'react'
import Modal from './Modal'
import { useSave } from '../game/store'
import { loadProfileBundle, profileSummary, useProfileTick } from '../game/profiles'
import { sfx } from '../game/sfx'

export default function ProfileModal() {
  const tick = useProfileTick((s) => s.n)
  const summary = profileSummary(loadProfileBundle())
  const switchProfile = useSave((s) => s.switchProfile)
  const addProfile = useSave((s) => s.addProfile)
  const removeProfile = useSave((s) => s.removeProfile)
  const [name, setName] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  void tick

  return (
    <Modal title="小朋友" icon="👧" className="profile-modal">
      <p className="tip-line">每个小朋友有自己的金币、经验和团团。换人不会弄丢别人的进度。</p>
      <div className="profile-list">
        {summary.profiles.map((item) => (
          <div key={item.id} className={`profile-row ${item.id === summary.activeId ? 'active' : ''}`}>
            <button
              className="btn btn-small btn-yellow"
              onClick={() => {
                sfx.click()
                switchProfile(item.id)
              }}
            >
              {item.id === summary.activeId ? '正在玩' : '换成'} {item.name}
            </button>
            {summary.profiles.length > 1 && (
              <button
                className="btn btn-small btn-ghost"
                onClick={() => {
                  sfx.click()
                  if (confirmId === item.id) {
                    removeProfile(item.id)
                    setConfirmId(null)
                  } else {
                    setConfirmId(item.id)
                  }
                }}
              >
                {confirmId === item.id ? '再点一次删除' : '删除'}
              </button>
            )}
          </div>
        ))}
        {summary.profiles.length === 0 && <p className="tip-line">现在是 {summary.name} 在玩。</p>}
      </div>
      <form
        className="profile-add"
        onSubmit={(e) => {
          e.preventDefault()
          sfx.open()
          addProfile(name)
          setName('')
        }}
      >
        <input
          className="profile-input"
          value={name}
          maxLength={6}
          placeholder="新小朋友的名字"
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn btn-green" type="submit">
          加上
        </button>
      </form>
    </Modal>
  )
}
