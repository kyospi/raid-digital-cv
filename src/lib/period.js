// Teks masa sebuah riwayat.
// - { period }: teks bebas dua bahasa, dipakai apa adanya (mis. "Mar – Agu 2026").
// - { start, end }: rentang tahun; end null = masih berjalan ("2020 – sekarang").
// - { year }: satu tahun saja.
// `t` memilih bahasa untuk teks dua bahasa.
export const period = (item, present, t = (value) => value) => {
  if (item.period) return t(item.period);
  return item.start !== undefined ? `${item.start} – ${item.end ?? present}` : String(item.year);
};
