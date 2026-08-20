import React, { useState, useEffect } from 'react';
import { X, MessageSquare, Copy, Check, ExternalLink, Languages, Sparkles } from 'lucide-react';
import { Client, ClinicProfile, WhatsAppTemplate } from '../types';
import { generateWhatsAppMessage, getWhatsAppPhone, formatPhoneNumber } from '../utils/formatters';

interface WhatsAppQuickSenderModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
  clinicProfile: ClinicProfile;
  initialTemplate?: WhatsAppTemplate;
}

export const WhatsAppQuickSenderModal: React.FC<WhatsAppQuickSenderModalProps> = ({
  isOpen,
  onClose,
  client,
  clinicProfile,
  initialTemplate = 'tax_return_recall',
}) => {
  const [template, setTemplate] = useState<WhatsAppTemplate>(initialTemplate);
  const [language, setLanguage] = useState<'urdu' | 'english'>('urdu');
  const [customMessage, setCustomMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (client) {
      const activeTemplate: WhatsAppTemplate = (initialTemplate || 'tax_return_recall') as WhatsAppTemplate;
      setTemplate(activeTemplate);
      const generated = generateWhatsAppMessage(
        activeTemplate,
        client,
        clinicProfile.activeTaxYear,
        clinicProfile.phone,
        clinicProfile.name,
        language
      );
      setCustomMessage(generated);
    }
  }, [client, initialTemplate, language, clinicProfile]);

  if (!isOpen || !client) return null;

  const handleTemplateChange = (newTemplate: WhatsAppTemplate) => {
    setTemplate(newTemplate);
    const generated = generateWhatsAppMessage(
      newTemplate,
      client,
      clinicProfile.activeTaxYear,
      clinicProfile.phone,
      clinicProfile.name,
      language
    );
    setCustomMessage(generated);
  };

  const handleLanguageChange = (newLang: 'urdu' | 'english') => {
    setLanguage(newLang);
    const generated = generateWhatsAppMessage(
      template,
      client,
      clinicProfile.activeTaxYear,
      clinicProfile.phone,
      clinicProfile.name,
      newLang
    );
    setCustomMessage(generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(customMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const waNumber = getWhatsAppPhone(client.phonePrimary);
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(customMessage)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                WhatsApp Dispatch to {client.clientName}
              </h3>
              <p className="text-xs text-slate-500">
                To: <strong className="text-slate-700 font-mono">{formatPhoneNumber(client.phonePrimary)}</strong>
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

        {/* Template Selector Tabs */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Select Pre-written Template:
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleTemplateChange('tax_return_recall')}
                className={`p-2.5 rounded-lg border text-left font-medium transition-all ${
                  template === 'tax_return_recall'
                    ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Tax Return Season Recall
              </button>
              <button
                type="button"
                onClick={() => handleTemplateChange('cnic_expiry')}
                className={`p-2.5 rounded-lg border text-left font-medium transition-all ${
                  template === 'cnic_expiry'
                    ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                CNIC NADRA Expiry Alert
              </button>
              <button
                type="button"
                onClick={() => handleTemplateChange('fee_due')}
                className={`p-2.5 rounded-lg border text-left font-medium transition-all ${
                  template === 'fee_due'
                    ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Outstanding Fee Reminder
              </button>
              <button
                type="button"
                onClick={() => handleTemplateChange('filing_complete')}
                className={`p-2.5 rounded-lg border text-left font-medium transition-all ${
                  template === 'filing_complete'
                    ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 font-bold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Return Filed Acknowledgment
              </button>
            </div>
          </div>

          {/* Language Toggle */}
          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <Languages className="w-4 h-4 text-slate-500" />
              <span>Message Language:</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleLanguageChange('urdu')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                  language === 'urdu'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                Urdu (اردو)
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('english')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                  language === 'english'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Live Editable Text Area */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Message Preview (Editable):
              </label>
              <span className="text-[11px] text-slate-400">
                {customMessage.length} characters
              </span>
            </div>
            <textarea
              rows={7}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className={`w-full p-3 text-xs leading-relaxed rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 ${
                language === 'urdu' ? 'font-sans text-right' : 'font-sans'
              }`}
              dir={language === 'urdu' ? 'rtl' : 'ltr'}
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Text'}</span>
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              id="btn-launch-whatsapp-web"
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all transform active:scale-95"
            >
              <MessageSquare className="w-4 h-4 fill-white" />
              <span>Open WhatsApp & Send</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>

        </div>

      </div>
    </div>
  );
};
