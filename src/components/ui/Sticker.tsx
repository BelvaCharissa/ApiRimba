import type { ReactNode } from 'react';

/**
 * Ikon ilustrasi bergaya stiker: latar lembut membulat, garis gelap, aksen hijau, kuning, dan merah.
 * Dipakai untuk tahap bantuan, alur laporan, dan peran akun. Warna ilustrasi sengaja tetap
 * (bukan token tema) supaya ikon terlihat sama di tema terang dan gelap.
 */
export type StickerName =
  | 'chat-check'
  | 'doc-check'
  | 'gift'
  | 'check'
  | 'star'
  | 'calendar'
  | 'box-moving'
  | 'heart'
  | 'party'
  | 'flag'
  | 'camera'
  | 'pin'
  | 'satellite'
  | 'cross'
  | 'citizen'
  | 'verifier'
  | 'admin';

const INK = '#2a2f29';
const GREEN = '#5f9a52';
const YELLOW = '#ecbd62';
const RED = '#d9534f';
const PAPER = '#fbfaf4';
const BG = '#eaf1e4';

const spark = (x: number, y: number) => (
  <g stroke={GREEN} strokeWidth="3" strokeLinecap="round">
    <path d={`M${x} ${y}l2.5-6`} />
    <path d={`M${x + 6} ${y + 6}l6-3`} />
  </g>
);

const tick = (cx: number, cy: number, s = 1, color = '#ffffff') => (
  <path d={`M${cx - 6 * s} ${cy}l${4.5 * s} ${4.5 * s}l${8 * s} ${-9 * s}`} fill="none" stroke={color} strokeWidth={3.4 * s} strokeLinecap="round" strokeLinejoin="round" />
);

const ART: Record<StickerName, ReactNode> = {
  'chat-check': (
    <>
      <path d="M50 28c-13 0-23 8.5-23 19.5 0 6 3 11 8 14.5l-3 9 10-5.5c2.5.6 5 1 8 1 13 0 23-8.5 23-19S63 28 50 28z" fill={PAPER} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      {tick(49, 47, 1.1, GREEN)}
      {spark(70, 24)}
    </>
  ),
  'doc-check': (
    <>
      <rect x="30" y="24" width="32" height="44" rx="5" fill={PAPER} stroke={INK} strokeWidth="3.2" />
      <path d="M37 36h18M37 44h18M37 52h10" stroke="#8b918a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="62" cy="64" r="11" fill={GREEN} stroke={PAPER} strokeWidth="3" />
      {tick(62, 64, 0.75)}
    </>
  ),
  gift: (
    <>
      <path d="M29 47l21-9 21 9v20l-21 9-21-9z" fill={YELLOW} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M29 47l21 9 21-9M50 56v20" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M50 33c-2-4-9-4-9 1.5 0 4 9 9 9 9s9-5 9-9c0-5.5-7-5.5-9-1.5z" fill={RED} />
      <path d="M34 30l-3-5M66 30l3-5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  check: (
    <>
      <circle cx="50" cy="52" r="19" fill={GREEN} />
      {tick(50, 52, 1.4)}
      {spark(68, 28)}
    </>
  ),
  star: (
    <>
      <path d="M50 31l5.8 11.8 13 1.9-9.4 9.2 2.2 13L50 60.8l-11.6 6.1 2.2-13-9.4-9.2 13-1.9z" fill={YELLOW} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      {spark(68, 28)}
    </>
  ),
  calendar: (
    <>
      <rect x="28" y="31" width="40" height="38" rx="6" fill={PAPER} stroke={INK} strokeWidth="3.2" />
      <path d="M28 41h40" stroke={INK} strokeWidth="3" />
      <path d="M37 27v8M59 27v8" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      {tick(48, 55, 1, GREEN)}
      <path d="M74 50l6-3M75 58h6" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  'box-moving': (
    <>
      <path d="M40 43l17-7 17 7v18l-17 7-17-7z" fill={YELLOW} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M40 43l17 7 17-7M57 50v18" fill="none" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M22 48h10M24 57h8" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
  heart: (
    <>
      <path d="M50 70S29 57 29 43.5C29 36 34.5 31 41 31c4 0 7 2 9 5 2-3 5-5 9-5 6.5 0 12 5 12 12.5C71 57 50 70 50 70z" fill={RED} />
      <path d="M70 28l3-6M75 34l6-3" stroke={RED} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  party: (
    <>
      <path d="M33 70l10-30 20 20z" fill="#a7cf98" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M38 55l11 11M41 46l16 16" stroke={GREEN} strokeWidth="3" />
      <g strokeWidth="3" strokeLinecap="round">
        <path d="M52 30l4-2" stroke={YELLOW} />
        <path d="M64 34l2 4" stroke={GREEN} />
        <path d="M70 46l5-1" stroke="#e08a4a" />
        <path d="M30 34l-1 4" stroke={GREEN} />
        <path d="M68 60l3 4" stroke={GREEN} />
      </g>
    </>
  ),
  flag: (
    <>
      <ellipse cx="40" cy="72" rx="13" ry="3" fill="#cfe0c6" />
      <path d="M38 72V28" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="38" cy="27" r="3" fill={INK} />
      <path d="M40 30h28l-6 8 6 8H40z" fill={GREEN} />
      {spark(68, 22)}
    </>
  ),
  camera: (
    <>
      <rect x="26" y="37" width="48" height="32" rx="7" fill={PAPER} stroke={INK} strokeWidth="3.2" />
      <path d="M40 37l4-6h12l4 6" fill={PAPER} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <circle cx="50" cy="53" r="9" fill={YELLOW} stroke={INK} strokeWidth="3.2" />
      <circle cx="66" cy="44" r="2.2" fill={RED} />
    </>
  ),
  pin: (
    <>
      <ellipse cx="50" cy="72" rx="14" ry="3.5" fill="#cfe0c6" />
      <path d="M50 70s-16-15-16-27a16 16 0 0132 0c0 12-16 27-16 27z" fill={RED} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <circle cx="50" cy="43" r="6" fill={PAPER} stroke={INK} strokeWidth="3" />
    </>
  ),
  satellite: (
    <>
      <rect x="44" y="44" width="12" height="12" rx="2" transform="rotate(45 50 50)" fill={YELLOW} stroke={INK} strokeWidth="3" />
      <rect x="24" y="40" width="14" height="20" rx="2" transform="rotate(45 31 50)" fill="#a7cf98" stroke={INK} strokeWidth="3" />
      <rect x="62" y="40" width="14" height="20" rx="2" transform="rotate(45 69 50)" fill="#a7cf98" stroke={INK} strokeWidth="3" />
      <path d="M58 66c4 0 8-4 8-8M58 73c8 0 15-7 15-15" fill="none" stroke={GREEN} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  cross: (
    <>
      <circle cx="50" cy="52" r="19" fill={RED} />
      <path d="M43 45l14 14M57 45L43 59" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" />
    </>
  ),
  citizen: (
    <>
      <circle cx="44" cy="38" r="9" fill={YELLOW} stroke={INK} strokeWidth="3.2" />
      <path d="M27 70c0-11 7.5-18 17-18s17 7 17 18z" fill="#a7cf98" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <rect x="58" y="44" width="16" height="24" rx="3.5" fill={PAPER} stroke={INK} strokeWidth="3" />
      <circle cx="66" cy="55" r="3.5" fill={RED} />
    </>
  ),
  verifier: (
    <>
      <circle cx="40" cy="38" r="9" fill={YELLOW} stroke={INK} strokeWidth="3.2" />
      <path d="M23 70c0-11 7.5-18 17-18s17 7 17 18z" fill={GREEN} stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <rect x="55" y="38" width="22" height="30" rx="4" fill={PAPER} stroke={INK} strokeWidth="3" />
      <path d="M61 36h10v5H61z" fill={INK} />
      {tick(66, 55, 0.8, GREEN)}
    </>
  ),
  admin: (
    <>
      <circle cx="42" cy="38" r="9" fill={YELLOW} stroke={INK} strokeWidth="3.2" />
      <path d="M25 70c0-11 7.5-18 17-18s17 7 17 18z" fill="#7fae74" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M66 40l11 4v9c0 8-5 13-11 15-6-2-11-7-11-15v-9z" fill={YELLOW} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="66" cy="53" r="3" fill={INK} />
      <path d="M66 55v5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
};

/** Stiker ikon. `bare` = tanpa latar membulat (untuk diletakkan di atas kartu sendiri). */
export function Sticker({ name, size = 56, bare = false, className = '', label }: { name: StickerName; size?: number; bare?: boolean; className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {!bare && <path d="M50 4C80 4 96 20 96 50S80 96 50 96 4 80 4 50 20 4 50 4z" fill={BG} />}
      {ART[name]}
    </svg>
  );
}
