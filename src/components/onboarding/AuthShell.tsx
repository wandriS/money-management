import React from 'react';

interface AuthShellProps {
  stepLabel?: string;
  currentStep?: number;
  totalSteps?: number;
  title: string;
  subtitle: string;
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack?: () => void;
  onSkipToApp?: () => void;
  asideVisual?: React.ReactNode;
  children: React.ReactNode;
}

export const AuthShell: React.FC<AuthShellProps> = ({
  stepLabel,
  currentStep,
  totalSteps,
  title,
  subtitle,
  darkMode,
  onToggleTheme,
  onBack,
  onSkipToApp,
  asideVisual,
  children,
}) => {
  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[20px]" aria-hidden="true">
                account_balance_wallet
              </span>
            </div>
          )}
          <span className="font-headline text-[16px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface truncate">
            Catatan Keuangan
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSkipToApp && (
            <button
              type="button"
              onClick={onSkipToApp}
              className="px-3 py-2 min-h-[44px] rounded-xl font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
            >
              Ke Beranda
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Centered / Split Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Desktop Context Panel */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-5 pr-4">
            {stepLabel && (
              <span className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                {stepLabel}
              </span>
            )}
            <h1 className="font-display text-[32px] leading-[1.2] tracking-[-0.4px] font-bold text-light-on-surface dark:text-dark-on-surface text-balance">
              {title}
            </h1>
            <p className="font-body text-[15px] leading-[1.6] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {subtitle}
            </p>
            {currentStep !== undefined && totalSteps !== undefined && (
              <div className="flex items-center gap-1.5 pt-1" aria-label={`Langkah ${currentStep} dari ${totalSteps}`}>
                {Array.from({ length: totalSteps }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx + 1 <= currentStep
                        ? 'w-7 bg-light-primary dark:bg-dark-primary'
                        : 'w-3 bg-light-outline-variant dark:bg-dark-outline-variant'
                    }`}
                  />
                ))}
              </div>
            )}
            {asideVisual && <div className="pt-2">{asideVisual}</div>}
          </div>

          {/* Interactive Form / Card Container */}
          <div className="lg:col-span-7 w-full max-w-md lg:max-w-none mx-auto">
            <div className="p-5 sm:p-7 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-5">
              {/* Mobile Title Block */}
              <div className="lg:hidden flex flex-col gap-1.5">
                {stepLabel && (
                  <span className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary">
                    {stepLabel}
                  </span>
                )}
                <h1 className="font-display text-[24px] leading-[1.25] font-bold text-light-on-surface dark:text-dark-on-surface text-balance">
                  {title}
                </h1>
                <p className="font-body text-[13px] leading-[1.5] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {subtitle}
                </p>
                {currentStep !== undefined && totalSteps !== undefined && (
                  <div className="flex items-center gap-1.5 pt-1.5">
                    {Array.from({ length: totalSteps }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx + 1 <= currentStep
                            ? 'w-6 bg-light-primary dark:bg-dark-primary'
                            : 'w-2.5 bg-light-outline-variant dark:bg-dark-outline-variant'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
