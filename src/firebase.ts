import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

let firebaseConfig: any = null;
try {
  // Use a string template to prevent static analysis from failing if file is missing during build
  const configPath = './firebase-applet-config.json';
  firebaseConfig = await import(/* @vite-ignore */ configPath).then(m => m.default);
} catch (e) {
  console.warn("Firebase config not found. Please run set_up_firebase and accept terms.");
}

const app = firebaseConfig ? initializeApp(firebaseConfig) : null;
export const db = app ? getFirestore(app, firebaseConfig.firestoreDatabaseId) : null;
export const auth = app ? getAuth(app) : null;

export async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
