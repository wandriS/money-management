import React, { useEffect, useState } from 'react';
import { AuthShell } from './AuthShell';

interface PinSetupScreenProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  onComplete: (pin: string) => void;
  onSkipToApp: () => void;
}

export const PinSetupScreen: React.FC<PinSetupScreenProps> = ({
  darkMode,
  onToggleTheme,
  onBack,
  onComplete,
  onSkipToApp,
}) => {
  const [phase, setPhase] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  const activePin = phase === 'create' ? firstPin : confirmPin;

  const pushDigit = (digit: string) => {
    setError('');
    if (phase === 'create') {
      if (firstPin.length >= 6) return;
      const next = firstPin + digit;
      setFirstPin(next);
      if (next.length === 6) {
        setTimeout(() => setPhase('confirm'), 160);
      }
    } else {
      if (confirmPin.length >= 6) return;
      const next = confirmPin + digit;
      setConfirmPin(next);
      if (next.length === 6) {
        if (next === firstPin) {
          setTimeout(() => onComplete(next), 180);
        } else {
          setError('PIN konfirmasi tidak sama. Silakan ulangi.');
          setTimeout(() => setConfirmPin(''), 350);
        }
      }
    }
  };

  const popDigit = () => {
    setError('');
    if (phase === 'create') {
      setFirstPin((p) => p.slice(0, -1));
    } else {
      setConfirmPin((p) => p.slice(0, -1));
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        popDigit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleResetPhase = () => {
    setPhase('create');
    setFirstPin('');
    setConfirmPin('');
    setError('');
  };

  return (
    <AuthShell
      stepLabel="Keamanan PIN · Langkah 4 dari 4"
      currentStep={4}
      totalSteps={4}
      title={phase === 'create' ? 'Buat PIN Keamanan 6 Digit' : 'Konfirmasi PIN Anda'}
      subtitle={
        phase === 'create'
          ? 'PIN digunakan untuk membuka aplikasi dengan cepat dan mengotorisasi perubahan saldo.'
          : 'Masukkan kembali 6 digit PIN yang sama untuk memastikan tidak ada salah ketik.'
      }
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
      onBack={phase === 'confirm' ? handleResetPhase : onBack}
      onSkipToApp={onSkipToApp}
      asideVisual={
        <div className="p-4 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-3">
          <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true">
            lock
          </span>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Anda dapat mengetik angka langsung dari keyboard atau menekan tombol angka di layar.
          </p>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-6 py-2">
        {/* 6 PIN Dots */}
        <div className="flex items-center gap-3.5" aria-label={`${activePin.length} dari 6 digit terisi`}>
          {Array.from({ length: 6 }).map((_, idx) => {
            const filled = idx < activePin.length;
            return (
              <span
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-100 ${
                  filled
                    ? 'bg-light-primary dark:bg-dark-primary border-light-primary dark:border-dark-primary scale-110'
                    : 'bg-transparent border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              />
            );
          })}
        </div>

        {error ? (
          <p role="alert" className="text-[13px] font-medium text-light-error dark:text-dark-error text-center min-h-[20px]">
            {error}
          </p>
        ) : (
          <p className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant min-h-[20px]">
            {phase === 'create' ? 'Langkah 1/2: Masukkan PIN baru' : 'Langkah 2/2: Ulangi PIN yang sama'}
          </p>
        )}

        {/* Tactile Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => pushDigit(num)}
              className="h-14 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums transition-all"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            onClick={handleResetPhase}
            className="h-14 rounded-2xl font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            Ulangi
          </button>

          <button
            type="button"
            onClick={() => pushDigit('0')}
            className="h-14 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums transition-all"
          >
            0
          </button>

          <button
            type="button"
            onClick={popDigit}
            aria-label="Hapus satu digit"
            className="h-14 rounded-2xl flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              backspace
            </span>
          </button>
        </div>
      </div>
    </AuthShell>
  );
};
