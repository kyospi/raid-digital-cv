// Sapuan kuas: beberapa goresan tebal dengan tepi kasar. Bentuknya sudah
// dirender menjadi gambar topeng (public/assets/img/brush.webp), jadi browser
// tidak perlu menjalankan filter SVG; warnanya mengikuti `color` induknya.
export default function Brush() {
  return <span className="brush" aria-hidden="true" />;
}
