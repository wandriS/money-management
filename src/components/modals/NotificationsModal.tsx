import React from "react";
import { AppNotification, NavTab } from "../../types/finance";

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

        <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-[60vh] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center gap-2">
              <span className="material-symbols-outlined text-4xl text-light-outline dark:text-dark-outline">
                notifications_off
              </span>

              <p className="font-semibold text-[14px] text-light-on-surface dark:text-dark-on-surface">
                Belum Ada Notifikasi
              </p>

              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Peringatan batas anggaran kategori (&ge;80%) akan muncul di sini.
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
