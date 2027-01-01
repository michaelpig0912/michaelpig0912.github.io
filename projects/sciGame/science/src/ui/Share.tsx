import { shareURL, portable } from '../lib/paths'
import { useState, useEffect } from 'react'
import { Check, Copy } from 'lucide-react'
import { directCode, playLink, type Game, type Mission } from '../lib/catalog'
import { Dialog } from './common'
import { classroom } from '../lib/environment'
export default function Share({
  m,
  g,
  seed,
  close,
}: {
  m: Mission
  g: Game
  seed: number
  close: () => void
}) {
  const link = shareURL(playLink(m.id, seed)),
    local = !portable && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const [url, set] = useState(''),
    [copied, copy] = useState(0)
  useEffect(() => {
    let active = true
    import('qrcode')
      .then((q) =>
        q.default.toDataURL(link, {
          width: 520,
          margin: 4,
          errorCorrectionLevel: 'M',
          color: { dark: '#112b24', light: '#ffffff' },
        }),
      )
      .then((uri) => {
        if (active) set(uri)
      })
      .catch(() => set('error'))
    return () => {
      active = false
    }
  }, [link])
  return (
    <Dialog title="一起玩這個任務" close={close} wide>
      <div className="share-box">
        {url && url !== 'error' ? (
          <img width="260" height="260" src={url} alt="本任務 QR Code" />
        ) : (
          <div className="qr-placeholder">{url === 'error' ? '請改用任務碼' : '製作 QR Code…'}</div>
        )}
        <div className="flex-list">
          <div>
            <small>{g.name}</small>
            <h3>{m.name}</h3>
          </div>
          <div>
            <small>任務碼</small>
            <strong className="share-code">{directCode(m.id, seed)}</strong>
          </div>
          <p>開新局，同一個起點，各自操作。老師的暫停和重播不會改變學生畫面。</p>
          <button
            className="btn primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link)
                copy(1)
              } catch {
                copy(2)
              }
            }}
          >
            {copied === 1 ? <Check size={17} /> : <Copy size={17} />}
            {copied === 1 ? '網址已複製' : '複製網址'}
          </button>
          {copied === 2 && (
            <input readOnly aria-label="任務網址" value={link} onFocus={(e) => e.target.select()} />
          )}
        </div>
      </div>
      <p className={local ? 'warn' : 'notice'}>
        {local
          ? '這是本機預覽網址，其他裝置無法直接掃入。請在可連線的站台投影，或在已下載的裝置輸入任務碼。'
          : portable
            ? '掃碼可連到線上版，在離線分享包內可直接輸入上方任務碼。'
            : classroom
              ? '請先連到老師的同一個 Wi-Fi，再用相機掃碼。老師要保持分享視窗開啟。區網模式只用訪客，不提供離線安裝。'
              : '第一次開啟需要網路。已下載的裝置可在大廳輸入任務碼。'}
      </p>
    </Dialog>
  )
}
