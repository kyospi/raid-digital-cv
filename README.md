# Personal Digital CV - Raid Nur Akbar Abbid Zuhdi

Personal CV website of a D4 Telecommunication Engineering student at Politeknik Negeri Semarang,
with two modes on a single page: **Telco** (light) and **Editor** (dark). Built for the
Telecommunication Network Management course using the Vibe Coding method.

- Website: https://raid-digital-cv.vercel.app
- Repository: https://github.com/kyospi/raid-digital-cv

## Content

- **Telco:** Profile, About Me, Education, Skills, Experience, Projects, Certificates, Contact.
- **Editor:** Showreel, Work, Studio (games and workflows), Tools, Contact.

## Features

- Two modes with a liquid-drop transition, and two languages (Indonesian and English)
- **Download CV (PDF)** button: a two-page CV generated from the site content
- Pill navigation on desktop and a tab bar on mobile
- Sections that stack while scrolling, with smooth scrolling
- Skills and Tools with icon tabs; experience and project details open in a sheet
- Showreel inside a phone frame and a 3D gallery of watchable clips
- Animated demos of self-built tools
- Copy-email button
- Responsive from 320 px phones up to 4K screens, keyboard accessible, and respects the
  *reduced motion* preference

## Tech Stack

HTML5, CSS3, and JavaScript, built with Next.js 16 (App Router) and React 19. Styling uses CSS
custom properties with Tailwind CSS 4, animation uses Motion and Lenis, and Playwright runs the
tests and generates the CV PDF.

## AI Coding Tool

Claude Code (Anthropic).

## Running Locally

Requires Node.js 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

## Updating the Content and the CV File

All text and media are configured in `src/content/content.js`. After changing the CV data,
regenerate the PDF:

```bash
npm run cv
```

To add a work clip:

```bash
bash scripts/compress-video.sh path/to/clip.mp4 work-9
```

## Tests

```bash
npx playwright install chromium
```

```bash
npm test
```

## Deploy

This repository is connected to Vercel. Every push to `main` is deployed automatically.

## Notes

Software logos and game icons belong to their respective owners; the list is in
[`public/assets/img/SUMBER.md`](public/assets/img/SUMBER.md).
