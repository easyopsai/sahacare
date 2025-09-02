import React, { useState, useEffect } from 'react';

// Enhanced interfaces with more features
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
  medicalHistory?: string;
  allergies?: string;
  lastVisit?: string;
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
  duration: number;
  notes?: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'appointment' | 'reminder' | 'meeting';
  color: string;
}

const EnhancedCompleteApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'pharmacy' | 'admin'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Enhanced mock data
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
      preferredLanguage: 'french',
      medicalHistory: 'Hypertension, Diabète type 2',
      allergies: 'Pénicilline',
      lastVisit: '2024-11-28'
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
      preferredLanguage: 'hausa',
      medicalHistory: 'Asthme',
      lastVisit: '2024-12-01'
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
      preferredLanguage: 'french',
      allergies: 'Aspirine',
      lastVisit: '2024-12-02'
    },
    {
      id: '4',
      patientNumber: 'PAT240004',
      firstName: 'Moussa',
      lastName: 'Garba',
      dateOfBirth: '1965-12-10',
      gender: 'M',
      phone: '+22791456789',
      emergencyContact: '+22791456780',
      address: 'Quartier Terminus, Niamey',
      preferredLanguage: 'hausa',
      medicalHistory: 'Hypertension, Arthrose',
      lastVisit: '2024-11-30'
    },
    {
      id: '5',
      patientNumber: 'PAT240005',
      firstName: 'Fatouma',
      lastName: 'Oumarou',
      dateOfBirth: '1990-05-25',
      gender: 'F',
      phone: '+22792567890',
      emergencyContact: '+22792567891',
      address: 'Quartier Yantala, Niamey',
      preferredLanguage: 'french',
      lastVisit: '2024-12-01'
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
      totalCost: 7500,
      duration: 30,
      notes: 'Suivi hypertension'
    },
    {
      id: '2',
      appointmentNumber: 'APT240002',
      patientName: 'Ibrahim Mahaman',
      doctorName: 'Dr. Fatima Ousmane',
      serviceName: 'Pneumologie',
      appointmentDate: '2024-12-03T14:30:00',
      status: 'scheduled',
      priority: 'high',
      totalCost: 12000,
      duration: 45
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
      totalCost: 15000,
      duration: 60
    },
    {
      id: '4',
      appointmentNumber: 'APT240004',
      patientName: 'Moussa Garba',
      doctorName: 'Dr. Mariama Souley',
      serviceName: 'Rhumatologie',
      appointmentDate: '2024-12-04T10:15:00',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 10000,
      duration: 45
    },
    {
      id: '5',
      appointmentNumber: 'APT240005',
      patientName: 'Fatouma Oumarou',
      doctorName: 'Dr. Abdoulaye Konta',
      serviceName: 'Gynécologie',
      appointmentDate: '2024-12-04T15:00:00',
      status: 'scheduled',
      priority: 'normal',
      totalCost: 8500,
      duration: 30
    }
  ]);

  // Calendar events from appointments
  const calendarEvents: CalendarEvent[] = appointments.map(apt => ({
    id: apt.id,
    title: `${apt.patientName} - ${apt.doctorName}`,
    date: apt.appointmentDate.split('T')[0],
    time: new Date(apt.appointmentDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    type: 'appointment' as const,
    color: apt.priority === 'urgent' ? '#dc2626' : apt.priority === 'high' ? '#ea580c' : '#059669'
  }));

  const handleSuccess = (message: string) => {
    alert(message);
  };

  const handlePrint = (type: string, data: any) => {
    // Enhanced print functionality
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert(currentLanguage === 'french' ? 'Veuillez autoriser les pop-ups pour imprimer' : 'Ka ba da izinin pop-ups don bugawa');
      return;
    }

    let content = '';
    const date = new Date().toLocaleDateString('fr-FR');

    switch (type) {
      case 'patient':
        content = `
          <html>
            <head>
              <title>Fiche Patient - SahaCare</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
                .section { margin-bottom: 20px; }
                .label { font-weight: bold; }
                .flag { font-size: 24px; }
              </style>
            </head>
            <body>
              <div class="header">
                <div class="flag">🇳🇪</div>
                <h1>SahaCare - ${currentLanguage === 'french' ? 'Fiche Patient' : 'Takardār Majiyyaci'}</h1>
                <p>${currentLanguage === 'french' ? 'Système de Santé du Niger' : 'Tsarin Lafiya na Niger'}</p>
              </div>
              
              <div class="section">
                <p><span class="label">${currentLanguage === 'french' ? 'Numéro Patient:' : 'Lambar Majiyyaci:'}</span> ${data.patientNumber}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Nom complet:' : 'Cikakken suna:'}</span> ${data.firstName} ${data.lastName}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Date de naissance:' : 'Ranar haihuwa:'}</span> ${new Date(data.dateOfBirth).toLocaleDateString('fr-FR')}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Genre:' : 'Jinsi:'}</span> ${data.gender === 'M' ? (currentLanguage === 'french' ? 'Masculin' : 'Namiji') : (currentLanguage === 'french' ? 'Féminin' : 'Mace')}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Téléphone:' : 'Wayar tarho:'}</span> ${data.phone}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Adresse:' : 'Adireshi:'}</span> ${data.address}</p>
                ${data.medicalHistory ? `<p><span class="label">${currentLanguage === 'french' ? 'Antécédents:' : 'Tarihin lafiya:'}</span> ${data.medicalHistory}</p>` : ''}
                ${data.allergies ? `<p><span class="label">${currentLanguage === 'french' ? 'Allergies:' : 'Abubuwan da suka cutar:'}</span> ${data.allergies}</p>` : ''}
              </div>
              
              <div style="margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px;">
                <p>${currentLanguage === 'french' ? 'Imprimé le' : 'An buga a'} ${date} - SahaCare Niger</p>
              </div>
            </body>
          </html>
        `;
        break;

      case 'appointment':
        content = `
          <html>
            <head>
              <title>Confirmation RDV - SahaCare</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; border-bottom: 2px solid #059669; padding-bottom: 20px; margin-bottom: 30px; }
                .appointment-info { background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0; }
                .label { font-weight: bold; }
                .flag { font-size: 24px; }
              </style>
            </head>
            <body>
              <div class="header">
                <div class="flag">🇳🇪</div>
                <h1>SahaCare - ${currentLanguage === 'french' ? 'Confirmation de Rendez-vous' : 'Tabbatarwar Aloka'}</h1>
              </div>
              
              <div class="appointment-info">
                <p><span class="label">${currentLanguage === 'french' ? 'N° RDV:' : 'Lambar Aloka:'}</span> ${data.appointmentNumber}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Patient:' : 'Majiyyaci:'}</span> ${data.patientName}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Médecin:' : 'Likita:'}</span> ${data.doctorName}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Service:' : 'Sabis:'}</span> ${data.serviceName}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Date et heure:' : 'Kwanan da lokaci:'}</span> ${new Date(data.appointmentDate).toLocaleString('fr-FR')}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Durée:' : 'Tsawon lokaci:'}</span> ${data.duration} ${currentLanguage === 'french' ? 'minutes' : 'mintuna'}</p>
                <p><span class="label">${currentLanguage === 'french' ? 'Coût:' : 'Farashi:'}</span> ${data.totalCost.toLocaleString()} CFA</p>
              </div>
              
              <div style="margin-top: 30px; padding: 15px; background: #fef3c7; border-radius: 8px;">
                <h3>${currentLanguage === 'french' ? 'Instructions importantes:' : 'Muhimman umarni:'}</h3>
                <ul>
                  <li>${currentLanguage === 'french' ? 'Arrivez 15 minutes avant l\'heure' : 'Ka zo mintuna 15 kafin lokaci'}</li>
                  <li>${currentLanguage === 'french' ? 'Apportez vos documents d\'identité' : 'Ka kawo takardun shaidar ka'}</li>
                  <li>${currentLanguage === 'french' ? 'En cas d\'empêchement, appelez 24h à l\'avance' : 'Idan ba za ka iya zuwa ba, ka kira awanni 24 da wuri'}</li>
                </ul>
              </div>
              
              <div style="margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px;">
                <p>${currentLanguage === 'french' ? 'Imprimé le' : 'An buga a'} ${date} - SahaCare Niger</p>
              </div>
            </body>
          </html>
        `;
        break;

      case 'daily_report':
        const todayAppointments = appointments.filter(apt => 
          new Date(apt.appointmentDate).toDateString() === new Date().toDateString()
        );
        content = `
          <html>
            <head>
              <title>Rapport Quotidien - SahaCare</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #e5e7eb; padding: 10px; text-align: left; }
                th { background-color: #f9fafb; }
                .stats { display: flex; justify-content: space-around; margin: 20px 0; }
                .stat { text-align: center; padding: 15px; background: #f0f9ff; border-radius: 8px; }
              </style>
            </head>
            <body>
              <div class="header">
                <div style="font-size: 24px;">🇳🇪</div>
                <h1>SahaCare - ${currentLanguage === 'french' ? 'Rapport Quotidien' : 'Rahoton Yaumiya'}</h1>
                <p>${date}</p>
              </div>
              
              <div class="stats">
                <div class="stat">
                  <h3>${todayAppointments.length}</h3>
                  <p>${currentLanguage === 'french' ? 'RDV Aujourd\'hui' : 'Alokoki Yau'}</p>
                </div>
                <div class="stat">
                  <h3>${patients.length}</h3>
                  <p>${currentLanguage === 'french' ? 'Total Patients' : 'Jimillar Majiyyaci'}</p>
                </div>
                <div class="stat">
                  <h3>${todayAppointments.reduce((sum, apt) => sum + apt.totalCost, 0).toLocaleString()}</h3>
                  <p>${currentLanguage === 'french' ? 'Revenus (CFA)' : 'Kudin da aka samu (CFA)'}</p>
                </div>
              </div>
              
              <h2>${currentLanguage === 'french' ? 'Rendez-vous d\'aujourd\'hui' : 'Alokoki na yau'}</h2>
              <table>
                <tr>
                  <th>${currentLanguage === 'french' ? 'Heure' : 'Lokaci'}</th>
                  <th>${currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}</th>
                  <th>${currentLanguage === 'french' ? 'Médecin' : 'Likita'}</th>
                  <th>${currentLanguage === 'french' ? 'Service' : 'Sabis'}</th>
                  <th>${currentLanguage === 'french' ? 'Statut' : 'Matsayi'}</th>
                </tr>
                ${todayAppointments.map(apt => `
                  <tr>
                    <td>${new Date(apt.appointmentDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td>${apt.patientName}</td>
                    <td>${apt.doctorName}</td>
                    <td>${apt.serviceName}</td>
                    <td>${apt.status}</td>
                  </tr>
                `).join('')}
              </table>
              
              <div style="margin-top: 40px; text-align: center; color: #6b7280; font-size: 12px;">
                <p>SahaCare - ${currentLanguage === 'french' ? 'Système de Santé du Niger' : 'Tsarin Lafiya na Niger'}</p>
              </div>
            </body>
          </html>
        `;
        break;
    }

    printWindow.document.write(content);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  // Enhanced Calendar Component
  const Calendar = () => {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    
    const getDaysInMonth = (date: Date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const daysInMonth = lastDay.getDate();
      const startingDayOfWeek = firstDay.getDay();
      
      const days = [];
      
      // Add empty cells for days before the first day of the month
      for (let i = 0; i < startingDayOfWeek; i++) {
        days.push(null);
      }
      
      // Add days of the month
      for (let day = 1; day <= daysInMonth; day++) {
        days.push(new Date(year, month, day));
      }
      
      return days;
    };

    const getEventsForDate = (date: Date) => {
      const dateStr = date.toISOString().split('T')[0];
      return calendarEvents.filter(event => event.date === dateStr);
    };

    const navigateMonth = (direction: 'prev' | 'next') => {
      const newMonth = new Date(currentMonth);
      if (direction === 'prev') {
        newMonth.setMonth(newMonth.getMonth() - 1);
      } else {
        newMonth.setMonth(newMonth.getMonth() + 1);
      }
      setCurrentMonth(newMonth);
    };

    const days = getDaysInMonth(currentMonth);
    const monthNames = currentLanguage === 'french' 
      ? ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
      : ['Janairu', 'Faburairu', 'Maris', 'Afirilu', 'Mayu', 'Yuni', 'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'];
    
    const dayNames = currentLanguage === 'french'
      ? ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
      : ['Lah', 'Lit', 'Tal', 'Lar', 'Alh', 'Jum', 'Asa'];

    return (
      <div style={{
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
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '800px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          {/* Calendar Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <button
              onClick={() => navigateMonth('prev')}
              style={{
                background: '#f3f4f6',
                border: 'none',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              ← 
            </button>
            
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
              📅 {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h2>
            
            <button
              onClick={() => navigateMonth('next')}
              style={{
                background: '#f3f4f6',
                border: 'none',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              →
            </button>
          </div>

          {/* Day Names */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '1px',
            marginBottom: '1px'
          }}>
            {dayNames.map(day => (
              <div key={day} style={{
                padding: '12px',
                background: '#f9fafb',
                textAlign: 'center',
                fontWeight: '600',
                fontSize: '14px',
                color: '#6b7280'
              }}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '1px',
            background: '#e5e7eb'
          }}>
            {days.map((day, index) => {
              const events = day ? getEventsForDate(day) : [];
              const isToday = day && day.toDateString() === new Date().toDateString();
              
              return (
                <div
                  key={index}
                  style={{
                    minHeight: '80px',
                    background: day ? 'white' : '#f9fafb',
                    padding: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: day ? 'pointer' : 'default',
                    border: isToday ? '2px solid #2563eb' : 'none'
                  }}
                  onClick={() => {
                    if (day && events.length > 0) {
                      alert(`${events.length} ${currentLanguage === 'french' ? 'événement(s) ce jour' : 'al\'amura a wannan rana'}`);
                    }
                  }}
                >
                  {day && (
                    <>
                      <div style={{
                        fontSize: '16px',
                        fontWeight: isToday ? 'bold' : 'normal',
                        color: isToday ? '#2563eb' : '#374151',
                        marginBottom: '4px'
                      }}>
                        {day.getDate()}
                      </div>
                      
                      {events.slice(0, 2).map(event => (
                        <div
                          key={event.id}
                          style={{
                            fontSize: '10px',
                            padding: '2px 4px',
                            borderRadius: '3px',
                            backgroundColor: event.color + '20',
                            color: event.color,
                            marginBottom: '2px',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {event.time} {event.title}
                        </div>
                      ))}
                      
                      {events.length > 2 && (
                        <div style={{ fontSize: '10px', color: '#6b7280', fontStyle: 'italic' }}>
                          +{events.length - 2} {currentLanguage === 'french' ? 'plus' : 'karin'}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Calendar Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
            <button
              onClick={() => setShowCalendar(false)}
              style={{
                padding: '10px 20px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            >
              {currentLanguage === 'french' ? 'Fermer' : 'Rufe'}
            </button>
            
            <button
              onClick={() => setShowAppointmentForm(true)}
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: '#059669',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              + {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Enhanced Patient Form with validation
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
        borderRadius: '12px',
        padding: '32px',
        maxWidth: '700px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          👤 {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
          <button
            onClick={() => handlePrint('patient', { patientNumber: 'PAT240006', firstName: 'Test', lastName: 'Patient', dateOfBirth: '1990-01-01', gender: 'M', phone: '+22790000000', address: 'Test Address' })}
            style={{
              marginLeft: 'auto',
              background: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '6px 12px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Aperçu' : 'Duba'}
          </button>
        </h2>
        
        <form onSubmit={(e) => {
          e.preventDefault();
          handleSuccess(currentLanguage === 'french' ? 'Patient enregistré avec succès!' : 'An yi rajista majiyyaci da nasara!');
          setShowPatientForm(false);
        }}>
          <div style={{ display: 'grid', gap: '20px' }}>
            {/* Basic Information */}
            <div style={{ background: '#f9fafb', padding: '16px', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                📋 {currentLanguage === 'french' ? 'Informations de base' : 'Asalin bayanai'}
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Prénom *' : 'Suna na farko *'}
                  </label>
                  <input
                    type="text"
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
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
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Date de naissance *' : 'Ranar haihuwa *'}
                  </label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().split('T')[0]}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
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
                      padding: '10px 12px',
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
            </div>

            {/* Contact Information */}
            <div style={{ background: '#f0f9ff', padding: '16px', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                📞 {currentLanguage === 'french' ? 'Informations de contact' : 'Bayanan tuntuɓa'}
              </h3>
              
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Téléphone *' : 'Wayar tarho *'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+227XXXXXXXX"
                    pattern="^\+227[0-9]{8}$"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Contact d\'urgence' : 'Lambar gaggawa'}
                  </label>
                  <input
                    type="tel"
                    placeholder="+227XXXXXXXX"
                    pattern="^\+227[0-9]{8}$"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Adresse complète' : 'Cikakken adireshi'}
                  </label>
                  <textarea
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      resize: 'vertical'
                    }}
                    placeholder={currentLanguage === 'french' ? 'Quartier, Ville, Région...' : 'Unguwa, Gari, Yanki...'}
                  />
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div style={{ background: '#fef2f2', padding: '16px', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>
                🩺 {currentLanguage === 'french' ? 'Informations médicales' : 'Bayanan lafiya'}
              </h3>
              
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Antécédents médicaux' : 'Tarihin lafiya'}
                  </label>
                  <textarea
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      resize: 'vertical'
                    }}
                    placeholder={currentLanguage === 'french' ? 'Maladies chroniques, opérations...' : 'Cututtukan da ba su warke ba, tiyata...'}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Allergies connues' : 'Abubuwan da suka cutar'}
                  </label>
                  <textarea
                    rows={2}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px',
                      resize: 'vertical'
                    }}
                    placeholder={currentLanguage === 'french' ? 'Médicaments, aliments...' : 'Magunguna, abinci...'}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '4px' }}>
                    {currentLanguage === 'french' ? 'Langue préférée *' : 'Harshen da aka fi so *'}
                  </label>
                  <select
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '16px'
                    }}
                  >
                    <option value="french">🇫🇷 Français</option>
                    <option value="hausa">🏴 Haoussa</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
            <button
              type="button"
              onClick={() => setShowPatientForm(false)}
              style={{
                padding: '12px 24px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                backgroundColor: 'white',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              {currentLanguage === 'french' ? 'Annuler' : 'Soke'}
            </button>
            
            <button
              type="submit"
              style={{
                padding: '12px 24px',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: '#2563eb',
                color: 'white',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '500'
              }}
            >
              ✅ {currentLanguage === 'french' ? 'Enregistrer Patient' : 'Rubuta Majiyyaci'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Rest of the component continues with enhanced dashboard...
  const renderDashboard = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      {/* Header with Calendar Button */}
      <div style={{ 
        background: 'linear-gradient(135deg, #2563eb 0%, #059669 100%)', 
        padding: '24px', 
        borderRadius: '12px', 
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '200px',
          height: '200px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '150px',
          height: '150px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%'
        }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
                📊 {currentLanguage === 'french' ? 'Tableau de Bord SahaCare' : 'Dashboard SahaCare'}
              </h2>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '16px' }}>
                🇳🇪 {currentLanguage === 'french' 
                  ? 'Système de santé pour toutes les régions du Niger'
                  : 'Tsarin lafiya na dukkan yankuna na Niger'
                }
              </p>
            </div>
            
            <button
              onClick={() => setShowCalendar(true)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                padding: '12px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                backdropFilter: 'blur(10px)'
              }}
            >
              📅 {currentLanguage === 'french' ? 'Calendrier' : 'Kalandar'}
            </button>
          </div>
          
          <div style={{ fontSize: '14px', opacity: 0.8 }}>
            {currentLanguage === 'french' ? 'Dernière mise à jour:' : 'Sabuntawa ta ƙarshe:'} {new Date().toLocaleString('fr-FR')}
          </div>
        </div>
      </div>

      {/* Enhanced Stats with Charts */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
        gap: '24px' 
      }}>
        <div style={{ 
          background: 'white', 
          padding: '24px', 
          borderRadius: '12px', 
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          border: '1px solid #e5e7eb',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '4px',
            height: '100%',
            background: 'linear-gradient(to bottom, #2563eb, #3b82f6)'
          }} />
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {currentLanguage === 'french' ? 'Total Patients' : 'Jimillar Marasa Lafiya'}
              </p>
              <p style={{ fontSize: '36px', fontWeight: '800', color: '#2563eb', margin: '0 0 4px 0' }}>
                {patients.length}
              </p>
              <p style={{ fontSize: '12px', color: '#059669', margin: 0 }}>
                ↗️ +12% {currentLanguage === 'french' ? 'ce mois' : 'wannan wata'}
              </p>
            </div>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px'
            }}>
              👥
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'white', 
          padding: '24px', 
          borderRadius: '12px', 
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          border: '1px solid #e5e7eb',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '4px',
            height: '100%',
            background: 'linear-gradient(to bottom, #059669, #10b981)'
          }} />
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {currentLanguage === 'french' ? 'RDV Aujourd\'hui' : 'Alokoki Yau'}
              </p>
              <p style={{ fontSize: '36px', fontWeight: '800', color: '#059669', margin: '0 0 4px 0' }}>
                {appointments.filter(apt => 
                  new Date(apt.appointmentDate).toDateString() === new Date().toDateString()
                ).length}
              </p>
              <p style={{ fontSize: '12px', color: '#2563eb', margin: 0 }}>
                📅 {appointments.filter(apt => apt.status === 'confirmed').length} {currentLanguage === 'french' ? 'confirmés' : 'an tabbatar'}
              </p>
            </div>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px'
            }}>
              📅
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'white', 
          padding: '24px', 
          borderRadius: '12px', 
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
          border: '1px solid #e5e7eb',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '4px',
            height: '100%',
            background: 'linear-gradient(to bottom, #7c3aed, #8b5cf6)'
          }} />
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {currentLanguage === 'french' ? 'Revenus Mensuel' : 'Kudin Wata'}
              </p>
              <p style={{ fontSize: '36px', fontWeight: '800', color: '#7c3aed', margin: '0 0 4px 0' }}>
                {appointments.reduce((sum, apt) => sum + apt.totalCost, 0).toLocaleString()}
              </p>
              <p style={{ fontSize: '12px', color: '#059669', margin: 0 }}>
                💰 CFA
              </p>
            </div>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'linear-gradient(135deg, #faf5ff, #f3e8ff)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px'
            }}>
              💰
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Quick Actions */}
      <div style={{ 
        background: 'white', 
        padding: '32px', 
        borderRadius: '12px', 
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ⚡ {currentLanguage === 'french' ? 'Actions Rapides' : 'Ayyukan Gaggawa'}
          <button
            onClick={() => handlePrint('daily_report', {})}
            style={{
              marginLeft: 'auto',
              background: '#f0f9ff',
              border: '1px solid #2563eb',
              color: '#2563eb',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Rapport du jour' : 'Rahoton yau'}
          </button>
        </h3>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '20px' 
        }}>
          <button 
            onClick={() => setShowPatientForm(true)}
            style={{
              background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
              color: '#1e40af',
              border: 'none',
              padding: '24px',
              borderRadius: '12px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.2s',
              boxShadow: '0 2px 4px rgba(59, 130, 246, 0.1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0px)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(59, 130, 246, 0.1)';
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>👤</div>
            {currentLanguage === 'french' ? 'Nouveau Patient' : 'Sabon Majiyyaci'}
            <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
              {currentLanguage === 'french' ? 'Enregistrer un patient' : 'Yi rajista majiyyaci'}
            </div>
          </button>
          
          <button 
            onClick={() => setShowAppointmentForm(true)}
            style={{
              background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
              color: '#166534',
              border: 'none',
              padding: '24px',
              borderRadius: '12px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.2s',
              boxShadow: '0 2px 4px rgba(34, 197, 94, 0.1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(34, 197, 94, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0px)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(34, 197, 94, 0.1)';
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📅</div>
            {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
            <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
              {currentLanguage === 'french' ? 'Programmer un rendez-vous' : 'Shirya aloka'}
            </div>
          </button>
          
          <button 
            onClick={() => setShowPrescriptionForm(true)}
            style={{
              background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
              color: '#6b21a8',
              border: 'none',
              padding: '24px',
              borderRadius: '12px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.2s',
              boxShadow: '0 2px 4px rgba(124, 58, 237, 0.1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0px)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(124, 58, 237, 0.1)';
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>💊</div>
            {currentLanguage === 'french' ? 'Ordonnance' : 'Magani'}
            <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
              {currentLanguage === 'french' ? 'Créer une prescription' : 'Ƙirƙira magani'}
            </div>
          </button>
          
          <button 
            onClick={() => setShowCalendar(true)}
            style={{
              background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)',
              color: '#c2410c',
              border: 'none',
              padding: '24px',
              borderRadius: '12px',
              cursor: 'pointer',
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '600',
              transition: 'all 0.2s',
              boxShadow: '0 2px 4px rgba(234, 88, 12, 0.1)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(234, 88, 12, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0px)';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(234, 88, 12, 0.1)';
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📅</div>
            {currentLanguage === 'french' ? 'Calendrier' : 'Kalandar'}
            <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
              {currentLanguage === 'french' ? 'Voir le planning' : 'Duba shirin aiki'}
            </div>
          </button>
        </div>
      </div>

      {/* Today's Schedule */}
      <div style={{ 
        background: 'white', 
        padding: '32px', 
        borderRadius: '12px', 
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🗓️ {currentLanguage === 'french' ? 'Planning d\'aujourd\'hui' : 'Shirin aikin yau'}
          <span style={{ 
            background: '#dbeafe', 
            color: '#1d4ed8', 
            padding: '4px 12px', 
            borderRadius: '12px', 
            fontSize: '14px', 
            fontWeight: '500' 
          }}>
            {appointments.filter(apt => new Date(apt.appointmentDate).toDateString() === new Date().toDateString()).length}
          </span>
        </h3>
        
        <div style={{ display: 'grid', gap: '16px' }}>
          {appointments
            .filter(apt => new Date(apt.appointmentDate).toDateString() === new Date().toDateString())
            .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
            .map((appointment) => (
              <div key={appointment.id} style={{
                padding: '20px',
                background: appointment.priority === 'urgent' ? '#fef2f2' : '#f9fafb',
                borderRadius: '12px',
                border: `1px solid ${appointment.priority === 'urgent' ? '#fecaca' : '#e5e7eb'}`,
                borderLeft: `4px solid ${appointment.priority === 'urgent' ? '#dc2626' : appointment.priority === 'high' ? '#ea580c' : '#059669'}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <div style={{ 
                        fontSize: '18px', 
                        fontWeight: '600',
                        color: '#1f2937'
                      }}>
                        {new Date(appointment.appointmentDate).toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                      <span style={{
                        background: appointment.priority === 'urgent' ? '#dc2626' : appointment.priority === 'high' ? '#ea580c' : '#059669',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        {appointment.priority === 'urgent' ? '🚨 URGENT' : appointment.priority === 'high' ? '⚠️ PRIORITÉ' : '✅ NORMAL'}
                      </span>
                    </div>
                    
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '16px', fontWeight: '500', color: '#1f2937', marginBottom: '4px' }}>
                        👤 {appointment.patientName}
                      </div>
                      <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '2px' }}>
                        👨‍⚕️ {appointment.doctorName} • {appointment.serviceName}
                      </div>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>
                        ⏱️ {appointment.duration} {currentLanguage === 'french' ? 'minutes' : 'mintuna'} • 💰 {appointment.totalCost.toLocaleString()} CFA
                      </div>
                    </div>
                    
                    {appointment.notes && (
                      <div style={{ 
                        fontSize: '14px', 
                        color: '#4b5563',
                        padding: '8px 12px',
                        background: 'rgba(59, 130, 246, 0.1)',
                        borderRadius: '6px',
                        fontStyle: 'italic'
                      }}>
                        📝 {appointment.notes}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                    <button
                      onClick={() => handlePrint('appointment', appointment)}
                      style={{
                        background: '#f0f9ff',
                        color: '#2563eb',
                        border: '1px solid #2563eb',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      🖨️
                    </button>
                    
                    <button
                      onClick={() => alert(`${currentLanguage === 'french' ? 'Confirmer RDV' : 'Tabbatar da aloka'}: ${appointment.appointmentNumber}`)}
                      style={{
                        background: appointment.status === 'confirmed' ? '#f0fdf4' : '#fef3c7',
                        color: appointment.status === 'confirmed' ? '#059669' : '#d97706',
                        border: `1px solid ${appointment.status === 'confirmed' ? '#059669' : '#d97706'}`,
                        padding: '8px 12px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      {appointment.status === 'confirmed' ? '✅' : '⏳'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
        
        {appointments.filter(apt => new Date(apt.appointmentDate).toDateString() === new Date().toDateString()).length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px', 
            color: '#6b7280' 
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏖️</div>
            <div style={{ fontSize: '18px', fontWeight: '500' }}>
              {currentLanguage === 'french' ? 'Aucun rendez-vous prévu aujourd\'hui' : 'Babu alokoki a yau'}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Keep all other sections from CompleteWorkingApp but enhance them
  const renderPatients = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          👥 {currentLanguage === 'french' ? 'Gestion des Patients' : 'Gudanar da Marasa Lafiya'}
          <span style={{ 
            background: '#dbeafe', 
            color: '#1d4ed8', 
            padding: '6px 12px', 
            borderRadius: '20px', 
            fontSize: '16px', 
            fontWeight: '500' 
          }}>
            {patients.length}
          </span>
        </h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => handlePrint('daily_report', {})}
            style={{
              background: '#f3f4f6',
              border: '1px solid #d1d5db',
              color: '#374151',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Rapport' : 'Rahoto'}
          </button>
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
      </div>

      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <div style={{ padding: '20px', background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder={currentLanguage === 'french' ? '🔍 Rechercher des patients...' : '🔍 Neman marasa lafiya...'}
              style={{
                flex: 1,
                padding: '12px 16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            <select style={{
              padding: '12px 16px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '16px'
            }}>
              <option value="">{currentLanguage === 'french' ? 'Tous' : 'Duka'}</option>
              <option value="M">{currentLanguage === 'french' ? 'Masculin' : 'Namiji'}</option>
              <option value="F">{currentLanguage === 'french' ? 'Féminin' : 'Mace'}</option>
            </select>
          </div>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #e5e7eb', fontWeight: '600', fontSize: '14px' }}>
                  {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #e5e7eb', fontWeight: '600', fontSize: '14px' }}>
                  {currentLanguage === 'french' ? 'Contact' : 'Tuntuɓa'}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid #e5e7eb', fontWeight: '600', fontSize: '14px' }}>
                  {currentLanguage === 'french' ? 'Dernière visite' : 'Ziyara ta ƙarshe'}
                </th>
                <th style={{ textAlign: 'center', padding: '16px', borderBottom: '1px solid #e5e7eb', fontWeight: '600', fontSize: '14px' }}>
                  {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                </th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient, index) => (
                <tr key={patient.id} style={{ 
                  background: index % 2 === 0 ? 'white' : '#f9fafb',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: patient.gender === 'M' ? '#dbeafe' : '#fce7f3',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px'
                      }}>
                        {patient.gender === 'M' ? '👨' : '👩'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '16px', color: '#1f2937' }}>
                          {patient.firstName} {patient.lastName}
                        </div>
                        <div style={{ fontSize: '14px', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>🆔 {patient.patientNumber}</span>
                          <span>•</span>
                          <span>{new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} {currentLanguage === 'french' ? 'ans' : 'shekara'}</span>
                          {patient.preferredLanguage === 'hausa' && <span style={{ fontSize: '12px' }}>🏴</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div>
                      <div style={{ fontWeight: '500', marginBottom: '4px' }}>{patient.phone}</div>
                      <div style={{ fontSize: '14px', color: '#6b7280', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        📍 {patient.address}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontSize: '14px', color: '#6b7280' }}>
                      {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString('fr-FR') : 
                        (currentLanguage === 'french' ? 'Jamais' : 'Ba a taɓa ba')}
                    </div>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Voir patient' : 'Duba majiyyaci'}: ${patient.firstName} ${patient.lastName}`)}
                        style={{
                          background: '#f0f9ff',
                          color: '#2563eb',
                          border: '1px solid #2563eb',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => handlePrint('patient', patient)}
                        style={{
                          background: '#f9fafb',
                          color: '#374151',
                          border: '1px solid #d1d5db',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        🖨️
                      </button>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Modifier patient' : 'Gyara majiyyaci'}: ${patient.firstName} ${patient.lastName}`)}
                        style={{
                          background: '#f0f9ff',
                          color: '#0369a1',
                          border: '1px solid #0369a1',
                          padding: '6px 12px',
                          borderRadius: '6px',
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
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          📅 {currentLanguage === 'french' ? 'Rendez-vous' : 'Alokoki'}
          <span style={{ 
            background: '#dcfce7', 
            color: '#15803d', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '14px', 
            fontWeight: '600' 
          }}>
            {appointments.length}
          </span>
        </h2>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowCalendar(true)}
            style={{
              background: '#059669',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            📅 {currentLanguage === 'french' ? 'Calendrier' : 'Kalanda'}
          </button>
          
          <button
            onClick={() => setShowAppointmentForm(true)}
            style={{
              background: '#2563eb',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            ➕ {currentLanguage === 'french' ? 'Nouveau RDV' : 'Sabon Aloka'}
          </button>
          
          <button
            onClick={() => window.print()}
            style={{
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px' 
      }}>
        {[
          { 
            label: currentLanguage === 'french' ? "Aujourd'hui" : 'Yau',
            count: appointments.filter(a => a.appointmentDate.startsWith('2024-12-02')).length,
            color: '#2563eb',
            icon: '📅'
          },
          {
            label: currentLanguage === 'french' ? 'Cette semaine' : 'Wannan mako',
            count: appointments.filter(a => a.status === 'scheduled').length,
            color: '#059669',
            icon: '⏰'
          },
          {
            label: currentLanguage === 'french' ? 'Urgents' : 'Gaggawa',
            count: appointments.filter(a => a.priority === 'urgent').length,
            color: '#dc2626',
            icon: '🚨'
          },
          {
            label: currentLanguage === 'french' ? 'Confirmés' : 'An tabbatar',
            count: appointments.filter(a => a.status === 'confirmed').length,
            color: '#7c3aed',
            icon: '✅'
          }
        ].map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${stat.color}`,
            transition: 'transform 0.2s',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
                  {stat.label}
                </p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: stat.color, margin: 0 }}>
                  {stat.count}
                </p>
              </div>
              <div style={{ fontSize: '32px' }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Appointments List */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>
            {currentLanguage === 'french' ? 'Liste des Rendez-vous' : 'Jerin Alokoki'}
          </h3>
        </div>
        
        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'N° RDV' : 'Lambar Aloka'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Patient' : 'Majiyyaci'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Service' : 'Sabis'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Date & Heure' : 'Kwana da Lokaci'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                </th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment, index) => (
                <tr key={appointment.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151', fontWeight: '600' }}>
                    {appointment.appointmentNumber}
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                    <div>
                      <div style={{ fontWeight: '600' }}>{appointment.patientName}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{appointment.doctorName}</div>
                    </div>
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                    {appointment.serviceName}
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                    <div>
                      <div>{new Date(appointment.appointmentDate).toLocaleDateString('fr-FR')}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        {new Date(appointment.appointmentDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        {appointment.priority === 'urgent' && ' 🚨'}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: appointment.status === 'completed' ? '#dcfce7' : 
                                appointment.status === 'confirmed' ? '#dbeafe' : 
                                appointment.status === 'cancelled' ? '#fef2f2' : '#fff7ed',
                      color: appointment.status === 'completed' ? '#15803d' : 
                            appointment.status === 'confirmed' ? '#1d4ed8' : 
                            appointment.status === 'cancelled' ? '#dc2626' : '#ea580c'
                    }}>
                      {appointment.status === 'completed' ? (currentLanguage === 'french' ? 'Terminé' : 'An gama') :
                      appointment.status === 'confirmed' ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar') :
                      appointment.status === 'cancelled' ? (currentLanguage === 'french' ? 'Annulé' : 'An soke') :
                      (currentLanguage === 'french' ? 'Programmé' : 'An shirya')}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Voir' : 'Duba'} ${appointment.appointmentNumber}`)}
                        style={{
                          padding: '6px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          background: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        👁️ {currentLanguage === 'french' ? 'Voir' : 'Duba'}
                      </button>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Modifier' : 'Gyara'} ${appointment.appointmentNumber}`)}
                        style={{
                          padding: '6px 12px',
                          border: 'none',
                          borderRadius: '6px',
                          background: '#059669',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✏️ {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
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
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          💊 {currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna'}
          <span style={{ 
            background: '#faf5ff', 
            color: '#7c3aed', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '14px', 
            fontWeight: '600' 
          }}>
            89
          </span>
        </h2>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowPrescriptionForm(true)}
            style={{
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            ➕ {currentLanguage === 'french' ? 'Nouvelle Ordonnance' : 'Sabon Magani'}
          </button>
          
          <button
            onClick={() => window.print()}
            style={{
              background: '#059669',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Imprimer Liste' : 'Buga Jeri'}
          </button>
        </div>
      </div>

      {/* Prescription Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px' 
      }}>
        {[
          { 
            label: currentLanguage === 'french' ? "Aujourd'hui" : 'Yau',
            count: 12,
            color: '#7c3aed',
            icon: '💊'
          },
          {
            label: currentLanguage === 'french' ? 'En attente' : 'Ana jira',
            count: 23,
            color: '#ea580c',
            icon: '⏳'
          },
          {
            label: currentLanguage === 'french' ? 'Dispensées' : 'An bayar',
            count: 54,
            color: '#059669',
            icon: '✅'
          },
          {
            label: currentLanguage === 'french' ? 'Total du mois' : 'Jimillar wata',
            count: 89,
            color: '#2563eb',
            icon: '📊'
          }
        ].map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${stat.color}`,
            transition: 'transform 0.2s',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
                  {stat.label}
                </p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: stat.color, margin: 0 }}>
                  {stat.count}
                </p>
              </div>
              <div style={{ fontSize: '32px' }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Prescriptions */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>
            {currentLanguage === 'french' ? 'Ordonnances Récentes' : 'Magunguna Na Kwanan Nan'}
          </h3>
        </div>
        
        <div style={{ padding: '20px' }}>
          {[
            {
              id: 'PRE240001',
              patient: 'Aminatou Abdou',
              doctor: 'Dr. Mamadou Diallo',
              date: '2024-12-02 14:30',
              medications: ['Paracétamol 500mg', 'Amoxicilline 250mg'],
              status: 'pending'
            },
            {
              id: 'PRE240002',
              patient: 'Ibrahim Mahaman',
              doctor: 'Dr. Fatima Ousmane',
              date: '2024-12-02 11:15',
              medications: ['Salbutamol inhaleur', 'Prednisolone 5mg'],
              status: 'dispensed'
            },
            {
              id: 'PRE240003',
              patient: 'Zeinabou Issoufou',
              doctor: 'Dr. Ali Hassan',
              date: '2024-12-01 16:45',
              medications: ['Metformine 500mg', 'Glibenclamide 5mg'],
              status: 'dispensed'
            }
          ].map((prescription) => (
            <div key={prescription.id} style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '16px',
              transition: 'box-shadow 0.2s'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', margin: '0 0 4px 0', color: '#374151' }}>
                    {prescription.id}
                  </h4>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 4px 0' }}>
                    👤 {prescription.patient}
                  </p>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
                    👨‍⚕️ {prescription.doctor}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
                    📅 {prescription.date}
                  </p>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    background: prescription.status === 'dispensed' ? '#dcfce7' : '#fff7ed',
                    color: prescription.status === 'dispensed' ? '#15803d' : '#ea580c'
                  }}>
                    {prescription.status === 'dispensed' 
                      ? (currentLanguage === 'french' ? 'Dispensée' : 'An bayar')
                      : (currentLanguage === 'french' ? 'En attente' : 'Ana jira')
                    }
                  </span>
                </div>
              </div>
              
              <div style={{ marginBottom: '12px' }}>
                <p style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 8px 0', color: '#374151' }}>
                  💊 {currentLanguage === 'french' ? 'Médicaments' : 'Magunguna'}:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {prescription.medications.map((med, index) => (
                    <span key={index} style={{
                      background: '#f3f4f6',
                      color: '#374151',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      {med}
                    </span>
                  ))}
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => alert(`${currentLanguage === 'french' ? 'Voir' : 'Duba'} ${prescription.id}`)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  👁️ {currentLanguage === 'french' ? 'Voir' : 'Duba'}
                </button>
                <button
                  onClick={() => window.print()}
                  style={{
                    padding: '6px 12px',
                    border: 'none',
                    borderRadius: '6px',
                    background: '#7c3aed',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  🖨️ {currentLanguage === 'french' ? 'Imprimer' : 'Buga'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPharmacy = () => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          🏥 {currentLanguage === 'french' ? 'Gestion Pharmacie' : 'Gudanar da Pharmacy'}
          <span style={{ 
            background: '#dcfce7', 
            color: '#15803d', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '14px', 
            fontWeight: '600' 
          }}>
            234 {currentLanguage === 'french' ? 'produits' : 'kayayyaki'}
          </span>
        </h2>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => alert(currentLanguage === 'french' ? 'Ajouter stock' : 'Kara kayayyaki')}
            style={{
              background: '#059669',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            ➕ {currentLanguage === 'french' ? 'Ajouter Stock' : 'Kara Kayayyaki'}
          </button>
          
          <button
            onClick={() => window.print()}
            style={{
              background: '#2563eb',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Rapport Stock' : 'Rahoton Kayayyaki'}
          </button>
        </div>
      </div>

      {/* Inventory Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px' 
      }}>
        {[
          { 
            label: currentLanguage === 'french' ? 'Stock faible' : 'Kayayyaki kadan',
            count: 12,
            color: '#dc2626',
            icon: '⚠️'
          },
          {
            label: currentLanguage === 'french' ? 'Expirant bientôt' : 'Za su kare',
            count: 8,
            color: '#ea580c',
            icon: '📅'
          },
          {
            label: currentLanguage === 'french' ? 'En stock' : 'Akwai',
            count: 214,
            color: '#059669',
            icon: '📦'
          },
          {
            label: currentLanguage === 'french' ? 'Valeur totale' : 'Jimillar daraja',
            count: '2.4M',
            color: '#2563eb',
            icon: '💰'
          }
        ].map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${stat.color}`,
            transition: 'transform 0.2s',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
                  {stat.label}
                </p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: stat.color, margin: 0 }}>
                  {typeof stat.count === 'number' ? stat.count : stat.count}
                </p>
              </div>
              <div style={{ fontSize: '32px' }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Stock Management */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>
            {currentLanguage === 'french' ? 'Gestion des Stocks' : 'Gudanar da Kayayyaki'}
          </h3>
        </div>
        
        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Produit' : 'Kayayyaki'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Stock' : 'Yawan'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Prix unitaire' : 'Farashin daya'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Expiration' : 'Karewa'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Statut' : 'Matsayi'}
                </th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                  {currentLanguage === 'french' ? 'Actions' : 'Ayyuka'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Paracétamol 500mg', stock: 150, price: 50, expiry: '2025-08-15', status: 'good' },
                { name: 'Amoxicilline 250mg', stock: 8, price: 120, expiry: '2024-12-30', status: 'low' },
                { name: 'Salbutamol inhaleur', stock: 45, price: 800, expiry: '2025-03-20', status: 'good' },
                { name: 'Metformine 500mg', stock: 2, price: 80, expiry: '2024-12-15', status: 'critical' },
                { name: 'Prednisolone 5mg', stock: 75, price: 150, expiry: '2025-01-10', status: 'expiring' }
              ].map((item, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151', fontWeight: '600' }}>
                    💊 {item.name}
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                    {item.stock} {currentLanguage === 'french' ? 'unités' : 'kashi'}
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                    {item.price} CFA
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', color: '#374151' }}>
                    {new Date(item.expiry).toLocaleDateString('fr-FR')}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: item.status === 'good' ? '#dcfce7' : 
                                item.status === 'low' ? '#fff7ed' : 
                                item.status === 'critical' ? '#fef2f2' : '#fef3c7',
                      color: item.status === 'good' ? '#15803d' : 
                            item.status === 'low' ? '#ea580c' : 
                            item.status === 'critical' ? '#dc2626' : '#d97706'
                    }}>
                      {item.status === 'good' ? (currentLanguage === 'french' ? 'Bon' : 'Mai kyau') :
                      item.status === 'low' ? (currentLanguage === 'french' ? 'Faible' : 'Kadan') :
                      item.status === 'critical' ? (currentLanguage === 'french' ? 'Critique' : 'Matsananci') :
                      (currentLanguage === 'french' ? 'Expire bientôt' : 'Yana karewa')}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Modifier' : 'Gyara'} ${item.name}`)}
                        style={{
                          padding: '6px 12px',
                          border: 'none',
                          borderRadius: '6px',
                          background: '#059669',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✏️ {currentLanguage === 'french' ? 'Modifier' : 'Gyara'}
                      </button>
                      <button
                        onClick={() => alert(`${currentLanguage === 'french' ? 'Réapprovisionner' : 'Kara'} ${item.name}`)}
                        style={{
                          padding: '6px 12px',
                          border: 'none',
                          borderRadius: '6px',
                          background: '#2563eb',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        📦 {currentLanguage === 'french' ? 'Réapprovisionner' : 'Kara'}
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          ⚙️ {currentLanguage === 'french' ? 'Administration' : 'Gudanarwa'}
        </h2>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => window.print()}
            style={{
              background: '#2563eb',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🖨️ {currentLanguage === 'french' ? 'Rapport Système' : 'Rahoton Tsarin'}
          </button>
        </div>
      </div>

      {/* Admin Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '16px' 
      }}>
        {[
          { 
            label: currentLanguage === 'french' ? 'Utilisateurs actifs' : 'Masu amfani da tsarin',
            count: 24,
            color: '#2563eb',
            icon: '👥'
          },
          {
            label: currentLanguage === 'french' ? 'Transactions/jour' : 'Mu\'amaloli/rana',
            count: 156,
            color: '#059669',
            icon: '💰'
          },
          {
            label: currentLanguage === 'french' ? 'Espace disque utilisé' : 'Wurin da aka yi amfani',
            count: '64%',
            color: '#ea580c',
            icon: '💾'
          },
          {
            label: currentLanguage === 'french' ? 'Temps de réponse moyen' : 'Matsakaicin lokacin amsawa',
            count: '1.2s',
            color: '#7c3aed',
            icon: '⚡'
          }
        ].map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${stat.color}`,
            transition: 'transform 0.2s',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
                  {stat.label}
                </p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: stat.color, margin: 0 }}>
                  {stat.count}
                </p>
              </div>
              <div style={{ fontSize: '32px' }}>{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* System Management */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        
        {/* User Management */}
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              👥 {currentLanguage === 'french' ? 'Gestion Utilisateurs' : 'Gudanar da Masu amfani'}
            </h3>
          </div>
          
          <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { name: 'Dr. Mamadou Diallo', role: 'Médecin chef', status: 'online' },
                { name: 'Mme Fatima Ousmane', role: 'Infirmière', status: 'online' },
                { name: 'M. Ali Hassan', role: 'Pharmacien', status: 'offline' },
                { name: 'Mme Zeinabou Garba', role: 'Réceptionniste', status: 'online' }
              ].map((user, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {user.role}
                    </div>
                  </div>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: user.status === 'online' ? '#10b981' : '#6b7280'
                  }}></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              🔧 {currentLanguage === 'french' ? 'État du Système' : 'Matsayin Tsarin'}
            </h3>
          </div>
          
          <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { service: 'Base de données', status: 'operational', uptime: '99.9%' },
                { service: 'API principale', status: 'operational', uptime: '99.8%' },
                { service: 'Service de sauvegarde', status: 'operational', uptime: '100%' },
                { service: 'Intégration USSD', status: 'maintenance', uptime: '95.2%' }
              ].map((service, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#374151' }}>
                      {service.service}
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      {currentLanguage === 'french' ? 'Disponibilité' : 'Kasancewa'}: {service.uptime}
                    </div>
                  </div>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontWeight: '600',
                    background: service.status === 'operational' ? '#dcfce7' : '#fff7ed',
                    color: service.status === 'operational' ? '#15803d' : '#ea580c'
                  }}>
                    {service.status === 'operational' 
                      ? (currentLanguage === 'french' ? 'Opérationnel' : 'Yana aiki')
                      : (currentLanguage === 'french' ? 'Maintenance' : 'Ana gyara')
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div style={{ 
        background: 'white', 
        borderRadius: '12px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>
            📊 {currentLanguage === 'french' ? 'Activités Récentes du Système' : 'Ayyukan Tsarin Na Kwanan Nan'}
          </h3>
        </div>
        
        <div style={{ padding: '20px' }}>
          {[
            {
              time: '14:32',
              user: 'Dr. Mamadou Diallo',
              action: 'Nouveau patient enregistré: PAT240005',
              type: 'success'
            },
            {
              time: '14:28',
              user: 'Système',
              action: 'Sauvegarde automatique effectuée',
              type: 'info'
            },
            {
              time: '14:15',
              user: 'Mme Fatima Ousmane',
              action: 'Ordonnance PRE240004 dispensée',
              type: 'success'
            },
            {
              time: '13:45',
              user: 'Système',
              action: 'Alerte: Stock faible pour Metformine 500mg',
              type: 'warning'
            }
          ].map((activity, index) => (
            <div key={index} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '12px 0',
              borderBottom: index < 3 ? '1px solid #f3f4f6' : 'none'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: activity.type === 'success' ? '#10b981' :
                           activity.type === 'warning' ? '#f59e0b' : '#3b82f6'
              }}></div>
              
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', color: '#374151', marginBottom: '2px' }}>
                  {activity.action}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>
                  {activity.user} - {activity.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Enhanced Header */}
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
            <span style={{ fontSize: '28px' }}>🇳🇪</span>
            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
                SahaCare
              </h1>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                {currentLanguage === 'french' ? 'Système de Santé du Niger' : 'Tsarin Lafiya na Niger'}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>
              {navigator.onLine ? '🟢 En ligne' : '🔴 Hors ligne'}
            </div>
            <button
              onClick={() => setCurrentLanguage(currentLanguage === 'french' ? 'hausa' : 'french')}
              style={{
                background: 'none',
                border: '1px solid #d1d5db',
                padding: '8px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}
            >
              {currentLanguage === 'french' ? '🇫🇷 Français' : '🏴 Haoussa'}
            </button>
          </div>
        </div>

        {/* Enhanced Navigation */}
        <div style={{ borderTop: '1px solid #e5e7eb' }}>
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            display: 'flex',
            overflowX: 'auto'
          }}>
            {[
              { id: 'dashboard', icon: '📊', label: currentLanguage === 'french' ? 'Tableau de Bord' : 'Dashboard', count: null },
              { id: 'patients', icon: '👥', label: currentLanguage === 'french' ? 'Patients' : 'Marasa Lafiya', count: patients.length },
              { id: 'appointments', icon: '📅', label: currentLanguage === 'french' ? 'Rendez-vous' : 'Alokoki', count: appointments.length },
              { id: 'prescriptions', icon: '💊', label: currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna', count: 3 },
              { id: 'pharmacy', icon: '🏥', label: currentLanguage === 'french' ? 'Pharmacie' : 'Pharmacy', count: null },
              { id: 'admin', icon: '⚙️', label: currentLanguage === 'french' ? 'Administration' : 'Gudanarwa', count: null }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: currentView === item.id ? '#2563eb' : '#6b7280',
                  borderBottom: currentView === item.id ? '3px solid #2563eb' : '3px solid transparent',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s'
                }}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                <span>{item.label}</span>
                {item.count !== null && (
                  <span style={{
                    background: currentView === item.id ? '#2563eb' : '#e5e7eb',
                    color: currentView === item.id ? 'white' : '#6b7280',
                    fontSize: '12px',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    minWidth: '18px',
                    textAlign: 'center'
                  }}>
                    {item.count}
                  </span>
                )}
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

      {/* Forms and Modals */}
      {showPatientForm && <PatientForm />}
      {showCalendar && <Calendar />}

      {/* Enhanced Footer */}
      <footer style={{ background: 'white', borderTop: '1px solid #e5e7eb', marginTop: '48px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px', textAlign: 'center' }}>
          <p style={{ color: '#374151', fontWeight: '600', margin: '0 0 8px 0' }}>
            🇳🇪 SahaCare - {currentLanguage === 'hausa' 
              ? 'Tsarin kiwon lafiya na Niger' 
              : 'Système de santé du Niger'
            }
          </p>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>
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

export default EnhancedCompleteApp;