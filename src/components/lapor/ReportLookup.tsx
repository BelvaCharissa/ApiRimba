'use client';

import { type FormEvent, useState } from 'react';
import { useT } from '@/components/i18n/LangProvider';
import { Button } from '@/components/ui/primitives';
import { type PublicReport, StatusPill, useCategoryLabel } from './ReportList';

/** Kode laporan = 8 huruf/angka pertama ID laporan, diawali RP-. */
export const reportCode = (id: string) => `RP-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;

/** Laporan contoh agar "masukkan kode, lihat hasil" bisa dicoba walau belum ada laporan nyata. */
const SAMPLE: PublicReport = {
  id: '5a3f0001-0000-4000-8000-000000000000',
  created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  lat: 0.52,
  lon: 101.45,
  category: 'smoke',
  description: 'Thick smoke from a peat field behind the village (sample report).',
  photo_url: '',
  status: 'verified',
  satellite_km: 1.8,
  exif_km: 0.2,
  reporter: 'S.',
  ai_label: 'smoke',
  ai_confidence: 0.91,
  photo_source: 'camera',
  place: 'Siak, Riau',
  photo_taken_at: null,
  reviewed_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  review_note: 'Matches a VIIRS hotspot 1.8 km away. Crew dispatched (sample data).',
};

/** Cek status satu laporan dengan kodenya (RP-xxxxxxxx), dengan contoh siap klik. */
export default function ReportLookup({ reports }: { reports: PublicReport[] | null }) {
  const t = useT();
  const catLabel = useCategoryLabel();
  const [code, setCode] = useState('');
  const [found, setFound] = useState<PublicReport | null>(null);
  const [miss, setMiss] = useState(false);

  const examples = [
    { code: reportCode(SAMPLE.id), sample: true },
    ...(reports ?? []).slice(0, 2).map((r) => ({ code: reportCode(r.id), sample: false })),
  ];

  const look = (e?: FormEvent, override?: string) => {
    e?.preventDefault();
    if (override) setCode(override);
    const c = (override ?? code).trim().toUpperCase();
    const hit = c === reportCode(SAMPLE.id) ? SAMPLE : (reports ?? []).find((r) => reportCode(r.id) === c) ?? null;
    setFound(hit);
    setMiss(!hit);
  };

  return (
    <div data-guide="lapor-check" className="glass rounded-[20px] p-5">
      <p className="text-lg font-bold text-ink">{t('Check a report', 'Cek status laporan')}</p>
      <p className="mt-1 text-sm text-ink-2">{t('Enter a report code to see what happened to it.', 'Masukkan kode laporan untuk melihat perkembangannya.')}</p>
      <form onSubmit={look} className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="RP-5A3F0001"
          aria-label={t('Report code', 'Kode laporan')}
          className="num h-11 min-w-0 flex-1 rounded-[12px] border border-line-strong bg-sunken px-3 uppercase tracking-wider text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-3 focus:border-sun focus:outline-none"
        />
        <Button type="submit">{t('Check', 'Cek')}</Button>
      </form>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-3">
        <span>{t('Try an example:', 'Coba contoh:')}</span>
        {examples.map((x) => (
          <button
            key={x.code}
            type="button"
            onClick={() => look(undefined, x.code)}
            className="num rounded-full border border-line-strong px-2.5 py-1 font-semibold tracking-wider text-ink hover:bg-white/10"
            title={x.sample ? t('Sample report', 'Laporan contoh') : t('A recent citizen report', 'Laporan warga terbaru')}
          >
            {x.code}
          </button>
        ))}
      </div>
      {miss && <p className="mt-3 text-sm text-danger-ink">{t('No report with that code. Codes look like RP-5A3F0001.', 'Kode tidak ditemukan. Contoh format: RP-5A3F0001.')}</p>}
      {found && (
        <div className="mt-4 rounded-[14px] bg-sunken p-4" role="status">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink">
              {catLabel(found.category)} {found.place ? `· ${found.place}` : ''}
            </p>
            <StatusPill status={found.status} />
          </div>
          <p className="mt-2 text-sm leading-6 text-ink-2">{found.description}</p>
          <dl className="num mt-3 grid grid-cols-2 gap-2 text-xs text-ink-3">
            <div>
              <dt>{t('Nearest satellite hotspot', 'Titik panas satelit terdekat')}</dt>
              <dd className="text-sm font-semibold text-ink">{found.satellite_km === null ? t('none found', 'tidak ada') : `${found.satellite_km.toFixed(1)} km`}</dd>
            </div>
            <div>
              <dt>{t('Reported', 'Dilaporkan')}</dt>
              <dd className="text-sm font-semibold text-ink">{new Date(found.created_at).toLocaleString()}</dd>
            </div>
          </dl>
          {found.review_note && <p className="mt-3 text-sm text-ink-2">{t('Officer note: ', 'Catatan petugas: ')}{found.review_note}</p>}
        </div>
      )}
    </div>
  );
}
