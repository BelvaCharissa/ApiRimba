'use client';

import { useState } from 'react';
import { useT } from '@/components/i18n/LangProvider';
import { locale } from '@/lib/i18n';

export type AiLabel = 'fire' | 'smoke' | 'burnt' | 'none' | 'unclear';

export interface PublicReport {
  id: string;
  created_at: string;
  lat: number;
  lon: number;
  category: 'fire' | 'smoke' | 'burnt';
  description: string;
  photo_url: string;
  status: 'matched' | 'pending' | 'verified' | 'rejected';
  satellite_km: number | null;
  exif_km: number | null;
  reporter: string | null;
  ai_label: AiLabel | null;
  ai_confidence: number | null;
  photo_source: 'camera' | 'gallery' | null;
  place: string | null;
  photo_taken_at: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  ai_reason?: string | null;
  sample?: boolean;
  photo_credit?: string | null;
  photo_credit_url?: string | null;
}

export type CheckState = 'pass' | 'fail' | 'warn' | 'none';
export interface ReportCheck {
  key: string;
  state: CheckState;
  label: string;
}

type CheckInput = Pick<PublicReport, 'ai_label' | 'ai_confidence' | 'satellite_km' | 'exif_km' | 'photo_taken_at' | 'created_at' | 'photo_source'>;

/**
 * Indikator keputusan, dari data yang sama dengan yang dipakai server: AI foto, jarak ke titik
 * panas satelit, GPS foto, umur foto, dan sumber foto. Disetujui otomatis ("cocok") bila AI melihat
 * api/asap/bekas terbakar DAN titik panas atau GPS foto paling jauh 5 km DAN foto paling lama 48 jam.
 */
export function useReportChecks() {
  const t = useT();
  return (r: CheckInput): ReportCheck[] => {
    const km = (v: number) => v.toLocaleString(locale(), { maximumFractionDigits: 1 });
    const fireSeen = r.ai_label === 'fire' || r.ai_label === 'smoke' || r.ai_label === 'burnt';
    const conf = r.ai_confidence !== null ? ` (${Math.round(r.ai_confidence * 100)}%)` : '';
    const what = r.ai_label === 'fire' ? t('flames', 'api') : r.ai_label === 'smoke' ? t('smoke', 'asap') : t('burnt land', 'lahan terbakar');
    const ageH = r.photo_taken_at ? (Date.parse(r.created_at) - Date.parse(r.photo_taken_at)) / 3600_000 : null;
    const year = r.photo_taken_at ? new Date(r.photo_taken_at).getFullYear() : null;
    return [
      {
        key: 'ai',
        state: r.ai_label === null ? 'none' : fireSeen ? 'pass' : r.ai_label === 'unclear' ? 'warn' : 'fail',
        label:
          r.ai_label === null
            ? t('Photo: AI check not available', 'Foto: cek AI tidak tersedia')
            : fireSeen
              ? t(`Photo: AI sees ${what}${conf}`, `Foto: AI melihat ${what}${conf}`)
              : r.ai_label === 'unclear'
                ? t(`Photo: AI cannot see a fire source${conf}`, `Foto: AI tidak melihat sumber api${conf}`)
                : t(`Photo: AI sees no fire${conf}`, `Foto: AI tidak melihat api${conf}`),
      },
      {
        key: 'sat',
        state: r.satellite_km === null ? 'fail' : r.satellite_km <= 5 ? 'pass' : r.satellite_km <= 15 ? 'warn' : 'fail',
        label:
          r.satellite_km === null
            ? t('Location: no satellite hotspot within 50 km', 'Lokasi: tidak ada titik panas dalam 50 km')
            : t(`Location: satellite hotspot ${km(r.satellite_km)} km away (needs 5 km or less)`, `Lokasi: titik panas satelit ${km(r.satellite_km)} km (syarat paling jauh 5 km)`),
      },
      {
        key: 'gps',
        state: r.exif_km === null ? 'none' : r.exif_km <= 5 ? 'pass' : 'fail',
        label: r.exif_km === null ? t('Photo GPS: not in the file', 'GPS foto: tidak ada di berkas') : t(`Photo GPS: ${km(r.exif_km)} km from the pin`, `GPS foto: ${km(r.exif_km)} km dari pin`),
      },
      {
        key: 'age',
        state: ageH === null ? 'none' : ageH <= 48 ? 'pass' : 'fail',
        label:
          ageH === null
            ? t('Photo time: unknown', 'Waktu foto: tidak diketahui')
            : ageH <= 48
              ? t('Photo time: taken in the last 48 hours', 'Waktu foto: diambil dalam 48 jam terakhir')
              : t(`Photo time: taken in ${year}, older than 48 hours`, `Waktu foto: diambil tahun ${year}, lebih dari 48 jam`),
      },
      {
        key: 'src',
        state: r.photo_source === 'camera' ? 'pass' : r.photo_source === 'gallery' ? 'warn' : 'none',
        label:
          r.photo_source === 'camera'
            ? t('Source: live camera', 'Sumber: kamera langsung')
            : r.photo_source === 'gallery'
              ? t('Source: gallery, trusted less', 'Sumber: galeri, kurang dipercaya')
              : t('Source: unknown', 'Sumber: tidak diketahui'),
      },
    ];
  };
}

export function CheckIcon({ state }: { state: CheckState }) {
  const cls = { pass: 'bg-ok-ink', fail: 'bg-danger-ink', warn: 'bg-warn-ink', none: 'bg-ink-3' }[state];
  return (
    <span className={`on-color mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-white ${cls}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {state === 'pass' ? <path d="M4 8.5l2.5 2.5L12 5.5" /> : state === 'fail' ? <path d="M5 5l6 6M11 5l-6 6" /> : state === 'warn' ? <path d="M8 4.5v4M8 11.2v.1" /> : <path d="M5 8h6" />}
      </svg>
    </span>
  );
}

export function CheckList({ checks }: { checks: ReportCheck[] }) {
  return (
    <ul className="space-y-1.5">
      {checks.map((c) => (
        <li key={c.key} className="flex gap-2 text-xs leading-5 text-ink-2">
          <CheckIcon state={c.state} />
          <span>{c.label}</span>
        </li>
      ))}
    </ul>
  );
}


export function useCategoryLabel() {
  const t = useT();
  return (c: PublicReport['category']) =>
    c === 'fire' ? t('Open fire', 'Api terlihat') : c === 'smoke' ? t('Smoke only', 'Asap saja') : t('Burnt area', 'Lahan bekas terbakar');
}

export function useAiLabel() {
  const t = useT();
  return (l: AiLabel) =>
    ({
      fire: t('AI sees flames', 'AI melihat api'),
      smoke: t('AI sees smoke', 'AI melihat asap'),
      burnt: t('AI sees burnt land', 'AI melihat lahan terbakar'),
      none: t('AI sees no fire', 'AI tidak melihat api'),
      unclear: t('AI: photo unclear', 'AI: foto kurang jelas'),
    })[l];
}

export function StatusPill({ status }: { status: PublicReport['status'] }) {
  const t = useT();
  const map = {
    verified: { cls: 'grad-sun', text: t('Verified by officer', 'Diverifikasi petugas') },
    matched: { cls: 'bg-[#2fb67c]/20 text-ok-ink', text: t('Matched with satellite', 'Cocok dengan satelit') },
    pending: { cls: 'bg-white/10 text-ink-2', text: t('Waiting for officer', 'Menunggu petugas') },
    rejected: { cls: 'bg-danger-ink/12 text-danger-ink', text: t('Not approved', 'Tidak disetujui') },
  } as const;
  const m = map[status];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${m.cls}`}>{m.text}</span>;
}

const VERDICT = {
  verified: { en: 'Approved: an officer confirmed it', id: 'Disetujui: dikonfirmasi petugas', cls: 'bg-ok-ink/10 text-ok-ink' },
  matched: { en: 'Approved automatically: photo and location agree', id: 'Disetujui otomatis: foto dan lokasi cocok', cls: 'bg-ok-ink/10 text-ok-ink' },
  pending: { en: 'Waiting: the photo shows fire, the location does not match yet', id: 'Menunggu: foto berisi api, lokasi belum cocok', cls: 'bg-warn-ink/10 text-warn-ink' },
  rejected: { en: 'Not approved', id: 'Tidak disetujui', cls: 'bg-danger-ink/10 text-danger-ink' },
} as const;

/** Kartu laporan warga dengan foto, indikator keputusan, dan catatan petugas. */
export default function ReportList({ reports, compact = false }: { reports: PublicReport[]; compact?: boolean }) {
  const t = useT();
  const cat = useCategoryLabel();
  const checksOf = useReportChecks();
  if (reports.length === 0)
    return (
      <p className="rounded-[16px] bg-card p-5 text-sm text-ink-2 shadow-card">
        {t('No citizen reports yet. Be the first to report what you see.', 'Belum ada laporan warga. Jadilah yang pertama melaporkan apa yang Anda lihat.')}
      </p>
    );
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${compact ? 'lg:grid-cols-3' : 'lg:grid-cols-3'}`}>
      {reports.map((r) => {
        const v = VERDICT[r.status];
        return (
          <li key={r.id} className="flex flex-col overflow-hidden rounded-[20px] bg-card shadow-card">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.photo_url}
                alt={`${cat(r.category)}: ${r.description.slice(0, 80)}`}
                loading="lazy"
                className={`aspect-[4/3] w-full object-cover ${r.status === 'rejected' ? 'saturate-50' : ''}`}
              />
              {r.sample && (
                <span className="on-color absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white">{t('Example report', 'Contoh laporan')}</span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">{cat(r.category)}</p>
                <StatusPill status={r.status} />
              </div>
              <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-ink-2">&ldquo;{r.description}&rdquo;</p>
              <p className="num mt-1 text-xs text-ink-3">
                {new Date(r.created_at).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                {' · '}
                {r.place ?? `${r.lat.toFixed(4)}, ${r.lon.toFixed(4)}`}
                {r.reporter ? ` · ${r.reporter}` : ''}
              </p>
              <div className="mt-3 rounded-[14px] bg-sunken p-3">
                <p className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${v.cls}`}>{t(v.en, v.id)}</p>
                <CheckList checks={checksOf(r)} />
                {r.ai_reason && (
                  <p className="mt-2 text-xs leading-5 text-ink-3">
                    {t('AI saw', 'AI melihat')}: {r.ai_reason}
                  </p>
                )}
              </div>
              {r.review_note && (
                <p className="mt-2 text-xs leading-5 text-ink-2">
                  <b className="text-ink">{r.status === 'rejected' ? t('Why not', 'Alasan') : t('Officer', 'Petugas')}:</b> {r.review_note}
                </p>
              )}
              {r.photo_credit && (
                <p className="mt-auto pt-3 text-[11px] leading-4 text-ink-3">
                  {t('Photo', 'Foto')}:{' '}
                  {r.photo_credit_url ? (
                    <a href={r.photo_credit_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-2">
                      {r.photo_credit}
                    </a>
                  ) : (
                    r.photo_credit
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Daftar laporan dengan saringan: semua, disetujui, menunggu, tidak disetujui. */
export function ReportFeed({ reports }: { reports: PublicReport[] }) {
  const t = useT();
  const [tab, setTab] = useState<'all' | 'ok' | 'wait' | 'no'>('all');
  const groups = {
    all: reports,
    ok: reports.filter((r) => r.status === 'verified' || r.status === 'matched'),
    wait: reports.filter((r) => r.status === 'pending'),
    no: reports.filter((r) => r.status === 'rejected'),
  };
  const tabs = [
    ['all', t('All', 'Semua')],
    ['ok', t('Approved', 'Disetujui')],
    ['wait', t('Waiting', 'Menunggu')],
    ['no', t('Not approved', 'Tidak disetujui')],
  ] as const;
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${tab === k ? 'grad-sun' : 'border border-line-strong text-ink-2 hover:bg-white/10'}`}
          >
            {label} <span className="num ml-1 opacity-70">{groups[k].length}</span>
          </button>
        ))}
      </div>
      <ReportList reports={groups[tab]} compact />
    </div>
  );
}
