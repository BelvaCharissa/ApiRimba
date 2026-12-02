/**
 * Gambar ilustrasi untuk beranda, cara kerja, dan panduan langkah: screenshot asli ApiRimba
 * (peta titik panas, simulasi skenario Riau, formulir lapor, posko bantuan), dipotong 4:3.
 * Dibuat ulang dengan scripts/build-guide-shots.mjs. Dekoratif: teks di sebelahnya yang menjelaskan.
 */
import Image from 'next/image';

function Shot({ name, alt, className = '' }: { name: string; alt: string; className?: string }) {
  return (
    <Image
      src={`/img/guide/${name}.webp`}
      alt={alt}
      width={1200}
      height={900}
      sizes="(max-width: 768px) 100vw, 480px"
      className={`block aspect-[4/3] h-auto w-full bg-sunken object-cover ${className}`}
    />
  );
}

/** Peta titik panas satelit se-Indonesia. */
export const ArtSatellite = () => <Shot name="satellite" alt="Satellite hotspot map of Indonesia" />;
/** Kartu detail setelah satu titik panas diketuk. */
export const ArtMapClick = () => <Shot name="map-click" alt="Example hotspot detail card" />;
/** Panel kondisi: cuaca langsung dan arah angin. */
export const ArtWind = () => <Shot name="wind" alt="Example wind and weather conditions in Riau" />;
/** Sebaran jam ke-6 dengan bilah waktu. */
export const ArtTimeline = () => <Shot name="timeline" alt="Example fire spread over 12 hours" />;
/** Desa dengan perkiraan jam tiba api. */
export const ArtVillages = () => <Shot name="villages" alt="Example fire arrival times at villages" />;
/** Api menjalar ke desa searah angin. */
export const ArtWindTurn = () => <Shot name="wind-turn" alt="Example change in fire spread direction" />;
/** Jam-jam awal: api di zona gambut (arsir) dan peluang terbakar (ungu). */
export const ArtPeat = () => <Shot name="peat" alt="Example fire around the ignition point" />;
/** Sekat bakar A1-A2 di depan api. */
export const ArtFirebreak = () => <Shot name="firebreak" alt="Example firebreak line locations" />;
/** Perbandingan: sekat memangkas area terbakar. */
export const ArtCompare = () => <Shot name="compare" alt="Example comparison of firebreak impact" />;
/** Laporan siap cetak untuk posko. */
export const ArtBriefing = () => <Shot name="briefing" alt="Example briefing report for a command post" />;
/** Formulir lapor: buka kamera atau pilih dari galeri. */
export const ArtCamera = () => <Shot name="camera-3" alt="Example report photo form" />;
/** Peta lokasi laporan dengan pin. */
export const ArtPin = () => <Shot name="pin-2" alt="Example report location picker" />;
/** Foto bercap tanggal, jam, koordinat, dan provinsi. */
export const ArtCheck = () => <Shot name="check-2" alt="Example report photo with a location stamp" />;
/** Semua langkah lengkap, siap dikirim untuk ditinjau petugas. */
export const ArtOfficer = () => <Shot name="officer-3" alt="Example report ready for an officer" />;
/** Pilihan jenis bantuan. */
export const ArtAid = () => <Shot name="aid-2" alt="Example aid type choices" />;
/** Cara pengiriman bantuan. */
export const ArtTruck = () => <Shot name="truck-2" alt="Example aid delivery options" />;
/** Posko: dijanjikan dan sudah disalurkan. */
export const ArtTrack = () => <Shot name="track-2" alt="Example aid status and tracking" />;
