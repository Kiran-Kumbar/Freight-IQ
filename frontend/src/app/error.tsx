'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ServerCrash, RotateCcw } from 'lucide-react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Global Error Boundary caught:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg-light flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md bg-white p-8 rounded-3xl shadow-lg border border-border"
      >
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <ServerCrash className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary mb-2">Something went wrong!</h1>
        <p className="text-sm text-text-secondary mb-6 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 font-mono text-left overflow-x-auto">
          {error.message || 'An unexpected error occurred while communicating with the server.'}
        </p>
        <button
          onClick={() => reset()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-colors shadow-sm"
        >
          <RotateCcw className="w-5 h-5" />
          Try Again
        </button>
      </motion.div>
    </div>
  );
}
