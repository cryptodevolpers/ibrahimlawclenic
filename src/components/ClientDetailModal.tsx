import React, { useState } from 'react';
import { 
  X, 
  User, 
  Phone, 
  CreditCard, 
  Calendar, 
  DollarSign, 
  Printer, 
  Edit3, 
  Plus, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Building2, 
  MapPin, 
  MessageSquare,
  ShieldCheck,
  Briefcase
} from 'lucide-react';
import { Client, ClinicProfile, TaxFilingRecord, FilingStatus, WhatsAppTemplate } from '../types';
import { formatPKR, formatPhoneNumber, getCnicStatus } from '../utils/formatters';

interface ClientDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
  clinicProfile: ClinicProfile;
  onEditClient: (client: Client) => void;
  onUpdateClient: (updated: Client) => void;
  onOpenWhatsAppModal: (client: Client, template: WhatsAppTemplate) => void;
}

export const ClientDetailModal: React.FC<ClientDetailModalProps> = ({
  isOpen,
  onClose,
  client,
  clinicProfile,
  onEditClient,
  onUpdateClient,
  onOpenWhatsAppModal,
}) => {
  const [showAddHistoryModal, setShowAddHistoryModal] = useState(false);
  const [historyTaxYear, setHistoryTaxYear] = useState<number>(2024);
  const [historyAgreedFee, setHistoryAgreedFee] = useState<number>(8000);
  const [historyPaidFee, setHistoryPaidFee] = useState<number>(8000);
  const [historyStatus, setHistoryStatus] = useState<FilingStatus>('Filed & Acknowledged');
  const [historyCpr, setHistoryCpr] = useState('');
  const [historyNotes, setHistoryNotes] = useState('');

  if (!isOpen || !client) return null;

  const cnicStatus = getCnicStatus(client.cnicExpiryDate);
  const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);

  const handleAddFilingHistory = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: TaxFilingRecord = {
      id: `fh-${Date.now()}`,
      taxYear: Number(historyTaxYear),
      agreedFeePkr: Number(historyAgreedFee),
      paidFeePkr: Number(historyPaidFee),
      status: historyStatus,
      filingDate: historyStatus === 'Filed & Acknowledged' ? new Date().toISOString().split('T')[0] : undefined,
      cprIrisNo: historyCpr.trim() || undefined,
      notes: historyNotes.trim() || undefined,
    };

    const currentHistory = client.filingHistory || [];
    // remove existing if same year
    const filtered = currentHistory.filter(h => h.taxYear !== Number(historyTaxYear));
    const updatedHistory = [...filtered, newRecord].sort((a, b) => b.taxYear - a.taxYear);

    const updatedClient: Client = {
      ...client,
      filingHistory: updatedHistory,
      updatedAt: new Date().toISOString(),
    };

    onUpdateClient(updatedClient);
    setShowAddHistoryModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-lg text-white">
                  {client.clientName}
                </h3>
                <span className="text-xs bg-slate-800 text-amber-400 px-2 py-0.5 rounded border border-slate-700 font-mono">
                  {client.cnic}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                S/O: <strong className="text-white">{client.fatherName}</strong> &bull; Client File #{client.id.slice(-5)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEditClient(client);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Record</span>
            </button>
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Print Client Profile"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          
          {/* Top Quick Status Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* CNIC Status Card */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center justify-between">
                <span>CNIC Validity</span>
                <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <p className="font-bold text-xs text-slate-900 mt-1 font-mono">{client.cnic}</p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className={`text-[11px] px-2 py-0.5 rounded-md font-semibold border ${cnicStatus.badgeClass}`}>
                  {cnicStatus.label}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Exp: {client.cnicExpiryDate || 'N/A'}</span>
              </div>
            </div>

            {/* Current Filing Status */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center justify-between">
                <span>TY {client.currentTaxYear} Status</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="mt-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1 ${
                  client.filingStatus === 'Filed & Acknowledged'
                    ? 'bg-emerald-100 text-emerald-800'
                    : client.filingStatus === 'Documents Received'
                    ? 'bg-blue-100 text-blue-800'
                    : client.filingStatus === 'Draft Prepared'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-50 text-rose-700'
                }`}>
                  {client.filingStatus}
                </span>
              </div>
            </div>

            {/* Agreed Fee / Balance */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold text-slate-500 uppercase flex items-center justify-between">
                <span>Fee Ledger (PKR)</span>
                <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-sm font-bold text-slate-900">{formatPKR(client.agreedFeePkr)}</span>
                <span className="text-xs text-emerald-700 font-semibold">Paid: {formatPKR(client.paidFeePkr)}</span>
              </div>
              {balance > 0 ? (
                <p className="text-[11px] font-bold text-rose-600 mt-1">Due: {formatPKR(balance)}</p>
              ) : (
                <p className="text-[11px] font-bold text-emerald-600 mt-1">Status: Fully Cleared</p>
              )}
            </div>

          </div>

          {/* Client Details Grid */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-amber-600" />
              <span>Client Profile & Contact Information</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">Client Full Name</span>
                <p className="font-bold text-slate-900 text-sm">{client.clientName}</p>
              </div>
              <div>
                <span className="text-slate-400 block">Father's Name</span>
                <p className="font-bold text-slate-900 text-sm">{client.fatherName}</p>
              </div>
              <div>
                <span className="text-slate-400 block">Category</span>
                <p className="font-medium text-slate-800">{client.clientType}</p>
              </div>

              <div>
                <span className="text-slate-400 block">Primary Phone</span>
                <a href={`tel:${client.phonePrimary}`} className="font-bold text-emerald-700 flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>{formatPhoneNumber(client.phonePrimary)}</span>
                </a>
              </div>
              <div>
                <span className="text-slate-400 block">Secondary Phone</span>
                <p className="text-slate-700">{client.phoneSecondary ? formatPhoneNumber(client.phoneSecondary) : 'Not provided'}</p>
              </div>
              <div>
                <span className="text-slate-400 block">National Tax Number (NTN)</span>
                <p className="font-mono font-bold text-slate-800">{client.ntn || 'Not assigned'}</p>
              </div>

              <div>
                <span className="text-slate-400 block">Business Name / Dept</span>
                <p className="text-slate-800 font-medium">{client.businessName || 'N/A'}</p>
              </div>
              <div>
                <span className="text-slate-400 block">City / District</span>
                <p className="text-slate-800">{client.city || 'Lahore'}</p>
              </div>
              <div>
                <span className="text-slate-400 block">Address</span>
                <p className="text-slate-700 truncate" title={client.address}>{client.address || 'Not recorded'}</p>
              </div>
            </div>

            {client.notes && (
              <div className="pt-2 border-t border-slate-100 mt-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Case / FBR Notes:</span>
                <p className="text-xs text-slate-700 mt-0.5 bg-amber-50/50 p-2.5 rounded-lg border border-amber-200/50">
                  {client.notes}
                </p>
              </div>
            )}
          </div>

          {/* Multi-Year Tax Filing History */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Annual Tax Filing History (Year by Year)</span>
              </h4>
              <button
                type="button"
                onClick={() => setShowAddHistoryModal(true)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Historical Tax Year</span>
              </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3">Tax Year</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Agreed Fee (PKR)</th>
                    <th className="py-2.5 px-3">Paid Fee (PKR)</th>
                    <th className="py-2.5 px-3">FBR CPR / IRIS No.</th>
                    <th className="py-2.5 px-3">Date Filed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(client.filingHistory || []).map((fh) => (
                    <tr key={fh.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        Tax Year {fh.taxYear}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${
                          fh.status === 'Filed & Acknowledged' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {fh.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {formatPKR(fh.agreedFeePkr)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-700">
                        {formatPKR(fh.paidFeePkr)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">
                        {fh.cprIrisNo || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {fh.filingDate || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Contact & Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenWhatsAppModal(client, 'tax_return_recall')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Client</span>
              </button>
              <a
                href={`tel:${client.phonePrimary}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold"
              >
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>Call Client</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Close Record
            </button>
          </div>

        </div>

      </div>

      {/* Add Historical Record Sub-Modal */}
      {showAddHistoryModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border border-slate-200">
            <h4 className="font-bold text-sm text-slate-900 mb-3">
              Add Tax Return History for {client.clientName}
            </h4>
            <form onSubmit={handleAddFilingHistory} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tax Year</label>
                <select
                  value={historyTaxYear}
                  onChange={(e) => setHistoryTaxYear(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value={2026}>Tax Year 2026</option>
                  <option value={2025}>Tax Year 2025</option>
                  <option value={2024}>Tax Year 2024</option>
                  <option value={2023}>Tax Year 2023</option>
                  <option value={2022}>Tax Year 2022</option>
                  <option value={2021}>Tax Year 2021</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Agreed Fee (PKR)</label>
                  <input
                    type="number"
                    value={historyAgreedFee}
                    onChange={(e) => setHistoryAgreedFee(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Paid Fee (PKR)</label>
                  <input
                    type="number"
                    value={historyPaidFee}
                    onChange={(e) => setHistoryPaidFee(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Filing Status</label>
                <select
                  value={historyStatus}
                  onChange={(e) => setHistoryStatus(e.target.value as any)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="Filed & Acknowledged">Filed & Acknowledged</option>
                  <option value="Documents Received">Documents Received</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">FBR IRIS / CPR No.</label>
                <input
                  type="text"
                  value={historyCpr}
                  onChange={(e) => setHistoryCpr(e.target.value)}
                  placeholder="e.g. IRIS-2024-998811"
                  className="w-full p-2 border rounded-lg font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddHistoryModal(false)}
                  className="px-3 py-1.5 rounded-lg border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold"
                >
                  Save Historical Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
