// Daftar bagian tiap mode, berurutan: [id, kunci label].
const SECTIONS = {
  telko: [
    ['beranda', 'navHome'],
    ['tentang', 'navAbout'],
    ['skill', 'navSkills'],
    ['riwayat', 'navExperience'],
    ['proyek', 'navProjects'],
    ['kontak', 'navContact'],
  ],
  editor: [
    ['beranda', 'navHome'],
    ['showreel', 'navShowreel'],
    ['karya', 'navWorks'],
    ['studio', 'navStudio'],
    ['alat', 'navTools'],
    ['kontak', 'navContact'],
  ],
};

// Tab bar HP memuat paling banyak lima tab (pedoman iOS), sedangkan tiap mode
// punya enam bagian. Jadi satu tab menaungi dua bagian yang berurutan:
// [id bagian pertama, kunci label, ikon, bagian yang dinaungi].
const TABS = {
  telko: [
    ['beranda', 'navHome', 'home', ['beranda']],
    ['tentang', 'navAbout', 'person', ['tentang', 'skill']],
    ['riwayat', 'navExperience', 'briefcase', ['riwayat']],
    ['proyek', 'navProjects', 'grid', ['proyek']],
    ['kontak', 'navContact', 'envelope', ['kontak']],
  ],
  editor: [
    ['beranda', 'navHome', 'home', ['beranda']],
    ['showreel', 'navWorks', 'play', ['showreel', 'karya']],
    ['studio', 'navStudio', 'sparkles', ['studio']],
    ['alat', 'navTools', 'wrench', ['alat']],
    ['kontak', 'navContact', 'envelope', ['kontak']],
  ],
};

const shown = (content) => (id) => id !== 'alat' || (content.editor.tools?.length ?? 0) > 0;

// Dipakai tautan navigasi desktop dan halaman.
export function sectionsFor(mode, content) {
  return (SECTIONS[mode] ?? SECTIONS.telko)
    .filter(([id]) => shown(content)(id))
    .map(([id, key]) => ({ id, label: content.ui[key] }));
}

// Dipakai tab bar HP.
export function tabsFor(mode, content) {
  return (TABS[mode] ?? TABS.telko)
    .filter(([id]) => shown(content)(id))
    .map(([id, key, icon, covers]) => ({ id, label: content.ui[key], icon, covers: covers.filter(shown(content)) }));
}
