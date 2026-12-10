// Ganti kostum dengan tetesan cairan yang langsung memperlihatkan halaman tujuan.
//
// Caranya: halaman LAMA disalin menjadi "bayangan" (#mode-ghost) yang menutup
// layar, lalu halaman asli langsung diganti ke mode baru di bawahnya. Setelah
// itu bayangan dilubangi dengan bentuk cairan (clip-path), jadi di dalam
// cairan yang terlihat adalah halaman baru yang sebenarnya, bukan warna polos:
// 1. Satu tetes jatuh dari atas layar ke foto.
// 2. Tetes itu pecah dan menyebar. Di depannya jatuh tetes-tetes kecil yang
//    lalu ditelan dan menyatu dengan cairan utama.
// 3. Saat cairan sudah melewati seluruh layar, bayangan dibuang.
//
// Bentuk cairan dihitung sebagai medan jarak pada kisi kasar: lingkaran utama
// yang tepinya bergelombang halus, digabung secara lunak dengan tetes-tetes
// kecil, sehingga pertemuan dua bentuk selalu membulat seperti air. Garis
// tepinya lalu ditelusuri (marching squares) menjadi beberapa kontur tertutup
// dan dihaluskan jadi kurva, sehingga path-nya pendek dan ringan digambar.

const DURATION = 1900; // ms
const IMPACT = 0.16; // tetes menyentuh halaman
const BEADS = 12; // tetes yang jatuh di depan cairan
const SPRAY = 6; // percikan saat tetes pertama pecah
const BEAD = 13; // jari-jari tetes pertama (px)
const GOO = 46; // seberapa jauh dua bentuk saling menarik sebelum menyatu

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const span = (a, b, x) => clamp01((x - a) / (b - a));
const mix = (a, b, x) => a + (b - a) * x;
const smooth = (x) => x * x * (3 - 2 * x);
const easeOutBack = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
// Sebaran: letupan kecil saat tetes pecah, lalu melaju dan melambat dengan lembut.
const spread = (s) => 0.045 * (1 - Math.exp(-10 * s)) / (1 - Math.exp(-10)) + 0.955 * (0.34 * s + 0.66 * smooth(s));
// Gabungan lunak dua jarak.
const blend = (a, b, k) => {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return b + (a - b) * h - k * h * (1 - h);
};

// Angka acak yang selalu sama untuk benih yang sama.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Menyebar titik di layar supaya tidak bergerombol: tiap titik baru dipilih
// dari beberapa calon, yang paling jauh dari titik yang sudah ada.
function scatter(count, random, { width, height, originX, originY, minDistance }) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    let best = null;
    for (let tries = 0; tries < 10; tries += 1) {
      const x = mix(0.05, 0.95, random()) * width;
      const y = mix(0.08, 0.94, random()) * height;
      const dist = Math.hypot(x - originX, y - originY);
      if (dist < minDistance) continue;
      const gap = points.reduce((nearest, point) => Math.min(nearest, Math.hypot(x - point.x, y - point.y)), Infinity);
      if (!best || gap > best.gap) best = { x, y, dist, gap };
    }
    if (best) points.push(best);
  }
  return points;
}

// Waktu (0..1) pertama kali `test(t)` benar di antara `from` dan `to`.
function firstTime(from, to, test) {
  const steps = 240;
  for (let i = 0; i <= steps; i += 1) {
    const t = mix(from, to, i / steps);
    if (test(t)) return t;
  }
  return to;
}

const supported = () => typeof CSS !== 'undefined' && CSS.supports('clip-path', 'path("M0 0L1 0L1 1Z")');

// Salinan diam halaman lama (bar atas, hero, tab bar) dengan warna mode lama.
// Id dan penanda bagian dibuang supaya tidak ada elemen kembar yang ikut
// terpilih oleh skrip lain; id di dalam SVG dibiarkan (dipakai filternya).
function buildGhost(mode, parts) {
  const ghost = document.createElement('div');
  ghost.id = 'mode-ghost';
  ghost.dataset.mode = mode;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  for (const part of parts) {
    if (!part) continue;
    const copy = part.cloneNode(true);
    for (const el of [copy, ...copy.querySelectorAll('*')]) {
      if (!el.closest('svg')) el.removeAttribute('id');
      for (const name of ['data-section', 'data-anchor-for', 'tabindex', 'aria-controls', 'aria-labelledby']) el.removeAttribute(name);
    }
    ghost.append(copy);
  }
  return ghost;
}

// Dua riak tipis yang melebar dari titik jatuh, di bawah bayangan (jadi hanya
// terlihat di bagian yang sudah dilewati cairan).
function buildRings(originX, originY, size) {
  const rings = document.createElement('div');
  rings.id = 'liquid-rings';
  rings.setAttribute('aria-hidden', 'true');
  rings.style.setProperty('--ring-x', `${Math.round(originX)}px`);
  rings.style.setProperty('--ring-y', `${Math.round(originY)}px`);
  rings.style.setProperty('--ring-size', `${Math.round(size)}px`);
  rings.append(document.createElement('i'), document.createElement('i'));
  return rings;
}

// Memainkan efek. `apply()` mengganti mode secara sinkron dan dipanggil begitu
// bayangan halaman lama (`from`) terpasang. Mengembalikan false bila efek tidak
// bisa dijalankan; pemanggil lalu mengganti mode secara langsung.
export async function playLiquidFx({ from, apply }) {
  const hero = document.getElementById('beranda');
  if (!hero || !supported()) return false;
  const root = document.documentElement;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const rect = hero.querySelector('[data-portrait]')?.getBoundingClientRect();
  const originX = rect ? rect.left + rect.width / 2 : width * 0.7;
  const originY = rect ? Math.min(rect.top + rect.height * 0.42, height * 0.8) : height * 0.5;

  const scale = Math.min(1, Math.max(0.6, width / 1100)); // tetes lebih kecil di layar sempit
  const wobbleMax = 58 * scale;
  const farthest = Math.max(
    Math.hypot(originX, originY), Math.hypot(width - originX, originY),
    Math.hypot(originX, height - originY), Math.hypot(width - originX, height - originY),
  );
  // Jari-jari saat cairan sudah melewati seluruh layar: sudut terjauh ditambah
  // gelombang tepi (tepi bisa masuk paling jauh 1,7 kali besar gelombangnya).
  const reach = farthest + wobbleMax * 1.7 + 16;
  const radiusAt = (t) => (t < IMPACT ? 0 : mix(BEAD, reach, spread(span(IMPACT, 1, t))));

  const random = seeded(from === 'telko' ? 7 : 19);
  const ahead = scatter(BEADS, random, { width, height, originX, originY, minDistance: 150 * scale }).map((point) => {
    const radius = mix(10, 30, random() ** 1.6) * scale;
    const lead = mix(140, 250, random()) * scale;
    return { ...point, radius, at: firstTime(IMPACT, 1, (t) => radiusAt(t) >= point.dist - lead) };
  });
  const spray = Array.from({ length: SPRAY }, (_, i) => {
    const angle = (i / SPRAY) * Math.PI * 2 + random() * 0.8;
    return { angle, far: mix(150, 290, random()) * scale, radius: mix(7, 12, random()) * scale };
  });

  // Kisi untuk medan jarak. Sel kecil = tepi lebih halus tapi hitungan lebih
  // banyak, jadi di layar besar selnya diperbesar (paling banyak ~26 ribu titik).
  // Kisi dilebihkan dua sel di tiap sisi dan cincin terluarnya dipaksa "di luar
  // cairan", supaya setiap kontur selalu tertutup (tidak putus di tepi layar).
  const cell = Math.max(width > 900 ? 9 : 7, Math.ceil(Math.sqrt((width * height) / 26000)));
  const PAD = 2;
  const cols = Math.ceil(width / cell) + 1 + PAD * 2;
  const rows = Math.ceil(height / cell) + 1 + PAD * 2;
  const gx = (i) => (i - PAD) * cell;
  const gy = (j) => (j - PAD) * cell;
  const toI = (x) => Math.round(x / cell) + PAD;
  const field = new Float32Array(cols * rows);
  const fallFrom = -60; // tetes mulai dari atas tepi layar
  const minBead = cell * 0.9; // tetes yang lebih kecil dari satu sel bisa lolos dari kisi

  // Mengisi medan: negatif di dalam cairan, positif di luar.
  const fill = (t) => {
    const seconds = (t * DURATION) / 1000;
    if (t < IMPACT) {
      // Tetes jatuh makin cepat; ekornya memanjang mengikuti kecepatannya.
      const fall = t / IMPACT;
      const cy = mix(fallFrom, originY, fall * fall);
      const r1 = BEAD;
      const r2 = r1 * 0.1;
      const h = BEAD * mix(2.2, 4.6, fall);
      const b = (r1 - r2) / h;
      const a = Math.sqrt(1 - b * b);
      field.fill(1000);
      const i0 = Math.max(1, toI(originX - r1 - cell * 2));
      const i1 = Math.min(cols - 2, toI(originX + r1 + cell * 2));
      const j0 = Math.max(1, toI(cy - h - r1 - cell * 2));
      const j1 = Math.min(rows - 2, toI(cy + r1 + cell * 2));
      for (let j = j0; j <= j1; j += 1) {
        for (let i = i0; i <= i1; i += 1) {
          const qx = Math.abs(gx(i) - originX);
          const qy = cy - gy(j);
          const k = qx * -b + qy * a;
          let d;
          if (k < 0) d = Math.hypot(qx, qy) - r1;
          else if (k > a * h) d = Math.hypot(qx, qy - h) - r2;
          else d = qx * a + qy * b - r1;
          field[j * cols + i] = d;
        }
      }
      return;
    }
    const radius = radiusAt(t);
    const amp = Math.min(radius * 0.2, wobbleMax);
    const band = amp * 1.7 + GOO + cell * 2; // di luar jalur ini gelombang tepi tidak mengubah tanda
    for (let j = 1; j < rows - 1; j += 1) {
      const py = gy(j);
      const vy = py - originY;
      for (let i = 1; i < cols - 1; i += 1) {
        const px = gx(i);
        const vx = px - originX;
        let d = Math.hypot(vx, vy) - radius;
        if (d > -band && d < band) {
          const angle = Math.atan2(vy, vx);
          const qx = px / 100;
          const qy = py / 100;
          d -= amp * (0.34 * Math.sin(3 * angle + 0.6 + seconds * 1.3) + 0.22 * Math.sin(5 * angle + 2.1 - seconds * 1.7)
            + 0.3 * (Math.sin(qx * 1.9 + qy * 1.1 + seconds * 0.9) + Math.sin(qy * 2.1 - qx * 1.3 - seconds * 1.1 + 1.7)
            + Math.sin(qx * 0.6 - qy * 2.6 + seconds * 0.7 + 4.2) + 0.6 * Math.sin(qx * 2.9 - qy * 0.4 - seconds * 1.4 + 2.9)));
        }
        field[j * cols + i] = d;
      }
    }
    // Tetes kecil: hanya sel di sekitarnya yang perlu dihitung ulang.
    const merge = (x, y, r) => {
      if (r <= 0.5) return;
      const size = Math.max(r, minBead);
      const pad = size + GOO + cell;
      const i0 = Math.max(1, toI(x - pad));
      const i1 = Math.min(cols - 2, toI(x + pad));
      const j0 = Math.max(1, toI(y - pad));
      const j1 = Math.min(rows - 2, toI(y + pad));
      for (let j = j0; j <= j1; j += 1) {
        for (let i = i0; i <= i1; i += 1) {
          const index = j * cols + i;
          field[index] = blend(field[index], Math.hypot(gx(i) - x, gy(j) - y) - size, GOO);
        }
      }
    };
    for (const bead of ahead) merge(bead.x, bead.y, bead.radius * easeOutBack(span(bead.at, bead.at + 0.08, t)));
    const fly = 1 - (1 - span(IMPACT, IMPACT + 0.09, t)) ** 2.4;
    for (const bit of spray) {
      const distance = mix(BEAD, bit.far, fly);
      merge(originX + Math.cos(bit.angle) * distance, originY + Math.sin(bit.angle) * distance, bit.radius * Math.min(1, fly * 3));
    }
    // Cincin terluar selalu di luar cairan.
    for (let i = 0; i < cols; i += 1) {
      field[i] = 1000;
      field[(rows - 1) * cols + i] = 1000;
    }
    for (let j = 0; j < rows; j += 1) {
      field[j * cols] = 1000;
      field[j * cols + cols - 1] = 1000;
    }
  };

  // --- Kontur cairan ---
  // Tiap titik potong tepi cairan dengan rusuk kisi punya kunci: rusuk mendatar
  // (i,j)-(i+1,j) = j*cols+i, rusuk tegak (i,j)-(i,j+1) = SIZE + j*cols+i.
  // Tiap titik potong tersambung ke tepat dua tetangga; menelusurinya
  // menghasilkan kontur-kontur tertutup.
  const SIZE = cols * rows;
  const linkA = new Int32Array(SIZE * 2);
  const linkB = new Int32Array(SIZE * 2);
  const pointX = new Float32Array(SIZE * 2);
  const pointY = new Float32Array(SIZE * 2);
  const seen = new Uint8Array(SIZE * 2);
  const keys = [];
  const connect = (a, b) => {
    if (linkA[a] < 0) linkA[a] = b; else linkB[a] = b;
    if (linkA[b] < 0) linkA[b] = a; else linkB[b] = a;
  };
  const round = (value) => Math.round(value * 10) / 10;
  // Bingkai luar path: seluruh layar (halaman lama). Kontur cairan melubanginya (evenodd).
  const frameRect = `M-20 -20H${width + 20}V${height + 20}H-20Z`;

  const outline = () => {
    linkA.fill(-1);
    linkB.fill(-1);
    seen.fill(0);
    keys.length = 0;
    for (let j = 0; j < rows - 1; j += 1) {
      for (let i = 0; i < cols - 1; i += 1) {
        const index = j * cols + i;
        const a = field[index]; // kiri atas
        const b = field[index + 1]; // kanan atas
        const c = field[index + cols + 1]; // kanan bawah
        const d = field[index + cols]; // kiri bawah
        const kind = (a < 0 ? 8 : 0) | (b < 0 ? 4 : 0) | (c < 0 ? 2 : 0) | (d < 0 ? 1 : 0);
        if (kind === 0 || kind === 15) continue;
        const top = index;
        const bottom = index + cols;
        const left = SIZE + index;
        const right = SIZE + index + 1;
        // Titik potong di rusuk atas dan kiri dicatat oleh sel ini; rusuk bawah
        // dan kanan dicatat juga (nilainya sama bila dihitung sel tetangga).
        if ((a < 0) !== (b < 0)) { pointX[top] = gx(i) + cell * (a / (a - b)); pointY[top] = gy(j); if (!seen[top]) { seen[top] = 1; keys.push(top); } }
        if ((d < 0) !== (c < 0)) { pointX[bottom] = gx(i) + cell * (d / (d - c)); pointY[bottom] = gy(j + 1); if (!seen[bottom]) { seen[bottom] = 1; keys.push(bottom); } }
        if ((a < 0) !== (d < 0)) { pointX[left] = gx(i); pointY[left] = gy(j) + cell * (a / (a - d)); if (!seen[left]) { seen[left] = 1; keys.push(left); } }
        if ((b < 0) !== (c < 0)) { pointX[right] = gx(i + 1); pointY[right] = gy(j) + cell * (b / (b - c)); if (!seen[right]) { seen[right] = 1; keys.push(right); } }
        switch (kind) {
          case 1: case 14: connect(left, bottom); break;
          case 2: case 13: connect(bottom, right); break;
          case 3: case 12: connect(left, right); break;
          case 4: case 11: connect(top, right); break;
          case 6: case 9: connect(top, bottom); break;
          case 7: case 8: connect(top, left); break;
          case 5: connect(top, left); connect(bottom, right); break;
          default: connect(top, right); connect(left, bottom); break; // 10
        }
      }
    }
    // Telusuri tiap kontur, lalu haluskan: kurva kuadrat lewat titik tengah antar titik.
    let path = frameRect;
    for (const startKey of keys) {
      if (seen[startKey] !== 1) continue;
      const xs = [];
      const ys = [];
      let previous = -1;
      let current = startKey;
      while (current >= 0 && seen[current] === 1) {
        seen[current] = 2;
        xs.push(pointX[current]);
        ys.push(pointY[current]);
        const next = linkA[current] !== previous ? linkA[current] : linkB[current];
        previous = current;
        current = next;
      }
      const n = xs.length;
      if (n < 3) continue;
      path += `M${round((xs[n - 1] + xs[0]) / 2)} ${round((ys[n - 1] + ys[0]) / 2)}`;
      for (let k = 0; k < n; k += 1) {
        const m = (k + 1) % n;
        path += `Q${round(xs[k])} ${round(ys[k])} ${round((xs[k] + xs[m]) / 2)} ${round((ys[k] + ys[m]) / 2)}`;
      }
      path += 'Z';
    }
    return path;
  };

  const ghost = buildGhost(from, [document.querySelector('header.topbar'), hero, document.getElementById('tab-bar')]);
  const rings = buildRings(originX, originY, reach * 2);
  const cleanup = () => {
    ghost.remove();
    rings.remove();
    delete root.dataset.fx;
  };
  root.style.setProperty('--fx-x', `${Math.round(originX)}px`);
  root.style.setProperty('--fx-y', `${Math.round(originY)}px`);
  document.body.append(rings, ghost);
  root.dataset.fx = 'cairan';
  try {
    apply(); // halaman asli kini mode baru, masih tertutup bayangan
  } catch (error) {
    cleanup();
    throw error;
  }

  return new Promise((resolve) => {
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      try {
        if (t >= IMPACT) rings.dataset.on = 'true';
        if (t < 1) {
          fill(t);
          ghost.style.clipPath = `path(evenodd, "${outline()}")`;
          requestAnimationFrame(frame);
          return;
        }
      } catch {
        // Bila ada yang gagal di tengah jalan, langsung tampilkan halaman baru.
      }
      cleanup();
      resolve(true);
    };
    requestAnimationFrame(frame);
  });
}
