'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CheckSquare, Cpu, Home, PenTool } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/tests', label: 'Tests', icon: CheckSquare, priority: true },
  { href: '/apuntes', label: 'Apuntes', icon: BookOpen },
  { href: '/ejercicios', label: 'Ejercicios', icon: PenTool },
  { href: '/', label: 'Inicio', icon: Home, disabled: true },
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
            <span className="font-semibold text-slate-800">Rabanales Study</span>
            <span className="text-xs text-slate-500">Hub</span>
          </div>
        </Link>

        <div className="hidden flex items-center gap-4 md:block">
          {NAV_ITEMS.map((item) => {
            // Always show Tests, but hide editor and disabled items
            if (item.href === '/editor') return null;
            if (item.href === '/' && !item.priority) return null;
            if (item.disabled) return null;

            const isActive = pathname === item.href;
            const isTests = item.href === '/tests';

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  group relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'}
                  ${isTests && isActive ? 'border-b-2 border-emerald-500' : ''}
                `}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="ml-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}