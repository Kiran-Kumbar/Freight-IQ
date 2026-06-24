'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Sparkles, ArrowLeft, Send } from 'lucide-react';
import { getTokenFromCookie } from '@/lib/auth';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

const shipmentSchema = z.object({
  customer: z.string().min(1, 'Customer is required'),
  origin: z.object({
    address: z.string().min(1, 'Origin address is required'),
    city: z.string().min(1, 'Origin city is required'),
    lat: z.number().default(0),
    lng: z.number().default(0),
  }),
  destination: z.object({
    address: z.string().min(1, 'Destination address is required'),
    city: z.string().min(1, 'Destination city is required'),
    lat: z.number().default(0),
    lng: z.number().default(0),
  }),
  cargo: z.object({
    description: z.string().min(1, 'Cargo description is required'),
    weight: z.number().min(1, 'Weight must be > 0'),
    volume: z.number().optional(),
  }),
  freightRate: z.number().min(0, 'Must be valid amount'),
  specialInstructions: z.string().optional(),
});

type ShipmentFormValues = z.infer<typeof shipmentSchema>;

export default function NewShipmentPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<ShipmentFormValues>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      freightRate: 0,
      cargo: { weight: 0 },
    }
  });

  const handleAIGenerate = async () => {
    if (!aiPrompt) return;
    setIsParsing(true);
    // In real app, call POST /ai/parse-shipment here
    // Mocking response for now:
    setTimeout(() => {
      setValue('origin.city', 'Belagavi');
      setValue('origin.address', 'Belagavi Industrial Area');
      setValue('destination.city', 'Pune');
      setValue('destination.address', 'Pune MIDC');
      setValue('cargo.description', 'Steel Pipes');
      setValue('cargo.weight', 5000);
      setValue('freightRate', 18000);
      setActiveTab('manual');
      setIsParsing(false);
    }, 1500);
  };

  const onSubmit = async (data: ShipmentFormValues) => {
    setIsSubmitting(true);
    try {
      const token = getTokenFromCookie();
      // Dummy customer ID for now since customer select isn't fully implemented with API
      const payload = {
        ...data,
        customer: '65f1a2b3c4d5e6f700000001', 
      };

      const res = await fetch(`${API}/api/v1/shipments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push('/dashboard/shipments');
      } else {
        console.error('Failed to create shipment');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-xl border border-border bg-surface flex items-center justify-center hover:bg-slate-50 transition-colors">
          <ArrowLeft className="w-5 h-5 text-text-secondary" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">New Shipment</h1>
          <p className="text-sm text-text-secondary">Create a new shipment manually or use AI</p>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border overflow-hidden">
        <div className="flex items-center border-b border-border">
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'ai' ? 'text-[#8B5CF6] border-b-2 border-[#8B5CF6] bg-purple-50/30' : 'text-text-muted hover:text-text-primary'}`}
          >
            <Sparkles className="w-4 h-4" />
            AI Assistant
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${activeTab === 'manual' ? 'text-accent border-b-2 border-accent bg-blue-50/30' : 'text-text-muted hover:text-text-primary'}`}
          >
            Manual Form
          </button>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'ai' ? (
              <motion.div
                key="ai"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="relative">
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 opacity-20 blur-lg pointer-events-none" />
                  <textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="E.g., Send 5 tons of steel pipes from Belagavi to Pune tomorrow..."
                    className="w-full h-40 p-4 rounded-xl border border-purple-200 bg-white/50 backdrop-blur-sm text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none resize-none transition-all relative z-10"
                  />
                </div>
                <button
                  onClick={handleAIGenerate}
                  disabled={isParsing || !aiPrompt}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #4A90E2)' }}
                >
                  {isParsing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  {isParsing ? 'Parsing Details...' : 'Generate with AI'}
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="manual"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Simplified form for demo */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-text-primary border-b pb-2">Origin</h3>
                    <div>
                      <label className="text-xs font-medium text-text-secondary block mb-1">City</label>
                      <input {...register('origin.city')} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-text-secondary block mb-1">Address</label>
                      <input {...register('origin.address')} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-text-primary border-b pb-2">Destination</h3>
                    <div>
                      <label className="text-xs font-medium text-text-secondary block mb-1">City</label>
                      <input {...register('destination.city')} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-text-secondary block mb-1">Address</label>
                      <input {...register('destination.address')} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-text-secondary block mb-1">Cargo Description</label>
                    <input {...register('cargo.description')} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-text-secondary block mb-1">Weight (kg)</label>
                    <input type="number" {...register('cargo.weight', { valueAsNumber: true })} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-text-secondary block mb-1">Freight Rate (₹)</label>
                  <input type="number" {...register('freightRate', { valueAsNumber: true })} className="w-full p-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-accent" />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 bg-accent text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-accent-dark transition-all shadow-sm"
                  >
                    {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send className="w-5 h-5" />}
                    Create Shipment
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
