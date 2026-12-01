import React from 'react';
import { NavTab } from '../types/finance';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const TABS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'beranda', label: 'Beranda', icon: 'home' },
  { id: 'transaksi', label: 'Transaksi', icon: 'receipt_long' },
  { id: 'dompet', label: 'Dompet', icon: 'account_balance_wallet' },
  { id: 'laporan', label: 'Laporan', icon: 'pie_chart' },
  { id: 'menu', label: 'Menu', icon: 'grid_view' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-1.5"
    >
      <ul className="max-w-md mx-auto grid grid-cols-5 items-center">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[22px] ${isActive ? 'material-symbols-filled' : ''}`}
                  aria-hidden="true"
                >
                  {tab.icon}
                </span>
                <span className="font-label text-[11px] font-medium tracking-[0.1px] whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
