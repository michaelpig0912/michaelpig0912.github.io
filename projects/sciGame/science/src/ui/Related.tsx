import bridges from '../content/bridges.json'
import { missionFor, gameFor, semester } from '../lib/catalog'
import { start } from '../lib/nav'
import { hashRoutes, portable } from '../lib/paths'
import { useOffline } from '../lib/offline'
const references: Record<string, string[]> = bridges
export default function Related({ unit }: { unit: string }) {
  const net = useOffline()
  const ids = references[unit]?.filter((id) =>
    id === 'wire' ? hashRoutes && (net.online || portable) : missionFor(id),
  )
  if (!ids?.length) return null
  return (
    <div className="related">
      <h3>接著玩</h3>
      <div className="line">
        {ids.map((id) => {
          if (id === 'wire')
            return (
              <a className="btn outline slim" key={id} href={portable ? '#wire' : '../#wire'} target="_top">
                水電工單 ↗
              </a>
            )
          const mission = missionFor(id)!,
            game = gameFor(id)!
          return (
            <button key={id} className="btn outline slim" onClick={() => start(id)}>
              {semester(id)} · {mission.name}
              {!net.online && !net.have.includes(game.id) ? '（需下載）' : ''}
            </button>
          )
        })}
      </div>
    </div>
  )
}
