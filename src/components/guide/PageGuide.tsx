'use client';

import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '@/components/i18n/LangProvider';
import { IconArrowLeft, IconArrowRight, IconClose, IconInfo } from '@/components/ui/icons';
import { Button } from '@/components/ui/primitives';

/**
 * Satu langkah panduan. `target` adalah nilai atribut `data-guide` pada elemen asli di halaman;
 * elemen itu disorot dan diberi penjelasan. Tanpa target (atau target tidak terlihat), langkah
 * tampil sebagai kartu di tengah layar.
 */
export interface GuideStep {
  target?: string;
  title: string;
  body: string;
}

/** Satu tujuan pengguna ("Saya ingin ..."), berisi langkah-langkah yang menunjuk elemen asli. */
export interface GuideGoal {
  id: string;
  label: string;
  hint: string;
  icon: ReactNode;
  steps: GuideStep[];
}

const key = (id: string) => `apirimba:guide:${id}`;
const PAD = 8;
const TIP_W = 330;

function seen(id: string): boolean {
  try {
    return localStorage.getItem(key(id)) === '1';
  } catch {
    return true; // tanpa penyimpanan: jangan memaksa panduan terbuka terus
  }
}
function markSeen(id: string) {
  try {
    localStorage.setItem(key(id), '1');
  } catch {
    // abaikan
  }
}

/** Elemen pertama dengan `data-guide` ini yang benar-benar terlihat (halaman bisa punya salinan desktop dan ponsel). */
function findTarget(name: string): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(`[data-guide="${name}"]`);
  for (const n of nodes) {
    const r = n.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden') return n;
  }
  return null;
}

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Panduan per halaman. Saat dibuka, menanyakan "apa yang ingin Anda lakukan?" lalu
 * menyorot tombol dan area asli di halaman, langkah demi langkah. Muncul otomatis sekali
 * per halaman dan bisa dilewati; buka lagi lewat tombol Panduan.
 */
export default function PageGuide({
  id,
  title,
  goals,
  buttonClassName = 'fixed bottom-5 left-5 z-[60]',
  auto = true,
}: {
  id: string;
  title: string;
  goals: GuideGoal[];
  buttonClassName?: string;
  auto?: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState<GuideGoal | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!auto || seen(id)) return;
    const timer = window.setTimeout(() => setOpen(true), 900);
    return () => window.clearTimeout(timer);
  }, [auto, id]);

  const close = useCallback(() => {
    markSeen(id);
    setOpen(false);
    setGoal(null);
    setI(0);
  }, [id]);

  const choose = useCallback((g: GuideGoal) => {
    setGoal(g);
    setI(0);
  }, []);

  // satu tujuan saja: langsung mulai tanpa menanyakan
  const active = goal ?? (goals.length === 1 ? goals[0] : null);
  const steps = active?.steps ?? [];
  const step = steps[i];
  const last = i === steps.length - 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (!active) return;
      if (e.key === 'ArrowRight') setI((v) => Math.min(steps.length - 1, v + 1));
      if (e.key === 'ArrowLeft') setI((v) => Math.max(0, v - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, active, close, steps.length]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setGoal(null);
          setI(0);
          setOpen(true);
        }}
        data-guide="guide-button"
        className={`no-print glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-ink shadow-float hover:bg-white/10 ${buttonClassName}`}
        aria-label={t('Open the guide for this page', 'Buka panduan halaman ini')}
      >
        <IconInfo size={16} /> {t('Guide', 'Panduan')}
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        active && step ? (
          <Tour
            title={active.label}
            step={step}
            index={i}
            total={steps.length}
            last={last}
            canBack={i > 0}
            onBack={() => setI(i - 1)}
            onNext={() => (last ? close() : setI(i + 1))}
            onSkip={close}
            onChange={goals.length > 1 ? () => setGoal(null) : undefined}
          />
        ) : (
          <Chooser title={title} goals={goals} onPick={choose} onClose={close} />
        ),
        document.body,
      )}
    </>
  );
}

/** "Apa yang ingin Anda lakukan?" */
function Chooser({ title, goals, onPick, onClose }: { title: string; goals: GuideGoal[]; onPick: (g: GuideGoal) => void; onClose: () => void }) {
  const t = useT();
  return (
    <div
      className="fixed inset-0 z-[1000] grid place-items-end bg-black/55 p-3 sm:place-items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[calc(100dvh-24px)] w-full max-w-[460px] overflow-y-auto rounded-[24px] border border-line bg-card p-5 shadow-float">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-sun">{title}</p>
            <h2 className="mt-1 text-xl font-bold leading-tight text-ink">{t('What do you want to do?', 'Apa yang ingin Anda lakukan?')}</h2>
          </div>
          <button onClick={onClose} aria-label={t('Close guide', 'Tutup panduan')} className="grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-ink-2 hover:text-ink">
            <IconClose size={16} />
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {goals.map((g) => (
            <li key={g.id}>
              <button
                onClick={() => onPick(g)}
                className="flex w-full items-center gap-3 rounded-[16px] border border-line bg-sunken p-3 text-left transition-colors hover:border-line-strong hover:bg-forest-100"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-forest-800">{g.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-ink">{g.label}</span>
                  <span className="block text-xs leading-5 text-ink-3">{g.hint}</span>
                </span>
                <IconArrowRight size={16} />
              </button>
            </li>
          ))}
        </ul>
        <button onClick={onClose} className="mt-4 text-sm font-semibold text-ink-3 hover:text-ink">
          {t('I already know, skip', 'Saya sudah tahu, lewati')}
        </button>
      </div>
    </div>
  );
}

/** Sorot elemen asli lalu tampilkan penjelasannya di dekatnya. */
function Tour({
  title,
  step,
  index,
  total,
  last,
  canBack,
  onBack,
  onNext,
  onSkip,
  onChange,
}: {
  title: string;
  step: GuideStep;
  index: number;
  total: number;
  last: boolean;
  canBack: boolean;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onChange?: () => void;
}) {
  const t = useT();
  const [box, setBox] = useState<Box | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const tipRef = useRef<HTMLDivElement>(null);
  const [tipH, setTipH] = useState(180);

  // ukur elemen sasaran; ulangi agar tetap menempel saat halaman bergeser
  useEffect(() => {
    let raf = 0;
    let scrolled = false;
    const measure = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      const el = step.target ? findTarget(step.target) : null;
      if (!el) {
        setBox(null);
      } else {
        if (!scrolled) {
          scrolled = true;
          el.scrollIntoView({ block: 'center', inline: 'nearest' });
        }
        const r = el.getBoundingClientRect();
        setBox((prev) =>
          prev && prev.top === r.top && prev.left === r.left && prev.width === r.width && prev.height === r.height
            ? prev
            : { top: r.top, left: r.left, width: r.width, height: r.height },
        );
      }
      raf = window.setTimeout(measure, 140);
    };
    measure();
    return () => window.clearTimeout(raf);
  }, [step.target]);

  useLayoutEffect(() => {
    if (tipRef.current) setTipH(tipRef.current.offsetHeight);
  }, [step, box]);

  const small = vp.w > 0 && vp.w < 640;
  const hole = box ? { top: Math.max(0, box.top - PAD), left: Math.max(0, box.left - PAD), width: box.width + PAD * 2, height: box.height + PAD * 2 } : null;

  // penjelasan: di bawah sasaran bila muat, kalau tidak di atasnya; ponsel: di dasar layar
  let tipStyle: React.CSSProperties;
  if (!hole || small) {
    tipStyle = small
      ? { left: 12, right: 12, bottom: 12 }
      : { left: Math.max(12, vp.w / 2 - TIP_W / 2), top: Math.max(12, vp.h / 2 - tipH / 2), width: TIP_W };
  } else {
    const below = hole.top + hole.height + 14;
    const above = hole.top - tipH - 14;
    const top = below + tipH <= vp.h - 12 ? below : above >= 12 ? above : Math.max(12, Math.min(vp.h - tipH - 12, hole.top + 16));
    const left = Math.max(12, Math.min(vp.w - TIP_W - 12, hole.left + hole.width / 2 - TIP_W / 2));
    tipStyle = { top, left, width: TIP_W };
  }

  return (
    <div className="fixed inset-0 z-[1000]" role="dialog" aria-modal="true" aria-label={title}>
      {hole ? (
        <>
          {/* empat bidang gelap di sekeliling sasaran; sasaran sendiri tetap bisa diklik */}
          <div className="absolute inset-x-0 top-0 bg-black/60" style={{ height: hole.top }} onClick={onSkip} />
          <div className="absolute inset-x-0 bg-black/60" style={{ top: hole.top + hole.height, bottom: 0 }} onClick={onSkip} />
          <div className="absolute bg-black/60" style={{ top: hole.top, left: 0, width: hole.left, height: hole.height }} onClick={onSkip} />
          <div className="absolute bg-black/60" style={{ top: hole.top, left: hole.left + hole.width, right: 0, height: hole.height }} onClick={onSkip} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-[16px] border-2 border-[#ffd24a] shadow-[0_0_0_4px_rgba(255,210,74,0.25)]"
            style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height }}
          />
        </>
      ) : (
        <div className="absolute inset-0 bg-black/60" onClick={onSkip} />
      )}

      <div ref={tipRef} className="absolute rounded-[20px] border border-line bg-card p-4 text-ink shadow-float" style={tipStyle}>
        <div className="flex items-center justify-between gap-2">
          <p className="num text-xs font-semibold text-sun">
            {title} · {index + 1} / {total}
          </p>
          <button onClick={onSkip} aria-label={t('Close guide', 'Tutup panduan')} className="grid size-7 place-items-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink">
            <IconClose size={14} />
          </button>
        </div>
        <h2 className="mt-1.5 text-base font-bold leading-snug">{step.title}</h2>
        <p className="mt-1 text-sm leading-6 text-ink-2">{step.body}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex gap-3 text-sm font-semibold text-ink-3">
            <button onClick={onSkip} className="hover:text-ink">
              {t('Skip', 'Lewati')}
            </button>
            {onChange && (
              <button onClick={onChange} className="hover:text-ink">
                {t('Other goal', 'Tujuan lain')}
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {canBack && (
              <Button variant="secondary" size="sm" onClick={onBack} aria-label={t('Previous step', 'Langkah sebelumnya')}>
                <IconArrowLeft size={16} />
              </Button>
            )}
            <Button size="sm" onClick={onNext}>
              {last ? t('Got it', 'Mengerti') : t('Next', 'Lanjut')} {!last && <IconArrowRight size={16} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
