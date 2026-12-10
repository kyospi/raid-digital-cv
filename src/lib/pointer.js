// Posisi kursor sebagai rasio: -1 (tepi kiri/atas), 0 (tengah layar), 1 (tepi kanan/bawah).
export const pointerRatio = (position, size) => (
  size > 0 ? Math.max(-1, Math.min(1, (position / size) * 2 - 1)) : 0
);
