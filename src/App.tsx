import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  CreditCard, 
  DollarSign, 
  Plus, 
  Scale, 
  Search, 
  FileSpreadsheet, 
  MessageSquare, 
  Phone,
  ShieldAlert,
  Calendar
} from 'lucide-react';
import { Client, ClinicProfile, WhatsAppTemplate } from './types';
import { initialClinicProfile, sampleClients } from './data/initialData';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { ClientList } from './components/ClientList';
import { TaxSeasonRecall } from './components/TaxSeasonRecall';
import { CnicExpiryRadar } from './components/CnicExpiryRadar';
import { FeeLedger } from './components/FeeLedger';
import { ClientModal } from './components/ClientModal';
import { ClientDetailModal } from './components/ClientDetailModal';
import { WhatsAppQuickSenderModal } from './components/WhatsAppQuickSenderModal';
import { BackupRestoreModal } from './components/BackupRestoreModal';
import { getCnicStatus } from './utils/formatters';

const STORAGE_KEY_CLIENTS = 'ibrahim_law_clinic_clients_v1';
const STORAGE_KEY_PROFILE = 'ibrahim_law_clinic_profile_v1';

export default function App() {
  // Load clinic profile
  const [clinicProfile, setClinicProfile] = useState<ClinicProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
      return saved ? JSON.parse(saved) : initialClinicProfile;
    } catch {
      return initialClinicProfile;
    }
  });

  // Load clients
  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CLIENTS);
      return saved ? JSON.parse(saved) : sampleClients;
    } catch {
      return sampleClients;
    }
  });

  // Save to localStorage on updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CLIENTS, JSON.stringify(clients));
    } catch (e) {
      console.error('Failed saving to localStorage', e);
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(clinicProfile));
    } catch (e) {
      console.error('Failed saving profile', e);
    }
  }, [clinicProfile]);

  // Tab navigation
  const [activeTab, setActiveTab] = useState<'recall' | 'clients' | 'cnic' | 'ledger'>('recall');

  // Modal states
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

  const [selectedClientDetail, setSelectedClientDetail] = useState<Client | null>(null);

  const [whatsAppModalData, setWhatsAppModalData] = useState<{
    isOpen: boolean;
    client: Client | null;
    template: WhatsAppTemplate;
  }>({
    isOpen: false,
    client: null,
    template: 'tax_return_recall',
  });

  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Client CRUD Handlers
  const handleSaveClient = (client: Client) => {
    setClients((prev) => {
      const existsIndex = prev.findIndex((c) => c.id === client.id);
      if (existsIndex >= 0) {
        const updated = [...prev];
        updated[existsIndex] = client;
        return updated;
      }
      return [client, ...prev];
    });
    setIsClientModalOpen(false);
    setClientToEdit(null);
  };

  const handleDeleteClient = (clientId: string) => {
    setClients((prev) => prev.filter((c) => c.id !== clientId));
  };

  const handleUpdateClient = (updated: Client) => {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (selectedClientDetail && selectedClientDetail.id === updated.id) {
      setSelectedClientDetail(updated);
    }
  };

  // Open WhatsApp Modal helper
  const handleOpenWhatsApp = (
    client: Client,
    template: WhatsAppTemplate = 'tax_return_recall'
  ) => {
    setWhatsAppModalData({
      isOpen: true,
      client,
      template,
    });
  };

  // Count CNIC alerts for notification badge
  const cnicAlertCount = clients.filter(c => {
    const st = getCnicStatus(c.cnicExpiryDate);
    return st.status === 'expired' || st.status === 'expiring-soon';
  }).length;

  const prevYear = clinicProfile.activeTaxYear - 1;
  const pendingRecallCount = clients.filter(c => {
    const filedPrev = c.filingHistory?.some(fh => fh.taxYear === prevYear && fh.status === 'Filed & Acknowledged');
    const notFiledNow = c.filingStatus !== 'Filed & Acknowledged';
    return filedPrev && notFiledNow;
  }).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased selection:bg-amber-500/30">
      
      {/* Top Clinic Header */}
      <Header
        profile={clinicProfile}
        onUpdateProfile={setClinicProfile}
        onOpenNewClientModal={() => {
          setClientToEdit(null);
          setIsClientModalOpen(true);
        }}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Statistics & Overview Banner */}
        <StatsOverview
          clients={clients}
          activeTaxYear={clinicProfile.activeTaxYear}
          onNavigateTab={setActiveTab}
        />

        {/* Primary Navigation Tabs */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-1.5 mb-6 shadow-xs flex flex-wrap gap-1.5">
          
          {/* Season Recall Tab */}
          <button
            id="tab-btn-recall"
            onClick={() => setActiveTab('recall')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'recall'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Clock className={`w-4 h-4 ${activeTab === 'recall' ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>Tax Season Recall</span>
            {pendingRecallCount > 0 && (
              <span className="ml-1 px-2 py-0.2 bg-amber-500 text-slate-950 font-black text-[11px] rounded-full">
                {pendingRecallCount}
              </span>
            )}
          </button>

          {/* Master Client Directory Tab */}
          <button
            id="tab-btn-clients"
            onClick={() => setActiveTab('clients')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'clients'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Users className={`w-4 h-4 ${activeTab === 'clients' ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>All Clients Directory</span>
            <span className="text-xs opacity-70">({clients.length})</span>
          </button>

          {/* CNIC Expiry Radar Tab */}
          <button
            id="tab-btn-cnic"
            onClick={() => setActiveTab('cnic')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'cnic'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <CreditCard className={`w-4 h-4 ${activeTab === 'cnic' ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>CNIC Expiry Radar</span>
            {cnicAlertCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-rose-500 text-white font-bold text-[10px] rounded-full">
                {cnicAlertCount}
              </span>
            )}
          </button>

          {/* PKR Fee Ledger Tab */}
          <button
            id="tab-btn-ledger"
            onClick={() => setActiveTab('ledger')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'ledger'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <DollarSign className={`w-4 h-4 ${activeTab === 'ledger' ? 'text-amber-400' : 'text-slate-500'}`} />
            <span>PKR Fee Ledger</span>
          </button>

        </div>

        {/* Tab Views */}
        {activeTab === 'recall' && (
          <TaxSeasonRecall
            clients={clients}
            clinicProfile={clinicProfile}
            onUpdateClient={handleUpdateClient}
            onOpenWhatsAppModal={(client, template) => handleOpenWhatsApp(client, template)}
            onViewClientDetail={(client) => setSelectedClientDetail(client)}
          />
        )}

        {activeTab === 'clients' && (
          <ClientList
            clients={clients}
            clinicProfile={clinicProfile}
            onEditClient={(client) => {
              setClientToEdit(client);
              setIsClientModalOpen(true);
            }}
            onDeleteClient={handleDeleteClient}
            onViewClientDetail={(client) => setSelectedClientDetail(client)}
            onOpenWhatsAppModal={(client, template) => handleOpenWhatsApp(client, template)}
            onAddNewClient={() => {
              setClientToEdit(null);
              setIsClientModalOpen(true);
            }}
            onCollectPayment={(client) => {
              setActiveTab('ledger');
            }}
          />
        )}

        {activeTab === 'cnic' && (
          <CnicExpiryRadar
            clients={clients}
            clinicProfile={clinicProfile}
            onOpenWhatsAppModal={(client, template) => handleOpenWhatsApp(client, template)}
            onViewClientDetail={(client) => setSelectedClientDetail(client)}
          />
        )}

        {activeTab === 'ledger' && (
          <FeeLedger
            clients={clients}
            clinicProfile={clinicProfile}
            onUpdateClient={handleUpdateClient}
            onOpenWhatsAppModal={(client, template) => handleOpenWhatsApp(client, template)}
          />
        )}

      </main>

      {/* Modals */}
      <ClientModal
        isOpen={isClientModalOpen}
        onClose={() => {
          setIsClientModalOpen(false);
          setClientToEdit(null);
        }}
        onSave={handleSaveClient}
        clientToEdit={clientToEdit}
        clinicProfile={clinicProfile}
      />

      <ClientDetailModal
        isOpen={!!selectedClientDetail}
        onClose={() => setSelectedClientDetail(null)}
        client={selectedClientDetail}
        clinicProfile={clinicProfile}
        onEditClient={(client) => {
          setClientToEdit(client);
          setIsClientModalOpen(true);
        }}
        onUpdateClient={handleUpdateClient}
        onOpenWhatsAppModal={(client, template) => handleOpenWhatsApp(client, template)}
      />

      <WhatsAppQuickSenderModal
        isOpen={whatsAppModalData.isOpen}
        onClose={() => setWhatsAppModalData((prev) => ({ ...prev, isOpen: false }))}
        client={whatsAppModalData.client}
        clinicProfile={clinicProfile}
        initialTemplate={whatsAppModalData.template}
      />

      <BackupRestoreModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        clients={clients}
        clinicProfile={clinicProfile}
        onRestoreClients={(newClients) => setClients(newClients)}
      />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-4 border-t border-slate-800 print:hidden mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-500" />
            <span className="font-semibold text-slate-300">{clinicProfile.name}</span>
            <span>&bull;</span>
            <span>Phone / WhatsApp: <strong className="text-slate-200">{clinicProfile.phone}</strong></span>
          </div>
          <p className="text-slate-500">
            FBR Income Tax Returns, CNIC Expiry Monitoring & Client Recall System
          </p>
        </div>
      </footer>

    </div>
  );
}
