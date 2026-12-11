// =====================================================================
// ISI SITUS — cukup edit file ini.
//
// Aturan:
// - Setiap teks yang tampil ditulis dua bahasa: { id: '...', en: '...' }.
//   Bahasa bawaan situs: Inggris. Kalau `en` dikosongkan, situs memakai teks `id`.
// - Menambah item: salin satu objek di daftar, ganti isinya, dan beri `id`
//   yang unik (huruf kecil, tanpa spasi).
// - Daftar boleh kosong ([]). Foto boleh null (dipakai siluet pengganti).
//   `showreel` boleh null (dipakai klip karya pertama).
// - Foto hero: gambar TANPA LATAR (PNG/WebP transparan) di public/assets/img/,
//   lalu tulis path-nya, mis. '/assets/img/raid-telko.png'.
// - Video: jalankan scripts/compress-video.sh supaya ukurannya ≤ 10 MB.
// - Kalau ada isian yang salah, situs tetap jalan dan pesannya muncul di
//   console browser (F12) dengan awalan [content].
// - Bagian yang masih contoh ditandai TODO.
// =====================================================================

export const content = {
  profile: {
    name: 'Raid Nur Akbar Abbid Zuhdi',
    // Nama panggung: judul hero di mode Editor ("Known as ..."). Kosongkan ('') untuk memakai nama lengkap.
    alias: 'Kyoushvi',
    roles: {
      telko: { id: 'Mahasiswa Teknik Telekomunikasi', en: 'Telecommunication Engineering student' },
      editor: { id: 'Video editor & animator 3D', en: 'Video editor & 3D animator' },
    },
    tagline: {
      // Satu kalimat saja: ini yang dibaca orang dalam 10 detik pertama.
      telko: {
        id: 'Saya membangun tautan nirkabel embedded dan merancang jaringan, serta bekerja sebagai video editor lepas sejak 2020.',
        en: 'I build embedded wireless links and design networks, and have worked as a freelance video editor since 2020.',
      },
      editor: {
        id: 'Edit pendek game dari footage yang dihaluskan dan di-upscale, plus animasi karakter 3D di Blender.',
        en: 'Short-form game edits built on frame-interpolated, upscaled footage, plus 3D character animation in Blender.',
      },
    },
    // Foto setengah badan tanpa latar, satu per kostum. null = siluet pengganti.
    // Keduanya dibuat satu warna netral saat diolah (hitam-putih), senada latar modenya:
    // di foto Telko bagian terangnya mendekati latar terang; di foto Editor bagian gelapnya
    // hitam seperti latar halaman, jadi sosoknya menyatu dengan latar. Satu-satunya bagian
    // berwarna: modul kamera HP yang oranye (senada warna aksen).
    photo: { telko: '/assets/img/raid-telko.webp', editor: '/assets/img/raid-editor.webp' },
    // Pembesaran foto di hero (opsional, 1 = apa adanya, paling besar 1.5).
    photoZoom: { editor: 1.1 },
  },

  hero: {
    hello: { id: 'Halo', en: 'Hello' },
    knownAs: { id: 'Dikenal sebagai', en: 'Known as' },
    intro: { id: 'Saya', en: 'I’m' },
    cta: {
      cv: { id: 'Unduh CV', en: 'Download CV' },
      works: { id: 'Lihat karya', en: 'See my work' },
    },
  },

  // Dari bagian "About me" di CV. `summary` tampil besar, `detail` (opsional) di bawahnya.
  about: {
    summary: {
      id: 'Saya mahasiswa Teknik Telekomunikasi di Politeknik Negeri Semarang dengan dasar yang kuat di sistem komunikasi, teknologi jaringan, dan inovasi digital.',
      en: 'I am a Telecommunication Engineering student at Semarang State Polytechnic with a strong foundation in communication systems, network technologies, and digital innovation.',
    },
    // Kalimat pertama `detail` dari laporan magang 2026; sisanya dari "About me" di CV.
    detail: {
      id: 'Pada 2026 saya menyelesaikan magang enam bulan di divisi R&D PT Technofood Sinergi Indonesia, membangun tautan kendali latensi rendah berbasis ESP32 untuk drone pertanian. Di samping kuliah, saya bekerja sebagai kreator konten lepas: menggarap kampanye digital, mengelola platform daring, dan mengembangkan media yang menarik. Perpaduan pengetahuan teknis dan pengalaman kreatif mengasah kemampuan analitis, pemecahan masalah, adaptasi, dan komunikasi saya.',
      en: 'In 2026 I completed a six-month R&D internship at PT Technofood Sinergi Indonesia, building an ESP32-based low-latency control link for an agricultural drone. Alongside my studies, I work as a freelance content creator, producing digital campaigns, managing online platforms, and developing engaging media. Combining technical knowledge with creative experience has strengthened my analytical thinking, problem-solving ability, adaptability, and communication skills.',
    },
    interests: [
      { id: 'Sistem komunikasi', en: 'Communication systems' },
      { id: 'Teknologi jaringan', en: 'Network technologies' },
      { id: 'Embedded system & IoT', en: 'Embedded systems & IoT' },
      { id: 'Konten digital & animasi 3D', en: 'Digital content & 3D animation' },
    ],
    character: [
      { id: 'Analitis', en: 'Analytical' },
      { id: 'Mudah beradaptasi', en: 'Adaptable' },
      { id: 'Komunikatif', en: 'Communicative' },
    ],
    // Tidak tertulis di CV; kalimat ini disusun dari "About me".
    careerGoal: {
      id: 'Berkarier di bidang telekomunikasi dengan memadukan pengetahuan teknis dan pengalaman kreatif.',
      en: 'To build a career in telecommunications that brings technical knowledge and creative experience together.',
    },
  },

  // Semua label antarmuka.
  ui: {
    skipLink: { id: 'Langsung ke isi', en: 'Skip to content' },
    navLabel: { id: 'Bagian halaman', en: 'Page sections' },
    navHome: { id: 'Beranda', en: 'Home' },
    navAbout: { id: 'Tentang', en: 'About' },
    navSkills: { id: 'Skill', en: 'Skills' },
    navProjects: { id: 'Proyek', en: 'Projects' },
    navContact: { id: 'Kontak', en: 'Contact' },
    navExperience: { id: 'Pengalaman', en: 'Experience' },
    modeSwitchLabel: { id: 'Mode', en: 'Mode' },
    tabsLabel: { id: 'Tab bagian', en: 'Section tabs' },
    profileTitle: { id: 'Profil', en: 'Profile' },
    gpaLabel: { id: 'IPK', en: 'GPA' },
    projectsEmbedded: { id: 'R&D embedded', en: 'Embedded R&D' },
    projectsLabs: { id: 'Praktikum telko', en: 'Telecom labs' },
    projectsFilter: { id: 'Kelompok proyek', en: 'Project group' },
    skillsFilter: { id: 'Kategori skill', en: 'Skill category' },
    detailsOpen: { id: 'Detail', en: 'Details' },
    sheetClose: { id: 'Tutup', en: 'Close' },
    seeProject: { id: 'Lihat proyeknya', en: 'See the project' },
    copyEmail: { id: 'Salin email', en: 'Copy email' },
    toastCopied: { id: 'Email disalin', en: 'Email copied' },
    highlightsTitle: { id: 'Yang dikerjakan', en: 'What I did' },
    toolsUsedTitle: { id: 'Alat yang dipakai', en: 'Tools used' },
    detailsTitle: { id: 'Detail teknis', en: 'Technical details' },
    navShowreel: { id: 'Showreel', en: 'Showreel' },
    navWorks: { id: 'Karya', en: 'Work' },
    navStudio: { id: 'Studio', en: 'Studio' },
    navTools: { id: 'Alat', en: 'Tools' },
    modeTelko: { id: 'Telko', en: 'Telco' },
    modeEditor: { id: 'Editor', en: 'Editor' },
    langSwitchLabel: { id: 'Bahasa', en: 'Language' },

    aboutTitle: { id: 'Tentang saya', en: 'About me' },
    interestsTitle: { id: 'Minat', en: 'Interests' },
    characterTitle: { id: 'Karakter', en: 'Character' },
    careerGoalTitle: { id: 'Tujuan karier', en: 'Career goal' },
    skillsTitle: { id: 'Skill', en: 'Skills' },
    educationTitle: { id: 'Pendidikan', en: 'Education' },
    experienceTitle: { id: 'Pengalaman', en: 'Experience' },
    experienceEmpty: { id: 'Pengalaman akan segera ditambahkan.', en: 'Experience will be added soon.' },
    present: { id: 'sekarang', en: 'present' },
    kindWork: { id: 'Pekerjaan', en: 'Work' },
    kindInternship: { id: 'Magang', en: 'Internship' },
    kindOrganization: { id: 'Organisasi', en: 'Organization' },
    kindCommittee: { id: 'Kepanitiaan', en: 'Committee' },
    projectsTitle: { id: 'Proyek & praktikum', en: 'Projects & labs' },
    projectsEmpty: { id: 'Proyek akan segera ditambahkan.', en: 'Projects will be added soon.' },
    projectLink: { id: 'Lihat proyek', en: 'View project' },
    certificatesTitle: { id: 'Sertifikat', en: 'Certificates' },
    certificateLink: { id: 'Lihat sertifikat', en: 'View certificate' },
    contactTitle: { id: 'Mari terhubung', en: 'Let’s connect' },
    contactLead: {
      id: 'Untuk urusan jaringan, video, atau sekadar menyapa.',
      en: 'For networks, video, or just to say hello.',
    },

    showreelTitle: {
      id: 'Edit pendek game dan animasi karakter 3D, dibuat untuk layar HP-mu.',
      en: 'Short game edits and 3D character animation, made for your phone screen.',
    },
    worksTitle: { id: 'Karya', en: 'Work' },
    worksLead: {
      id: 'Gulir untuk menyusuri klip. Pilih satu untuk menontonnya.',
      en: 'Scroll through the clips. Pick one to watch it.',
    },
    worksEmpty: { id: 'Karya akan segera diunggah.', en: 'Work will be uploaded soon.' },
    workPlaySound: { id: 'Tonton dengan suara', en: 'Watch with sound' },
    workMute: { id: 'Matikan suara', en: 'Mute' },
    workOpenLink: { id: 'Buka di platform', en: 'Open on platform' },
    platformTiktok: { id: 'TikTok', en: 'TikTok' },
    platformReels: { id: 'Reels', en: 'Reels' },
    platformShorts: { id: 'Shorts', en: 'Shorts' },
    studioTitle: { id: 'Di balik layar', en: 'Behind the scenes' },
    gamesTitle: { id: 'Game yang digarap', en: 'Games I work with' },
    toolkitTitle: { id: 'Toolkit', en: 'Toolkit' },
    pipelineTitle: { id: 'Alur kerja', en: 'Workflow' },
    workflowPick: { id: 'Pilih alur kerja', en: 'Choose a workflow' },
    statusUpcoming: { id: 'Segera', en: 'Upcoming' },
    statusOngoing: { id: 'Masih berjalan', en: 'Ongoing' },
    statusLive: { id: 'Rilis', en: 'Released' },
    toolsTitle: { id: 'Alat buatan sendiri', en: 'Tools I built' },
    toolsPick: { id: 'Pilih alat', en: 'Choose a tool' },
    toolKindBlender: { id: 'Add-on Blender', en: 'Blender add-on' },
    toolKindAfterEffects: { id: 'Extension After Effects', en: 'After Effects extension' },
    toolKindSoftware: { id: 'Software', en: 'Software' },
    toolStatusDevelopment: { id: 'Dalam pengembangan', en: 'In development' },
    toolDemoReal: { id: 'Rekaman panel asli', en: 'Real panel recording' },
    toolDemoMixed: { id: 'Panel asli, viewport ilustrasi', en: 'Real panel, illustrative viewport' },
    toolDemoShot: { id: 'Tangkapan layar aplikasi', en: 'App screenshot' },
    toolDemoPause: { id: 'Jeda demo', en: 'Pause demo' },
    toolDemoPlay: { id: 'Putar demo', en: 'Play demo' },
    toolPointsTitle: { id: 'Yang dilakukannya', en: 'What it does' },
    videoPause: { id: 'Jeda video', en: 'Pause video' },
    videoPlay: { id: 'Putar video', en: 'Play video' },
    closingTitle: { id: 'Ada ide video? Ayo kerjakan.', en: 'Got a video idea? Let’s make it.' },
    photoAltTelko: { id: 'Foto hitam-putih Raid, tangan bersedekap', en: 'Black-and-white portrait of Raid, arms crossed' },
    photoAltEditor: { id: 'Foto hitam-putih Raid berhoodie, memotret lewat cermin dengan HP berkamera oranye', en: 'Black-and-white portrait of Raid in a hoodie, taking a mirror photo with his orange phone' },
    cvTitle: { id: 'Curriculum Vitae', en: 'Curriculum Vitae' },
    cvBack: { id: 'Kembali ke situs', en: 'Back to the site' },
    cvPrint: { id: 'Cetak / simpan PDF', en: 'Print / save as PDF' },
  },

  telko: {
    // Dari bagian "Skills" di CV. Satu grup = satu segmen; `short` = label segmennya (pendek).
    // `note` (opsional) = keterangan singkat, hanya tampil di PDF CV.
    skillGroups: [
      {
        id: 'telekomunikasi',
        icon: 'tower',
        short: { id: 'Telekom', en: 'Telecom' },
        title: { id: 'Jaringan & Telekomunikasi', en: 'Networking & Telecommunications' },
        items: [
          { name: { id: 'Elektronika telekomunikasi', en: 'Telecommunication electronics' } },
          { name: { id: 'Perancangan & analisis perangkat komunikasi', en: 'Communication device design & analysis' } },
          { name: { id: 'Jaringan komputer', en: 'Computer networking' } },
          { name: { id: 'Pointing & pengukuran VSAT', en: 'VSAT pointing & measurement' } },
        ],
      },
      // Dari magang di divisi R&D (laporan magang 2026).
      {
        id: 'embedded',
        icon: 'cpu',
        short: { id: 'Embedded', en: 'Embedded' },
        title: { id: 'Embedded & IoT', en: 'Embedded & IoT' },
        items: [
          { name: 'ESP32', note: { id: 'Mikrokontroler', en: 'Microcontroller' } },
          { name: 'ESP-NOW', note: { id: 'Nirkabel latensi rendah', en: 'Low-latency wireless' } },
          { name: 'Arduino IDE', note: { id: 'Firmware', en: 'Firmware' } },
          { name: { id: 'Perakitan & penyolderan', en: 'Assembly & soldering' } },
          { name: { id: 'Integrasi flight controller', en: 'Flight controller integration' } },
        ],
      },
      {
        id: 'perangkat-lunak',
        icon: 'code',
        short: { id: 'Software', en: 'Software' },
        title: { id: 'Perangkat lunak teknik', en: 'Engineering software' },
        items: [
          { name: 'Cisco Packet Tracer', note: { id: 'Simulasi jaringan', en: 'Network simulation' } },
          { name: 'Atoll', note: { id: 'Perencanaan jaringan radio', en: 'Radio network planning' } },
          { name: 'Pathloss 5', note: { id: 'Perancangan link microwave', en: 'Microwave link design' } },
          { name: 'Microsoft Office', note: { id: 'Dokumentasi & laporan', en: 'Documentation & reports' } },
        ],
      },
      {
        id: 'video',
        icon: 'clapper',
        short: { id: 'Video & 3D', en: 'Video & 3D' },
        title: { id: 'Editing video & 3D', en: 'Video editing & 3D' },
        items: [
          { name: 'After Effects' },
          { name: 'Adobe Premiere Pro' },
          { name: 'CapCut' },
          { name: 'Topaz Video' },
          { name: 'Blender 3D / Goo Engine' },
        ],
      },
      {
        id: 'nonteknis',
        icon: 'people',
        short: { id: 'Nonteknis', en: 'Soft skills' },
        title: { id: 'Nonteknis', en: 'Soft skills' },
        items: [
          { name: { id: 'Berpikir analitis', en: 'Analytical thinking' } },
          { name: { id: 'Pemecahan masalah', en: 'Problem solving' } },
          { name: { id: 'Adaptasi', en: 'Adaptability' } },
          { name: { id: 'Komunikasi', en: 'Communication' } },
        ],
      },
    ],
    // end: null berarti masih berjalan. `school` boleh satu teks atau dua bahasa.
    education: [
      {
        start: 2023,
        end: null,
        school: { id: 'Politeknik Negeri Semarang', en: 'Semarang State Polytechnic' },
        major: { id: 'Teknik Telekomunikasi', en: 'Telecommunication Engineering' },
        // `desc` dipakai PDF CV; situs menampilkan gelar dan IPK secara terpisah.
        // Kalau IPK berubah, ganti di `desc` dan di `gpa` (tes menjaga keduanya sama).
        desc: { id: 'Sarjana Terapan · IPK 3,46 / 4,00', en: 'Applied Bachelor · GPA 3.46 / 4.00' },
        degree: { id: 'Sarjana Terapan', en: 'Applied Bachelor' },
        gpa: { id: '3,46', en: '3.46' },
        gpaScale: { id: '4,00', en: '4.00' },
      },
    ],
    // kind: 'work' (pekerjaan) | 'internship' (magang) | 'organization' (organisasi) |
    //       'committee' (kepanitiaan)
    // Masa: `start` + `end` (end: null = masih berjalan), atau satu `year` saja.
    //       `period` (opsional) = teks masa yang ditampilkan, mis. 'Mar – Agu 2026'.
    // Isi: `points` (butir tugas), `desc` (satu paragraf), atau keduanya. `org` opsional.
    // `summary` = satu baris (≤ 100 karakter) yang tampil di daftar; butir lengkap muncul di sheet.
    // `project` (opsional) = id proyek yang ditautkan dari sheet ("Lihat proyeknya").
    experience: [
      // Dari laporan magang (3 Maret – 30 Agustus 2026). Angka hasil uji sengaja tidak
      // dicantumkan: di laporan, tabel dan teksnya belum sama dan simpulannya menyebut
      // pengukuran masih perlu dilengkapi. NIM dan nama pembimbing tidak dicantumkan.
      {
        year: 2026,
        period: { id: 'Mar – Agu 2026', en: 'Mar – Aug 2026' },
        kind: 'internship',
        title: { id: 'Magang R&D – Embedded System', en: 'R&D Intern – Embedded Systems' },
        org: 'PT Technofood Sinergi Indonesia',
        summary: {
          id: 'Membangun tautan kendali ESP32 untuk drone penyemprot pertanian perusahaan.',
          en: 'Built an ESP32 control link for the company’s agricultural spraying drone.',
        },
        // Detail teknisnya ada di proyek ini (projects[].details), supaya tidak diulang.
        project: 'drone-esp-now',
        points: [
          {
            id: 'Magang enam bulan di divisi R&D (embedded system), pada sistem kendali drone penyemprot pertanian milik perusahaan.',
            en: 'Six-month internship in the R&D division (embedded systems), working on the control system of the company’s agricultural spraying drone.',
          },
          {
            id: 'Merancang dan membangun tautan kendali jarak jauh berlatensi rendah dengan ESP-NOW pada ESP32: transmitter berjoystick dan unit receiver.',
            en: 'Designed and built a low-latency remote-control link using ESP-NOW on ESP32: a joystick transmitter and a receiver unit.',
          },
          {
            id: 'Turut membantu menyelesaikan produk R&D lain: sistem Smart Bus Seat dan pemadam api otomatis.',
            en: 'Also helped complete other R&D products: the Smart Bus Seat system and an automatic fire extinguisher.',
          },
        ],
      },
      {
        start: 2020,
        end: null,
        kind: 'work',
        title: { id: 'Video Editor & Pengembang Konten Digital Lepas', en: 'Freelance Video Editor & Digital Content Developer' },
        summary: {
          id: 'Membesarkan akun TikTok hingga sekitar 280.000 pengikut.',
          en: 'Grew a TikTok account to about 280,000 followers.',
        },
        points: [
          {
            id: 'Menyunting berbagai jenis video untuk kebutuhan pemasaran, branding, dan promosi klien.',
            en: 'Edited various types of videos for marketing, branding, and client promotional needs.',
          },
          {
            id: 'Membangun dan mengelola akun TikTok hingga sekitar 280.000 pengikut.',
            en: 'Built and managed a TikTok account that grew to approximately 280,000 followers.',
          },
          {
            id: 'Mempromosikan situs web, aplikasi, layanan, dan sejumlah judul game lewat strategi konten digital.',
            en: 'Promoted websites, applications, services, and several game titles through digital content strategies.',
          },
          {
            id: 'Membuat konten berbasis tren untuk mempromosikan lagu-lagu populer di TikTok.',
            en: 'Created trend-based content to promote popular songs on TikTok.',
          },
          {
            id: 'Mengikuti dan memenangkan sejumlah proyek kampanye berbayar di bidang promosi digital dan pembuatan konten.',
            en: 'Participated in and won several paid campaign projects focused on digital promotion and content creation.',
          },
        ],
      },
      {
        start: 2025,
        end: null,
        kind: 'work',
        title: { id: 'Animator Karakter 3D Lepas', en: '3D Character Animation Freelancer' },
        summary: {
          id: 'Modeling, rigging, dan animasi karakter 3D di Blender.',
          en: 'Models, rigs and animates 3D characters in Blender.',
        },
        points: [
          {
            id: 'Membuat animasi karakter 3D dengan Blender.',
            en: 'Created 3D character animations using Blender.',
          },
          {
            id: 'Mengerjakan modeling, rigging, dan animasi untuk berbagai proyek kreatif dan promosi.',
            en: 'Performed modeling, rigging, and animation for various creative and promotional projects.',
          },
          {
            id: 'Bereksperimen dengan teknik visual untuk meningkatkan kualitas dan keragaman animasi tiga dimensi.',
            en: 'Experimented with visual techniques to enhance the quality and diversity of three-dimensional animations.',
          },
        ],
      },
    ],
    // Tiga proyek pertama: proyek R&D selama magang (dari laporan magang).
    // Empat berikutnya: praktikum (dari daftar skill di CV).
    // `label` (opsional) = keterangan kecil di sudut kartu. image boleh null.
    // `summary` = satu baris (≤ 100 karakter) di kartu; `desc` dan `details` (butir, opsional)
    // baru tampil di sheet. `category`: 'embedded' | 'labs' (segmen). `icon`: nama ikon di
    // src/lib/icon-paths.js.
    // TODO: lengkapi detailnya (mis. hasil, tangkapan layar di `image`, `link`). Foto dari
    // tempat magang hanya dipasang bila perusahaan mengizinkan dan tidak memuat wajah orang lain.
    projects: [
      // Tugas akhir (proposal seminar, 2026). Dikerjakan tim berempat; nama anggota lain dan
      // pembimbing sengaja tidak dicantumkan. status: 'ongoing' = masih berjalan.
      {
        id: 'ta-lebar-spoor',
        category: 'embedded',
        icon: 'rail',
        status: 'ongoing',
        label: { id: 'Tugas akhir · tim berempat', en: 'Final-year project · team of four' },
        summary: {
          id: 'Troli inspeksi yang mengukur lebar spoor dengan dua LiDAR, dikirim lewat 4G dan LoRaWAN.',
          en: 'Inspection trolley measuring rail gauge with two LiDARs, sent over 4G and LoRaWAN.',
        },
        title: { id: 'Sistem inspeksi lebar spoor rel berbasis IoT', en: 'IoT rail gauge inspection system' },
        desc: {
          id: 'Tugas akhir yang sedang dikerjakan: troli inspeksi yang mengukur lebar spoor rel secara otomatis selama bergerak, menandai tiap titik sebagai normal atau menyimpang beserta lokasinya, lalu mengirim hasilnya ke dashboard IoT.',
          en: 'My final-year project, in progress: an inspection trolley that measures rail gauge automatically while it moves, marks each point as normal or deviating with its location, and sends the results to an IoT dashboard.',
        },
        details: [
          {
            id: 'Dua sensor LiDAR TF-Luna dan mikrokontroler STM32F411RE; lebar spoor dihitung dengan metode diferensial, kalibrasi regresi linear, dan kompensasi suhu.',
            en: 'Two TF-Luna LiDAR sensors and an STM32F411RE microcontroller; gauge computed with a differential method, linear-regression calibration and temperature compensation.',
          },
          {
            id: 'Tiap titik diklasifikasikan normal (1065–1071 mm, PM No. 60 Tahun 2012) atau menyimpang, lengkap dengan koordinat GPS dan posisi KM.',
            en: 'Each point is classified as normal (1065–1071 mm, per regulation PM 60/2012) or deviating, with GPS coordinates and KM position.',
          },
          {
            id: 'Komunikasi hybrid: 4G LTE (MQTT) sebagai jalur utama dan LoRaWAN sebagai cadangan, dengan failover dan backfill.',
            en: 'Hybrid link: 4G LTE (MQTT) as the main path and LoRaWAN as backup, with failover and backfill.',
          },
        ],
        tools: ['STM32F411RE', 'LiDAR TF-Luna', 'LoRaWAN', '4G LTE', 'MQTT'],
      },
      {
        id: 'drone-esp-now',
        category: 'embedded',
        icon: 'drone',
        summary: {
          id: 'Transmitter berjoystick dan receiver ESP32 yang meneruskan perintah ke flight controller H7.',
          en: 'Joystick transmitter and ESP32 receiver feeding the H7 flight controller.',
        },
        title: { id: 'Kendali drone latensi rendah berbasis ESP-NOW', en: 'Low-latency drone control over ESP-NOW' },
        desc: {
          id: 'Tautan kendali jarak jauh untuk drone penyemprot pertanian: transmitter berjoystick dan receiver ESP32 yang meneruskan perintah ke flight controller H7. Masih tahap pengembangan awal: sudah diuji di dalam ruangan, belum uji terbang.',
          en: 'A remote-control link for an agricultural spraying drone: a joystick transmitter and an ESP32 receiver that forwards commands to the H7 flight controller. Still in early development: tested indoors, not yet flight-tested.',
        },
        // Detail teknis dari laporan magang (dipindah dari butir pengalaman).
        details: [
            {
              id: 'Merakit perangkat keras receiver (ESP32 di papan prototyping, konektor, distribusi daya 12 V / 5 V) dan menulis firmware transmitter serta receiver di Arduino IDE.',
              en: 'Assembled the receiver hardware (ESP32 on a prototyping board, connectors, 12 V / 5 V power distribution) and wrote the transmitter and receiver firmware in Arduino IDE.',
            },
            {
              id: 'Mengintegrasikan receiver dengan flight controller H7 lewat port serial dan memastikan perintah joystick terbaca di kanal masukannya.',
              en: 'Integrated the receiver with the drone’s H7 flight controller over a serial port and verified that joystick commands reached its input channels.',
            },
            {
              id: 'Menguji tautan secara bertahap (catu daya, pairing, penerusan sinyal) dan mengukur latensi, jitter, serta packet loss di dalam ruangan pada jarak 5–20 m.',
              en: 'Tested the link in stages (power, pairing, signal forwarding) and measured latency, jitter, and packet loss indoors at 5–20 m.',
            },
        ],
        tools: ['ESP32', 'ESP-NOW', 'Arduino IDE'],
        label: { id: 'Proyek magang · tahap awal', en: 'Internship project · early stage' },
        image: null,
      },
      {
        id: 'smart-bus-seat',
        category: 'embedded',
        icon: 'seat',
        summary: {
          id: 'Sistem keterisian kursi dan panggilan penumpang di bus.',
          en: 'Seat-occupancy and passenger-call system for buses.',
        },
        title: { id: 'Smart Bus Seat', en: 'Smart Bus Seat' },
        desc: {
          id: 'Sistem pemantauan keterisian kursi dan panggilan penumpang di bus, yang memadukan sensor, ESP32, PCB, indikator LED, gateway, Master Controller, dan aplikasi Head Unit. Saya membantu menyelesaikannya bersama tim R&D.',
          en: 'A seat-occupancy and passenger-call system for buses that combines sensors, ESP32, PCBs, LED indicators, a gateway, a Master Controller, and a Head Unit app. I helped complete it with the R&D team.',
        },
        tools: ['ESP32', 'PCB', 'Sensor'],
        label: { id: 'Proyek magang', en: 'Internship project' },
        image: null,
      },
      {
        id: 'pemadam-api-otomatis',
        category: 'embedded',
        icon: 'flame',
        summary: {
          id: 'Perangkat pemadam api otomatis berbasis modul ESP.',
          en: 'Automatic fire-extinguishing device built around an ESP module.',
        },
        title: { id: 'Pemadam Api Otomatis (PAO)', en: 'Automatic Fire Extinguisher (PAO)' },
        desc: {
          id: 'Perangkat pemadam kebakaran otomatis berbasis modul ESP. Saya membantu merakit komponennya, memasang modul ESP, memeriksa rangkaian elektroniknya, dan menguji sistemnya.',
          en: 'An automatic fire-extinguishing device built around an ESP module. I helped assemble its components, install the ESP module, check the electronic circuits, and test the system.',
        },
        tools: ['ESP', 'Embedded system'],
        label: { id: 'Proyek magang', en: 'Internship project' },
        image: null,
      },
      {
        id: 'packet-tracer',
        category: 'labs',
        icon: 'network',
        summary: {
          id: 'Topologi jaringan dirancang, dikonfigurasi, dan diuji dalam simulasi.',
          en: 'Network topologies designed, configured and tested in simulation.',
        },
        title: { id: 'Simulasi jaringan di Cisco Packet Tracer', en: 'Network simulation in Cisco Packet Tracer' },
        desc: {
          id: 'Merancang topologi jaringan, mengonfigurasi perangkatnya, lalu menguji konektivitas dalam simulasi.',
          en: 'Designed network topologies, configured the devices, and tested connectivity in simulation.',
        },
        tools: ['Cisco Packet Tracer'],
        label: { id: 'Praktikum kuliah', en: 'Coursework lab' },
        image: null,
      },
      {
        id: 'atoll',
        category: 'labs',
        icon: 'tower',
        summary: {
          id: 'Perencanaan cakupan dan kapasitas jaringan seluler.',
          en: 'Cellular coverage and capacity planning.',
        },
        title: { id: 'Perencanaan jaringan seluler dengan Atoll', en: 'Cellular network planning with Atoll' },
        desc: {
          id: 'Merencanakan cakupan dan kapasitas jaringan seluler, lalu menganalisis hasil simulasinya.',
          en: 'Planned cellular coverage and capacity, then analysed the simulation results.',
        },
        tools: ['Atoll'],
        label: { id: 'Praktikum kuliah', en: 'Coursework lab' },
        image: null,
      },
      {
        id: 'pathloss',
        category: 'labs',
        icon: 'link',
        summary: {
          id: 'Perancangan dan analisis kelayakan link microwave.',
          en: 'Microwave link design and feasibility analysis.',
        },
        title: { id: 'Desain link microwave dengan Pathloss 5', en: 'Microwave link design with Pathloss 5' },
        desc: {
          id: 'Merancang link radio microwave dan menganalisis kelayakan serta kinerjanya.',
          en: 'Designed a microwave radio link and analysed its feasibility and performance.',
        },
        tools: ['Pathloss 5'],
        label: { id: 'Praktikum kuliah', en: 'Coursework lab' },
        image: null,
      },
      {
        id: 'vsat',
        category: 'labs',
        icon: 'dish',
        summary: {
          id: 'Pointing antena dan pengukuran sinyal terima.',
          en: 'Antenna pointing and received-signal measurement.',
        },
        title: { id: 'Pointing dan pengukuran VSAT', en: 'VSAT pointing and measurement' },
        desc: {
          id: 'Mengarahkan antena VSAT ke satelit dan mengukur kualitas sinyal yang diterima.',
          en: 'Pointed a VSAT antenna at the satellite and measured the received signal quality.',
        },
        tools: ['VSAT'],
        label: { id: 'Praktikum kuliah', en: 'Coursework lab' },
        image: null,
      },
    ],
    // Dari CV. `year` (tahun terbit) dan `link` (tautan sertifikat) opsional: tanpa tahun,
    // nomor urut yang tampil. TODO: tambahkan tahun dan tautannya bila ada.
    certificates: [
      { id: 'ccna-itn', name: 'CCNA: Introduction to Networks', issuer: 'Cisco Networking Academy' },
      { id: 'ccna-srwe', name: 'CCNA: Switching, Routing, and Wireless Essentials', issuer: 'Cisco Networking Academy' },
      // Dari sertifikatnya: selesai 24 Feb 2026.
      { id: 'ccna-ensa', name: 'CCNA: Enterprise Networking, Security, and Automation', issuer: 'Cisco Networking Academy', year: 2026 },
    ],
  },

  editor: {
    // Showreel di bingkai HP. null = memakai klip karya pertama (sekarang: Darkside).
    showreel: null,
    // Karya asli (dikompres dengan scripts/compress-video.sh). platform: 'tiktok' | 'reels' | 'shorts'.
    // TODO: judulnya sementara (dari isi gambarnya); ganti sesukamu, dan tambahkan
    // `link` ke unggahan aslinya atau `desc` bila mau.
    works: [
      { id: 'work-8', title: { id: 'Darkside', en: 'Darkside' }, platform: 'tiktok', src: '/assets/video/work-8.mp4', poster: '/assets/poster/work-8.jpg' },
      { id: 'work-7', title: { id: 'Langit biru', en: 'Blue sky' }, platform: 'tiktok', src: '/assets/video/work-7.mp4', poster: '/assets/poster/work-7.jpg' },
      { id: 'work-1', title: { id: 'Mawar di bawah air', en: 'Underwater roses' }, platform: 'tiktok', src: '/assets/video/work-1.mp4', poster: '/assets/poster/work-1.jpg' },
      { id: 'work-2', title: { id: 'Close-up sakura', en: 'Sakura close-up' }, platform: 'tiktok', src: '/assets/video/work-2.mp4', poster: '/assets/poster/work-2.jpg' },
      { id: 'work-3', title: { id: 'Coupe ungu', en: 'Purple coupe' }, platform: 'tiktok', src: '/assets/video/work-3.mp4', poster: '/assets/poster/work-3.jpg' },
      { id: 'work-4', title: { id: 'Mobil balap putih', en: 'White racer' }, platform: 'tiktok', src: '/assets/video/work-4.mp4', poster: '/assets/poster/work-4.jpg' },
      { id: 'work-5', title: { id: 'Eye trend', en: 'Eye trend' }, platform: 'tiktok', src: '/assets/video/work-5.mp4', poster: '/assets/poster/work-5.jpg' },
      { id: 'work-6', title: { id: 'Senja keemasan', en: 'Golden hour' }, platform: 'tiktok', src: '/assets/video/work-6.mp4', poster: '/assets/poster/work-6.jpg' },
    ],
    // Statistik TikTok @kyoushvi dari TikTok Analytics, 28 hari (11 Nov – 8 Des 2026):
    // tayangan 2,5 jt; suka 122,8 rb; dibagikan 9,6 rb; komentar 833; kunjungan profil 9,5 rb.
    // Tampil di hero Editor. Kosongkan items ([]) untuk menyembunyikannya.
    stats: {
      period: { id: 'TikTok · 11 Nov – 8 Des 2026', en: 'TikTok · Nov 11 – Dec 8, 2026' },
      items: [
        { id: 'views', value: { id: '2,5 jt', en: '2.5M' }, label: { id: 'Tayangan bulanan', en: 'Monthly views' } },
        { id: 'likes', value: { id: '122,8 rb', en: '122.8K' }, label: { id: 'Suka', en: 'Likes' } },
        { id: 'shares', value: { id: '9,6 rb', en: '9.6K' }, label: { id: 'Dibagikan', en: 'Shares' } },
      ],
    },
    // status: 'upcoming' | 'live'.
    // art: ikon aplikasi game itu (persegi, tampil utuh dan berwarna asli), atau null.
    games: [
      // Status per 9 Des 2026: NTE rilis 29 Apr 2026; Ananta dijadwalkan 15 Jan 2027;
      // Nexus Anima dijadwalkan musim semi 2027.
      { id: 'nte', name: 'Neverness to Everness', status: 'live', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/neverness-to-everness.webp' },
      { id: 'wuwa', name: 'Wuthering Waves', status: 'live', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/wuthering-waves.webp' },
      { id: 'ananta', name: 'Ananta', status: 'upcoming', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/ananta.webp' },
      { id: 'star-rail', name: 'Honkai: Star Rail', status: 'live', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/honkai-star-rail.webp' },
      { id: 'silver-palace', name: 'Silver Palace', status: 'upcoming', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/silver-palace.webp' },
      { id: 'nexus-anima', name: 'Honkai: Nexus Anima', status: 'upcoming', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/honkai-nexus-anima.webp' },
      { id: 'endfield', name: 'Arknights: Endfield', status: 'live', role: { id: 'Kreator konten', en: 'Content creator' }, art: '/assets/img/games/arknights-endfield.webp' },
    ],
    // Software yang dipakai. Urutannya juga dipakai ubin yang melayang di bagian showreel.
    // icon: file logo di public/assets/img/tools/ (SVG/PNG), atau null untuk ubin huruf `short`.
    // color = warna ubin, ink = warna huruf. fill: true = logo sudah berupa ikon aplikasi utuh
    // (memenuhi ubin); tanpa itu logo diletakkan di tengah ubin berwarna.
    software: [
      { id: 'after-effects', name: 'After Effects', short: 'Ae', color: '#00005B', ink: '#9999FF', icon: '/assets/img/tools/after-effects.svg', fill: true },
      { id: 'blender', name: 'Blender', short: 'Bl', color: '#EA7600', ink: '#FFFFFF', icon: '/assets/img/tools/blender.svg' },
      // Goo Engine tidak punya logo sendiri; halaman resminya memakai lambang DillonGoo Studios.
      { id: 'goo-engine', name: 'Goo Engine', short: 'Goo', color: '#000000', ink: '#00DD55', icon: '/assets/img/tools/goo-engine.png', fill: true },
      { id: 'media-encoder', name: 'Media Encoder', short: 'Me', color: '#00005B', ink: '#9999FF', icon: '/assets/img/tools/media-encoder.svg', fill: true },
      { id: 'topaz-video', name: 'Topaz Video', short: 'Tz', color: '#000000', ink: '#D3FF52', icon: '/assets/img/tools/topaz-video.svg', fill: true },
    ],
    // Alat buatan sendiri (bagian "Tools I built"). Kosongkan ([]) untuk menyembunyikan bagiannya.
    // kind: 'blender' | 'after-effects' | 'software'. status (opsional): 'development'.
    // demo: video pendek tanpa suara yang berulang (≤ 2 MB), dengan ukuran aslinya dalam piksel;
    //   atau `image` (tangkapan layar) sebagai ganti src + poster.
    //   note (opsional): keterangan di bawah demo, menggantikan keterangan bawaan.
    //   real: true  = rekaman panel asli yang berjalan dalam mode pratinjau di browser;
    //   real: false = sebagian ilustrasi (AniMate: panelnya tangkapan layar asli, viewport-nya gambar).
    // Yang masuk ke sini hanya demo dan keterangan; kode sumber alatnya tidak ikut.
    // TODO: periksa keterangannya. KyoushviHub ditulis dari tangkapan layarnya saja, dan
    // demonya disusun di atas tangkapan layar itu (kode aplikasinya tidak ada di repo).
    tools: [
      {
        id: 'animate',
        name: 'AniMate!',
        kind: 'blender',
        version: '0.9.0',
        status: 'development',
        tagline: {
          id: 'Add-on Blender untuk menyiapkan dan menganimasikan karakter game.',
          en: 'A Blender add-on that sets up and animates game characters.',
        },
        points: [
          { id: 'Setup karakter sekali klik: model, material, dan rig, lengkap dengan laporan hasilnya', en: 'One-click character setup: model, materials and rig, with a setup report' },
          { id: 'Alat animasi: walk, dance mengikuti ketukan lagu, lipsync dari audio, dan pose library', en: 'Animation tools: walk, beat-synced dance, lipsync from audio and a pose library' },
          { id: 'Rambut dan baju bergerak dengan pegas yang di-bake jadi keyframe', en: 'Hair and cloth that move with spring motion baked to keyframes' },
          { id: 'Kamera, ukuran, dan render siap untuk Shorts, Reels, dan TikTok', en: 'Camera, size and render ready for Shorts, Reels and TikTok' },
        ],
        note: {
          id: 'Dibangun di atas Gacha Setup yang open-source (GPL-3.0); alat animasi, antarmuka, dan mereknya buatan sendiri.',
          en: 'Built on the open-source Gacha Setup (GPL-3.0); the animation toolkit, interface and brand are my own.',
        },
        demo: { src: '/assets/video/tools/animate.mp4', poster: '/assets/poster/tools/animate.jpg', width: 1280, height: 800, real: false },
      },
      {
        id: 'kyoushvi-tools',
        name: 'KyoushviTools',
        kind: 'after-effects',
        version: '1.3.0',
        tagline: {
          id: 'Panel serba guna untuk After Effects: teks, layer, beat, dan render.',
          en: 'An all-in-one After Effects panel: text, layers, beats and render.',
        },
        points: [
          { id: 'Lebih dari 40 preset animasi teks dengan pratinjau langsung: In, Out, atau keduanya', en: 'More than 40 text animation presets with a live preview: In, Out or both' },
          { id: 'Null, adjustment layer, camera rig, dan solid sekali klik; precompose dan sequence per layer', en: 'One-click nulls, adjustment layers, camera rigs and solids; precompose and sequence per layer' },
          { id: 'Deteksi ketukan dari file audio, lalu membuat marker di layer atau komposisi', en: 'Beat detection from an audio file, then markers on the layer or the composition' },
          { id: 'Render banyak klip sekaligus di latar belakang, dengan pola nama file', en: 'Batch-renders clips in the background with file-name templates' },
        ],
        demo: { src: '/assets/video/tools/kyoushvi-tools.mp4', poster: '/assets/poster/tools/kyoushvi-tools.jpg', width: 680, height: 1280, real: true },
      },
      {
        id: 'kyoushvi-curve',
        name: 'KyoushviCurve',
        kind: 'after-effects',
        version: '0.4.0',
        tagline: {
          id: 'Editor kurva easing untuk keyframe After Effects.',
          en: 'An easing curve editor for After Effects keyframes.',
        },
        points: [
          { id: 'Empat jenis kurva: Bézier, Elastic, Bounce, dan Steps', en: 'Four curve engines: Bézier, Elastic, Bounce and Steps' },
          { id: '45 preset bawaan, ditambah preset buatan sendiri', en: '45 built-in presets, plus your own' },
          { id: 'Diterapkan sebagai keyframe hasil bake atau sebagai expression yang tetap hidup', en: 'Applies as baked keyframes or as a live expression' },
          { id: 'Mengambil kurva dari keyframe terpilih dan menyalinnya sebagai cubic-bezier', en: 'Picks the curve from selected keyframes and copies it as cubic-bezier' },
        ],
        demo: { src: '/assets/video/tools/kyoushvi-curve.mp4', poster: '/assets/poster/tools/kyoushvi-curve.jpg', width: 680, height: 1280, real: true },
      },
      {
        id: 'kyoushvi-presets',
        name: 'KyoushviPresets',
        kind: 'after-effects',
        version: '0.3.0',
        tagline: {
          id: 'Browser preset efek dan look untuk After Effects.',
          en: 'A preset browser for effects and looks in After Effects.',
        },
        points: [
          { id: 'Menyimpan efek dari layer terpilih sebagai preset', en: 'Saves the effects of the selected layers as a preset' },
          { id: 'Pencarian nama, efek, dan #tag; favorit, terakhir dipakai, dan folder', en: 'Search by name, effect or #tag; favourites, recently used and folders' },
          { id: 'Diterapkan ke layer terpilih atau ke adjustment layer baru', en: 'Applies to the selected layers or to a new adjustment layer' },
          { id: 'Memberi tanda bila preset butuh plugin atau file yang tidak ada', en: 'Flags presets that need a plugin or file that is missing' },
        ],
        demo: { src: '/assets/video/tools/kyoushvi-presets.mp4', poster: '/assets/poster/tools/kyoushvi-presets.jpg', width: 640, height: 1200, real: true },
      },
      {
        id: 'kyoushvi-hub',
        name: 'KyoushviHub',
        kind: 'software',
        tagline: {
          id: 'Aplikasi desktop yang menggandakan frame rate video dengan RIFE, plus pengunduh video.',
          en: 'A desktop app that multiplies a video’s frame rate with RIFE, plus a video downloader.',
        },
        points: [
          { id: 'Frame rate 2× atau 4×: RIFE membuat frame di antara frame aslinya', en: 'Frame rate 2× or 4×: RIFE generates the frames between yours' },
          { id: 'Menerima MP4, MOV, MKV, WebM, dan lainnya; cukup seret klipnya ke jendela', en: 'Takes MP4, MOV, MKV, WebM and more; just drop a clip on the window' },
          { id: 'Pilihan model dan kualitas, dengan sakelar HDR', en: 'Model and quality choices, with an HDR switch' },
          { id: 'Tab Downloader dan panel Activity dalam satu aplikasi', en: 'A Downloader tab and an Activity panel in one app' },
        ],
        // Tampilan aslinya (dari tangkapan layar aplikasi); jalannya proses digambar ulang, bukan rekaman.
        demo: {
          src: '/assets/video/tools/kyoushvi-hub.mp4', poster: '/assets/poster/tools/kyoushvi-hub.jpg', width: 960, height: 600, real: false,
          note: { id: 'Tampilan asli, jalannya proses ilustrasi', en: 'Real interface, illustrative run' },
        },
      },
    ],
    // Alur kerja per jenis karya.
    workflows: [
      {
        id: 'short',
        name: { id: 'Video pendek', en: 'Short video' },
        steps: [
          { id: 'prep', name: { id: 'Siapkan footage', en: 'Footage prep' } },
          { id: 'deadframe', name: { id: 'Buang dead frame', en: 'Remove dead frames' } },
          { id: 'flowframe', name: { id: 'Buat flow frame', en: 'Make flow frames' }, note: { id: 'RIFE di KyoushviHub', en: 'RIFE in KyoushviHub' } },
          { id: 'edit', name: { id: 'Edit', en: 'Edit' }, note: { id: 'After Effects', en: 'After Effects' } },
          { id: 'upscale', name: { id: 'Upscale', en: 'Upscale' }, note: { id: 'Topaz Video', en: 'Topaz Video' } },
          { id: 'post', name: { id: 'Posting', en: 'Post' }, note: { id: 'TikTok, Reels, Shorts', en: 'TikTok, Reels, Shorts' } },
        ],
      },
      {
        id: '3d',
        name: { id: 'Animasi 3D', en: '3D animation' },
        steps: [
          { id: 'setup', name: { id: 'Setup karakter', en: 'Character setup' }, note: { id: 'Rig, shader, cahaya', en: 'Rig, shader, lighting' } },
          { id: 'animate', name: { id: 'Animasi di Blender', en: 'Animate in Blender' }, note: { id: 'Gerak badan, wajah, kamera', en: 'Body, face, camera' } },
          { id: 'finish', name: { id: 'Rapikan di After Effects', en: 'Finish in After Effects' }, note: { id: 'Warna, efek, teks', en: 'Colour, effects, type' } },
          { id: 'export', name: { id: 'Ekspor 9:16', en: 'Export 9:16' }, note: { id: 'TikTok, Reels, Shorts', en: 'TikTok, Reels, Shorts' } },
        ],
      },
    ],
  },

  // Kontak yang tampil di situs dan di PDF CV. platform: 'email' | 'github' | 'tiktok' |
  // 'instagram' | 'youtube' (menentukan ikonnya). Email memakai awalan mailto:.
  // Nomor HP dan alamat rumah sengaja TIDAK dicantumkan (situs ini publik).
  contacts: [
    // editorUrl (opsional): alamat yang dipakai di mode Editor sebagai ganti url.
    { platform: 'email', url: 'mailto:raidakbar3@gmail.com', editorUrl: 'mailto:kyoushvicontact@gmail.com', label: { id: 'Email', en: 'Email' } },
    { platform: 'github', url: 'https://github.com/kyospi', label: { id: 'GitHub', en: 'GitHub' } },
    // modes (opsional): kontak hanya tampil di mode yang disebut. Tanpa itu tampil di keduanya.
    { platform: 'tiktok', url: 'https://www.tiktok.com/@kyoushvi', label: { id: 'TikTok', en: 'TikTok' }, modes: ['editor'] },
    { platform: 'instagram', url: 'https://www.instagram.com/kyoushvi/', label: { id: 'Instagram', en: 'Instagram' }, modes: ['editor'] },
  ],
};
