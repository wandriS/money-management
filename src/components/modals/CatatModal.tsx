import React, { useEffect, useState } from "react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../data/seedData";
import { NeedTier, Transaction, Wallet, WalletType } from "../../types/finance";
import { validateSufficientBalance } from "../../utils/financeLogic";
import { formatRupiah, toIsoDateString } from "../../utils/formatters";

interface CatatModalProps {
  onAddWallet: (input: {
    name: string;
    type: WalletType;
    balance: number;
  }) => Promise<string> | string;
  isOpen: boolean;
  wallets: Wallet[];
  editingTx?: Transaction | null;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, "id">, existingId?: string) => Promise<void> | void;
}

export const CatatModal: React.FC<CatatModalProps> = ({
  isOpen,
  wallets,
  editingTx,
  onClose,
  onSave,
  onAddWallet,
}) => {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].name);
  const [needTier, setNeedTier] = useState<NeedTier>("primer");
  const [walletId, setWalletId] = useState(wallets[0]?.id || "__new_wallet__");
  const [date, setDate] = useState(() => toIsoDateString(new Date()));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [customWalletName, setCustomWalletName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setError("");
    setCustomCategory("");
    setCustomWalletName("");
    setSubmitting(false);

    if (editingTx && editingTx.type !== "transfer") {
      setType(editingTx.type);
      setTitle(editingTx.title);
      setAmount(String(editingTx.amount));
      setCategory(editingTx.category);
      setNeedTier(editingTx.needTier || "primer");
      setWalletId(editingTx.walletId);
      setDate(editingTx.date);
      setNote(editingTx.note || "");
    } else {
      setType("expense");
      setTitle("");
      setAmount("");
      setCategory(EXPENSE_CATEGORIES[0].name);
      setNeedTier("primer");
      setWalletId(wallets[0]?.id || "__new_wallet__");
      setDate(toIsoDateString(new Date()));
      setNote("");
    }
  }, [isOpen, editingTx, wallets]);

  if (!isOpen) return null;

  const selectedWallet = wallets.find((w) => w.id === walletId);
  const effectiveAvailableBalance = selectedWallet
    ? selectedWallet.balance +
      (editingTx &&
      editingTx.type === "expense" &&
      editingTx.walletId === selectedWallet.id
        ? editingTx.amount
        : 0)
    : 0;

  const handleTypeSwitch = (nextType: "expense" | "income") => {
    setType(nextType);
    setCustomCategory("");
    setError("");

    if (nextType === "expense") {
      setCategory(EXPENSE_CATEGORIES[0].name);
      setNeedTier(EXPENSE_CATEGORIES[0].needTier);
    } else {
      setCategory(INCOME_CATEGORIES[0].name);
    }
  };

  const handleCategoryChange = (catName: string) => {
    setCategory(catName);
    if (type === "expense") {
      const found = EXPENSE_CATEGORIES.find((c) => c.name === catName);
      if (found) setNeedTier(found.needTier);
    }
  };

  const addPreset = (delta: number) => {
    const current = Number(amount.replace(/[^0-9]/g, "")) || 0;
    setAmount(String(current + delta));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    const numAmount = Number(amount.replace(/[^0-9]/g, ""));
    if (!numAmount || numAmount <= 0) {
      setError("Masukkan nominal transaksi yang valid.");
      return;
    }

    const finalCategory =
      category === "__custom__" ? customCategory.trim() : category;

    if (!finalCategory) {
      setError("Masukkan nama kategori.");
      return;
    }

    if (walletId === "__new_wallet__") {
      const walletName = customWalletName.trim();
      if (!walletName) {
        setError("Masukkan nama dompet.");
        return;
      }

      const existingWallet = wallets.find(
        (w) => w.name.toLowerCase() === walletName.toLowerCase(),
      );
      if (type === "expense") {
        const available = existingWallet ? existingWallet.balance : 0;
        const check = validateSufficientBalance(
          existingWallet?.name || walletName,
          available,
          numAmount,
        );
        if (!check.ok) {
          setError(check.message);
          return;
        }
      }
    } else if (type === "expense" && selectedWallet) {
      const check = validateSufficientBalance(
        selectedWallet.name,
        effectiveAvailableBalance,
        numAmount,
      );
      if (!check.ok) {
        setError(check.message);
        return;
      }
    }

    setSubmitting(true);
    try {
      let finalWalletId = walletId;
      if (walletId === "__new_wallet__") {
        const walletName = customWalletName.trim();
        const existingWallet = wallets.find(
          (w) => w.name.toLowerCase() === walletName.toLowerCase(),
        );
        if (existingWallet) {
          finalWalletId = existingWallet.id;
        } else {
          finalWalletId = await onAddWallet({
            name: walletName,
            type: "cash",
            balance: 0,
          });
        }
      }

      const finalTitle = title.trim() || finalCategory;
      const icon =
        type === "expense"
          ? EXPENSE_CATEGORIES.find((c) => c.name === finalCategory)?.icon ||
            "receipt_long"
          : INCOME_CATEGORIES.find((c) => c.name === finalCategory)?.icon ||
            "payments";

      await onSave(
        {
          title: finalTitle,
          amount: numAmount,
          type,
          category: finalCategory,
          needTier: type === "expense" ? needTier : undefined,
          walletId: finalWalletId,
          date,
          icon,
          note: note.trim() || undefined,
        },
        editingTx?.id,
      );

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan transaksi. Silakan coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-catat-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4">
        <div className="w-10 h-1.5 bg-light-outline-variant dark:bg-dark-outline-variant rounded-full mx-auto sm:hidden" />

        <div className="flex items-center justify-between">
          <h2
            id="modal-catat-title"
            className="font-headline text-[19px] font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            {editingTx ? "Ubah Transaksi" : "Catat Transaksi"}
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Segmented Type Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container">
            <button
              type="button"
              onClick={() => handleTypeSwitch("expense")}
              className={`py-2 min-h-[40px] rounded-lg font-label text-[13px] font-semibold transition-colors ${
                type === "expense"
                  ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-error dark:text-dark-error shadow-xs"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch("income")}
              className={`py-2 min-h-[40px] rounded-lg font-label text-[13px] font-semibold transition-colors ${
                type === "income"
                  ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-xs"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }`}
            >
              Pemasukan
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="p-3 rounded-xl bg-light-error-container/60 dark:bg-dark-error-container/30 text-[12px] font-medium text-light-error dark:text-dark-error"
            >
              {error}
            </p>
          )}

          {/* Nominal */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tx-amount"
              className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Nominal (Rp)
            </label>

            <input
              id="tx-amount"
              type="text"
              inputMode="numeric"
              required
              placeholder="Contoh: 85.000"
              value={amount ? Number(amount).toLocaleString("id-ID") : ""}
              onChange={(e) => {
                setAmount(e.target.value.replace(/\D/g, ""));
              }}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />

            {/* Tombol Nominal Cepat */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {[5000, 10000, 50000, 100000, 500000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => addPreset(val)}
                  className="px-3 py-1.5 min-h-[36px] rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
                >
                  +{val.toLocaleString("id-ID")}
                </button>
              ))}
            </div>
          </div>

          {/* Judul */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tx-title"
              className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Keterangan Singkat
            </label>
            <input
              id="tx-title"
              type="text"
              placeholder={
                type === "expense"
                  ? "Contoh: Belanja Sayur & Lauk"
                  : "Contoh: Gaji Bulanan"
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {/* Kategori & Dompet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Kategori
              </label>

              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
              >
                {(type === "expense"
                  ? EXPENSE_CATEGORIES
                  : INCOME_CATEGORIES
                ).map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="__custom__">Lainnya</option>
              </select>

              {category === "__custom__" && (
                <input
                  type="text"
                  placeholder="Ketik kategori sendiri..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
                />
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Dompet
              </label>

              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRupiah(w.balance)})
                  </option>
                ))}
                <option value="__new_wallet__">Lainnya (Dompet Baru)</option>
              </select>

              {selectedWallet && type === "expense" && (
                <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Saldo tersedia: {formatRupiah(effectiveAvailableBalance)}
                </span>
              )}

              {walletId === "__new_wallet__" && (
                <input
                  type="text"
                  placeholder="Nama dompet baru..."
                  value={customWalletName}
                  onChange={(e) => setCustomWalletName(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
                />
              )}
            </div>
          </div>

          {/* Need Tier (for expense) */}
          {type === "expense" && (
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Kelompok Kebutuhan (50/30/20)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "primer", label: "Primer", sub: "Pokok" },
                    { id: "sekunder", label: "Sekunder", sub: "Penunjang" },
                    { id: "tersier", label: "Tersier", sub: "Keinginan" },
                  ] as const
                ).map((tier) => {
                  const selected = needTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setNeedTier(tier.id)}
                      className={`p-2.5 min-h-[48px] rounded-xl border text-left transition-colors ${
                        selected
                          ? "border-light-primary dark:border-dark-primary bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary"
                          : "border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }`}
                    >
                      <div className="font-label text-[13px] font-semibold">
                        {tier.label}
                      </div>
                      <div className="font-body text-[11px] opacity-80">
                        {tier.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tanggal & Catatan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tanggal
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Catatan Opsional
              </span>
              <input
                type="text"
                placeholder="Tambahkan detail..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-50"
            >
              {submitting
                ? "Menyimpan..."
                : editingTx
                  ? "Simpan Perubahan"
                  : "Simpan Catatan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
