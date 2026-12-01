/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BerandaView } from './components/BerandaView';
import { BottomNav } from './components/BottomNav';
import { DompetView } from './components/DompetView';
import { Header } from './components/Header';
import { LaporanView } from './components/LaporanView';
import { MenuView } from './components/MenuView';
import {
  AddWalletModal,
  BudgetModal,
  CatatModal,
  NotificationsModal,
  TargetModal,
  TransactionDetailModal,
  TransferModal,
} from './components/Modals';
import { TransaksiView } from './components/TransaksiView';
import { useFinanceStore } from './hooks/useFinanceStore';
import { Budget, NavTab, Transaction } from './types/finance';

export default function App() {
  const store = useFinanceStore();
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');

  const [catatOpen, setCatatOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [targetOpen, setTargetOpen] = useState(false);
  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const handleOpenCatat = (txToEdit?: Transaction) => {
    setEditingTx(txToEdit ?? null);
    setCatatOpen(true);
  };

  const handleSaveTx = (txData: Omit<Transaction, 'id'>, existingId?: string) => {
    if (existingId) {
      store.updateTransaction({ ...txData, id: existingId });
    } else {
      store.addTransaction(txData);
    }
  };

  const handleOpenBudgetModal = (budget?: Budget) => {
    setEditingBudget(budget ?? null);
    setBudgetModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col pb-24 lg:pb-12">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        darkMode={store.darkMode}
        onToggleTheme={store.toggleTheme}
        unreadCount={store.metrics.unreadNotificationsCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenCatat={() => handleOpenCatat()}
      />

      <main className="w-full max-w-md lg:max-w-6xl mx-auto px-4 lg:px-6 pt-4 lg:pt-6 flex-1 flex flex-col gap-5">
        {/* Desktop Workspace Utility Bar */}
        <div className="hidden lg:flex items-center justify-between gap-4 pb-1 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
          <div className="flex items-center gap-2 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
              calendar_month
            </span>
            <span className="font-medium">Periode Aktif: 1 – 30 November 2026</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={store.toggleTheme}
              aria-label={store.darkMode ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low text-[13px] font-label font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {store.darkMode ? 'light_mode' : 'dark_mode'}
              </span>
              {store.darkMode ? 'Mode Terang' : 'Mode Gelap'}
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label={`Notifikasi (${store.metrics.unreadNotificationsCount} belum dibaca)`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low text-[13px] font-label font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                notifications
              </span>
              <span>Notifikasi</span>
              {store.metrics.unreadNotificationsCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[11px] font-semibold tabular-nums">
                  {store.metrics.unreadNotificationsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {activeTab === 'beranda' && (
          <BerandaView
            wallets={store.wallets}
            transactions={store.transactions}
            hideBalance={store.hideBalance}
            onToggleBalance={store.toggleBalanceVisibility}
            totalBalance={store.metrics.totalBalance}
            totalIncome={store.metrics.totalIncome}
            totalExpense={store.metrics.totalExpense}
            netCashflow={store.metrics.netCashflow}
            primerAmount={store.metrics.primerAmount}
            sekunderAmount={store.metrics.sekunderAmount}
            tersierAmount={store.metrics.tersierAmount}
            primerPct={store.metrics.primerPct}
            sekunderPct={store.metrics.sekunderPct}
            tersierPct={store.metrics.tersierPct}
            compositionTarget={store.compositionTarget}
            highestWarningBudget={store.metrics.highestWarningBudget}
            onOpenCatat={() => handleOpenCatat()}
            onOpenTransfer={() => setTransferOpen(true)}
            onOpenTargetModal={() => setTargetOpen(true)}
            onNavigateTab={setActiveTab}
            onSelectTransaction={setSelectedTx}
          />
        )}

        {activeTab === 'transaksi' && (
          <TransaksiView
            transactions={store.transactions}
            wallets={store.wallets}
            hideBalance={store.hideBalance}
            onSelectTransaction={setSelectedTx}
            onOpenCatat={() => handleOpenCatat()}
          />
        )}

        {activeTab === 'dompet' && (
          <DompetView
            wallets={store.wallets}
            transactions={store.transactions}
            totalBalance={store.metrics.totalBalance}
            hideBalance={store.hideBalance}
            onToggleBalance={store.toggleBalanceVisibility}
            onOpenTransfer={() => setTransferOpen(true)}
            onOpenAddWallet={() => setAddWalletOpen(true)}
            onUpdateWalletBalance={store.updateWalletBalance}
          />
        )}

        {activeTab === 'laporan' && (
          <LaporanView
            totalIncome={store.metrics.totalIncome}
            totalExpense={store.metrics.totalExpense}
            netCashflow={store.metrics.netCashflow}
            primerAmount={store.metrics.primerAmount}
            sekunderAmount={store.metrics.sekunderAmount}
            tersierAmount={store.metrics.tersierAmount}
            primerPct={store.metrics.primerPct}
            sekunderPct={store.metrics.sekunderPct}
            tersierPct={store.metrics.tersierPct}
            compositionTarget={store.compositionTarget}
            budgetStatuses={store.metrics.budgetStatuses}
            hideBalance={store.hideBalance}
            onOpenTargetModal={() => setTargetOpen(true)}
            onOpenBudgetModal={handleOpenBudgetModal}
          />
        )}

        {activeTab === 'menu' && (
          <MenuView
            darkMode={store.darkMode}
            hideBalance={store.hideBalance}
            compositionTarget={store.compositionTarget}
            transactions={store.transactions}
            wallets={store.wallets}
            onToggleTheme={store.toggleTheme}
            onToggleBalance={store.toggleBalanceVisibility}
            onOpenTargetModal={() => setTargetOpen(true)}
            onResetDemoData={store.resetDemoData}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Modals & Sheets */}
      <CatatModal
        isOpen={catatOpen}
        wallets={store.wallets}
        editingTx={editingTx}
        onClose={() => setCatatOpen(false)}
        onSave={handleSaveTx}
      />

      <TransferModal
        isOpen={transferOpen}
        wallets={store.wallets}
        onClose={() => setTransferOpen(false)}
        onTransfer={store.transferBetweenWallets}
      />

      <TargetModal
        isOpen={targetOpen}
        target={store.compositionTarget}
        onClose={() => setTargetOpen(false)}
        onSave={store.updateCompositionTarget}
      />

      <TransactionDetailModal
        transaction={selectedTx}
        wallets={store.wallets}
        onClose={() => setSelectedTx(null)}
        onEdit={(tx) => handleOpenCatat(tx)}
        onDelete={store.deleteTransaction}
      />

      <AddWalletModal
        isOpen={addWalletOpen}
        onClose={() => setAddWalletOpen(false)}
        onAdd={store.addWallet}
      />

      <BudgetModal
        isOpen={budgetModalOpen}
        editingBudget={editingBudget}
        onClose={() => setBudgetModalOpen(false)}
        onSave={store.upsertBudget}
      />

      <NotificationsModal
        isOpen={notificationsOpen}
        notifications={store.notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={store.markNotificationRead}
        onMarkAllRead={store.markAllNotificationsRead}
        onNavigateTab={setActiveTab}
      />
    </div>
  );
}
