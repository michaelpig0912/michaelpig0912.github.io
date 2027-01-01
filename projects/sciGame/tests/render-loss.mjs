// Exercise both disabled acceleration on first load and a lost context mid-play.
// Leave timers untouched and measure actual camera changes and rendered pixels.
import { chromium, webkit, expect } from '@playwright/test'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { staticHandler } from '../orbit-lab/tools/serve.mjs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const host = createServer(staticHandler('build-cache/pages')).listen(0, '127.0.0.1')
await once(host, 'listening')
const live = process.argv.includes('--live')
const base = live
  ? 'https://michaelpig0912.github.io/sideProject/sciGame/'
  : 'http://127.0.0.1:' + host.address().port + '/sideProject/sciGame/'
const dir = 'build-cache/render-loss'
await mkdir(dir, { recursive: true })
try {
  for (const [type, loss] of [
    [chromium, true],
    [chromium, false],
    [webkit, false],
  ]) {
    const browser = await type.launch(
      type === chromium ? { args: [loss ? '--enable-unsafe-swiftshader' : '--disable-webgl'] } : {},
    )
    const p = await browser.newPage({
      viewport: { width: 1128, height: 784 },
      deviceScaleFactor: 1.25,
      locale: 'zh-TW',
    })
    p.setDefaultTimeout(live ? 60000 : 17000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    if (!loss)
      await p.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...params) {
          if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null
          return original.call(this, type, ...params)
        }
      })
    try {
      for (const [key, round] of [
        ['fab', 'warm-5'],
        ['compute', 'main-1'],
      ]) {
        const id = key + '-' + type.name() + (loss ? '-lost' : '-blank')
        await p.goto(base + '#' + key + '/stages', { waitUntil: 'domcontentloaded' })
        const scope = p.frameLocator('#screen iframe')
        await scope.locator('[data-round="' + round + '"]').click()
        await scope.locator('#modal.show [data-i].on').click()
        await scope.locator('body[data-state="playing"]').waitFor()
        const f = p.frames().find((x) => x.parentFrame())
        const original = await f.evaluate(() => [
          G.i,
          G.inWarm,
          R.domElement.dataset.renderer,
          document.querySelector('#side h2').textContent,
        ])
        assert.equal(original[2], loss ? 'webgl' : 'canvas')
        if (loss) {
          const request = await f.evaluate(() => {
            const ext = R.getContext().getExtension('WEBGL_lose_context')
            if (!ext) return false
            ext.loseContext()
            return true
          })
          assert.equal(request, true)
        }
        const target = f.locator('#view canvas[data-renderer=canvas]')
        await target.waitFor()
        const sample = async () =>
          f.evaluate(async () => {
            const c = document.querySelector('#view canvas[data-renderer=canvas]')
            const bbox = c.getBoundingClientRect(),
              input = R.domElement.getBoundingClientRect()
            const times = []
            for (let i = 0; i < 13; i++) times.push(await new Promise((r) => requestAnimationFrame(r)))
            const px = new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer)
            let colors = new Set(),
              samples = []
            for (let i = 0; i < px.length; i += 73) {
              colors.add(px[i])
              samples.push(px[i])
            }
            return {
              frameDelta: Math.round(
                times
                  .slice(1)
                  .map((t, i) => t - times[i])
                  .sort((a, b) => a - b)[6],
              ),
              width: c.width,
              height: c.height,
              miss: Math.max(...['x', 'y', 'height', 'width'].map((k) => Math.abs(bbox[k] - input[k]))),
              colors: colors.size,
              theta: orbT.th,
              samples,
              game: [G.i, G.inWarm, document.querySelector('#side h2').textContent],
            }
          })
        const a = await sample()
        const checkCorners = async () => {
          if (key !== 'fab') return
          const max = await f.evaluate(() => {
            const points = []
            for (const x of [-2, 36])
              for (const y of [-0.2, 0.7])
                for (const z of [-7, 7]) {
                  const p = new THREE.Vector3(x, y, z).project(cam)
                  points.push(Math.abs(p.x), Math.abs(p.y))
                }
            return Math.max(...points)
          })
          assert(max < 0.972, '柱子森林的起始鏡頭會裁切桌面 ' + max)
        }
        await checkCorners()
        const box = await f.locator('#view').boundingBox()
        const x = box.x + box.width * 0.45,
          y = box.y + box.height * 0.38
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.mouse.move(x + 96, y + 22, { steps: 6 })
        await p.mouse.up()
        const b = await sample()
        assert(
          a.colors >= 5 && b.colors >= 5 && a.miss < 1 && b.miss < 1,
          JSON.stringify([a.colors, b.colors, a.miss, b.miss]),
        )
        assert(Math.abs(a.theta - b.theta) > 0.025, id + ' could not move camera')
        assert(a.samples.filter((c, i) => c !== b.samples[i]).length > 20, 'static frame')
        await p.setViewportSize({ width: 390, height: 844 })
        const c = await sample()
        assert(
          c.colors >= 5 && c.miss < 1 && c.width !== b.width,
          id + ' invalid after resize ' + JSON.stringify([c.colors, c.miss, c.width, b.width]),
        )
        assert.deepEqual(c.game, [original[0], original[1], original[3]])
        await p.screenshot({ path: dir + '/' + id + '.png', scale: 'css' })
        if (key === 'compute') {
          const panel = f.locator('#side details').filter({ hasText: '撥天珠、加減地珠' })
          if (!(await panel.evaluate((node) => node.open))) await panel.locator('summary').click()
          await f.getByRole('button', { name: '十位加一顆地珠', exact: true }).click()
          await expect(f.locator('#abV')).toHaveText('10')
          await f.getByRole('button', { name: '個位目前 0，撥入天珠', exact: true }).click()
          await expect(f.locator('#abV')).toHaveText('15')
        } else {
          await f.locator('#wThrow').click()
          await expect(f.locator('#wThrow')).toBeDisabled()
          await expect(f.locator('#wSub')).toBeEnabled({ timeout: 25000 })
        }
        console.log(
          id,
          'colors',
          c.colors,
          'frame interval',
          a.frameDelta,
          c.frameDelta,
          'ms',
          'hit areas aligned',
        )
        await p.setViewportSize({ width: 1128, height: 784 })
      }
      assert.deepEqual(errors, [])
    } finally {
      await browser.close()
    }
  }
} finally {
  host.close()
}
