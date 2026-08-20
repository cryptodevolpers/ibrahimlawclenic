import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  MessageSquare, 
  Phone, 
  Edit3, 
  Trash2, 
  FileText, 
  Plus, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  ArrowUpDown,
  UserCheck
} from 'lucide-react';
import { Client, FilingStatus, ClientType, ClinicProfile, WhatsAppTemplate } from '../types';
import { formatPKR, formatPhoneNumber, getCnicStatus } from '../utils/formatters';

interface ClientListProps {
  clients: Client[];
  clinicProfile: ClinicProfile;
  onEditClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
  onViewClientDetail: (client: Client) => void;
  onOpenWhatsAppModal: (client: Client, template: WhatsAppTemplate) => void;
  onAddNewClient: () => void;
  onCollectPayment: (client: Client) => void;
}

export const ClientList: React.FC<ClientListProps> = ({
  clients,
  clinicProfile,
  onEditClient,
  onDeleteClient,
  onViewClientDetail,
  onOpenWhatsAppModal,
  onAddNewClient,
  onCollectPayment,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [cnicFilter, setCnicFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'fee' | 'cnicExpiry'>('date');

  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = client.clientName.toLowerCase().includes(q);
        const matchFather = client.fatherName.toLowerCase().includes(q);
        const matchCnic = client.cnic.toLowerCase().includes(q);
        const matchPhone = client.phonePrimary.includes(q) || (client.phoneSecondary && client.phoneSecondary.includes(q));
        const matchNtn = client.ntn && client.ntn.toLowerCase().includes(q);
        const matchBusiness = client.businessName && client.businessName.toLowerCase().includes(q);
        
        if (!matchName && !matchFather && !matchCnic && !matchPhone && !matchNtn && !matchBusiness) {
          return false;
        }
      }

      // Status Filter
      if (statusFilter !== 'all' && client.filingStatus !== statusFilter) {
        return false;
      }

      // Type Filter
      if (typeFilter !== 'all' && client.clientType !== typeFilter) {
        return false;
      }

      // Payment Filter
      if (paymentFilter === 'unpaid') {
        const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);
        if (balance <= 0) return false;
      } else if (paymentFilter === 'paid') {
        const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);
        if (balance > 0) return false;
      }

      // CNIC Filter
      if (cnicFilter !== 'all') {
        const cnicStatus = getCnicStatus(client.cnicExpiryDate);
        if (cnicFilter === 'expired' && cnicStatus.status !== 'expired') return false;
        if (cnicFilter === 'expiring-soon' && cnicStatus.status !== 'expiring-soon') return false;
        if (cnicFilter === 'valid' && cnicStatus.status !== 'valid') return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') {
        return a.clientName.localeCompare(b.clientName);
      }
      if (sortBy === 'fee') {
        return (b.agreedFeePkr || 0) - (a.agreedFeePkr || 0);
      }
      if (sortBy === 'cnicExpiry') {
        if (!a.cnicExpiryDate) return 1;
        if (!b.cnicExpiryDate) return -1;
        return new Date(a.cnicExpiryDate).getTime() - new Date(b.cnicExpiryDate).getTime();
      }
      // default: newest updated
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    });
  }, [clients, searchQuery, statusFilter, typeFilter, paymentFilter, cnicFilter, sortBy]);

  return (
    <div className="space-y-4">
      
      {/* Search & Filter Header Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-3">
        
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Main Search input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="clients-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client name, father name, CNIC (e.g. 35201-...), phone, NTN, or business..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Add Button */}
          <button
            id="btn-add-client-list"
            onClick={onAddNewClient}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold shadow-xs transition-all transform active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Client Intake</span>
          </button>

        </div>

        {/* Dropdown Filters Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-100 text-xs">
          
          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">TY {clinicProfile.activeTaxYear} Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-slate-700 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Filing Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Documents Received">Documents Received</option>
              <option value="Draft Prepared">Draft Prepared</option>
              <option value="Filed & Acknowledged">Filed & Acknowledged</option>
              <option value="Not Filing This Year">Not Filing This Year</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Client Category</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-slate-700 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Categories</option>
              <option value="Salaried Individual">Salaried Individual</option>
              <option value="Business / Sole Proprietor">Business / Sole Prop</option>
              <option value="AOP / Partnership">AOP / Partnership</option>
              <option value="Private Limited Company">Pvt Ltd Company</option>
              <option value="Property / Transfer Tax">Property / 7E Tax</option>
              <option value="Legal / Civil Case">Legal / Court Case</option>
            </select>
          </div>

          {/* Payment Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Fee Payment</label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-slate-700 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Payment Statuses</option>
              <option value="unpaid">Has Outstanding Dues</option>
              <option value="paid">Fully Paid</option>
            </select>
          </div>

          {/* CNIC Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">CNIC Expiry Alert</label>
            <select
              value={cnicFilter}
              onChange={(e) => setCnicFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-slate-700 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All CNICs</option>
              <option value="expired">Expired CNICs Only</option>
              <option value="expiring-soon">Expiring Soon ({"<"}60d)</option>
              <option value="valid">Valid CNICs</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="col-span-2 sm:col-span-4 lg:col-span-1">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Sort Table By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-2 py-1.5 text-slate-700 focus:outline-none focus:border-amber-500"
            >
              <option value="date">Recently Updated</option>
              <option value="name">Client Name (A-Z)</option>
              <option value="fee">Agreed Fee (High to Low)</option>
              <option value="cnicExpiry">CNIC Expiry Date</option>
            </select>
          </div>

        </div>

      </div>

      {/* Clients Table */}
      {filteredClients.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Clients Found</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            No client records matched your search query or filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setTypeFilter('all');
              setPaymentFilter('all');
              setCnicFilter('all');
            }}
            className="mt-4 text-xs font-semibold text-amber-600 hover:text-amber-700 underline"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-600 text-xs uppercase font-semibold">
                  <th className="py-3.5 px-4">Client & Father Name</th>
                  <th className="py-3.5 px-4">CNIC & Expiry</th>
                  <th className="py-3.5 px-4">Phone Numbers</th>
                  <th className="py-3.5 px-4">TY {clinicProfile.activeTaxYear} Status</th>
                  <th className="py-3.5 px-4">Fee in PKR</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => {
                  const cnicStatus = getCnicStatus(client.cnicExpiryDate);
                  const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);

                  return (
                    <tr 
                      key={client.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      
                      {/* Name & Father Name */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onViewClientDetail(client)}
                          className="font-bold text-slate-900 hover:text-amber-600 text-left transition-colors flex items-center gap-1.5"
                        >
                          <span>{client.clientName}</span>
                          <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                        <p className="text-xs text-slate-500 mt-0.5">
                          S/O: <span className="text-slate-800 font-medium">{client.fatherName}</span>
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                            {client.clientType}
                          </span>
                          {client.businessName && (
                            <span className="text-[11px] text-slate-500 italic truncate max-w-[130px]" title={client.businessName}>
                              &bull; {client.businessName}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* CNIC & Expiry Date */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs font-bold text-slate-900">
                          {client.cnic}
                        </div>
                        <div className="mt-1">
                          <span className={`inline-block text-[11px] px-1.5 py-0.2 rounded border font-medium ${cnicStatus.badgeClass}`}>
                            {cnicStatus.label}
                          </span>
                        </div>
                        {client.ntn && (
                          <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                            NTN: {client.ntn}
                          </p>
                        )}
                      </td>

                      {/* Phone Numbers */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <a
                            href={`tel:${client.phonePrimary}`}
                            className="text-xs font-semibold text-slate-800 hover:text-amber-600 flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{formatPhoneNumber(client.phonePrimary)}</span>
                          </a>
                          {client.phoneSecondary && (
                            <a
                              href={`tel:${client.phoneSecondary}`}
                              className="text-[11px] text-slate-500 hover:text-slate-700 flex items-center gap-1"
                            >
                              <span className="text-slate-400">Alt:</span>
                              <span>{formatPhoneNumber(client.phoneSecondary)}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Filing Status */}
                      <td className="py-3.5 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium inline-flex items-center gap-1 ${
                          client.filingStatus === 'Filed & Acknowledged'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : client.filingStatus === 'Documents Received'
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : client.filingStatus === 'Draft Prepared'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : client.filingStatus === 'Not Filing This Year'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {client.filingStatus === 'Filed & Acknowledged' && <CheckCircle2 className="w-3 h-3" />}
                          {client.filingStatus}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1">
                          TY {client.currentTaxYear}
                        </p>
                      </td>

                      {/* Fee in PKR */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-sm">
                          {formatPKR(client.agreedFeePkr)}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Paid: <span className="font-medium text-emerald-700">{formatPKR(client.paidFeePkr)}</span>
                        </div>
                        {balance > 0 ? (
                          <div className="text-[11px] font-semibold text-rose-600 mt-0.5">
                            Due: {formatPKR(balance)}
                          </div>
                        ) : (
                          <div className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                            Cleared
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* WhatsApp */}
                          <button
                            id={`btn-wa-${client.id}`}
                            onClick={() => onOpenWhatsAppModal(client, 'tax_return_recall')}
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors"
                            title="Send WhatsApp Message"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>

                          {/* Collect Fee / Payment */}
                          <button
                            id={`btn-fee-${client.id}`}
                            onClick={() => onCollectPayment(client)}
                            className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-500 hover:text-slate-950 transition-colors"
                            title="Record Payment & Issue Receipt"
                          >
                            <DollarSign className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            id={`btn-edit-${client.id}`}
                            onClick={() => onEditClient(client)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            title="Edit Client"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            id={`btn-delete-${client.id}`}
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete client record for "${client.clientName}"?`)) {
                                onDeleteClient(client.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Client"
                          >
                            <Trash2 className="w-4 h-4" />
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
      )}

    </div>
  );
};
