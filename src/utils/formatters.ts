import { Transaction } from '../types/finance';

export function formatRupiah(amount: number, showSign = false): string {
  const absVal = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(absVal);
  if (showSign) {
    if (amount > 0) return `+Rp ${formatted}`;
    if (amount < 0) return `-Rp ${formatted}`;
  }
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount > 0 ? '+' : amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const jt = (abs / 1_000_000).toFixed(2).replace('.', ',').replace(/,?0+$/, '');
    return `${sign}Rp ${jt} jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    return `${sign}Rp ${rb} rb`;
  }
  return `${sign}Rp ${abs}`;
}

const REFERENCE_TODAY = '2026-11-30';
const REFERENCE_YESTERDAY = '2026-11-29';

export function formatDisplayDate(dateStr: string): string {
  if (dateStr === REFERENCE_TODAY) return 'Hari ini';
  if (dateStr === REFERENCE_YESTERDAY) return 'Kemarin';

  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${parsed.getDate()} ${months[parsed.getMonth()]}`;
}

export function formatFullDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;

  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return `${days[parsed.getDay()]}, ${parsed.getDate()} ${months[parsed.getMonth()]} ${parsed.getFullYear()}`;
}

export function exportTransactionsToCsv(
  transactions: Transaction[],
  walletMap: Record<string, string>,
): string {
  const headers = ['Tanggal', 'Judul', 'Tipe', 'Kategori', 'Kebutuhan', 'Dompet', 'Dompet Tujuan', 'Nominal (Rp)', 'Catatan'];
  const rows = transactions.map((tx) => [
    tx.date,
    `"${tx.title.replace(/"/g, '""')}"`,
    tx.type === 'income' ? 'Pemasukan' : tx.type === 'expense' ? 'Pengeluaran' : 'Transfer',
    `"${tx.category.replace(/"/g, '""')}"`,
    tx.needTier ? tx.needTier.charAt(0).toUpperCase() + tx.needTier.slice(1) : '-',
    `"${(walletMap[tx.walletId] || tx.walletId).replace(/"/g, '""')}"`,
    tx.toWalletId ? `"${(walletMap[tx.toWalletId] || tx.toWalletId).replace(/"/g, '""')}"` : '-',
    String(tx.type === 'expense' ? -tx.amount : tx.amount),
    `"${(tx.note || '').replace(/"/g, '""')}"`,
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
