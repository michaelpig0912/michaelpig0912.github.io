import { GradeBar } from './GradeBar'
import { portable } from '../lib/paths'
import { useState, useEffect } from 'react'
import { Download, HardDriveDownload, RefreshCw, Trash2, Wifi, WifiOff, Play } from 'lucide-react'
import { useOffline, pack, bytesText, updateStatus, downloadSize } from '../lib/offline'
import { games, units, semester, defaultMission, inGrade, matched, byGrade } from '../lib/catalog'
import { start, go } from '../lib/nav'
import { Dialog, ImageArt, PageHeading, Finder } from './common'
import { unitIcons } from './icons'
import { classroom } from '../lib/environment'
export default function Offline() {
  const net = useOffline(),
    [confirm, ask] = useState(''),
    [grade, setGrade] = useState(''),
    [term, set] = useState(''),
    [only, toggle] = useState(false)
  const { have, bytes, busy, ready, error, online } = net
  const remains = games.filter((g) => !have.includes(g.id))
  const showGame = (g: (typeof games)[number]) =>
    inGrade(g.id, grade) && matched(g, term) && (!only || have.includes(g.id))
  const subset = remains.filter(showGame)
  const choice = confirm === 'subset' ? subset : remains
  const batch = confirm === 'all' || confirm === 'subset'
  const scope = term.trim()
    ? '搜尋結果'
    : Object.entries(byGrade).find(([, letters]) => letters === grade)?.[0] || semester(grade)
  const canSave = ready && online && !busy && !net.upgrade
  const size = (list: typeof games) =>
    bytesText(
      downloadSize(
        net,
        list.map((g) => g.id),
      ),
    )
  useEffect(() => {
    if (!classroom) void updateStatus()
  }, [])
  const save = (ids: string[]) => void pack(ids, 'save')
  if (portable)
    return (
      <div className="wrap secondary offline-page">
        <PageHeading
          icon={<HardDriveDownload />}
          name="離線遊戲"
          desc="這份分享包已收錄所有遊戲，關閉網路也能用。"
        >
          <strong>
            {have.length} / {games.length} 款
          </strong>
        </PageHeading>
        <section className="offline-hub">
          <WifiOff />
          <div>
            <h3>可以開始探險囉！</h3>
            <p>
              回遊戲大廳選年級，或輸入老師的任務碼。離線進度會存放在這台裝置的瀏覽器。請保留這份檔案與瀏覽器資料。
            </p>
          </div>
          <button className="btn primary" onClick={() => go('/')}>
            遊戲大廳
          </button>
        </section>
      </div>
    )
  if (classroom)
    return (
      <div className="wrap secondary offline-page">
        <PageHeading
          icon={<Wifi />}
          name="教室區網"
          desc="目前正連到老師的電腦。只要分享視窗保持開啟，同一個區網就能玩。"
        >
          <strong>訪客模式</strong>
        </PageHeading>
        <section className="offline-hub">
          <div>
            <h3>這個網址不能安裝離線遊戲</h3>
            <p>
              若想帶回家玩，請用正式的 HTTPS
              網站預先下載，或在自己的電腦上啟動本機版。不同網址的訪客進度會分開保存。
            </p>
          </div>
        </section>
      </div>
    )
  return (
    <div className="wrap secondary offline-page">
      <PageHeading
        icon={<HardDriveDownload />}
        name="離線遊戲"
        desc="先用 Wi-Fi 下載，之後回到同一個瀏覽器或主畫面圖示就能玩。"
      >
        <strong>
          {have.length} / {games.length} 款
        </strong>
      </PageHeading>
      <div className="offline-hub">
        <span className="status-mark">{online ? <Wifi /> : <WifiOff />}</span>
        <div>
          <h3>{busy ? '下載清單處理中' : online ? '目前已連線' : '現在是離線狀態'}</h3>
          <p>
            {busy
              ? net.sequence + games.find((g) => g.id === busy)?.name + ' · ' + net.progress + '%'
              : ready
                ? '使用 ' +
                  bytesText(net.used) +
                  ' 儲存空間。' +
                  (remains.length ? '全部下載還需約 ' + size(remains) + '。' : '')
                : '正在檢查離線目錄…'}
          </p>
          {ready && (
            <small>
              共用目錄 {bytesText(net.base)} · 教材版號 {net.version}
            </small>
          )}
        </div>
        <div className="line">
          <button className="btn outline" disabled={!!busy} onClick={() => void updateStatus()}>
            <RefreshCw size={17} />
            檢查
          </button>
          <button className="btn primary" disabled={!canSave || !remains.length} onClick={() => ask('all')}>
            <Download size={17} />
            {remains.length ? '全部下載' : '已全部下載'}
          </button>
        </div>
      </div>
      {error && (
        <p className="warn" role="alert">
          {error}
        </p>
      )}
      {ready && !net.root && <p className="warn">共用檔案不完整。連線後，下載任一遊戲就能一起補回。</p>}
      {net.upgrade && <p className="notice">新版本已備妥，請關閉這個網站的全部分頁後重開。</p>}
      <details className="offline-help">
        <summary>上課前如何確認能離線？</summary>
        <p>
          在要上課的裝置上下載。看到「可離線」後，關閉分頁、切到飛航模式，再從同一入口重開。若要使用手機主畫面圖示，先加入主畫面再從圖示進入下載。不同瀏覽器或裝置各自準備一次。
        </p>
        <p>
          離線時無法登入、跨裝置同步或下載新內容。請保留瀏覽器資料並避免使用私密模式。裝置空間不足時，瀏覽器可能回收資料。下載、更新和登入會使用網路流量。
        </p>
      </details>
      <GradeBar selected={grade} onSelect={setGrade} />
      <div className="subtools">
        <button className="btn outline" aria-pressed={only} onClick={() => toggle(!only)}>
          只看已下載
        </button>
        <Finder value={term} onChange={set} />
      </div>
      {(grade || term.trim()) && !only && subset.length > 0 && (
        <div className="subset-bar">
          <button className="btn outline" onClick={() => ask('subset')} disabled={!canSave}>
            <Download size={17} />
            下載{scope}（{subset.length} 款）{ready && size(subset)}
          </button>
        </div>
      )}
      {!games.some(showGame) && (!only || have.length > 0) && (
        <p className="notice">找不到遊戲。試著換個關鍵字或年級。</p>
      )}
      {units.map((u, i) => {
        const list = games.filter((g) => g.unit === u.id && showGame(g)),
          Icon = unitIcons[i],
          missing = list.filter((g) => !have.includes(g.id))
        if (!list.length) return null
        return (
          <section className="pack-group" key={u.id}>
            <div className="pack-title">
              <h2>
                <Icon size={20} />
                {semester(u.id)} · {u.short}
              </h2>
              {missing.length > 0 && (
                <button
                  disabled={!canSave}
                  className="text-link"
                  onClick={() => save(missing.map((g) => g.id))}
                >
                  下載{term ? '本組' : '單元'}（{missing.length}）{ready && <small>{size(missing)}</small>}
                </button>
              )}
            </div>
            {list.map((g) => {
              const ok = have.includes(g.id)
              return (
                <div key={g.id} className="pack-row">
                  <ImageArt id={g.id} mini fallback={!ok && !online} />
                  <div>
                    <h3>{g.name}</h3>
                    <small>
                      {ok
                        ? '✓ 可離線'
                        : g.id === busy
                          ? net.progress + '%'
                          : ready
                            ? bytesText(bytes[g.id] || 0)
                            : '尚未下載'}
                    </small>
                  </div>
                  {ok ? (
                    <>
                      <button
                        className="icon-btn"
                        aria-label={'移除' + g.name}
                        disabled={!!busy}
                        onClick={() => ask(g.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                      <button className="btn outline" onClick={() => start(defaultMission(g))}>
                        <Play size={15} />
                        遊玩
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn outline"
                      aria-label={'下載' + g.name}
                      disabled={!canSave}
                      onClick={() => save([g.id])}
                    >
                      <Download size={16} />
                      下載
                    </button>
                  )}
                </div>
              )
            })}
          </section>
        )
      })}
      {only && !have.length && <p className="notice">目前沒有已下載的遊戲。</p>}
      {confirm && (
        <Dialog
          title={batch ? (confirm === 'all' ? '下載全部遊戲？' : `下載${scope}的遊戲？`) : '移除離線遊戲？'}
          close={() => ask('')}
        >
          <div className="flex-list">
            <p>
              {batch
                ? '接下來會下載 ' +
                  choice.length +
                  ' 款遊戲，還需要約 ' +
                  size(choice) +
                  '。這是去除重複檔案後的大小，實際流量受網路壓縮與瀏覽器快取影響。建議先連接 Wi-Fi，下載期間保持頁面開啟。'
                : '移除《' +
                  games.find((g) => g.id === confirm)?.name +
                  '》在這台裝置上的離線檔案。你的圖鑑與遊戲進度會保留。'}
            </p>
            <div className="line">
              <button className="btn outline" onClick={() => ask('')}>
                取消
              </button>
              <button
                className={'btn ' + (batch ? 'primary' : 'danger')}
                onClick={() => {
                  if (batch) save(choice.map((g) => g.id))
                  else void pack([confirm], 'remove')
                  ask('')
                }}
              >
                {batch ? '開始下載' : '移除檔案'}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
