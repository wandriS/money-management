import React, { useState } from "react";
import { UserProfile } from "../../types/finance";

interface RegistrationScreenProps {
  userProfile: UserProfile;
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  onSubmit: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void> | void;
  onGoLogin: () => void;
  onGoogleSignIn: () => Promise<void> | void;
}

export function RegistrationScreen({
  userProfile,
  darkMode,
  onToggleTheme,
  onBack,
  onSubmit,
  onGoLogin,
  onGoogleSignIn,
}: RegistrationScreenProps) {
  const [fullName, setFullName] = useState(userProfile.fullName || "");
  const [email, setEmail] = useState(userProfile.email || "");
  const [phone, setPhone] = useState(userProfile.phone || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    try {
      setLoading(true);

      await onSubmit({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registrasi gagal. Silakan coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");

    try {
      setGoogleLoading(true);
      await onGoogleSignIn();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login Google gagal. Silakan coba lagi.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div
      className={`registration-page min-h-screen relative overflow-hidden ${
        darkMode ? "dark bg-[#071711]" : "bg-[#F5FAF6]"
      }`}
    >
      <style>{`
        @keyframes coinFloat {
          0%, 100% { transform: translateY(0) rotate(-8deg); }
          50% { transform: translateY(-22px) rotate(12deg); }
        }

        @keyframes coinDrift {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(18px, -14px) rotate(20deg); }
        }

        @keyframes cardFloat {
          0%, 100% { transform: translateY(0) rotate(-4deg); }
          50% { transform: translateY(-12px) rotate(2deg); }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes glowPulse {
          0%, 100% { opacity: .35; transform: scale(1); }
          50% { opacity: .65; transform: scale(1.12); }
        }

        @keyframes shine {
          0% { transform: translateX(-150%) skewX(-20deg); }
          100% { transform: translateX(250%) skewX(-20deg); }
        }

        .reg-fade {
          animation: fadeUp .75s cubic-bezier(.2,.8,.2,1) both;
        }

        .reg-delay-1 { animation-delay: .12s; }
        .reg-delay-2 { animation-delay: .24s; }
        .reg-delay-3 { animation-delay: .36s; }
        .reg-delay-4 { animation-delay: .48s; }

        .coin-float { animation: coinFloat 5s ease-in-out infinite; }
        .coin-drift { animation: coinDrift 6s ease-in-out infinite; }
        .card-float { animation: cardFloat 5s ease-in-out infinite; }

        .reg-glow {
          animation: glowPulse 5s ease-in-out infinite;
        }

        .reg-input {
          transition: border-color .25s, box-shadow .25s, background .25s;
        }

        .reg-input:focus-within {
          border-color: #16A36A;
          box-shadow: 0 0 0 4px rgba(22,163,106,.10);
        }

        .reg-button {
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .reg-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 25px rgba(16,145,91,.22);
        }

        .reg-button:active:not(:disabled) {
          transform: scale(.98);
        }

        .coin-shine {
          position: relative;
          overflow: hidden;
        }

        .coin-shine::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 35%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,.45),
            transparent
          );
          animation: shine 4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .registration-page *,
          .registration-page *::before,
          .registration-page *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* BACKGROUND DECORATION */}

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="reg-glow absolute -top-32 -right-28 w-96 h-96 rounded-full bg-emerald-300/30 blur-[90px]" />

        <div className="reg-glow absolute top-[38%] -left-32 w-80 h-80 rounded-full bg-yellow-300/20 blur-[100px]" />

        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-emerald-200/20 blur-[100px]" />

        {/* FLOATING COINS */}

        <div className="coin-float absolute top-[12%] left-[8%]">
          <div className="coin-shine w-12 h-12 rounded-full bg-gradient-to-br from-yellow-200 via-yellow-400 to-amber-600 border-4 border-yellow-200/70 shadow-lg shadow-yellow-500/20 flex items-center justify-center text-amber-900 font-black text-xl">
            Rp
          </div>
        </div>

        <div
          className="coin-drift absolute top-[20%] right-[9%]"
          style={{ animationDelay: "1s" }}
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-[3px] border-yellow-100 flex items-center justify-center text-amber-900 font-bold text-sm shadow-lg">
            $
          </div>
        </div>

        <div
          className="coin-float absolute top-[48%] right-[6%]"
          style={{ animationDelay: "2s" }}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-lg" />
        </div>

        <div
          className="coin-drift absolute bottom-[16%] left-[7%]"
          style={{ animationDelay: "2.5s" }}
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-200 via-yellow-400 to-amber-600 border-[3px] border-yellow-100 flex items-center justify-center text-amber-900 font-bold text-xs shadow-lg">
            Rp
          </div>
        </div>

        <div
          className="coin-float absolute bottom-[24%] right-[12%]"
          style={{ animationDelay: ".8s" }}
        >
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-md" />
        </div>
      </div>

      {/* TOP BAR */}

      <header className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/80 dark:bg-white/10 border border-emerald-100 dark:border-white/10 text-slate-700 dark:text-white hover:scale-105 transition"
          aria-label="Kembali"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
            <span className="material-symbols-outlined text-xl">
              account_balance_wallet
            </span>
          </div>

          <span className="font-extrabold tracking-tight text-slate-800 dark:text-white">
            Catatan<span className="text-emerald-600">Keuangan</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/80 dark:bg-white/10 border border-emerald-100 dark:border-white/10 text-slate-700 dark:text-white hover:scale-105 transition"
          aria-label="Ganti tema"
        >
          <span className="material-symbols-outlined">
            {darkMode ? "light_mode" : "dark_mode"}
          </span>
        </button>
      </header>

      {/* MAIN CONTENT */}

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pb-12">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center min-h-[calc(100vh-100px)]">
          {/* LEFT ILLUSTRATION */}

          <section className="hidden lg:flex flex-col items-center justify-center text-center reg-fade">
            <div className="relative w-full max-w-md h-[400px] flex items-center justify-center">
              <div className="absolute w-72 h-72 rounded-full bg-emerald-300/20 blur-3xl reg-glow" />

              {/* FLOATING CARD */}

              <div className="card-float relative z-10 w-72 h-44 rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 p-6 shadow-2xl shadow-emerald-900/30 border border-white/20 rotate-[-5deg]">
                <div className="flex justify-between items-start">
                  <div className="text-white/90">
                    <span className="material-symbols-outlined text-3xl">
                      account_balance_wallet
                    </span>
                  </div>

                  <span className="text-white/80 text-xs font-bold tracking-widest">
                    FINANCE CARD
                  </span>
                </div>

                <div className="mt-8 text-white/70 text-xs tracking-widest">
                  TOTAL KEUANGAN
                </div>

                <div className="text-white text-2xl font-extrabold mt-1">
                  Rp •••••••
                </div>

                <div className="flex justify-between items-end mt-5">
                  <div className="text-white/80 text-xs">Catatan Keuangan</div>

                  <span className="material-symbols-outlined text-white/80">
                    contactless
                  </span>
                </div>
              </div>

              {/* FLOATING COINS */}

              <div className="coin-float absolute top-8 right-12 z-20">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-200 via-yellow-400 to-amber-600 border-[5px] border-yellow-100 shadow-xl flex items-center justify-center text-amber-900 font-black text-xl">
                  Rp
                </div>
              </div>

              <div className="coin-drift absolute bottom-12 left-8 z-20">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-4 border-yellow-100 shadow-xl flex items-center justify-center text-amber-900 font-bold">
                  $
                </div>
              </div>

              <div className="coin-float absolute top-24 left-10 z-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-lg" />
              </div>

              <div className="coin-drift absolute bottom-16 right-16 z-20">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-lg" />
              </div>

              {/* MINI CHART */}

              <div className="absolute bottom-3 right-3 z-20 p-4 rounded-2xl bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl shadow-xl border border-emerald-100 dark:border-white/10 rotate-6">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600">
                    trending_up
                  </span>
                  <span className="text-xs font-bold text-slate-700 dark:text-white">
                    Financial Growth
                  </span>
                </div>

                <div className="flex items-end gap-2 mt-3 h-12">
                  {[25, 40, 32, 58, 48, 75, 100].map((height, index) => (
                    <div
                      key={index}
                      className="w-4 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-300"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white mt-4">
              Mulai Perjalanan
              <span className="block text-emerald-600">Finansialmu!</span>
            </h1>

            <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-sm leading-relaxed">
              Bangun kebiasaan finansial yang lebih baik, atur pengeluaran, dan
              raih tujuan keuanganmu.
            </p>

            <div className="flex items-center gap-2 mt-7">
              <span className="w-8 h-2 rounded-full bg-emerald-600" />
              <span className="w-2 h-2 rounded-full bg-emerald-200" />
              <span className="w-2 h-2 rounded-full bg-emerald-200" />
            </div>
          </section>

          {/* REGISTRATION FORM */}

          <section className="w-full max-w-md mx-auto reg-fade reg-delay-2">
            <div className="lg:hidden flex flex-col items-center mb-7">
              <div className="relative w-32 h-28 flex items-center justify-center mb-3">
                <div className="absolute inset-2 rounded-full bg-emerald-300/30 blur-2xl" />

                <div className="card-float relative w-24 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-800 shadow-xl flex items-center justify-center rotate-[-8deg]">
                  <span className="material-symbols-outlined text-5xl text-white">
                    account_balance_wallet
                  </span>
                </div>

                <div className="coin-float absolute top-0 right-1">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-[3px] border-yellow-100 flex items-center justify-center text-amber-900 font-bold text-xs shadow-lg">
                    Rp
                  </div>
                </div>

                <div className="coin-drift absolute bottom-0 left-0">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-200 to-amber-500 border-2 border-yellow-100 shadow-lg" />
                </div>
              </div>

              <div className="text-center">
                <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">
                  Mulai Atur Keuanganmu
                </h1>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  Satu langkah kecil menuju keuangan yang lebih baik.
                </p>
              </div>
            </div>

            <div className="bg-white/90 dark:bg-[#10251C]/95 backdrop-blur-2xl rounded-[28px] p-6 sm:p-8 shadow-[0_20px_70px_rgba(15,90,55,.10)] border border-white dark:border-white/10">
              {/* FORM HEADER */}

              <div className="reg-fade reg-delay-1">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-4">
                  <span className="material-symbols-outlined text-base">
                    rocket_launch
                  </span>
                  LANGKAH PERTAMA
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
                  Buat Akun Baru
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  Daftar sekarang dan mulai kelola uangmu dengan lebih mudah.
                </p>
              </div>

              {/* ERROR MESSAGE */}

              {error && (
                <div className="mt-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-start gap-2 text-sm text-red-600 dark:text-red-300">
                  <span className="material-symbols-outlined text-lg">
                    error
                  </span>
                  <span>{error}</span>
                </div>
              )}

              {/* GOOGLE BUTTON */}

              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading || googleLoading}
                className="reg-button reg-fade reg-delay-2 w-full mt-6 min-h-[50px] flex items-center justify-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-700 dark:text-white font-semibold text-sm disabled:opacity-60"
              >
                {googleLoading ? (
                  <span className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                ) : (
                  <svg viewBox="0 0 48 48" className="w-5 h-5">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.16 7.14-17.56Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                    />
                  </svg>
                )}

                {googleLoading ? "Menghubungkan..." : "Daftar dengan Google"}
              </button>

              {/* DIVIDER */}

              <div className="flex items-center gap-3 my-6 reg-fade reg-delay-2">
                <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
                <span className="text-xs font-medium text-slate-400">
                  ATAU DENGAN EMAIL
                </span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              </div>

              {/* FORM */}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* NAME */}

                <div className="reg-fade reg-delay-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                    Nama Lengkap
                  </label>

                  <div className="reg-input flex items-center gap-3 px-4 min-h-[50px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
                    <span className="material-symbols-outlined text-slate-400">
                      person
                    </span>

                    <input
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-white placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* EMAIL */}

                <div className="reg-fade reg-delay-3">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                    Email
                  </label>

                  <div className="reg-input flex items-center gap-3 px-4 min-h-[50px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
                    <span className="material-symbols-outlined text-slate-400">
                      mail
                    </span>

                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-white placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* PHONE */}

                <div className="reg-fade reg-delay-3">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                    Nomor HP
                    <span className="text-slate-400 font-normal ml-1">
                      (Opsional)
                    </span>
                  </label>

                  <div className="reg-input flex items-center gap-3 px-4 min-h-[50px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
                    <span className="material-symbols-outlined text-slate-400">
                      phone
                    </span>

                    <input
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-white placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* PASSWORD */}

                <div className="reg-fade reg-delay-4">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                    Password
                  </label>

                  <div className="reg-input flex items-center gap-3 px-4 min-h-[50px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
                    <span className="material-symbols-outlined text-slate-400">
                      lock
                    </span>

                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-white placeholder:text-slate-400"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-slate-400 hover:text-emerald-600"
                      aria-label="Tampilkan password"
                    >
                      <span className="material-symbols-outlined">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}

                <div className="reg-fade reg-delay-4">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                    Konfirmasi Password
                  </label>

                  <div className="reg-input flex items-center gap-3 px-4 min-h-[50px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
                    <span className="material-symbols-outlined text-slate-400">
                      verified_user
                    </span>

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password"
                      className="w-full bg-transparent outline-none text-sm text-slate-800 dark:text-white placeholder:text-slate-400"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="text-slate-400 hover:text-emerald-600"
                      aria-label="Tampilkan konfirmasi password"
                    >
                      <span className="material-symbols-outlined">
                        {showConfirmPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* SUBMIT */}

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="reg-button w-full min-h-[54px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-60 reg-fade reg-delay-4"
                >
                  {loading ? (
                    <>
                      <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      Membuat Akun...
                    </>
                  ) : (
                    <>
                      Buat Akun Sekarang
                      <span className="material-symbols-outlined">
                        arrow_forward
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* LOGIN LINK */}

              <div className="text-center mt-6 text-sm text-slate-500 dark:text-slate-400">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 transition"
                >
                  Masuk di sini
                </button>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <span className="material-symbols-outlined text-sm">
                  verified_user
                </span>
                Data akunmu dilindungi dengan aman.
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
