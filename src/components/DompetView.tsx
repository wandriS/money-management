import React, { useMemo, useState } from "react";
import { Transaction, Wallet } from "../types/finance";
import { formatDisplayDate, formatRupiah } from "../utils/formatters";

interface DompetViewProps {
  wallets: Wallet[];
  transactions: Transaction[];
  totalBalance: number;
  hideBalance: boolean;
  onToggleBalance: () => void;
  onOpenTransfer: () => void;
  onOpenAddWallet: () => void;
  onUpdateWalletBalance: (
    walletId: string,
    newBalance: number,
  ) => Promise<void> | void;
}

const WALLET_TYPE_LABELS: Record<Wallet["type"], string> = {
  bank: "Rekening Bank",
  ewallet: "Dompet Digital",
  cash: "Uang Tunai",
};

export const DompetView: React.FC<DompetViewProps> = ({
  wallets,
  transactions,
  totalBalance,
  hideBalance,
  onToggleBalance,
  onOpenTransfer,
  onOpenAddWallet,
  onUpdateWalletBalance,
}) => {
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [balanceInput, setBalanceInput] = useState("");
  const [adjustError, setAdjustError] = useState("");
  const [savingAdjust, setSavingAdjust] = useState(false);

  const walletStats = useMemo(() => {
    const stats: Record<string, { inflow: number; outflow: number }> = {};
    for (const w of wallets) {
      stats[w.id] = { inflow: 0, outflow: 0 };
    }
    for (const tx of transactions) {
      if (tx.type === "income" && stats[tx.walletId]) {
        stats[tx.walletId].inflow += tx.amount;
      } else if (tx.type === "expense" && stats[tx.walletId]) {
        stats[tx.walletId].outflow += tx.amount;
      } else if (tx.type === "transfer") {
        if (stats[tx.walletId]) stats[tx.walletId].outflow += tx.amount;
        if (tx.toWalletId && stats[tx.toWalletId])
          stats[tx.toWalletId].inflow += tx.amount;
      }
    }
    return stats;
  }, [wallets, transactions]);

  const transferLogs = useMemo(
    () => transactions.filter((t) => t.type === "transfer").slice(0, 5),
    [transactions],
  );

  const walletMap = useMemo(
    () => Object.fromEntries(wallets.map((w) => [w.id, w.name])),
    [wallets],
  );

  const startAdjust = (wallet: Wallet) => {
    setEditingWallet(wallet);
    setBalanceInput(String(wallet.balance));
    setAdjustError("");
    setSavingAdjust(false);
  };

  const handleSaveAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWallet || savingAdjust) return;

    const raw = balanceInput.trim();
    const numeric = Number(raw);
    if (!raw || Number.isNaN(numeric) || numeric < 0) {
      setAdjustError("Masukkan nominal saldo akhir yang valid (minimal 0).");
      return;
    }

    setSavingAdjust(true);
    setAdjustError("");
    try {
      await onUpdateWalletBalance(editingWallet.id, Math.round(numeric));
      setEditingWallet(null);
    } catch (err) {
      setAdjustError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui saldo dompet. Silakan coba lagi.",
      );
    } finally {
      setSavingAdjust(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Dompet &amp; Rekening
          </h1>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Kelola saldo bank, dompet digital, dan kas tunai Anda
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {wallets.length >= 2 && (
            <button
              type="button"
              onClick={onOpenTransfer}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-[13px] font-semibold whitespace-nowrap hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                swap_horiz
              </span>
              Transfer
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAddWallet}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold whitespace-nowrap hover:bg-light-primary-container dark:hover:opacity-90"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              add
            </span>
            Tambah Dompet
          </button>
        </div>
      </div>

      {/* Total Net Worth Banner */}
      <article className="p-6 rounded-2xl bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold opacity-90">
            Total Saldo ({wallets.length} Dompet)
          </span>
          <span className="font-display text-[28px] sm:text-[32px] font-bold tabular-nums">
            {hideBalance ? "Rp ••••••••" : formatRupiah(totalBalance)}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleBalance}
          aria-label={hideBalance ? "Tampilkan saldo" : "Sembunyikan saldo"}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full hover:bg-white/10 transition-colors"
        >
          <span
            className="material-symbols-outlined text-[22px]"
            aria-hidden="true"
          >
            {hideBalance ? "visibility_off" : "visibility"}
          </span>
        </button>
      </article>

      {/* Wallets Grid */}
      {wallets.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[44px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            account_balance_wallet
          </span>

          <h2 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Belum Ada Dompet
          </h2>

          <p className="max-w-sm text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tambahkan rekening bank, dompet digital, atau uang tunai untuk mulai
            mengelola keuanganmu.
          </p>

          <button
            type="button"
            onClick={onOpenAddWallet}
            className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Tambah Dompet Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wallets.map((wallet) => {
            const stat = walletStats[wallet.id] || {
              inflow: 0,
              outflow: 0,
            };
            const share =
              totalBalance > 0
                ? Math.max(0, Math.round((wallet.balance / totalBalance) * 100))
                : 0;

            return (
              <article
                key={wallet.id}
                className="p-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">
                        {wallet.icon}
                      </span>
                    </span>

                    <div className="flex flex-col min-w-0">
                      <h2 className="font-title text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {wallet.name}
                      </h2>
                      <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {WALLET_TYPE_LABELS[wallet.type]} · {share}% total
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startAdjust(wallet)}
                    aria-label={`Sesuaikan saldo ${wallet.name}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      edit
                    </span>
                  </button>
                </div>

                <div>
                  <p className="font-display text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {hideBalance ? "Rp •••••••" : formatRupiah(wallet.balance)}
                  </p>

                  {wallet.accountLabel && (
                    <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {wallet.accountLabel}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant text-[12px]">
                  <div className="flex flex-col">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Masuk
                    </span>
                    <span className="font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                      {hideBalance ? "••••" : formatRupiah(stat.inflow, true)}
                    </span>
                  </div>

                  <div className="flex flex-col text-right">
                    <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Keluar
                    </span>
                    <span className="font-semibold text-light-error dark:text-dark-error tabular-nums">
                      {hideBalance ? "••••" : formatRupiah(-stat.outflow, true)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Inline Adjust Balance Form Modal */}
      {editingWallet && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adjust-wallet-title"
        >
          <form
            onSubmit={handleSaveAdjust}
            className="w-full max-w-sm p-6 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4"
          >
            <h3
              id="adjust-wallet-title"
              className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              Sesuaikan Saldo {editingWallet.name}
            </h3>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Selisih saldo otomatis dicatat sebagai riwayat Penyesuaian Saldo tanpa memengaruhi laporan pemasukan/pengeluaran bulanan.
            </p>
            {adjustError && (
              <p
                role="alert"
                className="text-[12px] font-medium text-light-error dark:text-dark-error"
              >
                {adjustError}
              </p>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Saldo Terkini (Rp)
              </span>
              <input
                type="number"
                min={0}
                required
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[16px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={savingAdjust}
                onClick={() => setEditingWallet(null)}
                className="px-4 py-2 min-h-[44px] rounded-xl font-label text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingAdjust}
                className="px-5 py-2 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold disabled:opacity-50"
              >
                {savingAdjust ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recent Transfers */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
          Riwayat Transfer Antar Dompet
        </h2>
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
          {transferLogs.length === 0 ? (
            <div className="p-5 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Belum ada riwayat transfer. Transfer antar dompet yang kamu
              lakukan akan muncul di sini.
            </div>
          ) : (
            transferLogs.map((tx) => (
              <div
                key={tx.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      swap_horiz
                    </span>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {walletMap[tx.walletId] || tx.walletId} →{" "}
                      {tx.toWalletId
                        ? walletMap[tx.toWalletId] || tx.toWalletId
                        : ""}
                    </span>
                    <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatDisplayDate(tx.date)}{" "}
                      {tx.note ? `· ${tx.note}` : ""}
                    </span>
                  </div>
                </div>
                <span className="font-label text-[14px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                  {hideBalance ? "Rp •••••" : formatRupiah(tx.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
