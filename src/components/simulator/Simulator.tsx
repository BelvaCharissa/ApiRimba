'use client';

import type { Map as MlMap } from 'maplibre-gl';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import WindParticles from '@/components/map/WindParticles';
import { PlanLegend, PlanNarration, PlanScrubber } from '@/components/response/PlanHud';
import { useResponsePlans } from '@/components/response/useResponsePlans';
import { IconChevronLeft, IconChevronRight, IconClose, IconFlame, IconPrint, IconSplit, IconTarget, IconWind } from '@/components/ui/icons';
import { Segmented, Spinner } from '@/components/ui/primitives';
import SiteHeader from '@/components/ui/SiteHeader';
import { compass, nf } from '@/lib/format';
import { BREAK_LABELS, ignitionCellsAt } from '@/lib/geo';
import { fireStepForArea, planFrame } from '@/lib/response/frame';
import { type HotspotsResponse, ScenarioSlug } from '@/lib/schemas';
import { useSim } from '@/stores/simStore';
import ControlPanel from './ControlPanel';
import LayersMenu from './LayersMenu';
import Legend from './Legend';
import { useSmoke } from './useSmoke';
import ResultsPanel from './ResultsPanel';
import TimeScrubber from './TimeScrubber';
import { useSimRunner } from './useSimRunner';
import PageGuide from '@/components/guide/PageGuide';
import { t } from '@/lib/i18n';

const PlanOverlay = dynamic(() => import('@/components/response/PlanOverlay'), { ssr: false });

const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => <div className="skeleton absolute inset-0" />,
});

function WindChip({ onClick }: { onClick: () => void }) {
  const windMs = useSim((s) => s.windMs);
  const from = useSim((s) => s.windFromDeg);
  const running = useSim((s) => s.running);
  return (
    <button
      onClick={onClick}
      title={t('Change the wind in the Conditions panel', 'Ubah angin di panel Kondisi')}
      className="flex h-10 items-center gap-2 rounded-full glass px-4 text-sm shadow-float transition-colors hover:bg-white/10"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" style={{ transform: `rotate(${(from + 180) % 360}deg)` }} aria-hidden="true">
        <path d="M8 1 13 12 8 9.5 3 12z" fill="#7cc7ee" />
      </svg>
      <span className="num font-semibold">{nf(windMs)} m/s</span>
      <span className="text-text-secondary">{t('from the', 'dari')} {compass(from)}</span>
      <span className="hidden text-sun md:inline">· {t('Change', 'Ubah')}</span>
      {running && (
        <span className="ml-1 flex items-center gap-1.5 text-text-secondary" role="status">
          <Spinner size={14} /> {t('Calculating', 'Menghitung')}
        </span>
      )}
    </button>
  );
}

function PanelHeader({ title, onClose, side }: { title: string; onClose: () => void; side: 'left' | 'right' }) {
  return (
    <div className="sticky -top-4 z-10 -mx-4 -mt-4 mb-4 flex items-center justify-between border-b border-line-dark bg-paper/95 px-4 py-3 backdrop-blur">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <button
        onClick={onClose}
        className="flex h-8 items-center gap-1 rounded-full px-2.5 text-sm font-semibold text-text-secondary transition-colors hover:bg-white/10 hover:text-text-primary"
        aria-label={t(`Hide the ${title} panel`, `Sembunyikan panel ${title}`)}
      >
        {side === 'left' ? <IconChevronLeft size={16} /> : null}
        {t('Hide', 'Sembunyikan')}
        {side === 'right' ? <IconChevronRight size={16} /> : null}
      </button>
    </div>
  );
}

type SheetTab = 'kondisi' | 'dampak' | 'sekat' | 'respons' | 'briefing';

function useWidth() {
  const [w, setW] = useState(1440);
  useEffect(() => {
    const up = () => setW(window.innerWidth);
    up();
    window.addEventListener('resize', up);
    return () => window.removeEventListener('resize', up);
  }, []);
  return w;
}

export default function Simulator() {
  const params = useSearchParams();
  const router = useRouter();
  const runner = useSimRunner();
  const s = useSim();
  const width = useWidth();
  const [map, setMap] = useState<MlMap | null>(null);
  const [mapB, setMapB] = useState<MlMap | null>(null);
  const [lowPower, setLowPower] = useState(false);
  const [sheet, setSheet] = useState<SheetTab>('dampak');
  const [sheetOpenRaw, setSheetOpen] = useState(false);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const syncing = useRef(false);
  const [refreshingHot, setRefreshingHot] = useState(false);
  const planMode = s.tab === 'respons' && !s.compare;
  const { set: planSet, plan } = useResponsePlans(s.tab === 'respons');
  const siagaIds = useMemo(() => new Set((planSet?.units ?? []).filter((u) => u.status === 'siaga').map((u) => u.id)), [planSet]);
  const frame = useMemo(
    () => (planMode && plan && planSet ? planFrame(plan, planSet.units, Math.min(s.planTime, plan.endH), siagaIds) : null),
    [planMode, plan, planSet, s.planTime, siagaIds],
  );
  // Saat memilih titik api, lembar bawah otomatis tertutup agar peta bisa diklik.
  const sheetOpen = sheetOpenRaw && !s.pickIgnition;

  const desktopLeft = width >= 1024 && leftOpen && !s.compare;
  const desktopRight = width >= 1280 && rightOpen;
  const padding = useMemo(
    () =>
      width >= 1024
        ? { left: desktopLeft ? 352 : 16, right: desktopRight ? 412 : 16, top: 64, bottom: 110 }
        : { left: 0, right: 0, top: 48, bottom: 140 },
    [width, desktopLeft, desktopRight],
  );

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), m.length > 120 ? 9000 : 5000);
  };

  // Muat skenario. Kembali dari laporan: bila hasil masih ada di memori, lanjutkan tanpa reset.
  // Tautan dengan parameter (angin, arah, kering, api, sekat) mengembalikan konfigurasi yang sama.
  useEffect(() => {
    const parsed = ScenarioSlug.safeParse(params.get('scenario') ?? 'riau');
    const slug = parsed.success ? parsed.data : 'riau';
    const st = useSim.getState();
    const lokasi = params.get('lokasi')?.split(',').map(Number);
    (async () => {
      try {
        // Area langsung: titik panas mana pun di Indonesia, dibangun dari data nyata.
        if (lokasi && lokasi.length === 2 && lokasi.every(Number.isFinite)) {
          const [lat, lon] = lokasi;
          const key = params.toString();
          if (st.slug === 'live' && st.liveKey === key && st.baseline) {
            await runner.resume();
            return;
          }
          const ignitions = (params.get('api') ?? `${lon},${lat}`)
            .split(';')
            .map((p) => p.split(',').map(Number) as [number, number])
            .filter((p) => p.length === 2 && p.every(Number.isFinite))
            .slice(0, 12);
          await runner.loadLiveArea({ key, lat, lon, ignitions, province: params.get('prov') ?? 'Indonesia' });
          if (useSim.getState().liveKey !== key) return;
          // Offline dan citra lokasi ini belum tersimpan: hasil memakai lahan "semak" tanpa desa, jadi beri tahu.
          if (!navigator.onLine && useSim.getState().scenario?.live?.landcover === 'none') {
            showToast(
              t(
                'Offline: imagery for this hotspot was not saved yet, so land cover and villages are missing and the result is rough. Sample areas Riau, Kalteng and Sumsel work fully offline.',
                'Offline: citra titik panas ini belum tersimpan, jadi tutupan lahan dan desa tidak ada dan hasilnya kasar. Wilayah contoh Riau, Kalteng, dan Sumsel bisa dipakai penuh saat offline.',
              ),
            );
          }
          if (params.get('tab') === 'respons') useSim.getState().set({ tab: 'respons' });
          await runner.run();
          return;
        }
        if (st.scenario?.slug === slug && st.baseline) {
          await runner.resume();
          return;
        }
        await runner.loadScenario(slug);
        const sc = useSim.getState().scenario;
        const num = (k: string, min: number, max: number) => {
          const v = Number(params.get(k));
          return params.has(k) && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined;
        };
        const patch: Partial<ReturnType<typeof useSim.getState>> = {};
        const windMs = num('angin', 0, 20);
        const windFromDeg = num('arah', 0, 359);
        const dryness = num('kering', 0, 1);
        if (windMs !== undefined) patch.windMs = windMs;
        if (windFromDeg !== undefined) patch.windFromDeg = windFromDeg;
        if (dryness !== undefined) patch.dryness = dryness;
        const api = params.get('api')?.split(',').map(Number);
        if (sc && api && api.length === 2 && api.every(Number.isFinite)) {
          const cells = ignitionCellsAt(sc.grid, sc.fuelClass, api[0], api[1]);
          if (cells) patch.ignitions = cells;
        }
        if (params.get('tab') === 'respons') patch.tab = 'respons';
        useSim.getState().set(patch);
        await runner.run();
        const rank = Number(params.get('sekat'));
        if (rank >= 1 && rank <= 3) {
          await runner.recommend();
          if (useSim.getState().recommendations.some((r) => r.rank === rank)) await runner.applyBreak(rank);
        }
      } catch {
        useSim.getState().set({ liveStep: null, loading: false });
        showToast(
          navigator.onLine
            ? t('The simulation failed to load. Reload the page.', 'Simulasi gagal dimuat. Muat ulang halaman.')
            : t(
                'Offline: this area was not saved on this device yet. Sample areas Riau, Kalteng and Sumsel work offline.',
                'Offline: area ini belum tersimpan di perangkat. Wilayah contoh Riau, Kalteng, dan Sumsel bisa dipakai saat offline.',
              ),
        );
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // Mode rencana: animasi api biasa dijeda; animasi rencana berhenti saat keluar.
  useEffect(() => {
    if (planMode) useSim.getState().set({ playing: false });
    else useSim.getState().set({ planPlaying: false });
  }, [planMode]);

  const { areaHotspots } = runner;
  const refreshHotspots = useCallback(async () => {
    const st = useSim.getState();
    if (st.demoMode) return;
    setRefreshingHot(true);
    try {
      if (st.slug === 'live' && st.scenario) {
        const hot = await areaHotspots(st.scenario.bbox);
        if (hot && useSim.getState().slug === 'live') useSim.getState().set({ hotspots: hot });
        return;
      }
      const res = await fetch(`/api/hotspots?scenario=${st.slug}&days=1`, { cache: 'no-store' });
      if (res.ok) {
        const hot = (await res.json()) as HotspotsResponse;
        if (useSim.getState().slug === st.slug) useSim.getState().set({ hotspots: hot });
      }
    } catch {
      // tetap memakai data terakhir
    } finally {
      setRefreshingHot(false);
    }
  }, [areaHotspots]);

  // Cuaca langsung diperbarui tiap 30 menit selama simulator terbuka (prakiraan ikut bergeser).
  const { refreshWeather } = runner;
  useEffect(() => {
    const id = setInterval(() => void refreshWeather(), 30 * 60 * 1000);
    const onVisible = () => {
      const w = useSim.getState().weather;
      if (document.visibilityState === 'visible' && w && Date.now() - Date.parse(w.fetchedAt) > 30 * 60 * 1000) void refreshWeather();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refreshWeather]);

  // Pantau titik panas langsung tiap 10 menit selama tab Respons terbuka.
  useEffect(() => {
    if (!planMode) return;
    const id = setInterval(() => void refreshHotspots(), 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [planMode, refreshHotspots]);

  // Offline: otomatis memakai data cadangan (tanpa saklar "Mode Demo" yang membingungkan).
  // Saat kembali online, data langsung dipakai lagi (cuaca dan titik panas diperbarui).
  const offlineDemo = useRef(false);
  useEffect(() => {
    const up = () => {
      setOnline(navigator.onLine);
      if (!navigator.onLine) {
        if (!useSim.getState().demoMode) offlineDemo.current = true;
        useSim.getState().set({ demoMode: true });
      } else if (offlineDemo.current) {
        offlineDemo.current = false;
        useSim.getState().set({ demoMode: false });
        void refreshWeather();
        void refreshHotspots();
      }
    };
    up();
    window.addEventListener('online', up);
    window.addEventListener('offline', up);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', up);
    };
  }, [refreshWeather, refreshHotspots]);

  useEffect(() => {
    if (!s.pickIgnition) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && useSim.getState().set({ pickIgnition: false });
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [s.pickIgnition]);

  // Kamera dua peta tersinkron pada mode bandingkan.
  useEffect(() => {
    if (!map || !mapB || !s.compare) return;
    mapB.jumpTo({ center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() });
    const link = (from: MlMap, to: MlMap) => () => {
      if (syncing.current) return;
      syncing.current = true;
      to.jumpTo({ center: from.getCenter(), zoom: from.getZoom(), bearing: from.getBearing(), pitch: from.getPitch() });
      syncing.current = false;
    };
    const a = link(map, mapB);
    const b = link(mapB, map);
    map.on('move', a);
    mapB.on('move', b);
    return () => {
      map.off('move', a);
      mapB.off('move', b);
    };
  }, [map, mapB, s.compare]);

  const onScenario = (slug: ScenarioSlug) => {
    if (s.appliedRank !== null && !window.confirm(t('The applied firebreak is not saved. Switch area?', 'Sekat yang diterapkan belum disimpan. Ganti wilayah?'))) return;
    useSim.getState().set({ scenario: null, baseline: null });
    router.replace(`/peta?scenario=${slug}`, { scroll: false });
  };

  const onWind = useCallback(
    (p: { windMs?: number; windFromDeg?: number; dryness?: number }) => {
      useSim.getState().set(p);
      runner.onWindChanged();
    },
    [runner],
  );

  const resetView = () => {
    if (!map || !s.scenario) return;
    map.flyTo({ center: s.scenario.center, zoom: 11.9, pitch: 50, bearing: -15, duration: 1200, padding });
  };

  const narrow = width < 1280;
  const flyToBreak = (rank: number) => {
    const r = useSim.getState().recommendations.find((x) => x.rank === rank);
    if (!map || !r) return;
    const [a, b] = r.line.coordinates;
    map.easeTo({ center: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], zoom: 12.4, duration: 900, padding });
  };

  const onShowBreak = (rank: number) => {
    if (useSim.getState().appliedRank === null) useSim.getState().set({ activeRank: rank });
    if (narrow) setSheetOpen(false);
    flyToBreak(rank);
  };

  const onApply = async (rank: number | null) => {
    if (rank !== null) {
      useSim.getState().set({ activeRank: rank });
      if (narrow) setSheetOpen(false);
      flyToBreak(rank);
      showToast(
        t(
          `Firebreak ${BREAK_LABELS[rank - 1]} applied. The coloured line on the map shows where it goes (point ${BREAK_LABELS[rank - 1]}1 to ${BREAK_LABELS[rank - 1]}2).`,
          `Sekat ${BREAK_LABELS[rank - 1]} diterapkan. Garis berwarna di peta menunjukkan lokasinya (titik ${BREAK_LABELS[rank - 1]}1 ke ${BREAK_LABELS[rank - 1]}2).`,
        ),
      );
    }
    await runner.applyBreak(rank);
    if (rank !== null) document.getElementById(`sekat-card-${rank}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const onFocusVillage = (name: string) => {
    const v = s.scenario?.villages.find((x) => x.name === name);
    if (!map || !v) return;
    if (narrow) setSheetOpen(false);
    map.flyTo({ center: [v.lon, v.lat], zoom: 13, duration: 1000, padding });
  };

  const onPick = (lon: number, lat: number) => {
    const sc = useSim.getState().scenario;
    if (!sc) return;
    const cells = ignitionCellsAt(sc.grid, sc.fuelClass, lon, lat);
    if (!cells) {
      showToast(t('Pick a point inside the simulation box (dashed line), not on a river.', 'Pilih titik di dalam kotak area simulasi (garis putus-putus) dan bukan di sungai.'));
      return;
    }
    useSim.getState().set({ ignitions: cells, pickIgnition: false });
    showToast(t('Ignition point moved. The simulation restarts from hour 0.', 'Titik awal api dipindah. Simulasi dijalankan ulang dari jam 0.'));
    void runner.onIgnitionChanged();
  };

  const onResetIgnition = () => {
    useSim.getState().set({ ignitions: null, pickIgnition: false });
    void runner.onIgnitionChanged();
  };

  const onRecommend = async () => {
    useSim.getState().set({ tab: 'sekat' });
    await runner.recommend();
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const id = await runner.save();
      router.push(`/report/${id}?baru=1`);
    } catch {
      showToast(t('The report could not be saved. Check your connection and try again.', 'Laporan gagal disimpan. Periksa koneksi lalu coba lagi.'));
      setSaving(false);
    }
  };

  const main = s.compare ? s.baseline : (s.withBreak ?? s.baseline);
  const smoke = useSmoke(planMode ? s.baseline : main);
  const planStep = planMode && frame && s.baseline ? fireStepForArea(s.baseline.burnedByStep, frame.areaKm2) : null;
  const lokasiParam = params.get('lokasi')?.split(',').map(Number);
  const focus: [number, number] | null =
    lokasiParam && lokasiParam.length === 2 && lokasiParam.every(Number.isFinite) ? [lokasiParam[1], lokasiParam[0]] : null;
  const mapCommon = {
    focus,
    scenario: s.scenario,
    timeStep: planStep ?? s.timeStep,
    layers: s.layers,
    hotspots: s.hotspots?.items ?? [],
    recommendations: s.recommendations,
    activeRank: s.activeRank,
    ignitionCells: s.ignitions ?? undefined,
    ignitionCustom: s.ignitions !== null,
    pickMode: s.pickIgnition,
    onPick,
  };
  const resultsProps = {
    onRecommend,
    onApply,
    onShowBreak,
    onFocusVillage,
    onBriefing: runner.makeBriefing,
    onSave,
    saving,
    planSet,
    plan,
    onRefreshHotspots: () => void refreshHotspots(),
    refreshingHotspots: refreshingHot,
  };
  const particles = (m: MlMap | null) => (
    <WindParticles
      windMs={s.windMs}
      windFromDeg={s.windFromDeg}
      enabled={s.layers.particles}
      map={m}
      count={lowPower ? 400 : 700}
      onLowFps={() => {
        if (!lowPower) setLowPower(true);
      }}
    />
  );

  const leftEdge = desktopLeft ? 'lg:left-[352px]' : 'lg:left-4';
  const rightEdge = desktopRight ? 'xl:right-[412px]' : 'xl:right-4';

  return (
    <div className="theme-sim flex h-dvh flex-col overflow-hidden">
      <div className="grad-canopy-soft border-b border-line">
        <SiteHeader />
      </div>
      {!online && (
        <div className="bg-bg-elevated px-4 py-2 text-center text-sm" role="status">
          {t(
            'You are offline. The simulation still runs on this device with the backup data; fire reports are saved and sent when the signal returns.',
            'Anda sedang offline. Simulasi tetap berjalan di perangkat dengan data cadangan; laporan api disimpan dan dikirim saat sinyal kembali.',
          )}
        </div>
      )}
      <main className={`sim-map relative min-h-0 flex-1 ${desktopRight ? 'right-open' : ''}`}>
        {/* Peta */}
        <div className={`absolute inset-y-0 left-0 right-0 ${s.compare ? `grid grid-cols-2 gap-px bg-line-dark ${desktopRight ? 'xl:right-[412px]' : ''}` : ''}`}>
          <div data-guide="sim-map" className="relative h-full">
            <MapView
              {...mapCommon}
              result={planMode ? s.baseline : main}
              appliedRank={s.compare ? null : s.appliedRank}
              showBreaks={!s.compare}
              onMap={setMap}
              padding={s.compare ? undefined : padding}
              smoke={smoke}
            />
            {particles(map)}
            {planMode && planSet && plan && frame && <PlanOverlay map={map} set={planSet} plan={plan} frame={frame} padding={padding} />}
            {s.compare && (
              <p className="num absolute left-1/2 top-16 z-20 -translate-x-1/2 whitespace-nowrap rounded-full glass px-4 py-2 text-sm font-semibold shadow-float">
                {t('No firebreak', 'Tanpa sekat')}: {nf(s.baseline?.burnedKm2 ?? 0)} km²
              </p>
            )}
          </div>
          {s.compare && (
            <div className="relative h-full">
              <MapView {...mapCommon} result={s.withBreak} appliedRank={s.appliedRank} onMap={setMapB} showControls={false} autoFly={false} />
              {particles(mapB)}
              <p className="num absolute left-1/2 top-16 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-text-primary px-4 py-2 text-sm font-semibold text-bg-base shadow-float">
                {t('With firebreak', 'Dengan Sekat')} {s.appliedRank ? BREAK_LABELS[s.appliedRank - 1] : ''}: {nf(s.withBreak?.burnedKm2 ?? 0)} km²
              </p>
            </div>
          )}
        </div>

        {/* Bar atas: angin, lapisan, tampilan awal (juga di mode bandingkan) */}
        <div className={`absolute left-4 right-4 top-4 z-20 flex flex-wrap items-start justify-center gap-2 ${leftEdge} ${rightEdge}`}>
          <div className="hidden sm:block">
            <WindChip
              onClick={() => {
                if (width >= 1024) {
                  setLeftOpen(true);
                  if (s.compare) s.set({ compare: false });
                } else {
                  setSheet('kondisi');
                  setSheetOpen(true);
                }
              }}
            />
          </div>
          <Link
            href="/peta"
            className="flex h-10 items-center gap-1.5 rounded-full glass px-4 text-sm font-semibold shadow-float transition-colors hover:bg-white/10"
            title={t('Back to the Indonesia hotspot map', 'Kembali ke peta titik panas se-Indonesia')}
          >
            <IconChevronLeft size={16} /> {t('National map', 'Peta nasional')}
          </Link>
          <LayersMenu />
          <button
            onClick={resetView}
            className="flex h-10 items-center gap-2 rounded-full glass px-4 text-sm font-semibold shadow-float transition-colors hover:bg-white/10"
            title={t('Back to the starting view of the simulation area', 'Kembali ke tampilan awal area simulasi')}
          >
            <IconTarget size={18} /> <span className="hidden md:inline">{t('Reset view', 'Tampilan awal')}</span>
          </button>
          <PageGuide
            id="simulator"
            buttonClassName="h-10 !py-0"
            title={t('Using the simulator', 'Memakai simulator')}
            goals={[
              {
                id: 'run',
                label: t('Understand what I am seeing', 'Pahami yang sedang saya lihat'),
                hint: t('The map, the time bar and the colours.', 'Peta, bilah waktu, dan warnanya.'),
                icon: <IconFlame size={20} />,
                steps: [
                  { target: 'sim-map', title: t('The fire starts at the marker', 'Api dimulai dari penanda'), body: t('The marker is the ignition point, on the hotspot you chose. The dashed box is the 16 x 16 km area being simulated.', 'Penanda adalah titik awal api, tepat di titik panas yang Anda pilih. Kotak garis putus-putus adalah area simulasi 16 x 16 km.') },
                  { target: 'sim-time', title: t('Play the 12 hours', 'Putar 12 jam'), body: t('Press play or drag the bar to any hour. Yellow = flaming, red = smouldering peat, purple = chance of burning.', 'Tekan putar atau geser bilah ke jam mana pun. Kuning = menyala, merah = gambut membara, ungu = peluang terbakar.') },
                  { target: 'sim-results', title: t('Villages and their level', 'Desa dan levelnya'), body: t('Each village shows when the fire arrives: Safe, Watch, Alert or Danger.', 'Tiap desa menunjukkan kapan api tiba: Aman, Waspada, Siaga, atau Awas.') },
                ],
              },
              {
                id: 'wind',
                label: t('Change the wind', 'Ubah angin'),
                hint: t('If the wind on the ground is different.', 'Bila angin di lapangan berbeda.'),
                icon: <IconWind size={20} />,
                steps: [
                  { target: 'sim-conditions', title: t('Open the conditions panel', 'Buka panel kondisi'), body: t('Set wind speed, direction and peat dryness here. The fire is recalculated right away.', 'Atur kecepatan angin, arah, dan kekeringan gambut di sini. Api dihitung ulang seketika.') },
                  { target: 'sim-map', title: t('Watch the spread turn', 'Lihat sebaran berbelok'), body: t('The fire leans the way the wind blows. Compare the shape before and after.', 'Api condong ke arah angin. Bandingkan bentuknya sebelum dan sesudah.') },
                ],
              },
              {
                id: 'break',
                label: t('Find the best firebreak', 'Cari sekat bakar terbaik'),
                hint: t('Three tested lines, with and without.', 'Tiga garis teruji, dengan dan tanpa.'),
                icon: <IconSplit size={20} />,
                steps: [
                  { target: 'sim-results', title: t('Open the "Breaks" tab', 'Buka tab "Sekat"'), body: t('Three tested firebreak lines with end-point coordinates (A1, A2). The best one saves the most area.', 'Tiga garis sekat teruji dengan koordinat ujung (A1, A2). Yang terbaik menyelamatkan area terluas.') },
                  { target: 'sim-results', title: t('Apply one to compare', 'Terapkan satu untuk membandingkan'), body: t('The map then shows the fire with and without the break, so you can see the difference.', 'Peta lalu menampilkan api dengan dan tanpa sekat, jadi bedanya terlihat.') },
                ],
              },
              {
                id: 'report',
                label: t('Print a briefing for the post', 'Cetak briefing untuk posko'),
                hint: t('AI writes priorities; save a report.', 'AI menyusun prioritas; simpan laporan.'),
                icon: <IconPrint size={20} />,
                steps: [
                  { target: 'sim-results', title: t('Open the "Brief" tab', 'Buka tab "Brief"'), body: t('AI writes the priority actions. Save the report to print it or share the link with the command post.', 'AI menyusun prioritas tindakan. Simpan laporan untuk dicetak atau bagikan tautannya ke posko.') },
                ],
              },
            ]}
          />
          {s.compare && (
            <button
              onClick={() => s.set({ compare: false })}
              className="flex h-10 items-center gap-2 rounded-full bg-text-primary px-4 text-sm font-semibold text-bg-base shadow-float"
            >
              <IconClose size={16} /> {t('Close comparison', 'Tutup perbandingan')}
            </button>
          )}
        </div>

        {/* Membangun area langsung */}
        {s.liveStep && (
          <div role="status" className="absolute left-1/2 top-1/2 z-40 w-[min(420px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[20px] glass p-5 text-center shadow-float">
            <Spinner size={22} />
            <p className="mt-3 text-[15px] font-semibold">{t('Preparing the simulation at the hotspot', 'Menyiapkan simulasi di lokasi titik panas')}</p>
            <p className="mt-1 text-sm text-text-secondary">{s.liveStep}...</p>
          </div>
        )}

        {/* Mode pilih titik api */}
        {s.pickIgnition && (
          <div className="grad-sun absolute left-1/2 top-[68px] z-30 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 pl-4 pr-2 text-sm font-semibold shadow-float">
            <IconFlame size={16} /> {t('Click the map to start the fire there', 'Klik lokasi di peta untuk memulai api')}
            <button onClick={() => s.set({ pickIgnition: false })} className="rounded-full bg-black/10 px-3 py-1 hover:bg-black/20">
              {t('Cancel', 'Batal')}
            </button>
          </div>
        )}

        {/* Panel kiri: kondisi */}
        {desktopLeft && (
          <aside
            data-guide="sim-conditions"
            aria-label={t('Simulation conditions', 'Kondisi simulasi')}
            className="absolute bottom-[112px] left-4 top-4 z-20 hidden w-80 overflow-y-auto rounded-[24px] glass p-4 shadow-float lg:block"
          >
            <PanelHeader title={t('Conditions', 'Kondisi')} side="left" onClose={() => setLeftOpen(false)} />
            <ControlPanel onScenario={onScenario} onWind={onWind} onResetIgnition={onResetIgnition} />
          </aside>
        )}
        {!desktopLeft && !s.compare && (
          <button
            onClick={() => setLeftOpen(true)}
            className="absolute left-4 top-4 z-20 hidden h-10 items-center gap-1.5 rounded-full glass px-4 text-sm font-semibold shadow-float hover:bg-white/10 lg:flex"
          >
            {t('Conditions', 'Kondisi')} <IconChevronRight size={16} />
          </button>
        )}

        {/* Panel kanan: hasil */}
        {desktopRight && (
          <aside
            data-guide="sim-results"
            aria-label={t('Simulation results', 'Hasil simulasi')}
            className="absolute bottom-[112px] right-4 top-4 z-20 hidden w-[380px] overflow-y-auto rounded-[24px] glass p-4 shadow-float xl:block"
          >
            <PanelHeader title={t('Results', 'Hasil')} side="right" onClose={() => setRightOpen(false)} />
            <ResultsPanel {...resultsProps} />
          </aside>
        )}
        {!desktopRight && (
          <button
            onClick={() => setRightOpen(true)}
            className="absolute right-4 top-4 z-20 hidden h-10 items-center gap-1.5 rounded-full glass px-4 text-sm font-semibold shadow-float hover:bg-white/10 xl:flex"
          >
            <IconChevronLeft size={16} /> {t('Results', 'Hasil')}
          </button>
        )}

        {/* Narasi rencana respons */}
        {planMode && plan && frame && (
          <div className={`absolute left-4 top-[68px] z-20 hidden md:block ${leftEdge}`}>
            <PlanNarration plan={plan} frame={frame} />
          </div>
        )}

        {/* Legenda */}
        <div className={`absolute bottom-[112px] left-4 z-10 hidden lg:block ${leftEdge}`}>
          {planMode ? <PlanLegend /> : <Legend />}
        </div>

        {/* Bilah waktu */}
        <div data-guide="sim-time" className={`absolute bottom-4 left-4 right-4 z-20 hidden rounded-[24px] glass px-4 py-3 shadow-float lg:block ${leftEdge} ${rightEdge}`}>
          {planMode && plan ? <PlanScrubber plan={plan} /> : <TimeScrubber disabled={!s.baseline} />}
        </div>

        {/* Seluler & tablet: lembar bawah */}
        <div className="absolute inset-x-0 bottom-0 z-30 xl:hidden">
          <div className="mx-3 mb-2 rounded-[20px] glass px-3 py-2 shadow-float lg:hidden">
            {planMode && plan ? <PlanScrubber plan={plan} /> : <TimeScrubber disabled={!s.baseline} />}
          </div>
          <div className="rounded-t-[20px] glass px-3 pb-2 pt-3">
            <div className="flex items-center gap-2 pr-16">
              <Segmented
                label={t('Panel section', 'Bagian panel')}
                value={sheet}
                onChange={(v) => {
                  setSheet(v);
                  setSheetOpen(true);
                  if (v !== 'kondisi') s.set({ tab: v });
                }}
                options={[
                  { value: 'kondisi' as const, label: t('Setup', 'Kondisi') },
                  { value: 'dampak' as const, label: t('Impact', 'Dampak') },
                  { value: 'sekat' as const, label: t('Breaks', 'Sekat') },
                  { value: 'respons' as const, label: t('Response', 'Respons') },
                  { value: 'briefing' as const, label: t('Brief', 'Brief') },
                ]}
                className="min-w-0 flex-1"
              />
              {sheetOpen && (
                <button
                  onClick={() => setSheetOpen(false)}
                  className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-bg-elevated px-3 text-sm font-semibold"
                  aria-label={t('Close panel', 'Tutup panel')}
                >
                  <IconClose size={16} /> {t('Close', 'Tutup')}
                </button>
              )}
            </div>
            {!sheetOpen && <p className="py-1.5 text-center text-xs text-text-muted">{t('Pick a tab above to open the panel', 'Pilih tab di atas untuk membuka panel')}</p>}
            {sheetOpen && (
              <div className="mt-3 max-h-[50dvh] overflow-y-auto pb-4">
                {sheet === 'kondisi' ? (
                  <ControlPanel onScenario={onScenario} onWind={onWind} onResetIgnition={onResetIgnition} />
                ) : (
                  <ResultsPanel hideTabs {...resultsProps} />
                )}
              </div>
            )}
          </div>
        </div>

        {toast && (
          <div role="status" className="absolute bottom-32 left-1/2 z-50 w-[min(440px,calc(100%-32px))] -translate-x-1/2 rounded-[12px] bg-text-primary px-4 py-3 text-sm font-medium text-bg-base shadow-float">
            {toast}
          </div>
        )}
      </main>
    </div>
  );
}
