'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, Truck, Users, Building2,
  FileText, BarChart3, Sparkles, Settings, LogOut,
  ChevronLeft, ChevronRight, Bell,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useState } from 'react';

// ── Nav config ────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: 'Operations',
    items: [
      { label: 'Dashboard',    href: '/dashboard',            icon: LayoutDashboard },
      { label: 'Shipments',    href: '/dashboard/shipments',  icon: Package         },
      { label: 'Live Map',     href: '/dashboard/map',        icon: Truck           },
    ],
  },
  {
    label: 'Fleet',
    items: [
      { label: 'Trucks',       href: '/dashboard/trucks',     icon: Truck           },
      { label: 'Drivers',      href: '/dashboard/drivers',    icon: Users           },
    ],
  },
  {
    label: 'Business',
    items: [
      { label: 'Customers',    href: '/dashboard/customers',  icon: Building2       },
      { label: 'Invoices',     href: '/dashboard/invoices',   icon: FileText        },
      { label: 'Analytics',    href: '/dashboard/analytics',  icon: BarChart3       },
    ],
  },
  {
    label: 'Tools',
    items: [
      { label: 'AI Assistant', href: '/dashboard/ai',         icon: Sparkles        },
      { label: 'Settings',     href: '/dashboard/settings',   icon: Settings        },
    ],
  },
] as const;

type NavItem = (typeof NAV_GROUPS)[number]['items'][number];

// ── Sidebar component ─────────────────────────────────────────
export interface SidebarProps {
  defaultCollapsed?: boolean;
}

export function Sidebar({ defaultCollapsed = false }: SidebarProps) {
  const pathname              = usePathname();
  const { user, logout }      = useAuth();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const initials = (user?.name ?? 'U')
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');

  return (
    <motion.aside
      initial={{ x: -280, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn(
        'flex flex-col h-screen flex-shrink-0 overflow-hidden',
        'transition-[width] duration-300 ease-in-out',
        collapsed ? 'w-[68px]' : 'w-[260px]',
      )}
      style={{ background: 'linear-gradient(180deg, #0A1628 0%, #14213D 60%, #0A1628 100%)' }}
    >
      {/* ── Logo ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/8 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #4A90E2, #2563EB)' }}>
            <Truck className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="text-white font-bold text-lg tracking-tight whitespace-nowrap"
              >
                FreightIQ
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="w-6 h-6 rounded-lg flex items-center justify-center text-white/30
                     hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* ── Navigation ────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-2">
            {/* Group label */}
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/25"
                >
                  {group.label}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Nav items */}
            {(group.items as unknown as NavItem[]).map((item) => {
              const Icon     = item.icon;
              const isActive = pathname === item.href ||
                               (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const isAI     = item.href === '/dashboard/ai';

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                    'transition-all duration-150 group',
                    collapsed && 'justify-center',
                    isActive
                      ? 'bg-[#4A90E2]/20 text-[#4A90E2]'
                      : 'text-white/50 hover:text-white hover:bg-white/5',
                  )}
                >
                  {/* Active indicator stripe */}
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-[#4A90E2]"
                    />
                  )}

                  {/* AI gradient icon */}
                  <div className={cn(
                    'flex-shrink-0',
                    isAI && !isActive && 'bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-lg p-0.5',
                  )}>
                    <Icon
                      className={cn(
                        'w-4 h-4 transition-colors',
                        isAI && !isActive && 'text-purple-300',
                      )}
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -5 }}
                        transition={{ duration: 0.15 }}
                        className="whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── User Footer ───────────────────────────────────── */}
      <div className="border-t border-white/8 p-3 flex-shrink-0 space-y-1">
        {/* User info */}
        <div className={cn(
          'flex items-center gap-3 px-2 py-2 rounded-xl',
          collapsed && 'justify-center',
        )}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                          text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #4A90E2, #2563EB)' }}>
            {initials}
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium text-white truncate">{user?.name ?? '—'}</p>
                <p className="text-xs text-white/30 truncate capitalize">
                  {user?.role?.toLowerCase().replace('_', ' ') ?? ''}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          title={collapsed ? 'Sign out' : undefined}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium',
            'text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-colors',
            collapsed && 'justify-center',
          )}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Sign out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
