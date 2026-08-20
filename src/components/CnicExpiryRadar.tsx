import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2, MessageSquare, Phone, Calendar, Info } from 'lucide-react';
import { Client, ClinicProfile, WhatsAppTemplate } from '../types';
import { formatPhoneNumber, getCnicStatus } from '../utils/formatters';

interface CnicExpiryRadarProps {
  clients: Client[];
  clinicProfile: ClinicProfile;
  onOpenWhatsAppModal: (client: Client, template: WhatsAppTemplate) => void;
  onViewClientDetail: (client: Client) => void;
}

export const CnicExpiryRadar: React.FC<CnicExpiryRadarProps> = ({
  clients,
  clinicProfile,
  onOpenWhatsAppModal,
  onViewClientDetail,
}) => {
  const [filterRange, setFilterRange] = useState<'all' | 'expired' | '30days' | '60days' | '90days'>('all');

  // Compute status for all clients
  const categorized = clients.map(c => ({
    client: c,
    statusInfo: getCnicStatus(c.cnicExpiryDate),
  }));

  const expiredList = categorized.filter(c => c.statusInfo.status === 'expired');
  const soon30List = categorized.filter(c => c.statusInfo.daysLeft !== null && c.statusInfo.daysLeft >= 0 && c.statusInfo.daysLeft <= 30);
  const soon60List = categorized.filter(c => c.statusInfo.daysLeft !== null && c.statusInfo.daysLeft > 30 && c.statusInfo.daysLeft <= 60);
  const soon90List = categorized.filter(c => c.statusInfo.daysLeft !== null && c.statusInfo.daysLeft > 60 && c.statusInfo.daysLeft <= 90);
  const validList = categorized.filter(c => c.statusInfo.daysLeft !== null && c.statusInfo.daysLeft > 90);

  const displayedList = categorized.filter(({ statusInfo }) => {
    if (filterRange === 'expired') return statusInfo.status === 'expired';
    if (filterRange === '30days') return statusInfo.daysLeft !== null && statusInfo.daysLeft >= 0 && statusInfo.daysLeft <= 30;
    if (filterRange === '60days') return statusInfo.daysLeft !== null && statusInfo.daysLeft >= 0 && statusInfo.daysLeft <= 60;
    if (filterRange === '90days') return statusInfo.daysLeft !== null && statusInfo.daysLeft >= 0 && statusInfo.daysLeft <= 90;
    return true;
  }).sort((a, b) => {
    const daysA = a.statusInfo.daysLeft ?? 9999;
    const daysB = b.statusInfo.daysLeft ?? 9999;
    return daysA - daysB;
  });

  return (
    <div className="space-y-6">
      
      {/* Notice box on CNIC Legal & Tax Importance in Pakistan */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 sm:p-5 flex items-start gap-3.5 text-slate-800">
        <div className="p-2 rounded-lg bg-amber-500/20 text-amber-700 mt-0.5">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-slate-900">
            Why CNIC Expiry Monitoring is Critical for Tax Filers
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            In Pakistan, an expired CNIC leads to automatic freezing of commercial and personal bank accounts by SBP (State Bank of Pakistan), difficulties in FBR IRIS verification, and delays in Section 7E / property registrations. Reminding clients before expiry builds long-term trust for Ibrahim Law Clinic.
          </p>
        </div>
      </div>

      {/* Breakdown Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div 
          onClick={() => setFilterRange('expired')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            filterRange === 'expired' ? 'ring-2 ring-rose-500 bg-rose-50 border-rose-300' : 'bg-white border-slate-200 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700">Already Expired</span>
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-700 mt-1">{expiredList.length}</p>
          <span className="text-[11px] text-rose-600 font-medium">Immediate NADRA renewal</span>
        </div>

        <div 
          onClick={() => setFilterRange('30days')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            filterRange === '30days' ? 'ring-2 ring-amber-500 bg-amber-50 border-amber-300' : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800">{"<"} 30 Days Left</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-800 mt-1">{soon30List.length}</p>
          <span className="text-[11px] text-amber-700 font-medium">Critical warning</span>
        </div>

        <div 
          onClick={() => setFilterRange('60days')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            filterRange === '60days' ? 'ring-2 ring-yellow-500 bg-yellow-50 border-yellow-300' : 'bg-white border-slate-200 hover:border-yellow-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-yellow-800">30–60 Days Left</span>
            <Calendar className="w-4 h-4 text-yellow-600" />
          </div>
          <p className="text-2xl font-black text-yellow-800 mt-1">{soon60List.length}</p>
          <span className="text-[11px] text-yellow-700 font-medium">Upcoming renewal</span>
        </div>

        <div 
          onClick={() => setFilterRange('all')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            filterRange === 'all' ? 'ring-2 ring-slate-800 bg-slate-50 border-slate-400' : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">All Tracked CNICs</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{clients.length}</p>
          <span className="text-[11px] text-slate-500 font-medium">View full registry</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="font-bold text-sm text-slate-900">
            CNIC Expiry Watchlist ({displayedList.length})
          </h3>
          <span className="text-xs text-slate-500">
            Sorted by earliest expiration
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 text-xs uppercase font-semibold">
                <th className="py-3 px-4">Client Name & Father Name</th>
                <th className="py-3 px-4">CNIC Number</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Urgency Status</th>
                <th className="py-3 px-4">Contact Phone</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedList.map(({ client, statusInfo }) => (
                <tr key={client.id} className="hover:bg-slate-50/80 transition-colors">
                  
                  {/* Client & Father Name */}
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => onViewClientDetail(client)}
                      className="font-bold text-slate-900 hover:text-amber-600 text-left transition-colors"
                    >
                      {client.clientName}
                    </button>
                    <p className="text-xs text-slate-500">
                      S/O: <span className="text-slate-700 font-medium">{client.fatherName}</span>
                    </p>
                  </td>

                  {/* CNIC */}
                  <td className="py-3.5 px-4 font-mono font-bold text-xs text-slate-900">
                    {client.cnic}
                  </td>

                  {/* Expiry Date */}
                  <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                    {client.cnicExpiryDate || 'Not specified'}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 px-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${statusInfo.badgeClass}`}>
                      {statusInfo.label}
                    </span>
                  </td>

                  {/* Phone */}
                  <td className="py-3.5 px-4 text-xs">
                    <a
                      href={`tel:${client.phonePrimary}`}
                      className="text-slate-800 hover:text-amber-600 font-medium flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatPhoneNumber(client.phonePrimary)}</span>
                    </a>
                  </td>

                  {/* Send Reminder Action */}
                  <td className="py-3.5 px-4 text-right">
                    <button
                      id={`btn-cnic-wa-${client.id}`}
                      onClick={() => onOpenWhatsAppModal(client, 'cnic_expiry')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp NADRA Alert</span>
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
