import React, { useEffect, useState } from "react";
import { WalletType } from "../../types/finance";

interface AddWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (input: {
    name: string;
    type: WalletType;
    balance: number;
    accountLabel?: string;
  }) => Promise<string> | Promise<void> | string | void;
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
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName("");
    setType("bank");
    setBalance("");
    setLabel("");
    setError("");
    setSubmitting(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      setError("Masukkan nama dompet.");
      return;
    }

    const numericBalance = Math.max(0, Number(balance.replace(/[^0-9]/g, "")) || 0);
    setSubmitting(true);
    setError("");
    try {
      await onAdd({
        name: name.trim(),
        type,
        balance: numericBalance,
        accountLabel: label.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menambahkan dompet. Silakan coba lagi.",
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
            disabled={submitting}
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

        {error && (
          <p
            role="alert"
            className="text-[12px] font-medium text-light-error dark:text-dark-error"
          >
            {error}
          </p>
        )}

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
            {submitting ? "Menyimpan..." : "Simpan Dompet"}
          </button>
        </div>
      </form>
    </div>
  );
};
