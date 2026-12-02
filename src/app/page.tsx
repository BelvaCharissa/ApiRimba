import Link from 'next/link';
import PageGuide, { type GuideGoal } from '@/components/guide/PageGuide';
import FlowSteps from '@/components/landing/FlowSteps';
import { HelpArt, ImpactIcons, PhotoArt } from '@/components/landing/Illustrations';
import LandingHero from '@/components/landing/LandingHero';
import { IconArrowRight, IconCamera, IconFlame, IconHand, IconPin } from '@/components/ui/icons';
import SiteFooter from '@/components/ui/SiteFooter';
import Tip from '@/components/ui/Tip';
import { getT } from '@/lib/i18n-server';

export default async function Home() {
  const t = await getT();

  const problems = [
    { art: <PhotoArt src="/img/guide/wind-turn.webp" alt={t('Simulated fire spread toward three villages, with arrival times', 'Simulasi sebaran api menuju tiga desa, lengkap dengan jam tiba')} pos="50% 50%" />, title: t('The wind turns', 'Angin berbelok'), body: t('A fire can swing to a village within hours.', 'Api bisa berbalik ke desa dalam hitungan jam.') },
    { art: <PhotoArt src="/img/demo-fire.jpg" alt={t('A firefighter hosing smouldering peat in Indonesia', 'Petugas menyiram gambut yang membara di Indonesia')} pos="70% 50%" />, title: t('Peat hides fire', 'Gambut menyimpan api'), body: t('It creeps under shallow firebreaks.', 'Api merambat di bawah sekat yang dangkal.') },
    { art: <PhotoArt src="/img/hero-riau.jpg" alt={t('Satellite view of Riau peatland', 'Citra satelit lahan gambut Riau')} pos="50% 62%" overlay="lines" />, title: t('No way to compare', 'Tanpa pembanding'), body: t('Firebreaks are chosen by guesswork.', 'Sekat dipilih dari kira-kira.') },
  ];

  const steps = [
    { icon: 'satellite' as const, title: t('Open the map', 'Buka peta'), body: t('Every satellite hotspot in Indonesia from the last 72 hours, ranked by priority.', 'Semua titik panas satelit di Indonesia 72 jam terakhir, diurutkan menurut prioritas.'), href: '/coba', cta: t('Open the live map', 'Buka peta langsung') },
    { icon: 'tap' as const, title: t('Tap a hotspot', 'Ketuk titik panas'), body: t('See wind, air quality and the nearest water and fire station, then press Simulate.', 'Lihat angin, kualitas udara, serta sumber air dan damkar terdekat, lalu tekan Simulasikan.') },
    { icon: 'play' as const, title: t('Watch 12 hours', 'Tonton 12 jam'), body: t('Press play or drag the time bar. Change the wind and the fire follows.', 'Tekan putar atau geser bilah waktu. Ubah angin, api ikut berubah.') },
    { icon: 'village' as const, title: t('Villages at risk', 'Desa terancam'), body: t('Each village gets an arrival time and a level: Safe, Watch, Alert or Danger.', 'Tiap desa dapat jam tiba api dan level: Aman, Waspada, Siaga, atau Awas.') },
    { icon: 'firebreak' as const, title: t('Best firebreak', 'Sekat terbaik'), body: t('Three tested lines with start and end coordinates for the crew.', 'Tiga garis teruji dengan koordinat awal dan akhir untuk regu.') },
    { icon: 'brief' as const, title: t('Print the brief', 'Cetak briefing'), body: t('AI writes the priority actions. Save and share the report with the command post.', 'AI menyusun prioritas tindakan. Simpan dan bagikan laporannya ke posko.') },
  ];

  const impact = [
    {
      icon: ImpactIcons.coast(t('Coast', 'Pesisir')),
      title: t('Coasts', 'Pesisir'),
      line: t('Smoke closes ports', 'Asap menutup pelabuhan'),
      more: t(
        'Much of the peat in Riau, South Sumatra and Central Kalimantan lies on low coastal plains, next to fishing villages, river mouths and ports. Smoke from one fire can shut harbours and keep boats ashore.',
        'Sebagian besar gambut di Riau, Sumatera Selatan, dan Kalimantan Tengah ada di dataran rendah pesisir, dekat desa nelayan, muara, dan pelabuhan. Asap dari satu kebakaran bisa menutup pelabuhan dan membuat perahu tidak melaut.',
      ),
    },
    {
      icon: ImpactIcons.carbon(t('Carbon', 'Karbon')),
      title: t('Carbon', 'Karbon'),
      line: t('Stays in the ground', 'Tetap di tanah'),
      more: t(
        'Tropical peat holds far more carbon per hectare than the forest above it. Every simulation estimates the CO₂ a fire would release and how much a firebreak avoids.',
        'Gambut tropis menyimpan karbon per hektare jauh lebih banyak daripada hutan di atasnya. Tiap simulasi memperkirakan CO₂ yang dilepas api dan berapa yang dicegah sekat bakar.',
      ),
    },
    {
      icon: ImpactIcons.people(t('Community', 'Masyarakat')),
      title: t('Communities', 'Masyarakat'),
      line: t('Warned in time', 'Diperingatkan tepat waktu'),
      more: t(
        'Residents report fires with a photo, each village sees when fire may arrive, and donors send exactly what the posts need. No account is needed to report.',
        'Warga melapor api dengan foto, tiap desa tahu kapan api bisa tiba, dan donatur mengirim persis yang dibutuhkan posko. Melapor tidak perlu akun.',
      ),
    },
  ];

  const ai = [
    { icon: ImpactIcons.brief(t('Briefing', 'Briefing')), label: t('Briefing', 'Briefing'), more: t('Gemini turns a simulation into priority actions for the command post.', 'Gemini mengubah hasil simulasi jadi prioritas tindakan untuk posko.') },
    { icon: ImpactIcons.photo(t('Photo check', 'Cek foto')), label: t('Photo check', 'Cek foto'), more: t('Gemini checks each citizen photo for flames, smoke or burnt land before an officer reviews it.', 'Gemini memeriksa foto warga: ada api, asap, atau lahan terbakar, sebelum dicek petugas.') },
    { icon: ImpactIcons.chat(t('Assistant', 'Asisten')), label: t('Assistant', 'Asisten'), more: t('Answers residents’ questions in plain language, with emergency numbers.', 'Menjawab pertanyaan warga dengan bahasa sederhana, lengkap dengan nomor darurat.') },
  ];

  const sdgs = [
    { n: '11', label: t('Sustainable cities and communities', 'Kota dan permukiman berkelanjutan'), why: t('Warns villages early and guides help to the posts that need it.', 'Memperingatkan desa lebih awal dan mengarahkan bantuan ke posko yang membutuhkan.') },
    { n: '13', label: t('Climate action', 'Penanganan perubahan iklim'), why: t('Peat fires release huge amounts of carbon; stopping them early cuts emissions.', 'Kebakaran gambut melepas karbon sangat besar; menghentikannya lebih awal menekan emisi.') },
    { n: '15', label: t('Life on land', 'Ekosistem daratan'), why: t('Protects peat forests and the wildlife that lives in them.', 'Melindungi hutan gambut dan satwa di dalamnya.') },
  ];

  const data = ['NASA FIRMS', 'Open-Meteo', 'OpenStreetMap', 'Esri', 'Gemini', t('Citizen photos', 'Foto warga')];

  const goals: GuideGoal[] = [
    {
      id: 'spread',
      label: t('See how a fire spreads', 'Lihat bagaimana api menjalar'),
      hint: t('Change the wind and watch the next 12 hours.', 'Ubah angin dan lihat 12 jam ke depan.'),
      icon: <IconFlame size={20} />,
      steps: [
        { target: 'home-wind', title: t('1. Pick the wind', '1. Pilih arah angin'), body: t('Tap a direction. The fire leans the way the wind blows, so the result changes at once.', 'Ketuk satu arah. Api condong ke arah angin, jadi hasilnya langsung berubah.') },
        { target: 'home-time', title: t('2. Move through time', '2. Geser waktunya'), body: t('Press play, or drag the bar, to watch the fire grow hour by hour. 2x and 4x speed it up.', 'Tekan putar, atau geser bilahnya, untuk melihat api membesar jam demi jam. 2x dan 4x mempercepat.') },
        { target: 'home-results', title: t('3. Read the result', '3. Baca hasilnya'), body: t('Burned area, the first village the fire reaches, and the evacuation order, all for the hour you chose.', 'Luas terbakar, desa pertama yang kena, dan urutan evakuasi, untuk jam yang Anda pilih.') },
      ],
    },
    {
      id: 'live',
      label: t('Open the live map', 'Buka peta langsung'),
      hint: t('Today’s real satellite hotspots across Indonesia.', 'Titik panas satelit nyata hari ini di seluruh Indonesia.'),
      icon: <IconPin size={20} />,
      steps: [
        { target: 'home-try', title: t('Press this button', 'Tekan tombol ini'), body: t('It signs you in with a demo account, no registration, and opens the live map.', 'Tombol ini masuk dengan akun demo tanpa daftar, lalu membuka peta langsung.') },
        { target: 'nav:/peta', title: t('Or use the menu', 'Atau lewat menu'), body: t('After signing in, "Map & simulation" is always here.', 'Setelah masuk, "Peta & simulasi" selalu ada di sini.') },
      ],
    },
    {
      id: 'report',
      label: t('Report a fire I saw', 'Laporkan api yang saya lihat'),
      hint: t('Send a photo; AI and an officer check it.', 'Kirim foto; AI dan petugas memeriksanya.'),
      icon: <IconCamera size={20} />,
      steps: [
        { target: 'nav:/lapor', title: t('Open "Report"', 'Buka "Lapor"'), body: t('It is in the top menu once you are signed in. Reporting needs a photo; no account is needed to send one.', 'Ada di menu atas setelah Anda masuk. Melapor butuh foto; mengirimnya tidak perlu akun.') },
        { target: 'home-try', title: t('Not signed in yet?', 'Belum masuk?'), body: t('Press "Try the map now" first. It signs you in as a demo user and the menu appears.', 'Tekan "Coba peta sekarang" dulu. Anda masuk sebagai pengguna demo dan menunya muncul.') },
      ],
    },
    {
      id: 'help',
      label: t('Give help to a post', 'Bantu sebuah posko'),
      hint: t('Pledge masks, water or food and track it.', 'Janjikan masker, air, atau makanan dan lacak.'),
      icon: <IconHand size={20} />,
      steps: [
        { target: 'nav:/bantu', title: t('Open "Give help"', 'Buka "Bantu"'), body: t('It shows what each post needs. Pledge goods and get a tracking code. No money moves.', 'Menampilkan kebutuhan tiap posko. Janjikan barang dan dapat kode lacak. Tidak ada uang yang berpindah.') },
        { target: 'home-try', title: t('Not signed in yet?', 'Belum masuk?'), body: t('Press "Try the map now" first to sign in as a demo user.', 'Tekan "Coba peta sekarang" dulu untuk masuk sebagai pengguna demo.') },
      ],
    },
  ];
  return (
    <div className="min-h-dvh overflow-x-hidden bg-paper">
      <LandingHero />

      <div className="bg-paper">
        {/* Masalah */}
        <section className="mx-auto max-w-[1200px] px-4 pb-20 pt-24 sm:px-6" aria-labelledby="masalah">
          <p className="text-sm font-semibold text-forest-800">{t('Why we built it', 'Kenapa dibuat')}</p>
          <h2 id="masalah" className="scroll-mt-6 mt-2 max-w-[720px] text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            {t('Hotspots show where fire is, not where it goes.', 'Titik panas menunjukkan di mana api, bukan ke mana api pergi.')}
          </h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
            {problems.map((p) => (
              <li key={p.title}>
                <div className="overflow-hidden rounded-[20px] shadow-card">{p.art}</div>
                <p className="mt-4 text-xl font-bold text-ink">{p.title}</p>
                <p className="mt-1 text-ink-2">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Cara kerja */}
        <section className="bg-sunken py-24" aria-labelledby="langkah">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <p className="text-sm font-semibold text-forest-800">{t('So here is what ApiRimba does', 'Jadi begini cara ApiRimba bekerja')}</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-6">
              <h2 id="langkah" className="scroll-mt-6 max-w-[560px] text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
                {t('From hotspot to firebreak.', 'Dari titik api ke sekat bakar.')}
              </h2>
              <Link href="/cara-kerja" className="inline-flex items-center gap-2 font-semibold text-forest-800 hover:underline">
                {t('Full explanation', 'Penjelasan lengkap')} <IconArrowRight size={16} />
              </Link>
            </div>
            <div className="mt-12">
              <FlowSteps steps={steps} label={t('Steps', 'Langkah')} />
            </div>
          </div>
        </section>

        {/* Lapor & bantu */}
        <section className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6" aria-label={t('Report and help', 'Lapor dan bantu')}>
          <p className="text-sm font-semibold text-forest-800">{t('Then people act on it', 'Lalu warga bertindak')}</p>
          <h2 className="mt-2 max-w-[760px] text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            {t('Everyone can help.', 'Semua orang bisa membantu.')}
          </h2>
          <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-8">
            {[
              { href: '/lapor', art: <PhotoArt src="/img/demo-fire.jpg" alt={t('A fire seen from the ground', 'Api terlihat dari lapangan')} pos="30% 60%" />, title: t('See a fire? Send a photo.', 'Melihat api? Kirim foto.'), cta: t('Report a fire', 'Lapor api') },
              { href: '/bantu', art: <HelpArt />, title: t('Send what posts need.', 'Kirim yang dibutuhkan posko.'), cta: t('Give help', 'Bantu') },
            ].map((c) => (
              <Link key={c.href} href={c.href} className="group block">
                <div className="overflow-hidden rounded-[24px] shadow-card transition-transform group-hover:-translate-y-1">{c.art}</div>
                <p className="mt-5 text-2xl font-bold text-ink">{c.title}</p>
                <span className="mt-2 inline-flex items-center gap-2 font-semibold text-forest-800">
                  {c.cta} <IconArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Dampak, AI, SDG */}
        <section className="mx-auto max-w-[1200px] px-4 pb-24 sm:px-6" aria-labelledby="tema">
          <p className="text-sm font-semibold text-forest-800">{t('Why it matters beyond one fire', 'Kenapa penting, lebih dari satu kebakaran')}</p>
          <h2 id="tema" className="mt-2 max-w-[760px] text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            {t('Protect peat, protect the coast.', 'Jaga gambut, jaga pesisir.')}
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-3">
            {impact.map((p) => (
              <li key={p.title} className="flex items-center gap-4">
                <span className="size-16 shrink-0 rounded-[20px] bg-card p-3 shadow-card">{p.icon}</span>
                <span>
                  <Tip tip={p.more} className="text-xl font-bold text-ink">
                    {p.title}
                  </Tip>
                  <span className="mt-0.5 block text-ink-2">{p.line}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-5">
            <p className="max-w-[260px] text-lg font-bold leading-snug text-ink">
              {t('AI does the paperwork. A physics model computes the fire.', 'AI mengerjakan administrasi. Model fisika menghitung api.')}
            </p>
            <ul className="flex flex-wrap gap-3">
              {ai.map((a) => (
                <li key={a.label} className="flex items-center gap-3 rounded-full bg-card py-2 pl-2 pr-5 shadow-card">
                  <span className="size-9 rounded-full bg-sunken p-1.5">{a.icon}</span>
                  <Tip tip={a.more} className="font-semibold text-ink">
                    {a.label}
                  </Tip>
                </li>
              ))}
            </ul>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-3" aria-label={t('Sustainable Development Goals', 'Tujuan Pembangunan Berkelanjutan')}>
            {sdgs.map((g) => (
              <li key={g.n} className="flex items-start gap-4 rounded-[20px] bg-card p-4 shadow-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/img/sdg/sdg-${g.n}.svg`} alt={`SDG ${g.n}: ${g.label}`} width={88} height={88} className="size-[88px] shrink-0 rounded-[8px]" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-ink">
                    SDG {g.n}: {g.label}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-ink-2">{g.why}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink-3">{t('SDG icons: United Nations.', 'Ikon SDG: Perserikatan Bangsa-Bangsa.')}</p>
        </section>

        {/* Data */}
        <section id="data" className="mx-auto max-w-[1200px] scroll-mt-6 px-4 pb-20 sm:px-6" aria-labelledby="data-h">
          <h2 id="data-h" className="text-2xl font-bold tracking-tight text-ink">
            {t('Built on open data', 'Dibangun dari data terbuka')}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {data.map((d) => (
              <li key={d} className="rounded-full border border-line-strong px-4 py-1.5 text-sm font-semibold text-ink-2">
                {d}
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-[620px] text-sm text-ink-3">
            {t('A decision aid, not a replacement for people on the ground. Arrival times are rough estimates.', 'Alat bantu keputusan, bukan pengganti orang di lapangan. Jam tiba adalah perkiraan kasar.')}
          </p>
        </section>

        {/* Penutup */}
        <section className="mx-auto max-w-[1200px] px-4 pb-24 sm:px-6">
          <div className="keep-dark flex flex-col items-start justify-between gap-8 rounded-[32px] bg-[#0b1d15] px-6 py-14 text-white sm:px-14 md:flex-row md:items-center">
            <div>
              <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{t('Try it with today’s hotspots.', 'Coba dengan titik panas hari ini.')}</h2>
              <p className="mt-3 text-lg text-white/75">{t('No registration.', 'Tanpa daftar.')}</p>
            </div>
            <Link
              href="/coba"
              className="grad-sun inline-flex h-16 shrink-0 items-center gap-3 rounded-full px-9 text-lg font-extrabold shadow-float transition-[filter,transform] hover:brightness-105 active:translate-y-px"
            >
              {t('Open the map', 'Buka peta')} <IconArrowRight size={22} />
            </Link>
          </div>
        </section>
        <SiteFooter />
      </div>

      <PageGuide id="beranda" title={t('Getting started', 'Mulai di sini')} goals={goals} />
    </div>
  );
}
