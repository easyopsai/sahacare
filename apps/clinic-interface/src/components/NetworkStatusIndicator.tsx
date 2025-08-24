import React, { useState, useEffect } from 'react';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

interface NetworkStatusIndicatorProps {
  position: 'header' | 'footer' | 'floating';
  showDataUsage?: boolean;
  currentLanguage: 'hausa' | 'french';
  onOfflineModeToggle?: (enabled: boolean) => void;
  offlineModeEnabled?: boolean;
  criticalOperation?: boolean;
}

interface NetworkStatus {
  status: 'online' | 'slow' | 'offline';
  latency: number;
  bandwidth: 'fast' | '3g' | '2g' | 'gprs';
  dataUsed: number;
  lastSuccessfulRequest: Date;
  retryCount: number;
}

const networkMessages = {
  hausa: {
    online: 'Haɗin yanar gizo yana aiki',
    slow: 'Haɗin yanar gizo yana jinkiri',
    offline: 'Babu haɗin yanar gizo',
    retryAfterPrayer: 'Gwada bayan addu\'a',
    dataWarning: 'Kuna amfani da yawan bayanai',
    offlineMode: 'Yanayin kashe yanar gizo',
    refresh: 'Sabunta'
  },
  french: {
    online: 'Connexion Internet active',
    slow: 'Connexion Internet lente',
    offline: 'Pas de connexion Internet',
    retryAfterPrayer: 'Réessayer après la prière',
    dataWarning: 'Utilisation élevée des données',
    offlineMode: 'Mode hors ligne',
    refresh: 'Actualiser'
  }
};

const NetworkStatusIndicator: React.FC<NetworkStatusIndicatorProps> = ({
  position,
  showDataUsage = false,
  currentLanguage,
  onOfflineModeToggle,
  offlineModeEnabled = false,
  criticalOperation = false
}) => {
  const networkStatus = useNetworkStatus();
  const [showPrayerSuggestion, setShowPrayerSuggestion] = useState(false);
  const messages = networkMessages[currentLanguage];

  // Show prayer time suggestion during slow connections
  useEffect(() => {
    if (networkStatus.status === 'slow' && networkStatus.retryCount > 2) {
      const now = new Date();
      const currentHour = now.getHours();
      // Show prayer suggestion during typical prayer times in Niger
      if (currentHour === 12 || currentHour === 15 || currentHour === 18) {
        setShowPrayerSuggestion(true);
        const timer = setTimeout(() => setShowPrayerSuggestion(false), 10000);
        return () => clearTimeout(timer);
      }
    }
  }, [networkStatus.status, networkStatus.retryCount]);

  const getStatusColor = (): string => {
    switch (networkStatus.status) {
      case 'online':
        return 'text-green-600 bg-green-50';
      case 'slow':
        return 'text-orange-600 bg-orange-50'; // Moov Money orange
      case 'offline':
        return 'text-red-600 bg-red-50'; // Airtel Money red
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (): string => {
    switch (networkStatus.status) {
      case 'online':
        return '📶';
      case 'slow':
        return '📶';
      case 'offline':
        return '📵';
      default:
        return '📶';
    }
  };

  const formatDataUsage = (kb: number): string => {
    if (kb < 1024) {
      return `${kb.toFixed(0)} KB`;
    }
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  const positionClasses = {
    header: 'fixed top-4 right-4 z-50',
    footer: 'fixed bottom-4 right-4 z-50',
    floating: 'absolute top-2 right-2'
  };

  return (
    <div className={`${positionClasses[position]} max-w-sm`}>
      {/* Main Status Indicator */}
      <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg border ${getStatusColor()}`}>
        <span className="text-lg" role="img" aria-label="network-status">
          {getStatusIcon()}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">
            {networkStatus.status === 'online' && messages.online}
            {networkStatus.status === 'slow' && messages.slow}
            {networkStatus.status === 'offline' && messages.offline}
          </p>
          {showDataUsage && (
            <p className="text-xs opacity-75">
              {formatDataUsage(networkStatus.dataUsed)}
              {networkStatus.dataUsed > 500 && (
                <span className="ml-1 text-orange-600">⚠️ {messages.dataWarning}</span>
              )}
            </p>
          )}
        </div>
        
        {/* Refresh Button */}
        <button
          onClick={handleRefresh}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-xs bg-white rounded border hover:bg-gray-50 transition-colors"
          aria-label={messages.refresh}
        >
          🔄
        </button>
      </div>

      {/* Prayer Time Suggestion */}
      {showPrayerSuggestion && (
        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg text-sm">
          <div className="flex items-center space-x-2">
            <span>🕌</span>
            <span className="text-blue-800">{messages.retryAfterPrayer}</span>
          </div>
        </div>
      )}

      {/* Offline Mode Toggle */}
      {networkStatus.status === 'offline' && onOfflineModeToggle && (
        <div className="mt-2 p-2 bg-gray-50 border rounded-lg">
          <button
            onClick={() => onOfflineModeToggle(!offlineModeEnabled)}
            className="w-full min-h-[44px] text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            {offlineModeEnabled ? '🌐' : '📵'} {messages.offlineMode}
          </button>
        </div>
      )}

      {/* Critical Operation Warning */}
      {criticalOperation && networkStatus.status !== 'online' && (
        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          <div className="flex items-center space-x-2 text-yellow-800">
            <span>⚠️</span>
            <span>
              {currentLanguage === 'hausa' 
                ? 'Aikace-aikacen mahimmanci yana buƙatar ingantaccen haɗin yanar gizo'
                : 'Opération critique nécessite une connexion stable'
              }
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkStatusIndicator;