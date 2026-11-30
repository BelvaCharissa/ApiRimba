import type { MetadataRoute } from 'next';

/** Manifest PWA: ApiRimba bisa dipasang ke layar utama ponsel dan dibuka saat offline. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ApiRimba: peat fire forecast',
    short_name: 'ApiRimba',
    description: '12-hour peat fire spread, smoke, firebreaks and citizen fire reports. Keeps working when the signal drops.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#0b1d15',
    theme_color: '#0b1d15',
    lang: 'en',
    categories: ['utilities', 'weather', 'navigation'],
    icons: [
      { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/logo-mark.png', sizes: '256x256', type: 'image/png', purpose: 'any' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcuts: [
      { name: 'Report a fire', short_name: 'Report', url: '/lapor' },
      { name: 'Hotspot map', short_name: 'Map', url: '/peta' },
    ],
  };
}
