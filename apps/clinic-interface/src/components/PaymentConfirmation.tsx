import React from 'react';

interface PatientInfo {
  name: string;
  phoneNumber: string;
  isProxy?: boolean;
  proxyRelation?: string;
}

interface PaymentProvider {
  id: 'airtel-money' | 'moov-money';
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
  };
}

interface PaymentConfirmationProps {
  transactionId: string;
  amount: number;
  provider: PaymentProvider | null;
  patientInfo: PatientInfo;
  currentLanguage: 'hausa' | 'french';
  onClose: () => void;
}

const confirmationMessages = {
  hausa: {
    paymentSuccessful: 'An yi biyan kuɗi cikin nasara',
    transactionId: 'Lambar ma\'amala',
    amount: 'Adadin kuɗin',
    patient: 'Majiyyaci',
    phoneNumber: 'Lambar waya',
    date: 'Rana',
    time: 'Lokaci',
    smsConfirmation: 'Za a aika muku SMS don tabbatarwa',
    printReceipt: 'Buga rasitin',
    saveReceipt: 'Ajiye rasitin',
    close: 'Rufe',
    thankYou: 'Mun gode da zaɓin SahaCare',
    islamicBlessing: 'Allah ya ba da lafiya',
    keepReceipt: 'Riƙe wannan rasitin don tunawa'
  },
  french: {
    paymentSuccessful: 'Paiement effectué avec succès',
    transactionId: 'ID de transaction',
    amount: 'Montant',
    patient: 'Patient',
    phoneNumber: 'Numéro de téléphone',
    date: 'Date',
    time: 'Heure',
    smsConfirmation: 'SMS de confirmation envoyé',
    printReceipt: 'Imprimer reçu',
    saveReceipt: 'Sauvegarder reçu',
    close: 'Fermer',
    thankYou: 'Merci d\'avoir choisi SahaCare',
    islamicBlessing: 'Qu\'Allah vous accorde la santé',
    keepReceipt: 'Conservez ce reçu pour vos dossiers'
  }
};

const PaymentConfirmation: React.FC<PaymentConfirmationProps> = ({
  transactionId,
  amount,
  provider,
  patientInfo,
  currentLanguage,
  onClose
}) => {
  const t = confirmationMessages[currentLanguage];
  const now = new Date();

  const formatCFA = (cfaAmount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(cfaAmount);
  };

  const formatDateTime = (date: Date) => {
    return {
      date: date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR'),
      time: date.toLocaleTimeString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })
    };
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    const receiptData = {
      transactionId,
      amount,
      provider: provider?.name,
      patient: patientInfo.name,
      phone: patientInfo.phoneNumber,
      date: now.toISOString(),
      language: currentLanguage
    };
    
    const dataStr = JSON.stringify(receiptData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `sahacare_payment_${transactionId}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const { date, time } = formatDateTime(now);

  return (
    <div className="payment-confirmation">
      {/* Success Header */}
      <div className="success-header text-center mb-6">
        <div className="success-icon mb-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <span className="text-4xl">✅</span>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-green-600 mb-2">
          {t.paymentSuccessful}
        </h2>
        
        <p className="text-gray-600">
          {t.islamicBlessing}
        </p>
      </div>

      {/* Transaction Details */}
      <div className="transaction-details bg-gray-50 rounded-lg p-4 mb-6">
        <div className="space-y-4">
          {/* Provider Badge */}
          {provider && (
            <div 
              className="provider-badge flex items-center justify-center p-3 rounded-lg"
              style={{ backgroundColor: provider.colors.background }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm mr-3"
                style={{ backgroundColor: provider.colors.primary }}
              >
                {provider.id === 'airtel-money' ? '📱' : '💳'}
              </div>
              <span 
                className="font-semibold text-lg"
                style={{ color: provider.colors.primary }}
              >
                {provider.name}
              </span>
            </div>
          )}

          {/* Transaction ID */}
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">{t.transactionId}:</span>
            <span className="font-mono text-sm bg-white px-2 py-1 rounded border">
              {transactionId}
            </span>
          </div>

          {/* Amount */}
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">{t.amount}:</span>
            <span className="text-2xl font-bold text-green-600">
              {formatCFA(amount)}
            </span>
          </div>

          {/* Patient Info */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600 font-medium">{t.patient}:</span>
              <span className="font-semibold">{patientInfo.name}</span>
            </div>
            
            {patientInfo.isProxy && (
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 text-sm">
                  {currentLanguage === 'hausa' ? 'Wakilin iyali' : 'Représentant'}:
                </span>
                <span className="text-blue-600 text-sm">{patientInfo.proxyRelation}</span>
              </div>
            )}
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">{t.phoneNumber}:</span>
              <span className="font-mono text-sm">{patientInfo.phoneNumber}</span>
            </div>
          </div>

          {/* Date and Time */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600 font-medium">{t.date}:</span>
              <span>{date}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">{t.time}:</span>
              <span>{time}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SMS Confirmation Notice */}
      <div className="sms-notice bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center text-blue-800">
          <span className="text-2xl mr-3">📱</span>
          <div>
            <p className="font-medium">{t.smsConfirmation}</p>
            <p className="text-sm text-blue-600 mt-1">
              {currentLanguage === 'hausa'
                ? 'Duba saƙon da ya zo a wayarku'
                : 'Vérifiez le message sur votre téléphone'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons space-y-3 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handlePrint}
            className="min-h-[44px] bg-gray-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center"
          >
            <span className="mr-2">🖨️</span>
            {t.printReceipt}
          </button>
          
          <button
            onClick={handleSave}
            className="min-h-[44px] bg-blue-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <span className="mr-2">💾</span>
            {t.saveReceipt}
          </button>
        </div>
      </div>

      {/* Thank You Message */}
      <div className="thank-you text-center mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 mb-2">
            {t.thankYou} 🇳🇪
          </h3>
          <p className="text-green-700 text-sm">
            {t.keepReceipt}
          </p>
        </div>
      </div>

      {/* Close Button */}
      <div className="close-action">
        <button
          onClick={onClose}
          className="w-full min-h-[44px] bg-green-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-green-700 transition-colors"
        >
          {t.close}
        </button>
      </div>

      {/* Print-only content */}
      <div className="print-only" style={{ display: 'none' }}>
        <style>
          {`
            @media print {
              .print-only { display: block !important; }
              .no-print { display: none !important; }
              body { font-family: 'Courier New', monospace; }
              .receipt-header { text-align: center; margin-bottom: 20px; }
              .receipt-content { font-size: 12pt; line-height: 1.4; }
            }
          `}
        </style>
        
        <div className="receipt-header">
          <h1>🏥 SAHACARE - NIGER</h1>
          <h2>{currentLanguage === 'hausa' ? 'Rasitin Biyan Kuɗi' : 'Reçu de Paiement'}</h2>
        </div>
        
        <div className="receipt-content">
          <p><strong>{t.transactionId}:</strong> {transactionId}</p>
          <p><strong>{t.amount}:</strong> {formatCFA(amount)}</p>
          <p><strong>{t.patient}:</strong> {patientInfo.name}</p>
          <p><strong>{t.phoneNumber}:</strong> {patientInfo.phoneNumber}</p>
          <p><strong>{t.date}:</strong> {date} {time}</p>
          {provider && <p><strong>Provider:</strong> {provider.name}</p>}
          
          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <p>{t.islamicBlessing}</p>
            <p>🇳🇪 SahaCare - {currentLanguage === 'hausa' ? 'Lafiya ga duka' : 'Santé pour tous'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentConfirmation;