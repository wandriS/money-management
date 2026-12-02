import { Transaction } from "../types/finance";

export function formatRupiah(amount: number, showSign = false): string {
  const absVal = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(absVal);
  if (showSign) {
    if (amount > 0) return `+Rp ${formatted}`;
    if (amount < 0) return `-Rp ${formatted}`;
  }
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount > 0 ? "+" : amount < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    const jt = (abs / 1_000_000)
      .toFixed(2)
      .replace(".", ",")
      .replace(/,?0+$/, "");
    return `${sign}Rp ${jt} jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    return `${sign}Rp ${rb} rb`;
  }
  return `${sign}Rp ${abs}`;
}

export function toIsoDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCurrentPeriodLabel(
  referenceDate: Date = new Date(),
  shortMonth = false,
): string {
  const year = referenceDate.getFullYear();
  const monthIndex = referenceDate.getMonth();
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const fullMonths = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const shortMonths = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const monthName = shortMonth
    ? shortMonths[monthIndex]
    : fullMonths[monthIndex];
  return `1 – ${lastDay} ${monthName} ${year}`;
}

export function formatDisplayDate(
  dateStr: string,
  referenceDate: Date = new Date(),
): string {
  const todayStr = toIsoDateString(referenceDate);
  const yesterday = new Date(referenceDate);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = toIsoDateString(yesterday);

  if (dateStr === todayStr) return "Hari ini";
  if (dateStr === yesterdayStr) return "Kemarin";

  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  return `${parsed.getDate()} ${months[parsed.getMonth()]}`;
}

export function formatFullDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  const days = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  return `${days[parsed.getDay()]}, ${parsed.getDate()} ${months[parsed.getMonth()]} ${parsed.getFullYear()}`;
}

export function sanitizeCsvTextCell(value: string): string {
  const trimmed = value.trimStart();
  const dangerousPrefix = /^[=+\-@\t\r]/;
  const safe = dangerousPrefix.test(trimmed) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportTransactionsToCsv(
  transactions: Transaction[],
  walletMap: Record<string, string>,
): string {
  const headers = [
    "Tanggal",
    "Judul",
    "Tipe",
    "Kategori",
    "Kebutuhan",
    "Dompet",
    "Dompet Tujuan",
    "Nominal (Rp)",
    "Catatan",
  ];
  const rows = transactions.map((tx) => {
    const signedAmount = tx.type === "expense" ? -tx.amount : tx.amount;
    return [
      sanitizeCsvTextCell(tx.date),
      sanitizeCsvTextCell(tx.title),
      sanitizeCsvTextCell(
        tx.type === "income"
          ? "Pemasukan"
          : tx.type === "expense"
            ? "Pengeluaran"
            : "Transfer",
      ),
      sanitizeCsvTextCell(tx.category),
      sanitizeCsvTextCell(
        tx.needTier
          ? tx.needTier.charAt(0).toUpperCase() + tx.needTier.slice(1)
          : "-",
      ),
      sanitizeCsvTextCell(walletMap[tx.walletId] || tx.walletId),
      sanitizeCsvTextCell(
        tx.toWalletId ? walletMap[tx.toWalletId] || tx.toWalletId : "-",
      ),
      String(signedAmount),
      sanitizeCsvTextCell(tx.note || ""),
    ];
  });

  const csvBody = [
    headers.map((h) => sanitizeCsvTextCell(h)).join(";"),
    ...rows.map((r) => r.join(";")),
  ].join("\r\n");

  return `\uFEFF${csvBody}`;
}
