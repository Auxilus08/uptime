import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { env } from '~/env';

let adminApp: App | null = null;

// Only initialize if we have the required credentials
if (env.FIREBASE_PRIVATE_KEY && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PROJECT_ID) {
  if (getApps().length === 0) {
    adminApp = initializeApp({
      credential: cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
  } else {
    adminApp = getApps()[0]!;
  }
}

export const adminAuth = adminApp ? getAuth(adminApp) : null;
export const adminFirestore = adminApp ? getFirestore(adminApp) : null;

export default adminApp;
