import React, { useEffect, useState } from "react";
import { Transaction, Wallet } from "../../types/finance";
import { formatFullDate, formatRupiah } from "../../utils/formatters";

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  wallets: Wallet[];
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => Promise<void> | void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  wallets,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setConfirmDelete(false);
    setDeleting(false);
    setError("");
  }, [transaction]);

  if (!transaction) return null;

  const walletMap = Object.fromEntries(wallets.map((w) => [w.id, w.name]));
  const amountDisplay =
    transaction.type === "income"
      ? formatRupiah(transaction.amount, true)
      : transaction.type === "expense"
        ? formatRupiah(-transaction.amount, true)
        : formatRupiah(transaction.amount);

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setError("");
    try {
      await onDelete(transaction.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menghapus transaksi. Silakan coba lagi.",
      );
      setDeleting(false);
    }
  };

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
            disabled={deleting}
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

        {error && (
          <p
            role="alert"
            className="text-[12px] font-medium text-light-error dark:text-dark-error"
          >
            {error}
          </p>
        )}

        {confirmDelete && transaction.type === "transfer" && (
          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Menghapus transfer ini akan membalikkan saldo dompet terkait beserta biaya admin jika ada.
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 min-h-[44px] rounded-xl bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-[13px] font-semibold disabled:opacity-50"
              >
                {deleting ? "Menghapus..." : "Konfirmasi Hapus"}
              </button>
              <button
                type="button"
                disabled={deleting}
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
              disabled={deleting}
              onClick={() => {
                onClose();
                onEdit(transaction);
              }}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold disabled:opacity-50"
            >
              Ubah Catatan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
