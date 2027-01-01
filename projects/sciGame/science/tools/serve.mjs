import { createServer } from 'node:http'
import { readFile, access, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname, resolve } from 'node:path'
import { spawn } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { gzipSync } from 'node:zlib'
import { chooseInterface, sameNetwork } from './network.mjs'
const fixture = process.argv.includes('--account-test')
const classroom = process.argv.includes('--classroom')
if (fixture && classroom) throw Error('測試帳號只能在本機使用。')
const root = fileURLToPath(new URL(fixture ? '../dist-account/' : '../dist/', import.meta.url))
let port = Number(process.env.BIO_PORT || (classroom ? 4188 : 4187))
const adapter = classroom ? chooseInterface(networkInterfaces(), process.env.BIO_LAN_IP) : null
if (classroom && !adapter) {
  console.error('找不到可用的教室區網。請先連上有私人 IPv4 位址的 Wi-Fi，或改用本機版。')
  process.exit(1)
}
const host = adapter?.address || '127.0.0.1'
let address = host + ':' + port,
  url = 'http://' + address + '/'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
}
await access(root + 'index.html')
const compressed = new Map()
const audit = process.argv.includes('--measure') && !classroom
let total = 0,
  requests = 0
const server = createServer(async (req, res) => {
  try {
    if (
      (adapter && !sameNetwork(adapter, req.socket.remoteAddress || '')) ||
      (req.headers.host !== address && !(host === '127.0.0.1' && req.headers.host === 'localhost:' + port))
    ) {
      res.writeHead(403)
      res.end()
      return
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405)
      res.end()
      return
    }
    const u = new URL(req.url, url)
    if (u.origin !== url.slice(0, -1)) throw Error('unexpected origin')
    let pathname = decodeURIComponent(u.pathname)
    if (pathname.includes('/.') || pathname.includes('\\') || pathname.includes('\0'))
      throw Error('not found')
    if (!extname(pathname)) pathname = '/index.html'
    const file = resolve(root, '.' + pathname),
      ext = extname(file)
    const type = types[ext]
    if (!file.startsWith(root) || !type) throw Error('not found')
    const info = await stat(file)
    if (!info.isFile()) throw Error('not a file')
    const headers = {
      'Content-Type': type,
      'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'X-Frame-Options': 'SAMEORIGIN',
    }
    const compress = /(?:javascript|text\/|svg|json)/.test(type)
    if (compress) headers['Vary'] = 'Accept-Encoding'
    let data
    if (compress && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      headers['Content-Encoding'] = 'gzip'
      const prior = compressed.get(file)
      if (prior?.stamp === info.mtimeMs) data = prior.data
      else {
        data = gzipSync(await readFile(file), { level: 7 })
        compressed.set(file, { data, stamp: info.mtimeMs })
      }
    } else data = await readFile(file)
    if (audit && req.method === 'GET') {
      total += data.byteLength
      requests++
      console.log('PAYLOAD', requests, total)
    }
    res.writeHead(200, { ...headers, 'Content-Length': data.byteLength })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
})
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? '這個連接埠已使用。請檢查是否已開啟遊戲。' : e)
  process.exitCode = 1
})
server.listen(port, host, () => {
  // A zero port lets the OS reserve a distinct loopback address for each browser test.
  if (port === 0) {
    port = server.address().port
    address = host + ':' + port
    url = 'http://' + address + '/'
  }
  console.log('自然探險島 ' + url + '　按 Control + C 停止' + (adapter ? '分享。' : '本機伺服器。'))
  if (adapter) console.log('教室區網模式，僅分享公開遊戲。請確認同一網段的裝置可互通。課後請關閉此視窗。')
  if (process.argv.includes('--open') && process.platform === 'darwin')
    spawn('/usr/bin/open', [url], { stdio: 'ignore' })
})
