import React, { useState } from 'react';

const SimpleHealthcareApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');

  const handleSuccess = (message: string) => {
    alert(message);
  };

  const handleInfo = (message: string) => {
    alert(message);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div style={{ 
        background: 'linear-gradient(to right, #2563eb, #059669)', 
        padding: '24px', 
        borderRadius: '8px', 
        color: 'white',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
          📊 {currentLanguage === 'french' ? 'Tableau de Bord SahaCare' : 'Dashboard SahaCare'}
        </h2>
        <p style={{ margin: '8px 0 0 0', opacity: 0.9 }}>
          {currentLanguage === 'french' 
            ? 'Système de santé pour toutes les régions du Niger'
            : 'Tsarin lafiya na dukkan yankuna na Niger'
          }
        </p>
      </div>

      {/* Quick Actions */}
      <div style={{ 
        background: 'white', 
        padding: '24px', 
        borderRadius: '8px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
          ⚡ {currentLanguage === 'french' ? 'Actions Rapides' : 'Ayyukan Gaggawa'}
        </h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '16px' 
        }}>
          <button 
            onClick={() => handleInfo(currentLanguage === 'french' ? 'Nouveau patient' : 'Sabon majiyyaci')}
            style={{
              background: '#dbeafe',
              color: '#1d4ed8',
              border: 'none',
              padding: '16px',
              borderRadius: '8px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>👤</div>
            {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
          </button>
          
          <button 
            onClick={() => handleInfo(currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon aloka')}
            style={{
              background: '#dcfce7',
              color: '#15803d',
              border: 'none',
              padding: '16px',
              borderRadius: '8px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
            {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
          </button>
          
          <button 
            onClick={() => handleInfo(currentLanguage === 'french' ? 'Nouvelle ordonnance' : 'Sabon magani')}
            style={{
              background: '#faf5ff',
              color: '#7c3aed',
              border: 'none',
              padding: '16px',
              borderRadius: '8px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>💊</div>
            {currentLanguage === 'french' ? 'Ordonnance' : 'Magani'}
          </button>
          
          <button 
            onClick={() => handleSuccess(currentLanguage === 'french' ? 'Données actualisées!' : 'An sabunta bayanai!')}
            style={{
              background: '#fff7ed',
              color: '#ea580c',
              border: 'none',
              padding: '16px',
              borderRadius: '8px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔄</div>
            {currentLanguage === 'french' ? 'Actualiser' : 'Sabuntawa'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '24px' 
      }}>
        <div style={{ 
          background: 'white', 
          padding: '24px', 
          borderRadius: '8px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #2563eb'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 4px 0' }}>
                {currentLanguage === 'french' ? 'Patients Total' : 'Jimillar Marasa Lafiya'}
              </p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>1,247</p>
            </div>
            <div style={{ fontSize: '32px' }}>👥</div>
          </div>
        </div>

        <div style={{ 
          background: 'white', 
          padding: '24px', 
          borderRadius: '8px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #059669'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 4px 0' }}>
                {currentLanguage === 'french' ? 'RDV Aujourd\'hui' : 'Alokoki Yau'}
              </p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669', margin: 0 }}>24</p>
            </div>
            <div style={{ fontSize: '32px' }}>📅</div>
          </div>
        </div>

        <div style={{ 
          background: 'white', 
          padding: '24px', 
          borderRadius: '8px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #7c3aed'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 4px 0' }}>
                {currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna'}
              </p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed', margin: 0 }}>89</p>
            </div>
            <div style={{ fontSize: '32px' }}>💊</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      {/* Header */}
      <nav style={{ background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '24px' }}>🇳🇪</span>
            <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
              SahaCare
            </h1>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setCurrentLanguage(currentLanguage === 'french' ? 'hausa' : 'french')}
              style={{
                background: 'none',
                border: '1px solid #d1d5db',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {currentLanguage === 'french' ? '🇫🇷 FR' : '🏴 HA'}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div style={{ borderTop: '1px solid #e5e7eb' }}>
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            display: 'flex',
            overflowX: 'auto'
          }}>
            {[
              { id: 'dashboard', icon: '📊', label: currentLanguage === 'french' ? 'Tableau de Bord' : 'Dashboard' },
              { id: 'patients', icon: '👥', label: currentLanguage === 'french' ? 'Patients' : 'Marasa Lafiya' },
              { id: 'appointments', icon: '📅', label: currentLanguage === 'french' ? 'Rendez-vous' : 'Alokoki' },
              { id: 'prescriptions', icon: '💊', label: currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna' },
              { id: 'pharmacy', icon: '🏥', label: currentLanguage === 'french' ? 'Pharmacie' : 'Pharmacy' },
              { id: 'admin', icon: '⚙️', label: currentLanguage === 'french' ? 'Administration' : 'Gudanarwa' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: currentView === item.id ? '#2563eb' : '#6b7280',
                  borderBottom: currentView === item.id ? '2px solid #2563eb' : '2px solid transparent',
                  whiteSpace: 'nowrap'
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
        {currentView === 'dashboard' && renderDashboard()}
        {currentView !== 'dashboard' && (
          <div style={{ 
            background: 'white', 
            padding: '48px', 
            borderRadius: '8px', 
            textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚧</div>
            <h2 style={{ fontSize: '24px', color: '#1f2937', marginBottom: '8px' }}>
              {currentLanguage === 'french' ? 'En Construction' : 'Ana Gini'}
            </h2>
            <p style={{ color: '#6b7280', margin: 0 }}>
              {currentLanguage === 'french' 
                ? 'Cette section sera disponible bientôt'
                : 'Wannan sashe zai kasance nan ba da jimawa ba'
              }
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ background: 'white', borderTop: '1px solid #e5e7eb', marginTop: '48px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px', textAlign: 'center' }}>
          <p style={{ color: '#6b7280', fontWeight: '500', margin: '0 0 8px 0' }}>
            🇳🇪 SahaCare - {currentLanguage === 'hausa' 
              ? 'Tsarin kiwon lafiya na Niger' 
              : 'Système de santé du Niger'
            }
          </p>
          <p style={{ color: '#9ca3af', fontSize: '14px', margin: 0 }}>
            {currentLanguage === 'hausa'
              ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
              : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
            }
          </p>
        </div>
      </footer>
    </div>
  );
};

export default SimpleHealthcareApp;