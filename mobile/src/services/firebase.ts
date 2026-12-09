import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  type Firestore,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyDJXyBAS93xXBGspICbqn8rQKHiunDXaog',
  authDomain: 'sakhicare-a5f11.firebaseapp.com',
  projectId: 'sakhicare-a5f11',
  storageBucket: 'sakhicare-a5f11.firebasestorage.app',
  messagingSenderId: '929068375383',
  appId: '1:929068375383:web:945d8db3b153d047a2f212',
  measurementId: 'G-GP0XWWD66M',
};

let authInstance: FirebaseAuth.Auth | null = null;
let firestoreInstance: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(firebaseConfig);
}

/**
 * Initializes Firebase Auth using React Native AsyncStorage persistence when
 * running in Metro/RN, falling back safely in web/test environments.
 */
export function getFirebaseAuth(): FirebaseAuth.Auth {
  if (authInstance) return authInstance;
  const app = getFirebaseApp();
  try {
    const getRNPersistence = (
      FirebaseAuth as unknown as {
        getReactNativePersistence?: (
          storage: typeof AsyncStorage,
        ) => FirebaseAuth.Persistence;
      }
    ).getReactNativePersistence;

    if (typeof getRNPersistence === 'function') {
      authInstance = FirebaseAuth.initializeAuth(app, {
        persistence: getRNPersistence(AsyncStorage),
      });
      return authInstance;
    }
  } catch {
    // Already initialized (hot reload) or unsupported persistence
  }
  authInstance = FirebaseAuth.getAuth(app);
  return authInstance;
}

/**
 * Initializes Cloud Firestore with memory-only cache so local encrypted SQLite
 * remains the single offline source of truth (avoids double-caching clinical PHI).
 */
export function getFirebaseDb(): Firestore {
  if (firestoreInstance) return firestoreInstance;
  const app = getFirebaseApp();
  try {
    firestoreInstance = initializeFirestore(app, {
      localCache: memoryLocalCache(),
    });
  } catch {
    firestoreInstance = getFirestore(app);
  }
  return firestoreInstance;
}
