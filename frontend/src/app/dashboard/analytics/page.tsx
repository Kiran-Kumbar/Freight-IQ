'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  Download, TrendingUp, TrendingDown, Package, Clock, DollarSign, Sparkles, Award
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

const COLORS = ['#4A90E2', '#16A34A', '#D97706', '#DC2626', '#94A3B8', '#8B5CF6'];

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    if (token) fetchAnalytics();
    
    const interval = setInterval(() => {
      if (token) fetchAnalytics();
    }, 5 * 60 * 1000); // 5 mins auto refresh
    
    return () => clearInterval(interval);
  }, [token, dateRange]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API}/api/v1/analytics/overview?days=${dateRange}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Fake CSV export
    const csvContent = "data:text/csv;charset=utf-8,Month,Revenue\n" 
      + data?.revenueByMonth.map((e: any) => `${e.month},${e.amount}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "freightiq_analytics.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 bg-slate-100 animate-pulse rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-100 animate-pulse rounded-2xl" />)}
        </div>
        <div className="h-96 bg-slate-100 animate-pulse rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Analytics Overview</h1>
          <p className="text-sm text-text-secondary">AI-driven insights for your fleet</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 bg-white border border-border rounded-xl text-sm font-semibold shadow-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
            <option value="180">Last 6 months</option>
          </select>
          <button 
            onClick={handleExport}
            className="px-4 py-2 bg-white border border-border rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-50 flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> Export
          </button>
        </div>
      </div>

      {/* ── Row 1: KPI Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white p-5 rounded-2xl shadow-sm border border-border relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-50 rounded-full opacity-50" />
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><DollarSign className="w-5 h-5" /></div>
            <p className="text-sm font-medium text-text-secondary">Total Revenue</p>
          </div>
          <h3 className="text-2xl font-bold text-text-primary">₹{data.totalRevenue.toLocaleString('en-IN')}</h3>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-white p-5 rounded-2xl shadow-sm border border-border relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-green-50 rounded-full opacity-50" />
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              {data.revenueGrowth >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5 text-red-600" />}
            </div>
            <p className="text-sm font-medium text-text-secondary">Revenue Growth</p>
          </div>
          <h3 className="text-2xl font-bold text-text-primary flex items-baseline gap-2">
            {data.revenueGrowth > 0 ? '+' : ''}{data.revenueGrowth}%
            <span className="text-xs font-normal text-text-muted">vs last month</span>
          </h3>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white p-5 rounded-2xl shadow-sm border border-border relative overflow-hidden">
           <div className="absolute -right-4 -top-4 w-20 h-20 bg-purple-50 rounded-full opacity-50" />
           <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Package className="w-5 h-5" /></div>
             <p className="text-sm font-medium text-text-secondary">Total Shipments</p>
           </div>
           <h3 className="text-2xl font-bold text-text-primary">{data.totalShipments}</h3>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="bg-white p-5 rounded-2xl shadow-sm border border-border relative overflow-hidden">
           <div className="absolute -right-4 -top-4 w-20 h-20 bg-amber-50 rounded-full opacity-50" />
           <div className="flex items-center gap-3 mb-2">
             <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><Clock className="w-5 h-5" /></div>
             <p className="text-sm font-medium text-text-secondary">Avg Delivery Time</p>
           </div>
           <h3 className="text-2xl font-bold text-text-primary">{data.avgDeliveryTime}</h3>
        </motion.div>
      </div>

      {/* ── Row 2: Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Revenue Line Chart */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="bg-white p-6 rounded-2xl shadow-sm border border-border lg:col-span-3">
          <h3 className="font-bold text-text-primary mb-6">Revenue Trend</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.revenueByMonth} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748B' }} 
                  tickFormatter={(val) => `₹${val/1000}k`}
                />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#4A90E2" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#4A90E2' }}
                  animationDuration={1500}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Status Donut Chart */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }} className="bg-white p-6 rounded-2xl shadow-sm border border-border lg:col-span-2">
          <h3 className="font-bold text-text-primary mb-2">Shipments by Status</h3>
          <div className="h-72 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.shipmentsByStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="count"
                  animationDuration={1000}
                >
                  {data.shipmentsByStatus.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none -mt-6">
              <span className="text-3xl font-bold text-text-primary">{data.totalShipments}</span>
              <span className="text-xs text-text-secondary font-medium">Total</span>
            </div>
          </div>
        </motion.div>

      </div>

      {/* ── Row 3: Tables & Leaderboard ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Routes Table */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="bg-white p-6 rounded-2xl shadow-sm border border-border overflow-hidden">
          <h3 className="font-bold text-text-primary mb-4">Top Revenue Routes</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-text-secondary uppercase bg-slate-50">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg rounded-bl-lg">Route</th>
                  <th className="px-4 py-3">Trips</th>
                  <th className="px-4 py-3 text-right">Avg Rate</th>
                  <th className="px-4 py-3 text-right rounded-tr-lg rounded-br-lg">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {data.topRoutes.map((route: any, i: number) => (
                  <tr key={i} className="border-b border-border last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-text-primary">{route.route}</td>
                    <td className="px-4 py-3 text-text-secondary">{route.count}</td>
                    <td className="px-4 py-3 text-right text-text-secondary">₹{route.avgRate.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-right font-bold text-text-primary">₹{route.revenue.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Driver Leaderboard */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }} className="bg-white p-6 rounded-2xl shadow-sm border border-border">
          <h3 className="font-bold text-text-primary mb-4">Driver Leaderboard</h3>
          <div className="space-y-5">
            {data.driverPerformance.map((driver: any, i: number) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xl shadow-inner border border-slate-200">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '👤'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <p className="font-bold text-text-primary truncate">{driver.name}</p>
                    <p className="text-xs font-semibold text-text-secondary">{driver.trips} trips</p>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${driver.onTimeRate}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className={cn(
                        "h-2 rounded-full",
                        i === 0 ? "bg-amber-400" : i === 1 ? "bg-slate-400" : "bg-amber-600"
                      )}
                    />
                  </div>
                  <p className="text-xs text-text-muted mt-1 text-right">{driver.onTimeRate}% on-time</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>

      {/* ── Row 4: AI Insight ── */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.8 }}
        className="w-full p-[2px] rounded-3xl bg-gradient-to-r from-accent via-purple-500 to-pink-500 mt-6"
      >
        <div className="bg-white p-6 sm:p-8 rounded-[22px] flex flex-col md:flex-row items-center gap-6 justify-between h-full">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0 text-purple-600">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-text-primary text-lg mb-1">AI Business Insight</h3>
              <p className="text-text-secondary leading-relaxed">
                Freight operations on the <strong className="text-text-primary">Mumbai → Bangalore</strong> route have generated 30% more revenue than the average route this month. However, empty return trips are reducing overall profitability by an estimated 12%.
              </p>
            </div>
          </div>
          <button className="whitespace-nowrap px-6 py-3 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-lg active:scale-95 flex-shrink-0">
            Ask AI for details →
          </button>
        </div>
      </motion.div>

    </div>
  );
}
