import React, { useState } from 'react';
import { UserProfile } from '../../types/finance';
import { AuthShell } from './AuthShell';

interface AddingCardScreenProps {
  userProfile: UserProfile;
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  onSaveCard: (input: {
    bankName: string;
    cardType: 'debit' | 'credit';
    network: 'VISA' | 'Mastercard' | 'GPN';
    holderName: string;
    last4: string;
    expiry: string;
    colorTheme: 'emerald' | 'indigo' | 'charcoal';
    initialBalance: number;
    createWallet: boolean;
  }) => Promise<void> | void;
  onSkipToApp: () => void;
}

const BANKS = ['BCA', 'Mandiri', 'BNI', 'BRI', 'Bank Jago', 'Jenius', 'Lainnya'];

const CARD_THEMES: { id: 'emerald' | 'indigo' | 'charcoal'; label: string; bg: string }[] = [
  { id: 'emerald', label: 'Zamrud', bg: 'bg-light-primary dark:bg-dark-primary-container text-white' },
  { id: 'indigo', label: 'Indigo', bg: 'bg-light-tertiary text-white' },
  { id: 'charcoal', label: 'Grafit', bg: 'bg-[#212623] text-white' },
];

export const AddingCardScreen: React.FC<AddingCardScreenProps> = ({
  userProfile,
  darkMode,
  onToggleTheme,
  onBack,
  onSaveCard,
  onSkipToApp,
}) => {
  const [bankName, setBankName] = useState('Mandiri');
  const [cardType, setCardType] = useState<'debit' | 'credit'>('debit');
  const [network, setNetwork] = useState<'VISA' | 'Mastercard' | 'GPN'>('VISA');
  const [cardNumber, setCardNumber] = useState('7742');
  const [holderName, setHolderName] = useState(
    userProfile.fullName && userProfile.fullName !== 'Pengguna Catatan Keuangan'
      ? userProfile.fullName.toUpperCase()
      : 'NADIA KUSUMA',
  );
  const [expiry, setExpiry] = useState('09/29');
  const [colorTheme, setColorTheme] = useState<'emerald' | 'indigo' | 'charcoal'>('emerald');
  const [initialBalance, setInitialBalance] = useState('2500000');
  const [createWallet, setCreateWallet] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCardNumberChange = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '').slice(0, 4);
    setCardNumber(digits);
  };

  const handleExpiryChange = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
  };

  const digitsOnly = cardNumber.replace(/\s/g, '');
  const last4 = digitsOnly.slice(-4).padStart(4, '•');
  const maskedPreview =
    digitsOnly.length >= 4
      ? `••••  ••••  ••••  ${last4}`
      : '••••  ••••  ••••  ••••';

  const activeThemeClass = CARD_THEMES.find((t) => t.id === colorTheme)?.bg || CARD_THEMES[0].bg;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (digitsOnly.length !== 4) {
      setError('Masukkan 4 digit terakhir kartu saja. Jangan masukkan nomor kartu lengkap.');
      return;
    }
    if (!holderName.trim()) {
      setError('Nama pemegang kartu wajib diisi.');
      return;
    }
    if (expiry.length < 4) {
      setError('Masukkan masa berlaku MM/YY dengan benar.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSaveCard({
        bankName,
        cardType,
        network,
        holderName: holderName.trim(),
        last4: digitsOnly.slice(-4),
        expiry,
        colorTheme,
        initialBalance: Number(initialBalance.replace(/[^0-9]/g, '')) || 0,
        createWallet,
      });
    } catch {
      setError('Gagal menyimpan kartu. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthShell
      stepLabel="Hubungkan Kartu"
      title="Tambah Kartu Bank"
      subtitle="Simpan label kartu untuk membantu mengenali dompet. Jangan masukkan nomor kartu lengkap atau CVV."
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
      onBack={onBack}
      onSkipToApp={onSkipToApp}
      asideVisual={
        /* Live Card Preview on Desktop */
        <div className={`p-6 rounded-2xl ${activeThemeClass} flex flex-col justify-between min-h-[196px] shadow-md transition-colors duration-200`}>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-headline text-[16px] font-bold tracking-tight">{bankName}</span>
              <span className="font-label text-[11px] opacity-80">
                {cardType === 'debit' ? 'Kartu Debit' : 'Kartu Kredit'}
              </span>
            </div>
            <span className="font-mono text-[13px] font-semibold tracking-wider opacity-90">
              {network}
            </span>
          </div>

          <div className="font-mono text-[18px] tracking-[0.12em] tabular-nums py-3">
            {maskedPreview}
          </div>

          <div className="flex items-end justify-between gap-2 text-[12px]">
            <div className="flex flex-col min-w-0">
              <span className="opacity-70 text-[10px]">Pemegang Kartu</span>
              <span className="font-label font-semibold truncate">{holderName || 'NAMA PEMEGANG'}</span>
            </div>
            <div className="flex flex-col text-right shrink-0">
              <span className="opacity-70 text-[10px]">Berlaku</span>
              <span className="font-mono font-semibold tabular-nums">{expiry || 'MM/YY'}</span>
            </div>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Mobile Live Card Preview */}
        <div className={`lg:hidden p-5 rounded-2xl ${activeThemeClass} flex flex-col justify-between min-h-[172px] transition-colors duration-200`}>
          <div className="flex items-center justify-between">
            <div>
              <span className="font-headline text-[15px] font-bold block">{bankName}</span>
              <span className="font-label text-[11px] opacity-80">
                {cardType === 'debit' ? 'Kartu Debit' : 'Kartu Kredit'}
              </span>
            </div>
            <span className="font-mono text-[12px] font-semibold opacity-90">{network}</span>
          </div>
          <div className="font-mono text-[16px] tracking-[0.12em] tabular-nums py-2">
            {maskedPreview}
          </div>
          <div className="flex items-end justify-between gap-2 text-[12px]">
            <span className="font-label font-semibold truncate">{holderName || 'NAMA PEMEGANG'}</span>
            <span className="font-mono font-semibold tabular-nums shrink-0">{expiry || 'MM/YY'}</span>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-[13px] font-medium">
            {error}
          </div>
        )}

        {/* Color Theme Selector */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Warna Kartu
          </span>
          <div className="flex items-center gap-2">
            {CARD_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setColorTheme(t.id)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-[12px] font-label font-semibold border transition-colors ${
                  colorTheme === t.id
                    ? 'border-light-primary dark:border-dark-primary bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Bank Penerbit
            </span>
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            >
              {BANKS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Jenis Kartu
            </span>
            <select
              value={cardType}
              onChange={(e) => setCardType(e.target.value as 'debit' | 'credit')}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            >
              <option value="debit">Kartu Debit</option>
              <option value="credit">Kartu Kredit</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Jaringan
            </span>
            <select
              value={network}
              onChange={(e) => setNetwork(e.target.value as 'VISA' | 'Mastercard' | 'GPN')}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            >
              <option value="VISA">VISA</option>
              <option value="Mastercard">Mastercard</option>
              <option value="GPN">GPN</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nomor Kartu
          </span>
          <input
            type="text"
            inputMode="numeric"
            required
            maxLength={4}
            placeholder="7742"
            value={cardNumber}
            onChange={(e) => handleCardNumberChange(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[15px] tabular-nums"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <label className="sm:col-span-6 flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nama di Kartu
            </span>
            <input
              type="text"
              required
              value={holderName}
              onChange={(e) => setHolderName(e.target.value.toUpperCase())}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            />
          </label>

          <label className="sm:col-span-3 flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Berlaku
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="MM/YY"
              value={expiry}
              onChange={(e) => handleExpiryChange(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px] tabular-nums"
            />
          </label>


        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Saldo Awal / Limit Kartu (Rp)
          </span>
          <input
            type="number"
            min={0}
            value={initialBalance}
            onChange={(e) => setInitialBalance(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[15px] tabular-nums"
          />
        </label>

        <label className="flex items-center gap-2.5 cursor-pointer py-1">
          <input
            type="checkbox"
            checked={createWallet}
            onChange={(e) => setCreateWallet(e.target.checked)}
            className="w-4 h-4 rounded accent-light-primary dark:accent-dark-primary"
          />
          <span className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Otomatis tambahkan sebagai dompet aktif di Beranda
          </span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors disabled:opacity-50"
        >
          {saving ? 'Menyimpan Kartu...' : 'Simpan Kartu & Lanjutkan'}
        </button>
      </form>
    </AuthShell>
  );
};
