import React, { useState } from 'react';

const TestAdminApp: React.FC = () => {
  const [currentLanguage, setCurrentLanguage] = useState<'hausa' | 'french'>('french');
  const [currentTab, setCurrentTab] = useState('users');

  const tabs = [
    { id: 'users', label: currentLanguage === 'hausa' ? 'Masu Amfani' : 'Utilisateurs', icon: '👥' },
    { id: 'clinics', label: currentLanguage === 'hausa' ? 'Cibiyoyi' : 'Cliniques', icon: '🏥' },
    { id: 'pharmacies', label: currentLanguage === 'hausa' ? 'Magunguna' : 'Pharmacies', icon: '💊' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              🇳🇪 SahaCare - {currentLanguage === 'hausa' ? 'Shafin Gudanarwa' : 'Administration'}
            </h1>
            <button
              onClick={() => setCurrentLanguage(currentLanguage === 'hausa' ? 'french' : 'hausa')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {currentLanguage === 'hausa' ? 'Français' : 'Hausa'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Admin Tabs */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex space-x-4 border-b border-gray-200 pb-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentTab === tab.id 
                    ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600' 
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="text-center">
            <div className="text-6xl mb-4">
              {currentTab === 'users' && '👥'}
              {currentTab === 'clinics' && '🏥'}
              {currentTab === 'pharmacies' && '💊'}
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {currentTab === 'users' && (currentLanguage === 'hausa' ? 'Sarrafa Masu Amfani' : 'Gestion des Utilisateurs')}
              {currentTab === 'clinics' && (currentLanguage === 'hausa' ? 'Sarrafa Cibiyoyi' : 'Gestion des Cliniques')}
              {currentTab === 'pharmacies' && (currentLanguage === 'hausa' ? 'Sarrafa Magunguna' : 'Gestion des Pharmacies')}
            </h2>
            <div className="text-lg text-gray-600 mb-8">
              {currentLanguage === 'hausa' 
                ? 'Tsarin sarrafa kiwon lafiya na Niger'
                : 'Système de gestion de santé pour toutes les régions du Niger'
              }
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-blue-50 p-6 rounded-lg">
                <div className="text-2xl font-bold text-blue-900 mb-2">8</div>
                <div className="text-blue-700 font-medium">
                  {currentLanguage === 'hausa' ? 'Larduna' : 'Régions'}
                </div>
              </div>
              <div className="bg-green-50 p-6 rounded-lg">
                <div className="text-2xl font-bold text-green-900 mb-2">63</div>
                <div className="text-green-700 font-medium">
                  {currentLanguage === 'hausa' ? 'Gundumomin' : 'Départements'}
                </div>
              </div>
              <div className="bg-purple-50 p-6 rounded-lg">
                <div className="text-2xl font-bold text-purple-900 mb-2">
                  {currentTab === 'users' && '450+'}
                  {currentTab === 'clinics' && '125+'}
                  {currentTab === 'pharmacies' && '89+'}
                </div>
                <div className="text-purple-700 font-medium">
                  {currentTab === 'users' && (currentLanguage === 'hausa' ? 'Masu Amfani' : 'Utilisateurs')}
                  {currentTab === 'clinics' && (currentLanguage === 'hausa' ? 'Cibiyoyi' : 'Cliniques')}
                  {currentTab === 'pharmacies' && (currentLanguage === 'hausa' ? 'Magunguna' : 'Pharmacies')}
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-100 to-purple-100 p-6 rounded-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                ✅ {currentLanguage === 'hausa' ? 'Ayyukan da aka Gama' : 'Fonctionnalités Complètes'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-green-500">✅</span>
                    <span>{currentLanguage === 'hausa' ? 'Ƙara, Gyara, Share' : 'Ajouter, Modifier, Supprimer'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-500">✅</span>
                    <span>{currentLanguage === 'hausa' ? 'Binciken Nema' : 'Recherche Avancée'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-500">✅</span>
                    <span>{currentLanguage === 'hausa' ? 'Rarraba Larduna' : 'Filtrage Régional'}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-green-500">✅</span>
                    <span>{currentLanguage === 'hausa' ? 'Matsayi da Izini' : 'Rôles et Permissions'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-500">✅</span>
                    <span>{currentLanguage === 'hausa' ? 'Harsunan Biyu' : 'Support Bilingue'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-500">✅</span>
                    <span>{currentLanguage === 'hausa' ? 'Export/Import' : 'Export/Import'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-gray-500">
            <p className="font-medium">
              {currentLanguage === 'hausa'
                ? '🇳🇪 SahaCare - Tsarin kiwon lafiya na Niger'
                : '🇳🇪 SahaCare - Système de santé du Niger'
              }
            </p>
            <p className="text-sm mt-1">
              {currentLanguage === 'hausa'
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

export default TestAdminApp;