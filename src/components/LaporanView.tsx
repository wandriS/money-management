import React from 'react';
import { CompositionTarget, NeedTier } from '../types/finance';
import { formatRupiah } from '../utils/formatters';

interface BudgetStatusItem {
  id: string;
  category: string;
  limit: number;
  needTier: NeedTier;
  icon: string;
  spent: number;
  pct: number;
}

interface LaporanViewProps {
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
  budgetStatuses: BudgetStatusItem[];
  hideBalance: boolean;
  onOpenTargetModal: () => void;
  onOpenBudgetModal: (budget?: BudgetStatusItem) => void;
}

export const LaporanView: React.FC<LaporanViewProps> = ({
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
  budgetStatuses,
  hideBalance,
  onOpenTargetModal,
  onOpenBudgetModal,
}) => {
  const savingsRate = totalIncome > 0 ? Math.round((netCashflow / totalIncome) * 100) : 0;

  // SVG Donut stroke calculations (radius 52, circumference ~ 326.73)
  const r = 52;
  const circ = 2 * Math.PI * r;
  const primerLen = (primerPct / 100) * circ;
  const sekunderLen = (sekunderPct / 100) * circ;
  const tersierLen = Math.max(0, circ - primerLen - sekunderLen);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Laporan &amp; Anggaran
          </h1>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Analisis pengeluaran 50/30/20 dan batas anggaran kategori November 2026
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenBudgetModal()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold whitespace-nowrap shrink-0 hover:bg-light-primary-container dark:hover:opacity-90"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          Tambah Anggaran
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Pemasukan
          </span>
          <span className="font-display text-[20px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
            {hideBalance ? '+Rp ••••••' : formatRupiah(totalIncome, true)}
          </span>
        </article>

        <article className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Pengeluaran
          </span>
          <span className="font-display text-[20px] font-bold text-light-error dark:text-dark-error tabular-nums">
            {hideBalance ? '-Rp ••••••' : formatRupiah(-totalExpense, true)}
          </span>
        </article>

        <article className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Rasio Tabungan (Sisa Kas)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[20px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {savingsRate}%
            </span>
            <span className="font-body text-[12px] text-light-primary dark:text-dark-primary tabular-nums">
              ({hideBalance ? '••••' : formatRupiah(netCashflow, true)})
            </span>
          </div>
        </article>
      </div>

      {/* Main Analytics Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Donut Chart Card */}
        <article className="lg:col-span-5 p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Distribusi Kebutuhan
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Target {compositionTarget.primer}/{compositionTarget.sekunder}/{compositionTarget.tersier}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTargetModal}
              className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline min-h-[44px] px-2"
            >
              Atur Target
            </button>
          </div>

          <div className="flex items-center justify-center py-2">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label="Diagram donat komposisi pengeluaran">
                <circle
                  cx="70"
                  cy="70"
                  r={r}
                  fill="none"
                  strokeWidth="16"
                  className="stroke-light-surface-container-high dark:stroke-dark-surface-container-high"
                />
                {totalExpense > 0 && (
                  <>
                    <circle
                      cx="70"
                      cy="70"
                      r={r}
                      fill="none"
                      strokeWidth="16"
                      strokeDasharray={`${primerLen} ${circ}`}
                      strokeDashoffset={0}
                      className="stroke-light-primary dark:stroke-dark-primary transition-all duration-300"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={r}
                      fill="none"
                      strokeWidth="16"
                      strokeDasharray={`${sekunderLen} ${circ}`}
                      strokeDashoffset={-primerLen}
                      className="stroke-light-secondary-container dark:stroke-dark-secondary-container transition-all duration-300"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={r}
                      fill="none"
                      strokeWidth="16"
                      strokeDasharray={`${tersierLen} ${circ}`}
                      strokeDashoffset={-(primerLen + sekunderLen)}
                      className="stroke-light-tertiary dark:stroke-dark-tertiary transition-all duration-300"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                <span className="font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Total Keluar
                </span>
                <span className="font-title text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {hideBalance ? 'Rp ••••' : formatRupiah(totalExpense)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            {[
              {
                name: 'Primer (Pokok)',
                pct: primerPct,
                target: compositionTarget.primer,
                amt: primerAmount,
                dot: 'bg-light-primary dark:bg-dark-primary',
              },
              {
                name: 'Sekunder (Penunjang)',
                pct: sekunderPct,
                target: compositionTarget.sekunder,
                amt: sekunderAmount,
                dot: 'bg-light-secondary-container dark:bg-dark-secondary-container',
              },
              {
                name: 'Tersier (Keinginan)',
                pct: tersierPct,
                target: compositionTarget.tersier,
                amt: tersierAmount,
                dot: 'bg-light-tertiary dark:bg-dark-tertiary',
              },
            ].map((row) => (
              <div key={row.name} className="flex items-center justify-between text-[13px]">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${row.dot}`} aria-hidden="true" />
                  <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
                    {row.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {row.pct}% / {row.target}%
                  </span>
                  <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {hideBalance ? '••••' : formatRupiah(row.amt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* Anggaran Kategori Section */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <h2 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Anggaran Kategori Bulan Ini
          </h2>

          <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
            {budgetStatuses.map((b) => {
              const isOver = b.pct >= 100;
              const isWarn = b.pct >= 80 && b.pct < 100;
              const barColor = isOver
                ? 'bg-light-error dark:bg-dark-error'
                : isWarn
                  ? 'bg-light-secondary-container dark:bg-dark-secondary-container'
                  : 'bg-light-primary dark:bg-dark-primary';

              const statusText = isOver
                ? `Melebihi batas (${b.pct}%)`
                : isWarn
                  ? `Hampir penuh (${b.pct}%)`
                  : `Aman (${b.pct}%)`;

              const statusColor = isOver
                ? 'text-light-error dark:text-dark-error'
                : isWarn
                  ? 'text-light-secondary dark:text-dark-secondary'
                  : 'text-light-primary dark:text-dark-primary';

              return (
                <div key={b.id} className="p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          {b.icon}
                        </span>
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {b.category}
                        </span>
                        <span className={`font-label text-[12px] font-semibold ${statusColor}`}>
                          {statusText}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenBudgetModal(b)}
                      className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline min-h-[40px] px-2 shrink-0"
                    >
                      Ubah Batas
                    </button>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${Math.min(100, b.pct)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <span>Terpakai: {hideBalance ? '••••' : formatRupiah(b.spent)}</span>
                    <span>Batas: {hideBalance ? '••••' : formatRupiah(b.limit)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
