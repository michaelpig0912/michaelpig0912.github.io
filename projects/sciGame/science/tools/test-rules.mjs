import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import { strict as assert } from 'node:assert'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  setLogLevel,
} from 'firebase/firestore'

const projectId = 'demo-bio-island',
  host = '127.0.0.1',
  port = 8186
const rules = await readFile('firestore.rules', 'utf8')
const jar = process.env.BIO_EMULATOR_JAR
// No production fallback, even if a shell has an authenticated Firebase CLI.
if (process.env.FIRESTORE_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST !== host + ':' + port)
  throw Error('Only the local test emulator on 127.0.0.1:8186 is allowed')
if (!jar && !process.env.FIRESTORE_EMULATOR_HOST)
  throw Error('請使用 demo-bio-island 的本機模擬器，或設定 BIO_EMULATOR_JAR。')
let server,
  ready = false,
  output = '',
  env,
  checks = 0
const permit = async (job) => {
  const v = await assertSucceeds(job)
  checks++
  return v
}
const deny = async (job) => {
  await assertFails(job)
  checks++
}
try {
  if (jar) {
    server = spawn(
      process.env.BIO_JAVA || 'java',
      [
        '-jar',
        jar,
        '--host',
        host,
        '--port',
        String(port),
        '--rules',
        'firestore.rules',
        '--project_id',
        projectId,
        '--single_project_mode',
        'true',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    )
    for (const src of [server.stdout, server.stderr])
      src.on('data', (data) => {
        output = (output + data).slice(-9500)
        if (/Dev App Server is now running|API endpoint:|running at:/i.test(output)) ready = true
      })
    server.on('error', (err) => {
      output = String(err)
    })
    for (let i = 0; i < 120 && !ready && server.exitCode === null; i++) await delay(125)
    if (!ready) throw Error('Local emulator failed to start. ' + output.slice(-1400))
  }
  setLogLevel('silent')
  env = await initializeTestEnvironment({ projectId, firestore: { host, port, rules } })
  await env.clearFirestore()
  const context = (uid, provider = 'google.com') =>
    env
      .authenticatedContext(uid, {
        email_verified: true,
        firebase: { sign_in_provider: provider, identities: {} },
      })
      .firestore()
  const a = context('alice'),
    b = context('bob'),
    email = context('alice', 'password'),
    guest = env.unauthenticatedContext().firestore()
  const ref = (who, id = 'alice') => doc(who, 'saves', id)
  const empty = { generation: 'a'.repeat(32), schema: 1, found: [], badges: [] }
  await deny(setDoc(ref(guest), empty))
  await deny(setDoc(ref(email), empty))
  await deny(setDoc(ref(b), empty))
  await deny(setDoc(ref(a), { ...empty, found: ['B02a'] }))
  await deny(setDoc(ref(a), { ...empty, displayName: 'test' }))
  await deny(setDoc(ref(a), { ...empty, generation: 'bad' }))
  await permit(setDoc(ref(a), empty))
  await permit(getDoc(ref(a)))
  for (const user of [guest, b, email]) {
    await deny(getDoc(ref(user)))
    await deny(updateDoc(ref(user), { found: ['A02a'] }))
    await deny(deleteDoc(ref(user)))
  }
  await deny(getDocs(collection(a, 'saves')))
  await deny(setDoc(doc(a, 'scores', 'alice'), empty))
  await deny(setDoc(doc(a, 'saves', 'alice', 'sessions', 'id'), empty))
  await permit(
    updateDoc(ref(a), {
      generation: empty.generation,
      found: arrayUnion('A02d', 'feeding'),
      badges: arrayUnion('again', 'hello'),
    }),
  )
  await permit(updateDoc(ref(a), { found: arrayUnion('feeding', 'B14a') }))
  const read = await permit(getDoc(ref(a)))
  assert.equal(read.data().found.length, 3)
  for (const diff of [
    { schema: 2 },
    { found: [] },
    { badges: ['hello'] },
    { generation: 'b'.repeat(32) },
    { email: 'omitted' },
    { password: 'test' },
    { found: 'A02d' },
    { found: ['A02d', 'B14a', 'feeding', 'A02d'] },
    { found: arrayUnion('unknown') },
    { badges: arrayUnion('unknown') },
    { found: Array(113).fill('A01a') },
    { badges: Array(17).fill('hello') },
  ]) {
    await deny(updateDoc(ref(a), diff))
  }
  await permit(setDoc(ref(b, 'bob'), empty))
  await permit(deleteDoc(ref(a)))
  // Updating a missing document must not recreate it.
  await assert.rejects(updateDoc(ref(a), { found: arrayUnion('A02d') }))
  checks++
  assert.equal((await permit(getDoc(ref(a)))).exists(), false)
  await permit(setDoc(ref(a), { ...empty, generation: 'b'.repeat(32) }))
  await deny(updateDoc(ref(a), { generation: empty.generation, found: arrayUnion('B14a') }))
  assert.deepEqual((await permit(getDoc(ref(a)))).data().found, [])
  await permit(deleteDoc(ref(a)))
  console.log('本機 Firestore 規則已通過 ' + checks + ' 項讀寫與刪除檢查。')
} finally {
  await env?.cleanup()
  if (server && server.exitCode === null) {
    const stopped = once(server, 'exit').catch(() => {})
    server.kill('SIGTERM')
    const timer = setTimeout(() => {
      server.kill('SIGKILL')
    }, 5000)
    await stopped
    clearTimeout(timer)
  }
}
