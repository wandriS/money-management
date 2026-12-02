import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { NavTab } from "../types/finance";
import { MimoMascot } from "./MimoMascot";

export interface ProductTourStep {
  id: string;
  tab: NavTab;
  targetSelector: string | null;
  badge: string;
  title: string;
  description: string;
  mimoTip?: string;
}

interface ProductTourProps {
  isOpen: boolean;
  userName?: string;
  currentTab: NavTab;
  onNavigateTab: (tab: NavTab) => void;
  onFinish: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TooltipCoords {
  top: number;
  left: number;
  placement: "center" | "bottom" | "top" | "right" | "left";
}

const SPOTLIGHT_PADDING = 10;

export const ProductTour: React.FC<ProductTourProps> = ({
  isOpen,
  userName,
  currentTab,
  onNavigateTab,
  onFinish,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(
    null,
  );
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1024,
    height: typeof window !== "undefined" ? window.innerHeight : 768,
  }));
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [tooltipSize, setTooltipSize] = useState({ width: 380, height: 280 });

  const firstName = useMemo(() => {
    const cleaned = (userName || "").trim();
    return cleaned ? cleaned.split(/\s+/)[0] : "";
  }, [userName]);

  const steps: ProductTourStep[] = useMemo(
    () => [
      {
        id: "welcome",
        tab: "beranda",
        targetSelector: null,
        badge: "Meow Money Manager · Kenalan yuk!",
        title: `Halo${firstName ? `, ${firstName}` : ""}! Aku Mimo!`,
        description:
          "Selamat datang di Meow Money Manager! Aku kucing robot asisten keuanganmu. Yuk ikut tur singkat 5 langkah agar kamu langsung nyaman mencatat uang masuk-keluar, memantau saldo, dan mengatur anggaran.",
        mimoTip: "Tur ini hanya memakan waktu sekitar 30 detik, meow!",
      },
      {
        id: "dashboard",
        tab: "beranda",
        targetSelector: '[data-tour="dashboard-balance"]',
        badge: "Langkah Dashboard",
        title: "Dashboard & Ringkasan Saldo",
        description:
          "Kartu utama ini merangkum total saldo dari seluruh dompetmu secara real-time. Kamu juga bisa mengetuk ikon mata untuk menyembunyikan nominal saldo saat berada di tempat umum.",
        mimoTip: "Ketuk dompet mana saja di strip ringkasan untuk cek detailnya.",
      },
      {
        id: "record-tx",
        tab: "beranda",
        targetSelector: '[data-tour="add-transaction"]',
        badge: "Catat Cepat",
        title: "Tambah Pemasukan & Pengeluaran",
        description:
          "Ketuk tombol Catat setiap ada uang masuk atau pengeluaran baru. Pilih jenis transaksi, dompet, kategori, serta kelompok kebutuhan (Primer, Sekunder, atau Tersier).",
        mimoTip: "Semua saldo dompetmu langsung terhitung otomatis dan aman!",
      },
      {
        id: "reports",
        tab: "laporan",
        targetSelector: '[data-tour="reports-overview"]',
        badge: "Analitik Keuangan",
        title: "Statistik & Laporan Keuangan",
        description:
          "Di tab Laporan, grafik donat membandingkan realisasi pengeluaranmu dengan target ideal, lengkap dengan pantauan batas anggaran per kategori supaya tetap aman di akhir bulan.",
        mimoTip: "Mimo akan memberi tanda peringatan jika anggaran sudah ≥80%.",
      },
      {
        id: "profile",
        tab: "menu",
        targetSelector: '[data-tour="profile-settings"]',
        badge: "Profil & Pengaturan",
        title: "Profil, Pengaturan & Bantuan",
        description:
          "Di tab Menu kamu bisa mengubah profil akun, mengganti kunci layar PIN 6 digit, menyalakan mode gelap, mengunduh ekspor CSV/JSON, serta memutar ulang panduan ini kapan saja lewat menu Bantuan.",
        mimoTip: "Siap mulai mencatat keuangan bersama Mimo!",
      },
    ],
    [firstName],
  );

  const currentStep = steps[stepIndex] ?? steps[0];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === steps.length - 1;
  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);

  // Reset to step 0 when opened
  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    } else {
      setSpotlightRect(null);
    }
  }, [isOpen]);

  // Switch tab automatically when step requires a different tab
  useEffect(() => {
    if (!isOpen) return;
    if (currentTab !== currentStep.tab) {
      onNavigateTab(currentStep.tab);
    }
  }, [isOpen, currentStep.tab, currentTab, onNavigateTab]);

  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    setViewport({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    if (!currentStep.targetSelector) {
      setSpotlightRect(null);
      return;
    }

    const el = document.querySelector(currentStep.targetSelector);
    if (!el) {
      setSpotlightRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setSpotlightRect(null);
      return;
    }

    const pad = SPOTLIGHT_PADDING;
    const clampedLeft = Math.max(8, rect.left - pad);
    const clampedTop = Math.max(8, rect.top - pad);
    const maxWidth = window.innerWidth - clampedLeft - 8;
    const maxHeight = window.innerHeight - clampedTop - 8;

    setSpotlightRect({
      top: clampedTop,
      left: clampedLeft,
      width: Math.min(rect.width + pad * 2, maxWidth),
      height: Math.min(rect.height + pad * 2, maxHeight),
    });
  }, [isOpen, currentStep.targetSelector]);

  // Scroll highlighted element smoothly into view & track position during transition
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    let rafId = 0;
    let pollTimer: number | undefined;
    let stopTrackingTimer: number | undefined;

    const locateAndScroll = (attempt = 0) => {
      if (cancelled) return;

      if (!currentStep.targetSelector) {
        setSpotlightRect(null);
        return;
      }

      const el = document.querySelector(currentStep.targetSelector);
      if (!el) {
        if (attempt < 15) {
          pollTimer = window.setTimeout(() => locateAndScroll(attempt + 1), 40);
        } else {
          setSpotlightRect(null);
        }
        return;
      }

      el.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });

      const start = performance.now();
      const trackFrames = () => {
        if (cancelled) return;
        measureTarget();
        if (performance.now() - start < 420) {
          rafId = requestAnimationFrame(trackFrames);
        }
      };
      rafId = requestAnimationFrame(trackFrames);
      stopTrackingTimer = window.setTimeout(measureTarget, 460);
    };

    locateAndScroll();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (pollTimer) window.clearTimeout(pollTimer);
      if (stopTrackingTimer) window.clearTimeout(stopTrackingTimer);
    };
  }, [isOpen, stepIndex, currentTab, currentStep.targetSelector, measureTarget]);

  // Keep spotlight aligned on resize, scroll, or layout shift
  useEffect(() => {
    if (!isOpen) return;

    const handleUpdate = () => measureTarget();
    window.addEventListener("resize", handleUpdate);
    window.addEventListener("scroll", handleUpdate, true);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handleUpdate);
      observer.observe(document.body);
      if (currentStep.targetSelector) {
        const el = document.querySelector(currentStep.targetSelector);
        if (el) observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener("resize", handleUpdate);
      window.removeEventListener("scroll", handleUpdate, true);
      observer?.disconnect();
    };
  }, [isOpen, currentStep.targetSelector, measureTarget]);

  // Measure speech bubble card size for smart collision-free placement
  useLayoutEffect(() => {
    if (!isOpen || !tooltipRef.current) return;
    const rect = tooltipRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setTooltipSize((prev) =>
        Math.abs(prev.width - rect.width) > 2 ||
        Math.abs(prev.height - rect.height) > 2
          ? { width: rect.width, height: rect.height }
          : prev,
      );
    }
  }, [isOpen, stepIndex, viewport.width, viewport.height]);

  const handleNext = useCallback(() => {
    if (isLastStep) {
      onFinish();
    } else {
      setStepIndex((i) => Math.min(steps.length - 1, i + 1));
    }
  }, [isLastStep, onFinish, steps.length]);

  const handleBack = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onFinish();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft" && !isFirstStep) {
        handleBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isFirstStep, handleNext, handleBack, onFinish]);

  if (!isOpen) return null;

  const isMobile = viewport.width < 640;

  const tooltipPosition: TooltipCoords = (() => {
    if (!spotlightRect) {
      return { top: 0, left: 0, placement: "center" };
    }

    const margin = isMobile ? 12 : 18;
    const cardW = Math.min(
      isMobile ? viewport.width - 24 : 410,
      tooltipSize.width || 380,
    );
    const cardH = tooltipSize.height || 260;

    if (isMobile) {
      const targetCenterY = spotlightRect.top + spotlightRect.height / 2;
      const placeAbove = targetCenterY > viewport.height * 0.52;
      const desiredTop = placeAbove
        ? Math.max(12, spotlightRect.top - cardH - 14)
        : Math.min(
            viewport.height - cardH - 12,
            spotlightRect.top + spotlightRect.height + 14,
          );

      return {
        top: Math.max(12, Math.min(viewport.height - cardH - 12, desiredTop)),
        left: 12,
        placement: placeAbove ? "top" : "bottom",
      };
    }

    const spaceBelow =
      viewport.height - (spotlightRect.top + spotlightRect.height) - margin;
    const spaceAbove = spotlightRect.top - margin;
    const spaceRight =
      viewport.width - (spotlightRect.left + spotlightRect.width) - margin;
    const spaceLeft = spotlightRect.left - margin;

    const clampLeft = (idealLeft: number) =>
      Math.max(16, Math.min(viewport.width - cardW - 16, idealLeft));
    const clampTop = (idealTop: number) =>
      Math.max(16, Math.min(viewport.height - cardH - 16, idealTop));

    const targetCenterX = spotlightRect.left + spotlightRect.width / 2;
    const targetCenterY = spotlightRect.top + spotlightRect.height / 2;

    if (spaceBelow >= cardH) {
      return {
        top: spotlightRect.top + spotlightRect.height + margin,
        left: clampLeft(targetCenterX - cardW / 2),
        placement: "bottom",
      };
    }
    if (spaceAbove >= cardH) {
      return {
        top: spotlightRect.top - cardH - margin,
        left: clampLeft(targetCenterX - cardW / 2),
        placement: "top",
      };
    }
    if (spaceRight >= cardW) {
      return {
        top: clampTop(targetCenterY - cardH / 2),
        left: spotlightRect.left + spotlightRect.width + margin,
        placement: "right",
      };
    }
    if (spaceLeft >= cardW) {
      return {
        top: clampTop(targetCenterY - cardH / 2),
        left: spotlightRect.left - cardW - margin,
        placement: "left",
      };
    }

    return {
      top: Math.max(16, viewport.height - cardH - 20),
      left: clampLeft(targetCenterX - cardW / 2),
      placement: "bottom",
    };
  })();

  return (
    <div
      className="fixed inset-0 z-[90]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-tour-title"
    >
      <style>{`
        @keyframes tourPop {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes tourPulseRing {
          0%, 100% {
            box-shadow:
              0 0 0 9999px rgba(9, 16, 14, 0.72),
              0 0 0 3px rgba(84, 186, 255, 0.85),
              0 0 26px rgba(84, 186, 255, 0.45);
          }
          50% {
            box-shadow:
              0 0 0 9999px rgba(9, 16, 14, 0.72),
              0 0 0 5px rgba(84, 186, 255, 0.95),
              0 0 34px rgba(84, 186, 255, 0.65);
          }
        }
        .tour-spotlight {
          transition:
            top 320ms cubic-bezier(0.22, 1, 0.36, 1),
            left 320ms cubic-bezier(0.22, 1, 0.36, 1),
            width 320ms cubic-bezier(0.22, 1, 0.36, 1),
            height 320ms cubic-bezier(0.22, 1, 0.36, 1);
          animation: tourPulseRing 2.2s ease-in-out infinite;
        }
        .tour-bubble {
          animation: tourPop 260ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (prefers-reduced-motion: reduce) {
          .tour-spotlight, .tour-bubble {
            animation: none;
            transition: none;
          }
        }
      `}</style>

      {/* Transparent click blocker to prevent accidental background taps */}
      <div className="fixed inset-0 bg-transparent" aria-hidden="true" />

      {/* Backdrop / Spotlight Cutout */}
      {spotlightRect ? (
        <div
          aria-hidden="true"
          className="tour-spotlight fixed rounded-2xl pointer-events-none"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[#09100e]/75 backdrop-blur-[2px] transition-opacity duration-300"
        />
      )}

      {/* Mimo Speech Bubble / Tooltip */}
      <div
        key={currentStep.id}
        ref={tooltipRef}
        className={
          tooltipPosition.placement === "center"
            ? "fixed inset-0 flex items-center justify-center p-4 pointer-events-none"
            : "fixed pointer-events-none transition-[top,left] duration-300 ease-out"
        }
        style={
          tooltipPosition.placement === "center"
            ? undefined
            : {
                top: tooltipPosition.top,
                left: tooltipPosition.left,
                width: isMobile ? "calc(100vw - 24px)" : "min(410px, calc(100vw - 32px))",
              }
        }
      >
        <div
          className={`tour-bubble pointer-events-auto relative rounded-3xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-[#54baff]/45 shadow-2xl overflow-hidden ${
            tooltipPosition.placement === "center"
              ? "w-full max-w-md p-5 sm:p-6"
              : "w-full p-4 sm:p-5"
          }`}
        >
          {/* Top Progress Strip */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eaf5ff] dark:bg-[#142b46] text-[#1674c8] dark:text-[#70c9ff] font-label text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#2588e8] animate-pulse" />
              {currentStep.badge}
            </span>

            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Langkah {stepIndex + 1} dari {steps.length}
            </span>
          </div>

          {/* Progress Bar */}
          <div
            className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden mb-4"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2588e8] to-light-primary dark:to-dark-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Mimo + Speech Content */}
          {tooltipPosition.placement === "center" ? (
            <div className="flex flex-col items-center text-center gap-3">
              <div className="w-32 -my-2">
                <MimoMascot size={128} hideMessage />
              </div>

              <div className="rounded-2xl bg-[#f3f9ff] dark:bg-[#142336] border border-[#b8dfff] dark:border-[#2588e8]/30 p-3.5 w-full text-left">
                <h2
                  id="product-tour-title"
                  className="font-headline text-[18px] font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  {currentStep.title}
                </h2>
                <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
                  {currentStep.description}
                </p>
                {currentStep.mimoTip && (
                  <p className="mt-2 text-[12px] font-medium text-[#1674c8] dark:text-[#70c9ff]">
                    Tips Mimo: {currentStep.mimoTip}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <div className="shrink-0 w-[72px] sm:w-[82px] -mt-1">
                <MimoMascot size={82} hideMessage />
              </div>

              <div className="relative flex-1 min-w-0 rounded-2xl bg-[#f3f9ff] dark:bg-[#142336] border border-[#b8dfff] dark:border-[#2588e8]/30 p-3.5">
                {/* Speech Bubble Left Tail pointing to Mimo */}
                <span
                  aria-hidden="true"
                  className="absolute -left-2 top-5 w-3.5 h-3.5 rotate-45 bg-[#f3f9ff] dark:bg-[#142336] border-l border-b border-[#b8dfff] dark:border-[#2588e8]/30"
                />
                <h2
                  id="product-tour-title"
                  className="font-headline text-[15px] sm:text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface leading-snug"
                >
                  {currentStep.title}
                </h2>
                <p className="font-body text-[12.5px] sm:text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {currentStep.description}
                </p>
                {currentStep.mimoTip && (
                  <p className="mt-1.5 text-[11.5px] font-medium text-[#1674c8] dark:text-[#70c9ff]">
                    {currentStep.mimoTip}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step Dots */}
          <div className="flex items-center justify-center gap-1.5 mt-4">
            {steps.map((step, idx) => {
              const active = idx === stepIndex;
              const passed = idx < stepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setStepIndex(idx)}
                  aria-label={`Buka langkah ${idx + 1}: ${step.title}`}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    active
                      ? "w-6 bg-[#2588e8]"
                      : passed
                        ? "w-2 bg-light-primary dark:bg-dark-primary"
                        : "w-2 bg-light-outline-variant dark:bg-dark-outline-variant"
                  }`}
                />
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={onFinish}
              className="px-2.5 py-2 min-h-[40px] rounded-xl font-label text-[12.5px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              Lewati
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isFirstStep}
                onClick={handleBack}
                className="px-3.5 py-2 min-h-[40px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[12.5px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Kembali
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 min-h-[40px] rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors shadow-xs"
              >
                {isLastStep ? "Selesai" : "Lanjutkan"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
