import React from 'react';

const MinimalTestApp: React.FC = () => {
  return (
    <div style={{ padding: '20px', backgroundColor: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: '#333', fontSize: '32px', marginBottom: '20px' }}>
        🏥 SahaCare - Minimal Test
      </h1>
      
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2 style={{ color: '#666', fontSize: '24px', marginBottom: '16px' }}>Dashboard Stats</h2>
        
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ backgroundColor: '#e3f2fd', padding: '16px', borderRadius: '8px', minWidth: '200px' }}>
            <h3 style={{ color: '#1976d2', fontSize: '28px', margin: '0' }}>24</h3>
            <p style={{ color: '#1976d2', margin: '4px 0 0 0' }}>Appointments Today</p>
          </div>
          
          <div style={{ backgroundColor: '#e8f5e8', padding: '16px', borderRadius: '8px', minWidth: '200px' }}>
            <h3 style={{ color: '#388e3c', fontSize: '28px', margin: '0' }}>18</h3>
            <p style={{ color: '#388e3c', margin: '4px 0 0 0' }}>Confirmed Patients</p>
          </div>
          
          <div style={{ backgroundColor: '#fff3e0', padding: '16px', borderRadius: '8px', minWidth: '200px' }}>
            <h3 style={{ color: '#f57c00', fontSize: '28px', margin: '0' }}>3</h3>
            <p style={{ color: '#f57c00', margin: '4px 0 0 0' }}>Waiting</p>
          </div>
          
          <div style={{ backgroundColor: '#f5f5f5', padding: '16px', borderRadius: '8px', minWidth: '200px' }}>
            <h3 style={{ color: '#616161', fontSize: '28px', margin: '0' }}>156</h3>
            <p style={{ color: '#616161', margin: '4px 0 0 0' }}>Total Patients</p>
          </div>
        </div>
      </div>
      
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px' }}>
        <h2 style={{ color: '#666', fontSize: '24px', marginBottom: '16px' }}>Today's Schedule</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ backgroundColor: '#e3f2fd', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ color: '#333', fontSize: '18px' }}>09:00 - Amina Moussa</strong>
              <p style={{ color: '#666', margin: '4px 0 0 0' }}>General Consultation</p>
            </div>
            <span style={{ backgroundColor: '#4caf50', color: 'white', padding: '4px 12px', borderRadius: '16px', fontSize: '14px' }}>
              Confirmed
            </span>
          </div>
          
          <div style={{ backgroundColor: '#fff3e0', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ color: '#333', fontSize: '18px' }}>09:30 - Ibrahim Sani</strong>
              <p style={{ color: '#666', margin: '4px 0 0 0' }}>Pediatrics</p>
            </div>
            <span style={{ backgroundColor: '#ff9800', color: 'white', padding: '4px 12px', borderRadius: '16px', fontSize: '14px' }}>
              Pending
            </span>
          </div>
          
          <div style={{ backgroundColor: '#e8f5e8', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ color: '#333', fontSize: '18px' }}>10:00 - Fatima Ali</strong>
              <p style={{ color: '#666', margin: '4px 0 0 0' }}>Antenatal Care</p>
            </div>
            <span style={{ backgroundColor: '#4caf50', color: 'white', padding: '4px 12px', borderRadius: '16px', fontSize: '14px' }}>
              Confirmed
            </span>
          </div>
        </div>
      </div>
      
      <p style={{ marginTop: '20px', color: '#666', fontSize: '14px' }}>
        ℹ️ This is a minimal test using inline styles (no Tailwind CSS). If you can see this interface properly, then React is working but there's a Tailwind configuration issue.
      </p>
    </div>
  );
};

export default MinimalTestApp;