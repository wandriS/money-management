import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BUDGETS,
  INITIAL_COMPOSITION_TARGET,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_WALLETS,
} from '../data/seedData';
import {
  AppNotification,
  Budget,
  CompositionTarget,
  NeedTier,
  Transaction,
  Wallet,
  WalletType,
} from '../types/finance';

const STORAGE_KEY = 'catatan_keuangan_state_v1';

interface PersistedState {
  wallets: Wallet[];
  transactions: Transaction[];
  budgets: Budget[];
  compositionTarget: CompositionTarget;
  notifications: AppNotification[];
  darkMode: boolean;
  hideBalance: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.wallets && parsed.transactions && parsed.budgets && parsed.compositionTarget) {
        return {
          wallets: parsed.wallets,
          transactions: parsed.transactions,
          budgets: parsed.budgets,
          compositionTarget: parsed.compositionTarget,
          notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
          darkMode: Boolean(parsed.darkMode),
          hideBalance: Boolean(parsed.hideBalance),
        };
      }
    }
  } catch {
    // Fallback to default seed
  }
  return {
    wallets: INITIAL_WALLETS,
    transactions: INITIAL_TRANSACTIONS,
    budgets: INITIAL_BUDGETS,
    compositionTarget: INITIAL_COMPOSITION_TARGET,
    notifications: INITIAL_NOTIFICATIONS,
    darkMode: false,
    hideBalance: false,
  };
}

export function useFinanceStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const toggleBalanceVisibility = useCallback(() => {
    setState((prev) => ({ ...prev, hideBalance: !prev.hideBalance }));
  }, []);

  const addTransaction = useCallback(
    (input: Omit<Transaction, 'id'>) => {
      const newTx: Transaction = {
        ...input,
        id: `tx-${Date.now()}`,
      };
      setState((prev) => {
        const updatedWallets = prev.wallets.map((w) => {
          if (w.id === newTx.walletId) {
            const delta = newTx.type === 'income' ? newTx.amount : -newTx.amount;
            return { ...w, balance: w.balance + delta };
          }
          return w;
        });

        const updatedTransactions = [newTx, ...prev.transactions].sort((a, b) =>
          b.date.localeCompare(a.date),
        );

        return {
          ...prev,
          wallets: updatedWallets,
          transactions: updatedTransactions,
        };
      });
    },
    [],
  );

  const updateTransaction = useCallback((updated: Transaction) => {
    setState((prev) => {
      const oldTx = prev.transactions.find((t) => t.id === updated.id);
      if (!oldTx) return prev;

      const updatedWallets = prev.wallets.map((w) => {
        let balance = w.balance;

        // Revert old effect
        if (oldTx.type === 'income' && w.id === oldTx.walletId) balance -= oldTx.amount;
        if (oldTx.type === 'expense' && w.id === oldTx.walletId) balance += oldTx.amount;
        if (oldTx.type === 'transfer') {
          if (w.id === oldTx.walletId) balance += oldTx.amount;
          if (w.id === oldTx.toWalletId) balance -= oldTx.amount;
        }

        // Apply new effect
        if (updated.type === 'income' && w.id === updated.walletId) balance += updated.amount;
        if (updated.type === 'expense' && w.id === updated.walletId) balance -= updated.amount;
        if (updated.type === 'transfer') {
          if (w.id === updated.walletId) balance -= updated.amount;
          if (w.id === updated.toWalletId) balance += updated.amount;
        }

        return { ...w, balance };
      });

      const updatedTransactions = prev.transactions
        .map((t) => (t.id === updated.id ? updated : t))
        .sort((a, b) => b.date.localeCompare(a.date));

      return {
        ...prev,
        wallets: updatedWallets,
        transactions: updatedTransactions,
      };
    });
  }, []);

  const deleteTransaction = useCallback((txId: string) => {
    setState((prev) => {
      const target = prev.transactions.find((t) => t.id === txId);
      if (!target) return prev;

      const updatedWallets = prev.wallets.map((w) => {
        if (target.type === 'income' && w.id === target.walletId) {
          return { ...w, balance: w.balance - target.amount };
        }
        if (target.type === 'expense' && w.id === target.walletId) {
          return { ...w, balance: w.balance + target.amount };
        }
        if (target.type === 'transfer') {
          if (w.id === target.walletId) return { ...w, balance: w.balance + target.amount };
          if (w.id === target.toWalletId) return { ...w, balance: w.balance - target.amount };
        }
        return w;
      });

      return {
        ...prev,
        wallets: updatedWallets,
        transactions: prev.transactions.filter((t) => t.id !== txId),
      };
    });
  }, []);

  const transferBetweenWallets = useCallback(
    (params: {
      fromWalletId: string;
      toWalletId: string;
      amount: number;
      adminFee?: number;
      date: string;
      note?: string;
    }) => {
      const { fromWalletId, toWalletId, amount, adminFee = 0, date, note } = params;
      if (fromWalletId === toWalletId || amount <= 0) return;

      setState((prev) => {
        const fromW = prev.wallets.find((w) => w.id === fromWalletId);
        const toW = prev.wallets.find((w) => w.id === toWalletId);
        if (!fromW || !toW) return prev;

        const transferTx: Transaction = {
          id: `tx-${Date.now()}`,
          title: `Transfer ke ${toW.name}`,
          amount,
          type: 'transfer',
          category: 'Transfer Dompet',
          walletId: fromWalletId,
          toWalletId,
          date,
          icon: 'swap_horiz',
          note: note || `Dari ${fromW.name} ke ${toW.name}`,
        };

        const newTransactions = [transferTx];

        if (adminFee > 0) {
          newTransactions.push({
            id: `tx-${Date.now() + 1}`,
            title: `Biaya Admin Transfer (${fromW.name})`,
            amount: adminFee,
            type: 'expense',
            category: 'Tagihan Rumah',
            needTier: 'sekunder',
            walletId: fromWalletId,
            date,
            icon: 'receipt_long',
            note: `Biaya admin ke ${toW.name}`,
          });
        }

        const updatedWallets = prev.wallets.map((w) => {
          if (w.id === fromWalletId) return { ...w, balance: w.balance - amount - adminFee };
          if (w.id === toWalletId) return { ...w, balance: w.balance + amount };
          return w;
        });

        return {
          ...prev,
          wallets: updatedWallets,
          transactions: [...newTransactions, ...prev.transactions].sort((a, b) =>
            b.date.localeCompare(a.date),
          ),
        };
      });
    },
    [],
  );

  const addWallet = useCallback(
    (input: { name: string; type: WalletType; balance: number; accountLabel?: string }) => {
      const iconMap: Record<WalletType, string> = {
        bank: 'account_balance',
        ewallet: 'smartphone',
        cash: 'payments',
      };
      const newWallet: Wallet = {
        id: `wallet-${Date.now()}`,
        name: input.name,
        type: input.type,
        balance: input.balance,
        icon: iconMap[input.type],
        accountLabel: input.accountLabel,
      };
      setState((prev) => ({
        ...prev,
        wallets: [...prev.wallets, newWallet],
      }));
    },
    [],
  );

  const updateWalletBalance = useCallback((walletId: string, newBalance: number) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => (w.id === walletId ? { ...w, balance: newBalance } : w)),
    }));
  }, []);

  const updateCompositionTarget = useCallback((target: CompositionTarget) => {
    setState((prev) => ({ ...prev, compositionTarget: target }));
  }, []);

  const upsertBudget = useCallback(
    (input: { id?: string; category: string; limit: number; needTier: NeedTier; icon: string }) => {
      setState((prev) => {
        if (input.id) {
          return {
            ...prev,
            budgets: prev.budgets.map((b) =>
              b.id === input.id ? { ...b, category: input.category, limit: input.limit, needTier: input.needTier, icon: input.icon } : b,
            ),
          };
        }
        const existingByCategory = prev.budgets.find((b) => b.category === input.category);
        if (existingByCategory) {
          return {
            ...prev,
            budgets: prev.budgets.map((b) =>
              b.id === existingByCategory.id ? { ...b, limit: input.limit } : b,
            ),
          };
        }
        const created: Budget = {
          id: `b-${Date.now()}`,
          category: input.category,
          limit: input.limit,
          needTier: input.needTier,
          icon: input.icon,
        };
        return { ...prev, budgets: [...prev.budgets, created] };
      });
    },
    [],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState((prev) => ({
      wallets: INITIAL_WALLETS,
      transactions: INITIAL_TRANSACTIONS,
      budgets: INITIAL_BUDGETS,
      compositionTarget: INITIAL_COMPOSITION_TARGET,
      notifications: INITIAL_NOTIFICATIONS,
      darkMode: prev.darkMode,
      hideBalance: false,
    }));
  }, []);

  // Derived metrics for November 2026 (active period)
  const metrics = useMemo(() => {
    const totalBalance = state.wallets.reduce((sum, w) => sum + w.balance, 0);

    const monthTransactions = state.transactions.filter((tx) => tx.date.startsWith('2026-11'));
    const totalIncome = monthTransactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const totalExpense = monthTransactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const netCashflow = totalIncome - totalExpense;

    const primerAmount = monthTransactions
      .filter((tx) => tx.type === 'expense' && tx.needTier === 'primer')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const sekunderAmount = monthTransactions
      .filter((tx) => tx.type === 'expense' && tx.needTier === 'sekunder')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const tersierAmount = monthTransactions
      .filter((tx) => tx.type === 'expense' && tx.needTier === 'tersier')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const safeTotalExpense = totalExpense > 0 ? totalExpense : 1;
    const primerPct = totalExpense > 0 ? Math.round((primerAmount / safeTotalExpense) * 100) : 0;
    const sekunderPct = totalExpense > 0 ? Math.round((sekunderAmount / safeTotalExpense) * 100) : 0;
    const tersierPct = totalExpense > 0 ? Math.max(0, 100 - primerPct - sekunderPct) : 0;

    const budgetStatuses = state.budgets.map((b) => {
      const spent = monthTransactions
        .filter((tx) => tx.type === 'expense' && tx.category === b.category)
        .reduce((sum, tx) => sum + tx.amount, 0);
      const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
      return {
        ...b,
        spent,
        pct,
      };
    });

    const highestWarningBudget = budgetStatuses
      .filter((b) => b.pct >= 80)
      .sort((a, b) => b.pct - a.pct)[0] || null;

    const unreadNotificationsCount = state.notifications.filter((n) => !n.read).length;

    return {
      totalBalance,
      totalIncome,
      totalExpense,
      netCashflow,
      primerAmount,
      sekunderAmount,
      tersierAmount,
      primerPct,
      sekunderPct,
      tersierPct,
      budgetStatuses,
      highestWarningBudget,
      unreadNotificationsCount,
    };
  }, [state.wallets, state.transactions, state.budgets, state.notifications]);

  return {
    ...state,
    metrics,
    toggleTheme,
    toggleBalanceVisibility,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transferBetweenWallets,
    addWallet,
    updateWalletBalance,
    updateCompositionTarget,
    upsertBudget,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  };
}
