import { AppNotification, Budget, CompositionTarget, Transaction, Wallet } from '../types/finance';

export const INITIAL_WALLETS: Wallet[] = [
  {
    id: 'bca-utama',
    name: 'BCA Utama',
    type: 'bank',
    balance: 0,
    icon: 'account_balance',
    accountLabel: 'Rekening Gaji & Tabungan',
  },
  {
    id: 'gopay-ovo',
    name: 'GoPay & OVO',
    type: 'ewallet',
    balance: 0,
    icon: 'smartphone',
    accountLabel: 'Dompet Digital Harian',
  },
  {
    id: 'tunai',
    name: 'Tunai',
    type: 'cash',
    balance: 0,
    icon: 'payments',
    accountLabel: 'Kas Dompet Fisik',
  },
];

function relativeDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Belanja Sayur & Lauk',
    amount: 85000,
    type: 'expense',
    category: 'Makan & Dapur',
    needTier: 'primer',
    walletId: 'tunai',
    date: relativeDate(0),
    icon: 'restaurant',
    note: 'Belanja bahan masakan harian',
  },
  {
    id: 'tx-2',
    title: 'Paket Internet Rumah',
    amount: 349000,
    type: 'expense',
    category: 'Internet & Komunikasi',
    needTier: 'sekunder',
    walletId: 'bca-utama',
    date: relativeDate(1),
    icon: 'wifi',
    note: 'Tagihan bulanan fiber 50 Mbps',
  },
  {
    id: 'tx-3',
    title: 'Kopi & Makan Malam',
    amount: 128000,
    type: 'expense',
    category: 'Makan di Luar',
    needTier: 'tersier',
    walletId: 'gopay-ovo',
    date: relativeDate(2),
    icon: 'local_cafe',
    note: 'Kedai kopi bersama rekan kerja',
  },
  {
    id: 'tx-4',
    title: 'Gaji Bulanan',
    amount: 10500000,
    type: 'income',
    category: 'Gaji',
    walletId: 'bca-utama',
    date: relativeDate(5),
    icon: 'payments',
    note: 'Gaji pokok bulanan',
  },
  {
    id: 'tx-5',
    title: 'Pakaian Kerja',
    amount: 330000,
    type: 'expense',
    category: 'Pakaian & Perawatan',
    needTier: 'sekunder',
    walletId: 'gopay-ovo',
    date: relativeDate(7),
    icon: 'checkroom',
  },
  {
    id: 'tx-6',
    title: 'Makan di Luar Akhir Pekan',
    amount: 712000,
    type: 'expense',
    category: 'Makan di Luar',
    needTier: 'tersier',
    walletId: 'gopay-ovo',
    date: relativeDate(8),
    icon: 'dining',
    note: 'Makan malam keluarga',
  },
  {
    id: 'tx-7',
    title: 'Belanja Bulanan Dapur',
    amount: 736800,
    type: 'expense',
    category: 'Makan & Dapur',
    needTier: 'primer',
    walletId: 'bca-utama',
    date: relativeDate(9),
    icon: 'shopping_basket',
  },
  {
    id: 'tx-8',
    title: 'Proyek Desain UI Lepas',
    amount: 2000000,
    type: 'income',
    category: 'Proyek Lepas',
    walletId: 'bca-utama',
    date: relativeDate(11),
    icon: 'work',
    note: 'Termin pelunasan klien studio',
  },
  {
    id: 'tx-9',
    title: 'Transportasi & Bensin',
    amount: 521400,
    type: 'expense',
    category: 'Transportasi',
    needTier: 'sekunder',
    walletId: 'gopay-ovo',
    date: relativeDate(13),
    icon: 'directions_car',
  },
  {
    id: 'tx-10',
    title: 'Listrik & Air PDAM',
    amount: 485000,
    type: 'expense',
    category: 'Tagihan Rumah',
    needTier: 'primer',
    walletId: 'bca-utama',
    date: relativeDate(15),
    icon: 'bolt',
  },
  {
    id: 'tx-11',
    title: 'Kursus Online Pengembangan Diri',
    amount: 920000,
    type: 'expense',
    category: 'Pendidikan & Kursus',
    needTier: 'sekunder',
    walletId: 'bca-utama',
    date: relativeDate(17),
    icon: 'school',
  },
  {
    id: 'tx-12',
    title: 'Cicilan & Tempat Tinggal',
    amount: 2250000,
    type: 'expense',
    category: 'Tempat Tinggal',
    needTier: 'primer',
    walletId: 'bca-utama',
    date: relativeDate(19),
    icon: 'home',
  },
  {
    id: 'tx-13',
    title: 'Hiburan & Streaming',
    amount: 322800,
    type: 'expense',
    category: 'Hiburan',
    needTier: 'tersier',
    walletId: 'gopay-ovo',
    date: relativeDate(22),
    icon: 'movie',
  },
];

export const INITIAL_BUDGETS: Budget[] = [
  {
    id: 'b-makan-luar',
    category: 'Makan di Luar',
    limit: 1000000,
    needTier: 'tersier',
    icon: 'local_cafe',
  },
  {
    id: 'b-makan-dapur',
    category: 'Makan & Dapur',
    limit: 1200000,
    needTier: 'primer',
    icon: 'restaurant',
  },
  {
    id: 'b-tempat-tinggal',
    category: 'Tempat Tinggal',
    limit: 2500000,
    needTier: 'primer',
    icon: 'home',
  },
  {
    id: 'b-internet',
    category: 'Internet & Komunikasi',
    limit: 500000,
    needTier: 'sekunder',
    icon: 'wifi',
  },
  {
    id: 'b-transportasi',
    category: 'Transportasi',
    limit: 750000,
    needTier: 'sekunder',
    icon: 'directions_car',
  },
];

export const INITIAL_COMPOSITION_TARGET: CompositionTarget = {
  primer: 50,
  sekunder: 30,
  tersier: 20,
};

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Anggaran Makan di Luar mencapai 84%',
    message: 'Terpakai Rp 840.000 dari batas Rp 1.000.000 untuk bulan ini.',
    severity: 'warning',
    dateLabel: 'Hari ini',
    read: false,
    targetTab: 'laporan',
  },
  {
    id: 'notif-2',
    title: 'Pengingat Tagihan Awal Bulan',
    message: 'Cicilan tempat tinggal & listrik dijadwalkan pada minggu pertama bulan depan.',
    severity: 'info',
    dateLabel: 'Kemarin',
    read: false,
    targetTab: 'transaksi',
  },
];

export const EXPENSE_CATEGORIES: { name: string; needTier: 'primer' | 'sekunder' | 'tersier'; icon: string }[] = [
  { name: 'Makan & Dapur', needTier: 'primer', icon: 'restaurant' },
  { name: 'Tempat Tinggal', needTier: 'primer', icon: 'home' },
  { name: 'Tagihan Rumah', needTier: 'primer', icon: 'bolt' },
  { name: 'Kesehatan', needTier: 'primer', icon: 'medical_services' },
  { name: 'Internet & Komunikasi', needTier: 'sekunder', icon: 'wifi' },
  { name: 'Transportasi', needTier: 'sekunder', icon: 'directions_car' },
  { name: 'Pendidikan & Kursus', needTier: 'sekunder', icon: 'school' },
  { name: 'Pakaian & Perawatan', needTier: 'sekunder', icon: 'checkroom' },
  { name: 'Makan di Luar', needTier: 'tersier', icon: 'local_cafe' },
  { name: 'Hiburan', needTier: 'tersier', icon: 'movie' },
  { name: 'Belanja Gaya Hidup', needTier: 'tersier', icon: 'shopping_bag' },
];

export const INCOME_CATEGORIES: { name: string; icon: string }[] = [
  { name: 'Gaji', icon: 'payments' },
  { name: 'Proyek Lepas', icon: 'work' },
  { name: 'Bonus & Hadiah', icon: 'redeem' },
  { name: 'Hasil Investasi', icon: 'trending_up' },
  { name: 'Lainnya', icon: 'account_balance_wallet' },
];
