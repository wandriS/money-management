import React, { useEffect, useState } from "react";
import { Wallet } from "../../types/finance";
import { validateSufficientBalance } from "../../utils/financeLogic";
import { formatRupiah, toIsoDateString } from "../../utils/formatters";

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
  }) => Promise<void> | void;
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
  const [date, setDate] = useState(() => toIsoDateString(new Date()));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFromId(wallets[0]?.id || "");
    setToId(wallets[1]?.id || wallets[0]?.id || "");
    setAmount("");
    setAdminFee("");
    setDate(toIsoDateString(new Date()));
    setNote("");
    setError("");
    setSubmitting(false);
  }, [isOpen, wallets]);

  if (!isOpen || wallets.length < 2) return null;

  const fromWallet = wallets.find((w) => w.id === fromId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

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
    if (fee < 0) {
      setError("Biaya admin tidak boleh negatif.");
      return;
    }

    if (fromWallet) {
      const check = validateSufficientBalance(
        fromWallet.name,
        fromWallet.balance,
        num + fee,
      );
      if (!check.ok) {
        setError(check.message);
        return;
      }
    }

    setSubmitting(true);
    try {
      await onTransfer({
        fromWalletId: fromId,
        toWalletId: toId,
        amount: num,
        adminFee: fee,
        date,
        note: note.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memproses transfer. Silakan coba lagi.",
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
            disabled={submitting}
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
              className="p-3 rounded-xl bg-light-error-container/60 dark:bg-dark-error-container/30 text-[12px] font-medium text-light-error dark:text-dark-error"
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
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl font-label text-[14px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold disabled:opacity-50"
            >
              {submitting ? "Memproses..." : "Proses Transfer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
