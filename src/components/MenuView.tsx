
import React, { useState } from 'react';
import { CompositionTarget, Transaction, Wallet } from '../types/finance';
import { exportTransactionsToCsv } from '../utils/formatters';

interface MenuViewProps {
  darkMode: boolean;
  hideBalance: boolean;
  compositionTarget: CompositionTarget;
  transactions: Transaction[];
  wallets: Wallet[];
  onToggleTheme: () => void;
  onToggleBalance: () => void;
  onOpenTargetModal: () => void;
  onResetDemoData: () => void;
  onLogout: () => void | Promise<void>;
}

export const MenuView: React.FC<MenuViewProps> = ({
  darkMode,
  hideBalance,
  compositionTarget,
  transactions,
  wallets,
  onToggleTheme,
  onToggleBalance,
  onOpenTargetModal,
  onResetDemoData,
  onLogout,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleDownloadCsv = () => {
    const walletMap = Object.fromEntries(wallets.map((w) => [w.id, w.name]));
    const csv = exportTransactionsToCsv(transactions, walletMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', 'catatan-keuangan-nov-2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showFeedback('Berkas CSV berhasil diunduh.');
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify(
      { wallets, transactions, compositionTarget },
      null,
      2,
    );

    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', 'cadangan-catatan-keuangan.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showFeedback('Cadangan JSON berhasil diunduh.');
  };

  const handleConfirmReset = () => {
    onResetDemoData();
    setConfirmReset(false);
    showFeedback('Data awal November 2026 berhasil dipulihkan.');
  };

  const handleConfirmLogout = async () => {
    try {
      setLoggingOut(true);
      await onLogout();
    } catch (error) {
      console.error('Logout gagal:', error);
      showFeedback('Gagal keluar dari akun. Silakan coba lagi.');
      setLoggingOut(false);
      setConfirmLogout(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
          Menu &amp; Pengaturan
        </h1>
        <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Atur target komposisi kebutuhan, tampilan, privasi saldo, dan ekspor data
        </p>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-[13px] font-semibold"
        >
          {feedback}
        </div>
      )}

      {/* Preferensi Aplikasi */}
      <section className="flex flex-col gap-2">
        <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Preferensi &amp; Perencanaan
        </h2>

        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {/* Target Komposisi */}
          <button
            type="button"
            onClick={onOpenTargetModal}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  tune
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Target Komposisi Kebutuhan
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Saat ini: Primer {compositionTarget.primer}% · Sekunder {compositionTarget.sekunder}% · Tersier {compositionTarget.tersier}%
                </span>
              </div>
            </div>

            <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              chevron_right
            </span>
          </button>

          {/* Mode Gelap */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {darkMode ? 'dark_mode' : 'light_mode'}
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Mode Gelap
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {darkMode ? 'Tema gelap aktif' : 'Tema terang aktif'}
                </span>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              onClick={onToggleTheme}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                darkMode
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-outline-variant dark:bg-dark-outline-variant'
              }`}
            >
              <span className="sr-only">Aktifkan mode gelap</span>
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white dark:bg-dark-surface transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Sembunyikan Saldo */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {hideBalance ? 'visibility_off' : 'visibility'}
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Sembunyikan Nominal Saldo
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Lindungi angka saldo di tempat umum
                </span>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={hideBalance}
              onClick={onToggleBalance}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                hideBalance
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-outline-variant dark:bg-dark-outline-variant'
              }`}
            >
              <span className="sr-only">Sembunyikan saldo</span>
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white dark:bg-dark-surface transition-transform ${
                  hideBalance ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Ekspor & Cadangan */}
      <section className="flex flex-col gap-2">
        <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Data &amp; Cadangan Lokal
        </h2>

        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {/* Ekspor CSV */}
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  download
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Ekspor Transaksi ke CSV
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Buka di Excel atau Google Sheets ({transactions.length} baris)
                </span>
              </div>
            </div>

            <span className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary">
              Unduh
            </span>
          </button>

          {/* Cadangan JSON */}
          <button
            type="button"
            onClick={handleDownloadJson}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  folder_zip
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Cadangkan Data Lengkap (JSON)
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Simpan arsip dompet, transaksi, dan target
                </span>
              </div>
            </div>

            <span className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary">
              Unduh
            </span>
          </button>

          {/* Pulihkan Data */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  restart_alt
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Pulihkan Data Awal
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Kembalikan semua catatan ke data contoh November 2026
                </span>
              </div>
            </div>

            {confirmReset ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 min-h-[40px] rounded-lg text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="px-3 py-1.5 min-h-[40px] rounded-lg bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[12px] font-semibold"
                >
                  Ya, Pulihkan
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="font-label text-[13px] font-semibold text-light-error dark:text-dark-error hover:underline min-h-[44px] px-2 shrink-0"
              >
                Pulihkan
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Akun */}
      <section className="flex flex-col gap-2">
        <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Akun
        </h2>

        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/20 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  logout
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-error dark:text-dark-error">
                  Keluar dari Akun
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Akhiri sesi akun kamu di perangkat ini
                </span>
              </div>
            </div>

            <span className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </section>

      {/* Dialog Konfirmasi Logout */}
      {confirmLogout && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !loggingOut) {
              setConfirmLogout(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-sm rounded-3xl p-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl animate-[fadeIn_0.2s_ease-out]"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
                  logout
                </span>
              </div>

              <h3
                id="logout-title"
                className="font-headline text-[19px] font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                Yakin ingin keluar?
              </h3>

              <p className="font-body text-[13px] leading-relaxed mt-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Kamu akan keluar dari akun Meow Money Manager. Kamu perlu login kembali untuk mengakses akunmu.
              </p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setConfirmLogout(false)}
                className="flex-1 min-h-[46px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant dark:hover:bg-dark-surface-container transition-colors disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleConfirmLogout}
                className="flex-1 min-h-[46px] rounded-xl bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-[13px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loggingOut ? 'Memproses...' : 'Ya, Keluar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
