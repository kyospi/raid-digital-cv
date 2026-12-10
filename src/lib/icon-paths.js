// Ikon garis buatan sendiri (kanvas 24×24, digambar dengan garis, bukan isi).
// Satu sumber nama: dipakai komponen Icon dan validasi content.js.
export const ICON_PATHS = {
  // Proyek
  drone: 'M8.5 8.5l7 7M15.5 8.5l-7 7M10 10h4v4h-4zM3 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M16 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3 18.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M16 18.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  seat: 'M7 4.5a1.5 1.5 0 0 1 3 0V12h5.5a2.5 2.5 0 0 1 2.5 2.5V16H9a2 2 0 0 1-2-2zM9 16v4.5M17 16v4.5',
  flame: 'M12 3c.6 2.8 4.5 4.9 4.5 9.5a4.5 4.5 0 0 1-9 0c0-1.8.8-3.2 2-4.3.2 1.3.9 2.2 1.9 2.6-.2-2.7-.2-5.6.6-7.8zM8 21h8',
  network: 'M10 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 7v4M5 16v-5h14v5',
  tower: 'M12 9v12M8 21l4-12 4 12M9.7 16h4.6M7.8 9.2a6 6 0 0 1 0-6.4M16.2 2.8a6 6 0 0 1 0 6.4M12 6h.01',
  link: 'M5 20V8M19 20V8M3 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M9 6h1.2M11.4 6h1.2M13.8 6H15',
  dish: 'M4.5 10.5A6.4 6.4 0 0 0 13.5 19.5zM9 15l4.5-4.5M14.5 9.5h.01M15 5a4.5 4.5 0 0 1 4 4M15.5 1.8a7.5 7.5 0 0 1 6.7 6.7M9.5 19.5V22M6.5 22h6',
  cpu: 'M7 7h10v10H7zM10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3',
  rail: 'M8 3L5 21M16 3l3 18M7.4 7h9.2M6.7 11.5h10.6M6 16h12',
  // Navigasi
  home: 'M4 11l8-7 8 7M6 9.5V20h4v-5h4v5h4V9.5',
  person: 'M8.5 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M5 20c.5-3.5 3.3-5.5 7-5.5s6.5 2 7 5.5',
  briefcase: 'M4 8h16v11H4zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  envelope: 'M3.5 6h17v12h-17zM3.5 7l8.5 6.5L20.5 7',
  play: 'M4 5h16v14H4zM10 9.5v5l4.5-2.5z',
  sparkles: 'M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z',
  wrench: 'M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z',
  // Pemilih mode (Telko = menara pemancar `tower`, Editor = papan klaper)
  clapper: 'M4 10.5h16V19H4zM4 10.5l-.5-3.2 15.7-2.8.6 3.2zM7.6 6.6l2.2 3.3M12.2 5.8l2.2 3.3M16.8 5l2 3.2',
  // Kelompok skill
  code: 'M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.6 5.5l-3.2 13',
  people: 'M6 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 19c.4-3 2.7-4.7 6-4.7s5.6 1.7 6 4.7M15 6.2a3 3 0 0 1 0 5.6M17.5 14.6c2 .5 3.2 2 3.5 4.4',
  // Jenis alat buatan sendiri (add-on Blender, extension After Effects, aplikasi)
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9',
  layers: 'M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4',
  window: 'M4 5h16v14H4zM4 9h16M7 7h.01M10 7h.01',
  // Tombol dan baris
  check: 'M5 12.5l4.5 4.5L19 7.5',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14',
  'arrow-up-right': 'M7 17L17 7M9 7h8v8',
  'chevron-right': 'M9.5 5.5L16 12l-6.5 6.5',
  xmark: 'M6 6l12 12M18 6L6 18',
  pause: 'M8.5 5v14M15.5 5v14',
  'play-solid': 'M8 5.5v13l11-6.5z',
  rosette: 'M8 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M9.6 12.4L8 20l4-2 4 2-1.6-7.6',
  cap: 'M3 9.5L12 5l9 4.5-9 4.5zM7 11.6V16c1.4 1.3 3.1 2 5 2s3.6-.7 5-2v-4.4M21 9.5V14',
};

export const ICON_NAMES = Object.keys(ICON_PATHS);
