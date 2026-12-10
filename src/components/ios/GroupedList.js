// Daftar "inset grouped" ala iOS: satu kartu membulat berisi baris-baris
// bergaris pemisah. Baris bisa berupa tautan, tombol, atau teks biasa.
export function GroupedList({ label, className = '', children }) {
  return <ul className={`glist ${className}`} aria-label={label}>{children}</ul>;
}

// icon: gambar kecil di kiri. title/subtitle/note: tiga tingkat teks (note paling
// bawah). trailing: tanda di kanan (panah, chevron). after: kontrol tambahan di
// luar baris, mis. tombol salin (tombol tidak boleh berada di dalam tautan).
export function GroupedRow({ as: Tag = 'div', icon, title, subtitle, note, trailing, after, className = '', ...props }) {
  return (
    <li className="glist__item">
      <Tag className={`glist__row ${className}`} {...(Tag === 'button' ? { type: 'button' } : {})} {...props}>
        {icon ? <span className="glist__icon" aria-hidden="true">{icon}</span> : null}
        <span className="glist__text">
          <span className="glist__title">{title}</span>
          {subtitle ? <span className="glist__subtitle">{subtitle}</span> : null}
          {note ? <span className="glist__note">{note}</span> : null}
        </span>
        {trailing ? <span className="glist__trailing" aria-hidden="true">{trailing}</span> : null}
      </Tag>
      {after}
    </li>
  );
}
