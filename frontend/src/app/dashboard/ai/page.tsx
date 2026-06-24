'use client';

import { Sparkles } from 'lucide-react';

export default function AIPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6 shadow-sm">
        <Sparkles className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-text-primary mb-2">FreightIQ AI Assistant</h1>
      <p className="text-text-secondary max-w-md">
        Your AI copilot is getting ready. You will soon be able to ask natural language questions about your fleet, generate optimized routes, and predict maintenance issues.
      </p>
    </div>
  );
}
