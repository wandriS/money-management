
import React, { useState } from "react";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth, formatFirebaseAuthError } from "../../lib/firebase";
import { UserProfile } from "../../types/finance";
import { AuthShell } from "./AuthShell";

interface LoginScreenProps {
  userProfile: UserProfile;
  darkMode: boolean;
  onToggleTheme: () => void;
  onSuccess: () => void;
  onUnverified: (profile: Partial<UserProfile>) => void;
  onGoRegister: () => void;
  onGoOnboarding: () => void;
  onGoogleSignIn: () => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  userProfile,
  darkMode,
  onToggleTheme,
  onSuccess,
  onUnverified,
  onGoRegister,
  onGoOnboarding,
  onGoogleSignIn,
}) => {
  const [email, setEmail] = useState(userProfile.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  // ==========================================
  // EMAIL LOGIN
  // ==========================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      const user = credential.user;

      const profile = {
        fullName: user.displayName || "",
        email: user.email || email.trim(),
        phone: user.phoneNumber || "",
      };

      if (!user.emailVerified) {
        onUnverified(profile);
        return;
      }

      onSuccess();
    } catch (err) {
      console.error("Email login error:", err);
      setError(formatFirebaseAuthError(err, "login"));
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RESET PASSWORD
  // ==========================================

  const handleResetPassword = async () => {
    setError("");
    setNotice("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Masukkan alamat email Anda terlebih dahulu untuk reset kata sandi.");
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setNotice(
        `Tautan reset kata sandi telah dikirim ke ${trimmedEmail}. Periksa kotak masuk atau folder Spam.`,
      );
    } catch (err) {
      console.error("Reset password error:", err);
      setError(formatFirebaseAuthError(err, "reset"));
    } finally {
      setResetLoading(false);
    }
  };

  // ==========================================
  // GOOGLE LOGIN
  // ==========================================

  const handleGoogleLogin = async () => {
    setError("");
    setNotice("");
    setGoogleLoading(true);

    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(formatFirebaseAuthError(err, "google"));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      stepLabel="Akses Akun"
      title="Masuk ke Catatan Keuangan"
      subtitle={`Selamat datang kembali${
        userProfile.fullName
          ? `, ${userProfile.fullName}`
          : ""
      }. Masuk dan lanjutkan perjalanan finansialmu.`}
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
      onBack={onGoOnboarding}
    >
      <div className="login-animation relative">

        <style>{`
          @keyframes loginFloat {
            0%, 100% {
              transform: translateY(0) rotate(-5deg);
            }
            50% {
              transform: translateY(-13px) rotate(3deg);
            }
          }

          @keyframes loginCoin {
            0%, 100% {
              transform: translateY(0) rotate(-8deg);
            }
            50% {
              transform: translateY(-17px) rotate(12deg);
            }
          }

          @keyframes loginDrift {
            0%, 100% {
              transform: translate(0, 0);
            }
            50% {
              transform: translate(12px, -10px);
            }
          }

          @keyframes loginFadeUp {
            from {
              opacity: 0;
              transform: translateY(18px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes loginGlow {
            0%, 100% {
              opacity: .3;
              transform: scale(1);
            }
            50% {
              opacity: .55;
              transform: scale(1.12);
            }
          }

          .login-fade {
            animation: loginFadeUp .65s cubic-bezier(.2,.8,.2,1) both;
          }

          .login-delay-1 { animation-delay: .12s; }
          .login-delay-2 { animation-delay: .24s; }
          .login-delay-3 { animation-delay: .36s; }
          .login-delay-4 { animation-delay: .48s; }

          .login-card-float {
            animation: loginFloat 5s ease-in-out infinite;
          }

          .login-coin {
            animation: loginCoin 5s ease-in-out infinite;
          }

          .login-drift {
            animation: loginDrift 6s ease-in-out infinite;
          }

          .login-glow {
            animation: loginGlow 5s ease-in-out infinite;
          }

          .login-input {
            transition:
              border-color .25s,
              box-shadow .25s,
              background .25s;
          }

          .login-input:focus-within {
            border-color: #16A36A;
            box-shadow: 0 0 0 4px rgba(22,163,106,.10);
          }

          .login-button {
            transition:
              transform .2s ease,
              background-color .2s ease,
              box-shadow .2s ease;
          }

          .login-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 10px 22px rgba(16,145,91,.18);
          }

          .login-button:active:not(:disabled) {
            transform: scale(.98);
          }

          .google-button {
            transition:
              transform .2s ease,
              box-shadow .2s ease,
              background-color .2s ease;
          }

          .google-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0,0,0,.08);
          }

          .google-button:active:not(:disabled) {
            transform: scale(.98);
          }

          @media (prefers-reduced-motion: reduce) {
            .login-animation *,
            .login-animation *::before,
            .login-animation *::after {
              animation-duration: .01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: .01ms !important;
            }
          }
        `}</style>

        {/* DECORATIVE COINS */}

        <div className="absolute inset-0 pointer-events-none overflow-hidden">

          <div className="login-coin absolute -top-3 right-7">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-200 via-yellow-400 to-amber-600 border-[3px] border-yellow-100 shadow-lg flex items-center justify-center text-amber-900 font-black text-xs">
              Rp
            </div>
          </div>

          <div
            className="login-drift absolute top-16 -left-3"
            style={{ animationDelay: "1s" }}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-md" />
          </div>

          <div
            className="login-coin absolute top-[45%] -right-2"
            style={{ animationDelay: "2s" }}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-[2px] border-yellow-100 shadow-md flex items-center justify-center text-amber-900 text-[9px] font-bold">
              Rp
            </div>
          </div>

          <div
            className="login-drift absolute bottom-8 left-3"
            style={{ animationDelay: "1.5s" }}
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-md" />
          </div>

        </div>

        {/* ILLUSTRATION */}

        <div className="login-fade relative z-10 flex flex-col items-center mb-7">

          <div className="relative w-full h-36 flex items-center justify-center">

            <div className="login-glow absolute w-36 h-36 rounded-full bg-emerald-300/30 dark:bg-emerald-500/15 blur-3xl" />

            <div className="login-card-float relative z-10 w-48 h-28 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 p-4 shadow-xl shadow-emerald-900/20 border border-white/20">

              <div className="flex justify-between items-start">
                <span className="material-symbols-outlined text-white text-2xl">
                  account_balance_wallet
                </span>

                <span className="text-white/70 text-[9px] font-bold tracking-widest">
                  MY WALLET
                </span>
              </div>

              <div className="mt-5 text-white/60 text-[9px] tracking-widest">
                TOTAL KEUANGAN
              </div>

              <div className="text-white font-extrabold text-lg tracking-wide">
                Rp •••••••
              </div>

            </div>

            <div className="login-coin absolute top-0 right-[18%] z-20">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-200 via-yellow-400 to-amber-600 border-[4px] border-yellow-100 shadow-xl flex items-center justify-center text-amber-900 font-black text-sm">
                Rp
              </div>
            </div>

            <div className="login-drift absolute bottom-1 left-[18%] z-20">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-[3px] border-yellow-100 shadow-lg" />
            </div>

            <div className="login-coin absolute top-10 left-[12%] z-20">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-md" />
            </div>

          </div>

          <div className="text-center mt-2">
            <div className="text-lg font-extrabold text-light-on-surface dark:text-dark-on-surface">
              Senang melihatmu kembali!
            </div>

            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Yuk, lanjutkan perjalanan finansialmu.
            </p>
          </div>

        </div>

        {/* LOGIN FORM */}

        <form
          onSubmit={handleSubmit}
          className="relative z-10 flex flex-col gap-4"
        >

          {/* ERROR & NOTICE */}

          {error && (
            <div
              role="alert"
              className="login-fade p-3.5 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-[13px] font-medium flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-lg shrink-0 mt-0.5">
                error
              </span>
              <span className="leading-relaxed break-words">{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="login-fade p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[13px] font-medium flex items-start gap-2"
            >
              <span className="material-symbols-outlined text-lg shrink-0 mt-0.5">
                check_circle
              </span>
              <span className="leading-relaxed break-words">{notice}</span>
            </div>
          )}

          {/* EMAIL */}

          <label className="login-fade login-delay-1 flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Alamat Email
            </span>

            <div className="login-input flex items-center gap-3 w-full min-h-[48px] px-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">

              <span className="material-symbols-outlined text-slate-400 text-xl">
                mail
              </span>

              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.id"
                className="w-full bg-transparent outline-none text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-slate-400"
              />

            </div>
          </label>

          {/* PASSWORD */}

          <div className="login-fade login-delay-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="login-password-input"
                className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Kata Sandi
              </label>

              <button
                type="button"
                onClick={handleResetPassword}
                disabled={resetLoading || loading || googleLoading}
                className="font-label text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 disabled:opacity-50 transition"
              >
                {resetLoading ? "Mengirim..." : "Lupa kata sandi?"}
              </button>
            </div>

            <div className="login-input flex items-center gap-3 w-full min-h-[48px] px-3.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">

              <span className="material-symbols-outlined text-slate-400 text-xl">
                lock
              </span>

              <input
                id="login-password-input"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="min-w-0 flex-1 bg-transparent outline-none text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-slate-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-emerald-600 transition"
              >
                {showPassword ? "Sembunyikan" : "Lihat"}
              </button>

            </div>
          </div>

          {/* EMAIL LOGIN BUTTON */}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="login-button login-fade login-delay-3 w-full min-h-[50px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-label text-[14px] font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-600/10 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Memeriksa akun...
              </>
            ) : (
              <>
                Masuk
                <span className="material-symbols-outlined text-lg">
                  arrow_forward
                </span>
              </>
            )}
          </button>

          {/* DIVIDER */}

          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />

            <span className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ATAU MASUK DENGAN
            </span>

            <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
          </div>

          {/* GOOGLE LOGIN BUTTON */}

          <button
            type="button"
            disabled={loading || googleLoading}
            onClick={handleGoogleLogin}
            className="google-button w-full min-h-[50px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-[13px] font-semibold flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {googleLoading ? (
              <>
                <span className="w-5 h-5 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
                Menghubungkan Google...
              </>
            ) : (
              <>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4.1 6v5h6.6c3.9-3.6 6.1-8.7 6.1-14.7z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2C9.2 39.6 16.1 44 24 44z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12.6 27.8c-.4-1.2-.7-2.5-.7-3.8s.2-2.6.7-3.8V15H5.8C4.3 17.8 3.5 20.8 3.5 24s.8 6.2 2.3 9l6.8-5.2z"
                  />
                  <path
                    fill="#EA4335"
                    d="M24 9.6c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 3.6 29.5 2 24 2 16.1 2 9.2 6.4 5.8 15l6.8 5.2C14.2 13.2 18.7 9.6 24 9.6z"
                  />
                </svg>

                Lanjutkan dengan Google
              </>
            )}
          </button>

          {/* REGISTER LINK */}

          <div className="login-fade login-delay-4 text-center pt-1">
            <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Belum punya akun?
            </span>

            <button
              type="button"
              onClick={onGoRegister}
              className="ml-1 font-label text-[13px] font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition"
            >
              Daftar sekarang
            </button>
          </div>

        </form>

      </div>
    </AuthShell>
  );
};
