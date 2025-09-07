import React, { useState } from 'react';

interface Appointment {
  id: string;
  appointmentNumber: string;
  patientName: string;
  doctorName: string;
  serviceName: string;
  appointmentDate: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  totalCost: number;
  notes?: string;
}

const CleanApp: React.FC = () => {
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');

  // Real USSD appointments from today
  const [appointments] = useState<Appointment[]>([
    {
      id: 'ussd-001',
      appointmentNumber: 'USSD25001',
      patientName: 'Aissata Sow',
      doctorName: 'Dr. Ibrahim Mahamane',
      serviceName: 'Consultation générale',
      appointmentDate: '2025-09-04T09:00:00',
      status: 'confirmed',
      totalCost: 2500,
      notes: 'Rendez-vous via USSD *99# - Centre Santé Niamey'
    },
    {
      id: 'ussd-003',
      appointmentNumber: 'USSD25003',
      patientName: 'Aminata Diallo',
      doctorName: 'Dr. Amadou Garba',
      serviceName: 'Consultation générale',
      appointmentDate: '2025-09-04T14:00:00',
      status: 'confirmed',
      totalCost: 2500,
      notes: 'Rendez-vous via USSD *99# - Hôpital Maradi'
    },
    {
      id: 'ussd-002',
      appointmentNumber: 'USSD25002',
      patientName: 'Halima Ousmane',
      doctorName: 'Dr. Fatima Ousmane',
      serviceName: 'Consultation générale',
      appointmentDate: '2025-09-06T09:00:00',
      status: 'confirmed',
      totalCost: 2500,
      notes: 'Rendez-vous via USSD *99# en Hausa - Asibitin Zinder'
    },
    {
      id: 'ussd-004',
      appointmentNumber: 'USSD25004',
      patientName: 'Ibrahim Musa',
      doctorName: 'Dr. Mariama Souley',
      serviceName: 'Consultation générale',
      appointmentDate: '2025-09-06T11:00:00',
      status: 'confirmed',
      totalCost: 2500,
      notes: 'Rendez-vous via USSD *99# en Hausa - Asibitin Maradi'
    }
  ]);

  const todaysAppointments = appointments.filter(apt => 
    new Date(apt.appointmentDate).toDateString() === new Date().toDateString()
  );

  const upcomingAppointments = appointments.filter(apt => 
    new Date(apt.appointmentDate) > new Date() && 
    new Date(apt.appointmentDate).toDateString() !== new Date().toDateString()
  );

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8fafc',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: '#4f46e5',
        color: 'white',
        padding: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
              🏥 SahaCare Niger
            </h1>
            <p style={{ margin: '4px 0 0 0', opacity: 0.9, fontSize: '14px' }}>
              {currentLanguage === 'french' 
                ? 'Système de santé intégré avec USSD *99#' 
                : 'Tsarin kiwon lafiya tare da USSD *99#'
              }
            </p>
          </div>
          
          <button
            onClick={() => setCurrentLanguage(currentLanguage === 'french' ? 'hausa' : 'french')}
            style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '6px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            {currentLanguage === 'french' ? '🇳🇪 Hausa' : '🇫🇷 Français'}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        {/* Stats Dashboard */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '32px'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '36px', color: '#059669', fontWeight: '800', marginBottom: '8px' }}>
              {todaysAppointments.length}
            </div>
            <div style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
              {currentLanguage === 'french' ? "RDV Aujourd'hui" : 'Alokoki Yau'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '36px', color: '#2563eb', fontWeight: '800', marginBottom: '8px' }}>
              {upcomingAppointments.length}
            </div>
            <div style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
              {currentLanguage === 'french' ? 'À venir' : 'Masu zuwa'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '36px', color: '#7c3aed', fontWeight: '800', marginBottom: '8px' }}>
              {appointments.filter(a => a.status === 'confirmed').length}
            </div>
            <div style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
              {currentLanguage === 'french' ? 'Confirmés' : 'An tabbatar'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '36px', color: '#059669', fontWeight: '800', marginBottom: '8px' }}>
              2500
            </div>
            <div style={{ fontSize: '14px', color: '#374151', fontWeight: '600' }}>
              FCFA {currentLanguage === 'french' ? 'par consultation' : 'kowace shawarwari'}
            </div>
          </div>
        </div>

        {/* Today's Appointments */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '32px',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '24px',
            borderBottom: '1px solid #e5e7eb',
            backgroundColor: '#f8fafc'
          }}>
            <h2 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: '700',
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              📅 {currentLanguage === 'french' ? "Rendez-vous d'aujourd'hui" : 'Alokoki yau'}
              <span style={{
                backgroundColor: '#059669',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                {todaysAppointments.length}
              </span>
            </h2>
          </div>

          <div style={{ padding: '0' }}>
            {todaysAppointments.length === 0 ? (
              <div style={{ 
                padding: '40px', 
                textAlign: 'center', 
                color: '#6b7280' 
              }}>
                {currentLanguage === 'french' 
                  ? 'Aucun rendez-vous prévu aujourd\'hui' 
                  : 'Babu aloka da aka shirya a yau'
                }
              </div>
            ) : (
              todaysAppointments.map((appointment, index) => (
                <div
                  key={appointment.id}
                  style={{
                    padding: '20px 24px',
                    borderBottom: index < todaysAppointments.length - 1 ? '1px solid #e5e7eb' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '4px'
                    }}>
                      {appointment.patientName}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginBottom: '2px'
                    }}>
                      👨‍⚕️ {appointment.doctorName}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#059669',
                      fontWeight: '500'
                    }}>
                      📱 {appointment.notes?.split(' - ')[1] || 'Via USSD *99#'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: '#4f46e5',
                      marginBottom: '4px'
                    }}>
                      {formatTime(appointment.appointmentDate)}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#374151',
                      marginBottom: '2px'
                    }}>
                      {appointment.totalCost.toLocaleString()} FCFA
                    </div>
                    <span style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: '#dcfce7',
                      color: '#16a34a',
                      fontWeight: '500'
                    }}>
                      ✅ {currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '24px',
            borderBottom: '1px solid #e5e7eb',
            backgroundColor: '#f8fafc'
          }}>
            <h2 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: '700',
              color: '#374151',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              📆 {currentLanguage === 'french' ? 'Rendez-vous à venir' : 'Alokoki masu zuwa'}
              <span style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                {upcomingAppointments.length}
              </span>
            </h2>
          </div>

          <div style={{ padding: '0' }}>
            {upcomingAppointments.length === 0 ? (
              <div style={{ 
                padding: '40px', 
                textAlign: 'center', 
                color: '#6b7280' 
              }}>
                {currentLanguage === 'french' 
                  ? 'Aucun rendez-vous prévu' 
                  : 'Babu aloka da aka shirya'
                }
              </div>
            ) : (
              upcomingAppointments.map((appointment, index) => (
                <div
                  key={appointment.id}
                  style={{
                    padding: '20px 24px',
                    borderBottom: index < upcomingAppointments.length - 1 ? '1px solid #e5e7eb' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '4px'
                    }}>
                      {appointment.patientName}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginBottom: '2px'
                    }}>
                      👨‍⚕️ {appointment.doctorName}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#059669',
                      fontWeight: '500'
                    }}>
                      📱 {appointment.notes?.split(' - ')[1] || 'Via USSD *99#'}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#4f46e5',
                      marginBottom: '4px'
                    }}>
                      {formatDate(appointment.appointmentDate)}
                    </div>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '700',
                      color: '#4f46e5',
                      marginBottom: '4px'
                    }}>
                      {formatTime(appointment.appointmentDate)}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#374151',
                      marginBottom: '2px'
                    }}>
                      {appointment.totalCost.toLocaleString()} FCFA
                    </div>
                    <span style={{
                      fontSize: '12px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      backgroundColor: '#dcfce7',
                      color: '#16a34a',
                      fontWeight: '500'
                    }}>
                      ✅ {currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          padding: '24px',
          color: '#6b7280',
          fontSize: '14px'
        }}>
          <p style={{ margin: 0 }}>
            📱 {currentLanguage === 'french' 
              ? 'Tous les rendez-vous ont été pris via USSD *99#' 
              : 'Duk alokoki an yi ta hanyar USSD *99#'
            }
          </p>
          <p style={{ margin: '8px 0 0 0', fontWeight: '500' }}>
            🌍 SahaCare Niger - {currentLanguage === 'french' ? 'Santé accessible à tous' : 'Lafiya ga kowa da kowa'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CleanApp;