import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../../src/content/content.js';
import { validateContent } from '../../src/content/validate.js';

const copy = () => structuredClone(content);
const errorsOf = (mutate) => { const c = copy(); mutate(c); return validateContent(c); };

test('isi contoh lolos validasi', () => {
  assert.deepEqual(validateContent(content), []);
});

test('teks en yang hilang dilaporkan dengan path-nya', () => {
  assert.ok(errorsOf((c) => { delete c.profile.roles.editor.en; }).includes('profile.roles.editor.en kosong'));
  assert.ok(errorsOf((c) => { c.ui.navSkills.en = ''; }).includes('ui.navSkills.en kosong'));
  assert.ok(errorsOf((c) => { delete c.telko.skillGroups[0].title.en; }).includes('telko.skillGroups[0].title.en kosong'));
});

test('foto boleh null, daftar opsional boleh kosong, showreel boleh null', () => {
  assert.deepEqual(errorsOf((c) => {
    c.profile.photo = { telko: null, editor: null };
    c.telko.projects = [];
    c.telko.certificates = [];
    c.telko.experience = [];
    c.editor.works = [];
    c.editor.showreel = null;
  }), []);
});

test('nilai di luar pilihan ditolak', () => {
  assert.ok(errorsOf((c) => { c.editor.games[0].status = 'beta'; }).some((e) => e.startsWith('editor.games[0].status')));
  assert.ok(errorsOf((c) => { c.editor.works[0].platform = 'youtube'; }).some((e) => e.startsWith('editor.works[0].platform')));
  assert.ok(errorsOf((c) => { c.telko.experience[0].kind = 'hobby'; }).some((e) => e.startsWith('telko.experience[0].kind')));
  assert.ok(errorsOf((c) => { c.telko.education[0].end = 'sekarang'; }).some((e) => e.startsWith('telko.education[0].end')));
});

test('tautan berbahaya dilaporkan', () => {
  assert.ok(errorsOf((c) => { c.contacts[0].url = 'javascript:alert(1)'; }).some((e) => e.startsWith('contacts[0].url')));
});

test('lima grup skill: telekomunikasi, embedded, perangkat lunak, video, nonteknis', () => {
  assert.deepEqual(content.telko.skillGroups.map((g) => g.id), ['telekomunikasi', 'embedded', 'perangkat-lunak', 'video', 'nonteknis']);
});

const text = (value) => ({ id: value, en: value });

test('pengalaman boleh memakai rentang tahun dan butir tugas, tanpa organisasi dan tanpa deskripsi', () => {
  assert.deepEqual(errorsOf((c) => {
    c.telko.experience = [{ start: 2020, end: null, kind: 'work', title: text('Editor'), summary: text('Ringkas'), points: [text('Butir')] }];
  }), []);
});

test('pengalaman tanpa tahun, tanpa isi, atau dengan butir yang tidak lengkap dilaporkan', () => {
  assert.ok(errorsOf((c) => {
    c.telko.experience = [{ kind: 'work', title: text('Editor'), desc: text('Isi') }];
  }).some((e) => e.startsWith('telko.experience[0].year')));
  assert.ok(errorsOf((c) => {
    c.telko.experience = [{ start: 2020, end: null, kind: 'work', title: text('Editor') }];
  }).some((e) => e.startsWith('telko.experience[0].desc')));
  assert.ok(errorsOf((c) => {
    c.telko.experience = [{ start: 2020, end: null, kind: 'work', title: text('Editor'), points: [{ id: 'Butir' }] }];
  }).includes('telko.experience[0].points[0].en kosong'));
  assert.ok(errorsOf((c) => {
    c.telko.experience = [{ start: 2020, end: 'kini', kind: 'work', title: text('Editor'), points: [text('Butir')] }];
  }).some((e) => e.startsWith('telko.experience[0].end')));
});

test('sertifikat boleh tanpa tahun', () => {
  assert.deepEqual(errorsOf((c) => { c.telko.certificates = [{ id: 'x', name: 'X', issuer: 'Y' }]; }), []);
  assert.ok(errorsOf((c) => { c.telko.certificates = [{ id: 'x', name: 'X', issuer: 'Y', year: 'lama' }]; }).some((e) => e.startsWith('telko.certificates[0].year')));
});

test('nama sekolah boleh satu teks atau dua bahasa', () => {
  assert.deepEqual(errorsOf((c) => { c.telko.education[0].school = { id: 'Kampus', en: 'Campus' }; }), []);
  assert.deepEqual(errorsOf((c) => { c.telko.education[0].school = 'Kampus'; }), []);
  assert.ok(errorsOf((c) => { c.telko.education[0].school = { id: 'Kampus' }; }).includes('telko.education[0].school.en kosong'));
});

test('tentang: paragraf lanjutan boleh tidak ada, tetapi kalau ada harus dua bahasa', () => {
  assert.deepEqual(errorsOf((c) => { delete c.about.detail; }), []);
  assert.ok(errorsOf((c) => { c.about.detail = { id: 'Lanjutan' }; }).includes('about.detail.en kosong'));
});

test('riwayat, skill, dan sertifikat memakai data CV asli, bukan contoh', () => {
  const { education, experience, certificates } = content.telko;
  const filled = JSON.stringify([content.profile, content.about, content.telko.skillGroups, education, experience, certificates]);
  assert.doesNotMatch(filled, /contoh|Nama kampus|Nama sekolah|Nama perusahaan|Nama acara|Himpunan mahasiswa/i);
  assert.deepEqual(education.map((e) => [e.school.en, e.start, e.end]), [['Semarang State Polytechnic', 2023, null]]);
  assert.deepEqual(experience.map((e) => [e.start ?? e.year, e.end ?? null, e.kind]), [
    [2026, null, 'internship'],
    [2020, null, 'work'],
    [2025, null, 'work'],
  ]);
  const [internship] = experience;
  assert.equal(internship.org, 'PT Technofood Sinergi Indonesia');
  assert.deepEqual(internship.period, { id: 'Mar – Agu 2026', en: 'Mar – Aug 2026' });
  assert.equal(internship.points.length, 3); // butir teknisnya ada di proyek drone
  assert.deepEqual(certificates.map((c) => [c.name, c.issuer, c.year ?? null]), [
    ['CCNA: Introduction to Networks', 'Cisco Networking Academy', null],
    ['CCNA: Switching, Routing, and Wireless Essentials', 'Cisco Networking Academy', null],
    // Dari sertifikatnya (selesai 24 Feb 2026). Nama instruktur tidak dicantumkan.
    ['CCNA: Enterprise Networking, Security, and Automation', 'Cisco Networking Academy', 2026],
  ]);
});

test('kontak: email (mailto), GitHub, serta akun @kyoushvi di TikTok dan Instagram', () => {
  const byPlatform = Object.fromEntries(content.contacts.map((c) => [c.platform, c.url]));
  assert.deepEqual(Object.keys(byPlatform), ['email', 'github', 'tiktok', 'instagram']);
  assert.match(byPlatform.email, /^mailto:[^@\s]+@[^@\s]+\.[a-z]+$/);
  assert.equal(byPlatform.tiktok, 'https://www.tiktok.com/@kyoushvi');
  assert.equal(byPlatform.instagram, 'https://www.instagram.com/kyoushvi/');
});

test('privasi: isi situs tidak memuat nomor telepon', () => {
  assert.doesNotMatch(JSON.stringify(content), /(?:\+?62|\b0)[\s-]?8\d(?:[\s-]?\d){7,11}/);
  assert.equal(content.contacts.some((c) => /^tel:|wa\.me/.test(c.url)), false);
});

test('proyek: tugas akhir (masih berjalan), tiga proyek magang, lalu empat praktikum; bukan contoh', () => {
  const { projects } = content.telko;
  assert.deepEqual(projects.map((p) => p.id), ['ta-lebar-spoor', 'drone-esp-now', 'smart-bus-seat', 'pemadam-api-otomatis', 'packet-tracer', 'atoll', 'pathloss', 'vsat']);
  assert.deepEqual(projects.filter((p) => p.status === 'ongoing').map((p) => p.id), ['ta-lebar-spoor']);
  assert.ok(errorsOf((c) => { c.telko.projects[0].status = 'selesai'; }).some((message) => message.startsWith('telko.projects[0].status')));
  assert.doesNotMatch(JSON.stringify(projects), /MikroTik|Proxmox|voucher/i);
  for (const project of projects) assert.ok(project.label?.id && project.label?.en, `label proyek ${project.id}`);
});

test('privasi: isi situs tidak memuat NIM atau NIP', () => {
  const all = JSON.stringify(content);
  assert.doesNotMatch(all, /\b\d\.\d{2}\.\d{2}\.\d\.\d{2}\b/); // pola NIM
  assert.doesNotMatch(all, /\b\d{18}\b/); // pola NIP
});

test('pengalaman: jenis magang diterima, dan teks masa (period) harus dua bahasa', () => {
  const base = { year: 2026, kind: 'internship', title: text('Magang'), org: 'PT Uji', summary: text('Ringkas'), points: [text('Butir')] };
  assert.deepEqual(errorsOf((c) => { c.telko.experience = [{ ...base, period: { id: 'Mar – Agu 2026', en: 'Mar – Aug 2026' } }]; }), []);
  assert.deepEqual(errorsOf((c) => { c.telko.experience = [base]; }), []);
  assert.ok(errorsOf((c) => { c.telko.experience = [{ ...base, period: { id: 'Mar – Agu 2026' } }]; }).includes('telko.experience[0].period.en kosong'));
});

test('proyek: label opsional, tetapi kalau ada harus dua bahasa', () => {
  assert.deepEqual(errorsOf((c) => { delete c.telko.projects[0].label; }), []);
  assert.ok(errorsOf((c) => { c.telko.projects[0].label = { id: 'Magang' }; }).includes('telko.projects[0].label.en kosong'));
});

// --- Alat buatan sendiri (bagian "Tools I built") ---

test('alat: AniMate!, tiga extension After Effects, dan KyoushviHub, masing-masing dengan demo', () => {
  const { tools } = content.editor;
  assert.deepEqual(tools.map((tool) => [tool.id, tool.kind]), [
    ['animate', 'blender'],
    ['kyoushvi-tools', 'after-effects'],
    ['kyoushvi-curve', 'after-effects'],
    ['kyoushvi-presets', 'after-effects'],
    ['kyoushvi-hub', 'software'],
  ]);
  for (const tool of tools) {
    assert.ok(tool.points.length >= 3, `butir ${tool.id}`);
    if (tool.demo.image) {
      assert.match(tool.demo.image, /^\/assets\/.+\.(webp|jpg)$/);
    } else {
      assert.match(tool.demo.src, /^\/assets\/video\/tools\/.+\.mp4$/);
      assert.match(tool.demo.poster, /^\/assets\/poster\/tools\/.+\.jpg$/);
    }
    assert.ok(tool.demo.width > 0 && tool.demo.height > 0);
  }
  // Hanya rekaman panel asli yang boleh disebut asli: demo AniMate memuat viewport ilustrasi,
  // dan demo KyoushviHub disusun di atas tangkapan layarnya (jalannya proses ilustrasi).
  assert.deepEqual(tools.filter((tool) => !tool.demo.real).map((tool) => tool.id), ['animate', 'kyoushvi-hub']);
  assert.ok(tools.find((tool) => tool.id === 'kyoushvi-hub').demo.note.en.includes('illustrative'));
});

test('alat: jenis dan status di luar pilihan ditolak; demo harus lengkap', () => {
  assert.ok(errorsOf((c) => { c.editor.tools[0].kind = 'premiere'; }).some((e) => e.startsWith('editor.tools[0].kind')));
  assert.ok(errorsOf((c) => { c.editor.tools[0].status = 'beta'; }).some((e) => e.startsWith('editor.tools[0].status')));
  assert.ok(errorsOf((c) => { delete c.editor.tools[1].demo.poster; }).includes('editor.tools[1].demo.poster kosong'));
  assert.ok(errorsOf((c) => { c.editor.tools[1].demo.width = 0; }).some((e) => e.startsWith('editor.tools[1].demo.width')));
  assert.ok(errorsOf((c) => { delete c.editor.tools[2].tagline.en; }).includes('editor.tools[2].tagline.en kosong'));
  assert.deepEqual(errorsOf((c) => { c.editor.tools = []; }), []);
});

test('privasi: isi situs tidak memuat path folder komputer', () => {
  assert.doesNotMatch(JSON.stringify(content), /[A-Za-z]:\\\\|\\Users\\|Keshii|AppData/);
});

test('pendidikan: IPK kumulatif 3,46 ditulis sesuai kebiasaan tiap bahasa', () => {
  const [campus] = content.telko.education;
  assert.match(campus.desc.id, /IPK 3,46 \/ 4,00/);
  assert.match(campus.desc.en, /GPA 3\.46 \/ 4\.00/);
  assert.doesNotMatch(JSON.stringify(content), /3[.,]30/);
});

test('status game yang sudah keluar ditulis "Released", bukan "Live"', () => {
  assert.equal(content.ui.statusLive.en, 'Released');
  assert.equal(content.ui.statusLive.id, 'Rilis');
});

// ---- Rombakan iOS: isi ringkas di permukaan, detail di sheet ----
const { ICON_NAMES } = await import('../../src/lib/icon-paths.js').catch(() => ({ ICON_NAMES: [] }));
const both = (textValue) => [textValue?.id, textValue?.en];

test('pengalaman dan proyek punya ringkasan satu baris (≤ 100 karakter) dalam dua bahasa', () => {
  for (const item of [...content.telko.experience, ...content.telko.projects]) {
    for (const line of both(item.summary)) {
      assert.equal(typeof line, 'string');
      assert.ok(line.length > 0 && line.length <= 100, `terlalu panjang atau kosong: ${line}`);
    }
  }
});

test('proyek dikelompokkan: empat embedded dulu, lalu empat praktikum; tiap proyek punya ikon yang dikenal', () => {
  assert.deepEqual(content.telko.projects.map((p) => p.category), ['embedded', 'embedded', 'embedded', 'embedded', 'labs', 'labs', 'labs', 'labs']);
  for (const project of content.telko.projects) assert.ok(ICON_NAMES.includes(project.icon), `ikon tidak dikenal: ${project.icon}`);
});

test('butir magang dibagi: tiga di pengalaman, tiga detail teknis di proyek drone, tanpa fakta hilang', () => {
  const [internship] = content.telko.experience;
  const drone = content.telko.projects.find((p) => p.id === 'drone-esp-now');
  assert.equal(internship.project, 'drone-esp-now');
  assert.equal(internship.points.length, 3);
  assert.equal(drone.details.length, 3);
  for (const lang of ['id', 'en']) {
    const all = [...internship.points, ...drone.details].map((p) => p[lang]).join(' ');
    for (const fact of ['ESP-NOW', 'H7', 'packet loss', 'Smart Bus Seat', '12 V', '5–20 m']) assert.ok(all.includes(fact), `${lang}: ${fact} hilang`);
    const role = internship.points.map((p) => p[lang]).join(' ');
    assert.ok(!role.includes('H7') && !role.includes('packet loss'), 'detail teknis masih di pengalaman');
  }
});

test('grup skill punya label pendek untuk segmen', () => {
  assert.deepEqual(content.telko.skillGroups.map((g) => g.short.en), ['Telecom', 'Embedded', 'Software', 'Video & 3D', 'Soft skills']);
  for (const group of content.telko.skillGroups) assert.ok(group.short.id.length <= 12);
});

test('pendidikan: gelar, IPK, dan skala terpisah, dan sama dengan teks untuk CV', () => {
  const [campus] = content.telko.education;
  for (const lang of ['id', 'en']) {
    assert.ok(campus.desc[lang].includes(campus.degree[lang]));
    assert.ok(campus.desc[lang].includes(campus.gpa[lang]));
    assert.ok(campus.desc[lang].includes(campus.gpaScale[lang]));
  }
  assert.equal(campus.gpa.en, '3.46');
  assert.equal(campus.gpa.id, '3,46');
});

test('hero Telko: satu kalimat saja', () => {
  for (const line of both(content.profile.tagline.telko)) assert.equal(line.split(/[.!?](?:\s|$)/).filter(Boolean).length, 1, line);
});

test('label antarmuka baru tersedia dalam dua bahasa', () => {
  for (const key of ['navExperience', 'modeSwitchLabel', 'tabsLabel', 'profileTitle', 'gpaLabel', 'projectsEmbedded', 'projectsLabs', 'projectsFilter', 'skillsFilter', 'detailsOpen', 'sheetClose', 'seeProject', 'copyEmail', 'toastCopied', 'highlightsTitle', 'toolsUsedTitle', 'detailsTitle', 'videoPause', 'videoPlay']) {
    for (const line of both(content.ui[key])) assert.ok(typeof line === 'string' && line.length > 0, `ui.${key}`);
  }
});

test('validasi: ringkasan lebih dari 100 karakter, kategori atau ikon tak dikenal dilaporkan', () => {
  const long = 'x'.repeat(101);
  assert.deepEqual(errorsOf((c) => { c.telko.projects[0].summary.en = long; }), ['telko.projects[0].summary.en lebih dari 100 karakter']);
  assert.deepEqual(errorsOf((c) => { c.telko.experience[1].summary.id = long; }), ['telko.experience[1].summary.id lebih dari 100 karakter']);
  assert.ok(errorsOf((c) => { c.telko.projects[0].category = 'lain'; }).some((e) => e.startsWith('telko.projects[0].category')));
  assert.ok(errorsOf((c) => { c.telko.projects[0].icon = 'tidak-ada'; }).some((e) => e.startsWith('telko.projects[0].icon')));
  assert.ok(errorsOf((c) => { c.telko.experience[0].project = 'tidak-ada'; }).some((e) => e.startsWith('telko.experience[0].project')));
});

test('alur kerja: dua jenis, tiap langkah bernama; statistik dan email Editor tervalidasi', () => {
  assert.deepEqual(content.editor.workflows.map((item) => item.id), ['short', '3d']);
  assert.ok(errorsOf((c) => { delete c.editor.workflows[0].steps[0].name.en; }).includes('editor.workflows[0].steps[0].name.en kosong'));
  assert.ok(errorsOf((c) => { c.editor.stats.items[0].value = { id: '', en: '' }; }).some((message) => message.startsWith('editor.stats.items[0].value')));
  assert.deepEqual(errorsOf((c) => { c.editor.stats = null; }), []);
  assert.ok(errorsOf((c) => { c.contacts[0].editorUrl = 'javascript:alert(1)'; }).some((message) => message.startsWith('contacts[0].editorUrl')));
});

test('pembesaran foto hero: opsional, angka 1 sampai 1.5', () => {
  assert.equal(content.profile.photoZoom.editor, 1.1);
  assert.deepEqual(errorsOf((c) => { delete c.profile.photoZoom; }), []);
  assert.ok(errorsOf((c) => { c.profile.photoZoom.editor = 3; }).includes('profile.photoZoom.editor harus angka 1 sampai 1.5'));
  assert.ok(errorsOf((c) => { c.profile.photoZoom.telko = '1.2'; }).includes('profile.photoZoom.telko harus angka 1 sampai 1.5'));
});

test('kontak: Telko hanya email dan GitHub; TikTok dan Instagram hanya di mode Editor', async () => {
  const { contactsFor } = await import('../../src/lib/contact.js');
  assert.deepEqual(contactsFor(content.contacts, 'telko').map((item) => item.platform), ['email', 'github']);
  assert.deepEqual(contactsFor(content.contacts, 'editor').map((item) => item.platform), ['email', 'github', 'tiktok', 'instagram']);
  assert.ok(errorsOf((c) => { c.contacts[2].modes = ['semua']; }).some((message) => message.startsWith('contacts[2].modes')));
});
