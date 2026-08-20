import React, { useState } from 'react';
import { DollarSign, CheckCircle2, AlertCircle, Receipt, Printer, Plus, MessageSquare, User, ArrowDownRight } from 'lucide-react';
import { Client, ClinicProfile, WhatsAppTemplate } from '../types';
import { formatPKR, formatPhoneNumber } from '../utils/formatters';

interface FeeLedgerProps {
  clients: Client[];
  clinicProfile: ClinicProfile;
  onUpdateClient: (updated: Client) => void;
  onOpenWhatsAppModal: (client: Client, template: WhatsAppTemplate) => void;
}

export const FeeLedger: React.FC<FeeLedgerProps> = ({
  clients,
  clinicProfile,
  onUpdateClient,
  onOpenWhatsAppModal,
}) => {
  const [selectedClientForPayment, setSelectedClientForPayment] = useState<Client | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentNote, setPaymentNote] = useState('');
  const [receiptClient, setReceiptClient] = useState<{ client: Client; amountPaid: number; date: string } | null>(null);

  // Totals
  const totalAgreed = clients.reduce((acc, c) => acc + (c.agreedFeePkr || 0), 0);
  const totalPaid = clients.reduce((acc, c) => acc + (c.paidFeePkr || 0), 0);
  const totalOutstanding = Math.max(0, totalAgreed - totalPaid);

  const handleOpenPayment = (client: Client) => {
    setSelectedClientForPayment(client);
    const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);
    setPaymentAmount(balance > 0 ? balance : 1000);
    setPaymentNote(`Installment / Full Fee for Tax Year ${clinicProfile.activeTaxYear}`);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientForPayment || paymentAmount <= 0) return;

    const newPaidTotal = (selectedClientForPayment.paidFeePkr || 0) + Number(paymentAmount);
    const updatedClient: Client = {
      ...selectedClientForPayment,
      paidFeePkr: newPaidTotal,
      updatedAt: new Date().toISOString(),
    };

    onUpdateClient(updatedClient);

    // Prompt receipt preview
    setReceiptClient({
      client: updatedClient,
      amountPaid: Number(paymentAmount),
      date: new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' }),
    });

    setSelectedClientForPayment(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">Total Agreed Fees (PKR)</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">{formatPKR(totalAgreed)}</p>
          <p className="text-xs text-slate-500 mt-1">Across all {clients.length} registered client accounts</p>
        </div>

        <div className="bg-emerald-50/70 rounded-xl p-5 border border-emerald-200/80 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">Total Fees Collected</span>
            <div className="p-2 rounded-lg bg-emerald-200/60 text-emerald-800">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-800">{formatPKR(totalPaid)}</p>
          <p className="text-xs text-emerald-700 mt-1">
            Recovery Rate: <strong className="text-emerald-900">{totalAgreed > 0 ? ((totalPaid / totalAgreed) * 100).toFixed(1) : 0}%</strong>
          </p>
        </div>

        <div className="bg-rose-50/70 rounded-xl p-5 border border-rose-200/80 shadow-xs">
          <div className="flex items-center justify-between text-rose-800 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">Outstanding Dues</span>
            <div className="p-2 rounded-lg bg-rose-200/60 text-rose-800">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-rose-700">{formatPKR(totalOutstanding)}</p>
          <p className="text-xs text-rose-600 mt-1">
            From {clients.filter(c => (c.agreedFeePkr || 0) > (c.paidFeePkr || 0)).length} clients with pending balance
          </p>
        </div>

      </div>

      {/* Financial Ledger Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              PKR Client Fee Registry & Balance Sheet
            </h3>
            <p className="text-xs text-slate-500">
              Track contract fee, received payments, and pending dues for tax & legal filings
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 text-xs uppercase font-semibold">
                <th className="py-3.5 px-4">Client Details</th>
                <th className="py-3.5 px-4">CNIC</th>
                <th className="py-3.5 px-4 text-right">Agreed Fee (PKR)</th>
                <th className="py-3.5 px-4 text-right">Paid Amount (PKR)</th>
                <th className="py-3.5 px-4 text-right">Balance Due (PKR)</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.map((client) => {
                const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);
                const isCleared = balance <= 0;

                return (
                  <tr key={client.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{client.clientName}</div>
                      <div className="text-xs text-slate-500">S/O: {client.fatherName}</div>
                    </td>

                    {/* CNIC */}
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                      {client.cnic}
                    </td>

                    {/* Agreed Fee */}
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                      {formatPKR(client.agreedFeePkr)}
                    </td>

                    {/* Paid Fee */}
                    <td className="py-3.5 px-4 text-right font-semibold text-emerald-700">
                      {formatPKR(client.paidFeePkr)}
                    </td>

                    {/* Balance */}
                    <td className="py-3.5 px-4 text-right">
                      {balance > 0 ? (
                        <span className="font-bold text-rose-600">{formatPKR(balance)}</span>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          Nil (Paid)
                        </span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4 text-center">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                        isCleared 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {isCleared ? 'Cleared' : 'Pending'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* Collect Payment */}
                        <button
                          onClick={() => handleOpenPayment(client)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-2xs transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Record Payment</span>
                        </button>

                        {/* WhatsApp reminder if balance */}
                        {balance > 0 && (
                          <button
                            onClick={() => onOpenWhatsAppModal(client, 'fee_due')}
                            className="p-1 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors"
                            title="Send Fee Reminder via WhatsApp"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                        )}

                        {/* Print Receipt */}
                        <button
                          onClick={() => setReceiptClient({
                            client,
                            amountPaid: client.paidFeePkr,
                            date: new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })
                          })}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          title="Generate Receipt / Voucher Slip"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {selectedClientForPayment && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold font-serif text-slate-900 mb-1 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-600" />
              <span>Record Client Fee Payment</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Client: <strong className="text-slate-800">{selectedClientForPayment.clientName}</strong> &bull; CNIC: {selectedClientForPayment.cnic}
            </p>

            <form onSubmit={handleSavePayment} className="space-y-4">
              
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs flex justify-between">
                <div>
                  <span className="text-slate-500">Agreed Contract:</span>
                  <p className="font-bold text-slate-900">{formatPKR(selectedClientForPayment.agreedFeePkr)}</p>
                </div>
                <div>
                  <span className="text-slate-500">Previously Paid:</span>
                  <p className="font-bold text-emerald-700">{formatPKR(selectedClientForPayment.paidFeePkr)}</p>
                </div>
                <div>
                  <span className="text-slate-500">Remaining Balance:</span>
                  <p className="font-bold text-rose-600">
                    {formatPKR(Math.max(0, (selectedClientForPayment.agreedFeePkr || 0) - (selectedClientForPayment.paidFeePkr || 0)))}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Payment Amount Received (PKR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="text-xs font-bold text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2">PKR</span>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    min={1}
                    step={100}
                    required
                    className="w-full pl-12 pr-3 py-2 text-base font-bold text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Payment Remarks / Description
                </label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="e.g. Cash payment received at office desk"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedClientForPayment(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg shadow-sm"
                >
                  Save & Generate Receipt
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt / Voucher Modal */}
      {receiptClient && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:p-0">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-300 print:shadow-none print:border-none print:max-w-full">
            
            {/* Action Bar (hidden when printing) */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 print:hidden">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Payment Acknowledgment Generated
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt Slip</span>
                </button>
                <button
                  onClick={() => setReceiptClient(null)}
                  className="px-3 py-1.5 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Receipt Printable Card Content */}
            <div className="border-2 border-slate-900 p-6 rounded-xl space-y-5 bg-white text-slate-900 font-serif">
              
              {/* Header */}
              <div className="text-center pb-3 border-b-2 border-slate-900">
                <h2 className="text-2xl font-black tracking-tight uppercase">
                  {clinicProfile.name}
                </h2>
                <p className="text-xs font-sans text-slate-600 mt-0.5">
                  {clinicProfile.tagline} &bull; {clinicProfile.advocateName}
                </p>
                <p className="text-xs font-sans text-slate-600">
                  {clinicProfile.address} &bull; <strong>Ph: {clinicProfile.phone}</strong>
                </p>
                <div className="mt-2 inline-block px-3 py-0.5 bg-slate-900 text-white text-xs font-mono font-bold tracking-wider uppercase rounded-sm">
                  Official Fee Acknowledgment Receipt
                </div>
              </div>

              {/* Receipt Body */}
              <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                <div>
                  <span className="text-slate-500">Receipt No:</span>
                  <p className="font-bold font-mono">IBL-{Date.now().toString().slice(-6)}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Date:</span>
                  <p className="font-bold">{receiptClient.date}</p>
                </div>
                <div>
                  <span className="text-slate-500">Client Name:</span>
                  <p className="font-bold text-sm text-slate-900">{receiptClient.client.clientName}</p>
                </div>
                <div>
                  <span className="text-slate-500">Father's Name:</span>
                  <p className="font-bold text-slate-900">{receiptClient.client.fatherName}</p>
                </div>
                <div>
                  <span className="text-slate-500">CNIC Number:</span>
                  <p className="font-mono font-bold">{receiptClient.client.cnic}</p>
                </div>
                <div>
                  <span className="text-slate-500">Service / Matter:</span>
                  <p className="font-medium">Income Tax Return & Wealth Statement (TY {receiptClient.client.currentTaxYear})</p>
                </div>
              </div>

              {/* Financial Box */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-300 font-sans">
                <div className="flex justify-between items-center py-1 text-xs">
                  <span className="text-slate-600">Total Agreed Contract Fee:</span>
                  <span className="font-bold">{formatPKR(receiptClient.client.agreedFeePkr)}</span>
                </div>
                <div className="flex justify-between items-center py-1 text-xs text-emerald-800 font-bold border-t border-slate-200 mt-1">
                  <span>Total Amount Paid to Date:</span>
                  <span className="text-sm">{formatPKR(receiptClient.client.paidFeePkr)}</span>
                </div>
                <div className="flex justify-between items-center py-1 text-xs border-t border-slate-200 mt-1">
                  <span className="text-slate-600">Remaining Balance:</span>
                  <span className="font-bold text-rose-600">
                    {formatPKR(Math.max(0, (receiptClient.client.agreedFeePkr || 0) - (receiptClient.client.paidFeePkr || 0)))}
                  </span>
                </div>
              </div>

              {/* Signatures */}
              <div className="pt-8 flex justify-between items-end font-sans text-xs">
                <div className="text-center">
                  <div className="w-32 border-b border-slate-400 mb-1"></div>
                  <span className="text-slate-500">Client Signature</span>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-slate-900 mb-1"></div>
                  <span className="font-bold text-slate-900">For Ibrahim Law Clinic</span>
                  <p className="text-[10px] text-slate-500">Authorized Stamp / Signature</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
