'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SIDEBAR_NAV_ITEMS, type NavGroup, type NavItem } from '@/lib/constants';

export interface SidebarProps {
  collapsed?:     boolean;
  onToggle?:      () => void;
  userInfo?:      { name: string; role: string; avatar?: string };
  notifCount?:    number;
  className?:     string;
}

function UserAvatar({ name, avatar }: { name: string; avatar?: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className="w-8 h-8 rounded-full object-cover flex-shrink-0"
      />
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-accent/20 text-accent text-xs font-semibold flex items-center justify-center flex-shrink-0">
      {initials}
    </div>
  );
}

export function Sidebar({
  collapsed = false,
  onToggle,
  userInfo = { name: 'Admin User', role: 'Super Admin' },
  className,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-primary text-white transition-all duration-300',
        collapsed ? 'w-16' : 'w-[260px]',
        className,
      )}
    >
      {/* ── Logo ── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-primary-light/30 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M1 3h15v13H1V3zm15 5h4l3 3v5h-7V8zM1.5 17.5h21v1H1.5v-1z" />
          </svg>
        </div>
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight">FreightIQ</span>
        )}
        <button
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="ml-auto text-white/50 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d={collapsed ? 'M9 5l7 7-7 7' : 'M15 19l-7-7 7-7'}
            />
          </svg>
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
        {SIDEBAR_NAV_ITEMS.map((group: NavGroup) => (
          <div key={group.group}>
            {!collapsed && (
              <p className="sidebar-nav-group-label text-white/30">{group.group}</p>
            )}
            <ul className="mt-1 space-y-0.5">
              {group.items.map((item: NavItem) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                        'transition-colors duration-150',
                        isActive
                          ? 'bg-accent/20 text-accent'
                          : 'text-white/60 hover:text-white hover:bg-white/5',
                        collapsed && 'justify-center',
                      )}
                    >
                      {/* Icon placeholder — swap with lucide-react icons */}
                      <span
                        className={cn(
                          'w-5 h-5 rounded flex-shrink-0 flex items-center justify-center text-xs font-bold',
                          isActive ? 'text-accent' : 'text-white/50',
                        )}
                        aria-hidden
                      >
                        ◆
                      </span>
                      {!collapsed && (
                        <>
                          <span>{item.label}</span>
                          {item.badge ? (
                            <span className="ml-auto text-2xs bg-accent text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                              {item.badge}
                            </span>
                          ) : null}
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Footer / User ── */}
      <div className="border-t border-primary-light/30 p-3 flex-shrink-0">
        <div
          className={cn(
            'flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer',
            collapsed && 'justify-center',
          )}
        >
          <UserAvatar name={userInfo.name} avatar={userInfo.avatar} />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{userInfo.name}</p>
              <p className="text-xs text-white/40 truncate">{userInfo.role}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

// ── Dashboard Shell layout wrapper ───────────────────────────
export interface DashboardShellProps {
  children:   React.ReactNode;
  sidebar?:   React.ReactNode;
  header?:    React.ReactNode;
  className?: string;
}

export function DashboardShell({ children, sidebar, header, className }: DashboardShellProps) {
  return (
    <div className={cn('flex h-screen overflow-hidden bg-background', className)}>
      {sidebar}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {header && (
          <header className="h-16 flex-shrink-0 border-b border-border bg-surface flex items-center px-6 gap-4 shadow-card">
            {header}
          </header>
        )}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
