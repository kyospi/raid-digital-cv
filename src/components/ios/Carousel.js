// Deretan kartu. HP dan tablet: digeser menyamping dengan snap, kartu berikutnya
// mengintip di tepi layar. Desktop: semua kartu sejajar dalam grid, tanpa gulir.
// Anak-anaknya <li>. Lebar kartu diatur pemakainya lewat --carousel-item (HP) dan
// --carousel-min (lebar minimum kolom di desktop); lihat ios.css.
export default function Carousel({ label, className = '', children }) {
  return (
    <div className={`carousel ${className}`} role="group" aria-label={label}>
      <ul className="carousel__track">{children}</ul>
    </div>
  );
}
