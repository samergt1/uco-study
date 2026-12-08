import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Rabanales Study Hub · Ingeniería Informática UCO',
  description:
    'Plataforma de estudio para Ingeniería Informática en la EPSC (Campus de Rabanales, UCO): tests personalizables, apuntes, exámenes de otros años y ejercicios resueltos.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="mt-16 border-t border-slate-200/70 bg-white/60 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-emerald-600 text-[11px] font-bold text-white">
                R
              </span>
              <span>
                <strong className="text-slate-700">Rabanales Study Hub</strong> · Grado en Ingeniería Informática · EPSC (UCO)
              </span>
            </p>
            <p className="text-slate-400">Arquitectura sin backend basada en archivos · Lista para Vercel</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
