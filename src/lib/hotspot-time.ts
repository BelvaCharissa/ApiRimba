/** Waktu deteksi (ms) per titik panas, dihitung sekali. Menghindari Date.parse ribuan kali per tick putar ulang. */
const cache = new WeakMap<object, number>();

export function atOf(h: { acquiredAt: string }): number {
  let v = cache.get(h);
  if (v === undefined) {
    v = Date.parse(h.acquiredAt);
    cache.set(h, v);
  }
  return v;
}
