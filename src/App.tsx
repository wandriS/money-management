/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from "firebase/auth";
import { useEffect, useMemo, useRef, useState } from "react";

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
import { OfflineIndicator } from "./components/OfflineIndicator";
import { ProductTour } from "./components/ProductTour";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { TransaksiView } from "./components/TransaksiView";

import { AccountSetupScreen } from "./components/onboarding/AccountSetupScreen";
import { AccountVerificationScreen } from "./components/onboarding/AccountVerificationScreen";
import { AddingCardScreen } from "./components/onboarding/AddingCardScreen";
import { LoginScreen } from "./components/onboarding/LoginScreen";
import { OnboardingScreen } from "./components/onboarding/OnBoardingScreen";
import { PinSetupScreen } from "./components/onboarding/PinSetupScreen";
import { PinVerifyScreen } from "./components/onboarding/PinVerifyScreen";
import { RegistrationScreen } from "./components/onboarding/RegistrationScreen";
import { SplashScreen } from "./components/onboarding/SplashScreen";
import { WelcomeScreen } from "./components/onboarding/WelcomeScreen";

import { INITIAL_COMPOSITION_TARGET } from "./data/seedData";
import { clearUserCache, useFinanceStore } from "./hooks/useFinanceStore";
import {
  auth,
  formatFirebaseAuthError,
  googleAuthProvider,
} from "./lib/firebase";
import {
  Budget,
  CompositionTarget,
  NavTab,
  Transaction,
  UserProfile,
} from "./types/finance";
import { getCurrentPeriodLabel } from "./utils/formatters";
import { hashPin, isPinEnabled, PIN_DISABLED_VALUE } from "./utils/pinHash";

type UnauthScreen = "splash" | "onboarding" | "login" | "register";
type SetupStep = "account-setup" | "pin-setup";
type PostOnboardingStep = "welcome" | "add-card";

const PIN_UNLOCK_PREFIX = "catatan_keuangan_pin_unlocked_";

function readSessionPinUnlocked(uid: string | null): boolean {
  if (!uid) return false;
  try {
    return sessionStorage.getItem(`${PIN_UNLOCK_PREFIX}${uid}`) === "true";
  } catch {
    return false;
  }
}

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [emailVerifiedTick, setEmailVerifiedTick] = useState(0);

  const [unauthScreen, setUnauthScreen] = useState<UnauthScreen>("splash");
  const [setupStep, setSetupStep] = useState<SetupStep>("account-setup");
  const [postOnboardingStep, setPostOnboardingStep] =
    useState<PostOnboardingStep | null>(null);

  const [pinUnlocked, setPinUnlocked] = useState(false);

  const [draftContact, setDraftContact] = useState<{
    fullName: string;
    email: string;
    phone: string;
  }>({
    fullName: "",
    email: "",
    phone: "",
  });

  const [pendingSetup, setPendingSetup] = useState<{
    currency: string;
    occupation: string;
    monthlyIncomeEstimate: number;
    target: CompositionTarget;
  }>({
    currency: "IDR",
    occupation: "Karyawan Tetap",
    monthlyIncomeEstimate: 12500000,
    target: INITIAL_COMPOSITION_TARGET,
  });

  const isGoogleUser = Boolean(
    authUser?.providerData.some((p) => p.providerId === "google.com"),
  );
  const currentEmailVerified = Boolean(
    emailVerifiedTick >= 0 &&
      (auth.currentUser?.uid === authUser?.uid
        ? auth.currentUser?.emailVerified
        : authUser?.emailVerified),
  );
  const isUserVerified = Boolean(
    authUser && (isGoogleUser || currentEmailVerified),
  );

  // ==========================================
  // FIREBASE AUTH LISTENER
  // ==========================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (user) {
        setPinUnlocked(readSessionPinUnlocked(user.uid));
        setDraftContact((prev) => ({
          fullName: user.displayName || prev.fullName,
          email: user.email || prev.email,
          phone: user.phoneNumber || prev.phone,
        }));
      } else {
        setPinUnlocked(false);
        setPostOnboardingStep(null);
        setSetupStep("account-setup");
        setDraftContact({ fullName: "", email: "", phone: "" });
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const store = useFinanceStore(
    authUser?.uid ?? null,
    !authLoading,
    isUserVerified,
  );

  const effectiveProfile: UserProfile = useMemo(
    () => ({
      fullName:
        store.profile.fullName ||
        draftContact.fullName ||
        authUser?.displayName ||
        "",
      email:
        store.profile.email || draftContact.email || authUser?.email || "",
      phone:
        store.profile.phone ||
        draftContact.phone ||
        authUser?.phoneNumber ||
        "",
      currency: store.profile.currency || pendingSetup.currency || "IDR",
      occupation: store.profile.occupation || pendingSetup.occupation || "",
      monthlyIncomeEstimate:
        store.profile.monthlyIncomeEstimate ||
        pendingSetup.monthlyIncomeEstimate ||
        0,
      pinHash: store.profile.pinHash,
      onboardingCompleted: store.profile.onboardingCompleted,
      isVerified: store.profile.isVerified,
    }),
    [store.profile, draftContact, authUser, pendingSetup],
  );

  const hasActivePin = isPinEnabled(store.profile.pinHash);

  const unlockPinSession = (uid: string) => {
    try {
      sessionStorage.setItem(`${PIN_UNLOCK_PREFIX}${uid}`, "true");
    } catch {
      // Ignore storage errors
    }
    setPinUnlocked(true);
  };

  const lockPinSession = () => {
    if (authUser?.uid) {
      try {
        sessionStorage.removeItem(`${PIN_UNLOCK_PREFIX}${authUser.uid}`);
      } catch {
        // Ignore storage errors
      }
    }
    setPinUnlocked(false);
  };

  // ==========================================
  // GOOGLE SIGN IN
  // ==========================================
  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      setDraftContact({
        fullName: result.user.displayName || "",
        email: result.user.email || "",
        phone: result.user.phoneNumber || "",
      });
    } catch (error) {
      console.error("Google sign-in error:", error);
      throw new Error(formatFirebaseAuthError(error, "google"));
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================
  const handleLogout = async () => {
    const prevUid = authUser?.uid;
    try {
      if (prevUid) {
        try {
          sessionStorage.removeItem(`${PIN_UNLOCK_PREFIX}${prevUid}`);
        } catch {
          // Ignore storage errors
        }
      }
      store.clearStoreOnLogout(prevUid);
      clearUserCache(prevUid);
      await signOut(auth);

      setPinUnlocked(false);
      setPostOnboardingStep(null);
      setSetupStep("account-setup");
      setDraftContact({ fullName: "", email: "", phone: "" });
      setUnauthScreen("login");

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
      setTourOpen(false);
      autoTourCheckedUidRef.current = null;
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
    seenNotificationIds.current = null;
  }, [authUser?.uid]);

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
  const [tourOpen, setTourOpen] = useState(false);
  const [tourLaunchMode, setTourLaunchMode] = useState<"auto" | "manual">("auto");
  const autoTourCheckedUidRef = useRef<string | null>(null);

  const anyModalOpen = Boolean(
    catatOpen ||
      transferOpen ||
      targetOpen ||
      addWalletOpen ||
      budgetModalOpen ||
      notificationsOpen ||
      selectedTx ||
      tourOpen,
  );

  const prevModalOpenRef = useRef(false);
  const closedByPopstateRef = useRef(false);
  const ignoreNextPopRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const modalStateRef = useRef({
    catatOpen,
    transferOpen,
    targetOpen,
    addWalletOpen,
    budgetModalOpen,
    notificationsOpen,
    selectedTx,
    tourOpen,
  });
  modalStateRef.current = {
    catatOpen,
    transferOpen,
    targetOpen,
    addWalletOpen,
    budgetModalOpen,
    notificationsOpen,
    selectedTx,
    tourOpen,
  };

  const handleFinishTour = () => {
    setTourOpen(false);
    void store.markTourCompleted();
    setActiveTab(tourLaunchMode === "manual" ? "menu" : "beranda");
  };

  const handleFinishTourRef = useRef(handleFinishTour);
  handleFinishTourRef.current = handleFinishTour;

  useEffect(() => {
    const uid = authUser?.uid ?? null;
    const isInMainApp = Boolean(
      uid &&
        isUserVerified &&
        store.profileLoaded &&
        store.profile.onboardingCompleted &&
        store.profile.pinHash &&
        !postOnboardingStep &&
        (!hasActivePin || pinUnlocked),
    );

    if (!isInMainApp || !uid) {
      return;
    }

    if (autoTourCheckedUidRef.current === uid) {
      return;
    }
    autoTourCheckedUidRef.current = uid;

    if (!store.profile.tourCompleted) {
      setTourLaunchMode("auto");
      setActiveTab("beranda");
      setTourOpen(true);
    }
  }, [
    authUser?.uid,
    isUserVerified,
    store.profileLoaded,
    store.profile.onboardingCompleted,
    store.profile.pinHash,
    store.profile.tourCompleted,
    postOnboardingStep,
    hasActivePin,
    pinUnlocked,
  ]);

  useEffect(() => {
    const prev = prevModalOpenRef.current;
    prevModalOpenRef.current = anyModalOpen;

    if (!prev && anyModalOpen) {
      if (!window.history.state?.ckModal) {
        window.history.pushState({ ckModal: true, ckTab: activeTabRef.current }, "");
      }
    } else if (prev && !anyModalOpen) {
      if (closedByPopstateRef.current) {
        closedByPopstateRef.current = false;
      } else if (window.history.state?.ckModal) {
        ignoreNextPopRef.current = true;
        window.history.back();
      }
    }
  }, [anyModalOpen]);

  useEffect(() => {
    const onPopState = () => {
      if (ignoreNextPopRef.current) {
        ignoreNextPopRef.current = false;
        return;
      }

      const modals = modalStateRef.current;
      if (
        modals.tourOpen ||
        modals.selectedTx ||
        modals.catatOpen ||
        modals.transferOpen ||
        modals.targetOpen ||
        modals.addWalletOpen ||
        modals.budgetModalOpen ||
        modals.notificationsOpen
      ) {
        closedByPopstateRef.current = true;
        if (modals.tourOpen) handleFinishTourRef.current();
        else if (modals.selectedTx) setSelectedTx(null);
        else if (modals.catatOpen) setCatatOpen(false);
        else if (modals.transferOpen) setTransferOpen(false);
        else if (modals.targetOpen) setTargetOpen(false);
        else if (modals.addWalletOpen) setAddWalletOpen(false);
        else if (modals.budgetModalOpen) setBudgetModalOpen(false);
        else if (modals.notificationsOpen) setNotificationsOpen(false);
        return;
      }

      if (activeTabRef.current !== "beranda") {
        setActiveTab("beranda");
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleNavigateTab = (nextTab: NavTab) => {
    if (nextTab === activeTab) return;
    if (activeTab === "beranda" && nextTab !== "beranda") {
      window.history.pushState({ ckTab: nextTab }, "");
    } else if (nextTab === "beranda" && window.history.state?.ckTab) {
      window.history.replaceState({ ckTab: "beranda" }, "");
    }
    setActiveTab(nextTab);
  };

  const handleOpenCatat = (txToEdit?: Transaction) => {
    setEditingTx(txToEdit ?? null);
    setCatatOpen(true);
  };

  const handleSaveTx = async (
    txData: Omit<Transaction, "id">,
    existingId?: string,
  ) => {
    if ("Notification" in window && Notification.permission === "default") {
      void Notification.requestPermission().catch(() => {});
    }

    if (existingId) {
      await store.updateTransaction({ ...txData, id: existingId });
    } else {
      await store.addTransaction(txData);
    }
  };

  const handleOpenBudgetModal = (budget?: Budget) => {
    setEditingBudget(budget ?? null);
    setBudgetModalOpen(true);
  };

  // ==========================================
  // AUTH / FIRESTORE LOADING
  // ==========================================
  if (authLoading || (authUser && isUserVerified && !store.profileLoaded)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface">
        <p className="text-light-on-surface dark:text-dark-on-surface font-body text-[14px]">
          Memuat aplikasi &amp; sinkronisasi akun...
        </p>
        <OfflineIndicator />
      </div>
    );
  }

  // ==========================================
  // UNAUTHENTICATED SCREENS
  // ==========================================
  if (!authUser) {
    switch (unauthScreen) {
      case "splash":
        return (
          <>
            <SplashScreen
              onNext={() => setUnauthScreen("onboarding")}
              onGoLogin={() => setUnauthScreen("login")}
            />
            <OfflineIndicator />
          </>
        );

      case "onboarding":
        return (
          <>
            <OnboardingScreen onFinish={() => setUnauthScreen("register")} />
            <OfflineIndicator />
          </>
        );

      case "login":
        return (
          <>
            <LoginScreen
              userProfile={effectiveProfile}
              darkMode={store.darkMode}
              onToggleTheme={store.toggleTheme}
              onSuccess={() => {
                setEmailVerifiedTick((t) => t + 1);
              }}
              onUnverified={(profile) => {
                setDraftContact((prev) => ({
                  fullName: profile.fullName || prev.fullName,
                  email: profile.email || prev.email,
                  phone: profile.phone || prev.phone,
                }));
              }}
              onGoRegister={() => setUnauthScreen("register")}
              onGoOnboarding={() => setUnauthScreen("onboarding")}
              onGoogleSignIn={handleGoogleSignIn}
            />
            <OfflineIndicator />
          </>
        );

      case "register":
        return (
          <>
            <RegistrationScreen
              userProfile={effectiveProfile}
              darkMode={store.darkMode}
              onToggleTheme={store.toggleTheme}
              onBack={() => setUnauthScreen("onboarding")}
              onGoogleSignIn={handleGoogleSignIn}
              onSubmit={async (data) => {
                try {
                  const credential = await createUserWithEmailAndPassword(
                    auth,
                    data.email,
                    data.password,
                  );

                  await updateProfile(credential.user, {
                    displayName: data.fullName,
                  });

                  await sendEmailVerification(credential.user);

                  setDraftContact({
                    fullName: data.fullName,
                    email: data.email,
                    phone: data.phone,
                  });
                  setSetupStep("account-setup");
                } catch (error) {
                  console.error("Registration error:", error);
                  throw new Error(formatFirebaseAuthError(error, "register"));
                }
              }}
              onGoLogin={() => setUnauthScreen("login")}
            />
            <OfflineIndicator />
          </>
        );
    }
  }

  // ==========================================
  // EMAIL VERIFICATION GATE
  // ==========================================
  if (!isUserVerified) {
    return (
      <>
        <AccountVerificationScreen
          userProfile={effectiveProfile}
          darkMode={store.darkMode}
          onToggleTheme={store.toggleTheme}
          onBack={() => void handleLogout()}
          onVerified={() => {
            setAuthUser(auth.currentUser);
            setEmailVerifiedTick((t) => t + 1);
            setSetupStep("account-setup");
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  // ==========================================
  // PER-ACCOUNT ONBOARDING & PIN SETUP
  // ==========================================
  const hasCompletedAccountOnboarding = Boolean(
    store.profile.onboardingCompleted && store.profile.pinHash,
  );

  if (!hasCompletedAccountOnboarding) {
    if (setupStep === "account-setup") {
      return (
        <>
          <AccountSetupScreen
            userProfile={effectiveProfile}
            compositionTarget={pendingSetup.target}
            darkMode={store.darkMode}
            onToggleTheme={store.toggleTheme}
            onBack={() => void handleLogout()}
            onSubmit={(data) => {
              setPendingSetup({
                currency: data.currency,
                occupation: data.occupation,
                monthlyIncomeEstimate: data.monthlyIncomeEstimate,
                target: data.target,
              });
              setSetupStep("pin-setup");
            }}
          />
          <OfflineIndicator />
        </>
      );
    }

    return (
      <>
        <PinSetupScreen
          darkMode={store.darkMode}
          onToggleTheme={store.toggleTheme}
          onBack={() => setSetupStep("account-setup")}
          onComplete={async (pin) => {
            const hashed = await hashPin(authUser.uid, pin);
            await store.completeOnboarding({
              fullName:
                effectiveProfile.fullName ||
                authUser.displayName ||
                authUser.email?.split("@")[0] ||
                "Pengguna",
              email: effectiveProfile.email || authUser.email || "",
              phone: effectiveProfile.phone || authUser.phoneNumber || "",
              currency: pendingSetup.currency,
              occupation: pendingSetup.occupation,
              monthlyIncomeEstimate: pendingSetup.monthlyIncomeEstimate,
              target: pendingSetup.target,
              pinHash: hashed,
            });
            unlockPinSession(authUser.uid);
            setPostOnboardingStep("welcome");
          }}
          onSkipPin={async () => {
            await store.completeOnboarding({
              fullName:
                effectiveProfile.fullName ||
                authUser.displayName ||
                authUser.email?.split("@")[0] ||
                "Pengguna",
              email: effectiveProfile.email || authUser.email || "",
              phone: effectiveProfile.phone || authUser.phoneNumber || "",
              currency: pendingSetup.currency,
              occupation: pendingSetup.occupation,
              monthlyIncomeEstimate: pendingSetup.monthlyIncomeEstimate,
              target: pendingSetup.target,
              pinHash: PIN_DISABLED_VALUE,
            });
            lockPinSession();
            setPostOnboardingStep("welcome");
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  // ==========================================
  // POST-ONBOARDING WELCOME / ADD FIRST CARD
  // ==========================================
  if (postOnboardingStep === "welcome") {
    return (
      <>
        <WelcomeScreen
          userProfile={effectiveProfile}
          compositionTarget={store.compositionTarget}
          darkMode={store.darkMode}
          onToggleTheme={store.toggleTheme}
          onAddCard={() => setPostOnboardingStep("add-card")}
          onEnterApp={() => setPostOnboardingStep(null)}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (postOnboardingStep === "add-card") {
    return (
      <>
        <AddingCardScreen
          userProfile={effectiveProfile}
          darkMode={store.darkMode}
          onToggleTheme={store.toggleTheme}
          onBack={() => setPostOnboardingStep("welcome")}
          onSaveCard={async (card) => {
            await store.saveCardWithOptionalWallet(card);
            setPostOnboardingStep("welcome");
          }}
          onSkipToApp={() => setPostOnboardingStep(null)}
        />
        <OfflineIndicator />
      </>
    );
  }

  // ==========================================
  // PIN VERIFICATION GATE (RETURNING SESSION)
  // ==========================================
  if (!pinUnlocked && hasActivePin && store.profile.pinHash) {
    return (
      <>
        <PinVerifyScreen
          uid={authUser.uid}
          pinHash={store.profile.pinHash}
          userName={effectiveProfile.fullName}
          darkMode={store.darkMode}
          onToggleTheme={store.toggleTheme}
          onUnlocked={() => unlockPinSession(authUser.uid)}
          onLogout={handleLogout}
        />
        <OfflineIndicator />
      </>
    );
  }

  // ==========================================
  // MAIN APPLICATION
  // ==========================================
  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col pb-24 lg:pb-12">
      <Header
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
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
              Periode Aktif: {getCurrentPeriodLabel()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton variant="compact" />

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
            onNavigateTab={handleNavigateTab}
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
            uid={authUser.uid}
            userProfile={effectiveProfile}
            darkMode={store.darkMode}
            hideBalance={store.hideBalance}
            compositionTarget={store.compositionTarget}
            transactions={store.transactions}
            wallets={store.wallets}
            onToggleTheme={store.toggleTheme}
            onToggleBalance={store.toggleBalanceVisibility}
            onOpenTargetModal={() => setTargetOpen(true)}
            onResetDemoData={store.resetDemoData}
            onUpdateProfile={store.updateUserProfile}
            onUpdatePinHash={async (newPinHash) => {
              await store.updatePinHash(newPinHash);
              if (isPinEnabled(newPinHash)) {
                unlockPinSession(authUser.uid);
              } else {
                lockPinSession();
              }
            }}
            onLockApp={lockPinSession}
            onStartProductTour={() => {
              setTourLaunchMode("manual");
              setTourOpen(true);
            }}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* BOTTOM NAVIGATION */}
      <BottomNav activeTab={activeTab} onSelectTab={handleNavigateTab} />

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
        onNavigateTab={handleNavigateTab}
      />

      <ProductTour
        isOpen={tourOpen}
        userName={effectiveProfile.fullName}
        currentTab={activeTab}
        onNavigateTab={setActiveTab}
        onFinish={handleFinishTour}
      />

      <OfflineIndicator />
    </div>
  );
}
