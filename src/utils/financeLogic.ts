import { INITIAL_COMPOSITION_TARGET } from "../data/seedData";
import {
  Budget,
  CompositionTarget,
  NeedTier,
  Transaction,
  TransactionType,
  Wallet,
} from "../types/finance";

export const SYSTEM_CATEGORIES = {
  TRANSFER: "Transfer Dompet",
  TRANSFER_FEE: "Biaya Admin & Transfer",
  BALANCE_ADJUSTMENT: "Penyesuaian Saldo",
} as const;

export function generateEntityId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, "") || "id";
  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return `${safePrefix}-${globalThis.crypto.randomUUID()}`;
  }
  const rand = Math.random().toString(36).slice(2, 10);
  return `${safePrefix}-${Date.now()}-${rand}`;
}

export function getLinkedFeeTransactionId(transferId: string): string {
  return `${transferId}_fee`;
}

export function getLinkedTransactionIdsToDelete(
  txId: string,
  transactions: Transaction[],
): string[] {
  const ids = [txId];
  const feeId = getLinkedFeeTransactionId(txId);
  if (transactions.some((t) => t.id === feeId)) {
    ids.push(feeId);
  }
  return ids;
}

export function computeWalletDeltaForTransaction(
  tx: Pick<Transaction, "type" | "amount" | "walletId" | "toWalletId">,
  walletId: string,
): number {
  let delta = 0;
  if (tx.type === "income" && tx.walletId === walletId) {
    delta += tx.amount;
  } else if (tx.type === "expense" && tx.walletId === walletId) {
    delta -= tx.amount;
  } else if (tx.type === "transfer") {
    if (tx.walletId === walletId) {
      delta -= tx.amount;
    }
    if (tx.toWalletId === walletId) {
      delta += tx.amount;
    }
  }
  return delta;
}

export function validateSufficientBalance(
  walletName: string,
  availableBalance: number,
  requiredAmount: number,
): { ok: true } | { ok: false; message: string } {
  if (requiredAmount <= 0) {
    return { ok: true };
  }
  if (availableBalance < requiredAmount) {
    return {
      ok: false,
      message: `Saldo dompet "${walletName}" tidak mencukupi (tersedia Rp ${availableBalance.toLocaleString("id-ID")}, dibutuhkan Rp ${requiredAmount.toLocaleString("id-ID")}).`,
    };
  }
  return { ok: true };
}

export function buildAdjustmentTransactionParams(params: {
  walletId: string;
  walletName: string;
  previousBalance: number;
  newBalance: number;
  date: string;
}): Omit<Transaction, "id"> | null {
  const diff = params.newBalance - params.previousBalance;
  if (diff === 0) return null;

  return {
    title: `Penyesuaian Saldo (${params.walletName})`,
    amount: Math.abs(diff),
    type: diff > 0 ? "income" : "expense",
    category: SYSTEM_CATEGORIES.BALANCE_ADJUSTMENT,
    walletId: params.walletId,
    date: params.date,
    icon: "tune",
    note: `Penyesuaian saldo manual dari Rp ${params.previousBalance.toLocaleString("id-ID")} ke Rp ${params.newBalance.toLocaleString("id-ID")}`,
  };
}

export function normalizeCategoryKey(category: string): string {
  return category.trim().toLowerCase();
}

export interface BudgetStatusSummary extends Budget {
  spent: number;
  pct: number;
}

export interface FinanceMetricsSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  netCashflow: number;
  primerAmount: number;
  sekunderAmount: number;
  tersierAmount: number;
  primerPct: number;
  sekunderPct: number;
  tersierPct: number;
  budgetStatuses: BudgetStatusSummary[];
  highestWarningBudget: BudgetStatusSummary | null;
  unreadNotificationsCount: number;
}

export function computeMonthlyMetrics(
  wallets: Wallet[],
  transactions: Transaction[],
  budgets: Budget[],
  unreadNotificationsCount: number,
  referenceDate: Date = new Date(),
): FinanceMetricsSummary {
  const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  const currentMonth = `${referenceDate.getFullYear()}-${String(
    referenceDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  const monthTransactions = transactions.filter((tx) =>
    tx.date.startsWith(currentMonth),
  );

  // Exclude manual balance adjustment entries from income/expense cashflow reports
  const cashflowTransactions = monthTransactions.filter(
    (tx) => tx.category !== SYSTEM_CATEGORIES.BALANCE_ADJUSTMENT,
  );

  const totalIncome = cashflowTransactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = cashflowTransactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netCashflow = totalIncome - totalExpense;

  const primerAmount = cashflowTransactions
    .filter((tx) => tx.type === "expense" && tx.needTier === "primer")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const sekunderAmount = cashflowTransactions
    .filter((tx) => tx.type === "expense" && tx.needTier === "sekunder")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const tersierAmount = cashflowTransactions
    .filter((tx) => tx.type === "expense" && tx.needTier === "tersier")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const tierTotal = primerAmount + sekunderAmount + tersierAmount;
  const primerPct =
    tierTotal > 0 ? Math.round((primerAmount / tierTotal) * 100) : 0;
  const sekunderPct =
    tierTotal > 0 ? Math.round((sekunderAmount / tierTotal) * 100) : 0;
  const tersierPct =
    tierTotal > 0 ? Math.max(0, 100 - primerPct - sekunderPct) : 0;

  const budgetStatuses: BudgetStatusSummary[] = budgets.map((b) => {
    const budgetKey = normalizeCategoryKey(b.category);
    const spent = cashflowTransactions
      .filter(
        (tx) =>
          tx.type === "expense" &&
          normalizeCategoryKey(tx.category) === budgetKey,
      )
      .reduce((sum, tx) => sum + tx.amount, 0);
    const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
    return {
      ...b,
      spent,
      pct,
    };
  });

  const highestWarningBudget =
    budgetStatuses
      .filter((b) => b.pct >= 80)
      .sort((a, b) => b.pct - a.pct)[0] || null;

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
}

export function sanitizeTransactionInput(input: {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  needTier?: NeedTier;
  walletId: string;
  toWalletId?: string;
  date: string;
  icon: string;
  note?: string;
}) {
  return {
    title: input.title.trim().slice(0, 120) || "Transaksi",
    amount: Math.max(1, Math.round(Number(input.amount) || 0)),
    type: input.type,
    category: input.category.trim().slice(0, 80) || "Lainnya",
    needTier: input.type === "expense" ? input.needTier : undefined,
    walletId: input.walletId,
    toWalletId: input.type === "transfer" ? input.toWalletId : undefined,
    date: input.date,
    icon: input.icon.trim().slice(0, 50) || "receipt",
    note: input.note ? input.note.trim().slice(0, 240) : undefined,
  };
}

export const DEFAULT_TARGET: CompositionTarget = INITIAL_COMPOSITION_TARGET;
