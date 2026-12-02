import React, { useState } from "react";
import { CompositionTarget, UserProfile } from "../../types/finance";
import { formatRupiah } from "../../utils/formatters";
import { AuthShell } from "./AuthShell";

interface AccountSetupScreenProps {
  userProfile: UserProfile;
  compositionTarget: CompositionTarget;
  darkMode: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  onSubmit: (data: {
    currency: string;
    occupation: string;
    monthlyIncomeEstimate: number;
    target: CompositionTarget;
  }) => void;
}

const OCCUPATIONS = [
  "Karyawan Tetap",
  "Pekerja Lepas / Kreator",
  "Wirausaha / Pemilik Usaha",
  "Mahasiswa / Pelajar",
];

const TARGET_PRESETS: {
  label: string;
  desc: string;
  target: CompositionTarget;
}[] = [
  {
    label: "Standar 50/30/20",
    desc: "Primer 50% · Sekunder 30% · Tersier 20%",
    target: { primer: 50, sekunder: 30, tersier: 20 },
  },
  {
    label: "Hemat 60/25/15",
    desc: "Fokus tabungan & kebutuhan pokok",
    target: { primer: 60, sekunder: 25, tersier: 15 },
  },
  {
    label: "Fleksibel 45/35/20",
    desc: "Lebih lega untuk pengembangan diri",
    target: { primer: 45, sekunder: 35, tersier: 20 },
  },
];

const formatNumber = (value: string | number) => {
  const numericValue = String(value).replace(/\D/g, "");
  if (!numericValue) return "";
  return new Intl.NumberFormat("id-ID").format(Number(numericValue));
};

export const AccountSetupScreen: React.FC<AccountSetupScreenProps> = ({
  userProfile,
  compositionTarget,
  darkMode,
  onToggleTheme,
  onBack,
  onSubmit,
}) => {
  const [currency, setCurrency] = useState(userProfile.currency || "IDR");
  const [occupation, setOccupation] = useState(
    userProfile.occupation || OCCUPATIONS[0],
  );
  const [incomeEstimate, setIncomeEstimate] = useState(
    formatNumber(userProfile.monthlyIncomeEstimate || 12500000),
  );
  const [selectedTarget, setSelectedTarget] =
    useState<CompositionTarget>(compositionTarget);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericIncome = Number(incomeEstimate.replace(/[^0-9]/g, "")) || 0;
    onSubmit({
      currency,
      occupation,
      monthlyIncomeEstimate: numericIncome,
      target: selectedTarget,
    });
  };


  return (
    <AuthShell
      stepLabel="Pengaturan Akun · Langkah 2 dari 4"
      currentStep={2}
      totalSteps={4}
      title="Sesuaikan Profil Keuangan"
      subtitle="Pilih mata uang, profil penghasilan, dan rasio target pengeluaran bulanan Anda."
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
      onBack={onBack}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mata Uang Utama
            </span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            >
              <option value="IDR">IDR — Rupiah (Rp)</option>
              <option value="USD">USD — US Dollar ($)</option>
              <option value="SGD">SGD — Singapore Dollar (S$)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Profil Pekerjaan
            </span>
            <select
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            >
              {OCCUPATIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="setup-income"
            className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Estimasi Pemasukan Bulanan (Rp)
          </label>
          <input
            id="setup-income"
            type="text"
            inputMode="numeric"
            value={incomeEstimate}
            onChange={(e) => {
              setIncomeEstimate(formatNumber(e.target.value));
            }}
            placeholder="Masukkan pemasukan"
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[15px] tabular-nums"
          />
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {[5000000, 10000000, 20000000, 50000000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setIncomeEstimate(formatNumber(val))}
                className="px-2.5 py-1 min-h-[32px] rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-label font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary tabular-nums"
              >
                {formatRupiah(val)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Pilih Target Komposisi Kebutuhan
          </span>
          <div className="flex flex-col gap-2">
            {TARGET_PRESETS.map((preset) => {
              const active =
                selectedTarget.primer === preset.target.primer &&
                selectedTarget.sekunder === preset.target.sekunder;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSelectedTarget(preset.target)}
                  className={`p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? "border-light-primary dark:border-dark-primary bg-light-surface-variant/60 dark:bg-dark-surface-variant/60"
                      : "border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {preset.label}
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {preset.desc}
                    </span>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${
                      active
                        ? "text-light-primary dark:text-dark-primary material-symbols-filled"
                        : "text-light-outline-variant dark:text-dark-outline-variant"
                    }`}
                    aria-hidden="true"
                  >
                    {active ? "check_circle" : "radio_button_unchecked"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors mt-1"
        >
          Simpan &amp; Lanjutkan Verifikasi
        </button>
      </form>
    </AuthShell>
  );
};
