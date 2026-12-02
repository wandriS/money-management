import React, { useMemo, useState } from "react";
import {
  NeedTier,
  Transaction,
  TransactionType,
  Wallet,
} from "../types/finance";
import { formatFullDate, formatRupiah } from "../utils/formatters";

interface TransaksiViewProps {
  transactions: Transaction[];
  wallets: Wallet[];
  hideBalance: boolean;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenCatat: () => void;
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

export const TransaksiView: React.FC<TransaksiViewProps> = ({
  transactions,
  wallets,
  hideBalance,
  onSelectTransaction,
  onOpenCatat,
}) => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [tierFilter, setTierFilter] = useState<"all" | NeedTier>("all");
  const [walletFilter, setWalletFilter] = useState<string>("all");

  const walletMap = useMemo(
    () => Object.fromEntries(wallets.map((w) => [w.id, w.name])),
    [wallets],
  );

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (tierFilter !== "all" && tx.needTier !== tierFilter) return false;
      if (
        walletFilter !== "all" &&
        tx.walletId !== walletFilter &&
        tx.toWalletId !== walletFilter
      )
        return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = tx.title.toLowerCase().includes(q);
        const matchCat = tx.category.toLowerCase().includes(q);
        const matchNote = (tx.note || "").toLowerCase().includes(q);
        if (!matchTitle && !matchCat && !matchNote) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, tierFilter, walletFilter, search]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: Transaction[]; net: number }[] = [];
    const map = new Map<string, Transaction[]>();

    for (const tx of filtered) {
      const list = map.get(tx.date) || [];
      list.push(tx);
      map.set(tx.date, list);
    }

    for (const [date, items] of map.entries()) {
      const net = items.reduce((acc, item) => {
        if (item.type === "income") return acc + item.amount;
        if (item.type === "expense") return acc - item.amount;
        return acc;
      }, 0);
      groups.push({ date, items, net });
    }

    return groups.sort((a, b) => b.date.localeCompare(a.date));
  }, [filtered]);

  const totals = useMemo(() => {
    const income = filtered
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expense = filtered
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return { income, expense, count: filtered.length };
  }, [filtered]);

  const hasActiveFilters =
    search.trim() !== "" ||
    typeFilter !== "all" ||
    tierFilter !== "all" ||
    walletFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setTierFilter("all");
    setWalletFilter("all");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Daftar Transaksi
          </h1>
          <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {totals.count} catatan · Masuk{" "}
            {hideBalance ? "••••" : formatRupiah(totals.income, true)} · Keluar{" "}
            {hideBalance ? "••••" : formatRupiah(-totals.expense, true)}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCatat}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold whitespace-nowrap shrink-0 hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            add
          </span>
          Catat Baru
        </button>
      </div>

      {/* Filter & Search Bar */}
      <section className="p-4 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, kategori, atau catatan..."
              aria-label="Cari transaksi"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={walletFilter}
              onChange={(e) => setWalletFilter(e.target.value)}
              aria-label="Filter dompet"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            >
              <option value="all">Semua Dompet</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={tierFilter}
              onChange={(e) =>
                setTierFilter(e.target.value as "all" | NeedTier)
              }
              aria-label="Filter jenis kebutuhan"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            >
              <option value="all">Semua Kebutuhan</option>
              <option value="primer">Primer (Pokok)</option>
              <option value="sekunder">Sekunder (Penunjang)</option>
              <option value="tersier">Tersier (Keinginan)</option>
            </select>
          </div>
        </div>

        {/* Segmented Type Filter */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "expense", label: "Pengeluaran" },
                { id: "income", label: "Pemasukan" },
                { id: "transfer", label: "Transfer" },
              ] as const
            ).map((opt) => {
              const active = typeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTypeFilter(opt.id)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg font-label text-[12px] font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-xs"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary hover:underline min-h-[36px] px-2"
            >
              Atur Ulang Filter
            </button>
          )}
        </div>
      </section>

      {/* Grouped Transactions List */}
      {groupedByDate.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[44px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {transactions.length === 0 ? "receipt_long" : "search_off"}
          </span>

          <div className="flex flex-col gap-1">
            <p className="font-title text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {transactions.length === 0
                ? "Belum Ada Transaksi"
                : "Tidak Ada Transaksi yang Cocok"}
            </p>

            <p className="max-w-sm font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {transactions.length === 0
                ? "Semua pemasukan dan pengeluaran yang kamu catat akan muncul di sini. Yuk, mulai catat transaksi pertamamu!"
                : "Ubah kata kunci pencarian atau atur ulang filter untuk melihat catatan lainnya."}
            </p>
          </div>

          {transactions.length === 0 ? (
            <button
              type="button"
              onClick={onOpenCatat}
              className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Catat Transaksi Pertama
            </button>
          ) : (
            hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-4 py-2 min-h-[44px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                Reset Filter
              </button>
            )
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {groupedByDate.map((group) => (
            <section key={group.date} className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {formatFullDate(group.date)}
                </h2>

                {group.net !== 0 && (
                  <span className="font-label text-[12px] font-semibold tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {hideBalance ? "••••" : formatRupiah(group.net, true)}
                  </span>
                )}
              </div>

              <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden">
                {group.items.map((tx) => {
                  const tierInfo = tx.needTier
                    ? NEED_TIER_LABELS[tx.needTier]
                    : null;

                  const amountStr =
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
                      className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[20px]">
                            {tx.icon}
                          </span>
                        </span>

                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {tx.title}
                          </span>

                          <div className="flex items-center gap-1.5 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex-wrap">
                            <span>{tx.category}</span>
                            <span>·</span>
                            <span>
                              {walletMap[tx.walletId] || tx.walletId}
                              {tx.toWalletId
                                ? ` → ${walletMap[tx.toWalletId] || tx.toWalletId}`
                                : ""}
                            </span>

                            {tierInfo && (
                              <>
                                <span>·</span>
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
                        {hideBalance ? "Rp •••••" : amountStr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
