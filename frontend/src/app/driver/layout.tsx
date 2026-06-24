'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Truck, Bell, LogOut, Menu, X, History, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = (user?.name ?? 'D')
    .split(' ')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');

  const navLinks = [
    { label: 'Active Trip', href: '/driver', icon: Truck },
    { label: 'Trip History', href: '/driver/trips', icon: History },
    { label: 'Profile', href: '/driver/profile', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-bg-light flex flex-col font-sans">
      {/* ── Top Navbar ────────────────────────────────────────────── */}
      <header className="bg-primary text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-accent to-accent-dark">
              <Truck className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">FreightIQ Driver</span>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full hover:bg-white/10 transition-colors">
              <Bell className="w-5 h-5 text-white/80" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-primary" />
            </button>
            <button
              className="md:hidden p-2 rounded-full hover:bg-white/10 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Desktop user profile */}
            <div className="hidden md:flex items-center gap-3 border-l border-white/20 pl-4">
              <div className="text-right">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs text-white/60 mt-1">Status: Available</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-accent flex items-center justify-center font-bold text-sm">
                {initials}
              </div>
              <button onClick={logout} className="ml-2 p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-red-400">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Desktop Nav Links ────────────────────────────────────── */}
        <div className="hidden md:block bg-primary-dark">
          <div className="max-w-7xl mx-auto px-4 flex">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-4 py-3 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors',
                    isActive ? 'border-accent text-white' : 'border-transparent text-white/60 hover:text-white hover:bg-white/5'
                  )}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* ── Mobile Menu Dropdown ─────────────────────────────────── */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-primary-dark border-t border-white/10 overflow-hidden"
            >
              <div className="p-4 space-y-1">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                        isActive ? 'bg-accent/20 text-accent-light' : 'text-white/70 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <link.icon className="w-5 h-5" />
                      {link.label}
                    </Link>
                  );
                })}
                <div className="pt-4 mt-2 border-t border-white/10">
                  <div className="flex items-center gap-3 px-4 py-2 mb-2">
                    <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center font-bold text-sm text-white">
                      {initials}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{user?.name}</p>
                      <p className="text-xs text-white/60">{user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={logout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 text-red-400 rounded-xl font-medium"
                  >
                    <LogOut className="w-5 h-5" /> Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Main Content ───────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8">
        {children}
      </main>
    </div>
  );
}
