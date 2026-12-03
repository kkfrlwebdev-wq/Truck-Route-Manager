import { auth } from '@/firebase-config.js'
import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut
} from 'firebase/auth'

class GoogleAuthOperations {
  constructor({
    saveCredentialsInLocalStorage = true,
    authCredentialLocalStorageKey = 'authCredential'
  } = {}) {
    this.saveCredentialsInLocalStorage = saveCredentialsInLocalStorage
    this.authCredentialLocalStorageKey = authCredentialLocalStorageKey
  }

  async loginWithGoogleAccountPopup() {
    if (Capacitor.isNativePlatform()) {
      const nativeResult = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true })
      const idToken = nativeResult.credential?.idToken
      if (!idToken) throw new Error('Не вдалося отримати токен Google. Спробуйте ще раз.')
      const credential = GoogleAuthProvider.credential(idToken)
      const loginResult = await signInWithCredential(auth, credential)
      return loginResult.user
    }

    const provider = new GoogleAuthProvider()
    const loginResult = await signInWithPopup(auth, provider)
    return loginResult.user
  }

  async logout() {
    if (Capacitor.isNativePlatform()) await FirebaseAuthentication.signOut()
    await signOut(auth)
    localStorage.removeItem(this.authCredentialLocalStorageKey)
    return true
  }

}

export default new GoogleAuthOperations(import.meta.VITE_SAVE_CREDENTIALS_IN_LOCAL_STORE)
