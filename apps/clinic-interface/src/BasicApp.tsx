import React from 'react';

const BasicApp: React.FC = () => {
  return (
    <div style={{ 
      backgroundColor: '#f0f8ff', 
      minHeight: '100vh', 
      padding: '20px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '800px', 
        margin: '0 auto',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ 
          color: '#2563eb', 
          textAlign: 'center',
          marginBottom: '20px',
          fontSize: '2.5rem'
        }}>
          🇳🇪 SahaCare - Healthcare Platform
        </h1>
        
        <div style={{ 
          backgroundColor: '#dcfce7', 
          border: '2px solid #16a34a',
          borderRadius: '8px',
          padding: '20px',
          textAlign: 'center',
          marginBottom: '30px'
        }}>
          <h2 style={{ color: '#166534', marginBottom: '10px' }}>
            ✅ React App Working Successfully!
          </h2>
          <p style={{ color: '#15803d', margin: '0' }}>
            The SahaCare healthcare platform is now running with modern design.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
          <div style={{ backgroundColor: '#dbeafe', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📅</div>
            <h3 style={{ color: '#1e40af', margin: '0 0 10px 0' }}>Appointments</h3>
            <p style={{ color: '#1e3a8a', fontSize: '1.5rem', fontWeight: 'bold', margin: '0' }}>24</p>
            <p style={{ color: '#1e40af', margin: '0', fontSize: '0.9rem' }}>Today</p>
          </div>
          
          <div style={{ backgroundColor: '#dcfce7', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>👥</div>
            <h3 style={{ color: '#166534', margin: '0 0 10px 0' }}>Patients</h3>
            <p style={{ color: '#14532d', fontSize: '1.5rem', fontWeight: 'bold', margin: '0' }}>1,247</p>
            <p style={{ color: '#166534', margin: '0', fontSize: '0.9rem' }}>Total</p>
          </div>
          
          <div style={{ backgroundColor: '#f3e8ff', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>💳</div>
            <h3 style={{ color: '#6b21a8', margin: '0 0 10px 0' }}>Revenue</h3>
            <p style={{ color: '#4c1d95', fontSize: '1.5rem', fontWeight: 'bold', margin: '0' }}>850K</p>
            <p style={{ color: '#6b21a8', margin: '0', fontSize: '0.9rem' }}>CFA</p>
          </div>
        </div>

        <div style={{ backgroundColor: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '8px', padding: '20px', marginBottom: '20px' }}>
          <h3 style={{ color: '#92400e', marginBottom: '15px' }}>🏥 Healthcare Features:</h3>
          <ul style={{ color: '#78350f', margin: '0', paddingLeft: '20px' }}>
            <li>Patient management system</li>
            <li>Appointment scheduling and tracking</li>
            <li>Medical records and prescriptions</li>
            <li>USSD *99# mobile integration</li>
            <li>Mobile money payments (Airtel/Moov)</li>
            <li>Bilingual support (Hausa/French)</li>
            <li>2G network optimization</li>
          </ul>
        </div>

        <div style={{ backgroundColor: '#e0e7ff', border: '2px solid #6366f1', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#312e81', marginBottom: '15px' }}>📱 USSD Gateway Demo:</h3>
          <div style={{ backgroundColor: '#1f2937', color: '#10b981', fontFamily: 'monospace', padding: '15px', borderRadius: '5px', marginBottom: '15px' }}>
            <div style={{ color: '#fbbf24', textAlign: 'center', marginBottom: '10px' }}>📱 *99# USSD Session</div>
            <div style={{ textAlign: 'center' }}>
              🏥 Bienvenue sur SahaCare!<br/>
              1. Prendre RDV<br/>
              2. Voir mes RDV<br/>
              3. Informations<br/>
              0. Quitter
            </div>
          </div>
          <p style={{ color: '#312e81', margin: '0' }}>
            The USSD gateway allows patients to book appointments using any mobile phone by dialing *99#.
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: '30px', color: '#6b7280' }}>
          <p>🇳🇪 SahaCare - Healthcare System for Niger</p>
          <p style={{ fontSize: '0.9rem' }}>Optimized for 2G networks • Bilingual support • Cultural sensitivity</p>
        </div>
      </div>
    </div>
  );
};

export default BasicApp;