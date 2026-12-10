import { test, expect, patchContent } from './fixtures.js';
import { content } from '../../src/content/content.js';

const { ui } = content;
// Bagian wajib dari lembar tugas.
const REQUIRED = [ui.aboutTitle, ui.educationTitle, ui.skillsTitle, ui.experienceTitle, ui.projectsTitle, ui.certificatesTitle, ui.navContact];

for (const lang of ['id', 'en']) {
  test(`/cv (${lang}): nama dan semua bagian wajib ada, tanpa navigasi`, async ({ page, consoleErrors }) => {
    await page.goto(`/cv?lang=${lang}`);
    const sheet = page.locator('.cv');
    await expect(sheet.locator('h1')).toHaveText(content.profile.name);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    for (const title of REQUIRED) {
      await expect(sheet.locator('h2', { hasText: title[lang] })).toHaveCount(1);
    }
    await expect(sheet).toContainText(content.profile.roles.telko[lang]);
    await expect(sheet).toContainText(content.about.careerGoal[lang]);
    await expect(sheet).toContainText(content.telko.skillGroups.find((group) => group.id === 'nonteknis').items[0].name[lang]);
    await expect(sheet.locator('.cv-edu')).toHaveCount(content.telko.education.length);
    await expect(sheet.locator('.cv-exp')).toHaveCount(content.telko.experience.length);
    await expect(sheet.locator('.cv-project')).toHaveCount(content.telko.projects.length);
    await expect(sheet.locator('.cv-cert')).toHaveCount(content.telko.certificates.length);
    await expect(page.locator('.nav')).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });
}

test('/cv: pengalaman memuat rentang tahun dan butir tugas; sertifikat tanpa tahun tetap tercantum', async ({ page }) => {
  await patchContent(page, (c) => {
    c.telko.experience = [{
      start: 2020, end: null, kind: 'work',
      title: { id: 'Editor lepas', en: 'Freelance editor' },
      points: [{ id: 'Butir satu', en: 'Point one' }, { id: 'Butir dua', en: 'Point two' }],
    }];
    c.telko.education = [{ ...c.telko.education[0], school: { id: 'Kampus Uji', en: 'Test Campus' } }];
    c.telko.certificates = [{ id: 'a', name: 'Sertifikat A', issuer: 'Penerbit' }];
    c.about.detail = { id: 'Paragraf lanjutan', en: 'Follow-up paragraph' };
    return c;
  });
  await page.goto('/cv');
  const sheet = page.locator('.cv');
  await expect(sheet.locator('.cv-exp')).toHaveCount(1);
  await expect(sheet.locator('.cv-exp .cv-when')).toContainText('2020 – present');
  await expect(sheet.locator('.cv-exp li')).toHaveText(['Point one', 'Point two']);
  await expect(sheet.locator('.cv-edu h3')).toHaveText('Test Campus');
  await expect(sheet.locator('.cv-cert h3')).toHaveText('Sertifikat A');
  await expect(sheet).toContainText('Follow-up paragraph');
});

test('/cv: software Editor tidak diulang sebagai baris skill tersendiri', async ({ page }) => {
  await page.goto('/cv');
  await expect(page.locator('.cv-facts dt', { hasText: ui.toolkitTitle.en })).toHaveCount(0);
});

test('/cv: email tercantum sebagai alamat saja, tanpa awalan mailto', async ({ page }) => {
  await page.goto('/cv');
  const email = content.contacts.find((contact) => contact.platform === 'email').url.replace('mailto:', '');
  await expect(page.locator('.cv-links')).toContainText(email);
  await expect(page.locator('.cv-links')).not.toContainText('mailto:');
});

test('/cv: kepala halaman hanya memuat nama dan peran; kontak cukup di bagian Contact', async ({ page }) => {
  await page.goto('/cv');
  const head = page.locator('.cv-head');
  await expect(head.locator('h1')).toHaveText(content.profile.name);
  await expect(head.locator('a')).toHaveCount(0);
  await expect(head.locator('ul')).toHaveCount(0);
  // CV adalah sisi Telko: hanya kontak yang tampil di mode Telko (email dan GitHub).
  await expect(page.locator('.cv-links li')).toHaveCount(content.contacts.filter((c) => !c.modes).length);
});

test('/cv: magang tercantum dengan masa dan perusahaannya; proyek memuat labelnya', async ({ page }) => {
  await page.goto('/cv');
  const internship = content.telko.experience.find((item) => item.kind === 'internship');
  const row = page.locator('.cv-exp', { hasText: internship.title.en });
  await expect(row).toHaveCount(1);
  await expect(row.locator('.cv-when')).toContainText(internship.period.en);
  await expect(row.locator('.cv-when')).toContainText(ui.kindInternship.en);
  await expect(row).toContainText(internship.org);
  const project = content.telko.projects[0];
  await expect(page.locator('.cv-project', { hasText: project.title.en })).toContainText(project.label.en);
});

test('/cv tanpa parameter memakai bahasa bawaan (Inggris)', async ({ page }) => {
  await page.goto('/cv');
  await expect(page.locator('.cv h2', { hasText: ui.educationTitle.en })).toHaveCount(1);
});

test('file PDF yang ditautkan tombol Unduh CV benar-benar ada', async ({ page, request }) => {
  await page.goto('/');
  for (const lang of ['id', 'en']) {
    const response = await request.get(`/cv-raid-${lang}.pdf`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('pdf');
  }
});

test('?lang=id di halaman utama memakai bahasa Indonesia tanpa mengubah pilihan tersimpan', async ({ page }) => {
  await page.goto('/?lang=id');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  expect(await page.evaluate(() => window.localStorage.getItem('portfolio.lang'))).toBeNull();
});
