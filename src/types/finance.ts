export type NavTab = "beranda" | "transaksi" | "dompet" | "laporan" | "menu";

export type TransactionType = "expense" | "income" | "transfer";

export type NeedTier = "primer" | "sekunder" | "tersier";

export type WalletType = "bank" | "ewallet" | "cash";

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  icon: string;
  accountLabel?: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  needTier?: NeedTier;
  walletId: string;
  toWalletId?: string;
  date: string; // YYYY-MM-DD
  icon: string;
  note?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  needTier: NeedTier;
  icon: string;
}

export interface CompositionTarget {
  primer: number;
  sekunder: number;
  tersier: number;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  currency: string;
  occupation: string;
  monthlyIncomeEstimate: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  severity: "warning" | "info";
  dateLabel: string;
  read: boolean;
  targetTab?: NavTab;
}
