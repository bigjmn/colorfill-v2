import { initializeApp, getApps, cert } from 'firebase-admin/app'
import { getFirestore, Firestore } from "firebase-admin/firestore"

let adminFirestore: Firestore | null = null

try {
  const serviceAccount = process.env.FIREBASE_SECRET_KEY
    ? JSON.parse(process.env.FIREBASE_SECRET_KEY)
    : undefined;

  const firebaseAdminConfig = serviceAccount ? {
      credential: cert(serviceAccount)
  } : undefined;

  if (!getApps().length && firebaseAdminConfig) {
      initializeApp(firebaseAdminConfig)
  }

  if (getApps().length) {
    adminFirestore = getFirestore()
  }
} catch (error) {
  console.warn('Firebase Admin initialization skipped:', error)
}

export { adminFirestore }