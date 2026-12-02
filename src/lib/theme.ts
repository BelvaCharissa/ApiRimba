export type Theme = 'light' | 'dark';
export const THEME_COOKIE = 'theme';

/** Terang adalah bawaan; gelap hanya bila pengguna memilihnya lewat tombol tema. */
export function parseTheme(v: string | undefined | null): Theme {
  return v === 'dark' ? 'dark' : 'light';
}
