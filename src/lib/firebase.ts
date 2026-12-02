import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseAppletConfig from "../../firebase-applet-config.json";

function cleanEnv(value: string | undefined): string {
  const trimmed = (value ?? "").trim();
  if (
    !trimmed ||
    trimmed.startsWith("isi_") ||
    trimmed === "project-id" ||
    trimmed.startsWith("project-id.") ||
    trimmed.includes("YOUR_")
  ) {
    return "";
  }
  return trimmed;
}

const firebaseConfig = {
  apiKey:
    firebaseAppletConfig.apiKey ||
    cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain:
    firebaseAppletConfig.authDomain ||
    cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId:
    firebaseAppletConfig.projectId ||
    cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket:
    firebaseAppletConfig.storageBucket ||
    cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId:
    firebaseAppletConfig.messagingSenderId ||
    cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId:
    firebaseAppletConfig.appId ||
    cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID),
};

const requiredConfig = ["apiKey", "authDomain", "projectId", "appId"] as const;
const missingConfig = requiredConfig.filter((key) => !firebaseConfig[key]);
if (missingConfig.length > 0) {
  throw new Error(
    `Konfigurasi Firebase belum lengkap: ${missingConfig.join(", ")}. Periksa file .env atau firebase-applet-config.json.`,
  );
}

const app = initializeApp(firebaseConfig);

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

const databaseId =
  (firebaseAppletConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  cleanEnv(import.meta.env.VITE_FIREBASE_DATABASE_ID);

export const auth = getAuth(app);
export const db = databaseId
  ? getFirestore(app, databaseId)
  : getFirestore(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: "select_account" });

export function formatFirebaseAuthError(
  error: unknown,
  mode: "login" | "register" | "google" | "reset",
): string {
  const code =
    error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "";

  const host =
    typeof window !== "undefined" && window.location?.hostname
      ? window.location.hostname
      : "domain ini";

  const messages: Record<string, string> = {
    "auth/invalid-credential":
      "Email atau kata sandi salah, atau akun belum terdaftar di project Firebase ini.",
    "auth/user-not-found": "Akun tidak ditemukan.",
    "auth/wrong-password": "Email atau kata sandi salah.",
    "auth/invalid-email": "Format email tidak valid.",
    "auth/user-disabled": "Akun ini telah dinonaktifkan.",
    "auth/email-already-in-use": "Email sudah terdaftar. Silakan masuk.",
    "auth/weak-password": "Kata sandi terlalu lemah (minimal 6 karakter).",
    "auth/too-many-requests":
      "Terlalu banyak percobaan gagal. Tunggu beberapa saat lalu coba lagi.",
    "auth/network-request-failed":
      "Koneksi internet bermasalah atau terblokir. Periksa jaringan Anda.",
    "auth/popup-closed-by-user": "Jendela login ditutup sebelum selesai.",
    "auth/cancelled-popup-request":
      "Permintaan login dibatalkan karena ada jendela login lain yang terbuka.",
    "auth/popup-blocked":
      "Popup login diblokir oleh browser. Izinkan popup untuk situs ini atau buka aplikasi di tab baru.",
    "auth/unauthorized-domain": `Domain "${host}" belum ditambahkan ke Authorized domains di Firebase Authentication.`,
    "auth/operation-not-allowed":
      mode === "google"
        ? "Metode login Google belum diaktifkan di Firebase Console (Authentication → Sign-in method)."
        : "Metode login Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method).",
    "auth/account-exists-with-different-credential":
      "Email ini sudah terdaftar dengan metode login lain. Coba masuk menggunakan email & kata sandi.",
    "auth/invalid-api-key":
      "API Key Firebase tidak valid. Periksa konfigurasi Firebase.",
    "auth/app-not-authorized":
      "Aplikasi ini belum diizinkan menggunakan Firebase Authentication.",
  };

  if (code && messages[code]) {
    return messages[code];
  }

  if (error instanceof Error && !code && error.message) {
    return error.message;
  }

  const fallbackByMode: Record<typeof mode, string> = {
    login: "Login gagal. Periksa email, kata sandi, dan pengaturan Firebase.",
    register: "Registrasi gagal. Silakan coba lagi.",
    google: "Login Google gagal. Silakan coba lagi.",
    reset: "Gagal mengirim email reset kata sandi.",
  };

  return code ? `${fallbackByMode[mode]} (${code})` : fallbackByMode[mode];
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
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
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
