// Compare the deployed responses to the files that were intended for Docker.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { relative, sep } from 'node:path'

const base = new URL(process.argv[2] || 'http://127.0.0.1:18974/')
const root = fileURLToPath(new URL('../web/', import.meta.url))
const files = await readdir(root, { recursive: true, withFileTypes: true })
const mime = {
  js: /^(application|text)\/javascript/, css: /^text\/css/, html: /^text\/html/,
  wasm: /^application\/wasm/, pdf: /^application\/pdf/, jpg: /^image\/jpeg/, svg: /^image\/svg\+xml/
}
const get = path => fetch(new URL(path, base), { redirect: 'error', signal: AbortSignal.timeout(12000) })
let checked = 0
for (const file of files) {
  if (!file.isFile() || file.name.startsWith('.')) continue
  const path = relative(root, file.parentPath + sep + file.name).split(sep).join('/')
  const response = await get(path === 'index.html' ? './' : path)
  assert.equal(response.status, 200, path)
  const type = mime[path.split('.').at(-1)]
  if (type) assert.match(response.headers.get('content-type') ?? '', type, path)
  const source = await readFile(new URL('../web/' + path, import.meta.url))
  assert.ok(source.equals(Buffer.from(await response.arrayBuffer())), 'Unexpected contents of ' + path)
  checked++
}
for (const path of ['compose.yaml', 'README.md', 'output/tailscale-phone.png', 'tools/serve.mjs']) {
  const response = await get(path)
  await response.body?.cancel()
  assert.equal(response.status, 404, path)
}
console.log(base.origin, checked, 'web files matched including A4 cards and WASM, non-web files excluded')
