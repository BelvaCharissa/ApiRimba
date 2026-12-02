'use client';

import { Sticker } from '@/components/ui/Sticker';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { useT } from '@/components/i18n/LangProvider';
import { Button } from '@/components/ui/primitives';
import { safeNext } from '@/lib/safe-next';
import { getBrowserSupabase } from '@/lib/supabase/client';
import AuthShell, { Field, FormError } from './AuthShell';
import { authMessage } from './authError';
import { notifyAuthChanged } from './useViewer';

/** Masuk dengan email + sandi, atau satu ketukan ke akun demo hanya-baca. */
export default function SignInView() {
  const t = useT();
  const params = useSearchParams();
  const next = safeNext(params.get('next'), '/peta');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'' | 'form' | 'demo' | 'citizen' | 'admin'>('');
  const [err, setErr] = useState(
    params.get('error') === 'link' ? t('That link has expired or was already used. Please try again.', 'Tautan itu sudah kedaluwarsa atau sudah dipakai. Silakan coba lagi.') : '',
  );

  const done = (to: string) => {
    notifyAuthChanged();
    window.location.assign(to);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const sb = getBrowserSupabase();
    if (!sb) return setErr(t('Sign-in is not configured.', 'Login belum dikonfigurasi.'));
    setBusy('form');
    setErr('');
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setBusy('');
    if (error) return setErr(authMessage(error, t));
    done(next);
  };

  const demo = async () => {
    setBusy('demo');
    setErr('');
    const res = await fetch('/api/auth/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'verifier' }) });
    setBusy('');
    if (!res.ok) {
      return setErr(
        res.status === 429
          ? t('Too many attempts. Wait a few minutes and try again.', 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.')
          : t('The demo account is not available right now.', 'Akun demo sedang tidak tersedia.'),
      );
    }
    done(next === '/akun' ? '/petugas' : next);
  };

  const citizenDemo = async () => {
    const sb = getBrowserSupabase();
    if (!sb) return setErr(t('Demo sign-in is not configured.', 'Login demo belum dikonfigurasi.'));
    setBusy('citizen');
    setErr('');
    const nonce = crypto.randomUUID().replaceAll('-', '').slice(0, 16);
    const emailValue = `warga-${nonce}@demo.apirimba.id`;
    const passwordValue = `Warga!${nonce}`;
    const { data, error } = await sb.auth.signUp({
      email: emailValue,
      password: passwordValue,
      options: { data: { display_name: 'Warga Demo', role_request: 'warga' } },
    });
    setBusy('');
    if (error) return setErr(authMessage(error, t));
    if (!data.session) {
      return setErr(t(
        'Citizen demo needs email confirmation. Use Verifier demo, or create a normal citizen account.',
        'Demo Warga perlu konfirmasi email. Pakai Demo Verifier, atau buat akun warga biasa.',
      ));
    }
    notifyAuthChanged();
    window.location.assign(next);
  };

  const adminDemo = async () => {
    setBusy('admin');
    setErr('');
    const res = await fetch('/api/auth/demo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' }) });
    setBusy('');
    if (!res.ok) {
      return setErr(t(
        'Admin demo is not configured yet. Ask the system owner to set DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD.',
        'Demo Admin belum dikonfigurasi. Pemilik sistem perlu mengatur DEMO_ADMIN_EMAIL dan DEMO_ADMIN_PASSWORD.',
      ));
    }
    window.location.assign('/admin');
  };

  return (
    <AuthShell
      eyebrow={t('Sign in', 'Masuk')}
      title={t('Welcome back.', 'Selamat datang kembali.')}
      lead={t(
        'Choose your account to map fires, report incidents, manage aid or verify citizen reports.',
        'Pilih akun untuk membuka peta, melapor, mengelola bantuan, atau memverifikasi laporan warga.',
      )}
    >
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-sun">
        {t('Judges and visitors: try it without registering', 'Juri dan pengunjung: coba tanpa daftar')}
      </p>
      <p className="mb-3 text-sm leading-6 text-ink-2">
        {t('Pick a demo role. One tap signs you in.', 'Pilih peran demo. Satu ketukan langsung masuk.')}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { key: 'citizen', icon: 'citizen', onClick: citizenDemo, name: t('Citizen', 'Warga'), what: t('Report and help', 'Lapor dan bantu') },
            { key: 'demo', icon: 'verifier', onClick: demo, name: t('Verifier', 'Verifikator'), what: t('Check reports', 'Periksa laporan') },
            { key: 'admin', icon: 'admin', onClick: adminDemo, name: t('Admin', 'Admin'), what: t('Manage accounts', 'Kelola akun') },
          ] as const
        ).map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={r.onClick}
            disabled={busy !== ''}
            className="group flex flex-col items-center rounded-[18px] border border-line-strong bg-card px-2 pb-3 pt-3 text-center transition hover:-translate-y-0.5 hover:border-sun hover:shadow-card disabled:opacity-50"
          >
            <Sticker name={r.icon} size={76} className="transition-transform group-hover:scale-105" />
            <span className="mt-1.5 text-sm font-bold text-ink">{r.name}</span>
            <span className="mt-0.5 text-[11px] leading-4 text-ink-3">{busy === r.key ? t('Opening...', 'Membuka...') : r.what}</span>
          </button>
        ))}
      </div>

      <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-ink-3">
        <span className="h-px flex-1 bg-line" />
        {t('or sign in with your account', 'atau masuk dengan akun Anda')}
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="space-y-3" noValidate>
        <Field label="Email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label={t('Password', 'Sandi')} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex justify-end">
          <Link href="/lupa-sandi" className="text-sm font-semibold text-sun underline-offset-4 hover:underline">
            {t('Forgot password?', 'Lupa sandi?')}
          </Link>
        </div>
        <FormError>{err}</FormError>
        <Button type="submit" className="w-full" loading={busy === 'form'} disabled={busy !== '' || !email || !password}>
          {t('Sign in', 'Masuk')}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-2">
        {t('No account yet?', 'Belum punya akun?')}{' '}
        <Link href={`/daftar${next !== '/akun' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-sun underline-offset-4 hover:underline">
          {t('Create one', 'Daftar')}
        </Link>
      </p>
    </AuthShell>
  );
}
