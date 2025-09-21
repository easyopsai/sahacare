import React, { useState } from 'react';
import AdminMenuManager from './components/AdminMenuManager';
import PharmacyManagementAdmin from './components/PharmacyManagementAdmin';
import UserManagementAdmin from './components/UserManagementAdmin';
import ClinicManagementAdmin from './components/ClinicManagementAdmin';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  currentView: 'admin';
  adminTab: 'menu' | 'users' | 'clinics' | 'pharmacies';
}

const SimpleAdminApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    currentView: 'admin',
    adminTab: 'menu',
  });

  const handleLanguageToggle = () => {
    setAppState(prev => ({
      ...prev,
      currentLanguage: prev.currentLanguage === 'hausa' ? 'french' : 'hausa'
    }));
  };

  const setAdminTab = (tab: AppState['adminTab']) => {
    setAppState(prev => ({ ...prev, adminTab: tab }));
  };

  const renderAdminContent = () => {
    switch (appState.adminTab) {
      case 'menu':
        return (
          <AdminMenuManager
            currentLanguage={appState.currentLanguage}
            userRole={'admin'}
            onMenuUpdate={(navigationItems) => {
              console.log('Navigation items updated:', navigationItems);
            }}
          />
        );

      case 'users':
        return (
          <UserManagementAdmin
            currentLanguage={appState.currentLanguage}
            userRole={'admin'}
            currentUserId={'current-user-id'}
            onUserUpdate={(user) => {
              console.log('User updated:', user);
            }}
          />
        );

      case 'clinics':
        return (
          <ClinicManagementAdmin
            currentLanguage={appState.currentLanguage}
            userRole={'admin'}
            onClinicUpdate={(clinic) => {
              console.log('Clinic updated:', clinic);
            }}
          />
        );

      case 'pharmacies':
        return (
          <PharmacyManagementAdmin
            currentLanguage={appState.currentLanguage}
            userRole={'admin'}
            onPharmacyUpdate={(pharmacy) => {
              console.log('Pharmacy updated:', pharmacy);
            }}
          />
        );

      default:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              🚧 {appState.currentLanguage === 'hausa' ? 'Aikin Ana Gudanarwa' : 'Travail en Cours'}
            </h2>
            <p className="text-gray-600">
              {appState.currentLanguage === 'hausa' 
                ? 'Wannan shafin yana kan ci gaba' 
                : 'Cette page est en cours de développement'
              }
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                🇳🇪 SahaCare Admin
              </h1>
            </div>
            <button
              onClick={handleLanguageToggle}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {appState.currentLanguage === 'hausa' ? 'Français' : 'Hausa'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            ⚙️ {appState.currentLanguage === 'hausa' ? 'Shafin Gudanarwa' : 'Administration'}
          </h2>
          <div className="flex flex-wrap gap-2 border-b border-gray-200">
            {[
              { id: 'menu', label: appState.currentLanguage === 'hausa' ? 'Menu' : 'Menu', icon: '📋' },
              { id: 'users', label: appState.currentLanguage === 'hausa' ? 'Masu Amfani' : 'Utilisateurs', icon: '👥' },
              { id: 'clinics', label: appState.currentLanguage === 'hausa' ? 'Cibiyoyi' : 'Cliniques', icon: '🏥' },
              { id: 'pharmacies', label: appState.currentLanguage === 'hausa' ? 'Magunguna' : 'Pharmacies', icon: '💊' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAdminTab(tab.id as AppState['adminTab'])}
                className={`flex items-center space-x-2 px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
                  appState.adminTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Admin Content */}
        <div className="space-y-6">
          {renderAdminContent()}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 text-center">
            <p className="text-gray-600 font-medium">
              {appState.currentLanguage === 'hausa'
                ? '🇳🇪 SahaCare - Tsarin kiwon lafiya na Niger'
                : '🇳🇪 SahaCare - Système de santé du Niger'
              }
            </p>
            <p className="text-gray-500 text-sm mt-2">
              {appState.currentLanguage === 'hausa'
                ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
                : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
              }
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SimpleAdminApp;