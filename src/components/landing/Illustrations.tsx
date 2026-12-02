/**
 * Ilustrasi dan ikon beranda, digambar sendiri sebagai SVG: tajam di layar berapa pun,
 * satu gaya, dan ikut tema (latar memakai token, warna api/air/daun tetap).
 */
import type { ReactNode } from 'react';

const FIRE = '#f0742c';
const FIRE_Y = '#ffc83d';
const FIRE_R = '#d6402c';
const LEAF = '#5fae4a';
const LEAF_D = '#2f7d4a';
const WATER = '#4aa3d8';
const PEAT = '#7a4e32';
const PEAT_D = '#573622';

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={label} className="block h-auto w-full">
      <rect width="320" height="200" rx="20" fill="var(--color-sunken)" />
      {children}
    </svg>
  );
}

const Flame = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -26 C10 -14 18 -6 14 8 C11 18 -11 18 -14 8 C-18 -6 -8 -12 0 -26Z" fill={FIRE} />
    <path d="M0 -10 C6 -3 9 2 6 9 C4 14 -4 14 -6 9 C-9 2 -4 -3 0 -10Z" fill={FIRE_Y} />
  </g>
);

const House = ({ x, y, c = '#fff', roof = FIRE_R }: { x: number; y: number; c?: string; roof?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-13" y="-4" width="26" height="18" rx="2" fill={c} />
    <path d="M-17 -3 L0 -17 L17 -3Z" fill={roof} />
    <rect x="-4" y="5" width="8" height="9" fill="#9a8a78" />
  </g>
);

/** Angin berbelok: api condong lalu berbalik ke desa. */
export function WindTurnArt() {
  return (
    <Frame label="Wind turning a fire toward a village">
      <ellipse cx="160" cy="150" rx="140" ry="40" fill={LEAF} opacity=".35" />
      <path d="M26 128 C70 112 120 118 160 128" stroke={WATER} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".8" />
      <Flame x={82} y={110} s={1.5} />
      <Flame x={112} y={122} s={1} />
      <path d="M130 62 C190 52 236 66 248 108" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" fill="none" strokeDasharray="1 9" />
      <path d="M248 108 l-9 -10 m9 10 l-14 -2" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M110 40 C160 32 208 40 226 66" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".35" />
      <House x={252} y={140} />
      <House x={226} y={156} c="#f4efe6" roof={LEAF_D} />
    </Frame>
  );
}

/** Gambut menyimpan api: api membara di bawah sekat yang dangkal. */
export function PeatArt() {
  return (
    <Frame label="Fire smouldering under a shallow firebreak">
      <rect x="0" y="92" width="320" height="108" fill={PEAT} />
      <rect x="0" y="92" width="320" height="10" fill={LEAF_D} />
      <rect x="0" y="150" width="320" height="50" fill={PEAT_D} />
      <rect x="134" y="92" width="52" height="22" fill="var(--color-sunken)" />
      <path d="M20 132 H300" stroke={FIRE} strokeWidth="7" strokeLinecap="round" strokeDasharray="2 14" />
      <path d="M20 132 H300" stroke={FIRE_Y} strokeWidth="2.5" strokeLinecap="round" opacity=".9" />
      <Flame x={64} y={78} s={1.2} />
      <Flame x={252} y={80} s={0.9} />
      <path d="M150 66 q6 -8 0 -16 M170 66 q6 -8 0 -16" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".25" />
      <text x="160" y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f4e8dc" opacity=".8">
        shallow break
      </text>
    </Frame>
  );
}

/** Tanpa pembanding: tiga kandidat sekat, tidak ada yang bisa diuji. */
export function CompareArt() {
  return (
    <Frame label="Three candidate firebreak lines that cannot be tested">
      <rect x="30" y="30" width="260" height="140" rx="14" fill={LEAF} opacity=".28" />
      <Flame x={80} y={110} s={1.3} />
      <path d="M130 44 L150 160" stroke="var(--color-ink)" strokeWidth="4" strokeDasharray="8 8" strokeLinecap="round" />
      <path d="M170 40 L215 158" stroke="var(--color-ink)" strokeWidth="4" strokeDasharray="8 8" strokeLinecap="round" opacity=".6" />
      <path d="M205 40 L266 140" stroke="var(--color-ink)" strokeWidth="4" strokeDasharray="8 8" strokeLinecap="round" opacity=".35" />
      <circle cx="262" cy="52" r="20" fill={FIRE_Y} />
      <text x="262" y="60" textAnchor="middle" fontSize="24" fontWeight="800" fill="#1a1300">
        ?
      </text>
    </Frame>
  );
}

/** Lapor: ponsel dengan bingkai kamera dan pin. */
export function ReportArt() {
  return (
    <Frame label="Phone taking a photo of smoke with a location pin">
      <rect x="112" y="18" width="96" height="164" rx="16" fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth="4" />
      <rect x="122" y="32" width="76" height="92" rx="8" fill={LEAF} opacity=".35" />
      <path d="M134 118 q10 -34 6 -58 q16 6 14 30 q10 -14 8 -34 q22 22 12 62Z" fill="#8a8f94" opacity=".7" />
      <Flame x={160} y={116} s={0.8} />
      <path d="M126 44 v-6 h8 M186 38 h8 v6 M126 112 v6 h8 M186 118 h8 v-6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="160" cy="152" r="14" fill={FIRE} />
      <circle cx="160" cy="152" r="6" fill="#fff" />
      <g transform="translate(236 62)">
        <path d="M0 40 C-18 16 -16 -4 0 -4 C16 -4 18 16 0 40Z" fill={FIRE_R} />
        <circle cx="0" cy="12" r="6" fill="#fff" />
      </g>
      <path d="M70 70 l8 8 l16 -18" stroke={LEAF_D} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Frame>
  );
}

/** Bantu: kotak bantuan dengan hati dan tahap penyaluran. */
export function HelpArt() {
  return (
    <Frame label="Aid box with a heart and delivery steps">
      <path d="M86 96 L160 70 L234 96 V158 L160 182 L86 158Z" fill="#d9a85a" />
      <path d="M86 96 L160 122 L234 96 L160 70Z" fill="#ecc27a" />
      <path d="M160 122 V182" stroke="#b98638" strokeWidth="4" />
      <path d="M160 52 C150 36 128 42 134 58 C138 68 154 76 160 82 C166 76 182 68 186 58 C192 42 170 36 160 52Z" fill={FIRE_R} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={92 + i * 45} cy="22" r="8" fill={i < 3 ? LEAF : 'var(--color-line-strong)'} />
          {i < 3 && <path d={`M${88 + i * 45} 22 l3 3 l6 -7`} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          {i < 3 && <path d={`M${100 + i * 45} 22 h29`} stroke={LEAF} strokeWidth="3" />}
        </g>
      ))}
    </Frame>
  );
}

/* ---------------- ikon langkah (60 x 60) ---------------- */

function IconBox({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 60 60" role="img" aria-label={label} className="block size-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}
const ink = 'var(--color-ink)';

export const StepIcons: Record<string, (p: { label: string }) => ReactNode> = {
  satellite: ({ label }) => (
    <IconBox label={label}>
      <rect x="22" y="22" width="16" height="16" rx="3" transform="rotate(45 30 30)" fill={FIRE_Y} stroke={ink} strokeWidth="3" />
      <path d="M10 30 l8 -8 M42 38 l8 -8 M12 14 l6 6 M48 46 l-6 -6" stroke={ink} strokeWidth="3" />
      <circle cx="48" cy="48" r="4" fill={FIRE} />
    </IconBox>
  ),
  tap: ({ label }) => (
    <IconBox label={label}>
      <circle cx="26" cy="26" r="10" fill={FIRE} opacity=".25" />
      <circle cx="26" cy="26" r="4" fill={FIRE} />
      <path d="M32 30 L50 36 L42 40 L46 50 L41 52 L37 42 L31 48Z" fill="#fff" stroke={ink} strokeWidth="3" />
    </IconBox>
  ),
  play: ({ label }) => (
    <IconBox label={label}>
      <circle cx="30" cy="26" r="16" fill={FIRE_Y} stroke={ink} strokeWidth="3" />
      <path d="M26 19 L38 26 L26 33Z" fill={ink} />
      <path d="M8 50 H52" stroke={ink} strokeWidth="3" opacity=".35" />
      <path d="M8 50 H34" stroke={FIRE} strokeWidth="4" />
    </IconBox>
  ),
  village: ({ label }) => (
    <IconBox label={label}>
      <path d="M6 48 V30 L18 20 L30 30 V48Z" fill="#fff" stroke={ink} strokeWidth="3" />
      <path d="M30 48 V34 L42 26 L54 34 V48Z" fill={FIRE_R} opacity=".85" stroke={ink} strokeWidth="3" />
      <path d="M4 52 H56" stroke={ink} strokeWidth="3" />
      <circle cx="46" cy="12" r="5" fill={FIRE} />
    </IconBox>
  ),
  firebreak: ({ label }) => (
    <IconBox label={label}>
      <path d="M6 18 C14 14 18 24 26 20" stroke={FIRE} strokeWidth="5" />
      <path d="M6 40 C14 36 18 46 26 42" stroke={FIRE} strokeWidth="5" />
      <path d="M34 6 V54" stroke={ink} strokeWidth="4" strokeDasharray="6 6" />
      <path d="M42 18 h12 M42 30 h12 M42 42 h12" stroke={LEAF_D} strokeWidth="4" />
    </IconBox>
  ),
  brief: ({ label }) => (
    <IconBox label={label}>
      <rect x="12" y="6" width="36" height="46" rx="5" fill="#fff" stroke={ink} strokeWidth="3" />
      <path d="M20 18 h20 M20 28 h20 M20 38 h12" stroke={ink} strokeWidth="3" opacity=".6" />
      <circle cx="44" cy="44" r="9" fill={FIRE_Y} stroke={ink} strokeWidth="3" />
      <path d="M44 39 v5 l3 2" stroke={ink} strokeWidth="2.5" />
    </IconBox>
  ),
};

/* ---------------- ikon dampak dan AI (48 x 48) ---------------- */

function Mini({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label={label} className="block size-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const ImpactIcons = {
  coast: (label: string) => (
    <Mini label={label}>
      <path d="M4 34 q5 -5 10 0 t10 0 t10 0 t10 0" stroke={WATER} strokeWidth="4" />
      <path d="M4 42 q5 -5 10 0 t10 0 t10 0 t10 0" stroke={WATER} strokeWidth="4" opacity=".5" />
      <path d="M14 26 h20 l-4 6 h-12Z" fill={FIRE_R} />
      <path d="M24 8 V26 M24 10 l10 12 h-10" stroke={ink} strokeWidth="3" fill="#fff" />
    </Mini>
  ),
  carbon: (label: string) => (
    <Mini label={label}>
      <path d="M24 44 V28" stroke={PEAT} strokeWidth="5" />
      <circle cx="24" cy="18" r="12" fill={LEAF} />
      <circle cx="15" cy="24" r="8" fill={LEAF_D} />
      <circle cx="33" cy="24" r="8" fill={LEAF_D} />
      <path d="M36 6 h8 M40 2 v8" stroke={ink} strokeWidth="2.5" opacity=".0" />
    </Mini>
  ),
  people: (label: string) => (
    <Mini label={label}>
      <circle cx="24" cy="14" r="6" fill={FIRE_Y} stroke={ink} strokeWidth="3" />
      <path d="M12 40 q0 -14 12 -14 t12 14Z" fill="#fff" stroke={ink} strokeWidth="3" />
      <circle cx="9" cy="22" r="4" fill={LEAF} />
      <circle cx="39" cy="22" r="4" fill={LEAF} />
      <path d="M2 38 q0 -9 7 -9 M46 38 q0 -9 -7 -9" stroke={LEAF_D} strokeWidth="3" />
    </Mini>
  ),
  brief: (label: string) => (
    <Mini label={label}>
      <rect x="9" y="5" width="30" height="38" rx="4" fill="#fff" stroke={ink} strokeWidth="3" />
      <path d="M16 16 h16 M16 24 h16 M16 32 h9" stroke={ink} strokeWidth="3" opacity=".55" />
      <path d="M36 4 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z" fill={FIRE_Y} />
    </Mini>
  ),
  photo: (label: string) => (
    <Mini label={label}>
      <rect x="4" y="12" width="40" height="28" rx="5" fill="#fff" stroke={ink} strokeWidth="3" />
      <circle cx="24" cy="26" r="8" fill={FIRE_Y} stroke={ink} strokeWidth="3" />
      <path d="M19 26 l4 4 l7 -8" stroke={LEAF_D} strokeWidth="3" />
      <path d="M16 12 l3 -5 h10 l3 5" stroke={ink} strokeWidth="3" />
    </Mini>
  ),
  chat: (label: string) => (
    <Mini label={label}>
      <path d="M6 8 h36 v24 h-20 l-10 8 v-8 h-6Z" fill="#fff" stroke={ink} strokeWidth="3" />
      <circle cx="16" cy="20" r="2.5" fill={ink} />
      <circle cx="24" cy="20" r="2.5" fill={ink} />
      <circle cx="32" cy="20" r="2.5" fill={ink} />
    </Mini>
  ),
};

/** Foto asli dengan bingkai 8:5 yang sama seperti ilustrasi; `lines` menumpuk tiga kandidat sekat. */
export function PhotoArt({ src, alt, pos = '50% 50%', overlay, tall }: { src: string; alt: string; pos?: string; overlay?: 'lines'; tall?: boolean }) {
  return (
    <div className={`relative w-full overflow-hidden ${tall ? 'aspect-[16/10]' : 'aspect-[8/5]'}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" decoding="async" className="size-full object-cover" style={{ objectPosition: pos }} />
      {overlay === 'lines' && (
        <svg viewBox="0 0 320 200" className="absolute inset-0 size-full" aria-hidden="true">
          <path d="M120 10 L150 190" stroke="#fff" strokeWidth="4" strokeDasharray="9 8" strokeLinecap="round" />
          <path d="M175 10 L225 190" stroke="#fff" strokeWidth="4" strokeDasharray="9 8" strokeLinecap="round" opacity=".7" />
          <path d="M225 10 L285 150" stroke="#fff" strokeWidth="4" strokeDasharray="9 8" strokeLinecap="round" opacity=".45" />
          <circle cx="40" cy="30" r="16" fill="#ffc83d" />
          <text x="40" y="37" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1a1300">?</text>
        </svg>
      )}
    </div>
  );
}
