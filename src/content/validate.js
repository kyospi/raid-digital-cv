// Memeriksa bentuk content.js. Mengembalikan daftar pesan (kosong = valid).
// Situs tetap berjalan walau ada pesan; Site.js menampilkannya lewat console.warn.
import { ICON_NAMES } from '../lib/icon-paths.js';
import { safeUrl } from '../lib/url.js';

const PLATFORMS = ['tiktok', 'reels', 'shorts'];
const STATUSES = ['upcoming', 'live'];
const KINDS = ['work', 'internship', 'organization', 'committee'];
const TOOL_KINDS = ['blender', 'after-effects', 'software'];
const TOOL_STATUSES = ['development'];
const PROJECT_CATEGORIES = ['embedded', 'labs'];
const SUMMARY_MAX = 100;
const isStr = (v) => typeof v === 'string' && v.trim() !== '';

export function validateContent(content) {
  const errors = [];
  const str = (path, v) => { if (!isStr(v)) errors.push(`${path} kosong`); };
  const text = (path, v) => {
    if (!v || typeof v !== 'object') return errors.push(`${path} kosong`);
    for (const lang of ['id', 'en']) if (!isStr(v[lang])) errors.push(`${path}.${lang} kosong`);
  };
  const strOrText = (path, v) => (typeof v === 'string' ? str(path, v) : text(path, v));
  // Ringkasan satu baris yang tampil di daftar/kartu: wajib ada dan pendek.
  const summary = (path, v) => {
    text(path, v);
    for (const lang of ['id', 'en']) if (isStr(v?.[lang]) && v[lang].length > SUMMARY_MAX) errors.push(`${path}.${lang} lebih dari ${SUMMARY_MAX} karakter`);
  };
  const pathOrNull = (path, v) => { if (v !== null && v !== undefined && !isStr(v)) errors.push(`${path} harus path gambar atau null`); };
  const year = (path, v) => { if (!Number.isInteger(v)) errors.push(`${path} harus angka tahun`); };
  const oneOf = (path, v, allowed) => { if (!allowed.includes(v)) errors.push(`${path} harus salah satu dari: ${allowed.join(', ')}`); };
  const url = (path, v) => {
    if (v === null || v === undefined) return;
    if (!isStr(v)) errors.push(`${path} kosong`);
    else if (safeUrl(v) === '#') errors.push(`${path} bukan tautan yang valid (pakai https://..., mailto:, tel:, atau /assets/...)`);
  };
  const list = (path, v, each) => {
    if (!Array.isArray(v)) return errors.push(`${path} harus berupa daftar`);
    v.forEach((item, i) => each(`${path}[${i}]`, item ?? {}));
  };

  const c = content ?? {};
  const p = c.profile ?? {};
  str('profile.name', p.name);
  if (p.alias !== undefined && typeof p.alias !== 'string') errors.push('profile.alias harus teks');
  for (const mode of ['telko', 'editor']) {
    text(`profile.roles.${mode}`, p.roles?.[mode]);
    text(`profile.tagline.${mode}`, p.tagline?.[mode]);
    pathOrNull(`profile.photo.${mode}`, p.photo?.[mode]);
    const zoom = p.photoZoom?.[mode];
    if (zoom !== undefined && !(typeof zoom === 'number' && zoom >= 1 && zoom <= 1.5)) errors.push(`profile.photoZoom.${mode} harus angka 1 sampai 1.5`);
  }

  const h = c.hero ?? {};
  text('hero.hello', h.hello);
  text('hero.knownAs', h.knownAs);
  text('hero.intro', h.intro);
  text('hero.cta.cv', h.cta?.cv);
  text('hero.cta.works', h.cta?.works);

  const a = c.about ?? {};
  text('about.summary', a.summary);
  if (a.detail !== undefined) text('about.detail', a.detail);
  list('about.interests', a.interests, text);
  list('about.character', a.character, text);
  text('about.careerGoal', a.careerGoal);

  for (const [key, v] of Object.entries(c.ui ?? {})) text(`ui.${key}`, v);

  const t = c.telko ?? {};
  list('telko.skillGroups', t.skillGroups, (path, g) => {
    str(`${path}.id`, g.id);
    text(`${path}.title`, g.title);
    text(`${path}.short`, g.short);
    if (g.icon !== undefined && !ICON_NAMES.includes(g.icon)) errors.push(`${path}.icon tidak dikenal`);
    list(`${path}.items`, g.items, (ip, item) => {
      strOrText(`${ip}.name`, item.name);
      if (item.note !== undefined) text(`${ip}.note`, item.note);
    });
  });
  list('telko.education', t.education, (path, e) => {
    year(`${path}.start`, e.start);
    if (e.end !== null) year(`${path}.end`, e.end);
    strOrText(`${path}.school`, e.school);
    text(`${path}.major`, e.major);
    if (e.desc !== undefined) text(`${path}.desc`, e.desc);
    for (const key of ['degree', 'gpa', 'gpaScale']) if (e[key] !== undefined) text(`${path}.${key}`, e[key]);
  });
  const projectIds = Array.isArray(t.projects) ? t.projects.map((pr) => pr?.id) : [];
  list('telko.experience', t.experience, (path, e) => {
    // Masa: rentang { start, end } (end null = masih berjalan) atau satu { year }.
    // `period` (opsional): teks masa yang ditampilkan, mis. "Mar – Agu 2026".
    if (e.period !== undefined) text(`${path}.period`, e.period);
    if (e.start !== undefined) {
      year(`${path}.start`, e.start);
      if (e.end !== null) year(`${path}.end`, e.end);
    } else {
      year(`${path}.year`, e.year);
    }
    oneOf(`${path}.kind`, e.kind, KINDS);
    text(`${path}.title`, e.title);
    if (e.org !== undefined) strOrText(`${path}.org`, e.org);
    summary(`${path}.summary`, e.summary);
    if (e.project !== undefined && !projectIds.includes(e.project)) errors.push(`${path}.project bukan id proyek yang ada`);
    // Isi: deskripsi, butir tugas (points), atau keduanya. Salah satunya wajib ada.
    const hasPoints = Array.isArray(e.points) && e.points.length > 0;
    if (e.points !== undefined) list(`${path}.points`, e.points, text);
    if (e.desc !== undefined || !hasPoints) text(`${path}.desc`, e.desc);
    url(`${path}.link`, e.link);
  });
  list('telko.projects', t.projects, (path, pr) => {
    str(`${path}.id`, pr.id);
    text(`${path}.title`, pr.title);
    text(`${path}.desc`, pr.desc);
    summary(`${path}.summary`, pr.summary);
    oneOf(`${path}.category`, pr.category, PROJECT_CATEGORIES);
    oneOf(`${path}.icon`, pr.icon, ICON_NAMES);
    if (pr.details !== undefined) list(`${path}.details`, pr.details, text);
    if (pr.label !== undefined) text(`${path}.label`, pr.label);
    if (pr.status !== undefined) oneOf(`${path}.status`, pr.status, ['ongoing']);
    if (!Array.isArray(pr.tools) || !pr.tools.every(isStr)) errors.push(`${path}.tools harus daftar teks`);
    pathOrNull(`${path}.image`, pr.image);
    url(`${path}.link`, pr.link);
  });
  list('telko.certificates', t.certificates, (path, ce) => {
    str(`${path}.id`, ce.id);
    str(`${path}.name`, ce.name);
    str(`${path}.issuer`, ce.issuer);
    if (ce.year !== null && ce.year !== undefined) year(`${path}.year`, ce.year);
    url(`${path}.link`, ce.link);
  });

  const e = c.editor ?? {};
  if (e.showreel !== null && e.showreel !== undefined) {
    str('editor.showreel.src', e.showreel.src);
    str('editor.showreel.poster', e.showreel.poster);
  }
  list('editor.works', e.works, (path, w) => {
    str(`${path}.id`, w.id);
    text(`${path}.title`, w.title);
    oneOf(`${path}.platform`, w.platform, PLATFORMS);
    str(`${path}.src`, w.src);
    str(`${path}.poster`, w.poster);
    if (w.desc !== undefined) text(`${path}.desc`, w.desc);
    url(`${path}.link`, w.link);
  });
  list('editor.games', e.games, (path, g) => {
    str(`${path}.id`, g.id);
    str(`${path}.name`, g.name);
    oneOf(`${path}.status`, g.status, STATUSES);
    text(`${path}.role`, g.role);
    pathOrNull(`${path}.art`, g.art);
  });
  list('editor.software', e.software, (path, s) => {
    str(`${path}.id`, s.id);
    str(`${path}.name`, s.name);
    str(`${path}.short`, s.short);
    pathOrNull(`${path}.icon`, s.icon);
  });
  list('editor.tools', e.tools ?? [], (path, tool) => {
    str(`${path}.id`, tool.id);
    str(`${path}.name`, tool.name);
    oneOf(`${path}.kind`, tool.kind, TOOL_KINDS);
    if (tool.version !== undefined) str(`${path}.version`, tool.version);
    if (tool.status !== undefined) oneOf(`${path}.status`, tool.status, TOOL_STATUSES);
    text(`${path}.tagline`, tool.tagline);
    list(`${path}.points`, tool.points, text);
    if (tool.note !== undefined) text(`${path}.note`, tool.note);
    const demo = tool.demo ?? {};
    if (demo.image !== undefined) {
      str(`${path}.demo.image`, demo.image);
    } else {
      str(`${path}.demo.src`, demo.src);
      str(`${path}.demo.poster`, demo.poster);
    }
    for (const side of ['width', 'height']) {
      if (!Number.isInteger(demo[side]) || demo[side] <= 0) errors.push(`${path}.demo.${side} harus angka piksel`);
    }
    if (typeof demo.real !== 'boolean') errors.push(`${path}.demo.real harus true atau false`);
    if (demo.note !== undefined) text(`${path}.demo.note`, demo.note);
  });
  list('editor.workflows', e.workflows, (path, w) => {
    str(`${path}.id`, w.id);
    text(`${path}.name`, w.name);
    list(`${path}.steps`, w.steps, (stepPath, s) => {
      str(`${stepPath}.id`, s.id);
      text(`${stepPath}.name`, s.name);
      if (s.note !== undefined) text(`${stepPath}.note`, s.note);
    });
  });
  if (e.stats !== undefined && e.stats !== null) {
    text('editor.stats.period', e.stats.period);
    list('editor.stats.items', e.stats.items, (path, item) => {
      str(`${path}.id`, item.id);
      text(`${path}.value`, item.value);
      text(`${path}.label`, item.label);
    });
  }

  list('contacts', c.contacts, (path, k) => {
    str(`${path}.platform`, k.platform);
    str(`${path}.url`, k.url);
    url(`${path}.url`, k.url);
    if (k.modes !== undefined && !(Array.isArray(k.modes) && k.modes.length && k.modes.every((m) => m === 'telko' || m === 'editor'))) {
      errors.push(`${path}.modes harus daftar berisi 'telko' dan/atau 'editor'`);
    }
    if (k.editorUrl !== undefined) {
      str(`${path}.editorUrl`, k.editorUrl);
      url(`${path}.editorUrl`, k.editorUrl);
    }
    text(`${path}.label`, k.label);
  });

  return errors;
}
