import { Client, WhatsAppTemplate } from '../types';

export function formatPKR(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return 'PKR 0';
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export function formatCNIC(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
}

export function isValidCNIC(cnic: string): boolean {
  const digits = cnic.replace(/\D/g, '');
  return digits.length === 13;
}

export function formatPhoneNumber(phone: string): string {
  const clean = phone.replace(/\D/g, '');
  if (clean.startsWith('92') && clean.length === 12) {
    return `0${clean.slice(2, 5)}-${clean.slice(5)}`;
  }
  if (clean.length === 11 && clean.startsWith('03')) {
    return `${clean.slice(0, 4)}-${clean.slice(4)}`;
  }
  return phone;
}

export function getWhatsAppPhone(phone: string): string {
  let clean = phone.replace(/\D/g, '');
  if (clean.startsWith('03') && clean.length === 11) {
    clean = '92' + clean.slice(1);
  } else if (!clean.startsWith('92') && clean.length === 10) {
    clean = '92' + clean;
  }
  return clean;
}

export function getCnicStatus(expiryDateStr: string | undefined): {
  status: 'valid' | 'expiring-soon' | 'expired' | 'unknown';
  daysLeft: number | null;
  label: string;
  badgeClass: string;
} {
  if (!expiryDateStr) {
    return { status: 'unknown', daysLeft: null, label: 'No Date Set', badgeClass: 'bg-slate-100 text-slate-600' };
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDateStr);
  
  if (isNaN(expiry.getTime())) {
    return { status: 'unknown', daysLeft: null, label: 'Invalid Date', badgeClass: 'bg-slate-100 text-slate-600' };
  }

  const diffTime = expiry.getTime() - today.getTime();
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return {
      status: 'expired',
      daysLeft,
      label: `Expired (${Math.abs(daysLeft)}d ago)`,
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    };
  } else if (daysLeft <= 60) {
    return {
      status: 'expiring-soon',
      daysLeft,
      label: `Expiring in ${daysLeft} days`,
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    };
  } else {
    return {
      status: 'valid',
      daysLeft,
      label: `Valid (${daysLeft} days left)`,
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
  }
}

export function generateWhatsAppMessage(
  template: WhatsAppTemplate,
  client: Client,
  activeTaxYear: number,
  officePhone: string = '03117950979',
  officeName: string = 'Ibrahim Law Clinic',
  language: 'urdu' | 'english' = 'english'
): string {
  const balance = (client.agreedFeePkr || 0) - (client.paidFeePkr || 0);

  if (language === 'urdu') {
    switch (template) {
      case 'tax_return_recall':
        return `السلام علیکم محترم ${client.clientName} صاحب (${client.fatherName ? 'ولد ' + client.fatherName : ''})،
امید ہے آپ خیریت سے ہوں گے۔
${officeName} (رابطہ: ${officePhone}) کی جانب سے یاد دہانی ہے کہ ایف بی آر (FBR) انکم ٹیکس ریٹرن برائے سال ${activeTaxYear} فائل کرنے کی تاریخ آ چکی ہے۔
گذشتہ سال آپ کی ٹیکس ریٹرن ہمارے دفتر سے فائل ہوئی تھی۔ ایکٹو ٹیکس پیئر (Active Taxpayer Filer) لسٹ میں نام برقرار رکھنے اور ود ہولڈنگ ٹیکس کی بچت کے لیے برائے مہربانی اپنے سالانہ اکاؤنٹس/بینک اسٹیٹمنٹ جلد فراہم کریں تاکہ بروقت ریٹرن فائل کی جا سکے۔
شکریہ!
${officeName}
فون: ${officePhone}`;

      case 'cnic_expiry':
        return `السلام علیکم محترم ${client.clientName} صاحب،
${officeName} کے ریکارڈ کے مطابق آپ کے شناختی کارڈ (CNIC: ${client.cnic}) کی تاریخ تنسیخ (${client.cnicExpiryDate}) قریب ہے یا ختم ہو چکی ہے۔
ٹیکس فائلنگ، بینک اکاؤنٹس اور قانونی کارروائی جاری رکھنے کے لیے نادرا (NADRA) سے شناختی کارڈ کی تجدید کروا کر ہمیں مطلع فرمائیں۔
شکریہ!
${officeName} - ${officePhone}`;

      case 'fee_due':
        return `السلام علیکم محترم ${client.clientName} صاحب،
${officeName} سے یاد دہانی: ٹیکس سال ${activeTaxYear} ریٹرن / لیگل سروسز کا بقایا فیس واجب الادا ہے۔
کل طے شدہ فیس: ${formatPKR(client.agreedFeePkr)}
ادا شدہ فیس: ${formatPKR(client.paidFeePkr)}
بقایا واجب الادا رقم: ${formatPKR(balance)}
برائے مہربانی بقایا رقم کی جلد ادائیگی فرمائیں۔
شکریہ!
${officeName} - ${officePhone}`;

      case 'filing_complete':
        return `السلام علیکم محترم ${client.clientName} صاحب،
مبارک ہو! ${officeName} کی طرف سے آپ کا ٹیکس سال ${activeTaxYear} کا انکم ٹیکس ریٹرن ایف بی آر (FBR IRIS) پر کامیابی کے ساتھ فائل کر دیا گیا ہے۔
فائلنگ تصدیقی رسید ہمارے دفتر سے وصول کر سکتے ہیں یا واٹس ایپ پر منگوا سکتے ہیں۔
ہم پر اعتماد کرنے کا شکریہ!
${officeName}
فون: ${officePhone}`;
    }
  }

  // English Default
  switch (template) {
    case 'tax_return_recall':
      return `Assalam-o-Alaikum Respected ${client.clientName} (${client.fatherName ? 'S/O ' + client.fatherName : ''}),
This is a gentle reminder from ${officeName} (Contact: ${officePhone}).
The FBR Income Tax Return filing season for Tax Year ${activeTaxYear} is now open.
As your legal & tax consultant from the previous year, we encourage you to submit your annual withholding certificates, bank statements, and asset details early to maintain your Active Taxpayer List (ATL) status and avoid penalty.

Agreed Fee: ${formatPKR(client.agreedFeePkr)}
Kindly contact us or visit our office at your earliest convenience.

Best Regards,
${officeName}
Phone: ${officePhone}`;

    case 'cnic_expiry':
      return `Assalam-o-Alaikum Respected ${client.clientName},
This is a notification from ${officeName} regarding your National Identity Card (CNIC: ${client.cnic}).
Our records indicate your CNIC is expiring on ${client.cnicExpiryDate}. Please get it renewed from NADRA soon to prevent any interruption in your FBR Active Filer status and banking operations.

Regards,
${officeName} (${officePhone})`;

    case 'fee_due':
      return `Dear ${client.clientName},
This is a fee summary for Tax Year ${activeTaxYear} services at ${officeName}.
Total Agreed Fee: ${formatPKR(client.agreedFeePkr)}
Paid Amount: ${formatPKR(client.paidFeePkr)}
Outstanding Balance: ${formatPKR(balance)}

Kindly arrange the payment at your earliest convenience. Thank you!
${officeName} | ${officePhone}`;

    case 'filing_complete':
      return `Dear ${client.clientName},
Good news! Your FBR Income Tax Return for Tax Year ${activeTaxYear} has been successfully filed and acknowledged by ${officeName}.
You can collect your official Iris Acknowledgment Slip & CPR from our office.

Thank you for choosing ${officeName}!
Contact: ${officePhone}`;
  }
}
