import { frame, portable, hashRoutes, initialRoute, hrefFor } from './paths'
import { useSyncExternalStore } from 'react'
import { playLink } from './catalog'
const dispatch = () => window.dispatchEvent(new Event('island-nav'))
let current = initialRoute
const locationKey = () =>
  portable
    ? current
    : hashRoutes
      ? /^#\/(?!\/)/.test(location.hash)
        ? location.hash.slice(1)
        : '/'
      : location.pathname + location.search
const subscribe = (f: () => void) => {
  window.addEventListener('popstate', f)
  window.addEventListener('hashchange', f)
  window.addEventListener('island-nav', f)
  return () => {
    window.removeEventListener('popstate', f)
    window.removeEventListener('hashchange', f)
    window.removeEventListener('island-nav', f)
  }
}
export const useRoute = () => useSyncExternalStore(subscribe, locationKey)
export function go(path: string, replace = false) {
  if (!path.startsWith('/') || path.startsWith('//')) return
  if (path === locationKey()) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  if (portable) current = path
  else history[frame || replace ? 'replaceState' : 'pushState']({}, '', hrefFor(path))
  dispatch()
  window.scrollTo(0, 0)
}
export const start = (mission: string, seed = 1) => go(playLink(mission, seed))
