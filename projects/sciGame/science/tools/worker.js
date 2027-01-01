/* The build step supplies BUILD. Only public, same-origin materials are cached. */
// Scope both the network and cache keys. Preserve prior installations at the root.
const mount = self.registration?.scope ? new URL(self.registration.scope).pathname.replace(/\/$/, '') : ''
if (mount) {
  BUILD.base = BUILD.base.map((path) => mount + path)
  BUILD.packs = Object.fromEntries(
    Object.entries(BUILD.packs).map(([id, paths]) => [id, paths.map((path) => mount + path)]),
  )
  BUILD.files = Object.fromEntries(Object.entries(BUILD.files).map(([path, info]) => [mount + path, info]))
}
const prefix = mount ? 'science-island-' + encodeURIComponent(mount) + '-' : 'bio-island-'
const current = prefix + BUILD.version
const marker = mount + '/__island/installed'
const activeMarker = mount + '/__island/active'
const exclusive = (task) =>
  self.navigator?.locks ? self.navigator.locks.request(prefix + 'update', task) : task()
const origin = self.location.origin
const ids = Object.keys(BUILD.packs)
const say = (p, data) => p?.postMessage(data)
async function installed(cache) {
  const r = await cache.match(marker)
  return r ? (await r.json()).filter((id) => ids.includes(id)) : []
}
async function mark(cache, list) {
  await cache.put(
    marker,
    new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } }),
  )
  if (!(await cache.match(marker))) throw Error('storage')
}
async function valid(r, url) {
  if (!r?.ok || r.type === 'opaque') return false
  const data = await r.clone().arrayBuffer()
  if (data.byteLength !== BUILD.files[url].bytes) return false
  const hex = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('')
  return hex === BUILD.files[url].hash
}
async function put(cache, url, previous) {
  if (await cache.match(url)) return
  // Reuse unchanged content from the previous version or the initial page request.
  const old = await previous?.match(url)
  if (old && (await valid(old, url))) return cache.put(url, old)
  const path = url === mount + '/index.html' ? mount + '/' : url
  const request = (cacheMode) => fetch(path, { cache: cacheMode, credentials: 'omit', redirect: 'error' })
  let r = await request('force-cache')
  if (!(await valid(r, url))) {
    r = await request('reload')
    if (!(await valid(r, url))) throw Error(r.ok ? 'version' : 'missing')
  }
  await cache.put(url, r)
}
async function ensure(cache, urls, port, previous) {
  let done = 0
  // Complete the in-flight requests before rolling back a failed download.
  let next = 0,
    failure
  async function lane() {
    while (!failure && next < urls.length) {
      const url = urls[next++]
      try {
        await put(cache, url, previous)
        say(port, { progress: ++done, total: urls.length })
      } catch (error) {
        failure ??= error
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, urls.length) }, lane))
  if (failure) throw failure
}
async function initialize() {
  const names = (await caches.keys()).filter((s) => s.startsWith(prefix) && s !== current)
  const cache = await caches.open(current)
  let old
  for (const name of names.reverse()) {
    const candidate = await caches.open(name)
    if (!old) old = candidate
    if (await candidate.match(activeMarker)) {
      old = candidate
      break
    }
  }
  const list = old ? await installed(old) : await installed(cache)
  try {
    const all = [...new Set([...BUILD.base, ...list.flatMap((id) => BUILD.packs[id])])]
    await ensure(cache, all, undefined, old)
    const keys = new Set((await cache.keys()).map((r) => new URL(r.url).pathname))
    if (!all.every((k) => keys.has(k))) throw Error('storage')
    await mark(cache, list)
  } catch (err) {
    await caches.delete(current)
    throw err
  }
}
self.addEventListener('install', (e) => e.waitUntil(exclusive(initialize)))
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(current)
      try {
        await cache.put(activeMarker, new Response(BUILD.version))
      } catch {}
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== current) await caches.delete(name)
      await self.clients.claim()
    })(),
  ),
)
async function status(cache) {
  const keys = new Set((await cache.keys()).map((k) => new URL(k.url).pathname))
  const prior = await installed(cache)
  const root = BUILD.base.every((p) => keys.has(p))
  const have = prior.filter((id) => root && BUILD.packs[id].every((p) => keys.has(p)))
  const total = (files) => files.reduce((s, p) => s + BUILD.files[p].bytes, 0)
  const base = total(BUILD.base),
    repair = total(BUILD.base.filter((p) => !keys.has(p)))
  const missing = Object.fromEntries(
    ids.map((id) => [
      id,
      Object.fromEntries(BUILD.packs[id].filter((p) => !keys.has(p)).map((p) => [p, BUILD.files[p].bytes])),
    ]),
  )
  const bytes = Object.fromEntries(ids.map((id) => [id, repair + total(Object.keys(missing[id]))]))
  const used = Object.entries(BUILD.files)
    .filter(([p]) => keys.has(p))
    .reduce((s, [, f]) => s + f.bytes, 0)
  return { have, bytes, used, root, base, repair, missing, version: BUILD.version }
}
async function change(cache, type, id, port) {
  const list = await installed(cache)
  if (type === 'save') {
    const before = new Set((await cache.keys()).map((k) => new URL(k.url).pathname))
    const required = [...BUILD.base, ...BUILD.packs[id]]
    const urls = required.filter((p) => !before.has(p))
    try {
      await ensure(cache, urls, port)
      const after = new Set((await cache.keys()).map((k) => new URL(k.url).pathname))
      if (!required.every((key) => after.has(key))) throw Error('storage')
      await mark(cache, [...new Set([...list, id])])
    } catch (err) {
      for (const p of urls) if (!before.has(p)) await cache.delete(p)
      throw err
    }
  } else if (type === 'remove') {
    const keep = list.filter((v) => v !== id)
    await mark(cache, keep)
    const used = new Set([...BUILD.base, ...keep.flatMap((k) => BUILD.packs[k])])
    for (const file of BUILD.packs[id]) if (!used.has(file)) await cache.delete(file)
  }
}
let serial = Promise.resolve()
self.addEventListener('message', (e) => {
  const { type, id, version } = e.data || {},
    port = e.ports[0]
  if (!port || !['status', 'save', 'remove'].includes(type)) return
  serial = serial
    .catch(() => {})
    .then(async () => {
      try {
        if (version && version !== BUILD.version) throw Error('reload')
        const cache = await caches.open(current)
        if (type !== 'status') {
          if (!ids.includes(id)) throw Error('missing')
          await exclusive(async () => {
            if (self.registration?.installing || self.registration?.waiting) throw Error('reload')
            await change(cache, type, id, port)
          })
        }
        say(port, { ok: true, data: await status(cache) })
      } catch (err) {
        say(port, { ok: false, error: err.name === 'QuotaExceededError' ? 'quota' : err.message })
      }
    })
  e.waitUntil(serial)
})
async function serve(request, url, nav) {
  const cache = await caches.open(current)
  const target = nav ? mount + '/index.html' : url.pathname
  const prior = await cache.match(target.replace(/(\/art\/[ABCDEFX]\d\d)-min\.webp$/, '$1.webp'))
  if (prior) return prior
  if (nav) {
    try {
      return await fetch(request)
    } catch {
      return new Response('教材已被瀏覽器清理，請連線後重開。', {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        status: 503,
      })
    }
  }
  try {
    const response = await fetch(request)
    if (!response.ok || response.headers.get('Content-Type')?.includes('text/html')) throw Error('asset')
    return response
  } catch {
    if (request.destination === 'image' && url.pathname.startsWith(mount + '/art/')) {
      if (url.pathname === mount + '/art/hero.webp')
        return (await cache.match(mount + '/art/hero-small.webp')) || Response.error()
      if (url.pathname.endsWith('.jpg')) return Response.error()
      return (await cache.match(mount + '/icons/frog.svg')) || Response.error()
    }
    return Response.error()
  }
}
self.addEventListener('fetch', (e) => {
  const r = e.request,
    u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== origin || !u.pathname.startsWith(mount + '/')) return
  const path = u.pathname.slice(mount.length)
  const nav =
    r.mode === 'navigate' &&
    (/^\/(?:play|guide|awards|offline|saved|missions)(?:\/|$)/.test(path) ||
      ['/', '/index.html'].includes(path))
  if (nav || Object.hasOwn(BUILD.files, u.pathname) || /^\/art\/[a-zA-Z0-9-]+\.webp$/.test(path))
    e.respondWith(serve(r, u, nav))
})
