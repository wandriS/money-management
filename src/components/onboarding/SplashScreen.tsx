
import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onNext: () => void;
  onGoLogin: () => void;
}

const BARS = [
  { label: 50, height: 88, tone: 'bg-white', dx: 38, grow: 0.1, hop: 0.85 },
  { label: 30, height: 56, tone: 'bg-white/70', dx: 0, grow: 0.22, hop: 0.95 },
  { label: 20, height: 36, tone: 'bg-white/45', dx: -38, grow: 0.34, hop: 1.05 },
];

const COIN_COUNT = 5;
const COIN_START = 0.4;
const COIN_STEP = 0.32;

const COIN_CLASS = 'bg-amber-300 text-amber-900 border-amber-200';

const COIN_DIRECTIONS = [
  { x: '-130px', y: '-55px', rotate: '-45deg' },
  { x: '-85px', y: '65px', rotate: '35deg' },
  { x: '0px', y: '-100px', rotate: '-30deg' },
  { x: '85px', y: '65px', rotate: '45deg' },
  { x: '130px', y: '-55px', rotate: '30deg' },
];

/** Angka persen menghitung naik dari 0 sampai target. */
const CountUp: React.FC<{
  to: number;
  delayMs: number;
  durationMs: number;
}> = ({ to, delayMs, durationMs }) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setValue(to);
      return;
    }

    let raf = 0;
    let start = 0;

    const timeout = setTimeout(() => {
      const tick = (now: number) => {
        if (!start) start = now;

        const progress = Math.min((now - start) / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        setValue(Math.round(to * eased));

        if (progress < 1) {
          raf = requestAnimationFrame(tick);
        }
      };

      raf = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [to, delayMs, durationMs]);

  return <>{value}%</>;
};

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onNext,
  onGoLogin,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleExit = (callback: () => void) => {
    if (isExiting) return;

    setIsExiting(true);

    setTimeout(() => {
      callback();
    }, 400);
  };

  return (
    <div
      className={`sp-root min-h-screen overflow-hidden bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container flex flex-col justify-between p-6 sm:p-10 ${
        isExiting ? 'sp-exit' : ''
      }`}
    >
      <style>{`
        @keyframes sp-axis {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        @keyframes sp-bar-grow {
          from { transform: scaleY(0); }
          to { transform: scaleY(1); }
        }

        @keyframes sp-hop {
          0% { transform: translateY(0); }
          40% { transform: translateY(-9px); }
          100% { transform: translateY(0); }
        }

        @keyframes sp-spark {
          0% { opacity: 0; transform: scale(0); }
          40% { opacity: 1; transform: scale(1.7); }
          100% { opacity: 0; transform: scale(0.6); }
        }

        @keyframes sp-converge {
          from { transform: translateX(0); }
          to { transform: translateX(var(--sp-dx)); }
        }

        @keyframes sp-bars-out {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(0.35); }
        }

        @keyframes sp-label-in {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes sp-logo-in {
          0% {
            opacity: 0;
            transform: scale(0.4) rotate(-10deg);
          }
          60% {
            opacity: 1;
            transform: scale(1.12) rotate(2deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) rotate(0deg);
          }
        }

        @keyframes sp-ring {
          from {
            opacity: 0.55;
            transform: scale(0.85);
          }
          to {
            opacity: 0;
            transform: scale(1.9);
          }
        }

        @keyframes sp-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* Koin masuk: jatuh dan mengisi slot satu per satu */
        @keyframes sp-coin {
          0% {
            opacity: 0;
            transform: translateY(-22px) rotateY(0deg) scale(0.9);
          }
          50% {
            opacity: 1;
            transform: translateY(0) rotateY(540deg) scale(1);
          }
          72% {
            opacity: 1;
            transform: translateY(-6px) rotateY(540deg) scale(1.05);
          }
          100% {
            opacity: 1;
            transform: translateY(0) rotateY(720deg) scale(1);
          }
        }

        /* Koin keluar: menyebar ke berbagai arah */
        @keyframes sp-coin-out {
          0% {
            opacity: 1;
            transform: translate(0, 0) rotateY(0deg) rotateZ(0deg) scale(1);
          }
          100% {
            opacity: 0;
            transform:
              translate(var(--out-x), var(--out-y))
              rotateY(720deg)
              rotateZ(var(--out-rotate))
              scale(0.4);
          }
        }

        /* Animasi seluruh splash keluar */
        @keyframes sp-exit {
          from {
            opacity: 1;
            transform: scale(1) translateY(0);
            filter: blur(0);
          }
          to {
            opacity: 0;
            transform: scale(0.96) translateY(-18px);
            filter: blur(8px);
          }
        }

        .sp-exit {
          animation: sp-exit 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          pointer-events: none;
        }

        .sp-axis {
          transform-origin: center;
          animation: sp-axis 0.5s ease-out both;
        }

        .sp-bars {
          animation: sp-bars-out 0.35s ease-in 1.7s both;
        }

        .sp-bar-wrap {
          animation: sp-converge 0.45s cubic-bezier(0.55, 0, 0.9, 0.4) 1.55s both;
        }

        .sp-hop {
          animation: sp-hop 0.4s ease-out both;
        }

        .sp-bar {
          transform-origin: bottom;
          animation: sp-bar-grow 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        .sp-spark {
          animation: sp-spark 0.45s ease-out both;
        }

        .sp-label {
          animation: sp-label-in 0.3s ease-out 0.2s both;
        }

        .sp-logo {
          animation: sp-logo-in 0.6s cubic-bezier(0.34, 1.3, 0.64, 1) 1.9s both;
        }

        .sp-ring {
          animation: sp-ring 0.8s ease-out 2s both;
        }

        .sp-title {
          animation: sp-fade-in 0.5s ease-out 2.2s both;
        }

        .sp-desc {
          animation: sp-fade-in 0.5s ease-out 2.32s both;
        }

        .sp-actions {
          animation: sp-fade-in 0.4s ease-out 2s both;
        }

        .sp-coin {
          animation: sp-coin 0.6s ease-out both;
        }

        .sp-coin-exit {
          animation: sp-coin-out 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards !important;
          z-index: 20;
        }

        @media (prefers-reduced-motion: reduce) {
          .sp-root *,
          .sp-root *::before,
          .sp-root *::after {
            animation-duration: 0.01ms !important;
            animation-delay: 0s !important;
          }
        }
      `}</style>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 max-w-md mx-auto w-full">

        {/* Panggung grafik dan logo */}
        <div
          className="relative w-32 h-32 flex items-center justify-center"
          aria-hidden="true"
        >
          {/* Grafik tiga bar */}
          <div className="sp-bars absolute inset-0">
            <div className="sp-axis absolute inset-x-2 -bottom-1 h-[2px] rounded-full bg-white/40" />

            <div className="absolute inset-0 flex items-end justify-center gap-[10px]">
              {BARS.map((bar) => (
                <div
                  key={bar.label}
                  className="sp-bar-wrap"
                  style={
                    {
                      ['--sp-dx' as string]: `${bar.dx}px`,
                    } as React.CSSProperties
                  }
                >
                  <div
                    className="sp-hop flex flex-col items-center justify-end"
                    style={{ animationDelay: `${bar.hop}s` }}
                  >
                    <span className="sp-label mb-1 h-4 font-label text-[11px] font-semibold leading-4 tabular-nums">
                      <CountUp
                        to={bar.label}
                        delayMs={200}
                        durationMs={800}
                      />
                    </span>

                    <div
                      className={`sp-bar relative w-7 rounded-lg ${bar.tone}`}
                      style={{
                        height: bar.height,
                        animationDelay: `${bar.grow}s`,
                      }}
                    >
                      <span
                        className="sp-spark absolute -top-1.5 -right-1.5 h-2 w-2 rounded-full bg-white"
                        style={{ animationDelay: `${bar.hop}s` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gelombang cincin */}
          <div className="sp-ring absolute w-20 h-20 rounded-3xl border-2 border-white/60" />

          {/* Logo dompet */}
          <div className="sp-logo absolute w-20 h-20 rounded-3xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined material-symbols-filled text-[40px]">
              account_balance_wallet
            </span>
          </div>
        </div>

        {/* Judul dan deskripsi */}
        <div className="flex flex-col gap-2">
          <h1 className="sp-title font-display text-[32px] sm:text-[38px] font-bold tracking-[-0.5px] leading-tight">
            Catatan Keuangan
          </h1>

          <p className="sp-desc font-body text-[14px] sm:text-[15px] opacity-90 leading-relaxed">
            Kelola saldo multi-dompet, anggaran kategori, dan komposisi kebutuhan 50/30/20 dengan tenang.
          </p>
        </div>

        {/* Lima koin berjejer */}
        <div
          className="relative flex items-center gap-2.5"
          style={{ perspective: 400 }}
          role="progressbar"
          aria-label="Memuat aplikasi"
        >
          {Array.from({ length: COIN_COUNT }).map((_, i) => {
            const direction = COIN_DIRECTIONS[i];

            return (
              <div
                key={i}
                className="relative h-7 w-7 rounded-full border border-dashed border-white/30"
              >
                <div
                  className={`sp-coin absolute inset-0 flex items-center justify-center rounded-full border-2 shadow-md font-label text-[9px] font-bold ${COIN_CLASS} ${
                    isExiting ? 'sp-coin-exit' : ''
                  }`}
                  style={
                    {
                      animationDelay: isExiting
                        ? `${i * 0.025}s`
                        : `${COIN_START + i * COIN_STEP}s`,
                      '--out-x': direction.x,
                      '--out-y': direction.y,
                      '--out-rotate': direction.rotate,
                    } as React.CSSProperties
                  }
                >
                  Rp
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tombol navigasi */}
      <div className="sp-actions w-full max-w-sm mx-auto flex flex-col gap-3">
        <button
          type="button"
          disabled={isExiting}
          onClick={() => handleExit(onNext)}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary font-label text-[14px] font-semibold hover:opacity-95 transition-opacity disabled:pointer-events-none"
        >
          Mulai Sekarang
        </button>

        <button
          type="button"
          disabled={isExiting}
          onClick={() => handleExit(onGoLogin)}
          className="w-full min-h-[44px] px-4 py-2 rounded-xl font-label text-[13px] font-semibold text-white/90 hover:bg-white/10 transition-colors disabled:pointer-events-none"
        >
          Sudah punya akun? Masuk
        </button>
      </div>
    </div>
  );
};
