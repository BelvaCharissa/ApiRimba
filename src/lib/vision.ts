/**
 * Pemeriksaan foto laporan oleh AI (Gemini, model multimodal): apakah foto benar-benar
 * memperlihatkan api, asap, atau lahan bekas terbakar. Hanya dipanggil di server.
 * Tanpa GEMINI_API_KEY atau bila layanan gagal: null (laporan menunggu petugas).
 */
import { fetchWithTimeout } from '@/lib/data/fallback';

export type AiLabel = 'fire' | 'smoke' | 'burnt' | 'none' | 'unclear';

export interface PhotoCheck {
  label: AiLabel;
  /** 0..1 */
  confidence: number;
  /** Alasan singkat (bahasa Inggris), termasuk penilaian lokasi bila ada. */
  reason: string;
  /** Penilaian gabungan foto + lokasi. */
  verdict: Verdict;
  model: string;
}

export type Verdict = 'likely_real' | 'needs_check' | 'unlikely';

/** Konteks lokasi yang dinilai AI bersama foto. */
export interface PlaceContext {
  province: string | null;
  category: string;
  /** Jarak ke titik panas satelit terdekat 48 jam terakhir (km), null = tidak ada dalam 50 km / tanpa data. */
  satelliteKm: number | null;
  /** Jarak GPS foto ke pin (km), null = tanpa GPS. */
  exifKm: number | null;
  /** Umur foto (jam), null = tidak diketahui. */
  ageHours: number | null;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

const PROMPT = `You check citizen photos sent to a forest and peat fire reporting app in Indonesia.
Look only at the image. Decide what it shows:
- "fire": visible flames or glowing embers outdoors (vegetation, peat, land, forest).
- "smoke": smoke or thick haze rising from land or vegetation, flames not visible.
- "burnt": blackened or charred ground or vegetation after a fire.
- "none": no sign of fire, smoke or burnt land (e.g. people, food, indoor scenes, screenshots, documents, a normal green field, a candle, a stove, a cigarette).
- "unclear": too dark, blurry, or too far away to tell.
Screenshots of other apps, pictures of a screen, cartoons, and stock-looking images should be "none" with a reason that says so.
Then judge the photo TOGETHER with the location facts given below the image, and set "verdict":
- "likely_real": the photo shows fire, smoke or burnt land AND the location supports it (a satellite hotspot or the photo GPS within about 5 km, photo recent).
- "needs_check": the photo shows signs of fire but the location does not confirm it yet (no hotspot nearby, no GPS, or unknown time), or the photo is unclear.
- "unlikely": no fire in the photo, OR only city haze / a sunset / smoke drifting from far away with the nearest hotspot far off, OR the photo is old.
Reply as JSON only: {"label": one of the five, "confidence": number from 0 to 1, "verdict": one of the three, "reason": one short sentence in English describing what you see, "place_reason": one short sentence in English on whether the location fits}.`;

function contextText(c: PlaceContext | undefined): string {
  if (!c) return 'Location facts: none available.';
  const f = (v: number | null, unit: string, none: string) => (v === null ? none : `${Math.round(v * 10) / 10} ${unit}`);
  return [
    'Location facts:',
    `- Province: ${c.province ?? 'unknown'}`,
    `- Reporter says: ${c.category}`,
    `- Nearest NASA satellite hotspot in the last 48 h: ${f(c.satelliteKm, 'km', 'none within 50 km')}`,
    `- Photo GPS distance from the pin: ${f(c.exifKm, 'km', 'no GPS in the photo')}`,
    `- Photo age: ${f(c.ageHours, 'hours', 'unknown')}`,
  ].join('\n');
}

/** Penilaian lokasi tanpa AI (cadangan bila model tidak mengembalikan verdict). */
export function ruleVerdict(label: AiLabel, c: PlaceContext | undefined): Verdict {
  const fireSeen = label === 'fire' || label === 'smoke' || label === 'burnt';
  if (!fireSeen) return label === 'unclear' ? 'needs_check' : 'unlikely';
  if (!c) return 'needs_check';
  if (c.ageHours !== null && c.ageHours > 48) return 'unlikely';
  const near = (c.satelliteKm !== null && c.satelliteKm <= 5) || (c.exifKm !== null && c.exifKm <= 5);
  return near ? 'likely_real' : 'needs_check';
}

export async function checkFirePhoto(bytes: Uint8Array, mime: string, place?: PlaceContext): Promise<PhotoCheck | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const models = [...new Set([process.env.GEMINI_MODEL || 'gemini-flash-lite-latest', 'gemini-flash-latest'])];
  const data = Buffer.from(bytes).toString('base64');
  for (const model of models) {
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data } }, { text: `${PROMPT}\n\n${contextText(place)}` }] }],
            generationConfig: { temperature: 0, maxOutputTokens: 300, responseMimeType: 'application/json' },
          }),
        },
        15000,
      );
      if (!res.ok) continue;
      const json = (await res.json()) as GeminiResponse;
      const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
      const parsed = parseCheck(text);
      if (parsed) {
        const rule = ruleVerdict(parsed.label, place);
        // AI tidak boleh menyetujui yang ditolak aturan lokasi (mis. foto lama atau tanpa api).
        const verdict = rule === 'unlikely' ? 'unlikely' : parsed.verdict === 'likely_real' && rule !== 'likely_real' ? 'needs_check' : (parsed.verdict ?? rule);
        return { ...parsed, verdict, model };
      }
    } catch {
      // coba model berikutnya
    }
  }
  return null;
}

/** Urai jawaban JSON model; toleran terhadap pagar kode atau teks di sekitarnya. */
export function parseCheck(text: string): (Omit<PhotoCheck, 'model' | 'verdict'> & { verdict: Verdict | null }) | null {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const o = JSON.parse(m[0]) as { label?: unknown; confidence?: unknown; reason?: unknown; verdict?: unknown; place_reason?: unknown };
    const labels: AiLabel[] = ['fire', 'smoke', 'burnt', 'none', 'unclear'];
    const label = labels.find((l) => l === o.label);
    if (!label) return null;
    const c = typeof o.confidence === 'number' && Number.isFinite(o.confidence) ? Math.max(0, Math.min(1, o.confidence)) : 0.5;
    const photo = typeof o.reason === 'string' ? o.reason.trim() : '';
    const where = typeof o.place_reason === 'string' ? o.place_reason.trim() : '';
    const reason = [photo, where].filter(Boolean).join(' ').slice(0, 300);
    const verdicts: Verdict[] = ['likely_real', 'needs_check', 'unlikely'];
    const verdict = verdicts.find((v) => v === o.verdict) ?? null;
    return { label, confidence: Math.round(c * 1000) / 1000, reason, verdict };
  } catch {
    return null;
  }
}

/** Foto ditolak langsung bila AI yakin tidak ada tanda api sama sekali. */
export function isClearlyNotFire(c: PhotoCheck | null): boolean {
  return !!c && c.label === 'none' && c.confidence >= 0.7;
}
