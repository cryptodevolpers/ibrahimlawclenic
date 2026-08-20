import React from 'react';
import { Users, CheckCircle2, Clock, DollarSign, AlertTriangle, UserCheck } from 'lucide-react';
import { Client } from '../types';
import { formatPKR, getCnicStatus } from '../utils/formatters';

interface StatsOverviewProps {
  clients: Client[];
  activeTaxYear: number;
  onFilterStatus?: (status: string) => void;
  onNavigateTab?: (tab: 'clients' | 'recall' | 'cnic' | 'ledger') => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  clients,
  activeTaxYear,
  onNavigateTab,
}) => {
  // Compute counts
  const totalClients = clients.length;
  
  // Clients filed for active year
  const filedCount = clients.filter(c => c.filingStatus === 'Filed & Acknowledged').length;
  const pendingCount = clients.filter(c => c.filingStatus === 'Pending' || c.filingStatus === 'Draft Prepared').length;
  const docsReceivedCount = clients.filter(c => c.filingStatus === 'Documents Received').length;
  
  // CNIC alerts (expired or expiring in <60 days)
  const cnicAlertsCount = clients.filter(c => {
    const st = getCnicStatus(c.cnicExpiryDate);
    return st.status === 'expired' || st.status === 'expiring-soon';
  }).length;

  // Total PKR finances
  const totalAgreedPkr = clients.reduce((acc, c) => acc + (c.agreedFeePkr || 0), 0);
  const totalPaidPkr = clients.reduce((acc, c) => acc + (c.paidFeePkr || 0), 0);
  const outstandingPkr = Math.max(0, totalAgreedPkr - totalPaidPkr);

  // Clients eligible for recall (filed in previous year e.g. activeTaxYear - 1, but status in current year is pending or not started)
  const prevYear = activeTaxYear - 1;
  const recallEligibleCount = clients.filter(c => {
    const filedPrev = c.filingHistory?.some(fh => fh.taxYear === prevYear && fh.status === 'Filed & Acknowledged');
    const notFiledNow = c.filingStatus !== 'Filed & Acknowledged';
    return filedPrev && notFiledNow;
  }).length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
      
      {/* Total Clients Card */}
      <div 
        id="stat-total-clients"
        onClick={() => onNavigateTab?.('clients')}
        className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Clients</span>
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-colors">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900">{totalClients}</span>
          <span className="text-xs text-slate-500 font-medium">registered</span>
        </div>
        <p className="text-xs text-slate-400 mt-1">In clinic database</p>
      </div>

      {/* Tax Year Filings Card */}
      <div 
        id="stat-filed-status"
        onClick={() => onNavigateTab?.('clients')}
        className="bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">TY {activeTaxYear} Status</span>
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100 transition-colors">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-emerald-600">{filedCount}</span>
          <span className="text-xs text-slate-600 font-medium">Filed / {pendingCount + docsReceivedCount} in work</span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
          <div 
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${totalClients > 0 ? (filedCount / totalClients) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Return Season Recall */}
      <div 
        id="stat-recall-card"
        onClick={() => onNavigateTab?.('recall')}
        className="bg-amber-50/70 rounded-xl p-4 border border-amber-200/90 shadow-xs hover:border-amber-400 transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between text-amber-800 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-900">Season Recall</span>
          <div className="p-2 rounded-lg bg-amber-200/60 text-amber-800 group-hover:bg-amber-300/80 transition-colors">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-amber-900">{recallEligibleCount}</span>
          <span className="text-xs text-amber-800 font-medium">to contact</span>
        </div>
        <p className="text-xs text-amber-700 mt-1 font-medium">
          Filed TY {prevYear} → Need TY {activeTaxYear}
        </p>
      </div>

      {/* CNIC Expiry Radar */}
      <div 
        id="stat-cnic-radar"
        onClick={() => onNavigateTab?.('cnic')}
        className={`rounded-xl p-4 border shadow-xs transition-all cursor-pointer group ${
          cnicAlertsCount > 0 
            ? 'bg-rose-50/60 border-rose-200/80 hover:border-rose-300' 
            : 'bg-white border-slate-200/80 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-semibold uppercase tracking-wider ${cnicAlertsCount > 0 ? 'text-rose-800' : 'text-slate-500'}`}>
            CNIC Radar
          </span>
          <div className={`p-2 rounded-lg ${cnicAlertsCount > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={`text-2xl font-bold ${cnicAlertsCount > 0 ? 'text-rose-700' : 'text-slate-800'}`}>
            {cnicAlertsCount}
          </span>
          <span className="text-xs text-slate-500 font-medium">require action</span>
        </div>
        <p className={`text-xs mt-1 font-medium ${cnicAlertsCount > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
          {cnicAlertsCount > 0 ? 'Expired or <60d left' : 'All CNICs healthy'}
        </p>
      </div>

      {/* PKR Fee Ledger & Collections */}
      <div 
        id="stat-fee-ledger"
        onClick={() => onNavigateTab?.('ledger')}
        className="col-span-2 lg:col-span-1 bg-white rounded-xl p-4 border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all cursor-pointer group"
      >
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">PKR Ledger</span>
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100 transition-colors">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-bold text-emerald-800 leading-tight">
            {formatPKR(totalPaidPkr)}
          </span>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
            <span>Billed: {formatPKR(totalAgreedPkr)}</span>
          </div>
          {outstandingPkr > 0 && (
            <span className="text-xs font-semibold text-rose-600 mt-0.5">
              Due: {formatPKR(outstandingPkr)}
            </span>
          )}
        </div>
      </div>

    </div>
  );
};
