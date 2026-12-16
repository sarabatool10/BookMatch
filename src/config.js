export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyB1kmgtqKexCDqcvDuY_-fHZDHbzWl_FjE',
  authDomain: 'bookmatch-f6f2f.firebaseapp.com',
  projectId: 'bookmatch-f6f2f',
  storageBucket: 'bookmatch-f6f2f.firebasestorage.app',
  messagingSenderId: '273039708592',
  appId: '1:273039708592:web:907c3866d626efd6eac675',
  measurementId: 'G-VE8LFHTR4W',
};

export const GOOGLE_BOOKS_API_KEY = 'AIzaSyA6JjL9IV5spkCBkSpxuTGR2ZWk3y-TATg';

export const isFirebaseConfigured = () =>
  !!FIREBASE_CONFIG.apiKey &&
  !FIREBASE_CONFIG.apiKey.startsWith('YOUR_') &&
  !FIREBASE_CONFIG.projectId.startsWith('YOUR_');
