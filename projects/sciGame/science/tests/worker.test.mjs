import { test } from 'node:test'
import assert from 'node:assert/strict'
import { webcrypto, createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const code = readFileSync('tools/worker.js', 'utf8')
const origin = 'https://island.example'
function disk() {
  const spaces = new Map()
  return {
    spaces,
    keys: async () => [...spaces.keys()],
    delete: async (name) => spaces.delete(name),
    open: async (name) => {
      if (!spaces.has(name)) spaces.set(name, new Map())
      const data = spaces.get(name)
      return {
        keys: async () => [...data.keys()].map((path) => ({ url: origin + path })),
        match: async (path) => data.get(path)?.clone(),
        put: async (path, res) => {
          if (data.get('noRoom') === path) throw new DOMException('No space', 'QuotaExceededError')
          data.set(path, res.clone())
        },
        delete: async (path) => data.delete(path),
      }
    },
  }
}
function app(caches, version = 'a') {
  const callbacks = {},
    base = ['/index.html', '/shell.js']
  const packs = { A02: ['/animal.webp', '/scope.js'], B14: ['/animal.webp', '/pond.js'] }
  const data = Object.fromEntries(
    [...base, ...Object.values(packs).flat()].map((p) => [p, p + (p === '/animal.webp' ? '' : version)]),
  )
  const files = Object.fromEntries(
    Object.entries(data).map(([p, s]) => [
      p,
      { bytes: Buffer.byteLength(s), hash: createHash('sha256').update(s).digest('hex') },
    ]),
  )
  const requests = [],
    faults = new Map()
  const fetch = async (url, opts) => {
    const p = url === '/' ? '/index.html' : url
    requests.push(p)
    assert.equal(opts.credentials, 'omit')
    const issue = faults.get(p)
    if (issue === 'offline') throw Error('No network')
    return new Response(issue || data[p], { status: data[p] ? 200 : 404 })
  }
  const self = {
    registration: {},
    location: { origin },
    clients: { claim: async () => {} },
    addEventListener: (name, cb) => {
      callbacks[name] = cb
    },
  }
  runInNewContext(code, {
    BUILD: { version, packs, files, base },
    self,
    caches,
    fetch,
    Response,
    URL,
    crypto: webcrypto,
  })
  async function event(name, extra = {}) {
    let wait
    callbacks[name]({
      waitUntil: (p) => {
        wait = p
      },
      ...extra,
    })
    await wait
  }
  async function message(type, id, v = version) {
    const messages = []
    await event('message', {
      data: { type, id, version: v },
      ports: [{ postMessage: (r) => messages.push(structuredClone(r)) }],
    })
    return messages.at(-1)
  }
  return {
    event,
    message,
    requests,
    faults,
    callbacks,
    self,
    install: async () => {
      await event('install')
      await event('activate')
    },
  }
}
test('離線單包寫入中斷、損毀或容量不足皆不會影響已下載的教材', async () => {
  const store = disk(),
    a = app(store)
  await a.install()
  assert.ok((await a.message('save', 'A02')).ok)
  const here = store.spaces.get('bio-island-a')
  for (const [code, scenario] of [
    ['No network', 'offline'],
    ['version', 'incorrect bytes'],
    ['quota', 'full'],
  ]) {
    if (scenario === 'full') {
      a.faults.clear()
      here.set('noRoom', '/pond.js')
    } else a.faults.set('/pond.js', scenario)
    const result = await a.message('save', 'B14')
    assert.equal(result.error, code)
    here.delete('noRoom')
    assert.deepEqual((await a.message('status')).data.have, ['A02'])
    assert.ok(here.has('/animal.webp') && here.has('/scope.js'))
    assert.ok(!here.has('/pond.js'))
  }
  assert.ok((await a.message('save', 'B14')).ok)
  assert.deepEqual((await a.message('remove', 'A02')).data.have, ['B14'])
  assert.ok(here.has('/animal.webp') && !here.has('/scope.js'))
  assert.ok((await a.message('remove', 'B14')).ok)
  assert.ok(!here.has('/animal.webp'))
})
test('升級失敗可用原版本，成功才切換，保留共用檔並拒絕舊分頁操作', async () => {
  const store = disk(),
    a = app(store)
  await a.install()
  await a.message('save', 'A02')
  await a.message('save', 'B14')
  const b = app(store, 'b')
  b.faults.set('/scope.js', 'offline')
  await assert.rejects(b.event('install'))
  assert.deepEqual(await store.keys(), ['bio-island-a'])
  assert.equal((await a.message('status')).data.have.length, 2)
  b.faults.clear()
  await b.event('install')
  assert.equal(b.requests.includes('/animal.webp'), false)
  a.self.registration.waiting = {}
  assert.equal((await a.message('remove', 'A02')).error, 'reload')
  assert.ok(store.spaces.has('bio-island-a'))
  await b.event('activate')
  assert.deepEqual(await store.keys(), ['bio-island-b'])
  assert.equal((await b.message('remove', 'A02', 'a')).error, 'reload')
  assert.deepEqual((await b.message('status')).data.have, ['A02', 'B14'])
})
test('儲存空間局部遺失會撤下離線標記，且不能攔截登入、資料庫或跨站請求', async () => {
  const store = disk(),
    a = app(store)
  await a.install()
  await Promise.all([a.message('save', 'A02'), a.message('save', 'B14')])
  const here = store.spaces.get('bio-island-a')
  here.delete('/index.html')
  const missing = (await a.message('status')).data
  assert.equal(missing.root, false)
  assert.equal(missing.have.length, 0)
  assert.ok(missing.repair > 0)
  assert.equal((await a.message('save', 'A02')).data.have.length, 2)
  for (const url of [
    origin + '/__/auth/handler',
    origin + '/saves/guest',
    origin + '/api/login',
    'https://accounts.google.com/index.html',
  ]) {
    a.callbacks.fetch({
      request: { url, method: 'GET', mode: 'navigate' },
      respondWith: () => assert.fail('不應攔截私有請求'),
    })
  }
  a.callbacks.fetch({
    request: { url: origin + '/index.html', method: 'POST' },
    respondWith: () => assert.fail('不應攔截 POST'),
  })
  let nav
  a.callbacks.fetch({
    request: { url: origin + '/play/A02d?scene=4', method: 'GET', mode: 'navigate' },
    respondWith: (p) => (nav = p),
  })
  assert.equal(await (await nav).text(), '/index.htmla')
})
