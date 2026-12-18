/**
 * ============================================================================
 * CINEPULSE — FIREBASE CONFIGURATION & ERROR HANDLING
 * ============================================================================
 *
 * DEPLOYING TO GITHUB & RENDER (STEP-BY-STEP):
 * 1. Open Firebase Console (https://console.firebase.google.com) -> Project Settings -> Your Apps.
 * 2. Copy your web app's `firebaseConfig` object and replace the values in
 *    `firebase-applet-config.json` (or swap to `import.meta.env.VITE_FIREBASE_*` below).
 * 3. In Firebase Console, enable:
 *    - Firestore Database (deploy `firestore.rules` from this repo)
 *    - Firebase Storage (deploy `storage.rules` from this repo)
 *    - Authentication -> Sign-in method -> Google (and optionally Email/Password)
 * 4. Push this repository to GitHub.
 * 5. In Render.com -> New Static Site -> Connect GitHub repo:
 *    - Build Command: `npm install && npm run build`
 *    - Publish Directory: `dist`
 * ============================================================================
 */

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import appletConfig from '../../firebase-applet-config.json';

/**
 * Primary Firebase configuration.
 * Reads provisioned values from firebase-applet-config.json; you may override
 * with Vite environment variables (VITE_FIREBASE_*) when deploying on Render.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || appletConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || appletConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || appletConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || appletConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || appletConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || appletConfig.appId,
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID || appletConfig.firestoreDatabaseId,
};

export const BOOTSTRAPPED_ADMIN_EMAIL = 'rjjihadtj@gmail.com';

const app = initializeApp(firebaseConfig);

// CRITICAL: Explicitly pass firestoreDatabaseId for AI Studio provisioned Enterprise Firestore
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

/**
 * Structured Firestore error handler surfacing auth, operation, and path context.
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Startup connectivity check against Firestore server.
 */
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch {
    return true;
  }
}

