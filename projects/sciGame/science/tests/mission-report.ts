import type { Reporter, TestCase, TestResult, FullResult } from '@playwright/test/reporter'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import type { Game } from '../src/lib/catalog'
const ids = (JSON.parse(readFileSync('src/content/catalog.json', 'utf8')).games as Game[]).flatMap((g) =>
  g.missions.map((m) => m.id),
)
export default class MissionReport implements Reporter {
  private readonly complete = new Set<string>()
  onTestEnd(_test: TestCase, result: TestResult) {
    if (result.status !== 'passed') return
    for (const a of result.annotations)
      if (a.type === 'offline-win' && a.description) this.complete.add(a.description)
  }
  async onEnd(result: FullResult) {
    if (process.argv.includes('--list')) return
    const missing = ids.filter((id) => !this.complete.has(id))
    const extra = [...this.complete].filter((id) => !ids.includes(id))
    mkdirSync('test-results-offline', { recursive: true })
    writeFileSync(
      'test-results-offline/mission-report.json',
      JSON.stringify({ complete: [...this.complete].sort(), missing, extra }, null, 2),
    )
    console.log('離線成功畫面', ids.length - missing.length, '/', ids.length)
    if (missing.length || extra.length) {
      console.error('缺少任務', missing, '非目錄任務', extra)
      if (result.status === 'passed') return { status: 'failed' as const }
    }
  }
}
