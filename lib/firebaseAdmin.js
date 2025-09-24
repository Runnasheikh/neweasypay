import admin from "firebase-admin";

if (!admin.apps.length) {
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : null;

  if (!sa) throw new Error("FIREBASE_SERVICE_ACCOUNT not set");

  admin.initializeApp({
    credential: admin.credential.cert(sa),
  });
}

export const adminAuth = admin.auth();
