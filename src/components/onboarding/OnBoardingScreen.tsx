
import React, { useState } from 'react';

interface OnboardingScreenProps {
  onFinish: () => void;
}

const TOTAL_PAGES = 3;

const PAGES = [
  {
    eyebrow: 'MONEY MANAGEMENT',
    title: 'Pernah bingung baru gajian kok uang tiba tiba habis?',
    description:
      'Ternyata itu semua karena kurangnya perencanaan keuangan, pengeluaran impulsif, dan akumulasi pengeluaran kecil yang tanpa kamu sadari lho!',
  },
  {
    eyebrow: 'SMART BUDGETING',
    title: 'Atur Anggaran Lebih Cerdas',
    description:
      'Bagi pengeluaran dengan metode 50/30/20 agar kebutuhan, keinginan, dan tabungan tetap seimbang.',
  },
  {
    eyebrow: 'FINANCIAL GROWTH',
    title: 'Pantau Perkembangan Keuangan',
    description:
      'Kenali kebiasaan pengeluaranmu, pantau tabungan, dan bangun kebiasaan finansial yang lebih baik.',
  },
];

const WalletIllustration = () => (
  <div className="ob-wallet-scene relative w-full h-full flex items-center justify-center">
    <div className="ob-wallet-card ob-wallet-card-back absolute w-48 h-32 rounded-2xl bg-white/20 border border-white/30 shadow-xl" />

    <div className="ob-wallet-card ob-wallet-card-middle absolute w-52 h-36 rounded-2xl bg-amber-300 shadow-xl">
      <div className="absolute top-4 left-4 text-amber-950 font-bold text-xs">
        MY WALLET
      </div>
      <div className="absolute bottom-4 left-4 flex gap-1">
        <div className="w-6 h-4 rounded bg-amber-500/50" />
        <div className="w-6 h-4 rounded bg-amber-500/50" />
      </div>
      <div className="absolute right-4 bottom-4 text-amber-950">
        <span className="material-symbols-outlined text-3xl">
          account_balance_wallet
        </span>
      </div>
    </div>

    <div className="ob-wallet-card ob-wallet-card-front absolute w-48 h-32 rounded-2xl bg-white dark:bg-slate-100 shadow-2xl border border-white/50">
      <div className="absolute top-4 left-4 flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center text-white">
          <span className="material-symbols-outlined text-lg">wallet</span>
        </div>
        <span className="text-slate-800 font-bold text-xs">My Finance</span>
      </div>
      <div className="absolute bottom-4 left-4">
        <p className="text-slate-400 text-[10px]">Total Saldo</p>
        <p className="text-slate-900 font-bold text-lg">Rp 5.250.000</p>
      </div>
      <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-amber-300" />
    </div>

    <div className="ob-float absolute top-5 right-5 w-12 h-12 rounded-2xl bg-amber-300 text-amber-950 flex items-center justify-center shadow-lg">
      <span className="material-symbols-outlined text-2xl">payments</span>
    </div>

    <div className="ob-float-delayed absolute bottom-7 left-5 w-11 h-11 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-lg">
      <span className="material-symbols-outlined text-2xl">savings</span>
    </div>
  </div>
);

const BudgetIllustration = () => (
  <div className="relative w-full h-full flex items-center justify-center">
    <div className="ob-budget-card w-64 rounded-3xl bg-white dark:bg-slate-100 p-5 shadow-2xl">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-slate-400 text-xs">Monthly Budget</p>
          <p className="text-slate-900 text-xl font-bold">Rp 3.000.000</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
          <span className="material-symbols-outlined">pie_chart</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 mb-5">
        <div className="ob-pie-chart w-28 h-28 rounded-full relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white absolute flex items-center justify-center">
            <span className="text-slate-800 text-xs font-bold">100%</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-blue-500" />
            <span className="text-slate-600 text-xs">Kebutuhan</span>
          </div>
          <span className="text-slate-900 text-xs font-bold">50%</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-amber-400" />
            <span className="text-slate-600 text-xs">Keinginan</span>
          </div>
          <span className="text-slate-900 text-xs font-bold">30%</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-emerald-500" />
            <span className="text-slate-600 text-xs">Tabungan</span>
          </div>
          <span className="text-slate-900 text-xs font-bold">20%</span>
        </div>
      </div>
    </div>

    <div className="ob-float absolute -top-1 right-3 w-12 h-12 rounded-2xl bg-amber-300 text-amber-950 flex items-center justify-center shadow-lg">
      <span className="material-symbols-outlined text-2xl">percent</span>
    </div>

    <div className="ob-float-delayed absolute bottom-2 left-1 w-12 h-12 rounded-2xl bg-emerald-400 text-emerald-950 flex items-center justify-center shadow-lg">
      <span className="material-symbols-outlined text-2xl">savings</span>
    </div>
  </div>
);

const GrowthIllustration = () => (
  <div className="relative w-full h-full flex items-center justify-center">
    <div className="ob-growth-card w-64 rounded-3xl bg-white dark:bg-slate-100 p-5 shadow-2xl">
      <div className="mb-5">
        <p className="text-slate-400 text-xs">Total Tabungan</p>
        <p className="text-slate-900 text-2xl font-bold">Rp 8.750.000</p>
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1">
          <span className="material-symbols-outlined text-emerald-600 text-sm">
            trending_up
          </span>
          <span className="text-emerald-700 text-[10px] font-bold">
            Keuangan terpantau
          </span>
        </div>
      </div>

      <div className="h-32 flex items-end justify-between gap-2 border-b border-slate-200 px-1">
        {[30, 45, 38, 60, 52, 78, 68, 100].map((height, index) => (
          <div
            key={index}
            className="ob-growth-bar flex-1 rounded-t-md bg-blue-500"
            style={{
              height: `${height}%`,
              animationDelay: `${index * 0.09}s`,
            }}
          />
        ))}
      </div>

      <div className="flex justify-between mt-3 text-[10px] text-slate-400">
        <span>Jan</span>
        <span>Mar</span>
        <span>Mei</span>
        <span>Jul</span>
        <span>Agu</span>
      </div>
    </div>

    <div className="ob-float absolute top-0 right-2 w-12 h-12 rounded-2xl bg-amber-300 text-amber-950 flex items-center justify-center shadow-lg">
      <span className="material-symbols-outlined text-2xl">paid</span>
    </div>

    <div className="ob-float-delayed absolute bottom-1 left-1 w-12 h-12 rounded-2xl bg-emerald-400 text-emerald-950 flex items-center justify-center shadow-lg">
      <span className="material-symbols-outlined text-2xl">trending_up</span>
    </div>
  </div>
);

const ILLUSTRATIONS = [
  WalletIllustration,
  BudgetIllustration,
  GrowthIllustration,
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onFinish,
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const isLastPage = currentPage === TOTAL_PAGES - 1;
  const Illustration = ILLUSTRATIONS[currentPage];

  const changePage = (nextPage: number) => {
    if (isTransitioning || nextPage < 0 || nextPage >= TOTAL_PAGES) {
      return;
    }

    setIsTransitioning(true);

    setTimeout(() => {
      setCurrentPage(nextPage);
      setIsTransitioning(false);
    }, 180);
  };

  const handleNext = () => {
    if (isLastPage) {
      onFinish();
      return;
    }

    changePage(currentPage + 1);
  };

  return (
    <div className="ob-root relative min-h-screen overflow-hidden bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container flex flex-col px-6 py-7 sm:px-10 sm:py-10">

      <style>{`
        @keyframes ob-fade-up {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes ob-fade-out {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(-25px);
          }
        }

        @keyframes ob-wallet-float {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-9px) rotate(2deg); }
        }

        @keyframes ob-float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(8deg); }
        }

        @keyframes ob-pie {
          from { transform: rotate(-90deg) scale(0.6); opacity: 0; }
          to { transform: rotate(0deg) scale(1); opacity: 1; }
        }

        @keyframes ob-bar-grow {
          from { transform: scaleY(0); }
          to { transform: scaleY(1); }
        }

        .ob-content-in {
          animation: ob-fade-up 0.5s ease-out both;
        }

        .ob-content-out {
          animation: ob-fade-out 0.18s ease-in both;
        }

        .ob-wallet-card {
          animation: ob-wallet-float 3s ease-in-out infinite;
        }

        .ob-wallet-card-back {
          transform: translate(-17px, -15px) rotate(-12deg);
          animation-delay: -1s;
        }

        .ob-wallet-card-middle {
          transform: translate(10px, -5px) rotate(8deg);
          animation-delay: -0.5s;
        }

        .ob-wallet-card-front {
          animation-delay: 0s;
        }

        .ob-float {
          animation: ob-float 3s ease-in-out infinite;
        }

        .ob-float-delayed {
          animation: ob-float 3.5s ease-in-out 0.5s infinite;
        }

        .ob-pie-chart {
          background: conic-gradient(
            #3b82f6 0% 50%,
            #fbbf24 50% 80%,
            #10b981 80% 100%
          );
          animation: ob-pie 0.8s ease-out both;
        }

        .ob-growth-bar {
          transform-origin: bottom;
          animation: ob-bar-grow 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .ob-root *,
          .ob-root *::before,
          .ob-root *::after {
            animation-duration: 0.01ms !important;
            animation-delay: 0s !important;
          }
        }
      `}</style>

      {/* Header */}
      <header className="w-full max-w-lg mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white text-blue-600 flex items-center justify-center shadow">
            <span className="material-symbols-outlined">
              account_balance_wallet
            </span>
          </div>
          <span className="font-bold text-sm tracking-wide">
            CATATAN KEUANGAN
          </span>
        </div>

      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-lg mx-auto flex flex-col justify-center">

        {/* Illustration */}
        <div
          key={`illustration-${currentPage}`}
          className={`ob-content-in relative w-full h-[280px] sm:h-[330px] mb-7 ${
            isTransitioning ? 'ob-content-out' : ''
          }`}
        >
          <Illustration />
        </div>

        {/* Text */}
        <div
          key={`text-${currentPage}`}
          className={`ob-content-in text-center ${
            isTransitioning ? 'ob-content-out' : ''
          }`}
        >
          <p className="text-[10px] tracking-[3px] font-bold text-white/65 mb-4">
            {PAGES[currentPage].eyebrow}
          </p>

          <h1 className="text-[29px] sm:text-[36px] font-bold leading-tight tracking-tight">
            {PAGES[currentPage].title}
          </h1>

          <p className="mt-4 text-sm sm:text-[15px] leading-relaxed opacity-80 max-w-sm mx-auto">
            {PAGES[currentPage].description}
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-lg mx-auto">

        {/* Indicators */}
        <div className="flex items-center justify-center gap-2 mb-7">
          {PAGES.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Halaman ${index + 1}`}
              onClick={() => changePage(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentPage === index
                  ? 'w-8 bg-white'
                  : 'w-2 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          {currentPage > 0 && (
            <button
              type="button"
              onClick={() => changePage(currentPage - 1)}
              disabled={isTransitioning}
              className="w-14 h-14 rounded-2xl border border-white/25 flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined">
                arrow_back
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={isTransitioning}
            className="flex-1 min-h-14 rounded-2xl bg-white text-blue-700 font-bold text-sm flex items-center justify-center gap-2 shadow-xl hover:bg-blue-50 active:scale-[0.98] transition-all disabled:opacity-70"
          >
            {isLastPage ? 'Mulai Kelola Uang' : 'Lanjut'}

            <span className="material-symbols-outlined text-xl">
              {isLastPage ? 'check_circle' : 'arrow_forward'}
            </span>
          </button>
        </div>

        <p className="text-center text-[10px] opacity-50 mt-5 tracking-wide">
          {currentPage + 1} DARI {TOTAL_PAGES}
        </p>
      </footer>
    </div>
  );
};
