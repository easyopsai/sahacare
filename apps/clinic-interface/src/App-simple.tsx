import React, { useState } from 'react';

const AppSimple: React.FC = () => {
  const [currentLanguage, setCurrentLanguage] = useState<'hausa' | 'french'>('french');

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <header className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-blue-600">SahaCare Niger</h1>
              <p className="text-gray-600 mt-1">
                {currentLanguage === 'hausa' 
                  ? 'Tsarin Kiwon Lafiya na Niger' 
                  : 'Système de Santé du Niger'
                }
              </p>
            </div>
            
            <button
              onClick={() => setCurrentLanguage(prev => prev === 'hausa' ? 'french' : 'hausa')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {currentLanguage === 'hausa' ? '🇫🇷 Français' : '🇳🇪 Hausa'}
            </button>
          </div>
        </header>

        <main className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
              <span className="text-4xl">✅</span>
            </div>
            
            <h2 className="text-2xl font-bold text-green-600 mb-4">
              {currentLanguage === 'hausa' 
                ? 'Aikace-aikacen yana aiki!' 
                : 'Application fonctionne!'
              }
            </h2>
            
            <p className="text-gray-600 mb-6">
              {currentLanguage === 'hausa'
                ? 'SahaCare ya shirya don amfani. Za mu iya ci gaba da gina sauran sassa.'
                : 'SahaCare est prêt à utiliser. Nous pouvons continuer à construire les autres composants.'
              }
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {/* Feature Cards */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-2xl mb-2">📅</div>
                <h3 className="font-medium text-blue-800">
                  {currentLanguage === 'hausa' ? 'Jadawalin Aloku' : 'Planning RDV'}
                </h3>
                <p className="text-sm text-blue-600 mt-1">
                  {currentLanguage === 'hausa' 
                    ? 'Tare da lokutan salloli' 
                    : 'Avec heures de prière'
                  }
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-2xl mb-2">👥</div>
                <h3 className="font-medium text-green-800">
                  {currentLanguage === 'hausa' ? 'Sarrafa Majiyyata' : 'Gestion Patients'}
                </h3>
                <p className="text-sm text-green-600 mt-1">
                  {currentLanguage === 'hausa' 
                    ? 'Da dangantakar iyali' 
                    : 'Avec liens familiaux'
                  }
                </p>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="text-2xl mb-2">💳</div>
                <h3 className="font-medium text-purple-800">
                  {currentLanguage === 'hausa' ? 'Biyan Kuɗi' : 'Paiement Mobile'}
                </h3>
                <p className="text-sm text-purple-600 mt-1">
                  Airtel Money & Moov Money
                </p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="text-2xl mb-2">🌙</div>
                <h3 className="font-medium text-orange-800">
                  {currentLanguage === 'hausa' ? 'Kalandar Al\'ada' : 'Calendrier Culturel'}
                </h3>
                <p className="text-sm text-orange-600 mt-1">
                  {currentLanguage === 'hausa' 
                    ? 'Kalandar Hijriyya' 
                    : 'Calendrier islamique'
                  }
                </p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="text-2xl mb-2">🖨️</div>
                <h3 className="font-medium text-red-800">
                  {currentLanguage === 'hausa' ? 'Buga Gaggawa' : 'Impression Urgence'}
                </h3>
                <p className="text-sm text-red-600 mt-1">
                  {currentLanguage === 'hausa' 
                    ? 'Don katsewa wutar lantarki' 
                    : 'Pour pannes électriques'
                  }
                </p>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <div className="text-2xl mb-2">📱</div>
                <h3 className="font-medium text-indigo-800">
                  USSD *99#
                </h3>
                <p className="text-sm text-indigo-600 mt-1">
                  {currentLanguage === 'hausa' 
                    ? 'Don wayoyin gargajiya' 
                    : 'Pour téléphones basiques'
                  }
                </p>
              </div>
            </div>

            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                🇳🇪 {currentLanguage === 'hausa' 
                  ? 'An tsara wannan don cibiyoyin kiwon lafiya na Niger tare da al\'adun Musulunci' 
                  : 'Conçu pour les centres de santé du Niger avec respect de la culture islamique'
                }
              </p>
            </div>
          </div>
        </main>

        <footer className="text-center text-gray-500 text-sm mt-6">
          <p>
            {currentLanguage === 'hausa' 
              ? 'SahaCare - Lafiya ga duka' 
              : 'SahaCare - Santé pour tous'
            } • 
            {currentLanguage === 'hausa' 
              ? ' Yana aiki da 2G' 
              : ' Optimisé 2G'
            }
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AppSimple;