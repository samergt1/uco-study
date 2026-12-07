import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Rabanales Study Hub · Ingeniería Informática UCO',
  description:
    'Plataforma de estudio para Ingeniería Informática en la EPSC (Campus de Rabanales, UCO): apuntes, exámenes de otros años, tests personalizables y ejercicios resueltos.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              <strong className="text-slate-700">Rabanales Study Hub</strong> · Grado en Ingeniería Informática · EPSC (UCO)
            </p>
            <p>
              Arquitectura sin backend basada en archivos · Lista para Vercel
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
