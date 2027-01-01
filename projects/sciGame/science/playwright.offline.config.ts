import { defineConfig } from '@playwright/test'
import standard from './playwright.config'
// Run the same gameplay scripts against a completely installed, disconnected site.
process.env.BIO_OFFLINE_GAMES = '1'
export default defineConfig({
  ...standard,
  testMatch:
    /\/(cells|diversity|ecology|first|genes|nutrition|reproduction|systems|island|[CDEFX]\d{2})\.spec\.ts$/,
  outputDir: 'test-results-offline',
  timeout: 90000,
  fullyParallel: true,
  webServer: undefined,
  reporter: [['list'], ['./tests/mission-report.ts']],
})
