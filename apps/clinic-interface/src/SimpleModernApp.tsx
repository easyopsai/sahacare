import React from 'react';

const SimpleModernApp: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modern Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                🇳🇪 SahaCare
              </h1>
            </div>
            <nav className="flex space-x-8">
              <a href="#" className="text-gray-500 hover:text-gray-900">Tableau de bord</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Patients</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Rendez-vous</a>
              <a href="#" className="text-gray-500 hover:text-gray-900">Calendrier</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Modern Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Modern Card 1 */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Rendez-vous aujourd'hui</h3>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-2">24</p>
            <p className="text-sm text-gray-600">Patients prévus</p>
          </div>

          {/* Modern Card 2 */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Patients</h3>
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-2">1,247</p>
            <p className="text-sm text-gray-600">Total patients</p>
          </div>

          {/* Modern Card 3 */}
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Revenus</h3>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-2">850,000</p>
            <p className="text-sm text-gray-600">CFA ce mois</p>
          </div>
        </div>

        {/* Modern Content Section */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Activités récentes</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">AP</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Nouveau rendez-vous</p>
                  <p className="text-sm text-gray-500">Aminatou Abdou - 10:00</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">Il y a 5 min</span>
            </div>
            
            <div className="flex items-center justify-between py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">PA</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Paiement reçu</p>
                  <p className="text-sm text-gray-500">Mobile Money - 25,000 CFA</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">Il y a 15 min</span>
            </div>
          </div>
        </div>
      </main>

      {/* Modern Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600 font-medium">
              🇳🇪 SahaCare - Système de santé du Niger
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Optimisé pour les réseaux 2G et respectueux de la culture islamique
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SimpleModernApp;