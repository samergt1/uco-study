'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CheckSquare, Cpu, FileEdit, Home, PenTool } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/apuntes', label: 'Apuntes', icon: BookOpen },
  { href: '/tests', label: 'Tests', icon: CheckSquare },
  { href: '/ejercicios', label: 'Ejercicios', icon: PenTool },
  { href: '/editor', label: 'Editar / Subir', icon: FileEdit },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-slate-900 tracking-tight block text-sm sm:text-base">
              Rabanales Hub
            </span>
            <span className="text-[11px] text-emerald-700 font-medium block">
              Ing. Informática · EPSC UCO
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
