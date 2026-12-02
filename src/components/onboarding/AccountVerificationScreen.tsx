
import React, { useEffect, useState } from "react";
import { reload, sendEmailVerification } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { UserProfile } from "../../types/finance";
import { AuthShell } from "./AuthShell";

interface AccountVerificationScreenProps {
  userProfile: UserProfile;
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  onVerified: () => void;
}

export const AccountVerificationScreen: React.FC<
  AccountVerificationScreenProps
> = ({
  userProfile,
  darkMode,
  onToggleTheme,
  onBack,
  onVerified,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => {
      setSecondsLeft((value) => value - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleCheckVerification = async () => {
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error(
          "Sesi akun tidak ditemukan. Silakan login kembali."
        );
      }

      await reload(user);

      if (!auth.currentUser?.emailVerified) {
        setError(
          "Email belum diverifikasi. Silakan buka tautan verifikasi yang dikirim ke email kamu."
        );
        return;
      }

      await auth.currentUser.getIdToken(true);
      onVerified();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memeriksa verifikasi email."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error("Sesi akun tidak ditemukan.");
      }

      await reload(user);

      if (user.emailVerified) {
        await user.getIdToken(true);
        onVerified();
        return;
      }

      await sendEmailVerification(user);

      setSecondsLeft(30);
      setNotice("Tautan verifikasi baru berhasil dikirim.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim ulang email verifikasi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      stepLabel="Verifikasi Akun · Langkah 3 dari 4"
      currentStep={3}
      totalSteps={4}
      title="Verifikasi Alamat Email"
      subtitle={`Kami telah mengirimkan tautan verifikasi ke ${
        userProfile.email || "email Anda"
      }. Silakan periksa kotak masuk email kamu.`}
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
      onBack={onBack}
      asideVisual={
        <div className="p-4 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <span className="material-symbols-outlined text-light-primary dark:text-dark-primary">
            mark_email_read
          </span>

          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Buka email dari Firebase, lalu tekan tautan verifikasi untuk
            mengaktifkan akun kamu.
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-[13px] font-medium"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="p-3 rounded-xl bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary text-[13px] font-medium"
          >
            {notice}
          </div>
        )}

        <div className="flex flex-col items-center text-center gap-3 py-5">
          <div className="w-20 h-20 rounded-full bg-light-primary/10 dark:bg-dark-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-[42px] text-light-primary dark:text-dark-primary">
              mail
            </span>
          </div>

          <h3 className="font-semibold text-light-on-surface dark:text-dark-on-surface">
            Periksa Email Kamu
          </h3>

          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Jangan lupa periksa folder Spam jika email belum ditemukan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCheckVerification}
          disabled={loading}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold disabled:opacity-50"
        >
          {loading ? "Memeriksa..." : "Saya Sudah Verifikasi"}
        </button>

        <div className="flex items-center justify-between text-[13px]">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Belum menerima email?
          </span>

          {secondsLeft > 0 ? (
            <span className="tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Kirim ulang dalam {secondsLeft} dtk
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={loading}
              className="font-semibold text-light-primary dark:text-dark-primary disabled:opacity-50"
            >
              Kirim Ulang
            </button>
          )}
        </div>
      </div>
    </AuthShell>
  );
};
