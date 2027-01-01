import VisitorBackup from './VisitorBackup'
import { portable } from '../lib/paths'
import { useState, useEffect } from 'react'
import { Cloud, RefreshCw, Users, UserRound, LogOut } from 'lucide-react'
import {
  profile,
  hasCloud,
  prepareLogin,
  accountHint,
  statusText,
  usePlayer,
  signIn,
  switchUser,
  signOut,
  mergeVisitor,
  sync,
  eraseAccount,
} from '../lib/storage'
import { useOffline } from '../lib/offline'
import { Dialog } from './common'
import { classroom } from '../lib/environment'
type Action = 'merge' | 'shared' | 'clear' | 'erase' | 'out' | 'reset' | 'personal'
const prompts: Record<Action, [string, string, string]> = {
  merge: [
    '把訪客發現加入帳號？',
    '每項發現只會計入一次。合併後會移出訪客區，連線確認前會保留待同步副本。請先確認這些紀錄都是你的。',
    '合併進度',
  ],
  shared: [
    '啟用共用裝置模式？',
    '會登出並清除這台裝置上的所有玩家紀錄，包括未同步進度、收藏與本機副本。已下載遊戲和已同步的雲端紀錄會保留。共用期間只能以訪客玩。',
    '清除並啟用',
  ],
  clear: [
    '換下一位玩家？',
    '會清除所有本機玩家紀錄、收藏與尚未同步的發現。雲端進度和已下載遊戲會保留。',
    '清除並換人',
  ],
  personal: [
    '改回個人裝置？',
    '共用訪客的紀錄和收藏會清除。之後可以用 Google 登入。已下載遊戲會保留。',
    '改回個人裝置',
  ],
  erase: [
    '刪除本站帳號與雲端進度？',
    '驗證 Google 身分後，本站帳號、圖鑑與雲端成就會永久刪除，無法復原。Google 帳號本身不受影響。',
    '驗證並刪除',
  ],
  out: [
    '登出 Google？',
    '會回到訪客模式，其他分頁也會一起切換。本機仍保留此帳號的副本。如要交給別人，請改用「設為共用裝置」。瀏覽器本身的 Google 登入狀態不會改變。',
    '登出',
  ],
  reset: [
    '放棄未同步的紀錄？',
    '本裝置上這個帳號尚未同步的發現會永久遺失。已上傳的進度會保留。',
    '清除副本並登出',
  ],
}
export default function Account({ close }: { close: () => void }) {
  const s = usePlayer(),
    net = useOffline(),
    { tasks, badges, found } = profile(s),
    { shared, claim, guest } = s.v
  const [ask, set] = useState<Action | null>(null),
    [msg, show] = useState(''),
    [pending, wait] = useState(false),
    [skip, defer] = useState(false)
  const busy = pending || s.busy,
    active = s.uid ? s.v.accounts[s.uid] : undefined,
    hasPending = active?.pending.length || 0,
    unconfirmed = !!s.uid && claim?.uid === s.uid
  const additions = guest.filter((id) => !found.includes(id))
  const hint = s.uid ? accountHint(s.uid) : ''
  useEffect(() => {
    if (!shared && net.online && !s.uid) prepareLogin()
  }, [net.online, shared, s.uid])
  const guarded = async (f: () => Promise<void>) => {
    show('')
    wait(true)
    try {
      await f()
      set(null)
    } catch (e) {
      show((e as Error).message || '暫時無法完成，請再試。')
    } finally {
      wait(false)
    }
  }
  const accept = () => {
    if (!ask) return
    if (ask === 'out' || ask === 'reset') return guarded(() => signOut(ask === 'reset'))
    if (ask === 'merge') return guarded(mergeVisitor)
    if (ask === 'erase') return guarded(eraseAccount)
    return guarded(async () => {
      await switchUser(ask !== 'personal')
      close()
    })
  }
  const warn = msg || s.error || s.syncError
  return (
    <Dialog title={ask ? prompts[ask][0] : '我的探險紀錄'} close={close}>
      <div className="flex-list">
        {ask ? (
          <>
            <p>{prompts[ask][1]}</p>
            {ask === 'merge' && (
              <div className="inset">
                加入 {hint || '目前的 Google 帳號'}
                <br />
                新增 {additions.length} 項，略過重複的 {guest.length - additions.length} 項。
              </div>
            )}
            {ask === 'reset' && net.online && (
              <button
                className="btn outline"
                disabled={busy}
                onClick={() => void guarded(s.status === 'reauth' ? signIn : sync)}
              >
                先嘗試同步
              </button>
            )}
            {!!hasPending && <p className="warn">目前有 {hasPending} 項等待同步。</p>}
            <div className="line">
              <button
                disabled={busy}
                className="btn outline"
                onClick={() => {
                  set(null)
                  show('')
                }}
              >
                取消
              </button>
              <button
                disabled={busy}
                className={'btn ' + (['out', 'merge'].includes(ask) ? 'primary' : 'danger')}
                onClick={accept}
              >
                {busy ? '處理中…' : prompts[ask][2]}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="player-card">
              <span className="person">{shared ? <Users /> : s.uid ? <Cloud /> : <UserRound />}</span>
              <div>
                <h3>{shared ? '共用訪客' : s.uid ? 'Google 玩家' : '訪客玩家'}</h3>
                <small>
                  {tasks.length} 個任務 · {badges.length} 項成就
                </small>
                {hint && <small>{hint}</small>}
              </div>
              <strong>{statusText(s)}</strong>
            </div>
            {s.uid ? (
              <>
                {!skip && guest.length > 0 && !claim && !active?.lost && (
                  <div className="inset flex-list">
                    <h3>本機還有 {guest.length} 項訪客發現</h3>
                    <p>可新增 {additions.length} 項，合併前兩份進度分開保存。</p>
                    <div className="line">
                      <button className="btn outline" onClick={() => defer(true)}>
                        先不要
                      </button>
                      <button className="btn primary" onClick={() => set('merge')}>
                        合併訪客進度
                      </button>
                    </div>
                  </div>
                )}
                {active?.lost ? (
                  <p className="warn">帳號刪除尚未完成，目前不會傳送進度。請再按一次「刪除本站帳號」。</p>
                ) : (
                  <p>
                    圖鑑和成就會自動同步。愛心收藏只存在這台裝置。
                    {unconfirmed ? '訪客合併正在等待雲端確認。' : ''}
                  </p>
                )}
                <div className="line">
                  <button
                    className="btn primary"
                    disabled={busy || !net.online || !hasCloud || (active?.lost && s.status !== 'reauth')}
                    onClick={() => void guarded(s.status === 'reauth' ? signIn : sync)}
                  >
                    <RefreshCw size={18} />
                    {s.status === 'reauth' ? '重新登入' : '立即同步'}
                  </button>
                  <button
                    className="btn outline"
                    disabled={busy}
                    onClick={() => set(hasPending || unconfirmed ? 'reset' : 'out')}
                  >
                    <LogOut size={18} />
                    登出
                  </button>
                </div>
              </>
            ) : shared ? (
              <p>共用裝置只開放訪客遊玩。每次交給下一位同學前，請先清除這一位的紀錄。</p>
            ) : (
              <>
                <p>所有遊戲都能玩。清除瀏覽器資料前，記得先備份進度。</p>
                {portable ? (
                  <div className="inset">離線分享包使用訪客模式，無須連線或輸入密碼。</div>
                ) : classroom ? (
                  <div className="inset">
                    <h3>教室區網 · 訪客模式</h3>
                    <p>老師的區網網址不提供登入與雲端同步。離開共用平板前請按「換下一位」。</p>
                  </div>
                ) : hasCloud ? (
                  <button
                    disabled={busy || !net.online}
                    className="btn outline google"
                    onClick={() => {
                      defer(false)
                      void guarded(signIn)
                    }}
                  >
                    <span>G</span>
                    {busy ? '正在連線…' : '使用 Google 帳號登入'}
                  </button>
                ) : (
                  <div className="inset">
                    <h3>Google 登入尚未開通</h3>
                    <p>目前進度留在裝置上。開通後可自行選擇是否合併。</p>
                  </div>
                )}
                {hasCloud && !net.online && <small>登入需要連線。已下載的遊戲仍然能玩。</small>}
              </>
            )}
            {!shared && !s.uid && <VisitorBackup key={s.v.epoch} busy={busy} />}
            <hr />
            <div className="line">
              {shared ? (
                <button className="btn primary" onClick={() => set('clear')}>
                  <Users size={18} />
                  換下一位
                </button>
              ) : (
                <button className="btn outline" disabled={busy} onClick={() => set('shared')}>
                  <Users size={18} />
                  設為共用裝置
                </button>
              )}
              {shared && (
                <button className="btn outline" onClick={() => set('personal')}>
                  改回個人裝置
                </button>
              )}
              {!shared && !s.uid && (
                <button className="text-link" onClick={() => set('clear')}>
                  換下一位
                </button>
              )}
              {s.uid && (
                <button
                  className="text-link delete"
                  disabled={busy || !net.online || !hasCloud}
                  onClick={() => set('erase')}
                >
                  刪除本站帳號
                </button>
              )}
            </div>
            <small>共用平板可停用登入。切換玩家時會保留離線遊戲。</small>
          </>
        )}
        {warn && (
          <p role="alert" className="warn">
            {warn}
          </p>
        )}
      </div>
    </Dialog>
  )
}
