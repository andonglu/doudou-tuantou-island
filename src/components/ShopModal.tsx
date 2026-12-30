import Modal from './Modal'
import Dog from './Dog'
import { CoinIcon } from './Icons'
import { OUTFITS, getOutfit } from '../game/content'
import { useSave } from '../game/store'
import { useUi } from '../game/ui'
import { sfx } from '../game/sfx'

export default function ShopModal() {
  const coins = useSave((s) => s.coins)
  const pet = useSave((s) => s.pet)
  const buyOutfit = useSave((s) => s.buyOutfit)
  const open = useUi((s) => s.open)
  const setPetTab = useUi((s) => s.setPetTab)
  const showToast = useUi((s) => s.showToast)

  return (
    <Modal
      title="服装店"
      icon="🛍️"
      className="shop-modal"
      onBack={() => {
        setPetTab('dress')
        open('pet')
      }}
      extra={
        <span className="pill coin-pill">
          <CoinIcon size={18} /> {coins}
        </span>
      }
    >
      <p className="shop-tip">给团团挑一件新衣服吧！答题赚金币，金币买衣服～</p>
      <div className="shop-list">
        {OUTFITS.map((o) => {
          const owned = pet.ownedOutfits.includes(o.id)
          const canBuy = coins >= o.price
          const wearing = pet.outfit === o.id
          return (
            <div key={o.id} className="shop-item">
              <div className="shop-preview">
                <Dog outfit={o.id} />
              </div>
              <div className="shop-info">
                <div className="shop-name">
                  {o.name} {wearing ? '（穿戴中）' : ''}
                </div>
                <div className="shop-desc">{o.desc}</div>
              </div>
              {owned ? (
                <span className="owned-tag">{wearing ? '已穿戴' : '已拥有'}</span>
              ) : (
                <button
                  className="btn btn-yellow btn-small"
                  disabled={!canBuy}
                  onClick={() => {
                    const r = buyOutfit(o.id)
                    sfx.click()
                    if (r.ok) sfx.coin()
                    showToast(r.msg)
                  }}
                >
                  <CoinIcon size={18} /> {o.price}
                  {canBuy ? '' : ' · 金币不足'}
                </button>
              )}
            </div>
          )
        })}
      </div>
      <p className="tip-line" style={{ textAlign: 'center' }}>
        当前穿戴：{getOutfit(pet.outfit).name} · 金币不够的话，去金币宝箱答题赚金币吧！
      </p>
    </Modal>
  )
}
