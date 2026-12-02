import React, { useState } from "react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  variant?: "compact" | "card";
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = "compact",
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (variant === "card") {
    return (
      <>
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                install_mobile
              </span>
            </span>
            <div className="flex flex-col">
              <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Pasang di Android &amp; Perangkat
              </span>
              <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {isInstallable
                  ? "Pasang aplikasi ke layar utama untuk akses cepat"
                  : isIOS
                    ? "Tambahkan ke Layar Utama Safari di iPhone/iPad"
                    : "Buka di Chrome Android untuk memasang aplikasi PWA"}
              </span>
            </div>
          </div>

          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold shrink-0 hover:opacity-90 transition-opacity"
            >
              Pasang
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="px-3.5 py-2 min-h-[40px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-semibold text-light-primary dark:text-dark-primary shrink-0 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
            >
              Panduan
            </button>
          )}
        </div>

        {showGuide && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-xl flex flex-col gap-3">
              <h3 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
                {isIOS
                  ? "Pasang di iPhone / iPad"
                  : "Pasang di Android / Desktop"}
              </h3>
              {isIOS ? (
                <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  1. Ketuk tombol <strong>Bagikan (Share)</strong> di Safari.
                  <br />
                  2. Gulir ke bawah dan pilih{" "}
                  <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </p>
              ) : (
                <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  1. Buka aplikasi ini di <strong>Google Chrome</strong> (Android atau Desktop).
                  <br />
                  2. Buka menu browser (⋮) lalu pilih{" "}
                  <strong>Tambahkan ke Layar utama / Install App</strong>.
                </p>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-2 w-full min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[12px] font-semibold hover:opacity-90 transition-opacity shrink-0"
      >
        <span
          className="material-symbols-outlined text-[16px]"
          aria-hidden="true"
        >
          download
        </span>
        Pasang App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container shrink-0"
        >
          <span
            className="material-symbols-outlined text-[16px]"
            aria-hidden="true"
          >
            install_mobile
          </span>
          Pasang iOS
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-xl flex flex-col gap-3">
              <h3 className="font-headline text-[17px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Pasang di iPhone / iPad
              </h3>
              <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                1. Ketuk tombol <strong>Bagikan (Share)</strong> di Safari.
                <br />
                2. Pilih <strong>Tambahkan ke Layar Utama</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-2 w-full min-h-[44px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
