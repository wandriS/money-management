import React from "react";
import {
  CompositionTarget,
  NavTab,
  NeedTier,
  Transaction,
  Wallet,
} from "../types/finance";
import {
  formatCompactRupiah,
  formatDisplayDate,
  formatRupiah,
  getCurrentPeriodLabel,
} from "../utils/formatters";

interface BudgetAlert {
  id: string;
  category: string;
  limit: number;
  spent: number;
  pct: number;
}

interface BerandaViewProps {
  wallets: Wallet[];
  transactions: Transaction[];
  hideBalance: boolean;
  onToggleBalance: () => void;
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  netCashflow: number;
  primerAmount: number;
  sekunderAmount: number;
  tersierAmount: number;
  primerPct: number;
  sekunderPct: number;
  tersierPct: number;
  compositionTarget: CompositionTarget;
  highestWarningBudget: BudgetAlert | null;
  onOpenCatat: () => void;
  onOpenTransfer: () => void;
  onOpenTargetModal: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

const NEED_TIER_LABELS: Record<NeedTier, { label: string; textClass: string }> =
  {
    primer: {
      label: "Primer",
      textClass: "text-light-primary dark:text-dark-primary",
    },
    sekunder: {
      label: "Sekunder",
      textClass: "text-light-secondary dark:text-dark-secondary",
    },
    tersier: {
      label: "Tersier",
      textClass: "text-light-tertiary dark:text-dark-tertiary",
    },
  };

export const BerandaView: React.FC<BerandaViewProps> = ({
  wallets,
  transactions,
  hideBalance,
  onToggleBalance,
  totalBalance,
  totalIncome,
  totalExpense,
  netCashflow,
  primerAmount,
  sekunderAmount,
  tersierAmount,
  primerPct,
  sekunderPct,
  tersierPct,
  compositionTarget,
  highestWarningBudget,
  onOpenCatat,
  onOpenTransfer,
  onOpenTargetModal,
  onNavigateTab,
  onSelectTransaction,
}) => {
  const walletMap = Object.fromEntries(wallets.map((w) => [w.id, w.name]));
  const topWallets = wallets.slice(0, 3);
  const recentTransactions = transactions.slice(0, 4);

  const getIconContainerStyle = (tx: Transaction) => {
    if (tx.type === "income") {
      return "bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary";
    }
    if (tx.needTier === "sekunder") {
      return "bg-light-secondary-container/25 dark:bg-dark-secondary-container/40 text-light-secondary dark:text-dark-secondary";
    }
    if (tx.needTier === "tersier") {
      return "bg-light-tertiary-container/20 dark:bg-dark-tertiary-container/40 text-light-tertiary dark:text-dark-tertiary";
    }
    return "bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Left / Main Column */}
      <div className="lg:col-span-7 flex flex-col gap-5 lg:gap-6">
        {/* Total Saldo Hero Card */}
        <section aria-labelledby="heading-saldo">
          <article
            data-tour="dashboard-balance"
            className="p-6 rounded-2xl bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span
                  id="heading-saldo"
                  className="font-label text-[12px] font-semibold tracking-[0.2px] opacity-90"
                >
                  Total Saldo Semua Dompet
                </span>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-[30px] sm:text-[36px] leading-[1.2] tracking-[-0.4px] font-bold tabular-nums">
                    {hideBalance ? "Rp ••••••••" : formatRupiah(totalBalance)}
                  </h1>
                  <button
                    type="button"
                    onClick={onToggleBalance}
                    aria-label={
                      hideBalance ? "Tampilkan saldo" : "Sembunyikan saldo"
                    }
                    className="inline-flex items-center justify-center w-11 h-11 -my-1 rounded-full hover:bg-light-primary-container dark:hover:bg-dark-primary/20 transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      {hideBalance ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Wallet Quick Summary Strip */}
            {/* Wallet Quick Summary Strip */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-light-on-primary/20 dark:border-dark-on-primary-container/20">
              {topWallets.length > 0 ? (
                topWallets.map((wallet) => (
                  <button
                    key={wallet.id}
                    type="button"
                    onClick={() => onNavigateTab("dompet")}
                    className="flex flex-col text-left min-h-[44px] justify-center rounded-md hover:bg-white/10 px-1.5 -mx-1.5 py-1 transition-colors"
                  >
                    <span className="font-label text-[11px] font-medium opacity-80 truncate">
                      {wallet.name}
                    </span>
                    <span className="font-label text-[12px] font-semibold tabular-nums truncate">
                      {hideBalance ? "Rp •••••" : formatRupiah(wallet.balance)}
                    </span>
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigateTab("dompet")}
                  className="col-span-3 text-left text-[12px] opacity-80 min-h-[44px]"
                >
                  Belum ada dompet. Tambahkan dompet pertamamu.
                </button>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                data-tour="add-transaction"
                onClick={onOpenCatat}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors duration-100 font-label text-[14px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span
                  className="material-symbols-outlined text-[18px] shrink-0"
                  aria-hidden="true"
                >
                  add_circle
                </span>
                Catat
              </button>

              <button
                type="button"
                onClick={onOpenTransfer}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-light-primary-container dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-on-primary/25 dark:border-dark-on-primary/25 hover:opacity-95 transition-opacity duration-100 font-label text-[14px] font-semibold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span
                  className="material-symbols-outlined text-[18px] shrink-0"
                  aria-hidden="true"
                >
                  swap_horiz
                </span>
                Transfer
              </button>
            </div>
          </article>
        </section>

        {/* Ringkasan Bulan Ini */}
        <section
          aria-labelledby="heading-ringkasan"
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="heading-ringkasan"
              className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              Ringkasan Bulan Ini
            </h2>
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              {getCurrentPeriodLabel(new Date(), true)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 items-stretch">
            <article className="h-full p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pemasukan
                </span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  south_west
                </span>
              </div>
              <p className="font-title text-[16px] sm:text-[18px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                {hideBalance ? "+Rp •••••••" : formatRupiah(totalIncome, true)}
              </p>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Gaji &amp; proyek lepas
              </span>
            </article>

            <article className="h-full p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pengeluaran
                </span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-error dark:text-dark-error"
                  aria-hidden="true"
                >
                  north_east
                </span>
              </div>
              <p className="font-title text-[16px] sm:text-[18px] font-semibold text-light-error dark:text-dark-error tabular-nums">
                {hideBalance
                  ? "-Rp •••••••"
                  : formatRupiah(-totalExpense, true)}
              </p>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Sisa kas{" "}
                {hideBalance ? "••••" : formatCompactRupiah(netCashflow)}
              </span>
            </article>
          </div>
        </section>

        {/* Peringatan Anggaran (>=80%) - shown inline on mobile, right column on desktop */}
        {highestWarningBudget && (
          <section aria-label="Peringatan Anggaran" className="lg:hidden">
            <article className="p-4 rounded-2xl bg-light-secondary-container/25 dark:bg-dark-secondary-container/30 border border-light-secondary/30 dark:border-dark-secondary/30 flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[20px] text-light-secondary dark:text-dark-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  warning
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Anggaran {highestWarningBudget.category}{" "}
                    {highestWarningBudget.pct}%
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Terpakai {formatRupiah(highestWarningBudget.spent)} dari
                    batas {formatRupiah(highestWarningBudget.limit)} bulan ini.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("laporan")}
                className="font-label text-[13px] font-semibold text-light-secondary dark:text-dark-secondary shrink-0 min-h-[44px] px-2 hover:underline whitespace-nowrap"
              >
                Cek
              </button>
            </article>
          </section>
        )}

        {/* Transaksi Terbaru */}
        <section
          aria-labelledby="heading-transaksi"
          className="flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="heading-transaksi"
              className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              Transaksi Terbaru
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("transaksi")}
              className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline shrink-0 min-h-[44px] px-1 whitespace-nowrap"
            >
              Lihat Semua
            </button>
          </div>

          <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
            {recentTransactions.length === 0 ? (
              <div className="p-6 text-center text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Belum ada transaksi tercatat. Ketuk Catat untuk memulai.
              </div>
            ) : (
              recentTransactions.map((tx) => {
                const tierInfo = tx.needTier
                  ? NEED_TIER_LABELS[tx.needTier]
                  : null;
                const amountDisplay =
                  tx.type === "income"
                    ? formatRupiah(tx.amount, true)
                    : tx.type === "expense"
                      ? formatRupiah(-tx.amount, true)
                      : formatRupiah(tx.amount);

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getIconContainerStyle(tx)}`}
                      >
                        <span
                          className="material-symbols-outlined text-[20px]"
                          aria-hidden="true"
                        >
                          {tx.icon}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {tx.title}
                        </span>
                        <div className="flex items-center gap-1.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex-wrap">
                          <span>{walletMap[tx.walletId] || tx.walletId}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDisplayDate(tx.date)}</span>
                          {tierInfo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-medium ${tierInfo.textClass}`}
                              >
                                {tierInfo.label}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-label text-[14px] font-semibold tabular-nums shrink-0 ${
                        tx.type === "income"
                          ? "text-light-primary dark:text-dark-primary"
                          : tx.type === "expense"
                            ? "text-light-error dark:text-dark-error"
                            : "text-light-on-surface dark:text-dark-on-surface"
                      }`}
                    >
                      {hideBalance ? "Rp •••••" : amountDisplay}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Right / Secondary Column on Desktop, Inline on Mobile */}
      <div className="lg:col-span-5 flex flex-col gap-5 lg:gap-6">
        {/* Komposisi Kebutuhan (50/30/20) */}
        <section aria-labelledby="heading-komposisi">
          <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
            <header className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <h2
                  id="heading-komposisi"
                  className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  Komposisi Kebutuhan
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Realisasi vs target {compositionTarget.primer}/
                  {compositionTarget.sekunder}/{compositionTarget.tersier}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenTargetModal}
                className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline shrink-0 min-h-[44px] px-2 whitespace-nowrap"
              >
                Atur
              </button>
            </header>

            {/* Stacked Progress Bar */}
            <div
              className="w-full h-3.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden flex gap-0.5"
              role="img"
              aria-label={`Primer ${primerPct} persen, Sekunder ${sekunderPct} persen, Tersier ${tersierPct} persen`}
            >
              <div
                className="h-full bg-light-primary dark:bg-dark-primary transition-all duration-200"
                style={{ width: `${primerPct}%` }}
              />
              <div
                className="h-full bg-light-secondary-container dark:bg-dark-secondary-container transition-all duration-200"
                style={{ width: `${sekunderPct}%` }}
              />
              <div
                className="h-full bg-light-tertiary dark:bg-dark-tertiary transition-all duration-200"
                style={{ width: `${tersierPct}%` }}
              />
            </div>

            {/* Breakdown Rows */}
            <div className="flex flex-col gap-3.5">
              {/* Primer */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full bg-light-primary dark:bg-dark-primary shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Primer (Pokok)
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      Target {compositionTarget.primer}% · Makan, listrik,
                      cicilan
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {primerPct}%
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {hideBalance ? "Rp •••••" : formatRupiah(primerAmount)}
                  </span>
                </div>
              </div>

              {/* Sekunder */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Sekunder (Penunjang)
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      Target {compositionTarget.sekunder}% · Internet, pakaian,
                      kursus
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {sekunderPct}%
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {hideBalance ? "Rp •••••" : formatRupiah(sekunderAmount)}
                  </span>
                </div>
              </div>

              {/* Tersier */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full bg-light-tertiary dark:bg-dark-tertiary shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Tersier (Keinginan)
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      Target {compositionTarget.tersier}% · Hiburan, makan di
                      luar
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {tersierPct}%
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {hideBalance ? "Rp •••••" : formatRupiah(tersierAmount)}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Peringatan Anggaran Desktop */}
        {highestWarningBudget && (
          <section aria-label="Peringatan Anggaran" className="hidden lg:block">
            <article className="p-4 rounded-2xl bg-light-secondary-container/25 dark:bg-dark-secondary-container/30 border border-light-secondary/30 dark:border-dark-secondary/30 flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[20px] text-light-secondary dark:text-dark-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  warning
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Anggaran {highestWarningBudget.category}{" "}
                    {highestWarningBudget.pct}%
                  </span>
                  <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Terpakai {formatRupiah(highestWarningBudget.spent)} dari
                    batas {formatRupiah(highestWarningBudget.limit)} bulan ini.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("laporan")}
                className="font-label text-[13px] font-semibold text-light-secondary dark:text-dark-secondary shrink-0 min-h-[44px] px-2 hover:underline whitespace-nowrap"
              >
                Cek
              </button>
            </article>
          </section>
        )}

        {/* Desktop Wallet Quick Summary Card */}
        <section
          aria-labelledby="heading-dompet-ringkas"
          className="hidden lg:block"
        >
          <article className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3
                id="heading-dompet-ringkas"
                className="font-headline text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                Daftar Dompet
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab("dompet")}
                className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
              >
                Kelola
              </button>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {wallets.length > 0 ? (
                wallets.map((w) => (
                  <div
                    key={w.id}
                    className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                        <span
                          className="material-symbols-outlined text-[18px]"
                          aria-hidden="true"
                        >
                          {w.icon}
                        </span>
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                          {w.name}
                        </span>
                        {w.accountLabel && (
                          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {w.accountLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-label text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
                      {hideBalance ? "Rp •••••" : formatRupiah(w.balance)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-5 text-center">
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Belum ada dompet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateTab("dompet")}
                    className="mt-2 text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
                  >
                    Tambahkan dompet
                  </button>
                </div>
              )}
            </div>
          </article>
        </section>
      </div>
    </div>
  );
};
