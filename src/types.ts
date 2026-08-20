export type WhatsAppTemplate = 
  | 'tax_return_recall'
  | 'cnic_expiry'
  | 'fee_due'
  | 'filing_complete';

export type FilingStatus = 
  | 'Pending'
  | 'Documents Received'
  | 'Draft Prepared'
  | 'Filed & Acknowledged'
  | 'Not Filing This Year';

export type ClientType = 
  | 'Salaried Individual'
  | 'Business / Sole Proprietor'
  | 'AOP / Partnership'
  | 'Private Limited Company'
  | 'Legal / Civil Case'
  | 'Property / Transfer Tax';

export interface TaxFilingRecord {
  id: string;
  taxYear: number;
  agreedFeePkr: number;
  paidFeePkr: number;
  status: FilingStatus;
  filingDate?: string;
  cprIrisNo?: string;
  wealthStatementIncluded?: boolean;
  withholdingDeductionsClaimed?: boolean;
  notes?: string;
  lastReminderSentAt?: string;
}

export interface Client {
  id: string;
  clientName: string;
  fatherName: string;
  cnic: string; // Format: 00000-0000000-0
  cnicExpiryDate: string; // YYYY-MM-DD
  phonePrimary: string; // e.g. 03117950979
  phoneSecondary?: string;
  email?: string;
  ntn?: string; // National Tax Number (e.g. 1234567-8)
  irisPinRef?: string; // Reference or notes for FBR Iris credentials
  clientType: ClientType;
  businessName?: string;
  address?: string;
  city?: string;
  
  // Active/Current Year Tracking
  agreedFeePkr: number;
  paidFeePkr: number;
  currentTaxYear: number;
  filingStatus: FilingStatus;
  
  // Historic filing tracking
  filingHistory: TaxFilingRecord[];
  
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicProfile {
  name: string;
  tagline: string;
  phone: string;
  advocateName: string;
  address: string;
  email: string;
  activeTaxYear: number;
}
