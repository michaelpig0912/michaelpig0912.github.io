import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { readFile, realpath } from 'node:fs/promises'
import http from 'node:http'
import https from 'node:https'
import { networkInterfaces, tmpdir } from 'node:os'
import { extname, join, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const web = realpathSync(new URL('../web/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.wasm': 'application/wasm', '.pdf': 'application/pdf',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json'
}

export function staticHandler(root = web) {
  const base = realpathSync(root)
  return async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    }
    let path
    try {
      path = decodeURIComponent(req.url.split('?')[0])
    } catch {
      return res.writeHead(400).end()
    }
    if (path.endsWith('/')) path += 'index.html'
    const parts = path.slice(1).split('/')
    const type = types[extname(path).toLowerCase()]
    if (!type || !path.startsWith('/') || /[\\\0]/.test(path) ||
        parts.some(p => !p || p.startsWith('.'))) return res.writeHead(404).end()
    const file = join(base, ...parts)
    try {
      // No directory listings, hidden files or symlinks into other folders.
      if (await realpath(file) !== file) return res.writeHead(404).end()
      const body = await readFile(file)
      res.writeHead(200, {
        'Content-Type': type, 'Content-Length': body.length,
        'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store',
        'Permissions-Policy': 'camera=(self), microphone=()'
      })
      res.end(req.method === 'HEAD' ? undefined : body)
    } catch {
      res.writeHead(404).end()
    }
  }
}

// Select a private address only. Never bind all interfaces or a public IP.
function lanAddress() {
  const addresses = Object.entries(networkInterfaces())
    .sort(([a], [b]) => Number(/^(en|eth|wl)/.test(b)) - Number(/^(en|eth|wl)/.test(a)))
    .flatMap(([, entries]) => entries ?? [])
  const lan = addresses.find(a => a.family === 'IPv4' && !a.internal &&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
  if (!lan) throw new Error('找不到區網 IPv4 位址。請確認電腦已連上 Wi-Fi 或有線網路。')
  return lan.address
}

export function temporaryCertificate(address) {
  const dir = mkdtempSync(join(tmpdir(), 'orbit-lab-'))
  const key = join(dir, 'key.pem')
  try {
    const cert = execFileSync('openssl', [
      'req', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-x509', '-days', '7',
      '-sha256', '-subj', '/CN=Orbit Lab', '-addext', 'subjectAltName=IP:' + address,
      '-addext', 'basicConstraints=critical,CA:FALSE', '-addext', 'extendedKeyUsage=serverAuth'
    ], { stdio: ['ignore', 'pipe', 'pipe'] })
    return { key: readFileSync(key), cert }
  } catch {
    throw new Error('無法建立自簽憑證。請檢查 openssl 或改用 --cert 與 --key。')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function main() {
  const { values: { lan, port, cert, key, help } } = parseArgs({ options: {
    lan: { type: 'boolean' }, port: { type: 'string', default: '4178' },
    cert: { type: 'string' }, key: { type: 'string' }, help: { type: 'boolean' }
  } })
  if (help) return console.log('node tools/serve.mjs [--port 4178] [--lan] [--cert cert.pem --key key.pem]')
  if (!/^\d+$/.test(port) || +port < 1 || +port > 65535) throw new Error('--port 請指定 1 到 65535 的整數。')
  if (Boolean(cert) !== Boolean(key)) throw new Error('請同時指定 --cert 和 --key。')
  const host = lan ? lanAddress() : '127.0.0.1'
  let tls
  if (cert && key) {
    const keyPath = realpathSync(key)
    if (keyPath.startsWith(web + sep)) throw new Error('請將私鑰移到 web 資料夾外。')
    tls = { cert: readFileSync(cert), key: readFileSync(keyPath) }
  } else if (lan) {
    tls = temporaryCertificate(host)
  }
  const server = tls ? https.createServer(tls, staticHandler()) : http.createServer(staticHandler())
  server.on('error', e => {
    console.error(e.code === 'EADDRINUSE' ? `連接埠 ${port} 使用中，請用 --port 指定其他連接埠。` : e.message)
    process.exitCode = 1
  })
  server.listen(+port, host, () => {
    console.log(`\n${lan ? '同一區網的手機或平板' : '本機瀏覽器'}請開啟 ${tls ? 'https' : 'http'}://${host}:${port}/`)
    if (lan && !cert) {
      console.log('目前使用臨時自簽憑證。若瀏覽器顯示安全警告，請停止連線，改用受信任且符合網址的憑證。')
      console.log('node tools/serve.mjs --lan --cert /path/cert.pem --key /path/key.pem')
    }
    console.log('開啟網頁後允許相機存取。按 Control + C 停止伺服器。')
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main() } catch (e) { console.error(e.message); process.exitCode = 1 }
}
