import React, { useEffect, useState } from "react";
import { CompositionTarget } from "../../types/finance";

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
