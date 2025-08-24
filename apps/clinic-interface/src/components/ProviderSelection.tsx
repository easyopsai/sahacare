import React from 'react';

interface PaymentProvider {
  id: 'airtel-money' | 'moov-money';
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
  };
  description: {
    hausa: string;
    french: string;
  };
  commission: number;
  features: string[];
}

interface ProviderSelectionProps {
  detectedCarrier: 'airtel' | 'moov' | null;
  currentLanguage: 'hausa' | 'french';
  onProviderSelect: (provider: PaymentProvider) => void;
}

const providers: PaymentProvider[] = [
  {
    id: 'airtel-money',
    name: 'Airtel Money',
    colors: {
      primary: '#E31E24',
      secondary: '#FFFFFF',
      background: '#FFF5F5'
    },
    description: {
      hausa: 'Airtel Money - Sauƙin biyan kuɗi ta wayar hannu',
      french: 'Airtel Money - Paiement mobile simple et sécurisé'
    },
    commission: 1.5,
    features: ['instant_transfer', 'balance_check', 'transaction_history']
  },
  {
    id: 'moov-money',
    name: 'Moov Money',
    colors: {
      primary: '#0066CC',
      secondary: '#FFFFFF',
      background: '#F0F8FF'
    },
    description: {
      hausa: 'Moov Money - Amintaccen hanyar biyan kuɗi',
      french: 'Moov Money - Solution de paiement mobile fiable'
    },
    commission: 1.8,
    features: ['instant_transfer', 'merchant_payment', 'bill_payment']
  }
];

const ProviderSelection: React.FC<ProviderSelectionProps> = ({
  detectedCarrier,
  currentLanguage,
  onProviderSelect
}) => {
  const t = {
    hausa: {
      title: 'Zaɓi Hanyar Biyan Kuɗi',
      subtitle: 'Zaɓi mai ba da sabis na biyan kuɗi da kuke so',
      recommended: 'An ba da shawara',
      commission: 'Kuɗin sabis',
      features: 'Abubuwan da ake samu',
      continueTelecom: 'Ci gaba da',
      switchProvider: 'Canza mai ba da sabis',
      detected: 'An gane',
      yourCarrier: 'Mai ba da sabis naku'
    },
    french: {
      title: 'Choisir le Mode de Paiement',
      subtitle: 'Sélectionnez votre fournisseur de paiement mobile',
      recommended: 'Recommandé',
      commission: 'Frais de service',
      features: 'Fonctionnalités',
      continueTelecom: 'Continuer avec',
      switchProvider: 'Changer de fournisseur',
      detected: 'Détecté',
      yourCarrier: 'Votre opérateur'
    }
  };

  const messages = t[currentLanguage];

  const formatCommission = (rate: number): string => {
    return `${rate}%`;
  };

  const getFeatureText = (feature: string): string => {
    const featureTexts = {
      hausa: {
        instant_transfer: 'Tura kuɗi nan take',
        balance_check: 'Duba adadin kuɗi',
        transaction_history: 'Tarihin ma\'amala',
        merchant_payment: 'Biyan \'yan kasuwa',
        bill_payment: 'Biyan lissafi'
      },
      french: {
        instant_transfer: 'Transfert instantané',
        balance_check: 'Vérification du solde',
        transaction_history: 'Historique des transactions',
        merchant_payment: 'Paiement marchand',
        bill_payment: 'Paiement de factures'
      }
    };

    return featureTexts[currentLanguage][feature as keyof typeof featureTexts.hausa] || feature;
  };

  const getRecommendedProvider = (): PaymentProvider | null => {
    if (detectedCarrier === 'airtel') {
      return providers.find(p => p.id === 'airtel-money') || null;
    }
    if (detectedCarrier === 'moov') {
      return providers.find(p => p.id === 'moov-money') || null;
    }
    return null;
  };

  const recommendedProvider = getRecommendedProvider();

  return (
    <div className="provider-selection bg-white rounded-lg p-6 max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {messages.title}
        </h2>
        <p className="text-gray-600 text-sm">
          {messages.subtitle}
        </p>
      </div>

      {/* Carrier Detection Notice */}
      {detectedCarrier && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center text-blue-800">
            <span className="text-2xl mr-3">📱</span>
            <div className="flex-1">
              <p className="font-medium text-sm">
                {messages.detected}: {detectedCarrier.charAt(0).toUpperCase() + detectedCarrier.slice(1)}
              </p>
              <p className="text-blue-600 text-xs mt-1">
                {messages.yourCarrier}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Provider Options */}
      <div className="space-y-4">
        {providers.map((provider) => {
          const isRecommended = recommendedProvider?.id === provider.id;
          
          return (
            <div
              key={provider.id}
              className={`provider-card relative border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg ${
                isRecommended 
                  ? 'border-green-400 bg-green-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => onProviderSelect(provider)}
              style={{
                '--provider-color': provider.colors.primary
              } as React.CSSProperties}
            >
              {/* Recommended Badge */}
              {isRecommended && (
                <div className="absolute -top-2 left-4">
                  <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                    ⭐ {messages.recommended}
                  </span>
                </div>
              )}

              {/* Provider Header */}
              <div className="flex items-center mb-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl mr-4 flex-shrink-0"
                  style={{ backgroundColor: provider.colors.primary }}
                >
                  {provider.id === 'airtel-money' ? '📱' : '💳'}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 
                    className="font-bold text-lg"
                    style={{ color: provider.colors.primary }}
                  >
                    {provider.name}
                  </h3>
                  <p className="text-gray-600 text-sm truncate">
                    {provider.description[currentLanguage]}
                  </p>
                </div>
              </div>

              {/* Commission */}
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-600 text-sm font-medium">
                  {messages.commission}:
                </span>
                <span className="text-green-600 font-bold">
                  {formatCommission(provider.commission)}
                </span>
              </div>

              {/* Features */}
              <div className="mb-4">
                <p className="text-gray-600 text-sm font-medium mb-2">
                  {messages.features}:
                </p>
                <div className="flex flex-wrap gap-1">
                  {provider.features.slice(0, 2).map((feature) => (
                    <span
                      key={feature}
                      className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                    >
                      {getFeatureText(feature)}
                    </span>
                  ))}
                  {provider.features.length > 2 && (
                    <span className="text-gray-500 text-xs px-2 py-1">
                      +{provider.features.length - 2}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <button
                className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                  isRecommended
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'text-white hover:opacity-90'
                }`}
                style={{
                  backgroundColor: isRecommended ? undefined : provider.colors.primary
                }}
              >
                {isRecommended 
                  ? `${messages.continueTelecom} ${provider.name}`
                  : `${messages.switchProvider} ${provider.name}`
                }
              </button>
            </div>
          );
        })}
      </div>

      {/* Help Text */}
      <div className="mt-6 text-center">
        <p className="text-gray-500 text-xs">
          {currentLanguage === 'hausa'
            ? 'Za a tura maku saƙo don tabbatar da biyan kuɗi'
            : 'Un SMS de confirmation vous sera envoyé'
          }
        </p>
      </div>
    </div>
  );
};

export default ProviderSelection;