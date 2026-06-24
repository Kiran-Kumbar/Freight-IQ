'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, CheckCircle, Clock, Download, Phone, CreditCard, Send, X } from 'lucide-react';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { StatsCard, StatsCardSkeleton } from '@/components/dashboard/StatsCard';
import { useToast } from '@/components/ui/Toast';
import { getTokenFromCookie } from '@/lib/auth';
import { formatCurrency, formatDateTime } from '@/lib/utils';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [confirmPaidId, setConfirmPaidId] = useState<string | null>(null);
  const { success, error } = useToast();

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/invoices`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setInvoices(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchInvoices(); }, [fetchInvoices]);

  const handleMarkAsPaid = async () => {
    if (!confirmPaidId) return;
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/invoices/${confirmPaidId}/mark-paid`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to mark as paid');
      success('Invoice marked as paid');
      fetchInvoices();
      if (selectedInvoice && selectedInvoice._id === confirmPaidId) {
        setSelectedInvoice({ ...selectedInvoice, status: 'PAID' });
      }
    } catch (e: any) {
      error(e.message || 'Error');
    } finally {
      setConfirmPaidId(null);
    }
  };

  const handleDownload = async (id: string, number: string) => {
    try {
      const token = getTokenFromCookie();
      const res = await fetch(`${API}/api/v1/invoices/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to generate PDF');
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice_${number}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (e: any) {
      error('Could not download PDF');
    }
  };

  const handleWhatsApp = (invoice: any) => {
    const text = `Hello, here is your FreightIQ Invoice ${invoice.invoiceNumber} for the amount of ${formatCurrency(invoice.total)}. Please process the payment at your earliest convenience. Thank you!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const filtered = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    inv.customer?.company?.toLowerCase().includes(search.toLowerCase()) ||
    inv.shipment?.shipmentNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: invoices.length,
    pendingCount: invoices.filter(i => i.status !== 'PAID').length,
    paidCount: invoices.filter(i => i.status === 'PAID').length,
    totalRevenue: invoices.filter(i => i.status === 'PAID').reduce((acc, i) => acc + (i.total || 0), 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Invoices & Billing</h1>
          <p className="text-sm text-text-secondary mt-0.5">Manage payments and generate statements</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Invoices" value={stats.total} icon={FileText} iconColor="bg-slate-100 text-slate-600" />
          <StatsCard label="Pending Payment" value={stats.pendingCount} icon={Clock} iconColor="bg-amber-50 text-amber-600" />
          <StatsCard label="Paid Invoices" value={stats.paidCount} icon={CheckCircle} iconColor="bg-green-50 text-green-600" />
          <StatsCard label="Collected Revenue" value={stats.totalRevenue} isCurrency icon={CreditCard} iconColor="bg-blue-50 text-blue-600" />
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search by Invoice #, Customer or Shipment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md pl-9 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:ring-2 focus:ring-accent/30 outline-none"
        />
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Shipment</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><div className="h-5 w-24 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell><div className="h-5 w-32 bg-slate-100 rounded animate-pulse" /></TableCell>
                  <TableCell colSpan={5} />
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-48 text-center text-text-muted">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  No invoices found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((inv) => (
                <TableRow key={inv._id} className="group cursor-pointer hover:bg-slate-50/50 transition-colors" onClick={() => setSelectedInvoice(inv)}>
                  <TableCell className="font-mono font-bold text-text-primary">{inv.invoiceNumber}</TableCell>
                  <TableCell>
                    <p className="font-semibold text-text-primary">{inv.customer?.company || 'N/A'}</p>
                    <p className="text-xs text-text-secondary">{inv.customer?.name}</p>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-accent bg-accent/10 px-2 py-0.5 rounded">
                      {inv.shipment?.shipmentNumber}
                    </span>
                  </TableCell>
                  <TableCell className="font-bold text-text-primary">{formatCurrency(inv.total)}</TableCell>
                  <TableCell className="text-sm text-text-secondary">{new Date(inv.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {inv.status === 'PAID' ? (
                      <Badge variant="success" size="sm" dot>Paid</Badge>
                    ) : (
                      <Badge variant="warning" size="sm" dot>Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDownload(inv._id, inv.invoiceNumber); }}
                        className="p-1.5 text-text-muted hover:text-accent rounded-lg hover:bg-accent/10"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleWhatsApp(inv); }}
                        className="p-1.5 text-text-muted hover:text-green-600 rounded-lg hover:bg-green-50"
                        title="Send WhatsApp"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                      {inv.status !== 'PAID' && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setConfirmPaidId(inv._id); }}
                          className="p-1.5 text-text-muted hover:text-green-600 rounded-lg hover:bg-green-50"
                          title="Mark as Paid"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AnimatePresence>
        {selectedInvoice && (
          <Modal open={!!selectedInvoice} onClose={() => setSelectedInvoice(null)} title={`Invoice Details`} size="lg">
            <div className="bg-white border border-border p-8 rounded-xl shadow-sm text-sm relative">
              {selectedInvoice.status === 'PAID' && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none rotate-[-20deg]">
                  <span className="text-8xl font-bold text-green-600 border-8 border-green-600 p-4 rounded-3xl">PAID</span>
                </div>
              )}
              
              <div className="flex justify-between items-start mb-8 border-b border-border pb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#14213D] tracking-tight">FreightIQ</h2>
                  <p className="text-[#64748B] text-xs uppercase tracking-widest mt-1">logistics made smart</p>
                </div>
                <div className="text-right">
                  <h3 className="text-xl font-bold text-[#14213D]">INVOICE</h3>
                  <p className="font-mono text-[#64748B] mt-1">{selectedInvoice.invoiceNumber}</p>
                  <p className="text-[#64748B]">{new Date(selectedInvoice.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8 border-b border-border pb-6">
                <div>
                  <p className="text-[#64748B] text-xs font-semibold mb-2">BILL TO:</p>
                  <p className="font-bold text-[#14213D] text-base">{selectedInvoice.customer?.company}</p>
                  <p className="text-[#14213D]">{selectedInvoice.customer?.name}</p>
                  <p className="text-[#64748B]">{selectedInvoice.customer?.email}</p>
                </div>
                <div>
                  <p className="text-[#64748B] text-xs font-semibold mb-2">FROM:</p>
                  <p className="font-bold text-[#14213D] text-base">FreightIQ Pvt. Ltd.</p>
                  <p className="text-[#64748B]">Belagavi, Karnataka<br/>India</p>
                </div>
              </div>

              <div className="mb-8">
                <p className="text-[#14213D] font-bold mb-3">SHIPMENT DETAILS</p>
                <div className="bg-slate-50 p-3 rounded-lg border border-border flex items-center justify-between">
                  <span className="font-mono font-bold">{selectedInvoice.shipment?.shipmentNumber}</span>
                  <span className="text-[#64748B]">{selectedInvoice.shipment?.origin?.city} → {selectedInvoice.shipment?.destination?.city}</span>
                </div>
              </div>

              <table className="w-full mb-8">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="py-2 text-[#14213D]">Description</th>
                    <th className="py-2 text-right text-[#14213D]">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items?.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-3 text-[#64748B]">{item.description}</td>
                      <td className="py-3 text-right font-medium text-[#14213D]">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="w-1/2 ml-auto space-y-2">
                <div className="flex justify-between text-[#64748B]">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedInvoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>GST ({selectedInvoice.gstRate}%)</span>
                  <span>{formatCurrency(selectedInvoice.gstAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-[#14213D] pt-2 border-t border-border mt-2">
                  <span>TOTAL</span>
                  <span>{formatCurrency(selectedInvoice.total)}</span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border flex justify-end gap-3">
                <Button variant="ghost" onClick={() => handleDownload(selectedInvoice._id, selectedInvoice.invoiceNumber)}>
                  <Download className="w-4 h-4 mr-2" /> Download PDF
                </Button>
                <Button variant="ghost" onClick={() => handleWhatsApp(selectedInvoice)}>
                  <Send className="w-4 h-4 mr-2" /> Send to WhatsApp
                </Button>
                {selectedInvoice.status !== 'PAID' && (
                  <Button variant="primary" onClick={() => { setSelectedInvoice(null); setConfirmPaidId(selectedInvoice._id); }}>
                    <CheckCircle className="w-4 h-4 mr-2" /> Mark as Paid
                  </Button>
                )}
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={!!confirmPaidId}
        onClose={() => setConfirmPaidId(null)}
        onConfirm={handleMarkAsPaid}
        title="Mark as Paid"
        message="Are you sure you want to mark this invoice as paid? This will update the accounting records."
        confirmLabel="Mark Paid"
        variant="primary"
      />
    </div>
  );
}
