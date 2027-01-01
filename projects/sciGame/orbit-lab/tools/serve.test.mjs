import assert from 'node:assert/strict'
import { X509Certificate } from 'node:crypto'
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import http from 'node:http'
import https from 'node:https'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { staticHandler, temporaryCertificate } from './serve.mjs'

const host = '127.0.0.1'
async function fixture(t, tls) {
  const dir = await mkdtemp(join(tmpdir(), 'orbit-server-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const web = join(dir, 'web')
  await mkdir(join(web, 'assets'), { recursive: true })
  await writeFile(join(web, 'index.html'), 'Orbit')
  await writeFile(join(dir, 'private.js'), 'outside')
  await symlink(join(dir, 'private.js'), join(web, 'link.js'))
  const server = tls ? https.createServer(tls, staticHandler(web)) : http.createServer(staticHandler(web))
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, host, resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const port = server.address().port
  function request(path, method = 'GET') {
    const client = tls ? https : http
    return new Promise((resolve, reject) => {
      client.request({ host, port, path, method, ca: tls?.cert }, response => {
        let body = ''
        response.on('data', chunk => { body += chunk })
        response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body }))
      }).on('error', reject).end()
    })
  }
  return { web, request }
}

test('首頁、靜態資源、中文檔名與 MIME', async t => {
  const { web, request } = await fixture(t)
  assert.equal((await request('/?test=1')).body, 'Orbit')
  assert.equal((await request('/index.html', 'HEAD')).body, '')
  assert.equal((await request('/', 'POST')).status, 405)
  for (const [ext, mime] of Object.entries({
    js: 'text/javascript', wasm: 'application/wasm', svg: 'image/svg+xml',
    jpg: 'image/jpeg', pdf: 'application/pdf'
  })) {
    const name = '地球.' + ext
    await writeFile(join(web, 'assets', name), 'contents')
    const res = await request('/assets/' + encodeURIComponent(name))
    assert.equal(res.body, 'contents')
    assert.equal(res.headers['content-type'].split(';')[0], mime)
  }
})

test('拒絕越界路徑、隱藏檔、私鑰、符號連結及錯誤編碼', async t => {
  const { web, request } = await fixture(t)
  await writeFile(join(web, '.hidden.js'), 'hidden')
  await writeFile(join(web, 'secret.pem'), 'unavailable')
  for (const path of ['/../private.js', '/%2e%2e%2fprivate.js', '/..%5cprivate.js',
    '/.hidden.js', '/secret.pem', '/link.js', '/assets/', '/missing.html']) {
    assert.equal((await request(path)).status, 404, path)
  }
  assert.equal((await request('/%ZZ')).status, 400)
})

test('只在回環位址測試臨時 HTTPS 憑證和 IPv4 SAN', async t => {
  const tls = temporaryCertificate(host)
  assert.equal(new X509Certificate(tls.cert).checkIP(host), host)
  const { request } = await fixture(t, tls)
  assert.equal((await request('/')).body, 'Orbit')
})
