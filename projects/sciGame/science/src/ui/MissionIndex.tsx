import { GradeBar } from './GradeBar'
import { useState } from 'react'
import { ArrowLeft, BookOpen, Check, ChevronRight, ListTree, Printer, QrCode } from 'lucide-react'
import standards from '../content/standards.json'
import {
  allMissions,
  gradeWords,
  inGrade,
  directCode,
  games,
  semester,
  slug,
  units,
  type Game,
  type Mission,
} from '../lib/catalog'
import { go, start } from '../lib/nav'
import { useOffline } from '../lib/offline'
import { PageHeading, Finder, Empty } from './common'
import Share from './Share'
const topics: Record<string, string[]> = standards
const unitRows = units.map((unit) => ({
  unit,
  rows: games
    .filter((g) => g.unit === unit.id)
    .flatMap((g) =>
      g.missions.map((m) => ({
        g,
        m,
        terms: slug(
          [
            unit.name,
            gradeWords(unit.id),
            g.name,
            g.genre,
            g.tag,
            m.id,
            m.name,
            m.how,
            m.check,
            ...m.codes.flatMap((c) => [c, ...(topics[c] || [])]),
          ].join(' '),
        ),
      })),
    ),
}))
export default function MissionIndex({ initial }: { initial: string }) {
  const [q, find] = useState(initial),
    [grade, setGrade] = useState(''),
    [unit, select] = useState(''),
    [only, toggle] = useState(false)
  const [share, open] = useState<{ g: Game; m: Mission }>()
  const net = useOffline()
  const words = slug(q).split(/\s+/).filter(Boolean)
  const results = unitRows
    .filter((r) => inGrade(r.unit.id, grade) && (!unit || unit === r.unit.id))
    .map((r) => ({
      ...r,
      rows: r.rows.filter(
        (row) => (!only || net.have.includes(row.g.id)) && words.every((s) => row.terms.includes(s)),
      ),
    }))
    .filter((r) => r.rows.length)
  const n = results.reduce((a, r) => a + r.rows.length, 0)
  return (
    <div className="wrap secondary mission-index">
      <button className="text-link" onClick={() => go('/')}>
        <ArrowLeft size={17} />
        遊戲大廳
      </button>
      <PageHeading
        icon={<ListTree />}
        name="課堂任務索引"
        desc="找到上課要用的那一關，直接開玩或分享同一個起點。"
      >
        <strong>
          {n} / {allMissions.length} 個任務
        </strong>
      </PageHeading>
      <GradeBar
        selected={grade}
        onSelect={(value) => {
          setGrade(value)
          select('')
        }}
      />
      <div className="index-tools line">
        <Finder value={q} onChange={find} hint="搜尋任務、知識點或課綱代碼" />
        <select
          className="index-select"
          value={unit}
          onChange={(e) => select(e.target.value)}
          aria-label="依單元篩選任務"
        >
          <option value="">全部單元</option>
          {units
            .filter((u) => inGrade(u.id, grade))
            .map((u) => (
              <option key={u.id} value={u.id}>
                {semester(u.id)} · {u.short}
              </option>
            ))}
        </select>
        <button className="btn outline" aria-pressed={only} onClick={() => toggle(!only)}>
          {only && <Check size={18} />}只看已下載
        </button>
        <button className="btn outline" disabled={!n} onClick={() => window.print()}>
          <Printer size={18} />
          列印清單
        </button>
      </div>
      <p className="note-index">任務碼以第一個情境為起點。要換其他開局，進遊戲設定後再按「分享任務」。</p>
      {results.map(({ unit: u, rows }) => (
        <section className="mission-group" key={u.id}>
          <h2>
            <BookOpen size={21} />
            {semester(u.id)} · {u.name}
          </h2>
          {rows.map(({ g, m }) => (
            <article key={m.id}>
              <div className="index-code">
                <b>{directCode(m.id, 1)}</b>
                <span>{net.have.includes(g.id) ? '已下載' : g.name}</span>
              </div>
              <div className="index-copy">
                <h3>
                  {net.have.includes(g.id) ? g.name + ' · ' : ''}
                  {m.name}
                </h3>
                <p>{m.how}</p>
                <div>
                  {m.codes.map((c) => (
                    <span key={c}>
                      {c}
                      {topics[c] ? '　' + topics[c][0] : ''}
                    </span>
                  ))}
                </div>
              </div>
              <div className="line">
                <button
                  className="btn outline slim"
                  aria-label={'分享' + m.name}
                  onClick={() => open({ g, m })}
                >
                  <QrCode size={17} />
                  分享
                </button>
                <button className="btn primary slim" aria-label={'進入' + m.name} onClick={() => start(m.id)}>
                  {!net.online && !net.have.includes(g.id) ? '需下載' : '開玩'}
                  <ChevronRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </section>
      ))}
      {!n && (
        <Empty title="這次沒有符合的任務">
          <button
            className="btn outline"
            onClick={() => {
              setGrade('')
              find('')
              select('')
              toggle(false)
            }}
          >
            回到全站任務
          </button>
        </Empty>
      )}
      {share && <Share {...share} seed={1} close={() => open(undefined)} />}
    </div>
  )
}
