import React, { useState, useMemo } from 'react';
import { 
  Clock, 
  MessageSquare, 
  Phone, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  FileText, 
  Send, 
  Sparkles,
  Users,
  Copy,
  Check
} from 'lucide-react';
import { Client, ClinicProfile, WhatsAppTemplate } from '../types';
import { formatPKR, formatPhoneNumber, getWhatsAppPhone, generateWhatsAppMessage } from '../utils/formatters';

interface TaxSeasonRecallProps {
  clients: Client[];
  clinicProfile: ClinicProfile;
  onUpdateClient: (client: Client) => void;
  onOpenWhatsAppModal: (client: Client, template: WhatsAppTemplate) => void;
  onViewClientDetail: (client: Client) => void;
}

export const TaxSeasonRecall: React.FC<TaxSeasonRecallProps> = ({
  clients,
  clinicProfile,
  onUpdateClient,
  onOpenWhatsAppModal,
  onViewClientDetail,
}) => {
  const [sourceYear, setSourceYear] = useState<number>(clinicProfile.activeTaxYear - 1);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'pending' | 'in-progress' | 'all'>('pending');
  const [copiedBatch, setCopiedBatch] = useState(false);

  const targetYear = clinicProfile.activeTaxYear;

  // Filter clients who have history in sourceYear
  const recallList = useMemo(() => {
    return clients.filter(client => {
      // Must have had business or filed in sourceYear (either in filingHistory or currentTaxYear was sourceYear)
      const hadPreviousYearRecord = 
        client.filingHistory?.some(fh => fh.taxYear === sourceYear) ||
        (client.currentTaxYear === sourceYear);

      if (!hadPreviousYearRecord) return false;

      // Filter by search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = client.clientName.toLowerCase().includes(q);
        const matchesFather = client.fatherName.toLowerCase().includes(q);
        const matchesCnic = client.cnic.includes(q);
        const matchesPhone = client.phonePrimary.includes(q);
        if (!matchesName && !matchesFather && !matchesCnic && !matchesPhone) {
          return false;
        }
      }

      // Check status in targetYear
      const isFiledInTargetYear = client.filingStatus === 'Filed & Acknowledged' && client.currentTaxYear === targetYear;
      const isInProgressTargetYear = (client.filingStatus === 'Documents Received' || client.filingStatus === 'Draft Prepared') && client.currentTaxYear === targetYear;

      if (filterType === 'pending') {
        return !isFiledInTargetYear && !isInProgressTargetYear;
      }
      if (filterType === 'in-progress') {
        return isInProgressTargetYear;
      }
      return true;
    });
  }, [clients, sourceYear, targetYear, searchQuery, filterType]);

  // Handle fast status bump
  const handleQuickAdvance = (client: Client, newStatus: 'Documents Received' | 'Draft Prepared' | 'Filed & Acknowledged') => {
    const updated: Client = {
      ...client,
      currentTaxYear: targetYear,
      filingStatus: newStatus,
      updatedAt: new Date().toISOString(),
    };
    onUpdateClient(updated);
  };

  const copyAllPhoneNumbers = () => {
    const numbers = recallList.map(c => c.phonePrimary).filter(Boolean).join('\n');
    navigator.clipboard.writeText(numbers);
    setCopiedBatch(true);
    setTimeout(() => setCopiedBatch(false), 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner and Explanation */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-5 sm:p-6 text-white border border-slate-700 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-500/20 border border-amber-500/30 rounded-lg text-amber-400">
                <Clock className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold font-serif tracking-tight text-white">
                Annual Tax Return Recall System
              </h2>
            </div>
            <p className="text-sm text-slate-300 max-w-2xl">
              Easily recall and follow up with your clients from Tax Year <strong className="text-amber-300">{sourceYear}</strong> to timely file their returns for Tax Year <strong className="text-emerald-300">{targetYear}</strong> before the FBR deadline.
            </p>
          </div>

          {/* Source Year Switcher */}
          <div className="flex items-center gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">
              Previous Year Record:
            </div>
            <select
              id="source-recall-year-select"
              value={sourceYear}
              onChange={(e) => setSourceYear(Number(e.target.value))}
              className="bg-slate-800 text-amber-300 text-sm font-semibold rounded-lg px-2.5 py-1 border border-slate-700 focus:outline-none"
            >
              <option value={2024}>Tax Year 2024</option>
              <option value={2023}>Tax Year 2023</option>
              <option value={2022}>Tax Year 2022</option>
            </select>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters & Bulk Actions */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            id="recall-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name, father name, CNIC, or phone..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg self-start md:self-auto text-xs font-medium">
          <button
            id="filter-pending-btn"
            onClick={() => setFilterType('pending')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filterType === 'pending'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending Recall ({clients.filter(c => c.filingStatus !== 'Filed & Acknowledged').length})
          </button>
          <button
            id="filter-progress-btn"
            onClick={() => setFilterType('in-progress')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filterType === 'in-progress'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            In Progress
          </button>
          <button
            id="filter-all-btn"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filterType === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All TY {sourceYear} Clients
          </button>
        </div>

        {/* Copy phone numbers for bulk SMS */}
        <button
          id="btn-copy-recall-numbers"
          onClick={copyAllPhoneNumbers}
          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
          title="Copy phone numbers for SMS/Broadcast"
        >
          {copiedBatch ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedBatch ? 'Copied to Clipboard!' : `Copy Numbers (${recallList.length})`}</span>
        </button>

      </div>

      {/* Recall Table / Cards */}
      {recallList.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Pending Recalls Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            All clients from Tax Year {sourceYear} are either processed for Tax Year {targetYear} or no records match your search filter.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase font-semibold">
                  <th className="py-3 px-4">Client & Father Name</th>
                  <th className="py-3 px-4">CNIC & Phone</th>
                  <th className="py-3 px-4">TY {sourceYear} History</th>
                  <th className="py-3 px-4">TY {targetYear} Status</th>
                  <th className="py-3 px-4">Agreed Fee (PKR)</th>
                  <th className="py-3 px-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recallList.map((client) => {
                  const prevRecord = client.filingHistory?.find(fh => fh.taxYear === sourceYear);
                  const isCurrentFiled = client.filingStatus === 'Filed & Acknowledged' && client.currentTaxYear === targetYear;
                  
                  return (
                    <tr 
                      key={client.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Client Name & Father Name */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onViewClientDetail(client)}
                          className="font-bold text-slate-900 hover:text-amber-600 text-left transition-colors flex items-center gap-1.5"
                        >
                          <span>{client.clientName}</span>
                          <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500 inline-block" />
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5">
                          S/O: <span className="text-slate-700 font-medium">{client.fatherName || 'Not recorded'}</span>
                        </p>
                        <span className="inline-block mt-1 text-[11px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                          {client.clientType}
                        </span>
                      </td>

                      {/* CNIC & Phone */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-slate-900 font-semibold">
                          {client.cnic}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={`tel:${client.phonePrimary}`}
                            className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{formatPhoneNumber(client.phonePrimary)}</span>
                          </a>
                        </div>
                      </td>

                      {/* Previous Year History */}
                      <td className="py-3.5 px-4">
                        {prevRecord ? (
                          <div>
                            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              Filed ({formatPKR(prevRecord.agreedFeePkr)})
                            </span>
                            {prevRecord.cprIrisNo && (
                              <p className="text-[11px] font-mono text-slate-400 mt-1 truncate max-w-[140px]">
                                {prevRecord.cprIrisNo}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Registered</span>
                        )}
                      </td>

                      {/* Target Year Status */}
                      <td className="py-3.5 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium inline-flex items-center gap-1 ${
                          client.filingStatus === 'Filed & Acknowledged'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : client.filingStatus === 'Documents Received'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : client.filingStatus === 'Draft Prepared'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {client.filingStatus === 'Filed & Acknowledged' && <CheckCircle2 className="w-3 h-3" />}
                          {client.filingStatus}
                        </span>
                      </td>

                      {/* Agreed Fee */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 text-sm">
                          {formatPKR(client.agreedFeePkr)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Paid: {formatPKR(client.paidFeePkr)}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          
                          {/* Send WhatsApp Recall message */}
                          <button
                            id={`btn-recall-wa-${client.id}`}
                            onClick={() => onOpenWhatsAppModal(client, 'tax_return_recall')}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-all"
                            title="Send WhatsApp reminder"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>WhatsApp Recall</span>
                          </button>

                          {/* Quick Advance Status Dropdown */}
                          <div className="relative inline-block text-left">
                            <select
                              value={client.filingStatus}
                              onChange={(e) => handleQuickAdvance(client, e.target.value as any)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-1.5 px-2 rounded-lg border border-slate-200 focus:outline-none cursor-pointer"
                            >
                              <option value="Pending">Mark: Pending</option>
                              <option value="Documents Received">Mark: Docs Received</option>
                              <option value="Draft Prepared">Mark: Draft Prepared</option>
                              <option value="Filed & Acknowledged">Mark: Filed & Done</option>
                            </select>
                          </div>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
