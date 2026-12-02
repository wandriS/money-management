import { useCallback, useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteField,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { INITIAL_COMPOSITION_TARGET } from "../data/seedData";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import {
  AppNotification,
  BankCard,
  Budget,
  CompositionTarget,
  NeedTier,
  Transaction,
  UserProfile,
  Wallet,
  WalletType,
} from "../types/finance";
import {
  buildAdjustmentTransactionParams,
  computeMonthlyMetrics,
  computeWalletDeltaForTransaction,
  generateEntityId,
  getLinkedFeeTransactionId,
  getLinkedTransactionIdsToDelete,
  normalizeCategoryKey,
  sanitizeTransactionInput,
  SYSTEM_CATEGORIES,
  validateSufficientBalance,
} from "../utils/financeLogic";
import { toIsoDateString } from "../utils/formatters";

const CACHE_PREFIX = "catatan_keuangan_cache_v2_";
const LEGACY_STATE_KEY = "catatan_keuangan_state_v1";
const LEGACY_ONBOARDING_KEY = "catatan_keuangan_onboarding_done_v1";
const TOUR_DONE_PREFIX = "catatan_keuangan_tour_done_v1_";

function loadPerUidTourCompleted(uid: string | null): boolean {
  if (!uid) return false;
  try {
    return localStorage.getItem(`${TOUR_DONE_PREFIX}${uid}`) === "true";
  } catch {
    return false;
  }
}

function savePerUidTourCompleted(uid: string) {
  try {
    localStorage.setItem(`${TOUR_DONE_PREFIX}${uid}`, "true");
  } catch {
    // Ignore storage errors
  }
}

function clampStr(value: string | undefined, maxLen: number): string {
  return (value ?? "").trim().slice(0, maxLen);
}

class DomainValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainValidationError";
  }
}

interface PersistedState {
  wallets: Wallet[];
  cards: BankCard[];
  transactions: Transaction[];
  budgets: Budget[];
  compositionTarget: CompositionTarget;
  notifications: AppNotification[];
  darkMode: boolean;
  hideBalance: boolean;
}

interface UserAccountState {
  profile: UserProfile;
  profileExists: boolean;
  profileLoaded: boolean;
}

const EMPTY_PROFILE: UserProfile = {
  fullName: "",
  email: "",
  phone: "",
  currency: "IDR",
  occupation: "",
  monthlyIncomeEstimate: 0,
  pinHash: "",
  onboardingCompleted: false,
  isVerified: false,
  tourCompleted: false,
};

function createEmptyFinanceState(darkMode = false): PersistedState {
  return {
    wallets: [],
    cards: [],
    transactions: [],
    budgets: [],
    compositionTarget: INITIAL_COMPOSITION_TARGET,
    notifications: [],
    darkMode,
    hideBalance: false,
  };
}

function loadUserCache(uid: string | null): PersistedState {
  if (!uid) {
    return createEmptyFinanceState(false);
  }
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${uid}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        wallets: parsed.wallets ?? [],
        cards: parsed.cards ?? [],
        transactions: parsed.transactions ?? [],
        budgets: parsed.budgets ?? [],
        compositionTarget:
          parsed.compositionTarget ?? INITIAL_COMPOSITION_TARGET,
        notifications: parsed.notifications ?? [],
        darkMode: Boolean(parsed.darkMode),
        hideBalance: Boolean(parsed.hideBalance),
      };
    }
  } catch {
    // Ignore invalid cache
  }
  return createEmptyFinanceState(false);
}

export function clearUserCache(uid?: string | null) {
  try {
    localStorage.removeItem(LEGACY_STATE_KEY);
    localStorage.removeItem(LEGACY_ONBOARDING_KEY);
    if (uid) {
      localStorage.removeItem(`${CACHE_PREFIX}${uid}`);
    }
  } catch {
    // Ignore storage errors
  }
}

export function useFinanceStore(
  uid: string | null,
  authReady: boolean,
  userVerified: boolean,
) {
  const [state, setState] = useState<PersistedState>(() => loadUserCache(uid));
  const [accountState, setAccountState] = useState<UserAccountState>({
    profile: EMPTY_PROFILE,
    profileExists: false,
    profileLoaded: !uid,
  });
  const [syncError, setSyncError] = useState<Error | null>(null);

  if (syncError) {
    throw syncError;
  }

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_STATE_KEY);
      localStorage.removeItem(LEGACY_ONBOARDING_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    setSyncError(null);
    if (!uid) {
      setState(createEmptyFinanceState(false));
      setAccountState({
        profile: EMPTY_PROFILE,
        profileExists: false,
        profileLoaded: true,
      });
      return;
    }

    setState(loadUserCache(uid));
    setAccountState({
      profile: EMPTY_PROFILE,
      profileExists: false,
      profileLoaded: false,
    });
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    try {
      localStorage.setItem(`${CACHE_PREFIX}${uid}`, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [uid, state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.darkMode]);

  useEffect(() => {
    if (!authReady || !uid || !userVerified) {
      if (authReady && uid && !userVerified) {
        setAccountState((prev) => ({ ...prev, profileLoaded: true }));
      }
      return;
    }

    const userDocPath = `users/${uid}`;
    const contactDocPath = `users/${uid}/private/contact`;
    const walletsPath = `users/${uid}/wallets`;
    const cardsPath = `users/${uid}/cards`;
    const transactionsPath = `users/${uid}/transactions`;
    const budgetsPath = `users/${uid}/budgets`;
    const notificationsPath = `users/${uid}/notifications`;

    const captureSnapshotError = (error: unknown, path: string) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        setSyncError(
          wrapped instanceof Error ? wrapped : new Error(String(wrapped)),
        );
      }
    };

    const unsubUser = onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        if (!snap.exists()) {
          setAccountState((prev) => ({
            ...prev,
            profileExists: false,
            profileLoaded: true,
            profile: {
              ...prev.profile,
              onboardingCompleted: false,
              pinHash: "",
              tourCompleted: loadPerUidTourCompleted(uid),
            },
          }));
          return;
        }

        const data = snap.data();
        const remoteTourDone = Boolean(data.productTourCompleted);
        if (remoteTourDone) {
          savePerUidTourCompleted(uid);
        }
        const tourCompleted = remoteTourDone || loadPerUidTourCompleted(uid);

        const targetPrimer =
          typeof data.targetPrimer === "number"
            ? data.targetPrimer
            : INITIAL_COMPOSITION_TARGET.primer;
        const targetSekunder =
          typeof data.targetSekunder === "number"
            ? data.targetSekunder
            : INITIAL_COMPOSITION_TARGET.sekunder;
        const targetTersier =
          typeof data.targetTersier === "number"
            ? data.targetTersier
            : INITIAL_COMPOSITION_TARGET.tersier;

        setAccountState((prev) => ({
          profileExists: true,
          profileLoaded: true,
          profile: {
            ...prev.profile,
            fullName:
              typeof data.displayName === "string"
                ? data.displayName
                : prev.profile.fullName,
            currency:
              typeof data.currency === "string" ? data.currency : "IDR",
            occupation:
              typeof data.occupation === "string" ? data.occupation : "",
            monthlyIncomeEstimate:
              typeof data.monthlyIncomeEstimate === "number"
                ? data.monthlyIncomeEstimate
                : 0,
            pinHash: typeof data.pinHash === "string" ? data.pinHash : "",
            onboardingCompleted: Boolean(data.onboardingCompleted),
            isVerified: Boolean(data.isVerified),
            tourCompleted,
          },
        }));

        setState((prev) => ({
          ...prev,
          compositionTarget: {
            primer: targetPrimer,
            sekunder: targetSekunder,
            tersier: targetTersier,
          },
          darkMode:
            typeof data.darkMode === "boolean" ? data.darkMode : prev.darkMode,
          hideBalance:
            typeof data.hideBalance === "boolean"
              ? data.hideBalance
              : prev.hideBalance,
        }));
      },
      (error) => captureSnapshotError(error, userDocPath),
    );

    const unsubContact = onSnapshot(
      doc(db, "users", uid, "private", "contact"),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setAccountState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            email:
              typeof data.email === "string" ? data.email : prev.profile.email,
            phone:
              typeof data.phone === "string" ? data.phone : prev.profile.phone,
          },
        }));
      },
      (error) => captureSnapshotError(error, contactDocPath),
    );

    const unsubWallets = onSnapshot(
      query(collection(db, "users", uid, "wallets"), where("uid", "==", uid)),
      (snap) => {
        const wallets: Wallet[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ""),
            type: (data.type as WalletType) || "bank",
            balance: Number(data.balance ?? 0),
            icon: String(data.icon ?? "account_balance"),
            accountLabel:
              typeof data.accountLabel === "string"
                ? data.accountLabel
                : undefined,
          };
        });
        setState((prev) => ({ ...prev, wallets }));
      },
      (error) => captureSnapshotError(error, walletsPath),
    );

    const unsubCards = onSnapshot(
      query(collection(db, "users", uid, "cards"), where("uid", "==", uid)),
      (snap) => {
        const cards: BankCard[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            bankName: String(data.bankName ?? ""),
            cardType: (data.cardType as "debit" | "credit") || "debit",
            network: (data.network as "VISA" | "Mastercard" | "GPN") || "VISA",
            holderName: String(data.holderName ?? ""),
            last4: String(data.last4 ?? "0000"),
            expiry: String(data.expiry ?? "01/30"),
            colorTheme:
              (data.colorTheme as "emerald" | "indigo" | "charcoal") ||
              "emerald",
            walletId:
              typeof data.walletId === "string" ? data.walletId : undefined,
          };
        });
        setState((prev) => ({ ...prev, cards }));
      },
      (error) => captureSnapshotError(error, cardsPath),
    );

    const unsubTransactions = onSnapshot(
      query(
        collection(db, "users", uid, "transactions"),
        where("uid", "==", uid),
      ),
      (snap) => {
        const transactions: Transaction[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title ?? ""),
              amount: Number(data.amount ?? 0),
              type: (data.type as Transaction["type"]) || "expense",
              category: String(data.category ?? ""),
              needTier: data.needTier as NeedTier | undefined,
              walletId: String(data.walletId ?? ""),
              toWalletId:
                typeof data.toWalletId === "string"
                  ? data.toWalletId
                  : undefined,
              date: String(data.date ?? ""),
              icon: String(data.icon ?? "receipt"),
              note: typeof data.note === "string" ? data.note : undefined,
            };
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        setState((prev) => ({ ...prev, transactions }));
      },
      (error) => captureSnapshotError(error, transactionsPath),
    );

    const unsubBudgets = onSnapshot(
      query(collection(db, "users", uid, "budgets"), where("uid", "==", uid)),
      (snap) => {
        const budgets: Budget[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            category: String(data.category ?? ""),
            limit: Number(data.limit ?? 0),
            needTier: (data.needTier as NeedTier) || "primer",
            icon: String(data.icon ?? "category"),
          };
        });
        setState((prev) => ({ ...prev, budgets }));
      },
      (error) => captureSnapshotError(error, budgetsPath),
    );

    const unsubNotifications = onSnapshot(
      query(
        collection(db, "users", uid, "notifications"),
        where("uid", "==", uid),
      ),
      (snap) => {
        const notificationsWithTime = snap.docs.map((d) => {
          const data = d.data();
          const createdMillis =
            data.createdAt && typeof data.createdAt.toMillis === "function"
              ? data.createdAt.toMillis()
              : 0;
          return {
            createdMillis,
            notif: {
              id: d.id,
              title: String(data.title ?? ""),
              message: String(data.message ?? ""),
              severity: (data.severity as "warning" | "info") || "info",
              dateLabel: String(data.dateLabel ?? ""),
              read: Boolean(data.read),
              targetTab: data.targetTab as AppNotification["targetTab"],
            } satisfies AppNotification,
          };
        });
        notificationsWithTime.sort((a, b) => b.createdMillis - a.createdMillis);
        setState((prev) => ({
          ...prev,
          notifications: notificationsWithTime
            .slice(0, 100)
            .map((item) => item.notif),
        }));
      },
      (error) => captureSnapshotError(error, notificationsPath),
    );

    return () => {
      unsubUser();
      unsubContact();
      unsubWallets();
      unsubCards();
      unsubTransactions();
      unsubBudgets();
      unsubNotifications();
    };
  }, [authReady, uid, userVerified]);

  const emitBudgetAlertIfNeeded = useCallback(
    async (
      category: string,
      txDate: string,
      additionalExpense: number,
    ) => {
      if (!uid || !userVerified || additionalExpense <= 0) return;

      const today = new Date();
      const currentMonth = `${today.getFullYear()}-${String(
        today.getMonth() + 1,
      ).padStart(2, "0")}`;
      if (!txDate.startsWith(currentMonth)) return;

      const normalizedCat = normalizeCategoryKey(category);
      const matchingBudget = state.budgets.find(
        (b) => normalizeCategoryKey(b.category) === normalizedCat,
      );
      if (!matchingBudget || matchingBudget.limit <= 0) return;

      const existingSpent = state.transactions
        .filter(
          (tx) =>
            tx.type === "expense" &&
            tx.date.startsWith(currentMonth) &&
            normalizeCategoryKey(tx.category) === normalizedCat,
        )
        .reduce((sum, tx) => sum + tx.amount, 0);

      const projectedSpent = existingSpent + additionalExpense;
      const pct = Math.round((projectedSpent / matchingBudget.limit) * 100);
      if (pct < 80) return;

      const threshold = pct >= 100 ? "100" : "80";
      const safeBudgetKey = matchingBudget.id
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 40);
      const notifId = `notif-${safeBudgetKey}-${currentMonth}-${threshold}`;

      if (state.notifications.some((n) => n.id === notifId)) return;

      const title =
        pct >= 100
          ? `Anggaran ${matchingBudget.category} melebihi batas (${pct}%)`
          : `Anggaran ${matchingBudget.category} mencapai ${pct}%`;
      const message = `Terpakai Rp ${projectedSpent.toLocaleString("id-ID")} dari batas Rp ${matchingBudget.limit.toLocaleString("id-ID")} bulan ini.`;

      try {
        await setDoc(doc(db, "users", uid, "notifications", notifId), {
          id: notifId,
          uid,
          title: clampStr(title, 120),
          message: clampStr(message, 300),
          severity: "warning",
          dateLabel: clampStr(new Date().toLocaleDateString("id-ID"), 40),
          read: false,
          targetTab: "laporan",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Gagal mencatat notifikasi anggaran:", err);
      }
    },
    [uid, userVerified, state.budgets, state.transactions, state.notifications],
  );

  const completeOnboarding = useCallback(
    async (params: {
      fullName: string;
      email: string;
      phone: string;
      currency: string;
      occupation: string;
      monthlyIncomeEstimate: number;
      target: CompositionTarget;
      pinHash: string;
    }) => {
      if (!uid) {
        throw new Error("Sesi pengguna tidak ditemukan.");
      }

      const displayName =
        clampStr(params.fullName, 100) ||
        clampStr(params.email.split("@")[0], 100) ||
        "Pengguna";
      const currency = ["IDR", "USD", "SGD"].includes(params.currency)
        ? params.currency
        : "IDR";
      const occupation = clampStr(params.occupation, 80) || "Karyawan Tetap";
      const monthlyIncomeEstimate = Math.max(
        0,
        Number(params.monthlyIncomeEstimate) || 0,
      );

      const primer = Math.round(params.target.primer);
      const sekunder = Math.round(params.target.sekunder);
      const tersier = Math.max(0, 100 - primer - sekunder);

      const safeEmail = clampStr(params.email, 160) || "user@local.app";
      const safePhone = clampStr(params.phone, 32);

      const userRef = doc(db, "users", uid);
      const contactRef = doc(db, "users", uid, "private", "contact");

      try {
        const batch = writeBatch(db);
        if (accountState.profileExists) {
          batch.update(userRef, {
            displayName,
            currency,
            occupation,
            monthlyIncomeEstimate,
            targetPrimer: primer,
            targetSekunder: sekunder,
            targetTersier: tersier,
            darkMode: state.darkMode,
            hideBalance: state.hideBalance,
            isVerified: true,
            onboardingCompleted: true,
            pinHash: params.pinHash,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(userRef, {
            uid,
            displayName,
            currency,
            occupation,
            monthlyIncomeEstimate,
            targetPrimer: primer,
            targetSekunder: sekunder,
            targetTersier: tersier,
            darkMode: state.darkMode,
            hideBalance: state.hideBalance,
            isVerified: true,
            onboardingCompleted: true,
            pinHash: params.pinHash,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        batch.set(
          contactRef,
          {
            uid,
            email: safeEmail,
            phone: safePhone,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: false },
        );

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
      }
    },
    [
      uid,
      accountState.profileExists,
      state.darkMode,
      state.hideBalance,
    ],
  );

  const updateUserProfile = useCallback(
    async (updates: {
      fullName: string;
      phone: string;
      currency: string;
      occupation: string;
      monthlyIncomeEstimate: number;
    }) => {
      if (!uid) return;
      const displayName = clampStr(updates.fullName, 100) || "Pengguna";
      const currency = ["IDR", "USD", "SGD"].includes(updates.currency)
        ? updates.currency
        : "IDR";
      const occupation = clampStr(updates.occupation, 80) || "Karyawan Tetap";
      const monthlyIncomeEstimate = Math.max(
        0,
        Number(updates.monthlyIncomeEstimate) || 0,
      );
      const safePhone = clampStr(updates.phone, 32);

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, "users", uid), {
          displayName,
          currency,
          occupation,
          monthlyIncomeEstimate,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, "users", uid, "private", "contact"), {
          email: clampStr(accountState.profile.email, 160) || "user@local.app",
          phone: safePhone,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [uid, accountState.profile.email],
  );

  const updatePinHash = useCallback(
    async (newPinHash: string) => {
      if (!uid) return;
      try {
        await updateDoc(doc(db, "users", uid), {
          pinHash: newPinHash,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [uid],
  );

  const markTourCompleted = useCallback(async () => {
    if (!uid) return;
    savePerUidTourCompleted(uid);
    setAccountState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        tourCompleted: true,
      },
    }));

    if (accountState.profileExists && userVerified) {
      try {
        await updateDoc(doc(db, "users", uid), {
          productTourCompleted: true,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn("Gagal menyinkronkan status tutorial ke Firestore:", error);
      }
    }
  }, [uid, accountState.profileExists, userVerified]);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const nextDark = !prev.darkMode;
      if (uid && accountState.profileExists && userVerified) {
        void updateDoc(doc(db, "users", uid), {
          darkMode: nextDark,
          updatedAt: serverTimestamp(),
        }).catch((error) => {
          console.error("Gagal menyinkronkan tema:", error);
        });
      }
      return { ...prev, darkMode: nextDark };
    });
  }, [uid, accountState.profileExists, userVerified]);

  const toggleBalanceVisibility = useCallback(() => {
    setState((prev) => {
      const nextHide = !prev.hideBalance;
      if (uid && accountState.profileExists && userVerified) {
        void updateDoc(doc(db, "users", uid), {
          hideBalance: nextHide,
          updatedAt: serverTimestamp(),
        }).catch((error) => {
          console.error("Gagal menyinkronkan privasi saldo:", error);
        });
      }
      return { ...prev, hideBalance: nextHide };
    });
  }, [uid, accountState.profileExists, userVerified]);

  const addWallet = useCallback(
    async (input: {
      name: string;
      type: WalletType;
      balance: number;
      accountLabel?: string;
    }): Promise<string> => {
      const iconMap: Record<WalletType, string> = {
        bank: "account_balance",
        ewallet: "smartphone",
        cash: "payments",
      };

      const walletId = generateEntityId("wallet");
      const name = clampStr(input.name, 80) || "Dompet";
      const balance = Math.max(0, Number(input.balance) || 0);
      const accountLabel = clampStr(input.accountLabel, 100);

      const newWallet: Wallet = {
        id: walletId,
        name,
        type: input.type,
        balance,
        icon: iconMap[input.type],
        ...(accountLabel ? { accountLabel } : {}),
      };

      if (uid && userVerified) {
        try {
          await setDoc(doc(db, "users", uid, "wallets", walletId), {
            id: walletId,
            uid,
            name: newWallet.name,
            type: newWallet.type,
            balance: newWallet.balance,
            icon: newWallet.icon,
            ...(accountLabel ? { accountLabel } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `users/${uid}/wallets/${walletId}`,
          );
        }
      } else {
        setState((prev) => ({
          ...prev,
          wallets: [...prev.wallets, newWallet],
        }));
      }

      return walletId;
    },
    [uid, userVerified],
  );

  const saveCardWithOptionalWallet = useCallback(
    async (cardInput: {
      bankName: string;
      cardType: "debit" | "credit";
      network: "VISA" | "Mastercard" | "GPN";
      holderName: string;
      last4: string;
      expiry: string;
      colorTheme: "emerald" | "indigo" | "charcoal";
      initialBalance: number;
      createWallet: boolean;
    }) => {
      if (!uid || !userVerified) return;
      const cardId = generateEntityId("card");
      let walletId: string | undefined;

      const batch = writeBatch(db);

      if (cardInput.createWallet) {
        walletId = generateEntityId("wallet");
        const walletName = clampStr(cardInput.bankName, 80) || "Kartu Bank";
        const accountLabel = `•••• ${cardInput.last4}`;
        batch.set(doc(db, "users", uid, "wallets", walletId), {
          id: walletId,
          uid,
          name: walletName,
          type: "bank",
          balance: Math.max(0, Number(cardInput.initialBalance) || 0),
          icon: "account_balance",
          accountLabel,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      batch.set(doc(db, "users", uid, "cards", cardId), {
        id: cardId,
        uid,
        bankName: clampStr(cardInput.bankName, 60) || "Bank",
        cardType: cardInput.cardType,
        network: cardInput.network,
        holderName: clampStr(cardInput.holderName, 80) || "PEMEGANG KARTU",
        last4: cardInput.last4
          .replace(/[^0-9]/g, "")
          .slice(-4)
          .padStart(4, "0"),
        expiry: clampStr(cardInput.expiry, 7) || "01/30",
        colorTheme: cardInput.colorTheme,
        ...(walletId ? { walletId } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `users/${uid}/cards/${cardId}`,
        );
      }
    },
    [uid, userVerified],
  );

  const addTransaction = useCallback(
    async (input: Omit<Transaction, "id">) => {
      if (!uid || !userVerified) return;

      const sanitized = sanitizeTransactionInput(input);
      const txId = generateEntityId("tx");
      const txRef = doc(db, "users", uid, "transactions", txId);
      const sourceWalletRef = doc(db, "users", uid, "wallets", sanitized.walletId);
      const destWalletRef =
        sanitized.type === "transfer" && sanitized.toWalletId
          ? doc(db, "users", uid, "wallets", sanitized.toWalletId)
          : null;

      try {
        await runTransaction(db, async (tx) => {
          const sourceSnap = await tx.get(sourceWalletRef);
          const destSnap = destWalletRef ? await tx.get(destWalletRef) : null;

          if (sourceSnap.exists()) {
            const sourceBalance = Number(sourceSnap.data().balance ?? 0);
            const sourceName = String(sourceSnap.data().name ?? "Dompet");

            if (
              sanitized.type === "expense" ||
              sanitized.type === "transfer"
            ) {
              const check = validateSufficientBalance(
                sourceName,
                sourceBalance,
                sanitized.amount,
              );
              if (!check.ok) {
                throw new DomainValidationError(check.message);
              }
            }

            const sourceDelta = computeWalletDeltaForTransaction(
              sanitized,
              sanitized.walletId,
            );
            tx.update(sourceWalletRef, {
              balance: sourceBalance + sourceDelta,
              updatedAt: serverTimestamp(),
            });
          }

          if (destWalletRef && destSnap?.exists() && sanitized.toWalletId) {
            const destBalance = Number(destSnap.data().balance ?? 0);
            const destDelta = computeWalletDeltaForTransaction(
              sanitized,
              sanitized.toWalletId,
            );
            tx.update(destWalletRef, {
              balance: destBalance + destDelta,
              updatedAt: serverTimestamp(),
            });
          }

          tx.set(txRef, {
            id: txId,
            uid,
            title: sanitized.title,
            amount: sanitized.amount,
            type: sanitized.type,
            category: sanitized.category,
            ...(sanitized.needTier ? { needTier: sanitized.needTier } : {}),
            walletId: sanitized.walletId,
            ...(sanitized.toWalletId ? { toWalletId: sanitized.toWalletId } : {}),
            date: sanitized.date,
            icon: sanitized.icon,
            ...(sanitized.note ? { note: sanitized.note } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });

        if (sanitized.type === "expense") {
          await emitBudgetAlertIfNeeded(
            sanitized.category,
            sanitized.date,
            sanitized.amount,
          );
        }
      } catch (error) {
        if (error instanceof DomainValidationError) {
          throw error;
        }
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `users/${uid}/transactions/${txId}`,
        );
      }
    },
    [uid, userVerified, emitBudgetAlertIfNeeded],
  );

  const updateTransaction = useCallback(
    async (updated: Transaction) => {
      if (!uid || !userVerified) return;

      const sanitized = sanitizeTransactionInput(updated);
      const txRef = doc(db, "users", uid, "transactions", updated.id);

      try {
        await runTransaction(db, async (tx) => {
          const oldSnap = await tx.get(txRef);
          if (!oldSnap.exists()) {
            throw new DomainValidationError("Transaksi tidak ditemukan.");
          }

          const oldData = oldSnap.data();
          const oldTx: Transaction = {
            id: oldSnap.id,
            title: String(oldData.title ?? ""),
            amount: Number(oldData.amount ?? 0),
            type: (oldData.type as Transaction["type"]) || "expense",
            category: String(oldData.category ?? ""),
            needTier: oldData.needTier as NeedTier | undefined,
            walletId: String(oldData.walletId ?? ""),
            toWalletId:
              typeof oldData.toWalletId === "string"
                ? oldData.toWalletId
                : undefined,
            date: String(oldData.date ?? ""),
            icon: String(oldData.icon ?? "receipt"),
            note: typeof oldData.note === "string" ? oldData.note : undefined,
          };

          const walletIds = Array.from(
            new Set(
              [
                oldTx.walletId,
                oldTx.toWalletId,
                sanitized.walletId,
                sanitized.toWalletId,
              ].filter((id): id is string => Boolean(id)),
            ),
          );

          const walletSnaps = await Promise.all(
            walletIds.map((wId) =>
              tx.get(doc(db, "users", uid, "wallets", wId)),
            ),
          );

          for (let i = 0; i < walletIds.length; i += 1) {
            const wId = walletIds[i];
            const wSnap = walletSnaps[i];
            if (!wSnap.exists()) continue;

            const currentBalance = Number(wSnap.data().balance ?? 0);
            const walletName = String(wSnap.data().name ?? "Dompet");

            const reverseOld = -computeWalletDeltaForTransaction(oldTx, wId);
            const applyNew = computeWalletDeltaForTransaction(sanitized, wId);
            const nextBalance = currentBalance + reverseOld + applyNew;

            if (nextBalance < 0) {
              throw new DomainValidationError(
                `Saldo dompet "${walletName}" tidak mencukupi untuk perubahan transaksi ini.`,
              );
            }

            if (nextBalance !== currentBalance) {
              tx.update(doc(db, "users", uid, "wallets", wId), {
                balance: nextBalance,
                updatedAt: serverTimestamp(),
              });
            }
          }

          tx.update(txRef, {
            title: sanitized.title,
            amount: sanitized.amount,
            type: sanitized.type,
            category: sanitized.category,
            needTier: sanitized.needTier ? sanitized.needTier : deleteField(),
            walletId: sanitized.walletId,
            toWalletId: sanitized.toWalletId
              ? sanitized.toWalletId
              : deleteField(),
            date: sanitized.date,
            icon: sanitized.icon,
            note: sanitized.note ? sanitized.note : deleteField(),
            updatedAt: serverTimestamp(),
          });
        });

        if (sanitized.type === "expense") {
          await emitBudgetAlertIfNeeded(
            sanitized.category,
            sanitized.date,
            sanitized.amount,
          );
        }
      } catch (error) {
        if (error instanceof DomainValidationError) {
          throw error;
        }
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `users/${uid}/transactions/${updated.id}`,
        );
      }
    },
    [uid, userVerified, emitBudgetAlertIfNeeded],
  );

  const deleteTransaction = useCallback(
    async (txId: string) => {
      if (!uid || !userVerified) return;

      const idsToDelete = getLinkedTransactionIdsToDelete(
        txId,
        state.transactions,
      );

      try {
        await runTransaction(db, async (tx) => {
          const txSnaps = await Promise.all(
            idsToDelete.map((id) =>
              tx.get(doc(db, "users", uid, "transactions", id)),
            ),
          );

          const targets: Transaction[] = [];
          for (const snap of txSnaps) {
            if (!snap.exists()) continue;
            const d = snap.data();
            targets.push({
              id: snap.id,
              title: String(d.title ?? ""),
              amount: Number(d.amount ?? 0),
              type: (d.type as Transaction["type"]) || "expense",
              category: String(d.category ?? ""),
              needTier: d.needTier as NeedTier | undefined,
              walletId: String(d.walletId ?? ""),
              toWalletId:
                typeof d.toWalletId === "string" ? d.toWalletId : undefined,
              date: String(d.date ?? ""),
              icon: String(d.icon ?? "receipt"),
            });
          }

          if (targets.length === 0) return;

          const walletIds = Array.from(
            new Set(
              targets
                .flatMap((t) => [t.walletId, t.toWalletId])
                .filter((id): id is string => Boolean(id)),
            ),
          );

          const walletSnaps = await Promise.all(
            walletIds.map((wId) =>
              tx.get(doc(db, "users", uid, "wallets", wId)),
            ),
          );

          for (let i = 0; i < walletIds.length; i += 1) {
            const wId = walletIds[i];
            const wSnap = walletSnaps[i];
            if (!wSnap.exists()) continue;

            const currentBalance = Number(wSnap.data().balance ?? 0);
            const reversal = targets.reduce(
              (sum, target) => sum - computeWalletDeltaForTransaction(target, wId),
              0,
            );
            const nextBalance = Math.max(0, currentBalance + reversal);
            if (nextBalance !== currentBalance) {
              tx.update(doc(db, "users", uid, "wallets", wId), {
                balance: nextBalance,
                updatedAt: serverTimestamp(),
              });
            }
          }

          targets.forEach((t) => {
            tx.delete(doc(db, "users", uid, "transactions", t.id));
          });
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `users/${uid}/transactions/${txId}`,
        );
      }
    },
    [uid, userVerified, state.transactions],
  );

  const transferBetweenWallets = useCallback(
    async (params: {
      fromWalletId: string;
      toWalletId: string;
      amount: number;
      adminFee?: number;
      date: string;
      note?: string;
    }) => {
      if (!uid || !userVerified) return;
      const {
        fromWalletId,
        toWalletId,
        amount,
        adminFee = 0,
        date,
        note,
      } = params;
      if (fromWalletId === toWalletId || amount <= 0 || adminFee < 0) return;

      const transferId = generateEntityId("tx");
      const fromRef = doc(db, "users", uid, "wallets", fromWalletId);
      const toRef = doc(db, "users", uid, "wallets", toWalletId);

      try {
        await runTransaction(db, async (tx) => {
          const fromSnap = await tx.get(fromRef);
          const toSnap = await tx.get(toRef);
          if (!fromSnap.exists() || !toSnap.exists()) {
            throw new DomainValidationError(
              "Dompet asal atau tujuan tidak ditemukan.",
            );
          }

          const fromBalance = Number(fromSnap.data().balance ?? 0);
          const toBalance = Number(toSnap.data().balance ?? 0);
          const fromName = String(fromSnap.data().name ?? "Dompet Asal");
          const toName = String(toSnap.data().name ?? "Dompet Tujuan");

          const totalOut = amount + adminFee;
          const balanceCheck = validateSufficientBalance(
            fromName,
            fromBalance,
            totalOut,
          );
          if (!balanceCheck.ok) {
            throw new DomainValidationError(balanceCheck.message);
          }

          const safeNote = clampStr(
            note || `Dari ${fromName} ke ${toName}`,
            240,
          );

          tx.set(doc(db, "users", uid, "transactions", transferId), {
            id: transferId,
            uid,
            title: clampStr(`Transfer ke ${toName}`, 120),
            amount,
            type: "transfer",
            category: SYSTEM_CATEGORIES.TRANSFER,
            walletId: fromWalletId,
            toWalletId,
            date,
            icon: "swap_horiz",
            ...(safeNote ? { note: safeNote } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          if (adminFee > 0) {
            const feeId = getLinkedFeeTransactionId(transferId);
            tx.set(doc(db, "users", uid, "transactions", feeId), {
              id: feeId,
              uid,
              title: clampStr(`Biaya Admin Transfer (${fromName})`, 120),
              amount: adminFee,
              type: "expense",
              category: SYSTEM_CATEGORIES.TRANSFER_FEE,
              walletId: fromWalletId,
              date,
              icon: "receipt_long",
              note: clampStr(`Biaya admin transfer ke ${toName}`, 240),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          tx.update(fromRef, {
            balance: fromBalance - totalOut,
            updatedAt: serverTimestamp(),
          });

          tx.update(toRef, {
            balance: toBalance + amount,
            updatedAt: serverTimestamp(),
          });
        });
      } catch (error) {
        if (error instanceof DomainValidationError) {
          throw error;
        }
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `users/${uid}/transactions/${transferId}`,
        );
      }
    },
    [uid, userVerified],
  );

  const updateWalletBalance = useCallback(
    async (walletId: string, newBalance: number) => {
      if (!uid || !userVerified) return;
      const sanitizedBalance = Math.max(0, Math.round(Number(newBalance) || 0));
      const walletRef = doc(db, "users", uid, "wallets", walletId);

      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(walletRef);
          if (!snap.exists()) {
            throw new DomainValidationError("Dompet tidak ditemukan.");
          }

          const currentBalance = Number(snap.data().balance ?? 0);
          const walletName = String(snap.data().name ?? "Dompet");

          const adjustment = buildAdjustmentTransactionParams({
            walletId,
            walletName,
            previousBalance: currentBalance,
            newBalance: sanitizedBalance,
            date: toIsoDateString(new Date()),
          });

          if (!adjustment) return;

          const adjId = generateEntityId("adj");
          tx.update(walletRef, {
            balance: sanitizedBalance,
            updatedAt: serverTimestamp(),
          });

          tx.set(doc(db, "users", uid, "transactions", adjId), {
            id: adjId,
            uid,
            title: clampStr(adjustment.title, 120),
            amount: adjustment.amount,
            type: adjustment.type,
            category: adjustment.category,
            walletId: adjustment.walletId,
            date: adjustment.date,
            icon: adjustment.icon,
            ...(adjustment.note ? { note: clampStr(adjustment.note, 240) } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
      } catch (error) {
        if (error instanceof DomainValidationError) {
          throw error;
        }
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `users/${uid}/wallets/${walletId}`,
        );
      }
    },
    [uid, userVerified],
  );

  const updateCompositionTarget = useCallback(
    (target: CompositionTarget) => {
      const primer = Math.round(target.primer);
      const sekunder = Math.round(target.sekunder);
      const tersier = Math.max(0, 100 - primer - sekunder);

      if (!uid || !userVerified || !accountState.profileExists) {
        setState((prev) => ({
          ...prev,
          compositionTarget: { primer, sekunder, tersier },
        }));
        return;
      }

      void updateDoc(doc(db, "users", uid), {
        targetPrimer: primer,
        targetSekunder: sekunder,
        targetTersier: tersier,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      });
    },
    [uid, userVerified, accountState.profileExists],
  );

  const upsertBudget = useCallback(
    (input: {
      id?: string;
      category: string;
      limit: number;
      needTier: NeedTier;
      icon: string;
    }) => {
      if (!uid || !userVerified) return;

      const category = clampStr(input.category, 80) || "Anggaran";
      const limit = Math.max(1, Number(input.limit) || 1);
      const icon = clampStr(input.icon, 50) || "category";

      const existingByCategory = input.id
        ? undefined
        : state.budgets.find(
            (b) =>
              normalizeCategoryKey(b.category) ===
              normalizeCategoryKey(category),
          );
      const targetId = input.id || existingByCategory?.id;

      if (targetId) {
        void updateDoc(doc(db, "users", uid, "budgets", targetId), {
          category,
          limit,
          needTier: input.needTier,
          icon,
          updatedAt: serverTimestamp(),
        }).catch((error) => {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `users/${uid}/budgets/${targetId}`,
          );
        });
      } else {
        const newId = generateEntityId("b");
        void setDoc(doc(db, "users", uid, "budgets", newId), {
          id: newId,
          uid,
          category,
          limit,
          needTier: input.needTier,
          icon,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((error) => {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `users/${uid}/budgets/${newId}`,
          );
        });
      }
    },
    [uid, userVerified, state.budgets],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      if (!uid || !userVerified) return;
      void updateDoc(doc(db, "users", uid, "notifications", id), {
        read: true,
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `users/${uid}/notifications/${id}`,
        );
      });
    },
    [uid, userVerified],
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!uid || !userVerified) return;
    const unread = state.notifications.filter((n) => !n.read);
    if (unread.length === 0) return;

    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, "users", uid, "notifications", n.id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    });

    void batch.commit().catch((error) => {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `users/${uid}/notifications`,
      );
    });
  }, [uid, userVerified, state.notifications]);

  const resetDemoData = useCallback(() => {
    if (!uid || !userVerified) {
      setState((prev) => createEmptyFinanceState(prev.darkMode));
      return;
    }

    const batch = writeBatch(db);
    state.wallets.forEach((w) =>
      batch.delete(doc(db, "users", uid, "wallets", w.id)),
    );
    state.cards.forEach((c) =>
      batch.delete(doc(db, "users", uid, "cards", c.id)),
    );
    state.transactions.forEach((t) =>
      batch.delete(doc(db, "users", uid, "transactions", t.id)),
    );
    state.budgets.forEach((b) =>
      batch.delete(doc(db, "users", uid, "budgets", b.id)),
    );
    state.notifications.forEach((n) =>
      batch.delete(doc(db, "users", uid, "notifications", n.id)),
    );

    if (accountState.profileExists) {
      batch.update(doc(db, "users", uid), {
        targetPrimer: INITIAL_COMPOSITION_TARGET.primer,
        targetSekunder: INITIAL_COMPOSITION_TARGET.sekunder,
        targetTersier: INITIAL_COMPOSITION_TARGET.tersier,
        hideBalance: false,
        updatedAt: serverTimestamp(),
      });
    }

    void batch.commit().catch((error) => {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    });
  }, [
    uid,
    userVerified,
    accountState.profileExists,
    state.wallets,
    state.cards,
    state.transactions,
    state.budgets,
    state.notifications,
  ]);

  const clearStoreOnLogout = useCallback(
    (logoutUid?: string | null) => {
      clearUserCache(logoutUid ?? uid);
      setState(createEmptyFinanceState(false));
      setAccountState({
        profile: EMPTY_PROFILE,
        profileExists: false,
        profileLoaded: true,
      });
    },
    [uid],
  );

  const metrics = useMemo(() => {
    const unreadNotificationsCount = state.notifications.filter(
      (n) => !n.read,
    ).length;
    return computeMonthlyMetrics(
      state.wallets,
      state.transactions,
      state.budgets,
      unreadNotificationsCount,
    );
  }, [state.wallets, state.transactions, state.budgets, state.notifications]);

  return {
    ...state,
    profile: accountState.profile,
    profileExists: accountState.profileExists,
    profileLoaded: accountState.profileLoaded,
    metrics,
    completeOnboarding,
    updateUserProfile,
    updatePinHash,
    markTourCompleted,
    toggleTheme,
    toggleBalanceVisibility,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transferBetweenWallets,
    addWallet,
    saveCardWithOptionalWallet,
    updateWalletBalance,
    updateCompositionTarget,
    upsertBudget,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
    clearStoreOnLogout,
  };
}
