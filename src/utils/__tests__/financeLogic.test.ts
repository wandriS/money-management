import assert from "node:assert/strict";
import test from "node:test";
import { Budget, Transaction, Wallet } from "../../types/finance";
import {
  buildAdjustmentTransactionParams,
  computeMonthlyMetrics,
  computeWalletDeltaForTransaction,
  generateEntityId,
  getLinkedFeeTransactionId,
  getLinkedTransactionIdsToDelete,
  SYSTEM_CATEGORIES,
  validateSufficientBalance,
} from "../financeLogic";
import {
  exportTransactionsToCsv,
  formatDisplayDate,
  getCurrentPeriodLabel,
} from "../formatters";
import {
  hashPin,
  isPinEnabled,
  PIN_DISABLED_VALUE,
  verifyPinHash,
} from "../pinHash";

test("computeWalletDeltaForTransaction handles income, expense, and transfer symmetrically", () => {
  const incomeDelta = computeWalletDeltaForTransaction(
    { type: "income", amount: 500_000, walletId: "w-bca" },
    "w-bca",
  );
  assert.equal(incomeDelta, 500_000);

  const expenseDelta = computeWalletDeltaForTransaction(
    { type: "expense", amount: 75_000, walletId: "w-bca" },
    "w-bca",
  );
  assert.equal(expenseDelta, -75_000);

  const transferSourceDelta = computeWalletDeltaForTransaction(
    {
      type: "transfer",
      amount: 300_000,
      walletId: "w-bca",
      toWalletId: "w-gopay",
    },
    "w-bca",
  );
  const transferDestDelta = computeWalletDeltaForTransaction(
    {
      type: "transfer",
      amount: 300_000,
      walletId: "w-bca",
      toWalletId: "w-gopay",
    },
    "w-gopay",
  );
  const transferUnrelatedDelta = computeWalletDeltaForTransaction(
    {
      type: "transfer",
      amount: 300_000,
      walletId: "w-bca",
      toWalletId: "w-gopay",
    },
    "w-cash",
  );

  assert.equal(transferSourceDelta, -300_000);
  assert.equal(transferDestDelta, 300_000);
  assert.equal(transferUnrelatedDelta, 0);
});

test("validateSufficientBalance prevents negative wallet balance", () => {
  const ok = validateSufficientBalance("BCA", 100_000, 100_000);
  assert.equal(ok.ok, true);

  const insufficient = validateSufficientBalance("BCA", 100_000, 150_000);
  assert.equal(insufficient.ok, false);
  if (!insufficient.ok) {
    assert.match(insufficient.message, /tidak mencukupi/i);
  }
});

test("getLinkedTransactionIdsToDelete returns transfer id and linked admin fee id", () => {
  const transferId = "tx-123";
  const feeId = getLinkedFeeTransactionId(transferId);
  const transactions: Transaction[] = [
    {
      id: transferId,
      title: "Transfer ke GoPay",
      amount: 200_000,
      type: "transfer",
      category: SYSTEM_CATEGORIES.TRANSFER,
      walletId: "w-bca",
      toWalletId: "w-gopay",
      date: "2026-12-02",
      icon: "swap_horiz",
    },
    {
      id: feeId,
      title: "Biaya Admin Transfer (BCA)",
      amount: 2_500,
      type: "expense",
      category: SYSTEM_CATEGORIES.TRANSFER_FEE,
      walletId: "w-bca",
      date: "2026-12-02",
      icon: "receipt_long",
    },
  ];

  assert.deepEqual(getLinkedTransactionIdsToDelete(transferId, transactions), [
    transferId,
    feeId,
  ]);
  assert.deepEqual(getLinkedTransactionIdsToDelete("tx-other", transactions), [
    "tx-other",
  ]);
});

test("buildAdjustmentTransactionParams creates audit entry only when balance changes", () => {
  assert.equal(
    buildAdjustmentTransactionParams({
      walletId: "w-bca",
      walletName: "BCA",
      previousBalance: 100_000,
      newBalance: 100_000,
      date: "2026-12-02",
    }),
    null,
  );

  const positive = buildAdjustmentTransactionParams({
    walletId: "w-bca",
    walletName: "BCA",
    previousBalance: 100_000,
    newBalance: 150_000,
    date: "2026-12-02",
  });
  assert.equal(positive?.type, "income");
  assert.equal(positive?.amount, 50_000);
  assert.equal(positive?.category, SYSTEM_CATEGORIES.BALANCE_ADJUSTMENT);

  const negative = buildAdjustmentTransactionParams({
    walletId: "w-bca",
    walletName: "BCA",
    previousBalance: 150_000,
    newBalance: 90_000,
    date: "2026-12-02",
  });
  assert.equal(negative?.type, "expense");
  assert.equal(negative?.amount, 60_000);
  assert.equal(negative?.category, SYSTEM_CATEGORIES.BALANCE_ADJUSTMENT);
});

test("computeMonthlyMetrics excludes balance adjustment, normalizes budgets, and isolates transfer fees", () => {
  const refDate = new Date("2026-12-15T10:00:00");
  const wallets: Wallet[] = [
    { id: "w1", name: "BCA", type: "bank", balance: 1_000_000, icon: "account_balance" },
  ];
  const budgets: Budget[] = [
    { id: "b1", category: "Makan & Harian", limit: 500_000, needTier: "primer", icon: "restaurant" },
  ];
  const transactions: Transaction[] = [
    {
      id: "t1",
      title: "Gaji",
      amount: 5_000_000,
      type: "income",
      category: "Gaji",
      walletId: "w1",
      date: "2026-12-01",
      icon: "payments",
    },
    {
      id: "t2",
      title: "Makan Siang",
      amount: 450_000,
      type: "expense",
      category: "  makan & harian ",
      needTier: "primer",
      walletId: "w1",
      date: "2026-12-05",
      icon: "restaurant",
    },
    {
      id: "t3",
      title: "Biaya Admin Transfer",
      amount: 6_500,
      type: "expense",
      category: SYSTEM_CATEGORIES.TRANSFER_FEE,
      walletId: "w1",
      date: "2026-12-06",
      icon: "receipt_long",
    },
    {
      id: "t4",
      title: "Penyesuaian Saldo (BCA)",
      amount: 200_000,
      type: "income",
      category: SYSTEM_CATEGORIES.BALANCE_ADJUSTMENT,
      walletId: "w1",
      date: "2026-12-07",
      icon: "tune",
    },
    {
      id: "t5",
      title: "Bulan Lalu",
      amount: 1_000_000,
      type: "expense",
      category: "Makan & Harian",
      needTier: "primer",
      walletId: "w1",
      date: "2026-11-28",
      icon: "restaurant",
    },
  ];

  const metrics = computeMonthlyMetrics(wallets, transactions, budgets, 1, refDate);
  assert.equal(metrics.totalIncome, 5_000_000);
  assert.equal(metrics.totalExpense, 456_500);
  assert.equal(metrics.primerAmount, 450_000);
  assert.equal(metrics.sekunderAmount, 0);
  assert.equal(metrics.budgetStatuses[0].spent, 450_000);
  assert.equal(metrics.budgetStatuses[0].pct, 90);
  assert.equal(metrics.highestWarningBudget?.id, "b1");
});

test("formatDisplayDate and getCurrentPeriodLabel adapt dynamically to reference date", () => {
  const dec1 = new Date("2026-12-01T12:00:00");
  assert.equal(formatDisplayDate("2026-12-01", dec1), "Hari ini");
  assert.equal(formatDisplayDate("2026-11-30", dec1), "Kemarin");
  assert.equal(formatDisplayDate("2026-11-28", dec1), "28 Nov");
  assert.equal(getCurrentPeriodLabel(dec1), "1 – 31 Desember 2026");
  assert.equal(getCurrentPeriodLabel(dec1, true), "1 – 31 Des 2026");
});

test("exportTransactionsToCsv adds UTF-8 BOM, semicolon separator, and prevents CSV formula injection", () => {
  const csv = exportTransactionsToCsv(
    [
      {
        id: "tx-1",
        title: "=cmd|' /C calc'!A0",
        amount: 50_000,
        type: "expense",
        category: "+Makan",
        needTier: "primer",
        walletId: "w1",
        date: "2026-12-02",
        icon: "restaurant",
        note: "@alert",
      },
    ],
    { w1: "BCA" },
  );

  assert.ok(csv.startsWith("\uFEFF"));
  const lines = csv.slice(1).split("\r\n");
  assert.equal(lines.length, 2);
  assert.ok(lines[0].includes(";"));
  assert.ok(lines[1].includes(`"'=cmd|' /C calc'!A0"`));
  assert.ok(lines[1].includes(`"'+Makan"`));
  assert.ok(lines[1].includes(`"'@alert"`));
  assert.ok(lines[1].includes("-50000"));
});

test("generateEntityId generates unique UUID-prefixed IDs", () => {
  const idA = generateEntityId("tx");
  const idB = generateEntityId("tx");
  assert.ok(idA.startsWith("tx-"));
  assert.notEqual(idA, idB);
});

test("optional PIN helpers distinguish disabled PIN from active hashed PIN", async () => {
  assert.equal(isPinEnabled(undefined), false);
  assert.equal(isPinEnabled(""), false);
  assert.equal(isPinEnabled(PIN_DISABLED_VALUE), false);
  assert.ok(PIN_DISABLED_VALUE.length >= 6 && PIN_DISABLED_VALUE.length <= 128);

  const hashed = await hashPin("uid-123", "135790");
  assert.equal(isPinEnabled(hashed), true);
  assert.equal(await verifyPinHash("uid-123", "135790", hashed), true);
  assert.equal(await verifyPinHash("uid-123", "000000", hashed), false);
  assert.equal(await verifyPinHash("uid-123", "135790", PIN_DISABLED_VALUE), false);
});
