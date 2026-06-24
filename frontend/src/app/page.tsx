import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-mesh-gradient flex flex-col items-center justify-center px-4 text-center">
      {/* Ambient glow orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 glass px-4 py-1.5 rounded-full text-sm text-brand-300 mb-8">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse-slow" />
          AI-Powered Logistics Platform
        </div>

        {/* Heading */}
        <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-6">
          <span className="gradient-text">FreightIQ</span>
        </h1>

        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Smart logistics management for{' '}
          <span className="text-white font-medium">Indian transport companies</span>.
          Real-time tracking, AI route optimisation, and digital lorry receipts — all in one platform.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard" className="btn-primary text-lg px-8 py-3">
            Open Dashboard →
          </Link>
          <Link href="/auth/login" className="btn-secondary text-lg px-8 py-3">
            Sign In
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-16 flex flex-wrap justify-center gap-3 text-sm text-slate-500">
          {[
            '🚛 Live GPS Tracking',
            '🤖 AI Route Optimisation',
            '📄 Digital LR / ePOD',
            '💰 Freight Billing',
            '📊 Analytics Dashboard',
            '🔔 WhatsApp Alerts',
          ].map((f) => (
            <span key={f} className="glass px-4 py-2 rounded-full">
              {f}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
