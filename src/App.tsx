/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import { auth, googleAuthProvider } from "./lib/firebase";
import { useEffect, useRef, useState } from "react";

import { BerandaView } from "./components/BerandaView";
import { BottomNav } from "./components/BottomNav";
import { DompetView } from "./components/DompetView";
import { Header } from "./components/Header";
import { LaporanView } from "./components/LaporanView";
import { MenuView } from "./components/MenuView";

import {
  AddWalletModal,
  BudgetModal,
  CatatModal,
  NotificationsModal,
  TargetModal,
  TransactionDetailModal,
  TransferModal,
} from "./components/Modals";

import { TransaksiView } from "./components/TransaksiView";

import { SplashScreen } from "./components/onboarding/SplashScreen";
import { OnboardingScreen } from "./components/onboarding/OnBoardingScreen";
import { LoginScreen } from "./components/onboarding/LoginScreen";
import { RegistrationScreen } from "./components/onboarding/RegistrationScreen";
import { AccountSetupScreen } from "./components/onboarding/AccountSetupScreen";
import { AccountVerificationScreen } from "./components/onboarding/AccountVerificationScreen";
import { AddingCardScreen } from "./components/onboarding/AddingCardScreen";
import { WelcomeScreen } from "./components/onboarding/WelcomeScreen";

import { useFinanceStore } from "./hooks/useFinanceStore";
import { Budget, NavTab, Transaction, UserProfile } from "./types/finance";

type EntryScreen =
  | "splash"
  | "onboarding"
  | "login"
  | "register"
  | "account-setup"
  | "verification"
  | "welcome"
  | "add-card"
  | "app";

const ONBOARDING_KEY = "catatan_keuangan_onboarding_done_v1";

export default function App() {
  const store = useFinanceStore();

  // ==========================================
  // AUTHENTICATION & ENTRY SCREEN
  // ==========================================

  const [authLoading, setAuthLoading] = useState(true);

  const [entryScreen, setEntryScreen] = useState<EntryScreen>("splash");

  const [authMethod, setAuthMethod] = useState<"google" | "email" | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile>({
    fullName: "",
    email: "",
    phone: "",
    currency: "IDR",
    occupation: "",
    monthlyIncomeEstimate: 0,
  });

  // ==========================================
  // FIREBASE AUTH LISTENER
  // ==========================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const onboardingDone = localStorage.getItem(ONBOARDING_KEY) === "true";

      if (!user) {
        setEntryScreen(onboardingDone ? "login" : "splash");
      } else {
        const isGoogleUser = user.providerData.some(
          (provider) => provider.providerId === "google.com",
        );

        setUserProfile((current) => ({
          ...current,
          fullName: user.displayName || current.fullName,
          email: user.email || current.email,
          phone: user.phoneNumber || current.phone,
        }));

        if (!isGoogleUser && !user.emailVerified) {
          setEntryScreen("verification");
        } else if (onboardingDone) {
          setEntryScreen("app");
        } else {
          setEntryScreen("account-setup");
        }
      }

      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ==========================================
  // FINISH ONBOARDING
  // ==========================================

  const finishOnboarding = () => {
    const user = auth.currentUser;

    if (!user) {
      setEntryScreen("login");
      return;
    }

    const isGoogleUser = user.providerData.some(
      (provider) => provider.providerId === "google.com",
    );

    if (!isGoogleUser && !user.emailVerified) {
      setEntryScreen("verification");
      return;
    }

    localStorage.setItem(ONBOARDING_KEY, "true");
    setEntryScreen("app");
  };

  // ==========================================
  // GOOGLE SIGN IN
  // ==========================================

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);

      setAuthMethod("google");

      setUserProfile((current) => ({
        ...current,
        fullName: result.user.displayName || "",
        email: result.user.email || "",
        phone: result.user.phoneNumber || "",
      }));

      setEntryScreen("account-setup");
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? String(error.code)
          : "";

      if (code === "auth/popup-closed-by-user") {
        throw new Error("Jendela login ditutup sebelum selesai.");
      }

      if (code === "auth/unauthorized-domain") {
        throw new Error("Domain aplikasi belum diizinkan di Firebase.");
      }

      throw new Error("Login Google gagal. Silakan coba lagi.");
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      // Keluar dari Firebase Authentication
      await signOut(auth);

      // Reset profil pengguna di aplikasi
      setUserProfile({
        fullName: "",
        email: "",
        phone: "",
        currency: "IDR",
        occupation: "",
        monthlyIncomeEstimate: 0,
      });

      // Reset navigasi dan modal
      setActiveTab("beranda");
      setCatatOpen(false);
      setEditingTx(null);
      setTransferOpen(false);
      setTargetOpen(false);
      setAddWalletOpen(false);
      setBudgetModalOpen(false);
      setEditingBudget(null);
      setNotificationsOpen(false);
      setSelectedTx(null);

      // Auth listener otomatis mengarahkan pengguna ke Login
    } catch (error) {
      console.error("Logout gagal:", error);
      throw error;
    }
  };

  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  const seenNotificationIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!("Notification" in window)) return;

    const notifications = store.notifications;

    if (seenNotificationIds.current === null) {
      seenNotificationIds.current = new Set(
        notifications.map((notification) => notification.id),
      );

      return;
    }

    const seen = seenNotificationIds.current;

    const newNotifications = notifications.filter(
      (notification) => !seen.has(notification.id),
    );

    notifications.forEach((notification) => {
      seen.add(notification.id);
    });

    if (Notification.permission !== "granted") return;

    newNotifications.forEach((notification) => {
      new Notification(notification.title, {
        body: notification.message,
        tag: notification.id,
      });
    });
  }, [store.notifications]);

  // ==========================================
  // MAIN APP STATE
  // ==========================================

  const [activeTab, setActiveTab] = useState<NavTab>("beranda");

  const [catatOpen, setCatatOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const [transferOpen, setTransferOpen] = useState(false);
  const [targetOpen, setTargetOpen] = useState(false);
  const [addWalletOpen, setAddWalletOpen] = useState(false);

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // ==========================================
  // TRANSACTION HANDLERS
  // ==========================================

  const handleOpenCatat = (txToEdit?: Transaction) => {
    setEditingTx(txToEdit ?? null);
    setCatatOpen(true);
  };

  const handleSaveTx = async (
    txData: Omit<Transaction, "id">,
    existingId?: string,
  ) => {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }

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

  // ==========================================
  // AUTH LOADING
  // ==========================================

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface">
        <p className="text-light-on-surface dark:text-dark-on-surface">
          Memuat aplikasi...
        </p>
      </div>
    );
  }

  // ==========================================
  // ONBOARDING & AUTH SCREENS
  // ==========================================

  if (entryScreen !== "app") {
    switch (entryScreen) {
      // ----------------------------------------
      // SPLASH
      // ----------------------------------------

      case "splash":
        return (
          <SplashScreen
            onNext={() => setEntryScreen("onboarding")}
            onGoLogin={() => setEntryScreen("login")}
          />
        );

      // ----------------------------------------
      // ONBOARDING
      // ----------------------------------------

      case "onboarding":
        return (
          <OnboardingScreen
            onFinish={() => {
              localStorage.setItem(ONBOARDING_KEY, "true");
              setEntryScreen("register");
            }}
          />
        );

      // ----------------------------------------
      // LOGIN
      // ----------------------------------------

      case "login":
        return (
          <LoginScreen
            userProfile={userProfile}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onSuccess={finishOnboarding}
            onUnverified={(profile) => {
              setUserProfile((current) => ({
                ...current,
                ...profile,
              }));

              setEntryScreen("verification");
            }}
            onGoRegister={() => setEntryScreen("register")}
            onGoOnboarding={() => setEntryScreen("onboarding")}
            onGoogleSignIn={handleGoogleSignIn}
          />
        );
      // ----------------------------------------
      // REGISTRATION
      // ----------------------------------------

      case "register":
        return (
          <RegistrationScreen
            userProfile={userProfile}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onBack={() => setEntryScreen("onboarding")}
            onGoogleSignIn={handleGoogleSignIn}
            onSubmit={async (data) => {
              try {
                const credential = await createUserWithEmailAndPassword(
                  auth,
                  data.email,
                  data.password,
                );

                setAuthMethod("email");

                await updateProfile(credential.user, {
                  displayName: data.fullName,
                });

                await sendEmailVerification(credential.user);

                setUserProfile((current) => ({
                  ...current,
                  fullName: data.fullName,
                  email: data.email,
                  phone: data.phone,
                }));

                setEntryScreen("account-setup");
              } catch (error) {
                const code =
                  error && typeof error === "object" && "code" in error
                    ? String(error.code)
                    : "";

                if (code === "auth/email-already-in-use") {
                  throw new Error("Email sudah terdaftar.");
                }

                if (code === "auth/invalid-email") {
                  throw new Error("Format email tidak valid.");
                }

                if (code === "auth/weak-password") {
                  throw new Error("Kata sandi terlalu lemah.");
                }

                if (code === "auth/network-request-failed") {
                  throw new Error("Koneksi internet bermasalah.");
                }

                throw new Error("Registrasi gagal. Silakan coba lagi.");
              }
            }}
            onGoLogin={() => setEntryScreen("login")}
          />
        );

      // ----------------------------------------
      // ACCOUNT SETUP
      // ----------------------------------------

      case "account-setup":
        return (
          <AccountSetupScreen
            userProfile={userProfile}
            compositionTarget={store.compositionTarget}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onBack={() => setEntryScreen("register")}
            onSubmit={(data) => {
              setUserProfile((current) => ({
                ...current,
                currency: data.currency,
                occupation: data.occupation,
                monthlyIncomeEstimate: data.monthlyIncomeEstimate,
              }));

              store.updateCompositionTarget(data.target);

              const currentUser = auth.currentUser;

              const isGoogleUser = currentUser?.providerData.some(
                (provider) => provider.providerId === "google.com",
              );

              if (isGoogleUser || currentUser?.emailVerified) {
                setEntryScreen("welcome");
              } else {
                setEntryScreen("verification");
              }
            }}
          />
        );

      // ----------------------------------------
      // EMAIL VERIFICATION
      // ----------------------------------------

      case "verification":
        return (
          <AccountVerificationScreen
            userProfile={userProfile}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onBack={() => setEntryScreen("account-setup")}
            onVerified={() => setEntryScreen("welcome")}
          />
        );

      // ----------------------------------------
      // WELCOME
      // ----------------------------------------

      case "welcome":
        return (
          <WelcomeScreen
            userProfile={userProfile}
            compositionTarget={store.compositionTarget}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onAddCard={() => setEntryScreen("add-card")}
            onEnterApp={finishOnboarding}
          />
        );

      // ----------------------------------------
      // ADD CARD
      // ----------------------------------------

      case "add-card":
        return (
          <AddingCardScreen
            userProfile={userProfile}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onBack={() => setEntryScreen("welcome")}
            onSaveCard={(card) => {
              if (card.createWallet) {
                store.addWallet({
                  name: card.bankName,
                  type: "bank",
                  balance: card.initialBalance,
                  accountLabel: `•••• ${card.last4}`,
                });
              }

              setEntryScreen("welcome");
            }}
            onSkipToApp={finishOnboarding}
          />
        );

      default:
        return null;
    }
  }

  // ==========================================
  // MAIN APPLICATION
  // ==========================================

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
            <span
              className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            >
              calendar_month
            </span>

            <span className="font-medium">
              Periode Aktif: 1 – 30 November 2026
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={store.toggleTheme}
              aria-label={
                store.darkMode ? "Ubah ke tema terang" : "Ubah ke tema gelap"
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low text-[13px] font-label font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                {store.darkMode ? "light_mode" : "dark_mode"}
              </span>

              {store.darkMode ? "Mode Terang" : "Mode Gelap"}
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label={`Notifikasi (${store.metrics.unreadNotificationsCount} belum dibaca)`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low text-[13px] font-label font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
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

        {/* BERANDA */}

        {activeTab === "beranda" && (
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

        {/* TRANSAKSI */}

        {activeTab === "transaksi" && (
          <TransaksiView
            transactions={store.transactions}
            wallets={store.wallets}
            hideBalance={store.hideBalance}
            onSelectTransaction={setSelectedTx}
            onOpenCatat={() => handleOpenCatat()}
          />
        )}

        {/* DOMPET */}

        {activeTab === "dompet" && (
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

        {/* LAPORAN */}

        {activeTab === "laporan" && (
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

        {/* MENU */}

        {activeTab === "menu" && (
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
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* BOTTOM NAVIGATION */}

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* MODALS & SHEETS */}

      <CatatModal
        isOpen={catatOpen}
        wallets={store.wallets}
        editingTx={editingTx}
        onClose={() => setCatatOpen(false)}
        onSave={handleSaveTx}
        onAddWallet={store.addWallet}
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
