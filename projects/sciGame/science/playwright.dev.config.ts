import { defineConfig } from '@playwright/test'
import main from './playwright.config'
const baseURL = 'http://127.0.0.1:4287'
export default defineConfig({
  ...main,
  timeout: 60000,
  use: { ...main.use, baseURL },
  webServer: { command: 'npm run dev -- --port 4287 --strictPort', url: baseURL, reuseExistingServer: true },
  outputDir: 'test-results-dev',
})
