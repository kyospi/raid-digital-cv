// Huruf: font sistem lebih dulu (perangkat Apple memakai SF Pro), Inter untuk yang lain.
import '@fontsource-variable/inter/wght.css';
// Anton: judul besar galeri Work.
import '@fontsource/anton/latin-400.css';
import 'lenis/dist/lenis.css';
import './globals.css';
import '@/styles/ios.css';
import '@/styles/hero.css';
import '@/styles/sections.css';
import '@/styles/telko.css';
import '@/styles/editor.css';
import Providers from '@/components/providers/Providers';
import { content } from '@/content/content';

// Peran kedua disambung di tengah kalimat: hanya huruf pertamanya yang dikecilkan ("3D" tetap).
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export const metadata = {
  title: content.profile.name,
  description: `${content.profile.roles.telko.en} and ${lowerFirst(content.profile.roles.editor.en)}. ${content.profile.tagline.telko.en}`,
};

// Dijalankan sebelum halaman digambar, supaya /#editor tidak sempat tampil sebagai Telko.
const modeScript = "try{document.documentElement.dataset.mode=location.hash.toLowerCase()==='#editor'?'editor':'telko'}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-mode="telko" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        {/* Tanpa JavaScript: isi yang biasanya "masuk" dengan animasi langsung terlihat,
            dan semua panel segmen ditampilkan. */}
        <noscript><style>{'[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}[role=tabpanel][data-off]{display:block!important}.word>span{transform:none!important}'}</style></noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
