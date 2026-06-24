'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ToastContainer, useToast } from '@/components/ui/Toast';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

// ── Eye icon ──────────────────────────────────────────────────
function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

// ── Feature list for left panel ───────────────────────────────
const FEATURES = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'Live GPS Tracking',
    desc:  'Monitor every truck in real-time on interactive Mapbox maps.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'Digital LR & ePOD',
    desc:  'Go paperless — create lorry receipts and collect delivery proof digitally.',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'AI-Powered Analytics',
    desc:  'Route optimisation, fuel savings, and revenue insights at a glance.',
  },
];

// ── Animated truck route illustration ─────────────────────────
function TruckRoute() {
  return (
    <div className="relative mt-8 h-16 w-full overflow-hidden opacity-30">
      <div className="absolute inset-0 flex items-center">
        {/* Dashed route line */}
        <div className="w-full border-t-2 border-dashed border-white/40" />
      </div>
      {/* Route dots */}
      <div className="absolute inset-0 flex items-center justify-between px-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-full border-2 border-white/60 bg-[#14213D]"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </div>
      {/* Animated truck */}
      <div
        className="absolute top-1/2 -translate-y-1/2 text-white text-2xl"
        style={{ animation: 'truckMove 6s linear infinite' }}
      >
        🚛
      </div>
      <style>{`
        @keyframes truckMove {
          0%   { left: -10%; }
          100% { left: 110%; }
        }
      `}</style>
    </div>
  );
}

// ── Role Tab ──────────────────────────────────────────────────
interface RoleTabProps {
  selected: 'ADMIN' | 'DRIVER';
  onChange:  (role: 'ADMIN' | 'DRIVER') => void;
}
function RoleTabs({ selected, onChange }: RoleTabProps) {
  return (
    <div>
      <p className="field-label">Sign in as</p>
      <div className="flex rounded-lg border border-border overflow-hidden mt-1">
        {(['ADMIN', 'DRIVER'] as const).map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => onChange(role)}
            className={[
              'flex-1 py-2 text-sm font-semibold transition-colors duration-150',
              selected === role
                ? 'bg-primary text-white'
                : 'bg-surface text-text-secondary hover:bg-background',
            ].join(' ')}
          >
            {role === 'ADMIN' ? '🏢 Admin' : '🚛 Driver'}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function LoginPage() {
  const router              = useRouter();
  const { login, isLoading, user } = useAuth();
  const toast               = useToast();

  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [showPwd,     setShowPwd]     = useState(false);
  const [role,        setRole]        = useState<'ADMIN' | 'DRIVER'>('ADMIN');
  const [errors,      setErrors]      = useState<{ email?: string; password?: string }>({});
  const [submitting,  setSubmitting]  = useState(false);
  const [mounted,     setMounted]     = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.replace(user.role === 'DRIVER' ? '/driver' : '/dashboard');
    }
  }, [user, router]);

  // ── Form validation ────────────────────────────────────────
  function validate(): boolean {
    const e: typeof errors = {};
    if (!email)                         e.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email  = 'Enter a valid email';
    if (!password)                      e.password = 'Password is required';
    else if (password.length < 6)       e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ── Submit ─────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      await login(email, password);
      toast.success('Welcome back! Redirecting…');
      // redirect handled by the useEffect above
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  // ── Skeleton while hydrating ───────────────────────────────
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background overflow-hidden">

      {/* ═══════════════════════════════════════
          LEFT PANEL — 40% — Dark Navy
      ═══════════════════════════════════════ */}
      <div
        className="hidden lg:flex lg:w-[42%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0A1628 0%, #14213D 50%, #1E3A5F 100%)' }}
      >
        {/* Background circles */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #4A90E2 0%, transparent 70%)' }} />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #4A90E2 0%, transparent 70%)' }} />

        {/* Top — Logo */}
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: '#4A90E2' }}>
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M1 3h15v13H1V3zm15 5h4l3 3v5h-7V8zM1.5 17.5h21v1H1.5v-1z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">FreightIQ</span>
          </div>

          {/* Tagline */}
          <h1 className="text-4xl font-bold text-white leading-tight mb-3">
            Move Smarter.<br />
            <span style={{ color: '#4A90E2' }}>Deliver Faster.</span>
          </h1>
          <p className="text-white/50 text-base leading-relaxed">
            India&apos;s AI-powered logistics platform built for transport companies that mean business.
          </p>

          {/* Truck animation */}
          <TruckRoute />

          {/* Features */}
          <div className="mt-8 space-y-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="flex items-start gap-4 opacity-0"
                style={{ animation: `fadeInLeft 0.5s ease forwards ${0.3 + i * 0.15}s` }}
              >
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white"
                  style={{ background: 'rgba(74,144,226,0.2)' }}
                >
                  {f.icon}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{f.title}</p>
                  <p className="text-white/40 text-xs leading-relaxed mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <p className="text-white/20 text-xs">
          © {new Date().getFullYear()} FreightIQ. Built for Indian Transport.
        </p>

        <style>{`
          @keyframes fadeInLeft {
            from { opacity: 0; transform: translateX(-20px); }
            to   { opacity: 1; transform: translateX(0);     }
          }
        `}</style>
      </div>

      {/* ═══════════════════════════════════════
          RIGHT PANEL — 60% — Form
      ═══════════════════════════════════════ */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div
          className="w-full max-w-md opacity-0"
          style={{ animation: 'fadeInRight 0.5s ease forwards 0.1s' }}
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: '#14213D' }}>
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M1 3h15v13H1V3zm15 5h4l3 3v5h-7V8zM1.5 17.5h21v1H1.5v-1z" />
              </svg>
            </div>
            <span className="text-xl font-bold" style={{ color: '#14213D' }}>FreightIQ</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold" style={{ color: '#14213D' }}>
              Welcome back
            </h2>
            <p className="text-text-secondary mt-1.5">
              Sign in to manage your freight operations
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* Role tabs */}
            <RoleTabs selected={role} onChange={setRole} />

            {/* Email */}
            <Input
              id="login-email"
              type="email"
              label="Email address"
              placeholder="you@company.in"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '' })); }}
              error={errors.email}
              required
              autoComplete="email"
              leftIcon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              }
            />

            {/* Password */}
            <Input
              id="login-password"
              type={showPwd ? 'text' : 'password'}
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: '' })); }}
              error={errors.password}
              required
              autoComplete="current-password"
              leftIcon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  <EyeIcon open={showPwd} />
                </button>
              }
            />

            {/* Forgot password */}
            <div className="flex justify-end -mt-1">
              <a href="/forgot-password" className="text-xs text-accent hover:underline">
                Forgot password?
              </a>
            </div>

            {/* Submit button */}
            <Button
              id="login-submit"
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              loading={submitting || isLoading}
              className="mt-2"
              style={{ background: '#4A90E2', borderColor: '#4A90E2' } as React.CSSProperties}
            >
              Sign In →
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 border-t border-border" />
            <span className="text-xs text-text-muted">or</span>
            <div className="flex-1 border-t border-border" />
          </div>

          {/* Register link */}
          <p className="text-center text-sm text-text-secondary">
            New to FreightIQ?{' '}
            <a href="/register" className="font-semibold text-accent hover:underline">
              Create an account
            </a>
          </p>

          {/* Trust badges */}
          <div className="mt-10 flex items-center justify-center gap-6 text-xs text-text-muted">
            <span className="flex items-center gap-1">🔒 256-bit SSL</span>
            <span className="flex items-center gap-1">🇮🇳 India-hosted</span>
            <span className="flex items-center gap-1">✅ DPDP Compliant</span>
          </div>
        </div>

        <style>{`
          @keyframes fadeInRight {
            from { opacity: 0; transform: translateX(20px); }
            to   { opacity: 1; transform: translateX(0);    }
          }
        `}</style>
      </div>

      {/* Toast container */}
      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
    </div>
  );
}
