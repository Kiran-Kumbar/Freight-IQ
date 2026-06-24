'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePathname } from 'next/navigation';

// ── Breadcrumb from pathname ──────────────────────────────────
function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  return (
    <nav className="flex items-center gap-1.5 text-sm">
      {segments.map((seg, i) => {
        const isLast = i === segments.length - 1;
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-text-muted">/</span>}
            <span className={isLast ? 'text-text-primary font-semibold capitalize' : 'text-text-muted capitalize'}>
              {seg}
            </span>
          </span>
        );
      })}
    </nav>
  );
}

// ── Top header bar ────────────────────────────────────────────
function DashboardHeader() {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <header className="h-16 flex-shrink-0 bg-surface border-b border-border px-6 flex items-center justify-between gap-4">
      <div className="flex flex-col">
        <Breadcrumb />
        <p className="text-xs text-text-muted mt-0.5">{today}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-text-muted pointer-events-none" />
          <input
            type="search"
            placeholder="Search shipments…"
            className="pl-9 pr-4 h-9 w-56 rounded-lg border border-border bg-background
                       text-sm text-text-primary placeholder:text-text-muted
                       focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent
                       transition-all duration-200 focus:w-72"
          />
        </div>

        {/* Notification bell */}
        <button className="relative w-9 h-9 rounded-lg border border-border bg-surface
                           flex items-center justify-center text-text-secondary
                           hover:bg-background hover:text-text-primary transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
        </button>

        {/* Avatar */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #4A90E2, #2563EB)' }}>
            {(user?.name ?? 'U').charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-text-primary leading-tight">{user?.name}</p>
            <p className="text-xs text-text-muted capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

// ── Dashboard Shell Layout ────────────────────────────────────
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
