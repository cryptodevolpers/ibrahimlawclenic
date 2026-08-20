import React from 'react';
import { Scale, Phone, MessageSquare, Plus, Download, RefreshCw, Calendar } from 'lucide-react';
import { ClinicProfile } from '../types';

interface HeaderProps {
  profile: ClinicProfile;
  onUpdateProfile: (updated: ClinicProfile) => void;
  onOpenNewClientModal: () => void;
  onOpenBackupModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  onUpdateProfile,
  onOpenNewClientModal,
  onOpenBackupModal,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Clinic Branding */}
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-inner text-slate-950 font-bold">
              <Scale className="w-7 h-7 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-serif">
                  {profile.name}
                </h1>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-medium">
                  Tax & Legal Suite
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-3 mt-0.5">
                <span>{profile.tagline}</span>
                <span className="inline-block w-1 h-1 rounded-full bg-slate-500"></span>
                <span className="text-amber-400 font-medium">Adv. High Court</span>
              </p>
            </div>
          </div>

          {/* Action Tools & Phone */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {/* Direct Phone & WhatsApp Link */}
            <a
              href={`https://wa.me/92${profile.phone.startsWith('0') ? profile.phone.slice(1) : profile.phone}`}
              target="_blank"
              rel="noreferrer"
              id="header-whatsapp-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-xs sm:text-sm font-medium transition-colors"
              title="Open WhatsApp"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>{profile.phone}</span>
            </a>

            {/* Direct Call Link */}
            <a
              href={`tel:${profile.phone}`}
              id="header-call-btn"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 text-xs font-medium transition-colors"
              title="Call Office"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Call Office</span>
            </a>

            {/* Active Tax Year selector */}
            <div className="flex items-center bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
              <span className="text-slate-400 mr-1">Tax Year:</span>
              <select
                id="active-tax-year-select"
                value={profile.activeTaxYear}
                onChange={(e) => onUpdateProfile({ ...profile, activeTaxYear: Number(e.target.value) })}
                className="bg-transparent text-amber-300 font-semibold focus:outline-none cursor-pointer"
              >
                <option value={2026} className="bg-slate-900 text-white">2026 (Upcoming)</option>
                <option value={2025} className="bg-slate-900 text-white">2025 (Active Season)</option>
                <option value={2024} className="bg-slate-900 text-white">2024</option>
                <option value={2023} className="bg-slate-900 text-white">2023</option>
              </select>
            </div>

            {/* Backup & Export */}
            <button
              id="btn-open-backup"
              onClick={onOpenBackupModal}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
              title="Data Backup & Excel Export"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Add New Client Button */}
            <button
              id="btn-add-client-header"
              onClick={onOpenNewClientModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-semibold shadow-sm transition-all transform active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Client</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
