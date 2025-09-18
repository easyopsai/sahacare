import React from 'react';

const App: React.FC = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>SahaCare Clinic Interface</h1>
      <p>Healthcare Management System for Niger</p>
      <div style={{ marginTop: '20px' }}>
        <h2>Welcome to SahaCare</h2>
        <p>This is the clinic dashboard for managing patients, appointments, and medical records.</p>
        <p>Status: System is starting up...</p>
      </div>
    </div>
  );
};

export default App;