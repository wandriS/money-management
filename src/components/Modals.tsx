import React, { useEffect, useState } from "react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../data/seedData";
import {
  AppNotification,
  Budget,
  CompositionTarget,
  NavTab,
  NeedTier,
  Transaction,
  Wallet,
  WalletType,
} from "../types/finance";
import { formatFullDate, formatRupiah } from "../utils/formatters";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};
interface CatatModalProps {
  onAddWallet: (input: {
    name: string;
    type: WalletType;
    balance: number;
  }) => string;
  isOpen: boolean;
  wallets: Wallet[];
  editingTx?: Transaction | null;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, "id">, existingId?: string) => void;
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
  const [date, setDate] = useState(getTodayDate());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [customWalletName, setCustomWalletName] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setError("");
    setCustomCategory("");
    setCustomWalletName("");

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
      setDate(getTodayDate());
      setNote("");
    }
  }, [isOpen, editingTx, wallets]);

  if (!isOpen) return null;

  const handleTypeSwitch = (nextType: "expense" | "income") => {
    setType(nextType);
    setCustomCategory("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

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

    let finalWalletId = walletId;

    if (walletId === "__new_wallet__") {
      const walletName = customWalletName.trim();

      if (!walletName) {
        setError("Masukkan nama dompet.");
        return;
      }

      // Gunakan dompet yang sudah ada jika namanya sama
      const existingWallet = wallets.find(
        (w) => w.name.toLowerCase() === walletName.toLowerCase(),
      );

      if (existingWallet) {
        finalWalletId = existingWallet.id;
      } else {
        finalWalletId = onAddWallet({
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

    onSave(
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
              className="text-[12px] font-medium text-light-error dark:text-dark-error"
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
                    {w.name}
                  </option>
                ))}
                <option value="__new_wallet__">Lainnya</option>
              </select>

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
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90"
            >
              {editingTx ? "Simpan Perubahan" : "Simpan Catatan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TransferModalProps {
  isOpen: boolean;
  wallets: Wallet[];
  onClose: () => void;
  onTransfer: (params: {
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    adminFee?: number;
    date: string;
    note?: string;
  }) => void;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  wallets,
  onClose,
  onTransfer,
}) => {
  const [fromId, setFromId] = useState(wallets[0]?.id || "");
  const [toId, setToId] = useState(wallets[1]?.id || wallets[0]?.id || "");
  const [amount, setAmount] = useState("");
  const [adminFee, setAdminFee] = useState("");
  const [date, setDate] = useState(getTodayDate());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setFromId(wallets[0]?.id || "");
    setToId(wallets[1]?.id || wallets[0]?.id || "");
    setAmount("");
    setAdminFee("");
    setDate(getTodayDate());
    setNote("");
    setError("");
  }, [isOpen, wallets]);

  if (!isOpen || wallets.length < 2) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount.replace(/[^0-9]/g, ""));
    const fee = Number(adminFee.replace(/[^0-9]/g, "")) || 0;
    if (fromId === toId) {
      setError("Dompet asal dan tujuan tidak boleh sama.");
      return;
    }
    if (!num || num <= 0) {
      setError("Masukkan nominal transfer yang valid.");
      return;
    }
    onTransfer({
      fromWalletId: fromId,
      toWalletId: toId,
      amount: num,
      adminFee: fee,
      date,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-transfer-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4">
        <div className="w-10 h-1.5 bg-light-outline-variant dark:bg-dark-outline-variant rounded-full mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <h2
            id="modal-transfer-title"
            className="font-headline text-[19px] font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Transfer Antar Dompet
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && (
            <p
              role="alert"
              className="text-[12px] font-medium text-light-error dark:text-dark-error"
            >
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Dari Dompet
              </span>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRupiah(w.balance)})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Ke Dompet
              </span>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatRupiah(w.balance)})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nominal Transfer (Rp)
            </span>
            <input
              type="number"
              min={1}
              required
              placeholder="Contoh: 500000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[17px] font-semibold"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Biaya Admin (Opsional)
              </span>
              <input
                type="number"
                min={0}
                placeholder="0"
                value={adminFee}
                onChange={(e) => setAdminFee(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px]"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tanggal
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Catatan
            </span>
            <input
              type="text"
              placeholder="Misal: Isi saldo harian"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold"
            >
              Proses Transfer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TargetModalProps {
  isOpen: boolean;
  target: CompositionTarget;
  onClose: () => void;
  onSave: (target: CompositionTarget) => void;
}

export const TargetModal: React.FC<TargetModalProps> = ({
  isOpen,
  target,
  onClose,
  onSave,
}) => {
  const [primer, setPrimer] = useState(target.primer);
  const [sekunder, setSekunder] = useState(target.sekunder);
  const [tersier, setTersier] = useState(target.tersier);

  useEffect(() => {
    if (!isOpen) return;
    setPrimer(target.primer);
    setSekunder(target.sekunder);
    setTersier(target.tersier);
  }, [isOpen, target]);

  if (!isOpen) return null;

  const total = primer + sekunder + tersier;
  const isValid = total === 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave({ primer, sekunder, tersier });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-target-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2
            id="modal-target-title"
            className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Atur Target Komposisi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {[
            { label: "Standar 50/30/20", p: 50, s: 30, t: 20 },
            { label: "Hemat 60/25/15", p: 60, s: 25, t: 15 },
            { label: "Fleksibel 45/35/20", p: 45, s: 35, t: 20 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setPrimer(preset.p);
                setSekunder(preset.s);
                setTersier(preset.t);
              }}
              className="px-3 py-1.5 min-h-[36px] rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-[12px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary">
              Primer (%)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={primer}
              onChange={(e) => setPrimer(Number(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[15px] tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-secondary dark:text-dark-secondary">
              Sekunder (%)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={sekunder}
              onChange={(e) => setSekunder(Number(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[15px] tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-semibold text-light-tertiary dark:text-dark-tertiary">
              Tersier (%)
            </span>
            <input
              type="number"
              min={0}
              max={100}
              value={tersier}
              onChange={(e) => setTersier(Number(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[15px] tabular-nums"
            />
          </label>
        </div>

        <p
          className={`text-[12px] font-semibold tabular-nums ${
            isValid
              ? "text-light-primary dark:text-dark-primary"
              : "text-light-error dark:text-dark-error"
          }`}
        >
          Total komposisi: {total}%{" "}
          {isValid ? "(Sesuai 100%)" : "(Harus berjumlah tepat 100%)"}
        </p>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!isValid}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold disabled:opacity-40"
          >
            Simpan Target
          </button>
        </div>
      </form>
    </div>
  );
};

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  wallets: Wallet[];
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  wallets,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [transaction]);

  if (!transaction) return null;

  const walletMap = Object.fromEntries(wallets.map((w) => [w.id, w.name]));
  const amountDisplay =
    transaction.type === "income"
      ? formatRupiah(transaction.amount, true)
      : transaction.type === "expense"
        ? formatRupiah(-transaction.amount, true)
        : formatRupiah(transaction.amount);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-detail-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[22px]"
                aria-hidden="true"
              >
                {transaction.icon}
              </span>
            </span>
            <div>
              <h2
                id="modal-detail-title"
                className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {transaction.title}
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {formatFullDate(transaction.date)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col gap-2 text-[13px]">
          <div className="flex items-center justify-between">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nominal
            </span>
            <span
              className={`font-display text-[20px] font-bold tabular-nums ${
                transaction.type === "income"
                  ? "text-light-primary dark:text-dark-primary"
                  : transaction.type === "expense"
                    ? "text-light-error dark:text-dark-error"
                    : "text-light-on-surface dark:text-dark-on-surface"
              }`}
            >
              {amountDisplay}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Kategori
            </span>
            <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
              {transaction.category}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Dompet
            </span>
            <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
              {walletMap[transaction.walletId] || transaction.walletId}
              {transaction.toWalletId
                ? ` → ${walletMap[transaction.toWalletId] || transaction.toWalletId}`
                : ""}
            </span>
          </div>
          {transaction.needTier && (
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Kelompok
              </span>
              <span className="font-semibold capitalize text-light-on-surface dark:text-dark-on-surface">
                {transaction.needTier}
              </span>
            </div>
          )}
          {transaction.note && (
            <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block text-[11px]">
                Catatan
              </span>
              <p className="text-light-on-surface dark:text-dark-on-surface mt-0.5">
                {transaction.note}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onDelete(transaction.id);
                  onClose();
                }}
                className="px-4 py-2 min-h-[44px] rounded-xl bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-[13px] font-semibold"
              >
                Konfirmasi Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 min-h-[44px] rounded-xl font-label text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 min-h-[44px] rounded-xl font-label text-[13px] font-semibold text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40"
            >
              Hapus
            </button>
          )}

          {transaction.type !== "transfer" && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(transaction);
              }}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold"
            >
              Ubah Catatan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface AddWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (input: {
    name: string;
    type: WalletType;
    balance: number;
    accountLabel?: string;
  }) => void;
}

export const AddWalletModal: React.FC<AddWalletModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState("");
  const [type, setType] = useState<WalletType>("bank");
  const [balance, setBalance] = useState("");
  const [label, setLabel] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      type,
      balance: Number(balance.replace(/[^0-9]/g, "")) || 0,
      accountLabel: label.trim() || undefined,
    });
    setName("");
    setBalance("");
    setLabel("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-wallet-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2
            id="modal-wallet-title"
            className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Tambah Dompet Baru
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nama Dompet
          </span>
          <input
            type="text"
            required
            placeholder="Contoh: Bank Mandiri / Dana"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Jenis
            </span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as WalletType)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
            >
              <option value="bank">Rekening Bank</option>
              <option value="ewallet">Dompet Digital</option>
              <option value="cash">Uang Tunai</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Saldo Awal (Rp)
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              placeholder="Contoh: 500.000"
              value={balance ? Number(balance).toLocaleString("id-ID") : ""}
              onChange={(e) => {
                setBalance(e.target.value.replace(/\D/g, ""));
              }}
              className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[17px] font-semibold"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Keterangan Opsional
          </span>
          <input
            type="text"
            placeholder="Misal: Tabungan darurat"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px]"
          />
        </label>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold"
          >
            Simpan Dompet
          </button>
        </div>
      </form>
    </div>
  );
};

interface BudgetModalProps {
  isOpen: boolean;
  editingBudget?: Budget | null;
  onClose: () => void;
  onSave: (input: {
    id?: string;
    category: string;
    limit: number;
    needTier: NeedTier;
    icon: string;
  }) => void;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  editingBudget,
  onClose,
  onSave,
}) => {
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].name);
  const [limit, setLimit] = useState("1000000");

  useEffect(() => {
    if (!isOpen) return;
    if (editingBudget) {
      setCategory(editingBudget.category);
      setLimit(String(editingBudget.limit));
    } else {
      setCategory(EXPENSE_CATEGORIES[0].name);
      setLimit("1000000");
    }
  }, [isOpen, editingBudget]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(limit.replace(/[^0-9]/g, ""));
    if (!num || num <= 0) return;
    const catInfo =
      EXPENSE_CATEGORIES.find((c) => c.name === category) ||
      EXPENSE_CATEGORIES[0];
    onSave({
      id: editingBudget?.id,
      category,
      limit: num,
      needTier: catInfo.needTier,
      icon: catInfo.icon,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-budget-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2
            id="modal-budget-title"
            className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            {editingBudget ? "Ubah Batas Anggaran" : "Tambah Anggaran Kategori"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Kategori Pengeluaran
          </span>
          <select
            value={category}
            disabled={Boolean(editingBudget)}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] disabled:opacity-70"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Batas Bulanan (Rp)
          </span>
          <input
            type="number"
            min={1}
            required
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[16px] font-semibold"
          />
        </label>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold"
          >
            Simpan Anggaran
          </button>
        </div>
      </form>
    </div>
  );
};

interface NotificationsModalProps {
  isOpen: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onNavigateTab,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-notif-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2
            id="modal-notif-title"
            className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            Notifikasi Anggaran &amp; Tagihan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <span
              className="material-symbols-outlined text-[20px]"
              aria-hidden="true"
            >
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {notifications.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center gap-2">
              <span className="material-symbols-outlined text-4xl text-light-outline dark:text-dark-outline">
                notifications_off
              </span>

              <p className="font-semibold text-[14px] text-light-on-surface dark:text-dark-on-surface">
                Belum Ada Notifikasi
              </p>

              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Notifikasi aktivitas dan pengingat akan muncul di sini.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  onMarkRead(n.id);
                  if (n.targetTab) {
                    onNavigateTab(n.targetTab);
                    onClose();
                  }
                }}
                className={`py-3.5 text-left flex items-start gap-3 transition-opacity ${n.read ? "opacity-65" : ""}`}
              >
                <span
                  className={`material-symbols-outlined material-symbols-filled text-[20px] mt-0.5 shrink-0 ${
                    n.severity === "warning"
                      ? "text-light-secondary dark:text-dark-secondary"
                      : "text-light-primary dark:text-dark-primary"
                  }`}
                  aria-hidden="true"
                >
                  {n.severity === "warning" ? "warning" : "event_note"}
                </span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {n.title}
                    </span>
                  </div>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {n.message}
                  </p>
                  <span className="font-label text-[11px] text-light-outline dark:text-dark-outline mt-0.5">
                    {n.dateLabel} · {n.read ? "Sudah dibaca" : "Belum dibaca"}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="font-label text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline min-h-[40px]"
            >
              Tandai semua dibaca
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-light-surface-container dark:bg-dark-surface-container font-label text-[13px] font-semibold"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
