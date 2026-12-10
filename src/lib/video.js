// Memutar video tanpa pernah melempar error: browser boleh menolak play()
// (autoplay iOS/Safari, hemat daya). Poster tetap tampil bila ditolak.
export function safePlay(video) {
  if (!video) return;
  try {
    const result = video.play();
    if (result && typeof result.catch === 'function') result.catch(() => {});
  } catch {
    // Diabaikan: poster tetap tampil.
  }
}
