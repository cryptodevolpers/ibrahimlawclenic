import React, { useState, useEffect } from 'react';
import { X, User, Phone, CreditCard, Calendar, DollarSign, FileText, Building2, MapPin, AlertCircle, Check } from 'lucide-react';
import { Client, ClientType, FilingStatus, ClinicProfile } from '../types';
import { formatCNIC, isValidCNIC, formatPhoneNumber, getCnicStatus, formatPKR } from '../utils/formatters';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: Client) => void;
  clientToEdit?: Client | null;
  clinicProfile: ClinicProfile;
}

export const ClientModal: React.FC<ClientModalProps> = ({
  isOpen,
  onClose,
  onSave,
  clientToEdit,
  clinicProfile,
}) => {
  const [clientName, setClientName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [cnic, setCnic] = useState('');
  const [cnicExpiryDate, setCnicExpiryDate] = useState('');
  const [phonePrimary, setPhonePrimary] = useState('');
  const [phoneSecondary, setPhoneSecondary] = useState('');
  const [email, setEmail] = useState('');
  const [ntn, setNtn] = useState('');
  const [irisPinRef, setIrisPinRef] = useState('');
  const [clientType, setClientType] = useState<ClientType>('Salaried Individual');
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [agreedFeePkr, setAgreedFeePkr] = useState<number>(10000);
  const [paidFeePkr, setPaidFeePkr] = useState<number>(0);
  const [currentTaxYear, setCurrentTaxYear] = useState<number>(clinicProfile.activeTaxYear);
  const [filingStatus, setFilingStatus] = useState<FilingStatus>('Pending');
  const [cprIrisNo, setCprIrisNo] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (clientToEdit) {
      setClientName(clientToEdit.clientName || '');
      setFatherName(clientToEdit.fatherName || '');
      setCnic(clientToEdit.cnic || '');
      setCnicExpiryDate(clientToEdit.cnicExpiryDate || '');
      setPhonePrimary(clientToEdit.phonePrimary || '');
      setPhoneSecondary(clientToEdit.phoneSecondary || '');
      setEmail(clientToEdit.email || '');
      setNtn(clientToEdit.ntn || '');
      setIrisPinRef(clientToEdit.irisPinRef || '');
      setClientType(clientToEdit.clientType || 'Salaried Individual');
      setBusinessName(clientToEdit.businessName || '');
      setCity(clientToEdit.city || '');
      setAddress(clientToEdit.address || '');
      setAgreedFeePkr(clientToEdit.agreedFeePkr ?? 10000);
      setPaidFeePkr(clientToEdit.paidFeePkr ?? 0);
      setCurrentTaxYear(clientToEdit.currentTaxYear || clinicProfile.activeTaxYear);
      setFilingStatus(clientToEdit.filingStatus || 'Pending');
      
      const currentYearHistory = clientToEdit.filingHistory?.find(fh => fh.taxYear === clientToEdit.currentTaxYear);
      setCprIrisNo(currentYearHistory?.cprIrisNo || '');
      
      setNotes(clientToEdit.notes || '');
    } else {
      // Reset defaults for new intake
      setClientName('');
      setFatherName('');
      setCnic('');
      setCnicExpiryDate('');
      setPhonePrimary('');
      setPhoneSecondary('');
      setEmail('');
      setNtn('');
      setIrisPinRef('');
      setClientType('Salaried Individual');
      setBusinessName('');
      setCity('Lahore');
      setAddress('');
      setAgreedFeePkr(10000);
      setPaidFeePkr(0);
      setCurrentTaxYear(clinicProfile.activeTaxYear);
      setFilingStatus('Pending');
      setCprIrisNo('');
      setNotes('');
    }
    setErrors({});
  }, [clientToEdit, isOpen, clinicProfile.activeTaxYear]);

  if (!isOpen) return null;

  const handleCnicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = formatCNIC(raw);
    setCnic(formatted);
  };

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!clientName.trim()) {
      newErrors.clientName = 'Client name is required';
    }
    if (!fatherName.trim()) {
      newErrors.fatherName = 'Father name is required for legal record';
    }
    if (!cnic.trim()) {
      newErrors.cnic = 'CNIC number is required';
    } else if (!isValidCNIC(cnic)) {
      newErrors.cnic = 'Please enter a valid 13-digit Pakistani CNIC (e.g. 35201-1234567-1)';
    }
    if (!phonePrimary.trim()) {
      newErrors.phonePrimary = 'Primary phone number is required';
    }
    if (agreedFeePkr < 0 || isNaN(agreedFeePkr)) {
      newErrors.agreedFeePkr = 'Agreed fee must be a valid PKR amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const now = new Date().toISOString();

    // Prepare updated filing history
    let updatedHistory = clientToEdit ? [...(clientToEdit.filingHistory || [])] : [];
    
    // Update or add the active tax year in history
    const existingIndex = updatedHistory.findIndex(h => h.taxYear === currentTaxYear);
    const activeRecord = {
      id: existingIndex >= 0 ? updatedHistory[existingIndex].id : `fh-${Date.now()}`,
      taxYear: currentTaxYear,
      agreedFeePkr: Number(agreedFeePkr),
      paidFeePkr: Number(paidFeePkr),
      status: filingStatus,
      filingDate: filingStatus === 'Filed & Acknowledged' ? (existingIndex >= 0 && updatedHistory[existingIndex].filingDate ? updatedHistory[existingIndex].filingDate : now.split('T')[0]) : undefined,
      cprIrisNo: cprIrisNo.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (existingIndex >= 0) {
      updatedHistory[existingIndex] = activeRecord;
    } else {
      updatedHistory.push(activeRecord);
    }

    const clientData: Client = {
      id: clientToEdit ? clientToEdit.id : `cl-${Date.now()}`,
      clientName: clientName.trim(),
      fatherName: fatherName.trim(),
      cnic: cnic.trim(),
      cnicExpiryDate: cnicExpiryDate.trim(),
      phonePrimary: phonePrimary.trim(),
      phoneSecondary: phoneSecondary.trim() || undefined,
      email: email.trim() || undefined,
      ntn: ntn.trim() || undefined,
      irisPinRef: irisPinRef.trim() || undefined,
      clientType,
      businessName: businessName.trim() || undefined,
      city: city.trim() || undefined,
      address: address.trim() || undefined,
      agreedFeePkr: Number(agreedFeePkr),
      paidFeePkr: Number(paidFeePkr),
      currentTaxYear: Number(currentTaxYear),
      filingStatus,
      filingHistory: updatedHistory,
      notes: notes.trim() || undefined,
      createdAt: clientToEdit ? clientToEdit.createdAt : now,
      updatedAt: now,
    };

    onSave(clientData);
  };

  const cnicStatusInfo = getCnicStatus(cnicExpiryDate);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-white">
                {clientToEdit ? 'Edit Client Record' : 'New Client Intake Registration'}
              </h3>
              <p className="text-xs text-slate-300">
                Ibrahim Law Clinic &bull; Contact: {clinicProfile.phone}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          
          {/* Section 1: Client Personal & Identity (Required by User) */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-amber-700 mb-3 flex items-center gap-1.5">
              <User className="w-4 h-4 text-amber-600" />
              <span>1. Client Identity & National ID</span>
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Client Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Client Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-client-name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Muhammad Tariq"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.clientName ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-amber-500/20 focus:border-amber-500'
                  }`}
                />
                {errors.clientName && <p className="text-xs text-rose-600 mt-1">{errors.clientName}</p>}
              </div>

              {/* Father Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Father's Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="input-father-name"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="e.g. Abdul Rasheed"
                  className={`w-full px-3 py-2 text-sm rounded-lg border bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 ${
                    errors.fatherName ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-amber-500/20 focus:border-amber-500'
                  }`}
                />
                {errors.fatherName && <p className="text-xs text-rose-600 mt-1">{errors.fatherName}</p>}
              </div>

              {/* CNIC */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>CNIC Number (13 Digits) <span className="text-rose-500">*</span></span>
                  <span className="text-[10px] text-slate-400 font-normal">XXXXX-XXXXXXX-X</span>
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    id="input-cnic"
                    value={cnic}
                    onChange={handleCnicChange}
                    maxLength={15}
                    placeholder="35201-1234567-1"
                    className={`w-full pl-9 pr-3 py-2 text-sm font-mono rounded-lg border bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.cnic ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-amber-500/20 focus:border-amber-500'
                    }`}
                  />
                </div>
                {errors.cnic && <p className="text-xs text-rose-600 mt-1">{errors.cnic}</p>}
              </div>

              {/* CNIC Expiry Date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>CNIC Expiry Date <span className="text-rose-500">*</span></span>
                  {cnicExpiryDate && (
                    <span className={`text-[11px] px-1.5 py-0.2 rounded border font-medium ${cnicStatusInfo.badgeClass}`}>
                      {cnicStatusInfo.label}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    id="input-cnic-expiry"
                    value={cnicExpiryDate}
                    onChange={(e) => setCnicExpiryDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Contact & Category */}
          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-amber-700 mb-3 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-amber-600" />
              <span>2. Contact Details & Client Classification</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Primary Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Primary Mobile / WhatsApp <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    id="input-phone-primary"
                    value={phonePrimary}
                    onChange={(e) => setPhonePrimary(e.target.value)}
                    placeholder="03001234567 or 03117950979"
                    className={`w-full pl-9 pr-3 py-2 text-sm rounded-lg border bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 ${
                      errors.phonePrimary ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-amber-500/20 focus:border-amber-500'
                    }`}
                  />
                </div>
                {errors.phonePrimary && <p className="text-xs text-rose-600 mt-1">{errors.phonePrimary}</p>}
              </div>

              {/* Secondary Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Secondary Phone / Office Tel (Optional)
                </label>
                <input
                  type="text"
                  id="input-phone-secondary"
                  value={phoneSecondary}
                  onChange={(e) => setPhoneSecondary(e.target.value)}
                  placeholder="042-35123456"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              {/* Client Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tax / Client Category
                </label>
                <select
                  id="select-client-type"
                  value={clientType}
                  onChange={(e) => setClientType(e.target.value as ClientType)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
                >
                  <option value="Salaried Individual">Salaried Individual (Section 149)</option>
                  <option value="Business / Sole Proprietor">Business / Sole Proprietor</option>
                  <option value="AOP / Partnership">AOP / Partnership Firm</option>
                  <option value="Private Limited Company">Private Limited Company</option>
                  <option value="Property / Transfer Tax">Property / 7E / Transfer Tax</option>
                  <option value="Legal / Civil Case">Legal / Court Case</option>
                </select>
              </div>

              {/* Business Name / Employer */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Name / Employer / Dept
                </label>
                <input
                  type="text"
                  id="input-business-name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Al-Madina Hardware or Education Dept"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              {/* NTN */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  National Tax Number (NTN)
                </label>
                <input
                  type="text"
                  id="input-ntn"
                  value={ntn}
                  onChange={(e) => setNtn(e.target.value)}
                  placeholder="e.g. 2849102-4"
                  className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              {/* City / District */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City / District
                </label>
                <input
                  type="text"
                  id="input-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore, Faisalabad, Islamabad..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

            </div>
          </div>

          {/* Section 3: Fee in PKR & Tax Filing Tracking (Crucial User Requirement) */}
          <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200/80">
            <h4 className="text-xs uppercase tracking-wider font-bold text-amber-900 mb-3 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-amber-700" />
              <span>3. Agreed Fee (in PKR) & Tax Filing Status</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Agreed Fee */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Agreed Fee (PKR) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="text-xs font-bold text-slate-500 absolute left-3 top-1/2 -translate-y-1/2">Rs</span>
                  <input
                    type="number"
                    id="input-agreed-fee"
                    value={agreedFeePkr}
                    onChange={(e) => setAgreedFeePkr(Number(e.target.value))}
                    min={0}
                    step={500}
                    placeholder="10000"
                    className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
                {errors.agreedFeePkr && <p className="text-xs text-rose-600 mt-1">{errors.agreedFeePkr}</p>}
              </div>

              {/* Paid Fee */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Received / Paid Amount (PKR)
                </label>
                <div className="relative">
                  <span className="text-xs font-bold text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2">Rs</span>
                  <input
                    type="number"
                    id="input-paid-fee"
                    value={paidFeePkr}
                    onChange={(e) => setPaidFeePkr(Number(e.target.value))}
                    min={0}
                    step={500}
                    placeholder="0"
                    className="w-full pl-9 pr-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-1">
                  Balance Due: <strong className="text-rose-600">{formatPKR(Math.max(0, agreedFeePkr - paidFeePkr))}</strong>
                </div>
              </div>

              {/* Filing Status */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Tax Year {currentTaxYear} Status
                </label>
                <select
                  id="select-filing-status"
                  value={filingStatus}
                  onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                  className="w-full px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 cursor-pointer"
                >
                  <option value="Pending">Pending (Not Started)</option>
                  <option value="Documents Received">Documents Received</option>
                  <option value="Draft Prepared">Draft Prepared</option>
                  <option value="Filed & Acknowledged">Filed & Acknowledged (Filer)</option>
                  <option value="Not Filing This Year">Not Filing This Year</option>
                </select>
              </div>

            </div>

            {/* CPR / Iris Ref */}
            {filingStatus === 'Filed & Acknowledged' && (
              <div className="mt-3 pt-3 border-t border-amber-200/60 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    FBR Iris Acknowledgment / CPR Slip No.
                  </label>
                  <input
                    type="text"
                    value={cprIrisNo}
                    onChange={(e) => setCprIrisNo(e.target.value)}
                    placeholder="e.g. IRIS-2025-992144"
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Case Details / Property / FBR Notes
            </label>
            <textarea
              id="textarea-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Wealth statement filed with 1 car and plot in DHA. Need to recall next year for turnover declaration."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-client"
              className="px-5 py-2 text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg shadow-sm transition-all transform active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{clientToEdit ? 'Save Changes' : 'Register Client Record'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
