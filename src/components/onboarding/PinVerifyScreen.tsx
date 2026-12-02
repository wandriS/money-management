import React, { useEffect, useState } from "react";
import { verifyPinHash } from "../../utils/pinHash";
import { AuthShell } from "./AuthShell";

interface PinVerifyScreenProps {
  uid: string;
  pinHash: string;
  userName?: string;
  darkMode: boolean;
  onToggleTheme: () => void;
  onUnlocked: () => void;
  onLogout: () => void | Promise<void>;
}

export const PinVerifyScreen: React.FC<PinVerifyScreenProps> = ({
  uid,
  pinHash,
  userName,
  darkMode,
  onToggleTheme,
  onUnlocked,
  onLogout,
}) => {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const verifyCurrentPin = async (candidate: string) => {
    setChecking(true);
    setError("");
    try {
      const ok = await verifyPinHash(uid, candidate, pinHash);
      if (ok) {
        onUnlocked();
      } else {
        setError("PIN tidak sesuai. Silakan coba lagi.");
        setTimeout(() => setPin(""), 250);
      }
    } catch {
      setError("Gagal memverifikasi PIN. Coba lagi.");
      setPin("");
    } finally {
      setChecking(false);
    }
  };

  const pushDigit = (digit: string) => {
    if (checking || pin.length >= 6) return;
    setError("");
    const next = pin + digit;
    setPin(next);
    if (next.length === 6) {
      void verifyCurrentPin(next);
    }
  };

  const popDigit = () => {
    if (checking) return;
    setError("");
    setPin((p) => p.slice(0, -1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        pushDigit(e.key);
      } else if (e.key === "Backspace") {
        popDigit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <AuthShell
      stepLabel="Kunci Layar Aplikasi"
      title={`Masukkan PIN${userName ? `, ${userName.split(" ")[0]}` : ""}`}
      subtitle="Masukkan PIN kunci layar 6 digit untuk melanjutkan sesi aplikasi Anda."
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
      asideVisual={
        <div className="p-4 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3">
          <span
            className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
            aria-hidden="true"
          >
            lock
          </span>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            PIN berfungsi sebagai kunci layar cepat di perangkat Anda. Perlindungan utama data akun tetap dijaga oleh autentikasi email &amp; aturan akses server.
          </p>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-6 py-2">
        {/* 6 PIN Dots */}
        <div
          className="flex items-center gap-3.5"
          aria-label={`${pin.length} dari 6 digit terisi`}
        >
          {Array.from({ length: 6 }).map((_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-100 ${
                  filled
                    ? "bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary scale-110"
                    : "bg-transparent border-light-outline-variant dark:border-dark-outline-variant"
                }`}
              />
            );
          })}
        </div>

        {error ? (
          <p
            role="alert"
            className="text-[13px] font-medium text-light-error dark:text-dark-error text-center min-h-[20px]"
          >
            {error}
          </p>
        ) : (
          <p className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant min-h-[20px]">
            {checking
              ? "Memverifikasi PIN..."
              : "Masukkan 6 digit PIN keamanan"}
          </p>
        )}

        {/* Tactile Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              type="button"
              disabled={checking}
              onClick={() => pushDigit(num)}
              className="h-14 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums transition-all disabled:opacity-50"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={checking}
            onClick={() => void onLogout()}
            className="h-14 rounded-2xl font-label text-[12px] font-semibold text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/20"
          >
            Keluar
          </button>

          <button
            type="button"
            disabled={checking}
            onClick={() => pushDigit("0")}
            className="h-14 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums transition-all disabled:opacity-50"
          >
            0
          </button>

          <button
            type="button"
            disabled={checking}
            onClick={popDigit}
            aria-label="Hapus satu digit"
            className="h-14 rounded-2xl flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-50"
          >
            <span
              className="material-symbols-outlined text-[22px]"
              aria-hidden="true"
            >
              backspace
            </span>
          </button>
        </div>
      </div>
    </AuthShell>
  );
};
