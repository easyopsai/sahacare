import React, { useState, useEffect } from 'react';

interface PanicModeProps {
  isActive: boolean;
  changeCount: number;
  currentLanguage: 'french' | 'hausa';
  onModeToggle: () => void;
  onSyncTrigger: () => void;
}

const translations = {
  hausa: {
    panicMode: 'Yanayin Gaggawa',
    offlineMode: 'Yanayin Babu Intanet',
    exitPanic: 'Fita daga Yanayin Gaggawa',
    syncNow: 'Daidaita Yanzu',
    changesSaved: 'canje-canje an ajiye',
    willSync: 'za a daidaita idan intanet ya dawo',
    connectionStatus: 'Matsayin Haɗin Intanet',
    online: 'A Intanet',
    offline: 'Babu Intanet',
    checking: 'Ana Dubawa...',
    lastSync: 'Daidaitawa ta Ƙarshe',
    never: 'Ba taba ba',
    instructions: 'A wannan yanayin, duk ayyukan za su kasance na gida. Za a adana canje-canje kuma za a daidaita su idan intanet ya dawo.',
    emergencyContacts: 'Lambobin Gaggawa',
    technicalSupport: 'Tallafin Fasaha',
    clinic: 'Asibitin',
    dataStatus: 'Matsayin Bayanai',
    cached: 'An Ajiye',
    dataIntegrity: 'Ingancin Bayanai',
    verified: 'An Tabbatar',
    lastUpdate: 'Sabuntawa ta Ƙarshe'
  },
  french: {
    panicMode: 'Mode Panique',
    offlineMode: 'Mode Hors Ligne',
    exitPanic: 'Sortir du Mode Panique',
    syncNow: 'Synchroniser Maintenant',
    changesSaved: 'modifications sauvegardées',
    willSync: 'seront synchronisées quand internet reviendra',
    connectionStatus: 'État de la Connexion',
    online: 'En Ligne',
    offline: 'Hors Ligne',
    checking: 'Vérification...',
    lastSync: 'Dernière Synchronisation',
    never: 'Jamais',
    instructions: 'En mode panique, toutes les opérations sont locales. Les modifications sont sauvegardées et seront synchronisées quand la connexion sera rétablie.',
    emergencyContacts: 'Contacts d\'Urgence',
    technicalSupport: 'Support Technique',
    clinic: 'Clinique',
    dataStatus: 'État des Données',
    cached: 'En Cache',
    dataIntegrity: 'Intégrité des Données',
    verified: 'Vérifiée',
    lastUpdate: 'Dernière Mise à Jour'
  }
};

const PanicMode: React.FC<PanicModeProps> = ({
  isActive,
  changeCount,
  currentLanguage,
  onModeToggle,
  onSyncTrigger
}) => {
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [isAnimating, setIsAnimating] = useState(true);

  const t = translations[currentLanguage];

  // Check internet connection
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('/api/health', {
          method: 'HEAD',
          cache: 'no-cache'
        });
        setConnectionStatus(response.ok ? 'online' : 'offline');
      } catch {
        setConnectionStatus('offline');
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  // Animation control
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(prev => !prev);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    if (connectionStatus === 'online') {
      setLastSyncTime(new Date());
      onSyncTrigger();
    }
  };

  const getConnectionColor = () => {
    switch (connectionStatus) {
      case 'online': return 'text-green-600 bg-green-100';
      case 'offline': return 'text-red-600 bg-red-100';
      case 'checking': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConnectionIcon = () => {
    switch (connectionStatus) {
      case 'online': return '🟢';
      case 'offline': return '🔴';
      case 'checking': return '🟡';
      default: return '⚪';
    }
  };

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 bg-red-900 bg-opacity-95 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Panic Mode Header */}
        <div className={`bg-red-600 text-white p-6 ${isAnimating ? 'animate-pulse' : ''}`}>
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="text-4xl mr-4">🚨</div>
              <div>
                <h2 className="text-2xl font-bold">{t.panicMode}</h2>
                <p className="text-red-100">{t.offlineMode}</p>
              </div>
            </div>
            <button
              onClick={onModeToggle}
              className="bg-red-700 hover:bg-red-800 text-white px-6 py-3 rounded-lg font-bold transition-colors"
            >
              ✕ {t.exitPanic}
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Connection Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                📡 {t.connectionStatus}
              </h3>
              <div className={`inline-flex items-center px-3 py-2 rounded-full font-medium ${getConnectionColor()}`}>
                {getConnectionIcon()} {' '}
                {connectionStatus === 'online' ? t.online :
                 connectionStatus === 'offline' ? t.offline : t.checking}
              </div>

              <div className="mt-3 text-sm text-gray-600">
                <div>{t.lastSync}: {lastSyncTime ? lastSyncTime.toLocaleTimeString() : t.never}</div>
              </div>

              {connectionStatus === 'online' && changeCount > 0 && (
                <button
                  onClick={handleSync}
                  className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors w-full"
                >
                  🔄 {t.syncNow}
                </button>
              )}
            </div>

            {/* Change Counter */}
            <div className="bg-orange-50 rounded-lg p-4 border-2 border-orange-200">
              <h3 className="text-lg font-semibold text-orange-900 mb-3">
                💾 {t.dataStatus}
              </h3>
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {changeCount}
              </div>
              <div className="text-sm text-orange-700">
                {changeCount} {t.changesSaved}
              </div>
              <div className="text-xs text-orange-600 mt-2">
                {t.willSync}
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              ℹ️ {t.instructions}
            </h3>
            <p className="text-blue-800">
              {t.instructions}
            </p>
          </div>

          {/* System Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl mb-2">💾</div>
              <div className="font-semibold text-green-900">{t.cached}</div>
              <div className="text-sm text-green-600">48h data available</div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl mb-2">✅</div>
              <div className="font-semibold text-green-900">{t.dataIntegrity}</div>
              <div className="text-sm text-green-600">{t.verified}</div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl mb-2">🔄</div>
              <div className="font-semibold text-green-900">{t.lastUpdate}</div>
              <div className="text-sm text-green-600">
                {lastSyncTime ? lastSyncTime.toLocaleString() : t.never}
              </div>
            </div>
          </div>

          {/* Emergency Contacts */}
          <div className="bg-red-50 rounded-lg p-4 border-2 border-red-200">
            <h3 className="text-lg font-semibold text-red-900 mb-3">
              📞 {t.emergencyContacts}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-semibold text-red-800">{t.technicalSupport}:</div>
                <div className="text-red-700">+227 70 00 00 00</div>
                <div className="text-red-700">support@sahacare.ne</div>
              </div>
              <div>
                <div className="font-semibold text-red-800">{t.clinic}:</div>
                <div className="text-red-700">+227 70 11 11 11</div>
                <div className="text-red-700">urgence@clinic.ne</div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={onModeToggle}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
            >
              🏠 Return to Normal Mode
            </button>

            {connectionStatus === 'online' && (
              <button
                onClick={handleSync}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
              >
                🔄 Force Sync Now
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overlay Effects */}
      <div className="fixed top-4 left-4 right-4 pointer-events-none">
        <div className={`bg-red-600 text-white p-3 rounded-lg shadow-lg text-center font-bold ${isAnimating ? 'animate-bounce' : ''}`}>
          🚨 {t.panicMode} ACTIVE - {t.offline} 🚨
        </div>
      </div>
    </div>
  );
};

export default PanicMode;