#!/usr/bin/env bash
# Mengompres satu klip untuk galeri karya (atau showreel) mode Editor.
#
# Cara pakai:  bash scripts/compress-video.sh <file-video> <nama> [hd]
# Contoh:      bash scripts/compress-video.sh ~/Videos/edit-changli.mov work-7
#              bash scripts/compress-video.sh ~/Videos/reel.mp4 work-8 hd
#
# Hasil:
#   public/assets/video/<nama>.mp4   H.264, 720×1280 (9:16, dipotong di tengah bila perlu),
#                             audio AAC (untuk tombol "Tonton dengan suara"), faststart,
#                             ukuran ≤ 10 MB, tanpa metadata
#                             (lokasi GPS, judul, tanggal dari HP ikut dibuang)
#   public/assets/poster/<nama>.jpg  frame pada detik ke-1
# Dengan "hd" (untuk klip utama yang tampil di Showreel): 1080×1920, laju bit dibatasi
# sekitar 5 Mbps supaya tetap lancar diputar, ukuran ≤ 25 MB.
# Lalu tambahkan klipnya ke editor.works di src/content/content.js.
#
# OUT_DIR (opsional) mengganti folder tujuan; bawaan: folder repo ini.
set -euo pipefail

if [ $# -lt 2 ] || [ $# -gt 3 ]; then
  echo "Cara pakai: bash scripts/compress-video.sh <file-video> <nama> [hd]" >&2
  exit 2
fi
command -v ffmpeg >/dev/null || { echo "ffmpeg belum terpasang. Pasang dulu dari https://ffmpeg.org/download.html" >&2; exit 1; }

input=$1
name=$2
[ -f "$input" ] || { echo "File tidak ditemukan: $input" >&2; exit 1; }
case "$name" in *[!a-z0-9-]*|'') echo "Nama hanya boleh huruf kecil, angka, dan tanda minus: $name" >&2; exit 1 ;; esac

root=${OUT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}
mkdir -p "$root/public/assets/video" "$root/public/assets/poster"
out="$root/public/assets/video/$name.mp4"
poster="$root/public/assets/poster/$name.jpg"
case "${3:-}" in
  '') width=720; height=1280; limit_mb=10; crf=23; rate=() ;;
  hd) width=1080; height=1920; limit_mb=25; crf=20; rate=(-maxrate 4800k -bufsize 9600k) ;;
  *) echo "Argumen ketiga hanya boleh: hd" >&2; exit 2 ;;
esac
limit=$((limit_mb * 1024 * 1024))

# Potong tengah ke 9:16, lalu skala ke ukuran tujuan.
filter="crop='min(iw,ih*9/16)':'min(ih,iw*16/9)',scale=$width:$height:flags=lanczos,setsar=1"

# Suara dua kanal dipetakan per nomor kanal ke stereo. Sebagian hasil ekspor menandai
# kanalnya dengan tata letak yang tidak dikenal di tengah klip, dan tanpa ini konversinya gagal.
audio=()
channels=$(ffprobe -v error -select_streams a:0 -show_entries stream=channels -of csv=p=0 "$input" | head -n 1)
if [ "$channels" = "2" ]; then audio=(-af "channelmap=map=0|1:channel_layout=stereo"); fi

while :; do
  ffmpeg -loglevel error -y -i "$input" -vf "$filter" ${audio[@]+"${audio[@]}"} -c:a aac -b:a 128k -map_metadata -1 -map_chapters -1 \
    -c:v libx264 -preset slow -crf "$crf" ${rate[@]+"${rate[@]}"} -pix_fmt yuv420p -profile:v high \
    -movflags +faststart "$out"
  size=$(wc -c < "$out")
  if [ "$size" -le "$limit" ]; then break; fi
  if [ "$crf" -ge 40 ]; then
    echo "Masih $((size / 1024 / 1024)) MB pada CRF 40. Potong durasi klipnya dulu." >&2
    exit 1
  fi
  crf=$((crf + 3))
  echo "Ukuran $((size / 1024 / 1024)) MB > $limit_mb MB, ulang dengan CRF $crf..." >&2
done

# Poster selalu selebar 720 px (cukup untuk kartu galeri dan bingkai HP, dan tetap ringan).
ffmpeg -loglevel error -y -ss 1 -i "$out" -map_metadata -1 -frames:v 1 -vf "scale=720:-2:flags=lanczos" -q:v 4 "$poster"
echo "Selesai: $out ($((size / 1024)) KB, CRF $crf) dan $poster"
