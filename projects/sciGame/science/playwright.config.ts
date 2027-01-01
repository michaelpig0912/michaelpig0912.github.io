import { defineConfig } from '@playwright/test'
const accounts = process.env.BIO_ACCOUNT_TEST === '1'
const port = accounts ? '4233' : '4219'
const baseURL = 'http://127.0.0.1:' + port
export default defineConfig({
  testDir: './tests',
  testMatch: accounts ? '**/accounts.fixture.ts' : '**/*.spec.ts',
  outputDir: accounts ? 'test-results-accounts' : 'test-results',
  timeout: accounts ? 65000 : 30000,
  expect: { timeout: 4900 },
  workers: 2,
  use: {
    channel: process.env.BIO_BROWSER,
    baseURL,
    viewport: { width: 1366, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    contextOptions: { reducedMotion: 'reduce' },
  },
  webServer: {
    command: 'node tools/serve.mjs' + (accounts ? ' --account-test' : ''),
    env: { BIO_PORT: port },
    url: baseURL,
    reuseExistingServer: false,
  },
  reporter: 'list',
})
