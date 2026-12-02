-- Contoh laporan warga dengan foto asli berlisensi bebas (Wikimedia Commons), untuk memperlihatkan
-- kapan laporan disetujui dan kapan ditolak. Foto disajikan dari /img/reports (photo_path
-- 'reports/sample/<nama>.webp'); detail laporan (waktu, jarak, hasil AI) adalah contoh dan
-- ditandai sample = true. Laporan ditolak hanya tampil publik bila contoh. Jalankan SETELAH 0010.

alter table reports add column if not exists sample boolean not null default false;
alter table reports add column if not exists photo_credit text check (char_length(photo_credit) <= 200);
alter table reports add column if not exists photo_credit_url text check (char_length(photo_credit_url) <= 300);

drop function if exists list_reports(integer);
create function list_reports(p_limit integer default 50)
returns table (
  id uuid, created_at timestamptz, lat double precision, lon double precision, category text, description text,
  photo_path text, status text, satellite_km numeric, exif_km numeric, reporter text, ai_label text,
  ai_confidence numeric, ai_reason text, photo_source text, place text, photo_taken_at timestamptz,
  reviewed_at timestamptz, review_note text, sample boolean, photo_credit text, photo_credit_url text
)
language sql
stable
security definer
set search_path = public
as $$
  select r.id, r.created_at, r.lat, r.lon, r.category, r.description, r.photo_path, r.status, r.satellite_km, r.exif_km,
         case when r.reporter_name is null then null else upper(left(r.reporter_name, 1)) || '.' end,
         r.ai_label, r.ai_confidence, r.ai_reason, r.photo_source, r.place, r.photo_taken_at, r.reviewed_at, r.review_note,
         r.sample, r.photo_credit, r.photo_credit_url
  from reports r
  where r.status <> 'rejected' or r.sample
  order by r.created_at desc
  limit least(greatest(p_limit, 1), 200);
$$;
grant execute on function list_reports(integer) to anon, authenticated;

delete from reports where sample;

insert into reports (created_at, lat, lon, category, description, photo_path, status, satellite_km, exif_km, reporter_name,
                     ai_label, ai_confidence, ai_reason, photo_source, place, photo_taken_at, reviewed_at, review_note,
                     sample, photo_credit, photo_credit_url)
values
  (now() - interval '3 hours', -3.655, 128.190, 'fire', 'Flames climbing the hillside above the road, thick smoke moving towards the houses.',
   'reports/sample/ambon-open-fire.webp', 'verified', 1.2, 0.3, 'Yosef', 'fire', 0.96, 'Open flames and dark smoke in a forested hillside.',
   'camera', 'Maluku', now() - interval '3 hours 5 minutes', now() - interval '2 hours 20 minutes',
   'Flames are clear and a satellite hotspot is 1.2 km away. Passed to BPBD Maluku.',
   true, 'PUSDATIN Kementerian Dalam Negeri, public domain, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Kebakaran_Hutan_Ambon.jpg'),
  (now() - interval '5 hours', 2.170, 117.450, 'fire', 'Small fire on the slope behind the village, smoke rising above the trees.',
   'reports/sample/berau-hillside-fire.webp', 'verified', 2.8, 0.4, 'Mesa', 'fire', 0.91, 'Visible flame at the forest edge with a smoke column.',
   'camera', 'Kalimantan Timur', now() - interval '5 hours 10 minutes', now() - interval '4 hours',
   'Live camera photo, GPS matches the pin, hotspot 2.8 km away. Crew sent from Berau.',
   true, 'Mesa Kala, CC BY 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Forest_Fire_in_Berau.jpg'),
  (now() - interval '7 hours', -2.300, 113.950, 'smoke', 'Peat is smouldering under the fallen trees and the wind keeps spreading the embers.',
   'reports/sample/peat-smoke-embers.webp', 'matched', 0.9, 0.2, 'Deny', 'smoke', 0.93, 'Low smoke over burnt peat with fallen trees.',
   'camera', 'Kalimantan Tengah', now() - interval '7 hours 3 minutes', null, null,
   true, 'DenY Krisbiyantoro, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Out_of_Controls.jpg'),
  (now() - interval '9 hours', -0.280, 109.420, 'smoke', 'White smoke coming out of the peat field next to the canal.',
   'reports/sample/peat-smoulder.webp', 'matched', 3.4, null, 'Pasya', 'smoke', 0.88, 'Smoke rising from dark, burnt peat ground.',
   'gallery', 'Kalimantan Barat', now() - interval '9 hours 40 minutes', null, null,
   true, 'Muhammad Pasya Ramadhan, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Peatland_Forest_fires.jpg'),
  (now() - interval '11 hours', -2.210, 114.000, 'burnt', 'Burnt peat and dead trees after last night''s fire. The ground is still warm.',
   'reports/sample/burnt-peat-trees.webp', 'verified', 4.1, 0.6, 'Andi', 'burnt', 0.90, 'Blackened ground, fallen trunks and light smoke.',
   'camera', 'Kalimantan Tengah', now() - interval '11 hours 2 minutes', now() - interval '9 hours',
   'Burnt area matches a hotspot 4.1 km away. Marked for a cooling check.',
   true, 'DenY Krisbiyantoro, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Batlefield.jpg'),
  (now() - interval '14 hours', -2.250, 113.860, 'smoke', 'Helicopter dropping water on the smoking peat field east of the road.',
   'reports/sample/water-bombing.webp', 'verified', 1.6, 0.5, 'Rina', 'smoke', 0.95, 'Smoke over a peat field with a helicopter dropping water.',
   'camera', 'Kalimantan Tengah', now() - interval '14 hours 4 minutes', now() - interval '13 hours',
   'Confirmed. Water bombing is already under way at this spot.',
   true, 'DenY Krisbiyantoro, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Water_Bombing.jpg'),
  (now() - interval '16 hours', 0.550, 101.900, 'smoke', 'Smoke over the cleared land behind the plantation, no flames seen from here.',
   'reports/sample/smoke-cleared-land.webp', 'pending', 11.8, null, 'Zul', 'smoke', 0.84, 'Smoke over cleared land; no flame visible.',
   'gallery', 'Riau', now() - interval '20 hours', null, null,
   true, 'Zulfadli Adha, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Sesak_Nafasku.jpg'),
  (now() - interval '6 hours', -3.316, 114.590, 'smoke', 'The whole river is covered in smoke this morning, it is hard to breathe.',
   'reports/sample/haze-banjarmasin.webp', 'rejected', 24.7, 0.1, 'Ilham', 'unclear', 0.58, 'Grey haze over a river and bridge; no fire or smoke source in view.',
   'camera', 'Kalimantan Selatan', now() - interval '6 hours 2 minutes', now() - interval '5 hours',
   'Haze only. The nearest hotspot is 24.7 km away, so there is no fire at this spot. Air quality warning sent instead.',
   true, 'Ilham Mufti Laksono, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Kabut_Asap_di_Banjarmasin.jpg'),
  (now() - interval '10 hours', -0.305, 100.369, 'smoke', 'Thick smoke in the town centre, the clock tower is barely visible.',
   'reports/sample/haze-bukittinggi.webp', 'rejected', 38.5, null, 'Rahmat', 'unclear', 0.55, 'Haze over a town square; no flames or smoke source visible.',
   'gallery', 'Sumatera Barat', timestamptz '2019-09-17 09:00+07', now() - interval '9 hours',
   'Photo was taken in 2019, not in the last 48 hours, and the nearest hotspot is 38.5 km away.',
   true, 'Rabmusgttotof, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Kabut_Jam_Gadang_2019.jpg'),
  (now() - interval '12 hours', 2.150, 117.490, 'fire', 'The sky is red over the houses, I think the forest is burning.',
   'reports/sample/haze-sunset.webp', 'rejected', null, 0.2, 'Kala', 'none', 0.81, 'A red sun seen through haze at dusk; no fire on the ground.',
   'camera', 'Kalimantan Timur', now() - interval '12 hours 1 minute', null,
   'Rejected automatically: the AI sees a sunset through haze, not a fire, and no hotspot is within 50 km.',
   true, 'Mesa Kala, CC BY 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Sunset_in_haze,_Berau,_East_Kalimantan.jpg'),
  (now() - interval '20 hours', 2.850, 99.050, 'burnt', 'This forest burned before, please check if it is burning again.',
   'reports/sample/regrown-forest.webp', 'rejected', null, null, 'Butet', 'none', 0.86, 'Green trees and sun glare; no smoke, flame or burnt ground.',
   'gallery', 'Sumatera Utara', null, null,
   'Rejected automatically: no fire, smoke or burnt ground in the photo, and no hotspot is within 50 km.',
   true, 'ButetSinaga, CC BY-SA 4.0, via Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:PEMBAKARAN_ATAU_KEBAKARAN_HUTAN%3F.jpg');
