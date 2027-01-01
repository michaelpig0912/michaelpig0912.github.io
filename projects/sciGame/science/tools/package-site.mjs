import { readFile, readdir, stat, mkdir, rename } from 'node:fs/promises'
import { resolve, join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
const dir = resolve('dist')
const dest = resolve('發行檔')
const sw = await readFile(join(dir, 'sw.js'), 'utf8')
const match = sw.match(/^const BUILD\s*=\s*(.+?);?\n/)
if (!match) throw Error('找不到離線版號，請先 npm run build')
const config = JSON.parse(match[1])
for (const [url, expected] of Object.entries(config.files)) {
  const data = await readFile(join(dir, url))
  if (createHash('sha256').update(data).digest('hex') !== expected.hash || data.length !== expected.bytes)
    throw Error('請重新建置 ' + url)
}
const assets = []
async function scan(folder) {
  for (const f of await readdir(folder, { withFileTypes: true })) {
    if (f.name.startsWith('.')) continue
    const path = join(folder, f.name)
    if (f.isDirectory()) {
      await scan(path)
      continue
    }
    const name = relative(dir, path)
    if (
      !f.isFile() ||
      !name.match(
        /^(assets\/|art\/|fonts\/|icons\/|sw\.js$|index\.html$|credits\.txt$|island\.webmanifest$|_headers$)/,
      )
    )
      throw Error('非公開靜態資源 ' + name)
    if ((await stat(path)).size > 25000000) throw Error('檔案過大 ' + name)
    assets.push(name)
  }
}
await scan(dir)
if (assets.length > 1000 || !assets.includes('index.html') || !assets.includes('sw.js'))
  throw Error('檔案清單不適合直接上傳')
const variant = assets.some((name) => name.startsWith('assets/cloud-')) ? '登入版' : '訪客版'
await mkdir(dest, { recursive: true })
const tmp = join(dest, '.website-' + process.pid + '.zip')
const output = join(dest, 'BioArcade-' + variant + '.zip')
for (const [cmd, args] of [
  ['zip', ['-q', '-X', tmp, ...assets.sort()]],
  ['unzip', ['-tq', tmp]],
]) {
  const r = spawnSync(cmd, args, { cwd: dir, encoding: 'utf8' })
  if (r.error || r.status !== 0) throw r.error || Error(r.stderr || r.stdout)
}
await rename(tmp, output)
console.log('發行檔', output, config.version, assets.length, 'files', (await stat(output)).size, 'bytes')
