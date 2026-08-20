import React, { useState, useRef } from 'react';
import { X, Download, Upload, FileSpreadsheet, Database, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { Client, ClinicProfile } from '../types';
import { sampleClients } from '../data/initialData';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  clinicProfile: ClinicProfile;
  onRestoreClients: (clients: Client[]) => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  clients,
  clinicProfile,
  onRestoreClients,
}) => {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Export to Excel-compatible CSV
  const handleExportCSV = () => {
    const headers = [
      'Client Name',
      'Father Name',
      'CNIC',
      'CNIC Expiry Date',
      'Primary Phone',
      'Secondary Phone',
      'Category',
      'NTN',
      'Business Name',
      'City',
      'Agreed Fee (PKR)',
      'Paid Fee (PKR)',
      'Balance Due (PKR)',
      'Active Tax Year',
      'Filing Status',
      'Notes'
    ];

    const rows = clients.map(c => [
      `"${c.clientName.replace(/"/g, '""')}"`,
      `"${c.fatherName.replace(/"/g, '""')}"`,
      `"${c.cnic}"`,
      `"${c.cnicExpiryDate || ''}"`,
      `"${c.phonePrimary}"`,
      `"${c.phoneSecondary || ''}"`,
      `"${c.clientType}"`,
      `"${c.ntn || ''}"`,
      `"${(c.businessName || '').replace(/"/g, '""')}"`,
      `"${c.city || ''}"`,
      c.agreedFeePkr || 0,
      c.paidFeePkr || 0,
      (c.agreedFeePkr || 0) - (c.paidFeePkr || 0),
      c.currentTaxYear,
      `"${c.filingStatus}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Ibrahim_Law_Clinic_Clients_TY${clinicProfile.activeTaxYear}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setFeedback({ type: 'success', message: 'CSV file successfully downloaded for Excel!' });
  };

  // Export full JSON backup
  const handleExportJSON = () => {
    const backupData = {
      clinic: clinicProfile,
      version: '1.0',
      exportedAt: new Date().toISOString(),
      clientsCount: clients.length,
      clients: clients,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Ibrahim_Law_Clinic_Database_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setFeedback({ type: 'success', message: 'Complete database JSON backup saved.' });
  };

  // Handle Restore JSON File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.clients)) {
          onRestoreClients(parsed.clients);
          setFeedback({ type: 'success', message: `Successfully restored ${parsed.clients.length} client records!` });
        } else if (Array.isArray(parsed)) {
          onRestoreClients(parsed);
          setFeedback({ type: 'success', message: `Successfully restored ${parsed.length} client records!` });
        } else {
          setFeedback({ type: 'error', message: 'Invalid backup file format. Expected a valid JSON client list.' });
        }
      } catch (err) {
        setFeedback({ type: 'error', message: 'Error reading JSON backup file. Please verify file integrity.' });
      }
    };
    reader.readAsText(file);
  };

  const handleResetSampleData = () => {
    if (confirm('This will load initial sample client records for Ibrahim Law Clinic. Continue?')) {
      onRestoreClients(sampleClients);
      setFeedback({ type: 'success', message: 'Sample clients reloaded successfully.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 font-serif">
                Data Backup & Excel Export
              </h3>
              <p className="text-xs text-slate-500">
                Ibrahim Law Clinic &bull; {clients.length} Active Records
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 mb-4 ${
            feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Options */}
        <div className="space-y-4">
          
          {/* Export to CSV */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>Export to Excel (CSV)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Download all clients with CNIC, father names, phone numbers, and PKR fees for Microsoft Excel or Google Sheets.
                </p>
              </div>
              <button
                onClick={handleExportCSV}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs whitespace-nowrap ml-3"
              >
                Download CSV
              </button>
            </div>
          </div>

          {/* Export JSON */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-blue-600" />
                  <span>Download Full Database Backup</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Save a complete safety backup of your entire client registry, history, and PKR ledger to your computer.
                </p>
              </div>
              <button
                onClick={handleExportJSON}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-xs whitespace-nowrap ml-3"
              >
                Download JSON
              </button>
            </div>
          </div>

          {/* Restore Backup */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-amber-600" />
                  <span>Restore from JSON Backup</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload a previously saved backup file to restore all client records.
                </p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".json"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold shadow-xs whitespace-nowrap ml-3"
                >
                  Upload File
                </button>
              </div>
            </div>
          </div>

          {/* Reload Sample Data */}
          <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
            <span>Need sample law clinic test records?</span>
            <button
              onClick={handleResetSampleData}
              className="text-amber-700 hover:text-amber-800 font-semibold flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Load Sample Data</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
