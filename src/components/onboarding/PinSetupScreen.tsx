import React, { useEffect, useState } from 'react';
import { AuthShell } from './AuthShell';

interface PinSetupScreenProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  onComplete: (pin: string) => Promise<void> | void;
  onSkipPin?: () => Promise<void> | void;
  onSkipToApp?: () => void;
}

export const PinSetupScreen: React.FC<PinSetupScreenProps> = ({
  darkMode,
  onToggleTheme,
  onBack,
  onComplete,
  onSkipPin,
  onSkipToApp,
}) => {
  const [phase, setPhase] = useState<'create' | 'confirm'>('create');
  const [firstPin, setFirstPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const activePin = phase === 'create' ? firstPin : confirmPin;

  const pushDigit = (digit: string) => {
    if (saving) return;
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
          setTimeout(async () => {
            setSaving(true);
            try {
              await onComplete(next);
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : 'Gagal menyimpan PIN keamanan. Silakan coba lagi.',
              );
              setConfirmPin('');
            } finally {
              setSaving(false);
            }
          }, 180);
        } else {
          setError('PIN konfirmasi tidak sama. Silakan ulangi.');
          setTimeout(() => setConfirmPin(''), 350);
        }
      }
    }
  };

  const popDigit = () => {
    if (saving) return;
    setError('');
    if (phase === 'create') {
      setFirstPin((p) => p.slice(0, -1));
    } else {
      setConfirmPin((p) => p.slice(0, -1));
    }
  };

  const handleSkipPin = async () => {
    if (!onSkipPin || saving) return;
    setError('');
    setSaving(true);
    try {
      await onSkipPin();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal melanjutkan tanpa PIN. Silakan coba lagi.',
      );
      setSaving(false);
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
    if (saving) return;
    setPhase('create');
    setFirstPin('');
    setConfirmPin('');
    setError('');
  };

  return (
    <AuthShell
      stepLabel="Kunci Layar PIN (Opsional) · Langkah 4 dari 4"
      currentStep={4}
      totalSteps={4}
      title={phase === 'create' ? 'Buat Kunci Layar PIN 6 Digit?' : 'Konfirmasi PIN Anda'}
      subtitle={
        phase === 'create'
          ? 'Opsional: Pasang PIN untuk mengunci tampilan aplikasi di perangkat, atau lanjutkan tanpa PIN dan atur kapan saja di Menu.'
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
            Penggunaan PIN bersifat opsional. Anda tetap bisa mengaktifkan atau menonaktifkan PIN kapan saja melalui halaman Menu.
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
            {saving
              ? 'Menyimpan pengaturan akun...'
              : phase === 'create'
                ? 'Langkah 1/2: Masukkan PIN baru (opsional)'
                : 'Langkah 2/2: Ulangi PIN yang sama'}
          </p>
        )}

        {/* Tactile Numeric Keypad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              disabled={saving}
              onClick={() => pushDigit(num)}
              className="h-14 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums transition-all disabled:opacity-50"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={saving}
            onClick={handleResetPhase}
            className="h-14 rounded-2xl font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-50"
          >
            Ulangi
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => pushDigit('0')}
            className="h-14 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums transition-all disabled:opacity-50"
          >
            0
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={popDigit}
            aria-label="Hapus satu digit"
            className="h-14 rounded-2xl flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              backspace
            </span>
          </button>
        </div>

        {onSkipPin && (
          <div className="w-full max-w-[280px] pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSkipPin()}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors disabled:opacity-50"
            >
              Lanjutkan Tanpa PIN
            </button>
          </div>
        )}
      </div>
    </AuthShell>
  );
};
