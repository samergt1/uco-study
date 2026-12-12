'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CheckSquare, Cpu, FolderOpen, PenTool } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const NAV_ITEMS = [
  { href: '/tests', label: 'Tests', icon: CheckSquare, primary: true },
  { href: '/temas', label: 'Temas', icon: FolderOpen },
  { href: '/apuntes', label: 'Apuntes', icon: BookOpen },
  { href: '/ejercicios', label: 'Ejercicios', icon: PenTool },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/tests" className="group flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 ring-1 ring-white/30 transition-transform group-hover:scale-105">
            <Cpu className="w-5 h-5" />
          </div>
          <div className="leading-tight hidden sm:block">
            <span className="block text-[15px] font-extrabold tracking-tight text-slate-900">
              Rabanales Study
            </span>
            <span className="block text-[11px] font-medium text-emerald-700/80">
              Ingeniería Informática · UCO
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/70 p-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-4 py-2 text-sm font-semibold transition-all ${
                  isActive
                    ? item.primary
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-600/30'
                      : 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
