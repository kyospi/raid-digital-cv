// Sumber video untuk HP di bagian showreel: showreel bila ada, kalau tidak
// klip karya pertama, kalau tidak ada juga null (bagian tampil tanpa HP).
export function showreelSource(editor) {
  if (editor?.showreel) return editor.showreel;
  const first = editor?.works?.[0];
  return first ? { src: first.src, poster: first.poster } : null;
}
