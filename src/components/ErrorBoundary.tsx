import React from "react";
import { FIREBASE_PROJECT_ID } from "../lib/firebase";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "Terjadi kesalahan pada aplikasi.",
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("App ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      const msg = this.state.message;
      const isFirestoreDisabled =
        msg.includes("firestore.googleapis.com") ||
        msg.includes("has not been used in project") ||
        msg.includes("the client is offline") ||
        msg.includes("unavailable");
      const isPermissionDenied =
        msg.includes("permission-denied") ||
        msg.includes("Missing or insufficient permissions");

      let friendlyMessage =
        "Terjadi gangguan saat menyinkronkan data. Silakan muat ulang aplikasi.";
      if (isFirestoreDisabled) {
        friendlyMessage = `Cloud Firestore belum aktif atau database (default) belum dibuat pada project "${FIREBASE_PROJECT_ID}". Buka Firebase Console → Firestore Database → Create database, lalu publish aturan dari firestore.rules.`;
      } else if (isPermissionDenied) {
        friendlyMessage =
          `Akses Firestore ditolak oleh aturan keamanan pada project "${FIREBASE_PROJECT_ID}". Pastikan rules dari firestore.rules sudah di-publish di Firebase Console dan akun Anda sudah terverifikasi.`;
      }

      const consoleUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore`;

      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
          <div className="w-full max-w-md p-6 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                error
              </span>
            </div>
            <h1 className="font-headline text-[19px] font-bold">
              Sinkronisasi Terganggu
            </h1>
            <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              {friendlyMessage}
            </p>
            {(isFirestoreDisabled || isPermissionDenied) && (
              <a
                href={consoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                Buka Firestore Console ({FIREBASE_PROJECT_ID})
              </a>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
