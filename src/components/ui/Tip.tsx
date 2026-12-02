'use client';

import { type ReactNode, useId, useState } from 'react';

/**
 * Penjelasan singkat saat kursor di atas, saat fokus keyboard, atau saat diketuk (layar sentuh).
 * Bungkus label atau angka; `tip` adalah isi penjelasannya.
 */
export default function Tip({ tip, children, className = '' }: { tip: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span
      className={`relative inline-flex cursor-help items-center underline decoration-dotted decoration-1 underline-offset-4 ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        className="cursor-help text-left underline-offset-4"
      >
        {children}
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full z-50 mt-2 w-[240px] rounded-[12px] border border-line bg-card p-3 text-left text-xs font-normal normal-case leading-5 tracking-normal text-ink shadow-float no-underline"
        >
          {tip}
        </span>
      )}
    </span>
  );
}
