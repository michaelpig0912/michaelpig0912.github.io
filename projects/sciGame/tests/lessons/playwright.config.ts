import { defineConfig } from '@playwright/test'
const port=Number(process.env.LESSON_PORT||19651)
const baseURL='http://127.0.0.1:'+port+'/'
const chromium=process.env.CHROME_BIN?{launchOptions:{executablePath:process.env.CHROME_BIN}}:{channel:'chrome'}
export default defineConfig({
  testDir:'.', testMatch:'*.spec.ts', timeout:110000, workers:1,
  outputDir:'../../build-cache/lesson-tests-'+port,
  webServer:{command:'cd ../.. && node tests/lessons/server.mjs',url:baseURL},
  use:{baseURL, ...(process.env.WEBKIT?{browserName:'webkit' as const}:chromium), ...(process.env.PHONE?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1210,height:868}}),
    actionTimeout:6000, screenshot:'only-on-failure', reducedMotion:'reduce'},
})
