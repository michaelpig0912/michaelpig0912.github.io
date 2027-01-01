import { GradeBar } from './GradeBar'
import { useState, useEffect } from 'react'
import { BookOpen, Trophy, LockKeyhole, ArrowRight, CircleCheck, Eye, Compass } from 'lucide-react'
import { discovered, entries, medals, type Entry, observations } from '../content/field'
import { missionFor, gameFor, inGrade, gradeWords, slug } from '../lib/catalog'
import { markSeen, usePlayer, profile } from '../lib/storage'
import { useOffline } from '../lib/offline'
import { start } from '../lib/nav'
import { symbols } from './icons'
import { ImageArt, PageHeading, Finder, Empty, Dialog } from './common'
export function Guide() {
  const state = usePlayer(),
    { found } = profile(state),
    [item, set] = useState<Entry>(),
    [grade, setGrade] = useState(''),
    [query, find] = useState(''),
    [only, toggle] = useState(false),
    net = useOffline()
  const seen = discovered(found),
    out = entries.filter(
      (e) =>
        (!only || seen.includes(e)) &&
        e.tasks.some((id) => inGrade(id, grade)) &&
        slug(query)
          .split(/\s+/)
          .every((w) =>
            slug(
              [
                e.name,
                e.hint,
                ...e.tasks.map((id) =>
                  [id, gameFor(id)?.name, missionFor(id)?.name, gradeWords(id)].join(' '),
                ),
              ].join(' '),
            ).includes(w),
          ),
    )
  const fallback = (e: Entry) => !net.online && !e.tasks.some((m) => net.have.includes(m.slice(0, 3)))
  return (
    <div className="wrap secondary">
      <PageHeading icon={<BookOpen />} name="自然圖鑑" desc="每次完成遊戲任務，都會在這裡留下一筆發現。">
        <strong>
          {seen.length} / {entries.length} 張
        </strong>
      </PageHeading>
      <GradeBar selected={grade} onSelect={setGrade} />
      <div className="subtools">
        <button type="button" className="btn outline" aria-pressed={only} onClick={() => toggle(!only)}>
          <Eye size={18} />
          只看已發現
        </button>
        <Finder hint="找生物、現象或遊戲" value={query} onChange={find} />
      </div>
      <div className="entry-grid">
        {out.map((e, i) => {
          const got = seen.includes(e)
          return (
            <button key={e.id} className={'entry ' + (got ? 'unlocked' : '')} onClick={() => set(e)}>
              <div className="entry-art">
                <ImageArt id={e.id} mini={e.id !== 'daphnia'} fallback={fallback(e)} eager={i < 8} />
                {!got && (
                  <span>
                    <LockKeyhole size={20} />
                  </span>
                )}
              </div>
              <div>
                <h3>{e.name}</h3>
                <span>
                  {got ? (
                    <>
                      <CircleCheck size={15} />
                      已發現 {observations(e, found).length}/{e.tasks.length}
                    </>
                  ) : (
                    <>
                      <Compass size={16} />
                      找線索
                    </>
                  )}
                </span>
              </div>
            </button>
          )
        })}
      </div>
      {!out.length && (
        <Empty title="還沒找到">
          <p>{only ? '完成任務後再回來翻翻吧。' : '試試其他名稱。'}</p>
        </Empty>
      )}
      {item && (
        <Dialog title={item.name} close={() => set(undefined)}>
          <div className="flex-list">
            <div className={'entry-art ' + (!seen.includes(item) ? 'masked' : '')}>
              <ImageArt id={item.id} fallback={fallback(item)} eager />
            </div>
            <p>{seen.includes(item) ? item.note : item.hint}</p>
            {item.id === 'daphnia' && observations(item, found).length === 2 && (
              <div className="inset">✦ 又見面了！你在顯微鏡和池塘都拍到了水蚤。</div>
            )}
            {item.tasks.map((id) => (
              <button className="btn outline entry-task" key={id} onClick={() => start(id)}>
                {observations(item, found).includes(id) ? <CircleCheck size={19} /> : <Compass size={19} />}
                <span>
                  <small>{gameFor(id)!.name}</small>
                  {missionFor(id)!.name}
                </span>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </div>
  )
}
export function Awards() {
  const state = usePlayer(),
    { badges } = profile(state)
  useEffect(() => {
    void markSeen().catch(() => {})
  }, [badges.join('|')])
  return (
    <div className="wrap secondary">
      <PageHeading icon={<Trophy />} name="成就小屋" desc="島上藏著一些小驚喜，照自己的步調玩就好。">
        <strong>
          {badges.length} / {medals.length} 枚
        </strong>
      </PageHeading>
      <div className="medal-grid">
        {medals
          .slice()
          .sort((a, b) => Number(badges.includes(b.id)) - Number(badges.includes(a.id)))
          .map((m) => {
            const got = badges.includes(m.id),
              hidden = m.secret && !got,
              Icon = hidden ? LockKeyhole : symbols[m.symbol as keyof typeof symbols]
            return (
              <article className={'medal ' + (got ? 'unlocked' : '')} key={m.id}>
                <span className="medallion">
                  <Icon size={31} />
                </span>
                <div>
                  <h3>{hidden ? '神祕成就' : m.name}</h3>
                  <p>{hidden ? '藏在某個小遊戲裡，等你發現。' : m.hint}</p>
                  <small>{got ? '已獲得' : '尚未獲得'}</small>
                </div>
              </article>
            )
          })}
      </div>
    </div>
  )
}
