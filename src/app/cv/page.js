// Huruf halaman CV (dan PDF-nya): hanya subset latin.
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/lato/latin-400.css';
import '@fontsource/lato/latin-700.css';
import '@/styles/cv.css';
import CvDocument from '@/components/cv/CvDocument';
import { content } from '@/content/content';

export const metadata = {
  title: `CV — ${content.profile.name}`,
  description: `Curriculum vitae ${content.profile.name}.`,
};

// Halaman CV yang rapi untuk dicetak (A4). `npm run cv` menjadikannya PDF.
// Bahasa: /cv?lang=id atau /cv?lang=en.
export default function CvPage() {
  return <CvDocument />;
}
