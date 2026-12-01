import './globals.css';
import { profile } from '../content';

export const metadata = {
  title: profile.name.en,
  description: profile.roles.map((r) => r.en).join(' · '),
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

const init = `(function(){try{var r=document.documentElement,th=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),l=localStorage.getItem('lang')||'fa';r.dataset.theme=th;r.lang=l;r.dir=l==='fa'?'rtl':'ltr';r.dataset.lang=l;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)r.classList.add('anim')}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" data-lang="fa" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@200;300;400;600;700;800&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css" />
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
