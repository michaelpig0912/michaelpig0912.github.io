// Separate artifact, never an alternate login method in the released application.
import { spawnSync } from 'node:child_process'
import { build } from 'vite'
import { resolve } from 'node:path'
const demo = {
  VITE_FIREBASE_API_KEY: 'demo-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo-bio-island.firebaseapp.com',
  VITE_FIREBASE_APP_ID: '1:1001:web:demo',
  VITE_FIREBASE_PROJECT_ID: 'demo-bio-island',
}
if (
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== '127.0.0.1:9098' ||
  process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8186'
) {
  throw Error(
    "請透過 firebase emulators:exec --project demo-bio-island --only auth,firestore 'npm run test:accounts' 執行",
  )
}
Object.assign(process.env, demo)
await build({
  mode: 'account-test',
  envFile: false,
  logLevel: 'error',
  build: { outDir: 'dist-account', emptyOutDir: true },
})
function run(args) {
  const result = spawnSync(process.execPath, args, {
    stdio: 'inherit',
    env: { ...process.env, BIO_ACCOUNT_TEST: '1' },
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}
run(['tools/offline.mjs', '--account-test'])
run([resolve('node_modules/@playwright/test/cli.js'), 'test', '--workers=1', '--max-failures=1'])
