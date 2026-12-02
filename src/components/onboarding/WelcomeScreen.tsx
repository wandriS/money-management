import React from 'react';
import { CompositionTarget, UserProfile } from '../../types/finance';
import { AuthShell } from './AuthShell';
import { MimoMascot } from "../MimoMascot";

interface WelcomeScreenProps {
  userProfile: UserProfile;
  compositionTarget: CompositionTarget;
  darkMode: boolean;
  onToggleTheme: () => void;
  onAddCard: () => void;
  onEnterApp: () => void;
}

<div className="flex justify-center py-6">
  <MimoMascot
    message="Halo! Aku Mimo! Yuk, atur uangmu! 💙"
    size={260}
  />
</div>

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  userProfile,
  compositionTarget,
  darkMode,
  onToggleTheme,
  onAddCard,
  onEnterApp,
}) => {
  const firstName = userProfile.fullName.split(' ')[0] || 'Sahabat';

  return (
    <AuthShell
      stepLabel="Pendaftaran Selesai"
      title={`Selamat Datang, ${firstName}!`}
      subtitle="Akun Catatan Keuangan Anda telah siap digunakan. Tambahkan kartu bank pertama atau langsung mulai mencatat."
      darkMode={darkMode}
      onToggleTheme={onToggleTheme}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-light-surface-variant/60 dark:bg-dark-surface-variant/60">
          <span className="w-12 h-12 rounded-2xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined material-symbols-filled text-[26px]" aria-hidden="true">
              check_circle
            </span>
          </span>
          <div className="flex flex-col">
            <span className="font-headline text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Semua Pengaturan Aktif
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {userProfile.email} · {userProfile.currency}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {[
            {
              icon: 'verified_user',
              title: 'Akun Terverifikasi',
              desc: `Email & ponsel (${userProfile.phone}) telah dikonfirmasi`,
            },
            {
              icon: 'pie_chart',
              title: `Target Komposisi ${compositionTarget.primer}/${compositionTarget.sekunder}/${compositionTarget.tersier}`,
              desc: `${userProfile.occupation} · Siap memantau arus kas`,
            },
          ].map((item) => (
            <div key={item.title} className="p-3.5 flex items-start gap-3">
              <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true">
                {item.icon}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.desc}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={onAddCard}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container dark:hover:opacity-90 transition-colors inline-flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_card
            </span>
            Tambah Kartu Bank Pertama
          </button>

          <button
            type="button"
            onClick={onEnterApp}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant font-label text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
          >
            Langsung Masuk ke Beranda
          </button>
        </div>
      </div>
    </AuthShell>
  );
};
