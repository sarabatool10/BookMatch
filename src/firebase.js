import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FIREBASE_CONFIG } from './config';

const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);

let auth;
try {
  // Login ko phone mein yaad rakhta hai (app band karke kholo to bhi logged in)
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  // Fast refresh ke waqt dobara initialize nahi ho sakta
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);
