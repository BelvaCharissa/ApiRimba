'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { IconArrowRight } from '@/components/ui/icons';
import { StepIcons } from './Illustrations';

export interface FlowStep {
  icon: keyof typeof StepIcons;
  title: string;
  body: string;
  href?: string;
  cta?: string;
}

/**
 * Alur langkah: ikon berjajar. Arahkan kursor atau ketuk satu langkah untuk melihat
 * penjelasannya di bawah. Berganti sendiri sampai pengguna memilih.
 */
export default function FlowSteps({ steps, label }: { steps: FlowStep[]; label: string }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % steps.length), 4500);
    return () => window.clearInterval(id);
  }, [auto, steps.length]);

  const pick = (k: number) => {
    setAuto(false);
    setI(k);
  };
  const cur = steps[i];
  const Icon = StepIcons[cur.icon];

  return (
    <div>
      <ol aria-label={label} className="relative grid grid-cols-3 gap-y-6 sm:grid-cols-6">
        <span aria-hidden="true" className="absolute left-[8%] right-[8%] top-[34px] -z-0 hidden h-0.5 bg-line-strong sm:block" />
        {steps.map((s, k) => {
          const SIcon = StepIcons[s.icon];
          const on = k === i;
          return (
            <li key={s.title} className="relative flex justify-center">
              <button
                type="button"
                onClick={() => pick(k)}
                onMouseEnter={() => pick(k)}
                onFocus={() => pick(k)}
                aria-current={on ? 'step' : undefined}
                className="group flex w-full max-w-[120px] flex-col items-center gap-2 text-center"
              >
                <span
                  className={`grid size-[68px] place-items-center rounded-full border-2 bg-card p-3.5 shadow-card transition-all ${
                    on ? 'scale-110 border-forest-600' : 'border-line group-hover:border-line-strong'
                  }`}
                >
                  {SIcon({ label: s.title })}
                </span>
                <span className={`text-sm font-semibold leading-tight transition-colors ${on ? 'text-ink' : 'text-ink-3 group-hover:text-ink-2'}`}>
                  <span className="num mr-1 text-xs text-forest-800">{k + 1}</span>
                  {s.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-col items-center gap-5 rounded-[28px] bg-paper p-6 text-center sm:flex-row sm:p-8 sm:text-left" aria-live="polite">
        <div className="size-28 shrink-0 rounded-[24px] bg-card p-5 shadow-card sm:size-32">{Icon({ label: cur.title })}</div>
        <div className="min-w-0">
          <p className="text-2xl font-bold leading-tight tracking-tight text-ink">{cur.title}</p>
          <p className="mt-1.5 max-w-[560px] text-base leading-7 text-ink-2">{cur.body}</p>
          {cur.href && cur.cta && (
            <Link href={cur.href} className="mt-3 inline-flex items-center gap-2 font-semibold text-forest-800 hover:underline">
              {cur.cta} <IconArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
