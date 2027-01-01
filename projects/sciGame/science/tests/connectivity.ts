import { test as base } from '@playwright/test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
// Stop a dedicated HTTP server in every engine. Playwright WebKit's offline
// switch and request interception can preempt the worker even for cached URLs.
// Only the browser's onLine flag needs a separate signal on that engine.
type Station = { url: string; stop: () => Promise<void> }
export const offlineTest = base.extend<{ station: Station; disconnect: () => Promise<void> }>({
  station: async ({}, use) => {
    const server = spawn(process.execPath, ['tools/serve.mjs'], {
      env: { ...process.env, BIO_PORT: '0' },
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    async function stop() {
      if (server.exitCode === null && !server.killed) {
        const exit = once(server, 'exit')
        server.kill()
        await exit
      }
    }
    const lines = createInterface({ input: server.stdout })
    try {
      const [ready] = await Promise.race([
        once(lines, 'line'),
        once(server, 'exit').then(() => {
          throw Error('無法啟動獨立離線測試伺服器。')
        }),
      ])
      const url = String(ready).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
      if (!url) throw Error('無法解析測試伺服器的網址。')
      await use({ url, stop })
    } finally {
      lines.close()
      await stop()
    }
  },
  baseURL: async ({ station }, use) => use(station.url),
  disconnect: async ({ station, context, browserName }, use) => {
    await use(async () => {
      await station.stop()
      if (browserName === 'webkit')
        await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }))
      else await context.setOffline(true)
    })
  },
})
