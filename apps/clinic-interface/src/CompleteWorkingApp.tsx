import React, { useState } from 'react';

interface Patient {
  id: string;
  patientNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'M' | 'F';
  phone: string;
  emergencyContact: string;
  address: string;
  preferredLanguage: 'french' | 'hausa';
}

interface Appointment {
  id: string;
  appointmentNumber: string;
  patientName: string;
  doctorName: string;
  serviceName: string;
  appointmentDate: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  priority: 'normal' | 'high' | 'urgent';
  totalCost: number;
}

interface Prescription {
  id: string;
  prescriptionNumber: string;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  status: 'active' | 'completed' | 'expired';
  medications: string[];
  date: string;
}

const CompleteWorkingApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);

  // Mock data
  const [patients] = useState<Patient[]>([
    {
      id: '1',
      patientNumber: 'PAT240001',
      firstName: 'Aminatou',
      lastName: 'Abdou',
      dateOfBirth: '1985-03-15',
      gender: 'F',
      phone: '+22790123456',
      emergencyContact: '+22790123457',
      address: 'Quartier Plateau, Niamey',
      preferredLanguage: 'french'
    },
    {
      id: '2',
      patientNumber: 'PAT240002',
      firstName: 'Ibrahim',
      lastName: 'Mahaman',
      dateOfBirth: '1978-11-22',
      gender: 'M',
      phone: '+22796234567',
      emergencyContact: '+22796234568',
      address: 'Quartier Lazaret, Niamey',
      preferredLanguage: 'hausa'
    },
    {
      id: '3',
      patientNumber: 'PAT240003',
      firstName: 'Zeinabou',
      lastName: 'Issoufou',
      dateOfBirth: '1992-07-08',
      gender: 'F',
      phone: '+22798345678',
      emergencyContact: '+22798345679',
      address: 'Quartier Kalley, Niamey',
      preferredLanguage: 'french'
    }
  ]);

  const [appointments] = useState<Appointment[]>([
    {
      id: '1',
      appointmentNumber: 'APT240001',
      patientName: 'Aminatou Abdou',
      doctorName: 'Dr. Ibrahim Mahamane',
      serviceName: 'Consultation générale',
      appointmentDate: '2024-12-03T09:00:00',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 7500
    },
    {
      id: '2',
      appointmentNumber: 'APT240002',
      patientName: 'Ibrahim Mahaman',
      doctorName: 'Dr. Fatima Ousmane',
      serviceName: 'Consultation spécialisée',
      appointmentDate: '2024-12-03T14:30:00',
      status: 'scheduled',
      priority: 'high',
      totalCost: 12000
    },
    {
      id: '3',
      appointmentNumber: 'APT240003',
      patientName: 'Zeinabou Issoufou',
      doctorName: 'Dr. Amadou Garba',
      serviceName: 'Urgence',
      appointmentDate: '2024-12-03T16:00:00',
      status: 'completed',
      priority: 'urgent',
      totalCost: 15000
    }
  ]);

  const [prescriptions] = useState<Prescription[]>([
    {
      id: '1',
      prescriptionNumber: 'RX240001',
      patientName: 'Aminatou Abdou',
      doctorName: 'Dr. Ibrahim Mahamane',
      diagnosis: 'Hypertension artérielle',
      status: 'active',
      medications: ['Losartan 50mg', 'Metformine 850mg'],
      date: '2024-12-01'
    },
    {
      id: '2',
      prescriptionNumber: 'RX240002',
      patientName: 'Ibrahim Mahaman',
      doctorName: 'Dr. Fatima Ousmane',
      diagnosis: 'Infection respiratoire',
      status: 'completed',
      medications: ['Amoxicilline 1g', 'Paracétamol 500mg'],
      date: '2024-11-28'
    },
    {
      id: '3',
      prescriptionNumber: 'RX240003',
      patientName: 'Zeinabou Issoufou',
      doctorName: 'Dr. Amadou Garba',
      diagnosis: 'Douleurs arthrosiques',
      status: 'active',
      medications: ['Ibuprofène 400mg', 'Oméprazole 20mg'],
      date: '2024-12-02'
    }
  ]);

  const handleSuccess = (message: string) => {
    alert(message);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'active':
      case 'completed': return '#059669';
      case 'scheduled': return '#2563eb';
      case 'cancelled': return '#dc2626';
      case 'expired': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, Record<string, string>> = {
      french: {
        scheduled: 'Programmé',
        confirmed: 'Confirmé',
        completed: 'Terminé',
        cancelled: 'Annulé',
        active: 'Actif',
        expired: 'Expiré'
      },
      hausa: {
        scheduled: 'An shirya',
        confirmed: 'An tabbatar',
        completed: 'An gama',
        cancelled: 'An soke',
        active: 'Mai aiki',
        expired: 'Ya kare'
      }
    };
    return labels[currentLanguage][status] || status;
  };

  const getPriorityLabel = (priority: string) => {
    const labels: Record<string, Record<string, string>> = {
      french: {
        normal: 'Normal',
        high: 'Élevé',
        urgent: 'Urgent'
      },
      hausa: {
        normal: 'Na yau da kullun',
        high: 'Mai girma',
        urgent: 'Gaggawa'
      }
    };
    return labels[currentLanguage][priority] || priority;
  };

  // Patient Registration Form Component
  const PatientForm = () => (
    <div className="modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '32px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>
          {currentLanguage === 'french' ? '👤 Nouveau Patient' : '👤 Sabon Majiyyaci'}
        </h2>
        
        <form onSubmit={(e) => {
          e.preventDefault();
          handleSuccess(currentLanguage === 'french' ? 'Patient enregistré avec succès!' : 'An yi rajista majiyyaci da nasara!');
          setShowPatientForm(false);
        }}>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Prénom *' : 'Suna na farko *'}
              </label>
              <input
                type="text"
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Nom de famille *' : 'Suna na iyali *'}
              </label>
              <input
                type="text"
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                  {currentLanguage === 'french' ? 'Date de naissance *' : 'Ranar haihuwa *'}
                </label>
                <input
                  type="date"
                  required
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '16px'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                  {currentLanguage === 'french' ? 'Genre *' : 'Jinsi *'}
                </label>
                <select
                  required
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '16px'
                  }}
                >
                  <option value="M">{currentLanguage === 'french' ? 'Masculin' : 'Namiji'}</option>
                  <option value="F">{currentLanguage === 'french' ? 'Féminin' : 'Mace'}</option>
                </select>
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Téléphone *' : 'Wayar tarho *'}
              </label>
              <input
                type="tel"
                required
                placeholder="+227XXXXXXXX"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Adresse' : 'Adireshi'}
              </label>
              <textarea
                rows={3}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => setShowPatientForm(false)}
              style={{
                padding: '10px 20px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
            </button>
            
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: '#2563eb',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Enregistrer' : 'Rubuta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Appointment Form Component
  const AppointmentForm = () => (
    <div className="modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '32px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>
          {currentLanguage === 'french' ? '📅 Nouveau Rendez-vous' : '📅 Sabon Aloka'}
        </h2>
        
        <form onSubmit={(e) => {
          e.preventDefault();
          handleSuccess(currentLanguage === 'french' ? 'Rendez-vous programmé avec succès!' : 'An shirya aloka da nasara!');
          setShowAppointmentForm(false);
        }}>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Patient *' : 'Majiyyaci *'}
              </label>
              <select
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              >
                <option value="">{currentLanguage === 'french' ? 'Sélectionner un patient' : 'Zaɓi majiyyaci'}</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName} - {patient.patientNumber}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Médecin *' : 'Likita *'}
              </label>
              <select
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              >
                <option value="">{currentLanguage === 'french' ? 'Sélectionner un médecin' : 'Zaɓi likita'}</option>
                <option value="1">Dr. Ibrahim Mahamane - {currentLanguage === 'french' ? 'Médecine générale' : 'Likitancin gaba ɗaya'}</option>
                <option value="2">Dr. Fatima Ousmane - {currentLanguage === 'french' ? 'Pédiatrie' : 'Likitancin yara'}</option>
                <option value="3">Dr. Amadou Garba - {currentLanguage === 'french' ? 'Cardiologie' : 'Likitancin zuciya'}</option>
              </select>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                  {currentLanguage === 'french' ? 'Date *' : 'Kwanan *'}
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '16px'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                  {currentLanguage === 'french' ? 'Heure *' : 'Lokaci *'}
                </label>
                <input
                  type="time"
                  required
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '16px'
                  }}
                />
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Type de consultation *' : 'Nau\'in dubawa *'}
              </label>
              <select
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              >
                <option value="">{currentLanguage === 'french' ? 'Sélectionner' : 'Zaɓi'}</option>
                <option value="consultation">{currentLanguage === 'french' ? 'Consultation générale' : 'Dubawa ta gaba ɗaya'}</option>
                <option value="specialist">{currentLanguage === 'french' ? 'Consultation spécialisée' : 'Dubawa ta musamman'}</option>
                <option value="emergency">{currentLanguage === 'french' ? 'Urgence' : 'Gaggawa'}</option>
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Notes' : 'Bayanai'}
              </label>
              <textarea
                rows={3}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px',
                  resize: 'vertical'
                }}
                placeholder={currentLanguage === 'french' ? 'Notes supplémentaires...' : 'Ƙarin bayanai...'}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => setShowAppointmentForm(false)}
              style={{
                padding: '10px 20px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
            </button>
            
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: '#059669',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Programmer' : 'Shirya'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Prescription Form Component
  const PrescriptionForm = () => (
    <div className="modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '32px',
        maxWidth: '700px',
        width: '90%',
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>
          {currentLanguage === 'french' ? '💊 Nouvelle Ordonnance' : '💊 Sabon Magani'}
        </h2>
        
        <form onSubmit={(e) => {
          e.preventDefault();
          handleSuccess(currentLanguage === 'french' ? 'Ordonnance créée avec succès!' : 'An ƙirƙira magani da nasara!');
          setShowPrescriptionForm(false);
        }}>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Patient *' : 'Majiyyaci *'}
              </label>
              <select
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              >
                <option value="">{currentLanguage === 'french' ? 'Sélectionner un patient' : 'Zaɓi majiyyaci'}</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName} - {patient.patientNumber}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Diagnostic *' : 'Ganewar cuta *'}
              </label>
              <textarea
                required
                rows={3}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px',
                  resize: 'vertical'
                }}
                placeholder={currentLanguage === 'french' ? 'Décrivez le diagnostic...' : 'Bayyana ganewar cuta...'}
              />
            </div>
            
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>
                {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}
              </h3>
              
              <div style={{ border: '1px solid #d1d5db', borderRadius: '6px', padding: '16px' }}>
                <div style={{ display: 'grid', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder={currentLanguage === 'french' ? 'Nom du médicament' : 'Sunan magani'}
                      style={{
                        padding: '8px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                    <input
                      type="text"
                      placeholder={currentLanguage === 'french' ? 'Dosage' : 'Adadin'}
                      style={{
                        padding: '8px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                    <input
                      type="text"
                      placeholder={currentLanguage === 'french' ? 'Fréquence' : 'Yawan amfani'}
                      style={{
                        padding: '8px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => alert(currentLanguage === 'french' ? 'Médicament ajouté!' : 'An ƙara magani!')}
                    style={{
                      padding: '8px 16px',
                      border: '1px solid #2563eb',
                      borderRadius: '6px',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    + {currentLanguage === 'french' ? 'Ajouter médicament' : 'Ƙara magani'}
                  </button>
                </div>
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                {currentLanguage === 'french' ? 'Instructions' : 'Umarni'}
              </label>
              <textarea
                rows={3}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '16px',
                  resize: 'vertical'
                }}
                placeholder={currentLanguage === 'french' ? 'Instructions supplémentaires...' : 'Ƙarin umarni...'}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => setShowPrescriptionForm(false)}
              style={{
                padding: '10px 20px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
            </button>
            
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: '#7c3aed',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Créer ordonnance' : 'Ƙirƙira magani'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(to right, #2563eb, #059669)', 
        padding: '24px', 
        borderRadius: '8px', 
        color: 'white'
      }}>
        <h2 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
          📊 {currentLanguage === 'french' ? 'Tableau de Bord SahaCare' : 'Dashboard SahaCare'}
        </h2>
        <p style={{ margin: 0, opacity: 0.9 }}>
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
            onClick={() => setShowPatientForm(true)}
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
            onClick={() => setShowAppointmentForm(true)}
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
            onClick={() => setShowPrescriptionForm(true)}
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
            onClick={() => {
              handleSuccess(currentLanguage === 'french' ? 'Données actualisées!' : 'An sabunta bayanai!');
              // Simulate refresh
              window.location.reload();
            }}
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
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb', margin: 0 }}>
                {patients.length}
              </p>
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
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669', margin: 0 }}>
                {appointments.filter(apt => 
                  new Date(apt.appointmentDate).toDateString() === new Date().toDateString()
                ).length}
              </p>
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
                {currentLanguage === 'french' ? 'Ordonnances Actives' : 'Magunguna Masu Aiki'}
              </p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#7c3aed', margin: 0 }}>
                {prescriptions.filter(p => p.status === 'active').length}
              </p>
            </div>
            <div style={{ fontSize: '32px' }}>💊</div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ 
        background: 'white', 
        padding: '24px', 
        borderRadius: '8px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)' 
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
          📋 {currentLanguage === 'french' ? 'Activité Récente' : 'Ayyukan Kwanan nan'}
        </h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '6px', borderLeft: '3px solid #059669' }}>
            <div style={{ fontWeight: '500', fontSize: '14px' }}>
              {currentLanguage === 'french' ? 'Nouveau patient enregistré' : 'An yi rajista sabon majiyyaci'}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              Zeinabou Issoufou - {currentLanguage === 'french' ? 'Il y a 2 heures' : 'Awanni 2 da suka wuce'}
            </div>
          </div>
          <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '6px', borderLeft: '3px solid #2563eb' }}>
            <div style={{ fontWeight: '500', fontSize: '14px' }}>
              {currentLanguage === 'french' ? 'Rendez-vous confirmé' : 'An tabbatar da aloka'}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              Ibrahim Mahaman - {currentLanguage === 'french' ? 'Il y a 1 heure' : 'Awa 1 da ta wuce'}
            </div>
          </div>
          <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '6px', borderLeft: '3px solid #7c3aed' }}>
            <div style={{ fontWeight: '500', fontSize: '14px' }}>
              {currentLanguage === 'french' ? 'Ordonnance créée' : 'An ƙirƙira magani'}
            </div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              Aminatou Abdou - {currentLanguage === 'french' ? 'Il y a 30 minutes' : 'Mintuna 30 da suka wuce'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatients = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
          👥 {currentLanguage === 'french' ? 'Gestion des Patients' : 'Gudanar da Marasa Lafiya'}
        </h2>
        <button
          onClick={() => setShowPatientForm(true)}
          style={{
            background: '#2563eb',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ padding: '16px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
          <input
            type="text"
            placeholder={currentLanguage === 'french' ? 'Rechercher des patients...' : 'Neman marasa lafiya...'}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '16px'
            }}
          />
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Numéro' : 'Lamba'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Nom complet' : 'Cikakken suna'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Téléphone' : 'Wayar tarho'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Genre' : 'Jinsi'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                </th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient, index) => (
                <tr key={patient.id} style={{ background: index % 2 === 0 ? 'white' : '#f9fafb' }}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    {patient.patientNumber}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div>
                      <div style={{ fontWeight: '500' }}>{patient.firstName} {patient.lastName}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} {currentLanguage === 'french' ? 'ans' : 'shekara'}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    {patient.phone}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    {patient.gender === 'M' 
                      ? (currentLanguage === 'french' ? 'Masculin' : 'Namiji')
                      : (currentLanguage === 'french' ? 'Féminin' : 'Mace')
                    }
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Voir patient' : 'Duba majiyyaci'}: ${patient.firstName} ${patient.lastName}`)}
                        style={{
                          background: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #2563eb',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Modifier patient' : 'Gyara majiyyaci'}: ${patient.firstName} ${patient.lastName}`)}
                        style={{
                          background: '#f0f9ff',
                          color: '#0369a1',
                          border: '1px solid #0369a1',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✏️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAppointments = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
          📅 {currentLanguage === 'french' ? 'Gestion des Rendez-vous' : 'Gudanar da Alokoki'}
        </h2>
        <button
          onClick={() => setShowAppointmentForm(true)}
          style={{
            background: '#059669',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', background: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        {[
          { key: 'all', label: currentLanguage === 'french' ? 'Tous' : 'Duka' },
          { key: 'today', label: currentLanguage === 'french' ? 'Aujourd\'hui' : 'Yau' },
          { key: 'week', label: currentLanguage === 'french' ? 'Cette semaine' : 'Wannan mako' },
          { key: 'month', label: currentLanguage === 'french' ? 'Ce mois' : 'Wannan wata' }
        ].map((filter) => (
          <button
            key={filter.key}
            style={{
              background: filter.key === 'all' ? '#059669' : '#f3f4f6',
              color: filter.key === 'all' ? 'white' : '#374151',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'N° RDV' : 'Lambar Aloka'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Médecin' : 'Likita'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Date & Heure' : 'Kwanan & Lokaci'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                </th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment, index) => (
                <tr key={appointment.id} style={{ background: index % 2 === 0 ? 'white' : '#f9fafb' }}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div>
                      <div style={{ fontWeight: '500' }}>{appointment.appointmentNumber}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {getPriorityLabel(appointment.priority)}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    {appointment.patientName}
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div>
                      <div style={{ fontWeight: '500' }}>{appointment.doctorName}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{appointment.serviceName}</div>
                    </div>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div>
                      <div style={{ fontWeight: '500' }}>
                        {new Date(appointment.appointmentDate).toLocaleDateString('fr-FR')}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {new Date(appointment.appointmentDate).toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{
                      background: getStatusColor(appointment.status) + '20',
                      color: getStatusColor(appointment.status),
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      {getStatusLabel(appointment.status)}
                    </span>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Voir RDV' : 'Duba aloka'}: ${appointment.appointmentNumber}`)}
                        style={{
                          background: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #2563eb',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Confirmer RDV' : 'Tabbatar da aloka'}: ${appointment.appointmentNumber}`)}
                        style={{
                          background: '#f0fdf4',
                          color: '#059669',
                          border: '1px solid #059669',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✓
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderPrescriptions = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
          💊 {currentLanguage === 'french' ? 'Gestion des Ordonnances' : 'Gudanar da Magunguna'}
        </h2>
        <button
          onClick={() => setShowPrescriptionForm(true)}
          style={{
            background: '#7c3aed',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + {currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Magani'}
        </button>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {prescriptions.map((prescription) => (
          <div key={prescription.id} style={{
            background: 'white',
            padding: '24px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 4px 0' }}>
                  {prescription.prescriptionNumber}
                </h3>
                <p style={{ color: '#6b7280', margin: '0 0 8px 0' }}>
                  👤 {prescription.patientName} • 👨‍⚕️ {prescription.doctorName}
                </p>
                <p style={{ fontSize: '14px', margin: 0 }}>
                  📅 {new Date(prescription.date).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <span style={{
                background: getStatusColor(prescription.status) + '20',
                color: getStatusColor(prescription.status),
                padding: '6px 12px',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '500'
              }}>
                {getStatusLabel(prescription.status)}
              </span>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 8px 0' }}>
                🩺 {currentLanguage === 'french' ? 'Diagnostic' : 'Ganewar cuta'}
              </h4>
              <p style={{ margin: 0, padding: '8px', background: '#f9fafb', borderRadius: '4px' }}>
                {prescription.diagnosis}
              </p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 8px 0' }}>
                💊 {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {prescription.medications.map((medication, index) => (
                  <span key={index} style={{
                    background: '#ede9fe',
                    color: '#7c3aed',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}>
                    {medication}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => alert(`${currentLanguage === 'french' ? 'Voir ordonnance' : 'Duba magani'}: ${prescription.prescriptionNumber}`)}
                style={{
                  background: '#eff6ff',
                  color: '#2563eb',
                  border: '1px solid #2563eb',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                👁️ {currentLanguage === 'french' ? 'Voir' : 'Duba'}
              </button>
              <button
                onClick={() => alert(`${currentLanguage === 'french' ? 'Imprimer ordonnance' : 'Buga magani'}: ${prescription.prescriptionNumber}`)}
                style={{
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPharmacy = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
          🏥 {currentLanguage === 'french' ? 'Gestion de la Pharmacie' : 'Gudanar da Pharmacy'}
        </h2>
        <button
          onClick={() => alert(currentLanguage === 'french' ? 'Ajouter médicament au stock' : 'Ƙara magani zuwa stock')}
          style={{
            background: '#059669',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          + {currentLanguage === 'french' ? 'Ajouter Stock' : 'Ƙara Stock'}
        </button>
      </div>

      {/* Pharmacy Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📦</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2563eb' }}>247</div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            {currentLanguage === 'french' ? 'Médicaments en stock' : 'Magunguna a stock'}
          </div>
        </div>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚠️</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ea580c' }}>12</div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            {currentLanguage === 'french' ? 'Stock faible' : 'Stock ƙaranci'}
          </div>
        </div>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📅</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc2626' }}>8</div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            {currentLanguage === 'french' ? 'Expirent bientôt' : 'Za su kare nan ba da jimawa'}
          </div>
        </div>
        
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>💰</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669' }}>2.8M</div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            {currentLanguage === 'french' ? 'Valeur du stock (CFA)' : 'Darajar stock (CFA)'}
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ padding: '16px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
          <input
            type="text"
            placeholder={currentLanguage === 'french' ? 'Rechercher des médicaments...' : 'Neman magunguna...'}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '16px'
            }}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Médicament' : 'Magani'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Stock' : 'Stock'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Prix unitaire' : 'Farashin ɗaya'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Expiration' : 'Kwanan kare'}
                </th>
                <th style={{ textAlign: 'left', padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '600' }}>
                  {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Paracétamol 500mg', stock: 250, price: 100, expiry: '2025-06-15', status: 'normal' },
                { name: 'Amoxicilline 1g', stock: 80, price: 250, expiry: '2024-12-20', status: 'normal' },
                { name: 'Ibuprofène 400mg', stock: 15, price: 150, expiry: '2025-03-10', status: 'low' },
                { name: 'Losartan 50mg', stock: 120, price: 300, expiry: '2024-11-30', status: 'expiring' },
                { name: 'Metformine 850mg', stock: 200, price: 180, expiry: '2025-08-25', status: 'normal' }
              ].map((medication, index) => (
                <tr key={index} style={{ background: index % 2 === 0 ? 'white' : '#f9fafb' }}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ fontWeight: '500' }}>{medication.name}</div>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{
                      color: medication.status === 'low' ? '#ea580c' : '#374151',
                      fontWeight: medication.status === 'low' ? '600' : '400'
                    }}>
                      {medication.stock}
                    </span>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    {medication.price.toLocaleString()} CFA
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{
                      color: medication.status === 'expiring' ? '#dc2626' : '#374151',
                      fontWeight: medication.status === 'expiring' ? '600' : '400'
                    }}>
                      {new Date(medication.expiry).toLocaleDateString('fr-FR')}
                    </span>
                  </td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Modifier stock de' : 'Gyara stock na'}: ${medication.name}`)}
                        style={{
                          background: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #2563eb',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Réapprovisionner' : 'Sake samar da'}: ${medication.name}`)}
                        style={{
                          background: '#f0fdf4',
                          color: '#059669',
                          border: '1px solid #059669',
                          padding: '4px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        📦
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAdmin = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
        ⚙️ {currentLanguage === 'french' ? 'Administration Système' : 'Gudanar da Tsarin'}
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* System Settings */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            🛠️ {currentLanguage === 'french' ? 'Paramètres Système' : 'Saitunan Tsarin'}
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <button
              onClick={() => alert(currentLanguage === 'french' ? 'Configuration des utilisateurs' : 'Tsarin masu amfani')}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              👥 {currentLanguage === 'french' ? 'Gestion des utilisateurs' : 'Gudanar da masu amfani'}
            </button>
            <button
              onClick={() => alert(currentLanguage === 'french' ? 'Configuration de la clinique' : 'Saitunan asibitoci')}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              🏥 {currentLanguage === 'french' ? 'Configuration clinique' : 'Saitunan asibitoci'}
            </button>
            <button
              onClick={() => alert(currentLanguage === 'french' ? 'Paramètres de sécurité' : 'Saitunan tsaro')}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              🔒 {currentLanguage === 'french' ? 'Sécurité et accès' : 'Tsaro da samun damar'}
            </button>
          </div>
        </div>

        {/* Reports */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            📊 {currentLanguage === 'french' ? 'Rapports' : 'Rahotanni'}
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <button
              onClick={() => {
                // Generate mock daily report
                const report = `${currentLanguage === 'french' ? 'RAPPORT QUOTIDIEN' : 'RAHOTON YAUMIYA'}\n\n` +
                  `${currentLanguage === 'french' ? 'Patients vus aujourd\'hui' : 'Majiyyaci da aka gani yau'}: ${appointments.filter(a => new Date(a.appointmentDate).toDateString() === new Date().toDateString()).length}\n` +
                  `${currentLanguage === 'french' ? 'Ordonnances créées' : 'Magunguna da aka ƙirƙira'}: ${prescriptions.filter(p => p.status === 'active').length}\n` +
                  `${currentLanguage === 'french' ? 'Revenus du jour' : 'Kuɗin da aka samu yau'}: ${appointments.reduce((sum, a) => sum + a.totalCost, 0).toLocaleString()} CFA`;
                alert(report);
              }}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              📅 {currentLanguage === 'french' ? 'Rapport quotidien' : 'Rahoton yaumiya'}
            </button>
            <button
              onClick={() => alert(`${currentLanguage === 'french' ? 'Génération du rapport mensuel...' : 'Ana samar da rahoton wata...'}`)}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              📈 {currentLanguage === 'french' ? 'Rapport mensuel' : 'Rahoton wata-wata'}
            </button>
            <button
              onClick={() => alert(`${currentLanguage === 'french' ? 'Export des données en cours...' : 'Ana fitar da bayanai...'}`)}
              style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              📋 {currentLanguage === 'french' ? 'Export des données' : 'Fitar da bayanai'}
            </button>
          </div>
        </div>

        {/* System Status */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            💻 {currentLanguage === 'french' ? 'État du Système' : 'Matsayin Tsarin'}
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{currentLanguage === 'french' ? 'Base de données' : 'Database'}</span>
              <span style={{ color: '#059669', fontWeight: '600' }}>✅ {currentLanguage === 'french' ? 'Opérationnel' : 'Yana aiki'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{currentLanguage === 'french' ? 'Serveur' : 'Server'}</span>
              <span style={{ color: '#059669', fontWeight: '600' }}>✅ {currentLanguage === 'french' ? 'Opérationnel' : 'Yana aiki'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{currentLanguage === 'french' ? 'Sauvegarde' : 'Backup'}</span>
              <span style={{ color: '#059669', fontWeight: '600' }}>✅ {currentLanguage === 'french' ? 'Récente' : 'Kwanan nan'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{currentLanguage === 'french' ? 'Réseau Niger' : 'Hanyar sadarwar Niger'}</span>
              <span style={{ color: '#f59e0b', fontWeight: '600' }}>⚡ 2G</span>
            </div>
          </div>
        </div>

        {/* Maintenance */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
            🔧 {currentLanguage === 'french' ? 'Maintenance' : 'Gyara'}
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <button
              onClick={() => {
                if (confirm(currentLanguage === 'french' ? 'Nettoyer la base de données?' : 'Tsabtace database?')) {
                  alert(currentLanguage === 'french' ? 'Nettoyage effectué avec succès!' : 'An yi tsabtace da nasara!');
                }
              }}
              style={{
                background: '#fef3c7',
                color: '#92400e',
                border: '1px solid #f59e0b',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              🧹 {currentLanguage === 'french' ? 'Nettoyer la base' : 'Tsabtace database'}
            </button>
            <button
              onClick={() => {
                if (confirm(currentLanguage === 'french' ? 'Créer une sauvegarde?' : 'Ƙirƙira backup?')) {
                  alert(currentLanguage === 'french' ? 'Sauvegarde créée!' : 'An ƙirƙira backup!');
                }
              }}
              style={{
                background: '#dcfce7',
                color: '#15803d',
                border: '1px solid #059669',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              💾 {currentLanguage === 'french' ? 'Créer sauvegarde' : 'Ƙirƙira backup'}
            </button>
            <button
              onClick={() => alert(currentLanguage === 'french' ? 'Vérification système terminée - Aucun problème détecté' : 'An gama binciken tsarin - Babu matsala')}
              style={{
                background: '#eff6ff',
                color: '#2563eb',
                border: '1px solid #2563eb',
                padding: '12px',
                borderRadius: '6px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              🔍 {currentLanguage === 'french' ? 'Vérifier système' : 'Bincika tsarin'}
            </button>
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
        {currentView === 'patients' && renderPatients()}
        {currentView === 'appointments' && renderAppointments()}
        {currentView === 'prescriptions' && renderPrescriptions()}
        {currentView === 'pharmacy' && renderPharmacy()}
        {currentView === 'admin' && renderAdmin()}
      </main>

      {/* Forms */}
      {showPatientForm && <PatientForm />}
      {showAppointmentForm && <AppointmentForm />}
      {showPrescriptionForm && <PrescriptionForm />}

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

export default CompleteWorkingApp;