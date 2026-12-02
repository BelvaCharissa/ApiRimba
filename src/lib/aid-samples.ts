import type { PledgeTrack } from './aid';

/**
 * Kode contoh untuk pelacakan bantuan. Dipakai di demo supaya juri bisa mencoba
 * "masukkan kode, lihat hasil" tanpa harus berjanji dulu. Data contoh, bukan warga nyata.
 */
const day = 24 * 3600 * 1000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

export const SAMPLE_PLEDGES: Record<string, PledgeTrack> = {
  'AR-DEC0DE': {
    code: 'AR-DEC0DE',
    created_at: ago(4 * day),
    campaign_key: 'prov:Riau',
    aid_type: 'masks',
    quantity: 500,
    dropoff: 'posko',
    status: 'distributed',
    status_at: ago(0.5 * day),
    status_note: 'Handed to field crews and residents in two villages (sample data).',
    events: [
      { status: 'pledged', note: null, at: ago(4 * day) },
      { status: 'confirmed', note: 'Post confirmed it can take 500 masks.', at: ago(3.6 * day) },
      { status: 'sent', note: null, at: ago(2.5 * day) },
      { status: 'received', note: 'Received at the post.', at: ago(1.2 * day) },
      { status: 'distributed', note: 'Handed to field crews and residents in two villages (sample data).', at: ago(0.5 * day) },
    ],
  },
  'AR-5AFE00': {
    code: 'AR-5AFE00',
    created_at: ago(1.5 * day),
    campaign_key: 'prov:Kalimantan Tengah',
    aid_type: 'water',
    quantity: 300,
    dropoff: 'courier',
    status: 'sent',
    status_at: ago(0.3 * day),
    status_note: 'Courier is on the way (sample data).',
    events: [
      { status: 'pledged', note: null, at: ago(1.5 * day) },
      { status: 'confirmed', note: 'Post confirmed.', at: ago(1.1 * day) },
      { status: 'sent', note: 'Courier is on the way (sample data).', at: ago(0.3 * day) },
    ],
  },
};
