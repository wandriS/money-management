import React, { useEffect, useState } from 'react';
import {
  CompositionTarget,
  Transaction,
  UserProfile,
  Wallet,
} from '../types/finance';
import { exportTransactionsToCsv, formatRupiah } from '../utils/formatters';
import {
  hashPin,
  isPinEnabled,
  PIN_DISABLED_VALUE,
  verifyPinHash,
} from '../utils/pinHash';
import { PWAInstallButton } from './PWAInstallButton';

interface MenuViewProps {
  uid: string;
  userProfile: UserProfile;
  darkMode: boolean;
  hideBalance: boolean;
  compositionTarget: CompositionTarget;
  transactions: Transaction[];
  wallets: Wallet[];
  onToggleTheme: () => void;
  onToggleBalance: () => void;
  onOpenTargetModal: () => void;
  onResetDemoData: () => void;
  onUpdateProfile: (updates: {
    fullName: string;
    phone: string;
    currency: string;
    occupation: string;
    monthlyIncomeEstimate: number;
  }) => Promise<void>;
  onUpdatePinHash: (newPinHash: string) => Promise<void>;
  onLockApp: () => void;
  onStartProductTour?: () => void;
  onLogout: () => void | Promise<void>;
}

const OCCUPATIONS = [
  'Karyawan Tetap',
  'Pekerja Lepas / Kreator',
  'Wirausaha / Pemilik Usaha',
  'Mahasiswa / Pelajar',
];

export const MenuView: React.FC<MenuViewProps> = ({
  uid,
  userProfile,
  darkMode,
  hideBalance,
  compositionTarget,
  transactions,
  wallets,
  onToggleTheme,
  onToggleBalance,
  onOpenTargetModal,
  onResetDemoData,
  onUpdateProfile,
  onUpdatePinHash,
  onLockApp,
  onStartProductTour,
  onLogout,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(userProfile.fullName);
  const [phone, setPhone] = useState(userProfile.phone);
  const [currency, setCurrency] = useState(userProfile.currency || 'IDR');
  const [occupation, setOccupation] = useState(
    userProfile.occupation || OCCUPATIONS[0],
  );
  const [monthlyIncome, setMonthlyIncome] = useState(
    String(userProfile.monthlyIncomeEstimate || 0),
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [changingPin, setChangingPin] = useState(false);
  const [disablingPin, setDisablingPin] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [disablePinInput, setDisablePinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const pinEnabled = isPinEnabled(userProfile.pinHash);

  useEffect(() => {
    setFullName(userProfile.fullName);
    setPhone(userProfile.phone);
    setCurrency(userProfile.currency || 'IDR');
    setOccupation(userProfile.occupation || OCCUPATIONS[0]);
    setMonthlyIncome(String(userProfile.monthlyIncomeEstimate || 0));
  }, [userProfile]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        fullName: fullName.trim() || 'Pengguna',
        phone: phone.trim(),
        currency,
        occupation,
        monthlyIncomeEstimate: Math.max(0, Number(monthlyIncome) || 0),
      });
      setEditingProfile(false);
      showFeedback('Profil akun berhasil diperbarui dan disinkronkan.');
    } catch {
      showFeedback('Gagal memperbarui profil. Periksa koneksi Anda.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');

    if (!/^\d{6}$/.test(newPin)) {
      setPinError('PIN baru harus 6 digit angka.');
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinError('Konfirmasi PIN baru tidak cocok.');
      return;
    }

    setSavingPin(true);
    try {
      if (pinEnabled && userProfile.pinHash) {
        const valid = await verifyPinHash(uid, currentPin, userProfile.pinHash);
        if (!valid) {
          setPinError('PIN saat ini tidak sesuai.');
          setSavingPin(false);
          return;
        }
      }
      const nextHash = await hashPin(uid, newPin);
      await onUpdatePinHash(nextHash);
      setChangingPin(false);
      setDisablingPin(false);
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
      showFeedback(
        pinEnabled
          ? 'PIN keamanan 6 digit berhasil diperbarui.'
          : 'Kunci layar PIN 6 digit berhasil diaktifkan.',
      );
    } catch {
      setPinError('Gagal memperbarui PIN. Silakan coba lagi.');
    } finally {
      setSavingPin(false);
    }
  };

  const handleDisablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');

    if (!/^\d{6}$/.test(disablePinInput)) {
      setPinError('Masukkan 6 digit PIN saat ini untuk menonaktifkan PIN.');
      return;
    }

    setSavingPin(true);
    try {
      if (pinEnabled && userProfile.pinHash) {
        const valid = await verifyPinHash(uid, disablePinInput, userProfile.pinHash);
        if (!valid) {
          setPinError('PIN saat ini tidak sesuai.');
          setSavingPin(false);
          return;
        }
      }
      await onUpdatePinHash(PIN_DISABLED_VALUE);
      setDisablingPin(false);
      setChangingPin(false);
      setDisablePinInput('');
      showFeedback('Kunci layar PIN berhasil dinonaktifkan.');
    } catch {
      setPinError('Gagal menonaktifkan PIN. Silakan coba lagi.');
    } finally {
      setSavingPin(false);
    }
  };

  const handleDownloadCsv = () => {
    const walletMap = Object.fromEntries(wallets.map((w) => [w.id, w.name]));
    const csv = exportTransactionsToCsv(transactions, walletMap);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', 'catatan-keuangan.csv');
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
    showFeedback('Semua data keuangan akun berhasil direset.');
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
          Kelola profil akun, keamanan PIN, sinkronisasi cloud, dan instalasi aplikasi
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

      {/* Profil & Keamanan Akun */}
      <section className="flex flex-col gap-2">
        <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Profil &amp; Keamanan Akun
        </h2>

        <div
          data-tour="profile-settings"
          className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden"
        >
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 font-headline font-bold text-[15px]">
                  {(userProfile.fullName || userProfile.email || 'P')
                    .slice(0, 1)
                    .toUpperCase()}
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                    {userProfile.fullName || 'Pengguna Catatan Keuangan'}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {userProfile.email}
                    {userProfile.phone ? ` · ${userProfile.phone}` : ''}
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {userProfile.occupation || 'Belum diatur'} · Estimasi{' '}
                    {formatRupiah(userProfile.monthlyIncomeEstimate || 0)}/bln ({userProfile.currency || 'IDR'})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingProfile((v) => !v)}
                className="px-3 py-1.5 min-h-[36px] rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary shrink-0"
              >
                {editingProfile ? 'Batal' : 'Ubah Profil'}
              </button>
            </div>

            {editingProfile && (
              <form
                onSubmit={handleSaveProfile}
                className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Nama Lengkap
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Nomor HP
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Pekerjaan
                  </span>
                  <select
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
                  >
                    {OCCUPATIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {occ}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Mata Uang
                  </span>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px]"
                  >
                    <option value="IDR">IDR — Rupiah</option>
                    <option value="USD">USD — US Dollar</option>
                    <option value="SGD">SGD — Singapore Dollar</option>
                  </select>
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Estimasi Penghasilan Bulanan
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
                  />
                </label>

                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-4 py-2 min-h-[40px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold disabled:opacity-50"
                  >
                    {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Kunci Layar PIN 6 Digit (Opsional) */}
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {pinEnabled ? 'pin' : 'lock_open'}
                  </span>
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Kunci Layar PIN 6 Digit
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {pinEnabled
                      ? 'Aktif — Mengunci tampilan sesi aplikasi di perangkat ini'
                      : 'Nonaktif — Aplikasi langsung terbuka tanpa PIN'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={pinEnabled}
                onClick={() => {
                  setPinError('');
                  if (pinEnabled) {
                    setChangingPin(false);
                    setDisablePinInput('');
                    setDisablingPin((v) => !v);
                  } else {
                    setDisablingPin(false);
                    setCurrentPin('');
                    setNewPin('');
                    setConfirmNewPin('');
                    setChangingPin((v) => !v);
                  }
                }}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  pinEnabled
                    ? 'bg-light-primary dark:bg-dark-primary'
                    : 'bg-light-outline-variant dark:bg-dark-outline-variant'
                }`}
              >
                <span className="sr-only">
                  {pinEnabled ? 'Nonaktifkan kunci layar PIN' : 'Aktifkan kunci layar PIN'}
                </span>
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white dark:bg-dark-surface transition-transform ${
                    pinEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pl-[52px]">
              {pinEnabled ? (
                <>
                  <button
                    type="button"
                    onClick={onLockApp}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface"
                  >
                    Kunci Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDisablingPin(false);
                      setPinError('');
                      setChangingPin((v) => !v);
                    }}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary"
                  >
                    {changingPin ? 'Batal Ubah' : 'Ubah PIN'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChangingPin(false);
                      setDisablePinInput('');
                      setPinError('');
                      setDisablingPin((v) => !v);
                    }}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg border border-light-error/30 dark:border-dark-error/30 font-label text-[12px] font-semibold text-light-error dark:text-dark-error"
                  >
                    {disablingPin ? 'Batal' : 'Nonaktifkan PIN'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDisablingPin(false);
                    setPinError('');
                    setCurrentPin('');
                    setNewPin('');
                    setConfirmNewPin('');
                    setChangingPin((v) => !v);
                  }}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary"
                >
                  {changingPin ? 'Batal' : 'Pasang PIN'}
                </button>
              )}
            </div>

            {changingPin && (
              <form
                onSubmit={handleSaveNewPin}
                className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-3"
              >
                {pinError && (
                  <p role="alert" className="text-[12px] font-medium text-light-error dark:text-dark-error">
                    {pinError}
                  </p>
                )}
                <div className={`grid grid-cols-1 ${pinEnabled ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-2.5`}>
                  {pinEnabled && (
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="PIN Saat Ini"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
                    />
                  )}
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="PIN Baru (6 digit)"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="Ulangi PIN Baru"
                    value={confirmNewPin}
                    onChange={(e) => setConfirmNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPin}
                    className="px-4 py-2 min-h-[40px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold disabled:opacity-50"
                  >
                    {savingPin ? 'Menyimpan...' : pinEnabled ? 'Simpan PIN Baru' : 'Aktifkan PIN'}
                  </button>
                </div>
              </form>
            )}

            {disablingPin && pinEnabled && (
              <form
                onSubmit={handleDisablePin}
                className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-3"
              >
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Masukkan PIN 6 digit saat ini untuk menonaktifkan kunci layar aplikasi.
                </p>
                {pinError && (
                  <p role="alert" className="text-[12px] font-medium text-light-error dark:text-dark-error">
                    {pinError}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="Masukkan PIN Saat Ini"
                    value={disablePinInput}
                    onChange={(e) => setDisablePinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[13px]"
                  />
                  <button
                    type="submit"
                    disabled={savingPin}
                    className="px-4 py-2 min-h-[40px] rounded-xl bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-[13px] font-semibold disabled:opacity-50 shrink-0"
                  >
                    {savingPin ? 'Memproses...' : 'Matikan PIN'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Aplikasi & Perangkat (PWA) */}
      <section className="flex flex-col gap-2">
        <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
          Aplikasi &amp; Sinkronisasi Perangkat
        </h2>
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
          <PWAInstallButton variant="card" />
        </div>
      </section>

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
          Data &amp; Cadangan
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

          {/* Reset Data */}
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-error dark:text-dark-error flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  restart_alt
                </span>
              </span>

              <div className="flex flex-col">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Kosongkan Data Keuangan
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Hapus dompet, transaksi, anggaran, dan notifikasi akun ini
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
                  Ya, Hapus
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="font-label text-[13px] font-semibold text-light-error dark:text-dark-error hover:underline min-h-[44px] px-2 shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Bantuan & Panduan */}
      {onStartProductTour && (
        <section className="flex flex-col gap-2">
          <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
            Bantuan &amp; Panduan Aplikasi
          </h2>

          <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={onStartProductTour}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[#eaf5ff] dark:bg-[#142b46] text-[#1674c8] dark:text-[#70c9ff] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    help
                  </span>
                </span>

                <div className="flex flex-col">
                  <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Panduan Interaktif Bersama Mimo
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Putar ulang tur pengenalan fitur Meow Money Manager
                  </span>
                </div>
              </div>

              <span className="font-label text-[13px] font-semibold text-[#1674c8] dark:text-[#70c9ff] shrink-0">
                Mulai Tur
              </span>
            </button>
          </div>
        </section>
      )}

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
                  Bersihkan sesi akun ini dari perangkat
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
                Data Anda tetap aman tersinkronisasi di cloud. Cache perangkat akan dibersihkan saat keluar.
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
