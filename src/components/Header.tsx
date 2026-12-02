import React from 'react';
import { NavTab } from '../types/finance';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenCatat: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'transaksi', label: 'Transaksi' },
  { id: 'dompet', label: 'Dompet' },
  { id: 'laporan', label: 'Laporan' },
  { id: 'menu', label: 'Menu' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  darkMode,
  onToggleTheme,
  unreadCount,
  onOpenNotifications,
  onOpenCatat,
}) => {
  return (
    <header className="sticky top-0 z-20 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
      {/* Mobile Header matching Stitch Top App Bar */}
      <div className="lg:hidden px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('beranda')}
          className="flex items-center gap-2.5 min-h-[44px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-lg"
        >
          <span className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined material-symbols-filled text-[20px]" aria-hidden="true">
              account_balance_wallet
            </span>
          </span>
          <span className="font-headline text-[16px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            Catatan Keuangan
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <PWAInstallButton variant="compact" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {darkMode ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notifikasi anggaran dan tagihan (${unreadCount} belum dibaca)`}
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-[11px] font-semibold tabular-nums"
              >
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop 3-Zone Top Bar Contract */}
      <div className="hidden lg:flex max-w-6xl mx-auto px-6 py-3.5 items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('beranda')}
          className="font-headline text-[19px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-md py-1"
        >
          Catatan Keuangan
        </button>

        <nav aria-label="Navigasi utama desktop" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-2 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-t-sm ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCatat}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold whitespace-nowrap shrink-0 hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_circle
            </span>
            Catat Transaksi
          </button>
        </div>
      </div>
    </header>
  );
};
