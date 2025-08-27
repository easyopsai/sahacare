import React, { useState, useEffect } from 'react';
import type { PaymentProvider } from '@sahacare/shared-types';
import PaymentConfirmation from './PaymentConfirmation';
import ProviderSelection from './ProviderSelection';
import { usePaymentFlow } from '../hooks/usePaymentFlow';

interface PatientInfo {
  name: string;
  phoneNumber: string;
  isProxy?: boolean;
  proxyRelation?: string;
}

interface MobileMoneyPaymentProps {
  amount: number; // CFA francs
  description: string; // Medical service description
  patientInfo: PatientInfo;
  onPaymentSuccess: (transactionId: string) => void;
  onPaymentFailure: (error: PaymentError) => void;
  currentLanguage: 'hausa' | 'french';
  allowOfflineQueue?: boolean;
}

interface PaymentProviderInfo {
  id: 'airtel-money' | 'moov-money';
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
  };
  phonePattern: RegExp;
  minimumAmount: number; // CFA francs
  maximumAmount: number;
  transactionFee: number;
}

interface PaymentError {
  code: string;
  message: string;
  retryable: boolean;
}

type PaymentState = 
  | 'provider-selection'
  | 'amount-confirmation'
  | 'phone-verification'
  | 'pin-entry'
  | 'processing'
  | 'success'
  | 'failure'
  | 'offline-queued';

const paymentProviders: PaymentProviderInfo[] = [
  {
    id: 'airtel-money',
    name: 'Airtel Money',
    colors: {
      primary: '#DC2626', // Airtel red
      secondary: '#F97316', // Airtel orange
      background: '#FEF2F2'
    },
    phonePattern: /^\+227\s?9[0-9]{7}$/, // Niger Airtel numbers
    minimumAmount: 500, // CFA
    maximumAmount: 250000, // CFA
    transactionFee: 100 // CFA
  },
  {
    id: 'moov-money',
    name: 'Moov Money',
    colors: {
      primary: '#2563EB', // Moov blue
      secondary: '#FFFFFF',
      background: '#EFF6FF'
    },
    phonePattern: /^\+227\s?8[0-9]{7}$/, // Niger Moov numbers
    minimumAmount: 500,
    maximumAmount: 200000,
    transactionFee: 75
  }
];

const paymentMessages = {
  hausa: {
    selectProvider: 'Zaɓi hanyar biyan kuɗi',
    confirmAmount: 'Tabbatar da adadin kuɗi',
    enterPin: 'Shigar da PIN ɗin ku',
    processing: 'Ana aiwatar da biyan kuɗi...',
    success: 'An biya kuɗin lafiya',
    failure: 'Biyan kuɗi ya gaza',
    retry: 'Sake gwadawa',
    cancel: 'Soke',
    islamicCompliant: 'Biyan kuɗin ya dace da dokoki na Musulunci',
    totalAmount: 'Jimlar kuɗin',
    serviceFee: 'Kuɗin sabis',
    patientName: 'Sunan majiyyaci',
    phoneVerification: 'Tabbatar da lambar waya',
    sendSMS: 'Aika SMS',
    offlineQueued: 'An ajiye biyan kuɗi don yin shi daga baya',
    proxyPayment: 'Biyan kuɗi ta wakilin iyali'
  },
  french: {
    selectProvider: 'Choisissez le moyen de paiement',
    confirmAmount: 'Confirmez le montant',
    enterPin: 'Entrez votre PIN',
    processing: 'Traitement du paiement...',
    success: 'Paiement médical réussi',
    failure: 'Échec du paiement',
    retry: 'Réessayer',
    cancel: 'Annuler',
    islamicCompliant: 'Paiement conforme aux principes islamiques',
    totalAmount: 'Montant total',
    serviceFee: 'Frais de service',
    patientName: 'Nom du patient',
    phoneVerification: 'Vérification du numéro',
    sendSMS: 'Envoyer SMS',
    offlineQueued: 'Paiement mis en attente pour traitement ultérieur',
    proxyPayment: 'Paiement par représentant familial'
  }
};

const MobileMoneyPayment: React.FC<MobileMoneyPaymentProps> = ({
  amount,
  description,
  patientInfo,
  onPaymentSuccess,
  onPaymentFailure,
  currentLanguage,
  allowOfflineQueue = true
}) => {
  const [selectedProvider, setSelectedProvider] = useState<PaymentProviderInfo | null>(null);
  const [paymentState, setPaymentState] = useState<PaymentState>('provider-selection');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<PaymentError | null>(null);
  const [transactionId, setTransactionId] = useState<string>('');
  const [networkOffline, setNetworkOffline] = useState(false);

  const { initiatePayment, verifyPayment, queueOfflinePayment } = usePaymentFlow(patientInfo);
  const t = paymentMessages[currentLanguage];

  // Auto-detect provider from patient phone number
  useEffect(() => {
    const phoneNumber = patientInfo.phoneNumber;
    const provider = paymentProviders.find(p => p.phonePattern.test(phoneNumber));
    
    if (provider) {
      setSelectedProvider(provider);
      setPaymentState('amount-confirmation');
    }
  }, [patientInfo.phoneNumber]);

  // Network status monitoring
  useEffect(() => {
    const handleOffline = () => setNetworkOffline(true);
    const handleOnline = () => setNetworkOffline(false);
    
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  const calculateTotalAmount = (): number => {
    if (!selectedProvider) return amount;
    return amount + selectedProvider.transactionFee;
  };

  const formatCFA = (cfaAmount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(cfaAmount);
  };

  const detectProviderFromPhone = (phoneNumber: string): PaymentProviderInfo | null => {
    return paymentProviders.find(provider => 
      provider.phonePattern.test(phoneNumber)
    ) || null;
  };

  const handleProviderSelect = (provider: PaymentProviderInfo) => {
    setSelectedProvider(provider);
    setPaymentState('amount-confirmation');
    setError(null);
  };

  const handleAmountConfirm = () => {
    if (!selectedProvider) return;
    
    // Validate amount limits
    const total = calculateTotalAmount();
    if (total < selectedProvider.minimumAmount) {
      setError({
        code: 'AMOUNT_TOO_LOW',
        message: currentLanguage === 'hausa' 
          ? `Kuɗin ya yi ƙanƙanta. Mafi ƙaranci ${formatCFA(selectedProvider.minimumAmount)}`
          : `Montant trop faible. Minimum ${formatCFA(selectedProvider.minimumAmount)}`,
        retryable: false
      });
      return;
    }
    
    if (total > selectedProvider.maximumAmount) {
      setError({
        code: 'AMOUNT_TOO_HIGH',
        message: currentLanguage === 'hausa'
          ? `Kuɗin ya wuce iyaka. Mafi girma ${formatCFA(selectedProvider.maximumAmount)}`
          : `Montant trop élevé. Maximum ${formatCFA(selectedProvider.maximumAmount)}`,
        retryable: false
      });
      return;
    }
    
    setPaymentState('phone-verification');
  };

  const handlePhoneVerification = () => {
    setPaymentState('pin-entry');
  };

  const handlePinSubmit = async () => {
    if (!selectedProvider || pin.length < 4) {
      setError({
        code: 'INVALID_PIN',
        message: currentLanguage === 'hausa' 
          ? 'PIN ɗin ba daidai ba ne'
          : 'PIN invalide',
        retryable: true
      });
      return;
    }

    setPaymentState('processing');
    setError(null);

    try {
      // Check if offline and queue payment if needed
      if (networkOffline && allowOfflineQueue) {
        const queuedId = await queueOfflinePayment({
          provider: selectedProvider.id,
          amount: calculateTotalAmount(),
          patientInfo,
          description,
          pin
        });
        
        setTransactionId(queuedId);
        setPaymentState('offline-queued');
        return;
      }

      // Initiate payment
      const result = await initiatePayment({
        provider: selectedProvider.id,
        amount: calculateTotalAmount(),
        phoneNumber: patientInfo.phoneNumber,
        pin,
        reference: `SAHACARE_${Date.now()}`,
        description: `${description} - ${patientInfo.name}`
      });

      if (result.success) {
        setTransactionId(result.transactionId);
        setPaymentState('success');
        onPaymentSuccess(result.transactionId);
      } else {
        throw new Error(result.error?.message || 'Payment failed');
      }

    } catch (error: any) {
      setError({
        code: error.code || 'PAYMENT_FAILED',
        message: error.message || (currentLanguage === 'hausa' 
          ? 'Biyan kuɗi ya gaza'
          : 'Échec du paiement'),
        retryable: error.retryable !== false
      });
      setPaymentState('failure');
      onPaymentFailure(error);
    }
  };

  const handleRetry = () => {
    setError(null);
    setPin('');
    setPaymentState('pin-entry');
  };

  const handleCancel = () => {
    setSelectedProvider(null);
    setPaymentState('provider-selection');
    setError(null);
    setPin('');
  };

  const renderProviderButton = (provider: PaymentProviderInfo) => (
    <button
      key={provider.id}
      onClick={() => handleProviderSelect(provider)}
      className={`provider-button flex items-center justify-between w-full p-4 rounded-lg border-2 transition-all hover:shadow-lg hover:-translate-y-1`}
      style={{
        borderColor: provider.colors.primary,
        backgroundColor: provider.colors.background
      }}
    >
      <div className="flex items-center space-x-4">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
          style={{ backgroundColor: provider.colors.primary }}
        >
          {provider.id === 'airtel-money' ? '📱' : '💳'}
        </div>
        <div className="text-left">
          <h3 className="text-lg font-semibold" style={{ color: provider.colors.primary }}>
            {provider.name}
          </h3>
          <p className="text-sm text-gray-600">
            {formatCFA(provider.minimumAmount)} - {formatCFA(provider.maximumAmount)}
          </p>
          <p className="text-xs text-gray-500">
            {currentLanguage === 'hausa' ? 'Kuɗin sabis' : 'Frais'}: {formatCFA(provider.transactionFee)}
          </p>
        </div>
      </div>
      <div className="text-2xl" style={{ color: provider.colors.primary }}>
        →
      </div>
    </button>
  );

  return (
    <div className="mobile-money-payment bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="payment-header mb-6">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
          {currentLanguage === 'hausa' ? 'Biyan Kuɗin Lafiya' : 'Paiement Médical'}
        </h2>
        
        {selectedProvider && (
          <div 
            className="provider-header p-3 rounded-lg mb-4"
            style={{ backgroundColor: selectedProvider.colors.background }}
          >
            <div className="flex items-center justify-center space-x-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm"
                style={{ backgroundColor: selectedProvider.colors.primary }}
              >
                {selectedProvider.id === 'airtel-money' ? '📱' : '💳'}
              </div>
              <span className="font-semibold" style={{ color: selectedProvider.colors.primary }}>
                {selectedProvider.name}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Payment States */}
      {paymentState === 'provider-selection' && (
        <ProviderSelection
          providers={paymentProviders}
          onProviderSelect={handleProviderSelect}
          detectedProvider={detectProviderFromPhone(patientInfo.phoneNumber)}
          currentLanguage={currentLanguage}
        />
      )}

      {paymentState === 'amount-confirmation' && selectedProvider && (
        <div className="amount-confirmation">
          <div className="payment-details bg-gray-50 rounded-lg p-4 mb-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">{t.patientName}:</span>
                <span className="font-medium">{patientInfo.name}</span>
              </div>
              
              {patientInfo.isProxy && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t.proxyPayment}:</span>
                  <span className="text-blue-600">{patientInfo.proxyRelation}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span className="text-gray-600">{description}:</span>
                <span className="font-medium">{formatCFA(amount)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">{t.serviceFee}:</span>
                <span className="font-medium">{formatCFA(selectedProvider.transactionFee)}</span>
              </div>
              
              <div className="border-t pt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t.totalAmount}:</span>
                  <span style={{ color: selectedProvider.colors.primary }}>
                    {formatCFA(calculateTotalAmount())}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Islamic Compliance Note */}
          <div className="islamic-compliance bg-green-50 border border-green-200 rounded-lg p-3 mb-6">
            <div className="flex items-center text-green-800 text-sm">
              <span className="mr-2">✅</span>
              <span>{t.islamicCompliant}</span>
            </div>
          </div>

          <div className="action-buttons space-y-3">
            <button
              onClick={handleAmountConfirm}
              className="w-full min-h-[44px] text-white font-medium py-3 rounded-lg transition-colors hover:opacity-90"
              style={{ backgroundColor: selectedProvider.colors.primary }}
            >
              {t.confirmAmount}
            </button>
            <button
              onClick={handleCancel}
              className="w-full min-h-[44px] bg-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {paymentState === 'phone-verification' && selectedProvider && (
        <div className="phone-verification text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">📱</div>
            <h3 className="text-lg font-semibold mb-2">{t.phoneVerification}</h3>
            <p className="text-gray-600 mb-4">
              {patientInfo.phoneNumber}
            </p>
            <p className="text-sm text-gray-500">
              {currentLanguage === 'hausa'
                ? 'Za mu aika muku SMS don tabbatar da biyan kuɗi'
                : 'Nous vous enverrons un SMS pour confirmer le paiement'
              }
            </p>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={handlePhoneVerification}
              className="w-full min-h-[44px] text-white font-medium py-3 rounded-lg transition-colors hover:opacity-90"
              style={{ backgroundColor: selectedProvider.colors.primary }}
            >
              {t.sendSMS}
            </button>
            <button
              onClick={handleCancel}
              className="w-full min-h-[44px] bg-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {paymentState === 'pin-entry' && selectedProvider && (
        <div className="pin-entry text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">🔐</div>
            <h3 className="text-lg font-semibold mb-2">{t.enterPin}</h3>
            <p className="text-sm text-gray-600">
              {selectedProvider.name} PIN
            </p>
          </div>
          
          <div className="pin-input mb-6">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={6}
              className="w-full text-center text-2xl font-mono py-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••"
              autoFocus
              style={{
                borderColor: selectedProvider.colors.primary
              }}
            />
          </div>
          
          <div className="space-y-3">
            <button
              onClick={handlePinSubmit}
              disabled={pin.length < 4}
              className="w-full min-h-[44px] text-white font-medium py-3 rounded-lg transition-colors hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: selectedProvider.colors.primary }}
            >
              {currentLanguage === 'hausa' ? 'Biya' : 'Payer'}
            </button>
            <button
              onClick={handleCancel}
              className="w-full min-h-[44px] bg-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {paymentState === 'processing' && (
        <div className="processing text-center py-8">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 mx-auto mb-4" 
               style={{ borderColor: selectedProvider?.colors.primary }}>
          </div>
          <h3 className="text-lg font-semibold mb-2">{t.processing}</h3>
          <p className="text-gray-600">
            {currentLanguage === 'hausa'
              ? 'Don Allah dakatar da jira...'
              : 'Veuillez patienter...'
            }
          </p>
        </div>
      )}

      {paymentState === 'success' && (
        <PaymentConfirmation
          transactionId={transactionId}
          amount={calculateTotalAmount()}
          provider={selectedProvider}
          patientInfo={patientInfo}
          currentLanguage={currentLanguage}
          onClose={() => setPaymentState('provider-selection')}
        />
      )}

      {paymentState === 'failure' && error && (
        <div className="payment-failure text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-lg font-semibold text-red-600 mb-2">{t.failure}</h3>
          <p className="text-gray-600 mb-6">{error.message}</p>
          
          <div className="space-y-3">
            {error.retryable && (
              <button
                onClick={handleRetry}
                className="w-full min-h-[44px] bg-red-600 text-white font-medium py-3 rounded-lg hover:bg-red-700 transition-colors"
              >
                {t.retry}
              </button>
            )}
            <button
              onClick={handleCancel}
              className="w-full min-h-[44px] bg-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {paymentState === 'offline-queued' && (
        <div className="offline-queued text-center">
          <div className="text-6xl mb-4">📡</div>
          <h3 className="text-lg font-semibold text-blue-600 mb-2">
            {currentLanguage === 'hausa' ? 'An ajiye don baya' : 'Mis en attente'}
          </h3>
          <p className="text-gray-600 mb-4">{t.offlineQueued}</p>
          <p className="text-sm text-gray-500 mb-6">
            {currentLanguage === 'hausa'
              ? 'Za mu aiwatar da biyan kuɗi lokacin da yanar gizo ya dawo'
              : 'Le paiement sera traité dès que la connexion sera rétablie'
            }
          </p>
          
          <button
            onClick={handleCancel}
            className="w-full min-h-[44px] bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            {currentLanguage === 'hausa' ? 'Na gane' : 'Compris'}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && paymentState !== 'failure' && (
        <div className="error-banner bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
          <div className="flex items-center text-red-800 text-sm">
            <span className="mr-2">⚠️</span>
            <span>{error.message}</span>
          </div>
        </div>
      )}

      {/* Network Status */}
      {networkOffline && (
        <div className="network-status bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
          <div className="flex items-center text-yellow-800 text-sm">
            <span className="mr-2">📡</span>
            <span>
              {currentLanguage === 'hausa'
                ? 'Babu haɗin yanar gizo - za a ajiye biyan kuɗi'
                : 'Pas de connexion - paiement sera mis en attente'
              }
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileMoneyPayment;