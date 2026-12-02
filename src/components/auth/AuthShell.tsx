'use client';

import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { useLang } from '@/components/i18n/LangProvider';
import { Logo } from '@/components/ui/Logo';
import { Sticker } from '@/components/ui/Sticker';
import ThemeToggle from '@/components/ui/ThemeToggle';

/**
 * Kerangka halaman akun (masuk, daftar, sandi). Sengaja berbeda dari beranda:
 * panel merek gelap di kiri (apa yang dilihat tiap peran), form terang di kanan.
 * Semua peran dan semua halaman akun memakai kerangka yang sama.
 */
export default function AuthShell({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead?: string; children: ReactNode }) {
  const { lang, setLang, t } = useLang();
  const roles = [
    { icon: 'citizen' as const, name: t('Citizen', 'Warga'), body: t('Watch hotspots, report fires, pledge aid.', 'Pantau titik panas, lapor api, janjikan bantuan.') },
    { icon: 'verifier' as const, name: t('Verifier', 'Verifikator'), body: t('Check citizen reports and confirm aid deliveries.', 'Periksa laporan warga dan konfirmasi penyaluran bantuan.') },
    { icon: 'admin' as const, name: t('Admin', 'Admin'), body: t('Manage accounts, roles and access.', 'Kelola akun, peran, dan akses.') },
  ];
  return (
    <div className="grid min-h-dvh bg-paper text-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="keep-dark relative hidden overflow-hidden bg-[#0b1d15] p-10 text-ink lg:flex lg:flex-col">
        <div aria-hidden="true" className="auth-orb auth-orb-a pointer-events-none absolute -left-24 top-24 size-[360px] rounded-full bg-[#9be15d]/15 blur-3xl" />
        <div aria-hidden="true" className="auth-orb auth-orb-b pointer-events-none absolute -bottom-20 -right-16 size-[400px] rounded-full bg-[#ffd24a]/10 blur-3xl" />
        <Link href="/" aria-label={t('ApiRimba, home', 'ApiRimba, beranda')} className="relative w-fit rounded-full">
          <Logo height={56} priority />
        </Link>
        <div className="auth-copy relative my-auto py-10">
          <p className="text-sm font-bold text-leaf">{eyebrow}</p>
          <h1 className="mt-3 max-w-[440px] text-4xl font-bold leading-[1.08] tracking-tight">{title}</h1>
          {lead && <p className="mt-4 max-w-[420px] text-base leading-7 text-ink-2">{lead}</p>}
          <ul className="mt-8 space-y-3">
            {roles.map((r) => (
              <li key={r.name} className="flex items-center gap-4 rounded-[18px] border border-white/10 bg-white/5 p-3.5">
                <Sticker name={r.icon} size={60} />
                <span>
                  <span className="block text-sm font-bold">{r.name}</span>
                  <span className="block text-sm leading-6 text-ink-2">{r.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-ink-3">{t('Live NASA satellite data. Sample data is labelled.', 'Data satelit NASA langsung. Data contoh diberi label.')}</p>
      </aside>

      <main className="flex min-h-dvh flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-sunken hover:text-ink">
            <span aria-hidden="true">&larr;</span> {t('Back to home', 'Kembali ke beranda')}
          </Link>
          <div className="flex items-center gap-2">
            <div role="radiogroup" aria-label={t('Language', 'Bahasa')} className="glass flex rounded-full p-1 text-xs font-bold">
              {(['en', 'id'] as const).map((l) => (
                <button
                  key={l}
                  role="radio"
                  aria-checked={lang === l}
                  onClick={() => lang !== l && setLang(l)}
                  className={`rounded-full px-2.5 py-1.5 uppercase transition-colors ${lang === l ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <ThemeToggle />
          </div>
        </div>
        <div className="grid flex-1 place-items-center px-4 pb-16 pt-4 sm:px-8">
          <div className="auth-card w-full max-w-[460px]">
            <div className="lg:hidden">
              <p className="text-sm font-semibold text-forest-800">{eyebrow}</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">{title}</h1>
            </div>
            <div className="mt-5 rounded-[24px] border border-line bg-card p-5 shadow-card sm:p-7 lg:mt-0">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function Field({ label, hint, ...input }: { label: string; hint?: string } & ComponentProps<'input'>) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <input
        {...input}
        className="mt-1.5 h-11 w-full rounded-[12px] border border-line-strong bg-sunken px-3 text-ink placeholder:text-ink-3 focus:border-sun focus:outline-none"
      />
      {hint && <span className="mt-1 block text-xs text-ink-3">{hint}</span>}
    </label>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-[12px] bg-danger/15 px-3 py-2 text-sm text-danger-ink">
      {children}
    </p>
  );
}

export function FormNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-[12px] bg-ok/15 px-3 py-2 text-sm text-ok-ink">
      {children}
    </p>
  );
}
