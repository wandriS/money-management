import React, { useEffect, useState } from "react";
import { EXPENSE_CATEGORIES } from "../../data/seedData";
import { Budget, NeedTier } from "../../types/finance";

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
