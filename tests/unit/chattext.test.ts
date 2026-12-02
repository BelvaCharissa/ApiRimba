import { describe, expect, it } from 'vitest';
import { parseBlocks, splitFollowups } from '@/components/chat/ChatText';

describe('parseBlocks (format jawaban asisten)', () => {
  it('memisahkan paragraf, poin, dan langkah bernomor', () => {
    const b = parseBlocks('Buka /lapor.\n1. Ambil foto.\n2. Tandai lokasi.\n- Dicek AI.\n* Dicek petugas.');
    expect(b).toEqual([
      { kind: 'p', text: 'Buka /lapor.' },
      { kind: 'ol', items: ['Ambil foto.', 'Tandai lokasi.'] },
      { kind: 'ul', items: ['Dicek AI.', 'Dicek petugas.'] },
    ]);
  });

  it('mengabaikan baris kosong dan tanda judul markdown', () => {
    expect(parseBlocks('## Judul\n\n\nIsi')).toEqual([
      { kind: 'p', text: 'Judul' },
      { kind: 'p', text: 'Isi' },
    ]);
  });
});

describe('splitFollowups (pertanyaan lanjutan)', () => {
  it('memisahkan baris FOLLOWUPS dari jawaban', () => {
    const r = splitFollowups('Buka /lapor.\n1. Ambil foto.\nFOLLOWUPS: Kapan disetujui? | Kenapa ditolak? | Cara cek status?');
    expect(r.body).toBe('Buka /lapor.\n1. Ambil foto.');
    expect(r.followups).toEqual(['Kapan disetujui?', 'Kenapa ditolak?', 'Cara cek status?']);
  });

  it('menyembunyikan baris yang baru setengah mengalir', () => {
    expect(splitFollowups('Jawaban.\nFOLLOW').body).toBe('Jawaban.');
    expect(splitFollowups('Jawaban tanpa saran.').followups).toEqual([]);
  });
});
