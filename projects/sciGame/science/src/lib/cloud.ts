// This module is dynamically loaded. A visitor never initializes Firebase.
import { initializeApp } from 'firebase/app'
import {
  initializeAuth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  deleteUser,
  reauthenticateWithPopup,
} from 'firebase/auth'
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  runTransaction,
  getDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
} from 'firebase/firestore/lite'
import type { Save } from './progress'
import { mergeSave } from './progress'

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})
const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
})
const db = getFirestore(app)
// Compiled out of production. Tests are restricted to a demo project on loopback.
if (import.meta.env.MODE === 'account-test') {
  if (app.options.projectId !== 'demo-bio-island' || location.hostname !== '127.0.0.1')
    throw Error('Local demo only')
  connectAuthEmulator(auth, 'http://127.0.0.1:9098', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8186)
}
const ref = (uid: string) => doc(db, 'saves', uid)
const provider = () => {
  const p = new GoogleAuthProvider()
  p.setCustomParameters({ prompt: 'select_account' })
  return p
}
export function hint(uid: string) {
  const user = auth.currentUser
  if (!user || user.uid !== uid || !user.email) return ''
  const [name, host] = user.email.split('@')
  return name.slice(0, 2) + '•••@' + host
}
export const login = async () => (await signInWithPopup(auth, provider())).user.uid
export async function logout() {
  await auth.authStateReady()
  await signOut(auth)
}
export async function isUser(uid: string) {
  await auth.authStateReady()
  return auth.currentUser?.uid === uid
}
function checked(uid: string) {
  if (auth.currentUser?.uid !== uid) throw Error('請重新登入。')
  return auth.currentUser
}
export async function start(uid: string, known: string | undefined, newId: string): Promise<Save> {
  checked(uid)
  return runTransaction(db, async (tx) => {
    const r = ref(uid),
      snap = await tx.get(r)
    if (snap.exists()) {
      const save = snap.data() as Save
      if (known && known !== save.generation) throw Error('這台裝置的副本已過期，已停止自動上傳。')
      return save
    }
    if (known) throw Error('原存檔已刪除，請勿將舊副本上傳。')
    const save = mergeSave(newId)
    tx.set(r, save)
    return save
  })
}
export async function syncProfile(uid: string, save: Save, items: string[], repair = false): Promise<Save> {
  checked(uid)
  const r = ref(uid)
  if (items.length || repair) {
    await updateDoc(r, {
      generation: save.generation,
      ...(items.length ? { found: arrayUnion(...items) } : {}),
      ...(save.badges.length ? { badges: arrayUnion(...save.badges) } : {}),
    })
  }
  const result = await getDoc(r)
  if (!result.exists() || save.generation !== result.data().generation)
    throw Error('這份存檔已在別處刪除或重設，已停止上傳。')
  return result.data() as Save
}
export async function erase(uid: string, freeze: () => Promise<void>) {
  const user = checked(uid)
  await reauthenticateWithPopup(user, provider())
  checked(uid)
  await deleteDoc(ref(uid))
  await freeze()
  try {
    await deleteUser(user)
  } catch {
    throw Error('雲端存檔已刪除，登入身分尚未移除。請在此頁再試一次。')
  }
}
